
export type StoreName = 'IKEA' | 'JYSK' | 'Pepco / Общи' | 'Pepco / Техника';
export type CatalogKind = 'box' | 'divider' | 'bin' | 'bag' | 'hanger';

export interface CatalogItem {
  id: string;
  series: string;
  name: string;
  store: StoreName;
  kind: CatalogKind;
  /** В × Ш × Д в см. За пликове и закачалки са 0 (няма обем). */
  h: number;
  w: number;
  d: number;
  note?: string;
}

function box(series: string, store: StoreName, kind: CatalogKind, h: number, w: number, d: number, note?: string): CatalogItem {
  return {
    id: series.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + h + 'x' + w + 'x' + d,
    series,
    name: series + ' ' + h + '×' + w + '×' + d + ' см',
    store,
    kind,
    h,
    w,
    d,
    note,
  };
}

export const ORGANIZER_CATALOG: CatalogItem[] = [
  box('IKEA SKUBB', 'IKEA', 'box', 13, 14, 14, 'Текстилна кутия'),
  box('IKEA SKUBB', 'IKEA', 'box', 13, 28, 14, 'Текстилна кутия'),
  box('IKEA SKUBB', 'IKEA', 'box', 13, 28, 28, 'Текстилна кутия'),
  box('IKEA NOJIG', 'IKEA', 'divider', 5, 10, 10, 'Плосък разделител'),
  box('IKEA NOJIG', 'IKEA', 'divider', 5, 10, 20, 'Плосък разделител'),
  box('IKEA NOJIG', 'IKEA', 'divider', 5, 15, 20, 'Плосък разделител'),
  box('IKEA NOJIG', 'IKEA', 'divider', 5, 20, 25, 'Плосък разделител'),
  box('Разделител пчелна пита', 'Pepco / Общи', 'divider', 10, 32, 32, 'Текстилен разделител за чекмедже'),
  box('IKEA KUGGIS', 'IKEA', 'box', 8, 18, 26, 'Кутия с капак'),
  box('IKEA KUGGIS', 'IKEA', 'box', 15, 18, 26, 'Кутия с капак'),
  box('IKEA KUGGIS', 'IKEA', 'box', 15, 26, 35, 'Кутия с капак'),
  box('IKEA KUGGIS', 'IKEA', 'box', 21, 26, 35, 'Кутия с капак'),
  box('IKEA SAMLA', 'IKEA', 'box', 14, 28, 19, 'Прозрачна кутия'),
  box('IKEA SAMLA', 'IKEA', 'box', 14, 39, 28, 'Прозрачна кутия'),
  box('IKEA SAMLA', 'IKEA', 'box', 28, 39, 28, 'Прозрачна кутия'),
  box('IKEA DRÖNA', 'IKEA', 'box', 33, 33, 38, 'Текстилна кутия'),
  box('IKEA DRÖNA', 'IKEA', 'box', 25, 25, 25, 'Текстилна кутия'),
  box('IKEA VARIERA', 'IKEA', 'box', 16, 32, 13, 'Вложка за рафт'),
  box('IKEA VARIERA', 'IKEA', 'box', 16, 32, 28, 'Вложка за рафт'),
  box('Херметична кутия за котешка храна', 'Pepco / Общи', 'bin', 45, 25, 40, 'Херметичен контейнер'),
  {
    id: 'vacuum-70x100',
    series: 'Вакуумни пликове',
    name: 'Вакуумен плик 70×100 см',
    store: 'JYSK',
    kind: 'bag',
    h: 0,
    w: 70,
    d: 100,
  },
  {
    id: 'vacuum-50x70',
    series: 'Вакуумни пликове',
    name: 'Вакуумен плик 50×70 см',
    store: 'JYSK',
    kind: 'bag',
    h: 0,
    w: 50,
    d: 70,
  },
  {
    id: 'slim-hanger',
    series: 'Тънки закачалки',
    name: 'Тънки закачалки (дебелина 0.5 см)',
    store: 'Pepco / Общи',
    kind: 'hanger',
    h: 0,
    w: 0,
    d: 0,
    note: 'Дебелина 0.5 см',
  },
];

export type LightType = 'pir' | 'door' | 'bias' | 'warm';

export interface LightingItem {
  id: string;
  name: string;
  type: LightType;
  kelvin: 2700 | 4000;
  lengthCm?: number;
  store: StoreName;
  note: string;
}

export const LIGHTING_CATALOG: LightingItem[] = [
  { id: 'pir-20', name: 'Магнитна USB-C LED лента с PIR сензор, 20 см', type: 'pir', kelvin: 4000, lengthCm: 20, store: 'Pepco / Техника', note: 'Светва при движение' },
  { id: 'pir-30', name: 'Магнитна USB-C LED лента с PIR сензор, 30 см', type: 'pir', kelvin: 4000, lengthCm: 30, store: 'Pepco / Техника', note: 'Светва при движение' },
  { id: 'pir-40', name: 'Магнитна USB-C LED лента с PIR сензор, 40 см', type: 'pir', kelvin: 4000, lengthCm: 40, store: 'Pepco / Техника', note: 'Светва при движение' },
  { id: 'pir-60', name: 'Магнитна USB-C LED лента с PIR сензор, 60 см', type: 'pir', kelvin: 4000, lengthCm: 60, store: 'Pepco / Техника', note: 'Светва при движение' },
  { id: 'door-puck', name: 'Магнитна LED шайба с контактен датчик за врата', type: 'door', kelvin: 4000, store: 'Pepco / Техника', note: 'Светва при отваряне на вратата или капака' },
  { id: 'tv-bias', name: 'USB LED лента зад ТВ', type: 'bias', kelvin: 4000, store: 'Pepco / Техника', note: 'Задна подсветка на телевизора' },
  { id: 'warm-strip', name: 'Топла димируема LED лента', type: 'warm', kelvin: 2700, store: 'Pepco / Техника', note: 'Нощна навигация, меко осветление' },
];