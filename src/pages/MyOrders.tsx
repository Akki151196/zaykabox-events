import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Phone, Search, Package, Calendar, Users, IndianRupee, ArrowRight, ShoppingBag } from "lucide-react";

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
  const [phone, setPhone] = useState("");
  const [searchPhone, setSearchPhone] = useState("");
  const [orders, setOrders] = useState<any[]>([]);
  const [customer, setCustomer] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    const saved = sessionStorage.getItem("zaykabox_customer_phone");
    if (saved) {
      setPhone(saved);
      lookupOrders(saved);
    }
  }, []);

  const lookupOrders = async (phoneNumber: string) => {
    const normalized = phoneNumber.replace(/\s/g, "");
    if (normalized.length < 10) return;
    setLoading(true);
    setSearched(true);
    try {
      const res = await fetch("/api/public/customer-lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: normalized }),
      });
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders || []);
        setCustomer(data.customer || null);
        sessionStorage.setItem("zaykabox_customer_phone", normalized);
      }
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.trim().length >= 10) {
      setSearchPhone(phone.trim());
      lookupOrders(phone.trim());
    }
  };

  return (
    <main className="py-12 animate-fade-in">
      <div className="container max-w-3xl">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-display font-bold mb-2">
            My <span className="text-primary">Orders</span>
          </h1>
          <p className="text-muted-foreground">Enter your phone number to view all your orders</p>
        </div>

        <form onSubmit={handleSearch} className="flex gap-3 mb-10">
          <div className="flex-1 relative">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Label className="sr-only">Phone Number</Label>
            <Input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Enter your phone number"
              className="h-12 pl-10"
              type="tel"
              maxLength={15}
            />
          </div>
          <Button type="submit" className="h-12 px-6 bg-primary text-primary-foreground" disabled={loading}>
            <Search className="mr-2 h-4 w-4" /> {loading ? "Searching..." : "View Orders"}
          </Button>
        </form>

        {loading && (
          <div className="text-center py-10">
            <p className="text-muted-foreground">Looking up your orders...</p>
          </div>
        )}

        {searched && !loading && orders.length === 0 && (
          <div className="bg-card rounded-2xl border p-10 text-center">
            <ShoppingBag className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg font-medium mb-2">No orders found</p>
            <p className="text-muted-foreground mb-6">
              We couldn't find any orders for this phone number. Make sure you're using the same number you used during checkout.
            </p>
            <Button asChild>
              <Link to="/packages">Browse Packages</Link>
            </Button>
          </div>
        )}

        {customer && orders.length > 0 && (
          <div className="mb-6 bg-primary/5 rounded-xl p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Phone className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-medium">{customer.name}</p>
              <p className="text-sm text-muted-foreground">{customer.phone} · {orders.length} order{orders.length !== 1 ? "s" : ""}</p>
            </div>
          </div>
        )}

        {orders.length > 0 && (
          <div className="space-y-4">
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
