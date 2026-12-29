import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Calendar,
  ChevronRight,
  Headphones,
  Image as ImageIcon,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useBookmarks } from '../context/BookmarkContext';
import { useAuth } from '../context/AuthContext';
import { fetchEvents } from '../lib/repository';
import { HISTORICAL_EVENTS } from '../lib/defaults';
import { resolveAssetUrl } from '../lib/validation';
import {
  HERO_IMAGE_PATH,
  SAHABA_LOGO_PATH,
  SAHABACLUB_LOGO_PATH,
  type SahabaEvent,
} from '../types';

const SHEET_LINKS = [
  { label: 'Discover Sahabaclub', to: '/our-story', chevron: false },
  { label: 'Events & Runs', to: '/events', chevron: true },
  { label: 'Community', to: '/community', chevron: false },
  { label: 'Gallery', to: '/gallery', chevron: false },
  { label: 'Join Sahabaclub', to: '/join', chevron: false },
  { label: 'Our Belief', to: '/our-story#belief', chevron: false },
];

const SHEET_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

function tickHaptic(ms = 10) {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(ms);
    }
  } catch {
    // ignore unsupported platforms
  }
}

export function Navbar({
  overHero = false,
  onNavigate,
  brand = 'sahabaclub',
}: {
  overHero?: boolean;
  onNavigate?: (to: string) => void;
  brand?: 'sahabaclub' | 'sahaba';
}) {
  const isSahaba = brand === 'sahaba';
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [featuredEvent, setFeaturedEvent] = useState<SahabaEvent>(HISTORICAL_EVENTS[0]);
  const location = useLocation();
  const { bookmarks, removeBookmark, drawerOpen, setDrawerOpen } = useBookmarks();
  const { isAdmin } = useAuth();

  useEffect(() => {
    setMenuOpen(false);
    setDrawerOpen(false);
  }, [location.pathname, location.hash, setDrawerOpen]);

  // Pre-fetch featured event once on mount so opening the drawer causes zero mid-slide re-renders
  useEffect(() => {
    let active = true;
    fetchEvents().then(({ events }) => {
      if (!active || events.length === 0) return;
      const upcoming = events.find(
        (e) => e.status === 'Registration Open' || e.status === 'Upcoming',
      );
      setFeaturedEvent(upcoming ?? events.find((e) => e.featured) ?? events[0]);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setDrawerOpen]);

  const openMenu = () => {
    tickHaptic(10);
    setMenuOpen(true);
  };

  const closeMenu = () => {
    tickHaptic(8);
    setMenuOpen(false);
  };

  // Smooth staggered reveal for each drawer element (vertical-only to avoid competing with panel slide)
  const staggerStyle = (delayMs: number, durationMs = 640) => ({
    opacity: menuOpen ? 1 : 0,
    transform: menuOpen ? 'translate3d(0, 0, 0)' : 'translate3d(0, 14px, 0)',
    transition: menuOpen
      ? `opacity ${durationMs}ms ${SHEET_EASE} ${delayMs}ms, transform ${durationMs + 80}ms ${SHEET_EASE} ${delayMs}ms`
      : `opacity 200ms ${SHEET_EASE} 0ms, transform 220ms ${SHEET_EASE} 0ms`,
  });

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${
          overHero && !scrolled
            ? 'bg-transparent'
            : 'bg-[#080909]/90 border-b border-[#F2F0EB]/10'
        }`}
      >
        <div className="relative mx-auto flex w-full max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-8 h-14 sm:h-16">
          {/* Top-left: Minimal circular "+" trigger */}
          <button
            type="button"
            onClick={openMenu}
            aria-label="Open Sahabaclub menu"
            aria-expanded={menuOpen}
            className="group inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-[#F2F0EB]/28 bg-[#080909]/35 backdrop-blur-sm text-[#F2F0EB] hover:bg-[#F2F0EB] hover:text-[#080909] hover:border-[#F2F0EB] active:scale-[0.95] transition-all duration-300 cursor-pointer shrink-0"
          >
            <Plus
              className={`w-3 h-3 sm:w-3.5 sm:h-3.5 stroke-[1.6] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                menuOpen ? 'rotate-45' : 'group-hover:rotate-90'
              }`}
            />
          </button>

          {/* Top-center: Official brand logo aligned to the exact header midline */}
          <Link
            to={isSahaba ? '/shop' : '/'}
            aria-label={isSahaba ? 'Sahaba Home' : 'Sahabaclub Home'}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-7 sm:h-8 inline-flex items-center justify-center hover:opacity-75 transition-opacity"
          >
            <img
              src={resolveAssetUrl(isSahaba ? SAHABA_LOGO_PATH : SAHABACLUB_LOGO_PATH)}
              alt={isSahaba ? 'Sahaba' : 'Sahabaclub'}
              referrerPolicy="no-referrer"
              className={
                isSahaba
                  ? 'h-[20px] sm:h-[23px] w-auto block brightness-0 invert opacity-95 select-none'
                  : 'h-[18px] sm:h-[21px] w-auto block brightness-0 invert opacity-95 select-none'
              }
            />
          </Link>

          {/* Top-right: Minimal text-only frosted pill switching between Shop (Sahaba) and Club (Sahabaclub) */}
          <Link
            to={isSahaba ? '/' : '/shop'}
            onClick={(e) => {
              const target = isSahaba ? '/' : '/shop';
              if (onNavigate) {
                e.preventDefault();
                onNavigate(target);
              } else {
                tickHaptic(10);
              }
            }}
            aria-label={isSahaba ? 'Open Sahabaclub Community' : 'Open Sahaba Shop'}
            className="inline-flex items-center justify-center h-7 sm:h-8 px-3 sm:px-3.5 rounded-full border border-[#F2F0EB]/28 bg-[#080909]/35 backdrop-blur-sm text-[#F2F0EB] font-display text-[9.5px] sm:text-[10px] font-medium uppercase leading-none tracking-[0.14em] hover:bg-[#F2F0EB] hover:text-[#080909] hover:border-[#F2F0EB] active:scale-[0.95] transition-all duration-300 whitespace-nowrap shrink-0"
          >
            {isSahaba ? 'Club' : 'Shop'}
          </Link>
        </div>
      </header>

      {/* Slow, blurred, staggered GPU-composited slide-over drawer */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Discover Sahabaclub"
        aria-hidden={!menuOpen}
        className={`fixed inset-0 z-[70] ${
          menuOpen ? 'pointer-events-auto visible' : 'pointer-events-none invisible'
        }`}
        style={{
          transition: menuOpen ? 'visibility 0s linear 0s' : 'visibility 0s linear 840ms',
        }}
      >
        {/* Static frosted blur + opacity fade (avoids per-frame blur re-rasterization jank) */}
        <div
          onClick={closeMenu}
          style={{
            opacity: menuOpen ? 1 : 0,
            transition: menuOpen
              ? `opacity 900ms ${SHEET_EASE}`
              : `opacity 720ms ${SHEET_EASE}`,
          }}
          className="absolute inset-0 bg-[#080909]/58 backdrop-blur-md [-webkit-backdrop-filter:blur(12px)] touch-none will-change-[opacity]"
        />

        {/* Single hardware-promoted sliding panel */}
        <aside
          style={{
            transform: menuOpen ? 'translate3d(0, 0, 0)' : 'translate3d(-100%, 0, 0)',
            transition: menuOpen
              ? `transform 980ms ${SHEET_EASE}`
              : `transform 760ms ${SHEET_EASE}`,
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
          }}
          className="relative z-10 h-full w-full max-w-[460px] bg-[#F2F0EB]/96 backdrop-blur-xl [-webkit-backdrop-filter:blur(24px)] text-[#080909] flex flex-col justify-between shadow-[10px_0_40px_rgba(0,0,0,0.45)] will-change-transform"
        >
          {/* Sheet Header */}
          <div
            style={{
              opacity: menuOpen ? 1 : 0,
              transition: menuOpen
                ? `opacity 540ms ${SHEET_EASE} 180ms`
                : `opacity 180ms ${SHEET_EASE} 0ms`,
            }}
            className="relative flex items-center justify-between px-4 h-12 border-b border-[#080909]/8 shrink-0"
          >
            <button
              type="button"
              onClick={closeMenu}
              aria-label="Close menu"
              className="inline-flex items-center justify-center w-8 h-8 rounded-full text-[#080909] hover:bg-[#080909]/8 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5 stroke-[1.6]" />
            </button>
            <Link
              to="/"
              onClick={closeMenu}
              aria-label="Sahabaclub Home"
              className="absolute left-1/2 -translate-x-1/2 inline-flex items-center"
            >
              <img
                src={resolveAssetUrl(SAHABACLUB_LOGO_PATH)}
                alt="Sahabaclub"
                referrerPolicy="no-referrer"
                className="h-[17px] w-auto select-none"
              />
            </Link>
            <div className="w-8" aria-hidden="true" />
          </div>

          {/* Inner content with staggered per-element entrance */}
          <div className="flex-1 overflow-y-auto overscroll-contain px-4 pt-3 pb-4 flex flex-col">
            {/* Compact featured visual banner card */}
            <Link
              to={`/events/${featuredEvent.slug}`}
              onClick={closeMenu}
              style={staggerStyle(260, 700)}
              className="group relative block w-full h-[128px] sm:h-[142px] rounded-xl overflow-hidden bg-[#080909] shrink-0 will-change-[transform,opacity]"
            >
              <img
                src={resolveAssetUrl(featuredEvent.coverImage || HERO_IMAGE_PATH)}
                alt={`${featuredEvent.title} ${featuredEvent.edition}`}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-[50%_38%] grayscale transition-transform duration-700 group-hover:scale-[1.04]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-[#080909]/88 via-[#080909]/55 to-transparent"
              />
              <div className="relative z-10 h-full p-3.5 flex flex-col justify-between text-[#F2F0EB]">
                <p className="font-mono text-[8.5px] uppercase tracking-[0.18em] text-[#A8A8A2]">
                  {featuredEvent.status} · Edition {featuredEvent.edition}
                </p>
                <div>
                  <p className="font-display text-lg sm:text-xl font-extrabold uppercase tracking-[-0.025em] leading-[0.95]">
                    {featuredEvent.title} {featuredEvent.edition}
                  </p>
                  <p className="mt-0.5 text-[10px] text-[#F2F0EB]/75">
                    {featuredEvent.location}
                  </p>
                  <span className="mt-2 inline-flex items-center px-2.5 py-1 bg-[#F2F0EB] text-[#080909] text-[8.5px] font-display font-bold uppercase tracking-[0.14em]">
                    {featuredEvent.status === 'Registration Open' ? 'Register Now' : 'View Edition'}
                  </span>
                </div>
              </div>
            </Link>

            {/* Refined compact editorial page links — staggered one by one */}
            <nav aria-label="Primary pages" className="mt-4 flex flex-col">
              {SHEET_LINKS.map((item, idx) => {
                const active =
                  item.to === location.pathname ||
                  (item.to.includes('#') && location.pathname + location.hash === item.to);
                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    onClick={closeMenu}
                    style={staggerStyle(360 + idx * 65, 620)}
                    className={`flex items-center justify-between py-1.5 text-[15.5px] font-display font-medium tracking-[-0.015em] hover:opacity-60 will-change-[transform,opacity] ${
                      active ? 'text-[#080909]' : 'text-[#080909]/88'
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.chevron && <ChevronRight className="w-3.5 h-3.5 text-[#080909]/50 stroke-[1.75]" />}
                  </Link>
                );
              })}
            </nav>

            <div className="flex-1 min-h-3" />

            {/* Compact bottom utility block — staggered elements */}
            <div className="pt-3.5 border-t border-[#080909]/10 space-y-2.5 shrink-0">
              <div
                style={staggerStyle(760, 580)}
                className="flex items-center justify-between gap-3 will-change-[transform,opacity]"
              >
                <p className="text-[10.5px] text-[#555650]">
                  Runs, gatherings &amp; notices
                </p>
                <Link
                  to="/admin"
                  onClick={closeMenu}
                  className="inline-flex items-center justify-center h-7 px-3 rounded-full border border-[#080909]/25 text-[10px] font-medium text-[#080909] hover:bg-[#080909] hover:text-[#F2F0EB] transition-colors whitespace-nowrap"
                >
                  {isAdmin ? 'Dashboard' : 'Admin'}
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <Link
                  to="/contact"
                  onClick={closeMenu}
                  style={staggerStyle(820, 580)}
                  className="flex flex-col items-center justify-center gap-1 py-2.5 rounded-lg bg-[#E7E4DD] text-[#080909] hover:bg-[#DDD9D0] transition-colors will-change-[transform,opacity]"
                >
                  <Headphones className="w-3.5 h-3.5 stroke-[1.6]" />
                  <span className="text-[10px] font-medium">Contact</span>
                </Link>

                <Link
                  to="/gallery"
                  onClick={closeMenu}
                  style={staggerStyle(880, 580)}
                  className="flex flex-col items-center justify-center gap-1 py-2.5 rounded-lg bg-[#E7E4DD] text-[#080909] hover:bg-[#DDD9D0] transition-colors will-change-[transform,opacity]"
                >
                  <ImageIcon className="w-3.5 h-3.5 stroke-[1.6]" />
                  <span className="text-[10px] font-medium">Gallery</span>
                </Link>

                <Link
                  to="/events"
                  onClick={closeMenu}
                  style={staggerStyle(940, 580)}
                  className="flex flex-col items-center justify-center gap-1 py-2.5 rounded-lg bg-[#E7E4DD] text-[#080909] hover:bg-[#DDD9D0] transition-colors will-change-[transform,opacity]"
                >
                  <Calendar className="w-3.5 h-3.5 stroke-[1.6]" />
                  <span className="text-[10px] font-medium">Events</span>
                </Link>
              </div>

              <Link
                to="/join"
                onClick={closeMenu}
                style={staggerStyle(1000, 640)}
                className="flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl bg-[#080909] text-[#F2F0EB] hover:bg-[#171817] transition-colors will-change-[transform,opacity]"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-7 h-7 rounded-full border border-[#F2F0EB]/35 flex items-center justify-center shrink-0">
                    <Plus className="w-3 h-3" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-display text-xs font-bold leading-tight truncate">
                      Become a Companion
                    </p>
                    <p className="text-[9.5px] text-[#A8A8A2] truncate">
                      Companions Towards Akhirah.
                    </p>
                  </div>
                </div>
                <span className="w-6 h-6 rounded-full border border-[#F2F0EB]/25 flex items-center justify-center shrink-0">
                  <ChevronRight className="w-3 h-3" />
                </span>
              </Link>
            </div>
          </div>
        </aside>
      </div>

      {/* Bookmarks drawer */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Saved bookmarks"
          className="fixed inset-0 z-[75] flex justify-end bg-[#080909]/70"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="w-full max-w-md bg-[#171817] text-[#F2F0EB] h-full border-l border-[#F2F0EB]/15 flex flex-col animate-page-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-5 border-b border-[#F2F0EB]/10">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#A8A8A2]">
                  Saved on this device
                </p>
                <h2 className="font-display text-lg font-bold tracking-tight mt-0.5">
                  Bookmarks
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close bookmarks"
                className="w-9 h-9 inline-flex items-center justify-center rounded-full border border-[#F2F0EB]/30 hover:bg-[#F2F0EB] hover:text-[#080909] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-6">
              {bookmarks.length === 0 ? (
                <p className="text-sm text-[#A8A8A2] leading-relaxed">
                  No pages or runs saved yet. Tap the bookmark icon on any page or event to return to it quickly.
                </p>
              ) : (
                <ul className="divide-y divide-[#F2F0EB]/10">
                  {bookmarks.map((item) => (
                    <li key={item.path} className="py-4 flex items-center justify-between gap-4">
                      <Link
                        to={item.path}
                        className="group min-w-0 flex-1"
                        onClick={() => setDrawerOpen(false)}
                      >
                        <p className="text-[11px] uppercase tracking-[0.16em] text-[#A8A8A2]">
                          {item.type}
                        </p>
                        <p className="font-display text-base font-semibold text-[#F2F0EB] group-hover:underline truncate mt-0.5">
                          {item.label}
                        </p>
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeBookmark(item.path)}
                        aria-label={`Remove ${item.label}`}
                        className="p-2 text-[#A8A8A2] hover:text-[#F2F0EB] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
