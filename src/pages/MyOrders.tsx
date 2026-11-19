import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCustomerAuth, getFreshCustomerToken } from "@/contexts/CustomerAuthContext";
import { Phone, Package, Calendar, Users, IndianRupee, ArrowRight, ShoppingBag, Loader2 } from "lucide-react";

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  preparing: "bg-orange-100 text-orange-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

const trackingColors: Record<string, string> = {
  confirmed: "text-blue-600",
  preparing: "text-orange-600",
  "quality-check": "text-purple-600",
  dispatched: "text-indigo-600",
  arrived: "text-teal-600",
  delivered: "text-green-600",
};

const MyOrders = () => {
  const { customer } = useCustomerAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const token = await getFreshCustomerToken();
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const res = await fetch("/api/public/customer-lookup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) return;
      const data = await res.json();
      setOrders(data.orders || []);
    } catch {
      // Keep the last known list; the next poll will try again.
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const run = () => { if (!cancelled) void load(); };
    run();
    // Keep the customer list close to the admin dashboard without a manual refresh.
    const timer = window.setInterval(run, 15000);
    const onVisible = () => { if (document.visibilityState === "visible") run(); };
    window.addEventListener("focus", run);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      window.removeEventListener("focus", run);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [load]);

  return (
    <main className="py-12 animate-fade-in">
      <div className="container max-w-3xl">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-display font-bold mb-2">
            My <span className="text-primary">Orders</span>
          </h1>
          <p className="text-muted-foreground">View and track all your orders</p>
        </div>

        {customer && (
          <div className="mb-6 bg-primary/5 rounded-xl p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Phone className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-medium">{customer.name}</p>
              <p className="text-sm text-muted-foreground">{customer.phone || customer.email}</p>
            </div>
          </div>
        )}

        {loading && (
          <div className="text-center py-10">
            <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-3" />
            <p className="text-muted-foreground">Loading your orders...</p>
          </div>
        )}

        {!loading && orders.length === 0 && (
          <div className="bg-card rounded-2xl border p-10 text-center">
            <ShoppingBag className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg font-medium mb-2">No orders yet</p>
            <p className="text-muted-foreground mb-6">
              You haven't placed any orders yet. Browse our packages to get started!
            </p>
            <Button asChild>
              <Link to="/packages">Browse Packages</Link>
            </Button>
          </div>
        )}

        {orders.length > 0 && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">{orders.length} order{orders.length !== 1 ? "s" : ""}</p>
            {orders.map((order: any) => (
              <div key={order.id} className="bg-card rounded-2xl border p-5 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-display font-bold">Order #{order.id}</h3>
                      <Badge className={statusColors[order.status] || statusColors.pending}>
                        {order.status?.charAt(0).toUpperCase() + order.status?.slice(1)}
                      </Badge>
                    </div>
                    {order.packageName && (
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <Package className="h-3.5 w-3.5" />
                        {order.packageName}
                      </p>
                    )}
                  </div>
                  <Button asChild size="sm" variant="outline">
                    <Link to={`/track-order?id=${order.id}`}>
                      Track <ArrowRight className="ml-1 h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>{order.eventDate}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Users className="h-3.5 w-3.5" />
                    <span>{order.guestCount} guests</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <IndianRupee className="h-3.5 w-3.5" />
                    <span className="font-medium text-foreground">₹{order.totalAmount?.toLocaleString()}</span>
                  </div>
                  <div className={`capitalize font-medium ${trackingColors[order.trackingStatus] || "text-muted-foreground"}`}>
                    {order.trackingStatus?.replace(/-/g, " ")}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

export default MyOrders;
