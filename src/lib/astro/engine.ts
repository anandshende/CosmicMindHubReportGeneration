/**
 * Pure-TypeScript astrology engine.
 *
 * Ephemeris: astronomy-engine (VSOP87 / ELP-2000 derived, arc-second class).
 * Runs anywhere — no native binaries, so it works on the edge runtime.
 */
import {
  Body,
  Ecliptic,
  GeoVector,
  SiderealTime,
} from "astronomy-engine";

/* ------------------------------------------------------------------ math */

const DEG = Math.PI / 180;
const rad = (d: number) => d * DEG;
const deg = (r: number) => r / DEG;
export const norm360 = (d: number) => ((d % 360) + 360) % 360;

/* ------------------------------------------------------------- constants */

export const SIGNS = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
] as const;

export const SIGN_LORDS = [
  "Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury",
  "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter",
] as const;

export const ELEMENTS = ["Fire", "Earth", "Air", "Water"] as const;
export const MODALITIES = ["Cardinal", "Fixed", "Mutable"] as const;

export const NAKSHATRAS = [
  "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra",
  "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni",
  "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha",
  "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha",
  "Purva Bhadrapada", "Uttara Bhadrapada", "Revati",
] as const;

const NAK_LORDS = [
  "Ketu", "Venus", "Sun", "Moon", "Mars", "Rahu", "Jupiter", "Saturn", "Mercury",
] as const;

const DASHA_YEARS: Record<string, number> = {
  Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7,
  Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17,
};

export const PLANETS = [
  "Sun", "Moon", "Mercury", "Venus", "Mars",
  "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto",
  "Rahu", "Ketu",
] as const;
export type PlanetName = (typeof PLANETS)[number];

const BODY_MAP: Partial<Record<PlanetName, Body>> = {
  Sun: Body.Sun, Moon: Body.Moon, Mercury: Body.Mercury, Venus: Body.Venus,
  Mars: Body.Mars, Jupiter: Body.Jupiter, Saturn: Body.Saturn,
  Uranus: Body.Uranus, Neptune: Body.Neptune, Pluto: Body.Pluto,
};

/** sign index -> exalted / debilitated / own, for the seven classical grahas */
const EXALT: Record<string, number> = {
  Sun: 0, Moon: 1, Mercury: 5, Venus: 11, Mars: 9, Jupiter: 3, Saturn: 6,
  Rahu: 1, Ketu: 7,
};
const OWN: Record<string, number[]> = {
  Sun: [4], Moon: [3], Mercury: [2, 5], Venus: [1, 6], Mars: [0, 7],
  Jupiter: [8, 11], Saturn: [9, 10],
};

/* -------------------------------------------------------------- types */

export interface PlanetPosition {
  name: PlanetName;
  /** tropical ecliptic longitude, degrees 0-360 */
  tropical: number;
  /** Lahiri sidereal longitude */
  sidereal: number;
  latitude: number;
  speed: number;
  retrograde: boolean;
  tropicalSign: string;
  siderealSign: string;
  degreeInSign: number;
  nakshatra: string;
  nakshatraPada: number;
  nakshatraLord: string;
  dignity: string;
  house: number;
  rasiHouse: number;
}

export interface Aspect {
  a: PlanetName;
  b: PlanetName;
  type: string;
  angle: number;
  orb: number;
}

export interface DashaPeriod {
  lord: string;
  start: string;
  end: string;
  sub?: { lord: string; start: string; end: string }[];
}

export interface TransitEntry {
  month: string;
  notes: { planet: string; sign: string; house: number; retrograde: boolean }[];
}

export interface ChartData {
  input: {
    name: string;
    gender: string;
    dob: string;
    tob: string;
    place: string;
    lat: number;
    lon: number;
    tz: string;
    utc: string;
  };
  ayanamsa: number;
  julianDay: number;
  ascendant: { tropical: number; sidereal: number; sign: string; siderealSign: string; degree: number };
  midheaven: { tropical: number; sign: string; degree: number };
  houses: { cusp: number; tropical: number; sign: string; degree: number }[];
  planets: PlanetPosition[];
  aspects: Aspect[];
  moonNakshatra: { name: string; pada: number; lord: string };
  divisional: {
    d1: Record<string, number>;
    d9: Record<string, number>;
    d10: Record<string, number>;
    d1Asc: number;
    d9Asc: number;
    d10Asc: number;
  };
  dasha: DashaPeriod[];
  currentDasha: { maha: string; antar: string; until: string };
  transits: TransitEntry[];
  summary: {
    sunSign: string;
    moonSign: string;
    ascSign: string;
    vedicSunSign: string;
    vedicMoonSign: string;
    vedicAscSign: string;
    elementBalance: Record<string, number>;
    modalityBalance: Record<string, number>;
  };
}

/* ------------------------------------------------------------ time zone */

export function tzOffsetMinutes(tz: string, at: Date): number {
  const dtf = new Intl.DateTimeFormat("en-US", {
    timeZone: tz, hour12: false,
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
  });
  const p: Record<string, number> = {};
  for (const part of dtf.formatToParts(at)) {
    if (part.type !== "literal") p[part.type] = Number(part.value);
  }
  const asUtc = Date.UTC(
    p["year"]!, p["month"]! - 1, p["day"]!, p["hour"]! % 24, p["minute"]!, p["second"]!,
  );
  return Math.round((asUtc - at.getTime()) / 60000);
}

/** Convert a wall-clock birth date/time in `tz` to the true UTC instant. */
export function localToUtc(dob: string, tob: string, tz: string): Date {
  const naive = Date.parse(`${dob}T${tob.length === 5 ? tob : tob.slice(0, 5)}:00Z`);
  if (Number.isNaN(naive)) throw new Error("Invalid date or time of birth");
  let guess = naive;
  for (let i = 0; i < 3; i++) {
    const off = tzOffsetMinutes(tz, new Date(guess));
    guess = naive - off * 60000;
  }
  return new Date(guess);
}

/* -------------------------------------------------------- astronomy bits */

function julianDay(d: Date): number {
  return d.getTime() / 86400000 + 2440587.5;
}

function centuries(d: Date): number {
  return (julianDay(d) - 2451545.0) / 36525;
}

/** Mean obliquity of the ecliptic, degrees. */
function obliquity(d: Date): number {
  const t = centuries(d);
  return 23.439291111 - t * (0.0130041667 + t * (1.6667e-7 - t * 5.027778e-7));
}

/** Lahiri (Chitrapaksha) ayanamsa, degrees. */
export function lahiriAyanamsa(d: Date): number {
  const years = (julianDay(d) - 2451545.0) / 365.25;
  return 23.85306 + (years * 50.2879 + years * years * 0.000222) / 3600;
}

/** Mean lunar node (Rahu), tropical longitude. */
function meanNode(d: Date): number {
  const t = centuries(d);
  return norm360(
    125.0445479 - 1934.1362891 * t + 0.0020754 * t * t + (t * t * t) / 467441,
  );
}

function tropicalLongitude(name: PlanetName, at: Date): { lon: number; lat: number } {
  if (name === "Rahu") return { lon: meanNode(at), lat: 0 };
  if (name === "Ketu") return { lon: norm360(meanNode(at) + 180), lat: 0 };
  const body = BODY_MAP[name]!;
  const ecl = Ecliptic(GeoVector(body, at, true));
  return { lon: norm360(ecl.elon), lat: ecl.elat };
}

/* --------------------------------------------------------------- houses */

/** Right ascension (deg) of an ecliptic point -> its declination (deg). */
function declOfEclipticRa(raDeg: number, epsDeg: number): number {
  return deg(Math.atan(Math.sin(rad(raDeg)) * Math.tan(rad(epsDeg))));
}

/** Ascensional difference (deg) at a given RA on the ecliptic. */
function ascDiff(raDeg: number, epsDeg: number, latDeg: number): number {
  const d = rad(declOfEclipticRa(raDeg, epsDeg));
  const x = Math.tan(rad(latDeg)) * Math.tan(d);
  return deg(Math.asin(Math.max(-1, Math.min(1, x))));
}

/** Ecliptic longitude (deg) of the ecliptic point with right ascension `ra`. */
function raToEclipticLon(raDeg: number, epsDeg: number): number {
  const a = rad(raDeg);
  return norm360(deg(Math.atan2(Math.sin(a), Math.cos(a) * Math.cos(rad(epsDeg)))));
}

function computeAngles(at: Date, lat: number, lon: number) {
  const eps = obliquity(at);
  const gast = SiderealTime(at); // hours
  const lst = norm360((gast * 15) + lon);
  const ramc = lst;

  const mc = raToEclipticLon(ramc, eps);

  const asc = norm360(
    deg(
      Math.atan2(
        Math.cos(rad(ramc)),
        -(
          Math.sin(rad(ramc)) * Math.cos(rad(eps)) +
          Math.tan(rad(lat)) * Math.sin(rad(eps))
        ),
      ),
    ),
  );

  return { eps, ramc, mc, asc };
}

/** Placidus cusps; falls back to equal houses inside the polar circles. */
function placidusHouses(at: Date, lat: number, lon: number): number[] {
  const { eps, ramc, mc, asc } = computeAngles(at, lat, lon);
  const cusps = new Array<number>(12).fill(0);
  cusps[0] = asc;
  cusps[9] = mc;

  if (Math.abs(lat) > 65) {
    for (let i = 0; i < 12; i++) cusps[i] = norm360(asc + i * 30);
    return cusps;
  }

  /** Diurnal side (11th, 12th): RA = RAMC + frac * (90 + AD) */
  const solveDay = (frac: number) => {
    let ra = norm360(ramc + frac * 90);
    for (let i = 0; i < 30; i++) ra = norm360(ramc + frac * (90 + ascDiff(ra, eps, lat)));
    return raToEclipticLon(ra, eps);
  };
  /** Nocturnal side (2nd, 3rd): RA = RAMC + 180 - frac * (90 - AD) */
  const solveNight = (frac: number) => {
    let ra = norm360(ramc + 180 - frac * 90);
    for (let i = 0; i < 30; i++) ra = norm360(ramc + 180 - frac * (90 - ascDiff(ra, eps, lat)));
    return raToEclipticLon(ra, eps);
  };

  cusps[10] = solveDay(1 / 3); // 11th
  cusps[11] = solveDay(2 / 3); // 12th
  cusps[1] = solveNight(2 / 3); // 2nd
  cusps[2] = solveNight(1 / 3); // 3rd

  cusps[3] = norm360(cusps[9]! + 180);
  cusps[4] = norm360(cusps[10]! + 180);
  cusps[5] = norm360(cusps[11]! + 180);
  cusps[6] = norm360(cusps[0]! + 180);
  cusps[7] = norm360(cusps[1]! + 180);
  cusps[8] = norm360(cusps[2]! + 180);
  return cusps;
}

function houseOf(lon: number, cusps: number[]): number {
  for (let i = 0; i < 12; i++) {
    const start = cusps[i]!;
    const end = cusps[(i + 1) % 12]!;
    const span = norm360(end - start);
    const off = norm360(lon - start);
    if (off < span) return i + 1;
  }
  return 1;
}

/* ----------------------------------------------------------- divisional */

const signOf = (lon: number) => Math.floor(norm360(lon) / 30);

export function navamsaSign(lon: number): number {
  const s = signOf(lon);
  const n = Math.floor((norm360(lon) % 30) / (30 / 9));
  return (s * 9 + n) % 12;
}

export function dashamsaSign(lon: number): number {
  const s = signOf(lon);
  const n = Math.floor((norm360(lon) % 30) / 3);
  return (s + (s % 2 === 0 ? 0 : 8) + n) % 12;
}

/* --------------------------------------------------------------- dasha */

function nakshatraOf(sidereal: number) {
  const span = 360 / 27;
  const idx = Math.floor(norm360(sidereal) / span);
  const within = norm360(sidereal) - idx * span;
  return {
    index: idx,
    name: NAKSHATRAS[idx]!,
    pada: Math.floor(within / (span / 4)) + 1,
    lord: NAK_LORDS[idx % 9]!,
    fraction: within / span,
  };
}

const YEAR_MS = 365.2425 * 86400000;

function vimshottari(moonSidereal: number, birth: Date): DashaPeriod[] {
  const nak = nakshatraOf(moonSidereal);
  const order: string[] = [];
  const startIdx = NAK_LORDS.indexOf(nak.lord as (typeof NAK_LORDS)[number]);
  for (let i = 0; i < 9; i++) order.push(NAK_LORDS[(startIdx + i) % 9]!);

  const periods: DashaPeriod[] = [];
  let cursor = birth.getTime() - nak.fraction * DASHA_YEARS[nak.lord]! * YEAR_MS;

  for (let i = 0; i < 9; i++) {
    const lord = order[i]!;
    const len = DASHA_YEARS[lord]! * YEAR_MS;
    const start = cursor;
    const end = cursor + len;
    // antardashas
    const sub: { lord: string; start: string; end: string }[] = [];
    let subCursor = start;
    const subStart = NAK_LORDS.indexOf(lord as (typeof NAK_LORDS)[number]);
    for (let j = 0; j < 9; j++) {
      const subLord = NAK_LORDS[(subStart + j) % 9]!;
      const subLen = (DASHA_YEARS[subLord]! / 120) * len;
      sub.push({
        lord: subLord,
        start: new Date(subCursor).toISOString().slice(0, 10),
        end: new Date(subCursor + subLen).toISOString().slice(0, 10),
      });
      subCursor += subLen;
    }
    periods.push({
      lord,
      start: new Date(start).toISOString().slice(0, 10),
      end: new Date(end).toISOString().slice(0, 10),
      sub,
    });
    cursor = end;
  }
  return periods;
}

/* -------------------------------------------------------------- aspects */

const ASPECT_DEFS = [
  { type: "Conjunction", angle: 0, orb: 8 },
  { type: "Opposition", angle: 180, orb: 8 },
  { type: "Trine", angle: 120, orb: 7 },
  { type: "Square", angle: 90, orb: 7 },
  { type: "Sextile", angle: 60, orb: 5 },
  { type: "Quincunx", angle: 150, orb: 3 },
];

function computeAspects(planets: PlanetPosition[]): Aspect[] {
  const out: Aspect[] = [];
  for (let i = 0; i < planets.length; i++) {
    for (let j = i + 1; j < planets.length; j++) {
      const a = planets[i]!;
      const b = planets[j]!;
      if ((a.name === "Rahu" && b.name === "Ketu") || (a.name === "Ketu" && b.name === "Rahu")) continue;
      let diff = Math.abs(norm360(a.tropical - b.tropical));
      if (diff > 180) diff = 360 - diff;
      for (const def of ASPECT_DEFS) {
        const orb = Math.abs(diff - def.angle);
        if (orb <= def.orb) {
          out.push({ a: a.name, b: b.name, type: def.type, angle: def.angle, orb: Number(orb.toFixed(2)) });
          break;
        }
      }
    }
  }
  return out.sort((x, y) => x.orb - y.orb);
}

/* ------------------------------------------------------------- dignity */

function dignityOf(name: string, siderealSign: number): string {
  if (EXALT[name] === siderealSign) return "Exalted";
  if (EXALT[name] !== undefined && (EXALT[name]! + 6) % 12 === siderealSign) return "Debilitated";
  if (OWN[name]?.includes(siderealSign)) return "Own sign";
  return "Neutral";
}

/* ----------------------------------------------------------- main entry */

export interface ChartInput {
  name: string;
  gender: string;
  dob: string;
  tob: string;
  place: string;
  lat: number;
  lon: number;
  tz: string;
}

export function computeChart(input: ChartInput): ChartData {
  const utc = localToUtc(input.dob, input.tob, input.tz);
  const ayan = lahiriAyanamsa(utc);
  const cusps = placidusHouses(utc, input.lat, input.lon);
  const { mc, asc } = computeAngles(utc, input.lat, input.lon);

  const ascSidereal = norm360(asc - ayan);
  const rasiAsc = signOf(ascSidereal);

  const planets: PlanetPosition[] = PLANETS.map((name) => {
    const now = tropicalLongitude(name, utc);
    const before = tropicalLongitude(name, new Date(utc.getTime() - 43200000)).lon;
    const after = tropicalLongitude(name, new Date(utc.getTime() + 43200000)).lon;
    let speed = norm360(after - before);
    if (speed > 180) speed -= 360;
    const retro = name === "Rahu" || name === "Ketu" ? true : speed < 0;
    const sid = norm360(now.lon - ayan);
    const sidSign = signOf(sid);
    const nak = nakshatraOf(sid);
    return {
      name,
      tropical: Number(now.lon.toFixed(4)),
      sidereal: Number(sid.toFixed(4)),
      latitude: Number(now.lat.toFixed(4)),
      speed: Number(speed.toFixed(4)),
      retrograde: retro,
      tropicalSign: SIGNS[signOf(now.lon)]!,
      siderealSign: SIGNS[sidSign]!,
      degreeInSign: Number((sid % 30).toFixed(2)),
      nakshatra: nak.name,
      nakshatraPada: nak.pada,
      nakshatraLord: nak.lord,
      dignity: dignityOf(name, sidSign),
      house: houseOf(now.lon, cusps),
      rasiHouse: ((sidSign - rasiAsc + 12) % 12) + 1,
    };
  });

  const moon = planets.find((p) => p.name === "Moon")!;
  const moonNak = nakshatraOf(moon.sidereal);
  const dasha = vimshottari(moon.sidereal, utc);

  const nowMs = Date.now();
  const maha = dasha.find((d) => Date.parse(d.start) <= nowMs && Date.parse(d.end) > nowMs) ?? dasha[0]!;
  const antar = maha.sub?.find((s) => Date.parse(s.start) <= nowMs && Date.parse(s.end) > nowMs) ?? maha.sub?.[0];

  // 12-month transit outline for the slow-moving bodies
  const transits: TransitEntry[] = [];
  for (let m = 0; m < 12; m++) {
    const when = new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth() + m, 15));
    const notes = (["Jupiter", "Saturn", "Rahu", "Ketu"] as PlanetName[]).map((p) => {
      const lonNow = tropicalLongitude(p, when).lon;
      const sid = norm360(lonNow - lahiriAyanamsa(when));
      const before = tropicalLongitude(p, new Date(when.getTime() - 86400000)).lon;
      let sp = norm360(lonNow - before);
      if (sp > 180) sp -= 360;
      return {
        planet: p,
        sign: SIGNS[signOf(sid)]!,
        house: ((signOf(sid) - rasiAsc + 12) % 12) + 1,
        retrograde: p === "Rahu" || p === "Ketu" ? true : sp < 0,
      };
    });
    transits.push({
      month: when.toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" }),
      notes,
    });
  }

  const elementBalance: Record<string, number> = { Fire: 0, Earth: 0, Air: 0, Water: 0 };
  const modalityBalance: Record<string, number> = { Cardinal: 0, Fixed: 0, Mutable: 0 };
  for (const p of planets) {
    if (p.name === "Rahu" || p.name === "Ketu") continue;
    const s = signOf(p.tropical);
    elementBalance[ELEMENTS[s % 4]!] = (elementBalance[ELEMENTS[s % 4]!] ?? 0) + 1;
    modalityBalance[MODALITIES[s % 3]!] = (modalityBalance[MODALITIES[s % 3]!] ?? 0) + 1;
  }

  const d1: Record<string, number> = {};
  const d9: Record<string, number> = {};
  const d10: Record<string, number> = {};
  for (const p of planets) {
    d1[p.name] = signOf(p.sidereal);
    d9[p.name] = navamsaSign(p.sidereal);
    d10[p.name] = dashamsaSign(p.sidereal);
  }

  const sun = planets.find((p) => p.name === "Sun")!;

  return {
    input: { ...input, utc: utc.toISOString() },
    ayanamsa: Number(ayan.toFixed(4)),
    julianDay: Number(julianDay(utc).toFixed(5)),
    ascendant: {
      tropical: Number(asc.toFixed(4)),
      sidereal: Number(ascSidereal.toFixed(4)),
      sign: SIGNS[signOf(asc)]!,
      siderealSign: SIGNS[rasiAsc]!,
      degree: Number((ascSidereal % 30).toFixed(2)),
    },
    midheaven: {
      tropical: Number(mc.toFixed(4)),
      sign: SIGNS[signOf(mc)]!,
      degree: Number((mc % 30).toFixed(2)),
    },
    houses: cusps.map((c, i) => ({
      cusp: i + 1,
      tropical: Number(c.toFixed(4)),
      sign: SIGNS[signOf(c)]!,
      degree: Number((c % 30).toFixed(2)),
    })),
    planets,
    aspects: computeAspects(planets),
    moonNakshatra: { name: moonNak.name, pada: moonNak.pada, lord: moonNak.lord },
    divisional: {
      d1, d9, d10,
      d1Asc: rasiAsc,
      d9Asc: navamsaSign(ascSidereal),
      d10Asc: dashamsaSign(ascSidereal),
    },
    dasha,
    currentDasha: {
      maha: maha.lord,
      antar: antar?.lord ?? maha.lord,
      until: antar?.end ?? maha.end,
    },
    transits,
    summary: {
      sunSign: sun.tropicalSign,
      moonSign: moon.tropicalSign,
      ascSign: SIGNS[signOf(asc)]!,
      vedicSunSign: sun.siderealSign,
      vedicMoonSign: moon.siderealSign,
      vedicAscSign: SIGNS[rasiAsc]!,
      elementBalance,
      modalityBalance,
    },
  };
}

/* ------------------------------------------------------------ geocoding */

export async function geocodePlace(place: string): Promise<{
  lat: number; lon: number; tz: string; label: string;
}> {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(place)}&count=1&language=en&format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Geocoding failed (${res.status})`);
  const json = (await res.json()) as {
    results?: { latitude: number; longitude: number; timezone: string; name: string; country?: string; admin1?: string }[];
  };
  const hit = json.results?.[0];
  if (!hit) throw new Error(`Could not find a place called "${place}"`);
  return {
    lat: hit.latitude,
    lon: hit.longitude,
    tz: hit.timezone,
    label: [hit.name, hit.admin1, hit.country].filter(Boolean).join(", "),
  };
}
