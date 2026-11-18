import { createContext, useContext, useState, useEffect, useCallback, useRef, type ReactNode } from "react";
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onIdTokenChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { firebaseAuth, firebaseConfigured, requireAuth } from "@/lib/firebase";

export interface CustomerProfile {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  photoUrl: string | null;
  emailVerified: boolean;
  status: string;
}

interface CustomerAuthContextType {
  customer: CustomerProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  emailVerified: boolean;
  configured: boolean;
  showLoginModal: boolean;
  setShowLoginModal: (show: boolean) => void;
  redirectAfterLogin: string | null;
  setRedirectAfterLogin: (path: string | null) => void;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  resendVerification: () => Promise<void>;
  refreshVerification: () => Promise<boolean>;
  logout: () => Promise<void>;
}

const CustomerAuthContext = createContext<CustomerAuthContextType | null>(null);

let cachedToken: string | null = null;

/** Synchronous cached Firebase ID token. Prefer getFreshCustomerToken for requests. */
export function getCustomerToken(): string | null {
  return cachedToken;
}

/** Always returns a valid (auto-refreshed) Firebase ID token, or null when signed out. */
export async function getFreshCustomerToken(): Promise<string | null> {
  const user = firebaseAuth?.currentUser;
  if (!user) return cachedToken;
  try {
    const token = await user.getIdToken();
    cachedToken = token;
    return token;
  } catch {
    return cachedToken;
  }
}

export function authErrorMessage(error: unknown): string {
  const code = (error as any)?.code as string | undefined;
  switch (code) {
    case "auth/invalid-email":
      return "That email address doesn't look right.";
    case "auth/missing-email":
      return "Please enter your email address.";
    case "auth/user-disabled":
      return "This account has been disabled. Please contact support.";
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Incorrect email or password.";
    case "auth/email-already-in-use":
      return "An account with this email already exists. Try logging in instead.";
    case "auth/account-exists-with-different-credential":
      return "You already signed up with this email using a password. Log in with your email and password instead.";
    case "auth/weak-password":
      return "Use a stronger password (at least 8 characters).";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a few minutes and try again.";
    case "auth/popup-closed-by-user":
      return "Google sign-in was closed before it finished.";
    case "auth/cancelled-popup-request":
      return "";
    case "auth/popup-blocked":
      return "Your browser blocked the Google sign-in window. Please allow pop-ups and try again.";
    case "auth/operation-not-allowed":
      return "This sign-in method is not enabled yet. Please contact support.";
    case "auth/unauthorized-domain":
      return "This website is not authorised for sign-in yet. Please contact support.";
    case "auth/network-request-failed":
      return "Network problem. Check your connection and try again.";
    case "auth/requires-recent-login":
      return "Please log in again to continue.";
    default:
      return (error as any)?.message || "Something went wrong. Please try again.";
  }
}

async function fetchProfile(token: string): Promise<CustomerProfile> {
  const res = await fetch("/api/public/customer-me", {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || "Could not load your account.");
  }
  const data = await res.json();
  return {
    id: data.id,
    name: data.name || "Customer",
    email: data.email ?? null,
    phone: data.phone ?? null,
    photoUrl: data.photoUrl ?? null,
    emailVerified: Boolean(data.emailVerified),
    status: data.status || "active",
  };
}

export function CustomerAuthProvider({ children }: { children: ReactNode }) {
  const [customer, setCustomer] = useState<CustomerProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [redirectAfterLogin, setRedirectAfterLogin] = useState<string | null>(null);
  const mounted = useRef(true);

  const syncUser = useCallback(async (user: User | null) => {
    if (!user) {
      cachedToken = null;
      if (mounted.current) setCustomer(null);
      return;
    }
    const token = await user.getIdToken();
    cachedToken = token;
    try {
      const profile = await fetchProfile(token);
      if (mounted.current) {
        setCustomer({
          ...profile,
          emailVerified: profile.emailVerified || user.emailVerified,
        });
      }
    } catch {
      if (mounted.current) setCustomer(null);
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    if (!firebaseAuth) {
      setIsLoading(false);
      return () => {
        mounted.current = false;
      };
    }

    const unsubscribe = onIdTokenChanged(firebaseAuth, async (user) => {
      cachedToken = user ? await user.getIdToken().catch(() => null) : null;
      await syncUser(user);
      if (mounted.current) setIsLoading(false);
    });

    return () => {
      mounted.current = false;
      unsubscribe();
    };
  }, [syncUser]);

  // While an unverified user is on the site, quietly check whether they have
  // clicked the link in their verification email so access unlocks without a reload.
  useEffect(() => {
    if (!customer || customer.emailVerified) return;
    const user = firebaseAuth?.currentUser;
    if (!user) return;
    const check = async () => {
      try {
        await reload(user);
        if (user.emailVerified) {
          await user.getIdToken(true);
          await syncUser(user);
        }
      } catch { /* ignore */ }
    };
    const timer = window.setInterval(check, 20000);
    const onFocus = () => check();
    window.addEventListener("focus", onFocus);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, [customer, syncUser]);

  const signIn = useCallback(async (email: string, password: string) => {
    const auth = requireAuth();
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }, []);

  const signUp = useCallback(async (name: string, email: string, password: string) => {
    const auth = requireAuth();
    const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
    if (name.trim()) {
      await updateProfile(credential.user, { displayName: name.trim() }).catch(() => {});
    }
    await sendEmailVerification(credential.user).catch(() => {});
    await syncUser(credential.user);
  }, [syncUser]);

  const signInWithGoogleFn = useCallback(async () => {
    const auth = requireAuth();
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    await signInWithPopup(auth, provider);
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    const auth = requireAuth();
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const resendVerification = useCallback(async () => {
    const auth = requireAuth();
    const user = auth.currentUser;
    if (!user) throw new Error("Please log in again to resend the verification email.");
    await sendEmailVerification(user);
  }, []);

  const refreshVerification = useCallback(async () => {
    const auth = firebaseAuth;
    const user = auth?.currentUser;
    if (!user) return false;
    try {
      await reload(user);
      if (!user.emailVerified) return false;
      const token = await user.getIdToken(true);
      cachedToken = token;
      const profile = await fetchProfile(token);
      setCustomer({ ...profile, emailVerified: true });
      return true;
    } catch {
      return false;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      if (firebaseAuth) await signOut(firebaseAuth);
    } catch { /* ignore */ }
    cachedToken = null;
    setCustomer(null);
  }, []);

  return (
    <CustomerAuthContext.Provider
      value={{
        customer,
        isAuthenticated: !!customer,
        isLoading,
        emailVerified: Boolean(customer?.emailVerified),
        configured: firebaseConfigured,
        showLoginModal,
        setShowLoginModal,
        redirectAfterLogin,
        setRedirectAfterLogin,
        signIn,
        signUp,
        signInWithGoogle: signInWithGoogleFn,
        resetPassword,
        resendVerification,
        refreshVerification,
        logout,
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
