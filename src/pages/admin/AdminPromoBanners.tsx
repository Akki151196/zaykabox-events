import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ImageUpload } from "@/components/ImageUpload";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Pencil, Eye, EyeOff, Image, GripVertical, ExternalLink } from "lucide-react";
import type { PromoBanner } from "../../../shared/schema";

const positionOptions = [
  { value: "after-hero", label: "After Hero Section" },
  { value: "after-trust-badges", label: "After Trust Badges" },
  { value: "after-daily-dish", label: "After Daily Dish" },
  { value: "after-city-selector", label: "After City Selector" },
  { value: "after-services", label: "After Our Services" },
  { value: "after-showcase", label: "After Event Showcase" },
  { value: "after-how-it-works", label: "After How It Works" },
];

const positionLabels: Record<string, string> = Object.fromEntries(positionOptions.map(o => [o.value, o.label]));

const emptyForm = {
  title: "",
  imageUrl: "",
  linkUrl: "",
  position: "after-trust-badges",
  active: true,
  sortOrder: 0,
};

const AdminPromoBanners = () => {
  const queryClient = useQueryClient();
  const { data: rawBanners, isLoading } = useQuery<PromoBanner[]>({ queryKey: ["/api/promo-banners"] });
  const bannersList = rawBanners ?? [];

  const [open, setOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PromoBanner | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  const createMutation = useMutation({
    mutationFn: (data: typeof emptyForm) => apiRequest("POST", "/api/promo-banners", data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/promo-banners"] }); resetForm(); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...data }: typeof emptyForm & { id: number }) => apiRequest("PATCH", `/api/promo-banners/${id}`, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/promo-banners"] }); resetForm(); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/promo-banners/${id}`),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/promo-banners"] }); setDeleteConfirmId(null); },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: ({ id, active }: { id: number; active: boolean }) =>
      apiRequest("PATCH", `/api/promo-banners/${id}`, { active }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/promo-banners"] }),
  });

  const resetForm = () => { setOpen(false); setEditingItem(null); setForm({ ...emptyForm }); };

  const handleEdit = (item: PromoBanner) => {
    setEditingItem(item);
    setForm({
      title: item.title,
      imageUrl: item.imageUrl,
      linkUrl: item.linkUrl || "",
      position: item.position,
      active: item.active,
      sortOrder: item.sortOrder,
    });
    setOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingItem) {
      updateMutation.mutate({ id: editingItem.id, ...form });
    } else {
      createMutation.mutate(form);
    }
  };

  if (isLoading) return <div className="text-muted-foreground">Loading promotional banners...</div>;

  return (
    <div>
      <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
        <div>
          <h1 className="text-3xl font-display font-bold">Promotional Banners</h1>
          <p className="text-sm text-muted-foreground mt-1">Image banners displayed between sections on the homepage</p>
        </div>
        <Dialog open={open} onOpenChange={(v) => { if (!v) resetForm(); setOpen(v); }}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4 mr-2" /> Add Promo Banner</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingItem ? "Edit Promo Banner" : "Add Promo Banner"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="pb-title">Title / Label</Label>
                <Input
                  id="pb-title"
                  value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  required
                  placeholder="Summer Sale Banner"
                />
              </div>
              <div>
                <Label>Banner Image</Label>
                <ImageUpload value={form.imageUrl} onChange={(url) => setForm(f => ({ ...f, imageUrl: url }))} />
              </div>
              <div>
                <Label htmlFor="pb-link">Link URL (optional)</Label>
                <Input
                  id="pb-link"
                  value={form.linkUrl}
                  onChange={e => setForm(f => ({ ...f, linkUrl: e.target.value }))}
                  placeholder="/packages or https://example.com"
                />
                <p className="text-xs text-muted-foreground mt-1">Clicking the banner will navigate to this URL</p>
              </div>
              <div>
                <Label>Position on Homepage</Label>
                <Select value={form.position} onValueChange={v => setForm(f => ({ ...f, position: v }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {positionOptions.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="pb-sort">Sort Order</Label>
                  <Input
                    id="pb-sort"
                    type="number"
                    value={form.sortOrder}
                    onChange={e => setForm(f => ({ ...f, sortOrder: parseInt(e.target.value) || 0 }))}
                  />
                </div>
                <div className="flex items-center gap-3 pt-6">
                  <Switch
                    checked={form.active}
                    onCheckedChange={v => setForm(f => ({ ...f, active: v }))}
                  />
                  <Label>Active</Label>
                </div>
              </div>
              <Button
                type="submit"
                className="w-full"
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {editingItem ? "Update" : "Add"} Promo Banner
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-4">
        {bannersList.map((banner) => (
          <div
            key={banner.id}
            className={`bg-background rounded-lg border border-border overflow-hidden ${!banner.active ? "opacity-60" : ""}`}
          >
            <div className="flex flex-col sm:flex-row">
              <div className="sm:w-64 h-36 sm:h-auto overflow-hidden bg-muted flex-shrink-0 relative">
                {banner.imageUrl ? (
                  <img
                    src={banner.imageUrl}
                    alt={banner.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center">
                    <Image className="h-12 w-12 text-muted-foreground" />
                  </div>
                )}
                {!banner.active && (
                  <div className="absolute top-2 left-2">
                    <Badge variant="secondary" className="text-xs">Hidden</Badge>
                  </div>
                )}
              </div>
              <div className="flex-1 p-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-lg">{banner.title}</h3>
                      <Badge variant="outline" className="text-xs">
                        <GripVertical className="h-3 w-3 mr-1" /> {banner.sortOrder}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <Badge variant="secondary" className="text-xs">
                        {positionLabels[banner.position] || banner.position}
                      </Badge>
                      {banner.linkUrl && (
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <ExternalLink className="h-3 w-3" /> {banner.linkUrl}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => toggleActiveMutation.mutate({ id: banner.id, active: !banner.active })}
                      title={banner.active ? "Hide" : "Show"}
                    >
                      {banner.active ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEdit(banner)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    {deleteConfirmId === banner.id ? (
                      <div className="flex gap-1">
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => deleteMutation.mutate(banner.id)}
                          disabled={deleteMutation.isPending}
                        >
                          Confirm
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteConfirmId(null)}
                        >
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeleteConfirmId(banner.id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {bannersList.length === 0 && (
        <div className="text-center text-muted-foreground py-12">
          No promotional banners found. Add your first promo banner above.
        </div>
      )}
    </div>
  );
};

export default AdminPromoBanners;
