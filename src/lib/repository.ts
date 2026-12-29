import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore/lite';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { db, handleFirestoreError, OperationType, storage } from './firebase';
import { DEFAULT_GALLERY_ITEMS, DEFAULT_STORIES, HISTORICAL_EVENTS } from './defaults';
import {
  APPLICATION_STATUSES,
  EVENT_STATUSES,
  GALLERY_CATEGORIES,
  type ApplicationStatus,
  type ContactMessage,
  type ContactMessageStatus,
  type ContactSubject,
  type EventRegistration,
  type EventStatus,
  type GalleryAspect,
  type GalleryCategory,
  type GalleryItem,
  type MemberApplication,
  type NewsletterSubscriber,
  type RegistrationStatus,
  type SahabaEvent,
  type StoryCategory,
  type StoryItem,
} from '../types';
import { FIELD_LIMITS, generateDocId, sanitizeText, slugify } from './validation';

function sortByTimestampDesc<T extends { createdAt?: Timestamp | null; publishedAt?: Timestamp | null }>(
  items: T[],
): T[] {
  return [...items].sort((a, b) => {
    const aMs = a.createdAt?.toMillis?.() ?? a.publishedAt?.toMillis?.() ?? 0;
    const bMs = b.createdAt?.toMillis?.() ?? b.publishedAt?.toMillis?.() ?? 0;
    return bMs - aMs;
  });
}

// ---------- Events ----------

export async function fetchEvents(): Promise<{ events: SahabaEvent[]; fromDb: boolean }> {
  const path = 'events';
  try {
    const q = query(
      collection(db, path),
      where('status', 'in', EVENT_STATUSES),
      limit(50),
    );
    const snap = await getDocs(q);
    if (snap.empty) {
      return { events: HISTORICAL_EVENTS, fromDb: false };
    }
    const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SahabaEvent, 'id'>) }));
    return { events: sortByTimestampDesc(items), fromDb: true };
  } catch (error) {
    console.warn('Unable to load events from Firestore; showing historical archive.', error);
    return { events: HISTORICAL_EVENTS, fromDb: false };
  }
}

export async function fetchEventBySlug(slug: string): Promise<SahabaEvent | null> {
  const path = 'events';
  try {
    const q = query(
      collection(db, path),
      where('slug', '==', slug),
      where('status', 'in', EVENT_STATUSES),
      limit(1),
    );
    const snap = await getDocs(q);
    if (!snap.empty) {
      const d = snap.docs[0];
      return { id: d.id, ...(d.data() as Omit<SahabaEvent, 'id'>) };
    }
  } catch (error) {
    console.warn('Event slug query fallback:', error);
  }
  return HISTORICAL_EVENTS.find((e) => e.slug === slug || e.id === slug) ?? null;
}

export async function createEvent(
  input: Omit<SahabaEvent, 'id' | 'createdAt' | 'updatedAt'>,
): Promise<string> {
  const id = generateDocId('evt');
  const path = `events/${id}`;
  const payload = {
    title: sanitizeText(input.title, FIELD_LIMITS.title.max),
    slug: slugify(input.slug || `${input.title}-${input.edition}`),
    edition: sanitizeText(input.edition, FIELD_LIMITS.edition.max),
    date: sanitizeText(input.date, FIELD_LIMITS.date.max),
    time: sanitizeText(input.time, FIELD_LIMITS.time.max),
    location: sanitizeText(input.location, FIELD_LIMITS.location.max),
    meetingPoint: sanitizeText(input.meetingPoint, FIELD_LIMITS.meetingPoint.max),
    plusCode: sanitizeText(input.plusCode, FIELD_LIMITS.plusCode.max),
    description: sanitizeText(input.description, FIELD_LIMITS.description.max),
    coverImage: sanitizeText(input.coverImage, FIELD_LIMITS.url.max),
    galleryImages: input.galleryImages
      .map((u) => sanitizeText(u, FIELD_LIMITS.url.max))
      .filter(Boolean)
      .slice(0, FIELD_LIMITS.maxGalleryImages),
    registrationUrl: sanitizeText(input.registrationUrl, FIELD_LIMITS.url.max),
    guidelines: sanitizeText(input.guidelines, FIELD_LIMITS.guidelines.max),
    status: input.status,
    featured: Boolean(input.featured),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'events', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateEvent(
  id: string,
  input: Partial<Omit<SahabaEvent, 'id' | 'createdAt' | 'updatedAt'>>,
): Promise<void> {
  const path = `events/${id}`;
  const updates: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (input.title !== undefined) updates.title = sanitizeText(input.title, FIELD_LIMITS.title.max);
  if (input.slug !== undefined) updates.slug = slugify(input.slug);
  if (input.edition !== undefined) updates.edition = sanitizeText(input.edition, FIELD_LIMITS.edition.max);
  if (input.date !== undefined) updates.date = sanitizeText(input.date, FIELD_LIMITS.date.max);
  if (input.time !== undefined) updates.time = sanitizeText(input.time, FIELD_LIMITS.time.max);
  if (input.location !== undefined) updates.location = sanitizeText(input.location, FIELD_LIMITS.location.max);
  if (input.meetingPoint !== undefined) updates.meetingPoint = sanitizeText(input.meetingPoint, FIELD_LIMITS.meetingPoint.max);
  if (input.plusCode !== undefined) updates.plusCode = sanitizeText(input.plusCode, FIELD_LIMITS.plusCode.max);
  if (input.description !== undefined) updates.description = sanitizeText(input.description, FIELD_LIMITS.description.max);
  if (input.coverImage !== undefined) updates.coverImage = sanitizeText(input.coverImage, FIELD_LIMITS.url.max);
  if (input.galleryImages !== undefined) {
    updates.galleryImages = input.galleryImages
      .map((u) => sanitizeText(u, FIELD_LIMITS.url.max))
      .filter(Boolean)
      .slice(0, FIELD_LIMITS.maxGalleryImages);
  }
  if (input.registrationUrl !== undefined) updates.registrationUrl = sanitizeText(input.registrationUrl, FIELD_LIMITS.url.max);
  if (input.guidelines !== undefined) updates.guidelines = sanitizeText(input.guidelines, FIELD_LIMITS.guidelines.max);
  if (input.status !== undefined) updates.status = input.status;
  if (input.featured !== undefined) updates.featured = Boolean(input.featured);

  try {
    await updateDoc(doc(db, 'events', id), updates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateEventStatus(id: string, status: EventStatus): Promise<void> {
  return updateEvent(id, { status });
}

export async function deleteEvent(id: string): Promise<void> {
  const path = `events/${id}`;
  try {
    await deleteDoc(doc(db, 'events', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------- Event Registrations (PII) ----------

export async function submitEventRegistration(input: {
  eventId: string;
  eventTitle: string;
  fullName: string;
  phone: string;
  email: string;
  city: string;
  emergencyContact: string;
  agreedToGuidelines: boolean;
}): Promise<string> {
  const regId = generateDocId('reg');
  const path = `events/${input.eventId}/registrations/${regId}`;
  const payload = {
    eventId: input.eventId,
    eventTitle: sanitizeText(input.eventTitle, FIELD_LIMITS.title.max),
    fullName: sanitizeText(input.fullName, FIELD_LIMITS.fullName.max),
    phone: sanitizeText(input.phone, FIELD_LIMITS.phone.max),
    email: sanitizeText(input.email.toLowerCase(), FIELD_LIMITS.email.max),
    city: sanitizeText(input.city, FIELD_LIMITS.city.max),
    emergencyContact: sanitizeText(input.emergencyContact, FIELD_LIMITS.emergencyContact.max),
    agreedToGuidelines: Boolean(input.agreedToGuidelines),
    status: 'Confirmed' as RegistrationStatus,
    createdAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'events', input.eventId, 'registrations', regId), payload);
    return regId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchRegistrationsForEvent(eventId: string): Promise<EventRegistration[]> {
  const path = `events/${eventId}/registrations`;
  try {
    const q = query(
      collection(db, 'events', eventId, 'registrations'),
      where('eventId', '==', eventId),
      limit(100),
    );
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<EventRegistration, 'id'>),
    }));
    return sortByTimestampDesc(items);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateRegistrationStatus(
  eventId: string,
  registrationId: string,
  status: RegistrationStatus,
): Promise<void> {
  const path = `events/${eventId}/registrations/${registrationId}`;
  try {
    await updateDoc(doc(db, 'events', eventId, 'registrations', registrationId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ---------- Membership Applications (PII) ----------

export async function submitMemberApplication(input: {
  fullName: string;
  email: string;
  phone: string;
  city: string;
  ageRange: MemberApplication['ageRange'];
  runningExperience: MemberApplication['runningExperience'];
  interests: string[];
  applicationReason: string;
  consent: boolean;
}): Promise<string> {
  const id = generateDocId('mem');
  const path = `members/${id}`;
  const payload = {
    fullName: sanitizeText(input.fullName, FIELD_LIMITS.fullName.max),
    email: sanitizeText(input.email.toLowerCase(), FIELD_LIMITS.email.max),
    phone: sanitizeText(input.phone, FIELD_LIMITS.phone.max),
    city: sanitizeText(input.city, FIELD_LIMITS.city.max),
    ageRange: input.ageRange,
    runningExperience: input.runningExperience,
    interests: input.interests.slice(0, FIELD_LIMITS.maxInterests),
    applicationReason: sanitizeText(input.applicationReason, FIELD_LIMITS.applicationReason.max),
    consent: Boolean(input.consent),
    applicationStatus: 'Pending' as ApplicationStatus,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'members', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchMemberApplications(): Promise<MemberApplication[]> {
  const path = 'members';
  try {
    const q = query(
      collection(db, path),
      where('applicationStatus', 'in', APPLICATION_STATUSES),
      limit(100),
    );
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<MemberApplication, 'id'>),
    }));
    return sortByTimestampDesc(items);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateMemberApplicationStatus(
  id: string,
  applicationStatus: ApplicationStatus,
): Promise<void> {
  const path = `members/${id}`;
  try {
    await updateDoc(doc(db, 'members', id), {
      applicationStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ---------- Gallery ----------

export async function fetchGalleryItems(): Promise<{ items: GalleryItem[]; fromDb: boolean }> {
  const path = 'gallery';
  try {
    const q = query(
      collection(db, path),
      where('category', 'in', GALLERY_CATEGORIES),
      limit(60),
    );
    const snap = await getDocs(q);
    if (snap.empty) {
      return { items: DEFAULT_GALLERY_ITEMS, fromDb: false };
    }
    const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<GalleryItem, 'id'>) }));
    return { items: sortByTimestampDesc(items), fromDb: true };
  } catch (error) {
    console.warn('Unable to load gallery from Firestore; showing archive placeholders.', error);
    return { items: DEFAULT_GALLERY_ITEMS, fromDb: false };
  }
}

export async function createGalleryItem(input: {
  title: string;
  imageUrl: string;
  caption: string;
  category: GalleryCategory;
  eventId: string;
  aspect: GalleryAspect;
}): Promise<string> {
  const id = generateDocId('gal');
  const path = `gallery/${id}`;
  const payload = {
    title: sanitizeText(input.title, FIELD_LIMITS.title.max),
    imageUrl: sanitizeText(input.imageUrl, FIELD_LIMITS.url.max),
    caption: sanitizeText(input.caption, FIELD_LIMITS.caption.max),
    category: input.category,
    eventId: sanitizeText(input.eventId, 128),
    aspect: input.aspect,
    createdAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'gallery', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteGalleryItem(id: string): Promise<void> {
  const path = `gallery/${id}`;
  try {
    await deleteDoc(doc(db, 'gallery', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function uploadImageToStorage(file: File, folder: 'events' | 'gallery' | 'stories'): Promise<string> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
  const storageRef = ref(storage, `${folder}/${Date.now()}_${safeName}`);
  await uploadBytes(storageRef, file, { contentType: file.type || 'image/jpeg' });
  return getDownloadURL(storageRef);
}

// ---------- Stories ----------

export async function fetchPublishedStories(): Promise<{ stories: StoryItem[]; fromDb: boolean }> {
  const path = 'stories';
  try {
    const q = query(collection(db, path), where('published', '==', true), limit(30));
    const snap = await getDocs(q);
    if (snap.empty) {
      return { stories: DEFAULT_STORIES, fromDb: false };
    }
    const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<StoryItem, 'id'>) }));
    return { stories: sortByTimestampDesc(items), fromDb: true };
  } catch (error) {
    console.warn('Unable to load stories from Firestore; showing editorial notes.', error);
    return { stories: DEFAULT_STORIES, fromDb: false };
  }
}

export async function fetchAllStoriesAdmin(): Promise<StoryItem[]> {
  const path = 'stories';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<StoryItem, 'id'>) }));
    return sortByTimestampDesc(items);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createStory(input: {
  title: string;
  slug: string;
  category: StoryCategory;
  coverImage: string;
  excerpt: string;
  content: string;
  authorName: string;
  published: boolean;
}): Promise<string> {
  const id = generateDocId('str');
  const path = `stories/${id}`;
  const payload = {
    title: sanitizeText(input.title, FIELD_LIMITS.storyTitle.max),
    slug: slugify(input.slug || input.title),
    category: input.category,
    coverImage: sanitizeText(input.coverImage, FIELD_LIMITS.url.max),
    excerpt: sanitizeText(input.excerpt, FIELD_LIMITS.excerpt.max),
    content: sanitizeText(input.content, FIELD_LIMITS.storyContent.max),
    authorName: sanitizeText(input.authorName, FIELD_LIMITS.authorName.max),
    published: Boolean(input.published),
    publishedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'stories', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateStoryPublished(id: string, published: boolean): Promise<void> {
  const path = `stories/${id}`;
  try {
    await updateDoc(doc(db, 'stories', id), { published, publishedAt: serverTimestamp() });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteStory(id: string): Promise<void> {
  const path = `stories/${id}`;
  try {
    await deleteDoc(doc(db, 'stories', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------- Contact Messages (PII) ----------

export async function submitContactMessage(input: {
  name: string;
  email: string;
  subject: ContactSubject;
  message: string;
}): Promise<string> {
  const id = generateDocId('msg');
  const path = `contact_messages/${id}`;
  const payload = {
    name: sanitizeText(input.name, FIELD_LIMITS.fullName.max),
    email: sanitizeText(input.email.toLowerCase(), FIELD_LIMITS.email.max),
    subject: input.subject,
    message: sanitizeText(input.message, FIELD_LIMITS.message.max),
    status: 'New' as ContactMessageStatus,
    createdAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'contact_messages', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchContactMessages(): Promise<ContactMessage[]> {
  const path = 'contact_messages';
  try {
    const q = query(
      collection(db, path),
      where('status', 'in', ['New', 'Read', 'Replied', 'Archived']),
      limit(100),
    );
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ContactMessage, 'id'>) }));
    return sortByTimestampDesc(items);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateContactMessageStatus(
  id: string,
  status: ContactMessageStatus,
): Promise<void> {
  const path = `contact_messages/${id}`;
  try {
    await updateDoc(doc(db, 'contact_messages', id), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ---------- Newsletter (PII) ----------

export async function subscribeNewsletter(email: string): Promise<string> {
  const id = generateDocId('sub');
  const path = `newsletter_subscribers/${id}`;
  const payload = {
    email: sanitizeText(email.toLowerCase(), FIELD_LIMITS.email.max),
    createdAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'newsletter_subscribers', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchNewsletterSubscribers(): Promise<NewsletterSubscriber[]> {
  const path = 'newsletter_subscribers';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<NewsletterSubscriber, 'id'>),
    }));
    return sortByTimestampDesc(items);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// ---------- One-Time Admin Archive Seed ----------

export async function seedHistoricalRecordAdmin(): Promise<{ seeded: boolean }> {
  const eventRef = doc(db, 'events', 'fajr-run-002');
  try {
    const existing = await getDoc(eventRef);
    if (!existing.exists()) {
      const evt = HISTORICAL_EVENTS[0];
      await setDoc(eventRef, {
        title: evt.title,
        slug: evt.slug,
        edition: evt.edition,
        date: evt.date,
        time: evt.time,
        location: evt.location,
        meetingPoint: evt.meetingPoint,
        plusCode: evt.plusCode,
        description: evt.description,
        coverImage: evt.coverImage,
        galleryImages: evt.galleryImages,
        registrationUrl: evt.registrationUrl,
        guidelines: evt.guidelines,
        status: evt.status,
        featured: evt.featured,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    const galRef = doc(db, 'gallery', 'gal-fajr-002-fog');
    const galSnap = await getDoc(galRef);
    if (!galSnap.exists()) {
      const item = DEFAULT_GALLERY_ITEMS[0];
      await setDoc(galRef, {
        title: item.title,
        imageUrl: item.imageUrl,
        caption: item.caption,
        category: item.category,
        eventId: item.eventId,
        aspect: item.aspect,
        createdAt: serverTimestamp(),
      });
    }

    for (const st of DEFAULT_STORIES) {
      const stRef = doc(db, 'stories', st.id);
      const stSnap = await getDoc(stRef);
      if (!stSnap.exists()) {
        await setDoc(stRef, {
          title: st.title,
          slug: st.slug,
          category: st.category,
          coverImage: st.coverImage,
          excerpt: st.excerpt,
          content: st.content,
          authorName: st.authorName,
          published: st.published,
          publishedAt: serverTimestamp(),
        });
      }
    }
    return { seeded: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'events/fajr-run-002');
  }
}
