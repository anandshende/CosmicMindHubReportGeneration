import type { ChartData } from "@/lib/astro/engine";
import { SIGNS } from "@/lib/astro/engine";
import type { ReportNarrative } from "@/lib/report/narrative.server";
import { northIndianSvg, westernWheelSvg } from "@/lib/report/charts.svg";
import { getLanguage } from "@/lib/report/languages";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function renderReportHtml(
  chart: ChartData,
  narrative: ReportNarrative,
  languageId?: string,
): string {
  const lang = getLanguage(languageId ?? narrative.languageId);
  const fontLink = lang.webFont
    ? `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${lang.webFont.replace(/ /g, "+")}:wght@400;600;700&display=swap"/>`
    : "";
  const bodyFont = lang.webFont
    ? `"${lang.webFont}", Georgia, "Times New Roman", serif`
    : 'Georgia, "Times New Roman", serif';
  const uiFont = lang.webFont ? `"${lang.webFont}", Helvetica, Arial, sans-serif` : "Helvetica,Arial,sans-serif";
  const d = chart.input;
  const planetRows = chart.planets
    .map(
      (p) => `<tr>
        <td class="p">${p.name}</td>
        <td>${p.siderealSign} ${p.degreeInSign.toFixed(2)}°</td>
        <td>${p.rasiHouse}</td>
        <td>${p.nakshatra} (${p.nakshatraPada})</td>
        <td>${p.dignity}</td>
        <td>${p.tropicalSign} ${(p.tropical % 30).toFixed(2)}°</td>
        <td>${p.house}</td>
        <td>${p.retrograde ? "R" : "—"}</td>
      </tr>`,
    )
    .join("");

  const houseRows = chart.houses
    .map((h) => `<tr><td class="p">House ${h.cusp}</td><td>${h.sign} ${h.degree.toFixed(2)}°</td></tr>`)
    .join("");

  const aspectRows = chart.aspects
    .map((a) => `<tr><td class="p">${a.a} ${a.type} ${a.b}</td><td>orb ${a.orb.toFixed(2)}°</td></tr>`)
    .join("");

  const dashaRows = chart.dasha
    .map(
      (p) =>
        `<tr><td class="p">${p.lord}</td><td>${p.start}</td><td>${p.end}</td></tr>`,
    )
    .join("");

  const antar = chart.dasha.find((x) => x.lord === chart.currentDasha.maha)?.sub ?? [];
  const antarRows = antar
    .map((s) => `<tr><td class="p">${chart.currentDasha.maha} / ${s.lord}</td><td>${s.start}</td><td>${s.end}</td></tr>`)
    .join("");

  const transitRows = chart.transits
    .map(
      (t) =>
        `<tr><td class="p">${t.month}</td><td>${t.notes
          .map((n) => `${n.planet} in ${n.sign} (H${n.house})${n.retrograde ? " R" : ""}`)
          .join(" · ")}</td></tr>`,
    )
    .join("");

  const sections = narrative.sections
    .map(
      (s, i) => `<section class="sec">
        <h2><span class="num">${String(i + 1).padStart(2, "0")}</span>${esc(s.title)}</h2>
        ${s.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("")}
        ${s.bullets?.length ? `<ul>${s.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>` : ""}
      </section>`,
    )
    .join("");

  return `<!doctype html>
<html lang="${lang.tag}"><head>
<meta charset="utf-8"/>
${fontLink}
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>${esc(d.name)} — Cosmic Blueprint | Cosmic Mind Hub</title>
<style>
  @page { size: A4; margin: 16mm 14mm; }
  :root { --navy:#0e1a35; --gold:#c9a227; --ink:#1b2540; --muted:#6b7488; --line:#e2e5ec; }
  * { box-sizing: border-box; }
  body { margin:0; font-family: ${bodyFont}; color:var(--ink); font-size:11.5pt; line-height:1.62; background:#fff; }
  .wrap { max-width: 820px; margin: 0 auto; padding: 24px; }
  .cover { background: linear-gradient(160deg,#0b1428,#152a52); color:#fff; padding:56px 40px; border-radius:14px; margin-bottom:28px; }
  .cover .brand { letter-spacing:.28em; text-transform:uppercase; font-size:10pt; color:var(--gold); font-family:${uiFont}; }
  .cover h1 { font-size:30pt; margin:16px 0 6px; font-weight:normal; }
  .cover .sub { color:#c8d0e4; font-size:11pt; }
  .cover .meta { margin-top:26px; display:grid; grid-template-columns:repeat(2,1fr); gap:10px 22px; font-size:10.5pt; color:#e6ebf7; }
  .cover .meta span { color:var(--gold); display:block; font-size:8.5pt; letter-spacing:.14em; text-transform:uppercase; font-family:${uiFont}; }
  .headline { font-size:14pt; font-style:italic; color:var(--navy); border-left:3px solid var(--gold); padding-left:14px; margin:22px 0 18px; }
  .themes { display:flex; flex-wrap:wrap; gap:8px; margin-bottom:26px; }
  .themes span { border:1px solid var(--gold); color:var(--navy); border-radius:999px; padding:4px 12px; font-size:9.5pt; font-family:${uiFont}; }
  h2 { font-size:15pt; color:var(--navy); border-bottom:1px solid var(--line); padding-bottom:6px; margin:30px 0 12px; font-weight:normal; page-break-after:avoid; }
  h2 .num { color:var(--gold); font-family:${uiFont}; font-size:10pt; margin-right:10px; letter-spacing:.1em; }
  h3 { font-size:12pt; color:var(--navy); margin:24px 0 10px; }
  p { margin:0 0 11px; text-align:justify; }
  ul { margin:8px 0 14px 18px; padding:0; }
  li { margin-bottom:5px; }
  table { width:100%; border-collapse:collapse; font-family:${uiFont}; font-size:9pt; margin:10px 0 20px; }
  th, td { border-bottom:1px solid var(--line); padding:6px 7px; text-align:left; }
  th { background:#f5f6f9; color:var(--navy); text-transform:uppercase; letter-spacing:.08em; font-size:8pt; }
  td.p { font-weight:bold; color:var(--navy); }
  .charts { display:grid; grid-template-columns:1fr 1fr; gap:18px; margin:14px 0 24px; }
  .chartbox { border:1px solid var(--line); border-radius:10px; padding:10px; }
  .full { grid-column: 1 / -1; }
  .sec { page-break-inside:auto; }
  footer { margin-top:34px; border-top:1px solid var(--line); padding-top:12px; color:var(--muted); font-size:8.5pt; font-family:${uiFont}; }
  .noprint { text-align:center; margin-bottom:18px; }
  .noprint button { background:var(--navy); color:#fff; border:0; border-radius:999px; padding:10px 22px; font-size:11px; letter-spacing:.12em; text-transform:uppercase; cursor:pointer; }
  @media print { .noprint { display:none; } .cover { -webkit-print-color-adjust:exact; print-color-adjust:exact; } }
  @media (max-width:640px) { .charts { grid-template-columns:1fr; } .cover { padding:34px 22px; } .cover h1 { font-size:23pt; } }
</style>
</head><body><div class="wrap">
<div class="noprint"><button onclick="window.print()">Download as PDF</button></div>

<div class="cover">
  <div class="brand">Cosmic Mind Hub · Amit Narang</div>
  <h1>${esc(d.name)}</h1>
  <div class="sub">${esc(narrative.tierName || "Comprehensive Cosmic Blueprint")} — Vedic &amp; Western synthesis</div>
  <div class="meta">
    <div><span>Date of birth</span>${esc(d.dob)}</div>
    <div><span>Time of birth</span>${esc(d.tob)}</div>
    <div><span>Place</span>${esc(d.place)}</div>
    <div><span>Coordinates</span>${d.lat.toFixed(3)}°, ${d.lon.toFixed(3)}° · ${esc(d.tz)}</div>
    <div><span>Lagna / Ascendant</span>${chart.summary.vedicAscSign} · ${chart.summary.ascSign}</div>
    <div><span>Janma Nakshatra</span>${chart.moonNakshatra.name} pada ${chart.moonNakshatra.pada}</div>
    <div><span>Current Dasha</span>${chart.currentDasha.maha} / ${chart.currentDasha.antar}</div>
    <div><span>Ayanamsa (Lahiri)</span>${chart.ayanamsa.toFixed(4)}°</div>
  </div>
</div>

${narrative.headline ? `<div class="headline">${esc(narrative.headline)}</div>` : ""}
${narrative.keyThemes.length ? `<div class="themes">${narrative.keyThemes.map((t) => `<span>${esc(t)}</span>`).join("")}</div>` : ""}

<h2><span class="num">CH</span>Your Charts</h2>
<div class="charts">
  <div class="chartbox">${northIndianSvg("Rasi (D1) — North Indian", chart.divisional.d1Asc, chart.divisional.d1)}</div>
  <div class="chartbox">${northIndianSvg("Navamsa (D9)", chart.divisional.d9Asc, chart.divisional.d9)}</div>
  <div class="chartbox">${northIndianSvg("Dashamsa (D10) — Career", chart.divisional.d10Asc, chart.divisional.d10)}</div>
  <div class="chartbox">${westernWheelSvg(chart)}</div>
</div>

<h2><span class="num">TB</span>Planetary Positions</h2>
<table>
  <thead><tr><th>Planet</th><th>Rasi (sidereal)</th><th>Bhava</th><th>Nakshatra (pada)</th><th>Dignity</th><th>Tropical</th><th>House</th><th>R</th></tr></thead>
  <tbody>${planetRows}</tbody>
</table>

<div class="charts">
  <div><h3>House Cusps (Placidus)</h3><table><tbody>${houseRows}</tbody></table></div>
  <div><h3>Major Aspects</h3><table><tbody>${aspectRows}</tbody></table></div>
</div>

<h2><span class="num">DA</span>Vimshottari Dasha</h2>
<table><thead><tr><th>Mahadasha</th><th>From</th><th>To</th></tr></thead><tbody>${dashaRows}</tbody></table>
<h3>Antardashas within the running ${chart.currentDasha.maha} mahadasha</h3>
<table><thead><tr><th>Period</th><th>From</th><th>To</th></tr></thead><tbody>${antarRows}</tbody></table>

<h2><span class="num">TR</span>Transit Outline — Next 12 Months</h2>
<table><thead><tr><th>Month</th><th>Slow-moving transits (from Lagna)</th></tr></thead><tbody>${transitRows}</tbody></table>

${sections}

<footer>
  Prepared by Cosmic Mind Hub · Amit Narang — Vedic astrologer, numerologist and subconscious reprogramming coach.<br/>
  Calculations: astronomy-engine ephemeris, Lahiri ayanamsa ${chart.ayanamsa.toFixed(4)}°, Placidus houses, Julian Day ${chart.julianDay}.<br/>
  This report is for guidance and self-reflection. It is not a substitute for medical, legal or financial advice.
</footer>
</div></body></html>`;
}

export const SIGN_NAMES = SIGNS;
