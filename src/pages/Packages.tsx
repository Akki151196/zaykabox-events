import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useEvent } from "@/contexts/EventContext";
import PackageCard from "@/components/PackageCard";
import { Badge } from "@/components/ui/badge";

const Packages = () => {
  const { config } = useEvent();
  const { data: packages = [], isLoading } = useQuery<any[]>({ queryKey: ["/api/public/packages"] });
  const [tierFilter, setTierFilter] = useState("all");

  const filtered = useMemo(() => {
    return packages.filter((p: any) => {
      if (config.city && String(p.cityId) !== config.city) return false;
      if (config.serviceType && p.serviceType !== config.serviceType) return false;
      if (config.isVeg !== null && config.isVeg && !p.isVeg) return false;
      if (config.occasion) {
        const occasions = Array.isArray(p.occasion) ? p.occasion : [];
        if (!occasions.includes(config.occasion)) return false;
      }
      if (config.guestCount && (config.guestCount < p.minGuests || config.guestCount > p.maxGuests)) return false;
      if (tierFilter !== "all" && p.tier !== tierFilter) return false;
      return true;
    });
  }, [config, packages, tierFilter]);

  const showingAll = filtered.length === 0 && packages.length > 0;

  if (isLoading) {
    return (
      <main className="py-12">
        <div className="container text-center">
          <p className="text-muted-foreground">Loading packages...</p>
        </div>
      </main>
    );
  }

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
          <div className="flex flex-wrap gap-2 mt-4">
            {[
              { value: "all", label: "All Tiers" },
              { value: "silver", label: "Silver" },
              { value: "gold", label: "Gold" },
              { value: "platinum", label: "Platinum" },
            ].map(f => (
              <Badge
                key={f.value}
                variant={tierFilter === f.value ? "default" : "outline"}
                className="cursor-pointer"
                onClick={() => setTierFilter(f.value)}
                data-testid={`filter-tier-${f.value}`}
              >
                {f.label}
              </Badge>
            ))}
          </div>
          {showingAll && (
            <p className="text-muted-foreground mt-2">No exact matches found. Showing all available packages.</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {(showingAll ? packages : filtered).map((pkg: any) => (
            <PackageCard key={pkg.id} pkg={pkg} />
          ))}
        </div>

        {packages.length === 0 && (
          <p className="text-center text-muted-foreground py-10">No packages available at the moment.</p>
        )}
      </div>
    </main>
  );
};

export default Packages;
