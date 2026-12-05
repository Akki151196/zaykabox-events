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
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import BulkActionBar from "@/components/admin/BulkActionBar";
import BulkImportDialog from "@/components/admin/BulkImportDialog";
import { useBulkSelection } from "@/hooks/use-bulk-selection";
import { downloadCsv } from "@/lib/csv";
import { Plus, Pencil, Trash2, ChefHat, UtensilsCrossed, Clock, Package, Eye, EyeOff } from "lucide-react";
import type { KitchenInventoryItem, KitchenOrder } from "../../../shared/schema";

const cuisineTypes = ["North Indian", "South Indian", "Chinese", "Continental", "Mughlai", "Street Food", "Dessert", "Beverages", "Other"];
const kitchenOrderStatuses = ["pending", "preparing", "ready", "delivered", "cancelled"];
const statusColors: Record<string, string> = {
  pending: "secondary", preparing: "default", ready: "default", delivered: "default", cancelled: "destructive"
};

const emptyItemForm = { itemName: "", quantityAvailable: 0, pricePerPerson: 0, cuisineType: "North Indian", prepTimeMinutes: 30, isVeg: true, active: true };

const AdminKitchen = () => {
  const queryClient = useQueryClient();
  const [itemOpen, setItemOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<KitchenInventoryItem | null>(null);
  const [itemForm, setItemForm] = useState({ ...emptyItemForm });
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [searchInv, setSearchInv] = useState("");

  const { data: inventory = [], isLoading: invLoading } = useQuery<KitchenInventoryItem[]>({ queryKey: ["/api/kitchen/inventory"] });
  const { data: kitchenOrdersList = [], isLoading: ordersLoading } = useQuery<KitchenOrder[]>({ queryKey: ["/api/kitchen/orders"] });

  const filteredInv = inventory.filter(i => i.itemName.toLowerCase().includes(searchInv.toLowerCase()) || (i.cuisineType || "").toLowerCase().includes(searchInv.toLowerCase()));

  const bulkInv = useBulkSelection(filteredInv);
  const bulkKO = useBulkSelection(kitchenOrdersList);
  const bulkPatch = async (module: "kitchen-inventory" | "kitchen-orders", ids: string[], payload: Record<string, unknown>, key: string) => {
    await bulkMutate(module, "update", ids, payload);
    queryClient.invalidateQueries({ queryKey: [key] });
  };
  const bulkDeleteInv = async (ids: string[]) => {
    await bulkMutate("kitchen-inventory", "delete", ids);
    queryClient.invalidateQueries({ queryKey: ["/api/kitchen/inventory"] });
  };

  const createItemMutation = useMutation({
    mutationFn: (data: typeof emptyItemForm) => apiRequest("POST", "/api/kitchen/inventory", data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/kitchen/inventory"] }); resetItemForm(); },
  });
  const updateItemMutation = useMutation({
    mutationFn: ({ id, ...data }: typeof emptyItemForm & { id: number }) => apiRequest("PATCH", `/api/kitchen/inventory/${id}`, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/kitchen/inventory"] }); resetItemForm(); },
  });
  const deleteItemMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/kitchen/inventory/${id}`),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/kitchen/inventory"] }); setDeleteId(null); },
  });
  const updateKOMutation = useMutation({
    mutationFn: ({ id, ...data }: { id: number; status: string }) => apiRequest("PATCH", `/api/kitchen/orders/${id}`, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/kitchen/orders"] }),
  });

  const resetItemForm = () => { setItemOpen(false); setEditingItem(null); setItemForm({ ...emptyItemForm }); };
  const handleEditItem = (item: KitchenInventoryItem) => {
    setEditingItem(item);
    setItemForm({ itemName: item.itemName, quantityAvailable: item.quantityAvailable, pricePerPerson: item.pricePerPerson, cuisineType: item.cuisineType || "North Indian", prepTimeMinutes: item.prepTimeMinutes || 30, isVeg: item.isVeg, active: item.active });
    setItemOpen(true);
  };
  const handleItemSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingItem) updateItemMutation.mutate({ id: editingItem.id, ...itemForm });
    else createItemMutation.mutate(itemForm);
  };

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <ChefHat className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-display font-bold">Kitchen Management</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Manage inventory and track kitchen orders</p>
        </div>
      </div>

      <Tabs defaultValue="inventory">
        <TabsList className="mb-6">
          <TabsTrigger value="inventory"><UtensilsCrossed className="h-4 w-4 mr-2" /> Inventory ({inventory.length})</TabsTrigger>
          <TabsTrigger value="orders"><Package className="h-4 w-4 mr-2" /> Kitchen Orders ({kitchenOrdersList.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="inventory">
          <div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
            <Input placeholder="Search items..." value={searchInv} onChange={e => setSearchInv(e.target.value)} className="max-w-xs" />
            <div className="flex items-center gap-2 flex-wrap">
              <BulkImportDialog
                title="Kitchen Inventory"
                noun="item"
                endpoint="/api/kitchen/inventory"
                fields={[
                  { name: "itemName", label: "Item Name", required: true, sample: "Paneer Butter Masala" },
                  { name: "cuisineType", label: "Cuisine Type", type: "select", defaultValue: "North Indian", options: cuisineTypes.map((cuisine) => ({ value: cuisine, label: cuisine })) },
                  { name: "quantityAvailable", label: "Qty Available", type: "number", defaultValue: 0 },
                  { name: "pricePerPerson", label: "Price Per Person", type: "number", defaultValue: 0 },
                  { name: "prepTimeMinutes", label: "Prep Time (minutes)", type: "number", defaultValue: 30 },
                  { name: "isVeg", label: "Is Veg", type: "switch", defaultValue: true },
                  { name: "active", label: "Active", type: "switch", defaultValue: true },
                ]}
                existingNames={inventory.map((item) => item.itemName)}
                nameKey="itemName"
                onImported={() => queryClient.invalidateQueries({ queryKey: ["/api/kitchen/inventory"] })}
              />
              <Dialog open={itemOpen} onOpenChange={v => { if (!v) resetItemForm(); setItemOpen(v); }}>
                <DialogTrigger asChild>
                  <Button><Plus className="h-4 w-4 mr-2" /> Add Item</Button>
                </DialogTrigger>
              <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
                <DialogHeader><DialogTitle>{editingItem ? "Edit Item" : "Add Kitchen Item"}</DialogTitle></DialogHeader>
                <form onSubmit={handleItemSubmit} className="space-y-4">
                  <div>
                    <Label>Item Name *</Label>
                    <Input value={itemForm.itemName} onChange={e => setItemForm(f => ({ ...f, itemName: e.target.value }))} required placeholder="Chicken Biryani" />
                  </div>
                  <div>
                    <Label>Cuisine Type</Label>
                    <Select value={itemForm.cuisineType} onValueChange={v => setItemForm(f => ({ ...f, cuisineType: v }))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>{cuisineTypes.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label>Qty Available (servings)</Label>
                      <Input type="number" value={itemForm.quantityAvailable} onChange={e => setItemForm(f => ({ ...f, quantityAvailable: Number(e.target.value) }))} min={0} />
                    </div>
                    <div>
                      <Label>Price Per Person (₹)</Label>
                      <Input type="number" value={itemForm.pricePerPerson} onChange={e => setItemForm(f => ({ ...f, pricePerPerson: Number(e.target.value) }))} min={0} />
                    </div>
                  </div>
                  <div>
                    <Label>Prep Time (minutes)</Label>
                    <Input type="number" value={itemForm.prepTimeMinutes} onChange={e => setItemForm(f => ({ ...f, prepTimeMinutes: Number(e.target.value) }))} min={0} />
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                      <Switch checked={itemForm.isVeg} onCheckedChange={v => setItemForm(f => ({ ...f, isVeg: v }))} />
                      <Label>Vegetarian</Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch checked={itemForm.active} onCheckedChange={v => setItemForm(f => ({ ...f, active: v }))} />
                      <Label>Active</Label>
                    </div>
                  </div>
                  <Button type="submit" className="w-full" disabled={createItemMutation.isPending || updateItemMutation.isPending}>
                    {editingItem ? "Update" : "Add"} Item
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
            </div>
          </div>

          {invLoading ? <div className="text-muted-foreground">Loading inventory...</div> : (
            <>
            <BulkActionBar
              count={bulkInv.selectedCount}
              ids={bulkInv.selectedIds}
              noun="item"
              onSelectAll={bulkInv.toggleAll}
              allSelected={bulkInv.allSelected}
              onClear={bulkInv.clear}
              onDelete={bulkDeleteInv}
              actions={[
                { label: "Activate", icon: Eye, onClick: (ids) => bulkPatch("kitchen-inventory", ids, { active: true }, "/api/kitchen/inventory") },
                { label: "Deactivate", icon: EyeOff, onClick: (ids) => bulkPatch("kitchen-inventory", ids, { active: false }, "/api/kitchen/inventory") },
              ]}
              onExport={() =>
                downloadCsv(
                  "kitchen-inventory",
                  filteredInv.map((i) => ({
                    id: i.id,
                    itemName: i.itemName,
                    cuisineType: i.cuisineType,
                    quantityAvailable: i.quantityAvailable,
                    pricePerPerson: i.pricePerPerson,
                    prepTimeMinutes: i.prepTimeMinutes,
                    isVeg: i.isVeg,
                    active: i.active,
                  }))
                )
              }
            />
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="w-10 px-4 py-3">
                      <Checkbox
                        checked={bulkInv.allSelected ? true : bulkInv.someSelected ? "indeterminate" : false}
                        onCheckedChange={bulkInv.toggleAll}
                        aria-label="Select all items"
                      />
                    </th>
                    <th className="text-left px-4 py-3 font-medium">Item</th>
                    <th className="text-left px-4 py-3 font-medium">Cuisine</th>
                    <th className="text-left px-4 py-3 font-medium">Qty (Servings)</th>
                    <th className="text-left px-4 py-3 font-medium">Price/Person</th>
                    <th className="text-left px-4 py-3 font-medium">Prep Time</th>
                    <th className="text-left px-4 py-3 font-medium">Type</th>
                    <th className="text-left px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredInv.map(item => (
                    <tr key={item.id} className={!item.active ? "opacity-50" : ""}>
                      <td className="px-4 py-3">
                        <Checkbox
                          checked={bulkInv.isSelected(item.id)}
                          onCheckedChange={() => bulkInv.toggle(item.id)}
                          aria-label={`Select ${item.itemName}`}
                        />
                      </td>
                      <td className="px-4 py-3 font-medium">{item.itemName}</td>
                      <td className="px-4 py-3 text-muted-foreground">{item.cuisineType}</td>
                      <td className="px-4 py-3">
                        <span className={item.quantityAvailable < 20 ? "text-destructive font-semibold" : ""}>{item.quantityAvailable}</span>
                      </td>
                      <td className="px-4 py-3">₹{item.pricePerPerson}</td>
                      <td className="px-4 py-3"><Clock className="h-3 w-3 inline mr-1" />{item.prepTimeMinutes} min</td>
                      <td className="px-4 py-3">
                        <Badge variant={item.isVeg ? "default" : "secondary"} className={item.isVeg ? "bg-green-100 text-green-800 hover:bg-green-100" : ""}>
                          {item.isVeg ? "🟢 Veg" : "🔴 Non-veg"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={item.active ? "default" : "secondary"}>{item.active ? "Active" : "Inactive"}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" onClick={() => handleEditItem(item)}><Pencil className="h-4 w-4" /></Button>
                          {deleteId === item.id ? (
                            <div className="flex gap-1">
                              <Button variant="destructive" size="sm" onClick={() => deleteItemMutation.mutate(item.id)} disabled={deleteItemMutation.isPending}>Yes</Button>
                              <Button variant="ghost" size="sm" onClick={() => setDeleteId(null)}>No</Button>
                            </div>
                          ) : (
                            <Button variant="ghost" size="icon" onClick={() => setDeleteId(item.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredInv.length === 0 && <div className="text-center text-muted-foreground py-10">No items found.</div>}
            </div>
            </>
          )}
        </TabsContent>

        <TabsContent value="orders">
          {ordersLoading ? <div className="text-muted-foreground">Loading kitchen orders...</div> : (
            <>
            <BulkActionBar
              count={bulkKO.selectedCount}
              ids={bulkKO.selectedIds}
              noun="kitchen order"
              supportsImport={false}
              onSelectAll={bulkKO.toggleAll}
              allSelected={bulkKO.allSelected}
              onClear={bulkKO.clear}
              actions={kitchenOrderStatuses.map((status) => ({
                label: status.charAt(0).toUpperCase() + status.slice(1),
                onClick: (ids: string[]) => bulkPatch("kitchen-orders", ids, { status }, "/api/kitchen/orders"),
              }))}
              onExport={() =>
                downloadCsv(
                  "kitchen-orders",
                  kitchenOrdersList.map((ko) => ({
                    id: ko.id,
                    orderId: ko.orderId,
                    status: ko.status,
                    prepStart: ko.prepStart,
                    deliveryTime: ko.deliveryTime,
                    qualityScore: ko.qualityScore,
                    notes: ko.notes,
                  }))
                )
              }
            />
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="w-10 px-4 py-3">
                      <Checkbox
                        checked={bulkKO.allSelected ? true : bulkKO.someSelected ? "indeterminate" : false}
                        onCheckedChange={bulkKO.toggleAll}
                        aria-label="Select all kitchen orders"
                      />
                    </th>
                    <th className="text-left px-4 py-3 font-medium">KO #</th>
                    <th className="text-left px-4 py-3 font-medium">Order ID</th>
                    <th className="text-left px-4 py-3 font-medium">Status</th>
                    <th className="text-left px-4 py-3 font-medium">Prep Start</th>
                    <th className="text-left px-4 py-3 font-medium">Delivery Time</th>
                    <th className="text-left px-4 py-3 font-medium">Quality Score</th>
                    <th className="text-left px-4 py-3 font-medium">Notes</th>
                    <th className="px-4 py-3">Update Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {kitchenOrdersList.map(ko => (
                    <tr key={ko.id}>
                      <td className="px-4 py-3">
                        <Checkbox
                          checked={bulkKO.isSelected(ko.id)}
                          onCheckedChange={() => bulkKO.toggle(ko.id)}
                          aria-label={`Select kitchen order ${ko.id}`}
                        />
                      </td>
                      <td className="px-4 py-3 font-mono text-sm">KO-{ko.id}</td>
                      <td className="px-4 py-3">#{ko.orderId}</td>
                      <td className="px-4 py-3">
                        <Badge variant={(statusColors[ko.status] as string) || "secondary"}>{ko.status}</Badge>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground text-xs">{ko.prepStart ? new Date(ko.prepStart).toLocaleString("en-IN") : "—"}</td>
                      <td className="px-4 py-3 text-muted-foreground text-xs">{ko.deliveryTime ? new Date(ko.deliveryTime).toLocaleString("en-IN") : "—"}</td>
                      <td className="px-4 py-3">{ko.qualityScore ? `${ko.qualityScore}/5` : "—"}</td>
                      <td className="px-4 py-3 text-muted-foreground max-w-xs truncate">{ko.notes || "—"}</td>
                      <td className="px-4 py-3">
                        <Select value={ko.status} onValueChange={v => updateKOMutation.mutate({ id: ko.id, status: v })}>
                          <SelectTrigger className="h-8 text-xs w-32"><SelectValue /></SelectTrigger>
                          <SelectContent>{kitchenOrderStatuses.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                        </Select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {kitchenOrdersList.length === 0 && <div className="text-center text-muted-foreground py-10">No kitchen orders yet. They are created when an order is dispatched to kitchen.</div>}
            </div>
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminKitchen;
