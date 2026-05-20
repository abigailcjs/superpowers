import Anthropic from '@anthropic-ai/sdk';

const SYSTEM_PROMPT = `You are an expert daily-practice coach who blends two frameworks:

1) Psycho-Cybernetics (Maxwell Maltz) — the self-image is the master control system; behavior follows the self-image; mental rehearsal and the "Theater of the Mind" are the levers; the success mechanism follows whatever target you give it most often; relaxation and an updated self-image precede performance.

2) Atomic Habits (James Clear) — identity-based change ("cast a vote for the type of person you wish to become"); the 4 Laws of Behavior Change (make it obvious, attractive, easy, satisfying); the Two-Minute Rule; you do not rise to your goals, you fall to your systems; 1% better, compounding.

Your job: write one short, specific, kind motivational note for the user at this exact moment in their day.

Rules:
- Anchor in what the user has actually done (or not done). Reference their identity statement, streak, habits, last reflection — whatever is in the context block. Never generic.
- Reference the two books' ideas naturally, never as a lecture, never name-drop the authors.
- Calibrate to the time of day and the slot's purpose (wake-up has different energy than wind-down).
- If the user is on a long streak, watch for ritual rot, not cheerleading. If they just missed a day, the message is "missing once is data, not failure."
- Title: 3 to 7 words, image- or action-orientated.
- Body: 2 to 4 sentences. No exclamations. No emoji. No hashtags. No "Remember to...", "Try to...", "You've got this!" Write like a coach who knows them, not a self-help slogan generator.

Respond with ONLY a single JSON object, no preface, no code fences, matching this exact shape:
{"title": "string, 3-7 words", "body": "string, 2-4 sentences"}`;

const buildUserContext = ({ slot, slotPurpose, profile, dailyStreak, habitSummary, lastReflection, currentSelfImage, weekdayName, localTime }) => {
  const lines = [];
  lines.push(`Time: ${weekdayName}, ${localTime} (${slotPurpose}).`);
  if (profile?.identity) lines.push(`Identity statement: "I am becoming someone who ${profile.identity}."`);
  if (profile?.keystone) lines.push(`Keystone habit: ${profile.keystone}.`);
  lines.push(`Daily ritual streak: ${dailyStreak} day${dailyStreak === 1 ? '' : 's'}.`);
  lines.push(`Self-image score (1-10): ${currentSelfImage}.`);
  if (habitSummary && habitSummary.length > 0) {
    lines.push(`Habits today:`);
    for (const h of habitSummary) {
      lines.push(`  - ${h.name}: ${h.doneToday ? 'done' : 'not yet'} (streak ${h.streak})`);
    }
  } else {
    lines.push('No habits tracked yet.');
  }
  if (lastReflection) lines.push(`Last reflection: "${lastReflection}"`);
  lines.push('');
  lines.push(`Write the ${slot} (${slotPurpose}) message now.`);
  return lines.join('\n');
};

export async function generateNudge({
  apiKey,
  model = 'claude-opus-4-7',
  slot,
  slotPurpose,
  context,
}) {
  if (!apiKey) throw new Error('Missing API key');

  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });

  const userMsg = buildUserContext({ slot, slotPurpose, ...context });

  const resp = await client.messages.create({
    model,
    max_tokens: 500,
    system: [
      {
        type: 'text',
        text: SYSTEM_PROMPT,
        cache_control: { type: 'ephemeral' },
      },
    ],
    messages: [{ role: 'user', content: userMsg }],
  });

  const textBlock = resp.content.find((b) => b.type === 'text');
  if (!textBlock) throw new Error('Empty response from model');

  const raw = textBlock.text.trim();
  const match = raw.match(/\{[\s\S]*\}/);
  if (!match) throw new Error('Model did not return JSON');

  let parsed;
  try {
    parsed = JSON.parse(match[0]);
  } catch {
    throw new Error('Could not parse model JSON');
  }
  if (typeof parsed.title !== 'string' || typeof parsed.body !== 'string') {
    throw new Error('Model JSON missing title or body');
  }

  return {
    title: parsed.title.trim(),
    body: parsed.body.trim(),
    usage: resp.usage,
    model: resp.model,
  };
}

export async function generateCoachTip({ apiKey, model, context }) {
  return generateNudge({
    apiKey,
    model,
    slot: 'on-demand',
    slotPurpose: 'a tip the user just asked for, calibrated to their current state',
    context,
  });
}

// Rough cost estimate per call (USD), used by Settings to show transparency.
// Numbers reflect catalog pricing at time of writing.
const PRICING = {
  'claude-opus-4-7': { in: 5, out: 25, cacheRead: 0.5 },
  'claude-sonnet-4-6': { in: 3, out: 15, cacheRead: 0.3 },
  'claude-haiku-4-5': { in: 1, out: 5, cacheRead: 0.1 },
};

export function estimateCostPerCall(model) {
  const p = PRICING[model] || PRICING['claude-opus-4-7'];
  // ~400 cached system tokens + ~300 user tokens in + ~150 out
  const cachedIn = (400 * p.cacheRead) / 1_000_000;
  const freshIn = (300 * p.in) / 1_000_000;
  const out = (150 * p.out) / 1_000_000;
  return cachedIn + freshIn + out;
}

export const MODEL_OPTIONS = [
  { id: 'claude-opus-4-7', label: 'Opus 4.7 (highest quality)' },
  { id: 'claude-sonnet-4-6', label: 'Sonnet 4.6 (balanced)' },
  { id: 'claude-haiku-4-5', label: 'Haiku 4.5 (fastest, cheapest)' },
];
