/**
 * HeroBanner.tsx — Reusable, fully-featured hero carousel
 *
 * Features implemented
 * ────────────────────
 * • Auto-slide with configurable interval (default 5 s)
 * • Pause on hover (desktop)
 * • Touch / swipe gestures (mobile) – horizontal swipe > 50 px triggers slide
 * • Keyboard navigation: ArrowLeft / ArrowRight when section is focused
 * • Previous / Next arrow buttons
 * • Clickable pagination dots with active indicator
 * • Progress bar that fills over the interval and resets on slide change
 * • Two animation modes: "slide" (translateX) and "fade" (opacity)
 * • Text content has an independent translate-Y + opacity entrance animation
 * • Lazy loading for non-first images; eager load for the hero (LCP)
 * • No layout shift: fixed aspect-ratio container (h-[85vh] min-h-[560px])
 * • Graceful no-op when slides array is empty
 * • Fallback via SafeImage if an individual image fails to load
 * • Accessibility: role="region" / "carousel", aria-roledescription, aria-live,
 *   aria-selected, visually-hidden live region for screen readers
 * • Memory-safe: all intervals cleared on unmount via useEffect cleanup
 *
 * Props
 * ────────────────────
 *  slides    BannerSlide[]   Required. Array of slide data objects.
 *  autoPlay  boolean         Enable auto-advance (default: true).
 *  interval  number          Ms between auto-advances (default: 5000).
 *  animation "slide"|"fade"  Transition style (default: "slide").
 *  className string          Extra classes on the outer <section>.
 *
 * Example slide data structure
 * ────────────────────
 *  { id: 1, title: "Grand Wedding", subtitle: "...", imageUrl: "/uploads/…",
 *    buttonText: "Book Now", buttonLink: "/packages" }
 *
 * Testing checklist (manual QA)
 * ────────────────────
 *  ✓ Slides auto-advance after `interval` ms
 *  ✓ Hovering over banner stops auto-advance; mouse-leave resumes
 *  ✓ Swiping left → next slide; swiping right → previous slide (mobile)
 *  ✓ ArrowRight → next; ArrowLeft → prev (keyboard, section must have focus)
 *  ✓ Last slide → wraps to first; first slide → wraps to last
 *  ✓ Clicking a dot jumps to that slide and resets the progress bar
 *  ✓ Progress bar fills in `interval` ms, resets on every slide change
 *  ✓ With animation="fade" slides cross-fade; with "slide" they translate-X
 *  ✓ Text fades + slides up each time the active slide changes
 *  ✓ First image loads eagerly; subsequent images load lazily
 *  ✓ Broken image URL shows SafeImage fallback without crashing
 *  ✓ Empty slides array renders nothing (no errors)
 *  ✓ Single slide hides arrows, dots, and progress bar
 *  ✓ Screen reader reads "Slide X of Y: <title>" on every change
 *  ✓ No console errors after unmounting (interval cleared)
 */

import {
  useState,
  useEffect,
  useCallback,
  useRef,
  type KeyboardEvent,
} from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SafeImage } from "@/components/SafeImage";
import { cn } from "@/lib/utils";
import heroFallbackImg from "@/assets/hero-catering.jpg";

/* ── Public types ───────────────────────────────────────────────────────── */

export interface BannerSlide {
  id: number | string;
  title: string;
  subtitle?: string | null;
  imageUrl: string;
  buttonText?: string | null;
  buttonLink?: string | null;
}

export interface HeroBannerProps {
  slides: BannerSlide[];
  autoPlay?: boolean;
  interval?: number;
  animation?: "slide" | "fade";
  className?: string;
}

/* ── Component ──────────────────────────────────────────────────────────── */

export function HeroBanner({
  slides,
  autoPlay = true,
  interval = 5000,
  animation = "slide",
  className,
}: HeroBannerProps) {
  const navigate = useNavigate();
  const total = slides.length;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  /*
   * progressKey is incremented every time the active slide changes.
   * The progress-bar element uses it as its React `key`, which forces a full
   * DOM remount and restarts the CSS animation from zero automatically.
   */
  const [progressKey, setProgressKey] = useState(0);

  /* Touch tracking — plain refs so state updates don't re-render mid-gesture */
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  /* ── Navigation helpers ──────────────────────────────────────────────── */

  const goTo = useCallback(
    (index: number) => {
      setCurrentIndex(((index % total) + total) % total);
      setProgressKey((k) => k + 1);
    },
    [total]
  );

  const goNext = useCallback(() => goTo(currentIndex + 1), [currentIndex, goTo]);
  const goPrev = useCallback(() => goTo(currentIndex - 1), [currentIndex, goTo]);

  /* ── Auto-play (clears on unmount, pauses on hover) ─────────────────── */

  useEffect(() => {
    if (!autoPlay || total <= 1 || isHovered) return;
    const timer = setInterval(goNext, interval);
    return () => clearInterval(timer);
  }, [autoPlay, total, isHovered, interval, goNext]);

  /* ── Guard: if slides change and currentIndex is now out-of-range ────── */
  useEffect(() => {
    if (total > 0 && currentIndex >= total) setCurrentIndex(0);
  }, [total, currentIndex]);

  /* ── Keyboard navigation ─────────────────────────────────────────────── */

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLElement>) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      }
    },
    [goNext, goPrev]
  );

  /* ── Touch / swipe ───────────────────────────────────────────────────── */

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    /* Treat as swipe only when horizontal movement dominates and exceeds 50 px */
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 50) {
      if (dx < 0) goNext();
      else goPrev();
    }
    touchStartX.current = null;
    touchStartY.current = null;
  };

  /* ── CTA click ───────────────────────────────────────────────────────── */

  const handleCTA = (slide: BannerSlide) => {
    const link = slide.buttonLink;
    if (!link) return;
    if (link.startsWith("http://") || link.startsWith("https://")) {
      window.open(link, "_blank", "noopener,noreferrer");
    } else {
      navigate(link);
    }
  };

  /* ── Empty-array guard ───────────────────────────────────────────────── */
  if (total === 0) return null;

  const multiSlide = total > 1;

  /* ── Render ──────────────────────────────────────────────────────────── */

  return (
    <section
      className={cn(
        "relative h-[85vh] min-h-[560px] overflow-hidden focus-visible:outline-2 focus-visible:outline-primary",
        className
      )}
      aria-label="Hero banner carousel"
      aria-roledescription="carousel"
      role="region"
      /* Focusable so keyboard users can arrow-navigate without a mouse */
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      data-testid="hero-section"
    >
      {/* ────────────────────────────────────────────────────────────────
          Background layer: images + dark gradient overlay
          Two separate implementations are rendered conditionally:
          • "slide": a flex track that translates horizontally
          • "fade" : stacked absolute divs that cross-fade
      ──────────────────────────────────────────────────────────────── */}

      {animation === "slide" ? (
        /* Slide: the entire image track moves as one unit */
        <div
          className="absolute inset-0 flex"
          style={{
            transform: `translateX(-${currentIndex * 100}%)`,
            transition: "transform 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
            willChange: "transform",
          }}
          aria-hidden="true"
        >
          {slides.map((slide, i) => (
            <div
              key={slide.id}
              className="relative flex-shrink-0 w-full h-[85vh] min-h-[560px]"
            >
              <SafeImage
                src={slide.imageUrl}
                alt={slide.title}
                className="w-full h-full object-cover"
                wrapperClassName="w-full h-full"
                fallback={
                  <img
                    src={heroFallbackImg}
                    alt=""
                    aria-hidden="true"
                    className="w-full h-full object-cover"
                  />
                }
                /* First image is the LCP candidate — load eagerly */
                loading={i === 0 ? "eager" : "lazy"}
              />
              <div className="absolute inset-0 bg-gradient-to-r from-foreground/90 via-foreground/65 to-foreground/20" />
            </div>
          ))}
        </div>
      ) : (
        /* Fade: slides stacked; only the active one is visible */
        slides.map((slide, i) => (
          <div
            key={slide.id}
            className={cn(
              "absolute inset-0 transition-opacity duration-700 ease-in-out",
              i === currentIndex ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
            )}
            aria-hidden={i !== currentIndex}
          >
            <SafeImage
              src={slide.imageUrl}
              alt={slide.title}
              className="w-full h-full object-cover"
              wrapperClassName="w-full h-full"
              fallback={
                <img
                  src={heroFallbackImg}
                  alt=""
                  aria-hidden="true"
                  className="w-full h-full object-cover"
                />
              }
              loading={i === 0 ? "eager" : "lazy"}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-foreground/90 via-foreground/65 to-foreground/20" />
          </div>
        ))
      )}

      {/* ────────────────────────────────────────────────────────────────
          Content layer: title, subtitle, CTA for the active slide.

          WHY a single in-flow panel (not absolute-positioned stacked panels):
            Absolutely positioned children of a flex container are removed from
            the flex flow, so `flex items-center` has no effect on them. Without
            an explicit `top` value they sit at the container's raw border edge —
            which means ZERO padding on mobile viewports. The in-flow approach
            lets the parent flex container properly center the content vertically
            on all screen sizes, and the container's built-in horizontal padding
            is respected automatically.

          Slide transitions: React re-mounts the panel each time `currentIndex`
          changes (via `key={currentIndex}`), which restarts the animate-slide-up
          CSS entrance animation and gives a clean text transition on every slide.
      ──────────────────────────────────────────────────────────────── */}
      <div className="container relative z-20 h-full flex items-center">
        <div
          key={currentIndex}
          role="group"
          aria-roledescription="slide"
          aria-label={`Slide ${currentIndex + 1} of ${total}: ${slides[currentIndex]?.title}`}
          className="max-w-2xl w-full space-y-5 animate-slide-up"
        >
          <h1
            className="text-4xl sm:text-5xl md:text-7xl font-display font-bold text-primary-foreground leading-tight"
            data-testid="text-hero-title"
          >
            {slides[currentIndex]?.title}
          </h1>

          {slides[currentIndex]?.subtitle && (
            <p
              className="text-base sm:text-lg text-primary-foreground/85 max-w-lg"
              data-testid="text-hero-subtitle"
            >
              {slides[currentIndex].subtitle}
            </p>
          )}

          {slides[currentIndex]?.buttonText && slides[currentIndex]?.buttonLink && (
            <Button
              size="lg"
              onClick={() => handleCTA(slides[currentIndex])}
              className="bg-primary text-primary-foreground hover:bg-primary/90 text-base px-8 py-6 rounded-full"
              data-testid="button-hero-cta"
            >
              {slides[currentIndex].buttonText}
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          )}
        </div>
      </div>

      {/* ────────────────────────────────────────────────────────────────
          Navigation controls (hidden when only one slide)
      ──────────────────────────────────────────────────────────────── */}
      {multiSlide && (
        <>
          {/* Previous arrow */}
          <button
            onClick={goPrev}
            aria-label="Previous slide"
            data-testid="button-hero-prev"
            className={cn(
              "absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-30",
              "h-10 w-10 flex items-center justify-center",
              "rounded-full bg-black/30 backdrop-blur-sm text-white",
              "hover:bg-black/55 focus-visible:outline-2 focus-visible:outline-white",
              "transition-colors duration-200"
            )}
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          {/* Next arrow */}
          <button
            onClick={goNext}
            aria-label="Next slide"
            data-testid="button-hero-next"
            className={cn(
              "absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-30",
              "h-10 w-10 flex items-center justify-center",
              "rounded-full bg-black/30 backdrop-blur-sm text-white",
              "hover:bg-black/55 focus-visible:outline-2 focus-visible:outline-white",
              "transition-colors duration-200"
            )}
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>

          {/* Pagination dots */}
          <div
            role="tablist"
            aria-label="Slide navigation"
            className="absolute bottom-10 left-1/2 -translate-x-1/2 z-30 flex gap-2 items-center"
          >
            {slides.map((slide, i) => (
              <button
                key={slide.id}
                role="tab"
                aria-label={`Go to slide ${i + 1}: ${slide.title}`}
                aria-selected={i === currentIndex}
                onClick={() => goTo(i)}
                data-testid={`button-hero-dot-${i}`}
                className={cn(
                  "h-2 rounded-full transition-all duration-300",
                  i === currentIndex
                    ? "w-8 bg-white"
                    : "w-2 bg-white/45 hover:bg-white/70"
                )}
              />
            ))}
          </div>

          {/* Auto-play progress bar — key prop causes CSS animation to restart */}
          {autoPlay && (
            <div
              className="absolute bottom-0 left-0 right-0 z-30 h-[3px] bg-white/10"
              aria-hidden="true"
            >
              {!isHovered && (
                <div
                  key={progressKey}
                  className="hero-progress-bar h-full bg-primary/75 rounded-r"
                  style={
                    { "--hero-interval": `${interval}ms` } as React.CSSProperties
                  }
                />
              )}
            </div>
          )}

          {/* Visually-hidden live region — screen readers announce slide changes */}
          <div className="sr-only" aria-live="polite" aria-atomic="true">
            Slide {currentIndex + 1} of {total}:{" "}
            {slides[currentIndex]?.title}
          </div>
        </>
      )}
    </section>
  );
}
