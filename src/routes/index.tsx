import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Brain,
  CalendarClock,
  FileText,
  Lock,
  Sparkles,
  Users,
} from "lucide-react";
import { BrandMark } from "@/components/brand";
import { PublicLayout } from "@/components/public-layout";
import { Button } from "@/components/ui/button";
import { OFFERINGS, formatINR } from "@/lib/catalog";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Cosmic Mind Hub — Awaken. Heal. Transform. | Amit Narang" },
      {
        name: "description",
        content:
          "Scientific mind coach and hypnotherapist Amit Narang offers astrology reports, private sessions and family bundles. 18+ years, confidential, international clients.",
      },
      { property: "og:title", content: "Cosmic Mind Hub — Awaken. Heal. Transform. | Amit Narang" },
      {
        property: "og:description",
        content:
          "Scientific mind coach and hypnotherapist Amit Narang offers astrology reports, private sessions and family bundles. 18+ years, confidential, international clients.",
      },
    ],
  }),
  component: Landing,
});

const TRUST = [
  "Trusted by Celebrities",
  "Athletes",
  "Business Owners",
  "Global Clients",
  "Accurate",
  "Confidential",
  "18+ Years Experience",
];

const WHY = [
  {
    icon: Brain,
    title: "Subconscious-first",
    body: "Work happens beneath the story you tell yourself — where the pattern actually lives.",
  },
  {
    icon: BadgeCheck,
    title: "18+ years of practice",
    body: "Thousands of readings across India, the Gulf, the UK and North America.",
  },
  {
    icon: Lock,
    title: "Completely confidential",
    body: "Every chart, session note and report stays private. Always.",
  },
  {
    icon: Sparkles,
    title: "Practical, not vague",
    body: "You leave with a decision protocol and a timing map, not a horoscope.",
  },
];

const METHOD = [
  ["C", "Clarify the pattern running the life"],
  ["O", "Open the subconscious layer"],
  ["S", "Shift the identity story"],
  ["M", "Map the timing that supports change"],
  ["I", "Integrate through daily practice"],
  ["C", "Command your own inner authority"],
];

const TESTIMONIALS = [
  {
    quote:
      "The report read like someone had been watching my decisions for twenty years. I finally understood the delay pattern.",
    name: "R. Mehta",
    role: "Founder, Mumbai",
  },
  {
    quote:
      "One session moved something I had carried since childhood. Amit is direct and extremely precise.",
    name: "S. Kaur",
    role: "National-level athlete",
  },
  {
    quote:
      "We took the family bundle. Reading each other's reports changed how we speak at home.",
    name: "The Iyers",
    role: "Family bundle, Dubai",
  },
];

function Landing() {
  const reports = OFFERINGS.filter((o) => o.kind === "report").slice(0, 3);

  return (
    <PublicLayout>
      <section className="px-4 pt-8 pb-12 sm:pt-14">
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
          <div>
            <div className="glass rounded-2xl px-5 py-4 text-center text-sm leading-relaxed font-semibold">
              {TRUST.join(" • ")}
            </div>

            <p className="mt-8 text-xs tracking-[0.28em] text-gold uppercase">
              Cosmic Mind Hub
            </p>
            <h1 className="mt-3 font-display text-5xl leading-[1.05] font-bold sm:text-6xl lg:text-7xl">
              Awaken. Heal.
              <br />
              Transform.
            </h1>
            <div className="gold-rule mt-6" />

            <h2 className="mt-6 font-display text-2xl font-bold">Amit Narang</h2>
            <p className="mt-2 text-sm font-semibold text-gold">
              Author of Identity by Design
            </p>
            <p className="text-sm font-semibold text-gold">
              Powered by C-O-S-M-I-C Transformation Method™
            </p>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-foreground/85">
              A scientific mind coach helping people shift identity, healing, and inner
              authority through deep transformation work.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="rounded-full font-semibold">
                <Link to="/offerings">
                  Explore reports &amp; sessions <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-full border-border bg-transparent font-semibold"
              >
                <Link to="/method">The C-O-S-M-I-C Method</Link>
              </Button>
            </div>

            <div className="glass mt-8 rounded-2xl p-5">
              <p className="text-xs tracking-[0.2em] text-gold uppercase">
                Professional expertise
              </p>
              <p className="mt-3 text-sm leading-relaxed">
                Scientific Mind Coach • Hypnotherapist • Identity Reprogramming Specialist
              </p>
              <p className="text-sm leading-relaxed">
                Creator of C-O-S-M-I-C Transformation Method™
              </p>
            </div>
          </div>

          <div className="glass rounded-3xl p-6 sm:p-8">
            <div className="flex flex-col items-center text-center">
              <BrandMark className="h-20 w-20 rounded-3xl" />
              <h3 className="mt-5 font-display text-3xl font-bold">Amit Narang</h3>
              <p className="mt-2 text-xs tracking-[0.18em] text-gold uppercase">
                Scientific Mind Coach • Hypnotherapist
              </p>
              <p className="mt-4 max-w-xs text-sm text-muted-foreground">
                Creator of C-O-S-M-I-C Transformation Method™ and author of Identity by
                Design.
              </p>
              <div className="glass-strong mt-6 w-full rounded-2xl px-4 py-3 text-sm font-bold">
                18+ Years Experience
              </div>
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {[
                { icon: FileText, label: "Personal reports", to: "/offerings" },
                { icon: CalendarClock, label: "Private sessions", to: "/offerings" },
                { icon: Users, label: "Family bundles", to: "/offerings" },
                { icon: BookOpen, label: "Identity by Design", to: "/about" },
              ].map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  className="glass-strong flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition-colors hover:border-gold/50"
                >
                  <item.icon className="h-4 w-4 shrink-0 text-gold" />
                  <span className="min-w-0 truncate">{item.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 py-10">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-display text-3xl font-bold sm:text-4xl">Start here</h2>
          <div className="gold-rule mt-3" />
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {reports.map((o) => (
              <Link
                key={o.slug}
                to="/offerings/$slug"
                params={{ slug: o.slug }}
                className="glass flex flex-col rounded-2xl p-5 transition-colors hover:border-gold/50"
              >
                <p className="text-xs tracking-[0.18em] text-gold uppercase">Report</p>
                <h3 className="mt-2 font-display text-xl font-bold">{o.title}</h3>
                <p className="mt-2 flex-1 text-sm text-muted-foreground">{o.tagline}</p>
                <p className="mt-4 text-sm font-bold text-gold">{formatINR(o.price)}</p>
              </Link>
            ))}
          </div>
          <Button asChild variant="outline" className="mt-6 rounded-full bg-transparent">
            <Link to="/offerings">See everything</Link>
          </Button>
        </div>
      </section>

      <section className="px-4 py-10">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-display text-3xl font-bold sm:text-4xl">Why choose Amit</h2>
          <div className="gold-rule mt-3" />
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {WHY.map((item) => (
              <div key={item.title} className="glass rounded-2xl p-5">
                <item.icon className="h-5 w-5 text-gold" />
                <h3 className="mt-3 font-display text-xl font-bold">{item.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-10">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-display text-3xl font-bold sm:text-4xl">
            The C-O-S-M-I-C Method™
          </h2>
          <div className="gold-rule mt-3" />
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {METHOD.map(([letter, text], i) => (
              <div key={i} className="glass flex items-start gap-4 rounded-2xl p-5">
                <span className="font-display text-3xl leading-none font-bold text-gold">
                  {letter}
                </span>
                <span className="min-w-0 text-sm text-foreground/85">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-10">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-display text-3xl font-bold sm:text-4xl">
            Real client experiences
          </h2>
          <div className="gold-rule mt-3" />
          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <figure key={t.name} className="glass rounded-2xl p-5">
                <blockquote className="font-display text-lg leading-snug">
                  “{t.quote}”
                </blockquote>
                <figcaption className="mt-4 text-sm">
                  <span className="font-semibold text-gold">{t.name}</span>
                  <span className="block text-muted-foreground">{t.role}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-10">
        <div className="glass-strong mx-auto max-w-6xl rounded-3xl p-6 text-center sm:p-10">
          <h2 className="font-display text-3xl font-bold sm:text-4xl">
            Ready to see the pattern?
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm text-muted-foreground">
            Choose a report, book a private session, or bring your whole family into the
            work.
          </p>
          <Button asChild size="lg" className="mt-6 rounded-full font-semibold">
            <Link to="/offerings">Get started</Link>
          </Button>
        </div>
      </section>
    </PublicLayout>
  );
}
