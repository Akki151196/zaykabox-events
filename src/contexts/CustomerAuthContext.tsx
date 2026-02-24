import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";

interface CustomerData {
  id: number;
  name: string;
  phone: string;
  email: string | null;
}

interface CustomerAuthContextType {
  customer: CustomerData | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (token: string, customer: CustomerData) => void;
  logout: () => Promise<void>;
  showLoginModal: boolean;
  setShowLoginModal: (show: boolean) => void;
  redirectAfterLogin: string | null;
  setRedirectAfterLogin: (path: string | null) => void;
}

const CustomerAuthContext = createContext<CustomerAuthContextType | null>(null);

function getCustomerToken(): string | null {
  try {
    return localStorage.getItem("zaykabox_customer_token");
  } catch {
    return null;
  }
}

function setCustomerToken(token: string | null) {
  try {
    if (token) {
      localStorage.setItem("zaykabox_customer_token", token);
    } else {
      localStorage.removeItem("zaykabox_customer_token");
    }
  } catch {}
}

export { getCustomerToken };

export function CustomerAuthProvider({ children }: { children: ReactNode }) {
  const [customer, setCustomer] = useState<CustomerData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [redirectAfterLogin, setRedirectAfterLogin] = useState<string | null>(null);

  useEffect(() => {
    const token = getCustomerToken();
    if (!token) {
      setIsLoading(false);
      return;
    }
    fetch("/api/public/customer-me", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (res.ok) return res.json();
        setCustomerToken(null);
        return null;
      })
      .then((data) => {
        if (data) setCustomer(data);
      })
      .catch(() => {
        setCustomerToken(null);
      })
      .finally(() => setIsLoading(false));
  }, []);

  const login = useCallback((token: string, customerData: CustomerData) => {
    setCustomerToken(token);
    setCustomer(customerData);
    setShowLoginModal(false);
  }, []);

  const logout = useCallback(async () => {
    const token = getCustomerToken();
    if (token) {
      await fetch("/api/public/customer-logout", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    setCustomerToken(null);
    setCustomer(null);
  }, []);

  return (
    <CustomerAuthContext.Provider
      value={{
        customer,
        isAuthenticated: !!customer,
        isLoading,
        login,
        logout,
        showLoginModal,
        setShowLoginModal,
        redirectAfterLogin,
        setRedirectAfterLogin,
      }}
    >
      {children}
    </CustomerAuthContext.Provider>
  );
}

export function useCustomerAuth() {
  const ctx = useContext(CustomerAuthContext);
  if (!ctx) throw new Error("useCustomerAuth must be used within CustomerAuthProvider");
  return ctx;
}
