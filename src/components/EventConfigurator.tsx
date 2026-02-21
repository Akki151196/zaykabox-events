import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useEvent } from "@/contexts/EventContext";
import { occasions, serviceTypes } from "@/data/mockData";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { ArrowRight, ArrowLeft, Users, Leaf, Drumstick } from "lucide-react";

const steps = ["Occasion", "Meal Type", "Guest Count", "Service Type"];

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
        <h2 className="text-3xl md:text-4xl font-display font-bold text-center mb-3">
          Configure Your <span className="text-primary">Event</span>
        </h2>
        <p className="text-muted-foreground text-center mb-10">Tell us about your event to find the perfect package</p>

        {/* Progress */}
        <div className="flex items-center justify-center gap-2 mb-10">
          {steps.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-medium transition-all ${
                  i <= step ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                }`}
              >
                {i + 1}
              </div>
              <span className={`hidden sm:inline text-sm ${i <= step ? "text-foreground" : "text-muted-foreground"}`}>
                {s}
              </span>
              {i < 3 && <div className={`w-8 h-0.5 ${i < step ? "bg-primary" : "bg-muted"}`} />}
            </div>
          ))}
        </div>

        <div className="bg-card rounded-2xl p-8 shadow-lg border animate-scale-in" key={step}>
          {/* Step 0: Occasion */}
          {step === 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {occasions.map((o) => (
                <button
                  key={o.id}
                  onClick={() => setOccasion(o.id)}
                  className={`flex flex-col items-center gap-2 p-5 rounded-xl transition-all ${
                    config.occasion === o.id
                      ? "bg-primary text-primary-foreground shadow-md"
                      : "bg-secondary hover:bg-muted"
                  }`}
                >
                  <span className="text-2xl">{o.icon}</span>
                  <span className="text-sm font-medium">{o.name}</span>
                </button>
              ))}
            </div>
          )}

          {/* Step 1: Veg / Non-Veg */}
          {step === 1 && (
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <button
                onClick={() => setIsVeg(true)}
                className={`flex-1 flex flex-col items-center gap-4 p-8 rounded-xl transition-all ${
                  config.isVeg === true
                    ? "bg-green-600 text-primary-foreground shadow-md"
                    : "bg-secondary hover:bg-muted"
                }`}
              >
                <Leaf className="h-12 w-12" />
                <span className="text-lg font-medium">Vegetarian</span>
                <span className={`text-sm ${config.isVeg === true ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
                  Pure veg menu options
                </span>
              </button>
              <button
                onClick={() => setIsVeg(false)}
                className={`flex-1 flex flex-col items-center gap-4 p-8 rounded-xl transition-all ${
                  config.isVeg === false
                    ? "bg-primary text-primary-foreground shadow-md"
                    : "bg-secondary hover:bg-muted"
                }`}
              >
                <Drumstick className="h-12 w-12" />
                <span className="text-lg font-medium">Non-Vegetarian</span>
                <span className={`text-sm ${config.isVeg === false ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
                  Veg + Non-veg options
                </span>
              </button>
            </div>
          )}

          {/* Step 2: Guest Count */}
          {step === 2 && (
            <div className="space-y-8 py-4">
              <div className="flex items-center justify-center gap-3">
                <Users className="h-8 w-8 text-primary" />
                <span className="text-5xl font-display font-bold text-primary">{config.guestCount}</span>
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
              {serviceTypes.map((st) => (
                <button
                  key={st.id}
                  onClick={() => setServiceType(st.id)}
                  className={`flex flex-col items-center gap-3 p-6 rounded-xl transition-all ${
                    config.serviceType === st.id
                      ? "bg-primary text-primary-foreground shadow-md"
                      : "bg-secondary hover:bg-muted"
                  }`}
                >
                  <span className="text-3xl">{st.icon}</span>
                  <span className="text-base font-medium">{st.name}</span>
                  <span className={`text-xs text-center ${
                    config.serviceType === st.id ? "text-primary-foreground/80" : "text-muted-foreground"
                  }`}>
                    {st.description}
                  </span>
                </button>
              ))}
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
            className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-full"
          >
            {step === 3 ? "View Packages" : "Next"} <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>
    </section>
  );
};

export default EventConfigurator;
