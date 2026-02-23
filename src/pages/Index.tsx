import HeroSection from "@/components/HeroSection";
import CitySelector from "@/components/CitySelector";
import EventConfigurator from "@/components/EventConfigurator";
import HowItWorks from "@/components/HowItWorks";
import OurServices from "@/components/OurServices";
import EventShowcase from "@/components/EventShowcase";
import TrustBadges from "@/components/TrustBadges";

const Index = () => (
  <main>
    <HeroSection />
    <TrustBadges />
    <CitySelector />
    <OurServices />
    <EventShowcase />
    <HowItWorks />
    <EventConfigurator />
  </main>
);

export default Index;
