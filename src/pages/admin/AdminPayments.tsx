import { useState, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { getAuthToken } from "@/hooks/use-auth";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Download } from "lucide-react";
import type { Payment } from "../../../shared/schema";

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  completed: "bg-green-100 text-green-800",
  failed: "bg-red-100 text-red-800",
  refunded: "bg-gray-100 text-gray-800",
};

const AdminPayments = () => {
  const queryClient = useQueryClient();
  const { data: rawPayments, isLoading } = useQuery<Payment[]>({ queryKey: ["/api/payments"] });
  const payments = rawPayments ?? [];

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      apiRequest("PATCH", `/api/payments/${id}`, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/payments"] }),
  });

  const filteredPayments = payments.filter((p: Payment) => {
    const matchesSearch = !search ||
      String(p.id).includes(search) ||
      String(p.orderId).includes(search) ||
      p.transactionId?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalAmount = filteredPayments.reduce((s: number, p: Payment) => s + (p.amount || 0), 0);
  const completedAmount = filteredPayments.filter((p: Payment) => p.status === "completed").reduce((s: number, p: Payment) => s + (p.amount || 0), 0);

  const handleExportCSV = useCallback(async () => {
    const headers: Record<string, string> = {};
    const token = getAuthToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
    const res = await fetch("/api/export/payments", { credentials: "include", headers });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "payments.csv";
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  if (isLoading) return <div className="text-muted-foreground">Loading payments...</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-display font-bold" data-testid="text-payments-title">Manage Payments</h1>
        <Button variant="outline" size="sm" onClick={handleExportCSV} data-testid="button-export-payments">
          <Download className="h-4 w-4 mr-2" /> Export CSV
        </Button>
      </div>

      {payments.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-background rounded-xl border border-border p-4">
            <p className="text-sm text-muted-foreground">Total</p>
            <p className="text-xl font-bold">₹{totalAmount.toLocaleString()}</p>
          </div>
          <div className="bg-background rounded-xl border border-border p-4">
            <p className="text-sm text-muted-foreground">Collected</p>
            <p className="text-xl font-bold text-green-600">₹{completedAmount.toLocaleString()}</p>
          </div>
          <div className="bg-background rounded-xl border border-border p-4">
            <p className="text-sm text-muted-foreground">Pending</p>
            <p className="text-xl font-bold text-yellow-600">₹{(totalAmount - completedAmount).toLocaleString()}</p>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by payment ID, order ID, or transaction ID..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-10"
            data-testid="input-search-payments"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[160px]" data-testid="select-filter-payment-status">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
            <SelectItem value="refunded">Refunded</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filteredPayments.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground bg-background rounded-2xl border border-border">
          <p className="text-lg">{payments.length === 0 ? "No payments recorded" : "No matching payments"}</p>
          <p className="text-sm mt-1">{payments.length === 0 ? "Payment records will appear here when orders are placed." : "Try adjusting your search or filter."}</p>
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
                <th className="text-left p-4 font-medium">Date</th>
                <th className="text-left p-4 font-medium">Status</th>
                <th className="text-left p-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPayments.map((payment: Payment) => (
                <tr key={payment.id} className="border-b border-border last:border-0" data-testid={`row-payment-${payment.id}`}>
                  <td className="p-4">#{payment.id}</td>
                  <td className="p-4">#{payment.orderId}</td>
                  <td className="p-4 font-semibold">₹{payment.amount?.toLocaleString()}</td>
                  <td className="p-4 capitalize">{payment.method}</td>
                  <td className="p-4 text-xs font-mono">{payment.transactionId || "—"}</td>
                  <td className="p-4 text-xs">
                    {payment.createdAt ? new Date(payment.createdAt).toLocaleDateString("en-IN") : "—"}
                  </td>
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
                      <SelectTrigger className="w-[130px] h-8 text-xs" data-testid={`select-payment-status-${payment.id}`}>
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
