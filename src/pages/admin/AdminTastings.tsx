import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ChefHat, CreditCard, IndianRupee, Star, CalendarDays, Loader2, UtensilsCrossed } from "lucide-react";
import type { Tasting } from "../../../shared/schema";

type TastingDish = { id: number; name: string };

const STATUSES = ["requested", "confirmed", "preparing", "ready", "completed", "feedback_received", "credited", "cancelled"];

const statusStyle = (status: string) => {
  if (["confirmed", "preparing", "ready"].includes(status)) return "bg-blue-100 text-blue-700";
  if (["completed", "feedback_received", "credited"].includes(status)) return "bg-green-100 text-green-700";
  if (status === "cancelled") return "bg-red-100 text-red-700";
  return "bg-amber-100 text-amber-700";
};

const AdminTastings = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState<Tasting | null>(null);
  const [bookingTotal, setBookingTotal] = useState("");
  const [bookingConfirmed, setBookingConfirmed] = useState(true);
  const [advancePaid, setAdvancePaid] = useState(true);

  const { data: tastings = [], isLoading } = useQuery<Tasting[]>({ queryKey: ["/api/tastings"] });

  const filtered = useMemo(
    () => filter === "all" ? tastings : tastings.filter(t => t.status === filter),
    [tastings, filter]
  );

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["/api/tastings"] });
    queryClient.invalidateQueries({ queryKey: ["/api/tasting-credits"] });
  };

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Record<string, unknown> }) => apiRequest("PATCH", `/api/tastings/${id}`, data),
    onSuccess: () => { invalidate(); toast({ title: "Tasting updated" }); },
    onError: (e: { message?: string }) => toast({ title: "Update failed", description: e.message, variant: "destructive" }),
  });

  const creditMutation = useMutation({
    mutationFn: (id: number) => apiRequest("POST", `/api/tastings/${id}/credit`, {
      bookingTotal: Number(bookingTotal) || 0,
      bookingConfirmed,
      advancePaid,
    }),
    onSuccess: () => {
      invalidate();
      toast({ title: "Tasting credit approved", description: "Credit is now available to the customer." });
      setSelected(null);
    },
    onError: (e: { message?: string }) => toast({ title: "Credit not approved", description: e.message, variant: "destructive" }),
  });

  const totalFees = tastings.filter(t => t.paymentStatus === "paid").reduce((s, t) => s + (t.tastingFee || 0), 0);
  const creditsApproved = tastings.filter(t => t.creditEligible).length;
  const conversion = tastings.length ? Math.round((tastings.filter(t => ["credited", "feedback_received"].includes(t.status)).length / tastings.length) * 100) : 0;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-display font-bold">Tasting Management</h1>
        <p className="text-sm text-muted-foreground mt-1">Taste-first workflow, kitchen prep, feedback and eligible credits.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Tasting requests</p><p className="text-2xl font-bold">{tastings.length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Tasting fees collected</p><p className="text-2xl font-bold flex items-center"><IndianRupee className="h-5 w-5" />{totalFees.toLocaleString("en-IN")}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Credits approved</p><p className="text-2xl font-bold">{creditsApproved}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Tasting conversion</p><p className="text-2xl font-bold">{conversion}%</p></CardContent></Card>
      </div>

      <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-52"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {STATUSES.map(s => <SelectItem key={s} value={s}>{s.replace(/_/g, " ")}</SelectItem>)}
          </SelectContent>
        </Select>
        <p className="text-sm text-muted-foreground">{filtered.length} tasting(s)</p>
      </div>

      <div className="bg-background rounded-xl border overflow-x-auto">
        {isLoading ? (
          <div className="p-10 text-center text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin inline mr-2" />Loading tastings...</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-muted-foreground">
            <UtensilsCrossed className="h-8 w-8 mx-auto mb-2" />
            No tasting requests in this view.
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left px-4 py-3">Customer</th>
                <th className="text-left px-4 py-3">Event / Date</th>
                <th className="text-left px-4 py-3">Dishes</th>
                <th className="text-left px-4 py-3">Fee</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-left px-4 py-3">Rating</th>
                <th className="text-right px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(t => (
                <tr key={t.id} className="border-t hover:bg-muted/30">
                  <td className="px-4 py-3">
                    <p className="font-medium">{t.customerName}</p>
                    <p className="text-xs text-muted-foreground">{t.customerPhone}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p>{t.eventType}</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1"><CalendarDays className="h-3 w-3" />{t.tastingDate}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {(Array.isArray(t.selectedDishes) ? (t.selectedDishes as TastingDish[]) : []).slice(0, 3).map((d) => d.name).join(", ") || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <p>₹{t.tastingFee}</p>
                    <Badge className={t.paymentStatus === "paid" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}>{t.paymentStatus}</Badge>
                  </td>
                  <td className="px-4 py-3"><Badge className={statusStyle(t.status)}>{String(t.status).replace(/_/g, " ")}</Badge></td>
                  <td className="px-4 py-3">{t.rating ? <span className="flex items-center gap-1"><Star className="h-3 w-3 fill-amber-400 text-amber-400" />{t.rating}</span> : "—"}</td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <Button variant="outline" size="sm" onClick={() => { setSelected(t); setBookingTotal(""); }}>Manage</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Dialog open={selected !== null} onOpenChange={v => { if (!v) setSelected(null); }}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Tasting #{selected?.id}</DialogTitle></DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><p className="text-xs text-muted-foreground">Customer</p><p className="font-medium">{selected.customerName}</p><p>{selected.customerPhone}</p></div>
                <div><p className="text-xs text-muted-foreground">Event</p><p className="font-medium">{selected.eventType}</p><p>{selected.tentativeEventDate || "Date not set"} · {selected.guestCount} guests</p></div>
                <div><p className="text-xs text-muted-foreground">Tasting</p><p>{selected.tastingDate} · {selected.deliveryMode}</p></div>
                <div><p className="text-xs text-muted-foreground">Payment</p><p>₹{selected.tastingFee} · {selected.paymentStatus}</p></div>
              </div>

              <div>
                <p className="text-xs text-muted-foreground mb-1">Selected dishes</p>
                <div className="flex flex-wrap gap-2">
                  {(Array.isArray(selected.selectedDishes) ? (selected.selectedDishes as TastingDish[]) : []).map((d) => (
                    <Badge key={d.id} variant="outline">{d.name}</Badge>
                  ))}
                </div>
              </div>

              {selected.feedback && (
                <div className="bg-muted/40 rounded-lg p-3 text-sm">
                  <p className="font-medium flex items-center gap-1"><Star className="h-3 w-3" /> Feedback {selected.rating ? `(${selected.rating}/5)` : ""}</p>
                  <p className="text-muted-foreground mt-1">{selected.feedback}</p>
                </div>
              )}

              <div className="space-y-2">
                <Label>Update status</Label>
                <Select value={selected.status} onValueChange={v => { updateMutation.mutate({ id: selected.id, data: { status: v } }); setSelected({ ...selected, status: v }); }}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{STATUSES.map(s => <SelectItem key={s} value={s}>{s.replace(/_/g, " ")}</SelectItem>)}</SelectContent>
                </Select>
              </div>

              <div className="border-t pt-4 space-y-3">
                <p className="text-sm font-medium flex items-center gap-2"><CreditCard className="h-4 w-4" /> Tasting credit approval</p>
                <p className="text-xs text-muted-foreground">Credit is allowed only after a confirmed booking and verified advance payment, subject to the minimum booking value.</p>
                <div><Label>Final booking total (₹)</Label><Input type="number" value={bookingTotal} onChange={e => setBookingTotal(e.target.value)} placeholder="e.g. 25000" /></div>
                <div className="flex gap-4 text-sm">
                  <label className="flex items-center gap-2"><input type="checkbox" checked={bookingConfirmed} onChange={e => setBookingConfirmed(e.target.checked)} /> Booking confirmed</label>
                  <label className="flex items-center gap-2"><input type="checkbox" checked={advancePaid} onChange={e => setAdvancePaid(e.target.checked)} /> Advance paid</label>
                </div>
                <Button onClick={() => creditMutation.mutate(selected.id)} disabled={creditMutation.isPending || selected.creditEligible}>
                  <ChefHat className="h-4 w-4 mr-2" />
                  {selected.creditEligible ? `Credit approved (₹${selected.creditAmount})` : "Approve eligible credit"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminTastings;
