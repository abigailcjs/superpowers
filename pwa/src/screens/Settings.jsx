import { useState } from 'react';
import Header from '../components/Header.jsx';
import { useStore } from '../lib/store.js';
import { ONBOARDING_QUESTIONS } from '../lib/content.js';
import { MODEL_OPTIONS, estimateCostPerCall } from '../lib/coach-api.js';
import { fireTestNudge, requestNotificationPermission, scheduleUpcomingNudges } from '../lib/scheduler.js';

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

        <AICoachSection />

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

function AICoachSection() {
  const ai = useStore((s) => s.ai);
  const setAi = useStore((s) => s.setAi);
  const setSchedule = useStore((s) => s.setSchedule);

  const [showKey, setShowKey] = useState(false);
  const [draftKey, setDraftKey] = useState(ai.apiKey);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [testError, setTestError] = useState(null);

  const saveKey = () => {
    const trimmed = draftKey.trim();
    setAi({ apiKey: trimmed, enabled: trimmed ? true : ai.enabled });
    scheduleUpcomingNudges();
  };
  const clearKey = () => {
    setDraftKey('');
    setAi({ apiKey: '', enabled: false });
  };

  const onToggleEnabled = () => {
    if (!ai.apiKey && !ai.enabled) {
      alert('Add your API key first.');
      return;
    }
    setAi({ enabled: !ai.enabled });
    scheduleUpcomingNudges();
  };

  const onToggleNotifications = async () => {
    if (!ai.notificationsEnabled) {
      const result = await requestNotificationPermission();
      if (result !== 'granted') {
        alert(
          result === 'unsupported'
            ? 'This browser does not support notifications.'
            : 'Notifications were not allowed. Enable them in your browser settings.',
        );
        return;
      }
      setAi({ notificationsEnabled: true });
    } else {
      setAi({ notificationsEnabled: false });
    }
  };

  const runTest = async () => {
    setTesting(true);
    setTestResult(null);
    setTestError(null);
    try {
      const r = await fireTestNudge();
      setTestResult(r);
    } catch (e) {
      setTestError(e.message || String(e));
    } finally {
      setTesting(false);
    }
  };

  const updateSlot = (i, patch) => {
    const next = ai.schedule.map((s, idx) => (idx === i ? { ...s, ...patch } : s));
    setSchedule(next);
    scheduleUpcomingNudges();
  };

  const costPerCall = estimateCostPerCall(ai.model);
  const activeSlots = ai.schedule.filter((s) => s.enabled).length;
  const costPerDay = costPerCall * activeSlots;
  const costPerMonth = costPerDay * 30;

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <div>
          <div className="label">AI Coach</div>
          <div className="heading-serif text-lg mt-0.5">Personalized nudges</div>
        </div>
        <Toggle on={ai.enabled} onChange={onToggleEnabled} />
      </div>
      <p className="text-xs text-ink-500 mt-2 leading-relaxed">
        Generates short, contextual tips at scheduled times each day, blending self-image and atomic-habit
        principles with your actual data. Your API key stays on this device and is sent only to{' '}
        <code className="text-ink-700">api.anthropic.com</code> from your browser.
      </p>

      <div className="mt-4 space-y-3">
        <div>
          <div className="label">Anthropic API key</div>
          <div className="mt-1 flex gap-2">
            <input
              type={showKey ? 'text' : 'password'}
              className="field flex-1 font-mono text-sm"
              placeholder="sk-ant-..."
              value={draftKey}
              onChange={(e) => setDraftKey(e.target.value)}
              autoComplete="off"
              spellCheck={false}
            />
            <button
              onClick={() => setShowKey((v) => !v)}
              className="btn-ghost px-3"
              aria-label={showKey ? 'Hide key' : 'Show key'}
            >
              {showKey ? '🙈' : '👁'}
            </button>
          </div>
          <div className="mt-2 flex gap-2">
            <button onClick={saveKey} disabled={draftKey.trim() === ai.apiKey} className="btn-primary text-sm py-2 flex-1 disabled:opacity-40">
              {ai.apiKey ? 'Update key' : 'Save key'}
            </button>
            {ai.apiKey && (
              <button onClick={clearKey} className="btn-ghost text-sm py-2 px-3 text-rose-600">
                Remove
              </button>
            )}
          </div>
          <p className="text-[11px] text-ink-400 mt-1">
            Don't have one? Get a key at{' '}
            <a
              href="https://console.anthropic.com/settings/keys"
              target="_blank"
              rel="noreferrer"
              className="text-accent-600 underline"
            >
              console.anthropic.com
            </a>
            .
          </p>
        </div>

        <div>
          <div className="label">Model</div>
          <select
            className="field mt-1"
            value={ai.model}
            onChange={(e) => setAi({ model: e.target.value })}
          >
            {MODEL_OPTIONS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
          <p className="text-[11px] text-ink-400 mt-1">
            Est. ${costPerCall.toFixed(4)} per nudge · ~${costPerDay.toFixed(3)}/day · ~${costPerMonth.toFixed(2)}/month
            at {activeSlots} slots. Real cost depends on prompt length and is billed by Anthropic.
          </p>
        </div>

        <div className="flex items-center justify-between p-3 rounded-2xl bg-ink-50">
          <div className="flex-1 mr-3">
            <div className="font-medium text-sm">Browser notifications</div>
            <div className="text-[11px] text-ink-500 mt-0.5">
              Best-effort. Reliable while the app is open. Background pushes need a backend (not built in).
            </div>
          </div>
          <Toggle on={ai.notificationsEnabled} onChange={onToggleNotifications} />
        </div>

        <div>
          <div className="label">Daily schedule</div>
          <p className="text-[11px] text-ink-500 mt-1">
            5 slots, on/off and time editable. Each generates one tip per day, tailored to that moment.
          </p>
          <div className="mt-2 space-y-2">
            {ai.schedule.map((slot, i) => (
              <div key={i} className="flex items-center gap-2 p-2 rounded-2xl bg-white border border-ink-200">
                <Toggle on={slot.enabled} onChange={() => updateSlot(i, { enabled: !slot.enabled })} small />
                <input
                  type="time"
                  className="rounded-xl border border-ink-200 px-2 py-1 text-sm tabular-nums w-24"
                  value={slot.time}
                  onChange={(e) => updateSlot(i, { time: e.target.value })}
                />
                <input
                  type="text"
                  className="flex-1 rounded-xl border border-ink-200 px-2 py-1 text-xs text-ink-700"
                  value={slot.purpose}
                  onChange={(e) => updateSlot(i, { purpose: e.target.value })}
                  placeholder="Slot purpose"
                />
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={runTest}
          disabled={!ai.apiKey || testing}
          className="btn-primary w-full disabled:opacity-40"
        >
          {testing ? 'Generating…' : 'Send a test nudge'}
        </button>

        {testResult && (
          <div className="p-3 rounded-2xl bg-accent-50 border border-accent-200">
            <div className="font-semibold text-sm text-accent-800">{testResult.title}</div>
            <p className="text-sm text-ink-700 mt-1 leading-relaxed">{testResult.body}</p>
          </div>
        )}
        {testError && (
          <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
            {testError}
          </div>
        )}
      </div>
    </div>
  );
}

function Toggle({ on, onChange, small = false }) {
  const w = small ? 'w-10' : 'w-12';
  const h = small ? 'h-6' : 'h-7';
  const knob = small ? 'w-4 h-4' : 'w-5 h-5';
  const trans = small ? (on ? 'translate-x-4' : 'translate-x-0.5') : (on ? 'translate-x-5' : 'translate-x-0.5');
  return (
    <button
      type="button"
      onClick={onChange}
      role="switch"
      aria-checked={on}
      className={`${w} ${h} flex-shrink-0 rounded-full transition-colors relative ${
        on ? 'bg-ink-900' : 'bg-ink-200'
      }`}
    >
      <span
        className={`block ${knob} rounded-full bg-white shadow transition-transform absolute top-1/2 -translate-y-1/2 ${trans}`}
      />
    </button>
  );
}
