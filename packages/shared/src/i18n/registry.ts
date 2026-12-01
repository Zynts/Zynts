/**
 * Canonical locale registry — single source of truth for all supported locales.
 *
 * To add a new locale:
 * 1. Create the locale JSON file in ./locales/
 * 2. Import the messages and date-fns locale below
 * 3. Add one entry to LOCALE_REGISTRY
 *
 * Everything else (SUPPORTED_LANGUAGE_CODES, LANGUAGES, i18n resources,
 * date locale lookup) is derived automatically. No other file needs to change.
 */

import type { Locale } from "date-fns";

// Zynt.OS: só português (padrão) e espanhol. O en.json fica no repositório como
// texto-fonte das traduções, mas não aparece no app.

// ─── Translation resources ───────────────────────────────────────────────────
import ptBRMessages from "./locales/pt-BR.json";
import esMessages from "./locales/es.json";

// ─── date-fns locales ────────────────────────────────────────────────────────
import { ptBR as ptBRDateLocale } from "date-fns/locale/pt-BR";
import { es as esDateLocale } from "date-fns/locale/es";

// ─── Registry ────────────────────────────────────────────────────────────────

interface LocaleEntry {
  nativeName: string;
  messages: Record<string, string>;
  dateLocale: Locale;
}

export const LOCALE_REGISTRY = {
  "pt-BR": { nativeName: "Português (Brasil)", messages: ptBRMessages, dateLocale: ptBRDateLocale },
  es: { nativeName: "Español", messages: esMessages, dateLocale: esDateLocale },
} satisfies Record<string, LocaleEntry>;

export type LanguageCode = keyof typeof LOCALE_REGISTRY;

/** Zynt.OS: idioma padrão e de reserva. */
export const DEFAULT_LANGUAGE: LanguageCode = "pt-BR";
