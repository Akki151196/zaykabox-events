import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useCustomerAuth } from "@/contexts/CustomerAuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X, Phone, Shield, Loader2 } from "lucide-react";

type Step = "phone" | "otp";

const OtpLoginModal = () => {
  const { showLoginModal, setShowLoginModal, login, redirectAfterLogin, setRedirectAfterLogin } = useCustomerAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState(["", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [debugOtp, setDebugOtp] = useState("");
  const [countdown, setCountdown] = useState(0);
  const otpRefs = [useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null)];

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  useEffect(() => {
    if (!showLoginModal) {
      setStep("phone");
      setPhone("");
      setOtp(["", "", "", ""]);
      setError("");
      setDebugOtp("");
      setCountdown(0);
    }
  }, [showLoginModal]);

  if (!showLoginModal) return null;

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = phone.replace(/\s/g, "");
    if (!/^\d{10,15}$/.test(normalized)) {
      setError("Please enter a valid 10-digit phone number");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/public/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: normalized }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to send OTP");
        return;
      }
      if (data.debug_otp) {
        setDebugOtp(data.debug_otp);
      }
      setStep("otp");
      setCountdown(30);
      setTimeout(() => otpRefs[0].current?.focus(), 100);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);
    if (value && index < 3) {
      otpRefs[index + 1].current?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs[index - 1].current?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 4);
    if (pasted.length === 4) {
      setOtp(pasted.split(""));
      otpRefs[3].current?.focus();
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const otpCode = otp.join("");
    if (otpCode.length !== 4) {
      setError("Please enter the 4-digit OTP");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/public/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phone.replace(/\s/g, ""), otp: otpCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid OTP");
        return;
      }
      login(data.token, data.customer);
      if (redirectAfterLogin) {
        navigate(redirectAfterLogin);
        setRedirectAfterLogin(null);
      }
    } catch {
      setError("Verification failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (countdown > 0) return;
    setLoading(true);
    setError("");
    setOtp(["", "", "", ""]);
    try {
      const res = await fetch("/api/public/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phone.replace(/\s/g, "") }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to resend OTP");
        return;
      }
      if (data.debug_otp) {
        setDebugOtp(data.debug_otp);
      }
      setCountdown(30);
    } catch {
      setError("Failed to resend OTP");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-card rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-6 relative">
        <button
          onClick={() => { setShowLoginModal(false); setRedirectAfterLogin(null); }}
          className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="text-center mb-6">
          <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
            {step === "phone" ? (
              <Phone className="h-7 w-7 text-primary" />
            ) : (
              <Shield className="h-7 w-7 text-primary" />
            )}
          </div>
          <h2 className="text-xl font-display font-bold">
            {step === "phone" ? "Login to Continue" : "Verify OTP"}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {step === "phone"
              ? "Enter your phone number to receive an OTP"
              : `OTP sent to ${phone}`}
          </p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 text-sm px-4 py-2.5 rounded-lg mb-4">
            {error}
          </div>
        )}

        {step === "phone" ? (
          <form onSubmit={handleSendOtp}>
            <div className="mb-4">
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter 10-digit phone number"
                type="tel"
                maxLength={15}
                className="h-12 text-center text-lg tracking-wider"
                autoFocus
              />
            </div>
            <Button type="submit" className="w-full h-12 bg-primary text-primary-foreground" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Send OTP
            </Button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp}>
            <div className="flex gap-3 justify-center mb-4">
              {otp.map((digit, i) => (
                <Input
                  key={i}
                  ref={otpRefs[i]}
                  value={digit}
                  onChange={(e) => handleOtpChange(i, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(i, e)}
                  onPaste={i === 0 ? handleOtpPaste : undefined}
                  className="h-14 w-14 text-center text-2xl font-bold tracking-wider"
                  maxLength={1}
                  inputMode="numeric"
                />
              ))}
            </div>

            {debugOtp && (
              <div className="bg-amber-50 text-amber-700 text-sm px-4 py-2 rounded-lg mb-4 text-center">
                Dev mode OTP: <span className="font-bold tracking-wider">{debugOtp}</span>
              </div>
            )}

            <Button type="submit" className="w-full h-12 bg-primary text-primary-foreground mb-3" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Verify & Login
            </Button>

            <div className="flex items-center justify-between text-sm">
              <button
                type="button"
                onClick={() => { setStep("phone"); setOtp(["", "", "", ""]); setError(""); setDebugOtp(""); }}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                Change number
              </button>
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={countdown > 0 || loading}
                className={`transition-colors ${countdown > 0 ? "text-muted-foreground" : "text-primary hover:text-primary/80"}`}
              >
                {countdown > 0 ? `Resend in ${countdown}s` : "Resend OTP"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default OtpLoginModal;
