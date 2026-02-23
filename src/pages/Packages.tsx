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
        <div className="container">
          <div className="mb-10">
            <div className="h-10 w-64 bg-muted rounded-lg animate-pulse" />
            <div className="flex gap-2 mt-4">
              {[1,2,3,4].map(i => <div key={i} className="h-7 w-16 bg-muted rounded-full animate-pulse" />)}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1,2,3,4,5,6].map(i => (
              <div key={i} className="bg-card rounded-2xl border overflow-hidden">
                <div className="h-48 bg-muted animate-pulse" />
                <div className="p-5 space-y-3">
                  <div className="h-5 w-3/4 bg-muted rounded animate-pulse" />
                  <div className="h-4 w-full bg-muted rounded animate-pulse" />
                  <div className="h-4 w-1/2 bg-muted rounded animate-pulse" />
                  <div className="h-10 w-full bg-muted rounded-lg animate-pulse mt-4" />
                </div>
              </div>
            ))}
          </div>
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
          {(showingAll ? packages : filtered).map((pkg: any, i: number) => (
            <div key={pkg.id} className="animate-slide-up" style={{ animationDelay: `${i * 80}ms`, opacity: 0 }}>
              <PackageCard pkg={pkg} />
            </div>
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
