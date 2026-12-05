import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, Link } from "react-router-dom";
import { apiRequest } from "@/lib/api";
import { getAuthToken } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, IndianRupee, Truck, CheckCircle, Clock, Circle, Play, MapPin, PartyPopper, Gift } from "lucide-react";
import type { Order, ComplimentaryDish } from "../../../shared/schema";

type TrackingEntry = { status: string; createdAt: string; note: string | null };

const ComplimentaryDishDisplay = ({ dishId }: { dishId: number }) => {
  const { data: dish } = useQuery<ComplimentaryDish | null>({
    queryKey: ["/api/public/complimentary-dish", dishId],
    queryFn: async () => {
      const headers: Record<string, string> = {};
      const token = getAuthToken();
      if (token) headers["Authorization"] = `Bearer ${token}`;
      const res = await fetch(`/api/complimentary-dish/${dishId}`, { credentials: "include", headers });
      if (!res.ok) return null;
      return res.json();
    },
    enabled: !!dishId,
  });

  return (
    <div data-testid="section-complimentary-dish">
      <p className="text-muted-foreground">Complimentary Dish</p>
      {dish ? (
        <div className="flex items-center gap-2 mt-1">
          {dish.imageUrl && (
            <img
              src={dish.imageUrl}
              alt={dish.name}
              className="h-10 w-10 rounded-md object-cover border"
              data-testid="img-complimentary-dish"
            />
          )}
          <div>
            <p className="font-medium" data-testid="text-complimentary-dish-name">{dish.name}</p>
            {dish.description && (
              <p className="text-xs text-muted-foreground">{dish.description}</p>
            )}
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-1.5 mt-1">
          <Gift className="h-4 w-4 text-muted-foreground" />
          <p className="font-medium text-muted-foreground" data-testid="text-complimentary-dish-id">Dish #{dishId}</p>
        </div>
      )}
    </div>
  );
};

const trackingStatuses = [
  { key: "confirmed", label: "Confirmed", icon: CheckCircle },
  { key: "preparation_started", label: "Preparation Started", icon: Play },
  { key: "dispatched", label: "Dispatched", icon: Truck },
  { key: "setup_completed", label: "Setup Completed", icon: MapPin },
  { key: "event_live", label: "Event Live", icon: PartyPopper },
  { key: "completed", label: "Completed", icon: CheckCircle },
];

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  preparing: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

const AdminOrderDetail = () => {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: order, isLoading } = useQuery<Order | null>({
    queryKey: ["/api/orders", id],
    queryFn: async () => {
      const headers: Record<string, string> = {};
      const token = getAuthToken();
      if (token) headers["Authorization"] = `Bearer ${token}`;
      const res = await fetch(`/api/orders/${id}`, { credentials: "include", headers });
      if (!res.ok) throw new Error("Failed to fetch order");
      return res.json();
    },
    enabled: !!id,
  });

  const { data: trackingHistory = [] } = useQuery<TrackingEntry[]>({
    queryKey: ["/api/orders", id, "tracking"],
    queryFn: async () => {
      const headers: Record<string, string> = {};
      const token = getAuthToken();
      if (token) headers["Authorization"] = `Bearer ${token}`;
      const res = await fetch(`/api/orders/${id}/tracking`, { credentials: "include", headers });
      if (!res.ok) throw new Error("Failed to fetch tracking");
      return res.json();
    },
    enabled: !!id,
  });

  const [estimatedRawCost, setEstimatedRawCost] = useState(0);
  const [staffCost, setStaffCost] = useState(0);
  const [transportCost, setTransportCost] = useState(0);

  const [trackingNote, setTrackingNote] = useState("");
  const [nextStatus, setNextStatus] = useState("");

  useEffect(() => {
    if (order) {
      setEstimatedRawCost(order.estimatedRawCost || 0);
      setStaffCost(order.staffCost || 0);
      setTransportCost(order.transportCost || 0);
    }
  }, [order]);

  const saveCostsMutation = useMutation({
    mutationFn: () =>
      apiRequest("PATCH", `/api/orders/${id}`, { estimatedRawCost, staffCost, transportCost }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders", id] });
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      toast({ title: "Costs saved", description: "Profit calculator values have been saved successfully." });
    },
    onError: () => {
      toast({ title: "Save failed", description: "Could not save costs. Please try again.", variant: "destructive" });
    },
  });

  const updateTrackingMutation = useMutation({
    mutationFn: () =>
      apiRequest("POST", `/api/orders/${id}/tracking`, { status: nextStatus, note: trackingNote }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders", id] });
      queryClient.invalidateQueries({ queryKey: ["/api/orders", id, "tracking"] });
      setTrackingNote("");
      setNextStatus("");
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20 text-muted-foreground" data-testid="loading-state">
        Loading order details...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-20" data-testid="not-found-state">
        <p className="text-lg text-muted-foreground">Order not found</p>
        <Button variant="outline" className="mt-4" asChild>
          <Link to="/admin/orders" data-testid="link-back-not-found">Back to Orders</Link>
        </Button>
      </div>
    );
  }

  const totalRevenue = order.totalAmount || 0;
  const totalCosts = estimatedRawCost + staffCost + transportCost;
  const netProfit = totalRevenue - totalCosts;
  const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;
  const isProfitable = netProfit >= 0;

  const currentTrackingIdx = trackingStatuses.findIndex(s => s.key === order.trackingStatus);

  const historyMap: Record<string, { timestamp: string; note: string | null }> = {};
  trackingHistory.forEach((entry: TrackingEntry) => {
    historyMap[entry.status] = {
      timestamp: entry.createdAt,
      note: entry.note,
    };
  });

  const availableNextStatuses = trackingStatuses.filter(
    (_, idx) => idx > currentTrackingIdx
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 flex-wrap">
        <Button variant="ghost" size="icon" asChild data-testid="button-back">
          <Link to="/admin/orders">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <h1 className="text-2xl font-display font-bold" data-testid="text-order-title">
          Order #{order.id}
        </h1>
        <Badge className={statusColors[order.status] || "bg-gray-100 text-gray-800"} data-testid="badge-order-status">
          {order.status}
        </Badge>
      </div>

      <Card data-testid="card-order-summary">
        <CardHeader>
          <CardTitle>Order Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Customer Name</p>
              <p className="font-medium" data-testid="text-customer-name">{order.customerName}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Email</p>
              <p className="font-medium" data-testid="text-customer-email">{order.customerEmail}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Phone</p>
              <p className="font-medium" data-testid="text-customer-phone">{order.customerPhone}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Event Date</p>
              <p className="font-medium" data-testid="text-event-date">{order.eventDate}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Guest Count</p>
              <p className="font-medium" data-testid="text-guest-count">{order.guestCount}</p>
            </div>
            {order.occasion && (
              <div>
                <p className="text-muted-foreground">Occasion</p>
                <p className="font-medium capitalize" data-testid="text-occasion">{order.occasion}</p>
              </div>
            )}
            {order.serviceType && (
              <div>
                <p className="text-muted-foreground">Service Type</p>
                <p className="font-medium capitalize" data-testid="text-service-type">{order.serviceType}</p>
              </div>
            )}
            {order.selectedComplimentaryDishId && (
              <ComplimentaryDishDisplay dishId={order.selectedComplimentaryDishId} />
            )}
            <div>
              <p className="text-muted-foreground">Total Amount</p>
              <p className="font-bold text-lg flex items-center gap-1" data-testid="text-total-amount">
                <IndianRupee className="h-4 w-4" />
                {totalRevenue.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Status</p>
              <Badge className={statusColors[order.status] || "bg-gray-100 text-gray-800"} data-testid="text-status">
                {order.status}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card data-testid="card-profit-calculator">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <IndianRupee className="h-5 w-5" />
            Profit Calculator
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="estimatedRawCost">Estimated Raw Material Cost</Label>
              <Input
                id="estimatedRawCost"
                type="number"
                min={0}
                value={estimatedRawCost}
                onChange={e => setEstimatedRawCost(Number(e.target.value))}
                data-testid="input-estimated-raw-cost"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="staffCost">Staff Cost</Label>
              <Input
                id="staffCost"
                type="number"
                min={0}
                value={staffCost}
                onChange={e => setStaffCost(Number(e.target.value))}
                data-testid="input-staff-cost"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="transportCost">Transport Cost</Label>
              <Input
                id="transportCost"
                type="number"
                min={0}
                value={transportCost}
                onChange={e => setTransportCost(Number(e.target.value))}
                data-testid="input-transport-cost"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="rounded-md border p-3">
              <p className="text-xs text-muted-foreground">Total Revenue</p>
              <p className="font-bold text-lg flex items-center gap-1" data-testid="text-total-revenue">
                <IndianRupee className="h-3.5 w-3.5" />
                {totalRevenue.toLocaleString()}
              </p>
            </div>
            <div className="rounded-md border p-3">
              <p className="text-xs text-muted-foreground">Total Costs</p>
              <p className="font-bold text-lg flex items-center gap-1" data-testid="text-total-costs">
                <IndianRupee className="h-3.5 w-3.5" />
                {totalCosts.toLocaleString()}
              </p>
            </div>
            <div className={`rounded-md border p-3 ${isProfitable ? "bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800" : "bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800"}`}>
              <p className="text-xs text-muted-foreground">Net Profit</p>
              <p className={`font-bold text-lg flex items-center gap-1 ${isProfitable ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-400"}`} data-testid="text-net-profit">
                <IndianRupee className="h-3.5 w-3.5" />
                {netProfit.toLocaleString()}
              </p>
            </div>
            <div className={`rounded-md border p-3 ${isProfitable ? "bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800" : "bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800"}`}>
              <p className="text-xs text-muted-foreground">Profit Margin</p>
              <p className={`font-bold text-lg ${isProfitable ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-400"}`} data-testid="text-profit-margin">
                {profitMargin.toFixed(1)}%
              </p>
            </div>
          </div>

          <Button
            onClick={() => saveCostsMutation.mutate()}
            disabled={saveCostsMutation.isPending}
            data-testid="button-save-costs"
          >
            {saveCostsMutation.isPending ? "Saving..." : "Save Costs"}
          </Button>
        </CardContent>
      </Card>

      <Card data-testid="card-tracking">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Truck className="h-5 w-5" />
            Event Status Tracking
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-0">
            {trackingStatuses.map((status, idx) => {
              const isCompleted = idx < currentTrackingIdx;
              const isCurrent = idx === currentTrackingIdx;
              const isFuture = idx > currentTrackingIdx;
              const historyEntry = historyMap[status.key];
              const StatusIcon = status.icon;

              return (
                <div key={status.key} className="flex gap-4" data-testid={`tracking-step-${status.key}`}>
                  <div className="flex flex-col items-center">
                    <div
                      className={`flex items-center justify-center w-8 h-8 rounded-full border-2 ${
                        isCompleted
                          ? "bg-green-500 border-green-500 text-white"
                          : isCurrent
                            ? "bg-blue-500 border-blue-500 text-white"
                            : "bg-muted border-muted-foreground/30 text-muted-foreground"
                      }`}
                      data-testid={`tracking-icon-${status.key}`}
                    >
                      {isCompleted ? (
                        <CheckCircle className="h-4 w-4" />
                      ) : isCurrent ? (
                        <Clock className="h-4 w-4" />
                      ) : (
                        <Circle className="h-4 w-4" />
                      )}
                    </div>
                    {idx < trackingStatuses.length - 1 && (
                      <div
                        className={`w-0.5 h-10 ${
                          isCompleted ? "bg-green-500" : "bg-muted-foreground/20"
                        }`}
                      />
                    )}
                  </div>
                  <div className="pb-6 flex-1">
                    <p
                      className={`font-medium text-sm ${
                        isFuture ? "text-muted-foreground" : ""
                      }`}
                      data-testid={`tracking-label-${status.key}`}
                    >
                      {status.label}
                    </p>
                    {historyEntry && (
                      <div className="text-xs text-muted-foreground mt-0.5">
                        <span data-testid={`tracking-time-${status.key}`}>
                          {new Date(historyEntry.timestamp).toLocaleString("en-IN")}
                        </span>
                        {historyEntry.note && (
                          <p className="mt-0.5 italic" data-testid={`tracking-note-${status.key}`}>
                            {historyEntry.note}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {availableNextStatuses.length > 0 && (
            <div className="border-t pt-4 space-y-4">
              <h4 className="font-semibold text-sm">Update Status</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="nextStatus">Next Status</Label>
                  <Select value={nextStatus} onValueChange={setNextStatus}>
                    <SelectTrigger data-testid="select-next-status">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableNextStatuses.map(s => (
                        <SelectItem key={s.key} value={s.key} data-testid={`option-status-${s.key}`}>
                          {s.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="trackingNote">Note (optional)</Label>
                  <Textarea
                    id="trackingNote"
                    value={trackingNote}
                    onChange={e => setTrackingNote(e.target.value)}
                    placeholder="Add a note about this status update..."
                    data-testid="textarea-tracking-note"
                  />
                </div>
              </div>
              <Button
                onClick={() => updateTrackingMutation.mutate()}
                disabled={!nextStatus || updateTrackingMutation.isPending}
                data-testid="button-update-tracking"
              >
                {updateTrackingMutation.isPending ? "Updating..." : "Update"}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminOrderDetail;
