/**
 * Price list. Change prices here and they update automatically on both language pages,
 * in JSON-LD (OfferCatalog) and in llms.txt / llms-full.txt.
 *
 * Numbers are shared between languages, labels are given as a { uk, ru } pair.
 * value: null  → "[ціна]" placeholder (the build will warn).
 * value: null + negotiable: true → "за домовленістю / по договорённости".
 */
import type { Lang } from '../i18n/config';

type T = { uk: string; ru: string };

export interface PriceRow {
  label: string;
  value: number | null;
  /** Show "from" before the price. */
  from?: boolean;
  /** Text instead of a price (e.g. "free call-out"). */
  text?: string;
  /** Small caption under the price. */
  note?: string;
}

export interface PriceGroup {
  id: string;
  title: string;
  icon: 'alert' | 'pin' | 'plus';
  headLabel: string;
  rows: PriceRow[];
}

export const PRICE_PLACEHOLDER = '[ціна]';

const W = {
  from: { uk: 'від', ru: 'от' },
  uah: { uk: 'грн', ru: 'грн' },
  /** Price depends on the situation: quoted by phone or after inspection. */
  negotiable: { uk: 'за домовленістю', ru: 'по договорённости' },
  notDone: { uk: 'не виконуємо', ru: 'не выполняем' },
  price: { uk: 'Ціна', ru: 'Цена' },
} satisfies Record<string, T>;

/* ---------- Raw data: numbers + labels in both languages ---------- */

interface RawRow {
  label: T;
  value: number | null;
  from?: boolean;
  negotiable?: boolean;
  text?: T;
  note?: T;
}
interface RawGroup {
  id: string;
  title: T;
  icon: PriceGroup['icon'];
  headLabel: T;
  rows: RawRow[];
}

const rawRoadside: RawGroup = {
  id: 'roadside',
  title: { uk: 'Допомога на дорозі', ru: 'Помощь на дороге' },
  icon: 'alert',
  headLabel: { uk: 'Послуга', ru: 'Услуга' },
  rows: [
    { label: { uk: 'Прикурити авто', ru: 'Прикурить авто' }, value: 1800, note: { uk: 'разом із виїздом', ru: 'вместе с выездом' } },
    { label: { uk: 'Підвезти пальне', ru: 'Подвезти топливо' }, value: 1800, note: { uk: '+ вартість пального', ru: '+ стоимость топлива' } },
    {
      label: { uk: 'Ремонт проколу або порізу', ru: 'Ремонт прокола или пореза' },
      value: null,
      negotiable: true,
      note: { uk: 'назвемо після огляду', ru: 'назовём после осмотра' },
    },
    {
      label: { uk: 'Заміна на запасне колесо', ru: 'Замена на запасное колесо' },
      value: null,
      negotiable: true,
      note: { uk: 'назвемо по телефону', ru: 'назовём по телефону' },
    },
  ],
};

const rawTrip: RawGroup = {
  id: 'trip',
  title: { uk: 'Виїзд', ru: 'Выезд' },
  icon: 'pin',
  headLabel: { uk: 'Умова', ru: 'Условие' },
  rows: [
    { label: { uk: 'Виїзд по Києву', ru: 'Выезд по Киеву' }, value: 1000, note: { uk: 'додається до вартості робіт', ru: 'добавляется к стоимости работ' } },
    { label: { uk: 'За межами Києва', ru: 'За пределами Киева' }, value: 60, note: { uk: 'за км від знака «Київ»', ru: 'за км от знака «Киев»' } },
    {
      label: { uk: 'Від 3 авто на одній адресі', ru: 'От 3 авто по одному адресу' },
      value: 0,
      text: { uk: 'виїзд безкоштовний', ru: 'выезд бесплатный' },
    },
  ],
};

const rawExtras: RawGroup = {
  id: 'extras',
  title: { uk: 'Додаткові послуги', ru: 'Дополнительные услуги' },
  icon: 'plus',
  headLabel: { uk: 'Послуга', ru: 'Услуга' },
  rows: [
    { label: { uk: 'Додаткові вантажики', ru: 'Дополнительные грузики' }, value: 25, note: { uk: 'за стрічку', ru: 'за ленту' } },
    { label: { uk: 'Встановлення або заміна вентиля', ru: 'Установка или замена вентиля' }, value: 50, from: true },
    {
      label: { uk: 'Утилізація старих шин', ru: 'Утилизация старых шин' },
      value: null,
      negotiable: true,
      note: { uk: 'заберемо з собою', ru: 'заберём с собой' },
    },
  ],
};

const localizeGroup = (g: RawGroup, lang: Lang): PriceGroup => ({
  id: g.id,
  title: g.title[lang],
  icon: g.icon,
  headLabel: g.headLabel[lang],
  rows: g.rows.map((r) => ({
    label: r.label[lang],
    value: r.value,
    from: r.from,
    text: r.negotiable ? W.negotiable[lang] : r.text?.[lang],
    note: r.note?.[lang],
  })),
});

/* ---------- Mobile tyre fitting ---------- */

/** null in a cell → "not offered". */
export type Cell = number | null;

export interface TireTable {
  title: string;
  /** First column caption. */
  firstCol: string;
  columns: string[];
  rows: { radius: string; cells: Cell[]; from?: boolean }[];
}

export interface TireTab {
  id: 'car' | 'suv' | 'truck';
  label: string;
  /** Full name for SEO/LLM. */
  fullName: string;
  tables: TireTable[];
}

const C = {
  radius: { uk: 'Радіус', ru: 'Радиус' },
  std: { uk: 'Стандарт', ru: 'Стандарт' },
  low: { uk: 'Низький профіль', ru: 'Низкий профиль' },
  runflat: { uk: 'RunFlat', ru: 'RunFlat' },
  season: { uk: 'Сезонна заміна, 4 колеса', ru: 'Сезонная замена, 4 колеса' },
  complex: { uk: 'Комплексний шиномонтаж, 1 колесо', ru: 'Комплексный шиномонтаж, 1 колесо' },
  truckMount: { uk: 'Монтаж, 1 колесо', ru: 'Монтаж, 1 колесо' },
} satisfies Record<string, T>;

interface RawTireTable {
  title: T;
  columns: T[];
  rows: { radius: string | T; cells: Cell[]; from?: boolean }[];
}
interface RawTireTab {
  id: TireTab['id'];
  label: T;
  fullName: T;
  tables: RawTireTable[];
}

const rawTireTabs: RawTireTab[] = [
  {
    id: 'car',
    label: { uk: 'Легкові', ru: 'Легковые' },
    fullName: { uk: 'Легкові авто', ru: 'Легковые авто' },
    tables: [
      {
        title: C.season,
        columns: [C.std, C.low, C.runflat],
        rows: [
          { radius: 'R12-R14', cells: [1400, 1800, 2100] },
          { radius: 'R15', cells: [1500, 1900, 2200] },
          { radius: 'R16', cells: [1600, 2000, 2300] },
          { radius: 'R17', cells: [1700, 2100, 2400] },
          { radius: 'R18', cells: [1800, 2200, 2500] },
          { radius: 'R19', cells: [1900, 2300, null] },
          { radius: 'R20', cells: [2000, 2400, null] },
          { radius: 'R21', cells: [2100, 2500, null] },
          { radius: 'R22', cells: [2200, null, null] },
        ],
      },
      {
        title: C.complex,
        columns: [C.std, C.low],
        rows: [
          { radius: 'R12-R14', cells: [550, 650] },
          { radius: 'R15', cells: [570, 670] },
          { radius: 'R16', cells: [600, 700] },
          { radius: 'R17', cells: [630, 730] },
          { radius: 'R18', cells: [650, 750] },
          { radius: 'R19', cells: [700, 800] },
          { radius: 'R20', cells: [750, 850] },
          { radius: 'R21', cells: [800, 900] },
          { radius: 'R22', cells: [850, 950] },
        ],
      },
    ],
  },
  {
    id: 'suv',
    label: { uk: 'Кросовери', ru: 'Кроссоверы' },
    fullName: { uk: 'Кросовери та позашляховики', ru: 'Кроссоверы и внедорожники' },
    tables: [
      {
        title: C.season,
        columns: [C.std, C.low, C.runflat],
        rows: [
          { radius: 'R15', cells: [1600, 2000, 2100] },
          { radius: 'R16', cells: [1700, 2100, 2200] },
          { radius: 'R17', cells: [1800, 2200, 2300] },
          { radius: 'R18', cells: [1900, 2300, 2400] },
          { radius: 'R19', cells: [2000, 2400, 2500] },
          { radius: 'R20', cells: [2100, 2500, 2600] },
          { radius: 'R21', cells: [2200, 2600, 2700] },
          { radius: 'R22', cells: [2300, null, 2800] },
        ],
      },
      {
        title: C.complex,
        columns: [C.std, C.low],
        rows: [
          { radius: 'R15', cells: [650, 800] },
          { radius: 'R16', cells: [670, 850] },
          { radius: 'R17', cells: [700, 900] },
          { radius: 'R18', cells: [730, 950] },
          { radius: 'R19', cells: [750, 1000] },
          { radius: 'R20', cells: [800, 1050] },
          { radius: 'R21', cells: [850, 1100] },
          { radius: 'R22', cells: [900, 1200] },
        ],
      },
    ],
  },
  {
    id: 'truck',
    label: { uk: 'Вантажні', ru: 'Грузовые' },
    fullName: { uk: 'Вантажні авто', ru: 'Грузовые авто' },
    tables: [
      {
        title: { uk: 'Вантажні авто', ru: 'Грузовые авто' },
        columns: [C.truckMount],
        rows: [
          { radius: 'R16', cells: [800] },
          { radius: 'R17.5', cells: [960] },
          { radius: 'R19.5', cells: [800] },
          { radius: 'R20', cells: [800] },
          { radius: 'R22.5', cells: [800] },
          { radius: { uk: 'R24-R28 і більше', ru: 'R24-R28 и больше' }, cells: [1600], from: true },
        ],
      },
    ],
  },
];

const localizeTabs = (lang: Lang): TireTab[] =>
  rawTireTabs.map((tab) => ({
    id: tab.id,
    label: tab.label[lang],
    fullName: tab.fullName[lang],
    tables: tab.tables.map((t) => ({
      title: t.title[lang],
      firstCol: C.radius[lang],
      columns: t.columns.map((c) => c[lang]),
      rows: t.rows.map((r) => ({ ...r, radius: typeof r.radius === 'string' ? r.radius : r.radius[lang] })),
    })),
  }));

const tireNotes: T = {
  uk: 'Це ціни за роботу. Виїзд по Києву 1000 грн додається окремо.',
  ru: 'Это цены за работу. Выезд по Киеву 1000 грн добавляется отдельно.',
};

/** The whole price list in one language. */
export function getPrices(lang: Lang) {
  const formatPrice = (row: Pick<PriceRow, 'value' | 'from' | 'text'>): string => {
    if (row.text) return row.text;
    if (row.value == null) return PRICE_PLACEHOLDER;
    return `${row.from ? `${W.from[lang]} ` : ''}${row.value} ${W.uah[lang]}`;
  };
  const formatCell = (cell: Cell, from = false): string =>
    cell == null ? W.notDone[lang] : `${from ? `${W.from[lang]} ` : ''}${cell} ${W.uah[lang]}`;

  return {
    roadside: localizeGroup(rawRoadside, lang),
    trip: localizeGroup(rawTrip, lang),
    extras: localizeGroup(rawExtras, lang),
    tireTabs: localizeTabs(lang),
    tireNote: tireNotes[lang],
    priceLabel: W.price[lang],
    formatPrice,
    formatCell,
  };
}

export type Prices = ReturnType<typeof getPrices>;
