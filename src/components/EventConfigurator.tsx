import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useEvent } from "@/contexts/EventContext";
import { occasions, serviceTypes } from "@/data/mockData";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  ArrowRight, ArrowLeft, Users, Leaf, Drumstick, Check, Sparkles,
  Heart, Cake, Briefcase, Home, Gem, PartyPopper, Flame,
  Package, UtensilsCrossed, ChefHat, type LucideIcon,
} from "lucide-react";

const steps = ["Occasion", "Meal Type", "Guest Count", "Service Type"];

type OccasionStyle = { icon: LucideIcon; gradient: string; soft: string };

const occasionStyles: Record<string, OccasionStyle> = {
  wedding: { icon: Heart, gradient: "from-rose-500 via-pink-500 to-fuchsia-500", soft: "from-rose-500/20 to-pink-500/20" },
  birthday: { icon: Cake, gradient: "from-amber-400 via-orange-500 to-rose-500", soft: "from-amber-400/20 to-orange-500/20" },
  corporate: { icon: Briefcase, gradient: "from-sky-500 via-blue-600 to-indigo-600", soft: "from-sky-500/20 to-blue-600/20" },
  housewarming: { icon: Home, gradient: "from-emerald-400 via-teal-500 to-cyan-600", soft: "from-emerald-400/20 to-teal-500/20" },
  engagement: { icon: Gem, gradient: "from-violet-500 via-purple-500 to-fuchsia-600", soft: "from-violet-500/20 to-purple-500/20" },
  "kitty-party": { icon: PartyPopper, gradient: "from-pink-500 via-rose-500 to-orange-400", soft: "from-pink-500/20 to-rose-500/20" },
  pooja: { icon: Flame, gradient: "from-amber-500 via-yellow-500 to-orange-600", soft: "from-amber-500/20 to-yellow-500/20" },
  other: { icon: Sparkles, gradient: "from-slate-500 via-gray-600 to-zinc-700", soft: "from-slate-500/20 to-gray-600/20" },
};

const serviceIcons: Record<string, LucideIcon> = {
  "zayka-box": Package,
  "zayka-buffet": UtensilsCrossed,
  "zayka-live": ChefHat,
};

const EventConfigurator = () => {
  const [step, setStep] = useState(0);
  const { config, setOccasion, setIsVeg, setGuestCount, setServiceType } = useEvent();
  const navigate = useNavigate();

  const canProceed = () => {
    switch (step) {
      case 0: return !!config.occasion;
      case 1: return config.isVeg !== null;
      case 2: return config.guestCount >= 10;
      case 3: return !!config.serviceType;
      default: return false;
    }
  };

  const handleNext = () => {
    if (step < 3) setStep(step + 1);
    else navigate("/packages");
  };

  return (
    <section className="py-20">
      <div className="container max-w-3xl">
        <div className="flex flex-col items-center text-center mb-10">
          <span className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary via-rose-500 to-amber-400 shadow-lg shadow-primary/30">
            <Sparkles className="h-6 w-6 text-white animate-float-slow" />
          </span>
          <h2 className="text-3xl md:text-4xl font-display font-bold mb-3">
            Configure Your <span className="text-gradient">Event</span>
          </h2>
          <p className="text-muted-foreground max-w-md">Tell us about your event to find the perfect package</p>
        </div>

        {/* Progress */}
        <div className="flex items-center justify-center gap-2 mb-10">
          {steps.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-500 ${
                  i < step
                    ? "bg-primary text-primary-foreground scale-95"
                    : i === step
                      ? "bg-primary text-primary-foreground ring-4 ring-primary/20"
                      : "bg-muted text-muted-foreground"
                }`}
              >
                {i < step ? <Check className="h-4 w-4" strokeWidth={3} /> : i + 1}
              </div>
              <span className={`hidden sm:inline text-sm transition-colors ${i <= step ? "text-foreground font-medium" : "text-muted-foreground"}`}>
                {s}
              </span>
              {i < 3 && (
                <div className="relative h-0.5 w-8 overflow-hidden rounded-full bg-muted">
                  <span
                    className={`absolute inset-y-0 left-0 rounded-full bg-primary transition-all duration-500 ${i < step ? "w-full" : "w-0"}`}
                  />
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="bg-card rounded-3xl p-6 sm:p-8 shadow-xl shadow-primary/5 border animate-scale-in" key={step}>
          {/* Step 0: Occasion */}
          {step === 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
              {occasions.map((o) => {
                const style = occasionStyles[o.id] || occasionStyles.other;
                const Icon = style.icon;
                const selected = config.occasion === o.id;
                return (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => setOccasion(o.id)}
                    aria-pressed={selected}
                    className={`group relative overflow-hidden rounded-2xl p-4 text-left transition-all duration-300 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                      selected
                        ? `scale-[1.04] bg-gradient-to-br ${style.gradient} text-white shadow-xl shadow-primary/25 ring-2 ring-primary/60`
                        : "border border-border bg-card hover:-translate-y-1 hover:shadow-lg"
                    }`}
                  >
                    {/* Ambient glow */}
                    <span
                      className={`pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-gradient-to-br ${style.gradient} blur-2xl transition-opacity duration-300 ${
                        selected ? "opacity-60" : "opacity-20 group-hover:opacity-40"
                      }`}
                    />
                    {/* Dotted texture */}
                    <span className="pointer-events-none absolute inset-0 opacity-[0.08] bg-[radial-gradient(circle,currentColor_1px,transparent_1px)] [background-size:10px_10px]" />
                    {/* Hover shine */}
                    {!selected && (
                      <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                    )}
                    {/* Selected shimmer sweep */}
                    {selected && (
                      <span className="pointer-events-none absolute inset-y-0 left-0 w-1/2 animate-shimmer bg-white/25" />
                    )}

                    <div className="relative flex flex-col items-center gap-2 py-1">
                      <span
                        className={`flex h-12 w-12 items-center justify-center rounded-2xl transition-all duration-500 ${
                          selected
                            ? "-rotate-6 scale-110 bg-white/20 text-white"
                            : "bg-muted text-primary group-hover:-rotate-6 group-hover:scale-110"
                        }`}
                      >
                        <Icon className="h-6 w-6" strokeWidth={1.8} />
                      </span>
                      <span className={`text-sm font-semibold leading-tight ${selected ? "text-white" : "text-foreground"}`}>
                        {o.name}
                      </span>
                    </div>

                    {selected && (
                      <>
                        <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-white text-primary shadow-md animate-pop-in">
                          <Check className="h-3.5 w-3.5" strokeWidth={3} />
                        </span>
                        <span className="pointer-events-none absolute left-3 top-4 h-1.5 w-1.5 rounded-full bg-white/80 animate-float-slow" />
                        <span className="pointer-events-none absolute bottom-4 right-5 h-1 w-1 rounded-full bg-white/70 animate-float-slow [animation-delay:0.45s]" />
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Step 1: Veg / Non-Veg */}
          {step === 1 && (
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <button
                type="button"
                onClick={() => setIsVeg(true)}
                aria-pressed={config.isVeg === true}
                className={`group relative flex-1 overflow-hidden rounded-2xl p-8 transition-all duration-300 ${
                  config.isVeg === true
                    ? "scale-[1.02] bg-gradient-to-br from-emerald-500 via-green-600 to-teal-600 text-white shadow-xl shadow-emerald-600/25 ring-2 ring-emerald-400/60"
                    : "border border-border bg-secondary hover:-translate-y-1 hover:shadow-lg"
                }`}
              >
                <span className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-emerald-400/30 blur-2xl" />
                <div className="relative flex flex-col items-center gap-4">
                  <span className={`flex h-16 w-16 items-center justify-center rounded-2xl transition-transform duration-500 ${config.isVeg === true ? "rotate-6 bg-white/20" : "bg-emerald-500/10 text-emerald-600 group-hover:rotate-6 group-hover:scale-110"}`}>
                    <Leaf className="h-9 w-9" />
                  </span>
                  <span className="text-lg font-medium">Vegetarian</span>
                  <span className={`text-sm ${config.isVeg === true ? "text-white/80" : "text-muted-foreground"}`}>
                    Pure veg menu options
                  </span>
                </div>
                {config.isVeg === true && (
                  <span className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-white text-emerald-600 shadow animate-pop-in">
                    <Check className="h-3.5 w-3.5" strokeWidth={3} />
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setIsVeg(false)}
                aria-pressed={config.isVeg === false}
                className={`group relative flex-1 overflow-hidden rounded-2xl p-8 transition-all duration-300 ${
                  config.isVeg === false
                    ? "scale-[1.02] bg-gradient-to-br from-rose-500 via-red-500 to-orange-600 text-white shadow-xl shadow-rose-600/25 ring-2 ring-rose-400/60"
                    : "border border-border bg-secondary hover:-translate-y-1 hover:shadow-lg"
                }`}
              >
                <span className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-rose-400/30 blur-2xl" />
                <div className="relative flex flex-col items-center gap-4">
                  <span className={`flex h-16 w-16 items-center justify-center rounded-2xl transition-transform duration-500 ${config.isVeg === false ? "-rotate-6 bg-white/20" : "bg-rose-500/10 text-rose-600 group-hover:-rotate-6 group-hover:scale-110"}`}>
                    <Drumstick className="h-9 w-9" />
                  </span>
                  <span className="text-lg font-medium">Non-Vegetarian</span>
                  <span className={`text-sm ${config.isVeg === false ? "text-white/80" : "text-muted-foreground"}`}>
                    Veg + Non-veg options
                  </span>
                </div>
                {config.isVeg === false && (
                  <span className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-white text-rose-600 shadow animate-pop-in">
                    <Check className="h-3.5 w-3.5" strokeWidth={3} />
                  </span>
                )}
              </button>
            </div>
          )}

          {/* Step 2: Guest Count */}
          {step === 2 && (
            <div className="space-y-8 py-4">
              <div className="flex items-center justify-center gap-3">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
                  <Users className="h-7 w-7 text-primary" />
                </span>
                <span className="text-5xl font-display font-bold text-primary transition-all">{config.guestCount}</span>
                <span className="text-lg text-muted-foreground">guests</span>
              </div>
              <Slider
                value={[config.guestCount]}
                onValueChange={([v]) => setGuestCount(v)}
                min={10}
                max={500}
                step={5}
                className="max-w-md mx-auto"
              />
              <div className="flex justify-between text-sm text-muted-foreground max-w-md mx-auto">
                <span>10</span>
                <span>500</span>
              </div>
            </div>
          )}

          {/* Step 3: Service Type */}
          {step === 3 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {serviceTypes.map((st) => {
                const Icon = serviceIcons[st.id] || Package;
                const selected = config.serviceType === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setServiceType(st.id)}
                    aria-pressed={selected}
                    className={`group relative overflow-hidden rounded-2xl p-6 transition-all duration-300 ${
                      selected
                        ? "scale-[1.03] bg-gradient-to-br from-primary via-rose-500 to-amber-500 text-primary-foreground shadow-xl shadow-primary/25 ring-2 ring-primary/60"
                        : "border border-border bg-secondary hover:-translate-y-1 hover:shadow-lg"
                    }`}
                  >
                    <span className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-white/20 blur-2xl" />
                    <div className="relative flex flex-col items-center gap-3">
                      <span className={`flex h-14 w-14 items-center justify-center rounded-2xl transition-transform duration-500 ${selected ? "-rotate-6 scale-110 bg-white/20" : "bg-primary/10 text-primary group-hover:-rotate-6 group-hover:scale-110"}`}>
                        <Icon className="h-7 w-7" strokeWidth={1.8} />
                      </span>
                      <span className="text-base font-medium">{st.name}</span>
                      <span className={`text-xs text-center ${selected ? "text-primary-foreground/85" : "text-muted-foreground"}`}>
                        {st.description}
                      </span>
                    </div>
                    {selected && (
                      <span className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-white text-primary shadow animate-pop-in">
                        <Check className="h-3.5 w-3.5" strokeWidth={3} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex justify-between mt-8">
          <Button
            variant="outline"
            onClick={() => setStep(Math.max(0, step - 1))}
            disabled={step === 0}
            className="rounded-full"
          >
            <ArrowLeft className="mr-2 h-4 w-4" /> Back
          </Button>
          <Button
            onClick={handleNext}
            disabled={!canProceed()}
            className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-full group"
          >
            {step === 3 ? "View Packages" : "Next"} <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Button>
        </div>
      </div>
    </section>
  );
};

export default EventConfigurator;
