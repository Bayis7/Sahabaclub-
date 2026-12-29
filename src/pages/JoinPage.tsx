import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { SectionLabel } from '../components/SectionLabel';
import { SeoHead } from '../components/SeoHead';
import { submitMemberApplication } from '../lib/repository';
import { FIELD_LIMITS, isValidEmail } from '../lib/validation';
import {
  AGE_RANGES,
  FITNESS_INTERESTS,
  RUNNING_EXPERIENCES,
  type AgeRange,
  type RunningExperience,
} from '../types';

export function JoinPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [ageRange, setAgeRange] = useState<AgeRange>('18-24');
  const [runningExperience, setRunningExperience] = useState<RunningExperience>('Beginner');
  const [interests, setInterests] = useState<string[]>(['Fajr Runs']);
  const [applicationReason, setApplicationReason] = useState('');
  const [consent, setConsent] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  function toggleInterest(item: string) {
    setInterests((prev) =>
      prev.includes(item)
        ? prev.filter((x) => x !== item)
        : prev.length < FIELD_LIMITS.maxInterests
          ? [...prev, item]
          : prev,
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');

    if (fullName.trim().length < FIELD_LIMITS.fullName.min) {
      setError('Please enter your full name.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (phone.trim().length < FIELD_LIMITS.phone.min) {
      setError('Please enter a valid mobile number.');
      return;
    }
    if (city.trim().length < FIELD_LIMITS.city.min) {
      setError('Please enter your city.');
      return;
    }
    if (interests.length === 0) {
      setError('Please select at least one fitness interest.');
      return;
    }
    if (applicationReason.trim().length < FIELD_LIMITS.applicationReason.min) {
      setError('Please share a brief note on why you want to join (at least 10 characters).');
      return;
    }
    if (!consent) {
      setError('Please confirm consent to proceed with your application.');
      return;
    }

    setSubmitting(true);
    try {
      const id = await submitMemberApplication({
        fullName,
        email,
        phone,
        city,
        ageRange,
        runningExperience,
        interests,
        applicationReason,
        consent,
      });
      setSubmittedId(id);
    } catch {
      setError('We could not submit your application right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#080909] text-[#F2F0EB]">
      <SeoHead
        title="Join Sahabaclub | Become a Companion"
        description="Apply to join Sahabaclub — a running and community platform built on faith, movement, discipline, and brotherhood."
      />
      <Navbar />

      <main className="pt-28 sm:pt-36 pb-24">
        <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-20">
          {/* Left editorial column */}
          <div className="lg:col-span-5 space-y-8">
            <SectionLabel index="01" title="Membership" />
            <h1 className="font-display text-5xl sm:text-6xl font-extrabold uppercase tracking-[-0.035em] leading-[0.94]">
              Become a Companion.
            </h1>
            <p className="text-base sm:text-lg text-[#A8A8A2] leading-relaxed">
              Sahabaclub grows through people who value consistency, humility, and sincere brotherhood. Every application is reviewed privately by our organizers.
            </p>
            <div className="pt-6 border-t border-[#F2F0EB]/12 space-y-4 text-sm text-[#A8A8A2]">
              <p>No prior race times required.</p>
              <p>Your personal details remain strictly private and are never listed publicly.</p>
              <p>Companions Towards Akhirah.</p>
            </div>
          </div>

          {/* Right application form */}
          <div className="lg:col-span-7">
            <div className="bg-[#171817] border border-[#F2F0EB]/12 p-7 sm:p-10 lg:p-12">
              {submittedId ? (
                <div className="space-y-6 py-6">
                  <div className="w-12 h-12 rounded-full bg-[#F2F0EB] text-[#080909] flex items-center justify-center">
                    <Check className="w-6 h-6" />
                  </div>
                  <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight">
                    Application Received.
                  </h2>
                  <p className="text-base text-[#A8A8A2] leading-relaxed max-w-lg">
                    JazakAllah Khair for applying. Our team will review your submission and follow up regarding upcoming community runs.
                  </p>
                  <p className="font-mono text-xs text-[#77796C] uppercase tracking-[0.14em]">
                    Reference: {submittedId}
                  </p>
                  <div className="pt-4 flex flex-wrap gap-4">
                    <Link
                      to="/events"
                      className="inline-flex items-center gap-2 h-12 px-7 rounded-full bg-[#F2F0EB] text-[#080909] font-display text-xs font-bold uppercase tracking-[0.14em]"
                    >
                      <span>Explore Events</span>
                    </Link>
                    <Link
                      to="/"
                      className="inline-flex items-center gap-2 h-12 px-7 rounded-full border border-[#F2F0EB]/40 font-display text-xs font-bold uppercase tracking-[0.14em]"
                    >
                      <span>Return Home</span>
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-7" noValidate>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="join-name" className="block text-[11px] uppercase tracking-[0.18em] text-[#A8A8A2] mb-2">
                        Full Name *
                      </label>
                      <input
                        id="join-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        maxLength={FIELD_LIMITS.fullName.max}
                        placeholder="Your full name"
                        className="w-full bg-transparent border-b border-[#F2F0EB]/30 py-3 text-sm text-[#F2F0EB] placeholder:text-[#77796C] focus:border-[#F2F0EB] focus:outline-none"
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="join-email" className="block text-[11px] uppercase tracking-[0.18em] text-[#A8A8A2] mb-2">
                        Email *
                      </label>
                      <input
                        id="join-email"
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

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="join-phone" className="block text-[11px] uppercase tracking-[0.18em] text-[#A8A8A2] mb-2">
                        Mobile Number *
                      </label>
                      <input
                        id="join-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        maxLength={FIELD_LIMITS.phone.max}
                        placeholder="Mobile number"
                        className="w-full bg-transparent border-b border-[#F2F0EB]/30 py-3 text-sm text-[#F2F0EB] placeholder:text-[#77796C] focus:border-[#F2F0EB] focus:outline-none"
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="join-city" className="block text-[11px] uppercase tracking-[0.18em] text-[#A8A8A2] mb-2">
                        City *
                      </label>
                      <input
                        id="join-city"
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        maxLength={FIELD_LIMITS.city.max}
                        placeholder="City"
                        className="w-full bg-transparent border-b border-[#F2F0EB]/30 py-3 text-sm text-[#F2F0EB] placeholder:text-[#77796C] focus:border-[#F2F0EB] focus:outline-none"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="join-age" className="block text-[11px] uppercase tracking-[0.18em] text-[#A8A8A2] mb-2">
                        Age Range *
                      </label>
                      <select
                        id="join-age"
                        value={ageRange}
                        onChange={(e) => setAgeRange(e.target.value as AgeRange)}
                        className="w-full bg-[#171817] border-b border-[#F2F0EB]/30 py-3 text-sm text-[#F2F0EB] focus:border-[#F2F0EB] focus:outline-none"
                      >
                        {AGE_RANGES.map((age) => (
                          <option key={age} value={age}>
                            {age}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="join-exp" className="block text-[11px] uppercase tracking-[0.18em] text-[#A8A8A2] mb-2">
                        Running Experience *
                      </label>
                      <select
                        id="join-exp"
                        value={runningExperience}
                        onChange={(e) => setRunningExperience(e.target.value as RunningExperience)}
                        className="w-full bg-[#171817] border-b border-[#F2F0EB]/30 py-3 text-sm text-[#F2F0EB] focus:border-[#F2F0EB] focus:outline-none"
                      >
                        {RUNNING_EXPERIENCES.map((exp) => (
                          <option key={exp} value={exp}>
                            {exp}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-[#A8A8A2] mb-3">
                      Fitness Interests *
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {FITNESS_INTERESTS.map((interest) => {
                        const active = interests.includes(interest);
                        return (
                          <button
                            key={interest}
                            type="button"
                            onClick={() => toggleInterest(interest)}
                            className={`px-4 py-2 text-xs font-medium rounded-full transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#F2F0EB] text-[#080909]'
                                : 'border border-[#F2F0EB]/25 text-[#A8A8A2] hover:border-[#F2F0EB]/60 hover:text-[#F2F0EB]'
                            }`}
                          >
                            {interest}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="join-reason" className="block text-[11px] uppercase tracking-[0.18em] text-[#A8A8A2] mb-2">
                      Why do you want to join Sahabaclub? *
                    </label>
                    <textarea
                      id="join-reason"
                      rows={4}
                      value={applicationReason}
                      onChange={(e) => setApplicationReason(e.target.value)}
                      maxLength={FIELD_LIMITS.applicationReason.max}
                      placeholder="Tell us about your journey and what you hope to build with the community..."
                      className="w-full bg-transparent border border-[#F2F0EB]/25 p-4 text-sm text-[#F2F0EB] placeholder:text-[#77796C] focus:border-[#F2F0EB] focus:outline-none resize-y"
                      required
                    />
                  </div>

                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-1 w-4 h-4 accent-[#F2F0EB] shrink-0"
                    />
                    <span className="text-xs text-[#A8A8A2] leading-relaxed">
                      I consent to Sahabaclub storing this application privately so organizers can review it and contact me about community runs.
                    </span>
                  </label>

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
                    <span>{submitting ? 'Submitting...' : 'Submit Application'}</span>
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
