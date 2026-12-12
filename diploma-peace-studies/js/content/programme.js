/* =====================================================================
   Programme information, taken from the approved curriculum (anonymised).
   Course specifications are in courses.js; video lessons in lessons/*.js
   ===================================================================== */
window.PROGRAMME = {
  title: 'Diploma in Conflict Resolution and Peace Studies',
  short: 'Conflict Resolution & Peace Studies',
  award: 'Diploma',
  level: 'UHEQF Level 5',
  approach: 'Competency-Based Education and Training (CBET)',
  duration: 'Two years · four semesters · full-time',
  credits: 240, notionalHours: 2400, courseUnits: 21,
  presenter: { name: 'Baraka', role: 'Your Programme Facilitator' },

  overview: [
    'The Diploma in Conflict Resolution and Peace Studies is a competency-based programme that equips learners with a sound understanding of the concepts, theories and practical skills of peace, conflict resolution and human security.',
    'It responds to the growing demand for skilled peacebuilding officers, conflict-resolution and mediation assistants, humanitarian and project officers and community peace workers in Uganda and East Africa, in line with Uganda Vision 2040 and the National Development Plan III.',
    'Learning is learner-centred, competence-driven and experiential: facilitated sessions, community-based practicals, simulations and role plays, and a supervised internship in Year 2, Semester II.',
  ],
  study: 'Concepts and theories of peace and conflict, conflict and violence, conflict analysis and resolution, diplomacy, arms control and disarmament, poverty and conflict, migration crises, war and peace in Africa, disaster management, gender and peace, public health, project planning and social research, applied through community engagement and a supervised internship.',

  domains: [
    { h: 'Peace and Conflict Foundations', t: 'Concepts, theories and causes of peace, conflict and violence, and approaches to conflict resolution.' },
    { h: 'Conflict Analysis and Transformation', t: 'Conflict analysis, mediation, negotiation and the transformation of violent conflict.' },
    { h: 'Peace, Security and Development', t: 'Poverty and conflict, arms control, migration, disasters and humanitarian response.' },
    { h: 'Diplomacy, Governance and Ethics', t: 'Diplomacy, gender, policy and institutions for peaceful settlement and responsible decision-making.' },
    { h: 'Regional and Global Peace Issues', t: 'War and peace in Africa, global hunger, migration crises and regional peace and security mechanisms.' },
    { h: 'Professional Practice, Research and Project Management', t: 'Communication, research, project planning and supervised practice in authentic settings.' },
  ],

  outcomes: [
    'Analyse peace and conflict concepts and theories and apply this understanding to real conflict situations.',
    'Evaluate conflict and development data and evidence to support evidence-based peace practice.',
    'Apply conflict-analysis, mediation and negotiation skills to support the peaceful resolution of disputes.',
    'Demonstrate research and project-management skills to plan, implement and evaluate peace and development interventions.',
    'Exhibit ethical and critical thinking, committing to impartial, non-violent and ethical conduct.',
    'Apply diplomacy, policy and gender analysis to support inclusive and peaceful decision-making.',
    'Apply approaches to human security, migration and disaster management to promote resilience and protection.',
    'Address armed conflict, poverty and insecurity to contribute to peace and stability.',
    'Collaborate with others and communicate effectively in team-based peace and community work.',
    'Navigate peace and conflict practice with awareness of current developments in the sector.',
  ],

  competencies: {
    knowledge: [
      'Analyse peace and conflict concepts, theories and approaches to explain conflict in various contexts.',
      'Evaluate the causes, dynamics and consequences of conflict and violence.',
      'Synthesise knowledge of peace, security and development to inform interventions.',
      'Apply diplomacy, gender and policy analysis to peaceful settlement and decision-making.',
      'Evaluate the appropriateness of conflict-resolution and peacebuilding approaches.',
    ],
    skills: [
      'Demonstrate proficiency in conflict analysis, mediation and negotiation techniques.',
      'Perform social research and collect and analyse data on peace and conflict problems.',
      'Apply project-planning and management tools to peace and development interventions.',
      'Communicate peace and conflict information effectively in writing and in public settings.',
      'Construct and implement community-based peacebuilding and development plans and projects.',
    ],
    values: [
      'Value accuracy, integrity, impartiality and evidence in conflict analysis and reporting.',
      'Commit to lifelong learning and professional development.',
      'Respect the rights, dignity and participation of communities and parties affected by conflict.',
      'Develop responsibility, ethics, non-violence and social accountability in peace work.',
      'Work effectively in teams and exercise leadership and initiative.',
    ],
  },

  careers: ['Peacebuilding Officer/Assistant', 'Conflict-Resolution and Mediation Assistant', 'Community Peace Worker',
    'Humanitarian/Project Assistant', 'NGO/CBO Field Officer', 'Monitoring and Evaluation Assistant',
    'Peace and Conflict Research Assistant', 'Migration/Refugee Services Assistant'],

  pathways: [
    { h: 'Employment', t: 'Government, local governments, NGOs, humanitarian and development agencies.' },
    { h: 'Further study', t: 'Progression to a relevant Bachelor’s degree, with possible exemptions under UHEQF provisions.' },
    { h: 'Entrepreneurship', t: 'Community-based organisations, peace initiatives and social enterprises.' },
    { h: 'Professional bodies', t: 'Membership of peacebuilding, mediation, humanitarian and development bodies.' },
  ],

  assessment: {
    formative: [['Continuous tests and quizzes', 10], ['Practical/field assignments', 15], ['Projects, individual or group', 10],
      ['Case study analysis', 5], ['Portfolio development', 5], ['Participation and professional conduct', 5]],
    summative: ['End-of-semester examination: structured questions, case-based scenarios and applied problem-solving tasks',
      'Capstone project, field report or practical examination, where applicable', 'Research report or technical paper, where applicable'],
    threshold: 'Formative (out of 50) and summative (out of 50) assessment must each be passed independently with at least 33 out of 50, the two-thirds competence threshold. A pass in one cannot compensate for a failure in the other.',
    competent: 'A learner is recorded as COMPETENT on reaching at least the Proficient level on every criterion of the unit rubric and at least 33/50 in each component; otherwise NOT YET COMPETENT, followed by targeted remediation and re-assessment.',
    internship: [['Attendance', 5], ['Assignments', 5], ['Work performance and workmanship', 20], ['Initiative and innovation', 10],
      ['Time management', 5], ['Discipline and safety', 5], ['Transfer of learning and practical skills', 20], ['Written placement report', 15], ['Open-book examination', 15]],
  },

  progression: [
    'Normal progress: each course unit passed with a minimum grade point of 2.0.',
    'Probationary progress: a warning stage if a core course unit is failed or the CGPA falls below 2.0.',
    'Discontinuation: after a third probation on the same core unit, or a third consecutive probation on CGPA.',
    'Two-thirds mastery rule: at least two-thirds of a unit’s competencies must be demonstrated to progress.',
    'Compensatory pass: at most one unit, after at least two attempts with 45–49.9% in one attempt (grade point 1.5).',
    'Retakes, supplementary examinations, deferment and credit transfer (up to 40% of the programme) follow the academic regulations.',
  ],
  classification: [['First Class / Distinction', '4.40 – 5.00'], ['Second Class (Upper Division)', '3.60 – 4.39'], ['Second Class (Lower Division)', '2.80 – 3.59'], ['Pass', '2.00 – 2.79']],
  gpa: 'GPA = Σ(grade point × credit units) ÷ Σ credit units. The CGPA uses all units from the start of the programme.',

  community: {
    text: 'Community service is embedded as Other Learning Hours (15 hours in every course unit, 160 in the internship; 460 in total) through conferences, workshops, seminars, community visits, community-based data collection, surveys and field practice.',
    matrix: [['Year 1, Semester I', 'Community needs assessment', 'Observation checklist', 'Novice'],
      ['Year 1, Semester II', 'Community-based project design', 'Reflection discussion', 'Advanced beginner'],
      ['Year 2, Semester I', 'Data collection and community study', 'Portfolio assessment', 'Competent'],
      ['Year 2, Semester II', 'Field-based project implementation', 'Field/project report', 'Proficient'],
      ['Year 2, Semester II', 'Internship community engagement', 'Internship report', 'Expert']],
  },

  settings: {
    passMark: 66,          // two-thirds mastery (33/50) for unit quizzes and course exams
    examQuestions: 20,
    shuffleOptions: true,
    sequentialUnits: true, // units unlock in order within each course
    wordsPerMinute: 140,
    voiceGender: 'male',
    voicePitch: 0.98,
    preferredVoices: ['Microsoft Ryan Online', 'Microsoft Thomas Online', 'Microsoft Chilemba Online', 'Microsoft Andrew Online',
      'Microsoft Guy Online', 'Microsoft Christopher Online', 'Microsoft Eric Online', 'Google UK English Male',
      'Daniel', 'Arthur', 'Oliver', 'Fred', 'Alex', 'Microsoft George', 'Microsoft David', 'Microsoft Mark'],
    voiceHints: ['male', 'ryan', 'thomas', 'chilemba', 'andrew', 'guy', 'christopher', 'eric', 'brian', 'davis', 'roger', 'steffan',
      'william', 'liam', 'connor', 'mitchell', 'prabhat', 'daniel', 'arthur', 'oliver', 'fred', 'alex', 'george', 'david', 'mark',
      'james', 'ralph', 'tom', 'aaron', 'gordon', 'rishi', 'abeo', 'elimu'],
  },
};
window.LESSONS = {};
