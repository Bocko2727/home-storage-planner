
import { lazy, Suspense } from 'react';
import { useAppStore } from '../store/useAppStore';
import Sidebar from '../components/Sidebar';
import BottomNav from '../components/BottomNav';

// Views are code-split: each tab's JS loads on first visit, not upfront.
const RoomsView = lazy(() => import('../views/RoomsView'));
const OptimizerView = lazy(() => import('../views/OptimizerView'));
const LightingView = lazy(() => import('../views/LightingView'));
const PlanView = lazy(() => import('../views/PlanView'));
const ShoppingView = lazy(() => import('../views/ShoppingView'));
const SearchView = lazy(() => import('../views/SearchView'));

const TAB_TITLES: Record<string, string> = {
  rooms: '🏠 Стаи и мебели',
  optimizer: '📐 Оптимизатор на пространството',
  lighting: '💡 Оптимизатор на осветлението',
  plan: '🔄 План за преместване',
  shopping: '🛒 За купуване',
  search: '🔍 Търсене',
};

const VIEWS: Record<string, React.ComponentType> = {
  rooms: RoomsView,
  optimizer: OptimizerView,
  lighting: LightingView,
  plan: PlanView,
  shopping: ShoppingView,
  search: SearchView,
};

function ViewFallback() {
  return (
    <div className="py-16 text-center text-muted-foreground" role="status" aria-busy="true">
      Зареждане…
    </div>
  );
}

export default function Home() {
  const { activeTab } = useAppStore();
  const ActiveView = VIEWS[activeTab] ?? RoomsView;

  return (
    <div className="flex min-h-screen bg-surface">
      <Sidebar />

      {/* Main */}
      <main className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {/* Top bar */}
        <header className="bg-card border-b border-border px-4 py-3 md:px-6 sticky top-0 z-40">
          <h1 className="font-display font-bold text-sm text-foreground">{TAB_TITLES[activeTab] ?? TAB_TITLES.rooms}</h1>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-4 py-5 md:px-6 pb-24 md:pb-6">
          <div className="max-w-3xl mx-auto">
            <Suspense fallback={<ViewFallback />}>
              <ActiveView />
            </Suspense>
          </div>
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
