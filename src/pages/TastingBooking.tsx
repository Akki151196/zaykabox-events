import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useCustomerAuth } from "@/contexts/CustomerAuthContext";
import { useToast } from "@/hooks/use-toast";
import { customerRequest } from "@/lib/customerApi";
import { SafeImage } from "@/components/SafeImage";
import {
  ChefHat, IndianRupee, Calendar, MapPin, Truck, Store, Leaf, Drumstick,
  Loader2, CheckCircle2, Star, Clock, AlertTriangle, Plus, X, ArrowRight,
} from "lucide-react";

interface SelectedDish {
  id: number;
  name: string;
  price: number;
  dietType: string;
  categoryName: string;
}

const statusStyles: Record<string, string> = {
  requested: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  completed: "bg-green-100 text-green-800",
  feedback_received: "bg-purple-100 text-purple-800",
  cancelled: "bg-red-100 text-red-800",
};

const TastingBooking = () => {
  const { isAuthenticated, contactVerified, setShowLoginModal, setRedirectAfterLogin } = useCustomerAuth();
  const { toast } = useToast();

  const [eventType, setEventType] = useState("wedding");
  const [tentativeEventDate, setTentativeEventDate] = useState("");
  const [guestCount, setGuestCount] = useState(50);
  const [tastingDate, setTastingDate] = useState("");
  const [deliveryMode, setDeliveryMode] = useState("pickup");
  const [address, setAddress] = useState("");
  const [search, setSearch] = useState("");
  const [diet, setDiet] = useState("any");
  const [selected, setSelected] = useState<SelectedDish[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [createdTasting, setCreatedTasting] = useState<any>(null);
  const [paying, setPaying] = useState(false);

  const [tastings, setTastings] = useState<any[]>([]);
  const [loadingTastings, setLoadingTastings] = useState(false);
  const [feedbackTarget, setFeedbackTarget] = useState<any>(null);
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackText, setFeedbackText] = useState("");

  const { data: rules } = useQuery<any>({ queryKey: ["/api/public/tasting-rules"] });
  const { data: categories = [] } = useQuery<any[]>({ queryKey: ["/api/public/menu-categories"] });
  const { data: items = [], isLoading: itemsLoading } = useQuery<any[]>({ queryKey: ["/api/public/menu-items"] });

  const categoryById = useMemo(() => new Map(categories.map(c => [c.id, c])), [categories]);
  const today = new Date().toISOString().slice(0, 10);

  const filteredItems = useMemo(() => items.filter(i => {
    if (diet !== "any" && i.dietType !== diet && !(diet === "veg" && i.dietType === "jain")) return false;
    if (search && !`${i.name} ${i.description || ""}`.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }), [items, diet, search]);

  const grouped = useMemo(() => categories.map(cat => ({
    ...cat,
    items: filteredItems.filter(i => String(i.categoryId) === String(cat.id)),
  })).filter(c => c.items.length > 0), [categories, filteredItems]);

  const loadTastings = async () => {
    if (!isAuthenticated) return;
    setLoadingTastings(true);
    try {
      setTastings(await customerRequest("GET", "/api/public/me/tastings"));
    } catch {
      setTastings([]);
    } finally {
      setLoadingTastings(false);
    }
  };

  useEffect(() => {
    loadTastings();
  }, [isAuthenticated]);

  const addDish = (item: any) => {
    if (selected.some(s => s.id === item.id)) return;
    if (selected.length >= 8) {
      toast({ title: "You can pick up to 8 dishes", description: "Remove one to add another.", variant: "destructive" });
      return;
    }
    setSelected(prev => [...prev, {
      id: item.id, name: item.name, price: item.price,
      dietType: item.dietType, categoryName: categoryById.get(item.categoryId)?.name || "Menu",
    }]);
  };

  const removeDish = (id: number) => setSelected(prev => prev.filter(s => s.id !== id));

  const requireAuth = () => {
    if (isAuthenticated) {
      if (!contactVerified) {
        toast({
          title: "Please verify your email",
          description: "Open the verification link we emailed you, then book your tasting.",
          variant: "destructive",
        });
        return false;
      }
      return true;
    }
    setRedirectAfterLogin("/tasting");
    setShowLoginModal(true);
    return false;
  };

  const submitTasting = async () => {
    if (!requireAuth()) return;
    if (!tastingDate) { toast({ title: "Choose a tasting date", variant: "destructive" }); return; }
    if (selected.length === 0) { toast({ title: "Select at least one dish", variant: "destructive" }); return; }
    if (deliveryMode === "delivery" && !address.trim()) { toast({ title: "Delivery address is required", variant: "destructive" }); return; }
    setSubmitting(true);
    try {
      const tasting = await customerRequest("POST", "/api/public/tastings", {
        eventType, tentativeEventDate, guestCount,
        tastingDate, deliveryMode,
        address: deliveryMode === "delivery" ? address : "",
        dishes: selected.map(s => ({ id: s.id, name: s.name, price: s.price })),
      });
      setCreatedTasting(tasting);
      toast({ title: "Tasting request created", description: "Complete the tasting fee payment to confirm your slot." });
      await loadTastings();
    } catch (e: any) {
      toast({ title: "Could not create tasting", description: e.message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const payTasting = async (id: number) => {
    setPaying(true);
    try {
      const updated = await customerRequest("POST", `/api/public/tastings/${id}/mock-pay`);
      if (createdTasting?.id === id) setCreatedTasting(updated);
      toast({ title: "Tasting confirmed", description: "Payment received. Our kitchen will prepare your dishes." });
      await loadTastings();
    } catch (e: any) {
      toast({ title: "Payment could not be completed", description: e.message, variant: "destructive" });
    } finally {
      setPaying(false);
    }
  };

  const submitFeedback = async () => {
    if (!feedbackTarget) return;
    try {
      await customerRequest("POST", `/api/public/tastings/${feedbackTarget.id}/feedback`, {
        rating: feedbackRating, feedback: feedbackText,
      });
      toast({ title: "Thanks for the feedback" });
      setFeedbackTarget(null);
      setFeedbackText("");
      setFeedbackRating(5);
      await loadTastings();
    } catch (e: any) {
      toast({ title: "Could not save feedback", description: e.message, variant: "destructive" });
    }
  };

  const fee = rules?.tastingFee ?? 499;

  return (
    <main className="py-10 animate-fade-in">
      <div className="container max-w-6xl">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <p className="text-xs uppercase tracking-widest text-primary font-bold">Taste first, book later</p>
          <h1 className="text-3xl md:text-4xl font-display font-bold mt-1">Book a tasting before you commit</h1>
          <p className="text-muted-foreground mt-2">
            Taste your chosen dishes for a small fee. If you go on to book an event above the minimum value,
            your tasting fee comes back as a credit on the final invoice.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
          <Card><CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center"><IndianRupee className="h-5 w-5 text-primary" /></div>
            <div><p className="text-xs text-muted-foreground">Tasting fee</p><p className="font-bold text-lg">₹{fee}</p></div>
          </CardContent></Card>
          <Card><CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center"><CheckCircle2 className="h-5 w-5 text-primary" /></div>
            <div><p className="text-xs text-muted-foreground">Credit on bookings above</p><p className="font-bold text-lg">₹{(rules?.minBookingValue ?? 15000).toLocaleString("en-IN")}</p></div>
          </CardContent></Card>
          <Card><CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center"><Clock className="h-5 w-5 text-primary" /></div>
            <div><p className="text-xs text-muted-foreground">Credit validity</p><p className="font-bold text-lg">{rules?.creditValidityDays ?? 15} days</p></div>
          </CardContent></Card>
        </div>

        {createdTasting && (
          <Card className="mb-6 border-primary/40 bg-primary/5">
            <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="font-semibold flex items-center gap-2"><Calendar className="h-4 w-4 text-primary" /> Tasting on {createdTasting.tastingDate}</p>
                <p className="text-sm text-muted-foreground">
                  {createdTasting.paymentStatus === "paid" ? "Payment received. Your tasting is confirmed." : `Pay ₹${createdTasting.tastingFee} to confirm your slot.`}
                </p>
              </div>
              {createdTasting.paymentStatus === "paid" ? (
                <Badge className="bg-green-100 text-green-800">Confirmed</Badge>
              ) : (
                <Button onClick={() => payTasting(createdTasting.id)} disabled={paying}>
                  {paying ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <IndianRupee className="h-4 w-4 mr-2" />}
                  Pay ₹{createdTasting.tastingFee}
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <Card>
              <CardContent className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div><Label>Search dishes</Label><Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Paneer, biryani..." /></div>
                <div><Label>Diet</Label>
                  <Select value={diet} onValueChange={setDiet}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>
                    <SelectItem value="any">Any</SelectItem><SelectItem value="veg">Vegetarian</SelectItem><SelectItem value="jain">Jain</SelectItem><SelectItem value="nonveg">Non-Vegetarian</SelectItem>
                  </SelectContent></Select>
                </div>
                <div className="flex items-end"><p className="text-sm text-muted-foreground">{selected.length}/8 dishes selected</p></div>
              </CardContent>
            </Card>

            {itemsLoading ? (
              <div className="py-16 text-center text-muted-foreground"><Loader2 className="h-6 w-6 animate-spin inline mr-2" />Loading dishes...</div>
            ) : grouped.length === 0 ? (
              <Card><CardContent className="py-16 text-center text-muted-foreground">No dishes match your filters.</CardContent></Card>
            ) : grouped.map(cat => (
              <section key={cat.id}>
                <h2 className="text-lg font-display font-bold mb-3">{cat.name}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {cat.items.map((item: any) => {
                    const isSelected = selected.some(s => s.id === item.id);
                    return (
                      <div key={item.id} className={`p-3 rounded-xl border bg-background ${isSelected ? "border-primary/50 bg-primary/5" : "hover:border-primary/30"}`}>
                        {item.imageUrl ? (
                          <SafeImage
                            src={item.imageUrl}
                            alt={item.name}
                            className="mb-2 h-24 w-full rounded-lg object-cover"
                            wrapperClassName="mb-2 h-24 w-full rounded-lg"
                          />
                        ) : null}
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              {item.dietType === "veg" || item.dietType === "jain" ? <Leaf className="h-3.5 w-3.5 text-green-600" /> : <Drumstick className="h-3.5 w-3.5 text-red-600" />}
                              <p className="font-medium text-sm truncate">{item.name}</p>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{item.description}</p>
                            <p className="text-sm font-semibold text-primary mt-1">₹{item.price} <span className="text-xs font-normal text-muted-foreground">/ {item.pricingUnit?.replace("per-", "")}</span></p>
                          </div>
                          <Button size="icon" variant={isSelected ? "secondary" : "outline"} onClick={() => isSelected ? removeDish(item.id) : addDish(item)} aria-label={isSelected ? "Remove dish" : "Add dish"}>
                            {isSelected ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>

          <div>
            <Card className="lg:sticky lg:top-20">
              <CardHeader><CardTitle className="flex items-center gap-2 text-lg"><ChefHat className="h-5 w-5" /> Tasting request</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div><Label>Event type</Label>
                  <Select value={eventType} onValueChange={setEventType}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>
                    {["wedding", "birthday", "corporate", "anniversary", "housewarming", "other"].map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}
                  </SelectContent></Select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div><Label className="text-xs">Tentative event date</Label><Input type="date" min={today} value={tentativeEventDate} onChange={e => setTentativeEventDate(e.target.value)} /></div>
                  <div><Label className="text-xs">Guests</Label><Input type="number" min={10} value={guestCount} onChange={e => setGuestCount(Math.max(1, Number(e.target.value) || 1))} /></div>
                </div>
                <div><Label>Tasting date</Label><Input type="date" min={today} value={tastingDate} onChange={e => setTastingDate(e.target.value)} /></div>
                <div><Label>Delivery mode</Label>
                  <div className="grid grid-cols-2 gap-2 mt-1">
                    <Button type="button" variant={deliveryMode === "pickup" ? "default" : "outline"} size="sm" onClick={() => setDeliveryMode("pickup")}><Store className="h-4 w-4 mr-1" /> Pickup</Button>
                    <Button type="button" variant={deliveryMode === "delivery" ? "default" : "outline"} size="sm" onClick={() => setDeliveryMode("delivery")}><Truck className="h-4 w-4 mr-1" /> Delivery</Button>
                  </div>
                </div>
                {deliveryMode === "delivery" && (
                  <div><Label className="text-xs flex items-center gap-1"><MapPin className="h-3 w-3" /> Address</Label><Textarea rows={2} value={address} onChange={e => setAddress(e.target.value)} placeholder="Building, area, city, pincode" /></div>
                )}

                <div className="border-t pt-3 space-y-1.5">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Selected dishes</p>
                  {selected.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Pick dishes from the catalogue.</p>
                  ) : selected.map(s => (
                    <div key={s.id} className="flex items-center justify-between text-sm">
                      <span className="truncate">{s.name}</span>
                      <Button variant="ghost" size="icon" className="h-5 w-5" onClick={() => removeDish(s.id)}><X className="h-3 w-3" /></Button>
                    </div>
                  ))}
                </div>

                <div className="border-t pt-3 flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Tasting fee</span>
                  <span className="font-bold">₹{fee}</span>
                </div>

                <Button className="w-full" onClick={submitTasting} disabled={submitting || selected.length === 0}>
                  {submitting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <ChefHat className="h-4 w-4 mr-2" />}
                  Request tasting
                </Button>
                <p className="text-[11px] text-muted-foreground flex gap-1">
                  <AlertTriangle className="h-3 w-3 shrink-0 mt-0.5" />
                  One eligible credit per event. Credit is applied only after the booking and advance payment are verified.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {isAuthenticated && (
          <section className="mt-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-display font-bold">My tastings</h2>
              <Link to="/account" className="text-sm text-primary font-medium hover:underline flex items-center gap-1">Account <ArrowRight className="h-3 w-3" /></Link>
            </div>
            {loadingTastings ? (
              <div className="py-10 text-center text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin inline mr-2" />Loading...</div>
            ) : tastings.length === 0 ? (
              <Card><CardContent className="py-12 text-center text-muted-foreground">No tasting bookings yet.</CardContent></Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {tastings.map(t => (
                  <Card key={t.id}>
                    <CardContent className="p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold capitalize">{t.eventType} tasting</p>
                        <Badge className={statusStyles[t.status] || "bg-muted"}>{String(t.status).replace("_", " ")}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground flex items-center gap-1"><Calendar className="h-3 w-3" /> {t.tastingDate} · {t.guestCount} guests</p>
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        {t.deliveryMode === "delivery" ? <Truck className="h-3 w-3" /> : <Store className="h-3 w-3" />}
                        {t.deliveryMode === "delivery" ? t.address : "Pickup from kitchen"}
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {(t.selectedDishes || []).map((d: any) => <Badge key={d.id} variant="outline" className="text-xs">{d.name}</Badge>)}
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t">
                        <span className="text-sm font-medium">₹{t.tastingFee} {t.paymentStatus === "paid" ? "paid" : "due"}</span>
                        <div className="flex gap-2">
                          {t.paymentStatus !== "paid" && (
                            <Button size="sm" onClick={() => payTasting(t.id)} disabled={paying}>Pay now</Button>
                          )}
                          {t.paymentStatus === "paid" && t.status !== "feedback_received" && (
                            <Button size="sm" variant="outline" onClick={() => { setFeedbackTarget(t); setFeedbackRating(t.rating || 5); setFeedbackText(t.feedback || ""); }}>
                              <Star className="h-3 w-3 mr-1" /> Feedback
                            </Button>
                          )}
                          {t.status === "feedback_received" && <Badge variant="outline" className="text-xs"><Star className="h-3 w-3 mr-1" /> {t.rating}/5</Badge>}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </section>
        )}
      </div>

      <Dialog open={!!feedbackTarget} onOpenChange={open => !open && setFeedbackTarget(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Tasting feedback</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Rating</Label>
              <div className="flex gap-1 mt-1">
                {[1, 2, 3, 4, 5].map(n => (
                  <button key={n} type="button" onClick={() => setFeedbackRating(n)} aria-label={`${n} stars`}>
                    <Star className={`h-6 w-6 ${n <= feedbackRating ? "fill-primary text-primary" : "text-muted-foreground"}`} />
                  </button>
                ))}
              </div>
            </div>
            <div><Label>Comments</Label><Textarea rows={3} value={feedbackText} onChange={e => setFeedbackText(e.target.value)} placeholder="How was the food and tasting experience?" /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFeedbackTarget(null)}>Cancel</Button>
            <Button onClick={submitFeedback}>Submit feedback</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
};

export default TastingBooking;
