import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, FileText, CalendarClock, Users, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getOffering, formatINR } from "@/lib/catalog";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Your dashboard | Cosmic Mind Hub" },
      { name: "description", content: "Your reports, sessions and family bundles." },
      { property: "og:title", content: "Your dashboard | Cosmic Mind Hub" },
      { property: "og:description", content: "Reports, sessions and family in one place." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { user, reports, sessions, family, cart } = useStore();
  const ready = reports.filter((r) => r.status === "ready").length;
  const pendingSessions = sessions.filter((s) => s.status === "pending").length;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs tracking-[0.2em] text-gold uppercase">Welcome back</p>
        <h1 className="mt-2 font-display text-4xl font-bold">
          {user?.name || `+91 ${user?.phone}`}
        </h1>
        <div className="gold-rule mt-3" />
      </div>

      {cart.length > 0 && (
        <div className="glass-strong rounded-2xl p-5">
          <h2 className="font-display text-xl font-bold">You have {cart.length} item(s) selected</h2>
          <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
            {cart.map((c) => {
              const o = getOffering(c.slug);
              return (
                <li key={c.id} className="flex justify-between gap-3">
                  <span className="min-w-0 truncate">{o?.title}</span>
                  <span className="shrink-0 text-gold">{o ? formatINR(o.price) : ""}</span>
                </li>
              );
            })}
          </ul>
          <Button asChild className="mt-4 w-full rounded-full font-semibold sm:w-auto">
            <Link to="/checkout">
              Continue <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </div>
      )}

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Reports ready", value: ready },
          { label: "Sessions", value: sessions.length },
          { label: "Family", value: family.length },
        ].map((s) => (
          <div key={s.label} className="glass rounded-2xl p-4 text-center">
            <p className="font-display text-3xl font-bold text-gold">{s.value}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {[
          { to: "/reports/new", icon: Sparkles, title: "Generate a new report", body: "Give birth details, get a PDF." },
          { to: "/offerings", icon: FileText, title: "Buy reports or bundles", body: "Browse everything on offer." },
          { to: "/sessions", icon: CalendarClock, title: "Request a session", body: pendingSessions ? `${pendingSessions} awaiting approval` : "Pick a time that suits you." },
          { to: "/family", icon: Users, title: "Add family members", body: "Needed for bundle reports." },
        ].map((c) => (
          <Link
            key={c.to}
            to={c.to}
            className="glass flex items-start gap-4 rounded-2xl p-5 transition-colors hover:border-gold/50"
          >
            <c.icon className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
            <span className="min-w-0">
              <span className="block font-display text-lg font-bold">{c.title}</span>
              <span className="block text-sm text-muted-foreground">{c.body}</span>
            </span>
          </Link>
        ))}
      </div>

      {reports.length > 0 && (
        <div>
          <h2 className="font-display text-2xl font-bold">Latest reports</h2>
          <div className="mt-3 space-y-3">
            {reports.slice(0, 3).map((r) => (
              <Link
                key={r.id}
                to="/reports"
                className="glass flex items-center justify-between gap-3 rounded-2xl p-4"
              >
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{r.title}</span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {r.subject}
                  </span>
                </span>
                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-[11px] ${
                    r.status === "ready" ? "bg-success/20 text-success" : "bg-muted text-muted-foreground"
                  }`}
                >
                  {r.status === "ready" ? "Ready" : "Generating"}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="glass flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
        <span className="min-w-0">
          <span className="block font-semibold">Developer API</span>
          <span className="block text-xs text-muted-foreground">
            Your API key, one endpoint per report, and the integration guide.
          </span>
        </span>
        <span className="flex gap-2">
          <Link
            to="/developers"
            className="rounded-full border border-primary px-4 py-2 text-xs text-primary"
          >
            API docs
          </Link>
          <Link
            to="/api-test"
            className="rounded-full border border-border px-4 py-2 text-xs text-muted-foreground"
          >
            Tester
          </Link>
        </span>
      </div>
    </div>

  );
}
