import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useCustomerAuth } from "@/contexts/CustomerAuthContext";
import { useToast } from "@/hooks/use-toast";
import { customerRequest } from "@/lib/customerApi";
import { SafeImage } from "@/components/SafeImage";
import { calculateMenuPricing } from "@shared/pricing";
import {
  Sparkles, Users, Plus, Minus, X, ShoppingBag, Share2, Save, Copy, FileText,
  Leaf, Drumstick, Loader2, Wand2, ChevronRight, IndianRupee, AlertTriangle,
} from "lucide-react";

interface SelectedDish {
  id: number;
  name: string;
  price: number;
  pricingUnit: string;
  dietType: string;
  categoryName: string;
  quantity: number;
}

const MenuBuilder = () => {
  const { isAuthenticated, setShowLoginModal, setRedirectAfterLogin } = useCustomerAuth();
  const { toast } = useToast();
  const [guestCount, setGuestCount] = useState(25);
  const [diet, setDiet] = useState("any");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<SelectedDish[]>([]);
  const [savedMenus, setSavedMenus] = useState<any[]>(() => {
    try { return JSON.parse(localStorage.getItem("zaykabox_saved_menus") || "[]"); } catch { return []; }
  });
  const [couponCode, setCouponCode] = useState("");
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponMessage, setCouponMessage] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [occasion, setOccasion] = useState("wedding");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [aiOpen, setAiOpen] = useState(false);
  const [aiEventType, setAiEventType] = useState("wedding");
  const [aiBudget, setAiBudget] = useState("25000");
  const [aiCuisine, setAiCuisine] = useState("North Indian");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<any>(null);

  const { data: categories = [], isLoading: categoriesLoading } = useQuery<any[]>({ queryKey: ["/api/public/menu-categories"] });
  const { data: items = [], isLoading: itemsLoading } = useQuery<any[]>({ queryKey: ["/api/public/menu-items"] });

  const categoryById = useMemo(() => new Map(categories.map(c => [c.id, c])), [categories]);
  const filteredItems = useMemo(() => items.filter(i => {
    if (diet !== "any" && i.dietType !== diet && !(diet === "veg" && i.dietType === "jain")) return false;
    if (search && !`${i.name} ${i.description || ""}`.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }), [items, diet, search]);

  const grouped = useMemo(() => categories.map(cat => ({
    ...cat,
    items: filteredItems.filter(i => String(i.categoryId) === String(cat.id)),
  })).filter(c => c.items.length > 0), [categories, filteredItems]);

  const pricing = useMemo(() => calculateMenuPricing(
    selected.map(s => ({ id: s.id, name: s.name, price: s.price, pricingUnit: s.pricingUnit, quantity: s.quantity })),
    { guestCount, discount: couponDiscount }
  ), [selected, guestCount, couponDiscount]);

  const addDish = (item: any) => {
    setSelected(prev => {
      if (prev.find(s => s.id === item.id)) return prev;
      return [...prev, {
        id: item.id, name: item.name, price: item.price, pricingUnit: item.pricingUnit,
        dietType: item.dietType, categoryName: categoryById.get(item.categoryId)?.name || "Menu", quantity: 1,
      }];
    });
  };
  const removeDish = (id: number) => setSelected(prev => prev.filter(s => s.id !== id));
  const changeQty = (id: number, delta: number) => setSelected(prev => prev.map(s => s.id === id ? { ...s, quantity: Math.max(1, s.quantity + delta) } : s));

  const saveMenu = () => {
    if (selected.length === 0) return;
    const menu = { id: Date.now(), name: `Menu for ${occasion} · ${guestCount} guests`, guestCount, items: selected, savedAt: new Date().toISOString() };
    const next = [menu, ...savedMenus].slice(0, 10);
    setSavedMenus(next);
    localStorage.setItem("zaykabox_saved_menus", JSON.stringify(next));
    toast({ title: "Menu saved", description: "You can reload it from saved menus." });
  };

  const duplicateMenu = () => {
    if (selected.length === 0) return;
    const menu = { id: Date.now(), name: `Copy · ${occasion} · ${guestCount} guests`, guestCount, items: selected, savedAt: new Date().toISOString() };
    const next = [menu, ...savedMenus].slice(0, 10);
    setSavedMenus(next);
    localStorage.setItem("zaykabox_saved_menus", JSON.stringify(next));
    toast({ title: "Menu duplicated" });
  };

  const loadMenu = (menu: any) => {
    setSelected(menu.items || []);
    setGuestCount(menu.guestCount || 25);
    toast({ title: "Saved menu loaded" });
  };

  const shareMenu = async () => {
    const text = `ZaykaBox menu for ${guestCount} guests:\n${selected.map(s => `• ${s.name} (${s.quantity}×)`).join("\n")}\nEstimate: ₹${pricing.total.toLocaleString("en-IN")}`;
    try {
      await navigator.clipboard.writeText(text);
      toast({ title: "Menu copied", description: "Share it with family or your event planner." });
    } catch {
      toast({ title: "Could not copy", description: text, variant: "destructive" });
    }
  };

  const validateCoupon = async () => {
    if (!couponCode) return;
    try {
      const res = await fetch("/api/public/coupons/validate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponCode, subtotal: pricing.subtotal }),
      });
      const data = await res.json();
      if (!res.ok) { setCouponMessage(data.error || "Invalid coupon"); setCouponDiscount(0); return; }
      setCouponDiscount(data.discount);
      setCouponMessage(`Coupon applied: ₹${data.discount} off`);
    } catch {
      setCouponMessage("Could not validate coupon");
    }
  };

  const requireAuth = () => {
    if (isAuthenticated) return true;
    setRedirectAfterLogin("/menu-builder");
    setShowLoginModal(true);
    return false;
  };

  const requestQuotation = async () => {
    if (!requireAuth()) return;
    if (selected.length === 0) { toast({ title: "Select dishes first", variant: "destructive" }); return; }
    setSubmitting(true);
    try {
      const quotation = await customerRequest("POST", "/api/public/quotations", {
        items: selected.map(s => ({ id: s.id, quantity: s.quantity })),
        guestCount, eventDate, occasion, notes, couponCode: couponCode || undefined,
      });
      toast({ title: "Quotation requested", description: `Estimate ₹${quotation.total.toLocaleString("en-IN")} submitted for review.` });
      setNotes("");
    } catch (e: any) {
      toast({ title: "Could not request quotation", description: e.message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const runAssistant = async () => {
    setAiLoading(true);
    setAiResult(null);
    try {
      const res = await fetch("/api/public/ai/menu-assistant", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guestCount, budget: Number(aiBudget) || 0, eventType: aiEventType, diet, cuisine: aiCuisine }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Assistant unavailable");
      setAiResult(data);
    } catch (e: any) {
      toast({ title: "Assistant error", description: e.message, variant: "destructive" });
    } finally {
      setAiLoading(false);
    }
  };

  const applyRecommendation = () => {
    if (!aiResult) return;
    (aiResult.recommendedItems || []).forEach((rec: any) => {
      const item = items.find(i => String(i.id) === String(rec.id));
      if (item) addDish(item);
    });
    setAiOpen(false);
    toast({ title: "Recommendation applied", description: "Review the menu and adjust quantities before requesting a quotation." });
  };

  return (
    <main className="py-10 animate-fade-in">
      <div className="container max-w-7xl">
        <div className="flex items-end justify-between gap-4 flex-wrap mb-6">
          <div>
            <p className="text-xs uppercase tracking-widest text-primary font-bold">Custom menu builder</p>
            <h1 className="text-3xl md:text-4xl font-display font-bold">Build your perfect menu</h1>
            <p className="text-muted-foreground mt-1">Choose dishes, set guest count and see a live estimate. Final prices are confirmed in an approved quotation.</p>
          </div>
          <Button variant="outline" onClick={() => setAiOpen(v => !v)}><Wand2 className="h-4 w-4 mr-2" /> AI menu assistant</Button>
        </div>

        {aiOpen && (
          <Card className="mb-6 border-primary/30 bg-primary/5">
            <CardHeader><CardTitle className="flex items-center gap-2 text-lg"><Sparkles className="h-5 w-5 text-primary" /> AI menu assistant</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div><Label>Event type</Label>
                  <Select value={aiEventType} onValueChange={setAiEventType}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>
                    {["wedding", "birthday", "corporate", "housewarming", "anniversary"].map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}
                  </SelectContent></Select>
                </div>
                <div><Label>Budget (₹)</Label><Input type="number" value={aiBudget} onChange={e => setAiBudget(e.target.value)} /></div>
                <div><Label>Cuisine</Label><Input value={aiCuisine} onChange={e => setAiCuisine(e.target.value)} placeholder="North Indian" /></div>
              </div>
              <Button onClick={runAssistant} disabled={aiLoading}>{aiLoading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Sparkles className="h-4 w-4 mr-2" />}Suggest a menu</Button>
              {aiResult && (
                <div className="bg-background rounded-lg border p-4 space-y-3">
                  <div className="flex flex-wrap gap-2">
                    {(aiResult.recommendedItems || []).map((r: any) => <Badge key={r.id} variant="outline">{r.name} · ₹{r.price}</Badge>)}
                  </div>
                  <p className="text-sm">Estimated total: <strong>₹{(aiResult.pricing?.total || 0).toLocaleString("en-IN")}</strong> · {aiResult.budgetStatus}</p>
                  <p className="text-xs text-muted-foreground">{aiResult.disclaimer}</p>
                  <Button size="sm" onClick={applyRecommendation}>Apply recommendation</Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardContent className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div><Label>Guests</Label><Input type="number" min={10} value={guestCount} onChange={e => setGuestCount(Math.max(1, Number(e.target.value) || 1))} /></div>
                <div><Label>Diet</Label>
                  <Select value={diet} onValueChange={setDiet}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>
                    <SelectItem value="any">Any</SelectItem><SelectItem value="veg">Vegetarian</SelectItem><SelectItem value="jain">Jain</SelectItem><SelectItem value="nonveg">Non-Vegetarian</SelectItem>
                  </SelectContent></Select>
                </div>
                <div><Label>Search dishes</Label><Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Paneer, biryani..." /></div>
              </CardContent>
            </Card>

            {categoriesLoading || itemsLoading ? (
              <div className="py-16 text-center text-muted-foreground"><Loader2 className="h-6 w-6 animate-spin inline mr-2" />Loading catalogue...</div>
            ) : grouped.length === 0 ? (
              <Card><CardContent className="py-16 text-center text-muted-foreground">No dishes match your filters. The catalogue may still be syncing.</CardContent></Card>
            ) : grouped.map(cat => (
              <section key={cat.id}>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-lg font-display font-bold">{cat.name}</h2>
                  <span className="text-xs text-muted-foreground">{cat.items.length} dishes</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {cat.items.map(item => {
                    const isSelected = selected.some(s => s.id === item.id);
                    return (
                      <div key={item.id} className={`p-4 rounded-xl border bg-background transition-colors ${isSelected ? "border-primary/50 bg-primary/5" : "hover:border-primary/30"}`}>
                        {item.imageUrl ? (
                          <SafeImage
                            src={item.imageUrl}
                            alt={item.name}
                            className="mb-3 h-28 w-full rounded-lg object-cover"
                            wrapperClassName="mb-3 h-28 w-full rounded-lg"
                          />
                        ) : null}
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              {item.dietType === "veg" || item.dietType === "jain" ? <Leaf className="h-3.5 w-3.5 text-green-600" /> : <Drumstick className="h-3.5 w-3.5 text-red-600" />}
                              <p className="font-medium text-sm">{item.name}</p>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{item.description}</p>
                            <p className="text-sm font-semibold text-primary mt-2">₹{item.price} <span className="text-xs font-normal text-muted-foreground">/ {item.pricingUnit?.replace("per-", "")}</span></p>
                          </div>
                          <Button size="icon" variant={isSelected ? "secondary" : "default"} onClick={() => isSelected ? removeDish(item.id) : addDish(item)}>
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

          <div className="space-y-4">
            <Card className="lg:sticky lg:top-20">
              <CardHeader><CardTitle className="flex items-center gap-2 text-lg"><ShoppingBag className="h-5 w-5" /> Your menu</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                {selected.length === 0 ? (
                  <div className="text-center py-6 text-muted-foreground text-sm">
                    <ChevronRight className="h-6 w-6 mx-auto mb-2" />
                    Select dishes to see live pricing.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                    {selected.map(s => (
                      <div key={s.id} className="flex items-center justify-between gap-2 text-sm">
                        <div className="min-w-0">
                          <p className="truncate">{s.name}</p>
                          <p className="text-xs text-muted-foreground">{s.categoryName}</p>
                        </div>
                        <div className="flex items-center gap-1">
                          {s.pricingUnit !== "per-person" && s.pricingUnit !== "per-plate" && (
                            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => changeQty(s.id, -1)}><Minus className="h-3 w-3" /></Button>
                          )}
                          <span className="text-xs w-5 text-center">{s.quantity}</span>
                          {s.pricingUnit !== "per-person" && s.pricingUnit !== "per-plate" && (
                            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => changeQty(s.id, 1)}><Plus className="h-3 w-3" /></Button>
                          )}
                          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => removeDish(s.id)}><X className="h-3 w-3" /></Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="border-t pt-3 space-y-1 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground flex items-center gap-1"><Users className="h-3 w-3" />{guestCount} guests</span><span>₹{pricing.subtotal.toLocaleString("en-IN")}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Service & staff</span><span>₹{pricing.serviceCharge.toLocaleString("en-IN")}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">GST (5%)</span><span>₹{pricing.tax.toLocaleString("en-IN")}</span></div>
                  {pricing.discount > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>−₹{pricing.discount.toLocaleString("en-IN")}</span></div>}
                  <div className="flex justify-between font-bold text-base pt-1"><span>Estimate</span><span>₹{pricing.total.toLocaleString("en-IN")}</span></div>
                  <div className="flex justify-between text-xs text-muted-foreground"><span>Per person</span><span>₹{pricing.perPerson}</span></div>
                  <div className="flex justify-between text-xs text-muted-foreground"><span>Advance (30%)</span><span>₹{pricing.advanceAmount.toLocaleString("en-IN")}</span></div>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs">Coupon</Label>
                  <div className="flex gap-2">
                    <Input value={couponCode} onChange={e => setCouponCode(e.target.value.toUpperCase())} placeholder="WELCOME10" />
                    <Button variant="outline" size="sm" onClick={validateCoupon}>Apply</Button>
                  </div>
                  {couponMessage && <p className={`text-xs ${couponDiscount > 0 ? "text-green-600" : "text-destructive"}`}>{couponMessage}</p>}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div><Label className="text-xs">Event date</Label><Input type="date" value={eventDate} onChange={e => setEventDate(e.target.value)} /></div>
                  <div><Label className="text-xs">Occasion</Label>
                    <Select value={occasion} onValueChange={setOccasion}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>
                      {["wedding", "birthday", "corporate", "anniversary", "housewarming", "other"].map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}
                    </SelectContent></Select>
                  </div>
                </div>
                <div><Label className="text-xs">Notes for the team</Label><Textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Jain options, allergies, venue notes..." rows={2} /></div>

                <Button className="w-full" onClick={requestQuotation} disabled={submitting || selected.length === 0}>
                  {submitting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <FileText className="h-4 w-4 mr-2" />} Request quotation
                </Button>
                <div className="grid grid-cols-3 gap-2">
                  <Button variant="outline" size="sm" onClick={saveMenu} disabled={selected.length === 0}><Save className="h-3 w-3 mr-1" />Save</Button>
                  <Button variant="outline" size="sm" onClick={duplicateMenu} disabled={selected.length === 0}><Copy className="h-3 w-3 mr-1" />Copy</Button>
                  <Button variant="outline" size="sm" onClick={shareMenu} disabled={selected.length === 0}><Share2 className="h-3 w-3 mr-1" />Share</Button>
                </div>
                <p className="text-[11px] text-muted-foreground flex gap-1"><AlertTriangle className="h-3 w-3 shrink-0 mt-0.5" />This is an estimate, not a confirmed booking. Prices come from the live backend catalogue.</p>
                <Link to="/tasting" className="block text-center text-sm text-primary font-medium hover:underline">Want to taste first? Book a tasting →</Link>
              </CardContent>
            </Card>

            {savedMenus.length > 0 && (
              <Card>
                <CardHeader><CardTitle className="text-sm">Saved menus</CardTitle></CardHeader>
                <CardContent className="space-y-2">
                  {savedMenus.map((m: any) => (
                    <button key={m.id} onClick={() => loadMenu(m)} className="w-full text-left text-sm p-2 rounded-lg border hover:bg-muted/50">
                      <p className="font-medium truncate">{m.name}</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1"><IndianRupee className="h-3 w-3" />{m.guestCount} guests · {m.items?.length || 0} dishes</p>
                    </button>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};

export default MenuBuilder;
