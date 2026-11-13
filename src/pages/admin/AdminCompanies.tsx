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
import { Checkbox } from "@/components/ui/checkbox";
import BulkActionBar from "@/components/admin/BulkActionBar";
import BulkImportDialog from "@/components/admin/BulkImportDialog";
import { useBulkSelection } from "@/hooks/use-bulk-selection";
import { downloadCsv } from "@/lib/csv";
import { Plus, Pencil, Trash2, Building2, Phone, Mail, Users, IndianRupee, Eye, EyeOff } from "lucide-react";
import type { Company } from "../../../shared/schema";

const emptyForm = {
  name: "",
  contactName: "",
  contactPhone: "",
  contactEmail: "",
  monthlyBudget: 0,
  employeeCount: 0,
  notes: "",
  active: true,
};

const AdminCompanies = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Company | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  const { data: rawList = [], isLoading } = useQuery<Company[]>({ queryKey: ["/api/companies"] });

  const filtered = rawList.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.contactName || "").toLowerCase().includes(search.toLowerCase()) ||
    (c.contactPhone || "").includes(search)
  );

  const bulk = useBulkSelection(filtered);
  const bulkSetActive = async (ids: string[], active: boolean) => {
    await Promise.all(ids.map((id) => apiRequest("PATCH", `/api/companies/${id}`, { active })));
    queryClient.invalidateQueries({ queryKey: ["/api/companies"] });
  };
  const bulkDelete = async (ids: string[]) => {
    await Promise.all(ids.map((id) => apiRequest("DELETE", `/api/companies/${id}`)));
    queryClient.invalidateQueries({ queryKey: ["/api/companies"] });
  };

  const createMutation = useMutation({
    mutationFn: (data: typeof emptyForm) => apiRequest("POST", "/api/companies", data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/companies"] }); resetForm(); },
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, ...data }: typeof emptyForm & { id: number }) => apiRequest("PATCH", `/api/companies/${id}`, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/companies"] }); resetForm(); },
  });
  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/companies/${id}`),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/companies"] }); setDeleteConfirmId(null); },
  });

  const resetForm = () => { setOpen(false); setEditingItem(null); setForm({ ...emptyForm }); };
  const handleEdit = (item: Company) => {
    setEditingItem(item);
    setForm({
      name: item.name,
      contactName: item.contactName || "",
      contactPhone: item.contactPhone || "",
      contactEmail: item.contactEmail || "",
      monthlyBudget: item.monthlyBudget || 0,
      employeeCount: item.employeeCount || 0,
      notes: item.notes || "",
      active: item.active,
    });
    setOpen(true);
  };
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingItem) updateMutation.mutate({ id: editingItem.id, ...form });
    else createMutation.mutate(form);
  };

  if (isLoading) return <div className="text-muted-foreground">Loading companies...</div>;

  return (
    <div>
      <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
        <div>
          <h1 className="text-3xl font-display font-bold">Corporate Companies</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage corporate client accounts</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <BulkImportDialog
            title="Corporate Companies"
            noun="company"
            endpoint="/api/companies"
            fields={[
              { name: "name", label: "Company Name", required: true, sample: "Acme Corp" },
              { name: "contactName", label: "Contact Name", sample: "Rahul Mehta" },
              { name: "contactPhone", label: "Contact Phone", sample: "9876543210" },
              { name: "contactEmail", label: "Contact Email", type: "email", sample: "rahul@acme.com" },
              { name: "monthlyBudget", label: "Monthly Budget", type: "number", defaultValue: 0 },
              { name: "employeeCount", label: "Employee Count", type: "number", defaultValue: 0 },
              { name: "notes", label: "Notes", type: "textarea" },
              { name: "active", label: "Active", type: "switch", defaultValue: true },
            ]}
            existingNames={rawList.map((company) => company.name)}
            onImported={() => queryClient.invalidateQueries({ queryKey: ["/api/companies"] })}
          />
          <Dialog open={open} onOpenChange={v => { if (!v) resetForm(); setOpen(v); }}>
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4 mr-2" /> Add Company</Button>
            </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>{editingItem ? "Edit Company" : "Add Company"}</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>Company Name *</Label>
                <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required placeholder="Acme Corp" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Contact Name</Label>
                  <Input value={form.contactName} onChange={e => setForm(f => ({ ...f, contactName: e.target.value }))} placeholder="Raj Kumar" />
                </div>
                <div>
                  <Label>Contact Phone</Label>
                  <Input value={form.contactPhone} onChange={e => setForm(f => ({ ...f, contactPhone: e.target.value }))} placeholder="9876543210" />
                </div>
              </div>
              <div>
                <Label>Contact Email</Label>
                <Input type="email" value={form.contactEmail} onChange={e => setForm(f => ({ ...f, contactEmail: e.target.value }))} placeholder="hr@acme.com" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Monthly Budget (₹)</Label>
                  <Input type="number" value={form.monthlyBudget} onChange={e => setForm(f => ({ ...f, monthlyBudget: Number(e.target.value) }))} />
                </div>
                <div>
                  <Label>Employee Count</Label>
                  <Input type="number" value={form.employeeCount} onChange={e => setForm(f => ({ ...f, employeeCount: Number(e.target.value) }))} />
                </div>
              </div>
              <div>
                <Label>Notes</Label>
                <Textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={3} placeholder="Any special notes..." />
              </div>
              <div className="flex items-center gap-3">
                <Switch checked={form.active} onCheckedChange={v => setForm(f => ({ ...f, active: v }))} />
                <Label>Active</Label>
              </div>
              <Button type="submit" className="w-full" disabled={createMutation.isPending || updateMutation.isPending}>
                {editingItem ? "Update" : "Add"} Company
              </Button>
            </form>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      <div className="mb-4">
        <Input placeholder="Search by name, contact, or phone..." value={search} onChange={e => setSearch(e.target.value)} className="max-w-sm" />
      </div>

      <BulkActionBar
        count={bulk.selectedCount}
        ids={bulk.selectedIds}
        noun="company"
        onSelectAll={bulk.toggleAll}
        allSelected={bulk.allSelected}
        onClear={bulk.clear}
        onDelete={bulkDelete}
        actions={[
          { label: "Activate", icon: Eye, onClick: (ids) => bulkSetActive(ids, true) },
          { label: "Deactivate", icon: EyeOff, onClick: (ids) => bulkSetActive(ids, false) },
        ]}
        onExport={() =>
          downloadCsv(
            "companies",
            filtered.map((c) => ({
              id: c.id,
              name: c.name,
              contactName: c.contactName,
              contactPhone: c.contactPhone,
              contactEmail: c.contactEmail,
              monthlyBudget: c.monthlyBudget,
              employeeCount: c.employeeCount,
              active: c.active,
            }))
          )
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map(c => (
          <div key={c.id} className={`rounded-xl border border-border bg-background p-5 ${!c.active ? "opacity-60" : ""}`}>
            <div className="flex items-start justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={bulk.isSelected(c.id)}
                  onCheckedChange={() => bulk.toggle(c.id)}
                  aria-label={`Select ${c.name}`}
                />
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Building2 className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <div className="font-semibold text-base">{c.name}</div>
                  {!c.active && <Badge variant="secondary" className="text-xs mt-0.5">Inactive</Badge>}
                </div>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" onClick={() => handleEdit(c)}><Pencil className="h-4 w-4" /></Button>
                {deleteConfirmId === c.id ? (
                  <div className="flex gap-1">
                    <Button variant="destructive" size="sm" onClick={() => deleteMutation.mutate(c.id)} disabled={deleteMutation.isPending}>Confirm</Button>
                    <Button variant="ghost" size="sm" onClick={() => setDeleteConfirmId(null)}>Cancel</Button>
                  </div>
                ) : (
                  <Button variant="ghost" size="icon" onClick={() => setDeleteConfirmId(c.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                )}
              </div>
            </div>
            <div className="space-y-1.5 text-sm text-muted-foreground">
              {c.contactName && <div className="flex items-center gap-2"><Users className="h-3.5 w-3.5" /> {c.contactName}</div>}
              {c.contactPhone && <div className="flex items-center gap-2"><Phone className="h-3.5 w-3.5" /> {c.contactPhone}</div>}
              {c.contactEmail && <div className="flex items-center gap-2"><Mail className="h-3.5 w-3.5" /> {c.contactEmail}</div>}
              {(c.monthlyBudget ?? 0) > 0 && (
                <div className="flex items-center gap-2"><IndianRupee className="h-3.5 w-3.5" /> Budget: ₹{(c.monthlyBudget ?? 0).toLocaleString("en-IN")}/mo</div>
              )}
              {(c.employeeCount ?? 0) > 0 && (
                <div className="flex items-center gap-2"><Users className="h-3.5 w-3.5" /> {c.employeeCount} employees</div>
              )}
            </div>
            {c.notes && <p className="mt-3 text-xs text-muted-foreground border-t border-border pt-2">{c.notes}</p>}
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center text-muted-foreground py-12">
          {search ? "No companies match your search." : "No companies yet. Add your first corporate client."}
        </div>
      )}
    </div>
  );
};

export default AdminCompanies;
