import { useMemo } from 'react';
import Header from '../components/Header.jsx';
import Sparkline from '../components/Sparkline.jsx';
import Heatmap from '../components/Heatmap.jsx';
import { useStore } from '../lib/store.js';
import { lastNDays, compoundingSeries } from '../lib/date.js';

export default function Progress() {
  const dailyStreak = useStore((s) => s.dailyStreak());
  const dailyCompletionDates = useStore((s) => s.dailyCompletionDates());
  const habits = useStore((s) => s.habits);
  const selfImageLog = useStore((s) => s.selfImageLog);
  const profile = useStore((s) => s.profile);

  const totalDays = dailyCompletionDates.length;
  const compound = useMemo(() => compoundingSeries(Math.max(7, totalDays + 7)), [totalDays]);

  const selfImageData = useMemo(() => {
    const last30 = lastNDays(30);
    const byDay = Object.fromEntries(selfImageLog.map((e) => [e.day, e.score]));
    let lastSeen = profile.selfImageInitial || 5;
    return last30.map((d) => {
      if (byDay[d] != null) lastSeen = byDay[d];
      return lastSeen;
    });
  }, [selfImageLog, profile.selfImageInitial]);

  const heatValues = useMemo(() => {
    const map = {};
    dailyCompletionDates.forEach((d) => (map[d] = 1));
    return map;
  }, [dailyCompletionDates]);

  const totalHabitHits = habits.reduce((sum, h) => sum + Object.keys(h.log).length, 0);

  return (
    <div className="pb-28">
      <Header title="Progress" subtitle="Compounding · streaks · self-image" back />
      <main className="mx-auto max-w-md px-5 pt-4 space-y-4">
        <div className="grid grid-cols-3 gap-3">
          <Stat label="Day streak" value={dailyStreak} />
          <Stat label="Rituals" value={totalDays} />
          <Stat label="Habit checks" value={totalHabitHits} />
        </div>

        <div className="card p-5">
          <div className="label">1% better, compounding</div>
          <div className="heading-serif text-xl mt-1">
            +{((Math.pow(1.01, totalDays) - 1) * 100).toFixed(1)}%
          </div>
          <p className="text-xs text-ink-500 mt-1">
            If today's vote held steady for {totalDays} days, you'd be this much further along.
          </p>
          <div className="mt-3">
            <Sparkline data={compound} />
          </div>
        </div>

        <div className="card p-5">
          <div className="label">Self-image trend</div>
          <div className="flex items-baseline gap-2 mt-1">
            <div className="heading-serif text-3xl">
              {selfImageData[selfImageData.length - 1]}
              <span className="text-base text-ink-400">/10</span>
            </div>
            <Delta data={selfImageData} />
          </div>
          <div className="mt-3">
            <Sparkline data={selfImageData} stroke="#f97316" />
          </div>
          <div className="mt-2 flex justify-between text-[10px] text-ink-400">
            <span>30 days ago</span>
            <span>Today</span>
          </div>
        </div>

        <div className="card p-5">
          <div className="label">Last 35 days · daily ritual</div>
          <div className="mt-3">
            <Heatmap days={35} values={heatValues} />
          </div>
        </div>

        <div className="card p-5">
          <div className="label">Habit streaks</div>
          {habits.length === 0 ? (
            <p className="text-sm text-ink-500 mt-2">No habits yet.</p>
          ) : (
            <div className="mt-2 divide-y divide-ink-100">
              {habits.map((h) => (
                <HabitRow key={h.id} habit={h} />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="card p-3 text-center">
      <div className="heading-serif text-2xl tabular-nums">{value}</div>
      <div className="text-[10px] uppercase tracking-wider text-ink-500 mt-0.5">
        {label}
      </div>
    </div>
  );
}

function Delta({ data }) {
  if (data.length < 2) return null;
  const d = data[data.length - 1] - data[0];
  const sign = d > 0 ? '+' : '';
  const color =
    d > 0 ? 'text-emerald-600' : d < 0 ? 'text-rose-500' : 'text-ink-400';
  return (
    <span className={`text-xs font-medium ${color}`}>
      {sign}
      {d.toFixed(1)} in 30d
    </span>
  );
}

function HabitRow({ habit }) {
  const streak = useStore((s) => s.habitStreak(habit.id));
  const total = Object.keys(habit.log).length;
  return (
    <div className="py-3 flex items-center gap-3">
      <div className="flex-1 truncate">
        <div className="font-medium text-sm truncate">{habit.name}</div>
        <div className="text-xs text-ink-500">{total} completions</div>
      </div>
      <div className="chip">🔥 {streak}</div>
    </div>
  );
}
