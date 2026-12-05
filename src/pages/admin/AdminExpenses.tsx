import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { bulkMutate } from "@/lib/adminBulk";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import BulkActionBar from "@/components/admin/BulkActionBar";
import BulkImportDialog from "@/components/admin/BulkImportDialog";
import { useBulkSelection } from "@/hooks/use-bulk-selection";
import { downloadCsv } from "@/lib/csv";
import { Plus, Pencil, Trash2, AlertTriangle, TrendingUp, IndianRupee } from "lucide-react";
import type { ExpenseConfig, Company } from "../../../shared/schema";

const deptOptions = ["HR", "IT", "Finance", "Marketing", "Operations", "Sales", "Management", "R&D", "Legal", "Other"];

const emptyForm = { companyId: 0, department: "Operations", monthlyBudget: 0, currentSpend: 0, alertThreshold: 80 };

const AdminExpenses = () => {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ExpenseConfig | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [filterCompany, setFilterCompany] = useState("all");

  const { data: expenses = [], isLoading } = useQuery<ExpenseConfig[]>({ queryKey: ["/api/expenses"] });
  const { data: companies = [] } = useQuery<Company[]>({ queryKey: ["/api/companies"] });

  const filtered = filterCompany === "all" ? expenses : expenses.filter(e => e.companyId === Number(filterCompany));

  const bulk = useBulkSelection(filtered);
  const bulkDelete = async (ids: string[]) => {
    await bulkMutate("expenses", "delete", ids);
    queryClient.invalidateQueries({ queryKey: ["/api/expenses"] });
  };

  const createMutation = useMutation({
    mutationFn: (data: typeof emptyForm) => apiRequest("POST", "/api/expenses", { ...data, companyId: data.companyId || null }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/expenses"] }); resetForm(); },
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, ...data }: typeof emptyForm & { id: number }) => apiRequest("PATCH", `/api/expenses/${id}`, { ...data, companyId: data.companyId || null }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/expenses"] }); resetForm(); },
  });
  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/expenses/${id}`),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/expenses"] }); setDeleteId(null); },
  });

  const resetForm = () => { setOpen(false); setEditingItem(null); setForm({ ...emptyForm }); };
  const handleEdit = (item: ExpenseConfig) => {
    setEditingItem(item);
    setForm({ companyId: item.companyId || 0, department: item.department, monthlyBudget: item.monthlyBudget, currentSpend: item.currentSpend, alertThreshold: item.alertThreshold });
    setOpen(true);
  };
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingItem) updateMutation.mutate({ id: editingItem.id, ...form });
    else createMutation.mutate(form);
  };

  const totalBudget = filtered.reduce((s, e) => s + e.monthlyBudget, 0);
  const totalSpend = filtered.reduce((s, e) => s + e.currentSpend, 0);

  if (isLoading) return <div className="text-muted-foreground">Loading expenses...</div>;

  return (
    <div>
      <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
        <div>
          <h1 className="text-3xl font-display font-bold">Expense Management</h1>
          <p className="text-sm text-muted-foreground mt-1">Track department budgets and spending</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <BulkImportDialog
            title="Department Budgets"
            noun="budget"
            endpoint="/api/expenses"
            fields={[
              ...(companies.length > 0
                ? [{ name: "companyId", label: "Company", type: "select" as const, aliases: ["company"], options: companies.map((company: Company) => ({ value: String(company.id), label: company.name })) }]
                : []),
              { name: "department", label: "Department", type: "select", required: true, options: deptOptions.map((dept) => ({ value: dept, label: dept })) },
              { name: "monthlyBudget", label: "Monthly Budget", type: "number", defaultValue: 0 },
              { name: "currentSpend", label: "Current Spend", type: "number", defaultValue: 0 },
              { name: "alertThreshold", label: "Alert Threshold (%)", type: "number", defaultValue: 80 },
            ]}
            onImported={() => queryClient.invalidateQueries({ queryKey: ["/api/expenses"] })}
          />
          <Dialog open={open} onOpenChange={v => { if (!v) resetForm(); setOpen(v); }}>
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4 mr-2" /> Add Budget</Button>
            </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle>{editingItem ? "Edit Budget" : "Add Department Budget"}</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>Company</Label>
                <Select value={String(form.companyId)} onValueChange={v => setForm(f => ({ ...f, companyId: Number(v) }))}>
                  <SelectTrigger><SelectValue placeholder="Select company (optional)" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">No Company (Internal)</SelectItem>
                    {companies.map(c => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Department *</Label>
                <Select value={form.department} onValueChange={v => setForm(f => ({ ...f, department: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{deptOptions.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Monthly Budget (₹)</Label>
                  <Input type="number" value={form.monthlyBudget} onChange={e => setForm(f => ({ ...f, monthlyBudget: Number(e.target.value) }))} min={0} required />
                </div>
                <div>
                  <Label>Current Spend (₹)</Label>
                  <Input type="number" value={form.currentSpend} onChange={e => setForm(f => ({ ...f, currentSpend: Number(e.target.value) }))} min={0} />
                </div>
              </div>
              <div>
                <Label>Alert Threshold (%)</Label>
                <Input type="number" value={form.alertThreshold} onChange={e => setForm(f => ({ ...f, alertThreshold: Number(e.target.value) }))} min={0} max={100} />
                <p className="text-xs text-muted-foreground mt-1">Alert when spend exceeds this % of budget</p>
              </div>
              <Button type="submit" className="w-full" disabled={createMutation.isPending || updateMutation.isPending}>
                {editingItem ? "Update" : "Add"} Budget
              </Button>
            </form>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3 mb-6">
        <div className="rounded-xl border border-border bg-background p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1"><IndianRupee className="h-4 w-4" /> Total Budget</div>
          <div className="text-2xl font-bold">₹{totalBudget.toLocaleString("en-IN")}</div>
        </div>
        <div className="rounded-xl border border-border bg-background p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1"><TrendingUp className="h-4 w-4" /> Total Spent</div>
          <div className="text-2xl font-bold">₹{totalSpend.toLocaleString("en-IN")}</div>
        </div>
        <div className="rounded-xl border border-border bg-background p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1"><IndianRupee className="h-4 w-4" /> Remaining</div>
          <div className="text-2xl font-bold text-green-600">₹{(totalBudget - totalSpend).toLocaleString("en-IN")}</div>
        </div>
      </div>

      <div className="mb-4">
        <Select value={filterCompany} onValueChange={setFilterCompany}>
          <SelectTrigger className="w-56"><SelectValue placeholder="Filter by company" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Companies</SelectItem>
            {companies.map(c => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <BulkActionBar
        count={bulk.selectedCount}
        ids={bulk.selectedIds}
        noun="budget"
        onSelectAll={bulk.toggleAll}
        allSelected={bulk.allSelected}
        onClear={bulk.clear}
        onDelete={bulkDelete}
        onExport={() =>
          downloadCsv(
            "expenses",
            filtered.map((e) => ({
              id: e.id,
              department: e.department,
              company: companies.find((c) => c.id === e.companyId)?.name || "",
              monthlyBudget: e.monthlyBudget,
              currentSpend: e.currentSpend,
              alertThreshold: e.alertThreshold,
            }))
          )
        }
      />

      <div className="space-y-4">
        {filtered.map(exp => {
          const pct = exp.monthlyBudget > 0 ? Math.round((exp.currentSpend / exp.monthlyBudget) * 100) : 0;
          const isAlert = pct >= exp.alertThreshold;
          const company = companies.find(c => c.id === exp.companyId);
          return (
            <div key={exp.id} className={`rounded-xl border p-5 bg-background ${isAlert ? "border-orange-300" : "border-border"}`}>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex items-start gap-2">
                  <Checkbox
                    checked={bulk.isSelected(exp.id)}
                    onCheckedChange={() => bulk.toggle(exp.id)}
                    aria-label={`Select ${exp.department}`}
                    className="mt-0.5"
                  />
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-base">{exp.department}</span>
                    {company && <Badge variant="outline" className="text-xs">{company.name}</Badge>}
                    {isAlert && <Badge variant="destructive" className="text-xs flex items-center gap-1"><AlertTriangle className="h-3 w-3" /> Over {exp.alertThreshold}% threshold</Badge>}
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                     ₹{exp.currentSpend.toLocaleString("en-IN")} spent of ₹{exp.monthlyBudget.toLocaleString("en-IN")} budget
                  </div>
                </div>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" onClick={() => handleEdit(exp)}><Pencil className="h-4 w-4" /></Button>
                  {deleteId === exp.id ? (
                    <div className="flex gap-1">
                      <Button variant="destructive" size="sm" onClick={() => deleteMutation.mutate(exp.id)} disabled={deleteMutation.isPending}>Confirm</Button>
                      <Button variant="ghost" size="sm" onClick={() => setDeleteId(null)}>Cancel</Button>
                    </div>
                  ) : (
                    <Button variant="ghost" size="icon" onClick={() => setDeleteId(exp.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  )}
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{pct}% used</span>
                  <span>Alert at {exp.alertThreshold}%</span>
                </div>
                <Progress value={Math.min(pct, 100)} className={isAlert ? "[&>div]:bg-orange-500" : ""} />
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center text-muted-foreground py-12">No budget entries found. Add your first department budget.</div>
      )}
    </div>
  );
};

export default AdminExpenses;
