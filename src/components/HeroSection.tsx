import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import heroImg from "@/assets/hero-catering.jpg";
import type { Banner } from "../../shared/schema";
import { SafeImage } from "@/components/SafeImage";

const CYCLE_INTERVAL = 6000;

const StaticHero = () => {
  const navigate = useNavigate();
  return (
    <section className="relative h-[85vh] min-h-[600px] flex items-center overflow-hidden" data-testid="hero-section">
      <div className="absolute inset-0">
        <img src={heroImg} alt="Premium catering spread" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-foreground/90 via-foreground/70 to-foreground/30" />
      </div>
      <div className="container relative z-10">
        <div className="max-w-2xl space-y-6 animate-fade-in-up">
          <div className="inline-block px-4 py-1.5 rounded-full bg-primary/20 border border-primary/30">
            <span className="text-sm font-medium text-primary-foreground">Event Catering Made Simple</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-display font-bold text-primary-foreground leading-tight">
            Unforgettable <span className="text-accent">Flavors</span> for Every Occasion
          </h1>
          <p className="text-lg text-primary-foreground/80 max-w-lg">
            From intimate gatherings to grand weddings — curated catering packages delivered with love across India.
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
              onClick={() => navigate("/packages")}
              className="bg-primary text-primary-foreground hover:bg-primary/90 text-base px-8 py-6 rounded-full"
            >
              View Packages
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

const HeroSection = () => {
  const navigate = useNavigate();
  const { data: activeBanners = [], isLoading } = useQuery<Banner[]>({
    queryKey: ["/api/public/banners"],
  });

  const [currentIndex, setCurrentIndex] = useState(0);

  const goNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % activeBanners.length);
  }, [activeBanners.length]);

  const goPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + activeBanners.length) % activeBanners.length);
  }, [activeBanners.length]);

  useEffect(() => {
    if (activeBanners.length <= 1) return;
    const timer = setInterval(goNext, CYCLE_INTERVAL);
    return () => clearInterval(timer);
  }, [activeBanners.length, goNext]);

  useEffect(() => {
    if (currentIndex >= activeBanners.length && activeBanners.length > 0) {
      setCurrentIndex(0);
    }
  }, [activeBanners.length, currentIndex]);

  if (isLoading || activeBanners.length === 0) {
    return <StaticHero />;
  }

  const banner = activeBanners[currentIndex];

  return (
    <section className="relative h-[85vh] min-h-[600px] flex items-center overflow-hidden" data-testid="hero-section">
      {activeBanners.map((b, i) => (
        <div
          key={b.id}
          className={`absolute inset-0 transition-opacity duration-700 ${i === currentIndex ? "opacity-100" : "opacity-0 pointer-events-none"}`}
        >
          <SafeImage src={b.imageUrl} alt={b.title} className="w-full h-full object-cover" loading="eager" />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/90 via-foreground/70 to-foreground/30" />
        </div>
      ))}

      <div className="container relative z-10">
        <div className="max-w-2xl space-y-6" key={banner.id}>
          <h1
            className="text-5xl md:text-7xl font-display font-bold text-primary-foreground leading-tight"
            data-testid="text-hero-title"
          >
            {banner.title}
          </h1>
          {banner.subtitle && (
            <p className="text-lg text-primary-foreground/80 max-w-lg" data-testid="text-hero-subtitle">
              {banner.subtitle}
            </p>
          )}
          {banner.buttonText && banner.buttonLink && (
            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                size="lg"
                onClick={() => {
                  if (banner.buttonLink?.startsWith("http")) {
                    window.open(banner.buttonLink, "_blank");
                  } else {
                    navigate(banner.buttonLink || "/packages");
                  }
                }}
                className="bg-primary text-primary-foreground hover:bg-primary/90 text-base px-8 py-6 rounded-full"
                data-testid="button-hero-cta"
              >
                {banner.buttonText} <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          )}
        </div>
      </div>

      {activeBanners.length > 1 && (
        <>
          <button
            onClick={goPrev}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-background/20 backdrop-blur-sm rounded-full p-2 text-primary-foreground/80 hover:text-primary-foreground transition-colors"
            data-testid="button-hero-prev"
            aria-label="Previous banner"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button
            onClick={goNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-background/20 backdrop-blur-sm rounded-full p-2 text-primary-foreground/80 hover:text-primary-foreground transition-colors"
            data-testid="button-hero-next"
            aria-label="Next banner"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
            {activeBanners.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentIndex(i)}
                className={`h-2 rounded-full transition-all ${i === currentIndex ? "w-8 bg-primary-foreground" : "w-2 bg-primary-foreground/40"}`}
                data-testid={`button-hero-dot-${i}`}
                aria-label={`Go to banner ${i + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
};

export default HeroSection;
