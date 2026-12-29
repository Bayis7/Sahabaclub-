import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Home, LogOut, Search, Shield, User, Users, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export type EventsTab = 'home' | 'discover' | 'connect' | 'profile';

function tickHaptic(ms = 10) {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(ms);
    }
  } catch {
    // ignore unsupported platforms
  }
}

export function EventsBottomNav({
  activeTab,
  onNavigate,
  profileOpenExternal,
  onProfileOpenChange,
}: {
  activeTab: EventsTab;
  onNavigate?: (to: string) => void;
  profileOpenExternal?: boolean;
  onProfileOpenChange?: (open: boolean) => void;
}) {
  const { user, isAdmin, signInWithGoogle, logOut } = useAuth();
  const [internalProfileOpen, setInternalProfileOpen] = useState(false);
  const [signingIn, setSigningIn] = useState(false);

  const profileOpen = profileOpenExternal ?? internalProfileOpen;
  const setProfileOpen = onProfileOpenChange ?? setInternalProfileOpen;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setProfileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setProfileOpen]);

  const go = (to: string, e?: React.MouseEvent) => {
    if (onNavigate) {
      e?.preventDefault();
      onNavigate(to);
    } else {
      tickHaptic(10);
    }
  };

  const handleSignOut = async () => {
    tickHaptic(8);
    await logOut();
    setProfileOpen(false);
  };

  const tabClass = (tab: EventsTab) =>
    `flex flex-col items-center justify-center gap-1 active:scale-[0.94] transition-all cursor-pointer ${
      activeTab === tab
        ? 'text-[#F2F0EB]'
        : 'text-[#8F8F89] hover:text-[#F2F0EB]'
    }`;

  return (
    <>
      <nav
        aria-label="Events navigation"
        className="fixed bottom-0 left-0 right-0 z-40 w-full bg-[#080909]/92 backdrop-blur-md [-webkit-backdrop-filter:blur(12px)] border-t border-[#F2F0EB]/10 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="mx-auto max-w-lg grid grid-cols-4 h-[62px]">
          <Link to="/" onClick={(e) => go('/', e)} className={tabClass('home')}>
            <Home
              className={`w-[18px] h-[18px] ${
                activeTab === 'home' ? 'stroke-[2]' : 'stroke-[1.6]'
              }`}
            />
            <span className="font-body text-[10px] font-medium tracking-[0.02em]">
              Home
            </span>
          </Link>

          <Link
            to="/events/discover"
            onClick={(e) => go('/events/discover', e)}
            className={tabClass('discover')}
          >
            <Search
              className={`w-[18px] h-[18px] ${
                activeTab === 'discover' ? 'stroke-[2.1]' : 'stroke-[1.6]'
              }`}
            />
            <span className="font-body text-[10px] font-medium tracking-[0.02em]">
              Discover
            </span>
          </Link>

          <Link
            to="/community"
            onClick={(e) => go('/community', e)}
            className={tabClass('connect')}
          >
            <Users
              className={`w-[18px] h-[18px] ${
                activeTab === 'connect' ? 'stroke-[2]' : 'stroke-[1.6]'
              }`}
            />
            <span className="font-body text-[10px] font-medium tracking-[0.02em]">
              Connect
            </span>
          </Link>

          <button
            type="button"
            onClick={() => {
              tickHaptic(10);
              setProfileOpen(true);
            }}
            className={`flex flex-col items-center justify-center gap-1 active:scale-[0.94] transition-all cursor-pointer ${
              profileOpen || activeTab === 'profile'
                ? 'text-[#F2F0EB]'
                : 'text-[#8F8F89] hover:text-[#F2F0EB]'
            }`}
          >
            <User
              className={`w-[18px] h-[18px] ${
                profileOpen || activeTab === 'profile' ? 'stroke-[2]' : 'stroke-[1.6]'
              }`}
            />
            <span className="font-body text-[10px] font-medium tracking-[0.02em]">
              Profile
            </span>
          </button>
        </div>
      </nav>

      {/* Minimal member account sheet */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Sahabaclub account"
        aria-hidden={!profileOpen}
        className={`fixed inset-0 z-[80] flex items-end sm:items-center justify-center ${
          profileOpen ? 'pointer-events-auto visible' : 'pointer-events-none invisible'
        }`}
        style={{
          transition: profileOpen ? 'visibility 0s linear 0s' : 'visibility 0s linear 320ms',
        }}
      >
        <div
          onClick={() => setProfileOpen(false)}
          className="absolute inset-0 bg-[#080909]/70 backdrop-blur-sm [-webkit-backdrop-filter:blur(8px)] transition-opacity duration-300"
          style={{ opacity: profileOpen ? 1 : 0 }}
        />
        <div
          className="relative z-10 w-full max-w-md bg-[#171817] text-[#F2F0EB] border-t sm:border border-[#F2F0EB]/14 sm:rounded-2xl rounded-t-2xl p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] transition-all duration-300"
          style={{
            opacity: profileOpen ? 1 : 0,
            transform: profileOpen ? 'translate3d(0, 0, 0)' : 'translate3d(0, 24px, 0)',
          }}
        >
          <div className="flex items-center justify-between pb-4 border-b border-[#F2F0EB]/10">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#A8A8A2]">
                Sahabaclub Account
              </p>
              <h2 className="font-display text-lg font-semibold mt-0.5">
                {user ? user.displayName || 'Member' : 'Sign in'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setProfileOpen(false)}
              aria-label="Close profile panel"
              className="w-8 h-8 rounded-full border border-[#F2F0EB]/20 inline-flex items-center justify-center text-[#F2F0EB] hover:bg-[#F2F0EB] hover:text-[#080909] transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {user ? (
            <div className="mt-5 space-y-4">
              <div className="space-y-1">
                <p className="text-xs text-[#A8A8A2]">Signed in as</p>
                <p className="text-sm text-[#F2F0EB] font-medium truncate">{user.email}</p>
              </div>

              <div className="flex flex-col gap-2.5 pt-2">
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={(e) => {
                      setProfileOpen(false);
                      go('/admin', e);
                    }}
                    className="w-full h-11 rounded-full bg-[#F2F0EB] text-[#080909] font-display text-[11px] font-semibold uppercase tracking-[0.12em] inline-flex items-center justify-center gap-2 hover:bg-white transition-colors"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    <span>Open Admin Dashboard</span>
                  </Link>
                )}
                <Link
                  to="/join"
                  onClick={(e) => {
                    setProfileOpen(false);
                    go('/join', e);
                  }}
                  className="w-full h-11 rounded-full border border-[#F2F0EB]/28 text-[#F2F0EB] font-display text-[11px] font-semibold uppercase tracking-[0.12em] inline-flex items-center justify-center hover:bg-[#F2F0EB]/10 transition-colors"
                >
                  Apply to Join Club
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full h-11 rounded-full border border-[#F2F0EB]/14 text-[#A8A8A2] font-body text-xs font-medium inline-flex items-center justify-center gap-2 hover:text-[#F2F0EB] hover:border-[#F2F0EB]/30 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              <p className="text-sm text-[#A8A8A2] leading-relaxed">
                Sign in with your Google account to manage events or access your Sahabaclub profile.
              </p>
              <button
                type="button"
                onClick={async () => {
                  setSigningIn(true);
                  try {
                    await signInWithGoogle();
                    setProfileOpen(false);
                  } finally {
                    setSigningIn(false);
                  }
                }}
                disabled={signingIn}
                className="w-full h-11 rounded-full bg-[#F2F0EB] text-[#080909] font-display text-[11px] font-semibold uppercase tracking-[0.12em] hover:bg-white disabled:opacity-60 transition-colors cursor-pointer"
              >
                {signingIn ? 'Signing in...' : 'Continue with Google'}
              </button>
              <Link
                to="/join"
                onClick={(e) => {
                  setProfileOpen(false);
                  go('/join', e);
                }}
                className="w-full h-11 rounded-full border border-[#F2F0EB]/28 text-[#F2F0EB] font-display text-[11px] font-semibold uppercase tracking-[0.12em] inline-flex items-center justify-center hover:bg-[#F2F0EB]/10 transition-colors"
              >
                Join Club
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
