import { MapPin, CalendarCheck, UtensilsCrossed, PartyPopper } from "lucide-react";

const steps = [
  { icon: MapPin, title: "Select City", desc: "Choose your location to see local availability" },
  { icon: UtensilsCrossed, title: "Choose Service", desc: "Select ZaykaBox, Buffet, or Live Service" },
  { icon: CalendarCheck, title: "Customize Menu", desc: "Pick your items and see instant pricing" },
  { icon: PartyPopper, title: "Book & Enjoy", desc: "Confirm your order and leave the rest to us" },
];

const HowItWorks = () => (
  <section className="py-20">
    <div className="container text-center">
      <h2 className="text-3xl md:text-4xl font-display font-bold mb-3">
        How <span className="text-primary">ZaykaBox</span> Works
      </h2>
      <p className="text-muted-foreground mb-12 max-w-md mx-auto">Four simple steps to delicious catering</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 max-w-5xl mx-auto">
        {steps.map((s, i) => (
          <div key={i} className="flex flex-col items-center gap-4 animate-fade-in-up" style={{ animationDelay: `${i * 0.15}s` }}>
            <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center">
              <s.icon className="h-8 w-8 text-primary" />
            </div>
            <div className="h-8 w-8 rounded-full bg-accent text-accent-foreground flex items-center justify-center text-sm font-bold">
              {i + 1}
            </div>
            <h3 className="font-display font-bold text-lg">{s.title}</h3>
            <p className="text-sm text-muted-foreground">{s.desc}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default HowItWorks;
