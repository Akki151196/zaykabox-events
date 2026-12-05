import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { bulkMutate } from "@/lib/adminBulk";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ImageUpload } from "@/components/ImageUpload";
import { SafeImage } from "@/components/SafeImage";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import BulkActionBar from "@/components/admin/BulkActionBar";
import BulkImportDialog from "@/components/admin/BulkImportDialog";
import { useBulkSelection } from "@/hooks/use-bulk-selection";
import { downloadCsv } from "@/lib/csv";
import { Plus, Trash2, Pencil, Eye, EyeOff, Star } from "lucide-react";
import type { Testimonial } from "../../../shared/schema";

const eventTypeOptions = ["Wedding", "Corporate", "Birthday", "Anniversary", "Other"];

const emptyForm = {
  clientName: "",
  clientImage: "",
  eventType: "Wedding",
  rating: 5,
  quote: "",
  videoUrl: "",
};

const AdminTestimonials = () => {
  const queryClient = useQueryClient();
  const { data: rawTestimonials, isLoading } = useQuery<Testimonial[]>({ queryKey: ["/api/testimonials"] });
  const testimonials = rawTestimonials ?? [];

  const [open, setOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Testimonial | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [filterType, setFilterType] = useState("all");

  const createMutation = useMutation({
    mutationFn: (data: Record<string, unknown>) => apiRequest("POST", "/api/testimonials", data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/testimonials"] }); resetForm(); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...data }: { id: number; [k: string]: unknown }) => apiRequest("PATCH", `/api/testimonials/${id}`, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/testimonials"] }); resetForm(); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/testimonials/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/testimonials"] }),
  });

  const toggleActiveMutation = useMutation({
    mutationFn: ({ id, active }: { id: number; active: boolean }) =>
      apiRequest("PATCH", `/api/testimonials/${id}`, { active }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/testimonials"] }),
  });

  const resetForm = () => { setOpen(false); setEditingItem(null); setForm({ ...emptyForm }); };

  const handleEdit = (item: Testimonial) => {
    setEditingItem(item);
    setForm({
      clientName: item.clientName,
      clientImage: item.clientImage || "",
      eventType: item.eventType,
      rating: item.rating,
      quote: item.quote,
      videoUrl: item.videoUrl || "",
    });
    setOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = { ...form, active: true };
    if (editingItem) {
      updateMutation.mutate({ id: editingItem.id, ...data });
    } else {
      createMutation.mutate(data);
    }
  };

  const filteredItems = testimonials.filter((t: Testimonial) => {
    if (filterType === "all") return true;
    if (filterType === "active") return t.active;
    if (filterType === "hidden") return !t.active;
    return t.eventType === filterType;
  });

  const bulk = useBulkSelection(filteredItems);
  const bulkSetActive = async (ids: string[], active: boolean) => {
    await bulkMutate("testimonials", "update", ids, { active });
    queryClient.invalidateQueries({ queryKey: ["/api/testimonials"] });
  };
  const bulkDelete = async (ids: string[]) => {
    await bulkMutate("testimonials", "delete", ids);
    queryClient.invalidateQueries({ queryKey: ["/api/testimonials"] });
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${i < rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`}
      />
    ));
  };

  if (isLoading) return <div className="text-muted-foreground">Loading testimonials...</div>;

  return (
    <div>
      <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
        <h1 className="text-3xl font-display font-bold" data-testid="text-testimonials-title">Manage Testimonials</h1>
        <div className="flex items-center gap-2 flex-wrap">
          <BulkImportDialog
            title="Testimonials"
            noun="testimonial"
            endpoint="/api/testimonials"
            fields={[
              { name: "clientName", label: "Client Name", required: true, sample: "Priya Sharma" },
              { name: "eventType", label: "Event Type", type: "select", required: true, options: eventTypeOptions.map((type) => ({ value: type, label: type })) },
              { name: "rating", label: "Rating (1-5)", type: "number", defaultValue: 5 },
              { name: "quote", label: "Quote", type: "textarea", required: true, sample: "The food and service were outstanding." },
              { name: "clientImage", label: "Client Image URL" },
              { name: "videoUrl", label: "Video URL" },
              { name: "active", label: "Active", type: "switch", defaultValue: true },
            ]}
            existingNames={testimonials.map((item: Testimonial) => item.clientName)}
            nameKey="clientName"
            onImported={() => queryClient.invalidateQueries({ queryKey: ["/api/testimonials"] })}
          />
          <Dialog open={open} onOpenChange={(v) => { if (!v) resetForm(); setOpen(v); }}>
            <DialogTrigger asChild>
              <Button data-testid="button-add-testimonial"><Plus className="h-4 w-4 mr-2" /> Add Testimonial</Button>
            </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingItem ? "Edit Testimonial" : "Create New Testimonial"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <Label htmlFor="t-name">Client Name</Label>
                  <Input id="t-name" value={form.clientName} onChange={e => setForm(f => ({ ...f, clientName: e.target.value }))} required data-testid="input-client-name" />
                </div>
                <div className="col-span-2">
                  <Label>Client Image</Label>
                  <ImageUpload value={form.clientImage} onChange={(url) => setForm(f => ({ ...f, clientImage: url }))} />
                </div>
                <div>
                  <Label>Event Type</Label>
                  <Select value={form.eventType} onValueChange={v => setForm(f => ({ ...f, eventType: v }))}>
                    <SelectTrigger data-testid="select-event-type"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {eventTypeOptions.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Rating</Label>
                  <div className="flex gap-1 mt-1">
                    {Array.from({ length: 5 }, (_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setForm(f => ({ ...f, rating: i + 1 }))}
                        data-testid={`button-rating-${i + 1}`}
                      >
                        <Star className={`h-6 w-6 cursor-pointer ${i < form.rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`} />
                      </button>
                    ))}
                  </div>
                </div>
                <div className="col-span-2">
                  <Label htmlFor="t-quote">Quote</Label>
                  <Textarea id="t-quote" value={form.quote} onChange={e => setForm(f => ({ ...f, quote: e.target.value }))} required rows={4} data-testid="input-quote" />
                </div>
                <div className="col-span-2">
                  <Label htmlFor="t-video">Video URL (optional)</Label>
                  <Input id="t-video" value={form.videoUrl} onChange={e => setForm(f => ({ ...f, videoUrl: e.target.value }))} placeholder="https://youtube.com/watch?v=..." data-testid="input-video-url" />
                </div>
              </div>
              <Button type="submit" className="w-full" disabled={createMutation.isPending || updateMutation.isPending} data-testid="button-save-testimonial">
                {editingItem ? "Update" : "Create"} Testimonial
              </Button>
            </form>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      <div className="flex gap-2 mb-6 flex-wrap">
        {[
          { value: "all", label: "All" },
          { value: "active", label: "Active" },
          { value: "hidden", label: "Hidden" },
          ...eventTypeOptions.map(e => ({ value: e, label: e })),
        ].map(f => (
          <Badge
            key={f.value}
            variant={filterType === f.value ? "default" : "outline"}
            className="cursor-pointer"
            onClick={() => setFilterType(f.value)}
            data-testid={`filter-${f.value}`}
          >
            {f.label}
          </Badge>
        ))}
      </div>

      <BulkActionBar
        count={bulk.selectedCount}
        ids={bulk.selectedIds}
        noun="testimonial"
        onSelectAll={bulk.toggleAll}
        allSelected={bulk.allSelected}
        onClear={bulk.clear}
        onDelete={bulkDelete}
        actions={[
          { label: "Show", icon: Eye, onClick: (ids) => bulkSetActive(ids, true) },
          { label: "Hide", icon: EyeOff, onClick: (ids) => bulkSetActive(ids, false) },
        ]}
        onExport={() =>
          downloadCsv(
            "testimonials",
            filteredItems.map((t: Testimonial) => ({
              id: t.id,
              clientName: t.clientName,
              eventType: t.eventType,
              rating: t.rating,
              quote: t.quote,
              active: t.active,
            }))
          )
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredItems.map((t: Testimonial) => (
          <div key={t.id} className={`bg-background rounded-2xl border border-border overflow-hidden ${!t.active ? "opacity-60" : ""}`} data-testid={`card-testimonial-${t.id}`}>
            <div className="p-6">
              <div className="flex items-start justify-between mb-3 gap-2">
                <Checkbox
                  checked={bulk.isSelected(t.id)}
                  onCheckedChange={() => bulk.toggle(t.id)}
                  aria-label={`Select testimonial from ${t.clientName}`}
                  className="mt-1"
                />
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  {t.clientImage && (
                    <div className="h-12 w-12 rounded-full overflow-hidden flex-shrink-0 border border-border">
                      <SafeImage src={t.clientImage} alt={t.clientName} className="h-full w-full object-cover" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-lg font-bold" data-testid={`text-client-name-${t.id}`}>{t.clientName}</h3>
                      {!t.active && <Badge variant="secondary" className="text-xs">Hidden</Badge>}
                    </div>
                    <div className="flex items-center gap-1" data-testid={`text-rating-${t.id}`}>
                      {renderStars(t.rating)}
                    </div>
                  </div>
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  <Button variant="ghost" size="icon" onClick={() => toggleActiveMutation.mutate({ id: t.id, active: !t.active })} title={t.active ? "Hide" : "Show"} data-testid={`button-toggle-testimonial-${t.id}`}>
                    {t.active ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleEdit(t)} data-testid={`button-edit-testimonial-${t.id}`}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate(t.id)} data-testid={`button-delete-testimonial-${t.id}`}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
              <p className="text-sm text-muted-foreground line-clamp-4 mb-3" data-testid={`text-quote-${t.id}`}>"{t.quote}"</p>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" data-testid={`badge-event-type-${t.id}`}>{t.eventType}</Badge>
                {t.videoUrl && <Badge variant="secondary">Has Video</Badge>}
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredItems.length === 0 && (
        <div className="text-center text-muted-foreground py-12" data-testid="text-no-testimonials">
          No testimonials found. Add your first testimonial above.
        </div>
      )}
    </div>
  );
};

export default AdminTestimonials;
