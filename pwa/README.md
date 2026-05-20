# Atomic Self — Self-image × Atomic Habits PWA

A 5-minute daily ritual that blends **Psycho-Cybernetics** (self-image, mental
rehearsal, success mechanism) with **Atomic Habits** (tiny systems, the 4 Laws,
identity-based change, compounding).

Installable, offline-first PWA. All data stays on your device — no accounts, no
network calls.

## Stack

- React 18 + Vite 5
- Tailwind CSS 3 (calm, minimalist tokens)
- Framer Motion (animations)
- Zustand (persisted via `localStorage`)
- `vite-plugin-pwa` (manifest, service worker, install prompt)

## Run it

```bash
cd pwa
npm install
npm run dev      # http://localhost:5173
npm run build    # production build → dist/
npm run preview  # serve the prod build
```

## Install on a phone

1. Open the deployed (or `npm run preview`) URL in mobile Chrome / Safari.
2. The **Install Atomic Self** prompt appears at the bottom — tap *Install*
   (Android / Chrome desktop) or follow the *Add to Home Screen* hint
   (iOS Safari).
3. Launch from the home-screen icon — runs full-screen, no browser chrome.

## Structure

```
src/
├── App.jsx               router + bottom nav + install prompt
├── main.jsx              SW registration
├── lib/
│   ├── store.js          all state, persisted
│   ├── content.js        visualizations, meditations, prompts, coach tips, 4 Laws
│   └── date.js           streak math, week helpers, compounding
├── components/           BottomNav, Header, InstallPrompt, ProgressRing, Sparkline, Heatmap
└── screens/
    ├── Onboarding.jsx    5-step quiz → seeded keystone habit + custom flow
    ├── Home.jsx          daily-ritual card + tiles + streak/self-image stats
    ├── DailyTask.jsx     visualization → habit check → reflection (custom order)
    ├── Done.jsx          completion celebration
    ├── Meditation.jsx    guided meditations + self-led timer
    ├── Journal.jsx       blended prompts, entries history
    ├── Habits.jsx        CRUD, 4-Laws checkboxes, stacking, 35-day heatmap
    ├── Progress.jsx      compounding chart, self-image trend, ritual heatmap
    ├── WeeklyReview.jsx  wins / friction / next adjustment
    ├── Coach.jsx         rule-based tips drawn from both books
    └── Settings.jsx      reorder/toggle daily-flow steps, edit identity, reset
```

## Notes on content

All copy is original paraphrase. Concepts attributed in `Coach.jsx` and
`Settings.jsx`. No verbatim text from either book is included.
