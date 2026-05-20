import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Header from '../components/Header.jsx';
import { MEDITATIONS } from '../lib/content.js';
import { useStore } from '../lib/store.js';

export default function Meditation() {
  const [active, setActive] = useState(null);
  return (
    <div className="pb-28">
      <Header title="Meditation" subtitle="Self-image · success mechanism" back />
      <main className="mx-auto max-w-md px-5 pt-4 space-y-3">
        {active ? (
          <Player med={active} onExit={() => setActive(null)} />
        ) : (
          MEDITATIONS.map((m) => (
            <button
              key={m.id}
              onClick={() => setActive(m)}
              className="w-full text-left card p-4 flex items-center gap-4 active:scale-[0.99] transition"
            >
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-accent-400 to-accent-600 text-white flex items-center justify-center">
                {m.selfLed ? '∞' : '◐'}
              </div>
              <div className="flex-1">
                <div className="font-medium">{m.title}</div>
                <div className="text-xs text-ink-500 mt-0.5">
                  {m.minutes} min · {m.selfLed ? 'Self-led' : 'Guided'}
                </div>
              </div>
              <Arrow />
            </button>
          ))
        )}
      </main>
    </div>
  );
}

function Player({ med, onExit }) {
  const [seconds, setSeconds] = useState(med.minutes * 60);
  const [running, setRunning] = useState(true);
  const [done, setDone] = useState(false);
  const logMeditation = useStore((s) => s.logMeditation);
  const [lineIdx, setLineIdx] = useState(0);

  useEffect(() => {
    if (!running) return;
    if (seconds <= 0) {
      setRunning(false);
      setDone(true);
      logMeditation({ id: med.id, minutes: med.minutes });
      return;
    }
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [running, seconds, med, logMeditation]);

  useEffect(() => {
    if (!running || med.selfLed) return;
    const interval = setInterval(
      () => setLineIdx((i) => (i + 1) % med.body.length),
      Math.max(8000, Math.floor((med.minutes * 60 * 1000) / med.body.length)),
    );
    return () => clearInterval(interval);
  }, [running, med]);

  const mm = String(Math.floor(seconds / 60));
  const ss = String(seconds % 60).padStart(2, '0');

  return (
    <div className="card p-6">
      <button onClick={onExit} className="text-sm text-ink-500">
        ← All meditations
      </button>
      <h2 className="heading-serif text-2xl mt-2">{med.title}</h2>

      <div className="mt-6 flex flex-col items-center">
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
          className="w-44 h-44 rounded-full bg-gradient-to-br from-accent-300 via-accent-500 to-warm-400 shadow-lift"
        />
        <div className="mt-4 tabular-nums text-3xl font-serif">
          {mm}:{ss}
        </div>
      </div>

      {!med.selfLed && (
        <div className="mt-6 min-h-[72px] text-center text-ink-700 leading-relaxed">
          <AnimatePresence mode="wait">
            <motion.div
              key={lineIdx}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.5 }}
            >
              {med.body[lineIdx]}
            </motion.div>
          </AnimatePresence>
        </div>
      )}

      {done ? (
        <div className="mt-6 text-center">
          <div className="text-3xl">✦</div>
          <div className="heading-serif text-xl mt-1">Logged.</div>
          <button onClick={onExit} className="btn-primary w-full mt-4">
            Done
          </button>
        </div>
      ) : (
        <div className="mt-6 flex gap-2">
          <button onClick={() => setRunning((r) => !r)} className="btn-ghost flex-1">
            {running ? 'Pause' : 'Resume'}
          </button>
          <button onClick={onExit} className="btn-primary flex-1">
            End early
          </button>
        </div>
      )}
    </div>
  );
}

function Arrow() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}
