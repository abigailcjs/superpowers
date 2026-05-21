import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Component } from 'react';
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

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    // eslint-disable-next-line no-console
    console.error('Render error:', error, info);
  }
  reset = () => {
    this.setState({ error: null });
  };
  hardReset = () => {
    try {
      localStorage.removeItem('atomic-self-state-v1');
    } catch {}
    window.location.replace('/');
  };
  render() {
    if (this.state.error) {
      return (
        <div className="min-h-dvh safe-pt safe-pb px-5 py-10 max-w-md mx-auto">
          <div className="card p-6">
            <div className="label">Something broke</div>
            <h1 className="heading-serif text-2xl mt-1">Sorry — a render error.</h1>
            <p className="text-sm text-ink-600 mt-3">
              The app hit an unexpected error. The message below tells what went wrong.
              Try the reset button. If it keeps happening, screenshot this and send it over.
            </p>
            <pre className="mt-4 text-[11px] bg-ink-100 p-3 rounded-xl overflow-auto whitespace-pre-wrap break-words">
              {String(this.state.error?.message || this.state.error)}
            </pre>
            <div className="mt-4 flex gap-2">
              <button onClick={this.reset} className="btn-ghost flex-1">
                Retry
              </button>
              <button onClick={this.hardReset} className="btn-primary flex-1">
                Reset & start over
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function AppRoutes() {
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
      <AnimatePresence mode="wait" initial={false}>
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

export default function App() {
  return (
    <ErrorBoundary>
      <AppRoutes />
    </ErrorBoundary>
  );
}
