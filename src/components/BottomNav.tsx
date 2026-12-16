

import { Home, Calculator, ArrowRight, ShoppingCart, Search, Lightbulb } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

const TABS = [
  { id: 'rooms', label: 'Стаи', icon: Home },
  { id: 'optimizer', label: 'Място', icon: Calculator },
  { id: 'lighting', label: 'Светлина', icon: Lightbulb },
  { id: 'plan', label: 'План', icon: ArrowRight },
  { id: 'shopping', label: 'Пазар', icon: ShoppingCart },
  { id: 'search', label: 'Търси', icon: Search },
] as const;

export default function BottomNav() {
  const { activeTab, setActiveTab } = useAppStore();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border safe-area-pb md:hidden">
      <div className="flex">
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex-1 flex flex-col items-center gap-0.5 py-2.5 transition-colors ${
                active ? 'text-accent' : 'text-muted hover:text-foreground'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className={`text-[9px] font-display font-semibold ${active ? 'text-accent' : ''}`}>{label}</span>
              {active && <div className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-accent rounded-full" />}
            </button>
          );
        })}
      </div>
    </nav>
  );
}