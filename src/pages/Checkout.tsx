import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useEvent } from "@/contexts/EventContext";
import { useCustomerAuth, getFreshCustomerToken } from "@/contexts/CustomerAuthContext";
import { Button } from "@/components/ui/button";
import { SafeImage } from "@/components/SafeImage";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { CalendarIcon, CheckCircle, Users, AlertTriangle, Minus, Plus, Copy, Share2, Clock, Phone, FileText, Gift, ShoppingBag } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { calculateMenuPricing } from "@shared/pricing";

const MENU_DRAFT_KEY = "zaykabox_menu_draft";

interface MenuDraftItem {
  id: number;
  name: string;
  price: number;
  pricingUnit?: string;
  quantity?: number;
  dietType?: string;
  categoryName?: string;
}

interface MenuDraft {
  items: MenuDraftItem[];
  guestCount?: number;
  eventDate?: string;
  occasion?: string;
  notes?: string;
}

function readMenuDraft(): MenuDraft | null {
  try {
    const raw = sessionStorage.getItem(MENU_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.items)) return null;
    return parsed as MenuDraft;
  } catch {
    return null;
  }
}

const Checkout = () => {
  const [searchParams] = useSearchParams();
  const pkgId = searchParams.get("package");
  const menuMode = searchParams.get("menu") === "1";
  const customItemsParam = searchParams.get("customItems");
  const addOnsParam = searchParams.get("addOns");
  const dishIdParam = searchParams.get("dishId");
  const selectedDishId = dishIdParam ? Number(dishIdParam) : null;

  const [menuDraft] = useState<MenuDraft | null>(() => (menuMode ? readMenuDraft() : null));
  const menuItems = useMemo(
    () => (menuDraft?.items || []).filter((item) => item && Number.isFinite(Number(item.id)) && item.name),
    [menuDraft]
  );
  const isMenuCheckout = menuItems.length > 0;

  const customItems = useMemo(() => {
    try { return customItemsParam ? JSON.parse(customItemsParam) : []; }
    catch { return []; }
  }, [customItemsParam]);

  const selectedAddOns: string[] = useMemo(() => {
    try { return addOnsParam ? JSON.parse(addOnsParam) : []; }
    catch { return []; }
  }, [addOnsParam]);

  const { data: pkg } = useQuery<any>({
    queryKey: ["/api/public/packages", pkgId],
    queryFn: async () => {
      if (!pkgId) return null;
      const res = await fetch(`/api/public/packages/${pkgId}`);
      if (!res.ok) return null;
      return res.json();
    },
    enabled: !!pkgId,
  });
  const { data: selectedDish } = useQuery<any>({
    queryKey: ["/api/public/complimentary-dish-info", selectedDishId],
    queryFn: async () => {
      if (!selectedDishId) return null;
      const res = await fetch(`/api/public/packages/${pkgId}/complimentary-dishes`);
      if (!res.ok) return null;
      const dishes = await res.json();
      return dishes.find((d: any) => d.id === selectedDishId) || null;
    },
    enabled: !!selectedDishId && !!pkgId,
  });

  const { config, setGuestCount } = useEvent();
  const { toast } = useToast();
  const { isAuthenticated, contactVerified, customer, setShowLoginModal, setRedirectAfterLogin } = useCustomerAuth();
  const [submitted, setSubmitted] = useState(false);
  const [createdOrderId, setCreatedOrderId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [date, setDate] = useState<Date>();
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    city: config.city || "",
    time: "",
    instructions: "",
  });

  const guestCount = config.guestCount || 10;
  const minGuests = pkg?.minGuests || 10;
  const maxGuests = pkg?.maxGuests || 500;

  useEffect(() => {
    if (!customer) return;
    setForm((prev) => ({
      ...prev,
      name: prev.name || customer.name || "",
      phone: prev.phone || customer.phone || "",
      email: prev.email || customer.email || "",
    }));
  }, [customer]);

  // Hydrate the custom menu draft coming from the menu builder.
  useEffect(() => {
    if (!menuDraft) return;
    if (menuDraft.guestCount) setGuestCount(Math.max(10, Number(menuDraft.guestCount) || 10));
    if (menuDraft.eventDate) {
      const parsed = new Date(menuDraft.eventDate);
      if (!Number.isNaN(parsed.getTime())) setDate(parsed);
    }
    if (menuDraft.notes) {
      setForm((prev) => ({ ...prev, instructions: prev.instructions || menuDraft.notes || "" }));
    }
  }, [menuDraft, setGuestCount]);

  const getEffectivePrice = (p: any, guests: number) => {
    if (p.priceSlab1 && p.priceSlab2) {
      return guests <= 25 ? p.priceSlab1 : p.priceSlab2;
    }
    return p.pricePerPerson;
  };

  const packagePricing = useMemo(() => {
    if (!pkg) return null;
    const effectivePrice = getEffectivePrice(pkg, guestCount);
    const base = effectivePrice * guestCount;
    const addOns = Array.isArray(pkg.addOns) ? pkg.addOns : [];
    const addOnTotal = addOns
      .filter((a: any) => selectedAddOns.includes(a.name || a.id))
      .reduce((sum: number, a: any) => sum + (a.price || a.pricePerPerson || 0) * guestCount, 0);
    const customItemsTotal = customItems.reduce((sum: number, item: any) => sum + (item.pricePerPerson || 0) * guestCount, 0);
    const subtotal = base + addOnTotal + customItemsTotal;
    const gst = Math.ceil(subtotal * 0.05);
    const total = subtotal + gst + (pkg.serviceFee || 0) + (pkg.deliveryFee || 0);
    const advance = Math.ceil(total * 0.3);
    return { base, effectivePrice, addOnTotal, customItemsTotal, gst, total, advance, serviceCharge: 0, lines: [] as any[] };
  }, [pkg, guestCount, selectedAddOns, customItems]);

  const menuPricing = useMemo(() => {
    if (!isMenuCheckout) return null;
    return calculateMenuPricing(
      menuItems.map((item) => ({
        id: item.id,
        name: item.name,
        price: Number(item.price) || 0,
        pricingUnit: item.pricingUnit,
        quantity: Number(item.quantity) || 1,
      })),
      { guestCount }
    );
  }, [isMenuCheckout, menuItems, guestCount]);

  const pricing = useMemo(() => {
    if (packagePricing) return packagePricing;
    if (!menuPricing) return null;
    return {
      base: menuPricing.subtotal,
      effectivePrice: 0,
      addOnTotal: 0,
      customItemsTotal: menuPricing.subtotal,
      gst: menuPricing.tax,
      total: menuPricing.total,
      advance: menuPricing.advanceAmount,
      serviceCharge: menuPricing.serviceCharge,
      lines: menuPricing.lines,
    };
  }, [packagePricing, menuPricing]);

  const belowMin = guestCount < minGuests;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      setRedirectAfterLogin(window.location.pathname + window.location.search);
      setShowLoginModal(true);
      toast({ title: "Please log in to place your order", variant: "destructive" });
      return;
    }
    if (!contactVerified) {
      toast({
        title: "Please verify your email",
        description: "Open the verification link we emailed you, then try again.",
        variant: "destructive",
      });
      return;
    }
    if (guestCount < 10) {
      toast({ title: "Minimum 10 guests required", variant: "destructive" });
      return;
    }
    if (!form.name || !form.phone || !form.address || !date) {
      toast({ title: "Please fill all required fields", variant: "destructive" });
      return;
    }
    if (!form.email.trim()) {
      toast({
        title: "Add your email address",
        description: "We send your booking confirmation by email.",
        variant: "destructive",
      });
      return;
    }
    if (!pkg && !isMenuCheckout) {
      toast({ title: "No menu selected", description: "Build a menu or choose a package first.", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      const token = await getFreshCustomerToken();
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          packageId: pkg?.id ?? null,
          cityId: pkg?.cityId ?? null,
          customerName: form.name,
          customerEmail: form.email.trim(),
          customerPhone: form.phone,
          eventDate: format(date, "yyyy-MM-dd"),
          guestCount,
          occasion: config.occasion || menuDraft?.occasion || null,
          serviceType: config.serviceType || pkg?.serviceType || (isMenuCheckout ? "custom" : null),
          specialRequests: form.instructions || null,
          selectedAddOns: selectedAddOns,
          customMenuItems: isMenuCheckout
            ? menuItems.map((item) => ({ id: item.id, quantity: Number(item.quantity) || 1 }))
            : customItems,
          selectedComplimentaryDishId: selectedDishId || null,
          status: "pending",
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        if (res.status === 401) {
          setShowLoginModal(true);
          throw new Error("Please log in to place your order.");
        }
        if (body.code === "EMAIL_UNVERIFIED") {
          throw new Error("Please verify your email address, then try again.");
        }
        if (body.code === "EMAIL_REQUIRED") {
          throw new Error(body.error || "Please add your email address.");
        }
        throw new Error(body.error || "Failed to create order");
      }
      const orderData = await res.json();
      try { sessionStorage.removeItem(MENU_DRAFT_KEY); } catch { /* ignore */ }
      setCreatedOrderId(orderData.id);
      setSubmitted(true);
      toast({ title: "Booking Confirmed!", description: "A confirmation email is on its way." });
    } catch (err) {
      toast({
        title: "Something went wrong",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const copyOrderId = () => {
    if (createdOrderId) {
      navigator.clipboard.writeText(String(createdOrderId));
      toast({ title: "Order ID copied!" });
    }
  };

  const shareOnWhatsApp = () => {
    const text = `*ZaykaBox Booking Confirmed!*\n\nOrder #${createdOrderId}\n${pkg ? "Package" : "Menu"}: ${pkg?.name || "Custom menu"}\nGuests: ${guestCount}\nDate: ${date ? format(date, "PPP") : ""}\nTotal: Rs.${pricing?.total.toLocaleString()}\nAdvance: Rs.${pricing?.advance.toLocaleString()}\n\nTrack your order at: ${window.location.origin}/track-order`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
  };

  if (submitted) {
    return (
      <main className="py-12">
        <div className="container max-w-lg space-y-6 animate-fade-in">
          <div className="text-center space-y-3">
            <div className="h-20 w-20 rounded-full bg-green-100 flex items-center justify-center mx-auto">
              <CheckCircle className="h-10 w-10 text-green-600" />
            </div>
            <h1 className="text-3xl font-display font-bold" data-testid="text-booking-confirmed">Booking Confirmed!</h1>
            <p className="text-muted-foreground">
              Thank you for choosing ZaykaBox. Save your order ID for tracking.
            </p>
          </div>

          <div className="bg-card rounded-2xl border p-6 space-y-4">
            {createdOrderId && (
              <div className="flex items-center justify-between bg-primary/5 rounded-xl p-4">
                <div>
                  <p className="text-xs text-muted-foreground">Order ID</p>
                  <p className="text-2xl font-display font-bold text-primary" data-testid="text-order-id">#{createdOrderId}</p>
                </div>
                <Button variant="outline" size="sm" onClick={copyOrderId} data-testid="button-copy-order-id">
                  <Copy className="h-4 w-4 mr-1" /> Copy
                </Button>
              </div>
            )}
            <div className="grid grid-cols-2 gap-3 text-sm">
              {(pkg || isMenuCheckout) && (
                <div>
                  <p className="text-muted-foreground">{pkg ? "Package" : "Menu"}</p>
                  <p className="font-medium">{pkg?.name || "Custom menu"}</p>
                </div>
              )}
              <div>
                <p className="text-muted-foreground">Guests</p>
                <p className="font-medium">{guestCount}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Event Date</p>
                <p className="font-medium">{date ? format(date, "PPP") : "—"}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Total Amount</p>
                <p className="font-medium text-primary">₹{pricing?.total.toLocaleString()}</p>
              </div>
            </div>
            {selectedDish && (
              <div className="border-t pt-3 flex items-center gap-3" data-testid="section-confirmation-dish">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Gift className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Complimentary Dish</p>
                  <p className="text-sm font-medium" data-testid="text-confirmation-dish-name">{selectedDish.name}</p>
                </div>
                {selectedDish.imageUrl && (
                  <img
                    src={selectedDish.imageUrl}
                    alt={selectedDish.name}
                    className="ml-auto h-10 w-10 rounded-md object-cover"
                  />
                )}
              </div>
            )}
            <div className="border-t pt-3 flex justify-between text-sm">
              <span className="text-muted-foreground">Advance (30%)</span>
              <span className="font-bold text-primary">₹{pricing?.advance.toLocaleString()}</span>
            </div>
          </div>

          <div className="bg-card rounded-2xl border p-6 space-y-4">
            <h3 className="font-display font-bold text-sm">What Happens Next</h3>
            <div className="space-y-3">
              {[
                { icon: Phone, label: "Confirmation call within 24 hours", time: "Today" },
                { icon: FileText, label: "Menu finalization & tasting options", time: "3 days before" },
                { icon: Clock, label: "Final headcount confirmation", time: "1 day before" },
                { icon: CheckCircle, label: "Delivery & setup at venue", time: "Event day" },
              ].map((step, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <step.icon className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{step.label}</p>
                    <p className="text-xs text-muted-foreground">{step.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              className="flex-1 bg-green-600 hover:bg-green-700 text-white"
              onClick={shareOnWhatsApp}
              data-testid="button-share-whatsapp"
            >
              <Share2 className="h-4 w-4 mr-2" /> Share on WhatsApp
            </Button>
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => window.location.href = `/track-order?id=${createdOrderId}`}
              data-testid="link-track-order"
            >
              Track Order
            </Button>
          </div>
          <Button
            variant="ghost"
            className="w-full"
            onClick={() => window.location.href = "/my-orders"}
            data-testid="link-my-orders"
          >
            View All My Orders
          </Button>
        </div>
      </main>
    );
  }

  return (
    <main className="py-12">
      <div className="container max-w-4xl">
        <h1 className="text-3xl font-display font-bold mb-8">
          Complete Your <span className="text-primary">Booking</span>
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <form onSubmit={handleSubmit} className="lg:col-span-3 space-y-6">
            <div className="bg-card rounded-2xl border p-6 space-y-5">
              <h2 className="font-display font-bold text-lg">Event Details</h2>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Guest Count</Label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setGuestCount(Math.max(10, guestCount - 5))}
                      className="h-7 w-7 rounded-full border flex items-center justify-center hover:bg-muted"
                      data-testid="button-checkout-guest-minus"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4 text-primary" />
                      <span className="font-bold w-8 text-center" data-testid="text-checkout-guest-count">{guestCount}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setGuestCount(Math.min(maxGuests, guestCount + 5))}
                      className="h-7 w-7 rounded-full border flex items-center justify-center hover:bg-muted"
                      data-testid="button-checkout-guest-plus"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>
                <Slider
                  value={[guestCount]}
                  onValueChange={([v]) => setGuestCount(v)}
                  min={10}
                  max={maxGuests}
                  step={5}
                  data-testid="slider-checkout-guests"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Min: {minGuests}</span>
                  <span>Max: {maxGuests}</span>
                </div>
                {belowMin && (
                  <div className="flex items-center gap-2 text-xs text-destructive bg-destructive/10 p-2 rounded-lg">
                    <AlertTriangle className="h-4 w-4" />
                    Minimum {minGuests} guests required for this package
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label>Event Date *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn("w-full justify-start text-left font-normal", !date && "text-muted-foreground")}
                      data-testid="button-pick-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {date ? format(date, "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={setDate}
                      disabled={(d) => d < new Date()}
                      initialFocus
                      className="p-3 pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <Label>Event Time *</Label>
                <Input
                  data-testid="input-event-time"
                  type="time"
                  value={form.time}
                  onChange={(e) => setForm({ ...form, time: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>City</Label>
                <Input
                  data-testid="input-city"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="Enter your city"
                />
              </div>

              <div className="space-y-2">
                <Label>Delivery Address *</Label>
                <Textarea
                  data-testid="input-address"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder={config.city ? `Full venue address in ${config.city}` : "Full venue address"}
                  required
                  maxLength={500}
                />
              </div>
            </div>

            <div className="bg-card rounded-2xl border p-6 space-y-5">
              <h2 className="font-display font-bold text-lg">Contact Info</h2>
              <div className="space-y-2">
                <Label>Full Name *</Label>
                <Input
                  data-testid="input-name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Your full name"
                  required
                  maxLength={100}
                />
              </div>
              <div className="space-y-2">
                <Label>Phone Number *</Label>
                <Input
                  data-testid="input-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder=""
                  required
                  maxLength={15}
                />
              </div>
              <div className="space-y-2">
                <Label>Email Address *</Label>
                <Input
                  data-testid="input-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  required
                  maxLength={200}
                />
                <p className="text-xs text-muted-foreground">We send your booking confirmation and invoice here.</p>
              </div>
              <div className="space-y-2">
                <Label>Special Instructions</Label>
                <Textarea
                  data-testid="input-instructions"
                  value={form.instructions}
                  onChange={(e) => setForm({ ...form, instructions: e.target.value })}
                  placeholder="Any special dietary needs, allergies, etc."
                  maxLength={1000}
                />
              </div>
            </div>

            <Button
              data-testid="button-submit-booking"
              type="submit"
              disabled={belowMin || submitting || (!pkg && !isMenuCheckout)}
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-full py-6 text-base"
            >
              {submitting ? "Processing..." : `Pay Advance ₹${pricing?.advance.toLocaleString() || 0} & Book`}
            </Button>
          </form>

          <div className="lg:col-span-2">
            <div className="sticky top-24 bg-card rounded-2xl border p-6 space-y-4">
              <h2 className="font-display font-bold text-lg">Order Summary</h2>
              {pkg ? (
                <>
                  <div className="flex gap-3">
                    {pkg.image ? (
                      <SafeImage src={pkg.image} alt={pkg.name} className="w-20 h-20 rounded-lg object-cover" />
                    ) : (
                      <div className="w-20 h-20 rounded-lg bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center">
                        <span className="text-2xl">🍽️</span>
                      </div>
                    )}
                    <div>
                      <h3 className="font-medium text-sm" data-testid="text-summary-package">{pkg.name}</h3>
                      <p className="text-xs text-muted-foreground">{guestCount} guests</p>
                      {pkg.tier && (
                        <p className="text-xs text-muted-foreground capitalize">{pkg.tier} tier</p>
                      )}
                    </div>
                  </div>

                  {selectedDish && (
                    <div className="flex items-center gap-2 bg-primary/5 border border-primary/20 rounded-lg p-2.5" data-testid="section-summary-dish">
                      {selectedDish.imageUrl ? (
                        <img
                          src={selectedDish.imageUrl}
                          alt={selectedDish.name}
                          className="h-9 w-9 rounded-md object-cover flex-shrink-0"
                        />
                      ) : (
                        <div className="h-9 w-9 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <Gift className="h-4 w-4 text-primary" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-xs text-primary font-medium">Complimentary Dish</p>
                        <p className="text-xs font-medium truncate" data-testid="text-summary-dish-name">{selectedDish.name}</p>
                      </div>
                    </div>
                  )}

                  {pricing && (
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Food ({guestCount} × ₹{pricing.effectivePrice})</span>
                        <span>₹{pricing.base.toLocaleString()}</span>
                      </div>
                      {selectedAddOns.length > 0 && (
                        <div className="space-y-1">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Add-ons ({selectedAddOns.length})</span>
                            <span>₹{pricing.addOnTotal.toLocaleString()}</span>
                          </div>
                          {(() => {
                            const pkgAddOns: any[] = Array.isArray(pkg.addOns) ? pkg.addOns : [];
                            return pkgAddOns
                              .filter((a: any) => selectedAddOns.includes(a.name || a.id))
                              .map((a: any, i: number) => (
                                <div key={i} className="flex justify-between pl-3 text-xs text-muted-foreground" data-testid={`text-addon-detail-${i}`}>
                                  <span>• {a.name}</span>
                                  <span>₹{((a.price || a.pricePerPerson || 0) * guestCount).toLocaleString()}</span>
                                </div>
                              ));
                          })()}
                        </div>
                      )}
                      {customItems.length > 0 && (
                        <div className="space-y-1">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Custom Items ({customItems.length})</span>
                            <span>₹{pricing.customItemsTotal.toLocaleString()}</span>
                          </div>
                          {customItems.map((item: any, i: number) => (
                            <div key={i} className="flex justify-between pl-3 text-xs text-muted-foreground" data-testid={`text-custom-item-detail-${i}`}>
                              <span>• {item.name}</span>
                              <span>₹{((item.pricePerPerson || 0) * guestCount).toLocaleString()}</span>
                            </div>
                          ))}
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
                      <div className="border-t pt-2 flex justify-between font-bold">
                        <span>Total</span>
                        <span className="text-primary" data-testid="text-summary-total">₹{pricing.total.toLocaleString()}</span>
                      </div>
                      <div className="border-t pt-2 flex justify-between font-bold text-primary">
                        <span>Advance (30%)</span>
                        <span data-testid="text-summary-advance">₹{pricing.advance.toLocaleString()}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Remaining ₹{(pricing.total - pricing.advance).toLocaleString()} due before event
                      </p>
                    </div>
                  )}
                </>
              ) : isMenuCheckout && pricing ? (
                <>
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <ShoppingBag className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-medium text-sm">Custom menu</h3>
                      <p className="text-xs text-muted-foreground">{menuItems.length} dishes · {guestCount} guests</p>
                    </div>
                  </div>

                  <div className="space-y-1 text-sm">
                    {pricing.lines.map((line: any, index: number) => (
                      <div key={`${line.id}-${index}`} className="flex justify-between gap-3">
                        <span className="text-muted-foreground truncate">{line.name} × {line.quantity || 1}</span>
                        <span className="shrink-0">₹{Number(line.lineTotal || 0).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>

                  <div className="border-t pt-3 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Food subtotal</span>
                      <span>₹{pricing.base.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Service &amp; staff</span>
                      <span>₹{pricing.serviceCharge.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>GST (5%)</span>
                      <span>₹{pricing.gst.toLocaleString()}</span>
                    </div>
                    <div className="border-t pt-2 flex justify-between font-bold">
                      <span>Total</span>
                      <span className="text-primary" data-testid="text-summary-total">₹{pricing.total.toLocaleString()}</span>
                    </div>
                    <div className="border-t pt-2 flex justify-between font-bold text-primary">
                      <span>Advance (30%)</span>
                      <span data-testid="text-summary-advance">₹{pricing.advance.toLocaleString()}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Remaining ₹{(pricing.total - pricing.advance).toLocaleString()} due before the event.
                    </p>
                  </div>
                </>
              ) : (
                <p className="text-sm text-muted-foreground" data-testid="text-no-package">
                  No menu selected. Build a menu or choose a package first.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default Checkout;
