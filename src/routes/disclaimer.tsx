import { createFileRoute } from "@tanstack/react-router";
import { PublicLayout } from "@/components/public-layout";

export const Route = createFileRoute("/disclaimer")({
  head: () => ({
    meta: [
      { title: "Disclaimer & privacy | Cosmic Mind Hub" },
      {
        name: "description",
        content:
          "How Cosmic Mind Hub handles your birth details, reports and sessions, and what guidance is and isn't.",
      },
      { property: "og:title", content: "Disclaimer & privacy | Cosmic Mind Hub" },
      {
        property: "og:description",
        content: "Guidance scope, confidentiality and how your details are used.",
      },
    ],
  }),
  component: DisclaimerPage,
});

const SECTIONS = [
  {
    title: "Guidance, not a substitute",
    body: "Reports and sessions are for reflection and self-understanding. They are not medical, psychological, legal or financial advice, and are not a replacement for professional care. If you are in crisis, please contact a qualified practitioner or emergency service.",
  },
  {
    title: "Your details",
    body: "Birth details, family member details and session notes are used only to prepare your reading. They are never sold, published or shared with third parties.",
  },
  {
    title: "Delivery",
    body: "Reports appear in your dashboard as a PDF and are sent to the WhatsApp number you registered with. Please keep that number current.",
  },
  {
    title: "Sessions",
    body: "Session requests are confirmed by Amit based on availability. Requested times are preferences, not guaranteed bookings, until confirmed.",
  },
  {
    title: "Preview build",
    body: "This is a demonstration build. Payments, live OTP delivery and real report generation are simulated.",
  },
];

function DisclaimerPage() {
  return (
    <PublicLayout>
      <section className="mx-auto max-w-3xl px-5 py-14 sm:py-20">
        <p className="text-xs uppercase tracking-[0.3em] text-gold">Legal</p>
        <h1 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-5xl">
          Disclaimer &amp; privacy
        </h1>
        <div className="gold-rule mt-4" />
        <div className="mt-8 space-y-4">
          {SECTIONS.map((s) => (
            <article key={s.title} className="glass rounded-2xl p-5">
              <h2 className="font-display text-xl font-bold">{s.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
            </article>
          ))}
        </div>
      </section>
    </PublicLayout>
  );
}
