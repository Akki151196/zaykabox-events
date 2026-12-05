import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { FileText, Loader2, IndianRupee, CalendarDays, Users } from "lucide-react";
import type { Quotation } from "../../../shared/schema";

type QuotationLineItem = { name: string; quantity?: number; lineTotal?: number };

const STATUSES = ["requested", "draft", "sent", "approved", "accepted", "rejected", "expired", "cancelled"];

const statusStyle = (status: string) => {
  if (["approved", "accepted"].includes(status)) return "bg-green-100 text-green-700";
  if (["sent"].includes(status)) return "bg-blue-100 text-blue-700";
  if (["rejected", "expired", "cancelled"].includes(status)) return "bg-red-100 text-red-700";
  return "bg-amber-100 text-amber-700";
};

const AdminQuotations = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState<Quotation | null>(null);
  const [status, setStatus] = useState("requested");
  const [discount, setDiscount] = useState("0");
  const [notes, setNotes] = useState("");
  const [validUntil, setValidUntil] = useState("");

  const { data: quotations = [], isLoading } = useQuery<Quotation[]>({ queryKey: ["/api/quotations"] });

  const filtered = useMemo(
    () => filter === "all" ? quotations : quotations.filter(q => q.status === filter),
    [quotations, filter]
  );

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Record<string, unknown> }) => apiRequest("PATCH", `/api/quotations/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/quotations"] });
      toast({ title: "Quotation updated" });
      setSelected(null);
    },
    onError: (e: { message?: string }) => toast({ title: "Update failed", description: e.message, variant: "destructive" }),
  });

  const openManage = (q: Quotation) => {
    setSelected(q);
    setStatus(q.status);
    setDiscount(String(q.discount || 0));
    setNotes(q.notes || "");
    setValidUntil(q.validUntil || "");
  };

  const save = () => {
    if (!selected) return;
    updateMutation.mutate({
      id: selected.id,
      data: { status, discount: Number(discount) || 0, notes, validUntil },
    });
  };

  const totalValue = quotations.reduce((s, q) => s + (q.total || 0), 0);
  const pending = quotations.filter(q => ["requested", "draft", "sent"].includes(q.status)).length;
  const accepted = quotations.filter(q => ["approved", "accepted"].includes(q.status)).length;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-display font-bold">Quotation Management</h1>
        <p className="text-sm text-muted-foreground mt-1">Server-priced estimates, revisions, approvals and validity.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Total quotations</p><p className="text-2xl font-bold">{quotations.length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Pipeline value</p><p className="text-2xl font-bold flex items-center"><IndianRupee className="h-5 w-5" />{totalValue.toLocaleString("en-IN")}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Pending action</p><p className="text-2xl font-bold">{pending}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Approved / accepted</p><p className="text-2xl font-bold">{accepted}</p></CardContent></Card>
      </div>

      <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-52"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
        <p className="text-sm text-muted-foreground">{filtered.length} quotation(s)</p>
      </div>

      <div className="bg-background rounded-xl border overflow-x-auto">
        {isLoading ? (
          <div className="p-10 text-center text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin inline mr-2" />Loading quotations...</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-muted-foreground"><FileText className="h-8 w-8 mx-auto mb-2" />No quotations in this view.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left px-4 py-3">Customer</th>
                <th className="text-left px-4 py-3">Event</th>
                <th className="text-left px-4 py-3">Guests</th>
                <th className="text-left px-4 py-3">Total</th>
                <th className="text-left px-4 py-3">Advance</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-left px-4 py-3">Valid Until</th>
                <th className="text-right px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(q => (
                <tr key={q.id} className="border-t hover:bg-muted/30">
                  <td className="px-4 py-3"><p className="font-medium">{q.customerName}</p><p className="text-xs text-muted-foreground">{q.customerPhone}</p></td>
                  <td className="px-4 py-3"><p>{q.occasion || "Event"}</p><p className="text-xs text-muted-foreground flex items-center gap-1"><CalendarDays className="h-3 w-3" />{q.eventDate || "TBD"}</p></td>
                  <td className="px-4 py-3"><span className="flex items-center gap-1"><Users className="h-3 w-3" />{q.guestCount}</span></td>
                  <td className="px-4 py-3 font-medium">₹{(q.total || 0).toLocaleString("en-IN")}</td>
                  <td className="px-4 py-3">₹{(q.advanceAmount || 0).toLocaleString("en-IN")}</td>
                  <td className="px-4 py-3"><Badge className={statusStyle(q.status)}>{q.status}</Badge></td>
                  <td className="px-4 py-3 text-xs">{q.validUntil || "—"}</td>
                  <td className="px-4 py-3 text-right"><Button variant="outline" size="sm" onClick={() => openManage(q)}>Manage</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Dialog open={selected !== null} onOpenChange={v => { if (!v) setSelected(null); }}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Quotation #{selected?.id}</DialogTitle></DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><p className="text-xs text-muted-foreground">Customer</p><p className="font-medium">{selected.customerName}</p><p>{selected.customerPhone}</p></div>
                <div><p className="text-xs text-muted-foreground">Event</p><p>{selected.eventDate || "TBD"} · {selected.guestCount} guests</p></div>
              </div>

              <div>
                <p className="text-xs text-muted-foreground mb-2">Line items</p>
                <div className="space-y-1 max-h-48 overflow-y-auto">
                  {(Array.isArray(selected.items) ? (selected.items as QuotationLineItem[]) : []).map((item, i: number) => (
                    <div key={i} className="flex justify-between text-sm border-b py-1">
                      <span>{item.name} <span className="text-xs text-muted-foreground">× {item.quantity || 1}</span></span>
                      <span>₹{(item.lineTotal || 0).toLocaleString("en-IN")}</span>
                    </div>
                  ))}
                </div>
                <div className="text-sm mt-2 space-y-1">
                  <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>₹{(selected.subtotal || 0).toLocaleString("en-IN")}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Service + delivery</span><span>₹{((selected.serviceCharge || 0) + (selected.deliveryFee || 0)).toLocaleString("en-IN")}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">GST</span><span>₹{(selected.tax || 0).toLocaleString("en-IN")}</span></div>
                  <div className="flex justify-between font-bold"><span>Total</span><span>₹{(selected.total || 0).toLocaleString("en-IN")}</span></div>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Discount (₹)</Label><Input type="number" value={discount} onChange={e => setDiscount(e.target.value)} /></div>
                <div><Label>Valid until</Label><Input type="date" value={validUntil} onChange={e => setValidUntil(e.target.value)} /></div>
              </div>
              <div><Label>Notes to customer</Label><Textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Revision notes, exclusions, terms..." /></div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setSelected(null)}>Cancel</Button>
                <Button onClick={save} disabled={updateMutation.isPending}>{updateMutation.isPending ? "Saving..." : "Save quotation"}</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminQuotations;
