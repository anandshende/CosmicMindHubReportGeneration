/**
 * Output languages supported by the report API.
 * Client-safe: imported by the API docs, the tester UI and the renderers.
 */

export interface ReportLanguage {
  id: string;
  /** English name */
  label: string;
  /** Name in the language itself */
  native: string;
  /** BCP-47 tag for the HTML `lang` attribute */
  tag: string;
  /** Script family — drives PDF font embedding and web font choice */
  script: "latin" | "devanagari" | "gujarati" | "tamil" | "telugu" | "malayalam" | "kannada";
  /** Google Fonts family used for the HTML render */
  webFont: string;
}

export const REPORT_LANGUAGES: ReportLanguage[] = [
  { id: "en", label: "English", native: "English", tag: "en", script: "latin", webFont: "" },
  { id: "hi", label: "Hindi", native: "हिन्दी", tag: "hi", script: "devanagari", webFont: "Noto Sans Devanagari" },
  { id: "mr", label: "Marathi", native: "मराठी", tag: "mr", script: "devanagari", webFont: "Noto Sans Devanagari" },
  { id: "gu", label: "Gujarati", native: "ગુજરાતી", tag: "gu", script: "gujarati", webFont: "Noto Sans Gujarati" },
  { id: "ta", label: "Tamil", native: "தமிழ்", tag: "ta", script: "tamil", webFont: "Noto Sans Tamil" },
  { id: "te", label: "Telugu", native: "తెలుగు", tag: "te", script: "telugu", webFont: "Noto Sans Telugu" },
  { id: "ml", label: "Malayalam", native: "മലയാളം", tag: "ml", script: "malayalam", webFont: "Noto Sans Malayalam" },
  { id: "kn", label: "Kannada", native: "ಕನ್ನಡ", tag: "kn", script: "kannada", webFont: "Noto Sans Kannada" },
];

export const DEFAULT_LANGUAGE_ID = "en";

export const LANGUAGE_IDS = REPORT_LANGUAGES.map((l) => l.id) as [string, ...string[]];

export function getLanguage(id?: string): ReportLanguage {
  return REPORT_LANGUAGES.find((l) => l.id === (id ?? "").toLowerCase()) ?? REPORT_LANGUAGES[0]!;
}

/** TTF sources used to embed Indic scripts into the PDF (pdf-lib + fontkit). */
export const SCRIPT_FONTS: Record<
  Exclude<ReportLanguage["script"], "latin">,
  { regular: string; bold: string }
> = {
  devanagari: {
    regular: "https://cdn.jsdelivr.net/npm/@expo-google-fonts/noto-sans-devanagari/400Regular/NotoSansDevanagari_400Regular.ttf",
    bold: "https://cdn.jsdelivr.net/npm/@expo-google-fonts/noto-sans-devanagari/700Bold/NotoSansDevanagari_700Bold.ttf",
  },
  gujarati: {
    regular: "https://cdn.jsdelivr.net/npm/@expo-google-fonts/noto-sans-gujarati/400Regular/NotoSansGujarati_400Regular.ttf",
    bold: "https://cdn.jsdelivr.net/npm/@expo-google-fonts/noto-sans-gujarati/700Bold/NotoSansGujarati_700Bold.ttf",
  },
  tamil: {
    regular: "https://cdn.jsdelivr.net/npm/@expo-google-fonts/noto-sans-tamil/400Regular/NotoSansTamil_400Regular.ttf",
    bold: "https://cdn.jsdelivr.net/npm/@expo-google-fonts/noto-sans-tamil/700Bold/NotoSansTamil_700Bold.ttf",
  },
  telugu: {
    regular: "https://cdn.jsdelivr.net/npm/@expo-google-fonts/noto-sans-telugu/400Regular/NotoSansTelugu_400Regular.ttf",
    bold: "https://cdn.jsdelivr.net/npm/@expo-google-fonts/noto-sans-telugu/700Bold/NotoSansTelugu_700Bold.ttf",
  },
  malayalam: {
    regular: "https://cdn.jsdelivr.net/npm/@expo-google-fonts/noto-sans-malayalam/400Regular/NotoSansMalayalam_400Regular.ttf",
    bold: "https://cdn.jsdelivr.net/npm/@expo-google-fonts/noto-sans-malayalam/700Bold/NotoSansMalayalam_700Bold.ttf",
  },
  kannada: {
    regular: "https://cdn.jsdelivr.net/npm/@expo-google-fonts/noto-sans-kannada/400Regular/NotoSansKannada_400Regular.ttf",
    bold: "https://cdn.jsdelivr.net/npm/@expo-google-fonts/noto-sans-kannada/700Bold/NotoSansKannada_700Bold.ttf",
  },
};
