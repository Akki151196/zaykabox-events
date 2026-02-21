import { useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { packages } from "@/data/mockData";
import { useEvent } from "@/contexts/EventContext";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Users, Leaf, Drumstick, AlertTriangle, ShoppingBag } from "lucide-react";

const PackageDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { config, setGuestCount } = useEvent();
  const pkg = packages.find((p) => p.id === id);
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);
  const guestCount = config.guestCount || 50;

  const toggleAddOn = (addonId: string) => {
    setSelectedAddOns((prev) =>
      prev.includes(addonId) ? prev.filter((a) => a !== addonId) : [...prev, addonId]
    );
  };

  const pricing = useMemo(() => {
    if (!pkg) return null;
    const base = pkg.pricePerPerson * guestCount;
    const addOnTotal = pkg.addOns
      .filter((a) => selectedAddOns.includes(a.id))
      .reduce((sum, a) => sum + a.pricePerPerson * guestCount, 0);
    const total = base + addOnTotal + pkg.serviceFee + pkg.deliveryFee;
    const advance = Math.ceil(total * 0.3);
    return { base, addOnTotal, total, advance, perPerson: Math.ceil(total / guestCount) };
  }, [pkg, guestCount, selectedAddOns]);

  if (!pkg) {
    return (
      <div className="container py-20 text-center">
        <h1 className="text-2xl font-display font-bold">Package not found</h1>
      </div>
    );
  }

  const belowMin = guestCount < pkg.minGuests;
  const categories = [...new Set(pkg.menuItems.map((m) => m.category))];

  return (
    <main className="py-12">
      <div className="container max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
          {/* Left: Details */}
          <div className="lg:col-span-3 space-y-8">
            <div className="relative rounded-2xl overflow-hidden h-72 md:h-96">
              <img src={pkg.image} alt={pkg.name} className="w-full h-full object-cover" />
              <div className="absolute top-4 left-4">
                <Badge className={pkg.isVeg ? "bg-green-600 text-primary-foreground" : "bg-primary text-primary-foreground"}>
                  {pkg.isVeg ? <Leaf className="h-3 w-3 mr-1" /> : <Drumstick className="h-3 w-3 mr-1" />}
                  {pkg.isVeg ? "Vegetarian" : "Non-Vegetarian"}
                </Badge>
              </div>
            </div>

            <div>
              <h1 className="text-3xl font-display font-bold mb-2">{pkg.name}</h1>
              <p className="text-muted-foreground">{pkg.description}</p>
            </div>

            {/* Menu */}
            <div className="space-y-6">
              <h2 className="text-xl font-display font-bold">Menu</h2>
              {categories.map((cat) => (
                <div key={cat}>
                  <h3 className="text-sm font-bold text-primary uppercase tracking-wider mb-3">{cat}</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {pkg.menuItems
                      .filter((m) => m.category === cat)
                      .map((item) => (
                        <div key={item.id} className="flex items-center gap-2 p-3 bg-secondary rounded-lg">
                          <span className={`h-3 w-3 rounded-full ${item.isVeg ? "bg-green-600" : "bg-primary"}`} />
                          <span className="text-sm">{item.name}</span>
                        </div>
                      ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Add-ons */}
            {pkg.addOns.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-xl font-display font-bold">Add-ons</h2>
                {pkg.addOns.map((addon) => (
                  <label
                    key={addon.id}
                    className="flex items-center justify-between p-4 bg-secondary rounded-xl cursor-pointer hover:bg-muted transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Checkbox
                        checked={selectedAddOns.includes(addon.id)}
                        onCheckedChange={() => toggleAddOn(addon.id)}
                      />
                      <span className="text-sm font-medium">{addon.name}</span>
                    </div>
                    <span className="text-sm text-primary font-bold">+₹{addon.pricePerPerson}/person</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Right: Pricing sidebar */}
          <div className="lg:col-span-2">
            <div className="sticky top-24 bg-card rounded-2xl border shadow-lg p-6 space-y-6">
              <div className="text-center">
                <span className="text-sm text-muted-foreground">Starting at</span>
                <div className="text-4xl font-display font-bold text-primary">₹{pkg.pricePerPerson}</div>
                <span className="text-sm text-muted-foreground">per person</span>
              </div>

              {/* Guest slider */}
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

              {/* Price breakdown */}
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
                  {pkg.serviceFee > 0 && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Service Fee</span>
                      <span>₹{pkg.serviceFee.toLocaleString()}</span>
                    </div>
                  )}
                  {pkg.deliveryFee > 0 && (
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
