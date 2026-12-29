import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Check,
  Database,
  FileText,
  Image as ImageIcon,
  LogOut,
  Mail,
  Plus,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SeoHead } from '../components/SeoHead';
import {
  createEvent,
  createGalleryItem,
  createStory,
  deleteEvent,
  deleteGalleryItem,
  deleteStory,
  fetchAllStoriesAdmin,
  fetchContactMessages,
  fetchEvents,
  fetchGalleryItems,
  fetchMemberApplications,
  fetchNewsletterSubscribers,
  fetchRegistrationsForEvent,
  seedHistoricalRecordAdmin,
  updateContactMessageStatus,
  updateEvent,
  updateEventStatus,
  updateMemberApplicationStatus,
  updateRegistrationStatus,
  updateStoryPublished,
  uploadImageToStorage,
} from '../lib/repository';
import { formatTimestamp, resolveAssetUrl, slugify } from '../lib/validation';
import {
  EVENT_STATUSES,
  GALLERY_CATEGORIES,
  STORY_CATEGORIES,
  type ApplicationStatus,
  type ContactMessage,
  type ContactMessageStatus,
  type EventRegistration,
  type EventStatus,
  type GalleryAspect,
  type GalleryCategory,
  type GalleryItem,
  type MemberApplication,
  type NewsletterSubscriber,
  type SahabaEvent,
  type StoryCategory,
  type StoryItem,
} from '../types';

type AdminTab = 'events' | 'registrations' | 'members' | 'gallery' | 'stories' | 'messages';

const EMPTY_EVENT_FORM = {
  title: '',
  slug: '',
  edition: '',
  date: '',
  time: '',
  location: '',
  meetingPoint: '',
  plusCode: '',
  description: '',
  coverImage: '',
  registrationUrl: '',
  guidelines: '',
  status: 'Upcoming' as EventStatus,
  featured: false,
};

export function AdminDashboardPage() {
  const { user, authReady, isAdmin, checkingAdmin, signInWithGoogle, logOut, authError } =
    useAuth();

  const [tab, setTab] = useState<AdminTab>('events');
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loadingData, setLoadingData] = useState(false);

  const [events, setEvents] = useState<SahabaEvent[]>([]);
  const [eventsInDb, setEventsInDb] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [registrations, setRegistrations] = useState<EventRegistration[]>([]);
  const [members, setMembers] = useState<MemberApplication[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [stories, setStories] = useState<StoryItem[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);

  // Event form modal state
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [eventForm, setEventForm] = useState(EMPTY_EVENT_FORM);
  const [showEventForm, setShowEventForm] = useState(false);

  // Gallery form state
  const [galTitle, setGalTitle] = useState('');
  const [galImageUrl, setGalImageUrl] = useState('');
  const [galCaption, setGalCaption] = useState('');
  const [galCategory, setGalCategory] = useState<GalleryCategory>('Fajr Run editions');
  const [galAspect, setGalAspect] = useState<GalleryAspect>('landscape');
  const [galEventId, setGalEventId] = useState('');
  const [uploading, setUploading] = useState(false);

  // Story form state
  const [storyTitle, setStoryTitle] = useState('');
  const [storyCategory, setStoryCategory] = useState<StoryCategory>('Dispatch');
  const [storyCoverImage, setStoryCoverImage] = useState('');
  const [storyExcerpt, setStoryExcerpt] = useState('');
  const [storyAuthor, setStoryAuthor] = useState('Sahabaclub Editorial');
  const [storyContent, setStoryContent] = useState('');
  const [storyPublished, setStoryPublished] = useState(true);

  const showToast = (msg: string) => {
    setNotice(msg);
    setErrorMsg(null);
    window.setTimeout(() => setNotice(null), 4000);
  };

  const loadAll = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingData(true);
    setErrorMsg(null);
    try {
      const [evRes, galRes, memRes, strRes, msgRes, subRes] = await Promise.all([
        fetchEvents(),
        fetchGalleryItems(),
        fetchMemberApplications(),
        fetchAllStoriesAdmin(),
        fetchContactMessages(),
        fetchNewsletterSubscribers(),
      ]);
      setEvents(evRes.events);
      setEventsInDb(evRes.fromDb);
      setGallery(galRes.fromDb ? galRes.items : []);
      setMembers(memRes);
      setStories(strRes);
      setMessages(msgRes);
      setSubscribers(subRes);
      if (evRes.fromDb && evRes.events.length > 0 && !selectedEventId) {
        setSelectedEventId(evRes.events[0].id);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load admin records.');
    } finally {
      setLoadingData(false);
    }
  }, [isAdmin, selectedEventId]);

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadAll();
    }
  }, [authReady, isAdmin, loadAll]);

  useEffect(() => {
    if (!isAdmin || !selectedEventId || !eventsInDb) {
      setRegistrations([]);
      return;
    }
    fetchRegistrationsForEvent(selectedEventId)
      .then(setRegistrations)
      .catch(() => setRegistrations([]));
  }, [isAdmin, selectedEventId, eventsInDb]);

  async function handleSeed() {
    try {
      await seedHistoricalRecordAdmin();
      showToast('Historical archive initialized in Firestore.');
      await loadAll();
    } catch {
      setErrorMsg('Could not initialize archive records.');
    }
  }

  async function handleSaveEvent(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    try {
      const payload = {
        ...eventForm,
        slug: slugify(eventForm.slug || `${eventForm.title}-${eventForm.edition}`),
        galleryImages: eventForm.coverImage ? [eventForm.coverImage] : [],
      };
      if (editingEventId) {
        await updateEvent(editingEventId, payload);
        showToast('Event updated.');
      } else {
        await createEvent(payload);
        showToast('Event created.');
      }
      setShowEventForm(false);
      setEditingEventId(null);
      setEventForm(EMPTY_EVENT_FORM);
      await loadAll();
    } catch {
      setErrorMsg('Could not save event. Check required fields (title, edition, location, meeting point, description >= 10 chars).');
    }
  }

  function startEditEvent(ev: SahabaEvent) {
    setEditingEventId(ev.id);
    setEventForm({
      title: ev.title,
      slug: ev.slug,
      edition: ev.edition,
      date: ev.date,
      time: ev.time,
      location: ev.location,
      meetingPoint: ev.meetingPoint,
      plusCode: ev.plusCode,
      description: ev.description,
      coverImage: ev.coverImage,
      registrationUrl: ev.registrationUrl,
      guidelines: ev.guidelines,
      status: ev.status,
      featured: ev.featured,
    });
    setShowEventForm(true);
  }

  async function handleDeleteEvent(id: string) {
    try {
      await deleteEvent(id);
      showToast('Event deleted.');
      await loadAll();
    } catch {
      setErrorMsg('Unable to delete event.');
    }
  }

  async function handleFileUpload(
    e: ChangeEvent<HTMLInputElement>,
    folder: 'events' | 'gallery' | 'stories',
    onUrl: (url: string) => void,
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErrorMsg(null);
    try {
      const url = await uploadImageToStorage(file, folder);
      onUrl(url);
      showToast('Image uploaded to Firebase Storage.');
    } catch {
      setErrorMsg('Upload failed. Ensure Firebase Storage is enabled, or paste a direct image URL.');
    } finally {
      setUploading(false);
    }
  }

  async function handleAddGallery(e: FormEvent) {
    e.preventDefault();
    if (!galTitle.trim() || !galImageUrl.trim()) {
      setErrorMsg('Provide both a title and an image URL.');
      return;
    }
    try {
      await createGalleryItem({
        title: galTitle,
        imageUrl: galImageUrl,
        caption: galCaption,
        category: galCategory,
        eventId: galEventId,
        aspect: galAspect,
      });
      setGalTitle('');
      setGalImageUrl('');
      setGalCaption('');
      setGalEventId('');
      showToast('Photograph added to gallery.');
      await loadAll();
    } catch {
      setErrorMsg('Could not add gallery item.');
    }
  }

  async function handleAddStory(e: FormEvent) {
    e.preventDefault();
    if (storyTitle.trim().length < 2 || storyContent.trim().length < 10) {
      setErrorMsg('Story requires a title and at least 10 characters of content.');
      return;
    }
    try {
      await createStory({
        title: storyTitle,
        slug: slugify(storyTitle),
        category: storyCategory,
        coverImage: storyCoverImage,
        excerpt: storyExcerpt,
        content: storyContent,
        authorName: storyAuthor,
        published: storyPublished,
      });
      setStoryTitle('');
      setStoryCoverImage('');
      setStoryExcerpt('');
      setStoryContent('');
      showToast('Story saved.');
      await loadAll();
    } catch {
      setErrorMsg('Could not save story.');
    }
  }

  // Loading / Auth Gates
  if (!authReady || checkingAdmin) {
    return (
      <div className="min-h-screen bg-[#080909] text-[#F2F0EB] flex items-center justify-center">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#A8A8A2]">
          Verifying session...
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#080909] text-[#F2F0EB] flex flex-col justify-between px-6 py-10">
        <SeoHead
          title="Admin Portal | Sahabaclub"
          description="Protected Sahabaclub administration workspace."
        />
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-display font-semibold uppercase tracking-[0.16em] text-[#A8A8A2] hover:text-[#F2F0EB]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Sahabaclub</span>
        </Link>

        <div className="max-w-md w-full mx-auto bg-[#171817] border border-[#F2F0EB]/12 p-8 sm:p-10 space-y-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#77796C] mb-3">
              Protected Workspace
            </p>
            <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight">
              Sahabaclub Admin.
            </h1>
            <p className="mt-3 text-sm text-[#A8A8A2] leading-relaxed">
              Sign in with an authorized organizer Google account to manage events, registrations, applications, gallery, stories, and enquiries.
            </p>
          </div>

          {authError && (
            <p className="text-xs text-[#F2F0EB] border border-[#F2F0EB]/30 p-3 bg-[#080909]">
              {authError}
            </p>
          )}

          <button
            type="button"
            onClick={signInWithGoogle}
            className="w-full h-12 rounded-full bg-[#F2F0EB] text-[#080909] font-display text-xs font-bold uppercase tracking-[0.14em] hover:bg-white transition-colors cursor-pointer"
          >
            Sign In with Google
          </button>
        </div>

        <p className="text-center text-xs text-[#77796C]">
          Sahabaclub · Authorized Personnel Only
        </p>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#080909] text-[#F2F0EB] flex flex-col items-center justify-center px-6 text-center gap-6">
        <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight">
          Access Restricted.
        </h1>
        <p className="text-sm text-[#A8A8A2] max-w-md">
          The account <span className="text-[#F2F0EB]">{user.email}</span> is not authorized to access the Sahabaclub admin dashboard.
        </p>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={logOut}
            className="h-11 px-6 rounded-full bg-[#F2F0EB] text-[#080909] font-display text-xs font-bold uppercase tracking-[0.14em] cursor-pointer"
          >
            Sign Out
          </button>
          <Link
            to="/"
            className="h-11 inline-flex items-center px-6 rounded-full border border-[#F2F0EB]/40 font-display text-xs font-bold uppercase tracking-[0.14em]"
          >
            Back Home
          </Link>
        </div>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string; count: number; icon: typeof Calendar }[] = [
    { id: 'events', label: 'Events', count: eventsInDb ? events.length : 0, icon: Calendar },
    { id: 'registrations', label: 'Registrations', count: registrations.length, icon: Check },
    { id: 'members', label: 'Applications', count: members.length, icon: Users },
    { id: 'gallery', label: 'Gallery', count: gallery.length, icon: ImageIcon },
    { id: 'stories', label: 'Stories', count: stories.length, icon: FileText },
    { id: 'messages', label: 'Enquiries', count: messages.length, icon: Mail },
  ];

  return (
    <div className="min-h-screen bg-[#080909] text-[#F2F0EB] flex flex-col">
      <SeoHead
        title="Admin Dashboard | Sahabaclub"
        description="Sahabaclub content and community management console."
      />

      {/* Admin Header */}
      <header className="border-b border-[#F2F0EB]/12 bg-[#171817]">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-5">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs font-display font-semibold uppercase tracking-[0.14em] text-[#A8A8A2] hover:text-[#F2F0EB]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Public Site</span>
            </Link>
            <span className="h-4 w-px bg-[#F2F0EB]/15" aria-hidden="true" />
            <h1 className="font-display text-sm font-extrabold uppercase tracking-[0.12em]">
              Sahabaclub Admin
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handleSeed}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#F2F0EB]/30 text-[11px] font-display font-semibold uppercase tracking-[0.12em] text-[#F2F0EB] hover:bg-[#F2F0EB] hover:text-[#080909] transition-colors cursor-pointer"
            >
              <Database className="w-3.5 h-3.5" />
              <span>Sync Archive</span>
            </button>
            <span className="hidden sm:inline text-xs text-[#A8A8A2]">{user.email}</span>
            <button
              type="button"
              onClick={logOut}
              aria-label="Sign out"
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#A8A8A2] hover:text-[#F2F0EB] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12 py-8 sm:py-10">
        {notice && (
          <div className="mb-6 border border-[#F2F0EB]/40 bg-[#171817] px-5 py-3 text-sm text-[#F2F0EB]">
            {notice}
          </div>
        )}
        {errorMsg && (
          <div className="mb-6 border border-[#F2F0EB]/40 bg-[#2a1a1a] px-5 py-3 text-sm text-[#F2F0EB]">
            {errorMsg}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 pb-6 border-b border-[#F2F0EB]/12">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-display font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#F2F0EB] text-[#080909]'
                    : 'border border-[#F2F0EB]/20 text-[#A8A8A2] hover:text-[#F2F0EB] hover:border-[#F2F0EB]/50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
                <span className="font-mono text-[10px] opacity-75 tabular-nums">{t.count}</span>
              </button>
            );
          })}
        </div>

        {loadingData && (
          <p className="py-6 text-xs font-mono uppercase tracking-[0.18em] text-[#77796C]">
            Refreshing records...
          </p>
        )}

        {/* ===================== EVENTS TAB ===================== */}
        {tab === 'events' && (
          <div className="pt-8 space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight">
                  Manage Events
                </h2>
                {!eventsInDb && (
                  <p className="text-xs text-[#A8A8A2] mt-1">
                    Showing read-only historical fallback. Click &ldquo;Sync Archive&rdquo; or create a new event to write to Firestore.
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingEventId(null);
                  setEventForm(EMPTY_EVENT_FORM);
                  setShowEventForm(true);
                }}
                className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#F2F0EB] text-[#080909] font-display text-xs font-bold uppercase tracking-[0.14em] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>New Event</span>
              </button>
            </div>

            {showEventForm && (
              <form
                onSubmit={handleSaveEvent}
                className="bg-[#171817] border border-[#F2F0EB]/15 p-6 sm:p-8 space-y-5"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-bold uppercase">
                    {editingEventId ? 'Edit Event' : 'Create Event'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowEventForm(false)}
                    className="p-2 text-[#A8A8A2] hover:text-[#F2F0EB] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <input
                    required
                    value={eventForm.title}
                    onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                    placeholder="Title (e.g., Fajr Run)"
                    className="bg-transparent border-b border-[#F2F0EB]/30 py-2.5 text-sm focus:border-[#F2F0EB] focus:outline-none"
                  />
                  <input
                    required
                    value={eventForm.edition}
                    onChange={(e) => setEventForm({ ...eventForm, edition: e.target.value })}
                    placeholder="Edition (e.g., 003)"
                    className="bg-transparent border-b border-[#F2F0EB]/30 py-2.5 text-sm focus:border-[#F2F0EB] focus:outline-none"
                  />
                  <input
                    value={eventForm.slug}
                    onChange={(e) => setEventForm({ ...eventForm, slug: e.target.value })}
                    placeholder="Slug (auto if blank)"
                    className="bg-transparent border-b border-[#F2F0EB]/30 py-2.5 text-sm focus:border-[#F2F0EB] focus:outline-none"
                  />
                  <input
                    value={eventForm.date}
                    onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
                    placeholder="Date (e.g., 2027-01-10)"
                    className="bg-transparent border-b border-[#F2F0EB]/30 py-2.5 text-sm focus:border-[#F2F0EB] focus:outline-none"
                  />
                  <input
                    value={eventForm.time}
                    onChange={(e) => setEventForm({ ...eventForm, time: e.target.value })}
                    placeholder="Time (e.g., 6:15 AM)"
                    className="bg-transparent border-b border-[#F2F0EB]/30 py-2.5 text-sm focus:border-[#F2F0EB] focus:outline-none"
                  />
                  <select
                    value={eventForm.status}
                    onChange={(e) =>
                      setEventForm({ ...eventForm, status: e.target.value as EventStatus })
                    }
                    className="bg-[#171817] border-b border-[#F2F0EB]/30 py-2.5 text-sm focus:border-[#F2F0EB] focus:outline-none"
                  >
                    {EVENT_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    value={eventForm.location}
                    onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })}
                    placeholder="Location"
                    className="bg-transparent border-b border-[#F2F0EB]/30 py-2.5 text-sm focus:border-[#F2F0EB] focus:outline-none"
                  />
                  <input
                    required
                    value={eventForm.meetingPoint}
                    onChange={(e) => setEventForm({ ...eventForm, meetingPoint: e.target.value })}
                    placeholder="Meeting point"
                    className="bg-transparent border-b border-[#F2F0EB]/30 py-2.5 text-sm focus:border-[#F2F0EB] focus:outline-none"
                  />
                  <input
                    value={eventForm.plusCode}
                    onChange={(e) => setEventForm({ ...eventForm, plusCode: e.target.value })}
                    placeholder="Plus Code"
                    className="bg-transparent border-b border-[#F2F0EB]/30 py-2.5 text-sm focus:border-[#F2F0EB] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-end">
                  <input
                    value={eventForm.coverImage}
                    onChange={(e) => setEventForm({ ...eventForm, coverImage: e.target.value })}
                    placeholder="Cover image URL or /assets/..."
                    className="bg-transparent border-b border-[#F2F0EB]/30 py-2.5 text-sm focus:border-[#F2F0EB] focus:outline-none"
                  />
                  <label className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-[#A8A8A2] cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploading ? 'Uploading...' : 'Upload Cover Image'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleFileUpload(e, 'events', (url) =>
                          setEventForm((prev) => ({ ...prev, coverImage: url })),
                        )
                      }
                    />
                  </label>
                </div>

                <textarea
                  required
                  rows={3}
                  value={eventForm.description}
                  onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
                  placeholder="Event description (min 10 characters)"
                  className="w-full bg-transparent border border-[#F2F0EB]/25 p-3 text-sm focus:border-[#F2F0EB] focus:outline-none"
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <input
                    value={eventForm.guidelines}
                    onChange={(e) => setEventForm({ ...eventForm, guidelines: e.target.value })}
                    placeholder="Guidelines (optional)"
                    className="bg-transparent border-b border-[#F2F0EB]/30 py-2.5 text-sm focus:border-[#F2F0EB] focus:outline-none"
                  />
                  <input
                    value={eventForm.registrationUrl}
                    onChange={(e) =>
                      setEventForm({ ...eventForm, registrationUrl: e.target.value })
                    }
                    placeholder="External registration URL (optional)"
                    className="bg-transparent border-b border-[#F2F0EB]/30 py-2.5 text-sm focus:border-[#F2F0EB] focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <label className="inline-flex items-center gap-2 text-xs text-[#A8A8A2] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={eventForm.featured}
                      onChange={(e) => setEventForm({ ...eventForm, featured: e.target.checked })}
                      className="accent-[#F2F0EB]"
                    />
                    <span>Feature on Events page</span>
                  </label>
                  <button
                    type="submit"
                    className="h-11 px-7 rounded-full bg-[#F2F0EB] text-[#080909] font-display text-xs font-bold uppercase tracking-[0.14em] cursor-pointer"
                  >
                    {editingEventId ? 'Save Changes' : 'Publish Event'}
                  </button>
                </div>
              </form>
            )}

            <div className="overflow-x-auto border-t border-[#F2F0EB]/12">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#F2F0EB]/12 text-[11px] font-mono uppercase tracking-[0.16em] text-[#77796C]">
                  <tr>
                    <th className="py-3 pr-4">Edition</th>
                    <th className="py-3 pr-4">Location</th>
                    <th className="py-3 pr-4">Date</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2F0EB]/10">
                  {events.map((ev) => (
                    <tr key={ev.id}>
                      <td className="py-4 pr-4 font-display font-bold uppercase">
                        {ev.title} {ev.edition}
                      </td>
                      <td className="py-4 pr-4 text-[#A8A8A2]">{ev.location}</td>
                      <td className="py-4 pr-4 text-[#A8A8A2] font-mono text-xs tabular-nums">
                        {ev.date || 'Unscheduled'}
                      </td>
                      <td className="py-4 pr-4">
                        {eventsInDb ? (
                          <select
                            value={ev.status}
                            onChange={async (e) => {
                              await updateEventStatus(ev.id, e.target.value as EventStatus);
                              showToast('Status updated.');
                              await loadAll();
                            }}
                            className="bg-[#171817] border border-[#F2F0EB]/25 px-2.5 py-1.5 text-xs"
                          >
                            {EVENT_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="text-xs text-[#A8A8A2]">{ev.status} (archive)</span>
                        )}
                      </td>
                      <td className="py-4 text-right whitespace-nowrap space-x-3">
                        {eventsInDb && (
                          <>
                            <button
                              type="button"
                              onClick={() => startEditEvent(ev)}
                              className="text-xs uppercase tracking-[0.12em] text-[#A8A8A2] hover:text-[#F2F0EB] cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteEvent(ev.id)}
                              className="text-xs uppercase tracking-[0.12em] text-[#A8A8A2] hover:text-[#F2F0EB] cursor-pointer"
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ===================== REGISTRATIONS TAB ===================== */}
        {tab === 'registrations' && (
          <div className="pt-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight">
                Event Registrations
              </h2>
              {eventsInDb && events.length > 0 && (
                <select
                  value={selectedEventId}
                  onChange={(e) => setSelectedEventId(e.target.value)}
                  className="bg-[#171817] border border-[#F2F0EB]/25 px-4 py-2 text-xs"
                >
                  {events.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.title} {ev.edition} ({ev.status})
                    </option>
                  ))}
                </select>
              )}
            </div>

            {registrations.length === 0 ? (
              <p className="text-sm text-[#A8A8A2] py-10 border-t border-[#F2F0EB]/12">
                No registrations recorded for this event yet.
              </p>
            ) : (
              <div className="overflow-x-auto border-t border-[#F2F0EB]/12">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#F2F0EB]/12 text-[11px] font-mono uppercase tracking-[0.16em] text-[#77796C]">
                    <tr>
                      <th className="py-3 pr-4">Name</th>
                      <th className="py-3 pr-4">Contact</th>
                      <th className="py-3 pr-4">City</th>
                      <th className="py-3 pr-4">Emergency</th>
                      <th className="py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F2F0EB]/10">
                    {registrations.map((reg) => (
                      <tr key={reg.id}>
                        <td className="py-4 pr-4 font-medium">{reg.fullName}</td>
                        <td className="py-4 pr-4 text-[#A8A8A2] text-xs">
                          <div>{reg.email}</div>
                          <div>{reg.phone}</div>
                        </td>
                        <td className="py-4 pr-4 text-[#A8A8A2]">{reg.city}</td>
                        <td className="py-4 pr-4 text-[#A8A8A2] text-xs">{reg.emergencyContact}</td>
                        <td className="py-4">
                          <select
                            value={reg.status}
                            onChange={async (e) => {
                              await updateRegistrationStatus(
                                reg.eventId,
                                reg.id,
                                e.target.value as EventRegistration['status'],
                              );
                              showToast('Registration updated.');
                              const updated = await fetchRegistrationsForEvent(reg.eventId);
                              setRegistrations(updated);
                            }}
                            className="bg-[#171817] border border-[#F2F0EB]/25 px-2.5 py-1 text-xs"
                          >
                            <option value="Confirmed">Confirmed</option>
                            <option value="Attended">Attended</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ===================== MEMBERS TAB ===================== */}
        {tab === 'members' && (
          <div className="pt-8 space-y-6">
            <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight">
              Membership Applications
            </h2>
            {members.length === 0 ? (
              <p className="text-sm text-[#A8A8A2] py-10 border-t border-[#F2F0EB]/12">
                No membership applications submitted yet.
              </p>
            ) : (
              <div className="divide-y divide-[#F2F0EB]/12 border-t border-[#F2F0EB]/12">
                {members.map((m) => (
                  <div key={m.id} className="py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-4">
                      <p className="font-display text-lg font-bold">{m.fullName}</p>
                      <p className="text-xs text-[#A8A8A2] mt-1">
                        {m.email} · {m.phone}
                      </p>
                      <p className="text-xs text-[#77796C] mt-1 font-mono uppercase">
                        {m.city} · {m.ageRange} · {m.runningExperience}
                      </p>
                    </div>
                    <div className="lg:col-span-5 space-y-2">
                      <p className="text-sm text-[#F2F0EB]/85 leading-relaxed">
                        {m.applicationReason}
                      </p>
                      <p className="text-xs text-[#77796C]">
                        Interests: {m.interests.join(', ')}
                      </p>
                    </div>
                    <div className="lg:col-span-3 flex flex-wrap lg:justify-end items-center gap-2">
                      <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#A8A8A2] mr-2">
                        {m.applicationStatus}
                      </span>
                      {(['Approved', 'Rejected'] as ApplicationStatus[]).map((next) => (
                        <button
                          key={next}
                          type="button"
                          onClick={async () => {
                            await updateMemberApplicationStatus(m.id, next);
                            showToast(`Application marked ${next}.`);
                            await loadAll();
                          }}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-display font-semibold uppercase tracking-[0.12em] cursor-pointer ${
                            m.applicationStatus === next
                              ? 'bg-[#F2F0EB] text-[#080909]'
                              : 'border border-[#F2F0EB]/30 text-[#F2F0EB] hover:bg-[#F2F0EB] hover:text-[#080909]'
                          }`}
                        >
                          {next === 'Approved' ? 'Approve' : 'Reject'}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ===================== GALLERY TAB ===================== */}
        {tab === 'gallery' && (
          <div className="pt-8 space-y-10">
            <form
              onSubmit={handleAddGallery}
              className="bg-[#171817] border border-[#F2F0EB]/12 p-6 sm:p-8 space-y-5"
            >
              <h2 className="font-display text-xl font-extrabold uppercase tracking-tight">
                Add Gallery Photograph
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <input
                  required
                  value={galTitle}
                  onChange={(e) => setGalTitle(e.target.value)}
                  placeholder="Photograph title"
                  className="bg-transparent border-b border-[#F2F0EB]/30 py-2.5 text-sm focus:border-[#F2F0EB] focus:outline-none"
                />
                <select
                  value={galCategory}
                  onChange={(e) => setGalCategory(e.target.value as GalleryCategory)}
                  className="bg-[#171817] border-b border-[#F2F0EB]/30 py-2.5 text-sm focus:border-[#F2F0EB] focus:outline-none"
                >
                  {GALLERY_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <select
                  value={galAspect}
                  onChange={(e) => setGalAspect(e.target.value as GalleryAspect)}
                  className="bg-[#171817] border-b border-[#F2F0EB]/30 py-2.5 text-sm focus:border-[#F2F0EB] focus:outline-none"
                >
                  <option value="landscape">Landscape (4:3)</option>
                  <option value="portrait">Portrait (3:4)</option>
                  <option value="square">Square (1:1)</option>
                  <option value="wide">Wide (16:9)</option>
                </select>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-end">
                <input
                  required
                  value={galImageUrl}
                  onChange={(e) => setGalImageUrl(e.target.value)}
                  placeholder="Image URL or /assets/..."
                  className="bg-transparent border-b border-[#F2F0EB]/30 py-2.5 text-sm focus:border-[#F2F0EB] focus:outline-none"
                />
                <label className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-[#A8A8A2] cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploading ? 'Uploading...' : 'Upload to Storage'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFileUpload(e, 'gallery', setGalImageUrl)}
                  />
                </label>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <input
                  value={galCaption}
                  onChange={(e) => setGalCaption(e.target.value)}
                  placeholder="Caption"
                  className="bg-transparent border-b border-[#F2F0EB]/30 py-2.5 text-sm focus:border-[#F2F0EB] focus:outline-none"
                />
                <input
                  value={galEventId}
                  onChange={(e) => setGalEventId(e.target.value)}
                  placeholder="Event ID (optional)"
                  className="bg-transparent border-b border-[#F2F0EB]/30 py-2.5 text-sm focus:border-[#F2F0EB] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="h-11 px-7 rounded-full bg-[#F2F0EB] text-[#080909] font-display text-xs font-bold uppercase tracking-[0.14em] cursor-pointer"
              >
                Save Photograph
              </button>
            </form>

            {gallery.length === 0 ? (
              <p className="text-sm text-[#A8A8A2]">No gallery documents in Firestore yet.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {gallery.map((item) => (
                  <div key={item.id} className="border border-[#F2F0EB]/12 bg-[#171817] p-4 space-y-3">
                    <div className="aspect-[4/3] bg-[#080909] overflow-hidden">
                      <img
                        src={resolveAssetUrl(item.imageUrl)}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover grayscale"
                      />
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-display text-sm font-bold">{item.title}</p>
                        <p className="text-xs text-[#77796C]">{item.category}</p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteGalleryItem(item.id);
                          showToast('Gallery item deleted.');
                          await loadAll();
                        }}
                        aria-label={`Delete ${item.title}`}
                        className="p-1.5 text-[#A8A8A2] hover:text-[#F2F0EB] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ===================== STORIES TAB ===================== */}
        {tab === 'stories' && (
          <div className="pt-8 space-y-10">
            <form
              onSubmit={handleAddStory}
              className="bg-[#171817] border border-[#F2F0EB]/12 p-6 sm:p-8 space-y-5"
            >
              <h2 className="font-display text-xl font-extrabold uppercase tracking-tight">
                Publish Story
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <input
                  required
                  value={storyTitle}
                  onChange={(e) => setStoryTitle(e.target.value)}
                  placeholder="Story title"
                  className="bg-transparent border-b border-[#F2F0EB]/30 py-2.5 text-sm focus:border-[#F2F0EB] focus:outline-none"
                />
                <select
                  value={storyCategory}
                  onChange={(e) => setStoryCategory(e.target.value as StoryCategory)}
                  className="bg-[#171817] border-b border-[#F2F0EB]/30 py-2.5 text-sm focus:border-[#F2F0EB] focus:outline-none"
                >
                  {STORY_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  value={storyAuthor}
                  onChange={(e) => setStoryAuthor(e.target.value)}
                  placeholder="Author name"
                  className="bg-transparent border-b border-[#F2F0EB]/30 py-2.5 text-sm focus:border-[#F2F0EB] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <input
                  value={storyCoverImage}
                  onChange={(e) => setStoryCoverImage(e.target.value)}
                  placeholder="Cover image URL (optional)"
                  className="bg-transparent border-b border-[#F2F0EB]/30 py-2.5 text-sm focus:border-[#F2F0EB] focus:outline-none"
                />
                <input
                  value={storyExcerpt}
                  onChange={(e) => setStoryExcerpt(e.target.value)}
                  placeholder="Short excerpt"
                  className="bg-transparent border-b border-[#F2F0EB]/30 py-2.5 text-sm focus:border-[#F2F0EB] focus:outline-none"
                />
              </div>
              <textarea
                required
                rows={4}
                value={storyContent}
                onChange={(e) => setStoryContent(e.target.value)}
                placeholder="Write story content..."
                className="w-full bg-transparent border border-[#F2F0EB]/25 p-3 text-sm focus:border-[#F2F0EB] focus:outline-none"
              />
              <div className="flex flex-wrap items-center justify-between gap-4">
                <label className="inline-flex items-center gap-2 text-xs text-[#A8A8A2] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={storyPublished}
                    onChange={(e) => setStoryPublished(e.target.checked)}
                    className="accent-[#F2F0EB]"
                  />
                  <span>Publish immediately</span>
                </label>
                <button
                  type="submit"
                  className="h-11 px-7 rounded-full bg-[#F2F0EB] text-[#080909] font-display text-xs font-bold uppercase tracking-[0.14em] cursor-pointer"
                >
                  Save Story
                </button>
              </div>
            </form>

            {stories.length === 0 ? (
              <p className="text-sm text-[#A8A8A2]">No stories in Firestore yet.</p>
            ) : (
              <div className="divide-y divide-[#F2F0EB]/12 border-t border-[#F2F0EB]/12">
                {stories.map((st) => (
                  <div key={st.id} className="py-5 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="font-display text-base font-bold">{st.title}</p>
                      <p className="text-xs text-[#77796C] mt-1 font-mono uppercase">
                        {st.category} · {st.published ? 'Published' : 'Draft'}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={async () => {
                          await updateStoryPublished(st.id, !st.published);
                          showToast(st.published ? 'Moved to draft.' : 'Published.');
                          await loadAll();
                        }}
                        className="text-xs uppercase tracking-[0.12em] text-[#A8A8A2] hover:text-[#F2F0EB] cursor-pointer"
                      >
                        {st.published ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteStory(st.id);
                          showToast('Story deleted.');
                          await loadAll();
                        }}
                        className="text-xs uppercase tracking-[0.12em] text-[#A8A8A2] hover:text-[#F2F0EB] cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ===================== MESSAGES & SUBSCRIBERS TAB ===================== */}
        {tab === 'messages' && (
          <div className="pt-8 space-y-12">
            <div>
              <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight mb-6">
                Contact Enquiries
              </h2>
              {messages.length === 0 ? (
                <p className="text-sm text-[#A8A8A2] py-8 border-t border-[#F2F0EB]/12">
                  No contact messages yet.
                </p>
              ) : (
                <div className="divide-y divide-[#F2F0EB]/12 border-t border-[#F2F0EB]/12">
                  {messages.map((msg) => (
                    <div key={msg.id} className="py-6 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                      <div className="lg:col-span-3">
                        <p className="font-medium">{msg.name}</p>
                        <p className="text-xs text-[#A8A8A2]">{msg.email}</p>
                        <p className="text-[11px] font-mono text-[#77796C] mt-1">
                          {msg.subject} · {formatTimestamp(msg.createdAt)}
                        </p>
                      </div>
                      <p className="lg:col-span-7 text-sm text-[#F2F0EB]/85 leading-relaxed whitespace-pre-line">
                        {msg.message}
                      </p>
                      <div className="lg:col-span-2 flex lg:justify-end">
                        <select
                          value={msg.status}
                          onChange={async (e) => {
                            await updateContactMessageStatus(
                              msg.id,
                              e.target.value as ContactMessageStatus,
                            );
                            showToast('Enquiry status updated.');
                            await loadAll();
                          }}
                          className="bg-[#171817] border border-[#F2F0EB]/25 px-2.5 py-1.5 text-xs"
                        >
                          <option value="New">New</option>
                          <option value="Read">Read</option>
                          <option value="Replied">Replied</option>
                          <option value="Archived">Archived</option>
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="font-display text-xl font-extrabold uppercase tracking-tight mb-4">
                Newsletter Subscribers ({subscribers.length})
              </h3>
              {subscribers.length === 0 ? (
                <p className="text-sm text-[#A8A8A2]">No subscribers yet.</p>
              ) : (
                <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 border-t border-[#F2F0EB]/12 pt-5">
                  {subscribers.map((sub) => (
                    <li
                      key={sub.id}
                      className="flex items-center justify-between text-xs border-b border-[#F2F0EB]/10 py-2"
                    >
                      <span className="truncate">{sub.email}</span>
                      <span className="font-mono text-[#77796C] ml-3 shrink-0">
                        {formatTimestamp(sub.createdAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
