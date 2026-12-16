
import type { Dims, FitResult } from '../lib/optimizer';
import { fmt } from '../lib/optimizer';

interface Props {
  space: Dims;
  box: Dims;
  fit: FitResult;
}

interface FrameProps {
  title: string;
  axisX: string;
  axisY: string;
  ratio: number;
  children: React.ReactNode;
}

function Frame({ title, axisX, axisY, ratio, children }: FrameProps) {
  const widthPx = Math.max(150, Math.min(440, 200 * ratio));
  return (
    <figure className="min-w-0">
      <figcaption className="text-[11px] font-display font-semibold text-muted mb-1.5">{title}</figcaption>
      <div className="flex items-stretch gap-2">
        <div className="flex items-center">
          <span className="text-[10px] font-display text-muted tabular-nums [writing-mode:vertical-rl] rotate-180">{axisY}</span>
        </div>
        <div className="min-w-0 flex-1">
          <div
            className="relative bg-surface border-2 border-primary/60 rounded-md overflow-hidden"
            style={{ width: '100%', maxWidth: widthPx, aspectRatio: String(ratio) }}
          >
            {children}
          </div>
          <div className="text-[10px] font-display text-muted tabular-nums mt-1" style={{ maxWidth: widthPx }}>{axisX}</div>
        </div>
      </div>
    </figure>
  );
}

export default function FitDiagram({ space, box, fit }: Props) {
  if (fit.count < 1) {
    return (
      <div className="rounded-xl border border-dashed border-danger/40 bg-danger/5 p-4 text-sm font-sans text-danger">
        Тази кутия не се побира в отделението, нито завъртяна на 90°.
      </div>
    );
  }
  const topCells = fit.cols * fit.rows;
  const frontCells = fit.cols * fit.layers;
  const topRatio = space.w / space.d;
  const frontRatio = space.w / space.h;

  const topItems: { key: string; left: number; top: number }[] = [];
  if (topCells <= 400) {
    for (let r = 0; r < fit.rows; r++) {
      for (let c = 0; c < fit.cols; c++) {
        topItems.push({ key: r + '-' + c, left: (c * fit.boxW) / space.w, top: (r * fit.boxD) / space.d });
      }
    }
  }
  const frontItems: { key: string; left: number; bottom: number }[] = [];
  if (frontCells <= 400) {
    for (let l = 0; l < fit.layers; l++) {
      for (let c = 0; c < fit.cols; c++) {
        frontItems.push({ key: l + '-' + c, left: (c * fit.boxW) / space.w, bottom: (l * box.h) / space.h });
      }
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <Frame
        title="Поглед отгоре (Ш × Д)"
        axisX={'Ширина ' + fmt(space.w) + ' см'}
        axisY={'Дълбочина ' + fmt(space.d) + ' см'}
        ratio={topRatio}
      >
        {topItems.map((it) => (
          <div
            key={it.key}
            className="absolute bg-accent/25 border border-accent rounded-[3px]"
            style={{
              left: it.left * 100 + '%',
              top: it.top * 100 + '%',
              width: (fit.boxW / space.w) * 100 + '%',
              height: (fit.boxD / space.d) * 100 + '%',
            }}
          />
        ))}
      </Frame>
      <Frame
        title="Поглед отпред (Ш × В)"
        axisX={'Ширина ' + fmt(space.w) + ' см'}
        axisY={'Височина ' + fmt(space.h) + ' см'}
        ratio={frontRatio}
      >
        {frontItems.map((it) => (
          <div
            key={it.key}
            className="absolute bg-accent/25 border border-accent rounded-[3px]"
            style={{
              left: it.left * 100 + '%',
              bottom: it.bottom * 100 + '%',
              width: (fit.boxW / space.w) * 100 + '%',
              height: (box.h / space.h) * 100 + '%',
            }}
          />
        ))}
      </Frame>
    </div>
  );
}