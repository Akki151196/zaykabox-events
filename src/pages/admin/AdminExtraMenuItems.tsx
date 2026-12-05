import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { bulkMutate } from "@/lib/adminBulk";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import BulkActionBar from "@/components/admin/BulkActionBar";
import BulkImportDialog from "@/components/admin/BulkImportDialog";
import { useBulkSelection } from "@/hooks/use-bulk-selection";
import { downloadCsv } from "@/lib/csv";
import { Plus, Trash2, Pencil, Eye, EyeOff, Leaf, Drumstick, AlertTriangle } from "lucide-react";
import type { ExtraMenuItem } from "../../../shared/schema";

const categoryOptions = [
  "Starters",
  "Main Course",
  "Breads",
  "Rice & Biryani",
  "Desserts",
  "Beverages",
  "Snacks",
  "Salads",
  "Accompaniments",
];

const emptyForm = {
  name: "",
  category: "Starters",
  isVeg: true,
  pricePerPerson: 0,
  active: true,
  sortOrder: 0,
};

const AdminExtraMenuItems = () => {
  const queryClient = useQueryClient();
  const { data: rawItems, isLoading } = useQuery<ExtraMenuItem[]>({ queryKey: ["/api/extra-menu-items"] });
  const items = rawItems ?? [];

  const [open, setOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ExtraMenuItem | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [filterCategory, setFilterCategory] = useState("all");
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  const createMutation = useMutation({
    mutationFn: (data: typeof emptyForm) => apiRequest("POST", "/api/extra-menu-items", data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/extra-menu-items"] }); resetForm(); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...data }: { id: number; [k: string]: unknown }) => apiRequest("PATCH", `/api/extra-menu-items/${id}`, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/extra-menu-items"] }); resetForm(); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/extra-menu-items/${id}`),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/extra-menu-items"] }); setDeleteConfirmId(null); },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: ({ id, active }: { id: number; active: boolean }) =>
      apiRequest("PATCH", `/api/extra-menu-items/${id}`, { active }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/extra-menu-items"] }),
  });

  const resetForm = () => { setOpen(false); setEditingItem(null); setForm({ ...emptyForm }); };

  const handleEdit = (item: ExtraMenuItem) => {
    setEditingItem(item);
    setForm({
      name: item.name,
      category: item.category,
      isVeg: item.isVeg,
      pricePerPerson: item.pricePerPerson,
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

  const filteredItems = items.filter((item) => {
    if (filterCategory === "all") return true;
    if (filterCategory === "active") return item.active;
    if (filterCategory === "hidden") return !item.active;
    if (filterCategory === "veg") return item.isVeg;
    if (filterCategory === "nonveg") return !item.isVeg;
    return item.category === filterCategory;
  });

  const uniqueCategories = [...new Set(items.map((i) => i.category))];

  const bulk = useBulkSelection(filteredItems);
  const bulkSetActive = async (ids: string[], active: boolean) => {
    await bulkMutate("extra-menu-items", "update", ids, { active });
    queryClient.invalidateQueries({ queryKey: ["/api/extra-menu-items"] });
  };
  const bulkDelete = async (ids: string[]) => {
    await bulkMutate("extra-menu-items", "delete", ids);
    queryClient.invalidateQueries({ queryKey: ["/api/extra-menu-items"] });
  };

  if (isLoading) return <div className="text-muted-foreground">Loading extra menu items...</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
        <h1 className="text-3xl font-display font-bold" data-testid="text-extra-menu-title">Extra Menu Items</h1>
        <div className="flex items-center gap-2 flex-wrap">
          <BulkImportDialog
            title="Extra Menu Items"
            noun="item"
            endpoint="/api/extra-menu-items"
            fields={[
              { name: "name", label: "Name", required: true, sample: "Paneer Tikka" },
              { name: "category", label: "Category", type: "select", required: true, options: categoryOptions.map((c) => ({ value: c, label: c })) },
              { name: "isVeg", label: "Is Veg", type: "switch", defaultValue: true, aliases: ["type"] },
              { name: "pricePerPerson", label: "Price Per Person", type: "number", required: true, sample: 250 },
              { name: "active", label: "Active", type: "switch", defaultValue: true },
              { name: "sortOrder", label: "Sort Order", type: "number", defaultValue: 0 },
            ]}
            existingNames={items.map((item) => item.name)}
            onImported={() => queryClient.invalidateQueries({ queryKey: ["/api/extra-menu-items"] })}
          />
          <Dialog open={open} onOpenChange={(v) => { if (!v) resetForm(); setOpen(v); }}>
            <DialogTrigger asChild>
              <Button data-testid="button-add-extra-menu-item"><Plus className="h-4 w-4 mr-2" /> Add Item</Button>
            </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingItem ? "Edit Extra Menu Item" : "Add Extra Menu Item"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="emi-name">Name</Label>
                <Input
                  id="emi-name"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  required
                  data-testid="input-extra-menu-name"
                />
              </div>
              <div>
                <Label>Category</Label>
                <Select value={form.category} onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}>
                  <SelectTrigger data-testid="select-extra-menu-category"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {categoryOptions.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="emi-price">Price Per Person (₹)</Label>
                <Input
                  id="emi-price"
                  type="number"
                  min={0}
                  value={form.pricePerPerson}
                  onChange={(e) => setForm((f) => ({ ...f, pricePerPerson: Number(e.target.value) }))}
                  required
                  data-testid="input-extra-menu-price"
                />
              </div>
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <Switch
                    checked={form.isVeg}
                    onCheckedChange={(v) => setForm((f) => ({ ...f, isVeg: v }))}
                    data-testid="switch-extra-menu-veg"
                  />
                  <Label className="cursor-pointer">Vegetarian</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={form.active}
                    onCheckedChange={(v) => setForm((f) => ({ ...f, active: v }))}
                    data-testid="switch-extra-menu-active"
                  />
                  <Label className="cursor-pointer">Active</Label>
                </div>
              </div>
              <div>
                <Label htmlFor="emi-sort">Sort Order</Label>
                <Input
                  id="emi-sort"
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) => setForm((f) => ({ ...f, sortOrder: Number(e.target.value) }))}
                  data-testid="input-extra-menu-sort"
                />
              </div>
              <Button
                type="submit"
                className="w-full"
                disabled={createMutation.isPending || updateMutation.isPending}
                data-testid="button-save-extra-menu-item"
              >
                {editingItem ? "Update" : "Add"} Item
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
          { value: "veg", label: "Veg" },
          { value: "nonveg", label: "Non-Veg" },
          ...uniqueCategories.map((c) => ({ value: c, label: c })),
        ].map((f) => (
          <Badge
            key={f.value}
            variant={filterCategory === f.value ? "default" : "outline"}
            className="cursor-pointer"
            onClick={() => setFilterCategory(f.value)}
            data-testid={`filter-extra-${f.value}`}
          >
            {f.label}
          </Badge>
        ))}
      </div>

      <BulkActionBar
        count={bulk.selectedCount}
        ids={bulk.selectedIds}
        noun="item"
        onSelectAll={bulk.toggleAll}
        allSelected={bulk.allSelected}
        onClear={bulk.clear}
        onDelete={bulkDelete}
        actions={[
          { label: "Activate", icon: Eye, onClick: (ids) => bulkSetActive(ids, true) },
          { label: "Hide", icon: EyeOff, onClick: (ids) => bulkSetActive(ids, false) },
        ]}
        onExport={() =>
          downloadCsv(
            "extra-menu-items",
            filteredItems.map((i) => ({
              id: i.id,
              name: i.name,
              category: i.category,
              type: i.isVeg ? "Veg" : "Non-Veg",
              pricePerPerson: i.pricePerPerson,
              active: i.active,
              sortOrder: i.sortOrder,
            }))
          )
        }
      />

      <div className="border border-border rounded-md overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10">
                <Checkbox
                  checked={bulk.allSelected ? true : bulk.someSelected ? "indeterminate" : false}
                  onCheckedChange={bulk.toggleAll}
                  aria-label="Select all items"
                />
              </TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Type</TableHead>
              <TableHead className="text-right">Price/Person</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead className="text-center">Sort</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredItems.map((item) => (
              <TableRow key={item.id} className={!item.active ? "opacity-60" : ""} data-testid={`row-extra-menu-${item.id}`}>
                <TableCell>
                  <Checkbox
                    checked={bulk.isSelected(item.id)}
                    onCheckedChange={() => bulk.toggle(item.id)}
                    aria-label={`Select ${item.name}`}
                  />
                </TableCell>
                <TableCell className="font-medium" data-testid={`text-extra-menu-name-${item.id}`}>{item.name}</TableCell>
                <TableCell>
                  <Badge variant="outline" data-testid={`badge-category-${item.id}`}>{item.category}</Badge>
                </TableCell>
                <TableCell>
                  <Badge
                    variant="secondary"
                    className={item.isVeg ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-400"}
                    data-testid={`badge-veg-${item.id}`}
                  >
                    {item.isVeg ? <Leaf className="h-3 w-3 mr-1" /> : <Drumstick className="h-3 w-3 mr-1" />}
                    {item.isVeg ? "Veg" : "Non-Veg"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right" data-testid={`text-price-${item.id}`}>₹{item.pricePerPerson}</TableCell>
                <TableCell className="text-center">
                  <Badge variant={item.active ? "default" : "secondary"} data-testid={`badge-status-${item.id}`}>
                    {item.active ? "Active" : "Hidden"}
                  </Badge>
                </TableCell>
                <TableCell className="text-center" data-testid={`text-sort-${item.id}`}>{item.sortOrder}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => toggleActiveMutation.mutate({ id: item.id, active: !item.active })}
                      title={item.active ? "Hide" : "Show"}
                      data-testid={`button-toggle-extra-menu-${item.id}`}
                    >
                      {item.active ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEdit(item)}
                      data-testid={`button-edit-extra-menu-${item.id}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setDeleteConfirmId(item.id)}
                      data-testid={`button-delete-extra-menu-${item.id}`}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {filteredItems.length === 0 && (
        <div className="text-center text-muted-foreground py-12" data-testid="text-no-extra-menu-items">
          No extra menu items found. Add your first item above.
        </div>
      )}

      <Dialog open={deleteConfirmId !== null} onOpenChange={(v) => { if (!v) setDeleteConfirmId(null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Confirm Delete
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete this item? This action cannot be undone.
          </p>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setDeleteConfirmId(null)} data-testid="button-cancel-delete">
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => { if (deleteConfirmId) deleteMutation.mutate(deleteConfirmId); }}
              disabled={deleteMutation.isPending}
              data-testid="button-confirm-delete"
            >
              Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminExtraMenuItems;
