import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, Phone } from "lucide-react";
import { toast } from "sonner";
import { BrandLock } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Login with mobile OTP | Cosmic Mind Hub" },
      {
        name: "description",
        content:
          "Sign in to Cosmic Mind Hub with your mobile number to access reports, sessions and family bundles.",
      },
      { property: "og:title", content: "Login | Cosmic Mind Hub" },
      { property: "og:description", content: "Mobile number and OTP sign in." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { user, login, cart, hydrated } = useStore();
  const navigate = useNavigate();
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");

  useEffect(() => {
    if (hydrated && user) {
      navigate({ to: cart.length ? "/checkout" : "/dashboard", replace: true });
    }
  }, [hydrated, user, cart.length, navigate]);

  const sendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.replace(/\D/g, "").length < 10) {
      toast.error("Enter a valid 10-digit mobile number");
      return;
    }
    setStep("otp");
    toast.success("OTP sent to +91 " + phone);
  };

  const verify = () => {
    if (code !== "123456") {
      toast.error("Incorrect OTP. Use 123456 for this preview.");
      return;
    }
    login(phone);
    toast.success("Signed in");
    navigate({ to: cart.length ? "/checkout" : "/dashboard", replace: true });
  };

  return (
    <div className="flex min-h-screen flex-col px-4 py-6">
      <div className="mx-auto w-full max-w-md">
        <BrandLock />
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-gold"
        >
          <ArrowLeft className="h-4 w-4" /> Back to home
        </Link>
      </div>

      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-8">
        <div className="glass rounded-3xl p-6 sm:p-8">
          {step === "phone" ? (
            <form onSubmit={sendOtp}>
              <h1 className="font-display text-3xl font-bold">Sign in</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                We&apos;ll send a one-time code to your mobile number.
              </p>
              <div className="mt-6 space-y-2">
                <Label htmlFor="phone">Mobile number</Label>
                <div className="flex items-center gap-2">
                  <span className="glass-strong grid h-10 shrink-0 place-items-center rounded-md px-3 text-sm">
                    +91
                  </span>
                  <Input
                    id="phone"
                    inputMode="numeric"
                    autoComplete="tel"
                    placeholder="98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>
              <Button type="submit" className="mt-6 w-full rounded-full font-semibold">
                <Phone className="mr-1 h-4 w-4" /> Send OTP
              </Button>
            </form>
          ) : (
            <div>
              <h1 className="font-display text-3xl font-bold">Enter the code</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Sent to +91 {phone}.{" "}
                <button
                  type="button"
                  onClick={() => setStep("phone")}
                  className="text-gold underline-offset-4 hover:underline"
                >
                  Change
                </button>
              </p>
              <div className="mt-6 flex justify-center">
                <InputOTP maxLength={6} value={code} onChange={setCode}>
                  <InputOTPGroup>
                    {[0, 1, 2, 3, 4, 5].map((i) => (
                      <InputOTPSlot key={i} index={i} />
                    ))}
                  </InputOTPGroup>
                </InputOTP>
              </div>
              <p className="mt-4 text-center text-xs text-muted-foreground">
                Preview mode — use <span className="text-gold">123456</span>
              </p>
              <Button onClick={verify} className="mt-6 w-full rounded-full font-semibold">
                Verify &amp; continue
              </Button>
            </div>
          )}
        </div>
        <p className="mt-6 text-center text-xs text-muted-foreground">
          By continuing you agree to keep sessions and reports for personal use.
        </p>
      </div>
    </div>
  );
}
