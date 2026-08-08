/**
 * Vector PDF renderer (pdf-lib) — no headless browser, edge-runtime safe.
 */
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
// fontkit's published build was compiled with Babel's regenerator transform,
// which expects a global runtime that the worker does not provide.
// @ts-expect-error - regenerator-runtime ships no type declarations
import regeneratorRuntime from "regenerator-runtime";
import fontkit from "@pdf-lib/fontkit";

(globalThis as unknown as { regeneratorRuntime?: unknown }).regeneratorRuntime ??= regeneratorRuntime;
import type { ChartData } from "@/lib/astro/engine";
import { SIGNS } from "@/lib/astro/engine";
import type { ReportNarrative } from "@/lib/report/narrative.server";
import { getTier, type ReportTier } from "@/lib/report/tiers";
import { getLanguage, SCRIPT_FONTS } from "@/lib/report/languages";


const A4 = { w: 595.28, h: 841.89 };
const M = 48;
const NAVY = rgb(0.055, 0.102, 0.208);
const DEEP = rgb(0.031, 0.063, 0.145);
const GOLD = rgb(0.788, 0.635, 0.153);
const PALE_GOLD = rgb(0.906, 0.792, 0.475);
const SILVER = rgb(0.85, 0.87, 0.92);
const INK = rgb(0.106, 0.145, 0.251);
const MUTED = rgb(0.42, 0.455, 0.533);
const LINE = rgb(0.886, 0.898, 0.925);

const BAND_H = 46;
const FOOT_H = 40;
const TOP_LIMIT = A4.h - BAND_H - 22;
const BOTTOM_LIMIT = FOOT_H + 22;

const ABBR: Record<string, string> = {
  Sun: "Su", Moon: "Mo", Mercury: "Me", Venus: "Ve", Mars: "Ma", Jupiter: "Ju",
  Saturn: "Sa", Uranus: "Ur", Neptune: "Ne", Pluto: "Pl", Rahu: "Ra", Ketu: "Ke",
};

/** Set while rendering a report in a non-Latin script (a Unicode font is embedded). */
let UNICODE = false;

const clean = (s: string) => {
  const t = s
    .replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-").replace(/\u2026/g, "...");
  // Standard PDF fonts are WinAnsi-only; strip what they cannot encode.
  return UNICODE
    ? t
        .replace(/\u2192/g, "->").replace(/\u00b7/g, "-").replace(/\u00b0/g, " deg")
        .replace(/[\u0000-\u0008\u000b-\u001f]/g, "")
    : t.replace(/[^\x20-\x7E\n]/g, "");
};

/* Indic TTFs are fetched once per worker instance and reused. */
const fontCache = new Map<string, ArrayBuffer>();
async function loadFont(url: string): Promise<ArrayBuffer> {
  const hit = fontCache.get(url);
  if (hit) return hit;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Could not load report font (${res.status})`);
  const buf = await res.arrayBuffer();
  fontCache.set(url, buf);
  return buf;
}

/** Silver infinity mark, drawn from two stroked circles. */
function drawInfinity(page: PDFPage, cx: number, cy: number, r: number, color = SILVER, thickness = 2.2) {
  page.drawCircle({ x: cx - r * 0.98, y: cy, size: r, borderColor: color, borderWidth: thickness });
  page.drawCircle({ x: cx + r * 0.98, y: cy, size: r, borderColor: color, borderWidth: thickness });
}


/** Small gold corner flourishes. */
function drawCorners(page: PDFPage, x: number, y: number, w: number, h: number, len = 18) {
  const c = GOLD;
  const t = 1;
  const seg = (x1: number, y1: number, x2: number, y2: number) =>
    page.drawLine({ start: { x: x1, y: y1 }, end: { x: x2, y: y2 }, thickness: t, color: c });
  seg(x, y + h - len, x, y + h); seg(x, y + h, x + len, y + h);
  seg(x + w - len, y + h, x + w, y + h); seg(x + w, y + h, x + w, y + h - len);
  seg(x, y, x, y + len); seg(x, y, x + len, y);
  seg(x + w - len, y, x + w, y); seg(x + w, y, x + w, y + len);
}

class Doc {
  page!: PDFPage;
  y = 0;
  pageNo = 0;
  client = "";
  reportId = "";
  constructor(
    readonly pdf: PDFDocument,
    readonly serif: PDFFont,
    readonly serifBold: PDFFont,
    readonly serifItalic: PDFFont,
    readonly sans: PDFFont,
    readonly sansBold: PDFFont,
  ) {}

  newPage() {
    this.page = this.pdf.addPage([A4.w, A4.h]);
    this.pageNo += 1;
    this.y = A4.h - M;
    if (this.pageNo > 1) this.drawBand();
  }

  /** Branded navy header band (matches the Cosmic Mind Hub report template). */
  drawBand() {
    const p = this.page;
    p.drawRectangle({ x: 0, y: A4.h - BAND_H, width: A4.w, height: BAND_H, color: DEEP });
    drawInfinity(p, 40, A4.h - BAND_H / 2, 8, SILVER, 1.4);
    p.drawText("COSMIC MIND HUB", { x: 62, y: A4.h - 24, size: 11, font: this.serifBold, color: PALE_GOLD });
    p.drawText("Awaken. Heal. Transform.", { x: 62, y: A4.h - 35, size: 6.5, font: this.sans, color: rgb(0.72, 0.77, 0.88) });
    const right = `Client: ${clean(this.client)}`;
    p.drawText(right, {
      x: A4.w - M - this.sansBold.widthOfTextAtSize(right, 8), y: A4.h - 23,
      size: 8, font: this.sansBold, color: PALE_GOLD,
    });
    const idText = `Report ID: ${this.reportId}`;
    p.drawText(idText, {
      x: A4.w - M - this.sans.widthOfTextAtSize(idText, 6.5), y: A4.h - 34,
      size: 6.5, font: this.sans, color: rgb(0.72, 0.77, 0.88),
    });
    p.drawLine({
      start: { x: 0, y: A4.h - BAND_H }, end: { x: A4.w, y: A4.h - BAND_H },
      thickness: 1, color: GOLD,
    });
    this.y = TOP_LIMIT;
  }

  space(n: number) {
    if (this.y - n < BOTTOM_LIMIT) this.newPage();
    else this.y -= n;
  }

  ensure(n: number) {
    if (this.y - n < BOTTOM_LIMIT) this.newPage();
  }


  wrap(text: string, font: PDFFont, size: number, width: number): string[] {
    const out: string[] = [];
    for (const raw of clean(text).split("\n")) {
      let line = "";
      for (const word of raw.split(/\s+/).filter(Boolean)) {
        const test = line ? `${line} ${word}` : word;
        if (font.widthOfTextAtSize(test, size) > width) {
          if (line) out.push(line);
          line = word;
        } else line = test;
      }
      out.push(line);
    }
    return out;
  }

  text(
    content: string,
    o: { font?: PDFFont; size?: number; color?: ReturnType<typeof rgb>; leading?: number; indent?: number } = {},
  ) {
    const font = o.font ?? this.serif;
    const size = o.size ?? 10.5;
    const leading = o.leading ?? size * 1.55;
    const indent = o.indent ?? 0;
    const width = A4.w - M * 2 - indent;
    for (const line of this.wrap(content, font, size, width)) {
      this.ensure(leading);
      this.page.drawText(line, {
        x: M + indent, y: this.y - size, size, font, color: o.color ?? INK,
      });
      this.y -= leading;
    }
  }

  heading(num: string, title: string) {
    this.space(14);
    this.ensure(40);
    this.page.drawText(num, { x: M, y: this.y - 12, size: 8, font: this.sansBold, color: GOLD });
    this.page.drawText(clean(title), {
      x: M + 26, y: this.y - 13, size: 13.5, font: this.serifBold, color: NAVY,
    });
    this.y -= 20;
    this.page.drawLine({
      start: { x: M, y: this.y }, end: { x: A4.w - M, y: this.y }, thickness: 0.6, color: LINE,
    });
    this.y -= 14;
  }

  table(headers: string[], rows: string[][], widths: number[]) {
    const total = A4.w - M * 2;
    const cols = widths.map((w) => (w / widths.reduce((a, b) => a + b, 0)) * total);
    const drawRow = (cells: string[], bold: boolean) => {
      const size = 7.8;
      const lines = cells.map((c, i) => this.wrap(c, bold ? this.sansBold : this.sans, size, cols[i]! - 8));
      const h = Math.max(...lines.map((l) => l.length)) * (size * 1.4) + 6;
      this.ensure(h + 4);
      if (bold) {
        this.page.drawRectangle({
          x: M, y: this.y - h, width: total, height: h, color: rgb(0.96, 0.965, 0.976),
        });
      }
      let x = M;
      lines.forEach((ls, i) => {
        ls.forEach((l, j) => {
          this.page.drawText(l, {
            x: x + 4, y: this.y - size - 3 - j * (size * 1.4),
            size, font: bold ? this.sansBold : this.sans,
            color: bold ? NAVY : INK,
          });
        });
        x += cols[i]!;
      });
      this.y -= h;
      this.page.drawLine({
        start: { x: M, y: this.y }, end: { x: A4.w - M, y: this.y }, thickness: 0.4, color: LINE,
      });
    };
    drawRow(headers, true);
    for (const r of rows) drawRow(r, false);
    this.y -= 12;
  }
}

/* --------------------------------------------------------- chart drawing */

function drawNorthIndian(
  doc: Doc, x: number, y: number, size: number,
  title: string, ascSign: number, placements: Record<string, number>,
) {
  const p = doc.page;
  p.drawText(clean(title), { x, y: y + 8, size: 8, font: doc.sansBold, color: NAVY });
  p.drawRectangle({ x, y: y - size, width: size, height: size, borderColor: GOLD, borderWidth: 1 });
  const c = (fx: number, fy: number) => ({ x: x + fx * size, y: y - size + fy * size });
  const L = (a: { x: number; y: number }, b: { x: number; y: number }) =>
    p.drawLine({ start: a, end: b, thickness: 0.6, color: GOLD });
  L(c(0, 0), c(1, 1)); L(c(1, 0), c(0, 1));
  L(c(0.5, 1), c(1, 0.5)); L(c(1, 0.5), c(0.5, 0)); L(c(0.5, 0), c(0, 0.5)); L(c(0, 0.5), c(0.5, 1));

  const centers: [number, number][] = [
    [0.5, 0.775], [0.25, 0.885], [0.115, 0.75], [0.25, 0.5], [0.115, 0.25], [0.25, 0.115],
    [0.5, 0.225], [0.75, 0.115], [0.885, 0.25], [0.75, 0.5], [0.885, 0.75], [0.75, 0.885],
  ];
  const byHouse: string[][] = Array.from({ length: 12 }, () => []);
  for (const [planet, sign] of Object.entries(placements)) {
    byHouse[(sign - ascSign + 12) % 12]!.push(ABBR[planet] ?? planet.slice(0, 2));
  }
  centers.forEach((f, h) => {
    const pt = c(f[0], f[1]);
    const sign = (ascSign + h) % 12;
    const label = `${sign + 1} ${SIGNS[sign]!.slice(0, 3)}`;
    p.drawText(label, {
      x: pt.x - doc.sans.widthOfTextAtSize(label, 6) / 2, y: pt.y + 4,
      size: 6, font: doc.sans, color: MUTED,
    });
    byHouse[h]!.forEach((n, i) => {
      p.drawText(n, {
        x: pt.x - doc.sansBold.widthOfTextAtSize(n, 7) / 2, y: pt.y - 6 - i * 8,
        size: 7, font: doc.sansBold, color: INK,
      });
    });
  });
}

function drawWheel(doc: Doc, cx: number, cy: number, r: number, chart: ChartData) {
  const p = doc.page;
  const title = "Western Natal Wheel";
  p.drawText(title, {
    x: cx - doc.sansBold.widthOfTextAtSize(title, 8) / 2, y: cy + r + 10,
    size: 8, font: doc.sansBold, color: NAVY,
  });
  const rings = [r, r * 0.86, r * 0.62, r * 0.55];
  for (const rr of rings) {
    p.drawCircle({ x: cx, y: cy, size: rr, borderColor: rr === r ? GOLD : MUTED, borderWidth: rr === r ? 1 : 0.4 });
  }
  const pos = (lon: number, rr: number) => {
    const a = ((180 - (lon - chart.ascendant.tropical)) * Math.PI) / 180;
    return { x: cx + rr * Math.cos(a), y: cy + rr * Math.sin(a) };
  };
  for (let s = 0; s < 12; s++) {
    p.drawLine({ start: pos(s * 30, r * 0.62), end: pos(s * 30, r), thickness: 0.5, color: GOLD });
    const t = pos(s * 30 + 15, r * 0.93);
    const label = SIGNS[s]!.slice(0, 3);
    p.drawText(label, {
      x: t.x - doc.sans.widthOfTextAtSize(label, 6) / 2, y: t.y - 3, size: 6, font: doc.sans, color: NAVY,
    });
  }
  chart.houses.forEach((h, i) => {
    p.drawLine({
      start: pos(h.tropical, r * 0.55), end: pos(h.tropical, r * 0.62),
      thickness: i === 0 || i === 9 ? 1.2 : 0.4, color: i === 0 || i === 9 ? GOLD : MUTED,
    });
    const t = pos(h.tropical + 5, r * 0.585);
    p.drawText(String(i + 1), { x: t.x - 2, y: t.y - 2, size: 5, font: doc.sans, color: MUTED });
  });
  for (const a of chart.aspects.slice(0, 16)) {
    const pa = chart.planets.find((x) => x.name === a.a)!;
    const pb = chart.planets.find((x) => x.name === a.b)!;
    const soft = a.type === "Trine" || a.type === "Sextile";
    p.drawLine({
      start: pos(pa.tropical, r * 0.55), end: pos(pb.tropical, r * 0.55),
      thickness: 0.4, color: soft ? rgb(0.247, 0.49, 0.416) : rgb(0.631, 0.282, 0.247),
      opacity: 0.6,
    });
  }
  const used: { lon: number; ring: number }[] = [];
  for (const pl of chart.planets) {
    let ring = 0;
    while (used.some((u) => u.ring === ring && Math.abs(((u.lon - pl.tropical + 540) % 360) - 180) > 172)) ring += 1;
    used.push({ lon: pl.tropical, ring });
    const t = pos(pl.tropical, r * (0.78 - ring * 0.1));
    const label = `${ABBR[pl.name]}${pl.retrograde && pl.name !== "Rahu" && pl.name !== "Ketu" ? "r" : ""}`;
    p.drawText(label, {
      x: t.x - doc.sansBold.widthOfTextAtSize(label, 7) / 2, y: t.y - 3,
      size: 7, font: doc.sansBold, color: INK,
    });
  }
}

/* --------------------------------------------------------------- render */

export async function renderReportPdf(
  chart: ChartData,
  narrative: ReportNarrative,
  tierInput?: string | ReportTier,
  languageId?: string,
): Promise<Uint8Array> {
  const tier = typeof tierInput === "object" && tierInput ? tierInput : getTier(tierInput ?? narrative.tierId);
  const lang = getLanguage(languageId ?? narrative.languageId);

  const pdf = await PDFDocument.create();

  let doc: Doc;
  if (lang.script === "latin") {
    UNICODE = false;
    doc = new Doc(
      pdf,
      await pdf.embedFont(StandardFonts.TimesRoman),
      await pdf.embedFont(StandardFonts.TimesRomanBold),
      await pdf.embedFont(StandardFonts.TimesRomanItalic),
      await pdf.embedFont(StandardFonts.Helvetica),
      await pdf.embedFont(StandardFonts.HelveticaBold),
    );
  } else {
    // Embed a Unicode Noto face so Devanagari / Gujarati / Tamil / Telugu /
    // Malayalam / Kannada glyphs are available in the PDF.
    UNICODE = true;
    pdf.registerFontkit(fontkit);
    const src = SCRIPT_FONTS[lang.script];
    const [regularBytes, boldBytes] = await Promise.all([loadFont(src.regular), loadFont(src.bold)]);
    const regular = await pdf.embedFont(regularBytes, { subset: true });
    const bold = await pdf.embedFont(boldBytes, { subset: true });
    doc = new Doc(pdf, regular, bold, regular, regular, bold);
  }
  pdf.setTitle(`${clean(chart.input.name)} - ${clean(tier.name)}`);
  pdf.setAuthor("Amit Narang - Cosmic Mind Hub");
  pdf.setSubject("Comprehensive Vedic & Western astrology report");

  doc.client = chart.input.name;
  doc.reportId = `CMH${chart.input.dob.replace(/-/g, "")}${String(
    Math.abs([...clean(chart.input.name + tier.id)].reduce((a, c) => a * 31 + c.charCodeAt(0), 7)) % 100000,
  ).padStart(5, "0")}`;

  /* ---------------------------------------------------------------- cover */
  doc.newPage();
  const cover = doc.page;
  const center = (t: string, y: number, size: number, font: PDFFont, color: ReturnType<typeof rgb>) =>
    cover.drawText(clean(t), {
      x: (A4.w - font.widthOfTextAtSize(clean(t), size)) / 2, y, size, font, color,
    });

  cover.drawRectangle({ x: 0, y: 0, width: A4.w, height: A4.h, color: DEEP });
  cover.drawRectangle({
    x: 20, y: 20, width: A4.w - 40, height: A4.h - 40,
    borderColor: GOLD, borderWidth: 1.4,
  });
  cover.drawRectangle({
    x: 26, y: 26, width: A4.w - 52, height: A4.h - 52,
    borderColor: rgb(0.45, 0.36, 0.12), borderWidth: 0.5,
  });
  drawCorners(cover, 34, 34, A4.w - 68, A4.h - 68, 22);

  drawInfinity(cover, A4.w / 2, A4.h - 112, 30, SILVER, 3);
  center("COSMIC MIND HUB", A4.h - 186, 30, doc.serifBold, rgb(0.93, 0.94, 0.97));
  center("Awaken. Heal. Transform.", A4.h - 212, 14, doc.serifItalic, PALE_GOLD);

  cover.drawRectangle({
    x: A4.w / 2 - 130, y: A4.h - 292, width: 260, height: 62,
    borderColor: GOLD, borderWidth: 0.9,
  });
  center("Powered by", A4.h - 250, 8.5, doc.sans, rgb(0.83, 0.86, 0.93));
  center("C-O-S-M-I-C", A4.h - 268, 15, doc.serifBold, GOLD);
  center("Transformation Method(TM)", A4.h - 284, 8.5, doc.sans, rgb(0.83, 0.86, 0.93));

  const titleUpper = clean(tier.name).toUpperCase();
  const titleSize = titleUpper.length > 26 ? 20 : 26;
  center(titleUpper, A4.h - 330, titleSize, doc.serifBold, GOLD);
  center(tier.tagline, A4.h - 350, 9, doc.sans, rgb(0.78, 0.82, 0.9));

  /* details box — name, dob, tob, pob */
  const boxTop = A4.h - 372;
  const boxH = 132;
  cover.drawRectangle({
    x: M, y: boxTop - boxH, width: A4.w - M * 2, height: boxH,
    borderColor: GOLD, borderWidth: 0.9,
  });
  const rows: [string, string][] = [
    ["NAME", chart.input.name],
    ["DATE OF BIRTH", chart.input.dob],
    ["TIME OF BIRTH", chart.input.tob],
    ["PLACE OF BIRTH", chart.input.place],
  ];
  rows.forEach(([k, v], i) => {
    const ry = boxTop - 26 - i * 28;
    cover.drawCircle({ x: M + 24, y: ry + 3, size: 8, borderColor: GOLD, borderWidth: 0.8 });
    cover.drawText(clean(k), { x: M + 42, y: ry, size: 10, font: doc.sansBold, color: PALE_GOLD });
    cover.drawText(":", { x: M + 158, y: ry, size: 10, font: doc.sansBold, color: PALE_GOLD });
    const value = clean(v);
    const vSize = value.length > 34 ? 8.5 : 10.5;
    cover.drawText(value, { x: M + 174, y: ry, size: vSize, font: doc.serif, color: rgb(0.95, 0.96, 0.99) });
    cover.drawLine({
      start: { x: M + 170, y: ry - 5 }, end: { x: A4.w - M - 24, y: ry - 5 },
      thickness: 0.5, color: rgb(0.45, 0.38, 0.16),
    });
  });

  /* chart headline facts */
  const factTop = boxTop - boxH - 22;
  const facts: [string, string][] = [
    ["LAGNA", `${chart.summary.vedicAscSign} (Vedic) / ${chart.summary.ascSign} (Western)`],
    ["MOON SIGN", `${chart.summary.vedicMoonSign} - ${chart.moonNakshatra.name} pada ${chart.moonNakshatra.pada}`],
    ["CURRENT DASHA", `${chart.currentDasha.maha} / ${chart.currentDasha.antar} until ${chart.currentDasha.until}`],
  ];
  facts.forEach(([k, v], i) => {
    const ry = factTop - i * 20;
    cover.drawText(clean(k), { x: M + 6, y: ry, size: 7, font: doc.sansBold, color: GOLD });
    cover.drawText(clean(v), { x: M + 108, y: ry, size: 9, font: doc.serif, color: rgb(0.88, 0.91, 0.96) });
  });

  center("Trusted by Thousands of Clients Worldwide", 244, 10, doc.serifItalic, rgb(0.9, 0.92, 0.97));
  cover.drawRectangle({ x: M + 22, y: 196, width: A4.w - (M + 22) * 2, height: 34, borderColor: GOLD, borderWidth: 0.8 });
  cover.drawLine({ start: { x: A4.w / 2, y: 196 }, end: { x: A4.w / 2, y: 230 }, thickness: 0.8, color: GOLD });
  cover.drawText("Instant Report on WhatsApp", { x: M + 44, y: 208, size: 9.5, font: doc.serif, color: PALE_GOLD });
  cover.drawText("Instant Report on Email", { x: A4.w / 2 + 34, y: 208, size: 9.5, font: doc.serif, color: PALE_GOLD });

  cover.drawRectangle({ x: M + 60, y: 156, width: A4.w - (M + 60) * 2, height: 28, borderColor: GOLD, borderWidth: 0.8 });
  center("www.cosmicmindhub.com", 165, 13, doc.serifBold, GOLD);
  center("Accurate  -  Fast  -  Confidential", 134, 12, doc.serif, PALE_GOLD);

  center("DISCLAIMER", 114, 7, doc.sansBold, rgb(0.78, 0.82, 0.9));
  cover.drawRectangle({ x: M + 10, y: 58, width: A4.w - (M + 10) * 2, height: 48, borderColor: rgb(0.45, 0.38, 0.16), borderWidth: 0.6 });
  const disc =
    "This report is based on Vedic Astrology and is intended for guidance and entertainment purposes only. It should not be considered a substitute for professional advice in any form. Use your own judgment while making decisions.";
  doc.wrap(disc, doc.sans, 7, A4.w - (M + 30) * 2).forEach((l, i) => {
    center(l, 94 - i * 10, 7, doc.sans, rgb(0.76, 0.8, 0.89));
  });



  /* charts */
  doc.newPage();
  doc.heading("CH", "Your Charts");
  const half = (A4.w - M * 2 - 24) / 2;
  doc.ensure(half + 40);
  let top = doc.y;
  drawNorthIndian(doc, M, top, half, "Rasi (D1) - North Indian", chart.divisional.d1Asc, chart.divisional.d1);
  drawNorthIndian(doc, M + half + 24, top, half, "Navamsa (D9)", chart.divisional.d9Asc, chart.divisional.d9);
  doc.y = top - half - 34;
  doc.ensure(half + 40);
  top = doc.y;
  drawNorthIndian(doc, M, top, half, "Dashamsa (D10) - Career", chart.divisional.d10Asc, chart.divisional.d10);
  drawWheel(doc, M + half + 24 + half / 2, top - half / 2, half / 2 - 6, chart);
  doc.y = top - half - 30;

  /* data tables */
  doc.heading("TB", "Planetary Positions");
  doc.table(
    ["Planet", "Rasi (sidereal)", "Bhava", "Nakshatra (pada)", "Dignity", "Tropical", "Hse", "R"],
    chart.planets.map((p) => [
      p.name,
      `${p.siderealSign} ${p.degreeInSign.toFixed(2)}`,
      String(p.rasiHouse),
      `${p.nakshatra} (${p.nakshatraPada})`,
      p.dignity,
      `${p.tropicalSign} ${(p.tropical % 30).toFixed(2)}`,
      String(p.house),
      p.retrograde ? "R" : "-",
    ]),
    [12, 15, 6, 20, 11, 15, 6, 5],
  );

  doc.heading("HC", "House Cusps (Placidus) & Major Aspects");
  doc.table(
    ["House", "Cusp"],
    chart.houses.map((h) => [`House ${h.cusp}`, `${h.sign} ${h.degree.toFixed(2)}`]),
    [30, 70],
  );
  doc.table(
    ["Aspect", "Orb"],
    chart.aspects.map((a) => [`${a.a} ${a.type} ${a.b}`, `${a.orb.toFixed(2)} deg`]),
    [70, 30],
  );

  doc.heading("DA", "Vimshottari Dasha");
  doc.table(
    ["Mahadasha", "From", "To"],
    chart.dasha.map((d) => [d.lord, d.start, d.end]),
    [40, 30, 30],
  );
  const antar = chart.dasha.find((d) => d.lord === chart.currentDasha.maha)?.sub ?? [];
  doc.text(`Antardashas within the running ${chart.currentDasha.maha} mahadasha`, {
    font: doc.serifBold, size: 11, color: NAVY,
  });
  doc.space(4);
  doc.table(
    ["Period", "From", "To"],
    antar.map((s) => [`${chart.currentDasha.maha} / ${s.lord}`, s.start, s.end]),
    [40, 30, 30],
  );

  doc.heading("TR", "Transit Outline - Next 12 Months");
  doc.table(
    ["Month", "Slow-moving transits (from Lagna)"],
    chart.transits.map((t) => [
      t.month,
      t.notes.map((n) => `${n.planet} in ${n.sign} (H${n.house})${n.retrograde ? " R" : ""}`).join(" | "),
    ]),
    [24, 76],
  );

  /* contents */
  doc.newPage();
  doc.heading("CO", `Contents - ${tier.name}`);
  narrative.sections.forEach((s, i) => {
    doc.ensure(14);
    doc.page.drawText(`${String(i + 1).padStart(2, "0")}`, {
      x: M, y: doc.y - 9, size: 7.5, font: doc.sansBold, color: GOLD,
    });
    doc.page.drawText(clean(s.title), {
      x: M + 24, y: doc.y - 9, size: 9.5, font: doc.serif, color: INK,
    });
    doc.y -= 14;
  });

  /* narrative */
  narrative.sections.forEach((s, i) => {
    if (tier.pageBreakPerSection) doc.newPage();
    doc.heading(String(i + 1).padStart(2, "0"), s.title);
    for (const para of s.paragraphs) {
      doc.text(para);
      doc.space(5);
    }
    if (s.bullets?.length) {
      doc.space(3);
      for (const b of s.bullets) {
        doc.ensure(16);
        doc.page.drawCircle({ x: M + 5, y: doc.y - 7, size: 1.6, color: GOLD });
        doc.text(b, { indent: 16, size: 10 });
        doc.space(2);
      }
    }
  });

  /* appendix — full antardasha tables for every mahadasha */
  if (tier.fullAppendix) {
    doc.newPage();
    doc.heading("AP", "Appendix - Antardashas of Every Mahadasha");
    for (const d of chart.dasha) {
      if (!d.sub?.length) continue;
      doc.ensure(60);
      doc.text(`${d.lord} Mahadasha  (${d.start} to ${d.end})`, {
        font: doc.serifBold, size: 11, color: NAVY,
      });
      doc.space(4);
      doc.table(
        ["Antardasha", "From", "To"],
        d.sub.map((s) => [`${d.lord} / ${s.lord}`, s.start, s.end]),
        [40, 30, 30],
      );
    }
  }


  /* branded footer band + page numbers */
  const pages = pdf.getPages();
  pages.forEach((page, i) => {
    if (i === 0) return;
    page.drawRectangle({ x: 0, y: 0, width: A4.w, height: FOOT_H, color: DEEP });
    page.drawLine({ start: { x: 0, y: FOOT_H }, end: { x: A4.w, y: FOOT_H }, thickness: 0.8, color: GOLD });
    page.drawText("C-O-S-M-I-C", { x: M, y: FOOT_H - 16, size: 8, font: doc.serifBold, color: PALE_GOLD });
    page.drawText("Transformation Method(TM)", { x: M, y: FOOT_H - 26, size: 6, font: doc.sans, color: rgb(0.7, 0.75, 0.86) });
    const site = "www.cosmicmindhub.com";
    page.drawText(site, {
      x: (A4.w - doc.serif.widthOfTextAtSize(site, 9)) / 2, y: FOOT_H - 22,
      size: 9, font: doc.serif, color: PALE_GOLD,
    });
    const right = `Guidance Purpose Only  -  Page ${i + 1} of ${pages.length}`;
    page.drawText(right, {
      x: A4.w - M - doc.sans.widthOfTextAtSize(right, 7), y: FOOT_H - 22,
      size: 7, font: doc.sans, color: rgb(0.7, 0.75, 0.86),
    });
    const disc =
      "DISCLAIMER: This report is based on Vedic Astrology and is intended for guidance purposes only. Not a substitute for professional advice.";
    page.drawText(disc, {
      x: (A4.w - doc.sans.widthOfTextAtSize(disc, 5.5)) / 2, y: 6,
      size: 5.5, font: doc.sans, color: rgb(0.55, 0.6, 0.72),
    });
  });


  return pdf.save();
}
