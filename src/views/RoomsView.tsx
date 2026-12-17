


import { useCallback, useMemo, useState, useSyncExternalStore } from 'react';
import { Plus, Download, Upload, RotateCcw, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAppStore } from '../store/useAppStore';
import RoomSection from '../components/RoomSection';
import { buildMarkdown, downloadText } from '../lib/backup';
import { getStorageHealth, subscribeStorageHealth } from '../lib/safeStorage';

const QUICK_ROOMS = [
  { name: 'Кухня', emoji: '🍳' },
  { name: 'Баня', emoji: '🚿' },
  { name: 'Тераса', emoji: '🌿' },
  { name: 'Работно бюро', emoji: '💻' },
  { name: 'Детска стая', emoji: '🧸' },
  { name: 'Мазе / Склад', emoji: '📦' },
];

export default function RoomsView() {
  const { rooms, lamps, addRoom, resetData, importBackup, exportBackup } = useAppStore();
  const [showAddRoom, setShowAddRoom] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customEmoji, setCustomEmoji] = useState('🏠');
  const [confirmReset, setConfirmReset] = useState(false);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const storage = useSyncExternalStore(subscribeStorageHealth, getStorageHealth, getStorageHealth);

  const today = new Date().toISOString().slice(0, 10);

  const exportJSON = useCallback(() => {
    const ok = downloadText('home-storage-' + today + '.json', exportBackup(), 'application/json');
    setNotice(ok ? { kind: 'ok', text: 'JSON копието е свалено.' } : { kind: 'error', text: 'Браузърът блокира изтеглянето.' });
  }, [exportBackup, today]);

  const exportMarkdown = useCallback(() => {
    const ok = downloadText('home-storage-' + today + '.md', buildMarkdown(rooms, lamps), 'text/markdown');
    setNotice(ok ? { kind: 'ok', text: 'Markdown файлът е свален.' } : { kind: 'error', text: 'Браузърът блокира изтеглянето.' });
  }, [rooms, lamps, today]);

  const handleImport = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const result = importBackup(text);
      setNotice(result.ok
        ? { kind: 'ok', text: 'Данните са внесени успешно.' }
        : { kind: 'error', text: result.error || 'Грешка при четене на файла.' });
    };
    reader.onerror = () => setNotice({ kind: 'error', text: 'Грешка при четене на файла.' });
    reader.readAsText(file);
    input.value = '';
  }, [importBackup]);

  const counts = useMemo(() => {
    let done = 0;
    let order = 0;
    let unset = 0;
    for (const r of rooms) {
      for (const f of r.furniture) {
        for (const c of f.compartments) {
          if (c.status === 'Готово') done += 1;
          else if (c.status === 'За подреждане') order += 1;
          else unset += 1;
        }
      }
    }
    return { done, order, unset };
  }, [rooms]);
  const doneCount = counts.done;
  const orderCount = counts.order;
  const unsetCount = counts.unset;

  return (
    <div className="space-y-5">
      {/* Stats bar */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Неизмерено', count: unsetCount, color: '#94A3B8', bg: 'var(--chip-bg)' },
          { label: 'За подреждане', count: orderCount, color: '#92400E', bg: '#FFFBEB' },
          { label: 'Готово', count: doneCount, color: '#065F46', bg: '#ECFDF5' },
        ].map(({ label, count, color, bg }) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-xl p-3 text-center shadow-card"
            style={{ background: bg, border: `1px solid ${color}30` }}
          >
            <div className="text-2xl font-display font-black tabular-nums" style={{ color }}>{count}</div>
            <div className="text-[10px] font-display font-semibold mt-0.5" style={{ color }}>{label}</div>
          </motion.div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setShowAddRoom((x) => !x)}
          aria-expanded={showAddRoom}
          className="flex items-center gap-1.5 px-3 min-h-[44px] bg-accent text-white rounded-xl text-xs font-display font-semibold hover:bg-blue-700 transition-colors shadow-card focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        >
          <Plus className="w-3.5 h-3.5" />
          Нова стая
        </button>
        <button type="button" onClick={exportJSON} className="flex items-center gap-1.5 px-3 min-h-[44px] bg-surface border border-border rounded-xl text-xs font-display font-medium text-foreground hover:bg-border transition-colors focus-visible:ring-2 focus-visible:ring-accent">
          <Download className="w-3.5 h-3.5" />
          JSON
        </button>
        <button type="button" onClick={exportMarkdown} className="flex items-center gap-1.5 px-3 min-h-[44px] bg-surface border border-border rounded-xl text-xs font-display font-medium text-foreground hover:bg-border transition-colors focus-visible:ring-2 focus-visible:ring-accent">
          <Download className="w-3.5 h-3.5" />
          Markdown
        </button>
        <label className="flex items-center gap-1.5 px-3 min-h-[44px] bg-surface border border-border rounded-xl text-xs font-display font-medium text-foreground hover:bg-border transition-colors cursor-pointer focus-within:ring-2 focus-within:ring-accent">
          <Upload className="w-3.5 h-3.5" />
          Импорт JSON
          <input type="file" accept=".json,application/json" className="sr-only" onChange={handleImport} />
        </label>
        {confirmReset ? (
          <div className="flex items-center gap-2 ml-auto" role="alertdialog" aria-label="Потвърждение за нулиране">
            <span className="text-xs font-display text-foreground">Нулиране до начални данни?</span>
            <button
              type="button"
              onClick={() => { resetData(); setConfirmReset(false); setNotice({ kind: 'ok', text: 'Данните са върнати към началните.' }); }}
              className="px-3 min-h-[44px] bg-danger text-white rounded-xl text-xs font-display font-semibold hover:opacity-90 transition-opacity focus-visible:ring-2 focus-visible:ring-danger focus-visible:ring-offset-2"
            >
              Да, нулирай
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-3 min-h-[44px] bg-surface border border-border rounded-xl text-xs font-display font-medium text-foreground hover:bg-border transition-colors focus-visible:ring-2 focus-visible:ring-accent"
            >
              Отказ
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="flex items-center gap-1.5 px-3 min-h-[44px] bg-surface border border-border rounded-xl text-xs font-display font-medium text-muted hover:bg-border transition-colors ml-auto focus-visible:ring-2 focus-visible:ring-accent"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Нулиране
          </button>
        )}
      </div>

      {storage === 'memory-only' && (
        <div role="status" className="flex items-start gap-2 rounded-xl border border-warning/40 bg-warning/10 px-3 py-2.5 text-xs font-display text-foreground">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>Браузърът не позволява запис в паметта му. Промените ще се запазят само докато страницата е отворена. Свалете JSON копие.</span>
        </div>
      )}

      {notice && (
        <div
          role={notice.kind === 'error' ? 'alert' : 'status'}
          className={'flex items-start justify-between gap-2 rounded-xl border px-3 py-2.5 text-xs font-display break-words ' + (notice.kind === 'error' ? 'border-danger/40 bg-danger/10 text-danger' : 'border-success/40 bg-success/10 text-foreground')}
        >
          <span>{notice.text}</span>
          <button type="button" onClick={() => setNotice(null)} className="shrink-0 underline min-h-[24px]">Затвори</button>
        </div>
      )}

      {/* Add room panel */}
      {showAddRoom && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-border rounded-2xl p-4 shadow-elevated"
        >
          <h3 className="font-display font-bold text-sm text-foreground mb-3">Добави стая</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
            {QUICK_ROOMS.map((r) => (
              <button
                key={r.name}
                onClick={() => { addRoom(r.name, r.emoji); setShowAddRoom(false); }}
                className="flex items-center gap-2 px-3 py-2.5 bg-surface border border-border rounded-xl text-xs font-display font-medium text-foreground hover:border-accent hover:bg-accent/5 transition-all text-left"
              >
                <span className="text-lg">{r.emoji}</span>
                {r.name}
              </button>
            ))}
          </div>
          <div className="flex gap-2 items-center">
            <span className="text-lg">
              <input className="input-base w-14 text-center text-lg p-1" value={customEmoji} onChange={(e) => setCustomEmoji(e.currentTarget.value)} maxLength={2} />
            </span>
            <input
              className="input-base flex-1"
              placeholder="Собствено наименование..."
              value={customName}
              onChange={(e) => setCustomName(e.currentTarget.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && customName.trim()) { addRoom(customName.trim(), customEmoji); setCustomName(''); setShowAddRoom(false); }
              }}
            />
            <button
              onClick={() => { if (customName.trim()) { addRoom(customName.trim(), customEmoji); setCustomName(''); setShowAddRoom(false); } }}
              className="px-3 py-2 bg-accent text-white rounded-lg text-sm font-display font-semibold hover:bg-blue-700 transition-colors"
            >
              Добави
            </button>
          </div>
        </motion.div>
      )}

      {/* Rooms */}
      {rooms.length === 0 && (
        <div className="bg-card border border-dashed border-border rounded-2xl p-8 text-center">
          <p className="font-display font-bold text-sm text-foreground">Още няма стаи</p>
          <p className="text-xs text-muted mt-1">Добавете първата стая или върнете началните данни.</p>
        </div>
      )}
      {rooms.map((room) => (
        <RoomSection key={room.id} room={room} />
      ))}
    </div>
  );
}
