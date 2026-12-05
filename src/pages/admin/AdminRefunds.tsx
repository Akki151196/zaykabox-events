import { useQuery } from "@tanstack/react-query";
import { CrudManager } from "@/components/admin/CrudManager";
import type { Refund } from "../../../shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { IndianRupee } from "lucide-react";

const AdminRefunds = () => {
  const { data: refunds = [] } = useQuery<Refund[]>({ queryKey: ["/api/refunds"] });
  const pending = refunds.filter(r => r.status === "requested").length;
  const completed = refunds.filter(r => r.status === "completed");
  const completedValue = completed.reduce((s, r) => s + (r.amount || 0), 0);
  const credits = refunds.filter(r => r.refundType === "credit").reduce((s, r) => s + (r.amount || 0), 0);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-display font-bold">Refund Management</h1>
        <p className="text-sm text-muted-foreground mt-1">Separate cash and credit ledgers. Completion requires a verified provider reference.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Pending requests</p><p className="text-2xl font-bold">{pending}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Completed refunds</p><p className="text-2xl font-bold">{completed.length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Cash refunded</p><p className="text-2xl font-bold flex items-center"><IndianRupee className="h-5 w-5" />{completedValue.toLocaleString("en-IN")}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Credit issued</p><p className="text-2xl font-bold flex items-center"><IndianRupee className="h-5 w-5" />{credits.toLocaleString("en-IN")}</p></CardContent></Card>
      </div>

      <CrudManager
        title="Refunds"
        endpoint="/api/refunds"
        disableImport
        searchKeys={["customerPhone", "providerRef", "reason"]}
        fields={[
          { name: "orderId", label: "Order ID", type: "number", defaultValue: 0 },
          { name: "paymentId", label: "Payment ID", type: "number", defaultValue: 0 },
          { name: "customerPhone", label: "Customer Phone", placeholder: "9820000000" },
          { name: "amount", label: "Amount (₹)", type: "number", defaultValue: 0, required: true },
          { name: "refundType", label: "Refund Type", type: "select", defaultValue: "cash", options: [
            { value: "cash", label: "Cash refund" },
            { value: "credit", label: "Store credit" },
          ] },
          { name: "status", label: "Status", type: "select", defaultValue: "requested", options: [
            { value: "requested", label: "Requested" },
            { value: "approved", label: "Approved" },
            { value: "processing", label: "Processing" },
            { value: "completed", label: "Completed" },
            { value: "rejected", label: "Rejected" },
          ] },
          { name: "providerRef", label: "Provider Reference", placeholder: "Required before completion" },
          { name: "reason", label: "Reason", type: "textarea" },
        ]}
        columns={[
          { key: "orderId", label: "Order" },
          { key: "customerPhone", label: "Customer" },
          { key: "amount", label: "Amount", render: row => `₹${((row.amount as number) || 0).toLocaleString("en-IN")}` },
          { key: "refundType", label: "Type" },
          { key: "status", label: "Status", render: row => (
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${row.status === "completed" ? "bg-green-100 text-green-700" : row.status === "rejected" ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"}`}>{row.status as string}</span>
          ) },
          { key: "providerRef", label: "Provider Ref" },
        ]}
      />
    </div>
  );
};

export default AdminRefunds;
