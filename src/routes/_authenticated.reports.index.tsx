import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, Download, FileText, Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { downloadReportPdf } from "@/lib/pdf";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/_authenticated/reports/")({
  head: () => ({
    meta: [
      { title: "My reports | Cosmic Mind Hub" },
      { name: "description", content: "Download your generated astrology reports as PDF." },
      { property: "og:title", content: "My reports | Cosmic Mind Hub" },
      { property: "og:description", content: "Your generated reports, ready to download." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ReportsPage,
});

function ReportsPage() {
  const { reports } = useStore();

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-4xl font-bold">My reports</h1>
          <div className="gold-rule mt-3" />
        </div>
        <Button asChild size="sm" className="rounded-full font-semibold">
          <Link to="/reports/new">
            <Plus className="mr-1 h-4 w-4" /> New
          </Link>
        </Button>
      </div>

      {reports.length === 0 ? (
        <div className="glass rounded-2xl p-8 text-center">
          <FileText className="mx-auto h-8 w-8 text-gold" />
          <p className="mt-4 font-display text-xl font-bold">No reports yet</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Generate your first report — it takes a minute.
          </p>
          <Button asChild className="mt-5 rounded-full font-semibold">
            <Link to="/reports/new">Generate a report</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {reports.map((r) => (
            <article key={r.id} className="glass rounded-2xl p-5">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                <div className="min-w-0">
                  <h2 className="truncate font-display text-xl font-bold">{r.title}</h2>
                  <p className="truncate text-sm text-muted-foreground">
                    For {r.subject} · {new Date(r.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-[11px] ${
                    r.status === "ready"
                      ? "bg-success/20 text-success"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {r.status === "ready" ? "Ready" : "Generating"}
                </span>
              </div>

              <div className="glass-strong mt-4 rounded-xl p-4 text-sm">
                <p className="text-xs tracking-[0.18em] text-gold uppercase">Preview</p>
                <p className="mt-2 line-clamp-3 text-muted-foreground">
                  Core identity signature, subconscious drivers, patterns to release and a
                  12-month timing map, prepared through the C-O-S-M-I-C Transformation
                  Method™.
                </p>
              </div>

              {r.status === "ready" ? (
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <Button
                    onClick={() => downloadReportPdf(r)}
                    className="rounded-full font-semibold"
                  >
                    <Download className="mr-1 h-4 w-4" /> Download PDF
                  </Button>
                  {r.whatsappSent && (
                    <span className="flex items-center gap-1 text-xs text-success">
                      <Check className="h-3.5 w-3.5" /> Sent on WhatsApp
                    </span>
                  )}
                </div>
              ) : (
                <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin text-gold" /> Reading the chart…
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
