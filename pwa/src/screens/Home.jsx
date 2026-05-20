import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../lib/store.js';
import ProgressRing from '../components/ProgressRing.jsx';
import Header from '../components/Header.jsx';
import { prettyDate, isoDay } from '../lib/date.js';
import { generateNudgeForSlot } from '../lib/scheduler.js';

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

        <TodaysNudges />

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

function nowHM() {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
}
function hmToMinutes(hm) {
  const [h, m] = hm.split(':').map(Number);
  return h * 60 + m;
}

function TodaysNudges() {
  const ai = useStore((s) => s.ai);
  const nudges = useStore((s) => s.nudges);
  const markNudgeRead = useStore((s) => s.markNudgeRead);
  const today = isoDay();
  const todayMap = nudges[today] || {};
  const [expanded, setExpanded] = useState(null);
  const [busyTime, setBusyTime] = useState(null);

  if (!ai.apiKey) {
    return (
      <Link to="/settings" className="block">
        <div className="card p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-ink-100 text-ink-500 flex items-center justify-center">
            ✦
          </div>
          <div className="flex-1">
            <div className="font-medium">Add an AI coach</div>
            <div className="text-xs text-ink-500">Paste your Anthropic API key for 5 daily nudges.</div>
          </div>
          <Arrow />
        </div>
      </Link>
    );
  }
  if (!ai.enabled) return null;

  const activeSlots = ai.schedule.filter((s) => s.enabled);
  const now = nowHM();

  const generateNow = async (slot) => {
    setBusyTime(slot.time);
    try {
      await generateNudgeForSlot(slot, { fire: false });
    } finally {
      setBusyTime(null);
    }
  };

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <div className="label">Today's nudges</div>
        <span className="chip">✦ AI</span>
      </div>
      <div className="mt-3 space-y-2">
        {activeSlots.map((slot) => {
          const tip = todayMap[slot.time];
          const slotMin = hmToMinutes(slot.time);
          const isPast = slotMin <= now;
          const isExpanded = expanded === slot.time;
          const isBusy = busyTime === slot.time;

          return (
            <div
              key={slot.time}
              className={`rounded-2xl border transition ${
                tip
                  ? tip.read
                    ? 'bg-ink-50 border-ink-100'
                    : 'bg-accent-50 border-accent-200'
                  : isPast
                    ? 'bg-white border-ink-200'
                    : 'bg-ink-50 border-dashed border-ink-200 opacity-70'
              }`}
            >
              <button
                onClick={() => {
                  if (!tip && isPast) generateNow(slot);
                  else if (tip) {
                    setExpanded(isExpanded ? null : slot.time);
                    if (!isExpanded && !tip.read) markNudgeRead(today, slot.time);
                  }
                }}
                className="w-full text-left p-3 flex items-center gap-3"
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center font-semibold tabular-nums text-xs ${
                    tip
                      ? tip.read
                        ? 'bg-ink-200 text-ink-600'
                        : 'bg-accent-600 text-white'
                      : isPast
                        ? 'bg-ink-100 text-ink-500'
                        : 'bg-ink-100 text-ink-400'
                  }`}
                >
                  {slot.time}
                </div>
                <div className="flex-1 min-w-0">
                  {tip ? (
                    <>
                      <div className="font-medium text-sm truncate">{tip.title}</div>
                      {!isExpanded && (
                        <div className="text-xs text-ink-500 truncate">
                          {tip.read ? 'read' : 'tap to read'}
                        </div>
                      )}
                    </>
                  ) : isBusy ? (
                    <div className="text-sm text-ink-500">Generating…</div>
                  ) : isPast ? (
                    <div className="text-sm text-ink-700">Tap to generate</div>
                  ) : (
                    <div className="text-sm text-ink-500 truncate">{slot.purpose}</div>
                  )}
                </div>
                <span className="text-ink-400 text-xs">{isPast ? '' : '·'}</span>
              </button>
              <AnimatePresence>
                {isExpanded && tip && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="px-3 pb-3 -mt-1 text-sm text-ink-700 leading-relaxed">{tip.body}</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}
