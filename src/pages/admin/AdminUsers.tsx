import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Users, Plus, Pencil, Trash2, Shield, User as UserIcon, Loader2, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import BulkActionBar from "@/components/admin/BulkActionBar";
import { useBulkSelection } from "@/hooks/use-bulk-selection";
import { downloadCsv } from "@/lib/csv";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/api";

interface AdminUser {
  id: string;
  username: string | null;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  role: string;
  adminRole: string | null;
  status: string | null;
  createdAt: string | null;
}

const ADMIN_ROLE_OPTIONS = [
  { value: "super_admin", label: "Super Admin" },
  { value: "operations_manager", label: "Operations Manager" },
  { value: "kitchen_staff", label: "Kitchen Staff" },
  { value: "finance_manager", label: "Finance Manager" },
];

const adminRoleLabel = (value?: string | null) =>
  ADMIN_ROLE_OPTIONS.find((option) => option.value === value)?.label ?? "Super Admin";

const AdminUsers = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { user: currentUser } = useAuth();
  const { data: rawUsers, isLoading } = useQuery<AdminUser[]>({
    queryKey: ["/api/admin/users"],
  });
  const users = rawUsers ?? [];

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    username: "",
    password: "",
    email: "",
    firstName: "",
    lastName: "",
    role: "user",
    adminRole: "operations_manager",
    status: "active",
  });

  const resetForm = () => {
    setForm({ username: "", password: "", email: "", firstName: "", lastName: "", role: "user", adminRole: "operations_manager", status: "active" });
    setEditingUser(null);
    setShowPassword(false);
  };

  const openCreate = () => {
    resetForm();
    setDialogOpen(true);
  };

  const openEdit = (u: AdminUser) => {
    setEditingUser(u);
    setForm({
      username: u.username || "",
      password: "",
      email: u.email || "",
      firstName: u.firstName || "",
      lastName: u.lastName || "",
      role: u.role,
      adminRole: u.adminRole || "operations_manager",
      status: u.status || "active",
    });
    setDialogOpen(true);
  };

  const createMutation = useMutation({
    mutationFn: (data: Record<string, unknown>) => apiRequest("POST", "/api/admin/users", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: "User created successfully" });
      setDialogOpen(false);
      resetForm();
    },
    onError: (err: { message?: string }) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...data }: { id: string; [k: string]: unknown }) => apiRequest("PATCH", `/api/admin/users/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: "User updated successfully" });
      setDialogOpen(false);
      resetForm();
    },
    onError: (err: { message?: string }) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/admin/users/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: "User deleted" });
      setDeleteConfirm(null);
    },
    onError: (err: { message?: string }) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const isAdminAccount = form.role === "admin";
    if (editingUser) {
      const payload: Record<string, unknown> = {
        id: editingUser.id,
        email: form.email || null,
        firstName: form.firstName || null,
        lastName: form.lastName || null,
        role: form.role,
        status: form.status,
      };
      if (isAdminAccount) payload.adminRole = form.adminRole;
      if (form.password) payload.password = form.password;
      updateMutation.mutate(payload);
    } else {
      if (!form.username || !form.password) {
        toast({ title: "Username and password are required", variant: "destructive" });
        return;
      }
      createMutation.mutate({
        ...form,
        ...(isAdminAccount ? { adminRole: form.adminRole } : { adminRole: undefined }),
      });
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  const bulk = useBulkSelection(users);
  const applyToTargets = async (ids: string[], payload: Record<string, unknown>, action: string) => {
    const targets = ids.filter((id) => id !== currentUser?.id);
    if (targets.length !== ids.length) {
      toast({ title: "Your own account was skipped", description: `You cannot ${action} yourself.`, variant: "destructive" });
    }
    if (targets.length === 0) return;
    await Promise.all(targets.map((id) => apiRequest("PATCH", `/api/admin/users/${id}`, payload)));
    queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
  };
  const bulkSetRole = (ids: string[], role: "admin" | "user") => applyToTargets(ids, { role }, "change the role of");
  const bulkSetAdminRole = (ids: string[], adminRole: string) =>
    applyToTargets(ids, { role: "admin", adminRole }, "change the permissions of");
  const bulkSetStatus = (ids: string[], status: "active" | "suspended") =>
    applyToTargets(ids, { status }, status === "suspended" ? "suspend" : "activate");
  const bulkDelete = async (ids: string[]) => {
    const targets = ids.filter((id) => id !== currentUser?.id);
    if (targets.length !== ids.length) {
      toast({ title: "Your own account was skipped", description: "You cannot delete yourself.", variant: "destructive" });
    }
    if (targets.length === 0) return;
    await Promise.all(targets.map((id) => apiRequest("DELETE", `/api/admin/users/${id}`)));
    queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold flex items-center gap-2" data-testid="heading-users">
            <Users className="h-6 w-6 text-primary" />
            User Management
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Create, edit, and manage user accounts and roles.</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button onClick={openCreate} data-testid="button-add-user">
              <Plus className="h-4 w-4 mr-2" />
              Add User
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{editingUser ? "Edit User" : "Create New User"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="user-username">Username</Label>
                <Input
                  id="user-username"
                  data-testid="input-user-username"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  placeholder="Enter username"
                  required={!editingUser}
                  disabled={!!editingUser}
                  autoComplete="off"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="user-password">
                  {editingUser ? "New Password (leave blank to keep current)" : "Password"}
                </Label>
                <div className="relative">
                  <Input
                    id="user-password"
                    data-testid="input-user-password"
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder={editingUser ? "Leave blank to keep current" : "Min. 6 characters"}
                    required={!editingUser}
                    minLength={editingUser ? undefined : 6}
                    autoComplete="new-password"
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="user-first-name">First Name</Label>
                  <Input
                    id="user-first-name"
                    data-testid="input-user-first-name"
                    value={form.firstName}
                    onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                    placeholder="First name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="user-last-name">Last Name</Label>
                  <Input
                    id="user-last-name"
                    data-testid="input-user-last-name"
                    value={form.lastName}
                    onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                    placeholder="Last name"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="user-email">Email</Label>
                <Input
                  id="user-email"
                  data-testid="input-user-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="user@example.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="user-role">Role</Label>
                <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v })}>
                  <SelectTrigger data-testid="select-user-role">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="user">User</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {form.role === "admin" && (
                <div className="space-y-2">
                  <Label htmlFor="user-admin-role">Admin permissions</Label>
                  <Select value={form.adminRole} onValueChange={(v) => setForm({ ...form, adminRole: v })}>
                    <SelectTrigger data-testid="select-user-admin-role">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ADMIN_ROLE_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Super Admin sees everything. Other roles only see the modules listed in their permissions.
                  </p>
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="user-status">Status</Label>
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                  <SelectTrigger data-testid="select-user-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="suspended">Suspended</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <DialogFooter>
                <Button type="submit" disabled={isPending} data-testid="button-save-user">
                  {isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : editingUser ? "Update User" : "Create User"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <BulkActionBar
        count={bulk.selectedCount}
        ids={bulk.selectedIds}
        noun="user"
        supportsImport={false}
        onSelectAll={bulk.toggleAll}
        allSelected={bulk.allSelected}
        onClear={bulk.clear}
        onDelete={bulkDelete}
        actions={[
          { label: "Make Admin", icon: Shield, onClick: (ids) => bulkSetRole(ids, "admin") },
          { label: "Make User", icon: UserIcon, onClick: (ids) => bulkSetRole(ids, "user") },
          { label: "Operations", icon: Shield, onClick: (ids) => bulkSetAdminRole(ids, "operations_manager") },
          { label: "Kitchen", icon: Shield, onClick: (ids) => bulkSetAdminRole(ids, "kitchen_staff") },
          { label: "Finance", icon: Shield, onClick: (ids) => bulkSetAdminRole(ids, "finance_manager") },
          { label: "Suspend", icon: EyeOff, onClick: (ids) => bulkSetStatus(ids, "suspended") },
          { label: "Activate", icon: Eye, onClick: (ids) => bulkSetStatus(ids, "active") },
        ]}
        onExport={() =>
          downloadCsv(
            "users",
            users.map((u) => ({
              id: u.id,
              username: u.username,
              email: u.email,
              firstName: u.firstName,
              lastName: u.lastName,
              role: u.role,
              adminRole: u.adminRole,
              status: u.status,
              createdAt: u.createdAt,
            }))
          )
        }
      />

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <CardTitle className="text-lg">All Users ({users.length})</CardTitle>
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              <Checkbox
                checked={bulk.allSelected ? true : bulk.someSelected ? "indeterminate" : false}
                onCheckedChange={bulk.toggleAll}
                aria-label="Select all users"
              />
              Select all
            </label>
          </div>
        </CardHeader>
        <CardContent>
          {users.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No users found.</p>
          ) : (
            <div className="divide-y">
              {users.map((u) => (
                <div key={u.id} className="flex items-center justify-between py-4 px-2" data-testid={`row-user-${u.id}`}>
                  <div className="flex items-center gap-3">
                    <Checkbox
                      checked={bulk.isSelected(u.id)}
                      onCheckedChange={() => bulk.toggle(u.id)}
                      aria-label={`Select user ${u.username || u.id}`}
                    />
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      {u.role === "admin" ? (
                        <Shield className="h-5 w-5 text-primary" />
                      ) : (
                        <UserIcon className="h-5 w-5 text-muted-foreground" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm" data-testid={`text-username-${u.id}`}>
                          {u.username || "No username"}
                        </span>
                        <Badge
                          className={u.role === "admin" ? "bg-primary text-white" : "bg-muted text-muted-foreground"}
                          data-testid={`badge-role-${u.id}`}
                        >
                          {u.role}
                        </Badge>
                        {u.role === "admin" && (
                          <Badge variant="outline" className="text-xs">
                            {adminRoleLabel(u.adminRole)}
                          </Badge>
                        )}
                        {u.status === "suspended" && (
                          <Badge variant="destructive" className="text-xs">Suspended</Badge>
                        )}
                        {u.id === currentUser?.id && (
                          <Badge variant="outline" className="text-xs">You</Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {[u.firstName, u.lastName].filter(Boolean).join(" ")}
                        {u.email && ` - ${u.email}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEdit(u)}
                      data-testid={`button-edit-user-${u.id}`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    {u.id !== currentUser?.id && (
                      <>
                        {deleteConfirm === u.id ? (
                          <div className="flex items-center gap-1">
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => deleteMutation.mutate(u.id)}
                              disabled={deleteMutation.isPending}
                              data-testid={`button-confirm-delete-${u.id}`}
                            >
                              Confirm
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setDeleteConfirm(null)}
                            >
                              Cancel
                            </Button>
                          </div>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setDeleteConfirm(u.id)}
                            data-testid={`button-delete-user-${u.id}`}
                          >
                            <Trash2 className="h-3.5 w-3.5 text-destructive" />
                          </Button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminUsers;
