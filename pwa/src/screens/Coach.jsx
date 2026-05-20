import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header.jsx';
import { useStore } from '../lib/store.js';
import { pickCoachTip, COACH_TIPS } from '../lib/content.js';
import { isoDay } from '../lib/date.js';
import { generateCoachTip } from '../lib/coach-api.js';

export default function Coach() {
  const dailyStreak = useStore((s) => s.dailyStreak());
  const habits = useStore((s) => s.habits);
  const selfImage = useStore.getState().currentSelfImage();
  const entry = useStore((s) => s.dailyLog[isoDay()] || {});
  const hasReflectionToday = Boolean(entry.reflection);
  const ai = useStore((s) => s.ai);
  const saveCoachTip = useStore((s) => s.saveCoachTip);
  const coachHistory = useStore((s) => s.coachHistory);

  const [tipIdx, setTipIdx] = useState(0);
  const [aiTip, setAiTip] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const primary = useMemo(
    () =>
      pickCoachTip({
        streak: dailyStreak,
        habitsCount: habits.length,
        selfImage,
        hasReflectionToday,
      }),
    [dailyStreak, habits.length, selfImage, hasReflectionToday],
  );

  const tip = COACH_TIPS[tipIdx] || primary;

  const aiEnabled = ai.enabled && ai.apiKey;

  const askAi = async () => {
    setLoading(true);
    setError(null);
    setAiTip(null);
    try {
      const s = useStore.getState();
      const today = isoDay();
      const habitSummary = s.habits.map((h) => ({
        name: h.name,
        doneToday: Boolean(h.log[today]),
        streak: s.habitStreak(h.id),
      }));
      const lastReflectionEntry = s.dailyLog[today]?.reflection;
      const lastReflection =
        typeof lastReflectionEntry === 'string' && lastReflectionEntry.trim()
          ? lastReflectionEntry
          : s.journal[0]?.body
            ? s.journal[0].body.slice(0, 240)
            : '';
      const now = new Date();
      const r = await generateCoachTip({
        apiKey: ai.apiKey,
        model: ai.model,
        context: {
          profile: s.profile,
          dailyStreak,
          currentSelfImage: selfImage,
          habitSummary,
          lastReflection,
          weekdayName: now.toLocaleDateString(undefined, { weekday: 'long' }),
          localTime: now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }),
        },
      });
      setAiTip(r);
      saveCoachTip({ title: r.title, body: r.body, source: 'on-demand' });
    } catch (e) {
      setError(e.message || String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pb-28">
      <Header title="AI Coach" subtitle="A tip for where you are now" />
      <main className="mx-auto max-w-md px-5 pt-4 space-y-3">
        {aiEnabled ? (
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div className="label">Live AI tip</div>
              <span className="chip">✦ {ai.model.replace('claude-', '')}</span>
            </div>
            {aiTip ? (
              <>
                <h2 className="heading-serif text-2xl mt-2">{aiTip.title}</h2>
                <p className="text-ink-700 mt-3 leading-relaxed">{aiTip.body}</p>
              </>
            ) : (
              <p className="text-ink-600 mt-2 text-sm">
                Generate a personalized tip tuned to right now — your streak, habits, last reflection,
                and time of day.
              </p>
            )}
            <button
              onClick={askAi}
              disabled={loading}
              className="btn-primary w-full mt-4 disabled:opacity-50"
            >
              {loading ? 'Asking Claude…' : aiTip ? 'Generate another' : 'Ask the coach'}
            </button>
            {error && (
              <div className="mt-3 p-3 rounded-2xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
                {error}
              </div>
            )}
          </div>
        ) : (
          <div className="card p-5">
            <div className="label">Unlock AI coaching</div>
            <p className="text-sm text-ink-600 mt-2 leading-relaxed">
              Add an Anthropic API key in{' '}
              <Link to="/settings" className="text-accent-600 underline">Settings</Link>{' '}
              to get personalized tips and scheduled daily nudges.
            </p>
          </div>
        )}

        <div className="card p-6">
          <div className="label">Rule-based · always available</div>
          <h2 className="heading-serif text-2xl mt-1">{primary.title}</h2>
          <p className="text-ink-700 mt-3 leading-relaxed">{primary.body}</p>

          <div className="mt-5 p-3 rounded-2xl bg-ink-50 text-xs text-ink-600">
            <div className="font-semibold text-ink-700 mb-1">Why this tip?</div>
            <ContextHint
              streak={dailyStreak}
              habits={habits.length}
              selfImage={selfImage}
              hasReflectionToday={hasReflectionToday}
            />
          </div>
        </div>

        <div className="card p-5">
          <div className="label">More tips</div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {COACH_TIPS.map((t, i) => (
              <button
                key={t.title}
                onClick={() => setTipIdx(i)}
                className={`text-left p-3 rounded-2xl border text-xs ${
                  tipIdx === i
                    ? 'bg-ink-900 text-white border-ink-900'
                    : 'bg-white border-ink-200 text-ink-700'
                }`}
              >
                <div className="font-semibold truncate">{t.title}</div>
              </button>
            ))}
          </div>
          <div className="mt-4 p-4 rounded-2xl bg-ink-50">
            <div className="font-semibold text-sm">{tip.title}</div>
            <p className="mt-2 text-sm text-ink-700 leading-relaxed">{tip.body}</p>
          </div>
        </div>

        <div className="text-center text-[11px] text-ink-400 px-6">
          Tips blend ideas from <em>Psycho-Cybernetics</em> (Maltz) and{' '}
          <em>Atomic Habits</em> (Clear). Selected based on your local data — never sent anywhere.
        </div>
      </main>
    </div>
  );
}

function ContextHint({ streak, habits, selfImage, hasReflectionToday }) {
  if (selfImage <= 4)
    return <>Your self-image score is low — Maltz called this an outdated target. Spend a day picturing the new one.</>;
  if (habits >= 6)
    return <>You're tracking {habits} habits. Clear's keystone principle: pick the one that makes the others easier.</>;
  if (!hasReflectionToday)
    return <>You haven't logged a reflection today. Even one sentence files the day under "the new self-image".</>;
  if (streak >= 14)
    return <>{streak}-day streak. Watch for ritual rot — change one thing this week.</>;
  if (streak <= 1)
    return <>Early days. The two-minute rule applies: shrink the ritual until "yes" is automatic.</>;
  return <>Day {streak}. You're past the hard part — small, repeated, identity-aligned.</>;
}
