import { lastNDays } from '../lib/date.js';

export default function Heatmap({ days = 35, values = {} }) {
  // values: { 'YYYY-MM-DD': 0..1 }
  const cells = lastNDays(days);
  const rows = 5;
  const cols = Math.ceil(days / rows);
  return (
    <div
      className="grid gap-1"
      style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
    >
      {cells.map((d) => {
        const v = values[d] || 0;
        const bg =
          v >= 1
            ? 'bg-accent-600'
            : v >= 0.66
              ? 'bg-accent-500/80'
              : v >= 0.33
                ? 'bg-accent-300/70'
                : v > 0
                  ? 'bg-accent-200/60'
                  : 'bg-ink-100';
        return (
          <div
            key={d}
            title={d}
            className={`aspect-square rounded-md ${bg}`}
          />
        );
      })}
    </div>
  );
}
