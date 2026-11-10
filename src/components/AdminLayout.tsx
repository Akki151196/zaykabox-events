import { useState } from "react";
import { Link, useLocation, Outlet } from "react-router-dom";
import { Package, MapPin, ShoppingCart, CreditCard, LayoutDashboard, LogOut, Loader2, ShieldAlert, MessageSquare, ImageIcon, PanelLeftClose, PanelLeft, UtensilsCrossed, Megaphone, Ticket, Users, UserCircle, Eye, EyeOff, Gift, Building2, ChefHat, Wallet, Trophy, Radio, BookOpen, FileText, RotateCcw, Star, Bell, TrendingUp, Boxes } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/packages", label: "Packages", icon: Package },
  { href: "/admin/complimentary-dishes", label: "Complimentary Dishes", icon: Gift },
  { href: "/admin/locations", label: "Locations", icon: MapPin },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/admin/extra-menu", label: "Extra Menu", icon: UtensilsCrossed },
  { href: "/admin/menu-catalogue", label: "Menu Catalogue", icon: BookOpen },
  { href: "/admin/tastings", label: "Tastings", icon: ChefHat },
  { href: "/admin/quotations", label: "Quotations", icon: FileText },
  { href: "/admin/refunds", label: "Refunds", icon: RotateCcw },
  { href: "/admin/coupons", label: "Coupons", icon: Ticket },
  { href: "/admin/reviews", label: "Reviews", icon: Star },
  { href: "/admin/notifications", label: "Notifications", icon: Bell },
  { href: "/admin/operations", label: "Operations", icon: Boxes },
  { href: "/admin/profitability", label: "Profitability", icon: TrendingUp },
  { href: "/admin/testimonials", label: "Testimonials", icon: MessageSquare },
  { href: "/admin/gallery", label: "Gallery", icon: ImageIcon },
  { href: "/admin/banners", label: "Hero Banners", icon: Megaphone },
  { href: "/admin/promo-banners", label: "Promo Banners", icon: Ticket },
  { href: "/admin/customers", label: "Customers", icon: UserCircle },
  { href: "/admin/companies", label: "Companies", icon: Building2 },
  { href: "/admin/kitchen", label: "Kitchen", icon: ChefHat },
  { href: "/admin/expenses", label: "Expenses", icon: Wallet },
  { href: "/admin/loyalty", label: "Loyalty", icon: Trophy },
  { href: "/admin/live-events", label: "Live Events", icon: Radio },
  { href: "/admin/users", label: "Users", icon: Users },
];

const SIDEBAR_EXPANDED = 256;
const SIDEBAR_COLLAPSED = 68;

const AdminLayout = () => {
  const location = useLocation();
  const { user, isLoading, isAuthenticated, login, loginError, isLoggingIn, logout } = useAuth();
  const [pinned, setPinned] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const showExpanded = pinned || hovered;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoggingIn) return;
    try {
      await login({ username, password });
    } catch (err: any) {
      // Frontend/network error — surface the most useful part of the message.
      const msg = err?.message || err?.response?.data?.message || "Login failed. Please check your credentials and network connection.";
      console.error("Admin login error:", msg, err);
      // Re-throw so the error stays in useAuth for display; keep a minimal swallow-free flow.
      throw new Error(msg);
    }
  };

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
        <div className="bg-background rounded-2xl shadow-lg p-8 max-w-md w-full mx-4">
          <div className="text-center mb-6">
            <div className="flex justify-center mb-4">
              <img src="/logo.png" alt="ZaykaBox" className="h-12 w-auto object-contain" />
            </div>
            <h1 className="text-lg font-semibold text-foreground mb-1">Admin Panel</h1>
            <p className="text-muted-foreground text-sm">Sign in to access the management panel.</p>
          </div>

          {loginError && (
            <div className="bg-destructive/10 text-destructive text-sm rounded-lg p-3 mb-4" data-testid="text-login-error">
              {loginError.message}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Username or Email</Label>
              <Input
                id="username"
                data-testid="input-admin-username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username or email"
                required
                autoFocus
                autoComplete="username email"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  data-testid="input-admin-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  data-testid="button-toggle-password"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <Button
              type="submit"
              className="w-full bg-primary hover:bg-primary/90 text-white"
              data-testid="button-admin-login"
              disabled={isLoggingIn}
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                "Log In"
              )}
            </Button>
          </form>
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
            <button
              onClick={() => logout()}
              className="block w-full text-sm text-muted-foreground hover:text-foreground transition-colors"
              data-testid="link-logout-denied"
            >
              Log out and try a different account
            </button>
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
              <div className="min-w-0 flex-1">
                <img src="/logo.png" alt="ZaykaBox" className="h-8 w-auto object-contain" style={{ maxWidth: 140 }} />
                <p className="text-xs text-muted-foreground mt-1 whitespace-nowrap">Management Panel</p>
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
              <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <span className="text-xs font-bold text-primary">
                  {(user.firstName || user.username || "A").charAt(0).toUpperCase()}
                </span>
              </div>
              <span className="text-xs text-muted-foreground truncate">
                {user.firstName || user.username || "Admin"}
              </span>
            </div>
          )}
          <button
            onClick={() => logout()}
            title={!showExpanded ? "Log Out" : undefined}
            aria-label="Log Out"
            className={cn(
              "flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors w-full",
              showExpanded ? "gap-2 px-2" : "justify-center px-2 py-1"
            )}
            data-testid="link-logout"
          >
            <LogOut className="h-4 w-4 flex-shrink-0" />
            {showExpanded && <span className="whitespace-nowrap">Log Out</span>}
          </button>
        </div>
      </aside>
      <main className="flex-1 p-8 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
