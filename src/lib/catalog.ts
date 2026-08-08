export type OfferingKind = "report" | "session" | "bundle";

export interface Offering {
  slug: string;
  kind: OfferingKind;
  title: string;
  tagline: string;
  price: number;
  duration: string;
  summary: string;
  includes: string[];
  /** For bundles: how many member reports are covered. */
  seats?: number;
}

export const OFFERINGS: Offering[] = [
  {
    slug: "identity-blueprint",
    kind: "report",
    title: "Identity Blueprint Report",
    tagline: "Who you are beneath the conditioning",
    price: 2100,
    duration: "24–48 hours",
    summary:
      "A deep read of your birth chart through the C-O-S-M-I-C Transformation Method™, mapping the identity patterns that quietly run your life.",
    includes: [
      "Core identity and subconscious drivers",
      "Inherited patterns and where they block you",
      "Reprogramming prompts tailored to your chart",
      "12-month timing map",
    ],
  },
  {
    slug: "career-authority",
    kind: "report",
    title: "Career & Inner Authority Report",
    tagline: "Direction, timing and decision power",
    price: 2600,
    duration: "24–48 hours",
    summary:
      "For professionals, founders and performers who want clarity on direction, timing and the authority pattern that governs their decisions.",
    includes: [
      "Vocation and strength signature",
      "Money and recognition cycles",
      "Best windows for launches and moves",
      "Decision-making protocol",
    ],
  },
  {
    slug: "relationship-healing",
    kind: "report",
    title: "Relationship & Healing Report",
    tagline: "Patterns in love, family and trust",
    price: 2400,
    duration: "24–48 hours",
    summary:
      "Understand the emotional imprints shaping your relationships, and the healing sequence that releases them.",
    includes: [
      "Attachment and emotional imprint map",
      "Compatibility and conflict patterns",
      "Healing sequence with practices",
      "Ancestral pattern notes",
    ],
  },
  {
    slug: "one-on-one-session",
    kind: "session",
    title: "One-on-One Session with Amit",
    tagline: "60 minutes, private and confidential",
    price: 7500,
    duration: "60 minutes",
    summary:
      "A private hypnotherapy-informed mind coaching session. You bring the question; Amit works the subconscious layer beneath it.",
    includes: [
      "60 minutes live on call or video",
      "Pre-session intake review",
      "Guided subconscious work",
      "Written follow-up actions",
    ],
  },
  {
    slug: "deep-dive-session",
    kind: "session",
    title: "Deep Dive Intensive",
    tagline: "90 minutes for a stuck chapter",
    price: 12500,
    duration: "90 minutes",
    summary:
      "An extended intensive for a decision, transition or pattern that has not moved for years.",
    includes: [
      "90 minutes live",
      "Chart-informed session plan",
      "Regression-style subconscious work",
      "14-day integration plan",
    ],
  },
  {
    slug: "family-harmony-bundle",
    kind: "bundle",
    title: "Family Harmony Bundle",
    tagline: "4 reports for 4 family members",
    price: 6900,
    duration: "3–5 days",
    seats: 4,
    summary:
      "Individual identity reports for up to four family members, plus a combined household dynamics chapter.",
    includes: [
      "4 individual identity reports",
      "Household dynamics chapter",
      "Child guidance notes where relevant",
      "Priority delivery",
    ],
  },
  {
    slug: "couple-bundle",
    kind: "bundle",
    title: "Couple Alignment Bundle",
    tagline: "2 reports plus a compatibility read",
    price: 4200,
    duration: "2–4 days",
    seats: 2,
    summary:
      "Two individual reports and a joint compatibility chapter covering communication, timing and friction points.",
    includes: [
      "2 individual reports",
      "Compatibility chapter",
      "Conflict pattern map",
      "Shared timing calendar",
    ],
  },
];

export const getOffering = (slug: string) => OFFERINGS.find((o) => o.slug === slug);

export const formatINR = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
