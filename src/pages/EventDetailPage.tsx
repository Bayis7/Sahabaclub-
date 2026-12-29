import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Bookmark, Check, ExternalLink, MapPin } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { SectionLabel } from '../components/SectionLabel';
import { EditorialMedia } from '../components/EditorialMedia';
import { SeoHead } from '../components/SeoHead';
import { fetchEventBySlug, submitEventRegistration } from '../lib/repository';
import { buildGoogleMapsUrl, FIELD_LIMITS, isValidEmail } from '../lib/validation';
import { useBookmarks } from '../context/BookmarkContext';
import type { SahabaEvent } from '../types';

export function EventDetailPage() {
  const { slug = '' } = useParams();
  const [event, setEvent] = useState<SahabaEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const { isBookmarked, toggleBookmark } = useBookmarks();

  // Registration form state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [confirmationId, setConfirmationId] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    fetchEventBySlug(slug).then((found) => {
      if (mounted) {
        setEvent(found);
        setLoading(false);
      }
    });
    return () => {
      mounted = false;
    };
  }, [slug]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!event) return;
    setFormError('');

    if (fullName.trim().length < FIELD_LIMITS.fullName.min) {
      setFormError('Please enter your full name.');
      return;
    }
    if (phone.trim().length < FIELD_LIMITS.phone.min) {
      setFormError('Please enter a valid mobile number.');
      return;
    }
    if (!isValidEmail(email)) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (city.trim().length < FIELD_LIMITS.city.min) {
      setFormError('Please enter your city.');
      return;
    }
    if (emergencyContact.trim().length < FIELD_LIMITS.emergencyContact.min) {
      setFormError('Please provide an emergency contact name and number.');
      return;
    }
    if (!agreed) {
      setFormError('Please confirm agreement to the event guidelines.');
      return;
    }

    setSubmitting(true);
    try {
      const regId = await submitEventRegistration({
        eventId: event.id,
        eventTitle: `${event.title} ${event.edition}`,
        fullName,
        phone,
        email,
        city,
        emergencyContact,
        agreedToGuidelines: agreed,
      });
      setConfirmationId(regId);
    } catch {
      setFormError('Registration could not be completed. Please confirm the event is open and try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080909] text-[#F2F0EB]">
        <Navbar />
        <div className="pt-40 px-6 text-center text-sm text-[#A8A8A2]">Loading edition details...</div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-[#080909] text-[#F2F0EB] flex flex-col">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center px-6 text-center pt-28">
          <h1 className="font-display text-4xl font-extrabold uppercase tracking-tight">
            Edition Not Found
          </h1>
          <p className="mt-4 text-sm text-[#A8A8A2]">
            This event record could not be located.
          </p>
          <Link
            to="/events/discover"
            className="mt-8 inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#F2F0EB] text-[#080909] font-display text-xs font-bold uppercase tracking-[0.14em]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All Events</span>
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const pagePath = `/events/${event.slug}`;
  const saved = isBookmarked(pagePath);
  const mapsUrl = buildGoogleMapsUrl(event.plusCode, event.meetingPoint, event.location);
  const canRegister = event.status === 'Registration Open';

  return (
    <div className="min-h-screen bg-[#080909] text-[#F2F0EB]">
      <SeoHead
        title={`${event.title} ${event.edition} | Sahabaclub`}
        description={`${event.title} ${event.edition} at ${event.location}. Meeting point: ${event.meetingPoint}.`}
      />
      <Navbar />

      <main className="pt-28 sm:pt-36 pb-24">
        <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
          {/* Top breadcrumb */}
          <div className="flex items-center justify-between gap-4 pb-8 border-b border-[#F2F0EB]/12">
            <Link
              to="/events/discover"
              className="inline-flex items-center gap-2 text-xs font-display font-semibold uppercase tracking-[0.16em] text-[#A8A8A2] hover:text-[#F2F0EB] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Events</span>
            </Link>
            <button
              type="button"
              onClick={() =>
                toggleBookmark({
                  id: event.id,
                  label: `${event.title} ${event.edition}`,
                  type: 'event',
                  path: pagePath,
                })
              }
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-display font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                saved
                  ? 'border-[#F2F0EB] bg-[#F2F0EB] text-[#080909]'
                  : 'border-[#F2F0EB]/35 text-[#F2F0EB] hover:border-[#F2F0EB]'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-current' : ''}`} />
              <span>{saved ? 'Saved' : 'Save Edition'}</span>
            </button>
          </div>

          {/* Event Header & Cover */}
          <section className="py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-7">
              <EditorialMedia
                src={event.coverImage}
                alt={`${event.title} ${event.edition} — ${event.location}`}
                aspectClass="aspect-[4/3]"
                placeholderLabel={`${event.title} ${event.edition}`}
                priority
                imgClassName="object-[50%_38%]"
              />
            </div>

            <div className="lg:col-span-5 space-y-8">
              <div>
                <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs uppercase tracking-[0.16em] text-[#A8A8A2] tabular-nums mb-4">
                  <span>Edition {event.edition}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#F2F0EB]">{event.status}</span>
                </div>
                <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold uppercase tracking-[-0.03em] leading-[0.94]">
                  {event.title} {event.edition}
                </h1>
              </div>

              <dl className="border-t border-[#F2F0EB]/12 divide-y divide-[#F2F0EB]/10 text-sm">
                <div className="py-4 flex justify-between gap-4">
                  <dt className="text-xs uppercase tracking-[0.14em] text-[#77796C]">Date</dt>
                  <dd className="text-[#F2F0EB] text-right">{event.date || 'Date not archived'}</dd>
                </div>
                <div className="py-4 flex justify-between gap-4">
                  <dt className="text-xs uppercase tracking-[0.14em] text-[#77796C]">Time</dt>
                  <dd className="text-[#F2F0EB] text-right">{event.time || '—'}</dd>
                </div>
                <div className="py-4 flex justify-between gap-4">
                  <dt className="text-xs uppercase tracking-[0.14em] text-[#77796C]">Location</dt>
                  <dd className="text-[#F2F0EB] text-right">{event.location}</dd>
                </div>
                <div className="py-4 flex justify-between gap-4">
                  <dt className="text-xs uppercase tracking-[0.14em] text-[#77796C]">Meeting Point</dt>
                  <dd className="text-[#F2F0EB] text-right">{event.meetingPoint}</dd>
                </div>
                {event.plusCode && (
                  <div className="py-4 flex justify-between gap-4">
                    <dt className="text-xs uppercase tracking-[0.14em] text-[#77796C]">Plus Code</dt>
                    <dd className="font-mono text-[#F2F0EB] text-right">{event.plusCode}</dd>
                  </div>
                )}
              </dl>

              <div className="flex flex-wrap gap-3">
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 h-11 px-6 rounded-full border border-[#F2F0EB]/45 text-xs font-display font-bold uppercase tracking-[0.14em] hover:bg-[#F2F0EB] hover:text-[#080909] transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Open in Google Maps</span>
                </a>
                {event.registrationUrl && canRegister && (
                  <a
                    href={event.registrationUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 h-11 px-6 rounded-full border border-[#F2F0EB]/45 text-xs font-display font-bold uppercase tracking-[0.14em] hover:bg-[#F2F0EB] hover:text-[#080909] transition-colors"
                  >
                    <span>External Link</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          </section>

          {/* Description & Registration */}
          <section className="py-14 border-t border-[#F2F0EB]/12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
            <div className="lg:col-span-6 space-y-10">
              <div>
                <SectionLabel index="01" title="Overview" />
                <div className="space-y-5 text-base text-[#A8A8A2] leading-relaxed whitespace-pre-line">
                  {event.description}
                </div>
              </div>

              {event.guidelines && (
                <div className="pt-8 border-t border-[#F2F0EB]/12">
                  <SectionLabel index="02" title="Event Guidelines" />
                  <p className="text-sm text-[#A8A8A2] leading-relaxed whitespace-pre-line">
                    {event.guidelines}
                  </p>
                </div>
              )}

              {event.galleryImages.length > 0 && (
                <div className="pt-8 border-t border-[#F2F0EB]/12">
                  <SectionLabel index="03" title="Edition Photographs" />
                  <div className="grid grid-cols-2 gap-4">
                    {event.galleryImages.map((img, i) => (
                      <EditorialMedia
                        key={`${img}-${i}`}
                        src={img}
                        alt={`${event.title} ${event.edition} frame ${i + 1}`}
                        aspectClass="aspect-[4/3]"
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Registration Form Panel */}
            <div className="lg:col-span-6">
              <div className="bg-[#171817] border border-[#F2F0EB]/12 p-7 sm:p-10">
                <SectionLabel index="04" title="Registration" />

                {confirmationId ? (
                  <div className="space-y-6 py-4">
                    <div className="w-12 h-12 rounded-full bg-[#F2F0EB] text-[#080909] flex items-center justify-center">
                      <Check className="w-6 h-6" />
                    </div>
                    <h2 className="font-display text-3xl font-extrabold uppercase tracking-tight">
                      Registration Confirmed.
                    </h2>
                    <p className="text-sm text-[#A8A8A2] leading-relaxed">
                      We have received your registration for {event.title} {event.edition} at {event.meetingPoint}.
                    </p>
                    <p className="font-mono text-xs text-[#77796C] uppercase tracking-[0.14em]">
                      Reference: {confirmationId}
                    </p>
                    <div className="pt-4 flex flex-wrap gap-3">
                      <Link
                        to="/events/discover"
                        className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#F2F0EB] text-[#080909] font-display text-xs font-bold uppercase tracking-[0.14em]"
                      >
                        <span>Explore More Events</span>
                      </Link>
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 h-11 px-6 rounded-full border border-[#F2F0EB]/40 text-xs font-display font-bold uppercase tracking-[0.14em]"
                      >
                        <span>View Meeting Point</span>
                      </a>
                    </div>
                  </div>
                ) : !canRegister ? (
                  <div className="space-y-5">
                    <h2 className="font-display text-3xl font-extrabold uppercase tracking-tight">
                      {event.status === 'Completed'
                        ? 'This Edition Has Concluded.'
                        : event.status === 'Fully Booked'
                          ? 'Registration Is Full.'
                          : event.status === 'Cancelled'
                            ? 'This Edition Was Cancelled.'
                            : 'Registration Opens Soon.'}
                    </h2>
                    <p className="text-sm text-[#A8A8A2] leading-relaxed">
                      {event.status === 'Completed'
                        ? 'This page is preserved as part of the Sahabaclub historical archive. Apply to become a companion to hear about the next edition.'
                        : 'Check back soon or submit a membership application to receive updates when spots open.'}
                    </p>
                    <div className="pt-4">
                      <Link
                        to="/join"
                        className="group inline-flex items-center gap-2.5 h-12 px-7 rounded-full bg-[#F2F0EB] text-[#080909] font-display text-xs font-bold uppercase tracking-[0.14em] hover:bg-white transition-colors"
                      >
                        <span>Join the Community</span>
                        <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                      </Link>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                    <div>
                      <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight">
                        Reserve Your Spot.
                      </h2>
                      <p className="mt-2 text-sm text-[#A8A8A2]">
                        Your details are stored privately and visible only to Sahabaclub organizers.
                      </p>
                    </div>

                    <div className="space-y-5">
                      <div>
                        <label htmlFor="reg-name" className="block text-[11px] uppercase tracking-[0.18em] text-[#A8A8A2] mb-2">
                          Full Name *
                        </label>
                        <input
                          id="reg-name"
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          maxLength={FIELD_LIMITS.fullName.max}
                          className="w-full bg-transparent border-b border-[#F2F0EB]/30 py-3 text-sm text-[#F2F0EB] placeholder:text-[#77796C] focus:border-[#F2F0EB] focus:outline-none"
                          placeholder="Enter your full name"
                          required
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                          <label htmlFor="reg-phone" className="block text-[11px] uppercase tracking-[0.18em] text-[#A8A8A2] mb-2">
                            Mobile Number *
                          </label>
                          <input
                            id="reg-phone"
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            maxLength={FIELD_LIMITS.phone.max}
                            className="w-full bg-transparent border-b border-[#F2F0EB]/30 py-3 text-sm text-[#F2F0EB] placeholder:text-[#77796C] focus:border-[#F2F0EB] focus:outline-none"
                            placeholder="Phone number"
                            required
                          />
                        </div>
                        <div>
                          <label htmlFor="reg-email" className="block text-[11px] uppercase tracking-[0.18em] text-[#A8A8A2] mb-2">
                            Email Address *
                          </label>
                          <input
                            id="reg-email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            maxLength={FIELD_LIMITS.email.max}
                            className="w-full bg-transparent border-b border-[#F2F0EB]/30 py-3 text-sm text-[#F2F0EB] placeholder:text-[#77796C] focus:border-[#F2F0EB] focus:outline-none"
                            placeholder="you@example.com"
                            required
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                          <label htmlFor="reg-city" className="block text-[11px] uppercase tracking-[0.18em] text-[#A8A8A2] mb-2">
                            City *
                          </label>
                          <input
                            id="reg-city"
                            type="text"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            maxLength={FIELD_LIMITS.city.max}
                            className="w-full bg-transparent border-b border-[#F2F0EB]/30 py-3 text-sm text-[#F2F0EB] placeholder:text-[#77796C] focus:border-[#F2F0EB] focus:outline-none"
                            placeholder="City"
                            required
                          />
                        </div>
                        <div>
                          <label htmlFor="reg-emergency" className="block text-[11px] uppercase tracking-[0.18em] text-[#A8A8A2] mb-2">
                            Emergency Contact *
                          </label>
                          <input
                            id="reg-emergency"
                            type="text"
                            value={emergencyContact}
                            onChange={(e) => setEmergencyContact(e.target.value)}
                            maxLength={FIELD_LIMITS.emergencyContact.max}
                            className="w-full bg-transparent border-b border-[#F2F0EB]/30 py-3 text-sm text-[#F2F0EB] placeholder:text-[#77796C] focus:border-[#F2F0EB] focus:outline-none"
                            placeholder="Name & phone"
                            required
                          />
                        </div>
                      </div>

                      <label className="flex items-start gap-3 pt-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={agreed}
                          onChange={(e) => setAgreed(e.target.checked)}
                          className="mt-1 w-4 h-4 accent-[#F2F0EB] shrink-0"
                        />
                        <span className="text-xs text-[#A8A8A2] leading-relaxed">
                          I agree to follow Sahabaclub event guidelines, arrive on time, and participate responsibly.
                        </span>
                      </label>
                    </div>

                    {formError && (
                      <p className="text-xs text-[#F2F0EB] border border-[#F2F0EB]/30 px-4 py-3 bg-[#080909]/60">
                        {formError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full inline-flex items-center justify-center gap-2.5 h-12 rounded-full bg-[#F2F0EB] text-[#080909] font-display text-xs font-bold uppercase tracking-[0.14em] hover:bg-white transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      <span>{submitting ? 'Submitting...' : 'Confirm Registration'}</span>
                      {!submitting && <ArrowRight className="w-4 h-4" />}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
