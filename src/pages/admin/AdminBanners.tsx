import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Pencil, Eye, EyeOff, Image, GripVertical } from "lucide-react";
import type { Banner } from "../../../shared/schema";

const emptyForm = {
  title: "",
  subtitle: "",
  imageUrl: "",
  buttonText: "",
  buttonLink: "",
  active: true,
  sortOrder: 0,
};

const AdminBanners = () => {
  const queryClient = useQueryClient();
  const { data: rawBanners, isLoading } = useQuery<Banner[]>({ queryKey: ["/api/banners"] });
  const bannersList = rawBanners ?? [];

  const [open, setOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Banner | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  const createMutation = useMutation({
    mutationFn: (data: typeof emptyForm) => apiRequest("POST", "/api/banners", data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/banners"] }); resetForm(); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...data }: typeof emptyForm & { id: number }) => apiRequest("PATCH", `/api/banners/${id}`, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/banners"] }); resetForm(); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/banners/${id}`),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/banners"] }); setDeleteConfirmId(null); },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: ({ id, active }: { id: number; active: boolean }) =>
      apiRequest("PATCH", `/api/banners/${id}`, { active }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/banners"] }),
  });

  const resetForm = () => { setOpen(false); setEditingItem(null); setForm({ ...emptyForm }); };

  const handleEdit = (item: Banner) => {
    setEditingItem(item);
    setForm({
      title: item.title,
      subtitle: item.subtitle || "",
      imageUrl: item.imageUrl,
      buttonText: item.buttonText || "",
      buttonLink: item.buttonLink || "",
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

  if (isLoading) return <div className="text-muted-foreground">Loading banners...</div>;

  return (
    <div>
      <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
        <div>
          <h1 className="text-3xl font-display font-bold" data-testid="text-banners-title">Manage Banners</h1>
          <p className="text-sm text-muted-foreground mt-1">Hero banners displayed on the homepage</p>
        </div>
        <Dialog open={open} onOpenChange={(v) => { if (!v) resetForm(); setOpen(v); }}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-banner"><Plus className="h-4 w-4 mr-2" /> Add Banner</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingItem ? "Edit Banner" : "Add Banner"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="b-title">Title</Label>
                <Input
                  id="b-title"
                  value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  required
                  placeholder="Unforgettable Flavors for Every Occasion"
                  data-testid="input-banner-title"
                />
              </div>
              <div>
                <Label htmlFor="b-subtitle">Subtitle</Label>
                <Textarea
                  id="b-subtitle"
                  value={form.subtitle}
                  onChange={e => setForm(f => ({ ...f, subtitle: e.target.value }))}
                  placeholder="From intimate gatherings to grand weddings..."
                  className="resize-none"
                  data-testid="input-banner-subtitle"
                />
              </div>
              <div>
                <Label htmlFor="b-image">Image URL</Label>
                <Input
                  id="b-image"
                  value={form.imageUrl}
                  onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))}
                  required
                  placeholder="https://example.com/hero-image.jpg"
                  data-testid="input-banner-image"
                />
                {form.imageUrl && (
                  <div className="mt-2 rounded-lg overflow-hidden border border-border h-40 w-full">
                    <img
                      src={form.imageUrl}
                      alt="Preview"
                      className="h-full w-full object-cover"
                      onError={(e) => (e.currentTarget.style.display = "none")}
                      data-testid="img-banner-preview"
                    />
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="b-btn-text">Button Text</Label>
                  <Input
                    id="b-btn-text"
                    value={form.buttonText}
                    onChange={e => setForm(f => ({ ...f, buttonText: e.target.value }))}
                    placeholder="View Packages"
                    data-testid="input-banner-button-text"
                  />
                </div>
                <div>
                  <Label htmlFor="b-btn-link">Button Link</Label>
                  <Input
                    id="b-btn-link"
                    value={form.buttonLink}
                    onChange={e => setForm(f => ({ ...f, buttonLink: e.target.value }))}
                    placeholder="/packages"
                    data-testid="input-banner-button-link"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="b-sort">Sort Order</Label>
                  <Input
                    id="b-sort"
                    type="number"
                    value={form.sortOrder}
                    onChange={e => setForm(f => ({ ...f, sortOrder: parseInt(e.target.value) || 0 }))}
                    data-testid="input-banner-sort"
                  />
                </div>
                <div className="flex items-center gap-3 pt-6">
                  <Switch
                    checked={form.active}
                    onCheckedChange={v => setForm(f => ({ ...f, active: v }))}
                    data-testid="switch-banner-active"
                  />
                  <Label>Active</Label>
                </div>
              </div>
              <Button
                type="submit"
                className="w-full"
                disabled={createMutation.isPending || updateMutation.isPending}
                data-testid="button-save-banner"
              >
                {editingItem ? "Update" : "Add"} Banner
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
            data-testid={`card-banner-${banner.id}`}
          >
            <div className="flex flex-col sm:flex-row">
              <div className="sm:w-64 h-40 sm:h-auto overflow-hidden bg-muted flex-shrink-0 relative">
                {banner.imageUrl ? (
                  <img
                    src={banner.imageUrl}
                    alt={banner.title}
                    className="h-full w-full object-cover"
                    data-testid={`img-banner-${banner.id}`}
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
                      <h3 className="font-semibold text-lg" data-testid={`text-banner-title-${banner.id}`}>{banner.title}</h3>
                      <Badge variant="outline" className="text-xs" data-testid={`badge-sort-${banner.id}`}>
                        <GripVertical className="h-3 w-3 mr-1" /> {banner.sortOrder}
                      </Badge>
                    </div>
                    {banner.subtitle && (
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2" data-testid={`text-banner-subtitle-${banner.id}`}>
                        {banner.subtitle}
                      </p>
                    )}
                    {(banner.buttonText || banner.buttonLink) && (
                      <div className="flex items-center gap-2 mt-2 flex-wrap">
                        {banner.buttonText && (
                          <Badge variant="outline" data-testid={`badge-btn-text-${banner.id}`}>
                            {banner.buttonText}
                          </Badge>
                        )}
                        {banner.buttonLink && (
                          <span className="text-xs text-muted-foreground" data-testid={`text-btn-link-${banner.id}`}>
                            {banner.buttonLink}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => toggleActiveMutation.mutate({ id: banner.id, active: !banner.active })}
                      title={banner.active ? "Hide" : "Show"}
                      data-testid={`button-toggle-banner-${banner.id}`}
                    >
                      {banner.active ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEdit(banner)}
                      data-testid={`button-edit-banner-${banner.id}`}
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
                          data-testid={`button-confirm-delete-banner-${banner.id}`}
                        >
                          Confirm
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteConfirmId(null)}
                          data-testid={`button-cancel-delete-banner-${banner.id}`}
                        >
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeleteConfirmId(banner.id)}
                        data-testid={`button-delete-banner-${banner.id}`}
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
        <div className="text-center text-muted-foreground py-12" data-testid="text-no-banners">
          No banners found. Add your first banner above.
        </div>
      )}
    </div>
  );
};

export default AdminBanners;
