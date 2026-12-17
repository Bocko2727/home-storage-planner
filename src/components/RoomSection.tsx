

import { useState } from 'react';
import { ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '../store/useAppStore';
import FurnitureSection from './FurnitureSection';
import type { Room } from '../types';

interface Props {
  room: Room;
}

export default function RoomSection({ room }: Props) {
  const { addFurniture, deleteRoom, toggleRoomCollapsed } = useAppStore();
  const [addingFurniture, setAddingFurniture] = useState(false);
  const [newFurnitureName, setNewFurnitureName] = useState('');

  const allComps = room.furniture.flatMap((f) => f.compartments);
  const doneCount = allComps.filter((c) => c.status === 'Готово').length;
  const total = allComps.length;

  function handleAddFurniture() {
    const name = newFurnitureName.trim();
    if (!name) return;
    addFurniture(room.id, name);
    setNewFurnitureName('');
    setAddingFurniture(false);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-border shadow-elevated bg-card overflow-hidden"
    >
      {/* Room header */}
      <div
        className="flex items-center gap-3 px-5 py-4 cursor-pointer select-none bg-surface"
        onClick={() => toggleRoomCollapsed(room.id)}
      >
        <span className="text-2xl">{room.emoji}</span>
        <div className="flex-1 min-w-0">
          <h2 className="font-display font-bold text-base text-foreground">{room.name}</h2>
          <p className="text-xs text-muted mt-0.5">
            {room.furniture.length} {room.furniture.length === 1 ? 'мебел' : room.furniture.length < 5 ? 'мебела' : 'мебели'} · {total} отделения · {doneCount}/{total} готови
          </p>
        </div>
        {/* Mini progress */}
        <div className="hidden sm:flex flex-col items-end gap-1">
          <div className="flex gap-1">
            {allComps.slice(0, 12).map((c) => (
              <div
                key={c.id}
                className="w-2 h-2 rounded-sm"
                style={{ background: c.status === 'Готово' ? '#3B82F6' : c.status === 'За подреждане' ? '#F59E0B' : '#E2E8F0' }}
              />
            ))}
            {allComps.length > 12 && <span className="text-[9px] text-muted">+{allComps.length - 12}</span>}
          </div>
          <span className="text-[10px] font-display text-muted tabular-nums">
            {total ? Math.round((doneCount / total) * 100) : 0}% готово
          </span>
        </div>
        <div className="flex items-center gap-1 ml-2" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => { if (confirm(`Изтрий стая "${room.name}"?`)) deleteRoom(room.id); }}
            className="p-1.5 rounded-lg hover:bg-danger/10 text-muted hover:text-danger transition-colors"
            data-tooltip="Изтрий стая"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          {room.collapsed
            ? <ChevronDown className="w-4 h-4 text-muted" />
            : <ChevronUp className="w-4 h-4 text-muted" />}
        </div>
      </div>

      <AnimatePresence>
        {!room.collapsed && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="p-4 space-y-3">
              {room.furniture.map((f) => (
                <FurnitureSection key={f.id} roomId={room.id} furniture={f} />
              ))}

              {/* Add furniture */}
              {addingFurniture ? (
                <div className="flex gap-2">
                  <input
                    autoFocus
                    className="input-base flex-1"
                    placeholder="Наименование на мебела..."
                    value={newFurnitureName}
                    onChange={(e) => setNewFurnitureName(e.currentTarget.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleAddFurniture(); if (e.key === 'Escape') setAddingFurniture(false); }}
                  />
                  <button onClick={handleAddFurniture} className="px-3 py-2 bg-accent text-white rounded-lg text-sm font-display font-semibold hover:bg-blue-700 transition-colors">
                    Добави
                  </button>
                  <button onClick={() => setAddingFurniture(false)} className="px-3 py-2 bg-surface border border-border rounded-lg text-sm font-display text-muted hover:bg-border transition-colors">
                    Отмени
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setAddingFurniture(true)}
                  className="w-full py-2.5 border border-dashed border-border rounded-xl text-xs font-display font-medium text-muted hover:border-accent hover:text-accent hover:bg-accent/5 transition-all flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Добави мебел
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}