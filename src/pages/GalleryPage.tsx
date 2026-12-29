import { useEffect, useState } from 'react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { SectionLabel } from '../components/SectionLabel';
import { EditorialMedia } from '../components/EditorialMedia';
import { Lightbox } from '../components/Lightbox';
import { SeoHead } from '../components/SeoHead';
import { fetchGalleryItems } from '../lib/repository';
import { DEFAULT_GALLERY_ITEMS } from '../lib/defaults';
import { GALLERY_CATEGORIES, type GalleryCategory, type GalleryItem } from '../types';

export function GalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>(DEFAULT_GALLERY_ITEMS);
  const [filter, setFilter] = useState<'All' | GalleryCategory>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    let mounted = true;
    fetchGalleryItems().then(({ items: data }) => {
      if (mounted) setItems(data);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const filtered = filter === 'All' ? items : items.filter((item) => item.category === filter);

  const aspectFor = (aspect: GalleryItem['aspect']) => {
    if (aspect === 'portrait') return 'aspect-[3/4]';
    if (aspect === 'square') return 'aspect-square';
    if (aspect === 'wide') return 'aspect-[16/9]';
    return 'aspect-[4/3]';
  };

  return (
    <div className="min-h-screen bg-[#080909] text-[#F2F0EB]">
      <SeoHead
        title="Gallery | Sahabaclub — Documentary Archive"
        description="Browse documentary running moments, Fajr Run editions, and community gatherings from the Sahabaclub archive."
      />
      <Navbar />

      <main className="pt-28 sm:pt-36 pb-24">
        <section className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <SectionLabel index="01" title="The Archive" />
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10 border-b border-[#F2F0EB]/12">
            <div>
              <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-extrabold uppercase tracking-[-0.035em] leading-[0.92]">
                Moments That Matter.
              </h1>
              <p className="mt-5 text-base text-[#A8A8A2] max-w-xl">
                Monochrome records of early mornings, shared miles, and quiet preparation. Placeholder slots can be replaced with uploaded photographs via the Admin Dashboard.
              </p>
            </div>

            {/* Interactive filter controls */}
            <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Gallery categories">
              {(['All', ...GALLERY_CATEGORIES] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={filter === cat}
                  onClick={() => {
                    setFilter(cat);
                    setLightboxIndex(null);
                  }}
                  className={`px-4 py-2 text-xs font-display font-semibold uppercase tracking-[0.12em] rounded-full transition-colors whitespace-nowrap cursor-pointer ${
                    filter === cat
                      ? 'bg-[#F2F0EB] text-[#080909]'
                      : 'border border-[#F2F0EB]/25 text-[#A8A8A2] hover:text-[#F2F0EB] hover:border-[#F2F0EB]/60'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Varied editorial masonry-style grid */}
          {filtered.length === 0 ? (
            <div className="py-24 text-center">
              <p className="text-base text-[#A8A8A2]">
                No photographs have been added to this category yet.
              </p>
            </div>
          ) : (
            <div className="mt-12 grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 items-start">
              {filtered.map((item, idx) => {
                const span =
                  item.aspect === 'wide'
                    ? 'md:col-span-8'
                    : item.aspect === 'landscape'
                      ? 'md:col-span-6'
                      : item.aspect === 'portrait'
                        ? 'md:col-span-4'
                        : 'md:col-span-4';
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className={`group text-left cursor-pointer ${span}`}
                  >
                    <div className="overflow-hidden">
                      <EditorialMedia
                        src={item.imageUrl}
                        alt={item.title}
                        aspectClass={aspectFor(item.aspect)}
                        placeholderLabel={item.title}
                        placeholderSublabel={item.caption}
                        imgClassName="group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="mt-4 flex items-baseline justify-between gap-4">
                      <h2 className="font-display text-base font-bold uppercase tracking-[0.03em] text-[#F2F0EB]">
                        {item.title}
                      </h2>
                      <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#77796C] shrink-0">
                        {item.category}
                      </span>
                    </div>
                    {item.caption && (
                      <p className="mt-1.5 text-sm text-[#A8A8A2] leading-relaxed">
                        {item.caption}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <Footer />

      {lightboxIndex !== null && (
        <Lightbox
          items={filtered}
          activeIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onChange={setLightboxIndex}
        />
      )}
    </div>
  );
}
