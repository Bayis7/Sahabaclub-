import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { SectionLabel } from '../components/SectionLabel';
import { EditorialMedia } from '../components/EditorialMedia';
import { SeoHead } from '../components/SeoHead';
import { fetchPublishedStories } from '../lib/repository';
import { DEFAULT_STORIES } from '../lib/defaults';
import { HERO_IMAGE_PATH, type StoryItem } from '../types';

export function CommunityPage() {
  const [stories, setStories] = useState<StoryItem[]>(DEFAULT_STORIES);

  useEffect(() => {
    let mounted = true;
    fetchPublishedStories().then(({ stories: data }) => {
      if (mounted) setStories(data);
    });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#080909] text-[#F2F0EB]">
      <SeoHead
        title="Community | Sahabaclub — A Community Beyond the Miles"
        description="Explore Sahabaclub's three pillars: Movement, Brotherhood, and Purpose. Read stories and apply to join."
      />
      <Navbar />

      <main className="pt-28 sm:pt-36">
        <section className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12 pb-20 border-b border-[#F2F0EB]/12">
          <SectionLabel index="01" title="Community" />
          <h1 className="font-display text-5xl sm:text-6xl lg:text-8xl font-extrabold uppercase tracking-[-0.035em] leading-[0.92] max-w-5xl">
            A Community Beyond the Miles.
          </h1>
          <p className="mt-8 text-lg sm:text-xl text-[#A8A8A2] max-w-2xl leading-relaxed">
            Whether you are taking your first steady jog or returning to long mornings on the road, you belong here for the intention behind the movement.
          </p>
        </section>

        {/* Three brand pillars */}
        <section className="bg-[#F2F0EB] text-[#080909] py-20 sm:py-28">
          <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <SectionLabel index="02" title="Three Pillars" light />
            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-12 border-t border-[#080909]/15 pt-10">
              {[
                {
                  num: '01',
                  title: 'Movement',
                  copy: 'Running, fitness, consistency and physical development. We meet regularly to build habits that sustain health and clarity.',
                },
                {
                  num: '02',
                  title: 'Brotherhood',
                  copy: 'Companionship, connection and community. Good company transforms early mornings and hard kilometres into shared growth.',
                },
                {
                  num: '03',
                  title: 'Purpose',
                  copy: 'Faith, intention, discipline and personal growth. Every stride is grounded in something deeper than a stopwatch.',
                },
              ].map((pillar) => (
                <div key={pillar.num} className="space-y-4">
                  <p className="font-mono text-xs text-[#555650] tabular-nums">{pillar.num}</p>
                  <h2 className="font-display text-3xl font-extrabold uppercase tracking-[-0.025em]">
                    {pillar.title}
                  </h2>
                  <p className="text-base text-[#30312E] leading-relaxed">{pillar.copy}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Dispatches & Member Stories */}
        <section className="bg-[#080909] text-[#F2F0EB] py-20 sm:py-28">
          <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-12 border-b border-[#F2F0EB]/12">
              <div>
                <SectionLabel index="03" title="Journal & Stories" />
                <h2 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-[-0.03em]">
                  Notes from the Road.
                </h2>
              </div>
              <p className="text-sm text-[#A8A8A2] max-w-sm">
                Editorial reflections and verified community stories published by Sahabaclub.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-10">
              {stories.map((story) => (
                <article key={story.id} className="flex flex-col border-b border-[#F2F0EB]/12 pb-8">
                  <EditorialMedia
                    src={story.coverImage}
                    alt={story.title}
                    aspectClass="aspect-[4/3]"
                    placeholderLabel={story.category}
                    placeholderSublabel="Upload story photo in Admin Dashboard"
                  />
                  <div className="mt-5 flex items-center gap-2.5 text-xs font-mono uppercase tracking-[0.14em] text-[#A8A8A2]">
                    <span>{story.category}</span>
                    {story.authorName && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{story.authorName}</span>
                      </>
                    )}
                  </div>
                  <h3 className="mt-3 font-display text-2xl font-bold tracking-[-0.02em] leading-snug">
                    {story.title}
                  </h3>
                  <p className="mt-3 text-sm text-[#A8A8A2] leading-relaxed">
                    {story.excerpt || story.content.slice(0, 140)}
                  </p>
                  <p className="mt-4 text-sm text-[#F2F0EB]/75 leading-relaxed whitespace-pre-line">
                    {story.content}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Community Photography Split */}
        <section className="bg-[#171817] py-20 sm:py-28">
          <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between">
              <div>
                <SectionLabel index="04" title="Membership" />
                <h2 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-[-0.03em] leading-[0.95]">
                  Become a Companion.
                </h2>
                <p className="mt-6 text-base text-[#A8A8A2] leading-relaxed">
                  Applications are reviewed by our organizers. There are no public member directories or fake profiles — just real people showing up with sincerity.
                </p>
              </div>
              <div className="mt-10">
                <Link
                  to="/join"
                  className="group inline-flex items-center gap-2.5 h-12 px-8 rounded-full bg-[#F2F0EB] text-[#080909] font-display text-xs font-bold uppercase tracking-[0.14em] hover:bg-white transition-colors"
                >
                  <span>Apply for Membership</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
            <div className="lg:col-span-7 grid grid-cols-2 gap-5">
              <EditorialMedia
                src={HERO_IMAGE_PATH}
                alt="Sahabaclub runner standing in morning mist"
                aspectClass="aspect-[3/4]"
                imgClassName="object-[50%_38%]"
              />
              <EditorialMedia
                src=""
                alt="Community run gathering slot"
                aspectClass="aspect-[3/4]"
                placeholderLabel="Community Photograph"
                placeholderSublabel="Upload via Admin Dashboard"
              />
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
