export const isoDay = (d = new Date()) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x.toISOString().slice(0, 10);
};

export const addDays = (iso, n) => {
  const d = new Date(iso + 'T00:00:00');
  d.setDate(d.getDate() + n);
  return isoDay(d);
};

export const daysBetween = (a, b) => {
  const ms = new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00');
  return Math.round(ms / 86400000);
};

export const lastNDays = (n, end = isoDay()) => {
  const out = [];
  for (let i = n - 1; i >= 0; i--) out.push(addDays(end, -i));
  return out;
};

// Streak: count consecutive days ending today (or yesterday if today not done yet)
export const computeStreak = (doneDates) => {
  if (!doneDates || doneDates.length === 0) return 0;
  const set = new Set(doneDates);
  let cursor = isoDay();
  if (!set.has(cursor)) cursor = addDays(cursor, -1);
  let streak = 0;
  while (set.has(cursor)) {
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
};

export const weekStart = (iso = isoDay()) => {
  const d = new Date(iso + 'T00:00:00');
  const day = (d.getDay() + 6) % 7; // Monday start
  d.setDate(d.getDate() - day);
  return isoDay(d);
};

export const prettyDate = (iso) => {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
};

export const shortDate = (iso) => {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

// 1.01^n compounding curve, normalized to 0–100
export const compoundingSeries = (days) => {
  return Array.from({ length: days }, (_, i) => Math.pow(1.01, i));
};
