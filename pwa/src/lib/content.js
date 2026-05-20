// Curated content blending Psycho-Cybernetics (Maltz) + Atomic Habits (Clear).
// All copy is original paraphrase — no verbatim text from either book.

export const VISUALIZATIONS = [
  {
    id: 'theater',
    title: 'The Theater of the Mind',
    minutes: 2,
    steps: [
      'Settle in. Close your eyes. Take three slow breaths — in for four, out for six.',
      'Picture a small private theater inside your mind. The lights dim. The screen glows.',
      'On screen, watch yourself moving through tomorrow as the person you are becoming — calm, capable, decisive.',
      'Notice the posture. The pace. The quiet confidence in your eyes.',
      'Stay with one specific scene. Live inside it. Feel what that version of you feels.',
      'When you open your eyes, carry that scene with you. Your nervous system cannot tell the difference.',
    ],
  },
  {
    id: 'success-mechanism',
    title: 'The Success Mechanism',
    minutes: 2,
    steps: [
      'Breathe slowly. Your mind has a built-in guidance system — let it do its work.',
      'Set the target clearly: who do you want to be by the end of today?',
      'Picture that target in vivid detail. A photograph, not a wish.',
      'Release the how. Trust the mechanism. The path will appear in motion.',
      'Open your eyes when you are ready. Begin.',
    ],
  },
  {
    id: 'identity-vote',
    title: 'Cast One Vote',
    minutes: 2,
    steps: [
      'Take a long breath. Today is one vote in the long election of who you are.',
      'See yourself doing one small action — the kind your future self does daily.',
      'Feel the quiet satisfaction afterward. The receipt of identity.',
      'No drama. No streak anxiety. Just one vote, well cast.',
      'When you open your eyes, that vote is the next thing you do.',
    ],
  },
  {
    id: 'relaxation-room',
    title: 'The Quiet Room',
    minutes: 2,
    steps: [
      'Close your eyes. Imagine a room that is entirely yours. Warm light. No noise.',
      'In this room nothing is required of you. You arrive already enough.',
      'Sit there for a moment. Let the day\'s static fall away.',
      'From here, choose the first small thing you will do when you leave.',
      'Open your eyes slowly. The room is always available to you.',
    ],
  },
];

export const MEDITATIONS = [
  {
    id: 'self-image-rewrite',
    title: 'Rewrite the Self-Image',
    minutes: 5,
    body: [
      'You are not your past performance. You are the person you are practicing to be.',
      'Picture the old self-image as a worn photograph. Set it down.',
      'Pick up a new one — the version of you that already moves through the world the way you want to.',
      'Sit with that image for several breaths. Let it become familiar.',
    ],
  },
  {
    id: 'mechanism-trust',
    title: 'Trust the Mechanism',
    minutes: 4,
    body: [
      'You do not have to muscle today into existence.',
      'Set the direction. Take the small step. The mechanism will handle the rest.',
      'Tension is the enemy of accuracy. Soften your shoulders, your jaw, your grip.',
      'Trust is a skill. You are practicing it now.',
    ],
  },
  {
    id: 'one-percent',
    title: '1% Better',
    minutes: 4,
    body: [
      'You are not chasing a transformation. You are casting one vote.',
      'A 1% improvement is invisible today. Unmistakable in a year.',
      'Choose a single thing you can make slightly better in the next hour.',
      'Begin small. Begin now.',
    ],
  },
  {
    id: 'self-led',
    title: 'Self-Led (silent timer)',
    minutes: 10,
    body: ['Set your own intention. The app will ring softly when time is up.'],
    selfLed: true,
  },
];

export const JOURNAL_PROMPTS = [
  // Self-image (Psycho-Cybernetics)
  'Describe yourself the way the person you are becoming would describe you.',
  'What is one old belief about yourself that you no longer want to defend?',
  'When did you feel most like yourself this week? What were you doing?',
  'If your self-image were a photograph, what would the next one look like?',
  // Habits (Atomic Habits)
  'Which habit, repeated daily for a year, would change everything?',
  'What is one cue in your environment you could redesign tomorrow?',
  'Where did friction help you today? Where did it hurt?',
  'Whose identity are your habits currently voting for?',
  // Blended
  'What would the calmest, most capable version of you do in the next hour?',
  'Name one tiny action that proves — to you — the kind of person you are.',
  'Which scene from today would you re-shoot if you could? How?',
  'What did you do today that your future self will thank you for?',
];

export const COACH_TIPS = [
  {
    when: 'low-streak',
    title: 'Missing once is an accident.',
    body: 'Missing twice is the start of a new habit. Whatever you did yesterday, just show up today — even for sixty seconds. Identity is reinforced by the act, not the size.',
  },
  {
    when: 'high-streak',
    title: 'Don\'t break the chain — but don\'t worship it either.',
    body: 'A streak is a side effect, not the goal. If today\'s ritual feels rote, change the visualization or shrink the habit. Keep the practice alive, not just intact.',
  },
  {
    when: 'self-image-low',
    title: 'The mechanism is following an old target.',
    body: 'Spend two minutes today picturing — in specific, sensory detail — one scene of the person you want to be. Your nervous system will recalibrate toward whatever target you give it most often.',
  },
  {
    when: 'too-many-habits',
    title: 'You are tracking more than you can sustain.',
    body: 'Pick the one habit that, if done daily, would make the others easier or unnecessary. Park the rest for a season. Make it obvious, attractive, easy, and satisfying.',
  },
  {
    when: 'reflection-empty',
    title: 'Don\'t skip the receipt.',
    body: 'A 20-second reflection at the end of the day tells your self-image which scenes to file. Even one sentence — "today I acted like someone who ___" — does the work.',
  },
  {
    when: 'generic-1',
    title: 'You don\'t rise to your goals.',
    body: 'You fall to your systems. The smallest sustainable system beats the most ambitious unsustainable one. What can you shrink today so you can keep doing it tomorrow?',
  },
  {
    when: 'generic-2',
    title: 'Act as if — but specifically.',
    body: 'Vague "be confident" doesn\'t move the needle. Pick one ten-second behavior the confident version of you does (eye contact, slower speech, asking for what you want). Do that one.',
  },
  {
    when: 'generic-3',
    title: 'Two-Minute Rule.',
    body: 'Whatever habit you\'re building, find the two-minute on-ramp. "Read every night" becomes "open the book." Master showing up first; optimize later.',
  },
];

export const FOUR_LAWS = [
  { key: 'obvious', label: 'Make it obvious', hint: 'A visible cue: a sticky note, an alarm, the shoes by the door.' },
  { key: 'attractive', label: 'Make it attractive', hint: 'Pair it with something you already enjoy. Stack it after a habit that feels good.' },
  { key: 'easy', label: 'Make it easy', hint: 'Shrink it. Two minutes. Reduce friction by one step.' },
  { key: 'satisfying', label: 'Make it satisfying', hint: 'Get the receipt: check the box, tell someone, feel the win.' },
];

export const ONBOARDING_QUESTIONS = [
  {
    id: 'identity',
    prompt: 'Finish the sentence: I want to become someone who…',
    type: 'text',
    placeholder: 'e.g. writes every morning, stays calm under pressure',
  },
  {
    id: 'selfImage',
    prompt: 'Right now, how true does this feel? "I am the kind of person who follows through."',
    type: 'scale',
    min: 1,
    max: 10,
  },
  {
    id: 'keystone',
    prompt: 'Pick the keystone habit you want to build first.',
    type: 'choice',
    options: [
      'Move my body daily',
      'Read or learn something',
      'Write or journal',
      'Meditate / breathe',
      'Sleep on time',
      'Eat with intention',
    ],
  },
  {
    id: 'time',
    prompt: 'When will you do your 5-minute daily ritual?',
    type: 'choice',
    options: ['First thing in the morning', 'Mid-morning', 'Lunch break', 'Evening wind-down', 'Right before bed'],
  },
  {
    id: 'flow',
    prompt: 'Which pieces do you want in your daily flow? (You can change this later.)',
    type: 'multi',
    options: [
      { key: 'visualization', label: 'Guided visualization' },
      { key: 'habit', label: 'Key habit check-in' },
      { key: 'reflection', label: 'Quick reflection' },
      { key: 'meditation', label: 'Short meditation' },
      { key: 'journal', label: 'Journal prompt' },
    ],
    defaults: ['visualization', 'habit', 'reflection'],
  },
];

export const pickCoachTip = ({ streak, habitsCount, selfImage, hasReflectionToday }) => {
  if (selfImage != null && selfImage <= 4) return COACH_TIPS.find((t) => t.when === 'self-image-low');
  if (habitsCount >= 6) return COACH_TIPS.find((t) => t.when === 'too-many-habits');
  if (!hasReflectionToday) return COACH_TIPS.find((t) => t.when === 'reflection-empty');
  if (streak >= 14) return COACH_TIPS.find((t) => t.when === 'high-streak');
  if (streak <= 1) return COACH_TIPS.find((t) => t.when === 'low-streak');
  // rotate through generics by day-of-year
  const generics = COACH_TIPS.filter((t) => t.when.startsWith('generic'));
  const day = Math.floor(Date.now() / 86400000);
  return generics[day % generics.length];
};
