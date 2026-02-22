import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  preparing: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

const AdminOrders = () => {
  const queryClient = useQueryClient();
  const { data: orders = [], isLoading } = useQuery({ queryKey: ["/api/orders"], queryFn: () => fetch("/api/orders").then(r => r.json()) });

  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      apiRequest("PATCH", `/api/orders/${id}`, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/orders"] }),
  });

  if (isLoading) return <div className="text-muted-foreground">Loading orders...</div>;

  return (
    <div>
      <h1 className="text-3xl font-display font-bold mb-8" data-testid="text-orders-title">Manage Orders</h1>

      {orders.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground bg-background rounded-2xl border border-border">
          <p className="text-lg">No orders yet</p>
          <p className="text-sm mt-1">Orders will appear here when customers place them.</p>
        </div>
      ) : (
        <div className="bg-background rounded-2xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 border-b border-border">
              <tr>
                <th className="text-left p-4 font-medium">ID</th>
                <th className="text-left p-4 font-medium">Customer</th>
                <th className="text-left p-4 font-medium">Event Date</th>
                <th className="text-left p-4 font-medium">Guests</th>
                <th className="text-left p-4 font-medium">Amount</th>
                <th className="text-left p-4 font-medium">Status</th>
                <th className="text-left p-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order: any) => (
                <tr key={order.id} className="border-b border-border last:border-0" data-testid={`row-order-${order.id}`}>
                  <td className="p-4">#{order.id}</td>
                  <td className="p-4">
                    <div>{order.customerName}</div>
                    <div className="text-muted-foreground text-xs">{order.customerPhone}</div>
                  </td>
                  <td className="p-4">{order.eventDate}</td>
                  <td className="p-4">{order.guestCount}</td>
                  <td className="p-4 font-semibold">₹{order.totalAmount?.toLocaleString()}</td>
                  <td className="p-4">
                    <Badge className={statusColors[order.status] || "bg-gray-100 text-gray-800"} data-testid={`status-order-${order.id}`}>
                      {order.status}
                    </Badge>
                  </td>
                  <td className="p-4">
                    <Select
                      value={order.status}
                      onValueChange={(val) => updateMutation.mutate({ id: order.id, status: val })}
                    >
                      <SelectTrigger className="w-[140px]" data-testid={`select-status-${order.id}`}>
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
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
