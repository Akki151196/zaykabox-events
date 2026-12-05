import { CrudManager } from "@/components/admin/CrudManager";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const statusOptions = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

const statusCell = (row: Record<string, unknown>) => (
  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${row.status === "approved" ? "bg-green-100 text-green-700" : row.status === "rejected" ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"}`}>{row.status as string}</span>
);

const AdminReviews = () => (
  <div>
    <div className="mb-6">
      <h1 className="text-3xl font-display font-bold">Reviews & Feedback</h1>
      <p className="text-sm text-muted-foreground mt-1">Moderate order reviews and per-dish ratings before they appear on the storefront.</p>
    </div>

    <Tabs defaultValue="orders">
      <TabsList className="mb-6">
        <TabsTrigger value="orders">Order reviews</TabsTrigger>
        <TabsTrigger value="dishes">Dish reviews</TabsTrigger>
      </TabsList>

      <TabsContent value="orders">
        <CrudManager
          title="Reviews"
          endpoint="/api/reviews"
          searchKeys={["customerName", "customerPhone", "comment"]}
          fields={[
            { name: "customerName", label: "Customer Name" },
            { name: "customerPhone", label: "Phone" },
            { name: "orderId", label: "Order ID", type: "number", defaultValue: 0 },
            { name: "rating", label: "Overall Rating (1-5)", type: "number", defaultValue: 5 },
            { name: "foodRating", label: "Food Rating (1-5)", type: "number", defaultValue: 5 },
            { name: "serviceRating", label: "Service Rating (1-5)", type: "number", defaultValue: 5 },
            { name: "comment", label: "Comment", type: "textarea" },
            { name: "status", label: "Status", type: "select", defaultValue: "pending", options: statusOptions },
          ]}
          columns={[
            { key: "customerName", label: "Customer" },
            { key: "orderId", label: "Order" },
            { key: "rating", label: "Rating", render: row => `${row.rating as number}/5` },
            { key: "comment", label: "Comment" },
            { key: "status", label: "Status", render: statusCell },
          ]}
        />
      </TabsContent>

      <TabsContent value="dishes">
        <CrudManager
          title="Dish Reviews"
          endpoint="/api/dish-reviews"
          searchKeys={["customerName", "customerPhone", "dishName", "comment"]}
          fields={[
            { name: "customerName", label: "Customer Name" },
            { name: "customerPhone", label: "Phone" },
            { name: "orderId", label: "Order ID", type: "number", defaultValue: 0 },
            { name: "dishName", label: "Dish Name", required: true },
            { name: "dishCategory", label: "Category", placeholder: "Starters, Main Course..." },
            { name: "rating", label: "Dish Rating (1-5)", type: "number", defaultValue: 5 },
            { name: "comment", label: "Comment", type: "textarea" },
            { name: "status", label: "Status", type: "select", defaultValue: "pending", options: statusOptions },
          ]}
          columns={[
            { key: "dishName", label: "Dish" },
            { key: "customerName", label: "Customer" },
            { key: "orderId", label: "Order" },
            { key: "rating", label: "Rating", render: row => `${row.rating as number}/5` },
            { key: "comment", label: "Comment" },
            { key: "status", label: "Status", render: statusCell },
          ]}
        />
      </TabsContent>
    </Tabs>
  </div>
);

export default AdminReviews;
