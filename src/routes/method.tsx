import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PublicLayout } from "@/components/public-layout";

export const Route = createFileRoute("/method")({
  head: () => ({
    meta: [
      { title: "The C-O-S-M-I-C Method | Cosmic Mind Hub" },
      {
        name: "description",
        content:
          "Six stages that take you from clarity about your chart to a changed pattern you can live with.",
      },
      { property: "og:title", content: "The C-O-S-M-I-C Method | Cosmic Mind Hub" },
      {
        property: "og:description",
        content: "The six-stage transformation method behind every report and session.",
      },
    ],
  }),
  component: MethodPage,
});

const STAGES = [
  {
    letter: "C",
    title: "Clarity",
    body: "Read the birth chart honestly — strengths, blind spots and the season you are actually in.",
  },
  {
    letter: "O",
    title: "Origin",
    body: "Trace the pattern to where it began: childhood, lineage or a decision made under pressure.",
  },
  {
    letter: "S",
    title: "Subconscious",
    body: "Work below the reasoning mind, where the pattern is stored and defended.",
  },
  {
    letter: "M",
    title: "Momentum",
    body: "Move with planetary timing rather than against it, so effort compounds instead of leaking.",
  },
  {
    letter: "I",
    title: "Integration",
    body: "Turn insight into daily practice — small, repeatable, unglamorous, effective.",
  },
  {
    letter: "C",
    title: "Continuity",
    body: "Hold the change through the next cycle so the old pattern has nothing to return to.",
  },
];

function MethodPage() {
  return (
    <PublicLayout>
      <section className="mx-auto max-w-3xl px-5 py-14 sm:py-20">
        <p className="text-xs uppercase tracking-[0.3em] text-gold">The method</p>
        <h1 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-5xl">
          The C-O-S-M-I-C Transformation Method
        </h1>
        <div className="gold-rule mt-4" />
        <p className="mt-6 text-base leading-relaxed text-muted-foreground">
          Every report and session moves through the same six stages. Insight alone changes
          nothing; sequence is what makes it hold.
        </p>

        <ol className="mt-10 space-y-4">
          {STAGES.map((s, i) => (
            <li key={i} className="glass grid grid-cols-[auto_minmax(0,1fr)] gap-4 rounded-2xl p-5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-gold/40 font-display text-xl font-bold text-gold">
                {s.letter}
              </span>
              <div className="min-w-0">
                <h2 className="font-display text-xl font-bold">{s.title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <Button asChild className="mt-10 rounded-full font-semibold">
          <Link to="/offerings">
            Start with a report <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </Button>
      </section>
    </PublicLayout>
  );
}
