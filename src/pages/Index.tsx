import HeroSection from "@/components/HeroSection";
import CitySelector from "@/components/CitySelector";
import EventConfigurator from "@/components/EventConfigurator";
import HowItWorks from "@/components/HowItWorks";
import OurServices from "@/components/OurServices";
import EventShowcase from "@/components/EventShowcase";
import TrustBadges from "@/components/TrustBadges";
import DailyDish from "@/components/DailyDish";
import PromoBannerSlot from "@/components/PromoBannerSlot";

const Index = () => (
  <main>
    <HeroSection />
    <PromoBannerSlot position="after-hero" />
    <TrustBadges />
    <PromoBannerSlot position="after-trust-badges" />
    <DailyDish />
    <PromoBannerSlot position="after-daily-dish" />
    <CitySelector />
    <PromoBannerSlot position="after-city-selector" />
    <OurServices />
    <PromoBannerSlot position="after-services" />
    <EventShowcase />
    <PromoBannerSlot position="after-showcase" />
    <HowItWorks />
    <PromoBannerSlot position="after-how-it-works" />
    <EventConfigurator />
  </main>
);

export default Index;
