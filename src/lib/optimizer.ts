

import { ORGANIZER_CATALOG, type CatalogItem } from '../data/catalog';
import type { Room } from '../types';

export interface Dims {
  h: number;
  w: number;
  d: number;
}

/** 10% хлабина за ръце, закачалки и неравности. */
export const CLEARANCE = 0.1;
const EPS = 1e-9;

/** True only when all three sides are finite, positive numbers. */
export function isValidDims(s: Dims | null | undefined): s is Dims {
  return !!s && Number.isFinite(s.h) && Number.isFinite(s.w) && Number.isFinite(s.d) && s.h > 0 && s.w > 0 && s.d > 0;
}

/** Parses a user-typed number ("12,5" or "12.5"). Returns null for empty, NaN, zero or negative input. */
export function parsePositive(s: string): number | null {
  const n = Number((s || '').replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? n : null;
}

/** Builds Dims from three typed fields, or null when any is not a positive number. */
export function dimsFromInputs(v: { h: string; w: string; d: string }): Dims | null {
  const h = parsePositive(v.h);
  const w = parsePositive(v.w);
  const d = parsePositive(v.d);
  return h && w && d ? { h, w, d } : null;
}

export function parseDims(s: string): Dims | null {
  const cleaned = (s || '').replace(/(\d),(\d)/g, '$1.$2');
  const m = cleaned.match(/\d+(?:\.\d+)?/g);
  if (!m || m.length < 3) return null;
  const [h, w, d] = m.slice(0, 3).map(Number);
  const dims = { h, w, d };
  return isValidDims(dims) ? dims : null;
}

/** Външни габарити са записани като Ш × Д × В. */
export function parseOuter(s: string | undefined): { w: number; d: number; h: number } | null {
  const p = parseDims(s || '');
  if (!p) return null;
  return { w: p.h, d: p.w, h: p.d };
}

export function grossLiters(s: Dims): number {
  if (!isValidDims(s)) return 0;
  return (s.h * s.w * s.d) / 1000;
}

export function netLiters(s: Dims): number {
  return grossLiters(s) * (1 - CLEARANCE);
}

export function fmt(n: number): string {
  if (!Number.isFinite(n)) return '0';
  const rounded = Math.round(n * 10) / 10;
  return (Object.is(rounded, -0) ? 0 : rounded).toString().replace('.', ',');
}

export interface VolumeStat {
  label: string;
  value: string;
  unit: string;
}

/** The three metric cards shown above the fit results. */
export function volumeStats(space: Dims): VolumeStat[] {
  return [
    { label: 'Размери В × Ш × Д', value: fmt(space.h) + ' × ' + fmt(space.w) + ' × ' + fmt(space.d), unit: 'см' },
    { label: 'Общ обем', value: fmt(grossLiters(space)), unit: 'л' },
    { label: 'Нетен обем (−' + Math.round(CLEARANCE * 100) + '% хлабина)', value: fmt(netLiters(space)), unit: 'л' },
  ];
}

/** True when the boxes use more of the space than the clearance allows. */
export function isOverFilled(usedPct: number): boolean {
  return Number.isFinite(usedPct) && usedPct > (1 - CLEARANCE) * 100;
}

export interface FitResult {
  cols: number;
  rows: number;
  layers: number;
  count: number;
  rotated: boolean;
  /** Колко кутии по ширина (Ш) и по дълбочина (Д) са реално подредени, след въртене */
  boxW: number;
  boxD: number;
  leftW: number;
  leftD: number;
  leftH: number;
  usedPct: number;
}

function emptyFit(space: Dims, box: Dims, rotated: boolean): FitResult {
  const safe = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);
  return {
    cols: 0,
    rows: 0,
    layers: 0,
    count: 0,
    rotated,
    boxW: safe(rotated ? box.d : box.w),
    boxD: safe(rotated ? box.w : box.d),
    leftW: safe(space.w),
    leftD: safe(space.d),
    leftH: safe(space.h),
    usedPct: 0,
  };
}

function fitOne(space: Dims, box: Dims, rotated: boolean): FitResult {
  if (!isValidDims(space) || !isValidDims(box)) return emptyFit(space, box, rotated);
  const bw = rotated ? box.d : box.w;
  const bd = rotated ? box.w : box.d;
  const cols = Math.max(0, Math.floor(space.w / bw + EPS));
  const rows = Math.max(0, Math.floor(space.d / bd + EPS));
  const layers = Math.max(0, Math.floor(space.h / box.h + EPS));
  const count = cols * rows * layers;
  const used = count * box.h * box.w * box.d;
  const spaceVolume = space.h * space.w * space.d;
  const usedPct = spaceVolume > 0 ? Math.min(100, Math.max(0, (used / spaceVolume) * 100)) : 0;
  return {
    cols,
    rows,
    layers,
    count,
    rotated,
    boxW: bw,
    boxD: bd,
    leftW: space.w - cols * bw,
    leftD: space.d - rows * bd,
    leftH: space.h - layers * box.h,
    usedPct,
  };
}

/** Тества кутията в двете хоризонтални посоки (въртене на 90°) и връща по-добрата. */
export function fitBoxes(space: Dims, box: Dims): FitResult {
  const a = fitOne(space, box, false);
  const b = fitOne(space, box, true);
  return b.count > a.count ? b : a;
}

export interface Ranked {
  item: CatalogItem;
  fit: FitResult;
}

/** Най-добрите 3 подредби от каталога, по една на серия. */
export function rankOrganizers(space: Dims | null): Ranked[] {
  if (!isValidDims(space)) return [];
  const bestPerSeries = new Map<string, Ranked>();
  for (const item of ORGANIZER_CATALOG) {
    if (item.h <= 0 || item.w <= 0 || item.d <= 0) continue;
    if (item.kind === 'divider' && space.h > 15) continue;
    const fit = fitBoxes(space, { h: item.h, w: item.w, d: item.d });
    if (fit.count < 1) continue;
    const prev = bestPerSeries.get(item.series);
    if (!prev || fit.usedPct > prev.fit.usedPct + 0.01 || (Math.abs(fit.usedPct - prev.fit.usedPct) <= 0.01 && fit.count < prev.fit.count)) {
      bestPerSeries.set(item.series, { item, fit });
    }
  }
  return Array.from(bestPerSeries.values())
    .sort((x, y) => y.fit.usedPct - x.fit.usedPct || x.fit.count - y.fit.count)
    .slice(0, 3);
}

export interface Trap {
  title: string;
  text: string;
}

function seriesFitting(maxH: number): string[] {
  const names = new Set<string>();
  for (const i of ORGANIZER_CATALOG) {
    if (i.h > 0 && i.h <= maxH && (i.kind === 'box' || i.kind === 'divider')) names.add(i.series);
  }
  return Array.from(names);
}

export function findTraps(space: Dims | null): Trap[] {
  const traps: Trap[] = [];
  if (!isValidDims(space)) return traps;
  if (space.h <= 14) {
    const maxH = Math.floor(space.h);
    const names = seriesFitting(maxH);
    traps.push({
      title: 'Капан във височината: ' + fmt(space.h) + ' см',
      text:
        'Кутии с височина над ' + maxH + ' см не влизат.' +
        (names.length ? ' Подходящи са само плоски серии: ' + names.join(', ') + '.' : ' Нужни са по-ниски органайзери.'),
    });
  }
  if (space.d <= 26.5) {
    traps.push({
      title: 'Плитка дълбочина: ' + fmt(space.d) + ' см',
      text: 'Кутии с дълбочина над ' + Math.floor(space.d) + ' см не влизат. Завъртете ги на 90° или изберете серия с дълбочина до 26 см (напр. IKEA KUGGIS 18×26).',
    });
  }
  if (space.w <= 20) {
    traps.push({
      title: 'Тясно отделение: ' + fmt(space.w) + ' см',
      text: 'Влизат само тесни кутии до ' + Math.floor(space.w) + ' см ширина.',
    });
  }
  return traps;
}

/** Every compartment with the names needed to show it in a list. */
export interface Entry {
  roomName: string;
  roomId: string;
  furnitureName: string;
  furnitureId: string;
  outer: string | undefined;
  compId: string;
  compName: string;
  dimensions: string;
}

export function buildEntries(rooms: Room[]): Entry[] {
  const list: Entry[] = [];
  for (const r of rooms) {
    for (const f of r.furniture) {
      for (const c of f.compartments) {
        list.push({
          roomName: r.name,
          roomId: r.id,
          furnitureName: f.name,
          furnitureId: f.id,
          outer: f.outerDimensions,
          compId: c.id,
          compName: c.name,
          dimensions: c.dimensions,
        });
      }
    }
  }
  return list;
}

export interface MeasuredEntry {
  entry: Entry;
  dims: Dims;
  trapCount: number;
  net: number;
}

export interface EntrySplit {
  measured: MeasuredEntry[];
  unmeasured: Entry[];
}

/** Splits compartments into those with usable dimensions (with volume and trap count) and those without. */
export function splitEntries(entries: Entry[]): EntrySplit {
  const measured: MeasuredEntry[] = [];
  const unmeasured: Entry[] = [];
  for (const entry of entries) {
    const dims = parseDims(entry.dimensions);
    if (dims) measured.push({ entry, dims, trapCount: findTraps(dims).length, net: netLiters(dims) });
    else unmeasured.push(entry);
  }
  return { measured, unmeasured };
}

/** The box chosen for the diagram: one of the ranked suggestions, or the typed custom box. */
export function resolveActiveBox(
  mode: number | 'custom',
  ranked: Ranked[],
  customBox: { h: string; w: string; d: string },
): { box: Dims; label: string } | null {
  if (mode === 'custom') {
    const box = dimsFromInputs(customBox);
    if (!box) return null;
    return { box, label: 'Собствена кутия ' + fmt(box.h) + ' × ' + fmt(box.w) + ' × ' + fmt(box.d) + ' см' };
  }
  const r = ranked[mode] || ranked[0];
  if (!r) return null;
  return { box: { h: r.item.h, w: r.item.w, d: r.item.d }, label: r.item.name };
}

/** Предупреждение за плитък шкаф по външните габарити (вътрешната дълбочина е около 4 см по-малка). */
export function outerTrap(outer: string | undefined): Trap | null {
  const o = parseOuter(outer);
  if (!o || o.d > 32) return null;
  const inner = Math.floor(o.d - 4);
  return {
    title: 'Плитък шкаф: външна дълбочина ' + fmt(o.d) + ' см',
    text: 'Вътрешната дълбочина е около ' + inner + ' см. Кутии по-дълбоки от ' + inner + ' см няма да влязат, затова измерете вътре, преди да купите.',
  };
}
