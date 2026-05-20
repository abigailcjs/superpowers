import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useStore } from '../lib/store.js';
import ProgressRing from '../components/ProgressRing.jsx';
import Header from '../components/Header.jsx';
import { prettyDate, isoDay } from '../lib/date.js';

const greeting = () => {
  const h = new Date().getHours();
  if (h < 5) return 'Still up';
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  if (h < 21) return 'Good evening';
  return 'Good evening';
};

export default function Home() {
  const profile = useStore((s) => s.profile);
  const flow = profile.flow || [];
  const today = isoDay();
  const entry = useStore((s) => s.dailyLog[today] || {});
  const completed = flow.filter((step) => Boolean(entry[step])).length;
  const total = Math.max(1, flow.length);
  const pct = completed / total;
  const dailyStreak = useStore((s) => s.dailyStreak());

  return (
    <div className="pb-28">
      <Header title={greeting()} subtitle={prettyDate(today)} />

      <main className="mx-auto max-w-md px-5 pt-4 space-y-4">
        {/* Daily Ritual card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-5"
        >
          <div className="flex items-center gap-4">
            <ProgressRing value={pct} size={84}>
              <div className="text-center">
                <div className="text-lg font-semibold tabular-nums">
                  {completed}/{total}
                </div>
                <div className="text-[10px] uppercase tracking-wider text-ink-500">
                  steps
                </div>
              </div>
            </ProgressRing>
            <div className="flex-1">
              <div className="label">Daily Ritual</div>
              <div className="heading-serif text-xl leading-tight mt-0.5">
                {pct === 1 ? 'Done for today.' : 'Your 5-minute reset'}
              </div>
              <div className="text-sm text-ink-500 mt-1">
                {pct === 1
                  ? `${dailyStreak}-day streak. One vote cast.`
                  : 'Visualize → check in → reflect'}
              </div>
            </div>
          </div>

          <Link
            to="/daily"
            className={`mt-4 w-full ${pct === 1 ? 'btn-ghost' : 'btn-primary'}`}
          >
            {pct === 1 ? 'Revisit today' : pct === 0 ? 'Begin' : 'Continue'}
            <Arrow />
          </Link>

          {profile.identity && (
            <div className="mt-4 text-sm italic text-ink-600">
              "I am becoming someone who {profile.identity}."
            </div>
          )}
        </motion.div>

        {/* Streak + identity row */}
        <div className="grid grid-cols-2 gap-4">
          <StatTile label="Day streak" value={dailyStreak} accent="warm" />
          <StatTile
            label="Self-image"
            value={`${useStore.getState().currentSelfImage()}/10`}
            accent="accent"
          />
        </div>

        {/* Tiles */}
        <div className="grid grid-cols-2 gap-4">
          <Tile to="/meditation" title="Meditation" sub="Self-image & calm" emoji="✦" />
          <Tile to="/journal" title="Journaling" sub="Blended prompts" emoji="✎" />
          <Tile to="/habits" title="Habits" sub="4 Laws · streaks" emoji="◧" />
          <Tile to="/progress" title="Progress" sub="Compounding view" emoji="⤴" />
        </div>

        <Link to="/weekly-review" className="block">
          <div className="card-tight p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-warm-100 text-warm-500 flex items-center justify-center">
              ★
            </div>
            <div className="flex-1">
              <div className="font-medium">Weekly Review</div>
              <div className="text-xs text-ink-500">Look back. Adjust the system.</div>
            </div>
            <Arrow />
          </div>
        </Link>

        <Link to="/coach" className="block">
          <div className="card-tight p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-accent-100 text-accent-600 flex items-center justify-center">
              ◐
            </div>
            <div className="flex-1">
              <div className="font-medium">AI Coach</div>
              <div className="text-xs text-ink-500">A tip tuned to where you are today</div>
            </div>
            <Arrow />
          </div>
        </Link>
      </main>
    </div>
  );
}

function StatTile({ label, value, accent }) {
  const grad =
    accent === 'warm'
      ? 'from-warm-100 to-warm-50 text-warm-500'
      : 'from-accent-100 to-accent-50 text-accent-600';
  return (
    <div className="card p-4">
      <div className="label">{label}</div>
      <div className={`heading-serif text-3xl mt-1 bg-gradient-to-br ${grad} bg-clip-text text-transparent`}>
        {value}
      </div>
    </div>
  );
}

function Tile({ to, title, sub, emoji }) {
  return (
    <Link to={to} className="card p-4 active:scale-[0.98] transition">
      <div className="w-9 h-9 rounded-2xl bg-ink-900 text-white flex items-center justify-center text-base">
        {emoji}
      </div>
      <div className="font-medium mt-3">{title}</div>
      <div className="text-xs text-ink-500">{sub}</div>
    </Link>
  );
}

function Arrow() {
  return (
    <svg className="ml-auto" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}
