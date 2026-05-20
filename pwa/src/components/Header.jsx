import { Link, useLocation } from 'react-router-dom';
import AtomMark from './AtomMark.jsx';

export default function Header({ title, subtitle, right, back = false }) {
  const loc = useLocation();
  return (
    <header className="safe-pt sticky top-0 z-30 backdrop-blur bg-ink-50/70 border-b border-ink-100">
      <div className="mx-auto max-w-md px-5 py-3 flex items-center gap-3">
        {back ? (
          <Link
            to={-1}
            onClick={(e) => {
              e.preventDefault();
              window.history.length > 1 ? window.history.back() : (window.location.href = '/');
            }}
            className="w-9 h-9 rounded-full bg-white border border-ink-200 flex items-center justify-center text-ink-700"
            aria-label="Back"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </Link>
        ) : (
          <Link
            to="/settings"
            aria-label="Settings"
            className="w-9 h-9 rounded-full bg-gradient-to-br from-accent-500 to-warm-400 text-white flex items-center justify-center"
          >
            <AtomMark size={20} />
          </Link>
        )}
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium text-ink-500 truncate">{subtitle}</div>
          <div className="heading-serif text-lg leading-tight truncate">{title}</div>
        </div>
        {right}
      </div>
    </header>
  );
}
