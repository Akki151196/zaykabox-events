import { useState, useEffect, useRef, useCallback } from "react";
import { Link, useLocation } from "react-router-dom";
import { MapPin, ShoppingBag, Menu, X } from "lucide-react";
import { useEvent } from "@/contexts/EventContext";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";

const navLinks = [
  { to: "/", label: "Home", match: (p: string) => p === "/" },
  { to: "/packages", label: "Packages", match: (p: string) => p.startsWith("/packages") },
  { to: "/my-orders", label: "My Orders", match: (p: string) => p === "/my-orders" },
  { to: "/track-order", label: "Track Order", match: (p: string) => p === "/track-order" },
];

const Header = () => {
  const { config } = useEvent();
  const location = useLocation();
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
          {navLinks.map((link) => (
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
        </nav>

        <div className="flex items-center gap-4">
          {cityName && (
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4 text-primary" />
              <span data-testid="text-city-name">{cityName}</span>
            </div>
          )}
          <Link to="/checkout" className="relative" data-testid="link-checkout">
            <ShoppingBag className="h-5 w-5 text-foreground hover:text-primary transition-colors" />
          </Link>
        </div>
      </div>

      <div
        className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${
          mobileMenuOpen ? "max-h-60 border-t" : "max-h-0"
        }`}
        data-testid="mobile-menu"
      >
        <nav className="container flex flex-col py-2 gap-1">
          {navLinks.map((link) => (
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
        </nav>
      </div>
    </header>
  );
};

export default Header;
