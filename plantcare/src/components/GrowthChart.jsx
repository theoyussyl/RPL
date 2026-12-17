import { formatShort } from '../utils/dateUtils';

const W = 320;
const H = 150;
const P = { l: 34, r: 12, t: 14, b: 26 };

// Grafik garis sederhana (SVG, tanpa pustaka). data: [{ date: 'yyyy-MM-dd', value }] terurut naik.
export default function GrowthChart({ data, title, unit }) {
  if (!data.length) {
    return <div className="card p-3 text-sm" style={{ color: 'var(--muted)' }}>{title}: belum ada data.</div>;
  }
  const times = data.map((d) => new Date(d.date).getTime());
  const tMin = Math.min(...times);
  const tMax = Math.max(...times);
  const vMax = Math.max(...data.map((d) => d.value));
  const plotW = W - P.l - P.r;
  const plotH = H - P.t - P.b;
  const x = (t) => P.l + (tMax === tMin ? plotW / 2 : ((t - tMin) / (tMax - tMin)) * plotW);
  const y = (v) => P.t + (1 - (vMax === 0 ? 0.5 : v / vMax)) * plotH;
  const pts = data.map((d, i) => [x(times[i]), y(d.value)]);

  return (
    <figure className="card p-2" style={{ margin: 0 }}>
      <figcaption className="text-xs font-bold">{title} ({unit})</figcaption>
      <svg role="img" aria-label={`Grafik ${title}`} viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ color: 'var(--ink)' }}>
        <line x1={P.l} y1={H - P.b} x2={W - P.r} y2={H - P.b} stroke="currentColor" opacity=".3" />
        <line x1={P.l} y1={P.t} x2={P.l} y2={H - P.b} stroke="currentColor" opacity=".3" />
        <text x={P.l - 4} y={P.t + 4} textAnchor="end" fontSize="9" fill="currentColor">{vMax}</text>
        <text x={P.l - 4} y={H - P.b} textAnchor="end" fontSize="9" fill="currentColor">0</text>
        <text x={P.l} y={H - 8} fontSize="9" fill="currentColor">{formatShort(data[0].date)}</text>
        <text x={W - P.r} y={H - 8} textAnchor="end" fontSize="9" fill="currentColor">{formatShort(data[data.length - 1].date)}</text>
        {pts.length > 1 && <polyline fill="none" stroke="var(--accent)" strokeWidth="2" points={pts.map((p) => p.join(',')).join(' ')} />}
        {pts.map(([cx, cy], i) => (
          <circle key={`${data[i].date}-${i}`} cx={cx} cy={cy} r="3.5" fill="var(--accent)">
            <title>{`${formatShort(data[i].date)}: ${data[i].value} ${unit}`}</title>
          </circle>
        ))}
      </svg>
    </figure>
  );
}
