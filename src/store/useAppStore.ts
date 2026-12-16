


import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { INITIAL_DATA, INITIAL_LAMPS } from '../data/initialData';
import { deriveStatus } from '../lib/status';
import { SCHEMA_VERSION, parseBackup, sanitizeLamps, sanitizeRooms, serializeBackup } from '../lib/backup';
import { safeStorage } from '../lib/safeStorage';
import type { Room, Compartment, OwnedLamp } from '../types';

export type TabId = 'rooms' | 'optimizer' | 'lighting' | 'plan' | 'shopping' | 'search';

const TAB_IDS: TabId[] = ['rooms', 'optimizer', 'lighting', 'plan', 'shopping', 'search'];

function isTabId(v: unknown): v is TabId {
  return typeof v === 'string' && (TAB_IDS as string[]).includes(v);
}

export interface ImportOutcome {
  ok: boolean;
  error?: string;
}

interface AppStore {
  rooms: Room[];
  lamps: OwnedLamp[];
  activeTab: TabId;
  searchQuery: string;
  selectedRoomId: string | null;
  selectedFurnitureId: string | null;
  editingCompartmentId: string | null;
  optimizerCompartmentId: string | null;

  setActiveTab: (tab: TabId) => void;
  setSearchQuery: (q: string) => void;
  setSelectedRoom: (id: string | null) => void;
  setSelectedFurniture: (id: string | null) => void;
  setEditingCompartment: (id: string | null) => void;
  openInOptimizer: (compId: string) => void;

  updateCompartment: (roomId: string, furnitureId: string, compId: string, patch: Partial<Compartment>) => void;
  addCompartment: (roomId: string, furnitureId: string) => void;
  deleteCompartment: (roomId: string, furnitureId: string, compId: string) => void;
  moveCompartment: (roomId: string, furnitureId: string, compId: string, dir: -1 | 1) => void;
  addFurniture: (roomId: string, name: string) => void;
  deleteFurniture: (roomId: string, furnitureId: string) => void;
  addRoom: (name: string, emoji: string) => void;
  deleteRoom: (roomId: string) => void;
  toggleRoomCollapsed: (roomId: string) => void;
  toggleFurnitureCollapsed: (roomId: string, furnitureId: string) => void;
  addLamp: (lamp: Omit<OwnedLamp, 'id'>) => void;
  updateLamp: (id: string, patch: Partial<OwnedLamp>) => void;
  deleteLamp: (id: string) => void;
  resetData: () => void;
  importData: (rooms: Room[], lamps?: OwnedLamp[]) => void;
  /** Validates a JSON backup file's text and, when it is usable, replaces the data. */
  importBackup: (text: string) => ImportOutcome;
  /** Returns the current data as a JSON backup string carrying the schema version. */
  exportBackup: () => string;
}

interface PersistedShape {
  rooms: Room[];
  lamps: OwnedLamp[];
  activeTab: TabId;
}

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function normalizeRooms(rooms: Room[]): Room[] {
  return rooms.map((r) => ({
    ...r,
    furniture: (r.furniture || []).map((f) => ({
      ...f,
      compartments: (f.compartments || []).map((c) => ({
        ...c,
        dimensions: c.dimensions || '',
        current: c.current || '',
        plan: c.plan || '',
        organizers: c.organizers || '',
        lighting: c.lighting || '',
        status: c.status || deriveStatus({ dimensions: c.dimensions || '', current: c.current || '', plan: c.plan || '', organizers: c.organizers || '' }),
      })),
    })),
  }));
}

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      rooms: INITIAL_DATA,
      lamps: INITIAL_LAMPS,
      activeTab: 'rooms',
      searchQuery: '',
      selectedRoomId: null,
      selectedFurnitureId: null,
      editingCompartmentId: null,
      optimizerCompartmentId: null,

      setActiveTab: (tab) => set({ activeTab: tab }),
      setSearchQuery: (searchQuery) => set({ searchQuery }),
      setSelectedRoom: (id) => set({ selectedRoomId: id }),
      setSelectedFurniture: (id) => set({ selectedFurnitureId: id }),
      setEditingCompartment: (id) => set({ editingCompartmentId: id }),
      openInOptimizer: (compId) => set({ optimizerCompartmentId: compId, activeTab: 'optimizer' }),

      updateCompartment: (roomId, furnitureId, compId, patch) =>
        set((state) => ({
          rooms: state.rooms.map((r) =>
            r.id !== roomId ? r : {
              ...r,
              furniture: r.furniture.map((f) =>
                f.id !== furnitureId ? f : {
                  ...f,
                  compartments: f.compartments.map((c) => {
                    if (c.id !== compId) return c;
                    const updated = { ...c, ...patch };
                    updated.status = deriveStatus(updated);
                    return updated;
                  }),
                }
              ),
            }
          ),
        })),

      addCompartment: (roomId, furnitureId) =>
        set((state) => ({
          rooms: state.rooms.map((r) =>
            r.id !== roomId ? r : {
              ...r,
              furniture: r.furniture.map((f) =>
                f.id !== furnitureId ? f : {
                  ...f,
                  compartments: [...f.compartments, {
                    id: uid(), name: 'Ново отделение', dimensions: '',
                    current: '', plan: '', organizers: '', lighting: '', status: 'Неизмерено',
                  }],
                }
              ),
            }
          ),
        })),

      deleteCompartment: (roomId, furnitureId, compId) =>
        set((state) => ({
          rooms: state.rooms.map((r) =>
            r.id !== roomId ? r : {
              ...r,
              furniture: r.furniture.map((f) =>
                f.id !== furnitureId ? f : {
                  ...f,
                  compartments: f.compartments.filter((c) => c.id !== compId),
                }
              ),
            }
          ),
        })),

      moveCompartment: (roomId, furnitureId, compId, dir) =>
        set((state) => ({
          rooms: state.rooms.map((r) =>
            r.id !== roomId ? r : {
              ...r,
              furniture: r.furniture.map((f) => {
                if (f.id !== furnitureId) return f;
                const idx = f.compartments.findIndex((c) => c.id === compId);
                const target = idx + dir;
                if (idx < 0 || target < 0 || target >= f.compartments.length) return f;
                const list = [...f.compartments];
                const [item] = list.splice(idx, 1);
                list.splice(target, 0, item);
                return { ...f, compartments: list };
              }),
            }
          ),
        })),

      addFurniture: (roomId, name) =>
        set((state) => ({
          rooms: state.rooms.map((r) =>
            r.id !== roomId ? r : {
              ...r,
              furniture: [...r.furniture, {
                id: uid(), name, layoutHint: '', compartments: [],
              }],
            }
          ),
        })),

      deleteFurniture: (roomId, furnitureId) =>
        set((state) => ({
          rooms: state.rooms.map((r) =>
            r.id !== roomId ? r : {
              ...r,
              furniture: r.furniture.filter((f) => f.id !== furnitureId),
            }
          ),
        })),

      addRoom: (name, emoji) =>
        set((state) => ({
          rooms: [...state.rooms, {
            id: uid(), name, emoji, furniture: [],
          }],
        })),

      deleteRoom: (roomId) =>
        set((state) => ({
          rooms: state.rooms.filter((r) => r.id !== roomId),
        })),

      toggleRoomCollapsed: (roomId) =>
        set((state) => ({
          rooms: state.rooms.map((r) =>
            r.id === roomId ? { ...r, collapsed: !r.collapsed } : r
          ),
        })),

      toggleFurnitureCollapsed: (roomId, furnitureId) =>
        set((state) => ({
          rooms: state.rooms.map((r) =>
            r.id !== roomId ? r : {
              ...r,
              furniture: r.furniture.map((f) =>
                f.id === furnitureId ? { ...f, collapsed: !f.collapsed } : f
              ),
            }
          ),
        })),

      addLamp: (lamp) => set((state) => ({ lamps: [...state.lamps, { ...lamp, id: uid() }] })),
      updateLamp: (id, patch) =>
        set((state) => ({ lamps: state.lamps.map((l) => (l.id === id ? { ...l, ...patch } : l)) })),
      deleteLamp: (id) => set((state) => ({ lamps: state.lamps.filter((l) => l.id !== id) })),

      resetData: () => set({ rooms: INITIAL_DATA, lamps: INITIAL_LAMPS }),

      importData: (rooms, lamps) =>
        set((state) => ({
          rooms: normalizeRooms(sanitizeRooms(rooms)),
          lamps: lamps ? sanitizeLamps(lamps) : state.lamps,
        })),

      importBackup: (text) => {
        const result = parseBackup(text);
        if (!result.ok) return { ok: false, error: result.error };
        set((state) => ({
          rooms: normalizeRooms(result.rooms),
          lamps: result.lamps ?? state.lamps,
          selectedRoomId: null,
          selectedFurnitureId: null,
          editingCompartmentId: null,
          optimizerCompartmentId: null,
        }));
        return { ok: true };
      },

      exportBackup: () => serializeBackup(get().rooms, get().lamps),
    }),
    {
      // The key is unchanged so data saved by earlier versions still loads.
      name: 'home-storage-planner-v4',
      version: SCHEMA_VERSION,
      storage: createJSONStorage<PersistedShape>(() => safeStorage),
      partialize: (state): PersistedShape => ({
        rooms: state.rooms,
        lamps: state.lamps,
        activeTab: state.activeTab,
      }),
      migrate: (persisted): PersistedShape => {
        const p = (typeof persisted === 'object' && persisted !== null ? persisted : {}) as Partial<PersistedShape>;
        return {
          rooms: Array.isArray(p.rooms) ? normalizeRooms(sanitizeRooms(p.rooms)) : INITIAL_DATA,
          lamps: Array.isArray(p.lamps) ? sanitizeLamps(p.lamps) : INITIAL_LAMPS,
          activeTab: isTabId(p.activeTab) ? p.activeTab : 'rooms',
        };
      },
      merge: (persisted, current) => {
        const p = (typeof persisted === 'object' && persisted !== null ? persisted : {}) as Partial<PersistedShape>;
        return {
          ...current,
          rooms: Array.isArray(p.rooms) ? p.rooms : current.rooms,
          lamps: Array.isArray(p.lamps) ? p.lamps : current.lamps,
          activeTab: isTabId(p.activeTab) ? p.activeTab : current.activeTab,
        };
      },
    }
  )
);
