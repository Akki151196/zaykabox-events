import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useEvent } from "@/contexts/EventContext";
import { useSearchParams } from "react-router-dom";
import PackageCard from "@/components/PackageCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Leaf, Drumstick, UtensilsCrossed, Filter, X } from "lucide-react";

const serviceTypeOptions = [
  { value: "zayka-box", label: "ZaykaBox" },
  { value: "zayka-buffet", label: "ZaykaBuffet" },
  { value: "zayka-live", label: "ZaykaLive" },
];

const tierOptions = [
  { value: "all", label: "All Tiers" },
  { value: "silver", label: "Silver" },
  { value: "gold", label: "Gold" },
  { value: "platinum", label: "Platinum" },
];

const guestRangeOptions = [
  { value: "all", label: "Any Guest Count" },
  { value: "10-25", label: "10–25 guests", min: 10, max: 25 },
  { value: "25-50", label: "25–50 guests", min: 25, max: 50 },
  { value: "50-100", label: "50–100 guests", min: 50, max: 100 },
  { value: "100-200", label: "100–200 guests", min: 100, max: 200 },
  { value: "200-500", label: "200–500 guests", min: 200, max: 500 },
  { value: "500+", label: "500+ guests", min: 500, max: 99999 },
];

const Packages = () => {
  const { config } = useEvent();
  const [searchParams] = useSearchParams();
  const { data: packages = [], isLoading } = useQuery<any[]>({ queryKey: ["/api/public/packages"] });

  const urlServiceType = searchParams.get("service");
  const validServiceTypes = serviceTypeOptions.map(o => o.value);
  const hasEventContext = !!(config.occasion || config.serviceType || config.city || config.isVeg !== null);

  const [dietFilter, setDietFilter] = useState<"all" | "veg" | "nonveg">(
    hasEventContext && config.isVeg !== null ? (config.isVeg ? "veg" : "nonveg") : "all"
  );
  const [serviceTypeFilter, setServiceTypeFilter] = useState<string>(
    urlServiceType && validServiceTypes.includes(urlServiceType)
      ? urlServiceType
      : hasEventContext && config.serviceType ? config.serviceType : "all"
  );
  const [tierFilter, setTierFilter] = useState("all");
  const [guestRangeFilter, setGuestRangeFilter] = useState<string>("all");

  const hasActiveFilters = dietFilter !== "all" || serviceTypeFilter !== "all" || tierFilter !== "all" || guestRangeFilter !== "all";

  const clearAllFilters = () => {
    setDietFilter("all");
    setServiceTypeFilter("all");
    setTierFilter("all");
    setGuestRangeFilter("all");
  };

  const filtered = useMemo(() => {
    return packages.filter((p: any) => {
      if (dietFilter === "veg" && !p.isVeg) return false;
      if (dietFilter === "nonveg" && p.isVeg) return false;

      if (serviceTypeFilter !== "all" && p.serviceType !== serviceTypeFilter) return false;

      if (tierFilter !== "all" && p.tier !== tierFilter) return false;

      if (guestRangeFilter !== "all") {
        const range = guestRangeOptions.find(r => r.value === guestRangeFilter);
        if (range && range.min !== undefined) {
          if (p.maxGuests < range.min || p.minGuests > range.max) return false;
        }
      }

      return true;
    });
  }, [packages, dietFilter, serviceTypeFilter, tierFilter, guestRangeFilter]);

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
          <h1 className="text-3xl md:text-4xl font-display font-bold mb-3" data-testid="text-packages-title">
            Catering <span className="text-primary">Packages</span>
          </h1>
          <p className="text-muted-foreground mb-6" data-testid="text-packages-subtitle">
            Browse our complete range of catering packages. Use filters to find the perfect fit for your event.
          </p>

          <div className="flex flex-wrap items-center gap-3 p-4 bg-muted/50 rounded-md">
            <Filter className="h-4 w-4 text-muted-foreground shrink-0" />

            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant={dietFilter === "all" ? "default" : "outline"}
                className="cursor-pointer"
                onClick={() => setDietFilter("all")}
                data-testid="filter-diet-all"
              >
                <UtensilsCrossed className="h-3 w-3 mr-1" />
                All
              </Badge>
              <Badge
                variant={dietFilter === "veg" ? "default" : "outline"}
                className="cursor-pointer"
                onClick={() => setDietFilter("veg")}
                data-testid="filter-diet-veg"
              >
                <Leaf className="h-3 w-3 mr-1" />
                Veg
              </Badge>
              <Badge
                variant={dietFilter === "nonveg" ? "default" : "outline"}
                className="cursor-pointer"
                onClick={() => setDietFilter("nonveg")}
                data-testid="filter-diet-nonveg"
              >
                <Drumstick className="h-3 w-3 mr-1" />
                Non-Veg
              </Badge>
            </div>

            <div className="h-6 w-px bg-border hidden sm:block" />

            <Select value={serviceTypeFilter} onValueChange={setServiceTypeFilter}>
              <SelectTrigger className="w-[160px]" data-testid="filter-service-type">
                <SelectValue placeholder="Service Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Services</SelectItem>
                {serviceTypeOptions.map(s => (
                  <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={tierFilter} onValueChange={setTierFilter}>
              <SelectTrigger className="w-[140px]" data-testid="filter-tier">
                <SelectValue placeholder="Tier" />
              </SelectTrigger>
              <SelectContent>
                {tierOptions.map(t => (
                  <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={guestRangeFilter} onValueChange={setGuestRangeFilter}>
              <SelectTrigger className="w-[170px]" data-testid="filter-guest-count">
                <SelectValue placeholder="Guest Count" />
              </SelectTrigger>
              <SelectContent>
                {guestRangeOptions.map(g => (
                  <SelectItem key={g.value} value={g.value}>{g.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearAllFilters}
                data-testid="button-clear-filters"
              >
                <X className="h-3 w-3 mr-1" />
                Clear
              </Button>
            )}
          </div>

          {hasActiveFilters && (
            <p className="text-sm text-muted-foreground mt-3" data-testid="text-results-count">
              Showing {filtered.length} of {packages.length} packages
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((pkg: any, i: number) => (
            <div key={pkg.id} className="animate-slide-up" style={{ animationDelay: `${i * 80}ms`, opacity: 0 }}>
              <PackageCard pkg={pkg} />
            </div>
          ))}
        </div>

        {filtered.length === 0 && packages.length > 0 && (
          <div className="text-center py-16">
            <p className="text-muted-foreground mb-4" data-testid="text-no-results">No packages match your current filters.</p>
            <Button variant="outline" onClick={clearAllFilters} data-testid="button-reset-filters">
              Reset Filters
            </Button>
          </div>
        )}

        {packages.length === 0 && (
          <p className="text-center text-muted-foreground py-10" data-testid="text-no-packages">No packages available at the moment.</p>
        )}
      </div>
    </main>
  );
};

export default Packages;
