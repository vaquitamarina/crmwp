// The locale numbers and money are written in. The app language is fixed at
// build time (NEXT_PUBLIC_APP_LOCALE); formatting with the runtime default
// instead showed "R$2,500" in a Portuguese build and could differ between
// server and browser (hydration mismatch). Unset means Spanish, like the rest of the app.
const BY_APP_LOCALE: Record<string, string> = {
  pt: "pt-BR",
  en: "en-US",
  es: "es-419", // plain "es" is Spain: "6750 US$" instead of "USD 6,750"
  ko: "ko-KR",
};

export const APP_FORMAT_LOCALE: string =
  BY_APP_LOCALE[process.env.NEXT_PUBLIC_APP_LOCALE ?? ""] ?? BY_APP_LOCALE.es;
