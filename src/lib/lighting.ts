

import { parseDims } from './optimizer';
import type { Compartment, OwnedLamp, Room } from '../types';

export function parseKelvin(text: string): 2700 | 4000 | null {
  const m = (text || '').match(/(\d{4})\s*K/i);
  if (!m) return null;
  const k = Number(m[1]);
  if (k === 2700 || k === 4000) return k;
  return null;
}

/** „Налична …“ означава лампа, която вече притежавате: не се купува. */
export function isOwnedLighting(text: string): boolean {
  return /^налич/i.test((text || '').trim());
}

export interface LightRec {
  compId: string;
  roomId: string;
  furnitureId: string;
  roomName: string;
  furnitureName: string;
  compName: string;
  text: string;
  reason: string;
  kelvin: 2700 | 4000;
}

const BAR_LENGTHS = [20, 30, 40, 60];

export function pickBar(widthCm: number | null): number {
  if (widthCm === null || !Number.isFinite(widthCm) || widthCm <= 0) return 40;
  let best = BAR_LENGTHS[0];
  for (const l of BAR_LENGTHS) {
    if (l <= widthCm) best = l;
  }
  return best;
}

export interface PlannedItem {
  key: string;
  furniture: string;
  comp: string;
  text: string;
}

export interface PlannedRoom {
  roomName: string;
  items: PlannedItem[];
}

export interface LightingAnalysis {
  recs: LightRec[];
  planned: PlannedRoom[];
  /** Planned lights that still have to be bought (not already owned). */
  plannedCount: number;
}

/** Walks every compartment once: planned lighting is grouped by room, dark spots without lighting get a recommendation. */
export function analyzeLighting(rooms: Room[]): LightingAnalysis {
  const recs: LightRec[] = [];
  const planned: PlannedRoom[] = [];
  let plannedCount = 0;
  for (const r of rooms) {
    const items: PlannedItem[] = [];
    for (const f of r.furniture) {
      for (const c of f.compartments) {
        if (c.lighting && c.lighting.trim()) {
          items.push({ key: c.id, furniture: f.name, comp: c.name, text: c.lighting });
          if (!isOwnedLighting(c.lighting)) plannedCount += 1;
        } else {
          const rec = recommendFor(r.id, r.name, f.id, f.name, c);
          if (rec) recs.push(rec);
        }
      }
    }
    if (items.length) planned.push({ roomName: r.name, items });
  }
  return { recs, planned, plannedCount };
}

export interface NightPlan {
  roomId: string;
  roomName: string;
  warmLamps: string[];
}

/** For every bedroom, which warm 2700K lamps are already there. */
export function nightPlans(rooms: Room[], lamps: OwnedLamp[]): NightPlan[] {
  return rooms
    .filter((r) => r.name.toLowerCase().includes('спалн'))
    .map((r) => ({
      roomId: r.id,
      roomName: r.name,
      warmLamps: lamps.filter((l) => l.roomId === r.id && l.kelvin === 2700).map((l) => l.name),
    }));
}

export function recommendFor(
  roomId: string,
  roomName: string,
  furnitureId: string,
  furnitureName: string,
  c: Compartment,
): LightRec | null {
  if (c.lighting && c.lighting.trim()) return null;
  const f = furnitureName.toLowerCase();
  const n = c.name.toLowerCase();
  const base = { compId: c.id, roomId, furnitureId, roomName, furnitureName, compName: c.name, kelvin: 4000 as const };

  if (f.includes('ракла')) {
    return { ...base, text: 'Магнитна LED лента 20 см с контактен сензор при отваряне (4000K)', reason: 'Дълбоко затворено корито: светва при вдигане на капака.' };
  }
  if (f.includes('нощно') || f.includes('скрин') || f.includes('тв ') || f.includes('холна')) return null;
  if (n.includes('над ') || n.includes('плот')) return null;
  if (n.includes('вратичка')) {
    return { ...base, text: 'Магнитна LED шайба с датчик за врата (4000K)', reason: 'Затворено шкафче: светва при отваряне на вратата.' };
  }
  if (f.includes('гардероб') || f.includes('шкаф')) {
    const dims = parseDims(c.dimensions);
    const bar = pickBar(dims ? dims.w : null);
    return {
      ...base,
      text: 'Магнитна LED лента ' + bar + ' см с PIR сензор (4000K)',
      reason: 'Тъмен вътрешен рафт: студената светлина 4000K показва цветовете, а сензорът светва при движение.',
    };
  }
  return null;
}
