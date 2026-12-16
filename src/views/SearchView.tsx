

import { useMemo } from 'react';
import { Search, MapPin } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import StatusBadge from '../components/StatusBadge';

export default function SearchView() {
  const { rooms, searchQuery, setSearchQuery } = useAppStore();

  const results = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return [];
    const found: { room: string; furniture: string; compartment: string; field: string; value: string; status: string }[] = [];
    for (const room of rooms) {
      for (const f of room.furniture) {
        for (const c of f.compartments) {
          const fields = [
            { key: 'Сега', val: c.current },
            { key: 'План', val: c.plan },
            { key: 'Органайзер', val: c.organizers },
            { key: 'Осветление', val: c.lighting },
            { key: 'Отделение', val: c.name },
          ];
          for (const { key, val } of fields) {
            if (val && val.toLowerCase().includes(q)) {
              found.push({
                room: `${room.emoji} ${room.name}`,
                furniture: f.name,
                compartment: c.name,
                field: key,
                value: val,
                status: c.status,
              });
            }
          }
        }
      }
    }
    return found;
  }, [rooms, searchQuery]);

  function highlight(text: string, query: string) {
    if (!query) return text;
    const idx = text.toLowerCase().indexOf(query.toLowerCase());
    if (idx === -1) return text;
    return (
      <>
        {text.slice(0, idx)}
        <mark className="bg-yellow-200 text-yellow-900 rounded">{text.slice(idx, idx + query.length)}</mark>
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
          className="input-base pl-10 py-3 text-sm"
          placeholder="Търси предмет, план, органайзер... (напр. &quot;ключове&quot;, &quot;якета&quot;)"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.currentTarget.value)}
        />
      </div>

      {searchQuery && (
        <p className="text-xs text-muted font-display">
          {results.length > 0 ? `Намерени ${results.length} резултата` : 'Няма намерени резултати'}
        </p>
      )}

      {results.map((r, i) => (
        <div key={i} className="bg-card border border-border rounded-xl shadow-card p-4">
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
          <p className="text-sm font-sans text-foreground">{highlight(r.value, searchQuery)}</p>
        </div>
      ))}

      {!searchQuery && (
        <div className="bg-surface border border-dashed border-border rounded-2xl p-10 text-center">
          <div className="text-4xl mb-3">🔍</div>
          <h3 className="font-display font-bold text-base text-foreground">Намери всичко</h3>
          <p className="text-sm text-muted mt-1 font-sans">Търси по предмет, местоположение или план.</p>
        </div>
      )}
    </div>
  );
}