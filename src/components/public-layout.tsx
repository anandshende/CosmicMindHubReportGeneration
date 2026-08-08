import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, MessageCircle, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { BrandLock } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/offerings", label: "Reports & Sessions" },
  { to: "/method", label: "The Method" },
  { to: "/about", label: "About Amit" },
] as const;

export function WhatsAppFab() {
  return (
    <a
      href="https://wa.me/919999999999"
      target="_blank"
      rel="noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed right-4 bottom-20 z-40 grid h-12 w-12 place-items-center rounded-full bg-success text-background shadow-xl transition-transform hover:scale-105 sm:bottom-6"
    >
      <MessageCircle className="h-6 w-6" />
    </a>
  );
}

function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { user } = useStore();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <header className="sticky top-0 z-50 glass-strong">
      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3">
        <BrandLock />
        <div className="flex items-center gap-2">
          <nav className="hidden items-center gap-6 lg:flex">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`text-sm transition-colors hover:text-gold ${
                  pathname === item.to ? "text-gold" : "text-foreground/85"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <Button asChild size="sm" className="rounded-full px-5 font-semibold">
            <Link to={user ? "/dashboard" : "/auth"}>{user ? "Dashboard" : "Login"}</Link>
          </Button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-border lg:hidden"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-border px-4 pb-4 lg:hidden">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className="block border-b border-border/60 py-3 text-sm last:border-0"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}

function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border px-4 py-10">
      <div className="mx-auto max-w-6xl space-y-6">
        <BrandLock />
        <p className="max-w-2xl text-sm text-muted-foreground">
          Cosmic Mind Hub offers mind coaching, hypnotherapy-informed guidance and
          astrological insight for personal transformation. Sessions and reports are
          confidential.
        </p>
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <Link to="/offerings" className="text-foreground/85 hover:text-gold">
            Reports &amp; Sessions
          </Link>
          <Link to="/method" className="text-foreground/85 hover:text-gold">
            The Method
          </Link>
          <Link to="/about" className="text-foreground/85 hover:text-gold">
            About Amit
          </Link>
          <Link to="/disclaimer" className="text-foreground/85 hover:text-gold">
            Disclaimer
          </Link>
        </div>
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} Cosmic Mind Hub. Guidance is for personal insight
          and is not a substitute for medical or legal advice.
        </p>
      </div>
    </footer>
  );
}

export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
      <WhatsAppFab />
    </div>
  );
}
