import { SITE, SEO, isPlaceholder, telegramUrl, telegramBotUrl, areaText } from './site';
import { getPrices, type PriceRow } from './prices';
import { faq } from './faq';
import { geoShapePolygon } from './service-area';
import { LANGS, LANG_META, localePath, type Lang } from '../i18n/config';
import { t } from '../i18n/ui';

const abs = (path: string) => new URL(path, SITE.url).toString();

/** JSON-LD texts that do not appear verbatim on the page. */
const S = {
  uk: {
    payment: 'Готівка, банківська картка',
    zone: 'Зона виїзду по Києву і Київській області',
    slogan: 'Приїдемо та допоможемо поїхати далі',
    arrival: (min: number, max: number) =>
      `Майстер приїжджає за ${min}–${max} хвилин. Орієнтовну ціну називаємо по телефону, точну після огляду і до початку робіт.`,
    catalog: 'Послуги та ціни',
    tireService: 'Виїзний шиномонтаж',
    howTo: 'Як викликати виїзний шиномонтаж',
  },
  ru: {
    payment: 'Наличные, банковская карта',
    zone: 'Зона выезда по Киеву и Киевской области',
    slogan: 'Приедем и поможем ехать дальше',
    arrival: (min: number, max: number) =>
      `Мастер приезжает за ${min}–${max} минут. Ориентировочную цену называем по телефону, точную после осмотра и до начала работ.`,
    catalog: 'Услуги и цены',
    tireService: 'Выездной шиномонтаж',
    howTo: 'Как вызвать выездной шиномонтаж',
  },
} satisfies Record<Lang, unknown>;

/** Offer for a price row; rows without a price become a Service without a price. */
const rowOffer = (row: PriceRow, category: string) => {
  const service = { '@type': 'Service', name: row.label, category, ...(row.note ? { description: row.note } : {}) };
  if (row.value == null) return { '@type': 'Offer', itemOffered: service };
  return {
    '@type': 'Offer',
    itemOffered: service,
    priceCurrency: 'UAH',
    ...(row.from
      ? { priceSpecification: { '@type': 'PriceSpecification', minPrice: row.value, priceCurrency: 'UAH' } }
      : { price: row.value }),
  };
};

const allDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export function buildSchema(opts: { ogImage: string; pageUrl: string; lang: Lang }) {
  const { lang } = opts;
  const s = S[lang];
  const ui = t(lang);
  const seo = SEO[lang];
  const { roadside, trip, extras, tireTabs } = getPrices(lang);
  const inLanguage = LANG_META[lang].hreflang;
  const allLangs = LANGS.map((l) => LANG_META[l].html);

  const businessId = abs('/#business');
  const sameAs = [
    !isPlaceholder(SITE.telegram) ? telegramUrl : null,
    !isPlaceholder(SITE.telegramBot) ? telegramBotUrl : null,
    SITE.googleMapsUrl || null,
  ].filter(Boolean);

  /** Tyre fitting tables get one Offer per table with a price range. */
  const tireOffers = tireTabs.flatMap((tab) =>
    tab.tables.map((table) => {
      const nums = table.rows.flatMap((r) => r.cells).filter((c): c is number => c != null);
      const what =
        table.title === tab.fullName
          ? table.title.toLowerCase()
          : `${table.title.toLowerCase()} (${tab.fullName.toLowerCase()})`;
      return {
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: `${s.tireService}, ${what}`,
          category: ui.prices.tire,
          description: `${table.rows[0].radius}–${table.rows.at(-1)!.radius}. ${table.columns.join(', ')}.`,
        },
        priceSpecification: {
          '@type': 'PriceSpecification',
          minPrice: Math.min(...nums),
          maxPrice: Math.max(...nums),
          priceCurrency: 'UAH',
        },
      };
    }),
  );

  const business = {
    '@type': ['AutoRepair', 'EmergencyService'],
    '@id': businessId,
    name: SITE.name,
    description: seo.description,
    url: abs(localePath(lang, '/')),
    telephone: SITE.phone.e164,
    image: opts.ogImage,
    priceRange: '₴₴',
    currenciesAccepted: 'UAH',
    paymentAccepted: s.payment,
    knowsLanguage: allLangs,
    address: {
      '@type': 'PostalAddress',
      addressLocality: SITE.city[lang],
      addressRegion: SITE.region[lang],
      addressCountry: SITE.countryCode,
    },
    geo: { '@type': 'GeoCoordinates', latitude: SITE.geo.lat, longitude: SITE.geo.lng },
    areaServed: [
      { '@type': 'Place', name: s.zone, geo: { '@type': 'GeoShape', polygon: geoShapePolygon } },
      { '@type': 'City', name: SITE.city[lang] },
      { '@type': 'AdministrativeArea', name: SITE.region[lang] },
      ...SITE.areaCities[lang].map((name) => ({ '@type': 'City', name })),
    ],
    openingHoursSpecification: { '@type': 'OpeningHoursSpecification', dayOfWeek: allDays, opens: '00:00', closes: '23:59' },
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: SITE.phone.e164,
      contactType: 'customer service',
      availableLanguage: allLangs,
      hoursAvailable: { '@type': 'OpeningHoursSpecification', dayOfWeek: allDays, opens: '00:00', closes: '23:59' },
    },
    slogan: s.slogan,
    disambiguatingDescription: `${areaText(lang)} ${s.arrival(SITE.arrival.min, SITE.arrival.max)}`,
    ...(sameAs.length ? { sameAs } : {}),
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: s.catalog,
      itemListElement: [
        { '@type': 'OfferCatalog', name: roadside.title, itemListElement: roadside.rows.map((r) => rowOffer(r, roadside.title)) },
        { '@type': 'OfferCatalog', name: ui.prices.tire, itemListElement: tireOffers },
        { '@type': 'OfferCatalog', name: trip.title, itemListElement: trip.rows.map((r) => rowOffer(r, trip.title)) },
        { '@type': 'OfferCatalog', name: extras.title, itemListElement: extras.rows.map((r) => rowOffer(r, extras.title)) },
      ],
    },
  };

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': abs('/#website'),
        url: abs('/'),
        name: SITE.name,
        inLanguage: LANGS.map((l) => LANG_META[l].hreflang),
        publisher: { '@id': businessId },
      },
      {
        '@type': 'WebPage',
        '@id': `${opts.pageUrl}#webpage`,
        url: opts.pageUrl,
        name: seo.title,
        description: seo.description,
        inLanguage,
        isPartOf: { '@id': abs('/#website') },
        about: { '@id': businessId },
        primaryImageOfPage: { '@type': 'ImageObject', url: opts.ogImage },
        dateModified: new Date().toISOString().slice(0, 10),
      },
      business,
      {
        '@type': 'FAQPage',
        '@id': `${opts.pageUrl}#faq`,
        inLanguage,
        mainEntity: faq[lang].map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a },
        })),
      },
      {
        '@type': 'HowTo',
        '@id': `${opts.pageUrl}#howto`,
        inLanguage,
        name: s.howTo,
        step: ui.how.steps.map(([name, text], i) => ({
          '@type': 'HowToStep',
          position: i + 1,
          name: name.replace(/\.$/, ''),
          text,
        })),
      },
    ],
  };
}
