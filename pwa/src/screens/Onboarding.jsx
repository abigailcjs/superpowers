import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../lib/store.js';
import { ONBOARDING_QUESTIONS } from '../lib/content.js';
import AtomMark from '../components/AtomMark.jsx';

export default function Onboarding() {
  const navigate = useNavigate();
  const setProfile = useStore((s) => s.setProfile);
  const completeOnboarding = useStore((s) => s.completeOnboarding);

  const [step, setStep] = useState(-1); // -1 = welcome
  const [answers, setAnswers] = useState({
    identity: '',
    selfImage: 5,
    keystone: '',
    time: '',
    flow: ['visualization', 'habit', 'reflection'],
  });

  const total = ONBOARDING_QUESTIONS.length;

  const next = () => {
    if (step === total - 1) {
      setProfile({
        identity: answers.identity,
        selfImageInitial: Number(answers.selfImage) || 5,
        keystone: answers.keystone,
        time: answers.time,
        flow: answers.flow,
      });
      // log initial self-image
      useStore.getState().logSelfImage(Number(answers.selfImage) || 5);
      completeOnboarding();
      navigate('/', { replace: true });
      return;
    }
    setStep((s) => s + 1);
  };

  const back = () => setStep((s) => Math.max(-1, s - 1));

  return (
    <div className="min-h-dvh flex flex-col safe-pt safe-pb px-5 max-w-md mx-auto">
      <div className="pt-4 pb-2">
        <ProgressBar value={(step + 1) / (total + 1)} />
      </div>

      <div className="flex-1 flex">
        <AnimatePresence mode="wait">
          {step === -1 ? <Welcome key="welcome" onStart={next} /> : (
            <Step
              key={step}
              q={ONBOARDING_QUESTIONS[step]}
              value={answers}
              onChange={(patch) => setAnswers((a) => ({ ...a, ...patch }))}
              onNext={next}
              onBack={back}
              index={step}
              total={total}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function ProgressBar({ value }) {
  return (
    <div className="h-1 w-full rounded-full bg-ink-100 overflow-hidden">
      <motion.div
        className="h-full bg-gradient-to-r from-accent-500 to-warm-400"
        initial={{ width: 0 }}
        animate={{ width: `${value * 100}%` }}
        transition={{ duration: 0.4 }}
      />
    </div>
  );
}

function Welcome({ onStart }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      className="flex-1 flex flex-col justify-between py-8"
    >
      <div className="flex flex-col items-center text-center pt-12">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-accent-500 to-warm-400 flex items-center justify-center text-white shadow-lift">
          <AtomMark size={44} />
        </div>
        <h1 className="heading-serif text-4xl mt-6">Atomic Self</h1>
        <p className="mt-2 text-ink-600 max-w-xs">
          Five minutes a day. Picture who you're becoming, then cast one small vote toward it.
        </p>
      </div>

      <div className="space-y-3 pb-4">
        <Bullet>2-minute visualization to set your self-image</Bullet>
        <Bullet>One habit check-in using the 4 Laws</Bullet>
        <Bullet>A 30-second reflection — the receipt of identity</Bullet>
        <button onClick={onStart} className="btn-primary w-full mt-6">
          Begin
        </button>
        <p className="text-center text-xs text-ink-400">
          Everything stays on your device. No accounts. No tracking.
        </p>
      </div>
    </motion.div>
  );
}

function Bullet({ children }) {
  return (
    <div className="flex gap-3 items-start card-tight p-4">
      <div className="w-2 h-2 rounded-full bg-accent-500 mt-2" />
      <div className="text-sm text-ink-700">{children}</div>
    </div>
  );
}

function Step({ q, value, onChange, onNext, onBack, index, total }) {
  const v = value[q.id === 'selfImage' ? 'selfImage' : q.id];
  const canContinue = (() => {
    if (q.type === 'text') return (value[q.id] || '').trim().length > 0;
    if (q.type === 'choice') return Boolean(value[q.id]);
    if (q.type === 'multi') return (value[q.id] || []).length > 0;
    return true;
  })();
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.25 }}
      className="flex-1 flex flex-col py-6"
    >
      <div className="text-xs uppercase tracking-wider text-ink-400">
        Step {index + 1} of {total}
      </div>
      <h2 className="heading-serif text-2xl mt-2">{q.prompt}</h2>

      <div className="mt-6 flex-1">
        {q.type === 'text' && (
          <textarea
            className="field min-h-[120px] resize-none"
            placeholder={q.placeholder}
            value={value[q.id]}
            onChange={(e) => onChange({ [q.id]: e.target.value })}
            autoFocus
          />
        )}

        {q.type === 'scale' && (
          <div className="card p-6">
            <div className="text-center text-5xl font-serif tabular-nums">
              {value.selfImage}
              <span className="text-base text-ink-400">/10</span>
            </div>
            <input
              type="range"
              min={q.min}
              max={q.max}
              value={value.selfImage}
              onChange={(e) => onChange({ selfImage: Number(e.target.value) })}
              className="mt-6 w-full accent-accent-600"
            />
            <div className="mt-2 flex justify-between text-xs text-ink-500">
              <span>Not really</span>
              <span>Completely</span>
            </div>
          </div>
        )}

        {q.type === 'choice' && (
          <div className="space-y-2">
            {q.options.map((opt) => {
              const selected = value[q.id] === opt;
              return (
                <button
                  key={opt}
                  onClick={() => onChange({ [q.id]: opt })}
                  className={`w-full text-left px-4 py-4 rounded-2xl border transition ${
                    selected
                      ? 'bg-ink-900 text-white border-ink-900'
                      : 'bg-white border-ink-200 text-ink-800 hover:border-ink-400'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        )}

        {q.type === 'multi' && (
          <div className="space-y-2">
            {q.options.map((opt) => {
              const selected = (value.flow || []).includes(opt.key);
              return (
                <button
                  key={opt.key}
                  onClick={() => {
                    const cur = value.flow || [];
                    const next = selected ? cur.filter((k) => k !== opt.key) : [...cur, opt.key];
                    onChange({ flow: next });
                  }}
                  className={`w-full flex items-center gap-3 text-left px-4 py-4 rounded-2xl border transition ${
                    selected
                      ? 'bg-accent-600 text-white border-accent-600'
                      : 'bg-white border-ink-200 text-ink-800 hover:border-ink-400'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-md border flex items-center justify-center ${
                      selected ? 'bg-white border-white text-accent-600' : 'border-ink-300'
                    }`}
                  >
                    {selected && (
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 12l4 4 10-10" />
                      </svg>
                    )}
                  </div>
                  {opt.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 pt-6">
        <button onClick={onBack} className="btn-ghost">
          Back
        </button>
        <button
          onClick={onNext}
          disabled={!canContinue}
          className="btn-primary flex-1 disabled:opacity-40"
        >
          {index === total - 1 ? 'Start my practice' : 'Continue'}
        </button>
      </div>
    </motion.div>
  );
}
