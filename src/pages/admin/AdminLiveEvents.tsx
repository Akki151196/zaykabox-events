import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Radio, MapPin, Star, MessageSquare } from "lucide-react";
import type { LiveEvent } from "../../../shared/schema";

const liveStatuses = [
  { value: "scheduled", label: "Scheduled", color: "secondary" },
  { value: "preparing", label: "Preparing in Kitchen", color: "default" },
  { value: "in_transit", label: "In Transit", color: "default" },
  { value: "arrived", label: "Arrived at Venue", color: "default" },
  { value: "setup", label: "Setup in Progress", color: "default" },
  { value: "serving", label: "Serving Live", color: "default" },
  { value: "completed", label: "Completed", color: "default" },
];
const statusColor: Record<string, string> = {
  scheduled: "bg-gray-100 text-gray-700", preparing: "bg-blue-100 text-blue-700",
  in_transit: "bg-yellow-100 text-yellow-700", arrived: "bg-orange-100 text-orange-700",
  setup: "bg-purple-100 text-purple-700", serving: "bg-green-100 text-green-700",
  completed: "bg-slate-100 text-slate-600",
};

const emptyForm = {
  orderId: 0,
  currentStatus: "scheduled",
  guestFeedback: "",
  guestRating: 0,
  catererLocation: { address: "", lat: "", lng: "" },
};

const AdminLiveEvents = () => {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<LiveEvent | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [search, setSearch] = useState("");

  const { data: events = [], isLoading } = useQuery<LiveEvent[]>({ queryKey: ["/api/live-events"] });

  const filtered = events.filter(e => {
    if (search && !String(e.orderId).includes(search)) return false;
    return true;
  });

  const upsertMutation = useMutation({
    mutationFn: (data: typeof emptyForm) => {
      const loc = data.catererLocation.lat ? { lat: data.catererLocation.lat, lng: data.catererLocation.lng, address: data.catererLocation.address } : null;
      return apiRequest("POST", "/api/live-events", {
        orderId: data.orderId,
        currentStatus: data.currentStatus,
        guestFeedback: data.guestFeedback || null,
        guestRating: data.guestRating || null,
        catererLocation: loc,
      });
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/live-events"] }); resetForm(); },
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<typeof emptyForm> }) => {
      const loc = (data.catererLocation as { lat?: string } | null)?.lat ? data.catererLocation : null;
      return apiRequest("PATCH", `/api/live-events/${id}`, {
        currentStatus: data.currentStatus,
        guestFeedback: data.guestFeedback || null,
        guestRating: data.guestRating || null,
        catererLocation: loc,
      });
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/live-events"] }); resetForm(); },
  });

  const resetForm = () => { setOpen(false); setEditingItem(null); setForm({ ...emptyForm }); };
  const handleEdit = (item: LiveEvent) => {
    setEditingItem(item);
    const loc = (item.catererLocation as { address?: string; lat?: string; lng?: string } | null) || {};
    setForm({
      orderId: item.orderId || 0,
      currentStatus: item.currentStatus,
      guestFeedback: item.guestFeedback || "",
      guestRating: item.guestRating || 0,
      catererLocation: { address: loc.address || "", lat: loc.lat || "", lng: loc.lng || "" },
    });
    setOpen(true);
  };
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingItem) updateMutation.mutate({ id: editingItem.id, data: form });
    else upsertMutation.mutate(form);
  };

  const serving = events.filter(e => e.currentStatus === "serving").length;
  const intransit = events.filter(e => e.currentStatus === "in_transit").length;
  const completed = events.filter(e => e.currentStatus === "completed").length;

  if (isLoading) return <div className="text-muted-foreground">Loading live events...</div>;

  return (
    <div>
      <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
        <div className="flex items-center gap-3">
          <Radio className="h-7 w-7 text-red-500" />
          <div>
            <h1 className="text-3xl font-display font-bold">Live Events</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Track real-time event status and caterer locations</p>
          </div>
        </div>
        <Dialog open={open} onOpenChange={v => { if (!v) resetForm(); setOpen(v); }}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4 mr-2" /> Track New Event</Button>
          </DialogTrigger>
          <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>{editingItem ? "Update Live Event" : "Track Live Event"}</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              {!editingItem && (
                <div>
                  <Label>Order ID *</Label>
                  <Input type="number" value={form.orderId || ""} onChange={e => setForm(f => ({ ...f, orderId: Number(e.target.value) }))} required placeholder="e.g. 42" min={1} />
                </div>
              )}
              <div>
                <Label>Current Status</Label>
                <Select value={form.currentStatus} onValueChange={v => setForm(f => ({ ...f, currentStatus: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{liveStatuses.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Caterer Location (optional)</Label>
                <Input placeholder="e.g. Bandra West, Mumbai" value={form.catererLocation.address} onChange={e => setForm(f => ({ ...f, catererLocation: { ...f.catererLocation, address: e.target.value } }))} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label>Latitude</Label>
                  <Input placeholder="19.0760" value={form.catererLocation.lat} onChange={e => setForm(f => ({ ...f, catererLocation: { ...f.catererLocation, lat: e.target.value } }))} />
                </div>
                <div>
                  <Label>Longitude</Label>
                  <Input placeholder="72.8777" value={form.catererLocation.lng} onChange={e => setForm(f => ({ ...f, catererLocation: { ...f.catererLocation, lng: e.target.value } }))} />
                </div>
              </div>
              <div>
                <Label>Guest Feedback</Label>
                <Textarea value={form.guestFeedback} onChange={e => setForm(f => ({ ...f, guestFeedback: e.target.value }))} rows={2} placeholder="Feedback from guests..." />
              </div>
              <div>
                <Label>Guest Rating (1-5)</Label>
                <Input type="number" min={0} max={5} value={form.guestRating || ""} onChange={e => setForm(f => ({ ...f, guestRating: Number(e.target.value) }))} placeholder="e.g. 5" />
              </div>
              <Button type="submit" className="w-full" disabled={upsertMutation.isPending || updateMutation.isPending}>
                {editingItem ? "Update" : "Start Tracking"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 sm:grid-cols-3 mb-6">
        <div className="rounded-xl border border-border bg-background p-4">
          <div className="text-sm text-muted-foreground mb-1 flex items-center gap-2"><Radio className="h-4 w-4 text-red-500" /> Live Now</div>
          <div className="text-2xl font-bold text-red-500">{serving}</div>
        </div>
        <div className="rounded-xl border border-border bg-background p-4">
          <div className="text-sm text-muted-foreground mb-1">In Transit</div>
          <div className="text-2xl font-bold text-yellow-600">{intransit}</div>
        </div>
        <div className="rounded-xl border border-border bg-background p-4">
          <div className="text-sm text-muted-foreground mb-1">Completed Today</div>
          <div className="text-2xl font-bold">{completed}</div>
        </div>
      </div>

      <div className="mb-4">
        <Input placeholder="Search by Order ID..." value={search} onChange={e => setSearch(e.target.value)} className="max-w-xs" />
      </div>

      <div className="space-y-4">
        {filtered.map(ev => {
          const statusInfo = liveStatuses.find(s => s.value === ev.currentStatus);
          const loc = (ev.catererLocation as { address?: string; lat?: string; lng?: string } | null) || {};
          return (
            <div key={ev.id} className="rounded-xl border border-border bg-background p-5">
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-3">
                  <div className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full ${statusColor[ev.currentStatus] || "bg-gray-100 text-gray-700"}`}>
                    {ev.currentStatus === "serving" && <span className="h-2 w-2 bg-red-500 rounded-full animate-pulse" />}
                    {statusInfo?.label || ev.currentStatus}
                  </div>
                  <span className="text-muted-foreground text-sm">Order #{ev.orderId}</span>
                </div>
                <Button variant="ghost" size="icon" onClick={() => handleEdit(ev)}><Pencil className="h-4 w-4" /></Button>
              </div>
              <div className="grid gap-2 text-sm">
                {loc.address && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5" />
                    {loc.address}
                    {loc.lat && loc.lng && <span className="text-xs">({loc.lat}, {loc.lng})</span>}
                  </div>
                )}
                {ev.guestFeedback && (
                  <div className="flex items-start gap-2 text-muted-foreground">
                    <MessageSquare className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
                    <span className="text-xs">{ev.guestFeedback}</span>
                  </div>
                )}
                {ev.guestRating ? (
                  <div className="flex items-center gap-1 text-yellow-500 text-xs">
                    {Array.from({ length: ev.guestRating }).map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-current" />)}
                    <span className="text-muted-foreground ml-1">({ev.guestRating}/5)</span>
                  </div>
                ) : null}
              </div>
              <div className="text-xs text-muted-foreground mt-2">Last updated: {new Date(ev.updatedAt).toLocaleString("en-IN")}</div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center text-muted-foreground py-12">No live events tracked yet. Click "Track New Event" to begin.</div>
      )}
    </div>
  );
};

export default AdminLiveEvents;
