import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useCustomerAuth, getFreshCustomerToken } from "@/contexts/CustomerAuthContext";
import { useToast } from "@/hooks/use-toast";
import { SafeImage } from "@/components/SafeImage";
import { calculateMenuPricing } from "@shared/pricing";
import {
  Sparkles, Users, Plus, Minus, X, ShoppingBag, Share2, Save, Copy,
  Leaf, Drumstick, Loader2, Wand2, ChevronRight, IndianRupee, AlertTriangle, Trash2,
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

type DietPreference = "veg" | "nonveg" | "jain" | "mixed";

interface SavedMenu {
  id: number | string;
  name: string;
  guestCount: number;
  occasion?: string | null;
  notes?: string | null;
  items: SelectedDish[];
  savedAt?: string;
}

const LOCAL_MENUS_KEY = "zaykabox_saved_menus";

function toSelectedDish(raw: any): SelectedDish | null {
  if (!raw || raw.id === undefined || raw.id === null) return null;
  const id = Number(raw.id);
  const price = Number(raw.price);
  const quantity = Math.floor(Number(raw.quantity));
  if (!Number.isFinite(id) || !raw.name || !Number.isFinite(price) || price < 0) return null;
  return {
    id,
    name: String(raw.name),
    price,
    pricingUnit: String(raw.pricingUnit || "per-plate"),
    dietType: String(raw.dietType || "veg"),
    categoryName: String(raw.categoryName || "Menu"),
    quantity: Number.isFinite(quantity) && quantity > 0 ? quantity : 1,
  };
}

function normalizeSavedMenu(raw: any): SavedMenu | null {
  if (!raw || raw.id === undefined || raw.id === null) return null;
  const items = Array.isArray(raw.items)
    ? raw.items.map(toSelectedDish).filter((item: SelectedDish | null): item is SelectedDish => item !== null)
    : [];
  return {
    id: raw.id,
    name: String(raw.name || "Saved menu"),
    guestCount: Math.max(1, Number(raw.guestCount) || 10),
    occasion: raw.occasion ?? null,
    notes: raw.notes ?? null,
    items,
    savedAt: raw.savedAt || raw.updatedAt || raw.createdAt || new Date().toISOString(),
  };
}

function readLocalMenus(): SavedMenu[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(LOCAL_MENUS_KEY) || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.map(normalizeSavedMenu).filter((menu: SavedMenu | null): menu is SavedMenu => menu !== null);
  } catch {
    return [];
  }
}

function writeLocalMenus(menus: SavedMenu[]) {
  try {
    localStorage.setItem(LOCAL_MENUS_KEY, JSON.stringify(menus.slice(0, 20)));
  } catch {
    // Storage can be blocked in an embedded browser. The account copy is the
    // source of truth for signed-in customers.
  }
}

const MenuBuilder = () => {
  const { isAuthenticated, setShowLoginModal, setRedirectAfterLogin } = useCustomerAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [guestCount, setGuestCount] = useState(25);
  const [diet, setDiet] = useState("any");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<SelectedDish[]>([]);
  const [savedMenus, setSavedMenus] = useState<SavedMenu[]>(() => readLocalMenus());
  const [savingMenu, setSavingMenu] = useState(false);
  const [eventDate, setEventDate] = useState("");
  const [occasion, setOccasion] = useState("wedding");
  const [notes, setNotes] = useState("");

  const [aiOpen, setAiOpen] = useState(false);
  const [aiEventType, setAiEventType] = useState("wedding");
  const [aiBudget, setAiBudget] = useState("10000");
  const [aiDiet, setAiDiet] = useState<DietPreference>("mixed");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<any>(null);
  const [aiError, setAiError] = useState("");
  const [aiReference, setAiReference] = useState("");
  const [aiRetryable, setAiRetryable] = useState(false);

  const { data: categories = [], isLoading: categoriesLoading } = useQuery<any[]>({ queryKey: ["/api/public/menu-categories"] });
  const { data: items = [], isLoading: itemsLoading } = useQuery<any[]>({ queryKey: ["/api/public/menu-items"] });

  useEffect(() => {
    let cancelled = false;
    if (!isAuthenticated) return;
    (async () => {
      try {
        const token = await getFreshCustomerToken();
        const res = await fetch("/api/public/me/saved-menus", {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!res.ok) return;
        const rows = await res.json();
        if (cancelled || !Array.isArray(rows)) return;
        const serverMenus = rows
          .map(normalizeSavedMenu)
          .filter((menu: SavedMenu | null): menu is SavedMenu => menu !== null);
        setSavedMenus(serverMenus);
        writeLocalMenus(serverMenus);
      } catch {
        // Keep the browser copy when the account cannot be reached.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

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
    { guestCount }
  ), [selected, guestCount]);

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

  const saveMenu = async (menuName?: string) => {
    if (selected.length === 0) return;
    setSavingMenu(true);
    const payload = {
      name: menuName || `Menu for ${occasion} · ${guestCount} guests`,
      guestCount,
      occasion,
      notes,
      items: selected,
      aiMeta: aiResult
        ? {
            budget: aiResult.budget,
            guestCount: aiResult.guestCount,
            diet: aiResult.diet,
            budgetStatus: aiResult.budgetStatus,
            total: aiResult.pricing?.total ?? null,
          }
        : null,
    };

    const saveLocally = () => {
      const local: SavedMenu = {
        id: `local-${Date.now()}`,
        ...payload,
        items: selected,
        savedAt: new Date().toISOString(),
      };
      const next = [local, ...savedMenus].slice(0, 20);
      setSavedMenus(next);
      writeLocalMenus(next);
    };

    try {
      if (!isAuthenticated) {
        saveLocally();
        toast({ title: menuName ? "Menu duplicated" : "Menu saved", description: "Saved on this device. Sign in to keep it on your account." });
        return;
      }
      const token = await getFreshCustomerToken();
      const post = async () => {
        const res = await fetch("/api/public/me/saved-menus", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          const error = new Error(data.error || "Could not save your menu") as Error & { status?: number };
          error.status = res.status;
          throw error;
        }
        return data;
      };

      let data: any;
      try {
        data = await post();
      } catch (error: any) {
        // One retry covers a dropped connection or a cold server.
        if (!error?.status || error.status >= 500) {
          await new Promise((resolve) => setTimeout(resolve, 500));
          data = await post();
        } else {
          throw error;
        }
      }

      const saved = normalizeSavedMenu(data);
      if (saved) {
        const next = [saved, ...savedMenus.filter((m) => String(m.id) !== String(saved.id))].slice(0, 20);
        setSavedMenus(next);
        writeLocalMenus(next);
      }
      toast({
        title: menuName ? "Menu duplicated" : "Menu saved",
        description: `${selected.length} dishes saved to your account.`,
      });
    } catch (e: any) {
      saveLocally();
      if (e?.status === 401) {
        setRedirectAfterLogin("/menu-builder");
        setShowLoginModal(true);
        toast({
          title: "Sign in to save to your account",
          description: "We kept a copy on this device. Sign in and save again to sync it.",
        });
      } else {
        toast({
          title: "Saved on this device only",
          description: e?.message || "We could not reach your account, but the menu is kept in this browser.",
          variant: "destructive",
        });
      }
    } finally {
      setSavingMenu(false);
    }
  };

  const duplicateMenu = () => {
    if (selected.length === 0) return;
    void saveMenu(`Copy · ${occasion} · ${guestCount} guests`);
  };

  const loadMenu = (menu: SavedMenu) => {
    const items = (Array.isArray(menu.items) ? menu.items : [])
      .map((item) => toSelectedDish(item))
      .filter((item): item is SelectedDish => item !== null);
    if (items.length === 0) {
      toast({ title: "This saved menu has no dishes", variant: "destructive" });
      return;
    }
    setSelected(items);
    setGuestCount(menu.guestCount || 25);
    if (menu.occasion) setOccasion(menu.occasion);
    if (typeof menu.notes === "string") setNotes(menu.notes);
    toast({ title: "Saved menu loaded", description: `${items.length} dishes · ${menu.guestCount} guests` });
  };

  const deleteMenu = async (menu: SavedMenu) => {
    const next = savedMenus.filter((m) => String(m.id) !== String(menu.id));
    setSavedMenus(next);
    writeLocalMenus(next);
    if (isAuthenticated && typeof menu.id === "number") {
      try {
        const token = await getFreshCustomerToken();
        await fetch(`/api/public/me/saved-menus/${menu.id}`, {
          method: "DELETE",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
      } catch {
        // It is already gone from this browser; the account copy can be removed later.
      }
    }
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

  const requireAuth = () => {
    if (isAuthenticated) return true;
    setRedirectAfterLogin("/menu-builder");
    setShowLoginModal(true);
    return false;
  };

  const goToCheckout = () => {
    if (!requireAuth()) return;
    if (selected.length === 0) {
      toast({ title: "Select dishes first", variant: "destructive" });
      return;
    }
    try {
      sessionStorage.setItem(
        "zaykabox_menu_draft",
        JSON.stringify({
          items: selected,
          guestCount,
          eventDate,
          occasion,
          notes,
          aiMeta: aiResult
            ? { budget: aiResult.budget, diet: aiResult.diet, total: aiResult.pricing?.total ?? null }
            : null,
        })
      );
    } catch {
      toast({
        title: "Could not open checkout",
        description: "Your browser blocked local storage. Please allow storage and try again.",
        variant: "destructive",
      });
      return;
    }
    navigate("/checkout?menu=1");
  };

  const runAssistant = async () => {
    setAiLoading(true);
    setAiResult(null);
    setAiError("");
    setAiReference("");
    setAiRetryable(false);
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 25_000);
    try {
      const res = await fetch("/api/public/ai/menu-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          guestCount,
          budget: Number(aiBudget) || 0,
          eventType: aiEventType,
          dietaryPreference: aiDiet,
          diet: aiDiet === "mixed" ? "any" : aiDiet,
        }),
      });
      const contentType = res.headers.get("content-type") || "";
      const data = contentType.includes("application/json") ? await res.json().catch(() => null) : null;
      if (!res.ok) {
        const error = new Error(
          data?.error || `The assistant could not respond (${res.status}). Please try again in a moment.`
        ) as Error & { status?: number; reference?: string; retryable?: boolean; code?: string };
        error.status = res.status;
        error.reference = data?.reference || res.headers.get("x-request-id") || "";
        error.code = data?.code;
        error.retryable = data?.retryable ?? res.status >= 500;
        throw error;
      }
      if (!data || !Array.isArray(data.recommendedItems)) {
        throw new Error("The assistant returned an unexpected response. Please try again.");
      }
      setAiResult(data);
      if (Number(data.guestCount) > 0) setGuestCount(Number(data.guestCount));
    } catch (e: any) {
      const message =
        e?.name === "AbortError"
          ? "The assistant took too long to respond. Please try again."
          : e?.code === "ASSISTANT_DAILY_LIMIT"
            ? "You have reached today's limit for the menu assistant. Please try again tomorrow."
            : e?.message || "The assistant is unavailable right now. Please try again.";
      setAiError(message);
      setAiReference(e?.reference || "");
      setAiRetryable(e?.retryable === true && e?.code !== "ASSISTANT_DAILY_LIMIT");
      toast({ title: "Assistant error", description: message, variant: "destructive" });
    } finally {
      window.clearTimeout(timer);
      setAiLoading(false);
    }
  };

  const applyRecommendation = () => {
    if (!aiResult) return;
    const recommended: any[] = Array.isArray(aiResult.recommendedItems) ? aiResult.recommendedItems : [];
    if (recommended.length === 0) {
      toast({ title: "Nothing to add", description: "The assistant did not return any dishes.", variant: "destructive" });
      return;
    }
    const dishes = recommended
      .map((rec: any) => {
        const catalogueItem = items.find((i: any) => String(i.id) === String(rec.id));
        if (catalogueItem) {
          return toSelectedDish({
            id: catalogueItem.id,
            name: catalogueItem.name,
            price: catalogueItem.price,
            pricingUnit: catalogueItem.pricingUnit,
            dietType: catalogueItem.dietType,
            categoryName: categoryById.get(catalogueItem.categoryId)?.name || "Menu",
            quantity: Number(rec.quantity) || 1,
          });
        }
        return toSelectedDish(rec);
      })
      .filter((dish: SelectedDish | null): dish is SelectedDish => dish !== null);

    setSelected((prev) => {
      const seen = new Set(prev.map((s) => s.id));
      const next = [...prev];
      for (const dish of dishes) {
        if (seen.has(dish.id)) continue;
        seen.add(dish.id);
        next.push(dish);
      }
      return next;
    });
    const added = dishes.filter((dish) => !selected.some((s) => s.id === dish.id)).length;
    setAiOpen(false);
    toast({
      title: "Recommendation applied",
      description: `${added} dish${added === 1 ? "" : "es"} added. Review quantities before checkout.`,
    });
  };

  return (
    <main className="py-10 animate-fade-in">
      <div className="container max-w-7xl">
        <div className="flex items-end justify-between gap-4 flex-wrap mb-6">
          <div>
            <p className="text-xs uppercase tracking-widest text-primary font-bold">Custom menu builder</p>
            <h1 className="text-3xl md:text-4xl font-display font-bold">Build your perfect menu</h1>
            <p className="text-muted-foreground mt-1">Choose dishes, set guest count and see a live price. Book instantly with a 30% advance.</p>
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
                <div><Label>Budget (₹)</Label>
                  <Input type="number" min={1000} step={500} value={aiBudget} onChange={e => setAiBudget(e.target.value)} />
                  <p className="text-[11px] text-muted-foreground mt-1">Total for the whole event, not per dish.</p>
                </div>
                <div><Label>Dietary preference</Label>
                  <Select value={aiDiet} onValueChange={(value) => setAiDiet(value as DietPreference)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="veg">Veg</SelectItem>
                      <SelectItem value="nonveg">Non-Veg</SelectItem>
                      <SelectItem value="jain">Jain</SelectItem>
                      <SelectItem value="mixed">Both / Mixed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button onClick={runAssistant} disabled={aiLoading}>{aiLoading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Sparkles className="h-4 w-4 mr-2" />}Suggest a menu</Button>
              {aiError && (
                <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 space-y-2">
                  <p className="text-sm text-destructive flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
                    <span>{aiError}</span>
                  </p>
                  {aiReference && (
                    <p className="text-[11px] text-muted-foreground">
                      Reference: <span className="font-mono">{aiReference}</span>
                    </p>
                  )}
                  {aiRetryable && (
                    <Button size="sm" variant="outline" onClick={runAssistant} disabled={aiLoading}>
                      {aiLoading ? <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" /> : null}
                      Try again
                    </Button>
                  )}
                </div>
              )}
              {aiResult && (
                <div className="bg-background rounded-lg border p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <p className="text-sm font-medium">{aiResult.message}</p>
                    <Badge variant={aiResult.withinBudget ? "default" : "destructive"}>
                      {aiResult.budgetStatus === "not-set"
                        ? "Budget not set"
                        : aiResult.withinBudget
                          ? "Within budget"
                          : "Over budget"}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(aiResult.recommendedItems || []).map((r: any) => (
                      <Badge key={r.id} variant="outline">
                        {r.name} · ₹{Number(r.lineTotal || 0).toLocaleString("en-IN")}
                        {r.dietType ? ` · ${String(r.dietType).toLowerCase() === "nonveg" ? "non-veg" : r.dietType}` : ""}
                      </Badge>
                    ))}
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <p className="text-muted-foreground">Food</p>
                      <p className="font-medium">₹{Number(aiResult.pricing?.subtotal || 0).toLocaleString("en-IN")}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Service + GST</p>
                      <p className="font-medium">₹{Number((aiResult.pricing?.serviceCharge || 0) + (aiResult.pricing?.tax || 0)).toLocaleString("en-IN")}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Total · {aiResult.guestCount} guests</p>
                      <p className="font-semibold text-primary">₹{Number(aiResult.pricing?.total || 0).toLocaleString("en-IN")}</p>
                    </div>
                  </div>
                  {Array.isArray(aiResult.warnings) && aiResult.warnings.length > 0 && (
                    <ul className="text-xs text-muted-foreground space-y-1 list-disc pl-4">
                      {aiResult.warnings.map((warning: string, index: number) => <li key={index}>{warning}</li>)}
                    </ul>
                  )}
                  <p className="text-xs text-muted-foreground">{aiResult.disclaimer}</p>
                  <Button size="sm" onClick={applyRecommendation} disabled={(aiResult.recommendedItems || []).length === 0}>
                    Apply recommendation
                  </Button>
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

          <div className="space-y-4 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:overscroll-contain lg:pr-2">
            <Card>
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

                <div className="grid grid-cols-2 gap-2">
                  <div><Label className="text-xs">Event date</Label><Input type="date" value={eventDate} onChange={e => setEventDate(e.target.value)} /></div>
                  <div><Label className="text-xs">Occasion</Label>
                    <Select value={occasion} onValueChange={setOccasion}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>
                      {["wedding", "birthday", "corporate", "anniversary", "housewarming", "other"].map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}
                    </SelectContent></Select>
                  </div>
                </div>
                <div><Label className="text-xs">Notes for the team</Label><Textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Jain options, allergies, venue notes..." rows={2} /></div>

                <Button className="w-full" onClick={goToCheckout} disabled={selected.length === 0}>
                  <ShoppingBag className="h-4 w-4 mr-2" /> Proceed to checkout
                </Button>
                <div className="grid grid-cols-3 gap-2">
                  <Button variant="outline" size="sm" onClick={() => void saveMenu()} disabled={selected.length === 0 || savingMenu}>
                    {savingMenu ? <Loader2 className="h-3 w-3 mr-1 animate-spin" /> : <Save className="h-3 w-3 mr-1" />}Save
                  </Button>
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
                  {savedMenus.map((m) => (
                    <div key={m.id} className="flex items-center gap-1">
                      <button onClick={() => loadMenu(m)} className="flex-1 min-w-0 text-left text-sm p-2 rounded-lg border hover:bg-muted/50">
                        <p className="font-medium truncate">{m.name}</p>
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <IndianRupee className="h-3 w-3" />{m.guestCount} guests · {m.items.length} dishes
                        </p>
                      </button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
                        aria-label={`Delete ${m.name}`}
                        onClick={() => void deleteMenu(m)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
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
