import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Trash2, Users } from "lucide-react";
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
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/_authenticated/family")({
  head: () => ({
    meta: [
      { title: "Family members | Cosmic Mind Hub" },
      { name: "description", content: "Add family members for bundle reports." },
      { property: "og:title", content: "Family members | Cosmic Mind Hub" },
      { property: "og:description", content: "Manage details for family bundle reports." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: FamilyPage,
});

const RELATIONS = ["Spouse", "Son", "Daughter", "Mother", "Father", "Sibling", "Other"];

const blank = { name: "", relation: "", gender: "", dob: "", tob: "", pob: "" };

function FamilyPage() {
  const { family, addFamilyMember, removeFamilyMember } = useStore();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(blank);

  const set = (key: keyof typeof blank) => (value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.relation || !form.dob || !form.pob) {
      toast.error("Name, relation, date and place of birth are required");
      return;
    }
    addFamilyMember(form);
    setForm(blank);
    setOpen(false);
    toast.success(`${form.name} added`);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-4xl font-bold">Family</h1>
          <div className="gold-rule mt-3" />
        </div>
        <Button
          size="sm"
          onClick={() => setOpen((v) => !v)}
          className="rounded-full font-semibold"
        >
          <Plus className="mr-1 h-4 w-4" /> Add
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">
        Saved members can be used for family bundle reports without re-entering details.
      </p>

      {open && (
        <form onSubmit={submit} className="glass space-y-4 rounded-2xl p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="fname">Full name</Label>
              <Input id="fname" value={form.name} onChange={(e) => set("name")(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Relation</Label>
              <Select value={form.relation} onValueChange={set("relation")}>
                <SelectTrigger>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  {RELATIONS.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
              <Label htmlFor="fdob">Date of birth</Label>
              <Input
                id="fdob"
                type="date"
                value={form.dob}
                onChange={(e) => set("dob")(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ftob">Time of birth</Label>
              <Input
                id="ftob"
                type="time"
                value={form.tob}
                onChange={(e) => set("tob")(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="fpob">Place of birth</Label>
              <Input
                id="fpob"
                placeholder="City, country"
                value={form.pob}
                onChange={(e) => set("pob")(e.target.value)}
              />
            </div>
          </div>
          <Button type="submit" className="w-full rounded-full font-semibold sm:w-auto">
            Save member
          </Button>
        </form>
      )}

      {family.length === 0 ? (
        <div className="glass rounded-2xl p-8 text-center">
          <Users className="mx-auto h-8 w-8 text-gold" />
          <p className="mt-4 font-display text-xl font-bold">No family members yet</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Add them to unlock bundle reports for the household.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {family.map((m) => (
            <div
              key={m.id}
              className="glass grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 rounded-2xl p-5"
            >
              <div className="min-w-0">
                <p className="truncate font-display text-xl font-bold">{m.name}</p>
                <p className="text-sm text-gold">{m.relation}</p>
                <p className="mt-2 truncate text-xs text-muted-foreground">
                  {m.dob} {m.tob && `· ${m.tob}`}
                </p>
                <p className="truncate text-xs text-muted-foreground">{m.pob}</p>
              </div>
              <button
                type="button"
                aria-label={`Remove ${m.name}`}
                onClick={() => removeFamilyMember(m.id)}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-border text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
