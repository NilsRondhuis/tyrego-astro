/**
 * Site languages. Ukrainian is primary and lives at the root (/), Russian under /ru/.
 * To add a language: add it here, to the ui.ts dictionary and to the Astro config (i18n.locales).
 */
export const LANGS = ['uk', 'ru'] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = 'uk';

export const LANG_META: Record<
  Lang,
  { /** html lang */ html: string; /** hreflang */ hreflang: string; ogLocale: string; /** label in the switcher */ short: string; /** full name in the language itself */ native: string }
> = {
  uk: { html: 'uk', hreflang: 'uk-UA', ogLocale: 'uk_UA', short: 'UA', native: 'Українська' },
  ru: { html: 'ru', hreflang: 'ru-UA', ogLocale: 'ru_UA', short: 'RU', native: 'Русский' },
};

/** Page path in the given language: localePath('ru', '/') → '/ru/'. */
export const localePath = (lang: Lang, path = '/'): string => {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return lang === DEFAULT_LANG ? clean : `/${lang}${clean}`;
};

export const isLang = (v: unknown): v is Lang => LANGS.includes(v as Lang);
