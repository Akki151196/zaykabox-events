import { useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useEvent } from "@/contexts/EventContext";
import { Button } from "@/components/ui/button";
import { SafeImage } from "@/components/SafeImage";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Users, Leaf, Drumstick, AlertTriangle, ShoppingBag, Crown, Award, Medal, Sparkles, UserCheck, ChefHat, X, Plus, Minus, Gift, CheckCircle2, Package2 } from "lucide-react";

interface MenuItem {
  id: string;
  name: string;
  category: string;
  isVeg: boolean;
  pricePerPerson?: number;
}

interface AddOn {
  id: string;
  name: string;
  pricePerPerson?: number;
  price?: number;
}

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
  const { data: dbExtraItems = [] } = useQuery<any[]>({
    queryKey: ["/api/public/extra-menu-items"],
  });
  const extraMenuItems: MenuItem[] = dbExtraItems.map((item: any) => ({
    id: `ex${item.id}`,
    name: item.name,
    category: item.category,
    isVeg: item.isVeg,
    pricePerPerson: item.pricePerPerson,
  }));
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);
  const [showCustomize, setShowCustomize] = useState(false);
  const [customItems, setCustomItems] = useState<MenuItem[]>([]);
  const [selectedDishId, setSelectedDishId] = useState<number | null>(null);

  const { data: complimentaryDishes = [] } = useQuery<any[]>({
    queryKey: ["/api/public/packages", id, "complimentary-dishes"],
    queryFn: async () => {
      const res = await fetch(`/api/public/packages/${id}/complimentary-dishes`);
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!id,
  });
  const guestCount = config.guestCount || 10;

  const toggleAddOn = (addonId: string) => {
    setSelectedAddOns((prev) =>
      prev.includes(addonId) ? prev.filter((a) => a !== addonId) : [...prev, addonId]
    );
  };

  const addCustomItem = (item: MenuItem) => {
    if (!customItems.find(c => c.id === item.id)) {
      setCustomItems(prev => [...prev, item]);
    }
  };

  const removeCustomItem = (itemId: string) => {
    setCustomItems(prev => prev.filter(c => c.id !== itemId));
  };

  const menuItems: MenuItem[] = pkg ? (Array.isArray(pkg.menuItems) ? pkg.menuItems : []) : [];
  const addOns: AddOn[] = pkg ? (Array.isArray(pkg.addOns) ? pkg.addOns : []) : [];

  const getEffectivePrice = (p: any, guests: number) => {
    if (p.priceSlab1 && p.priceSlab2) {
      return guests <= 25 ? p.priceSlab1 : p.priceSlab2;
    }
    return p.pricePerPerson;
  };

  const pricing = useMemo(() => {
    if (!pkg) return null;
    const effectivePrice = getEffectivePrice(pkg, guestCount);
    const base = effectivePrice * guestCount;
    const addOnTotal = addOns
      .filter((a) => selectedAddOns.includes(a.name || a.id))
      .reduce((sum, a) => sum + (a.price || a.pricePerPerson || 0) * guestCount, 0);
    const customItemsTotal = customItems.reduce((sum, item) => sum + (item.pricePerPerson || 0) * guestCount, 0);
    const subtotal = base + addOnTotal + customItemsTotal;
    const gst = Math.ceil(subtotal * 0.05);
    const total = subtotal + gst + (pkg.serviceFee || 0) + (pkg.deliveryFee || 0);
    const advance = Math.ceil(total * 0.3);
    return { base, effectivePrice, addOnTotal, customItemsTotal, gst, total, advance, perPerson: Math.ceil(total / guestCount) };
  }, [pkg, guestCount, selectedAddOns, addOns, customItems]);

  if (isLoading) {
    return (
      <div className="container py-20 text-center">
        <p className="text-muted-foreground" data-testid="text-loading">Loading package...</p>
      </div>
    );
  }

  if (!pkg) {
    return (
      <div className="container py-20 text-center">
        <h1 className="text-2xl font-display font-bold" data-testid="text-not-found">Package not found</h1>
      </div>
    );
  }

  const belowMin = guestCount < (pkg.minGuests || 10);
  const aboveMax = guestCount > (pkg.maxGuests || 500);
  const categories = [...new Set(menuItems.map((m) => m.category))];
  const hasSlabs = pkg.priceSlab1 && pkg.priceSlab2;

  const availableExtras = extraMenuItems.filter(
    ex => !menuItems.find((m: MenuItem) => m.id === ex.id) && !customItems.find(c => c.id === ex.id)
  );
  const extraCategories = [...new Set(availableExtras.map(e => e.category))];

  return (
    <main className="py-12 animate-fade-in">
      <div className="container max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
          <div className="lg:col-span-3 space-y-8 pb-24 lg:pb-0">
            <div className="relative rounded-2xl overflow-hidden h-72 md:h-96">
              {pkg.image ? (
                <SafeImage src={pkg.image} alt={pkg.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center">
                  <span className="text-6xl">🍽️</span>
                </div>
              )}
              <div className="absolute top-4 left-4 flex gap-2">
                <Badge className={pkg.isVeg ? "bg-green-600 text-primary-foreground" : "bg-primary text-primary-foreground"}>
                  {pkg.isVeg ? <Leaf className="h-3 w-3 mr-1" /> : <Drumstick className="h-3 w-3 mr-1" />}
                  {pkg.isVeg ? "Vegetarian" : "Non-Vegetarian"}
                </Badge>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-display font-bold" data-testid="text-package-name">{pkg.name}</h1>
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
                  <div className="flex items-center gap-1 text-sm text-muted-foreground" data-testid="text-staff-count">
                    <UserCheck className="h-4 w-4" />
                    <span>{pkg.staffCount} staff included</span>
                  </div>
                )}
                {pkg.includesDecoration && (
                  <div className="flex items-center gap-1 text-sm text-muted-foreground" data-testid="text-decoration">
                    <Sparkles className="h-4 w-4" />
                    <span>Decoration included</span>
                  </div>
                )}
                <div className="flex items-center gap-1 text-sm text-muted-foreground" data-testid="text-guest-range">
                  <Users className="h-4 w-4" />
                  <span>{pkg.minGuests}–{pkg.maxGuests} guests</span>
                </div>
                {pkg.serviceType === "zayka-box" && pkg.piecesInBox && (
                  <div className="flex items-center gap-1 text-sm font-medium text-primary" data-testid="text-pieces-in-box">
                    <Package2 className="h-4 w-4" />
                    <span>Pieces in the Box: {pkg.piecesInBox}</span>
                  </div>
                )}
              </div>

              {hasSlabs && (
                <div className="mt-4 bg-secondary rounded-xl p-4">
                  <h3 className="text-sm font-bold mb-2">Guest Range Pricing</h3>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className={`p-3 rounded-lg border-2 ${guestCount <= 25 ? "border-primary bg-primary/5" : "border-transparent bg-background"}`}>
                      <p className="text-muted-foreground">10–25 guests</p>
                      <p className="text-lg font-bold text-primary">₹{pkg.priceSlab1}/person</p>
                    </div>
                    <div className={`p-3 rounded-lg border-2 ${guestCount > 25 ? "border-primary bg-primary/5" : "border-transparent bg-background"}`}>
                      <p className="text-muted-foreground">26–50 guests</p>
                      <p className="text-lg font-bold text-primary">₹{pkg.priceSlab2}/person</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {menuItems.length > 0 && (
              <div className="space-y-6">
                <h2 className="text-xl font-display font-bold">Menu</h2>
                {categories.map((cat) => (
                  <div key={cat}>
                    <h3 className="text-sm font-bold text-primary uppercase tracking-wider mb-3">{cat}</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {menuItems
                        .filter((m) => m.category === cat)
                        .map((item) => (
                          <div key={item.id} className="flex items-center gap-2 p-3 bg-secondary rounded-lg" data-testid={`menu-item-${item.id}`}>
                            <span className={`h-3 w-3 rounded-full ${item.isVeg ? "bg-green-600" : "bg-primary"}`} />
                            <span className="text-sm flex-1">{item.name}</span>
                            {pkg.serviceType === "zayka-box" && (item as any).piecesInBox && (
                              <span className="text-xs font-medium text-primary">{(item as any).piecesInBox} pcs</span>
                            )}
                          </div>
                        ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {customItems.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-xl font-display font-bold">Your Custom Additions</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {customItems.map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-3 bg-accent/10 border border-accent/20 rounded-lg">
                      <div className="flex items-center gap-2">
                        <span className={`h-3 w-3 rounded-full ${item.isVeg ? "bg-green-600" : "bg-primary"}`} />
                        <span className="text-sm">{item.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">+₹{item.pricePerPerson}/pp</span>
                        <button
                          onClick={() => removeCustomItem(item.id)}
                          className="text-destructive hover:bg-destructive/10 rounded p-1"
                          data-testid={`button-remove-custom-${item.id}`}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <Button
              variant="outline"
              className="w-full border-dashed border-2 border-primary/30 text-primary hover:bg-primary/5 py-6"
              onClick={() => setShowCustomize(!showCustomize)}
              data-testid="button-customize-menu"
            >
              <ChefHat className="mr-2 h-5 w-5" />
              {showCustomize ? "Hide Customization" : "Customize Your Menu"}
              {customItems.length > 0 && (
                <Badge className="ml-2 bg-primary text-primary-foreground">{customItems.length} added</Badge>
              )}
            </Button>

            {showCustomize && (
              <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl p-6 border border-orange-200 space-y-6" data-testid="section-customize-menu">
                <div>
                  <h2 className="text-xl font-display font-bold flex items-center gap-2">
                    <ChefHat className="h-5 w-5 text-primary" />
                    Customize Your Menu
                  </h2>
                  <p className="text-sm text-muted-foreground mt-1">Add extra dishes to your package. Price updates in real-time.</p>
                </div>
                {extraCategories.map((cat) => (
                  <div key={cat}>
                    <h3 className="text-sm font-bold text-primary uppercase tracking-wider mb-3">{cat}</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {availableExtras
                        .filter(e => e.category === cat)
                        .map((item) => (
                          <button
                            key={item.id}
                            onClick={() => addCustomItem(item)}
                            className="flex items-center justify-between p-3 bg-white rounded-lg hover:bg-primary/5 transition-colors text-left"
                            data-testid={`button-add-custom-${item.id}`}
                          >
                            <div className="flex items-center gap-2">
                              <span className={`h-3 w-3 rounded-full ${item.isVeg ? "bg-green-600" : "bg-primary"}`} />
                              <span className="text-sm">{item.name}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-muted-foreground">₹{item.pricePerPerson}/pp</span>
                              <Plus className="h-4 w-4 text-primary" />
                            </div>
                          </button>
                        ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {addOns.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-xl font-display font-bold">Add-ons</h2>
                {addOns.map((addon) => (
                  <label
                    key={addon.name || addon.id}
                    className="flex items-center justify-between p-4 bg-secondary rounded-xl cursor-pointer hover:bg-muted transition-colors"
                    data-testid={`addon-${addon.id}`}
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
                <span className="text-sm text-muted-foreground">
                  {hasSlabs ? (guestCount <= 25 ? "10–25 guest rate" : "26–50 guest rate") : "Starting at"}
                </span>
                <div className="text-4xl font-display font-bold text-primary" data-testid="text-price-display">
                  ₹{pricing?.effectivePrice || pkg.pricePerPerson}
                </div>
                <span className="text-sm text-muted-foreground">per person</span>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Guest Count</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setGuestCount(Math.max(pkg.minGuests || 10, guestCount - 5))}
                      className="h-7 w-7 rounded-full border flex items-center justify-center hover:bg-muted"
                      data-testid="button-guest-minus"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4 text-primary" />
                      <span className="font-bold w-8 text-center" data-testid="text-guest-count">{guestCount}</span>
                    </div>
                    <button
                      onClick={() => setGuestCount(Math.min(pkg.maxGuests || 500, guestCount + 5))}
                      className="h-7 w-7 rounded-full border flex items-center justify-center hover:bg-muted"
                      data-testid="button-guest-plus"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>
                <Slider
                  value={[guestCount]}
                  onValueChange={([v]) => setGuestCount(v)}
                  min={pkg.minGuests || 10}
                  max={pkg.maxGuests || 500}
                  step={5}
                  data-testid="slider-guest-count"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Min: {pkg.minGuests || 10}</span>
                  <span>Max: {pkg.maxGuests || 500}</span>
                </div>
                {belowMin && (
                  <div className="flex items-center gap-2 text-xs text-destructive bg-destructive/10 p-2 rounded-lg" data-testid="alert-min-guests">
                    <AlertTriangle className="h-4 w-4" />
                    Minimum {pkg.minGuests || 10} guests required
                  </div>
                )}
                {aboveMax && (
                  <div className="flex items-center gap-2 text-xs text-destructive bg-destructive/10 p-2 rounded-lg">
                    <AlertTriangle className="h-4 w-4" />
                    Maximum {pkg.maxGuests} guests for this package
                  </div>
                )}
              </div>

              {pricing && (
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Base ({guestCount} × ₹{pricing.effectivePrice})</span>
                    <span>₹{pricing.base.toLocaleString()}</span>
                  </div>
                  {pricing.addOnTotal > 0 && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Add-ons</span>
                      <span>₹{pricing.addOnTotal.toLocaleString()}</span>
                    </div>
                  )}
                  {pricing.customItemsTotal > 0 && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Custom Items ({customItems.length})</span>
                      <span>₹{pricing.customItemsTotal.toLocaleString()}</span>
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
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>GST (5%)</span>
                    <span>₹{pricing.gst.toLocaleString()}</span>
                  </div>
                  <div className="border-t pt-3 flex justify-between font-bold text-base">
                    <span>Total</span>
                    <span className="text-primary" data-testid="text-total-price">₹{pricing.total.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Effective per person</span>
                    <span>₹{pricing.perPerson}</span>
                  </div>
                  <div className="bg-accent/20 rounded-lg p-3 text-center">
                    <span className="text-xs text-muted-foreground">Advance (30%)</span>
                    <div className="text-xl font-bold text-accent-foreground" data-testid="text-advance-amount">₹{pricing.advance.toLocaleString()}</div>
                  </div>
                </div>
              )}

              {complimentaryDishes.length > 0 && (
                <div className="border-t pt-4" data-testid="section-complimentary-dish-selection">
                  <div className="flex items-center gap-2 mb-3">
                    <Gift className="h-4 w-4 text-primary" />
                    <h3 className="font-semibold text-sm">Choose Your Complimentary Dish</h3>
                    <Badge variant="outline" className="text-xs ml-auto">Required</Badge>
                  </div>
                  <div className="space-y-2">
                    {complimentaryDishes.map((dish: any) => (
                      <button
                        key={dish.id}
                        type="button"
                        onClick={() => setSelectedDishId(dish.id)}
                        className={`w-full text-left flex items-center gap-3 p-3 rounded-xl border-2 transition-all ${
                          selectedDishId === dish.id
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-primary/40 hover:bg-muted/50"
                        }`}
                        data-testid={`button-select-dish-${dish.id}`}
                      >
                        {dish.imageUrl ? (
                          <SafeImage
                            src={dish.imageUrl}
                            alt={dish.name}
                            className="h-12 w-12 rounded-lg object-cover flex-shrink-0"
                          />
                        ) : (
                          <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <Gift className="h-5 w-5 text-primary" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm">{dish.name}</p>
                          {dish.description && (
                            <p className="text-xs text-muted-foreground line-clamp-1">{dish.description}</p>
                          )}
                        </div>
                        {selectedDishId === dish.id && (
                          <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0" />
                        )}
                      </button>
                    ))}
                  </div>
                  {!selectedDishId && (
                    <p className="text-xs text-amber-600 mt-2 flex items-center gap-1">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Please select a complimentary dish to continue
                    </p>
                  )}
                </div>
              )}

              <Button
                data-testid="button-book-now"
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-full py-6 text-base"
                disabled={belowMin || aboveMax || (complimentaryDishes.length > 0 && !selectedDishId)}
                onClick={() => {
                  const params = new URLSearchParams({ package: String(pkg.id) });
                  if (customItems.length > 0) {
                    params.set("customItems", JSON.stringify(customItems));
                  }
                  if (selectedAddOns.length > 0) {
                    params.set("addOns", JSON.stringify(selectedAddOns));
                  }
                  if (selectedDishId) {
                    params.set("dishId", String(selectedDishId));
                  }
                  navigate(`/checkout?${params.toString()}`);
                }}
              >
                <ShoppingBag className="mr-2 h-5 w-5" /> Book Now
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 lg:hidden bg-card border-t shadow-lg p-4 z-50">
        <div className="container flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-muted-foreground">Total for {guestCount} guests</p>
            <p className="text-lg font-bold text-primary" data-testid="text-mobile-total">₹{pricing?.total.toLocaleString() || 0}</p>
          </div>
          <Button
            data-testid="button-mobile-book-now"
            className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-full px-8"
            disabled={belowMin || aboveMax || (complimentaryDishes.length > 0 && !selectedDishId)}
            onClick={() => {
              const params = new URLSearchParams({ package: String(pkg.id) });
              if (customItems.length > 0) params.set("customItems", JSON.stringify(customItems));
              if (selectedAddOns.length > 0) params.set("addOns", JSON.stringify(selectedAddOns));
              if (selectedDishId) params.set("dishId", String(selectedDishId));
              navigate(`/checkout?${params.toString()}`);
            }}
          >
            <ShoppingBag className="mr-2 h-4 w-4" /> Book Now
          </Button>
        </div>
      </div>
    </main>
  );
};

export default PackageDetail;
