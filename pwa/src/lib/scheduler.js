import { useStore } from './store.js';
import { generateNudge } from './coach-api.js';
import { isoDay } from './date.js';

const PENDING_TIMEOUTS = new Map(); // time -> timeout id

const parseHM = (hm) => {
  const [h, m] = hm.split(':').map(Number);
  return { h, m };
};

const nextOccurrence = (hm) => {
  const { h, m } = parseHM(hm);
  const now = new Date();
  const next = new Date();
  next.setHours(h, m, 0, 0);
  if (next <= now) next.setDate(next.getDate() + 1);
  return next;
};

const isPastToday = (hm) => {
  const { h, m } = parseHM(hm);
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes() >= h * 60 + m;
};

export async function requestNotificationPermission() {
  if (!('Notification' in window)) return 'unsupported';
  if (Notification.permission === 'granted') return 'granted';
  if (Notification.permission === 'denied') return 'denied';
  const result = await Notification.requestPermission();
  return result;
}

async function fireNotification(title, body, data) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return false;
  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.ready;
      await reg.showNotification(title, {
        body,
        icon: '/icons/icon-192.png',
        badge: '/icons/icon-192.png',
        tag: data?.tag || 'atomic-self-nudge',
        data,
      });
      return true;
    }
    new Notification(title, { body, icon: '/icons/icon-192.png', data });
    return true;
  } catch {
    return false;
  }
}

function buildContext() {
  const s = useStore.getState();
  const today = isoDay();
  const dailyStreak = s.dailyStreak();
  const profile = s.profile;
  const currentSelfImage = s.currentSelfImage();
  const habitSummary = s.habits.map((h) => ({
    name: h.name,
    doneToday: Boolean(h.log[today]),
    streak: s.habitStreak(h.id),
  }));
  const lastJournalEntry = s.journal[0];
  const lastReflectionEntry = s.dailyLog[today]?.reflection;
  const lastReflection =
    typeof lastReflectionEntry === 'string' && lastReflectionEntry.trim()
      ? lastReflectionEntry
      : lastJournalEntry?.body
        ? lastJournalEntry.body.slice(0, 240)
        : '';
  const now = new Date();
  return {
    profile,
    dailyStreak,
    currentSelfImage,
    habitSummary,
    lastReflection,
    weekdayName: now.toLocaleDateString(undefined, { weekday: 'long' }),
    localTime: now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }),
  };
}

export async function generateNudgeForSlot(slotEntry, { fire = false } = {}) {
  const s = useStore.getState();
  const { apiKey, model, enabled } = s.ai;
  if (!enabled || !apiKey) return null;
  const today = isoDay();
  const existing = s.nudges[today]?.[slotEntry.time];
  if (existing) {
    if (fire) await fireNotification(existing.title, existing.body, { tag: `nudge-${today}-${slotEntry.time}` });
    return existing;
  }
  try {
    const nudge = await generateNudge({
      apiKey,
      model,
      slot: slotEntry.time,
      slotPurpose: slotEntry.purpose,
      context: buildContext(),
    });
    s.saveNudge(today, slotEntry.time, { title: nudge.title, body: nudge.body });
    if (fire) await fireNotification(nudge.title, nudge.body, { tag: `nudge-${today}-${slotEntry.time}` });
    return nudge;
  } catch (e) {
    console.warn('Nudge generation failed for', slotEntry.time, e);
    return null;
  }
}

// Backfill any slots that were due earlier today but never generated (because the app was closed).
export async function backfillTodaysNudges() {
  const s = useStore.getState();
  if (!s.ai.enabled || !s.ai.apiKey) return;
  const due = s.ai.schedule.filter((slot) => slot.enabled && isPastToday(slot.time));
  for (const slot of due) {
    await generateNudgeForSlot(slot, { fire: false });
  }
}

// Schedule setTimeouts for the remaining slots today (and roll over to tomorrow if needed).
// Only effective while the page is open; we re-run on every page load.
export function scheduleUpcomingNudges() {
  // Clear previous schedule
  for (const t of PENDING_TIMEOUTS.values()) clearTimeout(t);
  PENDING_TIMEOUTS.clear();

  const s = useStore.getState();
  if (!s.ai.enabled || !s.ai.apiKey) return;

  for (const slot of s.ai.schedule) {
    if (!slot.enabled) continue;
    if (isPastToday(slot.time)) continue;
    const when = nextOccurrence(slot.time);
    const ms = when.getTime() - Date.now();
    if (ms <= 0 || ms > 24 * 60 * 60 * 1000) continue;
    const id = setTimeout(async () => {
      await generateNudgeForSlot(slot, { fire: s.ai.notificationsEnabled });
      // Reschedule for next day after firing
      scheduleUpcomingNudges();
    }, ms);
    PENDING_TIMEOUTS.set(slot.time, id);
  }
}

// Called once at app boot
export async function initScheduler() {
  await backfillTodaysNudges();
  scheduleUpcomingNudges();
}

// Test fire — used by the "Send test notification" button in Settings
export async function fireTestNudge() {
  const s = useStore.getState();
  if (!s.ai.apiKey) throw new Error('Add your API key first.');
  const nudge = await generateNudge({
    apiKey: s.ai.apiKey,
    model: s.ai.model,
    slot: 'test',
    slotPurpose: 'a one-off test message confirming the AI coach is wired up',
    context: buildContext(),
  });
  if (s.ai.notificationsEnabled) {
    await fireNotification(nudge.title, nudge.body, { tag: 'test-nudge' });
  }
  return nudge;
}
