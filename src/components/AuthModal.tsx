import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCustomerAuth, authErrorMessage } from "@/contexts/CustomerAuthContext";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { X, Mail, Lock, User, Loader2, MailCheck, Eye, EyeOff } from "lucide-react";

type Mode = "login" | "signup" | "reset";
type Method = "email" | "mobile";

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
    <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.64v3h3.86c2.26-2.09 3.56-5.17 3.56-8.88Z" />
    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A12 12 0 0 0 12 24Z" />
    <path fill="#FBBC05" d="M5.27 14.29a7.2 7.2 0 0 1 0-4.58V6.62H1.29a12 12 0 0 0 0 10.76l3.98-3.09Z" />
    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75Z" />
  </svg>
);

const AuthModal = () => {
  const {
    showLoginModal,
    setShowLoginModal,
    redirectAfterLogin,
    setRedirectAfterLogin,
    signIn,
    signUp,
    signInWithGoogle,
    resetPassword,
    sendPhoneOtp,
    verifyPhoneOtp,
    otpConfigured,
    resendVerification,
    refreshVerification,
    customer,
    configured,
  } = useCustomerAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [mode, setMode] = useState<Mode>("login");
  const [method, setMethod] = useState<Method>("email");
  const [phone, setPhone] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpStep, setOtpStep] = useState<"phone" | "code">("phone");
  const [countdown, setCountdown] = useState(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [awaitingVerification, setAwaitingVerification] = useState(false);

  useEffect(() => {
    if (!showLoginModal) {
      setMode("login");
      setName("");
      setEmail("");
      setPassword("");
      setConfirm("");
      setError("");
      setNotice("");
      setAwaitingVerification(false);
      setShowPassword(false);
      setMethod("email");
      setPhone("");
      setOtpCode("");
      setOtpStep("phone");
      setCountdown(0);
    }
  }, [showLoginModal]);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = window.setTimeout(() => setCountdown((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [countdown]);

  useEffect(() => {
    if (showLoginModal && customer && !customer.contactVerified) {
      setAwaitingVerification(true);
    }
  }, [showLoginModal, customer]);

  if (!showLoginModal) return null;

  const close = () => {
    setShowLoginModal(false);
    setRedirectAfterLogin(null);
  };

  const switchMode = (next: Mode) => {
    setMode(next);
    setPassword("");
    setConfirm("");
    setShowPassword(false);
    setError("");
    setNotice("");
    if (next !== "signup") setName("");
  };

  const finish = () => {
    setPassword("");
    setConfirm("");
    const target = redirectAfterLogin;
    close();
    if (target) navigate(target);
  };

  const handleError = (e: unknown) => {
    const msg = authErrorMessage(e);
    if (msg) setError(msg);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");

    if (mode === "reset") {
      if (!email.trim()) {
        setError("Please enter your email address.");
        return;
      }
      setLoading(true);
      try {
        await resetPassword(email);
        setNotice("If an account exists for that email, we've sent a password reset link. Check your inbox (and spam folder).");
      } catch (e) {
        handleError(e);
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }
    if (mode === "signup") {
      if (!name.trim()) {
        setError("Please enter your name.");
        return;
      }
      if (password.length < 8) {
        setError("Use a password with at least 8 characters.");
        return;
      }
      if (password !== confirm) {
        setError("The two passwords don't match.");
        return;
      }
    }

    setLoading(true);
    try {
      if (mode === "signup") {
        await signUp(name, email, password);
        setAwaitingVerification(true);
        toast({
          title: "Account created",
          description: "We've emailed you a verification link. Please confirm your email to place orders.",
        });
      } else {
        await signIn(email, password);
        toast({ title: "Welcome back", description: "You're logged in." });
        finish();
      }
    } catch (e) {
      handleError(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");
    const digits = phone.replace(/\D/g, "");
    if (!/^\d{10}$/.test(digits)) {
      setError("Enter a valid 10-digit mobile number.");
      return;
    }
    setLoading(true);
    try {
      await sendPhoneOtp(digits);
      setOtpStep("code");
      setOtpCode("");
      setCountdown(30);
      setNotice(`We sent a 6-digit code to +91 ${digits}.`);
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const code = otpCode.replace(/\D/g, "");
    if (code.length !== 6) {
      setError("Enter the 6-digit code from the SMS.");
      return;
    }
    setLoading(true);
    try {
      await verifyPhoneOtp(phone.replace(/\D/g, ""), code);
      toast({ title: "Welcome to ZaykaBox", description: "You're logged in." });
      finish();
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (countdown > 0) return;
    setError("");
    setLoading(true);
    try {
      await sendPhoneOtp(phone.replace(/\D/g, ""));
      setOtpCode("");
      setCountdown(30);
      setNotice("A new code is on its way.");
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError("");
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
      toast({ title: "Welcome to ZaykaBox", description: "You're signed in with Google." });
      finish();
    } catch (e) {
      handleError(e);
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleResend = async () => {
    setError("");
    setNotice("");
    setLoading(true);
    try {
      await resendVerification();
      setNotice("Verification email sent. Please check your inbox and spam folder.");
    } catch (e) {
      handleError(e);
    } finally {
      setLoading(false);
    }
  };

  const handleVerified = async () => {
    setError("");
    setNotice("");
    setLoading(true);
    try {
      const ok = await refreshVerification();
      if (ok) {
        toast({ title: "Email verified", description: "You can now place orders." });
        finish();
      } else {
        setNotice("We haven't seen the verification yet. Open the link in your email, then try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (!configured) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
        <div className="bg-card rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-6 relative text-center">
          <button onClick={close} className="absolute top-4 right-4 text-muted-foreground hover:text-foreground">
            <X className="h-5 w-5" />
          </button>
          <div className="h-14 w-14 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-3">
            <Lock className="h-7 w-7 text-amber-600" />
          </div>
          <h2 className="text-xl font-display font-bold mb-2">Sign-in is almost ready</h2>
          <p className="text-sm text-muted-foreground">
            Login is not configured on this site yet. Please try again shortly, or message us on WhatsApp to book directly.
          </p>
        </div>
      </div>
    );
  }

  if (awaitingVerification && customer) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
        <div className="bg-card rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-6 relative">
          <button onClick={close} className="absolute top-4 right-4 text-muted-foreground hover:text-foreground">
            <X className="h-5 w-5" />
          </button>
          <div className="text-center mb-5">
            <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
              <MailCheck className="h-7 w-7 text-primary" />
            </div>
            <h2 className="text-xl font-display font-bold">Verify your email</h2>
            <p className="text-sm text-muted-foreground mt-1">
              We sent a link to <span className="font-medium text-foreground">{customer.email || email}</span>.
              Open it to confirm your address, then come back here.
            </p>
          </div>
          {error && <div className="bg-red-50 text-red-600 text-sm px-4 py-2.5 rounded-lg mb-4">{error}</div>}
          {notice && <div className="bg-primary/5 text-primary text-sm px-4 py-2.5 rounded-lg mb-4">{notice}</div>}
          <Button className="w-full h-11 mb-2" onClick={handleVerified} disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            I've verified my email
          </Button>
          <Button variant="outline" className="w-full h-11 mb-3" onClick={handleResend} disabled={loading}>
            Resend verification email
          </Button>
          <button
            type="button"
            onClick={close}
            className="w-full text-sm text-muted-foreground hover:text-foreground"
          >
            Continue browsing
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-card rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-6 relative max-h-[92vh] overflow-y-auto">
        <button
          onClick={close}
          className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="text-center mb-5">
          <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
            <User className="h-7 w-7 text-primary" />
          </div>
          <h2 className="text-xl font-display font-bold">
            {mode === "login" ? "Welcome back" : mode === "signup" ? "Create your account" : "Reset your password"}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {mode === "login"
              ? "Log in to see your orders and bookings."
              : mode === "signup"
              ? "One account for your orders, tastings and quotes."
              : "We'll email you a secure link to set a new password."}
          </p>
        </div>

        {mode !== "reset" && (
          <>
            <Button
              type="button"
              variant="outline"
              className="w-full h-11 mb-4"
              onClick={handleGoogle}
              disabled={googleLoading || loading}
            >
              {googleLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <span className="mr-2"><GoogleIcon /></span>}
              Continue with Google
            </Button>
            <div className="flex items-center gap-3 mb-4">
              <div className="h-px bg-border flex-1" />
              <span className="text-xs uppercase tracking-wide text-muted-foreground">or continue with</span>
              <div className="h-px bg-border flex-1" />
            </div>

            <div className="grid grid-cols-2 gap-1 p-1 bg-muted rounded-lg mb-4">
              <button
                type="button"
                onClick={() => { setMethod("email"); setError(""); setNotice(""); }}
                className={`h-9 rounded-md text-sm font-medium transition-colors ${method === "email" ? "bg-card shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
              >
                Email
              </button>
              <button
                type="button"
                onClick={() => { setMethod("mobile"); setError(""); setNotice(""); setOtpStep("phone"); }}
                className={`h-9 rounded-md text-sm font-medium transition-colors ${method === "mobile" ? "bg-card shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
              >
                Mobile OTP
              </button>
            </div>
          </>
        )}

        {mode !== "reset" && method === "mobile" && !otpConfigured && (
          <div className="bg-amber-50 text-amber-800 text-sm px-4 py-2.5 rounded-lg mb-4">
            Mobile login is not connected yet. Add your SMS API key to switch it on.
          </div>
        )}

        {error && <div className="bg-red-50 text-red-600 text-sm px-4 py-2.5 rounded-lg mb-4">{error}</div>}
        {notice && <div className="bg-primary/5 text-primary text-sm px-4 py-2.5 rounded-lg mb-4">{notice}</div>}

        {method === "email" ? (
        <form onSubmit={submit} className="space-y-3">
          {mode === "signup" && (
            <div className="space-y-1.5">
              <Label htmlFor="auth-name">Full name</Label>
              <Input
                id="auth-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                autoComplete="name"
                className="h-11"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="auth-email">Email address</Label>
            <div className="relative">
              <Mail className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                className="h-11 pl-9"
              />
            </div>
          </div>

          {mode !== "reset" && (
            <div className="space-y-1.5">
              <Label htmlFor="auth-password">Password</Label>
              <div className="relative">
                <Lock className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === "signup" ? "At least 8 characters" : "Your password"}
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  className="h-11 pl-9 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          )}

          {mode === "signup" && (
            <div className="space-y-1.5">
              <Label htmlFor="auth-confirm">Confirm password</Label>
              <Input
                id="auth-confirm"
                type={showPassword ? "text" : "password"}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Re-enter your password"
                autoComplete="new-password"
                className="h-11"
              />
            </div>
          )}

          {mode === "login" && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  switchMode("reset");
                }}
                className="text-sm text-primary hover:text-primary/80"
              >
                Forgot password?
              </button>
            </div>
          )}

          <Button type="submit" className="w-full h-11" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            {mode === "login" ? "Log in" : mode === "signup" ? "Create account" : "Send reset link"}
          </Button>
        </form>
        ) : (
        <form onSubmit={otpStep === "phone" ? handleSendOtp : handleVerifyOtp} className="space-y-3">
          {otpStep === "phone" ? (
            <div className="space-y-1.5">
              <Label htmlFor="auth-phone">Mobile number</Label>
              <div className="flex gap-2">
                <span className="inline-flex h-11 items-center rounded-md border px-3 text-sm text-muted-foreground">+91</span>
                <Input
                  id="auth-phone"
                  type="tel"
                  inputMode="numeric"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                  placeholder="98765 43210"
                  autoComplete="tel"
                  className="h-11"
                  autoFocus
                />
              </div>
              <p className="text-xs text-muted-foreground">
                We'll text you a 6-digit code. Standard SMS rates may apply.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-1.5">
                <Label htmlFor="auth-otp">6-digit code</Label>
                <Input
                  id="auth-otp"
                  inputMode="numeric"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="123456"
                  autoComplete="one-time-code"
                  className="h-12 text-center text-xl tracking-[0.4em]"
                  autoFocus
                />
              </div>
              <div className="flex items-center justify-between text-sm">
                <button
                  type="button"
                  onClick={() => { setOtpStep("phone"); setOtpCode(""); setError(""); setNotice(""); }}
                  className="text-muted-foreground hover:text-foreground"
                >
                  Change number
                </button>
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={countdown > 0 || loading}
                  className={countdown > 0 ? "text-muted-foreground" : "text-primary hover:text-primary/80"}
                >
                  {countdown > 0 ? `Resend in ${countdown}s` : "Resend code"}
                </button>
              </div>
            </>
          )}
          <Button type="submit" className="w-full h-11" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            {otpStep === "phone" ? "Send code" : "Verify & log in"}
          </Button>
        </form>
        )}

        <div className="mt-5 text-center text-sm text-muted-foreground">
          {method === "mobile" ? (
            <span>New here? Verifying your mobile number creates your account automatically.</span>
          ) : mode === "reset" ? (
            <button type="button" onClick={() => switchMode("login")} className="text-primary hover:text-primary/80">
              Back to log in
            </button>
          ) : mode === "login" ? (
            <>
              New to ZaykaBox?{" "}
              <button type="button" onClick={() => switchMode("signup")} className="text-primary font-medium hover:text-primary/80">
                Create an account
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button type="button" onClick={() => switchMode("login")} className="text-primary font-medium hover:text-primary/80">
                Log in
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
