import { useState } from "react";
import { useCustomerAuth, authErrorMessage } from "@/contexts/CustomerAuthContext";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { MailWarning, Loader2, X } from "lucide-react";

const EmailVerificationBanner = () => {
  const { isAuthenticated, contactVerified, customer, resendVerification, refreshVerification } = useCustomerAuth();
  const { toast } = useToast();
  const [dismissed, setDismissed] = useState(false);
  const [sending, setSending] = useState(false);
  const [checking, setChecking] = useState(false);

  if (!isAuthenticated || contactVerified || dismissed) return null;

  const handleResend = async () => {
    setSending(true);
    try {
      await resendVerification();
      toast({ title: "Verification email sent", description: `Check ${customer?.email || "your inbox"} for the link.` });
    } catch (e) {
      toast({ title: "Could not send email", description: authErrorMessage(e), variant: "destructive" });
    } finally {
      setSending(false);
    }
  };

  const handleCheck = async () => {
    setChecking(true);
    try {
      const ok = await refreshVerification();
      if (ok) {
        toast({ title: "Email verified", description: "You can now place orders." });
      } else {
        toast({ title: "Not verified yet", description: "Open the link in your email, then try again." });
      }
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="bg-amber-50 border-b border-amber-200">
      <div className="container flex flex-wrap items-center justify-between gap-2 py-2 text-sm text-amber-900">
        <div className="flex items-center gap-2">
          <MailWarning className="h-4 w-4 flex-shrink-0" />
          <span>
            Please verify <span className="font-medium">{customer?.email || "your email"}</span> or your mobile number to place orders.
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="ghost" className="text-amber-900 hover:bg-amber-100" onClick={handleResend} disabled={sending}>
            {sending ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : null}
            Resend email
          </Button>
          <Button size="sm" variant="ghost" className="text-amber-900 hover:bg-amber-100" onClick={handleCheck} disabled={checking}>
            {checking ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : null}
            I've verified
          </Button>
          <button onClick={() => setDismissed(true)} aria-label="Dismiss" className="text-amber-700 hover:text-amber-900">
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default EmailVerificationBanner;
