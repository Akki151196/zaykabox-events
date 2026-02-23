import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useEvent } from "@/contexts/EventContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { CalendarIcon, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

const Checkout = () => {
  const [searchParams] = useSearchParams();
  const pkgId = searchParams.get("package");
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
  const { config } = useEvent();
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);
  const [date, setDate] = useState<Date>();
  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    time: "",
    instructions: "",
  });

  const guestCount = config.guestCount || 50;
  const total = pkg ? pkg.pricePerPerson * guestCount + (pkg.serviceFee || 0) + (pkg.deliveryFee || 0) : 0;
  const advance = Math.ceil(total * 0.3);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.address || !date) {
      toast({ title: "Please fill all required fields", variant: "destructive" });
      return;
    }
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageId: pkg?.id,
          cityId: pkg?.cityId,
          customerName: form.name,
          customerEmail: "",
          customerPhone: form.phone,
          eventDate: format(date, "yyyy-MM-dd"),
          guestCount,
          occasion: config.occasion || null,
          serviceType: config.serviceType || pkg?.serviceType || null,
          specialRequests: form.instructions || null,
          totalAmount: total,
          status: "pending",
        }),
      });
      if (!res.ok) throw new Error("Failed to create order");
      setSubmitted(true);
      toast({ title: "Booking Confirmed!", description: "We'll contact you shortly to confirm details." });
    } catch {
      toast({ title: "Something went wrong", description: "Please try again.", variant: "destructive" });
    }
  };

  if (submitted) {
    return (
      <main className="py-20">
        <div className="container max-w-lg text-center space-y-6 animate-scale-in">
          <CheckCircle className="h-20 w-20 text-accent mx-auto" />
          <h1 className="text-3xl font-display font-bold">Booking Confirmed!</h1>
          <p className="text-muted-foreground">
            Thank you for choosing ZaykaBox. Our team will reach out within 24 hours to finalize your event details.
          </p>
          <div className="bg-card rounded-2xl border p-6 text-left space-y-2 text-sm">
            {pkg && <p><strong>Package:</strong> {pkg.name}</p>}
            <p><strong>Guests:</strong> {guestCount}</p>
            <p><strong>Date:</strong> {date ? format(date, "PPP") : "—"}</p>
            <p><strong>Advance Paid:</strong> ₹{advance.toLocaleString()}</p>
          </div>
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

              <div className="space-y-2">
                <Label>Event Date *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn("w-full justify-start text-left font-normal", !date && "text-muted-foreground")}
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
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-full py-6 text-base"
            >
              Pay Advance ₹{advance.toLocaleString()} & Book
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
                      <div className="w-20 h-20 rounded-lg bg-muted flex items-center justify-center">
                        <span className="text-2xl">🍽️</span>
                      </div>
                    )}
                    <div>
                      <h3 className="font-medium text-sm">{pkg.name}</h3>
                      <p className="text-xs text-muted-foreground">{guestCount} guests</p>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Package Total</span>
                      <span>₹{total.toLocaleString()}</span>
                    </div>
                    <div className="border-t pt-2 flex justify-between font-bold">
                      <span>Advance (30%)</span>
                      <span className="text-primary">₹{advance.toLocaleString()}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Remaining ₹{(total - advance).toLocaleString()} due before event
                    </p>
                  </div>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">No package selected. Go back and choose a package.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default Checkout;
