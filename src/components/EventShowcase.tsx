import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Star, ImageIcon, MessageSquareQuote } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { GalleryItem, Testimonial } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";

const STATS = [
  { label: "Events Served", target: 500, suffix: "+" },
  { label: "Cities", target: 50, suffix: "+" },
  { label: "Happy Guests", target: 10000, suffix: "+" },
  { label: "Average Rating", target: 4.9, suffix: "", decimals: 1 },
];

const FILTERS = ["All", "Wedding", "Corporate", "Birthday", "Anniversary"] as const;

function useCountUp(target: number, decimals = 0, duration = 2000) {
  const [value, setValue] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const start = performance.now();
          const step = (now: number) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setValue(parseFloat((eased * target).toFixed(decimals)));
            if (progress < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target, decimals, duration]);

  return { value, ref };
}

function StatItem({ label, target, suffix, decimals = 0 }: (typeof STATS)[number]) {
  const { value, ref } = useCountUp(target, decimals);
  const display = decimals > 0 ? value.toFixed(decimals) : value.toLocaleString();

  return (
    <div ref={ref} className="text-center px-4 py-6" data-testid={`stat-${label.toLowerCase().replace(/\s+/g, "-")}`}>
      <p className="text-3xl md:text-4xl font-display font-bold text-primary">
        {display}
        {suffix}
      </p>
      <p className="text-sm text-muted-foreground mt-1">{label}</p>
    </div>
  );
}

function GallerySection() {
  const [filter, setFilter] = useState<string>("All");
  const [showAll, setShowAll] = useState(false);

  const { data: items = [], isLoading } = useQuery<GalleryItem[]>({
    queryKey: ["/api/public/gallery"],
  });

  const filtered = filter === "All" ? items : items.filter((i) => i.eventType.toLowerCase() === filter.toLowerCase());
  const displayed = showAll ? filtered : filtered.slice(0, 6);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="aspect-[4/3] rounded-md" />
        ))}
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-8 justify-center" data-testid="gallery-filters">
        {FILTERS.map((f) => (
          <Button
            key={f}
            size="sm"
            variant={filter === f ? "default" : "outline"}
            className="rounded-full toggle-elevate"
            onClick={() => {
              setFilter(f);
              setShowAll(false);
            }}
            data-testid={`filter-${f.toLowerCase()}`}
          >
            {f}
          </Button>
        ))}
      </div>

      {displayed.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground" data-testid="gallery-empty">
          <ImageIcon className="mx-auto h-12 w-12 mb-4 opacity-40" />
          <p className="text-lg font-medium">No gallery items yet</p>
          <p className="text-sm mt-1">Check back soon for photos from our latest events.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" data-testid="gallery-grid">
            {displayed.map((item) => (
              <div
                key={item.id}
                className="group relative rounded-md overflow-hidden aspect-[4/3]"
                data-testid={`gallery-item-${item.id}`}
              >
                <img
                  src={item.imageUrl}
                  alt={item.caption || "Event photo"}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                  <Badge variant="secondary" className="w-fit mb-2 text-xs" data-testid={`gallery-badge-${item.id}`}>
                    {item.eventType}
                  </Badge>
                  {item.caption && (
                    <p className="text-primary-foreground text-sm font-medium" data-testid={`gallery-caption-${item.id}`}>
                      {item.caption}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {!showAll && filtered.length > 6 && (
            <div className="text-center mt-8">
              <Button variant="outline" className="rounded-full" onClick={() => setShowAll(true)} data-testid="gallery-view-all">
                View All ({filtered.length})
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5" data-testid="star-rating">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`h-4 w-4 ${i < rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"}`}
        />
      ))}
    </div>
  );
}

function TestimonialsSection() {
  const { data: testimonials = [], isLoading } = useQuery<Testimonial[]>({
    queryKey: ["/api/public/testimonials"],
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-52 rounded-md" />
        ))}
      </div>
    );
  }

  if (testimonials.length === 0) {
    return (
      <div className="text-center py-16 text-muted-foreground" data-testid="testimonials-empty">
        <MessageSquareQuote className="mx-auto h-12 w-12 mb-4 opacity-40" />
        <p className="text-lg font-medium">No testimonials yet</p>
        <p className="text-sm mt-1">Our happy clients will share their stories soon.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="testimonials-grid">
      {testimonials.map((t) => (
        <Card key={t.id} className="p-6 flex flex-col gap-4" data-testid={`testimonial-${t.id}`}>
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10" data-testid={`testimonial-avatar-${t.id}`}>
              {t.clientImage && <AvatarImage src={t.clientImage} alt={t.clientName} />}
              <AvatarFallback>{t.clientName.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="font-semibold text-sm truncate" data-testid={`testimonial-name-${t.id}`}>{t.clientName}</p>
              <StarRating rating={t.rating} />
            </div>
          </div>
          <p className="text-muted-foreground text-sm leading-relaxed flex-1" data-testid={`testimonial-quote-${t.id}`}>
            &ldquo;{t.quote}&rdquo;
          </p>
          <Badge variant="outline" className="w-fit text-xs" data-testid={`testimonial-badge-${t.id}`}>
            {t.eventType}
          </Badge>
        </Card>
      ))}
    </div>
  );
}

const EventShowcase = () => {
  return (
    <section className="py-20 bg-muted/30" data-testid="event-showcase-section">
      <div className="container">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-display font-bold mb-4" data-testid="showcase-title">
            Our Events & <span className="text-primary">Stories</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto" data-testid="showcase-subtitle">
            Celebrating thousands of memorable events with exquisite cuisine and flawless service.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16 bg-background rounded-md border border-border shadow-sm" data-testid="stats-bar">
          {STATS.map((stat) => (
            <StatItem key={stat.label} {...stat} />
          ))}
        </div>

        <div className="mb-20" data-testid="gallery-section">
          <h3 className="text-2xl font-display font-bold text-center mb-2" data-testid="gallery-title">Event Gallery</h3>
          <p className="text-muted-foreground text-center mb-8 text-sm">A glimpse into our finest celebrations</p>
          <GallerySection />
        </div>

        <div data-testid="testimonials-section">
          <h3 className="text-2xl font-display font-bold text-center mb-2" data-testid="testimonials-title">What Our Clients Say</h3>
          <p className="text-muted-foreground text-center mb-8 text-sm">Real stories from real celebrations</p>
          <TestimonialsSection />
        </div>
      </div>
    </section>
  );
};

export default EventShowcase;
