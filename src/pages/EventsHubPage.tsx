import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { SeoHead } from '../components/SeoHead';
import { EventsBottomNav } from '../components/EventsBottomNav';
import { useAuth } from '../context/AuthContext';
import { resolveAssetUrl } from '../lib/validation';
import { EVENTS_HUB_BG_IMAGE_PATH } from '../types';

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

function tickHaptic(ms = 10) {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(ms);
    }
  } catch {
    // ignore unsupported platforms
  }
}

export function EventsHubPage() {
  const navigate = useNavigate();
  const { user, isAdmin, signInWithGoogle, authError } = useAuth();
  const [isLeaving, setIsLeaving] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const leavingRef = useRef(false);
  const navTimerRef = useRef<number | null>(null);

  useEffect(() => {
    leavingRef.current = false;
    setIsLeaving(false);
    return () => {
      if (navTimerRef.current !== null) {
        window.clearTimeout(navTimerRef.current);
        navTimerRef.current = null;
      }
    };
  }, []);

  const navigateSmooth = useCallback(
    (to: string) => {
      if (leavingRef.current) return;
      leavingRef.current = true;
      tickHaptic(10);

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) {
        navigate(to);
        return;
      }

      setIsLeaving(true);
      navTimerRef.current = window.setTimeout(() => {
        navigate(to);
      }, 340);
    },
    [navigate],
  );

  const handleLoginClick = async () => {
    tickHaptic(10);
    if (user) {
      if (isAdmin) {
        navigateSmooth('/admin');
      } else {
        setProfileOpen(true);
      }
      return;
    }
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div className="relative w-full h-[100svh] min-h-[100svh] overflow-hidden bg-[#080909] text-[#F2F0EB] flex flex-col justify-between select-none">
      <SeoHead
        title="Explore Events | Sahabaclub"
        description="Explore Sahabaclub runs and community gatherings. Discover upcoming and archived editions or sign in to your account."
      />

      {/* Full-bleed moody Sahabaclub background photograph */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          opacity: isLeaving ? 0 : 1,
          transform: isLeaving ? 'scale(1.05)' : 'scale(1)',
          transition: `opacity 420ms ${EASE}, transform 560ms ${EASE}`,
        }}
      >
        <img
          src={resolveAssetUrl(EVENTS_HUB_BG_IMAGE_PATH)}
          alt=""
          referrerPolicy="no-referrer"
          draggable={false}
          className="w-full h-full object-cover object-[52%_54%] grayscale brightness-[0.42] contrast-[1.08] animate-hero-image"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#080909]/76 via-[#080909]/42 to-[#080909]/88" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(8,9,9,0.12)_0%,rgba(8,9,9,0.68)_100%)]" />
      </div>

      {/* Unified brand header */}
      <Navbar overHero onNavigate={navigateSmooth} />

      {/* Centered Explore Events hub stack */}
      <main
        className={`relative z-10 flex-1 flex flex-col items-center justify-center px-6 pt-14 pb-20 ${
          isLeaving ? 'will-change-[transform,opacity]' : ''
        }`}
        style={
          isLeaving
            ? {
                opacity: 0,
                transform: 'translate3d(0, -14px, 0) scale(0.97)',
                transition: `opacity 320ms ${EASE}, transform 420ms ${EASE}`,
              }
            : {
                transition: `opacity 320ms ${EASE}, transform 420ms ${EASE}`,
              }
        }
      >
        <h1 className="animate-hero-reveal font-display text-[clamp(1.45rem,5vw,2.4rem)] font-medium uppercase tracking-[0.22em] text-[#F2F0EB] text-center leading-tight drop-shadow-[0_2px_20px_rgba(0,0,0,0.6)]">
          Explore Events
        </h1>

        <div className="mt-8 sm:mt-9 w-full max-w-[296px] flex flex-col gap-3.5 animate-hero-reveal-delay">
          {/* Secondary outlined glass pill: Discover */}
          <Link
            to="/events/discover"
            onClick={(e) => {
              e.preventDefault();
              navigateSmooth('/events/discover');
            }}
            className="w-full h-12 rounded-full border border-[#F2F0EB]/42 bg-white/8 backdrop-blur-md [-webkit-backdrop-filter:blur(12px)] text-[#F2F0EB] font-body text-[14px] font-medium tracking-[0.04em] inline-flex items-center justify-center hover:bg-white/16 hover:border-[#F2F0EB]/68 active:scale-[0.97] transition-all duration-200"
          >
            Discover
          </Link>

          {/* Primary solid Sahabaclub brand pill: Login / Account */}
          <button
            type="button"
            onClick={handleLoginClick}
            disabled={signingIn}
            className="w-full h-12 rounded-full bg-[#F2F0EB] text-[#080909] font-body text-[14px] font-semibold tracking-[0.04em] inline-flex items-center justify-center hover:bg-white active:scale-[0.97] disabled:opacity-60 transition-all duration-200 cursor-pointer shadow-[0_6px_26px_rgba(0,0,0,0.35)]"
          >
            {signingIn
              ? 'Signing in...'
              : user
                ? isAdmin
                  ? 'Admin Dashboard'
                  : 'My Account'
                : 'Login'}
          </button>
        </div>

        {authError && (
          <p className="mt-5 max-w-[296px] text-center text-xs text-[#F2F0EB]/75 leading-relaxed">
            {authError}
          </p>
        )}
      </main>

      <EventsBottomNav
        activeTab="discover"
        onNavigate={navigateSmooth}
        profileOpenExternal={profileOpen}
        onProfileOpenChange={setProfileOpen}
      />
    </div>
  );
}
