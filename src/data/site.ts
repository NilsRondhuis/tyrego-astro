import type { Lang } from '../i18n/config';

/**
 * Single source of business data.
 * Used by the page markup, meta tags, JSON-LD, sitemap, robots.txt, llms.txt.
 *
 * Values in square brackets are mockup placeholders. Replace them before publishing
 * (`npm run build` prints a warning in the console if any remain).
 */
export const SITE = {
  /** Full site domain with https://, no trailing slash. Needed for canonical, sitemap, Open Graph. */
  url: 'https://tyrego.kyiv.ua',

  /** Brand name (header, footer, title, JSON-LD). */
  name: 'TyreGo',

  /** Phone number: display form and international format for tel: */
  phone: {
    display: '093 503 99 99',
    e164: '+380935039999',
  },

  /** Telegram for talking to a person, WITHOUT @. "Telegram" buttons in the header, hero, footer, sticky bar. */
  telegram: 'tyre_go',

  /** Telegram bot for emergency calls, WITHOUT @. "Add the bot" button and QR code in the bot block. */
  telegramBot: 'tyrego_service_bot',

  /** Google Tag Manager (container). An empty string disables the tag. Google Analytics is set up inside GTM. */
  gtmId: 'GTM-NMQMXH6W',

  /** Contact email (currently shown in the privacy policy). */
  email: 'tyrego24@gmail.com',

  /** Viber number in international format. */
  viber: '+380935039999',

  /** Where lead forms are sent. Defaults to public/send.php (PHP hosting). */
  formEndpoint: '/send.php',

  /** Optional: link to the Google Maps listing (added to JSON-LD sameAs). */
  googleMapsUrl: 'https://maps.google.com/?cid=3656441761120625510',

  /** Geography (names in both languages). */
  city: { uk: 'Київ', ru: 'Киев' },
  region: { uk: 'Київська область', ru: 'Киевская область' },
  countryCode: 'UA',
  /** Approximate centre of the service area (for geo meta and JSON-LD). */
  geo: { lat: 50.4501, lng: 30.5234 },
  areaCities: {
    uk: ['Бровари', 'Бориспіль', 'Ірпінь', 'Буча', 'Вишневе', 'Обухів'],
    ru: ['Бровары', 'Борисполь', 'Ирпень', 'Буча', 'Вишнёвое', 'Обухов'],
  },

  /** Technician arrival time, min. */
  arrival: { min: 20, max: 60 },

  /** Browser theme colour (address bar on mobile). */
  themeColor: '#10100E',
} as const;

/** Whether a value is a mockup placeholder, e.g. "[Назва]". */
export const isPlaceholder = (value: string | null | undefined): boolean =>
  !value || /^\[.*\]$/.test(value.trim());

export const telegramUrl = `https://t.me/${SITE.telegram}`;
export const telegramBotUrl = `https://t.me/${SITE.telegramBot}`;
export const viberUrl = `viber://chat?number=${encodeURIComponent(SITE.viber)}`;
export const telUrl = `tel:${SITE.phone.e164}`;

/** Full service area list as one line (for texts). */
export const areaText = (lang: Lang): string =>
  lang === 'ru'
    ? `Работаем по всему Киеву, на левом и правом берегу, а также в Киевской области. ${SITE.areaCities.ru.join(', ')} и трассы вокруг города.`
    : `Працюємо по всьому Києву, на лівому і правому березі, а також у Київській області. ${SITE.areaCities.uk.join(', ')} і траси навколо міста.`;

export const SEO: Record<Lang, { title: string; description: string; ogImageAlt: string }> = {
  uk: {
    title: `Виїзний і мобільний шиномонтаж у Києві 24/7 | ${SITE.name}`,
    description:
      'Виїзний і мобільний шиномонтаж у Києві та області цілодобово. Ремонт проколу на місці, прикурити авто, пальне. Майстер за 20-60 хвилин.',
    ogImageAlt: 'Білий бус виїзного шиномонтажу Renault Master',
  },
  ru: {
    title: `Выездной и мобильный шиномонтаж в Киеве 24/7 | ${SITE.name}`,
    description:
      'Выездной и мобильный шиномонтаж в Киеве и области круглосуточно. Ремонт прокола на месте, прикурить авто, топливо. Мастер за 20-60 минут.',
    ogImageAlt: 'Белый бус выездного шиномонтажа Renault Master',
  },
};
