import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from './lib/store.js';
import Onboarding from './screens/Onboarding.jsx';
import Home from './screens/Home.jsx';
import DailyTask from './screens/DailyTask.jsx';
import Done from './screens/Done.jsx';
import Meditation from './screens/Meditation.jsx';
import Journal from './screens/Journal.jsx';
import Habits from './screens/Habits.jsx';
import Progress from './screens/Progress.jsx';
import Coach from './screens/Coach.jsx';
import Settings from './screens/Settings.jsx';
import WeeklyReview from './screens/WeeklyReview.jsx';
import BottomNav from './components/BottomNav.jsx';
import InstallPrompt from './components/InstallPrompt.jsx';

export default function App() {
  const onboarded = useStore((s) => s.onboarded);
  const location = useLocation();

  if (!onboarded) {
    return (
      <Routes>
        <Route path="*" element={<Onboarding />} />
      </Routes>
    );
  }

  const hideNav = ['/daily', '/done'].some((p) => location.pathname.startsWith(p));

  return (
    <div className="min-h-dvh">
      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.2 }}
        >
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/daily" element={<DailyTask />} />
            <Route path="/done" element={<Done />} />
            <Route path="/meditation" element={<Meditation />} />
            <Route path="/journal" element={<Journal />} />
            <Route path="/habits" element={<Habits />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="/coach" element={<Coach />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/weekly-review" element={<WeeklyReview />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </motion.div>
      </AnimatePresence>
      {!hideNav && <BottomNav />}
      <InstallPrompt />
    </div>
  );
}
