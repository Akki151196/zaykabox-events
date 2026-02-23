import { MapPin } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useEvent } from "@/contexts/EventContext";

const CitySelector = () => {
  const { config, setCity } = useEvent();
  const { data: cities = [] } = useQuery<any[]>({ queryKey: ["/api/public/cities"] });

  if (cities.length === 0) return null;

  return (
    <section className="py-20 bg-warm">
      <div className="container text-center">
        <h2 className="text-3xl md:text-4xl font-display font-bold mb-3">
          Select Your <span className="text-primary">City</span>
        </h2>
        <p className="text-muted-foreground mb-10 max-w-md mx-auto">
          We're expanding fast! Choose your city to see available packages.
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 max-w-4xl mx-auto">
          {cities.map((city: any) => (
            <button
              key={city.id}
              data-testid={`button-city-${city.id}`}
              onClick={() => setCity(String(city.id))}
              className={`group flex flex-col items-center gap-2 p-6 rounded-xl transition-all duration-300 ${
                config.city === String(city.id)
                  ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25 scale-105"
                  : "bg-card hover:bg-secondary hover:shadow-md"
              }`}
            >
              <MapPin
                className={`h-6 w-6 transition-colors ${
                  config.city === String(city.id) ? "text-primary-foreground" : "text-primary group-hover:text-primary"
                }`}
              />
              <span className="text-sm font-medium">{city.name}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CitySelector;
