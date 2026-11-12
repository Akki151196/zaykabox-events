import { useQuery } from "@tanstack/react-query";
import { customerRequest } from "@/lib/customerApi";
import { CheckCircle2, ChefHat, PackageCheck, Truck, Clock, PartyPopper, Loader2 } from "lucide-react";

const steps = [
  { key: "confirmed", label: "Confirmed", icon: CheckCircle2 },
  { key: "preparing", label: "Preparing", icon: ChefHat },
  { key: "quality-check", label: "Quality", icon: PackageCheck },
  { key: "dispatched", label: "Dispatched", icon: Truck },
  { key: "arrived", label: "Arrived", icon: Clock },
  { key: "delivered", label: "Delivered", icon: PartyPopper },
];

/**
 * Compact live tracker for the customer dashboard. Polls the existing
 * order-tracking endpoint every 30 seconds while the order is active.
 */
export default function OrderLiveTracking({ orderId }: { orderId: number }) {
  const { data, isLoading, isError } = useQuery<any>({
    queryKey: ["/api/public/order-tracking", String(orderId)],
    queryFn: () => customerRequest("GET", `/api/public/order-tracking/${orderId}`),
    refetchInterval: 30000,
    refetchIntervalInBackground: false,
    retry: 1,
  });

  if (isLoading) {
    return (
      <p className="text-xs text-muted-foreground flex items-center gap-1">
        <Loader2 className="h-3 w-3 animate-spin" /> Loading live status...
      </p>
    );
  }
  if (isError || !data) return null;

  const cancelled = data.status === "cancelled" || data.trackingStatus === "cancelled";
  const currentIndex = steps.findIndex((s) => s.key === data.trackingStatus);

  return (
    <div className="mt-3 border-t pt-3">
      <div className="grid grid-cols-6 gap-1">
        {steps.map((step, i) => {
          const done = !cancelled && currentIndex >= 0 && i <= currentIndex;
          const current = !cancelled && i === currentIndex;
          const Icon = step.icon;
          return (
            <div key={step.key} className="flex flex-col items-center gap-1 text-center">
              <div
                className={`h-6 w-6 rounded-full flex items-center justify-center ${
                  cancelled
                    ? "bg-muted text-muted-foreground"
                    : current
                      ? "bg-primary text-primary-foreground ring-2 ring-primary/30"
                      : done
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                }`}
              >
                <Icon className="h-3 w-3" />
              </div>
              <span className={`text-[10px] leading-tight ${current ? "text-primary font-semibold" : "text-muted-foreground"}`}>
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
      <p className="text-[11px] text-muted-foreground mt-1">
        {cancelled
          ? "This order was cancelled."
          : `Live status: ${String(data.trackingStatus || data.status || "").replace("-", " ")} · updates automatically`}
      </p>
    </div>
  );
}
