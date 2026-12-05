import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import BulkActionBar, { type BulkAction } from "@/components/admin/BulkActionBar";
import BulkImportDialog, { type BulkImportField } from "@/components/admin/BulkImportDialog";
import { ImageUpload } from "@/components/ImageUpload";
import { useBulkSelection } from "@/hooks/use-bulk-selection";
import { downloadCsv } from "@/lib/csv";
import { singularize } from "@/lib/utils";
import { Plus, Pencil, Trash2, Loader2, Eye, EyeOff } from "lucide-react";

export type CrudField = {
  name: string;
  label: string;
  type?: "text" | "number" | "textarea" | "select" | "switch" | "image" | "date" | "datetime-local" | "email" | "time";
  placeholder?: string;
  required?: boolean;
  options?: { value: string; label: string }[];
  defaultValue?: unknown;
};

export type CrudColumn = {
  key: string;
  label: string;
  render?: (row: Record<string, unknown>) => React.ReactNode;
};

type CrudManagerProps = {
  title: string;
  description?: string;
  endpoint: string;
  fields: CrudField[];
  columns: CrudColumn[];
  searchKeys?: string[];
  emptyText?: string;
  bulkActions?: BulkAction[];
  importFields?: BulkImportField[];
  importTransform?: (row: Record<string, unknown>) => Record<string, unknown>;
  importNameKey?: string;
  disableImport?: boolean;
};

const CrudManager = ({
  title,
  description,
  endpoint,
  fields,
  columns,
  searchKeys = [],
  emptyText,
  bulkActions,
  importFields,
  importTransform,
  importNameKey = "name",
  disableImport = false,
}: CrudManagerProps) => {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<Record<string, unknown>>({});
  const [error, setError] = useState("");

  const { data = [], isLoading } = useQuery<Record<string, unknown>[]>({ queryKey: [endpoint] });

  const filtered = useMemo(() => {
    if (!search.trim()) return data;
    const q = search.toLowerCase();
    const keys = searchKeys.length > 0 ? searchKeys : fields.filter(f => f.type !== "number").map(f => f.name);
    return data.filter(row => keys.some(k => String(row[k] ?? "").toLowerCase().includes(q)));
  }, [data, search, searchKeys, fields]);

  const invalidate = () => queryClient.invalidateQueries({ queryKey: [endpoint] });

  const noun = singularize(title);
  const resolvedImportFields: BulkImportField[] = useMemo(
    () =>
      importFields ??
      fields.map((field) => ({
        name: field.name,
        label: field.label,
        type: field.type ?? "text",
        required: field.required,
        options: field.options,
        defaultValue: field.defaultValue,
      })),
    [fields, importFields]
  );
  const existingNames = useMemo(
    () =>
      data
        .map((row) => row[importNameKey])
        .filter((value): value is string => typeof value === "string" && value.trim() !== ""),
    [data, importNameKey]
  );

  const bulk = useBulkSelection(filtered);
  const bulkDelete = async (ids: string[]) => {
    await Promise.all(ids.map((id) => apiRequest("DELETE", `${endpoint}/${id}`)));
    invalidate();
  };
  const bulkPatch = async (ids: string[], payload: Record<string, unknown>) => {
    await Promise.all(ids.map((id) => apiRequest("PATCH", `${endpoint}/${id}`, payload)));
    invalidate();
  };
  const activeField = fields.find((f) => f.name === "active" && f.type === "switch");
  const resolvedBulkActions: BulkAction[] =
    bulkActions ??
    (activeField
      ? [
          { label: "Activate", icon: Eye, onClick: (ids) => bulkPatch(ids, { active: true }) },
          { label: "Deactivate", icon: EyeOff, onClick: (ids) => bulkPatch(ids, { active: false }) },
        ]
      : []);

  const createMutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) => apiRequest("POST", endpoint, payload),
    onSuccess: () => { invalidate(); closeDialog(); },
    onError: (e: { message?: string }) => setError(e.message),
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Record<string, unknown> }) => apiRequest("PATCH", `${endpoint}/${id}`, payload),
    onSuccess: () => { invalidate(); closeDialog(); },
    onError: (e: { message?: string }) => setError(e.message),
  });
  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `${endpoint}/${id}`),
    onSuccess: () => { invalidate(); setDeleteId(null); },
  });

  const defaultForm = () => {
    const next: Record<string, unknown> = {};
    fields.forEach(f => { next[f.name] = f.defaultValue ?? (f.type === "switch" ? true : f.type === "number" ? 0 : ""); });
    return next;
  };

  const openCreate = () => { setEditing(null); setForm(defaultForm()); setError(""); setOpen(true); };
  const openEdit = (row: Record<string, unknown>) => {
    setEditing(row);
    const next: Record<string, unknown> = {};
    fields.forEach(f => { next[f.name] = row[f.name] ?? (f.type === "switch" ? false : ""); });
    setForm(next);
    setError("");
    setOpen(true);
  };
  const closeDialog = () => { setOpen(false); setEditing(null); setForm({}); setError(""); };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const payload: Record<string, unknown> = {};
    fields.forEach(f => {
      const value = form[f.name];
      if (f.type === "number") payload[f.name] = Number(value) || 0;
      else if (f.type === "switch") payload[f.name] = value === true;
      else payload[f.name] = value;
    });
    if (editing) updateMutation.mutate({ id: editing.id, payload });
    else createMutation.mutate(payload);
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
        <div>
          <h1 className="text-3xl font-display font-bold">{title}</h1>
          {description && <p className="text-sm text-muted-foreground mt-1">{description}</p>}
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {!disableImport && (
            <BulkImportDialog
              title={title}
              noun={noun}
              endpoint={endpoint}
              fields={resolvedImportFields}
              existingNames={existingNames}
              nameKey={importNameKey}
              transform={importTransform}
              onImported={invalidate}
            />
          )}
          <Button onClick={openCreate}><Plus className="h-4 w-4 mr-2" /> Add New</Button>
        </div>
      </div>

      <div className="mb-4">
        <Input placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} className="max-w-sm" />
      </div>

      <BulkActionBar
        count={bulk.selectedCount}
        ids={bulk.selectedIds}
        noun={noun}
        onSelectAll={bulk.toggleAll}
        allSelected={bulk.allSelected}
        supportsImport={!disableImport}
        onClear={bulk.clear}
        onDelete={bulkDelete}
        actions={resolvedBulkActions}
        onExport={() => downloadCsv(title.toLowerCase().replace(/\s+/g, "-"), filtered)}
      />

      <div className="bg-background rounded-xl border overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th className="w-10 px-4 py-3">
                <Checkbox
                  checked={bulk.allSelected ? true : bulk.someSelected ? "indeterminate" : false}
                  onCheckedChange={bulk.toggleAll}
                  aria-label="Select all"
                />
              </th>
              {columns.map(c => <th key={c.key} className="text-left px-4 py-3 font-medium">{c.label}</th>)}
              <th className="text-right px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={columns.length + 2} className="px-4 py-10 text-center text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin inline mr-2" />Loading...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={columns.length + 2} className="px-4 py-10 text-center text-muted-foreground">{emptyText || "No records yet. Add the first one."}</td></tr>
            ) : filtered.map(row => (
              <tr key={row.id} className="border-t hover:bg-muted/30">
                <td className="px-4 py-3 align-top">
                  <Checkbox
                    checked={bulk.isSelected(row.id)}
                    onCheckedChange={() => bulk.toggle(row.id)}
                    aria-label={`Select record ${row.id}`}
                  />
                </td>
                {columns.map(c => (
                  <td key={c.key} className="px-4 py-3 align-top">
                    {c.render ? c.render(row) : c.key === "active" ? (
                      <Badge className={row[c.key] ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}>{row[c.key] ? "Active" : "Inactive"}</Badge>
                    ) : String(row[c.key] ?? "—")}
                  </td>
                ))}
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <Button variant="ghost" size="icon" onClick={() => openEdit(row)}><Pencil className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => setDeleteId(row.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={open} onOpenChange={v => { if (!v) closeDialog(); }}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? `Edit ${title}` : `Add ${title}`}</DialogTitle></DialogHeader>
          <form onSubmit={submit} className="space-y-4">
            {error && <div className="bg-destructive/10 text-destructive text-sm rounded-lg p-3">{error}</div>}
            {fields.map(f => (
              <div key={f.name} className="space-y-2">
                <Label>{f.label}{f.required ? " *" : ""}</Label>
                {f.type === "textarea" ? (
                  <Textarea value={form[f.name] ?? ""} onChange={e => setForm(s => ({ ...s, [f.name]: e.target.value }))} placeholder={f.placeholder} required={f.required} />
                ) : f.type === "image" ? (
                  <div className="space-y-2">
                    <ImageUpload value={form[f.name] ?? ""} onChange={(url) => setForm((s) => ({ ...s, [f.name]: url }))} />
                    <Input
                      type="url"
                      value={form[f.name] ?? ""}
                      onChange={(e) => setForm((s) => ({ ...s, [f.name]: e.target.value }))}
                      placeholder="…or paste a direct image URL"
                    />
                    <p className="text-xs text-muted-foreground">
                      Upload a JPG, PNG or WebP for best results. Page links (Instagram, Google) are not images and will not display.
                    </p>
                  </div>
                ) : f.type === "select" ? (
                  <Select value={String(form[f.name] ?? "")} onValueChange={v => setForm(s => ({ ...s, [f.name]: v }))}>
                    <SelectTrigger><SelectValue placeholder={f.placeholder || "Select"} /></SelectTrigger>
                    <SelectContent>
                      {(f.options || []).map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                ) : f.type === "switch" ? (
                  <div className="flex items-center gap-3">
                    <Switch checked={form[f.name] === true} onCheckedChange={v => setForm(s => ({ ...s, [f.name]: v }))} />
                    <span className="text-sm text-muted-foreground">{form[f.name] ? "Yes" : "No"}</span>
                  </div>
                ) : (
                  <Input
                    type={f.type || "text"}
                    value={form[f.name] ?? ""}
                    onChange={e => setForm(s => ({ ...s, [f.name]: e.target.value }))}
                    placeholder={f.placeholder}
                    required={f.required}
                  />
                )}
              </div>
            ))}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={closeDialog}>Cancel</Button>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                {createMutation.isPending || updateMutation.isPending ? "Saving..." : "Save"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteId !== null} onOpenChange={v => { if (!v) setDeleteId(null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Delete record?</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">This action cannot be undone.</p>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={() => deleteId && deleteMutation.mutate(deleteId)} disabled={deleteMutation.isPending}>Delete</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export { CrudManager };
