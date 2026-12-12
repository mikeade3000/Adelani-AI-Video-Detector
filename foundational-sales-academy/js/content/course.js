/* =====================================================================
   Course configuration. Module content lives in m1.js … m8.js.
   Edit freely: everything on the site is generated from these files.
   ===================================================================== */
window.COURSE = {
  title: 'Foundational Sales Programme',
  provider: 'Sales Skills Academy',          // change to your institution's name
  level: 'Certificate · Foundation level',
  tagline: 'Learn the professional sales skills employers want: understanding buyers, prospecting, rapport, discovery, presenting value, handling objections, closing and keeping customers for life. Delivered in short, engaging video units with real-life role-plays.',
  presenter: { name: 'Baraka', role: 'Your AI Sales Coach' },
  outcomes: [
    'Explain what professional, ethical selling is and the role of a modern sales professional',
    'Map the customer buying journey and the motives behind buying decisions',
    'Find, research and qualify prospects using an ideal customer profile',
    'Build rapport, listen actively and ask powerful discovery questions',
    'Present solutions as benefits and value that matter to the customer',
    'Handle common objections calmly using a proven framework',
    'Recognise buying signals, close confidently and negotiate win-win deals',
    'Manage accounts, a pipeline and your own time, goals and resilience',
  ],
  settings: {
    passMark: 70,             // % needed to pass a unit quiz and the final exam
    sequential: true,         // true = units unlock in order; false = everything open
    examQuestions: 20,        // questions drawn at random for the final exam
    shuffleOptions: true,     // shuffle answer options on each attempt
    wordsPerMinute: 140,      // used to estimate video length (each unit stays under 5 minutes)
    // Male English voices, best first. The first one installed on the learner's device is used.
    voiceGender: 'male',
    voicePitch: 0.98,
    preferredVoices: [
      'Microsoft Ryan Online', 'Microsoft Thomas Online', 'Microsoft Chilemba Online', 'Microsoft Andrew Online',
      'Microsoft Guy Online', 'Microsoft Christopher Online', 'Microsoft Eric Online', 'Google UK English Male',
      'Daniel', 'Arthur', 'Oliver', 'Fred', 'Alex', 'Microsoft George', 'Microsoft David', 'Microsoft Mark',
    ],
    voiceHints: ['male', 'ryan', 'thomas', 'chilemba', 'andrew', 'guy', 'christopher', 'eric', 'brian', 'davis', 'roger',
      'steffan', 'william', 'liam', 'connor', 'mitchell', 'prabhat', 'daniel', 'arthur', 'oliver', 'fred', 'alex', 'george',
      'david', 'mark', 'james', 'ralph', 'tom', 'aaron', 'gordon', 'rishi', 'abeo', 'elimu'],
  },
  modules: [],
};
