import { createFileRoute, Link, useNavigate, notFound } from "@tanstack/react-router";
import { ArrowLeft, Check } from "lucide-react";
import { toast } from "sonner";
import { PublicLayout } from "@/components/public-layout";
import { Button } from "@/components/ui/button";
import { getOffering, formatINR, type Offering } from "@/lib/catalog";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/offerings/$slug")({
  loader: ({ params }) => {
    const offering = getOffering(params.slug);
    if (!offering) throw notFound();
    return { offering };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: "Unavailable | Cosmic Mind Hub" }, { name: "robots", content: "noindex" }],
      };
    }
    const { offering } = loaderData;
    return {
      meta: [
        { title: `${offering.title} | Cosmic Mind Hub` },
        { name: "description", content: offering.summary },
        { property: "og:title", content: `${offering.title} | Cosmic Mind Hub` },
        { property: "og:description", content: offering.summary },
      ],
    };
  },
  component: OfferingDetail,
});

function OfferingDetail() {
  const { offering } = Route.useLoaderData() as { offering: Offering };
  const { addToCart, user } = useStore();
  const navigate = useNavigate();

  const select = () => {
    addToCart(offering.slug);
    toast.success("Added to your selection");
    navigate({ to: user ? "/checkout" : "/auth" });
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-3xl px-4 py-10">
        <Link
          to="/offerings"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-gold"
        >
          <ArrowLeft className="h-4 w-4" /> All offerings
        </Link>

        <p className="mt-6 text-xs tracking-[0.2em] text-gold uppercase">
          {offering.kind === "bundle"
            ? "Family bundle"
            : offering.kind === "session"
              ? "Private session"
              : "Report"}
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold sm:text-5xl">
          {offering.title}
        </h1>
        <div className="gold-rule mt-4" />
        <p className="mt-5 text-base leading-relaxed text-foreground/85">
          {offering.summary}
        </p>

        <div className="glass mt-8 rounded-2xl p-5">
          <h2 className="font-display text-xl font-bold">What&apos;s included</h2>
          <ul className="mt-4 space-y-3">
            {offering.includes.map((inc) => (
              <li key={inc} className="flex gap-3 text-sm">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span className="min-w-0">{inc}</span>
              </li>
            ))}
          </ul>
          <div className="mt-6 grid grid-cols-2 gap-4 border-t border-border pt-4 text-sm">
            <div>
              <p className="text-muted-foreground">Delivery</p>
              <p className="font-semibold">{offering.duration}</p>
            </div>
            {offering.seats && (
              <div>
                <p className="text-muted-foreground">Covers</p>
                <p className="font-semibold">{offering.seats} family members</p>
              </div>
            )}
          </div>
        </div>

        <div className="glass-strong sticky bottom-4 mt-8 flex items-center justify-between gap-4 rounded-2xl p-4">
          <span className="font-display text-2xl font-bold text-gold">
            {formatINR(offering.price)}
          </span>
          <Button onClick={select} className="rounded-full px-6 font-semibold">
            Add &amp; continue
          </Button>
        </div>
      </div>
    </PublicLayout>
  );
}
