import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Download, Loader2, Trash2, X } from "lucide-react";

export type BulkAction = {
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  onClick: (ids: string[]) => void | Promise<void>;
  variant?: "default" | "outline" | "secondary" | "destructive";
};

type BulkActionBarProps = {
  count: number;
  ids: string[];
  noun?: string;
  onClear: () => void;
  onDelete?: (ids: string[]) => void | Promise<void>;
  onExport?: (ids: string[]) => void;
  actions?: BulkAction[];
};

/**
 * Sticky toolbar shown when rows are selected. Owns the delete confirmation,
 * per-action pending state and error toasts so each admin page stays small.
 */
export default function BulkActionBar({
  count,
  ids,
  noun = "item",
  onClear,
  onDelete,
  onExport,
  actions = [],
}: BulkActionBarProps) {
  const { toast } = useToast();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  if (count === 0) return null;

  const run = async (label: string, fn: () => void | Promise<void>) => {
    setBusy(label);
    try {
      await fn();
    } catch (e: any) {
      toast({ title: `${label} failed`, description: e?.message || "Please try again.", variant: "destructive" });
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="sticky top-0 z-20 mb-4 flex flex-wrap items-center gap-2 rounded-lg border border-border bg-background/95 p-3 shadow-sm backdrop-blur">
      <Badge variant="secondary" className="mr-1">
        {count} {noun}{count === 1 ? "" : "s"} selected
      </Badge>

      {actions.map((action) => {
        const Icon = action.icon;
        return (
          <Button
            key={action.label}
            size="sm"
            variant={action.variant ?? "outline"}
            disabled={busy !== null}
            onClick={() => run(action.label, () => action.onClick(ids))}
          >
            {busy === action.label ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : Icon ? <Icon className="h-4 w-4 mr-1" /> : null}
            {action.label}
          </Button>
        );
      })}

      {onExport && (
        <Button
          size="sm"
          variant="outline"
          disabled={busy !== null}
          onClick={() => run("Export", () => onExport(ids))}
        >
          <Download className="h-4 w-4 mr-1" /> Export CSV
        </Button>
      )}

      {onDelete && (
        <Button
          size="sm"
          variant="destructive"
          disabled={busy !== null}
          onClick={() => setConfirmOpen(true)}
        >
          <Trash2 className="h-4 w-4 mr-1" /> Delete
        </Button>
      )}

      <Button size="sm" variant="ghost" className="ml-auto" onClick={onClear} disabled={busy !== null}>
        <X className="h-4 w-4 mr-1" /> Clear
      </Button>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete {count} {noun}{count === 1 ? "" : "s"}?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">This action cannot be undone.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>Cancel</Button>
            <Button
              variant="destructive"
              disabled={busy !== null}
              onClick={() => run("Delete", async () => {
                await onDelete(ids);
                setConfirmOpen(false);
                onClear();
              })}
            >
              {busy === "Delete" ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Trash2 className="h-4 w-4 mr-1" />}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
