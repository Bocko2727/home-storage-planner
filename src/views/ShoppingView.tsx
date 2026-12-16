
import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ShoppingCart, Check, Ruler, Lightbulb, Download } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { isOwnedLighting, parseKelvin } from '../lib/lighting';
import { parseDims } from '../lib/optimizer';

type ShopGroup = 'IKEA' | 'JYSK' | 'Pepco / Техника';
const GROUPS: ShopGroup[] = ['IKEA', 'JYSK', 'Pepco / Техника'];

interface ShopItem {
  id: string;
  title: string;
  kind: 'organizer' | 'light';
  group: ShopGroup;
  compartment: string;
  furniture: string;
  room: string;
  dimensions: string;
  kelvin: number | null;
}

const STORAGE_KEY = 'home-storage-shopping-checked-v1';

function loadChecked(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

/** Разделя по „+“ и по запетаи извън скоби. */
function splitItems(text: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = '';
  for (const ch of text) {
    if (ch === '(') depth++;
    if (ch === ')') depth = Math.max(0, depth - 1);
    if ((ch === '+' || ch === ',') && depth === 0) {
      if (cur.trim()) out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

function groupOf(text: string): ShopGroup {
  if (/ikea/i.test(text)) return 'IKEA';
  if (/jysk/i.test(text) || /вакуум/i.test(text)) return 'JYSK';
  return 'Pepco / Техника';
}

export default function ShoppingView() {
  const { rooms } = useAppStore();
  const [checked, setChecked] = useState<Record<string, boolean>>(loadChecked);

  function toggle(id: string) {
    setChecked((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* пространството за съхранение е пълно */
      }
      return next;
    });
  }

  const items: ShopItem[] = useMemo(() => {
    const result: ShopItem[] = [];
    for (const room of rooms) {
      for (const f of room.furniture) {
        for (const c of f.compartments) {
          const dims = parseDims(c.dimensions) ? c.dimensions : '';
          const base = { compartment: c.name, furniture: f.name, room: room.emoji + ' ' + room.name, dimensions: dims };
          for (const org of splitItems(c.organizers || '')) {
            result.push({ ...base, id: c.id + '|o|' + org, title: org, kind: 'organizer', group: groupOf(org), kelvin: null });
          }
          const light = (c.lighting || '').trim();
          if (light && !isOwnedLighting(light)) {
            result.push({ ...base, id: c.id + '|l|' + light, title: light.replace(/\s*\(\d{4}K\)\s*$/i, ''), kind: 'light', group: 'Pepco / Техника', kelvin: parseKelvin(light), dimensions: '' });
          }
        }
      }
    }
    return result;
  }, [rooms]);

  const byGroup = useMemo(() => {
    const map: Record<ShopGroup, ShopItem[]> = { IKEA: [], JYSK: [], 'Pepco / Техника': [] };
    for (const item of items) map[item.group].push(item);
    return map;
  }, [items]);

  const totalChecked = items.filter((i) => checked[i.id]).length;
  const totalItems = items.length;

  function exportShoppingList() {
    let md = '# 🛒 Списък за купуване\n\n';
    for (const g of GROUPS) {
      if (byGroup[g].length === 0) continue;
      md += '## ' + g + '\n\n';
      for (const item of byGroup[g]) {
        md += '- [' + (checked[item.id] ? 'x' : ' ') + '] **' + item.title + '**' + (item.kelvin ? ' (' + item.kelvin + 'K)' : '') + '\n';
        md += '  - Къде: ' + item.room + ' · ' + item.furniture + ' · ' + item.compartment + '\n';
        if (item.dimensions) md += '  - Макс. размери (В × Ш × Д): ' + item.dimensions + '\n';
        md += '\n';
      }
    }
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'shopping-list.md';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-5">
      <div className="bg-card border border-border rounded-2xl shadow-card p-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
              <ShoppingCart className="w-5 h-5 text-accent" />
            </div>
            <div>
              <h2 className="font-display font-bold text-base text-foreground">За купуване</h2>
              <p className="text-xs text-muted">{totalChecked}/{totalItems} купени · по магазини</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-28 h-2 bg-border rounded-full overflow-hidden">
              <div className="h-full bg-success rounded-full transition-all duration-500" style={{ width: totalItems ? `${(totalChecked / totalItems) * 100}%` : '0%' }} />
            </div>
            <button
              onClick={exportShoppingList}
              className="flex items-center gap-1.5 px-3 py-2 bg-surface border border-border rounded-xl text-xs font-display font-medium text-foreground hover:bg-border transition-colors"
            >
              <Download className="w-3.5 h-3.5" /> Изтегли
            </button>
          </div>
        </div>
      </div>

      {GROUPS.map((g) => {
        const list = byGroup[g];
        if (list.length === 0) return null;
        return (
          <motion.section
            key={g}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="bg-card border border-border rounded-2xl shadow-card overflow-hidden"
          >
            <div className="px-4 py-3 bg-surface/60 border-b border-border flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-sm text-foreground">{g}</h3>
                <p className="text-[11px] text-muted mt-0.5">{list.length} артикула</p>
              </div>
              <span className="text-xs font-display text-muted tabular-nums">{list.filter((i) => checked[i.id]).length}/{list.length} ✓</span>
            </div>
            <div className="divide-y divide-border">
              {list.map((item) => (
                <div key={item.id} className={`flex items-start gap-3 px-4 py-3 transition-colors ${checked[item.id] ? 'bg-success/5' : 'hover:bg-surface/50'}`}>
                  <button
                    onClick={() => toggle(item.id)}
                    aria-label={'Отметни ' + item.title}
                    aria-pressed={!!checked[item.id]}
                    className={`mt-0.5 w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all ${checked[item.id] ? 'bg-success border-success' : 'border-border hover:border-success'}`}
                  >
                    {checked[item.id] && <Check className="w-3 h-3 text-white" />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-display font-semibold break-words ${checked[item.id] ? 'line-through text-muted' : 'text-foreground'}`}>
                      {item.kind === 'light' && <Lightbulb className="inline w-3.5 h-3.5 mr-1 text-accent align-[-2px]" />}
                      {item.title}
                      {item.kelvin ? <span className="ml-2 text-[10px] font-semibold text-muted">{item.kelvin}K</span> : null}
                    </p>
                    <p className="text-[11px] text-muted mt-0.5 font-display">{item.room} · {item.furniture} · {item.compartment}</p>
                    {item.kind === 'organizer' && (
                      item.dimensions ? (
                        <div className="flex items-center gap-1 mt-1">
                          <Ruler className="w-3 h-3 text-accent" />
                          <span className="text-[11px] text-accent font-display font-medium">Макс. В × Ш × Д: {item.dimensions}</span>
                        </div>
                      ) : (
                        <p className="text-[11px] text-[#92400E] font-display mt-1">Първо измерете отделението, за да знаете максималните размери.</p>
                      )
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.section>
        );
      })}

      {items.length === 0 && (
        <div className="bg-surface border border-dashed border-border rounded-2xl p-10 text-center">
          <div className="text-4xl mb-3">🛒</div>
          <h3 className="font-display font-bold text-base text-foreground">Нищо за купуване</h3>
          <p className="text-sm text-muted mt-1 font-sans">Добави органайзери или осветление в отделенията, за да се появят тук.</p>
        </div>
      )}
    </div>
  );
}