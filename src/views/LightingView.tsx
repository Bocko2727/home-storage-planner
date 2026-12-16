
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Lightbulb, Plus, Trash2, Check, Moon } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { LIGHTING_CATALOG } from '../data/catalog';
import { isOwnedLighting, parseKelvin, recommendFor, type LightRec } from '../lib/lighting';

function KelvinChip({ kelvin }: { kelvin: number | null }) {
  if (!kelvin) return null;
  const warm = kelvin === 2700;
  return (
    <span
      className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-display font-semibold tabular-nums shrink-0"
      style={warm ? { background: '#FFFBEB', color: '#92400E', border: '1px solid #FDE68A' } : { background: '#EFF6FF', color: '#1E40AF', border: '1px solid #BFDBFE' }}
    >
      {kelvin}K · {warm ? 'топла' : 'неутрална'}
    </span>
  );
}

export default function LightingView() {
  const { rooms, lamps, addLamp, updateLamp, deleteLamp, updateCompartment } = useAppStore();
  const [name, setName] = useState('');
  const [roomId, setRoomId] = useState('');
  const [kelvin, setKelvin] = useState<2700 | 4000>(2700);

  const recs: LightRec[] = [];
  const planned: { roomName: string; items: { key: string; furniture: string; comp: string; text: string }[] }[] = [];
  for (const r of rooms) {
    const items: { key: string; furniture: string; comp: string; text: string }[] = [];
    for (const f of r.furniture) {
      for (const c of f.compartments) {
        if (c.lighting && c.lighting.trim()) {
          items.push({ key: c.id, furniture: f.name, comp: c.name, text: c.lighting });
        } else {
          const rec = recommendFor(r.id, r.name, f.id, f.name, c);
          if (rec) recs.push(rec);
        }
      }
    }
    if (items.length) planned.push({ roomName: r.name, items });
  }
  const plannedCount = planned.reduce((n, p) => n + p.items.filter((i) => !isOwnedLighting(i.text)).length, 0);

  const roomName = (id: string) => rooms.find((r) => r.id === id)?.name || 'Без стая';
  const bedrooms = rooms.filter((r) => r.name.toLowerCase().includes('спалн'));

  function submitLamp() {
    const n = name.trim();
    if (!n) return;
    addLamp({ name: n, roomId: roomId || (rooms[0]?.id ?? ''), kelvin });
    setName('');
  }

  return (
    <div className="space-y-5">
      <section className="bg-card border border-border rounded-2xl shadow-card p-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center shrink-0">
            <Lightbulb className="w-5 h-5 text-accent" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display font-bold text-base text-foreground">Оптимизатор на осветлението</h2>
            <p className="text-xs text-muted">4000K за тъмни шкафове и раклата, 2700K за нощна навигация в спалнята.</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Налични лампи', value: lamps.length },
            { label: 'Планирани за купуване', value: plannedCount },
            { label: 'Нови препоръки', value: recs.length },
          ].map((s) => (
            <div key={s.label} className="rounded-xl bg-surface border border-border p-3 text-center">
              <div className="text-2xl font-display font-black text-foreground tabular-nums">{s.value}</div>
              <div className="text-[10px] font-display font-semibold text-muted leading-tight">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Owned lamps */}
      <section className="bg-card border border-border rounded-2xl shadow-card overflow-hidden">
        <div className="px-4 py-3 bg-surface/60 border-b border-border">
          <h3 className="font-display font-bold text-sm text-foreground">Налични лампи</h3>
          <p className="text-[11px] text-muted mt-0.5">Лампите, които вече имате, и в коя стая стоят.</p>
        </div>
        <div className="divide-y divide-border">
          {lamps.map((l) => (
            <div key={l.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <div className="flex-1 min-w-[160px]">
                <p className="text-sm font-display font-semibold text-foreground break-words">{l.name}</p>
                {l.note && <p className="text-[11px] text-muted font-display">{l.note}</p>}
              </div>
              <KelvinChip kelvin={l.kelvin} />
              <select
                aria-label={'Стая за ' + l.name}
                className="input-base text-xs py-1.5 w-auto max-w-[160px]"
                value={l.roomId}
                onChange={(e) => updateLamp(l.id, { roomId: e.currentTarget.value })}
              >
                {rooms.map((r) => (
                  <option key={r.id} value={r.id}>{r.emoji} {r.name}</option>
                ))}
                {!rooms.some((r) => r.id === l.roomId) && <option value={l.roomId}>{roomName(l.roomId)}</option>}
              </select>
              <button
                onClick={() => deleteLamp(l.id)}
                aria-label={'Изтрий ' + l.name}
                className="p-1.5 rounded-lg hover:bg-danger/10 text-muted hover:text-danger transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          {lamps.length === 0 && <p className="px-4 py-4 text-sm font-sans text-muted">Още не сте добавили лампи.</p>}
        </div>
        <div className="px-4 py-3 border-t border-border bg-surface/40 flex flex-wrap gap-2 items-end">
          <div className="flex-1 min-w-[160px]">
            <label htmlFor="lamp-name" className="block text-[11px] font-display font-semibold text-muted uppercase tracking-wide mb-1">Нова лампа</label>
            <input
              id="lamp-name"
              className="input-base text-sm py-2"
              placeholder="напр. Настолна лампа"
              value={name}
              onChange={(e) => setName(e.currentTarget.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') submitLamp(); }}
            />
          </div>
          <select aria-label="Стая" className="input-base text-sm py-2 w-auto" value={roomId || rooms[0]?.id || ''} onChange={(e) => setRoomId(e.currentTarget.value)}>
            {rooms.map((r) => (<option key={r.id} value={r.id}>{r.name}</option>))}
          </select>
          <select aria-label="Цветна температура" className="input-base text-sm py-2 w-auto" value={kelvin} onChange={(e) => setKelvin(Number(e.currentTarget.value) === 4000 ? 4000 : 2700)}>
            <option value={2700}>2700K топла</option>
            <option value={4000}>4000K неутрална</option>
          </select>
          <button
            onClick={submitLamp}
            className="flex items-center gap-1.5 px-3 py-2 bg-accent text-white rounded-lg text-sm font-display font-semibold hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" /> Добави
          </button>
        </div>
      </section>

      {/* Night navigation */}
      {bedrooms.map((r) => {
        const warm = lamps.filter((l) => l.roomId === r.id && l.kelvin === 2700);
        return (
          <section key={r.id} className="rounded-2xl border border-warning/40 bg-warning/10 p-4 flex gap-3">
            <Moon className="w-5 h-5 text-[#92400E] shrink-0 mt-0.5" />
            <div className="min-w-0">
              <h3 className="font-display font-bold text-sm text-[#92400E]">Нощна навигация: {r.name}</h3>
              <p className="text-sm font-sans text-[#92400E] mt-1">
                {warm.length > 0
                  ? 'Вече имате ' + warm.length + ' ' + (warm.length === 1 ? 'лампа' : 'лампи') + ' с топла светлина 2700K (' + warm.map((l) => l.name).join(', ') + '). За безопасно придвижване през нощта добавете Топла димируема LED лента (2700K) ниско, до пода или под скрина.'
                  : 'Добавете Топла димируема LED лента (2700K) ниско, до пода или зад скрина, за меко нощно осветление без заслепяване.'}
              </p>
            </div>
          </section>
        );
      })}

      {/* Recommendations */}
      <section className="bg-card border border-border rounded-2xl shadow-card overflow-hidden">
        <div className="px-4 py-3 bg-surface/60 border-b border-border">
          <h3 className="font-display font-bold text-sm text-foreground">Препоръки за тъмни отделения</h3>
          <p className="text-[11px] text-muted mt-0.5">Отделения без осветление, където си струва да има.</p>
        </div>
        {recs.length === 0 ? (
          <p className="px-4 py-4 text-sm font-sans text-muted">Всички тъмни отделения вече имат планирано осветление.</p>
        ) : (
          <div className="divide-y divide-border">
            {recs.map((rec) => (
              <motion.div key={rec.compId} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-wrap items-start gap-3 px-4 py-3">
                <div className="flex-1 min-w-[200px]">
                  <p className="text-[11px] text-muted font-display">{rec.roomName} · {rec.furnitureName} · {rec.compName}</p>
                  <p className="text-sm font-display font-semibold text-foreground mt-0.5 break-words">{rec.text}</p>
                  <p className="text-xs font-sans text-muted mt-0.5">{rec.reason}</p>
                </div>
                <KelvinChip kelvin={rec.kelvin} />
                <button
                  onClick={() => updateCompartment(rec.roomId, rec.furnitureId, rec.compId, { lighting: rec.text })}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-accent/10 text-accent rounded-lg text-xs font-display font-semibold hover:bg-accent/20 transition-colors"
                >
                  <Check className="w-3.5 h-3.5" /> Приложи
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* Planned */}
      {planned.map((p) => (
        <section key={p.roomName} className="bg-card border border-border rounded-2xl shadow-card overflow-hidden">
          <div className="px-4 py-3 bg-surface/60 border-b border-border">
            <h3 className="font-display font-bold text-sm text-foreground">Планирано осветление: {p.roomName}</h3>
          </div>
          <div className="divide-y divide-border">
            {p.items.map((i) => (
              <div key={i.key} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <div className="flex-1 min-w-[200px]">
                  <p className="text-sm font-display font-semibold text-foreground break-words">{i.text.replace(/\s*\(\d{4}K\)\s*$/i, '')}</p>
                  <p className="text-[11px] text-muted font-display">{i.furniture} · {i.comp}</p>
                </div>
                <KelvinChip kelvin={parseKelvin(i.text)} />
                <span className="text-[10px] font-display font-semibold text-muted">{isOwnedLighting(i.text) ? 'Имате го' : 'За купуване'}</span>
              </div>
            ))}
          </div>
        </section>
      ))}

      {/* Catalog */}
      <section className="bg-card border border-border rounded-2xl shadow-card overflow-hidden">
        <div className="px-4 py-3 bg-surface/60 border-b border-border">
          <h3 className="font-display font-bold text-sm text-foreground">Каталог на осветлението</h3>
        </div>
        <div className="divide-y divide-border">
          {LIGHTING_CATALOG.map((i) => (
            <div key={i.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <div className="flex-1 min-w-[200px]">
                <p className="text-sm font-display font-semibold text-foreground break-words">{i.name}</p>
                <p className="text-[11px] text-muted font-display">{i.note}</p>
              </div>
              <KelvinChip kelvin={i.kelvin} />
              <span className="text-[10px] font-display text-muted">{i.store}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}