import { useState, type FormEvent } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { SectionLabel } from '../components/SectionLabel';
import { SeoHead } from '../components/SeoHead';
import { SITE_CONFIG } from '../lib/siteConfig';
import { submitContactMessage } from '../lib/repository';
import { FIELD_LIMITS, isValidEmail } from '../lib/validation';
import { CONTACT_SUBJECTS, type ContactSubject } from '../types';

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState<ContactSubject>('General Enquiry');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [sentId, setSentId] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (name.trim().length < FIELD_LIMITS.fullName.min) {
      setError('Please enter your name.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < FIELD_LIMITS.message.min) {
      setError('Please include a brief message (at least 10 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const id = await submitContactMessage({ name, email, subject, message });
      setSentId(id);
      setName('');
      setEmail('');
      setMessage('');
    } catch {
      setError('Unable to send message right now. Please try again shortly.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#080909] text-[#F2F0EB]">
      <SeoHead
        title="Contact | Sahabaclub — Let's Connect"
        description="Reach Sahabaclub for general enquiries, community collaborations, and event partnerships."
      />
      <Navbar />

      <main className="pt-28 sm:pt-36 pb-24">
        <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-20">
          {/* Left info */}
          <div className="lg:col-span-5 space-y-10">
            <div>
              <SectionLabel index="01" title="Contact" />
              <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-extrabold uppercase tracking-[-0.035em] leading-[0.92]">
                Let&apos;s Connect.
              </h1>
              <p className="mt-6 text-base text-[#A8A8A2] leading-relaxed">
                For general enquiries, community collaborations, or event partnerships, send a note using the form. Messages go directly to our organizing team.
              </p>
            </div>

            <div className="divide-y divide-[#F2F0EB]/12 border-t border-[#F2F0EB]/12 text-sm">
              <div className="py-5">
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#77796C] mb-1.5">
                  General Enquiries
                </p>
                <p className="text-[#F2F0EB]">
                  {SITE_CONFIG.email || 'Use the contact form — direct email can be configured in site settings.'}
                </p>
              </div>
              <div className="py-5">
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#77796C] mb-1.5">
                  Collaborations &amp; Partnerships
                </p>
                <p className="text-[#A8A8A2]">
                  Select &ldquo;Community Collaboration&rdquo; or &ldquo;Event Partnership&rdquo; in the subject dropdown.
                </p>
              </div>
              <div className="py-5">
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#77796C] mb-1.5">
                  Instagram
                </p>
                {SITE_CONFIG.instagramUrl ? (
                  <a
                    href={SITE_CONFIG.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#F2F0EB] underline underline-offset-4"
                  >
                    {SITE_CONFIG.instagramHandle || 'Open Instagram'}
                  </a>
                ) : (
                  <p className="text-[#A8A8A2]">Handle configurable before launch.</p>
                )}
              </div>
              <div className="py-5">
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#77796C] mb-1.5">
                  WhatsApp
                </p>
                {SITE_CONFIG.whatsappUrl ? (
                  <a
                    href={SITE_CONFIG.whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#F2F0EB] underline underline-offset-4"
                  >
                    {SITE_CONFIG.whatsappNumber || 'Open WhatsApp'}
                  </a>
                ) : (
                  <p className="text-[#A8A8A2]">Community link configurable before launch.</p>
                )}
              </div>
            </div>
          </div>

          {/* Right form */}
          <div className="lg:col-span-7">
            <div className="bg-[#171817] border border-[#F2F0EB]/12 p-7 sm:p-10 lg:p-12">
              {sentId ? (
                <div className="space-y-5 py-8">
                  <div className="w-12 h-12 rounded-full bg-[#F2F0EB] text-[#080909] flex items-center justify-center">
                    <Check className="w-6 h-6" />
                  </div>
                  <h2 className="font-display text-3xl font-extrabold uppercase tracking-tight">
                    Message Sent.
                  </h2>
                  <p className="text-sm text-[#A8A8A2] leading-relaxed">
                    Thank you for reaching out. Our team has received your enquiry and will respond soon.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSentId(null)}
                    className="inline-flex items-center h-11 px-6 rounded-full border border-[#F2F0EB]/40 text-xs font-display font-bold uppercase tracking-[0.14em] hover:bg-[#F2F0EB] hover:text-[#080909] transition-colors cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="c-name" className="block text-[11px] uppercase tracking-[0.18em] text-[#A8A8A2] mb-2">
                        Name *
                      </label>
                      <input
                        id="c-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        maxLength={FIELD_LIMITS.fullName.max}
                        placeholder="Your name"
                        className="w-full bg-transparent border-b border-[#F2F0EB]/30 py-3 text-sm text-[#F2F0EB] placeholder:text-[#77796C] focus:border-[#F2F0EB] focus:outline-none"
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="c-email" className="block text-[11px] uppercase tracking-[0.18em] text-[#A8A8A2] mb-2">
                        Email *
                      </label>
                      <input
                        id="c-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        maxLength={FIELD_LIMITS.email.max}
                        placeholder="you@example.com"
                        className="w-full bg-transparent border-b border-[#F2F0EB]/30 py-3 text-sm text-[#F2F0EB] placeholder:text-[#77796C] focus:border-[#F2F0EB] focus:outline-none"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="c-subject" className="block text-[11px] uppercase tracking-[0.18em] text-[#A8A8A2] mb-2">
                      Subject *
                    </label>
                    <select
                      id="c-subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value as ContactSubject)}
                      className="w-full bg-[#171817] border-b border-[#F2F0EB]/30 py-3 text-sm text-[#F2F0EB] focus:border-[#F2F0EB] focus:outline-none"
                    >
                      {CONTACT_SUBJECTS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="c-msg" className="block text-[11px] uppercase tracking-[0.18em] text-[#A8A8A2] mb-2">
                      Message *
                    </label>
                    <textarea
                      id="c-msg"
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      maxLength={FIELD_LIMITS.message.max}
                      placeholder="How can we connect?"
                      className="w-full bg-transparent border border-[#F2F0EB]/25 p-4 text-sm text-[#F2F0EB] placeholder:text-[#77796C] focus:border-[#F2F0EB] focus:outline-none resize-y"
                      required
                    />
                  </div>

                  {error && (
                    <p className="text-xs text-[#F2F0EB] border border-[#F2F0EB]/30 px-4 py-3 bg-[#080909]/60">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 h-12 px-9 rounded-full bg-[#F2F0EB] text-[#080909] font-display text-xs font-bold uppercase tracking-[0.14em] hover:bg-white transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                    {!submitting && <ArrowRight className="w-4 h-4" />}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
