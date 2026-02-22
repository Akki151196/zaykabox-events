import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  completed: "bg-green-100 text-green-800",
  failed: "bg-red-100 text-red-800",
  refunded: "bg-gray-100 text-gray-800",
};

const AdminPayments = () => {
  const queryClient = useQueryClient();
  const { data: payments = [], isLoading } = useQuery({ queryKey: ["/api/payments"], queryFn: () => fetch("/api/payments").then(r => r.json()) });

  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      apiRequest("PATCH", `/api/payments/${id}`, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/payments"] }),
  });

  if (isLoading) return <div className="text-muted-foreground">Loading payments...</div>;

  return (
    <div>
      <h1 className="text-3xl font-display font-bold mb-8" data-testid="text-payments-title">Manage Payments</h1>

      {payments.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground bg-background rounded-2xl border border-border">
          <p className="text-lg">No payments recorded</p>
          <p className="text-sm mt-1">Payment records will appear here when orders are placed.</p>
        </div>
      ) : (
        <div className="bg-background rounded-2xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 border-b border-border">
              <tr>
                <th className="text-left p-4 font-medium">ID</th>
                <th className="text-left p-4 font-medium">Order ID</th>
                <th className="text-left p-4 font-medium">Amount</th>
                <th className="text-left p-4 font-medium">Method</th>
                <th className="text-left p-4 font-medium">Transaction ID</th>
                <th className="text-left p-4 font-medium">Status</th>
                <th className="text-left p-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment: any) => (
                <tr key={payment.id} className="border-b border-border last:border-0" data-testid={`row-payment-${payment.id}`}>
                  <td className="p-4">#{payment.id}</td>
                  <td className="p-4">#{payment.orderId}</td>
                  <td className="p-4 font-semibold">₹{payment.amount?.toLocaleString()}</td>
                  <td className="p-4 capitalize">{payment.method}</td>
                  <td className="p-4 text-xs font-mono">{payment.transactionId || "-"}</td>
                  <td className="p-4">
                    <Badge className={statusColors[payment.status] || "bg-gray-100 text-gray-800"} data-testid={`status-payment-${payment.id}`}>
                      {payment.status}
                    </Badge>
                  </td>
                  <td className="p-4">
                    <Select
                      value={payment.status}
                      onValueChange={(val) => updateMutation.mutate({ id: payment.id, status: val })}
                    >
                      <SelectTrigger className="w-[130px]" data-testid={`select-payment-status-${payment.id}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="failed">Failed</SelectItem>
                        <SelectItem value="refunded">Refunded</SelectItem>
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

export default AdminPayments;
