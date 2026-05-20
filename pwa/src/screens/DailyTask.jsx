import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../lib/store.js';
import Header from '../components/Header.jsx';
import { VISUALIZATIONS, JOURNAL_PROMPTS, FOUR_LAWS } from '../lib/content.js';
import { isoDay } from '../lib/date.js';

export default function DailyTask() {
  const navigate = useNavigate();
  const flow = useStore((s) => s.profile.flow || []);
  const [idx, setIdx] = useState(0);

  if (flow.length === 0) {
    return (
      <div className="pb-28">
        <Header title="Daily Ritual" back />
        <main className="mx-auto max-w-md px-5 pt-6">
          <div className="card p-6 text-center text-ink-600">
            Your daily flow is empty. Add steps from{' '}
            <button onClick={() => navigate('/settings')} className="text-accent-600 underline">
              Settings
            </button>
            .
          </div>
        </main>
      </div>
    );
  }

  const step = flow[idx];
  const advance = () => {
    if (idx === flow.length - 1) navigate('/done', { replace: true });
    else setIdx(idx + 1);
  };

  return (
    <div className="pb-28 min-h-dvh">
      <Header
        title="Today's Ritual"
        subtitle={`Step ${idx + 1} of ${flow.length}`}
        back
      />
      <main className="mx-auto max-w-md px-5 pt-4">
        <Dots total={flow.length} active={idx} />
        <AnimatePresence mode="wait">
          <motion.div
            key={step + idx}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.3 }}
            className="mt-4"
          >
            {step === 'visualization' && <Visualization onDone={advance} />}
            {step === 'habit' && <HabitCheck onDone={advance} />}
            {step === 'reflection' && <Reflection onDone={advance} />}
            {step === 'meditation' && <MiniMeditation onDone={advance} />}
            {step === 'journal' && <JournalStep onDone={advance} />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

function Dots({ total, active }) {
  return (
    <div className="flex gap-1.5 justify-center">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={`h-1.5 rounded-full transition-all ${
            i === active ? 'w-8 bg-ink-900' : 'w-2 bg-ink-200'
          }`}
        />
      ))}
    </div>
  );
}

// ============= STEP: Visualization =============
function Visualization({ onDone }) {
  const profile = useStore((s) => s.profile);
  const markDailyStep = useStore((s) => s.markDailyStep);
  const [scriptIdx] = useState(() => {
    const day = Math.floor(Date.now() / 86400000);
    return day % VISUALIZATIONS.length;
  });
  const script = VISUALIZATIONS[scriptIdx];

  const [stepIdx, setStepIdx] = useState(-1); // -1 = intro
  const [running, setRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(120);

  useEffect(() => {
    if (!running) return;
    if (secondsLeft <= 0) {
      setRunning(false);
      return;
    }
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [running, secondsLeft]);

  // Auto-advance script lines roughly evenly over 2 minutes
  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      setStepIdx((i) => Math.min(i + 1, script.steps.length - 1));
    }, Math.floor((120 / script.steps.length) * 1000));
    return () => clearInterval(interval);
  }, [running, script]);

  const start = () => {
    setStepIdx(0);
    setRunning(true);
    setSecondsLeft(120);
  };

  const finish = () => {
    markDailyStep('visualization', true);
    onDone();
  };

  return (
    <div className="card p-6">
      <div className="label">Visualization · 2 min</div>
      <h2 className="heading-serif text-2xl mt-1">{script.title}</h2>

      {profile.identity && stepIdx === -1 && (
        <div className="mt-4 p-3 rounded-2xl bg-ink-50 text-sm text-ink-600 italic">
          Target self: someone who {profile.identity}.
        </div>
      )}

      <div className="mt-8 flex flex-col items-center">
        <BreatheOrb running={running} />
        <div className="mt-6 min-h-[88px] text-center text-ink-700 text-base leading-relaxed">
          {stepIdx === -1 ? (
            <span className="text-ink-500">
              When you're ready, press start. Find a calm seat. Eyes can close.
            </span>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={stepIdx}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.4 }}
              >
                {script.steps[stepIdx]}
              </motion.div>
            </AnimatePresence>
          )}
        </div>
        <div className="mt-2 tabular-nums text-sm text-ink-500">
          {String(Math.floor(secondsLeft / 60)).padStart(1, '0')}:
          {String(secondsLeft % 60).padStart(2, '0')}
        </div>
      </div>

      <div className="mt-6 flex gap-2">
        {!running && stepIdx === -1 ? (
          <button onClick={start} className="btn-primary flex-1">
            Start visualization
          </button>
        ) : (
          <>
            <button
              onClick={() => setRunning((r) => !r)}
              className="btn-ghost flex-1"
            >
              {running ? 'Pause' : 'Resume'}
            </button>
            <button onClick={finish} className="btn-primary flex-1">
              Done
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function BreatheOrb({ running }) {
  return (
    <motion.div
      animate={
        running
          ? { scale: [1, 1.2, 1], opacity: [0.85, 1, 0.85] }
          : { scale: 1, opacity: 0.9 }
      }
      transition={
        running
          ? { duration: 8, repeat: Infinity, ease: 'easeInOut' }
          : { duration: 0.3 }
      }
      className="w-40 h-40 rounded-full bg-gradient-to-br from-accent-300 via-accent-500 to-warm-400 shadow-lift"
      style={{ filter: 'blur(0.5px)' }}
    />
  );
}

// ============= STEP: Habit check-in =============
function HabitCheck({ onDone }) {
  const habits = useStore((s) => s.habits);
  const toggleHabitToday = useStore((s) => s.toggleHabitToday);
  const addHabit = useStore((s) => s.addHabit);
  const markDailyStep = useStore((s) => s.markDailyStep);
  const profile = useStore((s) => s.profile);
  const today = isoDay();

  const [selectedId, setSelectedId] = useState(() => {
    if (habits.length === 0) return null;
    return habits[0].id;
  });

  const [newName, setNewName] = useState('');

  const create = () => {
    if (!newName.trim()) return;
    addHabit({
      name: newName.trim(),
      laws: { obvious: false, attractive: false, easy: true, satisfying: false },
      identity: profile.identity,
    });
    setNewName('');
  };

  const finish = () => {
    if (selectedId) {
      const habit = habits.find((h) => h.id === selectedId);
      if (habit && !habit.log[today]) toggleHabitToday(selectedId);
    }
    markDailyStep('habit', selectedId || true);
    onDone();
  };

  const selected = habits.find((h) => h.id === selectedId);

  return (
    <div className="card p-6">
      <div className="label">Key Habit · 1 min</div>
      <h2 className="heading-serif text-2xl mt-1">Cast one vote</h2>
      <p className="text-sm text-ink-500 mt-1">
        Each repetition is a vote for the type of person you wish to become.
      </p>

      {habits.length === 0 ? (
        <div className="mt-5 space-y-3">
          <input
            className="field"
            placeholder="Name your keystone habit"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <button onClick={create} className="btn-primary w-full">
            Add habit
          </button>
        </div>
      ) : (
        <div className="mt-4 space-y-2">
          {habits.map((h) => {
            const done = Boolean(h.log[today]);
            const selectedRow = selectedId === h.id;
            return (
              <button
                key={h.id}
                onClick={() => setSelectedId(h.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl border transition text-left ${
                  selectedRow
                    ? 'border-ink-900 bg-ink-900 text-white'
                    : 'border-ink-200 bg-white'
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                    done
                      ? 'bg-warm-400 border-warm-400 text-white'
                      : selectedRow
                        ? 'border-white'
                        : 'border-ink-300'
                  }`}
                >
                  {done && (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12l4 4 10-10" />
                    </svg>
                  )}
                </div>
                <div className="flex-1">
                  <div className="font-medium">{h.name}</div>
                  {h.stack && (
                    <div className={`text-xs ${selectedRow ? 'text-ink-300' : 'text-ink-500'}`}>
                      After: {h.stack}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {selected && (
        <div className="mt-4 grid grid-cols-2 gap-2">
          {FOUR_LAWS.map((law) => (
            <div
              key={law.key}
              className={`p-3 rounded-2xl text-xs border ${
                selected.laws[law.key]
                  ? 'border-accent-400 bg-accent-50 text-accent-700'
                  : 'border-ink-200 bg-white text-ink-500'
              }`}
            >
              <div className="font-semibold">{law.label}</div>
              <div className="mt-1 leading-snug">{law.hint}</div>
            </div>
          ))}
        </div>
      )}

      <button
        onClick={finish}
        disabled={habits.length === 0}
        className="mt-5 btn-primary w-full disabled:opacity-40"
      >
        {selected && selected.log[today] ? 'Continue' : 'Check it off & continue'}
      </button>
    </div>
  );
}

// ============= STEP: Reflection =============
function Reflection({ onDone }) {
  const markDailyStep = useStore((s) => s.markDailyStep);
  const logSelfImage = useStore((s) => s.logSelfImage);
  const currentSelfImage = useStore.getState().currentSelfImage();
  const [text, setText] = useState('');
  const [score, setScore] = useState(currentSelfImage);

  const finish = () => {
    markDailyStep('reflection', text.trim() || true);
    logSelfImage(score);
    onDone();
  };

  return (
    <div className="card p-6">
      <div className="label">Reflection · 30 sec</div>
      <h2 className="heading-serif text-2xl mt-1">Today I acted like…</h2>

      <textarea
        className="field mt-4 min-h-[100px] resize-none"
        placeholder="someone who __________"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      <div className="mt-5">
        <div className="label">Self-image right now</div>
        <div className="mt-2 flex items-center gap-3">
          <input
            type="range"
            min={1}
            max={10}
            value={score}
            onChange={(e) => setScore(Number(e.target.value))}
            className="flex-1 accent-accent-600"
          />
          <div className="w-10 text-right tabular-nums font-medium">{score}/10</div>
        </div>
      </div>

      <button onClick={finish} className="mt-6 btn-primary w-full">
        Save & finish
      </button>
    </div>
  );
}

// ============= STEP: Mini meditation =============
function MiniMeditation({ onDone }) {
  const markDailyStep = useStore((s) => s.markDailyStep);
  const logMeditation = useStore((s) => s.logMeditation);
  const [seconds, setSeconds] = useState(180);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    if (seconds <= 0) {
      setRunning(false);
      return;
    }
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [running, seconds]);

  const finish = () => {
    logMeditation({ id: 'daily-mini', minutes: Math.round((180 - seconds) / 60) });
    markDailyStep('meditation', true);
    onDone();
  };

  return (
    <div className="card p-6">
      <div className="label">Meditation · 3 min</div>
      <h2 className="heading-serif text-2xl mt-1">Sit with the image</h2>
      <p className="text-sm text-ink-500 mt-2">
        Breathe slowly. Bring your target self to mind. No effort. Just attention.
      </p>
      <div className="mt-6 flex flex-col items-center">
        <BreatheOrb running={running} />
        <div className="mt-4 tabular-nums text-2xl">
          {String(Math.floor(seconds / 60))}:
          {String(seconds % 60).padStart(2, '0')}
        </div>
      </div>
      <div className="mt-6 flex gap-2">
        <button onClick={() => setRunning((r) => !r)} className="btn-ghost flex-1">
          {running ? 'Pause' : seconds === 180 ? 'Begin' : 'Resume'}
        </button>
        <button onClick={finish} className="btn-primary flex-1">
          Done
        </button>
      </div>
    </div>
  );
}

// ============= STEP: Journal prompt =============
function JournalStep({ onDone }) {
  const markDailyStep = useStore((s) => s.markDailyStep);
  const addJournalEntry = useStore((s) => s.addJournalEntry);
  const prompt = useMemo(() => {
    const day = Math.floor(Date.now() / 86400000);
    return JOURNAL_PROMPTS[day % JOURNAL_PROMPTS.length];
  }, []);
  const [body, setBody] = useState('');

  const finish = () => {
    if (body.trim()) addJournalEntry({ prompt, body });
    markDailyStep('journal', true);
    onDone();
  };

  return (
    <div className="card p-6">
      <div className="label">Journal · 1 min</div>
      <h2 className="heading-serif text-2xl mt-1">{prompt}</h2>
      <textarea
        className="field mt-4 min-h-[140px] resize-none"
        placeholder="Write freely. Nobody is reading."
        value={body}
        onChange={(e) => setBody(e.target.value)}
      />
      <button onClick={finish} className="mt-4 btn-primary w-full">
        Save & continue
      </button>
    </div>
  );
}
