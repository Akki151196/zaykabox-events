import { useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/api";
import { downloadCsv, normalizeHeader, parseCsv } from "@/lib/csv";
import { AlertTriangle, CheckCircle2, Download, FileSpreadsheet, Loader2, Upload, X } from "lucide-react";

export type BulkImportField = {
  name: string;
  label: string;
  type?: "text" | "number" | "textarea" | "select" | "switch" | "image" | "array" | "json" | "date" | "datetime-local" | "email" | "time";
  required?: boolean;
  options?: { value: string; label: string }[];
  defaultValue?: unknown;
  aliases?: string[];
  sample?: string | number | boolean;
  help?: string;
};

type BulkImportDialogProps = {
  title: string;
  noun?: string;
  endpoint: string;
  fields: BulkImportField[];
  onImported: () => void | Promise<void>;
  transform?: (row: Record<string, unknown>, ctx: { rowNumber: number }) => Record<string, unknown>;
  existingNames?: string[];
  nameKey?: string;
  buttonLabel?: string;
};

type RowIssue = { field: string; message: string };

type ParsedRow = {
  rowNumber: number;
  data: Record<string, unknown>;
  issues: RowIssue[];
  duplicate: boolean;
};

type ImportResult = {
  success: number;
  failed: { row: number; message: string }[];
};

const VALUE_TYPES = ["number", "switch", "select", "array", "json", "date", "datetime-local", "time", "email"];
const TRUTHY = ["true", "yes", "y", "1", "active", "published", "veg", "available", "enabled"];
const FALSY = ["false", "no", "n", "0", "inactive", "hidden", "unpublished", "nonveg", "disabled", "notavailable"];

const parseBoolean = (raw: string): boolean | null => {
  const value = normalizeHeader(raw);
  if (TRUTHY.includes(value)) return true;
  if (FALSY.includes(value)) return false;
  return null;
};

const labelForIssue = (issue: RowIssue) => (issue.field ? `${issue.field}: ` : "") + issue.message;

const formatCell = (value: unknown) => {
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) return value.join(", ");
  return String(value ?? "—");
};

export default function BulkImportDialog({
  title,
  noun = "record",
  endpoint,
  fields,
  onImported,
  transform,
  existingNames = [],
  nameKey = "name",
  buttonLabel = "Bulk Upload",
}: BulkImportDialogProps) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [open, setOpen] = useState(false);
  const [fileName, setFileName] = useState("");
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [fatal, setFatal] = useState("");
  const [unknownColumns, setUnknownColumns] = useState<string[]>([]);
  const [skipDuplicates, setSkipDuplicates] = useState(true);
  const [importing, setImporting] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [result, setResult] = useState<ImportResult | null>(null);

  const existing = useMemo(
    () => new Set(existingNames.map((value) => normalizeHeader(value)).filter(Boolean)),
    [existingNames]
  );

  const validRows = rows.filter((row) => row.issues.length === 0 && !(skipDuplicates && row.duplicate));
  const issueRows = rows.filter((row) => row.issues.length > 0);
  const duplicateRows = rows.filter((row) => row.duplicate);
  const duplicateCount = duplicateRows.length;

  const sampleValue = (field: BulkImportField) => {
    if (field.sample !== undefined) return field.sample;
    switch (field.type) {
      case "number": return field.defaultValue ?? 0;
      case "switch": return field.defaultValue === false ? "No" : "Yes";
      case "select": return field.options?.[0]?.label ?? field.options?.[0]?.value ?? "";
      case "array": return "";
      case "json": return "";
      default: return "";
    }
  };

  const downloadTemplate = () => {
    const markerField = fields.find((field) => !VALUE_TYPES.includes(field.type ?? "text")) ?? fields[0];
    const example: Record<string, unknown> = {};
    fields.forEach((field) => {
      example[field.name] = field.name === markerField?.name
        ? `Example — ${field.sample ?? field.label}`
        : sampleValue(field);
    });
    downloadCsv(
      `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-template`,
      [example],
      fields.map((field) => ({ key: field.name, label: field.label }))
    );
  };

  const reset = () => {
    setFileName("");
    setRows([]);
    setFatal("");
    setUnknownColumns([]);
    setResult(null);
    setProgress({ done: 0, total: 0 });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const parseFile = async (file: File) => {
    reset();
    setFileName(file.name);

    if (file.size > 2 * 1024 * 1024) {
      setFatal("That file is larger than 2 MB. Split it into smaller files and try again.");
      return;
    }

    let matrix: string[][];
    try {
      matrix = parseCsv(await file.text());
    } catch {
      setFatal("That file could not be read as CSV. Save it as CSV (comma separated) and try again.");
      return;
    }

    if (matrix.length < 2) {
      setFatal("The CSV needs a header row plus at least one data row.");
      return;
    }

    const headerCells = matrix[0];
    const lookup = new Map<string, BulkImportField>();
    fields.forEach((field) => {
      [field.name, field.label, ...(field.aliases ?? [])].forEach((key) => {
        lookup.set(normalizeHeader(key), field);
      });
    });

    const columnFields = headerCells.map((cell) => lookup.get(normalizeHeader(cell)) ?? null);
    const mappedNames = new Set(columnFields.filter(Boolean).map((field) => field!.name));
    const ignoreColumns = new Set(["id", "createdat", "updatedat"]);
    const unknown = headerCells.filter(
      (cell, index) => !columnFields[index] && cell.trim() !== "" && !ignoreColumns.has(normalizeHeader(cell))
    );
    const missing = fields.filter((field) => field.required && !mappedNames.has(field.name));

    setUnknownColumns(unknown);

    if (missing.length > 0) {
      setFatal(`The CSV is missing required column${missing.length > 1 ? "s" : ""}: ${missing.map((field) => field.label).join(", ")}. Download the template to get the exact headers.`);
      return;
    }

    const parsedRows: ParsedRow[] = [];

    matrix.slice(1).forEach((cells, index) => {
      const rowNumber = index + 2;
      if (cells.some((cell) => cell.trim().toLowerCase().startsWith("example"))) return;

      const data: Record<string, unknown> = {};
      const issues: RowIssue[] = [];

      fields.forEach((field) => {
        const columnIndex = columnFields.findIndex((column) => column?.name === field.name);
        const raw = columnIndex >= 0 ? (cells[columnIndex] ?? "").trim() : "";

        if (!raw) {
          if (field.defaultValue !== undefined) data[field.name] = field.defaultValue;
          else if (field.required) issues.push({ field: field.label, message: "required" });
          return;
        }

        switch (field.type) {
          case "number": {
            const numeric = Number(raw.replace(/[₹,\s]/g, ""));
            if (!Number.isFinite(numeric)) issues.push({ field: field.label, message: "must be a number" });
            else data[field.name] = numeric;
            break;
          }
          case "switch": {
            const parsed = parseBoolean(raw);
            if (parsed === null) issues.push({ field: field.label, message: "use Yes or No" });
            else data[field.name] = parsed;
            break;
          }
          case "select": {
            const match = field.options?.find(
              (option) =>
                normalizeHeader(option.value) === normalizeHeader(raw) ||
                normalizeHeader(option.label) === normalizeHeader(raw)
            );
            if (!match) {
              const allowed = (field.options ?? []).map((option) => option.label).join(", ");
              issues.push({ field: field.label, message: `use one of: ${allowed}` });
            } else {
              const numericOptions =
                (field.options?.length ?? 0) > 0 && field.options!.every((option) => /^-?\d+$/.test(option.value));
              data[field.name] = numericOptions ? Number(match.value) : match.value;
            }
            break;
          }
          case "array": {
            if (raw.startsWith("[")) {
              try {
                const parsed = JSON.parse(raw);
                if (!Array.isArray(parsed)) throw new Error("not an array");
                data[field.name] = parsed;
              } catch {
                issues.push({ field: field.label, message: "must be comma separated or a JSON list" });
              }
            } else {
              data[field.name] = raw.split(/[;,|]/).map((entry) => entry.trim()).filter(Boolean);
            }
            break;
          }
          case "json": {
            try {
              data[field.name] = JSON.parse(raw);
            } catch {
              issues.push({ field: field.label, message: "must be valid JSON" });
            }
            break;
          }
          default:
            data[field.name] = raw;
        }
      });

      const nameValue = String(data[nameKey] ?? "");
      const duplicate = nameValue !== "" && existing.has(normalizeHeader(nameValue));

      parsedRows.push({ rowNumber, data, issues, duplicate });
    });

    if (parsedRows.length === 0) {
      setFatal("No data rows found. Add at least one row below the header and upload again.");
      return;
    }

    setRows(parsedRows);
  };

  const handleImport = async () => {
    if (validRows.length === 0) return;

    setImporting(true);
    setResult(null);
    setProgress({ done: 0, total: validRows.length });

    const failures: { row: number; message: string }[] = [];
    let done = 0;

    for (let index = 0; index < validRows.length; index += 5) {
      const chunk = validRows.slice(index, index + 5);
      const settled = await Promise.allSettled(
        chunk.map(async (row) => {
          const payload = transform ? transform(row.data, { rowNumber: row.rowNumber }) : row.data;
          return apiRequest("POST", endpoint, payload);
        })
      );
      settled.forEach((entry, chunkIndex) => {
        if (entry.status === "rejected") {
          failures.push({
            row: chunk[chunkIndex].rowNumber,
            message: entry.reason?.message || "Could not save this row.",
          });
        }
      });
      done += chunk.length;
      setProgress({ done, total: validRows.length });
    }

    const summary = { success: validRows.length - failures.length, failed: failures };
    setResult(summary);
    setImporting(false);

    await onImported();

    if (failures.length === 0) {
      toast({
        title: `${summary.success} ${noun}${summary.success === 1 ? "" : "s"} imported`,
        description: "The list has been refreshed.",
      });
    } else {
      toast({
        title: `Imported ${summary.success} of ${validRows.length}`,
        description: `${failures.length} row${failures.length === 1 ? "" : "s"} failed. See the details in the upload window.`,
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (importing) return;
        setOpen(next);
        if (!next) reset();
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline">
          <Upload className="h-4 w-4 mr-2" /> {buttonLabel}
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Bulk upload {title.toLowerCase()}</DialogTitle>
          <DialogDescription>
            Download the template, add one {noun} per row, then upload the saved CSV. Rows with problems are skipped — nothing is saved until you press Import.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <section className="rounded-lg border p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-medium">1. Start with the template</p>
                <p className="text-sm text-muted-foreground mt-1">
                  The template has the exact column headers. Its example row is ignored automatically.
                </p>
              </div>
              <Button type="button" variant="outline" onClick={downloadTemplate}>
                <Download className="h-4 w-4 mr-2" /> Download template
              </Button>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {fields.map((field) => (
                <Badge key={field.name} variant={field.required ? "default" : "outline"} className="font-normal">
                  {field.label}{field.required ? " *" : ""}
                </Badge>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-2">* required</p>
          </section>

          <section className="rounded-lg border p-4">
            <p className="font-medium">2. Upload your filled CSV</p>
            <p className="text-sm text-muted-foreground mt-1 mb-3">
              Use the same headers as the template. Keep text short, and write Yes/No for switches.
            </p>
            <Input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              aria-label={`Upload ${title} CSV`}
              disabled={importing}
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void parseFile(file);
              }}
            />
            {fileName && (
              <div className="mt-3 flex items-center gap-2 text-sm">
                <FileSpreadsheet className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium truncate">{fileName}</span>
                <Button type="button" size="sm" variant="ghost" className="ml-auto" onClick={reset} disabled={importing}>
                  <X className="h-4 w-4 mr-1" /> Remove
                </Button>
              </div>
            )}
          </section>

          {fatal && (
            <div className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm">
              <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0 text-destructive" />
              <p>{fatal}</p>
            </div>
          )}

          {unknownColumns.length > 0 && (
            <div className="rounded-lg border border-amber-300/60 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-700/50 dark:bg-amber-950/30 dark:text-amber-200">
              Ignored unknown column{unknownColumns.length > 1 ? "s" : ""}: {unknownColumns.join(", ")}. Check the spelling against the template.
            </div>
          )}

          {rows.length > 0 && (
            <section className="rounded-lg border">
              <div className="flex flex-wrap items-center gap-2 border-b bg-muted/30 px-3 py-2 text-sm">
                <span className="font-medium">{validRows.length} ready to import</span>
                {issueRows.length > 0 && <span className="text-destructive">{issueRows.length} with problems</span>}
                {duplicateCount > 0 && <span className="text-muted-foreground">{duplicateCount} duplicate{duplicateCount === 1 ? "" : "s"}</span>}
                <span className="ml-auto text-muted-foreground">{rows.length} row{rows.length === 1 ? "" : "s"} read</span>
              </div>

              <div className="max-h-56 overflow-auto">
                <table className="w-full text-sm">
                  <thead className="bg-background/80 sticky top-0">
                    <tr>
                      <th className="px-3 py-2 text-left font-medium w-16">Row</th>
                      {fields.slice(0, 4).map((field) => (
                        <th key={field.name} className="px-3 py-2 text-left font-medium whitespace-nowrap">{field.label}</th>
                      ))}
                      <th className="px-3 py-2 text-left font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.slice(0, 8).map((row) => (
                      <tr key={row.rowNumber} className="border-t">
                        <td className="px-3 py-2 text-muted-foreground">{row.rowNumber}</td>
                        {fields.slice(0, 4).map((field) => (
                          <td key={field.name} className="px-3 py-2 max-w-[180px] truncate">
                            {formatCell(row.data[field.name])}
                          </td>
                        ))}
                        <td className="px-3 py-2">
                          {row.issues.length > 0 ? (
                            <Badge variant="destructive" className="font-normal">{labelForIssue(row.issues[0])}</Badge>
                          ) : row.duplicate ? (
                            <Badge variant="secondary" className="font-normal">Already exists</Badge>
                          ) : (
                            <Badge className="bg-green-100 text-green-700 hover:bg-green-100 font-normal">Ready</Badge>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {rows.length > 8 && (
                <p className="border-t px-3 py-2 text-xs text-muted-foreground">Showing the first 8 rows of {rows.length}. All rows are imported.</p>
              )}

              {duplicateCount > 0 && (
                <label className="flex items-center gap-2 border-t px-3 py-2 text-sm">
                  <Checkbox
                    checked={skipDuplicates}
                    onCheckedChange={(value) => setSkipDuplicates(value === true)}
                  />
                  Skip the {duplicateCount} row{duplicateCount === 1 ? "" : "s"} whose {nameKey === "name" ? "name" : nameKey} already exists
                </label>
              )}

              {issueRows.length > 0 && (
                <div className="border-t bg-destructive/5 px-3 py-2 text-sm">
                  <p className="flex items-center gap-2 font-medium text-destructive">
                    <AlertTriangle className="h-4 w-4" /> Fix these rows in the CSV and upload again
                  </p>
                  <ul className="mt-2 max-h-32 space-y-1 overflow-auto text-muted-foreground">
                    {issueRows.slice(0, 12).map((row) => (
                      <li key={row.rowNumber}>
                        Row {row.rowNumber}: {row.issues.map(labelForIssue).join("; ")}
                      </li>
                    ))}
                    {issueRows.length > 12 && <li>…and {issueRows.length - 12} more.</li>}
                  </ul>
                  <p className="mt-2 text-xs text-muted-foreground">You can still import the {validRows.length} valid row{validRows.length === 1 ? "" : "s"} now.</p>
                </div>
              )}
            </section>
          )}

          {result && (
            <div className="rounded-lg border border-green-300/60 bg-green-50 p-3 text-sm text-green-900 dark:border-green-800/60 dark:bg-green-950/30 dark:text-green-200">
              <p className="flex items-center gap-2 font-medium">
                <CheckCircle2 className="h-4 w-4" /> {result.success} {noun}{result.success === 1 ? "" : "s"} imported
                {result.failed.length > 0 ? `, ${result.failed.length} failed` : ""}
              </p>
              {result.failed.length > 0 && (
                <ul className="mt-2 max-h-32 space-y-1 overflow-auto">
                  {result.failed.slice(0, 12).map((failure) => (
                    <li key={failure.row}>Row {failure.row}: {failure.message}</li>
                  ))}
                  {result.failed.length > 12 && <li>…and {result.failed.length - 12} more.</li>}
                </ul>
              )}
            </div>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" onClick={() => { setOpen(false); reset(); }} disabled={importing}>
            {result ? "Close" : "Cancel"}
          </Button>
          <Button
            type="button"
            onClick={handleImport}
            disabled={importing || validRows.length === 0}
          >
            {importing ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Importing {progress.done} of {progress.total}…
              </>
            ) : (
              <>
                <Upload className="h-4 w-4 mr-2" />
                Import {validRows.length} {noun}{validRows.length === 1 ? "" : "s"}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
