import { useMemo, useState } from "react";

/**
 * Shared multi-select state for admin list/table screens.
 * Selection is tracked by stringified id and pruned to the rows currently
 * visible (e.g. after filtering or a delete).
 */
export function useBulkSelection(rows: { id: number | string }[]) {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const visibleIds = useMemo(() => rows.map((r) => String(r.id)), [rows]);

  const selectedIds = useMemo(
    () => visibleIds.filter((id) => selected.has(id)),
    [visibleIds, selected]
  );

  const allSelected = visibleIds.length > 0 && selectedIds.length === visibleIds.length;
  const someSelected = selectedIds.length > 0 && !allSelected;

  const toggle = (id: number | string) => {
    const key = String(id);
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const toggleAll = () => {
    setSelected((prev) => {
      if (allSelected) return new Set();
      const next = new Set(prev);
      visibleIds.forEach((id) => next.add(id));
      return next;
    });
  };

  const clear = () => setSelected(new Set());

  return {
    selectedIds,
    selectedCount: selectedIds.length,
    allSelected,
    someSelected,
    toggle,
    toggleAll,
    clear,
    isSelected: (id: number | string) => selected.has(String(id)),
  };
}
