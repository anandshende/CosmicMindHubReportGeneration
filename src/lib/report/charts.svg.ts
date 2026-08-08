import type { ChartData } from "@/lib/astro/engine";
import { SIGNS, norm360 } from "@/lib/astro/engine";

const ABBR: Record<string, string> = {
  Sun: "Su", Moon: "Mo", Mercury: "Me", Venus: "Ve", Mars: "Ma", Jupiter: "Ju",
  Saturn: "Sa", Uranus: "Ur", Neptune: "Ne", Pluto: "Pl", Rahu: "Ra", Ketu: "Ke",
};

const GOLD = "#c9a227";
const NAVY = "#0e1a35";
const INK = "#1b2540";
const MUTED = "#7b8499";

/** North-Indian (diamond) chart. `signIndexByHouse[h]` = sign in house h+1. */
export function northIndianSvg(
  title: string,
  ascSign: number,
  placements: Record<string, number>,
): string {
  const S = 420;
  const centers: [number, number][] = [
    [210, 95], [105, 48], [52, 105], [105, 210], [52, 315], [105, 372],
    [210, 315], [315, 372], [368, 315], [315, 210], [368, 105], [315, 48],
  ];

  const byHouse: string[][] = Array.from({ length: 12 }, () => []);
  for (const [planet, sign] of Object.entries(placements)) {
    const house = ((sign - ascSign + 12) % 12);
    byHouse[house]!.push(ABBR[planet] ?? planet.slice(0, 2));
  }

  const lines = `
    <rect x="2" y="2" width="${S - 4}" height="${S - 4}" fill="none" stroke="${GOLD}" stroke-width="2"/>
    <line x1="2" y1="2" x2="${S - 2}" y2="${S - 2}" stroke="${GOLD}" stroke-width="1"/>
    <line x1="${S - 2}" y1="2" x2="2" y2="${S - 2}" stroke="${GOLD}" stroke-width="1"/>
    <polygon points="${S / 2},2 ${S - 2},${S / 2} ${S / 2},${S - 2} 2,${S / 2}" fill="none" stroke="${GOLD}" stroke-width="1"/>`;

  const labels = centers
    .map((c, h) => {
      const sign = (ascSign + h) % 12;
      const planets = byHouse[h]!;
      const rows = planets
        .map(
          (p, i) =>
            `<text x="${c[0]}" y="${c[1] + 16 + i * 13}" font-size="12" fill="${INK}" text-anchor="middle" font-family="Helvetica">${p}</text>`,
        )
        .join("");
      return `<text x="${c[0]}" y="${c[1]}" font-size="11" fill="${MUTED}" text-anchor="middle" font-family="Helvetica">${sign + 1} ${SIGNS[sign]!.slice(0, 3)}</text>${rows}`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S + 26}" width="100%" role="img" aria-label="${title}">
    <text x="${S / 2}" y="16" font-size="13" fill="${NAVY}" text-anchor="middle" font-family="Helvetica" font-weight="bold">${title}</text>
    <g transform="translate(0,26)">${lines}${labels}</g>
  </svg>`;
}

/** Western tropical wheel with houses, signs, planets and aspect lines. */
export function westernWheelSvg(chart: ChartData): string {
  const S = 460;
  const cx = S / 2;
  const cy = S / 2;
  const rOuter = 210;
  const rSign = 182;
  const rHouse = 132;
  const rPlanet = 158;
  const rInner = 118;

  // Ascendant on the left (9 o'clock)
  const toXY = (lon: number, r: number) => {
    const a = ((180 - (lon - chart.ascendant.tropical)) * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy - r * Math.sin(a)] as const;
  };

  let out = `<circle cx="${cx}" cy="${cy}" r="${rOuter}" fill="none" stroke="${GOLD}" stroke-width="2"/>
    <circle cx="${cx}" cy="${cy}" r="${rSign}" fill="none" stroke="${GOLD}" stroke-width="1"/>
    <circle cx="${cx}" cy="${cy}" r="${rHouse}" fill="none" stroke="${GOLD}" stroke-width="1"/>
    <circle cx="${cx}" cy="${cy}" r="${rInner}" fill="none" stroke="${MUTED}" stroke-width="0.5"/>`;

  for (let s = 0; s < 12; s++) {
    const lon = s * 30;
    const [x1, y1] = toXY(lon, rHouse);
    const [x2, y2] = toXY(lon, rOuter);
    out += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${GOLD}" stroke-width="0.8"/>`;
    const [tx, ty] = toXY(lon + 15, (rSign + rOuter) / 2);
    out += `<text x="${tx.toFixed(1)}" y="${(ty + 4).toFixed(1)}" font-size="11" fill="${NAVY}" text-anchor="middle" font-family="Helvetica">${SIGNS[s]!.slice(0, 3)}</text>`;
  }

  chart.houses.forEach((h, i) => {
    const [x1, y1] = toXY(h.tropical, rInner);
    const [x2, y2] = toXY(h.tropical, rHouse);
    const angle = i === 0 || i === 9 ? 1.6 : 0.7;
    out += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${i === 0 || i === 9 ? GOLD : MUTED}" stroke-width="${angle}"/>`;
    const [lx, ly] = toXY(h.tropical + 4, rInner + 12);
    out += `<text x="${lx.toFixed(1)}" y="${(ly + 3).toFixed(1)}" font-size="9" fill="${MUTED}" text-anchor="middle" font-family="Helvetica">${i + 1}</text>`;
  });

  // aspect web
  for (const a of chart.aspects.slice(0, 18)) {
    const pa = chart.planets.find((p) => p.name === a.a)!;
    const pb = chart.planets.find((p) => p.name === a.b)!;
    const [x1, y1] = toXY(pa.tropical, rInner);
    const [x2, y2] = toXY(pb.tropical, rInner);
    const color = a.type === "Trine" || a.type === "Sextile" ? "#3f7d6a" : a.type === "Conjunction" ? MUTED : "#a1483f";
    out += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${color}" stroke-width="0.6" opacity="0.65"/>`;
  }

  const used: { lon: number; ring: number }[] = [];
  for (const p of chart.planets) {
    let ring = 0;
    while (used.some((u) => u.ring === ring && Math.abs(((u.lon - p.tropical + 540) % 360) - 180) > 172)) ring += 1;
    used.push({ lon: p.tropical, ring });
    const [x, y] = toXY(p.tropical, rPlanet - ring * 18);
    out += `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" font-size="12" fill="${INK}" text-anchor="middle" font-family="Helvetica" font-weight="bold">${ABBR[p.name]}${p.retrograde && p.name !== "Rahu" && p.name !== "Ketu" ? "\u1D3F" : ""}</text>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S + 26}" width="100%" role="img" aria-label="Western natal wheel">
    <text x="${cx}" y="16" font-size="13" fill="${NAVY}" text-anchor="middle" font-family="Helvetica" font-weight="bold">Western Natal Wheel (Tropical, Placidus)</text>
    <g transform="translate(0,26)">${out}</g>
  </svg>`;
}
