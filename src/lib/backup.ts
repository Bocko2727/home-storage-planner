
import { deriveStatus } from './status';
import type { Compartment, CompartmentStatus, Furniture, OwnedLamp, Room } from '../types';

/** Bumped whenever the shape of the saved data changes. */
export const SCHEMA_VERSION = 1;

export interface BackupFile {
  schemaVersion: number;
  exportedAt: string;
  rooms: Room[];
  lamps: OwnedLamp[];
}

export type ParseResult =
  | { ok: true; rooms: Room[]; lamps: OwnedLamp[] | undefined }
  | { ok: false; error: string };

type Dict = Record<string, unknown>;

function isDict(v: unknown): v is Dict {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function str(v: unknown, fallback = ''): string {
  return typeof v === 'string' ? v : fallback;
}

const STATUSES: CompartmentStatus[] = ['Неизмерено', 'За подреждане', 'Готово'];

function isStatus(v: unknown): v is CompartmentStatus {
  return typeof v === 'string' && (STATUSES as string[]).includes(v);
}

let counter = 0;
function fallbackId(prefix: string): string {
  counter += 1;
  return prefix + '-' + Date.now().toString(36) + '-' + counter;
}

function sanitizeCompartment(raw: unknown): Compartment | null {
  if (!isDict(raw)) return null;
  const base = {
    dimensions: str(raw.dimensions),
    current: str(raw.current),
    plan: str(raw.plan),
    organizers: str(raw.organizers),
  };
  const comp: Compartment = {
    id: str(raw.id) || fallbackId('c'),
    name: str(raw.name, 'Отделение'),
    ...base,
    lighting: str(raw.lighting),
    status: isStatus(raw.status) ? raw.status : deriveStatus(base),
  };
  if (typeof raw.notes === 'string') comp.notes = raw.notes;
  return comp;
}

function sanitizeFurniture(raw: unknown): Furniture | null {
  if (!isDict(raw)) return null;
  const list = Array.isArray(raw.compartments) ? raw.compartments : [];
  const furniture: Furniture = {
    id: str(raw.id) || fallbackId('f'),
    name: str(raw.name, 'Мебел'),
    layoutHint: str(raw.layoutHint),
    compartments: list.map(sanitizeCompartment).filter((c): c is Compartment => c !== null),
  };
  if (typeof raw.outerDimensions === 'string') furniture.outerDimensions = raw.outerDimensions;
  if (typeof raw.collapsed === 'boolean') furniture.collapsed = raw.collapsed;
  return furniture;
}

function sanitizeRoom(raw: unknown): Room | null {
  if (!isDict(raw)) return null;
  const list = Array.isArray(raw.furniture) ? raw.furniture : [];
  const room: Room = {
    id: str(raw.id) || fallbackId('r'),
    name: str(raw.name, 'Стая'),
    emoji: str(raw.emoji, '🏠'),
    furniture: list.map(sanitizeFurniture).filter((f): f is Furniture => f !== null),
  };
  if (typeof raw.collapsed === 'boolean') room.collapsed = raw.collapsed;
  return room;
}

function sanitizeLamp(raw: unknown): OwnedLamp | null {
  if (!isDict(raw)) return null;
  const lamp: OwnedLamp = {
    id: str(raw.id) || fallbackId('l'),
    name: str(raw.name, 'Лампа'),
    roomId: str(raw.roomId),
    kelvin: raw.kelvin === 4000 ? 4000 : 2700,
  };
  if (typeof raw.note === 'string') lamp.note = raw.note;
  return lamp;
}

/** Validates and repairs a list of rooms. Anything unusable is dropped. */
export function sanitizeRooms(raw: unknown): Room[] {
  if (!Array.isArray(raw)) return [];
  return raw.map(sanitizeRoom).filter((r): r is Room => r !== null);
}

/** Validates and repairs a list of lamps. Anything unusable is dropped. */
export function sanitizeLamps(raw: unknown): OwnedLamp[] {
  if (!Array.isArray(raw)) return [];
  return raw.map(sanitizeLamp).filter((l): l is OwnedLamp => l !== null);
}

/** Reads a backup file's text and returns clean data or a readable error. */
export function parseBackup(text: string): ParseResult {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, error: 'Файлът не е валиден JSON.' };
  }
  if (!isDict(json) || !Array.isArray(json.rooms)) {
    return { ok: false, error: 'Невалиден формат на файла: липсва списък със стаи.' };
  }
  if (typeof json.schemaVersion === 'number' && json.schemaVersion > SCHEMA_VERSION) {
    return { ok: false, error: 'Файлът е от по-нова версия на приложението.' };
  }
  const rooms = sanitizeRooms(json.rooms);
  if (rooms.length === 0 && json.rooms.length > 0) {
    return { ok: false, error: 'Във файла няма разпознаваеми стаи.' };
  }
  const lamps = Array.isArray(json.lamps) ? sanitizeLamps(json.lamps) : undefined;
  return { ok: true, rooms, lamps };
}

export function buildBackup(rooms: Room[], lamps: OwnedLamp[]): BackupFile {
  return {
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    rooms,
    lamps,
  };
}

export function serializeBackup(rooms: Room[], lamps: OwnedLamp[]): string {
  return JSON.stringify(buildBackup(rooms, lamps), null, 2);
}

/** Builds the Markdown report of every room, piece of furniture, compartment and lamp. */
export function buildMarkdown(rooms: Room[], lamps: OwnedLamp[]): string {
  let md = '# 🏠 Домашен Органайзер\n\n';
  for (const room of rooms) {
    md += '## ' + room.emoji + ' ' + room.name + '\n\n';
    for (const f of room.furniture) {
      md += '### ' + f.name + '\n\n';
      if (f.outerDimensions) md += 'Външни габарити (Ш × Д × В): ' + f.outerDimensions + '\n\n';
      for (const c of f.compartments) {
        md += '#### ' + c.name + '\n';
        md += '- **Статус:** ' + c.status + '\n';
        if (c.dimensions) md += '- **Размери:** ' + c.dimensions + '\n';
        if (c.current) md += '- **Сега:** ' + c.current + '\n';
        if (c.plan) md += '- **План:** ' + c.plan + '\n';
        if (c.organizers) md += '- **Органайзер:** ' + c.organizers + '\n';
        if (c.lighting) md += '- **Осветление:** ' + c.lighting + '\n';
        md += '\n';
      }
    }
  }
  if (lamps.length > 0) {
    md += '## 💡 Налични лампи\n\n';
    for (const l of lamps) {
      const roomName = rooms.find((r) => r.id === l.roomId)?.name || 'Без стая';
      md += '- **' + l.name + '** (' + l.kelvin + 'K) · ' + roomName + '\n';
    }
    md += '\n';
  }
  return md;
}

/** Triggers a browser download. Returns false when the browser blocks it. */
export function downloadText(filename: string, content: string, mime: string): boolean {
  try {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch {
    return false;
  }
}
