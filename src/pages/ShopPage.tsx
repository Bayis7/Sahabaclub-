import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { SeoHead } from '../components/SeoHead';
import { subscribeNewsletter } from '../lib/repository';
import { isValidEmail, resolveAssetUrl } from '../lib/validation';
import { SAHABA_LOGO_PATH } from '../types';

export function ShopPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [joined, setJoined] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const trimmed = email.trim();
    if (!isValidEmail(trimmed)) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      await subscribeNewsletter(trimmed);
      setJoined(true);
      setEmail('');
    } catch {
      setError('Unable to join the waitlist right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080909] text-[#F2F0EB] flex flex-col justify-between">
      <SeoHead
        title="Sahaba | Athleisure — Join the Waitlist"
        description="Sahaba is the athleisure clothing brand by Sahabaclub. Join the waitlist for early access when the first collection drops."
      />

      <Navbar brand="sahaba" />

      <main className="relative flex-1 flex flex-col items-center justify-center px-5 sm:px-8 pt-28 pb-20 overflow-hidden">
        {/* Subtle ambient radial glow behind the emblem */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(242,240,235,0.065)_0%,transparent_58%)]"
        />

        <div className="relative z-10 w-full max-w-md flex flex-col items-center text-center">
          {/* Uploaded Sahaba athleisure emblem logo */}
          <div className="animate-hero-reveal flex flex-col items-center">
            <img
              src={resolveAssetUrl(SAHABA_LOGO_PATH)}
              alt="Sahaba"
              referrerPolicy="no-referrer"
              className="w-44 sm:w-56 h-auto brightness-0 invert opacity-95 select-none"
            />
            <p className="mt-5 font-mono text-[10.5px] uppercase tracking-[0.34em] text-[#A8A8A2]">
              Sahaba · Athleisure
            </p>
          </div>

          <h1 className="animate-hero-reveal-delay mt-5 font-display text-3xl sm:text-4xl font-semibold tracking-[-0.025em] leading-[1.08] text-[#F2F0EB]">
            Join the Waitlist.
          </h1>

          <p className="animate-hero-reveal-delay mt-3.5 text-sm sm:text-[15px] text-[#A8A8A2] leading-relaxed max-w-sm">
            Our athleisure clothing line is in the works. Enter your email for early access when the first drop opens.
          </p>

          {/* Working Waitlist Form saving to Firestore */}
          <div className="animate-hero-reveal-late mt-8 w-full">
            {joined ? (
              <div className="rounded-2xl border border-[#F2F0EB]/20 bg-[#171817]/80 px-6 py-7 flex flex-col items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[#F2F0EB] text-[#080909] flex items-center justify-center">
                  <Check className="w-4 h-4 stroke-[2.2]" />
                </div>
                <p className="font-display text-lg font-semibold text-[#F2F0EB]">
                  You&apos;re on the waitlist.
                </p>
                <p className="text-xs text-[#A8A8A2] leading-relaxed max-w-xs">
                  We&apos;ll reach out when Sahaba&apos;s first collection opens.
                </p>
                <button
                  type="button"
                  onClick={() => setJoined(false)}
                  className="mt-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#A8A8A2] hover:text-[#F2F0EB] transition-colors cursor-pointer"
                >
                  Add another email
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="w-full flex flex-col gap-3" noValidate>
                <input
                  type="email"
                  name="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Enter your email"
                  aria-label="Email address for Sahaba waitlist"
                  autoComplete="email"
                  required
                  className="w-full h-12 px-5 rounded-full border border-[#F2F0EB]/22 bg-[#111211]/90 text-sm text-[#F2F0EB] placeholder:text-[#77796C] text-center focus:outline-none focus:border-[#F2F0EB]/55 transition-colors"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-12 rounded-full bg-[#F2F0EB] text-[#080909] font-display text-[11.5px] font-semibold uppercase tracking-[0.16em] hover:bg-white active:scale-[0.97] disabled:opacity-60 transition-all duration-200 cursor-pointer"
                >
                  {submitting ? 'Joining...' : 'Join Waitlist'}
                </button>
                {error && (
                  <p className="text-xs text-[#F2F0EB]/80 mt-1" role="alert">
                    {error}
                  </p>
                )}
              </form>
            )}
          </div>
        </div>
      </main>

      {/* Dedicated minimal Sahaba brand footer linking cleanly back to Sahabaclub community */}
      <footer className="relative z-10 border-t border-[#F2F0EB]/10 px-5 sm:px-8 py-6">
        <div className="mx-auto max-w-[1440px] flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#8F8F89]">
          <div className="flex items-center gap-3">
            <img
              src={resolveAssetUrl(SAHABA_LOGO_PATH)}
              alt="Sahaba"
              referrerPolicy="no-referrer"
              className="h-3.5 w-auto brightness-0 invert opacity-80 select-none"
            />
            <span aria-hidden="true" className="h-3 w-px bg-[#F2F0EB]/16" />
            <span className="font-mono text-[10px] uppercase tracking-[0.18em]">
              Athleisure
            </span>
          </div>

          <div className="flex items-center gap-5 tracking-[0.04em]">
            <Link to="/" className="hover:text-[#F2F0EB] transition-colors">
              Sahabaclub Community
            </Link>
            <Link to="/events" className="hover:text-[#F2F0EB] transition-colors">
              Events
            </Link>
            <Link to="/contact" className="hover:text-[#F2F0EB] transition-colors">
              Contact
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
