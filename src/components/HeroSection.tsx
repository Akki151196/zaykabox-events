import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import heroImg from "@/assets/hero-catering.jpg";

const HeroSection = () => {
  const navigate = useNavigate();

  return (
    <section className="relative h-[85vh] min-h-[600px] flex items-center overflow-hidden">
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
              variant="outline"
              onClick={() => navigate("/packages")}
              className="border-white/80 text-gray-900 bg-white/90 hover:bg-white backdrop-blur-sm text-base px-8 py-6 rounded-full font-semibold"
            >
              View Packages
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
