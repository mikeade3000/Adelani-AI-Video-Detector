COURSE.modules.push({
  id: 'm5',
  title: 'Needs Analysis and Presenting Solutions',
  subtitle: 'Run a structured discovery meeting, turn features into benefits, and present value with stories and demonstrations.',
  color: '#8b5cf6',
  icon: '💡',
  outcomes: [
    'Plan and run a structured sales meeting from opening to agreed next steps',
    'Convert features into advantages and customer benefits (FAB)',
    'Craft a value proposition and deliver a compelling presentation or demo',
  ],
  units: [
    {
      id: 'm5u1',
      title: 'Structuring the Sales Meeting',
      slides: [
        {
          type: 'title', icon: '🗂️', title: 'Structuring the Sales Meeting',
          text: 'Plan the meeting, run the meeting, own the next step.',
          say: 'Welcome to module five. A well-structured sales meeting feels effortless to the customer, but it is carefully planned by the seller. In this unit, you will learn a simple structure for every sales meeting.'
        },
        {
          type: 'cards', title: 'Before the meeting: prepare',
          items: [
            { icon: '🔍', h: 'Research', t: 'Company, person, industry, news' },
            { icon: '🎯', h: 'Objective', t: 'What outcome do you want?' },
            { icon: '❓', h: 'Questions', t: 'Prepare 5–7 key questions' },
            { icon: '🧳', h: 'Materials', t: 'Case studies, samples, demo ready' },
          ],
          say: 'Preparation wins meetings. Research the company, the person, their industry and any recent news. Set a clear objective: what outcome do you want from this meeting? Prepare five to seven key questions, using what you learned about SPIN. And have your materials ready: case studies, samples and a working demonstration. Arriving prepared shows respect and builds instant credibility.'
        },
        {
          type: 'process', title: 'The meeting structure',
          steps: [
            { h: 'Open', t: 'Rapport, purpose, agenda, time' },
            { h: 'Discover', t: 'Questions and active listening' },
            { h: 'Summarise', t: 'Confirm needs and priorities' },
            { h: 'Present', t: 'Tailored solution and value' },
            { h: 'Agree next steps', t: 'Who, what, when' },
          ],
          say: 'Now the meeting itself, in five parts. Open: build rapport, then state the purpose, agenda and time. Discover: ask your questions and listen actively. This should take most of the meeting. Summarise: confirm the customer’s needs and priorities. Present: show a solution tailored to what they told you. And agree next steps: who will do what, and by when. Never leave a meeting without a clear next step.'
        },
        {
          type: 'scene', setting: 'office', title: 'Real-life scene: opening with a clear agenda',
          rep: { name: 'Esther (packaging solutions)' }, cust: { name: 'Mr. Gitau (factory manager)' },
          lines: [
            { who: 'rep', text: 'Thank you for your time, Mr. Gitau. We agreed on 40 minutes. Is that still okay?', action: 'shake-hands' },
            { who: 'cust', text: 'Yes, 40 minutes is fine.', action: 'nod' },
            { who: 'rep', text: 'I would like to understand your packaging challenges first, then share ideas if relevant, and agree on what happens next. Does that work?', action: 'point' },
            { who: 'cust', text: 'Perfect, I like a clear plan.', action: 'happy' },
          ],
          say: 'Watch Esther open her meeting. She thanks Mr. Gitau and confirms the time agreed. Then she sets out an agenda: first understand his challenges, then share relevant ideas, then agree on next steps, and she checks that it works for him. Mr. Gitau relaxes, because he knows this will be a focused, respectful conversation, not a long sales pitch.'
        },
        {
          type: 'summary', title: 'Key takeaways',
          items: ['Research, set an objective, prepare questions', 'Open with purpose, agenda and time', 'Spend most time discovering', 'Always agree who, what and when'],
          say: 'To summarise: prepare by researching, setting an objective and planning your questions. Open with purpose, agenda and time. Spend most of the meeting discovering. And always close with agreed next steps: who, what and when. Over to the quiz.'
        },
      ],
      quiz: [
        { q: 'Which part of a sales meeting should usually take the most time?', options: ['Opening', 'Discovery', 'Presenting', 'Small talk'], answer: 1, explain: 'Discovery is where you understand needs, so it deserves the most time.' },
        { q: 'What should an effective meeting opening include?', options: ['Price list', 'Purpose, agenda and time check', 'A full product demo', 'A contract'], answer: 1, explain: 'Stating purpose, agenda and time creates structure and trust.' },
        { q: 'A clear next step includes…', options: ['“I will be in touch sometime.”', 'Who will do what, and by when', 'A vague promise to call', 'Nothing; customers will call back'], answer: 1, explain: 'Specific next steps keep the sale moving.' },
        { q: 'Why research before a meeting?', options: ['To show respect and build credibility', 'To avoid asking any questions', 'To impress with trivia', 'It is unnecessary'], answer: 0, explain: 'Preparation shows respect and lets you ask smarter questions.' },
        { q: 'What did Esther do immediately after confirming the time?', options: ['Started her demo', 'Set out an agenda and checked it worked for him', 'Asked for the order', 'Talked about her weekend'], answer: 1, explain: 'She agreed an agenda with the customer, which builds trust and focus.' },
      ],
    },
    {
      id: 'm5u2',
      title: 'Features, Advantages and Benefits',
      slides: [
        {
          type: 'title', icon: '🎁', title: 'Features, Advantages and Benefits',
          text: 'Customers do not buy features; they buy what features do for them.',
          say: 'Customers do not buy features. They buy what those features do for them. In this unit, you will master the FAB technique, which turns product facts into reasons to buy.'
        },
        {
          type: 'process', title: 'The FAB technique',
          steps: [
            { h: 'Feature', t: 'What it is or has', c: '#3b82f6' },
            { h: 'Advantage', t: 'What it does', c: '#8b5cf6' },
            { h: 'Benefit', t: 'What it means for THIS customer', c: '#22c55e' },
          ],
          say: 'FAB has three parts. A feature is what the product is or has, such as a ten thousand milliamp-hour battery. An advantage is what that feature does: it lasts two days on one charge. And the benefit is what it means for this specific customer: you never miss an M-Pesa payment, even on busy market days. The benefit must connect to a need the customer told you about.'
        },
        {
          type: 'compare', title: 'Feature talk versus benefit talk',
          left: { h: 'Feature talk', items: ['“It has 256 GB storage.”', '“The van has a 3-tonne capacity.”', '“The software is cloud-based.”'] },
          right: { h: 'Benefit talk', items: ['“…so all your product photos stay with you, without deleting anything.”', '“…so you make one trip instead of two, saving fuel every week.”', '“…so you can check your sales from home, at any time.”'] },
          say: 'Hear the difference. “It has two hundred and fifty-six gigabytes of storage” is feature talk. Add “so all your product photos stay with you, without deleting anything”, and it becomes a benefit. “The van has a three-tonne capacity, so you make one trip instead of two, saving fuel every week.” “The software is cloud-based, so you can check your sales from home, at any time.” The magic bridge phrase is “which means that”, or simply “so”.'
        },
        {
          type: 'scene', setting: 'shop', title: 'Real-life scene: benefits that match needs',
          rep: { name: 'Nancy (appliance store)' }, cust: { name: 'Mr. Kiptoo' },
          lines: [
            { who: 'cust', text: 'Earlier I said power cuts spoil our food. What about this fridge?', action: 'think' },
            { who: 'rep', text: 'It has thick insulation and an eco cooling mode.', action: 'product' },
            { who: 'rep', text: 'That keeps food cold for up to 12 hours without power, which means no more throwing away spoilt milk and meat after a blackout.', action: 'point' },
            { who: 'cust', text: 'That would save us a lot of money!', action: 'happy' },
          ],
          say: 'In this store, Mr. Kiptoo has already told Nancy that power cuts spoil his food. Nancy mentions the feature: thick insulation and an eco cooling mode. Then the advantage: it keeps food cold for up to twelve hours without power. And then the benefit for him: no more throwing away spoilt milk and meat after a blackout. Because the benefit matches his need exactly, it lands.'
        },
        {
          type: 'summary', title: 'Key takeaways',
          items: ['Feature = what it is; Advantage = what it does', 'Benefit = what it means for this customer', 'Bridge with “which means that…”', 'Only present benefits linked to stated needs'],
          say: 'To summarise: a feature is what it is, an advantage is what it does, and a benefit is what it means for this customer. Bridge them with “which means that”. And only present benefits that link to needs the customer has told you about. Now take the quiz.'
        },
      ],
      quiz: [
        { q: 'In FAB, what is a benefit?', options: ['What the product is', 'What the product does', 'What it means for this specific customer', 'The price'], answer: 2, explain: 'A benefit is the value to this customer, linked to their need.' },
        { q: '“The van has a 3-tonne capacity” is a…', options: ['Feature', 'Advantage', 'Benefit', 'Objection'], answer: 0, explain: 'It describes what the product has: a feature.' },
        { q: 'Which phrase best bridges a feature to a benefit?', options: ['“Trust me…”', '“…which means that…”', '“Everyone buys this…”', '“By the way…”'], answer: 1, explain: '“Which means that” turns a fact into a meaningful outcome.' },
        { q: 'Why did Nancy’s benefit land so well?', options: ['It was the cheapest fridge', 'It matched the need Mr. Kiptoo had stated', 'It had many colours', 'She spoke quickly'], answer: 1, explain: 'Benefits are powerful when tied to the customer’s own stated need.' },
        { q: 'Which is benefit talk?', options: ['“It is cloud-based.”', '“It has 8 GB of RAM.”', '“You can check your sales from home, at any time.”', '“It weighs 2 kg.”'], answer: 2, explain: 'It describes the outcome the customer gets.' },
      ],
    },
    {
      id: 'm5u3',
      title: 'Value Propositions, Stories and Demos',
      slides: [
        {
          type: 'title', icon: '🎤', title: 'Value Propositions, Stories and Demos',
          text: 'Make your value clear, memorable and believable.',
          say: 'In this unit, you will learn to express your value in one clear sentence, to use stories that make it memorable, and to run demonstrations that make it believable.'
        },
        {
          type: 'quote', quote: 'We help [who] to [achieve what] by [how], unlike [alternative].',
          by: 'A simple value proposition formula',
          say: 'A value proposition explains, in one sentence, why a customer should choose you. Use this formula: we help a specific customer achieve a specific result, by doing something, unlike the alternative. For example: we help small shop owners cut stock losses by up to thirty percent, with a simple phone-based inventory app, unlike paper records that hide mistakes. Keep it short, specific and focused on results.'
        },
        {
          type: 'process', title: 'A customer success story',
          steps: [
            { h: 'Situation', t: 'A customer like them' },
            { h: 'Challenge', t: 'The problem they faced' },
            { h: 'Solution', t: 'What you did together' },
            { h: 'Result', t: 'Measurable outcome' },
          ],
          say: 'Stories are remembered far better than facts alone. Use a simple four-part structure. Situation: describe a customer similar to your prospect. Challenge: the problem they faced. Solution: what you did together. And result: a measurable outcome, such as forty percent faster deliveries. Always use true stories, with permission, and keep them under a minute.'
        },
        {
          type: 'scene', setting: 'online', title: 'Real-life scene: a focused demo',
          rep: { name: 'Ruth (HR software)' }, cust: { name: 'Mr. Owino (finance director)' },
          repLook: { female: true, shirt: '#7c3aed' }, custLook: { female: false, shirt: '#1d4ed8' },
          lines: [
            { who: 'rep', text: 'You said payroll takes your team three days. Let me show you just that part.', action: 'laptop' },
            { who: 'rep', text: 'Upload attendance… click calculate… and payslips go to staff phones.', action: 'chart' },
            { who: 'cust', text: 'That took under two minutes?', action: 'think' },
            { who: 'rep', text: 'Yes. A hospital in Eldoret now runs payroll in one afternoon. What would your team do with that extra time?', action: 'nod' },
            { who: 'cust', text: 'Proper financial analysis, finally!', action: 'happy' },
          ],
          say: 'Watch Ruth’s demo. She does not show every feature. She shows only the payroll process, because that is Mr. Owino’s pain. In under two minutes, attendance is uploaded and payslips go to staff phones. Then she shares a short success story about a hospital in Eldoret, and asks a need-payoff question. Mr. Owino imagines his team doing proper financial analysis. Focused, relevant and memorable.'
        },
        {
          type: 'summary', title: 'Key takeaways',
          items: ['One clear value proposition sentence', 'Stories: situation, challenge, solution, result', 'Demo only what matters to this customer', 'Finish a demo with a question, not a monologue'],
          say: 'To summarise: craft one clear value proposition sentence. Tell stories with a situation, challenge, solution and result. Demonstrate only what matters to this customer, and finish with a question, not a monologue. Take the quiz, then the presentation simulation.'
        },
      ],
      quiz: [
        { q: 'What is a value proposition?', options: ['A long company history', 'A one-sentence reason why a customer should choose you', 'A discount offer', 'A product specification sheet'], answer: 1, explain: 'It clearly states who you help, the result, how, and how you differ.' },
        { q: 'What are the four parts of a customer success story?', options: ['Price, place, product, promotion', 'Situation, challenge, solution, result', 'Attention, interest, desire, action', 'Budget, authority, need, timeline'], answer: 1, explain: 'Situation → challenge → solution → result.' },
        { q: 'In a demo, you should show…', options: ['Every single feature', 'Only what matters to this customer', 'Nothing; just talk', 'The competitor’s product'], answer: 1, explain: 'Focused demos tied to needs are far more persuasive.' },
        { q: 'How did Ruth finish her demo?', options: ['With a price list', 'With a story and a need-payoff question', 'By ending the call', 'With a 20-minute monologue'], answer: 1, explain: 'She used social proof and asked the customer to imagine the value.' },
        { q: 'Which success story element should be measurable?', options: ['Situation', 'Challenge', 'Solution', 'Result'], answer: 3, explain: 'Measurable results, like “40% faster”, make stories believable.' },
      ],
    },
  ],
  simulation: {
    title: 'Present a tailored solution',
    customer: { name: 'Dr. Nyambura', role: 'owner of a private dental clinic in Nyeri', emoji: '👩🏾‍⚕️' },
    brief: 'You sell a patient-booking and SMS reminder system. In discovery she said missed appointments cost her about KES 80,000 a month and her receptionist is overwhelmed. Now present your solution.',
    start: 'n1',
    nodes: {
      n1: { say: 'So, what can your system do for us?', choices: [
        { text: 'Before I show you, let me confirm: missed appointments cost about KES 80,000 a month, and your receptionist is overloaded with calls. Is that right?', score: 2, feedback: 'Excellent. Summarising needs before presenting ensures relevance.', next: 'n2' },
        { text: 'It has 40 features. Let me walk you through all of them.', score: 0, feedback: 'A feature tour ignores what she told you.', next: 'n2' },
        { text: 'It is the most advanced system available.', score: 0, feedback: 'Vague claims without benefits do not persuade.', next: 'n2' },
      ] },
      n2: { say: 'Yes, exactly. Those are the two big problems.', choices: [
        { text: 'Automatic SMS reminders go out two days and two hours before each visit, which means fewer missed appointments. Clinics like yours typically recover most of that lost income.', score: 2, feedback: 'A perfect FAB statement linked to her biggest pain, with social proof.', next: 'n3' },
        { text: 'Our SMS gateway uses an API with 99.9% uptime.', score: 1, feedback: 'True, but technical. Translate it into a benefit for her clinic.', next: 'n3' },
      ] },
      n3: { say: 'Interesting. And my receptionist?', choices: [
        { text: 'Patients can book online themselves at any time, so your receptionist takes fewer calls and can focus on patients at the desk. Shall I show you the two-minute booking flow?', score: 2, feedback: 'Benefit plus a focused demo offer. Great.', next: 'n4' },
        { text: 'She will just need to learn the system. There is a 200-page manual.', score: 0, feedback: 'You added a burden instead of a benefit.', next: 'end_partial' },
      ] },
      n4: { say: '(after the demo) That is simple. My receptionist would love it.', choices: [
        { text: 'A dental clinic in Karatina cut no-shows by 60% in three months. What would recovering that income mean for your clinic?', score: 2, feedback: 'Story plus need-payoff: she now pictures her own success.', next: 'end_win' },
        { text: 'Great, so that is everything. Any questions?', score: 1, feedback: 'Fine, but you missed the chance to anchor value with a story.', next: 'end_partial' },
      ] },
      end_win: { end: true, outcome: 'win', say: 'I could finally buy the new X-ray machine. Let us talk about getting started.', debrief: 'You summarised needs, used FAB, gave a focused demo and anchored value with a true story and a need-payoff question.' },
      end_partial: { end: true, outcome: 'partial', say: 'I need to think about it.', debrief: 'Keep every point linked to her stated needs, and end with value, not a generic question.' },
    },
  },
});
