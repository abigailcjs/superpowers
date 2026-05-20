import { useMemo, useState } from 'react';
import Header from '../components/Header.jsx';
import { useStore } from '../lib/store.js';
import { weekStart, lastNDays, prettyDate } from '../lib/date.js';

export default function WeeklyReview() {
  const ws = weekStart();
  const weeklyReviews = useStore((s) => s.weeklyReviews);
  const saveWeeklyReview = useStore((s) => s.saveWeeklyReview);
  const dailyCompletionDates = useStore((s) => s.dailyCompletionDates());
  const habits = useStore((s) => s.habits);

  const existing = weeklyReviews.find((r) => r.weekStart === ws);
  const [form, setForm] = useState(
    existing || { weekStart: ws, wins: '', friction: '', next: '' },
  );
  const [saved, setSaved] = useState(false);

  const last7 = useMemo(() => lastNDays(7), []);
  const completedThisWeek = last7.filter((d) => dailyCompletionDates.includes(d)).length;
  const habitTotals = habits.map((h) => ({
    name: h.name,
    count: last7.filter((d) => h.log[d]).length,
  }));

  const submit = () => {
    saveWeeklyReview(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  return (
    <div className="pb-28">
      <Header title="Weekly Review" subtitle="Look back · adjust the system" back />
      <main className="mx-auto max-w-md px-5 pt-4 space-y-3">
        <div className="card p-5">
          <div className="label">This week</div>
          <div className="heading-serif text-2xl mt-1">{completedThisWeek}/7 rituals</div>
          <div className="mt-3 grid grid-cols-7 gap-1.5">
            {last7.map((d) => (
              <div
                key={d}
                className={`aspect-square rounded-md ${
                  dailyCompletionDates.includes(d) ? 'bg-accent-500' : 'bg-ink-100'
                }`}
                title={prettyDate(d)}
              />
            ))}
          </div>
          {habitTotals.length > 0 && (
            <div className="mt-4 space-y-1">
              {habitTotals.map((h) => (
                <div key={h.name} className="flex justify-between text-sm">
                  <span className="truncate">{h.name}</span>
                  <span className="tabular-nums text-ink-500">{h.count}/7</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <Field
          label="Wins — what worked?"
          value={form.wins}
          onChange={(v) => setForm({ ...form, wins: v })}
          placeholder="The smallest one counts."
        />
        <Field
          label="Friction — what got in the way?"
          value={form.friction}
          onChange={(v) => setForm({ ...form, friction: v })}
          placeholder="Cue missing? Habit too big? Identity unclear?"
        />
        <Field
          label="Next week — one tiny adjustment"
          value={form.next}
          onChange={(v) => setForm({ ...form, next: v })}
          placeholder="Shrink it, stack it, move the cue."
        />

        <button onClick={submit} className="btn-primary w-full">
          {saved ? 'Saved ✓' : 'Save review'}
        </button>

        {weeklyReviews.length > 1 && (
          <div className="card p-5 mt-2">
            <div className="label">Past reviews</div>
            <div className="mt-2 divide-y divide-ink-100">
              {weeklyReviews
                .filter((r) => r.weekStart !== ws)
                .map((r) => (
                  <div key={r.weekStart} className="py-3">
                    <div className="font-medium text-sm">{prettyDate(r.weekStart)}</div>
                    {r.next && (
                      <div className="text-xs text-ink-600 mt-1">
                        <span className="text-ink-400">Next: </span>{r.next}
                      </div>
                    )}
                  </div>
                ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function Field({ label, value, onChange, placeholder }) {
  return (
    <div className="card p-5">
      <div className="label">{label}</div>
      <textarea
        className="field mt-2 min-h-[80px] resize-none"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
