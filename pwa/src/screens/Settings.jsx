import Header from '../components/Header.jsx';
import { useStore } from '../lib/store.js';
import { ONBOARDING_QUESTIONS } from '../lib/content.js';

const FLOW_LABELS = {
  visualization: 'Guided visualization',
  habit: 'Key habit check-in',
  reflection: 'Reflection',
  meditation: 'Short meditation',
  journal: 'Journal prompt',
};

export default function Settings() {
  const profile = useStore((s) => s.profile);
  const setProfile = useStore((s) => s.setProfile);
  const setFlow = useStore((s) => s.setFlow);
  const resetAll = useStore((s) => s.resetAll);

  const flowOptions = ONBOARDING_QUESTIONS.find((q) => q.id === 'flow').options;
  const current = profile.flow || [];

  const toggle = (key) => {
    if (current.includes(key)) setFlow(current.filter((k) => k !== key));
    else setFlow([...current, key]);
  };

  const move = (key, dir) => {
    const idx = current.indexOf(key);
    if (idx < 0) return;
    const target = idx + dir;
    if (target < 0 || target >= current.length) return;
    const next = [...current];
    [next[idx], next[target]] = [next[target], next[idx]];
    setFlow(next);
  };

  return (
    <div className="pb-28">
      <Header title="Settings" subtitle="Tune your daily flow" back />
      <main className="mx-auto max-w-md px-5 pt-4 space-y-3">
        <div className="card p-5">
          <div className="label">Identity</div>
          <input
            className="field mt-2"
            placeholder="I am becoming someone who…"
            value={profile.identity}
            onChange={(e) => setProfile({ identity: e.target.value })}
          />
        </div>

        <div className="card p-5">
          <div className="label">Daily flow · order matters</div>
          <p className="text-xs text-ink-500 mt-1">
            Choose what appears in your 5-minute ritual. Reorder with the arrows.
          </p>
          <div className="mt-3 space-y-2">
            {current.map((key) => (
              <div
                key={key}
                className="flex items-center gap-2 px-3 py-3 rounded-2xl border border-accent-300 bg-accent-50"
              >
                <div className="flex flex-col">
                  <button
                    onClick={() => move(key, -1)}
                    className="text-ink-500 hover:text-ink-900 w-6 h-5 flex items-center justify-center"
                    aria-label="Move up"
                  >
                    ▲
                  </button>
                  <button
                    onClick={() => move(key, 1)}
                    className="text-ink-500 hover:text-ink-900 w-6 h-5 flex items-center justify-center"
                    aria-label="Move down"
                  >
                    ▼
                  </button>
                </div>
                <div className="flex-1 font-medium text-sm text-accent-800">
                  {FLOW_LABELS[key]}
                </div>
                <button onClick={() => toggle(key)} className="text-xs text-ink-500">
                  Remove
                </button>
              </div>
            ))}

            {flowOptions
              .filter((o) => !current.includes(o.key))
              .map((o) => (
                <button
                  key={o.key}
                  onClick={() => toggle(o.key)}
                  className="w-full flex items-center gap-2 px-3 py-3 rounded-2xl border border-ink-200 bg-white text-left"
                >
                  <div className="w-5 h-5 rounded-md border border-ink-300" />
                  <span className="text-sm text-ink-700">{o.label}</span>
                  <span className="ml-auto text-xs text-accent-600">Add</span>
                </button>
              ))}
          </div>
        </div>

        <div className="card p-5">
          <div className="label">About</div>
          <p className="text-sm text-ink-600 mt-2 leading-relaxed">
            <span className="heading-serif">Atomic Self</span> blends two ideas:
            Maxwell Maltz's notion that your behavior follows your self-image,
            and James Clear's principle that identity is built one small,
            repeated vote at a time.
          </p>
          <p className="text-xs text-ink-400 mt-3">
            All your data lives only on this device. Clearing the app data
            erases everything.
          </p>
        </div>

        <button
          onClick={() => {
            if (confirm('Reset everything? This cannot be undone.')) resetAll();
          }}
          className="w-full text-center text-sm text-rose-600 py-3"
        >
          Reset all data
        </button>
      </main>
    </div>
  );
}
