

export type CompartmentStatus = 'Неизмерено' | 'За подреждане' | 'Готово';

export interface Compartment {
  id: string;
  name: string;
  dimensions: string; // "H × W × D in cm" or ""
  current: string;
  plan: string;
  organizers: string;
  lighting: string;
  status: CompartmentStatus;
  notes?: string;
}

export interface Furniture {
  id: string;
  name: string;
  layoutHint: string;
  /** Външни габарити: Ш × Д × В в см */
  outerDimensions?: string;
  compartments: Compartment[];
  collapsed?: boolean;
}

export interface Room {
  id: string;
  name: string;
  emoji: string;
  furniture: Furniture[];
  collapsed?: boolean;
}

export interface OwnedLamp {
  id: string;
  name: string;
  roomId: string;
  kelvin: 2700 | 4000;
  note?: string;
}

export interface AppData {
  rooms: Room[];
  lamps?: OwnedLamp[];
  lastSaved?: string;
}

export interface BoxPreset {
  name: string;
  h: number;
  w: number;
  d: number;
}