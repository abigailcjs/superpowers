import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Header from '../components/Header.jsx';
import { useStore } from '../lib/store.js';
import { JOURNAL_PROMPTS } from '../lib/content.js';
import { prettyDate } from '../lib/date.js';

export default function Journal() {
  const journal = useStore((s) => s.journal);
  const addJournalEntry = useStore((s) => s.addJournalEntry);
  const removeJournalEntry = useStore((s) => s.removeJournalEntry);
  const [composer, setComposer] = useState(false);
  const [promptIdx, setPromptIdx] = useState(() =>
    Math.floor(Math.random() * JOURNAL_PROMPTS.length),
  );
  const [body, setBody] = useState('');

  const todayPrompt = useMemo(() => JOURNAL_PROMPTS[promptIdx], [promptIdx]);

  const save = () => {
    if (!body.trim()) return;
    addJournalEntry({ prompt: todayPrompt, body });
    setBody('');
    setComposer(false);
  };

  const newPrompt = () =>
    setPromptIdx((i) => {
      let n = i;
      while (n === i) n = Math.floor(Math.random() * JOURNAL_PROMPTS.length);
      return n;
    });

  return (
    <div className="pb-28">
      <Header
        title="Journal"
        subtitle="Self-image · habits · scenes"
        back
        right={
          <button
            onClick={() => setComposer(true)}
            className="rounded-full bg-ink-900 text-white w-9 h-9 flex items-center justify-center"
            aria-label="New entry"
          >
            +
          </button>
        }
      />
      <main className="mx-auto max-w-md px-5 pt-4 space-y-3">
        <AnimatePresence>
          {composer && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="card p-5"
            >
              <div className="label">Today's prompt</div>
              <div className="heading-serif text-lg mt-1">{todayPrompt}</div>
              <button onClick={newPrompt} className="mt-1 text-xs text-accent-600">
                Try another prompt
              </button>
              <textarea
                className="field mt-3 min-h-[140px] resize-none"
                placeholder="Write freely."
                value={body}
                onChange={(e) => setBody(e.target.value)}
                autoFocus
              />
              <div className="mt-3 flex gap-2">
                <button onClick={() => setComposer(false)} className="btn-ghost flex-1">
                  Cancel
                </button>
                <button onClick={save} disabled={!body.trim()} className="btn-primary flex-1 disabled:opacity-40">
                  Save entry
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!composer && (
          <button onClick={() => setComposer(true)} className="card p-5 w-full text-left">
            <div className="label">Today's prompt</div>
            <div className="heading-serif text-lg mt-1">{todayPrompt}</div>
            <div className="text-xs text-accent-600 mt-3">Tap to respond →</div>
          </button>
        )}

        {journal.length === 0 ? (
          <div className="text-center text-ink-500 text-sm pt-8">
            Your first entry will appear here.
          </div>
        ) : (
          journal.map((e) => (
            <div key={e.id} className="card p-5">
              <div className="flex items-center justify-between">
                <div className="label">{prettyDate(e.day)}</div>
                <button
                  onClick={() => removeJournalEntry(e.id)}
                  className="text-xs text-ink-400 hover:text-ink-700"
                >
                  Delete
                </button>
              </div>
              {e.prompt && (
                <div className="heading-serif text-base mt-1 text-ink-800">
                  {e.prompt}
                </div>
              )}
              <p className="mt-2 text-ink-700 whitespace-pre-wrap leading-relaxed">
                {e.body}
              </p>
            </div>
          ))
        )}
      </main>
    </div>
  );
}
