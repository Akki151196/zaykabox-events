import { useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useEvent } from "@/contexts/EventContext";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Users, Leaf, Drumstick, AlertTriangle, ShoppingBag, Crown, Award, Medal, Sparkles, UserCheck } from "lucide-react";

const PackageDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { config, setGuestCount } = useEvent();
  const { data: pkg, isLoading } = useQuery<any>({
    queryKey: ["/api/public/packages", id],
    queryFn: async () => {
      const res = await fetch(`/api/public/packages/${id}`);
      if (!res.ok) return null;
      return res.json();
    },
    enabled: !!id,
  });
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);
  const guestCount = config.guestCount || 50;

  const toggleAddOn = (addonId: string) => {
    setSelectedAddOns((prev) =>
      prev.includes(addonId) ? prev.filter((a) => a !== addonId) : [...prev, addonId]
    );
  };

  const menuItems = pkg ? (Array.isArray(pkg.menuItems) ? pkg.menuItems : []) : [];
  const addOns = pkg ? (Array.isArray(pkg.addOns) ? pkg.addOns : []) : [];

  const pricing = useMemo(() => {
    if (!pkg) return null;
    const base = pkg.pricePerPerson * guestCount;
    const addOnTotal = addOns
      .filter((a: any) => selectedAddOns.includes(a.name || a.id))
      .reduce((sum: number, a: any) => sum + (a.price || a.pricePerPerson || 0) * guestCount, 0);
    const total = base + addOnTotal + (pkg.serviceFee || 0) + (pkg.deliveryFee || 0);
    const advance = Math.ceil(total * 0.3);
    return { base, addOnTotal, total, advance, perPerson: Math.ceil(total / guestCount) };
  }, [pkg, guestCount, selectedAddOns, addOns]);

  if (isLoading) {
    return (
      <div className="container py-20 text-center">
        <p className="text-muted-foreground">Loading package...</p>
      </div>
    );
  }

  if (!pkg) {
    return (
      <div className="container py-20 text-center">
        <h1 className="text-2xl font-display font-bold">Package not found</h1>
      </div>
    );
  }

  const belowMin = guestCount < pkg.minGuests;
  const categories = [...new Set(menuItems.map((m: any) => m.category))];

  return (
    <main className="py-12">
      <div className="container max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
          <div className="lg:col-span-3 space-y-8">
            <div className="relative rounded-2xl overflow-hidden h-72 md:h-96">
              {pkg.image ? (
                <img src={pkg.image} alt={pkg.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-muted flex items-center justify-center">
                  <span className="text-6xl">🍽️</span>
                </div>
              )}
              <div className="absolute top-4 left-4">
                <Badge className={pkg.isVeg ? "bg-green-600 text-primary-foreground" : "bg-primary text-primary-foreground"}>
                  {pkg.isVeg ? <Leaf className="h-3 w-3 mr-1" /> : <Drumstick className="h-3 w-3 mr-1" />}
                  {pkg.isVeg ? "Vegetarian" : "Non-Vegetarian"}
                </Badge>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-display font-bold">{pkg.name}</h1>
                {pkg.tier && (
                  <Badge className={
                    pkg.tier === "platinum" ? "bg-purple-100 text-purple-700" :
                    pkg.tier === "gold" ? "bg-amber-100 text-amber-700" :
                    "bg-gray-100 text-gray-700"
                  }>
                    {pkg.tier === "platinum" ? <Crown className="h-3 w-3 mr-1" /> :
                     pkg.tier === "gold" ? <Award className="h-3 w-3 mr-1" /> :
                     <Medal className="h-3 w-3 mr-1" />}
                    {pkg.tier?.charAt(0).toUpperCase() + pkg.tier?.slice(1)}
                  </Badge>
                )}
              </div>
              <p className="text-muted-foreground">{pkg.description}</p>
              <div className="flex flex-wrap gap-3 mt-3">
                {pkg.staffCount > 0 && (
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <UserCheck className="h-4 w-4" />
                    <span>{pkg.staffCount} staff included</span>
                  </div>
                )}
                {pkg.includesDecoration && (
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Sparkles className="h-4 w-4" />
                    <span>Decoration included</span>
                  </div>
                )}
              </div>
            </div>

            {menuItems.length > 0 && (
              <div className="space-y-6">
                <h2 className="text-xl font-display font-bold">Menu</h2>
                {categories.map((cat: any) => (
                  <div key={cat}>
                    <h3 className="text-sm font-bold text-primary uppercase tracking-wider mb-3">{cat}</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {menuItems
                        .filter((m: any) => m.category === cat)
                        .map((item: any) => (
                          <div key={item.id} className="flex items-center gap-2 p-3 bg-secondary rounded-lg">
                            <span className={`h-3 w-3 rounded-full ${item.isVeg ? "bg-green-600" : "bg-primary"}`} />
                            <span className="text-sm">{item.name}</span>
                          </div>
                        ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {addOns.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-xl font-display font-bold">Add-ons</h2>
                {addOns.map((addon: any) => (
                  <label
                    key={addon.name || addon.id}
                    className="flex items-center justify-between p-4 bg-secondary rounded-xl cursor-pointer hover:bg-muted transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Checkbox
                        checked={selectedAddOns.includes(addon.name || addon.id)}
                        onCheckedChange={() => toggleAddOn(addon.name || addon.id)}
                      />
                      <span className="text-sm font-medium">{addon.name}</span>
                    </div>
                    <span className="text-sm text-primary font-bold">+₹{addon.price || addon.pricePerPerson}/person</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-2">
            <div className="sticky top-24 bg-card rounded-2xl border shadow-lg p-6 space-y-6">
              <div className="text-center">
                <span className="text-sm text-muted-foreground">Starting at</span>
                <div className="text-4xl font-display font-bold text-primary">₹{pkg.pricePerPerson}</div>
                <span className="text-sm text-muted-foreground">per person</span>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Guest Count</span>
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4 text-primary" />
                    <span className="font-bold">{guestCount}</span>
                  </div>
                </div>
                <Slider
                  value={[guestCount]}
                  onValueChange={([v]) => setGuestCount(v)}
                  min={10}
                  max={500}
                  step={5}
                />
                {belowMin && (
                  <div className="flex items-center gap-2 text-xs text-destructive bg-destructive/10 p-2 rounded-lg">
                    <AlertTriangle className="h-4 w-4" />
                    Minimum {pkg.minGuests} guests required
                  </div>
                )}
              </div>

              {pricing && (
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Base ({guestCount} × ₹{pkg.pricePerPerson})</span>
                    <span>₹{pricing.base.toLocaleString()}</span>
                  </div>
                  {pricing.addOnTotal > 0 && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Add-ons</span>
                      <span>₹{pricing.addOnTotal.toLocaleString()}</span>
                    </div>
                  )}
                  {(pkg.serviceFee || 0) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Service Fee</span>
                      <span>₹{pkg.serviceFee.toLocaleString()}</span>
                    </div>
                  )}
                  {(pkg.deliveryFee || 0) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Delivery Fee</span>
                      <span>₹{pkg.deliveryFee.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="border-t pt-3 flex justify-between font-bold text-base">
                    <span>Total</span>
                    <span className="text-primary">₹{pricing.total.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Effective per person</span>
                    <span>₹{pricing.perPerson}</span>
                  </div>
                  <div className="bg-accent/20 rounded-lg p-3 text-center">
                    <span className="text-xs text-muted-foreground">Advance (30%)</span>
                    <div className="text-xl font-bold text-accent-foreground">₹{pricing.advance.toLocaleString()}</div>
                  </div>
                </div>
              )}

              <Button
                data-testid="button-book-now"
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-full py-6 text-base"
                disabled={belowMin}
                onClick={() => navigate(`/checkout?package=${pkg.id}`)}
              >
                <ShoppingBag className="mr-2 h-5 w-5" /> Book Now
              </Button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default PackageDetail;
