import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";
import { EventProvider } from "@/contexts/EventContext";
import { CustomerAuthProvider, useCustomerAuth } from "@/contexts/CustomerAuthContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AuthModal from "@/components/AuthModal";
import EmailVerificationBanner from "@/components/EmailVerificationBanner";
import AdminLayout from "@/components/AdminLayout";
import Index from "./pages/Index";
import Packages from "./pages/Packages";
import PackageDetail from "./pages/PackageDetail";
import Checkout from "./pages/Checkout";
import OrderTracking from "./pages/OrderTracking";
import NotFound from "./pages/NotFound";
import Dashboard from "./pages/admin/Dashboard";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminPackages from "./pages/admin/AdminPackages";
import AdminLocations from "./pages/admin/AdminLocations";
import AdminPayments from "./pages/admin/AdminPayments";
import AdminOrderDetail from "./pages/admin/AdminOrderDetail";
import AdminTestimonials from "./pages/admin/AdminTestimonials";
import AdminGallery from "./pages/admin/AdminGallery";
import AdminBanners from "./pages/admin/AdminBanners";
import AdminExtraMenuItems from "./pages/admin/AdminExtraMenuItems";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminComplimentaryDishes from "./pages/admin/AdminComplimentaryDishes";
import AdminCustomers from "./pages/admin/AdminCustomers";
import AdminPromoBanners from "./pages/admin/AdminPromoBanners";
import AdminCompanies from "./pages/admin/AdminCompanies";
import AdminKitchen from "./pages/admin/AdminKitchen";
import AdminExpenses from "./pages/admin/AdminExpenses";
import AdminLoyalty from "./pages/admin/AdminLoyalty";
import AdminLiveEvents from "./pages/admin/AdminLiveEvents";
import AdminMenuCatalogue from "./pages/admin/AdminMenuCatalogue";
import AdminTastings from "./pages/admin/AdminTastings";
import AdminQuotations from "./pages/admin/AdminQuotations";
import AdminRefunds from "./pages/admin/AdminRefunds";
import AdminCoupons from "./pages/admin/AdminCoupons";
import AdminReviews from "./pages/admin/AdminReviews";
import AdminNotifications from "./pages/admin/AdminNotifications";
import AdminProfitability from "./pages/admin/AdminProfitability";
import AdminOperations from "./pages/admin/AdminOperations";
import MenuBuilder from "./pages/MenuBuilder";
import TastingBooking from "./pages/TastingBooking";
import CustomerDashboard from "./pages/CustomerDashboard";
import MyOrders from "./pages/MyOrders";
import WhatsAppButton from "@/components/WhatsAppButton";
import MobileBottomBar from "@/components/MobileBottomBar";
import ErrorBoundary from "@/components/ErrorBoundary";
import { getAuthToken } from "@/hooks/use-auth";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: async ({ queryKey }) => {
        const headers: Record<string, string> = {};
        const token = getAuthToken();
        if (token) {
          headers["Authorization"] = `Bearer ${token}`;
        }
        const res = await fetch(queryKey[0] as string, {
          credentials: "include",
          headers,
        });
        if (!res.ok) {
          if (res.status === 401) return null;
          throw new Error(`${res.status}: ${res.statusText}`);
        }
        return res.json();
      },
      staleTime: 1000 * 60,
      retry: false,
    },
  },
});

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
};

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading, setShowLoginModal, setRedirectAfterLogin } = useCustomerAuth();
  const location = useLocation();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      setRedirectAfterLogin(location.pathname + location.search);
      setShowLoginModal(true);
    }
  }, [isLoading, isAuthenticated, location.pathname, location.search, setShowLoginModal, setRedirectAfterLogin]);

  if (isLoading) {
    return (
      <main className="py-20 text-center">
        <p className="text-muted-foreground">Loading...</p>
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <main className="py-20 text-center">
        <p className="text-muted-foreground">Please login to access this page.</p>
      </main>
    );
  }

  return <>{children}</>;
};

const AppContent = () => {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith("/admin");

  if (isAdmin) {
    return (
      <Routes>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="orders/:id" element={<AdminOrderDetail />} />
          <Route path="packages" element={<AdminPackages />} />
          <Route path="locations" element={<AdminLocations />} />
          <Route path="payments" element={<AdminPayments />} />
          <Route path="extra-menu" element={<AdminExtraMenuItems />} />
          <Route path="testimonials" element={<AdminTestimonials />} />
          <Route path="gallery" element={<AdminGallery />} />
          <Route path="banners" element={<AdminBanners />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="complimentary-dishes" element={<AdminComplimentaryDishes />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="promo-banners" element={<AdminPromoBanners />} />
          <Route path="companies" element={<AdminCompanies />} />
          <Route path="kitchen" element={<AdminKitchen />} />
          <Route path="expenses" element={<AdminExpenses />} />
          <Route path="loyalty" element={<AdminLoyalty />} />
          <Route path="live-events" element={<AdminLiveEvents />} />
          <Route path="menu-catalogue" element={<AdminMenuCatalogue />} />
          <Route path="tastings" element={<AdminTastings />} />
          <Route path="quotations" element={<AdminQuotations />} />
          <Route path="refunds" element={<AdminRefunds />} />
          <Route path="coupons" element={<AdminCoupons />} />
          <Route path="reviews" element={<AdminReviews />} />
          <Route path="notifications" element={<AdminNotifications />} />
          <Route path="profitability" element={<AdminProfitability />} />
          <Route path="operations" element={<AdminOperations />} />
        </Route>
      </Routes>
    );
  }

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-md"
      >
        Skip to main content
      </a>
      <Header />
      <EmailVerificationBanner />
      <AuthModal />
      <main id="main-content" className="flex-1">
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/packages" element={<Packages />} />
          <Route path="/packages/:id" element={<PackageDetail />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/menu-builder" element={<MenuBuilder />} />
          <Route path="/tasting" element={<TastingBooking />} />
          <Route path="/account" element={<ProtectedRoute><CustomerDashboard /></ProtectedRoute>} />
          <Route path="/my-orders" element={<ProtectedRoute><MyOrders /></ProtectedRoute>} />
          <Route path="/track-order" element={<ProtectedRoute><OrderTracking /></ProtectedRoute>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <WhatsAppButton />
      <MobileBottomBar />
      <div className="md:hidden h-16" aria-hidden="true" />
    </>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <EventProvider>
        <CustomerAuthProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <ScrollToTop />
            <ErrorBoundary>
              <AppContent />
            </ErrorBoundary>
          </BrowserRouter>
        </CustomerAuthProvider>
      </EventProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
