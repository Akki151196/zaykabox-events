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
import { Plus, Trash2, Pencil, Image, Package, X, Check } from "lucide-react";
import type { ComplimentaryDish, Package as PkgType } from "../../../shared/schema";

const emptyForm = {
  name: "",
  description: "",
  imageUrl: "",
  isActive: true,
};

const AdminComplimentaryDishes = () => {
  const queryClient = useQueryClient();

  const { data: rawDishes, isLoading } = useQuery<ComplimentaryDish[]>({
    queryKey: ["/api/complimentary-dishes"],
  });
  const dishes = rawDishes ?? [];

  const { data: rawPackages } = useQuery<PkgType[]>({
    queryKey: ["/api/packages"],
  });
  const allPackages = rawPackages ?? [];

  const [open, setOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ComplimentaryDish | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [mappingDishId, setMappingDishId] = useState<number | null>(null);

  const { data: mappingPackageIds = [] } = useQuery<number[]>({
    queryKey: ["/api/complimentary-dishes", mappingDishId, "packages"],
    queryFn: async () => {
      if (!mappingDishId) return [];
      const res = await apiRequest("GET", `/api/complimentary-dishes/${mappingDishId}/packages`);
      return res.json();
    },
    enabled: !!mappingDishId,
  });

  const createMutation = useMutation({
    mutationFn: (data: typeof emptyForm) => apiRequest("POST", "/api/complimentary-dishes", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/complimentary-dishes"] });
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...data }: typeof emptyForm & { id: number }) =>
      apiRequest("PATCH", `/api/complimentary-dishes/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/complimentary-dishes"] });
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/complimentary-dishes/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/complimentary-dishes"] });
      setDeleteConfirmId(null);
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) =>
      apiRequest("PATCH", `/api/complimentary-dishes/${id}`, { isActive }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/complimentary-dishes"] }),
  });

  const linkPackageMutation = useMutation({
    mutationFn: ({ packageId, dishId }: { packageId: number; dishId: number }) =>
      apiRequest("POST", `/api/packages/${packageId}/complimentary-dishes`, { dishId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/complimentary-dishes", mappingDishId, "packages"] });
    },
  });

  const unlinkPackageMutation = useMutation({
    mutationFn: ({ packageId, dishId }: { packageId: number; dishId: number }) =>
      apiRequest("DELETE", `/api/packages/${packageId}/complimentary-dishes/${dishId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/complimentary-dishes", mappingDishId, "packages"] });
    },
  });

  const resetForm = () => {
    setOpen(false);
    setEditingItem(null);
    setForm({ ...emptyForm });
  };

  const handleEdit = (item: ComplimentaryDish) => {
    setEditingItem(item);
    setForm({
      name: item.name,
      description: item.description || "",
      imageUrl: item.imageUrl || "",
      isActive: item.isActive,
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

  const togglePackageLink = (pkgId: number) => {
    if (!mappingDishId) return;
    if (mappingPackageIds.includes(pkgId)) {
      unlinkPackageMutation.mutate({ packageId: pkgId, dishId: mappingDishId });
    } else {
      linkPackageMutation.mutate({ packageId: pkgId, dishId: mappingDishId });
    }
  };

  if (isLoading) return <div className="text-muted-foreground">Loading complimentary dishes...</div>;

  return (
    <div>
      <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
        <div>
          <h1 className="text-3xl font-display font-bold" data-testid="text-dishes-title">Complimentary Dishes</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage complimentary dishes and map them to packages. Customers select one per package at checkout.
          </p>
        </div>
        <Dialog open={open} onOpenChange={(v) => { if (!v) resetForm(); setOpen(v); }}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-dish">
              <Plus className="h-4 w-4 mr-2" /> Add Dish
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{editingItem ? "Edit Dish" : "Add Complimentary Dish"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="d-name">Dish Name *</Label>
                <Input
                  id="d-name"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  required
                  placeholder="e.g. Gulab Jamun, Rasgulla, Kheer"
                  data-testid="input-dish-name"
                />
              </div>
              <div>
                <Label htmlFor="d-description">Description</Label>
                <Textarea
                  id="d-description"
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="Brief description of the dish..."
                  className="resize-none"
                  data-testid="input-dish-description"
                />
              </div>
              <div>
                <Label htmlFor="d-image">Image URL</Label>
                <Input
                  id="d-image"
                  value={form.imageUrl}
                  onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))}
                  placeholder="https://example.com/dish.jpg"
                  data-testid="input-dish-image"
                />
                {form.imageUrl && (
                  <div className="mt-2 rounded-lg overflow-hidden border border-border h-36 w-full">
                    <img
                      src={form.imageUrl}
                      alt="Preview"
                      className="h-full w-full object-cover"
                      onError={(e) => (e.currentTarget.style.display = "none")}
                      data-testid="img-dish-preview"
                    />
                  </div>
                )}
              </div>
              <div className="flex items-center gap-3">
                <Switch
                  checked={form.isActive}
                  onCheckedChange={v => setForm(f => ({ ...f, isActive: v }))}
                  data-testid="switch-dish-active"
                />
                <Label>Active (visible to customers)</Label>
              </div>
              <Button
                type="submit"
                className="w-full"
                disabled={createMutation.isPending || updateMutation.isPending}
                data-testid="button-save-dish"
              >
                {editingItem ? "Update" : "Add"} Dish
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-4">
        {dishes.map((dish) => (
          <div
            key={dish.id}
            className={`bg-background rounded-xl border overflow-hidden ${!dish.isActive ? "opacity-60" : ""}`}
            data-testid={`card-dish-${dish.id}`}
          >
            <div className="flex flex-col sm:flex-row">
              <div className="sm:w-48 h-36 sm:h-auto overflow-hidden bg-muted flex-shrink-0">
                {dish.imageUrl ? (
                  <img
                    src={dish.imageUrl}
                    alt={dish.name}
                    className="h-full w-full object-cover"
                    data-testid={`img-dish-${dish.id}`}
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center">
                    <Image className="h-10 w-10 text-muted-foreground" />
                  </div>
                )}
              </div>
              <div className="flex-1 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="font-semibold text-lg" data-testid={`text-dish-name-${dish.id}`}>{dish.name}</h3>
                      <Badge variant={dish.isActive ? "default" : "secondary"} className="text-xs">
                        {dish.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    {dish.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-3" data-testid={`text-dish-desc-${dish.id}`}>
                        {dish.description}
                      </p>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setMappingDishId(mappingDishId === dish.id ? null : dish.id)}
                      data-testid={`button-manage-packages-${dish.id}`}
                    >
                      <Package className="h-3.5 w-3.5 mr-1.5" />
                      Manage Package Links
                    </Button>
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => toggleActiveMutation.mutate({ id: dish.id, isActive: !dish.isActive })}
                      title={dish.isActive ? "Deactivate" : "Activate"}
                      data-testid={`button-toggle-dish-${dish.id}`}
                    >
                      {dish.isActive ? (
                        <X className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <Check className="h-4 w-4 text-green-600" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEdit(dish)}
                      data-testid={`button-edit-dish-${dish.id}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    {deleteConfirmId === dish.id ? (
                      <div className="flex gap-1">
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => deleteMutation.mutate(dish.id)}
                          disabled={deleteMutation.isPending}
                          data-testid={`button-confirm-delete-dish-${dish.id}`}
                        >
                          Delete
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteConfirmId(null)}
                          data-testid={`button-cancel-delete-dish-${dish.id}`}
                        >
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeleteConfirmId(dish.id)}
                        data-testid={`button-delete-dish-${dish.id}`}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    )}
                  </div>
                </div>

                {mappingDishId === dish.id && (
                  <div className="mt-4 pt-4 border-t" data-testid={`section-package-links-${dish.id}`}>
                    <p className="text-sm font-medium mb-2">Linked Packages — click to toggle:</p>
                    <div className="flex flex-wrap gap-2">
                      {allPackages.map((pkg) => {
                        const linked = mappingPackageIds.includes(pkg.id);
                        return (
                          <button
                            key={pkg.id}
                            onClick={() => togglePackageLink(pkg.id)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                              linked
                                ? "bg-primary text-primary-foreground border-primary"
                                : "bg-background text-foreground border-border hover:bg-muted"
                            }`}
                            data-testid={`button-toggle-package-${pkg.id}-for-dish-${dish.id}`}
                          >
                            {linked && <Check className="h-3.5 w-3.5" />}
                            {pkg.name}
                          </button>
                        );
                      })}
                      {allPackages.length === 0 && (
                        <p className="text-sm text-muted-foreground">No packages available.</p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {dishes.length === 0 && (
        <div className="text-center text-muted-foreground py-12" data-testid="text-no-dishes">
          No complimentary dishes yet. Add your first dish above.
        </div>
      )}
    </div>
  );
};

export default AdminComplimentaryDishes;
