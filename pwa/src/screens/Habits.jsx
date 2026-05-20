import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Header from '../components/Header.jsx';
import Heatmap from '../components/Heatmap.jsx';
import { useStore } from '../lib/store.js';
import { FOUR_LAWS } from '../lib/content.js';
import { isoDay } from '../lib/date.js';

export default function Habits() {
  const habits = useStore((s) => s.habits);
  const [editing, setEditing] = useState(null); // habit id or 'new'

  return (
    <div className="pb-28">
      <Header
        title="Habits"
        subtitle="4 Laws · stacking · streaks"
        back
        right={
          <button
            onClick={() => setEditing('new')}
            className="rounded-full bg-ink-900 text-white w-9 h-9 flex items-center justify-center"
            aria-label="Add habit"
          >
            +
          </button>
        }
      />
      <main className="mx-auto max-w-md px-5 pt-4 space-y-3">
        {habits.length === 0 && editing !== 'new' && (
          <div className="card p-6 text-center">
            <div className="text-3xl">◧</div>
            <h2 className="heading-serif text-xl mt-2">Add your first habit</h2>
            <p className="text-sm text-ink-500 mt-1 max-w-xs mx-auto">
              Start with one. Make it small enough you can't say no.
            </p>
            <button onClick={() => setEditing('new')} className="btn-primary mt-4">
              Add habit
            </button>
          </div>
        )}

        {habits.map((h) => (
          <HabitCard key={h.id} habit={h} onEdit={() => setEditing(h.id)} />
        ))}

        <AnimatePresence>
          {editing && (
            <HabitEditor
              key={editing}
              id={editing === 'new' ? null : editing}
              onClose={() => setEditing(null)}
            />
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

function HabitCard({ habit, onEdit }) {
  const toggleHabitToday = useStore((s) => s.toggleHabitToday);
  const streak = useStore((s) => s.habitStreak(habit.id));
  const today = isoDay();
  const doneToday = Boolean(habit.log[today]);

  const heatValues = Object.fromEntries(
    Object.keys(habit.log).map((d) => [d, 1]),
  );

  const lawsOn = Object.values(habit.laws || {}).filter(Boolean).length;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-5"
    >
      <div className="flex items-start gap-3">
        <button
          onClick={() => toggleHabitToday(habit.id)}
          className={`mt-0.5 w-9 h-9 rounded-full border-2 flex items-center justify-center transition ${
            doneToday
              ? 'bg-warm-400 border-warm-400 text-white'
              : 'bg-white border-ink-300 text-ink-300'
          }`}
          aria-label="Toggle today"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12l4 4 10-10" />
          </svg>
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <div className="font-medium truncate">{habit.name}</div>
            <div className="chip">🔥 {streak}</div>
          </div>
          {habit.identity && (
            <div className="text-xs text-ink-500 mt-0.5 italic">
              vote for: someone who {habit.identity}
            </div>
          )}
          {habit.stack && (
            <div className="text-xs text-ink-500 mt-0.5">
              after I {habit.stack}
            </div>
          )}
        </div>
        <button onClick={onEdit} className="text-ink-400 text-sm">
          Edit
        </button>
      </div>

      <div className="mt-4">
        <Heatmap days={35} values={heatValues} />
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {FOUR_LAWS.map((law) => {
          const on = habit.laws?.[law.key];
          return (
            <span
              key={law.key}
              className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full ${
                on ? 'bg-accent-100 text-accent-700' : 'bg-ink-100 text-ink-400'
              }`}
            >
              {law.label}
            </span>
          );
        })}
        <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-ink-50 text-ink-500 ml-auto">
          {lawsOn}/4 laws
        </span>
      </div>
    </motion.div>
  );
}

function HabitEditor({ id, onClose }) {
  const existing = useStore((s) => (id ? s.habits.find((h) => h.id === id) : null));
  const addHabit = useStore((s) => s.addHabit);
  const updateHabit = useStore((s) => s.updateHabit);
  const removeHabit = useStore((s) => s.removeHabit);

  const [form, setForm] = useState(
    existing || {
      name: '',
      cue: '',
      stack: '',
      identity: '',
      laws: { obvious: false, attractive: false, easy: true, satisfying: false },
    },
  );

  const save = () => {
    if (!form.name.trim()) return;
    if (id) updateHabit(id, form);
    else addHabit(form);
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-ink-900/40 flex items-end sm:items-center justify-center p-3"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 30, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl w-full max-w-md p-5 shadow-lift max-h-[90dvh] overflow-y-auto"
      >
        <div className="heading-serif text-xl">{id ? 'Edit habit' : 'New habit'}</div>

        <div className="mt-4 space-y-3">
          <div>
            <div className="label">Habit</div>
            <input
              autoFocus
              className="field mt-1"
              placeholder="e.g. Read 10 pages"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          <div>
            <div className="label">Identity vote</div>
            <input
              className="field mt-1"
              placeholder="someone who reads daily"
              value={form.identity}
              onChange={(e) => setForm({ ...form, identity: e.target.value })}
            />
          </div>

          <div>
            <div className="label">Cue</div>
            <input
              className="field mt-1"
              placeholder="when / where this happens"
              value={form.cue}
              onChange={(e) => setForm({ ...form, cue: e.target.value })}
            />
          </div>

          <div>
            <div className="label">Habit stack (after I…)</div>
            <input
              className="field mt-1"
              placeholder="after I pour my morning coffee"
              value={form.stack}
              onChange={(e) => setForm({ ...form, stack: e.target.value })}
            />
          </div>

          <div>
            <div className="label">4 Laws of Behavior Change</div>
            <div className="mt-2 space-y-2">
              {FOUR_LAWS.map((law) => {
                const on = form.laws[law.key];
                return (
                  <button
                    key={law.key}
                    onClick={() =>
                      setForm({
                        ...form,
                        laws: { ...form.laws, [law.key]: !on },
                      })
                    }
                    className={`w-full text-left px-4 py-3 rounded-2xl border flex items-start gap-3 ${
                      on
                        ? 'bg-accent-50 border-accent-300 text-accent-800'
                        : 'bg-white border-ink-200'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 mt-0.5 rounded-md border flex items-center justify-center ${
                        on
                          ? 'bg-accent-600 border-accent-600 text-white'
                          : 'border-ink-300'
                      }`}
                    >
                      {on && (
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M5 12l4 4 10-10" />
                        </svg>
                      )}
                    </div>
                    <div>
                      <div className="font-medium text-sm">{law.label}</div>
                      <div className="text-xs text-ink-500">{law.hint}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-5 flex gap-2">
          {id && (
            <button
              onClick={() => {
                removeHabit(id);
                onClose();
              }}
              className="btn-ghost text-red-600"
            >
              Delete
            </button>
          )}
          <button onClick={onClose} className="btn-ghost flex-1">
            Cancel
          </button>
          <button onClick={save} disabled={!form.name.trim()} className="btn-primary flex-1 disabled:opacity-40">
            Save
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
