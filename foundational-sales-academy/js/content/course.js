/* =====================================================================
   Course configuration. Module content lives in m1.js … m8.js.
   Edit freely: everything on the site is generated from these files.
   ===================================================================== */
window.COURSE = {
  title: 'Foundational Sales Programme',
  provider: 'Sales Skills Academy',          // change to your institution's name
  level: 'Certificate · Foundation level',
  tagline: 'Learn the professional sales skills employers want: understanding buyers, prospecting, rapport, discovery, presenting value, handling objections, closing and keeping customers for life. Delivered in short, engaging video units with real-life role-plays.',
  presenter: { name: 'Amara', role: 'Your AI Sales Coach' },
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
    // Female English voices, best first. The first one installed on the learner's device is used.
    preferredVoices: [
      'Microsoft Sonia Online', 'Microsoft Libby Online', 'Microsoft Asilia Online', 'Microsoft Aria Online',
      'Microsoft Jenny Online', 'Microsoft Emma Online', 'Google UK English Female', 'Serena', 'Kate',
      'Martha', 'Stephanie', 'Samantha', 'Karen', 'Moira', 'Tessa', 'Microsoft Hazel', 'Microsoft Susan', 'Microsoft Zira',
    ],
    femaleVoiceHints: ['female', 'woman', 'sonia', 'libby', 'asilia', 'aria', 'jenny', 'emma', 'ava', 'michelle', 'natasha', 'clara',
      'serena', 'kate', 'martha', 'stephanie', 'samantha', 'karen', 'moira', 'tessa', 'hazel', 'susan', 'zira', 'victoria', 'fiona',
      'allison', 'joanna', 'salli', 'kimberly', 'amy', 'olivia', 'maisie', 'neerja', 'leah', 'imani', 'ezinne', 'luna', 'catherine'],
  },
  modules: [],
};
