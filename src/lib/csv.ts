/** Minimal CSV export used by the admin bulk action bars. */
export function downloadCsv(
  filename: string,
  rows: Record<string, any>[],
  columns?: { key: string; label?: string }[]
) {
  const cols = columns && columns.length > 0
    ? columns
    : Object.keys(rows[0] || {}).map((key) => ({ key, label: key }));

  const escape = (value: unknown) => {
    if (value === null || value === undefined) return "";
    const str = typeof value === "object" ? JSON.stringify(value) : String(value);
    return /[",\n\r]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };

  const header = cols.map((c) => escape(c.label ?? c.key)).join(",");
  const body = rows.map((row) => cols.map((c) => escape(row[c.key])).join(",")).join("\n");
  const blob = new Blob(["\uFEFF" + header + "\n" + body], { type: "text/csv;charset=utf-8;" });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename.endsWith(".csv") ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
