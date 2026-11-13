import { apiRequest } from "@/lib/api";

export type BulkModule =
  | "packages"
  | "extra-menu-items"
  | "testimonials"
  | "companies"
  | "expenses"
  | "kitchen-inventory"
  | "kitchen-orders"
  | "kitchens"
  | "orders";

export type BulkResult = {
  module: string;
  action: "update" | "delete";
  affected: number;
};

/**
 * Runs a bulk update/delete in a single server transaction. Prefer this over
 * `Promise.all` of individual requests so a failure never leaves a module
 * half-updated, and so every action lands in the admin audit log.
 */
export function bulkMutate(
  module: BulkModule,
  action: "update" | "delete",
  ids: Array<string | number>,
  data?: Record<string, unknown>
): Promise<BulkResult> {
  return apiRequest("POST", "/api/admin/bulk", {
    module,
    action,
    ids: ids.map((id) => Number(id)),
    ...(data ? { data } : {}),
  });
}
