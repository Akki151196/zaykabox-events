import { createContext, useContext, useState, useEffect, useCallback, useRef, type ReactNode } from "react";
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  getRedirectResult,
  onIdTokenChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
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
  phoneVerified: boolean;
  contactVerified: boolean;
  status: string;
}

interface CustomerAuthContextType {
  customer: CustomerProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  emailVerified: boolean;
  contactVerified: boolean;
  configured: boolean;
  otpConfigured: boolean;
  showLoginModal: boolean;
  setShowLoginModal: (show: boolean) => void;
  redirectAfterLogin: string | null;
  setRedirectAfterLogin: (path: string | null) => void;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  sendPhoneOtp: (phone: string) => Promise<void>;
  verifyPhoneOtp: (phone: string, code: string) => Promise<void>;
  resendVerification: () => Promise<void>;
  refreshVerification: () => Promise<boolean>;
  logout: () => Promise<void>;
}

const CustomerAuthContext = createContext<CustomerAuthContextType | null>(null);

const SESSION_STORAGE_KEY = "zaykabox_customer_token";

function readStoredSession(): string | null {
  try {
    const value = localStorage.getItem(SESSION_STORAGE_KEY);
    return value && value.startsWith("zk1_") ? value : null;
  } catch {
    return null;
  }
}

function storeSession(token: string | null) {
  try {
    if (token) localStorage.setItem(SESSION_STORAGE_KEY, token);
    else localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    /* ignore storage errors */
  }
}

let cachedToken: string | null = readStoredSession();

/** Synchronous cached token (Firebase ID token or mobile OTP session). */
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

function toProfile(data: any): CustomerProfile {
  const emailVerified = Boolean(data.emailVerified);
  const phoneVerified = Boolean(data.phoneVerified);
  return {
    id: data.id,
    name: data.name || "Customer",
    email: data.email ?? null,
    phone: data.phone ?? null,
    photoUrl: data.photoUrl ?? null,
    emailVerified,
    phoneVerified,
    contactVerified: Boolean(data.contactVerified ?? (emailVerified || phoneVerified)),
    status: data.status || "active",
  };
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * The account row is created on the server the first time a Firebase token is
 * seen. A cold start, a slow database or a just-created Google account can make
 * the first read fail, which used to surface as "Could not load your account".
 * Retry transient failures before giving up.
 */
async function fetchProfile(token: string): Promise<CustomerProfile> {
  let lastError: any = null;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const res = await fetch("/api/public/customer-me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) return toProfile(await res.json());
      const body = await res.json().catch(() => ({}));
      const error = new Error(body.error || "Could not load your account.") as Error & { status?: number };
      error.status = res.status;
      if (res.status >= 500 && attempt < 2) {
        lastError = error;
        await sleep(400 * (attempt + 1));
        continue;
      }
      throw error;
    } catch (error: any) {
      if (typeof error?.status === "number") throw error;
      // Network / gateway failure: retry, then report.
      lastError = error;
      if (attempt < 2) {
        await sleep(400 * (attempt + 1));
        continue;
      }
      throw error;
    }
  }
  throw lastError || new Error("Could not load your account.");
}

export function CustomerAuthProvider({ children }: { children: ReactNode }) {
  const [customer, setCustomer] = useState<CustomerProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [otpConfigured, setOtpConfigured] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [redirectAfterLogin, setRedirectAfterLogin] = useState<string | null>(null);
  const mounted = useRef(true);

  const applyUser = useCallback(async (user: User): Promise<CustomerProfile> => {
    storeSession(null);
    const token = await user.getIdToken();
    cachedToken = token;
    let profile: CustomerProfile;
    try {
      profile = await fetchProfile(token);
    } catch (error: any) {
      // A brand-new Google user can briefly present a token the API has not
      // seen yet. Force a refresh once before treating it as a real failure.
      if (error?.status === 401) {
        const fresh = await user.getIdToken(true);
        cachedToken = fresh;
        profile = await fetchProfile(fresh);
      } else {
        throw error;
      }
    }
    const merged: CustomerProfile = {
      ...profile,
      emailVerified: profile.emailVerified || user.emailVerified,
      contactVerified: profile.contactVerified || profile.emailVerified || user.emailVerified,
    };
    if (mounted.current) setCustomer(merged);
    return merged;
  }, []);

  // Completes a Google redirect sign-in when the popup flow was unavailable.
  useEffect(() => {
    if (!firebaseAuth) return;
    let cancelled = false;
    getRedirectResult(firebaseAuth)
      .then(async (result) => {
        if (!cancelled && result?.user) await applyUser(result.user);
      })
      .catch(() => {
        // The normal onIdTokenChanged listener still restores the session.
      });
    return () => {
      cancelled = true;
    };
  }, [applyUser]);

  const syncUser = useCallback(async (user: User | null) => {
    if (!user) {
      if (cachedToken?.startsWith("zk1_")) return;
      cachedToken = null;
      if (mounted.current) setCustomer(null);
      return;
    }
    try {
      await applyUser(user);
    } catch (error) {
      // Only drop the session when the server clearly rejects it. A cold start
      // or a slow database must not sign the customer out.
      const status = (error as any)?.status;
      if (status === 401 || status === 403) {
        cachedToken = null;
        if (mounted.current) setCustomer(null);
      }
    }
  }, [applyUser]);

  // Restore a saved mobile-OTP session (Firebase restores its own sessions).
  useEffect(() => {
    const stored = readStoredSession();
    if (!stored) return;
    cachedToken = stored;
    fetchProfile(stored)
      .then((profile) => {
        if (mounted.current) setCustomer(profile);
      })
      .catch(() => {
        cachedToken = null;
        storeSession(null);
      })
      .finally(() => {
        if (mounted.current && !firebaseAuth?.currentUser) setIsLoading(false);
      });
  }, []);

  useEffect(() => {
    mounted.current = true;

    fetch("/api/public/auth-status")
      .then((res) => res.json())
      .then((data) => {
        if (mounted.current) setOtpConfigured(Boolean(data?.otpConfigured));
      })
      .catch(() => {});

    if (!firebaseAuth) {
      if (!readStoredSession()) setIsLoading(false);
      return () => {
        mounted.current = false;
      };
    }

    const unsubscribe = onIdTokenChanged(firebaseAuth, async (user) => {
      if (user) {
        cachedToken = await user.getIdToken().catch(() => null);
        await syncUser(user);
      } else if (!cachedToken?.startsWith("zk1_")) {
        cachedToken = null;
        if (mounted.current) setCustomer(null);
      }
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
    const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
    await applyUser(credential.user);
  }, [applyUser]);

  const signUp = useCallback(async (name: string, email: string, password: string) => {
    const auth = requireAuth();
    const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
    if (name.trim()) {
      await updateProfile(credential.user, { displayName: name.trim() }).catch(() => {});
    }
    await sendEmailVerification(credential.user).catch(() => {});
    await applyUser(credential.user);
  }, [applyUser]);

  const signInWithGoogleFn = useCallback(async () => {
    const auth = requireAuth();
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    try {
      const credential = await signInWithPopup(auth, provider);
      await applyUser(credential.user);
    } catch (error: any) {
      // Popups are blocked or instantly closed inside many embedded/preview
      // browsers. Fall back to the full-page redirect flow.
      const fallbackCodes = new Set([
        "auth/popup-blocked",
        "auth/popup-closed-by-user",
        "auth/cancelled-popup-request",
        "auth/operation-not-supported-in-this-environment",
        "auth/web-storage-unsupported",
      ]);
      if (!fallbackCodes.has(error?.code)) throw error;
      await signInWithRedirect(auth, provider);
    }
  }, [applyUser]);

  const resetPassword = useCallback(async (email: string) => {
    const auth = requireAuth();
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const sendPhoneOtp = useCallback(async (phone: string) => {
    const res = await fetch("/api/public/send-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Could not send the code. Please try again.");
  }, []);

  const verifyPhoneOtp = useCallback(async (phone: string, code: string) => {
    const res = await fetch("/api/public/verify-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, otp: code }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Could not verify the code. Please try again.");
    cachedToken = data.token;
    storeSession(data.token);
    setCustomer(toProfile(data.customer));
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
      setCustomer({ ...profile, emailVerified: true, contactVerified: true });
      return true;
    } catch {
      return false;
    }
  }, []);

  const logout = useCallback(async () => {
    const token = cachedToken;
    try {
      if (token?.startsWith("zk1_")) {
        await fetch("/api/public/customer-logout", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        }).catch(() => {});
      }
      if (firebaseAuth) await signOut(firebaseAuth);
    } catch { /* ignore */ }
    cachedToken = null;
    storeSession(null);
    setCustomer(null);
  }, []);

  return (
    <CustomerAuthContext.Provider
      value={{
        customer,
        isAuthenticated: !!customer,
        isLoading,
        emailVerified: Boolean(customer?.emailVerified),
        contactVerified: Boolean(customer?.contactVerified),
        configured: firebaseConfigured,
        otpConfigured,
        showLoginModal,
        setShowLoginModal,
        redirectAfterLogin,
        setRedirectAfterLogin,
        signIn,
        signUp,
        signInWithGoogle: signInWithGoogleFn,
        resetPassword,
        sendPhoneOtp,
        verifyPhoneOtp,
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
