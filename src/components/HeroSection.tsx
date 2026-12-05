/**
 * HeroSection.tsx — Data-fetching wrapper for HeroBanner
 *
 * Responsibilities:
 *  • Fetch active banners from the API via react-query
 *  • Map the raw Banner schema to the BannerSlide interface
 *  • Render <StaticHero> while loading or when no active banners exist
 *  • Pass slides to <HeroBanner> once data is ready
 *
 * All carousel logic (animations, gestures, keyboard, accessibility) lives
 * in HeroBanner.tsx — this file stays intentionally thin.
 */

import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import heroImg from "@/assets/hero-catering.jpg";
import type { Banner } from "../../shared/schema";
import { HeroBanner, type BannerSlide } from "@/components/HeroBanner";

/* ── Static fallback ─────────────────────────────────────────────────────
   Shown while the API request is in-flight OR when no active banners exist.
   Uses the bundled hero image so there is no network dependency.
──────────────────────────────────────────────────────────────────────── */

const StaticHero = () => {
  const navigate = useNavigate();

  return (
    <section
      className="relative h-[85vh] min-h-[560px] flex items-center overflow-hidden"
      data-testid="hero-section"
      aria-label="Hero banner"
    >
      {/* Background image + overlay */}
      <div className="absolute inset-0" aria-hidden="true">
        <img
          src={heroImg}
          alt=""
          className="w-full h-full object-cover"
          /* This is the LCP element — load it as eagerly as possible */
          loading="eager"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-foreground/90 via-foreground/65 to-foreground/20" />
      </div>

      {/* Text + CTA */}
      <div className="container relative z-10">
        <div className="max-w-2xl space-y-6 animate-slide-up">
          <div className="inline-block px-4 py-1.5 rounded-full bg-primary/20 border border-primary/30">
            <span className="text-sm font-medium text-primary-foreground">
              Event Catering Made Simple
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-7xl font-display font-bold text-primary-foreground leading-tight">
            Unforgettable{" "}
            <span className="text-accent">Flavors</span>{" "}
            for Every Occasion
          </h1>

          <p className="text-base sm:text-lg text-primary-foreground/85 max-w-lg">
            From intimate gatherings to grand weddings — curated catering
            packages delivered with love across India.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <Button
              size="lg"
              onClick={() => navigate("/packages")}
              className="bg-primary text-primary-foreground hover:bg-primary/90 text-base px-8 py-6 rounded-full"
            >
              Plan Your Event <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate("/packages")}
              className="bg-transparent text-primary-foreground border-primary-foreground/40 hover:bg-primary-foreground/10 text-base px-8 py-6 rounded-full"
            >
              View Packages
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

/* ── HeroSection ─────────────────────────────────────────────────────────
   Thin orchestration layer: fetch → transform → render
──────────────────────────────────────────────────────────────────────── */

const HeroSection = () => {
  const { data: activeBanners = [], isLoading } = useQuery<Banner[]>({
    queryKey: ["/api/public/banners"],
  });

  /* Show static hero while loading or when the CMS has no active banners */
  if (isLoading || activeBanners.length === 0) {
    return <StaticHero />;
  }

  /* Map database Banner rows → BannerSlide interface expected by HeroBanner */
  const slides: BannerSlide[] = activeBanners.map((b) => ({
    id: b.id,
    title: b.title,
    subtitle: b.subtitle,
    imageUrl: b.imageUrl,
    buttonText: b.buttonText,
    buttonLink: b.buttonLink,
  }));

  return (
    <HeroBanner
      slides={slides}
      autoPlay
      interval={5000}
      animation="slide"
    />
  );
};

export default HeroSection;
