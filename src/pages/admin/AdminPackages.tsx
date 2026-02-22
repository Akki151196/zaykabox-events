import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Trash2, Pencil, X } from "lucide-react";

const serviceTypeOptions = [
  { value: "zayka-box", label: "ZaykaBox" },
  { value: "ninja-buffet", label: "NinjaBuffet" },
  { value: "ninja-live", label: "NinjaLive" },
];

const occasionOptions = ["wedding", "birthday", "corporate", "housewarming", "engagement", "kitty-party", "pooja", "other"];

interface MenuItemForm { name: string; category: string; isVeg: boolean }

const emptyForm = {
  name: "", description: "", serviceType: "zayka-box", pricePerPerson: 0,
  minGuests: 10, maxGuests: 100, isVeg: true, occasion: [] as string[],
  menuItems: [] as MenuItemForm[], serviceFee: 0, deliveryFee: 0, cityId: null as number | null,
};

const AdminPackages = () => {
  const queryClient = useQueryClient();
  const { data: pkgs = [], isLoading } = useQuery({ queryKey: ["/api/packages"], queryFn: () => fetch("/api/packages").then(r => r.json()) });
  const { data: cities = [] } = useQuery({ queryKey: ["/api/cities"], queryFn: () => fetch("/api/cities").then(r => r.json()) });

  const [open, setOpen] = useState(false);
  const [editingPkg, setEditingPkg] = useState<any>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [newItem, setNewItem] = useState({ name: "", category: "Starters", isVeg: true });

  const createMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/packages", data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/packages"] }); resetForm(); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...data }: any) => apiRequest("PATCH", `/api/packages/${id}`, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/packages"] }); resetForm(); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/packages/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/packages"] }),
  });

  const resetForm = () => { setOpen(false); setEditingPkg(null); setForm({ ...emptyForm }); };

  const handleEdit = (pkg: any) => {
    setEditingPkg(pkg);
    setForm({
      name: pkg.name,
      description: pkg.description,
      serviceType: pkg.serviceType,
      pricePerPerson: pkg.pricePerPerson,
      minGuests: pkg.minGuests,
      maxGuests: pkg.maxGuests,
      isVeg: pkg.isVeg,
      occasion: pkg.occasion || [],
      menuItems: (pkg.menuItems as any[]) || [],
      serviceFee: pkg.serviceFee,
      deliveryFee: pkg.deliveryFee,
      cityId: pkg.cityId,
    });
    setOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = { ...form, active: true };
    if (editingPkg) {
      updateMutation.mutate({ id: editingPkg.id, ...data });
    } else {
      createMutation.mutate(data);
    }
  };

  const addMenuItem = () => {
    if (!newItem.name.trim()) return;
    setForm(f => ({ ...f, menuItems: [...f.menuItems, { ...newItem }] }));
    setNewItem({ name: "", category: "Starters", isVeg: true });
  };

  const removeMenuItem = (idx: number) => {
    setForm(f => ({ ...f, menuItems: f.menuItems.filter((_, i) => i !== idx) }));
  };

  const toggleOccasion = (occ: string) => {
    setForm(f => ({
      ...f,
      occasion: f.occasion.includes(occ) ? f.occasion.filter(o => o !== occ) : [...f.occasion, occ],
    }));
  };

  if (isLoading) return <div className="text-muted-foreground">Loading packages...</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-display font-bold" data-testid="text-packages-title">Manage Packages</h1>
        <Dialog open={open} onOpenChange={(v) => { if (!v) resetForm(); setOpen(v); }}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-package"><Plus className="h-4 w-4 mr-2" /> Add Package</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingPkg ? "Edit Package" : "Create New Package"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <Label htmlFor="pkg-name">Package Name</Label>
                  <Input id="pkg-name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required data-testid="input-package-name" />
                </div>
                <div className="col-span-2">
                  <Label htmlFor="pkg-desc">Description</Label>
                  <Textarea id="pkg-desc" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} required data-testid="input-package-description" />
                </div>
                <div>
                  <Label>Service Type</Label>
                  <Select value={form.serviceType} onValueChange={v => setForm(f => ({ ...f, serviceType: v }))}>
                    <SelectTrigger data-testid="select-service-type"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {serviceTypeOptions.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>City</Label>
                  <Select value={form.cityId?.toString() || ""} onValueChange={v => setForm(f => ({ ...f, cityId: parseInt(v) }))}>
                    <SelectTrigger data-testid="select-city"><SelectValue placeholder="Select city" /></SelectTrigger>
                    <SelectContent>
                      {cities.map((c: any) => <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="pkg-price">Price Per Person (₹)</Label>
                  <Input id="pkg-price" type="number" value={form.pricePerPerson} onChange={e => setForm(f => ({ ...f, pricePerPerson: parseInt(e.target.value) || 0 }))} required data-testid="input-price" />
                </div>
                <div className="flex items-center gap-3 pt-6">
                  <Switch checked={form.isVeg} onCheckedChange={v => setForm(f => ({ ...f, isVeg: v }))} data-testid="switch-veg" />
                  <Label>{form.isVeg ? "Veg Only" : "Non-Veg"}</Label>
                </div>
                <div>
                  <Label htmlFor="pkg-min">Min Guests</Label>
                  <Input id="pkg-min" type="number" value={form.minGuests} onChange={e => setForm(f => ({ ...f, minGuests: parseInt(e.target.value) || 10 }))} data-testid="input-min-guests" />
                </div>
                <div>
                  <Label htmlFor="pkg-max">Max Guests</Label>
                  <Input id="pkg-max" type="number" value={form.maxGuests} onChange={e => setForm(f => ({ ...f, maxGuests: parseInt(e.target.value) || 100 }))} data-testid="input-max-guests" />
                </div>
                <div>
                  <Label htmlFor="pkg-sfee">Service Fee (₹)</Label>
                  <Input id="pkg-sfee" type="number" value={form.serviceFee} onChange={e => setForm(f => ({ ...f, serviceFee: parseInt(e.target.value) || 0 }))} data-testid="input-service-fee" />
                </div>
                <div>
                  <Label htmlFor="pkg-dfee">Delivery Fee (₹)</Label>
                  <Input id="pkg-dfee" type="number" value={form.deliveryFee} onChange={e => setForm(f => ({ ...f, deliveryFee: parseInt(e.target.value) || 0 }))} data-testid="input-delivery-fee" />
                </div>
              </div>

              <div>
                <Label className="mb-2 block">Occasions</Label>
                <div className="flex flex-wrap gap-2">
                  {occasionOptions.map(occ => (
                    <Badge
                      key={occ}
                      variant={form.occasion.includes(occ) ? "default" : "outline"}
                      className="cursor-pointer capitalize"
                      onClick={() => toggleOccasion(occ)}
                      data-testid={`badge-occasion-${occ}`}
                    >
                      {occ}
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <Label className="mb-2 block">Menu Items</Label>
                <div className="space-y-2 mb-3">
                  {form.menuItems.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2 bg-muted/50 rounded-lg px-3 py-2 text-sm">
                      <Badge variant={item.isVeg ? "default" : "secondary"} className="text-xs">
                        {item.isVeg ? "V" : "NV"}
                      </Badge>
                      <span className="flex-1">{item.name}</span>
                      <span className="text-muted-foreground">{item.category}</span>
                      <Button type="button" variant="ghost" size="icon" className="h-6 w-6" onClick={() => removeMenuItem(idx)}>
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 items-end">
                  <div className="flex-1">
                    <Input
                      placeholder="Item name"
                      value={newItem.name}
                      onChange={e => setNewItem(n => ({ ...n, name: e.target.value }))}
                      data-testid="input-menu-item-name"
                    />
                  </div>
                  <Select value={newItem.category} onValueChange={v => setNewItem(n => ({ ...n, category: v }))}>
                    <SelectTrigger className="w-[130px]" data-testid="select-menu-category">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Starters">Starters</SelectItem>
                      <SelectItem value="Main Course">Main Course</SelectItem>
                      <SelectItem value="Breads & Rice">Breads & Rice</SelectItem>
                      <SelectItem value="Desserts">Desserts</SelectItem>
                    </SelectContent>
                  </Select>
                  <Switch checked={newItem.isVeg} onCheckedChange={v => setNewItem(n => ({ ...n, isVeg: v }))} />
                  <Button type="button" variant="outline" onClick={addMenuItem} data-testid="button-add-menu-item">Add</Button>
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={createMutation.isPending || updateMutation.isPending} data-testid="button-save-package">
                {editingPkg ? "Update" : "Create"} Package
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {pkgs.map((pkg: any) => (
          <div key={pkg.id} className="bg-background rounded-2xl border border-border p-6" data-testid={`card-package-${pkg.id}`}>
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="text-xl font-bold">{pkg.name}</h3>
                <p className="text-sm text-muted-foreground line-clamp-2">{pkg.description}</p>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" onClick={() => handleEdit(pkg)} data-testid={`button-edit-package-${pkg.id}`}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate(pkg.id)} data-testid={`button-delete-package-${pkg.id}`}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 mt-4">
              <Badge variant={pkg.isVeg ? "default" : "secondary"}>{pkg.isVeg ? "Veg" : "Non-Veg"}</Badge>
              <Badge variant="outline">₹{pkg.pricePerPerson}/person</Badge>
              <Badge variant="outline">{pkg.minGuests}-{pkg.maxGuests} guests</Badge>
              <Badge variant="outline" className="capitalize">{serviceTypeOptions.find(s => s.value === pkg.serviceType)?.label || pkg.serviceType}</Badge>
            </div>
            <div className="mt-3 text-xs text-muted-foreground">
              {(pkg.menuItems as any[])?.length || 0} menu items
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminPackages;
