import { useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useEvent } from "@/contexts/EventContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { CalendarIcon, CheckCircle, Users, AlertTriangle, Minus, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

const Checkout = () => {
  const [searchParams] = useSearchParams();
  const pkgId = searchParams.get("package");
  const customItemsParam = searchParams.get("customItems");
  const addOnsParam = searchParams.get("addOns");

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
  const { config, setGuestCount } = useEvent();
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);
  const [createdOrderId, setCreatedOrderId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [date, setDate] = useState<Date>();
  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    time: "",
    instructions: "",
  });

  const guestCount = config.guestCount || 10;
  const minGuests = pkg?.minGuests || 10;
  const maxGuests = pkg?.maxGuests || 500;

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
    const addOns = Array.isArray(pkg.addOns) ? pkg.addOns : [];
    const addOnTotal = addOns
      .filter((a: any) => selectedAddOns.includes(a.name || a.id))
      .reduce((sum: number, a: any) => sum + (a.price || a.pricePerPerson || 0) * guestCount, 0);
    const customItemsTotal = customItems.reduce((sum: number, item: any) => sum + (item.pricePerPerson || 0) * guestCount, 0);
    const subtotal = base + addOnTotal + customItemsTotal;
    const gst = Math.ceil(subtotal * 0.05);
    const total = subtotal + gst + (pkg.serviceFee || 0) + (pkg.deliveryFee || 0);
    const advance = Math.ceil(total * 0.3);
    return { base, effectivePrice, addOnTotal, customItemsTotal, gst, total, advance };
  }, [pkg, guestCount, selectedAddOns, customItems]);

  const belowMin = guestCount < minGuests;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (guestCount < 10) {
      toast({ title: "Minimum 10 guests required", variant: "destructive" });
      return;
    }
    if (!form.name || !form.phone || !form.address || !date) {
      toast({ title: "Please fill all required fields", variant: "destructive" });
      return;
    }
    if (!pkg) {
      toast({ title: "No package selected", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageId: pkg.id,
          cityId: pkg.cityId,
          customerName: form.name,
          customerEmail: "",
          customerPhone: form.phone,
          eventDate: format(date, "yyyy-MM-dd"),
          guestCount,
          occasion: config.occasion || null,
          serviceType: config.serviceType || pkg.serviceType || null,
          specialRequests: form.instructions || null,
          selectedAddOns: selectedAddOns,
          customMenuItems: customItems,
          totalAmount: pricing?.total || 0,
          status: "pending",
        }),
      });
      if (!res.ok) throw new Error("Failed to create order");
      const orderData = await res.json();
      setCreatedOrderId(orderData.id);
      setSubmitted(true);
      toast({ title: "Booking Confirmed!", description: "We'll contact you shortly to confirm details." });
    } catch {
      toast({ title: "Something went wrong", description: "Please try again.", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <main className="py-20">
        <div className="container max-w-lg text-center space-y-6 animate-scale-in">
          <CheckCircle className="h-20 w-20 text-accent mx-auto" />
          <h1 className="text-3xl font-display font-bold" data-testid="text-booking-confirmed">Booking Confirmed!</h1>
          <p className="text-muted-foreground">
            Thank you for choosing ZaykaBox. Our team will reach out within 24 hours to finalize your event details.
          </p>
          <div className="bg-card rounded-2xl border p-6 text-left space-y-2 text-sm">
            {createdOrderId && <p><strong>Order ID:</strong> #{createdOrderId}</p>}
            {pkg && <p><strong>Package:</strong> {pkg.name}</p>}
            <p><strong>Guests:</strong> {guestCount}</p>
            <p><strong>Date:</strong> {date ? format(date, "PPP") : "—"}</p>
            <p><strong>Total:</strong> ₹{pricing?.total.toLocaleString()}</p>
            <p><strong>Advance Paid:</strong> ₹{pricing?.advance.toLocaleString()}</p>
          </div>
          {createdOrderId && (
            <a href={`/track-order`} className="inline-block mt-2 text-primary underline text-sm" data-testid="link-track-order">
              Track your order
            </a>
          )}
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
                <Label>Delivery Address *</Label>
                <Textarea
                  data-testid="input-address"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="Full venue address"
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
                  placeholder="+91 98765 43210"
                  required
                  maxLength={15}
                />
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
              disabled={belowMin || submitting || !pkg}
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
                      <img src={pkg.image} alt={pkg.name} className="w-20 h-20 rounded-lg object-cover" />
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

                  {pricing && (
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Food ({guestCount} × ₹{pricing.effectivePrice})</span>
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
                          <span className="text-muted-foreground">Custom Items</span>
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
              ) : (
                <p className="text-sm text-muted-foreground" data-testid="text-no-package">No package selected. Go back and choose a package.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default Checkout;
