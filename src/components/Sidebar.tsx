


import { useState } from 'react';
import { Home, Calculator, ArrowRight, ShoppingCart, Search, Package, Lightbulb, Moon, Sun } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

const TABS = [
  { id: 'rooms', label: 'Стаи', icon: Home, desc: 'Всички стаи и мебели' },
  { id: 'optimizer', label: 'Оптимизатор', icon: Calculator, desc: 'Колко кутии се побират' },
  { id: 'lighting', label: 'Осветление', icon: Lightbulb, desc: 'Лампи и LED ленти' },
  { id: 'plan', label: 'План за действие', icon: ArrowRight, desc: 'Какво да преместиш' },
  { id: 'shopping', label: 'За купуване', icon: ShoppingCart, desc: 'Списък с органайзери' },
  { id: 'search', label: 'Търсене', icon: Search, desc: 'Намери всеки предмет' },
] as const;

export default function Sidebar() {
  const { activeTab, setActiveTab, rooms } = useAppStore();
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));

  const allComps = rooms.flatMap((r) => r.furniture.flatMap((f) => f.compartments));
  const doneCount = allComps.filter((c) => c.status === 'Готово').length;
  const total = allComps.length;

  return (
    <aside className="hidden md:flex flex-col w-56 bg-card border-r border-border h-screen sticky top-0 shrink-0">
      {/* Logo */}
      <div className="px-4 py-5 border-b border-border">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-accent flex items-center justify-center shrink-0">
            <Package className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="font-display font-black text-sm text-foreground leading-tight">Home Storage</div>
            <div className="font-display text-[10px] text-muted">Planner</div>
          </div>
        </div>
        {/* Overall progress */}
        <div className="mt-3">
          <div className="flex justify-between text-[10px] font-display text-muted mb-1">
            <span>Общ прогрес</span>
            <span className="tabular-nums">{total ? Math.round((doneCount / total) * 100) : 0}%</span>
          </div>
          <div className="h-1.5 bg-border rounded-full overflow-hidden">
            <div
              className="h-full bg-success rounded-full transition-all duration-700"
              style={{ width: total ? `${(doneCount / total) * 100}%` : '0%' }}
            />
          </div>
          <div className="text-[10px] text-muted mt-1 font-display">{doneCount}/{total} отделения готови</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3 px-2 overflow-y-auto">
        {TABS.map(({ id, label, icon: Icon, desc }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl mb-0.5 text-left transition-all ${
                active
                  ? 'bg-accent/10 text-accent'
                  : 'text-muted hover:bg-surface hover:text-foreground'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-accent' : ''}`} />
              <div>
                <div className={`font-display font-semibold text-xs leading-tight ${active ? 'text-accent' : ''}`}>{label}</div>
              </div>
            </button>
          );
        })}
      </nav>

      {/* Status legend */}
      <div className="px-3 py-4 border-t border-border">
        <div className="flex items-center justify-between mb-2">
          <p className="text-[10px] font-display font-semibold text-muted uppercase tracking-wide">Статус</p>
          <button
            onClick={() => {
              const next = document.documentElement.classList.toggle('dark');
              localStorage.setItem('theme', next ? 'dark' : 'light');
              setDark(next);
            }}
            className="p-1.5 rounded-lg text-muted hover:text-foreground hover:bg-surface transition-colors"
            aria-label="Превключи тъмна тема"
          >
            {dark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>
        </div>
        {[
          { dot: 'bg-[#94A3B8]', label: 'Неизмерено', count: allComps.filter((c) => c.status === 'Неизмерено').length },
          { dot: 'bg-[#F59E0B]', label: 'За подреждане', count: allComps.filter((c) => c.status === 'За подреждане').length },
          { dot: 'bg-[#3B82F6]', label: 'Готово', count: doneCount },
        ].map(({ dot, label, count }) => (
          <div key={label} className="flex items-center justify-between py-0.5">
            <div className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${dot}`} />
              <span className="text-[11px] font-display text-muted">{label}</span>
            </div>
            <span className="text-[11px] font-display font-semibold text-foreground tabular-nums">{count}</span>
          </div>
        ))}
      </div>
    </aside>
  );
}