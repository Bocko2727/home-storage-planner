
interface BlueprintProps {
  layoutHint: string;
  compartmentCount: number;
  statuses: string[];
}

const statusColor: Record<string, string> = {
  'Неизмерено': '#E2E8F0',
  'За подреждане': '#FDE68A',
  'Готово': '#A7F3D0',
};

const statusTextColor: Record<string, string> = {
  'Неизмерено': '#94A3B8',
  'За подреждане': '#92400E',
  'Готово': '#065F46',
};

function getLayout(hint: string, count: number, statuses: string[]): React.ReactNode {
  const color = (i: number) => statuses[i] ? statusColor[statuses[i]] : '#F1F5F9';
  const tcolor = (i: number) => statuses[i] ? statusTextColor[statuses[i]] : '#94A3B8';

  const cell = (i: number, label: string, style?: React.CSSProperties) => (
    <div
      key={i}
      style={{ background: color(i), color: tcolor(i), border: '1px solid rgba(0,0,0,0.08)', ...style }}
      className="rounded flex items-center justify-center text-[9px] font-display font-semibold text-center p-1 leading-tight"
      title={label}
    >
      <span className="truncate">{label}</span>
    </div>
  );

  if (hint.includes('top-surface') && hint.includes('3-stacked-open-shelves-right')) {
    return (
      <div className="flex flex-col gap-1 w-full">
        {cell(0, 'Плот', { height: 24 })}
        <div className="flex gap-1" style={{ height: 70 }}>
          <div className="flex flex-col gap-1" style={{ width: '45%' }}>
            {cell(1, 'Тясна ниша', { flex: 1 })}
            {cell(2, 'Шкафче', { flex: 2 })}
          </div>
          <div className="flex flex-col gap-1" style={{ width: '55%' }}>
            {cell(3, 'Рафт горен', { flex: 1 })}
            {cell(3, 'Рафт среден', { flex: 1 })}
            {cell(3, 'Рафт долен', { flex: 1 })}
          </div>
        </div>
      </div>
    );
  }

  if (hint.includes('large-deep-chest')) {
    return (
      <div className="flex flex-col gap-1 w-full">
        <div style={{ height: 16, background: '#E2E8F0', borderRadius: 4, border: '1px solid rgba(0,0,0,0.08)' }} />
        {cell(0, 'Основно корито', { height: 60 })}
      </div>
    );
  }

  if (hint.includes('tabletop')) {
    return (
      <div className="flex flex-col gap-1 w-full">
        {cell(0, 'Плот', { height: 28 })}
        {cell(0, 'Вътрешно отделение', { height: 44 })}
      </div>
    );
  }

  if (hint.includes('top-roof-space') && hint.includes('bottom-left-shoe-rack')) {
    return (
      <div className="flex flex-col gap-1 w-full">
        {cell(0, 'НАД шкафа', { height: 18 })}
        {cell(1, 'Горен рафт', { height: 18 })}
        {cell(2, 'Лост + Органайзер', { height: 24 })}
        {cell(3, 'Среден рафт', { height: 18 })}
        <div className="flex gap-1" style={{ height: 24 }}>
          <div style={{ flex: 1 }}>{cell(4, 'Обувки', {})}</div>
          <div style={{ flex: 1 }}>{cell(4, 'Препарати', {})}</div>
        </div>
      </div>
    );
  }

  if (hint.includes('4-stacked-drawers')) {
    return (
      <div className="flex flex-col gap-1 w-full">
        {cell(0, 'Плот', { height: 20 })}
        {[1, 2, 3, 4].map((i) => cell(i > count - 1 ? count - 1 : i, `Чекмедже ${i === 1 ? '1 ↑' : i === 4 ? '4 ↓' : i}`, { height: 22 }))}
      </div>
    );
  }

  if (hint.includes('open-niche') && hint.includes('bottom-drawer')) {
    return (
      <div className="flex flex-col gap-1 w-full">
        <div style={{ height: 14, background: '#F1F5F9', borderRadius: 4, border: '1px solid rgba(0,0,0,0.08)' }} />
        {cell(0, 'Ниша', { height: 36 })}
        {cell(1, 'Чекмедже', { height: 22 })}
      </div>
    );
  }

  if (hint.includes('full-top-shelf') && hint.includes('left-tall-hanging')) {
    return (
      <div className="flex flex-col gap-1 w-full">
        {cell(0, 'Горен рафт', { height: 18 })}
        <div className="flex gap-1" style={{ height: 70 }}>
          <div style={{ width: '45%' }}>{cell(1, 'Лява: Лост', { height: '100%' })}</div>
          <div style={{ width: '55%' }}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} style={{ height: '25%', paddingBottom: i < 3 ? 3 : 0 }}>
                {cell(2, i < 3 ? `Рафт ${i + 1}` : 'Кутия', {})}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Generic fallback grid
  const cols = Math.min(count, 3);
  return (
    <div className={`grid gap-1 w-full`} style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
      {Array.from({ length: count }).map((_, i) => cell(i, `Отд. ${i + 1}`, { height: 36 }))}
    </div>
  );
}

export default function FurnitureBlueprint({ layoutHint, compartmentCount, statuses }: BlueprintProps) {
  return (
    <div className="bg-surface border border-border rounded-xl p-3 w-full" style={{ minHeight: 100 }}>
      <p className="text-[9px] font-display font-semibold text-muted uppercase tracking-widest mb-2">Схема</p>
      {getLayout(layoutHint, compartmentCount, statuses)}
      <div className="flex gap-3 mt-2 flex-wrap">
        {[['Неизмерено', '#E2E8F0', '#94A3B8'], ['За подреждане', '#FDE68A', '#92400E'], ['Готово', '#A7F3D0', '#065F46']].map(([label, bg, tc]) => (
          <span key={label} className="flex items-center gap-1 text-[9px] font-display font-medium" style={{ color: tc }}>
            <span style={{ background: bg, border: '1px solid rgba(0,0,0,0.1)' }} className="w-3 h-3 rounded inline-block" />
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}