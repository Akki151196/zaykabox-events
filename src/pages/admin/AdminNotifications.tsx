import { CrudManager } from "@/components/admin/CrudManager";

const AdminNotifications = () => (
  <div>
    <div className="mb-6">
      <h1 className="text-3xl font-display font-bold">Notifications</h1>
      <p className="text-sm text-muted-foreground mt-1">In-app, email and WhatsApp notification records for customers and operations.</p>
    </div>
    <CrudManager
      title="Notifications"
      endpoint="/api/notifications"
      disableImport
      searchKeys={["title", "message", "customerPhone"]}
      fields={[
        { name: "audience", label: "Audience", type: "select", defaultValue: "customer", options: [
          { value: "customer", label: "Customer" },
          { value: "admin", label: "Admin / staff" },
          { value: "all", label: "All customers" },
        ] },
        { name: "customerPhone", label: "Customer Phone", placeholder: "Blank for broadcast" },
        { name: "title", label: "Title", required: true },
        { name: "message", label: "Message", type: "textarea", required: true },
        { name: "channel", label: "Channel", type: "select", defaultValue: "in-app", options: [
          { value: "in-app", label: "In-app" },
          { value: "email", label: "Email" },
          { value: "whatsapp", label: "WhatsApp" },
        ] },
        { name: "isRead", label: "Read", type: "switch", defaultValue: false },
      ]}
      columns={[
        { key: "title", label: "Title" },
        { key: "audience", label: "Audience" },
        { key: "customerPhone", label: "Customer" },
        { key: "channel", label: "Channel" },
        { key: "isRead", label: "Read" },
        { key: "createdAt", label: "Created", render: row => row.createdAt ? new Date(row.createdAt).toLocaleDateString("en-IN") : "—" },
      ]}
    />
  </div>
);

export default AdminNotifications;
