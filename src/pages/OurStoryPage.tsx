import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { SectionLabel } from '../components/SectionLabel';
import { EditorialMedia } from '../components/EditorialMedia';
import { SeoHead } from '../components/SeoHead';
import { HERO_IMAGE_PATH } from '../types';

const CHAPTERS = [
  {
    index: '01',
    label: 'Why We Exist',
    title: 'A space built with intention.',
    paragraphs: [
      'Sahabaclub began with a simple observation: modern fitness culture often celebrates solitary numbers while overlooking the people running beside us.',
      'We wanted to build something quieter and steadier — a community where showing up early to move the body becomes a gateway to sincere friendship and purposeful living.',
    ],
    src: HERO_IMAGE_PATH,
    placeholderLabel: 'Fajr Run Morning Fog',
  },
  {
    index: '02',
    label: 'Companionship',
    title: 'You become like the company you keep.',
    paragraphs: [
      'Good companionship steadies you on difficult mornings and reminds you to stay grateful on strong ones. On the road, everyone starts from the same line regardless of pace or background.',
      'We gather so nobody has to build discipline in isolation.',
    ],
    src: '',
    placeholderLabel: 'Companionship Documentary Frame',
  },
  {
    index: '03',
    label: 'Movement & Discipline',
    title: 'Consistency over spectacle.',
    paragraphs: [
      'Physical activity is a trust. Taking care of the body through running, walking, and steady training builds patience, humility, and focus that carry into work, family, and worship.',
      'Every kilometre is an opportunity to practice doing what matters even when it feels inconvenient.',
    ],
    src: '',
    placeholderLabel: 'Early Morning Training Frame',
  },
  {
    index: '04',
    label: 'Faith & Purpose',
    title: 'Beyond the finish line.',
    paragraphs: [
      'The phrase Companions Towards Akhirah holds our entire philosophy. Running is the medium; becoming better people together is the purpose.',
      'Every edition, every conversation after the run, and every act of service inside the club points back to intention, character, and lasting brotherhood.',
    ],
    src: '',
    placeholderLabel: 'Community Reflection Frame',
  },
];

export function OurStoryPage() {
  return (
    <div className="min-h-screen bg-[#080909] text-[#F2F0EB]">
      <SeoHead
        title="Our Story | Sahabaclub — Companions Towards Akhirah"
        description="Learn why Sahabaclub exists and how faith, movement, discipline, and companionship shape every run."
      />
      <Navbar />

      <main className="pt-28 sm:pt-36">
        <section className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12 pb-20 sm:pb-28 border-b border-[#F2F0EB]/12">
          <SectionLabel index="01" title="Our Story" />
          <h1 className="font-display text-5xl sm:text-6xl lg:text-8xl font-extrabold uppercase tracking-[-0.035em] leading-[0.92] max-w-5xl">
            Why We Come Together.
          </h1>
          <p className="mt-8 text-lg sm:text-xl text-[#A8A8A2] max-w-2xl leading-relaxed">
            Built around faith, movement, discipline, brotherhood and meaningful companionship.
          </p>
        </section>

        {/* Editorial Manifesto moved here from Home */}
        <section
          id="belief"
          className="bg-[#171817] border-b border-[#F2F0EB]/12 py-20 sm:py-28 scroll-mt-20"
        >
          <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <SectionLabel index="02" title="Our Belief" />
            <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-extrabold uppercase tracking-[-0.03em] leading-[0.95] max-w-4xl">
              Built on More Than Movement.
            </h2>
            <div className="mt-10 grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-start-5 lg:col-span-8 space-y-5 text-lg sm:text-2xl font-light leading-[1.45] text-[#F2F0EB]/90">
                <p>We believe in the strength of good companionship.</p>
                <p>In showing up when it is easier not to.</p>
                <p>In moving with intention, building discipline and helping one another grow.</p>
                <p className="text-[#A8A8A2]">
                  Because the journey is not only about the miles we cover, but the people we become along the way.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Alternating editorial storytelling */}
        <section className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12 divide-y divide-[#F2F0EB]/12">
          {CHAPTERS.map((chapter, idx) => {
            const reverse = idx % 2 === 1;
            return (
              <article
                key={chapter.index}
                className="py-20 sm:py-28 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center"
              >
                <div className={`lg:col-span-6 ${reverse ? 'lg:order-2' : ''}`}>
                  <SectionLabel index={chapter.index} title={chapter.label} />
                  <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-[-0.025em] leading-[1.02]">
                    {chapter.title}
                  </h2>
                  <div className="mt-7 space-y-5 text-base sm:text-lg text-[#A8A8A2] leading-relaxed max-w-xl">
                    {chapter.paragraphs.map((p) => (
                      <p key={p}>{p}</p>
                    ))}
                  </div>
                </div>

                <div className={`lg:col-span-6 ${reverse ? 'lg:order-1' : ''}`}>
                  <EditorialMedia
                    src={chapter.src}
                    alt={chapter.title}
                    aspectClass={idx === 0 ? 'aspect-[4/5]' : 'aspect-[4/3]'}
                    placeholderLabel={chapter.placeholderLabel}
                    placeholderSublabel="Replace with editorial story photograph"
                    imgClassName={idx === 0 ? 'object-[50%_38%]' : ''}
                  />
                </div>
              </article>
            );
          })}
        </section>

        {/* Closing identity banner */}
        <section className="bg-[#F2F0EB] text-[#080909] py-24 sm:py-32">
          <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12 text-center">
            <h2 className="font-display text-4xl sm:text-6xl lg:text-7xl font-extrabold uppercase tracking-[-0.035em] leading-[0.94]">
              Companions
              <br />
              Towards Akhirah.
            </h2>
            <div className="mt-10">
              <Link
                to="/join"
                className="group inline-flex items-center gap-2.5 h-12 px-8 rounded-full bg-[#080909] text-[#F2F0EB] font-display text-xs font-bold uppercase tracking-[0.14em] hover:bg-[#171817] transition-colors"
              >
                <span>Join the Community</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
