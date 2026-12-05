import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { bulkMutate } from "@/lib/adminBulk";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SafeImage } from "@/components/SafeImage";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Trash2, Pencil, X, Copy, Eye, EyeOff, Users, Sparkles } from "lucide-react";
import { ImageUpload } from "@/components/ImageUpload";
import BulkActionBar from "@/components/admin/BulkActionBar";
import BulkImportDialog, { type BulkImportField } from "@/components/admin/BulkImportDialog";
import { useBulkSelection } from "@/hooks/use-bulk-selection";
import { downloadCsv } from "@/lib/csv";
import type { Package, City } from "../../../shared/schema";

const serviceTypeOptions = [
  { value: "zayka-box", label: "ZaykaBox" },
  { value: "zayka-buffet", label: "ZaykaBuffet" },
  { value: "zayka-live", label: "ZaykaLive" },
];

const tierOptions = [
  { value: "silver", label: "Silver" },
  { value: "gold", label: "Gold" },
  { value: "platinum", label: "Platinum" },
];

const occasionOptions = ["wedding", "birthday", "corporate", "housewarming", "engagement", "kitty-party", "pooja", "other"];

interface MenuItemForm { name: string; category: string; isVeg: boolean; piecesInBox?: number | null }
interface AddOnForm { name: string; price: number }

const emptyForm = {
  name: "", description: "", image: "", serviceType: "zayka-box", pricePerPerson: 0,
  minGuests: 10, maxGuests: 100, isVeg: true, occasion: [] as string[],
  menuItems: [] as MenuItemForm[], serviceFee: 0, deliveryFee: 0, cityId: null as number | null,
  tier: "silver", staffCount: 0, includesDecoration: false, addOns: [] as AddOnForm[],
  piecesInBox: null as number | null,
};

type PackageFormValues = typeof emptyForm & { active?: boolean };

const getTierBadgeClass = (tier: string) => {
  switch (tier) {
    case "gold": return "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-300 dark:border-amber-600";
    case "platinum": return "bg-purple-500/15 text-purple-700 dark:text-purple-400 border-purple-300 dark:border-purple-600";
    default: return "bg-gray-500/15 text-gray-700 dark:text-gray-400 border-gray-300 dark:border-gray-600";
  }
};

const AdminPackages = () => {
  const queryClient = useQueryClient();
  const { data: rawPkgs, isLoading } = useQuery<Package[]>({ queryKey: ["/api/packages"] });
  const { data: rawCities } = useQuery<City[]>({ queryKey: ["/api/cities"] });
  const pkgs = rawPkgs ?? [];
  const cities = rawCities ?? [];

  const [open, setOpen] = useState(false);
  const [editingPkg, setEditingPkg] = useState<Package | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [newItem, setNewItem] = useState({ name: "", category: "Starters", isVeg: true, piecesInBox: null as number | null });
  const [newAddOn, setNewAddOn] = useState({ name: "", price: 0 });
  const [filterType, setFilterType] = useState("all");

  const createMutation = useMutation({
    mutationFn: (data: PackageFormValues) => apiRequest("POST", "/api/packages", data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/packages"] }); resetForm(); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...data }: { id: number } & PackageFormValues) => apiRequest("PATCH", `/api/packages/${id}`, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/packages"] }); resetForm(); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/packages/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/packages"] }),
  });

  const toggleActiveMutation = useMutation({
    mutationFn: ({ id, active }: { id: number; active: boolean }) =>
      apiRequest("PATCH", `/api/packages/${id}`, { active }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/packages"] }),
  });

  const resetForm = () => { setOpen(false); setEditingPkg(null); setForm({ ...emptyForm }); };

  const handleEdit = (pkg: Package) => {
    setEditingPkg(pkg);
    setForm({
      name: pkg.name,
      description: pkg.description,
      image: pkg.image || "",
      serviceType: pkg.serviceType,
      pricePerPerson: pkg.pricePerPerson,
      minGuests: pkg.minGuests,
      maxGuests: pkg.maxGuests,
      isVeg: pkg.isVeg,
      occasion: pkg.occasion || [],
      menuItems: (pkg.menuItems as MenuItemForm[]) || [],
      serviceFee: pkg.serviceFee,
      deliveryFee: pkg.deliveryFee,
      cityId: pkg.cityId,
      tier: pkg.tier || "silver",
      staffCount: pkg.staffCount || 0,
      includesDecoration: pkg.includesDecoration || false,
      addOns: (pkg.addOns as AddOnForm[]) || [],
      piecesInBox: pkg.piecesInBox || null,
    });
    setOpen(true);
  };

  const handleDuplicate = (pkg: Package) => {
    setEditingPkg(null);
    setForm({
      name: `${pkg.name} (Copy)`,
      description: pkg.description,
      image: pkg.image || "",
      serviceType: pkg.serviceType,
      pricePerPerson: pkg.pricePerPerson,
      minGuests: pkg.minGuests,
      maxGuests: pkg.maxGuests,
      isVeg: pkg.isVeg,
      occasion: pkg.occasion || [],
      menuItems: (pkg.menuItems as MenuItemForm[]) || [],
      serviceFee: pkg.serviceFee,
      deliveryFee: pkg.deliveryFee,
      cityId: pkg.cityId,
      tier: pkg.tier || "silver",
      staffCount: pkg.staffCount || 0,
      includesDecoration: pkg.includesDecoration || false,
      addOns: (pkg.addOns as AddOnForm[]) || [],
      piecesInBox: pkg.piecesInBox || null,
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
    const itemToAdd = form.serviceType === "zayka-box" ? { ...newItem } : { ...newItem, piecesInBox: null };
    setForm(f => ({ ...f, menuItems: [...f.menuItems, itemToAdd] }));
    setNewItem({ name: "", category: "Starters", isVeg: true, piecesInBox: null });
  };

  const removeMenuItem = (idx: number) => {
    setForm(f => ({ ...f, menuItems: f.menuItems.filter((_, i) => i !== idx) }));
  };

  const addAddOn = () => {
    if (!newAddOn.name.trim()) return;
    setForm(f => ({ ...f, addOns: [...f.addOns, { ...newAddOn }] }));
    setNewAddOn({ name: "", price: 0 });
  };

  const removeAddOn = (idx: number) => {
    setForm(f => ({ ...f, addOns: f.addOns.filter((_, i) => i !== idx) }));
  };

  const toggleOccasion = (occ: string) => {
    setForm(f => ({
      ...f,
      occasion: f.occasion.includes(occ) ? f.occasion.filter(o => o !== occ) : [...f.occasion, occ],
    }));
  };

  const filteredPkgs = pkgs.filter((pkg: Package) => {
    if (filterType === "all") return true;
    if (filterType === "veg") return pkg.isVeg;
    if (filterType === "nonveg") return !pkg.isVeg;
    if (filterType === "active") return pkg.active;
    if (filterType === "inactive") return !pkg.active;
    if (filterType === "silver" || filterType === "gold" || filterType === "platinum") return pkg.tier === filterType;
    return pkg.serviceType === filterType;
  });

  const bulk = useBulkSelection(filteredPkgs);
  const bulkSetActive = async (ids: string[], active: boolean) => {
    await bulkMutate("packages", "update", ids, { active });
    queryClient.invalidateQueries({ queryKey: ["/api/packages"] });
  };
  const bulkDelete = async (ids: string[]) => {
    await bulkMutate("packages", "delete", ids);
    queryClient.invalidateQueries({ queryKey: ["/api/packages"] });
  };

  const packageImportFields: BulkImportField[] = [
    { name: "name", label: "Package Name", required: true, sample: "Diwali Gold Feast" },
    { name: "description", label: "Description", type: "textarea", required: true, sample: "Five-course vegetarian menu for 100 guests" },
    { name: "serviceType", label: "Service Type", type: "select", required: true, options: serviceTypeOptions },
    { name: "tier", label: "Tier", type: "select", defaultValue: "silver", options: tierOptions },
    { name: "pricePerPerson", label: "Price Per Person", type: "number", required: true, sample: 899 },
    { name: "minGuests", label: "Min Guests", type: "number", defaultValue: 10 },
    { name: "maxGuests", label: "Max Guests", type: "number", defaultValue: 100 },
    { name: "isVeg", label: "Is Veg", type: "switch", defaultValue: true },
    { name: "occasion", label: "Occasions", type: "array", defaultValue: [], help: "Comma separated" },
    { name: "staffCount", label: "Staff Count", type: "number", defaultValue: 0 },
    { name: "includesDecoration", label: "Includes Decoration", type: "switch", defaultValue: false },
    { name: "serviceFee", label: "Service Fee", type: "number", defaultValue: 0 },
    { name: "deliveryFee", label: "Delivery Fee", type: "number", defaultValue: 0 },
    { name: "piecesInBox", label: "Pieces In Box", type: "number" },
    { name: "image", label: "Image URL" },
    { name: "active", label: "Active", type: "switch", defaultValue: true },
    ...(cities.length > 0
      ? [{ name: "cityId", label: "City", type: "select" as const, options: cities.map((c: City) => ({ value: String(c.id), label: c.name })) }]
      : []),
  ];

  if (isLoading) return <div className="text-muted-foreground">Loading packages...</div>;

  return (
    <div>
      <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
        <h1 className="text-3xl font-display font-bold" data-testid="text-packages-title">Manage Packages</h1>
        <div className="flex items-center gap-2 flex-wrap">
          <BulkImportDialog
            title="Packages"
            noun="package"
            endpoint="/api/packages"
            fields={packageImportFields}
            existingNames={pkgs.map((pkg: Package) => pkg.name)}
            onImported={() => queryClient.invalidateQueries({ queryKey: ["/api/packages"] })}
          />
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
                <div className="col-span-2">
                  <Label>Package Image</Label>
                  <ImageUpload value={form.image} onChange={(url) => setForm(f => ({ ...f, image: url }))} />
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
                  <Label>Tier</Label>
                  <Select value={form.tier} onValueChange={v => setForm(f => ({ ...f, tier: v }))}>
                    <SelectTrigger data-testid="select-tier"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {tierOptions.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>City</Label>
                  <Select value={form.cityId?.toString() || ""} onValueChange={v => setForm(f => ({ ...f, cityId: parseInt(v) }))}>
                    <SelectTrigger data-testid="select-city"><SelectValue placeholder="Select city" /></SelectTrigger>
                    <SelectContent>
                      {cities.map((c: City) => <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="pkg-price">Price Per Person (&#8377;)</Label>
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
                  <Label htmlFor="pkg-staff">Staff Count</Label>
                  <Input id="pkg-staff" type="number" value={form.staffCount} onChange={e => setForm(f => ({ ...f, staffCount: parseInt(e.target.value) || 0 }))} data-testid="input-staff-count" />
                </div>
                <div className="flex items-center gap-3 pt-6">
                  <Switch checked={form.includesDecoration} onCheckedChange={v => setForm(f => ({ ...f, includesDecoration: v }))} data-testid="switch-includes-decoration" />
                  <Label>{form.includesDecoration ? "Includes Decoration" : "No Decoration"}</Label>
                </div>
                <div>
                  <Label htmlFor="pkg-sfee">Service Fee (&#8377;)</Label>
                  <Input id="pkg-sfee" type="number" value={form.serviceFee} onChange={e => setForm(f => ({ ...f, serviceFee: parseInt(e.target.value) || 0 }))} data-testid="input-service-fee" />
                </div>
                <div>
                  <Label htmlFor="pkg-dfee">Delivery Fee (&#8377;)</Label>
                  <Input id="pkg-dfee" type="number" value={form.deliveryFee} onChange={e => setForm(f => ({ ...f, deliveryFee: parseInt(e.target.value) || 0 }))} data-testid="input-delivery-fee" />
                </div>
                {form.serviceType === "zayka-box" && (
                  <div>
                    <Label htmlFor="pkg-pieces">Pieces in Box</Label>
                    <Input id="pkg-pieces" type="number" min="1" value={form.piecesInBox ?? ""} onChange={e => setForm(f => ({ ...f, piecesInBox: e.target.value ? parseInt(e.target.value) : null }))} placeholder="e.g. 12" data-testid="input-pieces-in-box" />
                  </div>
                )}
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
                      {form.serviceType === "zayka-box" && item.piecesInBox && (
                        <span className="text-xs text-primary font-medium">{item.piecesInBox} pcs</span>
                      )}
                      <span className="text-muted-foreground">{item.category}</span>
                      <Button type="button" variant="ghost" size="icon" onClick={() => removeMenuItem(idx)} data-testid={`button-remove-menu-item-${idx}`}>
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
                  {form.serviceType === "zayka-box" && (
                    <Input
                      type="number"
                      min="1"
                      placeholder="Pcs"
                      className="w-[70px]"
                      value={newItem.piecesInBox ?? ""}
                      onChange={e => setNewItem(n => ({ ...n, piecesInBox: e.target.value ? parseInt(e.target.value) : null }))}
                      data-testid="input-menu-item-pieces"
                    />
                  )}
                  <Button type="button" variant="outline" onClick={addMenuItem} data-testid="button-add-menu-item">Add</Button>
                </div>
              </div>

              <div>
                <Label className="mb-2 block">Add-Ons</Label>
                <div className="space-y-2 mb-3">
                  {form.addOns.map((addon, idx) => (
                    <div key={idx} className="flex items-center gap-2 bg-muted/50 rounded-lg px-3 py-2 text-sm" data-testid={`addon-item-${idx}`}>
                      <span className="flex-1">{addon.name}</span>
                      <span className="text-muted-foreground">&#8377;{addon.price}</span>
                      <Button type="button" variant="ghost" size="icon" onClick={() => removeAddOn(idx)} data-testid={`button-remove-addon-${idx}`}>
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 items-end">
                  <div className="flex-1">
                    <Input
                      placeholder="Add-on name"
                      value={newAddOn.name}
                      onChange={e => setNewAddOn(n => ({ ...n, name: e.target.value }))}
                      data-testid="input-addon-name"
                    />
                  </div>
                  <div className="w-[120px]">
                    <Input
                      type="number"
                      placeholder="Price"
                      value={newAddOn.price}
                      onChange={e => setNewAddOn(n => ({ ...n, price: parseInt(e.target.value) || 0 }))}
                      data-testid="input-addon-price"
                    />
                  </div>
                  <Button type="button" variant="outline" onClick={addAddOn} data-testid="button-add-addon">Add</Button>
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={createMutation.isPending || updateMutation.isPending} data-testid="button-save-package">
                {editingPkg ? "Update" : "Create"} Package
              </Button>
            </form>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      <div className="flex gap-2 mb-6 flex-wrap">
        {[
          { value: "all", label: "All" },
          { value: "veg", label: "Veg" },
          { value: "nonveg", label: "Non-Veg" },
          { value: "active", label: "Active" },
          { value: "inactive", label: "Hidden" },
          ...serviceTypeOptions.map(s => ({ value: s.value, label: s.label })),
          ...tierOptions.map(t => ({ value: t.value, label: t.label })),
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
        noun="package"
        onSelectAll={bulk.toggleAll}
        allSelected={bulk.allSelected}
        onClear={bulk.clear}
        onDelete={bulkDelete}
        actions={[
          { label: "Publish", icon: Eye, onClick: (ids) => bulkSetActive(ids, true) },
          { label: "Hide", icon: EyeOff, onClick: (ids) => bulkSetActive(ids, false) },
        ]}
        onExport={() =>
          downloadCsv(
            "packages",
            filteredPkgs.map((p: Package) => ({
              id: p.id,
              name: p.name,
              serviceType: p.serviceType,
              tier: p.tier,
              pricePerPerson: p.pricePerPerson,
              minGuests: p.minGuests,
              maxGuests: p.maxGuests,
              isVeg: p.isVeg,
              active: p.active,
            }))
          )
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredPkgs.map((pkg: Package) => (
          <div key={pkg.id} className={`bg-background rounded-2xl border border-border overflow-hidden ${!pkg.active ? "opacity-60" : ""}`} data-testid={`card-package-${pkg.id}`}>
            {pkg.image && (
              <div className="h-40 w-full overflow-hidden">
                <SafeImage src={pkg.image} alt={pkg.name} className="w-full h-full object-cover" />
              </div>
            )}
            <div className="p-6">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-start gap-2">
                  <Checkbox
                    checked={bulk.isSelected(pkg.id)}
                    onCheckedChange={() => bulk.toggle(pkg.id)}
                    aria-label={`Select ${pkg.name}`}
                    className="mt-1"
                  />
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-xl font-bold">{pkg.name}</h3>
                    {!pkg.active && <Badge variant="secondary" className="text-xs">Hidden</Badge>}
                    <Badge variant="outline" className={`text-xs capitalize ${getTierBadgeClass(pkg.tier)}`} data-testid={`badge-tier-${pkg.id}`}>
                      {pkg.tier || "silver"}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2">{pkg.description}</p>
                </div>
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  <Button variant="ghost" size="icon" onClick={() => toggleActiveMutation.mutate({ id: pkg.id, active: !pkg.active })} title={pkg.active ? "Hide package" : "Show package"} data-testid={`button-toggle-package-${pkg.id}`}>
                    {pkg.active ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDuplicate(pkg)} title="Duplicate" data-testid={`button-duplicate-package-${pkg.id}`}>
                    <Copy className="h-4 w-4" />
                  </Button>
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
                <Badge variant="outline">&#8377;{pkg.pricePerPerson}/person</Badge>
                <Badge variant="outline">{pkg.minGuests}-{pkg.maxGuests} guests</Badge>
                <Badge variant="outline" className="capitalize">{serviceTypeOptions.find(s => s.value === pkg.serviceType)?.label || pkg.serviceType}</Badge>
                {pkg.staffCount > 0 && (
                  <Badge variant="outline" data-testid={`badge-staff-${pkg.id}`}>
                    <Users className="h-3 w-3 mr-1" />{pkg.staffCount} staff
                  </Badge>
                )}
                {pkg.includesDecoration && (
                  <Badge variant="outline" className="bg-pink-500/15 text-pink-700 dark:text-pink-400 border-pink-300 dark:border-pink-600" data-testid={`badge-decoration-${pkg.id}`}>
                    <Sparkles className="h-3 w-3 mr-1" />Decoration
                  </Badge>
                )}
              </div>
              <div className="mt-3 text-xs text-muted-foreground">
                {(pkg.menuItems as MenuItemForm[])?.length || 0} menu items
                {((pkg.addOns as AddOnForm[])?.length || 0) > 0 && (
                  <span data-testid={`text-addons-count-${pkg.id}`}> &middot; {(pkg.addOns as AddOnForm[]).length} add-on{(pkg.addOns as AddOnForm[]).length !== 1 ? "s" : ""}</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminPackages;
