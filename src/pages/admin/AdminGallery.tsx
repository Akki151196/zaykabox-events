import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Pencil, Eye, EyeOff, Image } from "lucide-react";

const eventTypeOptions = ["Wedding", "Corporate", "Birthday", "Anniversary", "Other"];

const emptyForm = {
  imageUrl: "",
  caption: "",
  eventType: "Wedding",
};

const AdminGallery = () => {
  const queryClient = useQueryClient();
  const { data: rawGallery, isLoading } = useQuery<any[]>({ queryKey: ["/api/gallery"] });
  const galleryItems = rawGallery ?? [];

  const [open, setOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [filterType, setFilterType] = useState("all");

  const createMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/gallery", data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/gallery"] }); resetForm(); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...data }: any) => apiRequest("PATCH", `/api/gallery/${id}`, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/gallery"] }); resetForm(); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/gallery/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/gallery"] }),
  });

  const toggleActiveMutation = useMutation({
    mutationFn: ({ id, active }: { id: number; active: boolean }) =>
      apiRequest("PATCH", `/api/gallery/${id}`, { active }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/gallery"] }),
  });

  const resetForm = () => { setOpen(false); setEditingItem(null); setForm({ ...emptyForm }); };

  const handleEdit = (item: any) => {
    setEditingItem(item);
    setForm({
      imageUrl: item.imageUrl,
      caption: item.caption || "",
      eventType: item.eventType,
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

  const filteredItems = galleryItems.filter((g: any) => {
    if (filterType === "all") return true;
    if (filterType === "active") return g.active;
    if (filterType === "hidden") return !g.active;
    return g.eventType === filterType;
  });

  if (isLoading) return <div className="text-muted-foreground">Loading gallery...</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-display font-bold" data-testid="text-gallery-title">Manage Gallery</h1>
        <Dialog open={open} onOpenChange={(v) => { if (!v) resetForm(); setOpen(v); }}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-gallery"><Plus className="h-4 w-4 mr-2" /> Add Image</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingItem ? "Edit Gallery Item" : "Add Gallery Image"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="g-url">Image URL</Label>
                <Input id="g-url" value={form.imageUrl} onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))} required placeholder="https://example.com/image.jpg" data-testid="input-image-url" />
                {form.imageUrl && (
                  <div className="mt-2 rounded-lg overflow-hidden border border-border h-48 w-full">
                    <img src={form.imageUrl} alt="Preview" className="h-full w-full object-cover" onError={(e) => (e.currentTarget.style.display = "none")} data-testid="img-preview" />
                  </div>
                )}
              </div>
              <div>
                <Label htmlFor="g-caption">Caption</Label>
                <Input id="g-caption" value={form.caption} onChange={e => setForm(f => ({ ...f, caption: e.target.value }))} placeholder="Describe this image" data-testid="input-caption" />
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
              <Button type="submit" className="w-full" disabled={createMutation.isPending || updateMutation.isPending} data-testid="button-save-gallery">
                {editingItem ? "Update" : "Add"} Image
              </Button>
            </form>
          </DialogContent>
        </Dialog>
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

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredItems.map((g: any) => (
          <div key={g.id} className={`bg-background rounded-2xl border border-border overflow-hidden ${!g.active ? "opacity-60" : ""}`} data-testid={`card-gallery-${g.id}`}>
            <div className="h-48 w-full overflow-hidden bg-muted relative">
              {g.imageUrl ? (
                <img src={g.imageUrl} alt={g.caption || "Gallery image"} className="h-full w-full object-cover" data-testid={`img-gallery-${g.id}`} />
              ) : (
                <div className="h-full w-full flex items-center justify-center">
                  <Image className="h-12 w-12 text-muted-foreground" />
                </div>
              )}
              {!g.active && (
                <div className="absolute top-2 left-2">
                  <Badge variant="secondary" className="text-xs">Hidden</Badge>
                </div>
              )}
            </div>
            <div className="p-4">
              <div className="flex items-start justify-between gap-2 mb-2">
                <p className="text-sm font-medium line-clamp-2 min-w-0" data-testid={`text-caption-${g.id}`}>{g.caption || "No caption"}</p>
                <div className="flex gap-1 flex-shrink-0">
                  <Button variant="ghost" size="icon" onClick={() => toggleActiveMutation.mutate({ id: g.id, active: !g.active })} title={g.active ? "Hide" : "Show"} data-testid={`button-toggle-gallery-${g.id}`}>
                    {g.active ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleEdit(g)} data-testid={`button-edit-gallery-${g.id}`}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate(g.id)} data-testid={`button-delete-gallery-${g.id}`}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
              <Badge variant="outline" data-testid={`badge-event-type-${g.id}`}>{g.eventType}</Badge>
            </div>
          </div>
        ))}
      </div>

      {filteredItems.length === 0 && (
        <div className="text-center text-muted-foreground py-12" data-testid="text-no-gallery">
          No gallery images found. Add your first image above.
        </div>
      )}
    </div>
  );
};

export default AdminGallery;
