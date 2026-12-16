
import { useEffect, useMemo, useState } from 'react';
import { Search, MapPin, X } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import StatusBadge from '../components/StatusBadge';

interface Hit {
  key: string;
  room: string;
  furniture: string;
  compartment: string;
  field: string;
  value: string;
  status: string;
}

/**debounce на заявката: списъкът се преизчислява след пауза, не на всяко натискане */
function useDebounced<T>(value: T, ms: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return debounced;
}

export default function SearchView() {
  const { rooms, searchQuery, setSearchQuery } = useAppStore();
  const [input, setInput] = useState(searchQuery);
  const q = useDebounced(input, 150);

  useEffect(() => { setSearchQuery(q); }, [q, setSearchQuery]);

  const results = useMemo<Hit[]>(() => {
    const query = q.toLowerCase().trim();
    if (!query) return [];
    const found: Hit[] = [];
    for (const room of rooms) {
      // Стаите и мебелите също са търсими: „спалня“ намира целия гардероб.
      if (room.name.toLowerCase().includes(query)) {
        for (const f of room.furniture) {
          for (const c of f.compartments) {
            found.push({ key: c.id + '-room', room: `${room.emoji} ${room.name}`, furniture: f.name, compartment: c.name, field: 'Стая', value: room.name, status: c.status });
          }
        }
        continue;
      }
      for (const f of room.furniture) {
        if (f.name.toLowerCase().includes(query)) {
          for (const c of f.compartments) {
            found.push({ key: c.id + '-fur', room: `${room.emoji} ${room.name}`, furniture: f.name, compartment: c.name, field: 'Мебел', value: f.name, status: c.status });
          }
          continue;
        }
        for (const c of f.compartments) {
          const fields = [
            { key: 'Сега', val: c.current },
            { key: 'План', val: c.plan },
            { key: 'Органайзер', val: c.organizers },
            { key: 'Осветление', val: c.lighting },
            { key: 'Отделение', val: c.name },
            { key: 'Размери', val: c.dimensions },
          ];
          for (const { key, val } of fields) {
            if (val && val.toLowerCase().includes(query)) {
              found.push({ key: c.id + '-' + key, room: `${room.emoji} ${room.name}`, furniture: f.name, compartment: c.name, field: key, value: val, status: c.status });
            }
          }
        }
      }
    }
    return found;
  }, [rooms, q]);

  function highlight(text: string, query: string) {
    if (!query) return text;
    const idx = text.toLowerCase().indexOf(query.toLowerCase());
    if (idx === -1) return text;
    return (
      <>
        {text.slice(0, idx)}
        <mark className="bg-yellow-200 dark:bg-yellow-500/30 text-yellow-900 dark:text-yellow-100 rounded">{text.slice(idx, idx + query.length)}</mark>
        {text.slice(idx + query.length)}
      </>
    );
  }

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
        <input
          autoFocus
          className="input-base pl-10 pr-10 py-3 text-sm"
          placeholder="Търси предмет, план, органайзер, размер…"
          value={input}
          onChange={(e) => setInput(e.currentTarget.value)}
          onKeyDown={(e) => { if (e.key === 'Escape') { setInput(''); } }}
        />
        {input && (
          <button
            onClick={() => setInput('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-muted hover:text-foreground transition-colors"
            aria-label="Изчисти търсенето"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {input && (
        <p className="text-xs text-muted font-display" role="status">
          {results.length > 0 ? `Намерени ${results.length} резултата` : 'Няма намерени резултати'}
        </p>
      )}

      {results.slice(0, 60).map((r) => (
        <div key={r.key} className="bg-card border border-border rounded-xl shadow-card p-4 hover:border-accent/40 transition-colors">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              <MapPin className="w-3.5 h-3.5 text-accent shrink-0" />
              <span className="text-xs font-display font-semibold text-foreground">{r.room}</span>
              <span className="text-muted text-xs">›</span>
              <span className="text-xs font-display text-muted">{r.furniture}</span>
              <span className="text-muted text-xs">›</span>
              <span className="text-xs font-display text-muted">{r.compartment}</span>
            </div>
            <StatusBadge status={r.status as any} size="sm" />
          </div>
          <div className="text-xs text-muted font-display mb-1 uppercase tracking-wide">{r.field}:</div>
          <p className="text-sm font-sans text-foreground">{highlight(r.value, q)}</p>
        </div>
      ))}

      {results.length > 60 && (
        <p className="text-xs text-muted font-display text-center">Показани са първите 60 от {results.length} резултата — уточнете търсенето.</p>
      )}

      {!input && (
        <div className="bg-surface border border-dashed border-border rounded-2xl p-10 text-center">
          <div className="text-4xl mb-3">🔍</div>
          <h3 className="font-display font-bold text-base text-foreground">Намери всичко</h3>
          <p className="text-sm text-muted mt-1 font-sans">Търси по предмет, местоположение, план или размер. Esc изчиства.</p>
        </div>
      )}
    </div>
  );
}
