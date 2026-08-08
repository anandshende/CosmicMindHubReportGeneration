import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PublicLayout } from "@/components/public-layout";
import { PdfPreview } from "@/components/pdf-preview";

import { DEFAULT_TIER_ID, REPORT_TIERS, TIER_CATEGORIES, getTier } from "@/lib/report/tiers";
import { DEFAULT_LANGUAGE_ID, REPORT_LANGUAGES } from "@/lib/report/languages";
import { getReportApiKey } from "@/lib/api-key.functions";



export const Route = createFileRoute("/api-test")({
  component: ApiTest,
  head: () => ({
    meta: [
      { title: "Report API Tester | Cosmic Mind Hub" },
      {
        name: "description",
        content:
          "Test the Cosmic Mind Hub report API: send birth details and get a fully computed Vedic and Western natal report as PDF, HTML or JSON.",
      },
      { property: "og:title", content: "Report API Tester | Cosmic Mind Hub" },
      {
        property: "og:description",
        content: "Send birth details, get a branded astrology report back as PDF, HTML or JSON.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

type Format = "pdf" | "html" | "json";
type SystemPref = "vedic" | "western" | "both";

const field =
  "w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[hsl(var(--gold))] focus:outline-none";

function ApiTest() {
  const [form, setForm] = useState({
    name: "Amit Narang",
    gender: "Male",
    dob: "1988-06-14",
    tob: "07:35",
    place: "New Delhi, India",
    focus: "Career direction and the next twelve months",
  });
  const [tierId, setTierId] = useState(DEFAULT_TIER_ID);
  const [extras, setExtras] = useState<Record<string, string>>({});
  const [system, setSystem] = useState<SystemPref>("both");
  const [format, setFormat] = useState<Format>("pdf");
  const [language, setLanguage] = useState(DEFAULT_LANGUAGE_ID);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [elapsed, setElapsed] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [jsonOut, setJsonOut] = useState<string | null>(null);
  const [origin, setOrigin] = useState("");
  const [apiKey, setApiKey] = useState<string | null>(null);

  useEffect(() => {
    setOrigin(window.location.origin);
    getReportApiKey()
      .then((r) => setApiKey(r.key))
      .catch(() => setApiKey(null));
  }, []);


  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const tier = getTier(tierId);
  const activeExtras = Object.fromEntries(
    (tier.extraFields ?? []).map((f) => [f.label, extras[f.id] ?? ""]).filter(([, v]) => v),
  );
  const payload = {
    ...form,
    system,
    language,
    format,
    ...(Object.keys(activeExtras).length ? { extras: activeExtras } : {}),
  };

  const endpoint = `/api/public/reports/${tierId}`;
  const curl = `curl -X POST "${origin}${endpoint}" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer $COSMIC_API_KEY" \\
  -d '${JSON.stringify(payload)}' \\
  --output report.${format === "json" ? "json" : format}`;


  /** Rough time-to-complete used to animate the progress bar. */
  const estimateMs = (tier.sections.length > 40 ? 300 : 70) * 1000;

  async function run(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setProgress(1);
    setError(null);
    setJsonOut(null);
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    setObjectUrl(null);
    const started = performance.now();
    const timer = window.setInterval(() => {
      const pct = Math.min(95, ((performance.now() - started) / estimateMs) * 100);
      setProgress(Math.max(1, Math.round(pct)));
    }, 400);
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
        },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const text = await res.text();
        let msg = text;
        try {
          msg = (JSON.parse(text) as { error?: string }).error ?? text;
        } catch { /* plain text */ }
        throw new Error(`${res.status} — ${msg}`);
      }
      if (format === "json") {
        setJsonOut(JSON.stringify(await res.json(), null, 2));
      } else {
        const raw = await res.blob();
        const blob = new Blob([raw], {
          type: format === "pdf" ? "application/pdf" : "text/html;charset=utf-8",
        });
        setObjectUrl(URL.createObjectURL(blob));
      }
      setProgress(100);
      setElapsed(Math.round(performance.now() - started));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      window.clearInterval(timer);
      setBusy(false);
    }
  }


  return (
    <PublicLayout>
      <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:py-14">
        <p className="text-xs uppercase tracking-[0.3em] text-[hsl(var(--gold))]">Developer tools</p>
        <h1 className="mt-3 font-serif text-3xl text-white sm:text-4xl">Report API tester</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/65">
          Posts to <code className="text-[hsl(var(--gold))]">{endpoint}</code> with your API key. Real ephemeris
          maths, real AI narrative, branded output. Short reports take 30–90 seconds; the 100+ page masterworks
          take 3–6 minutes.
        </p>
        <Link
          to="/developers"
          className="mt-4 inline-block rounded-full border border-[hsl(var(--gold))] px-4 py-2 text-xs uppercase tracking-[0.2em] text-[hsl(var(--gold))]"
        >
          API docs &amp; your key
        </Link>


        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,380px)_1fr]">
          <form onSubmit={run} className="glass-card space-y-4 rounded-2xl p-5">
            <div className="space-y-1.5">
              <Label className="text-white/70">Full name</Label>
              <Input className={field} value={form.name} onChange={set("name")} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-white/70">Gender</Label>
                <Input className={field} value={form.gender} onChange={set("gender")} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-white/70">Time of birth</Label>
                <Input className={field} type="time" value={form.tob} onChange={set("tob")} required />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-white/70">Date of birth</Label>
              <Input className={field} type="date" value={form.dob} onChange={set("dob")} required />
            </div>
            <div className="space-y-1.5">
              <Label className="text-white/70">Place of birth</Label>
              <Input className={field} value={form.place} onChange={set("place")} placeholder="City, Country" required />
              <p className="text-[11px] text-white/40">Geocoded automatically to lat/lon and timezone.</p>
            </div>
            <div className="space-y-1.5">
              <Label className="text-white/70">Focus (optional)</Label>
              <Textarea className={`${field} min-h-20`} value={form.focus} onChange={set("focus")} />
            </div>

            <div className="space-y-3">
              <Label className="text-white/70">Which report?</Label>
              {TIER_CATEGORIES.map((cat) => {
                const items = REPORT_TIERS.filter((t) => t.category === cat);
                if (!items.length) return null;
                return (
                  <div key={cat} className="space-y-2">
                    <p className="text-[10px] uppercase tracking-[0.22em] text-white/40">{cat}</p>
                    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
                      {items.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setTierId(t.id)}
                          className={`rounded-xl border p-3 text-left transition ${
                            tierId === t.id
                              ? "border-[hsl(var(--gold))] bg-[hsl(var(--gold))]/10"
                              : "border-white/15 hover:border-white/30"
                          }`}
                        >
                          <span className={`block text-sm ${tierId === t.id ? "text-[hsl(var(--gold))]" : "text-white"}`}>
                            {t.name}
                          </span>
                          <span className="mt-0.5 block text-[11px] leading-snug text-white/55">{t.tagline}</span>
                          <span className="mt-1 block text-[10px] uppercase tracking-[0.18em] text-white/40">
                            {t.sections.length} chapters &middot; {t.approxPages}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {!!tier.extraFields?.length && (
              <div className="space-y-3 rounded-xl border border-[hsl(var(--gold))]/30 bg-[hsl(var(--gold))]/5 p-3">
                <p className="text-[10px] uppercase tracking-[0.22em] text-[hsl(var(--gold))]">
                  Details for this report
                </p>
                {tier.extraFields.map((f) => (
                  <div key={f.id} className="space-y-1.5">
                    <Label className="text-white/70">
                      {f.label}
                      {f.required ? " *" : ""}
                    </Label>
                    {f.type === "textarea" ? (
                      <Textarea
                        className={`${field} min-h-20`}
                        value={extras[f.id] ?? ""}
                        placeholder={f.placeholder ?? ""}
                        required={f.required ?? false}
                        onChange={(e) => setExtras((x) => ({ ...x, [f.id]: e.target.value }))}
                      />
                    ) : (
                      <Input
                        className={field}
                        type={f.type === "date" ? "date" : f.type === "time" ? "time" : "text"}
                        value={extras[f.id] ?? ""}
                        placeholder={f.placeholder ?? ""}
                        required={f.required ?? false}
                        onChange={(e) => setExtras((x) => ({ ...x, [f.id]: e.target.value }))}
                      />
                    )}
                  </div>
                ))}
              </div>
            )}


            <div className="space-y-2">
              <Label className="text-white/70">System</Label>
              <div className="grid grid-cols-3 gap-2">
                {(["vedic", "western", "both"] as SystemPref[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSystem(s)}
                    className={`rounded-xl border px-2 py-2 text-xs capitalize transition ${
                      system === s
                        ? "border-[hsl(var(--gold))] bg-[hsl(var(--gold))]/15 text-[hsl(var(--gold))]"
                        : "border-white/15 text-white/60"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-white/70">Report language</Label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {REPORT_LANGUAGES.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setLanguage(l.id)}
                    className={`rounded-xl border px-2 py-2 text-xs transition ${
                      language === l.id
                        ? "border-[hsl(var(--gold))] bg-[hsl(var(--gold))]/15 text-[hsl(var(--gold))]"
                        : "border-white/15 text-white/60"
                    }`}
                  >
                    <span className="block">{l.label}</span>
                    {l.id !== "en" && <span className="block text-[10px] opacity-70">{l.native}</span>}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-white/70">Response format</Label>
              <div className="grid grid-cols-3 gap-2">
                {(["pdf", "html", "json"] as Format[]).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFormat(f)}
                    className={`rounded-xl border px-2 py-2 text-xs uppercase transition ${
                      format === f
                        ? "border-[hsl(var(--gold))] bg-[hsl(var(--gold))]/15 text-[hsl(var(--gold))]"
                        : "border-white/15 text-white/60"
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <Button type="submit" disabled={busy} className="w-full rounded-full">
              {busy ? `Generating report… ${progress}%` : "Send request"}
            </Button>
            {busy && (
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${progress}%`, background: "var(--gold)" }}
                />
              </div>
            )}

            {elapsed !== null && !busy && !error && (
              <p className="text-center text-[11px] text-white/45">Completed in {(elapsed / 1000).toFixed(1)}s</p>
            )}
          </form>

          <div className="space-y-4">
            {error && (
              <div className="rounded-2xl border border-red-400/40 bg-red-500/10 p-4 text-sm text-red-200">
                {error}
              </div>
            )}

            {busy && (
              <div className="glass-card rounded-2xl p-8 text-center">
                <p className="font-serif text-4xl" style={{ color: "var(--gold)" }}>
                  {progress}%
                </p>
                <div className="mx-auto mt-4 h-2 w-full max-w-sm overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.max(progress, 2)}%`, background: "var(--gold)" }}
                  />
                </div>

                <p className="mt-4 text-sm text-white/60">
                  Computing ephemeris, building charts and writing the narrative…
                </p>
                <p className="mt-1 text-[11px] text-white/40">
                  {tier.name} &middot; {tier.sections.length} chapters &middot; {tier.approxPages}
                </p>
              </div>
            )}

            {objectUrl && (
              <div className="glass-card overflow-hidden rounded-2xl">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
                  <span className="text-xs uppercase tracking-[0.2em] text-[hsl(var(--gold))]">
                    {tier.name} &middot; {format}
                  </span>
                  <div className="flex gap-2">
                    <a
                      href={objectUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full border border-white/25 px-3 py-1 text-xs text-white/80"
                    >
                      Open in new tab
                    </a>
                    <a
                      href={objectUrl}
                      download={`cosmic-mind-hub-${tierId}-${language}.${format}`}
                      className="rounded-full border border-[hsl(var(--gold))] px-3 py-1 text-xs text-[hsl(var(--gold))]"
                    >
                      Download
                    </a>
                  </div>
                </div>
                {format === "pdf" ? (
                  <PdfPreview url={objectUrl} />
                ) : (
                  <iframe title="Generated report" src={objectUrl} className="h-[70vh] w-full bg-white" />
                )}

              </div>
            )}


            {jsonOut && (
              <pre className="glass-card max-h-[70vh] overflow-auto rounded-2xl p-4 text-[11px] leading-relaxed text-white/70">
                {jsonOut}
              </pre>
            )}

            <div className="glass-card rounded-2xl p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-[hsl(var(--gold))]">cURL</p>
              <pre className="mt-2 overflow-auto whitespace-pre-wrap break-all text-[11px] leading-relaxed text-white/60">
                {curl}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
