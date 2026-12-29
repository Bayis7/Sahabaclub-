import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type WheelEvent,
} from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { SeoHead } from '../components/SeoHead';
import { fetchEvents } from '../lib/repository';
import { resolveAssetUrl } from '../lib/validation';
import {
  EVENTS_HERO_IMAGE_PATH,
  HERO_IMAGE_PATH,
  SAHABACLUB_GROUP_IMAGE_PATH,
} from '../types';

interface HeroSlide {
  id: 'athletic-dept' | 'sahabaclub' | 'events';
  label: string;
  to: string;
  imageUrl: string;
  alt: string;
  objectPosition?: string;
  bgTone: string;
  placeholderNote?: string;
}

const SWIPE_THRESHOLD = 34;
const WHEEL_COOLDOWN_MS = 560;
const SLOT_STEP_PX = 28;
const DRAG_UNIT_PX = 120;
const SPRING_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

function triggerHaptic(pattern: number | number[]): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // Ignore on platforms that block Vibration API
  }
}

export function HomePage() {
  const navigate = useNavigate();
  const [activeIndex, setActiveIndex] = useState(0); // Default: Sahabaclub
  const [dragDelta, setDragDelta] = useState(0); // Raw damped px offset during active drag
  const [isDragging, setIsDragging] = useState(false);
  const [eventsImage, setEventsImage] = useState(EVENTS_HERO_IMAGE_PATH);
  const [isLeaving, setIsLeaving] = useState(false);

  const pointerStartRef = useRef<{ x: number; y: number; active: boolean } | null>(null);
  const didSwipeRef = useRef(false);
  const edgeHapticFiredRef = useRef(false);
  const previewIndexRef = useRef(0);
  const lastWheelRef = useRef(0);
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
      triggerHaptic(10);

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
      }, 360);
    },
    [navigate],
  );

  useEffect(() => {
    let mounted = true;
    fetchEvents().then(({ events }) => {
      if (!mounted) return;
      const distinctEventImg = events.find(
        (e) =>
          e.coverImage &&
          e.coverImage !== HERO_IMAGE_PATH &&
          e.coverImage !== SAHABACLUB_GROUP_IMAGE_PATH,
      )?.coverImage;
      if (distinctEventImg) setEventsImage(distinctEventImg);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Locked, non-looping order: Sahabaclub -> Athletic Dept. -> Events.
  const slides: HeroSlide[] = [
    {
      id: 'sahabaclub',
      label: 'Sahabaclub',
      to: '/our-story',
      imageUrl: SAHABACLUB_GROUP_IMAGE_PATH,
      alt: 'Sahabaclub group running together through a misty tree-lined path',
      objectPosition: 'object-[50%_58%] sm:object-[50%_55%]',
      bgTone: 'bg-[#080909]',
    },
    {
      id: 'athletic-dept',
      label: 'Athletic Dept.',
      to: '/community',
      imageUrl: HERO_IMAGE_PATH,
      alt: 'Hooded runner standing outdoors in morning fog',
      objectPosition: 'object-[50%_38%] sm:object-[50%_36%] lg:object-[50%_35%]',
      bgTone: 'bg-[#080909]',
    },
    {
      id: 'events',
      label: 'Events.',
      to: '/events',
      imageUrl: eventsImage,
      alt: 'Sahabaclub events and community gatherings',
      objectPosition: 'object-[50%_22%] sm:object-[50%_25%]',
      bgTone: 'bg-[#080909]',
    },
  ];

  // Clamp strictly within [0, 2] — never loops, with haptic pulse on change or boundary bump
  const selectSlide = useCallback(
    (nextIdx: number, fromEdge = false) => {
      const clamped = Math.max(0, Math.min(slides.length - 1, nextIdx));
      if (clamped !== activeIndex) {
        triggerHaptic(14);
        setActiveIndex(clamped);
        previewIndexRef.current = clamped;
      } else if (fromEdge) {
        triggerHaptic([8, 26, 6]);
      }
    },
    [activeIndex, slides.length],
  );

  const stepSlide = useCallback(
    (delta: 1 | -1) => {
      const target = activeIndex + delta;
      if (target < 0 || target >= slides.length) {
        triggerHaptic([8, 26, 6]);
        return;
      }
      selectSlide(target);
    },
    [activeIndex, selectSlide, slides.length],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') stepSlide(1);
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') stepSlide(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [stepSlide]);

  const handlePointerDown = (e: PointerEvent<HTMLElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('header')) return;
    didSwipeRef.current = false;
    edgeHapticFiredRef.current = false;
    previewIndexRef.current = activeIndex;
    pointerStartRef.current = { x: e.clientX, y: e.clientY, active: true };
    setIsDragging(true);
  };

  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    if (!pointerStartRef.current?.active) return;
    const dx = e.clientX - pointerStartRef.current.x;
    const dy = e.clientY - pointerStartRef.current.y;
    const raw = Math.abs(dy) >= Math.abs(dx) ? dy : dx;

    if (Math.abs(raw) > 8) {
      didSwipeRef.current = true;
    }

    const pushingPastTop = activeIndex === 0 && raw > 0;
    const pushingPastBottom = activeIndex === slides.length - 1 && raw < 0;

    if ((pushingPastTop || pushingPastBottom) && Math.abs(raw) > 22 && !edgeHapticFiredRef.current) {
      edgeHapticFiredRef.current = true;
      triggerHaptic([8, 26, 6]);
    }

    // Soft progressive rubber-band damping at edges; fluid 1:1 follow in between
    const factor = pushingPastTop || pushingPastBottom ? 0.14 : 0.34;
    const clampedPx = Math.max(-44, Math.min(44, raw * factor));
    setDragDelta(clampedPx);

    // Subtle mid-drag detent tick when crossing the swipe threshold
    const projectedIdx =
      Math.abs(raw) >= SWIPE_THRESHOLD
        ? Math.max(0, Math.min(slides.length - 1, activeIndex + (raw < 0 ? 1 : -1)))
        : activeIndex;
    if (projectedIdx !== previewIndexRef.current) {
      previewIndexRef.current = projectedIdx;
      triggerHaptic(7);
    }
  };

  const finishPointer = (e: PointerEvent<HTMLElement>) => {
    if (!pointerStartRef.current?.active) return;
    const dx = e.clientX - pointerStartRef.current.x;
    const dy = e.clientY - pointerStartRef.current.y;
    pointerStartRef.current = null;
    setIsDragging(false);
    setDragDelta(0);

    const dominant = Math.abs(dy) >= Math.abs(dx) ? dy : dx;
    if (Math.abs(dominant) >= SWIPE_THRESHOLD) {
      const nextIdx = activeIndex + (dominant < 0 ? 1 : -1);
      if (nextIdx >= 0 && nextIdx < slides.length) {
        selectSlide(nextIdx);
      } else if (!edgeHapticFiredRef.current) {
        triggerHaptic([8, 26, 6]);
      }
    }
  };

  const handleWheel = (e: WheelEvent<HTMLElement>) => {
    const now = Date.now();
    if (now - lastWheelRef.current < WHEEL_COOLDOWN_MS) return;
    const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (Math.abs(delta) < 16) return;
    lastWheelRef.current = now;
    stepSlide(delta > 0 ? 1 : -1);
  };

  // Continuous fractional index during drag for silky optical interpolation
  const visualPosition = Math.max(
    -0.35,
    Math.min(slides.length - 0.65, activeIndex - dragDelta / (DRAG_UNIT_PX * 0.34)),
  );
  const stackOffsetY = (1 - activeIndex) * SLOT_STEP_PX + dragDelta;
  const activeSlide = slides[activeIndex];

  return (
    <main
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishPointer}
      onPointerCancel={finishPointer}
      onWheel={handleWheel}
      className="relative w-full h-[100svh] min-h-[100svh] overflow-hidden bg-[#080909] text-[#F2F0EB] flex flex-col justify-between select-none touch-none"
    >
      <SeoHead
        title="Sahabaclub | Running Community | Companions Towards Akhirah"
        description="Discover Sahabaclub, a community built around running, fitness, brotherhood and purpose. Join community runs, connect with companions and be part of something meaningful."
      />

      <Navbar overHero onNavigate={navigateSmooth} />

      {/* GPU-composited seamless crossfading background layers with subtle drag parallax */}
      {slides.map((slide, idx) => {
        const distance = Math.min(1, Math.abs(visualPosition - idx));
        const baseOpacity = 1 - distance * distance * (3 - 2 * distance); // smoothstep crossfade
        const opacity = isLeaving ? 0 : baseOpacity;
        const scale = (1 + distance * 0.045) * (isLeaving ? 1.055 : 1);
        const parallaxY = (idx - visualPosition) * 18;

        return (
          <div
            key={slide.id}
            aria-hidden={idx !== activeIndex}
            className={`absolute inset-0 will-change-[opacity,transform] ${slide.bgTone}`}
            style={{
              opacity,
              transform: `translate3d(0, ${parallaxY}px, 0) scale(${scale})`,
              transition: isLeaving
                ? `opacity 460ms ${SPRING_EASE}, transform 620ms ${SPRING_EASE}`
                : isDragging
                  ? 'none'
                  : `opacity 820ms ${SPRING_EASE}, transform 980ms ${SPRING_EASE}`,
              pointerEvents: 'none',
            }}
          >
            {slide.imageUrl ? (
              <img
                src={resolveAssetUrl(slide.imageUrl)}
                alt={slide.alt}
                referrerPolicy="no-referrer"
                draggable={false}
                className={`w-full h-full object-cover grayscale ${
                  slide.objectPosition || 'object-center'
                }`}
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <div
                  aria-hidden="true"
                  className="absolute inset-x-6 inset-y-16 sm:inset-x-16 sm:inset-y-20 border border-[#F2F0EB]/[0.06]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent,transparent_79px,rgba(242,240,235,0.025)_80px)]"
                />
                <span className="sr-only">{slide.alt}</span>
              </div>
            )}
          </div>
        );
      })}

      {/* Subtle editorial contrast scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#080909]/66 via-[#080909]/22 to-[#080909]/72"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_28%,rgba(8,9,9,0.52)_100%)]"
      />

      {/* Top breathing room below slim header */}
      <div className="relative z-10 h-14 shrink-0" />

      {/* Centered locked vertical stack with seamless optical interpolation */}
      <div
        className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 will-change-[transform,opacity]"
        style={{
          opacity: isLeaving ? 0 : 1,
          transform: isLeaving ? 'translate3d(0, -18px, 0) scale(0.96)' : 'translate3d(0, 0, 0)',
          transition: `opacity 360ms ${SPRING_EASE}, transform 480ms ${SPRING_EASE}`,
        }}
      >
        <div
          className="h-[92px] flex items-center justify-center overflow-visible"
          role="tablist"
          aria-label="Featured sections"
        >
          <div
            className="flex flex-col items-center justify-center will-change-transform"
            style={{
              transform: `translate3d(0, ${stackOffsetY}px, 0)`,
              transition: isDragging ? 'none' : `transform 620ms ${SPRING_EASE}`,
            }}
          >
            {slides.map((slide, index) => {
              const dist = Math.min(1.5, Math.abs(visualPosition - index));
              const labelOpacity = Math.max(0.32, 1 - dist * 0.58);
              const labelScale = Math.max(0.84, 1 - dist * 0.13);
              const isCenter = index === activeIndex;

              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isCenter}
                  onClick={() => {
                    if (didSwipeRef.current) return;
                    if (isCenter) {
                      navigateSmooth(slide.to);
                    } else {
                      selectSlide(index);
                    }
                  }}
                  style={{
                    opacity: labelOpacity,
                    transform: `translate3d(0,0,0) scale(${labelScale})`,
                    transition: isDragging
                      ? 'none'
                      : `opacity 560ms ${SPRING_EASE}, transform 560ms ${SPRING_EASE}`,
                  }}
                  className={`h-[28px] leading-none flex items-center justify-center font-display text-center whitespace-nowrap cursor-pointer will-change-[transform,opacity] active:opacity-75 ${
                    isCenter
                      ? 'text-[clamp(1.2rem,3.4vw,1.9rem)] font-medium tracking-[-0.015em] text-[#F2F0EB] drop-shadow-[0_2px_16px_rgba(0,0,0,0.65)]'
                      : 'text-[clamp(1.12rem,3.1vw,1.72rem)] font-normal tracking-[-0.01em] text-[#F2F0EB] drop-shadow-[0_1px_10px_rgba(0,0,0,0.45)]'
                  }`}
                >
                  {slide.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Optional replaceable cue on Events if un-uploaded */}
        {activeSlide.placeholderNote && !activeSlide.imageUrl && (
          <p className="mt-3 font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#F2F0EB]/45 pointer-events-none">
            {activeSlide.placeholderNote}
          </p>
        )}
      </div>

      {/* Slim single primary CTA button + delicate bottom nav */}
      <div
        className={`relative z-10 w-full px-4 sm:px-8 pb-5 sm:pb-6 flex flex-col items-center gap-4 ${
          isLeaving ? 'will-change-[transform,opacity]' : ''
        }`}
        style={
          isLeaving
            ? {
                opacity: 0,
                transform: 'translate3d(0, 12px, 0)',
                transition: `opacity 320ms ${SPRING_EASE}, transform 420ms ${SPRING_EASE}`,
              }
            : {
                transition: `opacity 320ms ${SPRING_EASE}, transform 420ms ${SPRING_EASE}`,
              }
        }
      >
        <div className="flex items-center justify-center max-w-full">
          <Link
            to="/join"
            onClick={(e) => {
              e.preventDefault();
              if (didSwipeRef.current) return;
              navigateSmooth('/join');
            }}
            className="group inline-flex items-center justify-center h-9 sm:h-10 px-6 sm:px-7 rounded-full bg-white/14 backdrop-blur-[20px] backdrop-saturate-150 [-webkit-backdrop-filter:blur(20px)_saturate(150%)] border border-white/35 text-[#F2F0EB] font-display text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-[0.13em] shadow-[0_8px_28px_rgba(0,0,0,0.3),inset_0_1px_1px_rgba(255,255,255,0.35),inset_0_-1px_1px_rgba(255,255,255,0.08)] transition-all duration-200 hover:bg-white/22 hover:border-white/55 active:scale-[0.95] whitespace-nowrap shrink-0"
          >
            <span>Join Club</span>
          </Link>
        </div>

        <nav
          aria-label="Hero quick navigation"
          className="w-full max-w-sm sm:max-w-md flex items-center justify-center gap-3.5 sm:gap-5 pt-0.5"
        >
          {[
            { label: 'Community', to: '/community' },
            { label: 'Events', to: '/events' },
            { label: 'Our Story', to: '/our-story' },
            { label: 'Gallery', to: '/gallery' },
          ].map((item, idx, arr) => (
            <div key={item.to} className="flex items-center gap-3.5 sm:gap-5">
              <Link
                to={item.to}
                onClick={(e) => {
                  e.preventDefault();
                  if (didSwipeRef.current) return;
                  navigateSmooth(item.to);
                }}
                className="py-1 font-body text-[10.5px] sm:text-[11px] font-normal tracking-[0.04em] text-[#F2F0EB]/80 hover:text-[#F2F0EB] active:scale-[0.94] transition-all duration-200 whitespace-nowrap"
              >
                {item.label}
              </Link>
              {idx < arr.length - 1 && (
                <span
                  aria-hidden="true"
                  className="h-2.5 w-px bg-[#F2F0EB]/20 shrink-0 hidden sm:inline-block"
                />
              )}
            </div>
          ))}
        </nav>
      </div>
    </main>
  );
}
