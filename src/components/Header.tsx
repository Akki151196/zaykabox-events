import { useState, useEffect, useRef, useCallback } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { MapPin, ShoppingBag, Menu, X, LogOut, User, Package, LayoutDashboard } from "lucide-react";
import { useEvent } from "@/contexts/EventContext";
import { useCustomerAuth } from "@/contexts/CustomerAuthContext";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Header = () => {
  const { config } = useEvent();
  const { isAuthenticated, customer, logout, setShowLoginModal, setRedirectAfterLogin } = useCustomerAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { data: cities = [] } = useQuery<any[]>({ queryKey: ["/api/public/cities"] });
  const cityName = cities.find((c: any) => String(c.id) === config.city || c.slug === config.city)?.name;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const handleOutsideClick = useCallback((e: MouseEvent) => {
    if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
      setMobileMenuOpen(false);
    }
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
    }
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [mobileMenuOpen, handleOutsideClick]);

  const handleProtectedClick = (e: React.MouseEvent, path: string) => {
    if (!isAuthenticated) {
      e.preventDefault();
      setRedirectAfterLogin(path);
      setShowLoginModal(true);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const publicLinks = [
    { to: "/", label: "Home", match: (p: string) => p === "/" },
    { to: "/packages", label: "Packages", match: (p: string) => p.startsWith("/packages") },
    { to: "/menu-builder", label: "Menu Builder", match: (p: string) => p === "/menu-builder" },
    { to: "/tasting", label: "Book Tasting", match: (p: string) => p === "/tasting" },
  ];

  const protectedLinks = [
    { to: "/my-orders", label: "My Orders", match: (p: string) => p === "/my-orders" },
    { to: "/track-order", label: "Track Order", match: (p: string) => p === "/track-order" },
    { to: "/account", label: "My Account", match: (p: string) => p === "/account" },
  ];

  return (
    <header className="sticky top-0 z-50 glass" ref={menuRef}>
      <div className="container flex h-16 items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Button
            size="icon"
            variant="ghost"
            className="md:hidden"
            onClick={() => setMobileMenuOpen((v) => !v)}
            data-testid="button-mobile-menu-toggle"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          >
            {mobileMenuOpen ? <X /> : <Menu />}
          </Button>
          <Link to="/" className="flex items-center" data-testid="link-home-logo">
            <img
              src="/logo.png"
              alt="ZaykaBox"
              className="h-10 w-auto object-contain"
              style={{ maxWidth: 160 }}
              data-testid="img-header-logo"
            />
          </Link>
        </div>

        <nav className="hidden md:flex items-center gap-8">
          {publicLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              data-testid={`link-nav-${link.label.toLowerCase().replace(/\s+/g, "-")}`}
              className={`text-sm font-medium transition-colors hover:text-primary ${
                link.match(location.pathname) ? "text-primary" : "text-muted-foreground"
              }`}
            >
              {link.label}
            </Link>
          ))}
          {protectedLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={(e) => handleProtectedClick(e, link.to)}
              data-testid={`link-nav-${link.label.toLowerCase().replace(/\s+/g, "-")}`}
              className={`text-sm font-medium transition-colors hover:text-primary ${
                link.match(location.pathname) ? "text-primary" : "text-muted-foreground"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          {cityName && (
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4 text-primary" />
              <span data-testid="text-city-name">{cityName}</span>
            </div>
          )}
          {isAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="flex items-center gap-2 rounded-full border pl-1 pr-2 py-1 hover:bg-accent transition-colors"
                  aria-label="Account menu"
                  data-testid="button-account-menu"
                >
                  <Avatar className="h-7 w-7">
                    <AvatarImage src={customer?.photoUrl || undefined} alt={customer?.name || "Account"} />
                    <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                      {(customer?.name || customer?.email || "Z").slice(0, 1).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden sm:inline text-sm font-medium max-w-[120px] truncate">
                    {customer?.name || customer?.email}
                  </span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <p className="font-medium truncate">{customer?.name || "Customer"}</p>
                  <p className="text-xs font-normal text-muted-foreground truncate">{customer?.email}</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/my-orders" className="cursor-pointer">
                    <Package className="h-4 w-4 mr-2" /> My Orders
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/account" className="cursor-pointer">
                    <LayoutDashboard className="h-4 w-4 mr-2" /> My Account
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-red-600 focus:text-red-600">
                  <LogOut className="h-4 w-4 mr-2" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => { setRedirectAfterLogin(null); setShowLoginModal(true); }}
              className="text-sm"
            >
              <User className="h-4 w-4 mr-1" /> Login
            </Button>
          )}
          <Link to="/checkout" className="relative" data-testid="link-checkout">
            <ShoppingBag className="h-5 w-5 text-foreground hover:text-primary transition-colors" />
          </Link>
        </div>
      </div>

      <div
        className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${
          mobileMenuOpen ? "max-h-[28rem] border-t" : "max-h-0"
        }`}
        data-testid="mobile-menu"
      >
        <nav className="container flex flex-col py-2 gap-1">
          {publicLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              data-testid={`link-mobile-nav-${link.label.toLowerCase().replace(/\s+/g, "-")}`}
              className={`px-3 py-2.5 rounded-md text-sm font-medium transition-colors hover-elevate ${
                link.match(location.pathname)
                  ? "text-primary bg-primary/10"
                  : "text-muted-foreground"
              }`}
            >
              {link.label}
            </Link>
          ))}
          {protectedLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={(e) => handleProtectedClick(e, link.to)}
              data-testid={`link-mobile-nav-${link.label.toLowerCase().replace(/\s+/g, "-")}`}
              className={`px-3 py-2.5 rounded-md text-sm font-medium transition-colors hover-elevate ${
                link.match(location.pathname)
                  ? "text-primary bg-primary/10"
                  : "text-muted-foreground"
              }`}
            >
              {link.label}
            </Link>
          ))}
          {isAuthenticated && (
            <button
              onClick={handleLogout}
              className="px-3 py-2.5 rounded-md text-sm font-medium text-muted-foreground hover:text-red-600 text-left flex items-center gap-2"
            >
              <LogOut className="h-4 w-4" /> Logout
            </button>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;
