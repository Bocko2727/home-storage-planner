

import { useState } from 'react';
import { ChevronDown, ChevronUp, Plus, Trash2, LayoutGrid, List } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '../store/useAppStore';
import CompartmentCard from './CompartmentCard';
import FurnitureBlueprint from './FurnitureBlueprint';
import type { Furniture } from '../types';

interface Props {
  roomId: string;
  furniture: Furniture;
}

export default function FurnitureSection({ roomId, furniture }: Props) {
  const { addCompartment, deleteFurniture, toggleFurnitureCollapsed } = useAppStore();
  const [viewMode, setViewMode] = useState<'list' | 'blueprint'>('list');

  const statuses = furniture.compartments.map((c) => c.status);
  const doneCount = statuses.filter((s) => s === 'Готово').length;
  const total = statuses.length;

  return (
    <div className="bg-card border border-border rounded-2xl shadow-card overflow-hidden">
      {/* Furniture header */}
      <div
        className="flex items-center gap-3 px-4 py-3 bg-surface/50 cursor-pointer hover:bg-surface/80 transition-colors"
        onClick={() => toggleFurnitureCollapsed(roomId, furniture.id)}
      >
        <div className="flex-1 min-w-0">
          <h3 className="font-display font-bold text-sm text-foreground">{furniture.name}</h3>
          <p className="text-[11px] text-muted mt-0.5">
            {total} отделения · {doneCount}/{total} готови
          </p>
          {furniture.outerDimensions && (
            <p className="text-[11px] text-accent font-display font-medium mt-0.5">
              Външни габарити (Ш × Д × В): {furniture.outerDimensions}
            </p>
          )}
        </div>
        {/* Progress bar */}
        <div className="hidden sm:flex items-center gap-2">
          <div className="w-20 h-1.5 bg-border rounded-full overflow-hidden">
            <div
              className="h-full bg-success rounded-full transition-all duration-500"
              style={{ width: total ? `${(doneCount / total) * 100}%` : '0%' }}
            />
          </div>
          <span className="text-[10px] font-display text-muted tabular-nums">{total ? Math.round((doneCount / total) * 100) : 0}%</span>
        </div>
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => setViewMode((m) => m === 'list' ? 'blueprint' : 'list')}
            className={`p-1.5 rounded-lg transition-colors text-xs font-display ${viewMode === 'blueprint' ? 'bg-accent text-white' : 'hover:bg-surface text-muted'}`}
            data-tooltip={viewMode === 'list' ? 'Схема' : 'Списък'}
          >
            {viewMode === 'list' ? <LayoutGrid className="w-3.5 h-3.5" /> : <List className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={() => { if (confirm(`Изтрий "${furniture.name}"?`)) deleteFurniture(roomId, furniture.id); }}
            className="p-1.5 rounded-lg hover:bg-danger/10 text-muted hover:text-danger transition-colors"
            data-tooltip="Изтрий мебел"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          {furniture.collapsed ? <ChevronDown className="w-4 h-4 text-muted" /> : <ChevronUp className="w-4 h-4 text-muted" />}
        </div>
      </div>

      {/* Body */}
      <AnimatePresence>
        {!furniture.collapsed && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="p-4 space-y-3">
              {viewMode === 'blueprint' && (
                <FurnitureBlueprint
                  layoutHint={furniture.layoutHint}
                  compartmentCount={furniture.compartments.length}
                  statuses={statuses}
                />
              )}
              <div className="space-y-2">
                {furniture.compartments.map((comp, i) => (
                  <CompartmentCard
                    key={comp.id}
                    roomId={roomId}
                    furnitureId={furniture.id}
                    comp={comp}
                    index={i}
                    total={furniture.compartments.length}
                  />
                ))}
              </div>
              <button
                onClick={() => addCompartment(roomId, furniture.id)}
                className="w-full py-2.5 border border-dashed border-border rounded-xl text-xs font-display font-medium text-muted hover:border-accent hover:text-accent hover:bg-accent/5 transition-all flex items-center justify-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                Добави отделение
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}