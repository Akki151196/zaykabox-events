import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CrudManager } from "@/components/admin/CrudManager";
import type { Supplier, Ingredient, Staff } from "../../../shared/schema";

const AdminOperations = () => {
  const { data: suppliers = [] } = useQuery<Supplier[]>({ queryKey: ["/api/suppliers"] });
  const { data: ingredients = [] } = useQuery<Ingredient[]>({ queryKey: ["/api/ingredients"] });
  const { data: staff = [] } = useQuery<Staff[]>({ queryKey: ["/api/staff"] });

  const supplierOptions = useMemo(() => suppliers.map(s => ({ value: String(s.id), label: s.name })), [suppliers]);
  const ingredientOptions = useMemo(() => ingredients.map(i => ({ value: String(i.id), label: i.name })), [ingredients]);
  const staffOptions = useMemo(() => staff.map(s => ({ value: String(s.id), label: `${s.name} (${s.role})` })), [staff]);
  const nameById = (rows: { id: unknown; name?: string }[], id: unknown) => rows.find(r => String(r.id) === String(id))?.name || "—";

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-display font-bold">Kitchen & Event Operations</h1>
        <p className="text-sm text-muted-foreground mt-1">Procurement, ingredients, staff, attendance, deliveries, expenses and support in one place.</p>
      </div>

      <Tabs defaultValue="ingredients">
        <TabsList className="flex-wrap h-auto gap-1">
          <TabsTrigger value="ingredients">Ingredients</TabsTrigger>
          <TabsTrigger value="suppliers">Suppliers</TabsTrigger>
          <TabsTrigger value="procurement">Purchase Orders</TabsTrigger>
          <TabsTrigger value="staff">Staff</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="deliveries">Deliveries</TabsTrigger>
          <TabsTrigger value="expenses">Event Expenses</TabsTrigger>
          <TabsTrigger value="support">Support Tickets</TabsTrigger>
        </TabsList>

        <TabsContent value="ingredients" className="mt-6">
          <CrudManager
            title="Ingredients"
            endpoint="/api/ingredients"
            searchKeys={["name", "unit"]}
            fields={[
              { name: "name", label: "Ingredient", required: true },
              { name: "unit", label: "Unit", type: "select", defaultValue: "kg", options: [
                { value: "kg", label: "kg" }, { value: "litre", label: "litre" }, { value: "piece", label: "piece" }, { value: "packet", label: "packet" },
              ] },
              { name: "stockQuantity", label: "Stock Quantity", type: "number", defaultValue: 0 },
              { name: "reorderLevel", label: "Reorder Level", type: "number", defaultValue: 0 },
              { name: "costPerUnit", label: "Cost per Unit (₹)", type: "number", defaultValue: 0 },
              { name: "supplierId", label: "Supplier", type: "select", options: supplierOptions },
              { name: "active", label: "Active", type: "switch", defaultValue: true },
            ]}
            columns={[
              { key: "name", label: "Ingredient" },
              { key: "stockQuantity", label: "Stock", render: row => `${row.stockQuantity as number} ${row.unit as string}` },
              { key: "reorderLevel", label: "Reorder At", render: row => `${row.reorderLevel as number} ${row.unit as string}` },
              { key: "costPerUnit", label: "Cost/Unit", render: row => `₹${row.costPerUnit as number}` },
              { key: "supplierId", label: "Supplier", render: row => nameById(suppliers, row.supplierId) },
              { key: "active", label: "Active" },
            ]}
          />
        </TabsContent>

        <TabsContent value="suppliers" className="mt-6">
          <CrudManager
            title="Suppliers"
            endpoint="/api/suppliers"
            searchKeys={["name", "contactName", "phone"]}
            fields={[
              { name: "name", label: "Supplier Name", required: true },
              { name: "contactName", label: "Contact Person" },
              { name: "phone", label: "Phone" },
              { name: "email", label: "Email", type: "email" },
              { name: "category", label: "Category", placeholder: "Vegetables, Dairy, Packaging" },
              { name: "active", label: "Active", type: "switch", defaultValue: true },
            ]}
            columns={[
              { key: "name", label: "Supplier" },
              { key: "contactName", label: "Contact" },
              { key: "phone", label: "Phone" },
              { key: "category", label: "Category" },
              { key: "active", label: "Active" },
            ]}
          />
        </TabsContent>

        <TabsContent value="procurement" className="mt-6">
          <CrudManager
            title="Purchase Orders"
            endpoint="/api/purchase-orders"
            searchKeys={["notes", "status"]}
            fields={[
              { name: "supplierId", label: "Supplier", type: "select", options: supplierOptions },
              { name: "ingredientId", label: "Ingredient", type: "select", options: ingredientOptions },
              { name: "quantity", label: "Quantity", type: "number", defaultValue: 0 },
              { name: "unitCost", label: "Unit Cost (₹)", type: "number", defaultValue: 0 },
              { name: "total", label: "Total (₹)", type: "number", defaultValue: 0 },
              { name: "status", label: "Status", type: "select", defaultValue: "draft", options: [
                { value: "draft", label: "Draft" }, { value: "approved", label: "Approved" }, { value: "ordered", label: "Ordered" }, { value: "received", label: "Received" }, { value: "cancelled", label: "Cancelled" },
              ] },
              { name: "expectedDate", label: "Expected Date", type: "date" },
              { name: "notes", label: "Notes", type: "textarea" },
            ]}
            columns={[
              { key: "ingredientId", label: "Ingredient", render: row => nameById(ingredients, row.ingredientId) },
              { key: "supplierId", label: "Supplier", render: row => nameById(suppliers, row.supplierId) },
              { key: "quantity", label: "Qty" },
              { key: "total", label: "Total", render: row => `₹${((row.total as number) || 0).toLocaleString("en-IN")}` },
              { key: "status", label: "Status" },
              { key: "expectedDate", label: "Expected" },
            ]}
          />
        </TabsContent>

        <TabsContent value="staff" className="mt-6">
          <CrudManager
            title="Staff"
            endpoint="/api/staff"
            searchKeys={["name", "phone", "role"]}
            fields={[
              { name: "name", label: "Name", required: true },
              { name: "phone", label: "Phone" },
              { name: "role", label: "Role", type: "select", defaultValue: "server", options: [
                { value: "kitchen", label: "Kitchen" }, { value: "server", label: "Server" }, { value: "delivery", label: "Delivery" }, { value: "coordinator", label: "Event Coordinator" }, { value: "manager", label: "Manager" },
              ] },
              { name: "dailyRate", label: "Daily Rate (₹)", type: "number", defaultValue: 0 },
              { name: "active", label: "Active", type: "switch", defaultValue: true },
            ]}
            columns={[
              { key: "name", label: "Name" },
              { key: "phone", label: "Phone" },
              { key: "role", label: "Role" },
              { key: "dailyRate", label: "Daily Rate", render: row => `₹${row.dailyRate as number}` },
              { key: "active", label: "Active" },
            ]}
          />
        </TabsContent>

        <TabsContent value="attendance" className="mt-6">
          <CrudManager
            title="Attendance"
            endpoint="/api/attendance"
            searchKeys={["date", "status"]}
            fields={[
              { name: "staffId", label: "Staff", type: "select", options: staffOptions },
              { name: "date", label: "Date", type: "date", required: true },
              { name: "status", label: "Status", type: "select", defaultValue: "present", options: [
                { value: "present", label: "Present" }, { value: "absent", label: "Absent" }, { value: "half-day", label: "Half Day" }, { value: "leave", label: "Leave" },
              ] },
              { name: "checkIn", label: "Check In", type: "time" },
              { name: "checkOut", label: "Check Out", type: "time" },
              { name: "notes", label: "Notes", type: "textarea" },
            ]}
            columns={[
              { key: "staffId", label: "Staff", render: row => nameById(staff, row.staffId) },
              { key: "date", label: "Date" },
              { key: "status", label: "Status" },
              { key: "checkIn", label: "Check In" },
              { key: "checkOut", label: "Check Out" },
            ]}
          />
        </TabsContent>

        <TabsContent value="deliveries" className="mt-6">
          <CrudManager
            title="Deliveries"
            endpoint="/api/deliveries"
            searchKeys={["status", "otp", "notes"]}
            fields={[
              { name: "orderId", label: "Order ID", type: "number", defaultValue: 0 },
              { name: "staffId", label: "Assigned Staff", type: "select", options: staffOptions },
              { name: "status", label: "Status", type: "select", defaultValue: "assigned", options: [
                { value: "assigned", label: "Assigned" }, { value: "dispatched", label: "Dispatched" }, { value: "in-transit", label: "In Transit" }, { value: "delivered", label: "Delivered" }, { value: "failed", label: "Failed" },
              ] },
              { name: "scheduledAt", label: "Scheduled At", type: "datetime-local" },
              { name: "deliveredAt", label: "Delivered At", type: "datetime-local" },
              { name: "otp", label: "Delivery OTP" },
              { name: "proofUrl", label: "Proof of Delivery URL" },
              { name: "notes", label: "Notes", type: "textarea" },
            ]}
            columns={[
              { key: "orderId", label: "Order" },
              { key: "staffId", label: "Staff", render: row => nameById(staff, row.staffId) },
              { key: "status", label: "Status" },
              { key: "scheduledAt", label: "Scheduled" },
              { key: "otp", label: "OTP" },
              { key: "proofUrl", label: "Proof" },
            ]}
          />
        </TabsContent>

        <TabsContent value="expenses" className="mt-6">
          <CrudManager
            title="Event Expenses"
            endpoint="/api/event-expenses"
            searchKeys={["category", "description", "vendor"]}
            fields={[
              { name: "orderId", label: "Order ID", type: "number", defaultValue: 0 },
              { name: "category", label: "Category", type: "select", defaultValue: "raw-material", options: [
                { value: "raw-material", label: "Raw material" }, { value: "labour", label: "Labour" }, { value: "transport", label: "Transport" }, { value: "equipment", label: "Equipment" }, { value: "packaging", label: "Packaging" }, { value: "vendor", label: "Vendor" }, { value: "other", label: "Other" },
              ] },
              { name: "description", label: "Description", type: "textarea" },
              { name: "amount", label: "Amount (₹)", type: "number", defaultValue: 0, required: true },
              { name: "vendor", label: "Vendor" },
              { name: "receiptUrl", label: "Receipt URL" },
              { name: "status", label: "Status", type: "select", defaultValue: "pending", options: [
                { value: "pending", label: "Pending" }, { value: "approved", label: "Approved" }, { value: "rejected", label: "Rejected" }, { value: "reimbursed", label: "Reimbursed" },
              ] },
            ]}
            columns={[
              { key: "orderId", label: "Order" },
              { key: "category", label: "Category" },
              { key: "amount", label: "Amount", render: row => `₹${((row.amount as number) || 0).toLocaleString("en-IN")}` },
              { key: "vendor", label: "Vendor" },
              { key: "status", label: "Status" },
              { key: "receiptUrl", label: "Receipt" },
            ]}
          />
        </TabsContent>

        <TabsContent value="support" className="mt-6">
          <CrudManager
            title="Support Tickets"
            endpoint="/api/support-tickets"
            searchKeys={["subject", "message", "customerPhone"]}
            fields={[
              { name: "customerPhone", label: "Customer Phone" },
              { name: "orderId", label: "Order ID", type: "number", defaultValue: 0 },
              { name: "subject", label: "Subject", required: true },
              { name: "message", label: "Message", type: "textarea", required: true },
              { name: "priority", label: "Priority", type: "select", defaultValue: "normal", options: [
                { value: "low", label: "Low" }, { value: "normal", label: "Normal" }, { value: "high", label: "High" }, { value: "urgent", label: "Urgent" },
              ] },
              { name: "status", label: "Status", type: "select", defaultValue: "open", options: [
                { value: "open", label: "Open" }, { value: "in-progress", label: "In Progress" }, { value: "resolved", label: "Resolved" }, { value: "closed", label: "Closed" },
              ] },
            ]}
            columns={[
              { key: "subject", label: "Subject" },
              { key: "customerPhone", label: "Customer" },
              { key: "orderId", label: "Order" },
              { key: "priority", label: "Priority" },
              { key: "status", label: "Status" },
              { key: "createdAt", label: "Created", render: row => row.createdAt ? new Date(row.createdAt as string).toLocaleDateString("en-IN") : "—" },
            ]}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminOperations;
