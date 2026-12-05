import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Phone, Mail, ShoppingBag } from "lucide-react";

interface AdminCustomer {
  id: number;
  name: string;
  phone?: string | null;
  email?: string | null;
  orderCount?: number;
  lastOrderDate?: string | null;
  createdAt: string | Date;
}

const AdminCustomers = () => {
  const { data: rawCustomers, isLoading } = useQuery<AdminCustomer[]>({
    queryKey: ["/api/customers"],
  });
  const customers = rawCustomers ?? [];
  const [search, setSearch] = useState("");

  const filtered = customers.filter((c: AdminCustomer) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      c.name?.toLowerCase().includes(q) ||
      c.phone?.includes(q) ||
      c.email?.toLowerCase().includes(q)
    );
  });

  if (isLoading) return <div className="text-muted-foreground">Loading customers...</div>;

  return (
    <div>
      <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
        <div>
          <h1 className="text-3xl font-display font-bold">Customers</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {customers.length} customer{customers.length !== 1 ? "s" : ""} registered
          </p>
        </div>
        <div className="relative w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="bg-card rounded-xl border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="text-left p-3 font-medium">Customer</th>
                <th className="text-left p-3 font-medium">Phone</th>
                <th className="text-left p-3 font-medium">Email</th>
                <th className="text-center p-3 font-medium">Orders</th>
                <th className="text-left p-3 font-medium">Last Order</th>
                <th className="text-left p-3 font-medium">Joined</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c: AdminCustomer) => (
                <tr key={c.id} className="border-b hover:bg-muted/30 transition-colors">
                  <td className="p-3">
                    <p className="font-medium">{c.name}</p>
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Phone className="h-3.5 w-3.5" />
                      <span>{c.phone}</span>
                    </div>
                  </td>
                  <td className="p-3">
                    {c.email ? (
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <Mail className="h-3.5 w-3.5" />
                        <span>{c.email}</span>
                      </div>
                    ) : (
                      <span className="text-muted-foreground/50">—</span>
                    )}
                  </td>
                  <td className="p-3 text-center">
                    <Badge variant="secondary" className="font-mono">
                      <ShoppingBag className="h-3 w-3 mr-1" />
                      {c.orderCount}
                    </Badge>
                  </td>
                  <td className="p-3 text-muted-foreground">
                    {c.lastOrderDate
                      ? new Date(c.lastOrderDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
                      : "—"}
                  </td>
                  <td className="p-3 text-muted-foreground">
                    {new Date(c.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-muted-foreground">
                    {search ? "No customers match your search." : "No customers yet."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminCustomers;
