import { useQuery } from "@tanstack/react-query";
import { Package, MapPin, ShoppingCart, CreditCard } from "lucide-react";

const statCards = [
  { label: "Orders", icon: ShoppingCart, key: "orders", color: "bg-blue-500" },
  { label: "Packages", icon: Package, key: "packages", color: "bg-green-500" },
  { label: "Locations", icon: MapPin, key: "locations", color: "bg-purple-500" },
  { label: "Payments", icon: CreditCard, key: "payments", color: "bg-orange-500" },
];

const Dashboard = () => {
  const { data: orders } = useQuery({ queryKey: ["/api/orders"], queryFn: () => fetch("/api/orders").then(r => r.json()) });
  const { data: packages } = useQuery({ queryKey: ["/api/packages"], queryFn: () => fetch("/api/packages").then(r => r.json()) });
  const { data: cities } = useQuery({ queryKey: ["/api/cities"], queryFn: () => fetch("/api/cities").then(r => r.json()) });
  const { data: payments } = useQuery({ queryKey: ["/api/payments"], queryFn: () => fetch("/api/payments").then(r => r.json()) });

  const counts: Record<string, number> = {
    orders: orders?.length ?? 0,
    packages: packages?.length ?? 0,
    locations: cities?.length ?? 0,
    payments: payments?.length ?? 0,
  };

  return (
    <div>
      <h1 className="text-3xl font-display font-bold mb-8" data-testid="text-dashboard-title">Admin Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card) => (
          <div key={card.key} className="bg-background rounded-2xl border border-border p-6 flex items-center gap-4" data-testid={`card-stat-${card.key}`}>
            <div className={`${card.color} rounded-xl p-3 text-white`}>
              <card.icon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold">{counts[card.key]}</p>
              <p className="text-sm text-muted-foreground">{card.label}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
