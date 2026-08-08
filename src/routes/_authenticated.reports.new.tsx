import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  NEW_PERSON,
  PersonPicker,
  buildPersonOptions,
} from "@/components/person-picker";
import { Check, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { OFFERINGS, getOffering, formatINR } from "@/lib/catalog";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/_authenticated/reports/new")({
  head: () => ({
    meta: [
      { title: "Generate a new report | Cosmic Mind Hub" },
      { name: "description", content: "Share birth details and generate your report." },
      { property: "og:title", content: "Generate a new report | Cosmic Mind Hub" },
      { property: "og:description", content: "Birth details in, report out." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: NewReport,
});

const REPORTS = OFFERINGS.filter((o) => o.kind === "report");

function NewReport() {
  const { generateReport, family, user, updateProfile } = useStore();
  const navigate = useNavigate();
  const [slug, setSlug] = useState(REPORTS[0]!.slug);
  const people = useMemo(() => buildPersonOptions(user, family), [user, family]);
  const [personId, setPersonId] = useState(people[0]?.id ?? NEW_PERSON);
  const person = people.find((p) => p.id === personId) ?? people[0];
  const needsDetails = !person || !person.complete;

  const [form, setForm] = useState({
    name: "",
    gender: "",
    dob: "",
    tob: "",
    pob: "",
    focus: "",
  });

  const set = (key: keyof typeof form) => (value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  const choosePerson = (id: string) => {
    setPersonId(id);
    const opt = people.find((p) => p.id === id);
    setForm((f) => ({
      ...f,
      name: id === NEW_PERSON ? "" : (opt?.details?.name ?? ""),
      gender: id === NEW_PERSON ? "" : (opt?.details?.gender ?? ""),
      dob: id === NEW_PERSON ? "" : (opt?.details?.dob ?? ""),
      tob: id === NEW_PERSON ? "" : (opt?.details?.tob ?? ""),
      pob: id === NEW_PERSON ? "" : (opt?.details?.pob ?? ""),
    }));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const details =
      person && person.complete
        ? { ...person.details!, focus: form.focus }
        : { ...form };
    if (!details.name || !details.dob || !details.tob || !details.pob) {
      toast.error("Name, date, time and place of birth are required");
      return;
    }
    if (personId === "self" && needsDetails) {
      updateProfile({
        name: details.name,
        gender: details.gender,
        dob: details.dob,
        tob: details.tob,
        pob: details.pob,
      });
    }
    generateReport(slug, getOffering(slug)!.title, details);
    toast.success("Generating your report — it will appear shortly");
    navigate({ to: "/reports" });
  };


  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-4xl font-bold">New report</h1>
        <div className="gold-rule mt-3" />
        <p className="mt-4 text-sm text-muted-foreground">
          Accurate birth time matters. Even ten minutes changes the reading.
        </p>
      </div>

      <form onSubmit={submit} className="glass space-y-6 rounded-2xl p-5">
        <fieldset className="space-y-3">
          <legend className="mb-3 text-xs uppercase tracking-widest text-gold">
            Choose your report
          </legend>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {REPORTS.map((r) => {
              const selected = r.slug === slug;
              return (
                <button
                  key={r.slug}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setSlug(r.slug)}
                  className={`grid w-full grid-cols-[minmax(0,1fr)_auto] items-start gap-3 rounded-2xl border p-4 text-left transition ${
                    selected
                      ? "border-gold bg-gold/10 shadow-[0_0_0_1px_var(--gold)]"
                      : "border-border/60 hover:border-gold/50"
                  }`}
                >
                  <span className="min-w-0">
                    <span className="block font-display text-lg font-bold leading-tight">
                      {r.title}
                    </span>
                    <span className="mt-1 block text-sm text-muted-foreground">
                      {r.tagline}
                    </span>
                    <span className="mt-2 block text-sm font-semibold text-gold">
                      {formatINR(r.price)} · {r.duration}
                    </span>
                  </span>
                  <span
                    className={`mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full border ${
                      selected ? "border-gold bg-gold text-background" : "border-border"
                    }`}
                  >
                    {selected && <Check className="h-3.5 w-3.5" />}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <PersonPicker options={people} value={personId} onChange={choosePerson} />

        {!needsDetails && person?.details && (
          <div className="rounded-2xl border border-border/60 p-4 text-sm">
            <p className="text-xs uppercase tracking-widest text-gold">Using saved details</p>
            <p className="mt-2 font-semibold">{person.details.name}</p>
            <p className="text-muted-foreground">
              {[person.details.gender, person.details.dob, person.details.tob, person.details.pob]
                .filter(Boolean)
                .join(" · ")}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              Need a change? Update it in Profile or Family.
            </p>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          {needsDetails && (
            <>
              <div className="space-y-2">
                <Label htmlFor="name">Full name</Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={(e) => set("name")(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Gender</Label>
                <Select value={form.gender} onValueChange={set("gender")}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="dob">Date of birth</Label>
                <Input
                  id="dob"
                  type="date"
                  value={form.dob}
                  onChange={(e) => set("dob")(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tob">Time of birth</Label>
                <Input
                  id="tob"
                  type="time"
                  value={form.tob}
                  onChange={(e) => set("tob")(e.target.value)}
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="pob">Place of birth</Label>
                <Input
                  id="pob"
                  placeholder="City, country"
                  value={form.pob}
                  onChange={(e) => set("pob")(e.target.value)}
                />
              </div>
            </>
          )}
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="focus">What would you like clarity on?</Label>
            <Textarea
              id="focus"
              rows={3}
              value={form.focus}
              onChange={(e) => set("focus")(e.target.value)}
            />
          </div>
        </div>


        <Button type="submit" className="w-full rounded-full font-semibold">
          <Sparkles className="mr-1 h-4 w-4" /> Generate report
        </Button>
        <p className="text-center text-xs text-muted-foreground">
          The PDF appears in your dashboard and is sent to your WhatsApp.
        </p>
      </form>
    </div>
  );
}
