import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { PublicLayout } from "@/components/public-layout";
import { Button } from "@/components/ui/button";
import { OFFERINGS, formatINR, type OfferingKind } from "@/lib/catalog";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/offerings/")({
  head: () => ({
    meta: [
      { title: "Reports, Sessions & Family Bundles | Cosmic Mind Hub" },
      {
        name: "description",
        content:
          "Choose an individual astrology report, a private one-on-one session with Amit Narang, or a family bundle covering multiple members.",
      },
      { property: "og:title", content: "Reports, Sessions & Family Bundles" },
      {
        property: "og:description",
        content: "Pick what fits: a report, a private session, or a family bundle.",
      },
    ],
  }),
  component: OfferingsPage,
});

const GROUPS: { kind: OfferingKind; title: string; blurb: string }[] = [
  {
    kind: "report",
    title: "Individual reports",
    blurb: "Written, chart-based reports delivered as a PDF and on WhatsApp.",
  },
  {
    kind: "session",
    title: "One-on-one sessions",
    blurb: "Private live work with Amit, by request and confirmation.",
  },
  {
    kind: "bundle",
    title: "Family bundles",
    blurb: "Multiple reports for multiple family members, at a bundle price.",
  },
];

function OfferingsPage() {
  const { addToCart, user } = useStore();
  const navigate = useNavigate();

  const select = (slug: string) => {
    addToCart(slug);
    toast.success("Added to your selection");
    navigate({ to: user ? "/checkout" : "/auth" });
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-6xl px-4 py-10">
        <h1 className="font-display text-4xl font-bold sm:text-5xl">What do you need?</h1>
        <div className="gold-rule mt-4" />
        <p className="mt-4 max-w-xl text-sm text-muted-foreground">
          Select anything below. You&apos;ll be asked to sign in with your mobile number
          before we take your details.
        </p>

        {GROUPS.map((group) => (
          <section key={group.kind} className="mt-10">
            <h2 className="font-display text-2xl font-bold">{group.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{group.blurb}</p>
            <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {OFFERINGS.filter((o) => o.kind === group.kind).map((o) => (
                <article key={o.slug} className="glass flex flex-col rounded-2xl p-5">
                  <h3 className="font-display text-xl font-bold">{o.title}</h3>
                  <p className="mt-1 text-sm text-gold">{o.tagline}</p>
                  <p className="mt-3 flex-1 text-sm text-muted-foreground">{o.summary}</p>
                  <ul className="mt-4 space-y-1 text-sm">
                    {o.includes.slice(0, 3).map((inc) => (
                      <li key={inc} className="flex gap-2">
                        <span className="text-gold">·</span>
                        <span className="min-w-0">{inc}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-5 flex items-center justify-between gap-3">
                    <span className="font-display text-2xl font-bold text-gold">
                      {formatINR(o.price)}
                    </span>
                    <Link
                      to="/offerings/$slug"
                      params={{ slug: o.slug }}
                      className="text-sm underline-offset-4 hover:text-gold hover:underline"
                    >
                      Details
                    </Link>
                  </div>
                  <Button
                    onClick={() => select(o.slug)}
                    className="mt-4 w-full rounded-full font-semibold"
                  >
                    Select <ArrowRight className="ml-1 h-4 w-4" />
                  </Button>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </PublicLayout>
  );
}
