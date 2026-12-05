import { useState, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { getAuthToken } from "@/hooks/use-auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Link } from "react-router-dom";
import { Search, Eye, Download, AlertTriangle } from "lucide-react";
import type { Order, Package, City } from "../../../shared/schema";

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  preparing: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

const statusFlow = ["pending", "confirmed", "preparing", "delivered"];

const AdminOrders = () => {
  const queryClient = useQueryClient();
  const { data: rawOrders, isLoading } = useQuery<Order[]>({ queryKey: ["/api/orders"] });
  const { data: rawPackages } = useQuery<Package[]>({ queryKey: ["/api/packages"] });
  const { data: rawCities } = useQuery<City[]>({ queryKey: ["/api/cities"] });
  const orders = rawOrders ?? [];
  const packages = rawPackages ?? [];
  const cities = rawCities ?? [];

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      apiRequest("PATCH", `/api/orders/${id}`, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/orders"] }),
  });

  const filteredOrders = orders.filter((order: Order) => {
    const matchesSearch = !search ||
      order.customerName?.toLowerCase().includes(search.toLowerCase()) ||
      order.customerEmail?.toLowerCase().includes(search.toLowerCase()) ||
      order.customerPhone?.includes(search) ||
      String(order.id).includes(search);
    const matchesStatus = statusFilter === "all" || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const now = new Date();
  const isOverdue = (order: Order) => {
    if (order.status === "delivered" || order.status === "cancelled") return false;
    return new Date(order.eventDate) < now;
  };

  const getPackageName = (pkgId: number) => packages.find((p: Package) => p.id === pkgId)?.name || "—";
  const getCityName = (cityId: number) => cities.find((c: City) => c.id === cityId)?.name || "—";

  const handleExportCSV = useCallback(async () => {
    const headers: Record<string, string> = {};
    const token = getAuthToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
    const res = await fetch("/api/export/orders", { credentials: "include", headers });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "orders.csv";
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  if (isLoading) return <div className="text-muted-foreground">Loading orders...</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-display font-bold" data-testid="text-orders-title">Manage Orders</h1>
        <Button variant="outline" size="sm" onClick={handleExportCSV} data-testid="button-export-orders">
          <Download className="h-4 w-4 mr-2" /> Export CSV
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, email, phone, or order ID..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-10"
            data-testid="input-search-orders"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[160px]" data-testid="select-filter-status">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="confirmed">Confirmed</SelectItem>
            <SelectItem value="preparing">Preparing</SelectItem>
            <SelectItem value="delivered">Delivered</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground bg-background rounded-2xl border border-border">
          <p className="text-lg">{orders.length === 0 ? "No orders yet" : "No matching orders"}</p>
          <p className="text-sm mt-1">{orders.length === 0 ? "Orders will appear here when customers place them." : "Try adjusting your search or filter."}</p>
        </div>
      ) : (
        <div className="bg-background rounded-2xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 border-b border-border">
              <tr>
                <th className="text-left p-4 font-medium">ID</th>
                <th className="text-left p-4 font-medium">Customer</th>
                <th className="text-left p-4 font-medium">Package</th>
                <th className="text-left p-4 font-medium">Event Date</th>
                <th className="text-left p-4 font-medium">Guests</th>
                <th className="text-left p-4 font-medium">Amount</th>
                <th className="text-left p-4 font-medium">Status</th>
                <th className="text-left p-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order: Order) => (
                <tr key={order.id} className={`border-b border-border last:border-0 ${isOverdue(order) ? "bg-red-50/50" : ""}`} data-testid={`row-order-${order.id}`}>
                  <td className="p-4">
                    <div className="flex items-center gap-1">
                      #{order.id}
                      {isOverdue(order) && <AlertTriangle className="h-3.5 w-3.5 text-red-500" />}
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="font-medium">{order.customerName}</div>
                    <div className="text-muted-foreground text-xs">{order.customerPhone}</div>
                  </td>
                  <td className="p-4 text-xs">{getPackageName(order.packageId)}</td>
                  <td className="p-4">{order.eventDate}</td>
                  <td className="p-4">{order.guestCount}</td>
                  <td className="p-4 font-semibold">₹{order.totalAmount?.toLocaleString()}</td>
                  <td className="p-4">
                    <Badge className={statusColors[order.status] || "bg-gray-100 text-gray-800"} data-testid={`status-order-${order.id}`}>
                      {order.status}
                    </Badge>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon" asChild data-testid={`button-view-order-${order.id}`}>
                        <Link to={`/admin/orders/${order.id}`}>
                          <Eye className="h-4 w-4" />
                        </Link>
                      </Button>
                      <Select
                        value={order.status}
                        onValueChange={(val) => updateMutation.mutate({ id: order.id, status: val })}
                      >
                        <SelectTrigger className="w-[130px] h-8 text-xs" data-testid={`select-status-${order.id}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="confirmed">Confirmed</SelectItem>
                          <SelectItem value="preparing">Preparing</SelectItem>
                          <SelectItem value="delivered">Delivered</SelectItem>
                          <SelectItem value="cancelled">Cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={!!selectedOrder} onOpenChange={(v) => { if (!v) setSelectedOrder(null); }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Order #{selectedOrder?.id} Details</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <Badge className={statusColors[selectedOrder.status] || "bg-gray-100 text-gray-800"}>
                  {selectedOrder.status}
                </Badge>
                {isOverdue(selectedOrder) && (
                  <Badge className="bg-red-100 text-red-800">Overdue</Badge>
                )}
              </div>

              <div className="bg-muted/30 rounded-lg p-4 space-y-2">
                <h4 className="font-semibold text-sm mb-2">Status Progress</h4>
                <div className="flex items-center gap-1">
                  {statusFlow.map((s, i) => {
                    const currentIdx = statusFlow.indexOf(selectedOrder.status);
                    const isDone = i <= currentIdx;
                    const isCancelled = selectedOrder.status === "cancelled";
                    return (
                      <div key={s} className="flex items-center gap-1 flex-1">
                        <div className={`h-2 flex-1 rounded-full ${isCancelled ? "bg-red-200" : isDone ? "bg-green-500" : "bg-muted"}`} />
                        {i < statusFlow.length - 1 && <span />}
                      </div>
                    );
                  })}
                </div>
                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                  {statusFlow.map(s => <span key={s} className="capitalize">{s}</span>)}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-muted-foreground">Customer</p>
                  <p className="font-medium">{selectedOrder.customerName}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Phone</p>
                  <p className="font-medium">{selectedOrder.customerPhone}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Email</p>
                  <p className="font-medium">{selectedOrder.customerEmail}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Event Date</p>
                  <p className="font-medium">{selectedOrder.eventDate}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Package</p>
                  <p className="font-medium">{getPackageName(selectedOrder.packageId)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">City</p>
                  <p className="font-medium">{getCityName(selectedOrder.cityId)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Guests</p>
                  <p className="font-medium">{selectedOrder.guestCount}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Total Amount</p>
                  <p className="font-bold text-lg">₹{selectedOrder.totalAmount?.toLocaleString()}</p>
                </div>
                {selectedOrder.occasion && (
                  <div>
                    <p className="text-muted-foreground">Occasion</p>
                    <p className="font-medium capitalize">{selectedOrder.occasion}</p>
                  </div>
                )}
                {selectedOrder.serviceType && (
                  <div>
                    <p className="text-muted-foreground">Service Type</p>
                    <p className="font-medium capitalize">{selectedOrder.serviceType}</p>
                  </div>
                )}
              </div>

              {selectedOrder.specialRequests && (
                <div className="text-sm">
                  <p className="text-muted-foreground">Special Requests</p>
                  <p className="font-medium bg-muted/30 rounded-lg p-3 mt-1">{selectedOrder.specialRequests}</p>
                </div>
              )}

              <div className="text-xs text-muted-foreground">
                Ordered on: {new Date(selectedOrder.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminOrders;
