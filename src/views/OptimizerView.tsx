
import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Box, RotateCw, Ruler } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { ORGANIZER_CATALOG } from '../data/catalog';
import FitDiagram from '../components/FitDiagram';
import {
  CLEARANCE,
  findTraps,
  fitBoxes,
  fmt,
  grossLiters,
  netLiters,
  outerTrap,
  parseDims,
  rankOrganizers,
  type Dims,
  type Trap,
} from '../lib/optimizer';

interface Entry {
  roomName: string;
  roomId: string;
  furnitureName: string;
  furnitureId: string;
  outer: string | undefined;
  compId: string;
  compName: string;
  dimensions: string;
}

const BOXES_FOR_TEST = ORGANIZER_CATALOG.filter((i) => i.h > 0 && i.w > 0 && i.d > 0);

function numOrNull(s: string): number | null {
  const n = Number(s.replace(',', '.'));
  return n > 0 ? n : null;
}

export default function OptimizerView() {
  const { rooms, optimizerCompartmentId, openInOptimizer, updateCompartment } = useAppStore();
  const [mode, setMode] = useState<number | 'custom'>(0);
  const [customSpace, setCustomSpace] = useState({ h: '35', w: '37', d: '46' });
  const [customBox, setCustomBox] = useState({ h: '15', w: '28', d: '28' });
  const initialised = useRef(false);

  const entries: Entry[] = useMemo(
    () =>
      rooms.flatMap((r) =>
        r.furniture.flatMap((f) =>
          f.compartments.map((c) => ({
            roomName: r.name,
            roomId: r.id,
            furnitureName: f.name,
            furnitureId: f.id,
            outer: f.outerDimensions,
            compId: c.id,
            compName: c.name,
            dimensions: c.dimensions,
          })),
        ),
      ),
    [rooms],
  );

  const measured = useMemo(() => entries.filter((e) => parseDims(e.dimensions)), [entries]);
  const unmeasured = useMemo(() => entries.filter((e) => !parseDims(e.dimensions)), [entries]);

  useEffect(() => {
    if (initialised.current) return;
    initialised.current = true;
    if (!optimizerCompartmentId && measured.length > 0) openInOptimizer(measured[0].compId);
  }, [optimizerCompartmentId, measured, openInOptimizer]);

  const selected = entries.find((e) => e.compId === optimizerCompartmentId) || null;
  const isCustomSpace = !selected;

  let space: Dims | null = null;
  if (selected) {
    space = parseDims(selected.dimensions);
  } else {
    const h = numOrNull(customSpace.h);
    const w = numOrNull(customSpace.w);
    const d = numOrNull(customSpace.d);
    if (h && w && d) space = { h, w, d };
  }

  const ranked = useMemo(() => (space ? rankOrganizers(space) : []), [space]);
  const traps: Trap[] = useMemo(() => {
    const list = space ? findTraps(space) : [];
    const o = selected ? outerTrap(selected.outer) : null;
    return o ? [o, ...list] : list;
  }, [space, selected]);

  let activeBox: Dims | null = null;
  let activeLabel = '';
  if (mode === 'custom') {
    const h = numOrNull(customBox.h);
    const w = numOrNull(customBox.w);
    const d = numOrNull(customBox.d);
    if (h && w && d) {
      activeBox = { h, w, d };
      activeLabel = 'Собствена кутия ' + fmt(h) + ' × ' + fmt(w) + ' × ' + fmt(d) + ' см';
    }
  } else {
    const r = ranked[mode] || ranked[0];
    if (r) {
      activeBox = { h: r.item.h, w: r.item.w, d: r.item.d };
      activeLabel = r.item.name;
    }
  }
  const fit = space && activeBox ? fitBoxes(space, activeBox) : null;

  function onSelectSpace(value: string) {
    if (value === 'custom') {
      useAppStore.setState({ optimizerCompartmentId: null });
    } else {
      openInOptimizer(value);
    }
    setMode(0);
  }

  const selectCls = 'input-base text-sm py-2';

  return (
    <div className="space-y-5">
      {/* Space picker */}
      <section className="bg-card border border-border rounded-2xl shadow-card p-4 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center shrink-0">
            <Box className="w-5 h-5 text-accent" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display font-bold text-base text-foreground">Оптимизатор на пространството</h2>
            <p className="text-xs text-muted">Въведете В × Ш × Д и получете обем, капани и най-подходящите кутии.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="opt-space" className="block text-[11px] font-display font-semibold text-muted uppercase tracking-wide mb-1">Отделение</label>
            <select
              id="opt-space"
              className={selectCls}
              value={selected ? selected.compId : 'custom'}
              onChange={(e) => onSelectSpace(e.currentTarget.value)}
            >
              <option value="custom">Собствени размери</option>
              {rooms.map((r) =>
                r.furniture.map((f) => (
                  <optgroup key={f.id} label={r.name + ' · ' + f.name}>
                    {f.compartments.map((c) => (
                      <option key={c.id} value={c.id}>
                        {(parseDims(c.dimensions) ? '✓ ' : '? ') + c.name}
                      </option>
                    ))}
                  </optgroup>
                )),
              )}
            </select>
          </div>

          {selected ? (
            <div>
              <label htmlFor="opt-dims" className="block text-[11px] font-display font-semibold text-muted uppercase tracking-wide mb-1">Размери (В × Ш × Д)</label>
              <input
                id="opt-dims"
                className="input-base text-sm py-2"
                placeholder="напр. 35 × 37 × 46 см"
                value={selected.dimensions}
                onChange={(e) => {
                  const { value } = e.currentTarget;
                  updateCompartment(selected.roomId, selected.furnitureId, selected.compId, { dimensions: value });
                }}
              />
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {(['h', 'w', 'd'] as const).map((k) => (
                <div key={k}>
                  <label htmlFor={'opt-space-' + k} className="block text-[11px] font-display font-semibold text-muted uppercase tracking-wide mb-1">
                    {k === 'h' ? 'В (см)' : k === 'w' ? 'Ш (см)' : 'Д (см)'}
                  </label>
                  <input
                    id={'opt-space-' + k}
                    inputMode="decimal"
                    className="input-base text-sm py-2"
                    value={customSpace[k]}
                    onChange={(e) => {
                      const { value } = e.currentTarget;
                      setCustomSpace((prev) => ({ ...prev, [k]: value }));
                    }}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {selected && !space && (
          <p className="text-sm font-sans text-muted bg-surface border border-dashed border-border rounded-xl p-3">
            За „{selected.compName}“ още няма размери. Измерете отвътре и ги въведете горе във формат „В × Ш × Д“, за да получите подредби.
          </p>
        )}
      </section>

      {space && (
        <motion.section
          key={(selected ? selected.compId : 'custom') + fmt(space.h) + fmt(space.w) + fmt(space.d)}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-5"
        >
          {/* Volume */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Размери В × Ш × Д', value: fmt(space.h) + ' × ' + fmt(space.w) + ' × ' + fmt(space.d), unit: 'см' },
              { label: 'Общ обем', value: fmt(grossLiters(space)), unit: 'л' },
              { label: 'Нетен обем (−' + Math.round(CLEARANCE * 100) + '% хлабина)', value: fmt(netLiters(space)), unit: 'л' },
            ].map((s) => (
              <div key={s.label} className="bg-card border border-border rounded-xl shadow-card p-3 min-w-0">
                <div className="text-[10px] font-display font-semibold text-muted leading-tight">{s.label}</div>
                <div className="mt-1 font-display font-black text-foreground text-base sm:text-xl tabular-nums break-words">
                  {s.value} <span className="text-xs font-semibold text-muted">{s.unit}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Traps */}
          {traps.length > 0 && (
            <div className="space-y-2">
              {traps.map((t) => (
                <div key={t.title} className="flex gap-3 rounded-xl border border-warning/40 bg-warning/10 p-3">
                  <AlertTriangle className="w-4 h-4 text-[#92400E] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-sm font-display font-bold text-[#92400E]">{t.title}</p>
                    <p className="text-sm font-sans text-[#92400E] mt-0.5">{t.text}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Top 3 */}
          <div className="bg-card border border-border rounded-2xl shadow-card p-4">
            <h3 className="font-display font-bold text-sm text-foreground">Топ 3 подредби</h3>
            <p className="text-xs text-muted mt-0.5 mb-3">Всяка кутия е тествана и завъртяна на 90° по хоризонтала.</p>
            {ranked.length === 0 ? (
              <p className="text-sm font-sans text-muted">В каталога няма кутия, която се побира в тези размери.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {ranked.map((r, i) => {
                  const active = mode === i || (mode !== 'custom' && mode >= ranked.length && i === 0);
                  return (
                    <button
                      key={r.item.id}
                      onClick={() => setMode(i)}
                      className={`text-left rounded-xl border p-3 transition-all ${active ? 'border-accent bg-accent/5 shadow-card' : 'border-border hover:border-accent/50'}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-display font-bold text-accent">№ {i + 1}</span>
                        <span className="text-[10px] font-display text-muted">{r.item.store}</span>
                      </div>
                      <p className="text-sm font-display font-bold text-foreground mt-1 break-words">{r.item.name}</p>
                      <p className="text-xs font-sans text-muted mt-1 tabular-nums">
                        {r.fit.count} бр. = {r.fit.rows} × {r.fit.cols} × {r.fit.layers} · {Math.round(r.fit.usedPct)}% от обема
                      </p>
                      {r.fit.rotated && (
                        <p className="flex items-center gap-1 text-[11px] font-display text-accent mt-1">
                          <RotateCw className="w-3 h-3" /> Завъртяна на 90°
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Custom box */}
          <div className="bg-card border border-border rounded-2xl shadow-card p-4">
            <div className="flex items-center justify-between gap-2 flex-wrap mb-3">
              <h3 className="font-display font-bold text-sm text-foreground">Тествай своя кутия</h3>
              <button
                onClick={() => setMode('custom')}
                className={`px-3 py-1.5 rounded-lg text-xs font-display font-semibold transition-colors ${mode === 'custom' ? 'bg-accent text-white' : 'bg-surface border border-border text-foreground hover:bg-border'}`}
              >
                Покажи в схемата
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="sm:col-span-1">
                <label htmlFor="opt-preset" className="block text-[11px] font-display font-semibold text-muted uppercase tracking-wide mb-1">Готова кутия</label>
                <select
                  id="opt-preset"
                  className={selectCls}
                  defaultValue=""
                  onChange={(e) => {
                    const item = BOXES_FOR_TEST.find((i) => i.id === e.currentTarget.value);
                    if (item) {
                      setCustomBox({ h: String(item.h), w: String(item.w), d: String(item.d) });
                      setMode('custom');
                    }
                  }}
                >
                  <option value="">Избери от каталога</option>
                  {BOXES_FOR_TEST.map((i) => (
                    <option key={i.id} value={i.id}>{i.name} · {i.store}</option>
                  ))}
                </select>
              </div>
              {(['h', 'w', 'd'] as const).map((k) => (
                <div key={k}>
                  <label htmlFor={'opt-box-' + k} className="block text-[11px] font-display font-semibold text-muted uppercase tracking-wide mb-1">
                    {k === 'h' ? 'Височина (см)' : k === 'w' ? 'Ширина (см)' : 'Дълбочина (см)'}
                  </label>
                  <input
                    id={'opt-box-' + k}
                    inputMode="decimal"
                    className="input-base text-sm py-2"
                    value={customBox[k]}
                    onChange={(e) => {
                      const { value } = e.currentTarget;
                      setCustomBox((prev) => ({ ...prev, [k]: value }));
                      setMode('custom');
                    }}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Diagram */}
          {fit && activeBox && (
            <div className="bg-card border border-border rounded-2xl shadow-card p-4 space-y-4">
              <div>
                <h3 className="font-display font-bold text-sm text-foreground">Схема на подреждането</h3>
                <p className="text-xs text-muted mt-0.5 break-words">{activeLabel}</p>
              </div>
              <FitDiagram space={space} box={activeBox} fit={fit} />
              {fit.count > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-xl bg-surface border border-border p-3">
                    <div className="text-[10px] font-display font-semibold text-muted">Побират се</div>
                    <div className="font-display font-black text-lg text-foreground tabular-nums">{fit.count} бр.</div>
                    <div className="text-[11px] text-muted font-display tabular-nums">{fit.rows} реда × {fit.cols} колони × {fit.layers} {fit.layers === 1 ? 'слой' : 'слоя'}</div>
                  </div>
                  <div className="rounded-xl bg-surface border border-border p-3">
                    <div className="text-[10px] font-display font-semibold text-muted">Остава по ширина</div>
                    <div className="font-display font-black text-lg text-foreground tabular-nums">{fmt(fit.leftW)} см</div>
                  </div>
                  <div className="rounded-xl bg-surface border border-border p-3">
                    <div className="text-[10px] font-display font-semibold text-muted">Остава по дълбочина</div>
                    <div className="font-display font-black text-lg text-foreground tabular-nums">{fmt(fit.leftD)} см</div>
                  </div>
                  <div className="rounded-xl bg-surface border border-border p-3">
                    <div className="text-[10px] font-display font-semibold text-muted">Остава по височина</div>
                    <div className="font-display font-black text-lg text-foreground tabular-nums">{fmt(fit.leftH)} см</div>
                  </div>
                </div>
              )}
              {fit.count > 0 && (
                <p className={`text-xs font-display ${fit.usedPct > (1 - CLEARANCE) * 100 ? 'text-[#92400E]' : 'text-muted'}`}>
                  Кутиите заемат {Math.round(fit.usedPct)}% от обема.
                  {fit.usedPct > (1 - CLEARANCE) * 100 ? ' Това е над 90%: няма да остане хлабина за ръце и триене.' : ' Остава нужната хлабина.'}
                  {fit.rotated ? ' Кутиите са завъртяни на 90° по дълбочина.' : ''}
                </p>
              )}
            </div>
          )}
        </motion.section>
      )}

      {!space && isCustomSpace && (
        <p className="text-sm font-sans text-muted">Въведете положителни размери, за да видите подредбите.</p>
      )}

      {/* Overview */}
      <section className="bg-card border border-border rounded-2xl shadow-card overflow-hidden">
        <div className="px-4 py-3 bg-surface/60 border-b border-border">
          <h3 className="font-display font-bold text-sm text-foreground">Измерени отделения</h3>
          <p className="text-[11px] text-muted mt-0.5">{measured.length} с размери · {unmeasured.length} чакат измерване</p>
        </div>
        {measured.length === 0 ? (
          <p className="px-4 py-4 text-sm font-sans text-muted">Още няма въведени размери.</p>
        ) : (
          <div className="divide-y divide-border">
            {measured.map((e) => {
              const dims = parseDims(e.dimensions) as Dims;
              const tCount = findTraps(dims).length;
              return (
                <button
                  key={e.compId}
                  onClick={() => { openInOptimizer(e.compId); setMode(0); }}
                  className={`w-full text-left flex items-center gap-3 px-4 py-3 transition-colors hover:bg-surface/60 ${e.compId === optimizerCompartmentId ? 'bg-accent/5' : ''}`}
                >
                  <Ruler className="w-4 h-4 text-accent shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-display font-semibold text-foreground truncate">{e.compName}</p>
                    <p className="text-[11px] text-muted font-display truncate">{e.roomName} · {e.furnitureName} · {fmt(dims.h)} × {fmt(dims.w)} × {fmt(dims.d)} см</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-display font-bold text-foreground tabular-nums">{fmt(netLiters(dims))} л</p>
                    {tCount > 0 && <p className="text-[10px] font-display text-[#92400E]">{tCount} {tCount === 1 ? 'капан' : 'капана'}</p>}
                  </div>
                </button>
              );
            })}
          </div>
        )}
        {unmeasured.length > 0 && (
          <div className="px-4 py-3 border-t border-border">
            <p className="text-[11px] font-display font-semibold text-muted mb-2">Без размери (избери и въведи)</p>
            <div className="flex flex-wrap gap-1.5">
              {unmeasured.map((e) => (
                <button
                  key={e.compId}
                  onClick={() => { openInOptimizer(e.compId); setMode(0); }}
                  className="px-2.5 py-1 rounded-full border border-border bg-surface text-[11px] font-display text-foreground hover:border-accent hover:text-accent transition-colors"
                >
                  {e.furnitureName}: {e.compName}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}