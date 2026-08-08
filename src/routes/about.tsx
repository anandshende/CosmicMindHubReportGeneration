import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PublicLayout } from "@/components/public-layout";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Amit Narang | Cosmic Mind Hub" },
      {
        name: "description",
        content:
          "Amit Narang blends Vedic astrology, hypnotherapy and mind coaching to help people break inherited patterns.",
      },
      { property: "og:title", content: "About Amit Narang | Cosmic Mind Hub" },
      {
        property: "og:description",
        content: "Astrologer, hypnotherapist and mind coach behind Cosmic Mind Hub.",
      },
    ],
  }),
  component: AboutPage,
});

const FACTS = [
  { k: "18+", v: "years of practice" },
  { k: "12,000+", v: "charts read" },
  { k: "40+", v: "countries served" },
  { k: "4.9/5", v: "client rating" },
];

function AboutPage() {
  return (
    <PublicLayout>
      <section className="mx-auto max-w-3xl px-5 py-14 sm:py-20">
        <p className="text-xs uppercase tracking-[0.3em] text-gold">About</p>
        <h1 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-5xl">
          Amit Narang
        </h1>
        <div className="gold-rule mt-4" />
        <div className="mt-8 space-y-5 text-base leading-relaxed text-muted-foreground">
          <p>
            Amit Narang is an astrologer, clinical hypnotherapist and mind coach. For nearly
            two decades he has sat with people at the hardest turns of their lives —
            careers that stalled, marriages that went quiet, children who drifted — and
            worked the layer underneath the story.
          </p>
          <p>
            His practice pairs the timing intelligence of Vedic astrology with subconscious
            work drawn from hypnotherapy. The chart shows the pattern and its season; the
            session releases the grip it has on you. Neither on its own does the whole job.
          </p>
          <p>
            Cosmic Mind Hub is where that work is offered as written reports, private
            sessions and family bundles, so a household can understand itself together
            rather than one person at a time.
          </p>
        </div>

        <dl className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {FACTS.map((f) => (
            <div key={f.k} className="glass rounded-2xl p-4 text-center">
              <dt className="font-display text-2xl font-bold text-gold">{f.k}</dt>
              <dd className="mt-1 text-xs text-muted-foreground">{f.v}</dd>
            </div>
          ))}
        </dl>

        <Button asChild className="mt-10 rounded-full font-semibold">
          <Link to="/offerings">
            See what's offered <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </Button>
      </section>
    </PublicLayout>
  );
}
