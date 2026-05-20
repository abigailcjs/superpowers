import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { isoDay, computeStreak } from './date.js';

const todayIso = () => isoDay();

const defaultFlow = ['visualization', 'habit', 'reflection'];

export const useStore = create(
  persist(
    (set, get) => ({
      // --- onboarding / profile ---
      onboarded: false,
      profile: {
        identity: '',
        selfImageInitial: 5,
        keystone: '',
        time: '',
        flow: defaultFlow,
      },
      setProfile: (patch) => set((s) => ({ profile: { ...s.profile, ...patch } })),
      completeOnboarding: () => {
        const { profile } = get();
        // seed a keystone habit so the user has something to check off on day one
        const habits = get().habits;
        if (habits.length === 0 && profile.keystone) {
          get().addHabit({
            name: profile.keystone,
            cue: '',
            stack: '',
            laws: { obvious: false, attractive: false, easy: true, satisfying: false },
            identity: profile.identity,
          });
        }
        set({ onboarded: true });
      },

      // --- daily task completion log ---
      // dailyLog[YYYY-MM-DD] = { visualization?: true, habitId?: string, reflection?: string, mood?: number, selfImage?: number }
      dailyLog: {},
      markDailyStep: (step, value = true) => {
        const day = todayIso();
        set((s) => ({
          dailyLog: {
            ...s.dailyLog,
            [day]: { ...(s.dailyLog[day] || {}), [step]: value },
          },
        }));
      },
      isDailyComplete: (day = todayIso()) => {
        const flow = get().profile.flow || defaultFlow;
        const entry = get().dailyLog[day] || {};
        return flow.every((step) => Boolean(entry[step]));
      },
      dailyCompletionDates: () => {
        const flow = get().profile.flow || defaultFlow;
        const log = get().dailyLog;
        return Object.entries(log)
          .filter(([, v]) => flow.every((step) => Boolean(v[step])))
          .map(([k]) => k)
          .sort();
      },
      dailyStreak: () => computeStreak(get().dailyCompletionDates()),

      // --- habits ---
      // habit: { id, name, cue, stack, laws:{obvious,attractive,easy,satisfying}, identity, createdAt, log:{YYYY-MM-DD:true} }
      habits: [],
      addHabit: (h) =>
        set((s) => ({
          habits: [
            ...s.habits,
            {
              id: crypto.randomUUID(),
              name: h.name || 'New habit',
              cue: h.cue || '',
              stack: h.stack || '',
              laws: h.laws || { obvious: false, attractive: false, easy: false, satisfying: false },
              identity: h.identity || '',
              createdAt: todayIso(),
              log: {},
            },
          ],
        })),
      updateHabit: (id, patch) =>
        set((s) => ({
          habits: s.habits.map((h) => (h.id === id ? { ...h, ...patch } : h)),
        })),
      removeHabit: (id) =>
        set((s) => ({ habits: s.habits.filter((h) => h.id !== id) })),
      toggleHabitToday: (id, day = todayIso()) =>
        set((s) => ({
          habits: s.habits.map((h) => {
            if (h.id !== id) return h;
            const log = { ...h.log };
            if (log[day]) delete log[day];
            else log[day] = true;
            return { ...h, log };
          }),
        })),
      habitStreak: (id) => {
        const h = get().habits.find((x) => x.id === id);
        if (!h) return 0;
        return computeStreak(Object.keys(h.log).sort());
      },

      // --- journal ---
      // entries: [{ id, day, prompt, body, createdAt }]
      journal: [],
      addJournalEntry: (entry) =>
        set((s) => ({
          journal: [
            {
              id: crypto.randomUUID(),
              day: todayIso(),
              createdAt: new Date().toISOString(),
              prompt: entry.prompt || '',
              body: entry.body || '',
            },
            ...s.journal,
          ],
        })),
      removeJournalEntry: (id) =>
        set((s) => ({ journal: s.journal.filter((e) => e.id !== id) })),

      // --- meditation log ---
      meditations: [], // [{ day, id, minutes }]
      logMeditation: (m) =>
        set((s) => ({
          meditations: [{ day: todayIso(), ...m }, ...s.meditations],
        })),

      // --- self-image score samples ---
      // selfImageLog: [{ day, score }]
      selfImageLog: [],
      logSelfImage: (score) =>
        set((s) => {
          const day = todayIso();
          const without = s.selfImageLog.filter((e) => e.day !== day);
          return { selfImageLog: [...without, { day, score }].sort((a, b) => a.day.localeCompare(b.day)) };
        }),
      currentSelfImage: () => {
        const log = get().selfImageLog;
        if (log.length === 0) return get().profile.selfImageInitial || 5;
        return log[log.length - 1].score;
      },

      // --- weekly review ---
      // weeklyReviews: [{ weekStart, wins, friction, next }]
      weeklyReviews: [],
      saveWeeklyReview: (r) =>
        set((s) => {
          const without = s.weeklyReviews.filter((x) => x.weekStart !== r.weekStart);
          return { weeklyReviews: [...without, r].sort((a, b) => b.weekStart.localeCompare(a.weekStart)) };
        }),

      // --- AI coach settings ---
      // ai.apiKey lives in localStorage only; it never leaves the device except
      // direct calls to api.anthropic.com from the user's own browser.
      ai: {
        apiKey: '',
        model: 'claude-opus-4-7',
        enabled: false,
        notificationsEnabled: false,
        // 5 daily slots. Each entry: { time: 'HH:MM', purpose: string, enabled: bool }
        schedule: [
          { time: '07:30', purpose: 'morning prime — set the day\'s self-image and one tiny first action', enabled: true },
          { time: '11:30', purpose: 'late-morning check-in — gentle redirect if attention has drifted', enabled: true },
          { time: '14:30', purpose: 'afternoon reset — short re-centering against the identity target', enabled: true },
          { time: '17:30', purpose: 'evening pivot — bridge from work-mode to the rest of the day', enabled: true },
          { time: '21:00', purpose: 'wind-down — reflect briefly and seed tomorrow\'s self-image', enabled: true },
        ],
      },
      setAi: (patch) => set((s) => ({ ai: { ...s.ai, ...patch } })),
      setSchedule: (schedule) => set((s) => ({ ai: { ...s.ai, schedule } })),

      // --- nudges (AI-generated tips, per day per slot) ---
      // nudges[YYYY-MM-DD][HH:MM] = { title, body, generatedAt, read }
      nudges: {},
      saveNudge: (day, time, nudge) =>
        set((s) => ({
          nudges: {
            ...s.nudges,
            [day]: { ...(s.nudges[day] || {}), [time]: { ...nudge, read: false, generatedAt: new Date().toISOString() } },
          },
        })),
      markNudgeRead: (day, time) =>
        set((s) => {
          const dayMap = s.nudges[day];
          if (!dayMap || !dayMap[time]) return s;
          return {
            nudges: {
              ...s.nudges,
              [day]: { ...dayMap, [time]: { ...dayMap[time], read: true } },
            },
          };
        }),
      // Generic ad-hoc coach tips (not slot-bound)
      coachHistory: [],
      saveCoachTip: (tip) =>
        set((s) => ({
          coachHistory: [
            { id: crypto.randomUUID(), createdAt: new Date().toISOString(), ...tip },
            ...s.coachHistory,
          ].slice(0, 50),
        })),

      // --- settings ---
      setFlow: (flow) => set((s) => ({ profile: { ...s.profile, flow } })),
      resetAll: () => {
        if (typeof window !== 'undefined') localStorage.removeItem('atomic-self-state-v1');
        set({
          onboarded: false,
          profile: {
            identity: '',
            selfImageInitial: 5,
            keystone: '',
            time: '',
            flow: defaultFlow,
          },
          dailyLog: {},
          habits: [],
          journal: [],
          meditations: [],
          selfImageLog: [],
          weeklyReviews: [],
          nudges: {},
          coachHistory: [],
          ai: {
            apiKey: '',
            model: 'claude-opus-4-7',
            enabled: false,
            notificationsEnabled: false,
            schedule: [
              { time: '07:30', purpose: 'morning prime — set the day\'s self-image and one tiny first action', enabled: true },
              { time: '11:30', purpose: 'late-morning check-in — gentle redirect if attention has drifted', enabled: true },
              { time: '14:30', purpose: 'afternoon reset — short re-centering against the identity target', enabled: true },
              { time: '17:30', purpose: 'evening pivot — bridge from work-mode to the rest of the day', enabled: true },
              { time: '21:00', purpose: 'wind-down — reflect briefly and seed tomorrow\'s self-image', enabled: true },
            ],
          },
        });
      },
    }),
    {
      name: 'atomic-self-state-v1',
      storage: createJSONStorage(() => localStorage),
      version: 2,
      migrate: (persisted, fromVersion) => {
        if (fromVersion < 2) {
          // v2 adds AI settings + nudges + coach history. Defaults from create() apply automatically;
          // we only need to ensure the keys exist on the persisted shape.
          return {
            ...persisted,
            ai: persisted.ai || undefined,
            nudges: persisted.nudges || {},
            coachHistory: persisted.coachHistory || [],
          };
        }
        return persisted;
      },
    },
  ),
);
