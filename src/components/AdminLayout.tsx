import { Link, useLocation, Outlet } from "react-router-dom";
import { Package, MapPin, ShoppingCart, CreditCard, LayoutDashboard, ArrowLeft, LogOut, Loader2, ShieldAlert, MessageSquare, ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/packages", label: "Packages", icon: Package },
  { href: "/admin/locations", label: "Locations", icon: MapPin },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/admin/testimonials", label: "Testimonials", icon: MessageSquare },
  { href: "/admin/gallery", label: "Gallery", icon: ImageIcon },
];

const AdminLayout = () => {
  const location = useLocation();
  const { user, isLoading, isAuthenticated } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-muted/30">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-muted/30">
        <div className="bg-background rounded-2xl shadow-lg p-8 max-w-md w-full mx-4 text-center">
          <h1 className="text-2xl font-display font-bold text-primary mb-2">Admin Panel</h1>
          <p className="text-muted-foreground mb-6">Please log in to access the Zayka Box admin panel.</p>
          <Button
            asChild
            className="w-full bg-primary hover:bg-primary/90 text-white"
            data-testid="button-admin-login"
          >
            <a href="/api/login">Log In</a>
          </Button>
          <Link to="/" className="block mt-4 text-sm text-muted-foreground hover:text-foreground transition-colors" data-testid="link-back-home">
            Back to Site
          </Link>
        </div>
      </div>
    );
  }

  if (user?.role !== "admin") {
    return (
      <div className="flex items-center justify-center min-h-screen bg-muted/30">
        <div className="bg-background rounded-2xl shadow-lg p-8 max-w-md w-full mx-4 text-center">
          <ShieldAlert className="h-16 w-16 text-destructive mx-auto mb-4" />
          <h1 className="text-2xl font-display font-bold text-destructive mb-2">Access Denied</h1>
          <p className="text-muted-foreground mb-6">
            You don't have permission to access the admin panel. Only administrators can access this area.
          </p>
          <div className="space-y-3">
            <Link to="/">
              <Button className="w-full bg-primary hover:bg-primary/90 text-white" data-testid="button-back-home">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Site
              </Button>
            </Link>
            <a
              href="/api/logout"
              className="block text-sm text-muted-foreground hover:text-foreground transition-colors"
              data-testid="link-logout-denied"
            >
              Log out and try a different account
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-muted/30">
      <aside className="w-64 bg-background border-r border-border flex flex-col">
        <div className="p-6 border-b border-border">
          <h2 className="text-xl font-display font-bold text-primary">Admin Panel</h2>
          <p className="text-xs text-muted-foreground mt-1">Zayka Box Management</p>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              data-testid={`nav-${item.label.toLowerCase()}`}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                location.pathname === item.href
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-border space-y-2">
          {user && (
            <div className="flex items-center gap-2 px-2 py-1">
              {user.profileImageUrl && (
                <img src={user.profileImageUrl} alt="" className="h-6 w-6 rounded-full" />
              )}
              <span className="text-xs text-muted-foreground truncate">
                {user.firstName || user.email || "Admin"}
              </span>
            </div>
          )}
          <a
            href="/api/logout"
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors px-2"
            data-testid="link-logout"
          >
            <LogOut className="h-4 w-4" />
            Log Out
          </a>
          <Link to="/" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors px-2" data-testid="link-back-site">
            <ArrowLeft className="h-4 w-4" />
            Back to Site
          </Link>
        </div>
      </aside>
      <main className="flex-1 p-8 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
