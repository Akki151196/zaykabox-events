import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Package, MapPin, ShoppingCart, CreditCard, TrendingUp, AlertTriangle, IndianRupee, Download, BarChart3, Target, Percent, Gift, Leaf, Drumstick, Image } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ImageUpload } from "@/components/ImageUpload";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/api";
import { getAuthToken } from "@/hooks/use-auth";
import type { DailyDish, SiteSetting } from "../../../shared/schema";

type PopularPackage = {
  id: number;
  name: string;
  pricePerPerson?: number;
  tier?: string;
  orderCount?: number;
};
type ProfitByPackage = {
  id: number;
  name: string;
  tier?: string;
  orders?: number;
  revenue?: number;
  cost?: number;
  profit?: number;
};
type RecentOrder = {
  id: number;
  customerName?: string;
  eventDate?: string;
  totalAmount?: number;
  status?: string;
};
type DashboardStats = {
  totalOrders?: number;
  totalPackages?: number;
  totalLocations?: number;
  totalPayments?: number;
  totalRevenue?: number;
  collectedRevenue?: number;
  pendingRevenue?: number;
  totalCosts?: number;
  totalProfit?: number;
  profitMargin?: number;
  avgBookingValue?: number;
  overdueOrders?: number;
  statusBreakdown?: Record<string, number>;
  popularPackages?: PopularPackage[];
  recentOrders?: RecentOrder[];
  monthlyRevenue?: Record<string, number>;
  tierBreakdown?: Record<string, number>;
  profitByPackage?: ProfitByPackage[];
};

async function downloadExport(endpoint: string, filename: string) {
  const headers: Record<string, string> = {};
  const token = getAuthToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(endpoint, { credentials: "include", headers });
  if (!res.ok) return;
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  preparing: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

const tierColors: Record<string, string> = {
  silver: "bg-gray-100 text-gray-700",
  gold: "bg-amber-100 text-amber-700",
  platinum: "bg-purple-100 text-purple-700",
};

function DailyDishManager() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: dish, isLoading: dishLoading } = useQuery<DailyDish | null>({
    queryKey: ["/api/daily-dish"],
  });

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [isVeg, setIsVeg] = useState(true);

  useEffect(() => {
    if (dish) {
      setName(dish.name || "");
      setDescription(dish.description || "");
      setImage(dish.image || "");
      setIsVeg(dish.isVeg ?? true);
    }
  }, [dish]);

  const mutation = useMutation({
    mutationFn: (data: Record<string, unknown>) => apiRequest("POST", "/api/daily-dish", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/daily-dish"] });
      queryClient.invalidateQueries({ queryKey: ["/api/public/daily-dish"] });
      toast({ title: "Daily dish updated successfully" });
    },
    onError: (err: { message?: string }) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate({ name, description, image: image || null, isVeg });
  };

  if (dishLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Gift className="h-5 w-5 text-primary" />
            Daily Complimentary Dish
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-3">
            <div className="h-9 bg-muted rounded-md" />
            <div className="h-20 bg-muted rounded-md" />
            <div className="h-9 bg-muted rounded-md" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Gift className="h-5 w-5 text-primary" />
          Daily Complimentary Dish
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="dish-name">Dish Name</Label>
            <Input
              id="dish-name"
              data-testid="input-daily-dish-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Gulab Jamun"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="dish-description">Description</Label>
            <Textarea
              id="dish-description"
              data-testid="input-daily-dish-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the dish..."
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Dish Image</Label>
            <ImageUpload value={image} onChange={setImage} />
          </div>

          <div className="flex items-center gap-3">
            <Switch
              id="dish-veg"
              data-testid="switch-daily-dish-veg"
              checked={isVeg}
              onCheckedChange={setIsVeg}
            />
            <Label htmlFor="dish-veg" className="flex items-center gap-1.5 cursor-pointer">
              {isVeg ? <Leaf className="h-4 w-4 text-green-600" /> : <Drumstick className="h-4 w-4 text-red-600" />}
              {isVeg ? "Vegetarian" : "Non-Vegetarian"}
            </Label>
          </div>

          {dish && (
            <div className="rounded-md border p-4 bg-muted/30 space-y-2" data-testid="preview-daily-dish-current">
              <p className="text-xs font-medium text-muted-foreground">Current Daily Dish</p>
              <div className="flex items-center gap-2">
                <Badge className={dish.isVeg ? "bg-green-600 text-white" : "bg-red-600 text-white"}>
                  {dish.isVeg ? <Leaf className="h-3 w-3 mr-1" /> : <Drumstick className="h-3 w-3 mr-1" />}
                  {dish.isVeg ? "Veg" : "Non-Veg"}
                </Badge>
                <span className="font-semibold text-sm" data-testid="text-current-daily-dish-name">{dish.name}</span>
              </div>
              <p className="text-sm text-muted-foreground" data-testid="text-current-daily-dish-desc">{dish.description}</p>
              {dish.updatedAt && (
                <p className="text-xs text-muted-foreground">
                  Last updated: {new Date(dish.updatedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                </p>
              )}
            </div>
          )}

          <Button type="submit" data-testid="button-update-daily-dish" disabled={mutation.isPending}>
            {mutation.isPending ? "Updating..." : dish ? "Update Daily Dish" : "Set Daily Dish"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function SiteStatsManager() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: rawSettings, isLoading: settingsLoading } = useQuery<SiteSetting[]>({
    queryKey: ["/api/site-settings"],
  });
  const settings = rawSettings ?? [];

  const [values, setValues] = useState<Record<string, string>>({});

  useEffect(() => {
    if (settings && Array.isArray(settings) && settings.length > 0) {
      const v: Record<string, string> = {};
      settings.forEach((s: SiteSetting) => { v[s.key] = s.value; });
      setValues(v);
    }
  }, [settings]);

  const mutation = useMutation({
    mutationFn: (data: { key: string; value: string }) =>
      apiRequest("PATCH", "/api/site-settings", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/site-settings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/public/site-settings"] });
    },
  });

  const handleSave = (key: string) => {
    mutation.mutate({ key, value: values[key] || "" }, {
      onSuccess: () => {
        toast({ title: "Updated", description: "Stat updated successfully." });
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to update.", variant: "destructive" });
      },
    });
  };

  if (settingsLoading) return null;

  const statLabels: Record<string, string> = {
    events_served: "Events Served",
    cities_count: "Cities",
    happy_guests: "Happy Guests",
    average_rating: "Average Rating",
    whatsapp_number: "WhatsApp Number",
    contact_email: "Contact Email",
    contact_phone: "Contact Phone",
    contact_address: "Contact Address",
  };

  return (
    <Card data-testid="card-site-stats-manager">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-primary" />
          Site Statistics
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground mb-4">
          Edit the stats shown in the "Our Events &amp; Stories" section on the homepage.
        </p>
        <div className="space-y-4">
          {Object.entries(statLabels).map(([key, label]) => (
            <div key={key} className="flex items-end gap-3">
              <div className="flex-1 space-y-1">
                <Label htmlFor={`stat-${key}`}>{label}</Label>
                <Input
                  id={`stat-${key}`}
                  data-testid={`input-stat-${key}`}
                  value={values[key] || ""}
                  onChange={(e) => setValues((prev) => ({ ...prev, [key]: e.target.value }))}
                  placeholder={`e.g. 500+`}
                />
              </div>
              <Button
                size="sm"
                data-testid={`button-save-stat-${key}`}
                onClick={() => handleSave(key)}
                disabled={mutation.isPending}
              >
                Save
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

const Dashboard = () => {
  const { data: stats, isLoading } = useQuery<DashboardStats | null>({
    queryKey: ["/api/stats"],
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-display font-bold" data-testid="text-dashboard-title">Admin Dashboard</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="bg-background rounded-2xl border border-border p-6 animate-pulse h-24" />
          ))}
        </div>
      </div>
    );
  }

  const statCards = [
    { label: "Total Orders", value: stats?.totalOrders || 0, icon: ShoppingCart, color: "bg-blue-500" },
    { label: "Packages", value: stats?.totalPackages || 0, icon: Package, color: "bg-green-500" },
    { label: "Locations", value: stats?.totalLocations || 0, icon: MapPin, color: "bg-purple-500" },
    { label: "Payments", value: stats?.totalPayments || 0, icon: CreditCard, color: "bg-orange-500" },
  ];

  const revenueCards = [
    { label: "Total Revenue", value: stats?.totalRevenue || 0, color: "text-foreground" },
    { label: "Collected", value: stats?.collectedRevenue || 0, color: "text-green-600" },
    { label: "Pending", value: stats?.pendingRevenue || 0, color: "text-yellow-600" },
  ];

  const profitCards: { label: string; value: number | string; color: string; icon: React.ElementType; isText?: boolean }[] = [
    { label: "Total Costs", value: stats?.totalCosts || 0, color: "text-red-600", icon: Target },
    { label: "Net Profit", value: stats?.totalProfit || 0, color: (stats?.totalProfit || 0) >= 0 ? "text-green-600" : "text-red-600", icon: TrendingUp },
    { label: "Profit Margin", value: `${stats?.profitMargin || 0}%`, color: (stats?.profitMargin || 0) >= 0 ? "text-green-600" : "text-red-600", icon: Percent, isText: true },
    { label: "Avg Booking Value", value: stats?.avgBookingValue || 0, color: "text-blue-600", icon: BarChart3 },
  ];

  const statusBreakdown = stats?.statusBreakdown || {};
  const popularPackages = stats?.popularPackages || [];
  const recentOrders = stats?.recentOrders || [];
  const monthlyRevenue = stats?.monthlyRevenue || {};
  const months = Object.keys(monthlyRevenue).sort();
  const tierBreakdown = stats?.tierBreakdown || {};
  const profitByPackage = stats?.profitByPackage || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-display font-bold" data-testid="text-dashboard-title">Admin Dashboard</h1>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => downloadExport("/api/export/orders", "orders.csv")} data-testid="button-export-orders">
            <Download className="h-4 w-4 mr-2" /> Export Orders
          </Button>
          <Button variant="outline" size="sm" onClick={() => downloadExport("/api/export/payments", "payments.csv")} data-testid="button-export-payments">
            <Download className="h-4 w-4 mr-2" /> Export Payments
          </Button>
        </div>
      </div>

      {stats?.overdueOrders > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3" data-testid="alert-overdue">
          <AlertTriangle className="h-5 w-5 text-red-600 flex-shrink-0" />
          <div>
            <p className="font-semibold text-red-800">{stats.overdueOrders} Overdue Order{stats.overdueOrders > 1 ? "s" : ""}</p>
            <p className="text-sm text-red-600">These orders have passed their event date but aren't marked as delivered.</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <div key={card.label} className="bg-background rounded-2xl border border-border p-6 flex items-center gap-4" data-testid={`card-stat-${card.label.toLowerCase().replace(/\s+/g, "-")}`}>
            <div className={`${card.color} rounded-xl p-3 text-white`}>
              <card.icon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold">{card.value}</p>
              <p className="text-sm text-muted-foreground">{card.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {revenueCards.map((card) => (
          <div key={card.label} className="bg-background rounded-2xl border border-border p-6" data-testid={`card-revenue-${card.label.toLowerCase().replace(/\s+/g, "-")}`}>
            <div className="flex items-center gap-2 mb-2">
              <IndianRupee className="h-4 w-4 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">{card.label}</p>
            </div>
            <p className={`text-2xl font-bold ${card.color}`}>
              ₹{card.value.toLocaleString()}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {profitCards.map((card) => (
          <div key={card.label} className="bg-background rounded-2xl border border-border p-6" data-testid={`card-profit-${card.label.toLowerCase().replace(/\s+/g, "-")}`}>
            <div className="flex items-center gap-2 mb-2">
              <card.icon className="h-4 w-4 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">{card.label}</p>
            </div>
            <p className={`text-2xl font-bold ${card.color}`}>
              {card.isText ? card.value : `₹${typeof card.value === "number" ? card.value.toLocaleString() : card.value}`}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DailyDishManager />
        <SiteStatsManager />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-background rounded-2xl border border-border p-6">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Order Status Breakdown
          </h3>
          {Object.keys(statusBreakdown).length === 0 ? (
            <p className="text-sm text-muted-foreground">No orders yet</p>
          ) : (
            <div className="space-y-3">
              {Object.entries(statusBreakdown).map(([status, count]) => {
                const total = stats?.totalOrders || 1;
                const pct = Math.round(((count as number) / total) * 100);
                return (
                  <div key={status} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="capitalize font-medium">{status}</span>
                      <span className="text-muted-foreground">{count as number} ({pct}%)</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          status === "delivered" ? "bg-green-500" :
                          status === "confirmed" ? "bg-blue-500" :
                          status === "preparing" ? "bg-purple-500" :
                          status === "cancelled" ? "bg-red-500" :
                          "bg-yellow-500"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-background rounded-2xl border border-border p-6">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
            <Package className="h-5 w-5 text-primary" />
            Popular Packages
          </h3>
          {popularPackages.length === 0 ? (
            <p className="text-sm text-muted-foreground">No packages yet</p>
          ) : (
            <div className="space-y-3">
              {            popularPackages.map((pkg: PopularPackage, idx: number) => (
                <div key={pkg.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg" data-testid={`popular-package-${pkg.id}`}>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-muted-foreground w-5">#{idx + 1}</span>
                    <div>
                      <p className="font-medium text-sm">{pkg.name}</p>
                      <div className="flex gap-1 mt-1">
                        <Badge variant="outline" className="text-xs">₹{pkg.pricePerPerson}/person</Badge>
                        <Badge className={`text-xs ${tierColors[pkg.tier] || ""}`}>{pkg.tier}</Badge>
                      </div>
                    </div>
                  </div>
                  <Badge variant="outline">{pkg.orderCount} orders</Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {months.length > 0 && (
          <div className="bg-background rounded-2xl border border-border p-6">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              Monthly Revenue
            </h3>
            <div className="flex items-end gap-2 h-40">
              {months.map(month => {
                const maxVal = Math.max(...Object.values(monthlyRevenue) as number[]);
                const height = maxVal > 0 ? ((monthlyRevenue[month] as number) / maxVal) * 100 : 0;
                return (
                  <div key={month} className="flex-1 flex flex-col items-center gap-1">
                    <span className="text-xs font-semibold">₹{((monthlyRevenue[month] as number) / 1000).toFixed(0)}k</span>
                    <div className="w-full bg-primary/80 rounded-t" style={{ height: `${Math.max(height, 4)}%` }} />
                    <span className="text-xs text-muted-foreground">{month.slice(5)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {Object.keys(tierBreakdown).length > 0 && (
          <div className="bg-background rounded-2xl border border-border p-6">
            <h3 className="font-bold text-lg mb-4">Package Tier Distribution</h3>
            <div className="space-y-3">
              {Object.entries(tierBreakdown).map(([tier, count]) => {
                const total = stats?.totalPackages || 1;
                const pct = Math.round(((count as number) / total) * 100);
                return (
                  <div key={tier} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <Badge className={`${tierColors[tier] || ""} capitalize`}>{tier}</Badge>
                      </div>
                      <span className="text-muted-foreground">{count as number} ({pct}%)</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          tier === "platinum" ? "bg-purple-500" :
                          tier === "gold" ? "bg-amber-500" :
                          "bg-gray-400"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {profitByPackage.length > 0 && (
        <div className="bg-background rounded-2xl border border-border p-6">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
            <Target className="h-5 w-5 text-primary" />
            Profit by Package
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border">
                <tr>
                  <th className="text-left p-3 font-medium">Package</th>
                  <th className="text-left p-3 font-medium">Tier</th>
                  <th className="text-left p-3 font-medium">Orders</th>
                  <th className="text-left p-3 font-medium">Revenue</th>
                  <th className="text-left p-3 font-medium">Cost</th>
                  <th className="text-left p-3 font-medium">Profit</th>
                </tr>
              </thead>
              <tbody>
                {                profitByPackage.map((p: ProfitByPackage) => (
                  <tr key={p.id} className="border-b border-border last:border-0" data-testid={`profit-row-${p.id}`}>
                    <td className="p-3 font-medium">{p.name}</td>
                    <td className="p-3"><Badge className={`${tierColors[p.tier] || ""} capitalize text-xs`}>{p.tier}</Badge></td>
                    <td className="p-3">{p.orders}</td>
                    <td className="p-3">₹{p.revenue.toLocaleString()}</td>
                    <td className="p-3 text-red-600">₹{p.cost.toLocaleString()}</td>
                    <td className={`p-3 font-semibold ${p.profit >= 0 ? "text-green-600" : "text-red-600"}`}>
                      ₹{p.profit.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="bg-background rounded-2xl border border-border p-6">
        <h3 className="font-bold text-lg mb-4">Recent Orders</h3>
        {recentOrders.length === 0 ? (
          <p className="text-sm text-muted-foreground">No orders yet. Orders will appear here when customers place them.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border">
                <tr>
                  <th className="text-left p-3 font-medium">ID</th>
                  <th className="text-left p-3 font-medium">Customer</th>
                  <th className="text-left p-3 font-medium">Event Date</th>
                  <th className="text-left p-3 font-medium">Amount</th>
                  <th className="text-left p-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {                recentOrders.map((order: RecentOrder) => (
                  <tr key={order.id} className="border-b border-border last:border-0" data-testid={`recent-order-${order.id}`}>
                    <td className="p-3">#{order.id}</td>
                    <td className="p-3">{order.customerName}</td>
                    <td className="p-3">{order.eventDate}</td>
                    <td className="p-3 font-semibold">₹{order.totalAmount?.toLocaleString()}</td>
                    <td className="p-3">
                      <Badge className={statusColors[order.status] || "bg-gray-100 text-gray-800"}>
                        {order.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
