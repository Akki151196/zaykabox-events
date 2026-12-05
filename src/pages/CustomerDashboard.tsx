import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCustomerAuth } from "@/contexts/CustomerAuthContext";
import { useToast } from "@/hooks/use-toast";
import { customerRequest } from "@/lib/customerApi";
import OrderLiveTracking from "@/components/customer/OrderLiveTracking";
import {
  User, MapPin, ShoppingBag, ChefHat, FileText, Wallet, Star, Bell, LifeBuoy,
  Loader2, Plus, Pencil, Trash2, Check, Calendar, Users,
  Truck, Store, Clock, AlertTriangle, ArrowRight, Tag, RefreshCw,
} from "lucide-react";

type Address = { id: number; label?: string; line1?: string; line2?: string; city?: string; pincode?: string; isDefault?: boolean };
type OrderItem = { id?: number; name?: string; category?: string };
type Order = { id: number; occasion?: string; eventDate?: string; guestCount?: number; totalAmount?: number; status?: string; trackingStatus?: string; packageMenuItems?: OrderItem[]; customMenuItems?: (string | OrderItem)[]; selectedAddOns?: (string | OrderItem)[] };
type Tasting = { id: number; eventType?: string; status?: string; tastingDate?: string; guestCount?: number; deliveryMode?: string; address?: string; selectedDishes?: { id?: number; name?: string }[]; tastingFee?: number; paymentStatus?: string; rating?: number };
type QuotationItem = { id?: number; name?: string };
type Quotation = { id: number; occasion?: string; guestCount?: number; eventDate?: string; validUntil?: string; total?: number; status?: string; items?: QuotationItem[]; advanceAmount?: number; discount?: number };
type Credit = { id: number; amount?: number; status?: string; expiresAt?: string; usedOrderId?: number };
type Refund = { id: number; amount?: number; refundType?: string; status?: string; reason?: string; providerRef?: string };
type Review = { id: number; rating?: number; comment?: string; status?: string; createdAt?: string; orderId?: number };
type DishReview = { id: number; dishName?: string; rating?: number; status?: string; createdAt?: string; orderId?: number };
type Notification = { id: number; title?: string; message?: string; isRead?: boolean; createdAt?: string; channel?: string };
type Ticket = { id: number; subject?: string; message?: string; status?: string; createdAt?: string; priority?: string };
type Coupon = { id: number; code?: string; description?: string; discountType?: string; discountValue?: number };
type CustomerOverview = {
  addresses?: Address[];
  orders?: Order[];
  tastings?: Tasting[];
  quotations?: Quotation[];
  credits?: Credit[];
  refunds?: Refund[];
  reviews?: Review[];
  dishReviews?: DishReview[];
  notifications?: Notification[];
  tickets?: Ticket[];
  supportTickets?: Ticket[];
  coupons?: Coupon[];
};

const statusColor = (status: string) => {
  const map: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-800",
    requested: "bg-yellow-100 text-yellow-800",
    confirmed: "bg-blue-100 text-blue-800",
    approved: "bg-blue-100 text-blue-800",
    sent: "bg-indigo-100 text-indigo-800",
    accepted: "bg-teal-100 text-teal-800",
    preparing: "bg-orange-100 text-orange-800",
    completed: "bg-green-100 text-green-800",
    delivered: "bg-green-100 text-green-800",
    active: "bg-green-100 text-green-800",
    paid: "bg-green-100 text-green-800",
    expired: "bg-muted text-muted-foreground",
    rejected: "bg-red-100 text-red-800",
    cancelled: "bg-red-100 text-red-800",
    open: "bg-blue-100 text-blue-800",
    resolved: "bg-green-100 text-green-800",
    closed: "bg-muted text-muted-foreground",
  };
  return map[status] || "bg-muted text-muted-foreground";
};

const inr = (n: number) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
const fmtDate = (d: string) => {
  if (!d) return "—";
  const dt = new Date(d);
  if (isNaN(dt.getTime())) return d;
  return dt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};

const emptyAddress = { label: "Home", line1: "", line2: "", city: "Mumbai", pincode: "", isDefault: false };

const orderDishes = (order: Order): { name: string; category?: string }[] => {
  const raw = [
    ...(Array.isArray(order?.packageMenuItems) ? order.packageMenuItems : []),
    ...(Array.isArray(order?.customMenuItems) ? order.customMenuItems : []),
    ...(Array.isArray(order?.selectedAddOns) ? order.selectedAddOns : []),
  ];
  const seen = new Set<string>();
  const dishes: { name: string; category?: string }[] = [];
  for (const item of raw) {
    const name = typeof item === "string" ? item : item?.name;
    if (!name || seen.has(name)) continue;
    seen.add(name);
    dishes.push({ name, category: item?.category ? String(item.category) : undefined });
  }
  return dishes;
};

const CustomerDashboard = () => {
  const { customer, isAuthenticated, setShowLoginModal, setRedirectAfterLogin } = useCustomerAuth();
  const { toast } = useToast();

  const [data, setData] = useState<CustomerOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("overview");

  const [addressDialog, setAddressDialog] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [addressForm, setAddressForm] = useState<Address>(emptyAddress as Address);
  const [savingAddress, setSavingAddress] = useState(false);

  const [reviewDialog, setReviewDialog] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, foodRating: 5, serviceRating: 5, comment: "", orderId: "" });
  const [savingReview, setSavingReview] = useState(false);

  const [dishOrder, setDishOrder] = useState<Order | null>(null);
  const [dishRatings, setDishRatings] = useState<Record<string, { rating: number; comment: string }>>({});
  const [savingDishes, setSavingDishes] = useState(false);

  const [ticketDialog, setTicketDialog] = useState(false);
  const [ticketForm, setTicketForm] = useState({ subject: "", message: "", priority: "normal" });
  const [savingTicket, setSavingTicket] = useState(false);

  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError("");
    try {
      setData(await customerRequest("GET", "/api/public/me/overview"));
    } catch (e: { message?: string }) {
      setError(e.message || "Could not load your account");
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      setShowLoginModal(true);
      setRedirectAfterLogin("/account");
      setLoading(false);
      return;
    }
    let cancelled = false;
    const refresh = () => { if (!cancelled) void load(true); };
    void load();
    // Poll so admin status/tracking changes show up without a hard refresh.
    const timer = window.setInterval(refresh, 15000);
    const onVisible = () => { if (document.visibilityState === "visible") refresh(); };
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [isAuthenticated, load, setShowLoginModal, setRedirectAfterLogin]);

  const counts = useMemo(() => {
    if (!data) return { orders: 0, tastings: 0, quotations: 0, credit: 0, unread: 0 };
    return {
      orders: (data.orders || []).length,
      tastings: (data.tastings || []).length,
      quotations: (data.quotations || []).length,
      credit: (data.credits || []).filter((c: Credit) => c.status === "active").reduce((s: number, c: Credit) => s + Number(c.amount || 0), 0),
      unread: (data.notifications || []).filter((n: Notification) => !n.isRead).length,
    };
  }, [data]);

  const openAddress = (address?: Address) => {
    setEditingAddress(address || null);
    setAddressForm(address ? {
      label: address.label || "Home", line1: address.line1 || "", line2: address.line2 || "",
      city: address.city || "Mumbai", pincode: address.pincode || "", isDefault: !!address.isDefault,
    } : emptyAddress);
    setAddressDialog(true);
  };

  const saveAddress = async () => {
    if (!addressForm.line1.trim()) { toast({ title: "Address line 1 is required", variant: "destructive" }); return; }
    setSavingAddress(true);
    try {
      if (editingAddress) {
        await customerRequest("PATCH", `/api/public/me/addresses/${editingAddress.id}`, addressForm);
      } else {
        await customerRequest("POST", "/api/public/me/addresses", addressForm);
      }
      toast({ title: editingAddress ? "Address updated" : "Address added" });
      setAddressDialog(false);
      await load();
    } catch (e: { message?: string }) {
      toast({ title: "Could not save address", description: e.message, variant: "destructive" });
    } finally {
      setSavingAddress(false);
    }
  };

  const deleteAddress = async (address: Address) => {
    if (!confirm("Delete this address?")) return;
    try {
      await customerRequest("DELETE", `/api/public/me/addresses/${address.id}`);
      toast({ title: "Address deleted" });
      await load();
    } catch (e: { message?: string }) {
      toast({ title: "Could not delete address", description: e.message, variant: "destructive" });
    }
  };

  const payTasting = async (tasting: Tasting) => {
    setBusyId(`tasting-${tasting.id}`);
    try {
      await customerRequest("POST", `/api/public/tastings/${tasting.id}/mock-pay`);
      toast({ title: "Tasting payment received" });
      await load();
    } catch (e: { message?: string }) {
      toast({ title: "Payment failed", description: e.message, variant: "destructive" });
    } finally {
      setBusyId(null);
    }
  };

  const acceptQuotation = async (q: Quotation) => {
    setBusyId(`quote-${q.id}`);
    try {
      await customerRequest("POST", `/api/public/quotations/${q.id}/accept`);
      toast({ title: "Quotation accepted", description: "Our team will contact you to confirm the booking." });
      await load();
    } catch (e: { message?: string }) {
      toast({ title: "Could not accept quotation", description: e.message, variant: "destructive" });
    } finally {
      setBusyId(null);
    }
  };

  const markRead = async (n: Notification) => {
    if (n.isRead) return;
    try {
      await customerRequest("PATCH", `/api/public/me/notifications/${n.id}/read`);
      setData((prev) => prev ? ({ ...prev, notifications: (prev.notifications || []).map((x: Notification) => x.id === n.id ? { ...x, isRead: true } : x) }) : prev);
    } catch (e: { message?: string }) {
      toast({ title: "Could not update notification", description: e.message, variant: "destructive" });
    }
  };

  const submitReview = async () => {
    setSavingReview(true);
    try {
      await customerRequest("POST", "/api/public/reviews", {
        ...reviewForm,
        orderId: reviewForm.orderId ? Number(reviewForm.orderId) : null,
      });
      toast({ title: "Review submitted", description: "It will appear once approved by our team." });
      setReviewDialog(false);
      setReviewForm({ rating: 5, foodRating: 5, serviceRating: 5, comment: "", orderId: "" });
      await load();
    } catch (e: { message?: string }) {
      toast({ title: "Could not submit review", description: e.message, variant: "destructive" });
    } finally {
      setSavingReview(false);
    }
  };

  const openDishReview = (order: Order) => {
    const next: Record<string, { rating: number; comment: string }> = {};
    for (const dish of orderDishes(order)) next[dish.name] = { rating: 5, comment: "" };
    setDishRatings(next);
    setDishOrder(order);
  };

  const submitDishReviews = async () => {
    if (!dishOrder) return;
    const existing = (data?.dishReviews || []).filter((r: DishReview) => r.orderId === dishOrder.id);
    const pending = orderDishes(dishOrder).filter(
      (d) => !existing.some((r) => r.dishName === d.name)
    );
    if (pending.length === 0) {
      setDishOrder(null);
      return;
    }
    setSavingDishes(true);
    try {
      await Promise.all(
        pending.map((dish) =>
          customerRequest("POST", "/api/public/dish-reviews", {
            orderId: dishOrder.id,
            dishName: dish.name,
            dishCategory: dish.category,
            rating: dishRatings[dish.name]?.rating || 5,
            comment: dishRatings[dish.name]?.comment || "",
          })
        )
      );
      toast({ title: "Dish reviews submitted", description: "They will appear once approved by our team." });
      setDishOrder(null);
      await load();
    } catch (e: { message?: string }) {
      toast({ title: "Could not submit dish reviews", description: e.message, variant: "destructive" });
    } finally {
      setSavingDishes(false);
    }
  };

  const submitTicket = async () => {
    if (!ticketForm.subject.trim() || !ticketForm.message.trim()) {
      toast({ title: "Subject and message are required", variant: "destructive" });
      return;
    }
    setSavingTicket(true);
    try {
      await customerRequest("POST", "/api/public/support-tickets", ticketForm);
      toast({ title: "Support ticket created" });
      setTicketDialog(false);
      setTicketForm({ subject: "", message: "", priority: "normal" });
      await load();
    } catch (e: { message?: string }) {
      toast({ title: "Could not create ticket", description: e.message, variant: "destructive" });
    } finally {
      setSavingTicket(false);
    }
  };

  if (loading) {
    return <main className="py-24 text-center text-muted-foreground"><Loader2 className="h-6 w-6 animate-spin inline mr-2" />Loading your account...</main>;
  }

  if (!isAuthenticated || !data) {
    return (
      <main className="py-24 text-center">
        <User className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
        <p className="text-muted-foreground mb-4">{error || "Please log in to view your account."}</p>
        <Button onClick={() => { setRedirectAfterLogin("/account"); setShowLoginModal(true); }}>Log in</Button>
      </main>
    );
  }

  const addresses = data.addresses || [];
  const orders = data.orders || [];
  const activeOrders = orders.filter(
    (o) => !["delivered", "completed", "cancelled"].includes(o.status) && o.trackingStatus !== "delivered"
  );
  const tastings = data.tastings || [];
  const quotations = data.quotations || [];
  const credits = data.credits || [];
  const refunds = data.refunds || [];
  const reviews = data.reviews || [];
  const dishReviews = data.dishReviews || [];
  const notifications = data.notifications || [];
  const tickets = data.tickets || data.supportTickets || [];
  const coupons = data.coupons || [];

  return (
    <main className="py-10 animate-fade-in">
      <div className="container max-w-6xl">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs uppercase tracking-widest text-primary font-bold">My account</p>
            <h1 className="text-3xl font-display font-bold">Hi {customer?.name || "there"}</h1>
            <p className="text-muted-foreground text-sm">
              {[customer?.phone, customer?.email].filter(Boolean).join(" · ") || "Add your contact details"}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => void load()}><RefreshCw className="h-4 w-4 mr-1" /> Refresh</Button>
            <Link to="/menu-builder"><Button size="sm"><ShoppingBag className="h-4 w-4 mr-1" /> Build a menu</Button></Link>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
          {[
            { label: "Orders", value: counts.orders, icon: ShoppingBag, tab: "bookings" },
            { label: "Tastings", value: counts.tastings, icon: ChefHat, tab: "bookings" },
            { label: "Quotations", value: counts.quotations, icon: FileText, tab: "bookings" },
            { label: "Active credit", value: inr(counts.credit), icon: Wallet, tab: "money" },
            { label: "Unread", value: counts.unread, icon: Bell, tab: "notifications" },
          ].map(s => (
            <Card key={s.label} className="cursor-pointer hover:border-primary/40" onClick={() => setTab(s.tab)}>
              <CardContent className="p-4">
                <s.icon className="h-4 w-4 text-primary mb-2" />
                <p className="text-lg font-bold">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="flex flex-wrap h-auto justify-start gap-1 mb-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="bookings">Bookings</TabsTrigger>
            <TabsTrigger value="money">Credits &amp; refunds</TabsTrigger>
            <TabsTrigger value="addresses">Addresses</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
            <TabsTrigger value="notifications">Notifications {counts.unread > 0 && <Badge className="ml-1 h-5 px-1.5">{counts.unread}</Badge>}</TabsTrigger>
            <TabsTrigger value="support">Support</TabsTrigger>
            <TabsTrigger value="profile">Profile</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            {activeOrders.length > 0 && (
              <Card className="border-primary/30">
                <CardHeader><CardTitle className="text-lg flex items-center gap-2"><Truck className="h-4 w-4" /> Live order status</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  {activeOrders.slice(0, 2).map((o) => (
                    <div key={o.id}>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium">Order #{o.id} · {fmtDate(o.eventDate)}</span>
                        <Link to={`/track-order?id=${o.id}`} className="text-xs text-primary font-medium flex items-center gap-1">
                          Full tracking <ArrowRight className="h-3 w-3" />
                        </Link>
                      </div>
                      <OrderLiveTracking orderId={o.id} />
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader><CardTitle className="text-lg flex items-center gap-2"><Tag className="h-4 w-4" /> Active offers</CardTitle></CardHeader>
                <CardContent className="space-y-2">
                  {coupons.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No active offers right now.</p>
                  ) : coupons.slice(0, 4).map((c) => (
                    <div key={c.id} className="flex items-center justify-between gap-2 rounded-lg border p-2.5">
                      <div>
                        <p className="font-mono font-semibold text-sm">{c.code}</p>
                        <p className="text-xs text-muted-foreground">{c.description || (c.discountType === "percent" ? `${c.discountValue}% off` : `${inr(c.discountValue)} off`)}</p>
                      </div>
                      <Badge variant="outline">{c.discountType === "percent" ? `${c.discountValue}%` : inr(c.discountValue)}</Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle className="text-lg flex items-center gap-2"><Clock className="h-4 w-4" /> Next up</CardTitle></CardHeader>
                <CardContent className="space-y-2 text-sm">
                  {orders.length === 0 && tastings.length === 0 ? (
                    <p className="text-muted-foreground">Nothing scheduled yet. Build a menu or book a tasting to get started.</p>
                  ) : (
                    <>
                      {orders.slice(0, 2).map((o) => (
                        <div key={o.id} className="flex items-center justify-between gap-2">
                          <span className="truncate">Order #{o.id} · {fmtDate(o.eventDate)}</span>
                          <Badge className={statusColor(o.status)}>{o.status}</Badge>
                        </div>
                      ))}
                      {tastings.slice(0, 2).map((t) => (
                        <div key={t.id} className="flex items-center justify-between gap-2">
                          <span className="truncate">Tasting · {fmtDate(t.tastingDate)}</span>
                          <Badge className={statusColor(t.status)}>{String(t.status).replace("_", " ")}</Badge>
                        </div>
                      ))}
                    </>
                  )}
                  <div className="pt-2 flex gap-2">
                    <Link to="/menu-builder"><Button size="sm" variant="outline">Menu builder</Button></Link>
                    <Link to="/tasting"><Button size="sm" variant="outline">Book tasting</Button></Link>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="bookings" className="space-y-6">
            <section>
              <h2 className="font-display font-bold text-xl mb-3 flex items-center gap-2"><ShoppingBag className="h-5 w-5" /> Orders</h2>
              {orders.length === 0 ? <Empty text="No orders yet." /> : (
                <div className="space-y-2">
                  {orders.map((o) => (
                    <Card key={o.id}><CardContent className="p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="font-medium">Order #{o.id} · <span className="capitalize">{o.occasion || "event"}</span></p>
                          <p className="text-sm text-muted-foreground flex items-center gap-3">
                            <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{fmtDate(o.eventDate)}</span>
                            <span className="flex items-center gap-1"><Users className="h-3 w-3" />{o.guestCount}</span>
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold">{inr(o.totalAmount)}</span>
                          <Badge className={statusColor(o.status)}>{o.status}</Badge>
                          <Link to={`/track-order?id=${o.id}`}><Button size="sm" variant="outline">Track <ArrowRight className="h-3 w-3 ml-1" /></Button></Link>
                          {(["delivered", "completed"].includes(o.status) || o.trackingStatus === "delivered") && orderDishes(o).length > 0 && (
                            <Button size="sm" onClick={() => openDishReview(o)}>
                              <Star className="h-3 w-3 mr-1" /> Rate dishes
                            </Button>
                          )}
                        </div>
                      </div>
                      {!["delivered", "completed", "cancelled"].includes(o.status) && o.trackingStatus !== "delivered" && (
                        <OrderLiveTracking orderId={o.id} />
                      )}
                    </CardContent></Card>
                  ))}
                </div>
              )}
            </section>

            <section>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-display font-bold text-xl flex items-center gap-2"><ChefHat className="h-5 w-5" /> Tastings</h2>
                <Link to="/tasting"><Button size="sm" variant="outline"><Plus className="h-3 w-3 mr-1" /> New tasting</Button></Link>
              </div>
              {tastings.length === 0 ? <Empty text="No tasting bookings yet." /> : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {tastings.map((t) => (
                    <Card key={t.id}><CardContent className="p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="font-medium capitalize">{t.eventType} tasting</p>
                        <Badge className={statusColor(t.status)}>{String(t.status).replace("_", " ")}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground flex items-center gap-1"><Calendar className="h-3 w-3" />{fmtDate(t.tastingDate)} · {t.guestCount} guests</p>
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        {t.deliveryMode === "delivery" ? <Truck className="h-3 w-3" /> : <Store className="h-3 w-3" />}
                        {t.deliveryMode === "delivery" ? t.address : "Pickup"}
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {(t.selectedDishes || []).map((d) => <Badge key={d.id} variant="outline" className="text-xs">{d.name}</Badge>)}
                      </div>
                      <div className="flex items-center justify-between border-t pt-2">
                        <span className="text-sm">{inr(t.tastingFee)} · {t.paymentStatus}</span>
                        {t.paymentStatus !== "paid" && (
                          <Button size="sm" onClick={() => payTasting(t)} disabled={busyId === `tasting-${t.id}`}>
                            {busyId === `tasting-${t.id}` ? <Loader2 className="h-3 w-3 animate-spin" /> : "Pay now"}
                          </Button>
                        )}
                        {t.paymentStatus === "paid" && t.status === "feedback_received" && (
                          <Badge variant="outline" className="text-xs"><Star className="h-3 w-3 mr-1" />{t.rating}/5</Badge>
                        )}
                      </div>
                    </CardContent></Card>
                  ))}
                </div>
              )}
            </section>

            <section>
              <h2 className="font-display font-bold text-xl mb-3 flex items-center gap-2"><FileText className="h-5 w-5" /> Quotations</h2>
              {quotations.length === 0 ? <Empty text="No quotation requests yet." /> : (
                <div className="space-y-2">
                  {quotations.map((q) => (
                    <Card key={q.id}><CardContent className="p-4 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-medium">Quote #{q.id} · <span className="capitalize">{q.occasion || "event"}</span></p>
                          <p className="text-sm text-muted-foreground">{q.guestCount} guests · event {fmtDate(q.eventDate)} · valid till {fmtDate(q.validUntil)}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">{inr(q.total)}</span>
                          <Badge className={statusColor(q.status)}>{q.status}</Badge>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {(q.items || []).slice(0, 6).map((it) => <Badge key={it.id} variant="outline" className="text-xs">{it.name}</Badge>)}
                        {(q.items || []).length > 6 && <Badge variant="outline" className="text-xs">+{(q.items || []).length - 6}</Badge>}
                      </div>
                      <div className="flex items-center justify-between border-t pt-2 text-sm">
                        <span className="text-muted-foreground">Advance {inr(q.advanceAmount)}{q.discount > 0 ? ` · discount ${inr(q.discount)}` : ""}</span>
                        {["approved", "sent"].includes(q.status) ? (
                          <Button size="sm" onClick={() => acceptQuotation(q)} disabled={busyId === `quote-${q.id}`}>
                            {busyId === `quote-${q.id}` ? <Loader2 className="h-3 w-3 animate-spin" /> : <><Check className="h-3 w-3 mr-1" /> Accept</>}
                          </Button>
                        ) : (
                          <span className="text-xs text-muted-foreground">Awaiting team review</span>
                        )}
                      </div>
                    </CardContent></Card>
                  ))}
                </div>
              )}
            </section>
          </TabsContent>

          <TabsContent value="money" className="space-y-6">
            <section>
              <h2 className="font-display font-bold text-xl mb-3 flex items-center gap-2"><Wallet className="h-5 w-5" /> Tasting credits</h2>
              {credits.length === 0 ? <Empty text="No tasting credits yet. Credits activate after a confirmed booking and verified advance payment." /> : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {credits.map((c) => (
                    <Card key={c.id}><CardContent className="p-4 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-lg font-bold">{inr(c.amount)}</p>
                        <p className="text-xs text-muted-foreground">Expires {fmtDate(c.expiresAt)}{c.usedOrderId ? ` · used on order #${c.usedOrderId}` : ""}</p>
                      </div>
                      <Badge className={statusColor(c.status)}>{c.status}</Badge>
                    </CardContent></Card>
                  ))}
                </div>
              )}
            </section>
            <section>
              <h2 className="font-display font-bold text-xl mb-3 flex items-center gap-2"><RefreshCw className="h-5 w-5" /> Refunds</h2>
              {refunds.length === 0 ? <Empty text="No refunds." /> : (
                <div className="space-y-2">
                  {refunds.map((r) => (
                    <Card key={r.id}><CardContent className="p-4 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-medium">{inr(r.amount)} · <span className="capitalize">{r.refundType}</span></p>
                        <p className="text-xs text-muted-foreground">{r.reason || "Refund request"}{r.providerRef ? ` · ref ${r.providerRef}` : ""}</p>
                      </div>
                      <Badge className={statusColor(r.status)}>{r.status}</Badge>
                    </CardContent></Card>
                  ))}
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-2 flex gap-1"><AlertTriangle className="h-3 w-3 mt-0.5 shrink-0" /> A refund is only marked completed after the payment provider confirms it.</p>
            </section>
          </TabsContent>

          <TabsContent value="addresses" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-xl flex items-center gap-2"><MapPin className="h-5 w-5" /> Saved addresses</h2>
              <Button size="sm" onClick={() => openAddress()}><Plus className="h-3 w-3 mr-1" /> Add address</Button>
            </div>
            {addresses.length === 0 ? <Empty text="No saved addresses yet." /> : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {addresses.map((a) => (
                  <Card key={a.id}><CardContent className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-medium flex items-center gap-2">{a.label} {a.isDefault && <Badge variant="outline" className="text-xs">Default</Badge>}</p>
                        <p className="text-sm text-muted-foreground mt-1">{a.line1}{a.line2 ? `, ${a.line2}` : ""}</p>
                        <p className="text-sm text-muted-foreground">{a.city} {a.pincode}</p>
                      </div>
                      <div className="flex gap-1">
                        <Button size="icon" variant="ghost" onClick={() => openAddress(a)} aria-label="Edit address"><Pencil className="h-4 w-4" /></Button>
                        <Button size="icon" variant="ghost" onClick={() => deleteAddress(a)} aria-label="Delete address"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                      </div>
                    </div>
                  </CardContent></Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="reviews" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-xl flex items-center gap-2"><Star className="h-5 w-5" /> My reviews</h2>
              <Button size="sm" onClick={() => setReviewDialog(true)}><Plus className="h-3 w-3 mr-1" /> Write a review</Button>
            </div>
            {reviews.length === 0 ? <Empty text="You have not written any reviews yet." /> : (
              <div className="space-y-2">
                {reviews.map((r) => (
                  <Card key={r.id}><CardContent className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1">{[1, 2, 3, 4, 5].map(n => <Star key={n} className={`h-4 w-4 ${n <= r.rating ? "fill-primary text-primary" : "text-muted-foreground"}`} />)}</div>
                      <Badge className={statusColor(r.status)}>{r.status}</Badge>
                    </div>
                    <p className="text-sm mt-2">{r.comment}</p>
                    <p className="text-xs text-muted-foreground mt-1">{fmtDate(r.createdAt)}{r.orderId ? ` · order #${r.orderId}` : ""}</p>
                  </CardContent></Card>
                ))}
              </div>
            )}

            <section className="pt-4">
              <h3 className="font-display font-bold text-lg mb-3 flex items-center gap-2"><ChefHat className="h-4 w-4" /> Dish reviews</h3>
              {dishReviews.length === 0 ? (
                <Empty text="No dish reviews yet. Rate the dishes from a delivered order." />
              ) : (
                <div className="space-y-2">
                  {dishReviews.map((r) => (
                    <Card key={`dish-${r.id}`}><CardContent className="p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{r.dishName}</Badge>
                          <div className="flex items-center gap-0.5">{[1, 2, 3, 4, 5].map(n => <Star key={n} className={`h-3.5 w-3.5 ${n <= r.rating ? "fill-primary text-primary" : "text-muted-foreground"}`} />)}</div>
                        </div>
                        <Badge className={statusColor(r.status)}>{r.status}</Badge>
                      </div>
                      {r.comment && <p className="text-sm mt-2">{r.comment}</p>}
                      <p className="text-xs text-muted-foreground mt-1">{fmtDate(r.createdAt)}{r.orderId ? ` · order #${r.orderId}` : ""}</p>
                    </CardContent></Card>
                  ))}
                </div>
              )}
            </section>
          </TabsContent>

          <TabsContent value="notifications" className="space-y-2">
            {notifications.length === 0 ? <Empty text="No notifications." /> : notifications.map((n) => (
              <Card key={n.id} className={n.isRead ? "" : "border-primary/40 bg-primary/5"}>
                <CardContent className="p-4 flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{n.title}</p>
                    <p className="text-sm text-muted-foreground">{n.message}</p>
                    <p className="text-xs text-muted-foreground mt-1">{fmtDate(n.createdAt)} · {n.channel}</p>
                  </div>
                  {!n.isRead && <Button size="sm" variant="outline" onClick={() => markRead(n)}>Mark read</Button>}
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="support" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-xl flex items-center gap-2"><LifeBuoy className="h-5 w-5" /> Support tickets</h2>
              <Button size="sm" onClick={() => setTicketDialog(true)}><Plus className="h-3 w-3 mr-1" /> New ticket</Button>
            </div>
            {tickets.length === 0 ? <Empty text="No support tickets. Need help? Raise one above." /> : (
              <div className="space-y-2">
                {tickets.map((t) => (
                  <Card key={t.id}><CardContent className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium">{t.subject}</p>
                      <Badge className={statusColor(t.status)}>{t.status}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{t.message}</p>
                    <p className="text-xs text-muted-foreground mt-1">{fmtDate(t.createdAt)} · {t.priority} priority</p>
                  </CardContent></Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="profile">
            <Card className="max-w-xl">
              <CardHeader><CardTitle className="text-lg flex items-center gap-2"><User className="h-5 w-5" /> Profile</CardTitle></CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex justify-between border-b pb-2"><span className="text-muted-foreground">Name</span><span className="font-medium">{customer?.name || "—"}</span></div>
                <div className="flex justify-between border-b pb-2"><span className="text-muted-foreground">Phone</span><span className="font-medium">{customer?.phone || "Not added"}</span></div>
                <div className="flex justify-between border-b pb-2"><span className="text-muted-foreground">Email</span><span className="font-medium">{customer?.email || "Not added"}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Loyalty</span><Link to="/account" className="text-primary font-medium">View offers</Link></div>
                <p className="text-xs text-muted-foreground pt-2">You sign in with your email address. Contact support to update your registered phone number.</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={addressDialog} onOpenChange={setAddressDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingAddress ? "Edit address" : "Add address"}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div><Label>Label</Label><Input value={addressForm.label} onChange={e => setAddressForm({ ...addressForm, label: e.target.value })} placeholder="Home / Office" /></div>
              <div><Label>Pincode</Label><Input value={addressForm.pincode} onChange={e => setAddressForm({ ...addressForm, pincode: e.target.value })} /></div>
            </div>
            <div><Label>Address line 1</Label><Input value={addressForm.line1} onChange={e => setAddressForm({ ...addressForm, line1: e.target.value })} /></div>
            <div><Label>Address line 2</Label><Input value={addressForm.line2} onChange={e => setAddressForm({ ...addressForm, line2: e.target.value })} /></div>
            <div><Label>City</Label><Input value={addressForm.city} onChange={e => setAddressForm({ ...addressForm, city: e.target.value })} /></div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={addressForm.isDefault} onChange={e => setAddressForm({ ...addressForm, isDefault: e.target.checked })} />
              Set as default address
            </label>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddressDialog(false)}>Cancel</Button>
            <Button onClick={saveAddress} disabled={savingAddress}>{savingAddress ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={reviewDialog} onOpenChange={setReviewDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>Write a review</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Order (optional)</Label>
              <Select value={reviewForm.orderId || "none"} onValueChange={v => setReviewForm({ ...reviewForm, orderId: v === "none" ? "" : v })}>
                <SelectTrigger><SelectValue placeholder="Select an order" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No specific order</SelectItem>
                  {orders.map((o) => <SelectItem key={o.id} value={String(o.id)}>Order #{o.id} · {fmtDate(o.eventDate)}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div><Label className="text-xs">Overall</Label><Input type="number" min={1} max={5} value={reviewForm.rating} onChange={e => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })} /></div>
              <div><Label className="text-xs">Food</Label><Input type="number" min={1} max={5} value={reviewForm.foodRating} onChange={e => setReviewForm({ ...reviewForm, foodRating: Number(e.target.value) })} /></div>
              <div><Label className="text-xs">Service</Label><Input type="number" min={1} max={5} value={reviewForm.serviceRating} onChange={e => setReviewForm({ ...reviewForm, serviceRating: Number(e.target.value) })} /></div>
            </div>
            <div><Label>Comment</Label><Textarea rows={3} value={reviewForm.comment} onChange={e => setReviewForm({ ...reviewForm, comment: e.target.value })} placeholder="Tell us about the food and service" /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReviewDialog(false)}>Cancel</Button>
            <Button onClick={submitReview} disabled={savingReview}>{savingReview ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}Submit</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!dishOrder} onOpenChange={(v) => { if (!v) setDishOrder(null); }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Rate dishes · Order #{dishOrder?.id}</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">Tap the stars for each dish. Reviews appear once approved by our team.</p>
          <div className="space-y-3">
            {dishOrder && orderDishes(dishOrder).map((dish) => {
              const prior = (data?.dishReviews || []).find(
                (r) => r.orderId === dishOrder.id && r.dishName === dish.name
              );
              const value = dishRatings[dish.name] || { rating: 5, comment: "" };
              return (
                <div key={dish.name} className="rounded-lg border p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-sm">{dish.name}</span>
                    {dish.category && <Badge variant="outline" className="text-xs">{dish.category}</Badge>}
                  </div>
                  {prior ? (
                    <p className="text-xs text-muted-foreground mt-1">
                      Already rated {prior.rating}/5 · {prior.status}
                    </p>
                  ) : (
                    <>
                      <div className="flex gap-1 mt-2">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => setDishRatings((prev) => ({ ...prev, [dish.name]: { ...value, rating: n } }))}
                            aria-label={`${n} star${n === 1 ? "" : "s"} for ${dish.name}`}
                          >
                            <Star className={`h-5 w-5 ${n <= value.rating ? "fill-primary text-primary" : "text-muted-foreground"}`} />
                          </button>
                        ))}
                      </div>
                      <Input
                        className="mt-2"
                        placeholder="Optional note about this dish"
                        value={value.comment}
                        onChange={(e) => setDishRatings((prev) => ({ ...prev, [dish.name]: { ...value, comment: e.target.value } }))}
                      />
                    </>
                  )}
                </div>
              );
            })}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDishOrder(null)}>Cancel</Button>
            <Button onClick={submitDishReviews} disabled={savingDishes}>
              {savingDishes ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}Submit reviews
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={ticketDialog} onOpenChange={setTicketDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>New support ticket</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Subject</Label><Input value={ticketForm.subject} onChange={e => setTicketForm({ ...ticketForm, subject: e.target.value })} /></div>
            <div><Label>Priority</Label>
              <Select value={ticketForm.priority} onValueChange={v => setTicketForm({ ...ticketForm, priority: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>Message</Label><Textarea rows={4} value={ticketForm.message} onChange={e => setTicketForm({ ...ticketForm, message: e.target.value })} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTicketDialog(false)}>Cancel</Button>
            <Button onClick={submitTicket} disabled={savingTicket}>{savingTicket ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}Create ticket</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
};

const Empty = ({ text }: { text: string }) => (
  <Card><CardContent className="py-10 text-center text-sm text-muted-foreground">{text}</CardContent></Card>
);

export default CustomerDashboard;
