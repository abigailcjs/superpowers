import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AtomMark from './AtomMark.jsx';

const DISMISS_KEY = 'atomic-self-install-dismissed';

const isIos = () =>
  typeof navigator !== 'undefined' &&
  /iphone|ipad|ipod/i.test(navigator.userAgent) &&
  !/crios|fxios|edgios/i.test(navigator.userAgent);

const isStandalone = () =>
  (typeof window !== 'undefined' &&
    window.matchMedia('(display-mode: standalone)').matches) ||
  (typeof navigator !== 'undefined' && navigator.standalone === true);

export default function InstallPrompt() {
  const [evt, setEvt] = useState(null);
  const [show, setShow] = useState(false);
  const [iosHint, setIosHint] = useState(false);

  useEffect(() => {
    if (isStandalone()) return;
    if (localStorage.getItem(DISMISS_KEY)) return;

    const onBeforeInstall = (e) => {
      e.preventDefault();
      setEvt(e);
      setShow(true);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);

    if (isIos()) {
      // Show iOS Add-to-Home hint after a short delay
      const t = setTimeout(() => {
        setIosHint(true);
        setShow(true);
      }, 1500);
      return () => clearTimeout(t);
    }
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, '1');
    setShow(false);
  };

  const install = async () => {
    if (!evt) return;
    evt.prompt();
    const choice = await evt.userChoice;
    if (choice.outcome !== 'dismissed') localStorage.setItem(DISMISS_KEY, '1');
    setShow(false);
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 28 }}
          className="fixed left-3 right-3 bottom-24 z-50 mx-auto max-w-md"
        >
          <div className="card p-4 flex items-start gap-3 shadow-lift">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-accent-500 to-warm-400 flex items-center justify-center text-white">
              <AtomMark size={22} />
            </div>
            <div className="flex-1">
              <div className="font-semibold">Install Atomic Self</div>
              <p className="text-sm text-ink-600 mt-0.5">
                {iosHint
                  ? 'Tap the Share button, then "Add to Home Screen" for the full app experience.'
                  : 'Add to your home screen for one-tap access to your daily ritual.'}
              </p>
              <div className="mt-3 flex gap-2">
                {!iosHint && (
                  <button onClick={install} className="btn-primary text-sm py-2 px-3">
                    Install
                  </button>
                )}
                <button onClick={dismiss} className="btn-ghost text-sm py-2 px-3">
                  Not now
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
