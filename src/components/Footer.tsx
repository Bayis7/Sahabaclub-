import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { SITE_CONFIG } from '../lib/siteConfig';
import { subscribeNewsletter } from '../lib/repository';
import { isValidEmail, resolveAssetUrl } from '../lib/validation';
import { SAHABACLUB_LOGO_PATH } from '../types';

export function Footer() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  async function handleSubscribe(e: FormEvent) {
    e.preventDefault();
    setErrorMsg('');
    if (!isValidEmail(email)) {
      setErrorMsg('Please enter a valid email address.');
      setStatus('error');
      return;
    }
    setStatus('submitting');
    try {
      await subscribeNewsletter(email);
      setEmail('');
      setStatus('success');
    } catch {
      setErrorMsg('Unable to subscribe right now. Please try again shortly.');
      setStatus('error');
    }
  }

  return (
    <footer className="bg-[#080909] text-[#F2F0EB] border-t border-[#F2F0EB]/12">
      <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12 py-16 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8">
          {/* Brand column */}
          <div className="lg:col-span-5 space-y-5">
            <Link to="/" className="inline-block" aria-label="Sahabaclub Home">
              <img
                src={resolveAssetUrl(SAHABACLUB_LOGO_PATH)}
                alt="Sahabaclub"
                referrerPolicy="no-referrer"
                className="h-6 sm:h-7 w-auto brightness-0 invert"
              />
            </Link>
            <p className="font-display text-xs uppercase tracking-[0.22em] text-[#A8A8A2]">
              {SITE_CONFIG.taglinePrimary} {SITE_CONFIG.taglineSecondary}
            </p>
            <p className="text-sm text-[#A8A8A2] max-w-sm leading-relaxed">
              A running and community platform built around faith, movement, discipline, brotherhood and meaningful companionship.
            </p>
          </div>

          {/* Navigation column */}
          <div className="lg:col-span-2 space-y-4">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#77796C]">
              Explore
            </p>
            <ul className="space-y-2.5 text-sm text-[#A8A8A2]">
              <li><Link to="/our-story" className="hover:text-[#F2F0EB] transition-colors">Our Story</Link></li>
              <li><Link to="/events" className="hover:text-[#F2F0EB] transition-colors">Events</Link></li>
              <li><Link to="/community" className="hover:text-[#F2F0EB] transition-colors">Community</Link></li>
              <li><Link to="/join" className="hover:text-[#F2F0EB] transition-colors">Join Sahabaclub</Link></li>
              <li><Link to="/gallery" className="hover:text-[#F2F0EB] transition-colors">Gallery</Link></li>
              <li><Link to="/contact" className="hover:text-[#F2F0EB] transition-colors">Contact</Link></li>
            </ul>
          </div>

          {/* Connect column */}
          <div className="lg:col-span-2 space-y-4">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#77796C]">
              Connect
            </p>
            <ul className="space-y-2.5 text-sm text-[#A8A8A2]">
              <li>
                {SITE_CONFIG.instagramUrl ? (
                  <a
                    href={SITE_CONFIG.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#F2F0EB] transition-colors"
                  >
                    Instagram
                  </a>
                ) : (
                  <Link to="/contact" className="hover:text-[#F2F0EB] transition-colors">
                    Instagram (via Contact)
                  </Link>
                )}
              </li>
              <li>
                {SITE_CONFIG.whatsappUrl ? (
                  <a
                    href={SITE_CONFIG.whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#F2F0EB] transition-colors"
                  >
                    WhatsApp
                  </a>
                ) : (
                  <Link to="/contact" className="hover:text-[#F2F0EB] transition-colors">
                    WhatsApp (via Contact)
                  </Link>
                )}
              </li>
              <li>
                {SITE_CONFIG.email ? (
                  <a href={`mailto:${SITE_CONFIG.email}`} className="hover:text-[#F2F0EB] transition-colors">
                    {SITE_CONFIG.email}
                  </a>
                ) : (
                  <Link to="/contact" className="hover:text-[#F2F0EB] transition-colors">
                    Send an Enquiry
                  </Link>
                )}
              </li>
              <li className="pt-2">
                <Link to="/admin" className="text-xs uppercase tracking-[0.14em] text-[#77796C] hover:text-[#F2F0EB] transition-colors">
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter column */}
          <div className="lg:col-span-3 space-y-4">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#77796C]">
              Updates
            </p>
            <p className="text-sm text-[#A8A8A2] leading-relaxed">
              Receive notices when new runs and gatherings open.
            </p>
            {status === 'success' ? (
              <div className="flex items-center gap-2 text-sm text-[#F2F0EB] py-3 border-b border-[#F2F0EB]/40">
                <Check className="w-4 h-4 shrink-0" />
                <span>You are on the list.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2" noValidate>
                <div className="flex items-center border-b border-[#F2F0EB]/35 focus-within:border-[#F2F0EB] transition-colors">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email address"
                    aria-label="Email address for updates"
                    className="w-full bg-transparent py-3 text-sm text-[#F2F0EB] placeholder:text-[#77796C] focus:outline-none"
                    required
                  />
                  <button
                    type="submit"
                    disabled={status === 'submitting'}
                    aria-label="Subscribe to newsletter"
                    className="p-2 text-[#F2F0EB] hover:translate-x-0.5 transition-transform disabled:opacity-50 cursor-pointer"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
                {status === 'error' && (
                  <p className="text-xs text-[#F2F0EB]/80">{errorMsg}</p>
                )}
              </form>
            )}
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-[#F2F0EB]/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#77796C]">
          <p>© {new Date().getFullYear()} Sahabaclub. All rights reserved.</p>
          <p className="uppercase tracking-[0.16em]">Faith · Movement · Brotherhood</p>
        </div>
      </div>
    </footer>
  );
}
