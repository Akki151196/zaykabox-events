import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { IndianRupee, TrendingUp, TrendingDown, Loader2, PieChart } from "lucide-react";

type ProfitabilityRow = {
  orderId: number;
  customerName?: string;
  eventDate?: string;
  guestCount?: number;
  revenue?: number;
  totalExpenses?: number;
  actualExpenses?: number;
  profit?: number;
  margin?: number;
  revenuePerGuest?: number;
  costPerGuest?: number;
};

const AdminProfitability = () => {
  const [search, setSearch] = useState("");
  const { data: rows = [], isLoading } = useQuery<ProfitabilityRow[]>({ queryKey: ["/api/profitability"] });

  const filtered = useMemo(
    () => rows.filter(r => !search || String(r.customerName || "").toLowerCase().includes(search.toLowerCase()) || String(r.orderId).includes(search)),
    [rows, search]
  );

  const revenue = rows.reduce((s, r) => s + (r.revenue || 0), 0);
  const expenses = rows.reduce((s, r) => s + (r.totalExpenses || 0), 0);
  const profit = revenue - expenses;
  const margin = revenue ? Math.round((profit / revenue) * 100) : 0;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-display font-bold">Event Profitability</h1>
        <p className="text-sm text-muted-foreground mt-1">Revenue, actual vs estimated expenses, margin and per-guest economics for every event.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground flex items-center gap-1"><IndianRupee className="h-3 w-3" />Revenue</p><p className="text-2xl font-bold">{revenue.toLocaleString("en-IN")}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground flex items-center gap-1"><TrendingDown className="h-3 w-3" />Expenses</p><p className="text-2xl font-bold">{expenses.toLocaleString("en-IN")}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground flex items-center gap-1"><TrendingUp className="h-3 w-3" />Profit</p><p className={`text-2xl font-bold ${profit >= 0 ? "text-green-600" : "text-red-600"}`}>{profit.toLocaleString("en-IN")}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground flex items-center gap-1"><PieChart className="h-3 w-3" />Average margin</p><p className="text-2xl font-bold">{margin}%</p></CardContent></Card>
      </div>

      <div className="mb-4"><Input className="max-w-sm" placeholder="Search event or order..." value={search} onChange={e => setSearch(e.target.value)} /></div>

      <div className="bg-background rounded-xl border overflow-x-auto">
        {isLoading ? (
          <div className="p-10 text-center text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin inline mr-2" />Calculating profitability...</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-muted-foreground">No events to analyse yet.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left px-4 py-3">Order</th>
                <th className="text-left px-4 py-3">Customer</th>
                <th className="text-left px-4 py-3">Event</th>
                <th className="text-left px-4 py-3">Guests</th>
                <th className="text-left px-4 py-3">Revenue</th>
                <th className="text-left px-4 py-3">Expenses</th>
                <th className="text-left px-4 py-3">Profit</th>
                <th className="text-left px-4 py-3">Margin</th>
                <th className="text-left px-4 py-3">Per Guest</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(r => (
                <tr key={r.orderId} className="border-t hover:bg-muted/30">
                  <td className="px-4 py-3">#{r.orderId}</td>
                  <td className="px-4 py-3">{r.customerName}</td>
                  <td className="px-4 py-3">{r.eventDate}</td>
                  <td className="px-4 py-3">{r.guestCount}</td>
                  <td className="px-4 py-3">₹{(r.revenue || 0).toLocaleString("en-IN")}</td>
                  <td className="px-4 py-3">
                    ₹{(r.totalExpenses || 0).toLocaleString("en-IN")}
                    <p className="text-xs text-muted-foreground">{r.actualExpenses > 0 ? "actual" : "estimated"}</p>
                  </td>
                  <td className={`px-4 py-3 font-medium ${r.profit >= 0 ? "text-green-600" : "text-red-600"}`}>₹{(r.profit || 0).toLocaleString("en-IN")}</td>
                  <td className="px-4 py-3"><Badge className={r.margin >= 20 ? "bg-green-100 text-green-700" : r.margin >= 0 ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"}>{r.margin}%</Badge></td>
                  <td className="px-4 py-3 text-xs">₹{r.revenuePerGuest} rev / ₹{r.costPerGuest} cost</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminProfitability;
