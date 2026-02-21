import { useMemo } from "react";
import { useEvent } from "@/contexts/EventContext";
import { packages } from "@/data/mockData";
import PackageCard from "@/components/PackageCard";
import { Badge } from "@/components/ui/badge";

const Packages = () => {
  const { config } = useEvent();

  const filtered = useMemo(() => {
    return packages.filter((p) => {
      if (!p.active) return false;
      if (config.city && p.city !== config.city) return false;
      if (config.serviceType && p.serviceType !== config.serviceType) return false;
      if (config.isVeg !== null && config.isVeg && !p.isVeg) return false;
      if (config.occasion && !p.occasion.includes(config.occasion)) return false;
      if (config.guestCount && (config.guestCount < p.minGuests || config.guestCount > p.maxGuests)) return false;
      return true;
    });
  }, [config]);

  const allPackages = packages.filter((p) => p.active);
  const showingAll = filtered.length === 0;

  return (
    <main className="py-12">
      <div className="container">
        <div className="mb-10">
          <h1 className="text-3xl md:text-4xl font-display font-bold mb-3">
            Catering <span className="text-primary">Packages</span>
          </h1>
          {config.occasion && (
            <div className="flex flex-wrap gap-2 mt-4">
              {config.occasion && <Badge variant="secondary">{config.occasion}</Badge>}
              {config.isVeg !== null && (
                <Badge variant="secondary">{config.isVeg ? "Veg" : "Non-Veg"}</Badge>
              )}
              {config.guestCount > 0 && <Badge variant="secondary">{config.guestCount} guests</Badge>}
              {config.serviceType && <Badge variant="secondary">{config.serviceType}</Badge>}
            </div>
          )}
          {showingAll && (
            <p className="text-muted-foreground mt-2">No exact matches found. Showing all available packages.</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {(showingAll ? allPackages : filtered).map((pkg) => (
            <PackageCard key={pkg.id} pkg={pkg} />
          ))}
        </div>
      </div>
    </main>
  );
};

export default Packages;
