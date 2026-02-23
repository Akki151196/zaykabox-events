import { createContext, useContext, useState, ReactNode } from "react";

interface EventConfig {
  city: string;
  occasion: string;
  isVeg: boolean | null;
  guestCount: number;
  serviceType: string;
}

interface EventContextType {
  config: EventConfig;
  setCity: (city: string) => void;
  setOccasion: (occasion: string) => void;
  setIsVeg: (isVeg: boolean | null) => void;
  setGuestCount: (count: number) => void;
  setServiceType: (type: string) => void;
  resetConfig: () => void;
}

const defaultConfig: EventConfig = {
  city: "",
  occasion: "",
  isVeg: null,
  guestCount: 10,
  serviceType: "",
};

const EventContext = createContext<EventContextType | undefined>(undefined);

export const EventProvider = ({ children }: { children: ReactNode }) => {
  const [config, setConfig] = useState<EventConfig>(defaultConfig);

  return (
    <EventContext.Provider
      value={{
        config,
        setCity: (city) => setConfig((p) => ({ ...p, city })),
        setOccasion: (occasion) => setConfig((p) => ({ ...p, occasion })),
        setIsVeg: (isVeg) => setConfig((p) => ({ ...p, isVeg })),
        setGuestCount: (guestCount) => setConfig((p) => ({ ...p, guestCount })),
        setServiceType: (serviceType) => setConfig((p) => ({ ...p, serviceType })),
        resetConfig: () => setConfig(defaultConfig),
      }}
    >
      {children}
    </EventContext.Provider>
  );
};

export const useEvent = () => {
  const ctx = useContext(EventContext);
  if (!ctx) throw new Error("useEvent must be used within EventProvider");
  return ctx;
};
