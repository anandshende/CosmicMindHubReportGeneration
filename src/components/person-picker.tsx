import { Check, UserPlus, Users } from "lucide-react";
import { hasBirthDetails, userToBirthDetails, type BirthDetails, type FamilyMember, type User } from "@/lib/store";

export const NEW_PERSON = "__new__";

export interface PersonOption {
  id: string;
  label: string;
  sub: string;
  complete: boolean;
  details?: BirthDetails;
}

export function buildPersonOptions(
  user: User | null,
  family: FamilyMember[],
): PersonOption[] {
  const options: PersonOption[] = [];
  if (user) {
    const details = userToBirthDetails(user);
    options.push({
      id: "self",
      label: user.name || "Myself",
      sub: hasBirthDetails(user)
        ? `Born ${details.dob} · ${details.pob}`
        : "Birth details missing — add them below",
      complete: hasBirthDetails(user),
      details,
    });
  }
  for (const m of family) {
    options.push({
      id: m.id,
      label: m.name,
      sub: hasBirthDetails(m) ? `${m.relation} · Born ${m.dob}` : `${m.relation} · details missing`,
      complete: hasBirthDetails(m),
      details: m,
    });
  }
  options.push({
    id: NEW_PERSON,
    label: "Someone else",
    sub: "Enter their birth details now",
    complete: false,
  });
  return options;
}

export function PersonPicker({
  options,
  value,
  onChange,
  label = "Who is this report for?",
}: {
  options: PersonOption[];
  value: string;
  onChange: (id: string) => void;
  label?: string;
}) {
  return (
    <fieldset className="space-y-3">
      <legend className="mb-3 flex items-center gap-2 text-xs uppercase tracking-widest text-gold">
        <Users className="h-3.5 w-3.5" /> {label}
      </legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {options.map((o) => {
          const selected = o.id === value;
          const isNew = o.id === NEW_PERSON;
          return (
            <button
              key={o.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(o.id)}
              className={`grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border p-4 text-left transition ${
                selected ? "border-gold bg-gold/10" : "border-border/60 hover:border-gold/50"
              }`}
            >
              <span className="min-w-0">
                <span className="flex min-w-0 items-center gap-2">
                  {isNew && <UserPlus className="h-4 w-4 shrink-0 text-gold" />}
                  <span className="truncate font-semibold">{o.label}</span>
                </span>
                <span className="mt-1 block truncate text-xs text-muted-foreground">
                  {o.sub}
                </span>
              </span>
              <span
                className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${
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
  );
}
