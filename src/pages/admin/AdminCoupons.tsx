import { CrudManager } from "@/components/admin/CrudManager";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { IndianRupee } from "lucide-react";
import type { Coupon } from "../../../shared/schema";

const AdminCoupons = () => {
  const { data: coupons = [] } = useQuery<Coupon[]>({ queryKey: ["/api/coupons"] });
  const active = coupons.filter(c => c.active).length;
  const used = coupons.reduce((s, c) => s + (c.usedCount || 0), 0);
  const maxValue = coupons.reduce((s, c) => Math.max(s, c.maxDiscount || 0), 0);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-display font-bold">Coupons & Offers</h1>
        <p className="text-sm text-muted-foreground mt-1">Promotional codes are validated server-side against order value and expiry.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Active coupons</p><p className="text-2xl font-bold">{active}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Total redemptions</p><p className="text-2xl font-bold">{used}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Highest cap</p><p className="text-2xl font-bold flex items-center"><IndianRupee className="h-5 w-5" />{maxValue.toLocaleString("en-IN")}</p></CardContent></Card>
      </div>
      <CrudManager
        title="Coupons"
        endpoint="/api/coupons"
        searchKeys={["code", "description"]}
        fields={[
          { name: "code", label: "Coupon Code", required: true, placeholder: "WELCOME10" },
          { name: "description", label: "Description", type: "textarea" },
          { name: "discountType", label: "Discount Type", type: "select", defaultValue: "percent", options: [
            { value: "percent", label: "Percentage" },
            { value: "fixed", label: "Fixed amount" },
          ] },
          { name: "discountValue", label: "Discount Value", type: "number", defaultValue: 0 },
          { name: "minOrderValue", label: "Minimum Order (₹)", type: "number", defaultValue: 0 },
          { name: "maxDiscount", label: "Maximum Discount (₹)", type: "number", defaultValue: 0 },
          { name: "usageLimit", label: "Usage Limit", type: "number", defaultValue: 0 },
          { name: "usedCount", label: "Used Count", type: "number", defaultValue: 0 },
          { name: "expiresAt", label: "Expires On", type: "date" },
          { name: "active", label: "Active", type: "switch", defaultValue: true },
        ]}
        columns={[
          { key: "code", label: "Code" },
          { key: "description", label: "Description" },
          { key: "discountValue", label: "Discount", render: row => row.discountType === "percent" ? `${row.discountValue as number}%` : `₹${row.discountValue as number}` },
          { key: "minOrderValue", label: "Min Order", render: row => `₹${((row.minOrderValue as number) || 0).toLocaleString("en-IN")}` },
          { key: "usedCount", label: "Used" },
          { key: "expiresAt", label: "Expires" },
          { key: "active", label: "Active" },
        ]}
      />
    </div>
  );
};

export default AdminCoupons;
