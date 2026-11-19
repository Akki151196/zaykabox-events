import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { getFreshCustomerToken } from "@/contexts/CustomerAuthContext";
import { Search, CheckCircle2, Clock, Truck, ChefHat, PackageCheck, PartyPopper, Circle } from "lucide-react";

const statusSteps = [
  { key: "confirmed", label: "Confirmed", icon: CheckCircle2 },
  { key: "preparing", label: "Preparing", icon: ChefHat },
  { key: "quality-check", label: "Quality Check", icon: PackageCheck },
  { key: "dispatched", label: "Dispatched", icon: Truck },
  { key: "arrived", label: "Arrived", icon: Clock },
  { key: "delivered", label: "Delivered", icon: PartyPopper },
];

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  preparing: "bg-orange-100 text-orange-800",
  "quality-check": "bg-purple-100 text-purple-800",
  dispatched: "bg-indigo-100 text-indigo-800",
  arrived: "bg-teal-100 text-teal-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

const OrderTracking = () => {
  const [searchParams] = useSearchParams();
  const idFromUrl = searchParams.get("id") || "";
  const [orderId, setOrderId] = useState(idFromUrl);
  const [searchId, setSearchId] = useState(idFromUrl);

  useEffect(() => {
    if (idFromUrl) {
      setOrderId(idFromUrl);
      setSearchId(idFromUrl);
    }
  }, [idFromUrl]);

  const { data: tracking, isLoading, error } = useQuery<any>({
    queryKey: ["/api/public/order-tracking", searchId],
    queryFn: async () => {
      if (!searchId) return null;
      const token = await getFreshCustomerToken();
      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;
      const res = await fetch(`/api/public/order-tracking/${searchId}`, { headers });
      if (!res.ok) {
        if (res.status === 404) return { notFound: true };
        if (res.status === 403) return { forbidden: true };
        throw new Error("Failed to fetch");
      }
      return res.json();
    },
    enabled: !!searchId,
    // Admin status changes should appear on the customer screen within seconds.
    refetchInterval: 15000,
    refetchOnWindowFocus: true,
    staleTime: 0,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (orderId.trim()) {
      setSearchId(orderId.trim());
    }
  };

  const currentStepIndex = tracking?.trackingStatus
    ? statusSteps.findIndex(s => s.key === tracking.trackingStatus)
    : -1;

  return (
    <main className="py-12">
      <div className="container max-w-2xl">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-display font-bold mb-2">
            Track Your <span className="text-primary">Order</span>
          </h1>
          <p className="text-muted-foreground">Enter your order ID to see real-time status updates</p>
        </div>

        <form onSubmit={handleSearch} className="flex gap-3 mb-10">
          <div className="flex-1">
            <Label className="sr-only">Order ID</Label>
            <Input
              data-testid="input-order-id"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              placeholder="Enter your Order ID (e.g., 1)"
              className="h-12"
            />
          </div>
          <Button type="submit" className="h-12 px-6 bg-primary text-primary-foreground" data-testid="button-track-order">
            <Search className="mr-2 h-4 w-4" /> Track
          </Button>
        </form>

        {isLoading && (
          <div className="text-center py-10">
            <p className="text-muted-foreground" data-testid="text-tracking-loading">Looking up your order...</p>
          </div>
        )}

        {tracking?.notFound && (
          <div className="bg-card rounded-2xl border p-8 text-center" data-testid="text-order-not-found">
            <p className="text-lg font-medium mb-2">Order not found</p>
            <p className="text-muted-foreground">Please check your order ID and try again.</p>
          </div>
        )}

        {tracking?.forbidden && (
          <div className="bg-card rounded-2xl border p-8 text-center">
            <p className="text-lg font-medium mb-2">Access denied</p>
            <p className="text-muted-foreground">You can only track orders placed with your phone number.</p>
          </div>
        )}

        {tracking && !tracking.notFound && !tracking.forbidden && (
          <div className="space-y-6">
            <div className="bg-card rounded-2xl border p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-display font-bold" data-testid="text-order-id">Order #{tracking.orderId}</h2>
                  <p className="text-sm text-muted-foreground">{tracking.customerName}</p>
                </div>
                <Badge className={statusColors[tracking.status] || statusColors.pending} data-testid="badge-order-status">
                  {tracking.status?.charAt(0).toUpperCase() + tracking.status?.slice(1)}
                </Badge>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Event Date</p>
                  <p className="font-medium" data-testid="text-event-date">{tracking.eventDate}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Tracking Status</p>
                  <p className="font-medium capitalize" data-testid="text-tracking-status">{tracking.trackingStatus?.replace("-", " ")}</p>
                </div>
              </div>
            </div>

            <div className="bg-card rounded-2xl border p-6">
              <h3 className="font-display font-bold mb-6">Order Progress</h3>
              <div className="space-y-0">
                {statusSteps.map((step, i) => {
                  const isCompleted = i <= currentStepIndex;
                  const isCurrent = i === currentStepIndex;
                  const StepIcon = step.icon;
                  return (
                    <div key={step.key} className="flex items-start gap-4" data-testid={`step-${step.key}`}>
                      <div className="flex flex-col items-center">
                        <div className={`h-10 w-10 rounded-full flex items-center justify-center ${
                          isCurrent ? "bg-primary text-primary-foreground ring-4 ring-primary/20" :
                          isCompleted ? "bg-primary text-primary-foreground" :
                          "bg-muted text-muted-foreground"
                        }`}>
                          {isCompleted ? <StepIcon className="h-5 w-5" /> : <Circle className="h-5 w-5" />}
                        </div>
                        {i < statusSteps.length - 1 && (
                          <div className={`w-0.5 h-8 ${isCompleted && i < currentStepIndex ? "bg-primary" : "bg-muted"}`} />
                        )}
                      </div>
                      <div className={`pt-2 pb-4 ${isCurrent ? "font-bold" : isCompleted ? "" : "text-muted-foreground"}`}>
                        <p className="text-sm">{step.label}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {tracking.history && tracking.history.length > 0 && (
              <div className="bg-card rounded-2xl border p-6">
                <h3 className="font-display font-bold mb-4">Status History</h3>
                <div className="space-y-3">
                  {tracking.history.map((entry: any, i: number) => (
                    <div key={i} className="flex items-start gap-3 text-sm" data-testid={`history-entry-${i}`}>
                      <div className="h-2 w-2 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium capitalize">{entry.status?.replace("-", " ")}</p>
                        {entry.note && <p className="text-muted-foreground">{entry.note}</p>}
                        <p className="text-xs text-muted-foreground">
                          {new Date(entry.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
};

export default OrderTracking;
