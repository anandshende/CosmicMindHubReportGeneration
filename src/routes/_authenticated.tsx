import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import { CalendarClock, FileText, LayoutDashboard, Users, UserRound } from "lucide-react";
import { BrandLock } from "@/components/brand";
import { WhatsAppFab } from "@/components/public-layout";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  component: AuthenticatedLayout,
});

const TABS = [
  { to: "/dashboard", label: "Home", icon: LayoutDashboard },
  { to: "/reports", label: "Reports", icon: FileText },
  { to: "/sessions", label: "Sessions", icon: CalendarClock },
  { to: "/family", label: "Family", icon: Users },
  { to: "/profile", label: "Profile", icon: UserRound },
] as const;

function AuthenticatedLayout() {
  const { user, hydrated } = useStore();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (hydrated && !user) navigate({ to: "/auth", replace: true });
  }, [hydrated, user, navigate]);

  if (!hydrated || !user) {
    return (
      <div className="grid min-h-screen place-items-center px-4">
        <p className="text-sm text-muted-foreground">Loading your space…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24 lg:pb-0">
      <header className="sticky top-0 z-40 glass-strong">
        <div className="mx-auto grid max-w-5xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3">
          <BrandLock compact />
          <nav className="hidden items-center gap-5 lg:flex">
            {TABS.map((t) => (
              <Link
                key={t.to}
                to={t.to}
                className={`text-sm transition-colors hover:text-gold ${
                  pathname.startsWith(t.to) ? "text-gold" : "text-foreground/85"
                }`}
              >
                {t.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        <Outlet />
      </main>

      <nav className="glass-strong fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 lg:hidden">
        {TABS.map((t) => {
          const active = pathname.startsWith(t.to);
          return (
            <Link
              key={t.to}
              to={t.to}
              className={`flex flex-col items-center gap-1 py-2.5 text-[11px] ${
                active ? "text-gold" : "text-muted-foreground"
              }`}
            >
              <t.icon className="h-5 w-5" />
              <span>{t.label}</span>
            </Link>
          );
        })}
      </nav>

      <WhatsAppFab />
    </div>
  );
}
