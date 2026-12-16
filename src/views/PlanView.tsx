
import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, AlertCircle } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

interface ActionItem {
  id: string;
  room: string;
  furniture: string;
  compartment: string;
  current: string;
  plan: string;
  status: string;
  priority: 'high' | 'medium' | 'low';
}

export default function PlanView() {
  const { rooms } = useAppStore();

  const actions: ActionItem[] = useMemo(() => {
    const items: ActionItem[] = [];
    for (const room of rooms) {
      for (const f of room.furniture) {
        for (const c of f.compartments) {
          if (c.status !== 'Готово' && (c.current || c.plan)) {
            const needsMove = c.current && c.plan && c.current !== c.plan;
            const needsPlan = !c.current && c.plan;
            const noplan = c.current && !c.plan;
            items.push({
              id: c.id,
              room: `${room.emoji} ${room.name}`,
              furniture: f.name,
              compartment: c.name,
              current: c.current,
              plan: c.plan,
              status: c.status,
              priority: needsMove ? 'high' : needsPlan ? 'medium' : 'low',
            });
          }
        }
      }
    }
    return items.sort((a, b) => {
      const order: Record<string, number> = { high: 0, medium: 1, low: 2 };
      return order[a.priority] - order[b.priority];
    });
  }, [rooms]);

  const byRoom = useMemo(() => {
    const map: Record<string, ActionItem[]> = {};
    for (const a of actions) {
      if (!map[a.room]) map[a.room] = [];
      map[a.room].push(a);
    }
    return map;
  }, [actions]);

  const priorityStyle: Record<string, { bg: string; border: string; badge: string; badgeCls: string }> = {
    high: { bg: '#FFF7ED', border: '#FED7AA', badge: 'Премести', badgeCls: 'bg-orange-100 text-orange-800 border-orange-200' },
    medium: { bg: '#F0FDF4', border: '#BBF7D0', badge: 'Организирай', badgeCls: 'bg-green-100 text-green-800 border-green-200' },
    low: { bg: '#FEF9C3', border: '#FDE68A', badge: 'Планирай', badgeCls: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
  };

  const totalActions = actions.length;
  const highCount = actions.filter((a) => a.priority === 'high').length;

  return (
    <div className="space-y-5">
      {/* Summary */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-card border border-border rounded-xl p-3 text-center shadow-card">
          <div className="text-2xl font-display font-black text-foreground tabular-nums">{totalActions}</div>
          <div className="text-[10px] font-display font-semibold text-muted mt-0.5">Общо действия</div>
        </div>
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-3 text-center shadow-card">
          <div className="text-2xl font-display font-black text-orange-800 tabular-nums">{highCount}</div>
          <div className="text-[10px] font-display font-semibold text-orange-600 mt-0.5">За преместване</div>
        </div>
        <div className="bg-card border border-border rounded-xl p-3 text-center shadow-card">
          <div className="text-2xl font-display font-black text-foreground tabular-nums">{Object.keys(byRoom).length}</div>
          <div className="text-[10px] font-display font-semibold text-muted mt-0.5">Стаи засегнати</div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex gap-3 flex-wrap">
        {[
          { key: 'high', label: '🔄 Премести предметите' },
          { key: 'medium', label: '✅ Организирай' },
          { key: 'low', label: '📋 Нуждае се от план' },
        ].map(({ key, label }) => {
          const s = priorityStyle[key];
          return (
            <span
              key={key}
              className="text-[11px] font-display font-medium px-2.5 py-1 rounded-full border"
              style={{ background: s.bg, borderColor: s.border }}
            >
              {label}
            </span>
          );
        })}
      </div>

      {/* Actions by room */}
      {Object.entries(byRoom).map(([roomName, items]) => (
        <motion.div
          key={roomName}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-border rounded-2xl shadow-card overflow-hidden"
        >
          <div className="px-4 py-3 bg-surface/60 border-b border-border">
            <h3 className="font-display font-bold text-sm text-foreground">{roomName}</h3>
            <p className="text-[11px] text-muted mt-0.5">{items.length} действия</p>
          </div>
          <div className="p-3 space-y-2">
            {items.map((item, i) => {
              const s = priorityStyle[item.priority];
              return (
                <div
                  key={item.id}
                  className="rounded-xl p-3 border"
                  style={{ background: s.bg, borderColor: s.border }}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <span className="font-display font-semibold text-xs text-foreground">{item.compartment}</span>
                      <span className="text-[10px] text-muted ml-2 font-display">{item.furniture}</span>
                    </div>
                    <span className={`text-[10px] font-display font-semibold px-2 py-0.5 rounded-full border shrink-0 ${s.badgeCls}`}>
                      {s.badge}
                    </span>
                  </div>
                  {item.current && item.plan && (
                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="text-xs font-sans text-foreground/80 bg-card/70 rounded-lg px-2 py-1 border border-white/50 max-w-[200px]">
                        <span className="text-[9px] font-display text-muted block mb-0.5">СЕГА</span>
                        {item.current}
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-muted shrink-0" />
                      <div className="text-xs font-sans text-foreground/80 bg-card/70 rounded-lg px-2 py-1 border border-white/50 max-w-[200px]">
                        <span className="text-[9px] font-display text-muted block mb-0.5">ПЛАН</span>
                        {item.plan}
                      </div>
                    </div>
                  )}
                  {!item.current && item.plan && (
                    <div className="text-xs font-sans text-foreground/80">
                      <span className="text-[9px] font-display text-muted">ПЛАН: </span>{item.plan}
                    </div>
                  )}
                  {item.current && !item.plan && (
                    <div className="flex items-center gap-1.5 text-xs text-orange-700">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span className="font-sans">Съдържа: {item.current} — необходим план</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </motion.div>
      ))}

      {actions.length === 0 && (
        <div className="bg-surface border border-dashed border-border rounded-2xl p-10 text-center">
          <div className="text-4xl mb-3">🎉</div>
          <h3 className="font-display font-bold text-base text-foreground">Всичко е готово!</h3>
          <p className="text-sm text-muted mt-1 font-sans">Всички отделения са организирани.</p>
        </div>
      )}
    </div>
  );
}