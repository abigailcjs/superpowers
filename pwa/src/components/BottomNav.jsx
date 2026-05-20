import { NavLink } from 'react-router-dom';

const items = [
  { to: '/', label: 'Today', icon: HomeIcon },
  { to: '/habits', label: 'Habits', icon: HabitsIcon },
  { to: '/journal', label: 'Journal', icon: JournalIcon },
  { to: '/progress', label: 'Progress', icon: ProgressIcon },
  { to: '/coach', label: 'Coach', icon: CoachIcon },
];

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 safe-pb pointer-events-none">
      <div className="mx-auto max-w-md px-3 pb-2 pointer-events-auto">
        <div className="card-tight flex justify-between items-stretch px-1 py-1">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex-1 flex flex-col items-center justify-center gap-0.5 py-2 rounded-xl text-[10px] font-medium transition ${
                  isActive ? 'bg-ink-900 text-white' : 'text-ink-500 hover:text-ink-800'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon active={isActive} />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  );
}

const stroke = (active) => (active ? 'currentColor' : 'currentColor');

function HomeIcon({ active }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={stroke(active)} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3l9 8h-3v9h-5v-6H11v6H6v-9H3l9-8z" />
    </svg>
  );
}
function HabitsIcon({ active }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={stroke(active)} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <path d="M8 11l3 3 5-6" />
    </svg>
  );
}
function JournalIcon({ active }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={stroke(active)} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3V4z" />
      <path d="M5 17a3 3 0 003 3" />
      <path d="M9 8h7M9 12h7" />
    </svg>
  );
}
function ProgressIcon({ active }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={stroke(active)} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19V9M10 19V5M16 19v-7M22 19H2" />
    </svg>
  );
}
function CoachIcon({ active }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={stroke(active)} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M8 13c.8 1.3 2.3 2 4 2s3.2-.7 4-2" />
      <circle cx="9" cy="10" r="0.6" fill={active ? 'currentColor' : 'none'} />
      <circle cx="15" cy="10" r="0.6" fill={active ? 'currentColor' : 'none'} />
    </svg>
  );
}
