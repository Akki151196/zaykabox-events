import { useState } from "react";
import { Link, useLocation, Outlet } from "react-router-dom";
import { Package, MapPin, ShoppingCart, CreditCard, LayoutDashboard, ArrowLeft, LogOut, Loader2, ShieldAlert, MessageSquare, ImageIcon, PanelLeftClose, PanelLeft, UtensilsCrossed, Megaphone } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/packages", label: "Packages", icon: Package },
  { href: "/admin/locations", label: "Locations", icon: MapPin },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/admin/extra-menu", label: "Extra Menu", icon: UtensilsCrossed },
  { href: "/admin/testimonials", label: "Testimonials", icon: MessageSquare },
  { href: "/admin/gallery", label: "Gallery", icon: ImageIcon },
  { href: "/admin/banners", label: "Banners", icon: Megaphone },
];

const SIDEBAR_EXPANDED = 256;
const SIDEBAR_COLLAPSED = 68;

const AdminLayout = () => {
  const location = useLocation();
  const { user, isLoading, isAuthenticated } = useAuth();
  const [pinned, setPinned] = useState(true);
  const [hovered, setHovered] = useState(false);

  const showExpanded = pinned || hovered;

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
      <div
        className="flex-shrink-0 transition-all duration-300 ease-in-out"
        style={{ width: pinned ? SIDEBAR_EXPANDED : SIDEBAR_COLLAPSED }}
      />

      <aside
        onMouseEnter={() => { if (!pinned) setHovered(true); }}
        onMouseLeave={() => setHovered(false)}
        className={cn(
          "fixed top-0 left-0 h-full bg-background border-r border-border flex flex-col z-30 transition-[width,box-shadow] duration-300 ease-in-out",
          !pinned && hovered && "shadow-xl"
        )}
        style={{ width: showExpanded ? SIDEBAR_EXPANDED : SIDEBAR_COLLAPSED }}
        data-testid="admin-sidebar"
      >
        <div className={cn(
          "border-b border-border flex items-center transition-all duration-300",
          showExpanded ? "p-6 justify-between" : "p-4 justify-center"
        )}>
          {showExpanded ? (
            <>
              <div className="min-w-0">
                <h2 className="text-xl font-display font-bold text-primary whitespace-nowrap">Admin Panel</h2>
                <p className="text-xs text-muted-foreground mt-1 whitespace-nowrap">Zayka Box Management</p>
              </div>
              <button
                onClick={() => { setPinned(!pinned); setHovered(false); }}
                className="text-muted-foreground hover:text-foreground transition-colors flex-shrink-0 ml-2"
                data-testid="button-toggle-sidebar"
                aria-label={pinned ? "Collapse sidebar" : "Pin sidebar open"}
                title={pinned ? "Collapse sidebar" : "Pin sidebar open"}
              >
                {pinned ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeft className="h-4 w-4" />}
              </button>
            </>
          ) : (
            <button
              onClick={() => setPinned(true)}
              className="text-muted-foreground hover:text-foreground transition-colors"
              data-testid="button-expand-sidebar"
              aria-label="Expand sidebar"
              title="Expand sidebar"
            >
              <PanelLeft className="h-5 w-5" />
            </button>
          )}
        </div>
        <nav className={cn(
          "flex-1 overflow-y-auto transition-all duration-300",
          showExpanded ? "p-4" : "p-2"
        )}>
          <div className="space-y-2">
            {navItems.map((item) => {
              const isActive = item.href === "/admin"
                ? location.pathname === "/admin"
                : location.pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
                  title={!showExpanded ? item.label : undefined}
                  aria-label={item.label}
                  className={cn(
                    "flex items-center rounded-lg text-sm font-medium transition-colors duration-200 w-full min-h-[44px] relative",
                    showExpanded ? "gap-3 px-4 py-3" : "justify-center px-2 py-3",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  )}
                >
                  <item.icon className="h-4 w-4 flex-shrink-0" />
                  {showExpanded && (
                    <span className="whitespace-nowrap">{item.label}</span>
                  )}
                </Link>
              );
            })}
          </div>
        </nav>
        <div className={cn(
          "border-t border-border space-y-2 transition-all duration-300",
          showExpanded ? "p-4" : "p-2"
        )}>
          {user && showExpanded && (
            <div className="flex items-center gap-2 px-2 py-1">
              {user.profileImageUrl && (
                <img src={user.profileImageUrl} alt="" className="h-6 w-6 rounded-full flex-shrink-0" />
              )}
              <span className="text-xs text-muted-foreground truncate">
                {user.firstName || user.email || "Admin"}
              </span>
            </div>
          )}
          {user && !showExpanded && user.profileImageUrl && (
            <div className="flex justify-center py-1">
              <img src={user.profileImageUrl} alt="" className="h-6 w-6 rounded-full" title={user.firstName || user.email || "Admin"} />
            </div>
          )}
          <a
            href="/api/logout"
            title={!showExpanded ? "Log Out" : undefined}
            aria-label="Log Out"
            className={cn(
              "flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors",
              showExpanded ? "gap-2 px-2" : "justify-center px-2 py-1"
            )}
            data-testid="link-logout"
          >
            <LogOut className="h-4 w-4 flex-shrink-0" />
            {showExpanded && <span className="whitespace-nowrap">Log Out</span>}
          </a>
          <Link
            to="/"
            title={!showExpanded ? "Back to Site" : undefined}
            aria-label="Back to Site"
            className={cn(
              "flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors",
              showExpanded ? "gap-2 px-2" : "justify-center px-2 py-1"
            )}
            data-testid="link-back-site"
          >
            <ArrowLeft className="h-4 w-4 flex-shrink-0" />
            {showExpanded && <span className="whitespace-nowrap">Back to Site</span>}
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
