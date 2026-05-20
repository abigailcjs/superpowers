import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useStore } from '../lib/store.js';
import Header from '../components/Header.jsx';

export default function Done() {
  const streak = useStore((s) => s.dailyStreak());
  return (
    <div className="pb-28">
      <Header title="Done for today" subtitle="One vote cast" />
      <main className="mx-auto max-w-md px-5 pt-8 text-center">
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 220, damping: 16 }}
          className="mx-auto w-28 h-28 rounded-full bg-gradient-to-br from-accent-500 to-warm-400 flex items-center justify-center text-white text-5xl shadow-lift"
        >
          ✓
        </motion.div>
        <h1 className="heading-serif text-3xl mt-6">Nicely done.</h1>
        <p className="text-ink-600 mt-2 max-w-xs mx-auto">
          You didn't try to transform. You just showed up. That's the whole game.
        </p>

        <div className="mt-8 card p-5">
          <div className="label">Day streak</div>
          <div className="heading-serif text-5xl mt-1">{streak}</div>
          <div className="text-sm text-ink-500 mt-1">
            {streak === 1 ? 'First vote in the election.' : 'Each one counts.'}
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2">
          <Link to="/journal" className="btn-ghost">
            Open journal
          </Link>
          <Link to="/" className="btn-primary">
            Back home
          </Link>
        </div>
      </main>
    </div>
  );
}
