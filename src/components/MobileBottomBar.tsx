import { Link, useLocation, useNavigate } from "react-router-dom";
import { Home, Package, ShoppingBag, User, MessageCircle } from "lucide-react";
import { useCustomerAuth } from "@/contexts/CustomerAuthContext";

const MobileBottomBar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, setShowLoginModal, setRedirectAfterLogin } = useCustomerAuth();

  const isActive = (path: string) =>
    path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);

  const handleAccountClick = () => {
    if (isAuthenticated) {
      navigate("/account");
    } else {
      setRedirectAfterLogin("/account");
      setShowLoginModal(true);
    }
  };

  const handleCartClick = () => {
    navigate("/checkout");
  };

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-lg border-t border-border safe-area-bottom"
      aria-label="Mobile navigation"
      data-testid="mobile-bottom-bar"
    >
      <div className="flex items-center justify-around h-16 px-2">
        <Link
          to="/"
          className={`flex flex-col items-center justify-center gap-0.5 flex-1 py-1 text-xs transition-colors ${
            isActive("/") ? "text-primary" : "text-muted-foreground"
          }`}
          aria-label="Home"
        >
          <Home className="h-5 w-5" />
          <span>Home</span>
        </Link>
        <Link
          to="/packages"
          className={`flex flex-col items-center justify-center gap-0.5 flex-1 py-1 text-xs transition-colors ${
            isActive("/packages") ? "text-primary" : "text-muted-foreground"
          }`}
          aria-label="Packages"
        >
          <Package className="h-5 w-5" />
          <span>Packages</span>
        </Link>
        <button
          onClick={handleCartClick}
          className={`flex flex-col items-center justify-center gap-0.5 flex-1 py-1 text-xs transition-colors ${
            isActive("/checkout") ? "text-primary" : "text-muted-foreground"
          }`}
          aria-label="Cart"
        >
          <ShoppingBag className="h-5 w-5" />
          <span>Cart</span>
        </button>
        <button
          onClick={handleAccountClick}
          className={`flex flex-col items-center justify-center gap-0.5 flex-1 py-1 text-xs transition-colors ${
            isActive("/account") || isActive("/my-orders") ? "text-primary" : "text-muted-foreground"
          }`}
          aria-label="Account"
        >
          <User className="h-5 w-5" />
          <span>Account</span>
        </button>
        <a
          href="https://wa.me/919876543210"
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center gap-0.5 flex-1 py-1 text-xs text-muted-foreground transition-colors hover:text-green-600"
          aria-label="WhatsApp"
        >
          <MessageCircle className="h-5 w-5" />
          <span>WhatsApp</span>
        </a>
      </div>
    </nav>
  );
};

export default MobileBottomBar;