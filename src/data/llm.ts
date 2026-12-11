/**
 * Generates llms.txt (short) and llms-full.txt (everything: prices, FAQ, contacts) in Markdown for each language.
 * uk → /llms.txt, /llms-full.txt; ru → /ru/llms.txt, /ru/llms-full.txt.
 * Standard: https://llmstxt.org — LLM crawlers and AI search (ChatGPT, Claude, Perplexity, Gemini)
 * read these files to answer correctly about the business and link to the site.
 */
import { SITE, SEO, areaText, isPlaceholder, telegramUrl, telegramBotUrl } from './site';
import { getPrices, type PriceGroup, type Prices } from './prices';
import { faq } from './faq';
import { LANGS, LANG_META, localePath, type Lang } from '../i18n/config';
import { t } from '../i18n/ui';

const url = (p = '/') => new URL(p, SITE.url).toString();

const L = {
  uk: {
    h1short: 'виїзний шиномонтаж у Києві 24/7',
    h1full: 'виїзний шиномонтаж і автодопомога у Києві 24/7',
    phone: 'Телефон цілодобово',
    bot: 'Telegram-бот для виклику майстра',
    site: 'Сайт',
    contacts: 'Контакти',
    keyPrices: 'Ключові ціни',
    docs: 'Документи',
    source: 'Джерело',
    updated: 'Оновлено',
    brief: 'Коротко',
    howTitle: 'Як викликати майстра',
    pricesTitle: 'Прайс',
    pricesLead: 'По телефону назвемо орієнтовну суму. Точну скаже майстер після огляду, а роботу почне лише з вашої згоди.',
    faqTitle: 'Часті питання',
    areaTitle: 'Зона виїзду',
    facts: [
      'Виїзний шиномонтаж і технічна допомога на дорозі (автодопомога).',
      'Працюємо цілодобово, 24/7, без вихідних.',
      `Майстер приїжджає за ${SITE.arrival.min}–${SITE.arrival.max} хвилин залежно від району і заторів.`,
      'Орієнтовну ціну називаємо по телефону, точну майстер називає після огляду і до початку робіт. Без згоди клієнта нічого не робимо.',
      'Оплата після роботи, готівкою або банківською карткою.',
      'У бусі Renault Master є шиномонтажний верстат, балансувальний стенд, компресор і домкрат. Колеса ремонтують і балансують на місці, без евакуатора і СТО.',
      'Автопарки перевзуваємо на базі клієнта. Від 3 авто на одній адресі виїзд безкоштовний.',
    ],
    key: (p: Prices) => [
      `Прикурити авто ${p.formatPrice(p.roadside.rows[0])} разом із виїздом`,
      `Підвезти пальне ${p.formatPrice(p.roadside.rows[1])} + вартість пального`,
      `Виїзд по Києву ${p.formatPrice(p.trip.rows[0])} (додається до вартості робіт), мінімальне замовлення ${p.formatPrice(p.trip.rows[1])}`,
      `За межами Києва ${p.formatPrice(p.trip.rows[2])} за км від знака «Київ»`,
      `Сезонна заміна 4 коліс на легковому авто від ${p.tireTabs[0].tables[0].rows[0].cells[0]} грн`,
    ],
    links: {
      home: ['Головна сторінка', 'з послугами, повним прайсом, порядком виклику майстра і FAQ'],
      full: ['Повна версія для LLM', 'з усім прайсом у таблицях і відповідями на часті питання'],
      prices: 'Прайс',
      faq: 'Часті питання',
      area: 'Зона виїзду',
      other: 'Версія російською мовою',
    },
  },
  ru: {
    h1short: 'выездной шиномонтаж в Киеве 24/7',
    h1full: 'выездной шиномонтаж и автопомощь в Киеве 24/7',
    phone: 'Телефон круглосуточно',
    bot: 'Telegram-бот для вызова мастера',
    site: 'Сайт',
    contacts: 'Контакты',
    keyPrices: 'Основные цены',
    docs: 'Документы',
    source: 'Источник',
    updated: 'Обновлено',
    brief: 'Кратко',
    howTitle: 'Как вызвать мастера',
    pricesTitle: 'Прайс',
    pricesLead: 'По телефону назовём ориентировочную сумму. Точную скажет мастер после осмотра, а работу начнёт только с вашего согласия.',
    faqTitle: 'Частые вопросы',
    areaTitle: 'Зона выезда',
    facts: [
      'Выездной шиномонтаж и техническая помощь на дороге (автопомощь).',
      'Работаем круглосуточно, 24/7, без выходных.',
      `Мастер приезжает за ${SITE.arrival.min}–${SITE.arrival.max} минут в зависимости от района и пробок.`,
      'Ориентировочную цену называем по телефону, точную мастер называет после осмотра и до начала работ. Без согласия клиента ничего не делаем.',
      'Оплата после работы, наличными или банковской картой.',
      'В бусе Renault Master есть шиномонтажный станок, балансировочный стенд, компрессор и домкрат. Колёса ремонтируют и балансируют на месте, без эвакуатора и СТО.',
      'Автопарки переобуваем на базе клиента. От 3 авто по одному адресу выезд бесплатный.',
    ],
    key: (p: Prices) => [
      `Прикурить авто ${p.formatPrice(p.roadside.rows[0])} вместе с выездом`,
      `Подвезти топливо ${p.formatPrice(p.roadside.rows[1])} + стоимость топлива`,
      `Выезд по Киеву ${p.formatPrice(p.trip.rows[0])} (добавляется к стоимости работ), минимальный заказ ${p.formatPrice(p.trip.rows[1])}`,
      `За пределами Киева ${p.formatPrice(p.trip.rows[2])} за км от знака «Киев»`,
      `Сезонная замена 4 колёс на легковом авто от ${p.tireTabs[0].tables[0].rows[0].cells[0]} грн`,
    ],
    links: {
      home: ['Главная страница', 'с услугами, полным прайсом, порядком вызова мастера и FAQ'],
      full: ['Полная версия для LLM', 'со всем прайсом в таблицах и ответами на частые вопросы'],
      prices: 'Прайс',
      faq: 'Частые вопросы',
      area: 'Зона выезда',
      other: 'Версия на украинском языке',
    },
  },
} satisfies Record<Lang, unknown>;

const contacts = (lang: Lang) =>
  [
    `- ${L[lang].phone} ${SITE.phone.display} (${SITE.phone.e164})`,
    !isPlaceholder(SITE.telegram) ? `- Telegram ${telegramUrl}` : null,
    !isPlaceholder(SITE.telegramBot) ? `- ${L[lang].bot} ${telegramBotUrl}` : null,
    `- Viber ${SITE.viber}`,
    `- ${L[lang].site} ${url(localePath(lang, '/'))}`,
  ]
    .filter(Boolean)
    .join('\n');

const groupMd = (g: PriceGroup, p: Prices) =>
  `### ${g.title}\n\n| ${g.headLabel} | ${p.priceLabel} |\n|---|---|\n` +
  g.rows.map((r) => `| ${r.label} | ${p.formatPrice(r)}${r.note ? ` (${r.note})` : ''} |`).join('\n');

const tiresMd = (p: Prices) =>
  p.tireTabs
    .map((tab) =>
      tab.tables
        .map(
          (tb) =>
            `#### ${tab.fullName}, ${tb.title.toLowerCase()}\n\n| ${tb.firstCol} | ${tb.columns.join(' | ')} |\n|${'---|'.repeat(tb.columns.length + 1)}\n` +
            tb.rows.map((r) => `| ${r.radius} | ${r.cells.map((c) => p.formatCell(c, r.from)).join(' | ')} |`).join('\n'),
        )
        .join('\n\n'),
    )
    .join('\n\n');

const facts = (lang: Lang) => {
  const [first, ...rest] = L[lang].facts;
  return [first, areaText(lang), ...rest].map((f) => `- ${f}`).join('\n');
};

const otherLang = (lang: Lang) => LANGS.find((l) => l !== lang)!;

export function llmsTxt(lang: Lang): string {
  const l = L[lang];
  const p = getPrices(lang);
  const home = localePath(lang, '/');
  const other = otherLang(lang);
  return `# ${SITE.name}, ${l.h1short}

> ${SEO[lang].description}

${facts(lang)}

## ${l.contacts}

${contacts(lang)}

## ${l.keyPrices}

${l.key(p).map((k) => `- ${k}`).join('\n')}

## ${l.docs}

- [${l.links.home[0]}](${url(home)}) ${l.links.home[1]}
- [${l.links.full[0]}](${url(localePath(lang, '/llms-full.txt'))}) ${l.links.full[1]}
- [${l.links.prices}](${url(`${home}#prices`)})
- [${l.links.faq}](${url(`${home}#faq`)})
- [${l.links.area}](${url(`${home}#area`)})
- [${l.links.other}](${url(localePath(other, '/llms.txt'))}) (${LANG_META[other].native})
`;
}

export function llmsFullTxt(lang: Lang): string {
  const l = L[lang];
  const ui = t(lang);
  const p = getPrices(lang);
  return `# ${SITE.name}, ${l.h1full}

> ${SEO[lang].description}

${l.source} ${url(localePath(lang, '/'))}
${l.updated} ${new Date().toISOString().slice(0, 10)}

## ${l.brief}

${facts(lang)}

## ${l.contacts}

${contacts(lang)}

## ${l.howTitle}

${ui.how.steps.map(([title, text], i) => `${i + 1}. ${title} ${text}`).join('\n')}

## ${l.pricesTitle}

${l.pricesLead}

${groupMd(p.roadside, p)}

### ${ui.prices.tire}

${p.tireNote}

${tiresMd(p)}

${groupMd(p.trip, p)}

${groupMd(p.extras, p)}

## ${l.faqTitle}

${faq[lang].map((f) => `### ${f.q}\n\n${f.a}`).join('\n\n')}

## ${l.areaTitle}

${areaText(lang)}
`;
}
