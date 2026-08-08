import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowRight, ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  NEW_PERSON,
  PersonPicker,
  buildPersonOptions,
} from "@/components/person-picker";
import { formatINR, getOffering } from "@/lib/catalog";
import { useStore, type BirthDetails } from "@/lib/store";

export const Route = createFileRoute("/_authenticated/checkout")({
  head: () => ({
    meta: [
      { title: "Complete Your Profile | Cosmic Mind Hub" },
      { name: "description", content: "Share birth details so we can prepare your reports." },
      { property: "og:title", content: "Complete Your Profile | Cosmic Mind Hub" },
      { property: "og:description", content: "Share birth details and generate your reports." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Checkout,
});

const blank = (): BirthDetails => ({ name: "", gender: "", dob: "", tob: "", pob: "" });

function Checkout() {
  const { cart, removeFromCart, clearCart, family, generateReport, user, updateProfile } =
    useStore();
  const navigate = useNavigate();
  const [details, setDetails] = useState<Record<string, BirthDetails>>({});
  const [picked, setPicked] = useState<Record<string, string>>({});

  const people = useMemo(() => buildPersonOptions(user, family), [user, family]);
  const defaultPerson = people[0]?.id ?? NEW_PERSON;

  const total = useMemo(
    () => cart.reduce((sum, item) => sum + (getOffering(item.slug)?.price ?? 0), 0),
    [cart],
  );

  const get = (key: string) => details[key] ?? blank();
  const set = (key: string, patch: Partial<BirthDetails>) =>
    setDetails((d) => ({ ...d, [key]: { ...(d[key] ?? blank()), ...patch } }));

  const personFor = (key: string) =>
    people.find((p) => p.id === (picked[key] ?? defaultPerson));

  const choosePerson = (key: string, id: string) => {
    setPicked((p) => ({ ...p, [key]: id }));
    const opt = people.find((o) => o.id === id);
    setDetails((d) => ({
      ...d,
      [key]: id === NEW_PERSON ? blank() : { ...blank(), ...(opt?.details ?? {}) },
    }));
  };

  const confirm = () => {
    const forms: { slug: string; title: string; details: BirthDetails; key: string }[] = [];
    for (const item of cart) {
      const offering = getOffering(item.slug);
      if (!offering || offering.kind === "session") continue;
      const seats = offering.kind === "bundle" ? (offering.seats ?? 1) : 1;
      for (let i = 0; i < seats; i++) {
        const key = `${item.id}-${i}`;
        const person = personFor(key);
        const d = person?.complete ? person.details! : get(key);
        if (!d.name || !d.dob || !d.pob) {
          toast.error("Fill name, date and place of birth for every report");
          return;
        }
        forms.push({ slug: offering.slug, title: offering.title, details: d, key });
      }
    }
    forms.forEach((f) => {
      if ((picked[f.key] ?? defaultPerson) === "self" && !personFor(f.key)?.complete) {
        updateProfile({
          name: f.details.name,
          gender: f.details.gender,
          dob: f.details.dob,
          tob: f.details.tob,
          pob: f.details.pob,
        });
      }
      generateReport(f.slug, f.title, f.details);
    });
    const hasSession = cart.some((c) => getOffering(c.slug)?.kind === "session");
    clearCart();
    if (forms.length) toast.success("Reports are being generated");
    if (hasSession) {
      toast.info("Now pick your session time");
      navigate({ to: "/sessions" });
      return;
    }
    navigate({ to: "/reports" });
  };


  if (cart.length === 0) {
    return (
      <div className="glass mx-auto max-w-lg rounded-2xl p-8 text-center">
        <ShoppingBag className="mx-auto h-8 w-8 text-gold" />
        <p className="mt-4 font-display text-2xl font-bold">Your selection is empty</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Browse the reports, sessions and bundles to get started.
        </p>
        <Button asChild className="mt-6 rounded-full font-semibold">
          <Link to="/offerings">Explore offerings</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-4xl font-bold">Complete your profile</h1>
        <div className="gold-rule mt-3" />
        <p className="mt-4 text-sm text-muted-foreground">
          Share birth details for each report. Sessions are scheduled in the next step.
        </p>
      </div>

      <div className="space-y-4">
        {cart.map((item) => {
          const offering = getOffering(item.slug);
          if (!offering) return null;
          const seats = offering.kind === "bundle" ? (offering.seats ?? 1) : 1;
          return (
            <section key={item.id} className="glass space-y-5 rounded-2xl p-5">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                <div className="min-w-0">
                  <h2 className="truncate font-display text-xl font-bold">{offering.title}</h2>
                  <p className="truncate text-sm text-gold">{offering.tagline}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {formatINR(offering.price)}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={`Remove ${offering.title}`}
                  onClick={() => removeFromCart(item.id)}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-border text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              {offering.kind === "session" ? (
                <p className="rounded-xl border border-border/60 p-4 text-sm text-muted-foreground">
                  After confirming, you'll pick your preferred date and time and Amit will
                  approve it.
                </p>
              ) : (
                Array.from({ length: seats }).map((_, i) => {
                  const key = `${item.id}-${i}`;
                  const d = get(key);
                  const person = personFor(key);
                  const needsDetails = !person || !person.complete;
                  return (
                    <div key={key} className="space-y-4 rounded-xl border border-border/60 p-4">
                      <p className="text-xs uppercase tracking-widest text-gold">
                        {seats > 1 ? `Person ${i + 1}` : "Who is this for?"}
                      </p>
                      <PersonPicker
                        options={people}
                        value={picked[key] ?? defaultPerson}
                        onChange={(id) => choosePerson(key, id)}
                        label={seats > 1 ? `Person ${i + 1}` : "Select a person"}
                      />
                      {!needsDetails && person?.details ? (
                        <p className="text-sm text-muted-foreground">
                          Using saved details ·{" "}
                          {[person.details.dob, person.details.tob, person.details.pob]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      ) : (
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div className="space-y-2">
                            <Label htmlFor={`${key}-name`}>Full name</Label>
                            <Input
                              id={`${key}-name`}
                              value={d.name}
                              onChange={(e) => set(key, { name: e.target.value })}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Gender</Label>
                            <Select
                              value={d.gender}
                              onValueChange={(v) => set(key, { gender: v })}
                            >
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
                            <Label htmlFor={`${key}-dob`}>Date of birth</Label>
                            <Input
                              id={`${key}-dob`}
                              type="date"
                              value={d.dob}
                              onChange={(e) => set(key, { dob: e.target.value })}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor={`${key}-tob`}>Time of birth</Label>
                            <Input
                              id={`${key}-tob`}
                              type="time"
                              value={d.tob}
                              onChange={(e) => set(key, { tob: e.target.value })}
                            />
                          </div>
                          <div className="space-y-2 sm:col-span-2">
                            <Label htmlFor={`${key}-pob`}>Place of birth</Label>
                            <Input
                              id={`${key}-pob`}
                              placeholder="City, country"
                              value={d.pob}
                              onChange={(e) => set(key, { pob: e.target.value })}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })

              )}
            </section>
          );
        })}
      </div>

      <div className="glass sticky bottom-20 rounded-2xl p-5 sm:bottom-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Total</span>
          <span className="font-display text-2xl font-bold text-gold">
            {formatINR(total)}
          </span>
        </div>
        <Button onClick={confirm} className="mt-4 w-full rounded-full font-semibold">
          Confirm and generate <ArrowRight className="ml-1 h-4 w-4" />
        </Button>
        <p className="mt-2 text-center text-xs text-muted-foreground">
          Payments are not enabled in this preview.
        </p>
      </div>
    </div>
  );
}
