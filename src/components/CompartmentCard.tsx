


import { useState } from 'react';
import { ChevronDown, ChevronUp, Edit3, Trash2, Check, X, Ruler, ArrowUp, ArrowDown, Box } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '../store/useAppStore';
import StatusBadge from './StatusBadge';
import type { Compartment } from '../types';

interface Props {
  roomId: string;
  furnitureId: string;
  comp: Compartment;
  index: number;
  total?: number;
}

const borderCls: Record<string, string> = {
  'Неизмерено': 'comp-card-unset',
  'За подреждане': 'comp-card-order',
  'Готово': 'comp-card-done',
};

export default function CompartmentCard({ roomId, furnitureId, comp, index, total }: Props) {
  const { updateCompartment, deleteCompartment, moveCompartment, openInOptimizer } = useAppStore();
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Compartment>(comp);

  function startEdit() {
    setDraft({ ...comp });
    setEditing(true);
    setExpanded(true);
  }

  function saveEdit() {
    updateCompartment(roomId, furnitureId, comp.id, draft);
    setEditing(false);
  }

  function cancelEdit() {
    setDraft({ ...comp });
    setEditing(false);
  }

  const field = (key: keyof Compartment, label: string, placeholder = '') => (
    <div>
      <label className="block text-[11px] font-display font-semibold text-muted uppercase tracking-wide mb-1">
        {label}
      </label>
      {editing ? (
        <input
          className="input-base"
          value={(draft[key] as string) || ''}
          onChange={(e) => {
            const { value } = e.currentTarget;
            setDraft((prev) => ({ ...prev, [key]: value }));
          }}
          placeholder={placeholder}
        />
      ) : (
        <p className={`text-sm font-sans text-foreground leading-relaxed ${!(comp[key] as string) ? 'text-muted italic' : ''}`}>
          {(comp[key] as string) || ', '}
        </p>
      )}
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.3 }}
      className={`bg-card rounded-xl border border-border ${borderCls[comp.status]} overflow-hidden`}
    >
      {/* Header */}
      <div
        className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-surface/60 transition-colors"
        onClick={() => !editing && setExpanded((e) => !e)}
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            {editing ? (
              <input
                className="input-base text-sm font-display font-semibold"
                value={draft.name}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => {
                  const { value } = e.currentTarget;
                  setDraft((prev) => ({ ...prev, name: value }));
                }}
              />
            ) : (
              <span className="font-display font-semibold text-sm text-foreground truncate">{comp.name}</span>
            )}
            <StatusBadge status={comp.status} size="sm" />
          </div>
          {comp.dimensions && (
            <div className="flex items-center gap-1 mt-0.5">
              <Ruler className="w-3 h-3 text-muted" />
              <span className="text-[11px] text-muted font-display">{comp.dimensions}</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
          {editing ? (
            <>
              <button onClick={saveEdit} className="p-1.5 rounded-lg bg-success/10 text-success hover:bg-success/20 transition-colors" data-tooltip="Запази">
                <Check className="w-3.5 h-3.5" />
              </button>
              <button onClick={cancelEdit} className="p-1.5 rounded-lg bg-danger/10 text-danger hover:bg-danger/20 transition-colors" data-tooltip="Отмени">
                <X className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => moveCompartment(roomId, furnitureId, comp.id, -1)}
                disabled={index === 0}
                aria-label="Премести нагоре"
                className="p-1.5 rounded-lg hover:bg-surface text-muted hover:text-foreground transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => moveCompartment(roomId, furnitureId, comp.id, 1)}
                disabled={total !== undefined && index >= total - 1}
                aria-label="Премести надолу"
                className="p-1.5 rounded-lg hover:bg-surface text-muted hover:text-foreground transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => openInOptimizer(comp.id)}
                aria-label="Отвори в оптимизатора"
                className="p-1.5 rounded-lg hover:bg-accent/10 text-muted hover:text-accent transition-colors"
                data-tooltip="Към оптимизатора"
              >
                <Box className="w-3.5 h-3.5" />
              </button>
              <button onClick={startEdit} className="p-1.5 rounded-lg hover:bg-accent/10 text-muted hover:text-accent transition-colors" data-tooltip="Редактирай">
                <Edit3 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => {
                  if (confirm(`Изтрий "${comp.name}"?`)) deleteCompartment(roomId, furnitureId, comp.id);
                }}
                className="p-1.5 rounded-lg hover:bg-danger/10 text-muted hover:text-danger transition-colors"
                data-tooltip="Изтрий"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </>
          )}
          <button onClick={(e) => { e.stopPropagation(); setExpanded((x) => !x); }} className="p-1.5 rounded-lg hover:bg-surface text-muted transition-colors">
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Expanded body */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 pt-1 grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-border bg-surface/30">
              {field('dimensions', '📐 Размери (В × Ш × Д)', 'напр. 30 × 40 × 25 см')}
              {field('organizers', '🛒 Органайзер')}
              {field('current', '📦 Сега')}
              {field('plan', '✅ План')}
              {field('lighting', '💡 Осветление', 'напр. Магнитна LED лента 40 см с PIR сензор (4000K)')}
              {editing && (
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-display font-semibold text-muted uppercase tracking-wide mb-1">📝 Бележки</label>
                  <textarea
                    className="input-base resize-none"
                    rows={2}
                    value={draft.notes || ''}
                    onChange={(e) => {
                      const { value } = e.currentTarget;
                      setDraft((prev) => ({ ...prev, notes: value }));
                    }}
                    placeholder="Допълнителни бележки..."
                  />
                </div>
              )}
              {!editing && comp.notes && (
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-display font-semibold text-muted uppercase tracking-wide mb-1">📝 Бележки</label>
                  <p className="text-sm font-sans text-foreground leading-relaxed">{comp.notes}</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}