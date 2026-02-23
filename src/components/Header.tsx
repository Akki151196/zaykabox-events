import { Link, useLocation } from "react-router-dom";
import { MapPin, ShoppingBag, Search } from "lucide-react";
import { useEvent } from "@/contexts/EventContext";
import { cities } from "@/data/mockData";

const Header = () => {
  const { config } = useEvent();
  const location = useLocation();
  const cityName = cities.find((c) => c.id === config.city)?.name;

  return (
    <header className="sticky top-0 z-50 glass">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-2xl font-display font-bold text-primary">Zayka</span>
          <span className="text-2xl font-display font-bold text-accent">Box</span>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          <Link
            to="/"
            className={`text-sm font-medium transition-colors hover:text-primary ${
              location.pathname === "/" ? "text-primary" : "text-muted-foreground"
            }`}
          >
            Home
          </Link>
          <Link
            to="/packages"
            className={`text-sm font-medium transition-colors hover:text-primary ${
              location.pathname.startsWith("/packages") ? "text-primary" : "text-muted-foreground"
            }`}
          >
            Packages
          </Link>
          <Link
            to="/track-order"
            className={`text-sm font-medium transition-colors hover:text-primary ${
              location.pathname === "/track-order" ? "text-primary" : "text-muted-foreground"
            }`}
          >
            Track Order
          </Link>
        </nav>

        <div className="flex items-center gap-4">
          {cityName && (
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4 text-primary" />
              <span>{cityName}</span>
            </div>
          )}
          <Link to="/checkout" className="relative">
            <ShoppingBag className="h-5 w-5 text-foreground hover:text-primary transition-colors" />
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Header;
