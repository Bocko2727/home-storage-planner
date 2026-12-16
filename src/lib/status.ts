
import type { Compartment, CompartmentStatus } from '../types';

export function deriveStatus(c: Pick<Compartment, 'dimensions' | 'current' | 'plan' | 'organizers'>): CompartmentStatus {
  if (c.dimensions && c.plan && (c.current || c.organizers)) return 'Готово';
  if (c.plan || c.current || c.organizers || c.dimensions) return 'За подреждане';
  return 'Неизмерено';
}