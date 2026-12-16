

import type { CompartmentStatus } from '../types';

interface Props {
  status: CompartmentStatus;
  size?: 'sm' | 'md';
}

const cfg: Record<CompartmentStatus, { label: string; cls: string; dot: string }> = {
  'Неизмерено': { label: 'Неизмерено', cls: 'status-unset', dot: 'bg-[#94A3B8]' },
  'За подреждане': { label: 'За подреждане', cls: 'status-order', dot: 'bg-[#F59E0B]' },
  'Готово': { label: 'Готово', cls: 'status-done', dot: 'bg-[#3B82F6]' },
};

export default function StatusBadge({ status, size = 'md' }: Props) {
  const { label, cls, dot } = cfg[status];
  const px = size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs';
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-display font-medium ${px} ${cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  );
}