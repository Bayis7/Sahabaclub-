import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ChevronDown, Clock, MapPin, Search, X } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { SeoHead } from '../components/SeoHead';
import { EventsBottomNav } from '../components/EventsBottomNav';
import { fetchEvents } from '../lib/repository';
import { HISTORICAL_EVENTS } from '../lib/defaults';
import { resolveAssetUrl } from '../lib/validation';
import { HERO_IMAGE_PATH, type EventStatus, type SahabaEvent } from '../types';

function extractCity(location: string): string {
  const parts = location.split(',').map((p) => p.trim()).filter(Boolean);
  return parts.length > 0 ? parts[parts.length - 1] : location.trim();
}

function getStatusBadgeLabel(status: EventStatus): string {
  switch (status) {
    case 'Registration Open':
      return 'OPEN';
    case 'Fully Booked':
      return 'FULL';
    case 'Completed':
      return 'COMPLETED';
    case 'Cancelled':
      return 'CANCELLED';
    default:
      return 'UPCOMING';
  }
}

export function EventsPage() {
  const [events, setEvents] = useState<SahabaEvent[]>(HISTORICAL_EVENTS);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [cityMenuOpen, setCityMenuOpen] = useState(false);
  const [statusMenuOpen, setStatusMenuOpen] = useState(false);
  const cityRef = useRef<HTMLDivElement | null>(null);
  const statusRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let mounted = true;
    fetchEvents().then(({ events: data }) => {
      if (mounted) {
        setEvents(data);
        setLoading(false);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (cityRef.current && !cityRef.current.contains(target)) {
        setCityMenuOpen(false);
      }
      if (statusRef.current && !statusRef.current.contains(target)) {
        setStatusMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const cities = useMemo(() => {
    const unique = new Set<string>();
    events.forEach((evt) => {
      const city = extractCity(evt.location);
      if (city) unique.add(city);
    });
    return Array.from(unique).sort();
  }, [events]);

  const statuses = useMemo(() => {
    const unique = new Set<EventStatus>();
    events.forEach((evt) => unique.add(evt.status));
    return Array.from(unique);
  }, [events]);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events.filter((evt) => {
      const city = extractCity(evt.location);
      if (selectedCity !== 'ALL' && city !== selectedCity) return false;
      if (selectedStatus !== 'ALL' && evt.status !== selectedStatus) return false;
      if (!q) return true;
      const haystack = [
        evt.title,
        evt.edition,
        evt.location,
        evt.meetingPoint,
        evt.description,
        evt.status,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [events, searchQuery, selectedCity, selectedStatus]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 || selectedCity !== 'ALL' || selectedStatus !== 'ALL';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCity('ALL');
    setSelectedStatus('ALL');
  };

  return (
    <div className="min-h-screen bg-[#080909] text-[#F2F0EB] flex flex-col">
      <SeoHead
        title="Discover Events | Sahabaclub"
        description="Search and browse Sahabaclub community runs, upcoming editions, and historical archives including Fajr Run 002."
      />

      <Navbar />

      <main className="flex-1 pt-20 sm:pt-24 pb-28 px-4 sm:px-6 lg:px-10">
        <div className="mx-auto w-full max-w-[1200px]">
          {/* Eyebrow & Display Title */}
          <header className="animate-hero-reveal">
            <div className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.2em] text-[#A8A8A2]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F2F0EB]" aria-hidden="true" />
              <span>Events</span>
            </div>
            <h1 className="mt-2 font-display text-[clamp(1.9rem,6vw,3rem)] font-medium tracking-[-0.025em] leading-[1.08] text-[#F2F0EB]">
              Discover Events
            </h1>
          </header>

          {/* Search input */}
          <div className="mt-5 sm:mt-6 relative animate-hero-reveal-delay">
            <Search
              className="w-4 h-4 text-[#8F8F89] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search events, cities, venues..."
              aria-label="Search events"
              className="w-full h-12 pl-11 pr-10 rounded-2xl border border-[#F2F0EB]/14 bg-[#111211] text-sm text-[#F2F0EB] placeholder:text-[#77796C] focus:outline-none focus:border-[#F2F0EB]/40 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full inline-flex items-center justify-center text-[#A8A8A2] hover:text-[#F2F0EB] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Filter Pills Row */}
          <div className="mt-3.5 flex flex-wrap items-center gap-2.5 animate-hero-reveal-delay relative z-20">
            {/* City dropdown */}
            <div ref={cityRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setCityMenuOpen((prev) => !prev);
                  setStatusMenuOpen(false);
                }}
                aria-expanded={cityMenuOpen}
                className={`inline-flex items-center gap-1.5 h-9 px-4 rounded-full border text-[13px] font-medium transition-colors cursor-pointer ${
                  selectedCity !== 'ALL'
                    ? 'border-[#F2F0EB] bg-[#F2F0EB] text-[#080909]'
                    : 'border-[#F2F0EB]/20 bg-[#111211] text-[#F2F0EB] hover:border-[#F2F0EB]/40'
                }`}
              >
                <span>{selectedCity === 'ALL' ? 'City' : selectedCity}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    cityMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {cityMenuOpen && (
                <div className="absolute left-0 mt-2 min-w-[168px] rounded-xl border border-[#F2F0EB]/16 bg-[#171817] py-1.5 shadow-[0_12px_36px_rgba(0,0,0,0.55)] z-30">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCity('ALL');
                      setCityMenuOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                      selectedCity === 'ALL'
                        ? 'text-[#F2F0EB] bg-[#F2F0EB]/10'
                        : 'text-[#A8A8A2] hover:text-[#F2F0EB] hover:bg-[#F2F0EB]/5'
                    }`}
                  >
                    All Cities
                  </button>
                  {cities.map((city) => (
                    <button
                      key={city}
                      type="button"
                      onClick={() => {
                        setSelectedCity(city);
                        setCityMenuOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                        selectedCity === city
                          ? 'text-[#F2F0EB] bg-[#F2F0EB]/10'
                          : 'text-[#A8A8A2] hover:text-[#F2F0EB] hover:bg-[#F2F0EB]/5'
                      }`}
                    >
                      {city}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Status dropdown */}
            {statuses.length > 0 && (
              <div ref={statusRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setStatusMenuOpen((prev) => !prev);
                    setCityMenuOpen(false);
                  }}
                  aria-expanded={statusMenuOpen}
                  className={`inline-flex items-center gap-1.5 h-9 px-4 rounded-full border text-[13px] font-medium transition-colors cursor-pointer ${
                    selectedStatus !== 'ALL'
                      ? 'border-[#F2F0EB] bg-[#F2F0EB] text-[#080909]'
                      : 'border-[#F2F0EB]/20 bg-[#111211] text-[#F2F0EB] hover:border-[#F2F0EB]/40'
                  }`}
                >
                  <span>{selectedStatus === 'ALL' ? 'Status' : selectedStatus}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      statusMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {statusMenuOpen && (
                  <div className="absolute left-0 mt-2 min-w-[180px] rounded-xl border border-[#F2F0EB]/16 bg-[#171817] py-1.5 shadow-[0_12px_36px_rgba(0,0,0,0.55)] z-30">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedStatus('ALL');
                        setStatusMenuOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                        selectedStatus === 'ALL'
                          ? 'text-[#F2F0EB] bg-[#F2F0EB]/10'
                          : 'text-[#A8A8A2] hover:text-[#F2F0EB] hover:bg-[#F2F0EB]/5'
                      }`}
                    >
                      All Statuses
                    </button>
                    {statuses.map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => {
                          setSelectedStatus(st);
                          setStatusMenuOpen(false);
                        }}
                        className={`w-full text-left px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                          selectedStatus === st
                            ? 'text-[#F2F0EB] bg-[#F2F0EB]/10'
                            : 'text-[#A8A8A2] hover:text-[#F2F0EB] hover:bg-[#F2F0EB]/5'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 h-9 px-3 rounded-full text-xs text-[#A8A8A2] hover:text-[#F2F0EB] transition-colors cursor-pointer"
              >
                <X className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}
          </div>

          {/* Honest Event Counter */}
          <p className="mt-6 font-mono text-[10.5px] uppercase tracking-[0.2em] text-[#8F8F89] tabular-nums">
            {loading
              ? 'Loading events...'
              : `${filteredEvents.length} ${filteredEvents.length === 1 ? 'Event' : 'Events'}`}
          </p>

          {/* Rounded Editorial Card Feed */}
          {filteredEvents.length === 0 ? (
            <div className="mt-6 rounded-[20px] border border-[#F2F0EB]/12 bg-[#141514] px-6 py-14 text-center">
              <p className="font-display text-lg font-semibold text-[#F2F0EB]">
                No matching events found.
              </p>
              <p className="mt-2 text-sm text-[#A8A8A2] max-w-sm mx-auto">
                Try adjusting your search or filters to view all published Sahabaclub editions.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-6 inline-flex items-center justify-center h-10 px-6 rounded-full bg-[#F2F0EB] text-[#080909] font-display text-[11px] font-semibold uppercase tracking-[0.12em] hover:bg-white transition-colors cursor-pointer"
                >
                  Show All Events
                </button>
              )}
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {filteredEvents.map((event) => {
                const city = extractCity(event.location).toUpperCase();
                const statusBadge = getStatusBadgeLabel(event.status);
                const isOpen = event.status === 'Registration Open';
                return (
                  <Link
                    key={event.id}
                    to={`/events/${event.slug}`}
                    className="group relative block rounded-[20px] overflow-hidden border border-[#F2F0EB]/12 bg-[#141514] hover:border-[#F2F0EB]/30 active:scale-[0.99] transition-all duration-300"
                  >
                    {/* Visual Media Poster Area */}
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0D0E0D]">
                      <img
                        src={resolveAssetUrl(event.coverImage || HERO_IMAGE_PATH)}
                        alt={`${event.title} ${event.edition}`}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="w-full h-full object-cover object-[50%_36%] grayscale contrast-[1.06] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#141514] via-[#080909]/25 to-[#080909]/38"
                      />

                      {/* Corner badges adapted to Sahabaclub monochrome identity */}
                      <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center h-6 px-3 rounded-full bg-[#F2F0EB] text-[#080909] font-display text-[10px] font-bold uppercase tracking-[0.12em]">
                          {city}
                        </span>
                        <span
                          className={`inline-flex items-center h-6 px-3 rounded-full font-display text-[10px] font-bold uppercase tracking-[0.1em] backdrop-blur-md [-webkit-backdrop-filter:blur(10px)] ${
                            isOpen
                              ? 'bg-[#F2F0EB] text-[#080909]'
                              : 'bg-[#080909]/68 text-[#F2F0EB] border border-[#F2F0EB]/28'
                          }`}
                        >
                          {statusBadge}
                        </span>
                      </div>

                      {/* Subtle edition overlay block matching screenshot poster vibe */}
                      <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-end justify-between gap-3">
                        <div className="rounded-xl bg-[#080909]/76 backdrop-blur-md [-webkit-backdrop-filter:blur(10px)] border border-[#F2F0EB]/12 px-3.5 py-2">
                          <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#A8A8A2]">
                            Edition
                          </p>
                          <p className="font-display text-2xl font-extrabold leading-none tracking-[-0.03em] text-[#F2F0EB] tabular-nums mt-0.5">
                            {event.edition}
                          </p>
                        </div>
                        <p className="font-display text-xs font-bold uppercase tracking-[0.12em] text-[#F2F0EB]/90 text-right drop-shadow-[0_1px_10px_rgba(0,0,0,0.75)]">
                          {event.title}
                        </p>
                      </div>
                    </div>

                    {/* Clean bottom metadata panel */}
                    <div className="px-4 py-4 bg-[#141514]">
                      <h2 className="font-display text-[18px] font-semibold tracking-[-0.015em] text-[#F2F0EB] leading-snug group-hover:underline">
                        {event.title} {event.edition}
                      </h2>
                      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-[#A8A8A2]">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 shrink-0 text-[#77796C]" />
                          <span>{event.date || 'Date not archived'}</span>
                        </span>
                        {event.time && (
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 shrink-0 text-[#77796C]" />
                            <span>{event.time}</span>
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1.5 min-w-0">
                          <MapPin className="w-3.5 h-3.5 shrink-0 text-[#77796C]" />
                          <span className="truncate">{event.meetingPoint || event.location}</span>
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <EventsBottomNav activeTab="discover" />
    </div>
  );
}
