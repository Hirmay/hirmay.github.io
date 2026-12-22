export type PlotSeries = {
  label: string;
  x: readonly number[];
  y: readonly number[];
  color: string;
  dash?: string;
  width?: number;
};

type LinePlotProps = {
  title: string;
  series: PlotSeries[];
  xLabel: string;
  yLabel: string;
  yDomain?: [number, number];
  xDomain?: [number, number];
  animateKey?: string;
};

const W = 520;
const H = 300;
const M = { top: 18, right: 18, bottom: 44, left: 58 };

function niceTicks(min: number, max: number, count = 5) {
  const span = max - min || 1;
  const raw = span / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => span / s <= count) ?? raw;
  const ticks: number[] = [];
  for (let v = Math.ceil(min / step) * step; v <= max + 1e-9; v += step) ticks.push(Number(v.toFixed(10)));
  return ticks;
}

function format(v: number) {
  if (v === 0) return '0';
  const a = Math.abs(v);
  return a >= 10 ? v.toFixed(0) : a >= 1 ? v.toFixed(1).replace(/\.0$/, '') : v.toFixed(2).replace(/0$/, '');
}

export function LinePlot({ title, series, xLabel, yLabel, yDomain, xDomain, animateKey }: LinePlotProps) {
  const allX = series.flatMap((s) => s.x as number[]);
  const allY = series.flatMap((s) => s.y as number[]);
  const [x0, x1] = xDomain ?? [Math.min(...allX), Math.max(...allX)];
  let [y0, y1] = yDomain ?? [Math.min(...allY), Math.max(...allY)];
  if (!yDomain) {
    const pad = (y1 - y0 || 1) * 0.08;
    y0 -= pad;
    y1 += pad;
  }
  const sx = (v: number) => M.left + ((v - x0) / (x1 - x0)) * (W - M.left - M.right);
  const sy = (v: number) => H - M.bottom - ((v - y0) / (y1 - y0)) * (H - M.top - M.bottom);
  const clampY = (v: number) => Math.min(Math.max(v, y0), y1);

  return (
    <svg className="qoc-plot" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={title}>
      <title>{title}</title>
      {niceTicks(y0, y1).map((v) => (
        <g key={`y${v}`}>
          <line className="qoc-grid" x1={M.left} x2={W - M.right} y1={sy(v)} y2={sy(v)} />
          <text className="qoc-tick" x={M.left - 9} y={sy(v) + 4} textAnchor="end">{format(v)}</text>
        </g>
      ))}
      {niceTicks(x0, x1).map((v) => (
        <text key={`x${v}`} className="qoc-tick" x={sx(v)} y={H - M.bottom + 18} textAnchor="middle">{format(v)}</text>
      ))}
      <line className="qoc-axis" x1={M.left} x2={W - M.right} y1={H - M.bottom} y2={H - M.bottom} />
      <line className="qoc-axis" x1={M.left} x2={M.left} y1={M.top} y2={H - M.bottom} />
      <text className="qoc-axis-label" x={(M.left + W - M.right) / 2} y={H - 6} textAnchor="middle">{xLabel}</text>
      <text className="qoc-axis-label" transform={`translate(15 ${(M.top + H - M.bottom) / 2}) rotate(-90)`} textAnchor="middle">{yLabel}</text>
      {series.map((s) => {
        const d = s.x.map((xv, i) => `${i ? 'L' : 'M'}${sx(xv).toFixed(1)} ${sy(clampY(s.y[i])).toFixed(1)}`).join(' ');
        return (
          <path
            key={`${s.label}-${animateKey ?? ''}`}
            className="qoc-line"
            d={d}
            pathLength={s.dash ? undefined : 1}
            stroke={s.color}
            strokeWidth={s.width ?? 2.2}
            strokeDasharray={s.dash}
            data-dashed={s.dash ? 'true' : undefined}
          />
        );
      })}
    </svg>
  );
}

export function PlotLegend({ series }: { series: { label: React.ReactNode; color: string; dash?: string }[] }) {
  return (
    <div className="qoc-legend">
      {series.map((s, i) => (
        <span key={i}>
          <svg width="28" height="10" aria-hidden="true"><line x1="1" x2="27" y1="5" y2="5" stroke={s.color} strokeWidth="2.4" strokeDasharray={s.dash} /></svg>
          <span>{s.label}</span>
        </span>
      ))}
    </div>
  );
}
