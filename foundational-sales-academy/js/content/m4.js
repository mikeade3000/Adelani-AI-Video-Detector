COURSE.modules.push({
  id: 'm4',
  title: 'Communication, Rapport and Listening',
  subtitle: 'Make strong first impressions, build rapport, listen actively and ask questions that uncover what customers really need.',
  color: '#ec4899',
  icon: '💬',
  outcomes: [
    'Create a positive first impression and build rapport quickly',
    'Practise active listening and read verbal and non-verbal cues',
    'Use open, closed and SPIN questions effectively',
  ],
  units: [
    {
      id: 'm4u1',
      title: 'First Impressions and Rapport',
      slides: [
        {
          type: 'title', icon: '😊', title: 'First Impressions and Rapport',
          text: 'You never get a second chance to make a first impression.',
          say: 'Welcome to module four. People decide in seconds whether they like and trust you. In this unit, you will learn how to make a strong first impression and build genuine rapport, which is the feeling of connection and trust between two people.'
        },
        {
          type: 'stats', title: 'How a message is received',
          items: [
            { n: '55%', t: 'Body language: posture, face, gestures', c: '#ec4899' },
            { n: '38%', t: 'Tone of voice: pace, warmth, energy', c: '#8b5cf6' },
            { n: '7%', t: 'Words, when feelings and attitudes are involved', c: '#3b82f6' },
          ],
          note: 'Based on Albert Mehrabian’s research into communicating feelings. It does not apply to every message, but it shows that delivery matters.',
          say: 'Psychologist Albert Mehrabian found that when people communicate feelings and attitudes, body language carries about fifty-five percent of the impact, tone of voice thirty-eight percent, and the words themselves only seven percent. This does not apply to every message, but the lesson is clear: how you say something matters as much as what you say. Smile, stand tall, and speak with warmth.'
        },
        {
          type: 'cards', title: 'Rapport builders',
          items: [
            { icon: '🙂', h: 'Warm greeting', t: 'Smile, eye contact, use their name' },
            { icon: '🪞', h: 'Matching', t: 'Gently match pace, energy and style' },
            { icon: '🧵', h: 'Common ground', t: 'Shared interests, places, experiences' },
            { icon: '⏱️', h: 'Respect time', t: 'Be punctual and confirm the agenda' },
            { icon: '🙏', h: 'Courtesy', t: 'Local greetings and good manners' },
          ],
          say: 'Here are five rapport builders. A warm greeting with a smile, eye contact and the person’s name. Matching: gently match the customer’s pace, energy and communication style. Finding common ground, such as shared interests, places or experiences. Respecting their time by being punctual and confirming the agenda. And courtesy, including appropriate local greetings, like a warm “Habari yako?” in Kenya, and good manners.'
        },
        {
          type: 'scene', setting: 'office', title: 'Real-life scene: the first two minutes',
          rep: { name: 'Mercy (bank relationship officer)' }, cust: { name: 'Mr. Langat (business owner)' },
          lines: [
            { who: 'rep', text: 'Habari yako, Mr. Langat? Thank you for making time for me.', action: 'shake-hands' },
            { who: 'cust', text: 'Nzuri sana, karibu. Please sit.', action: 'shake-hands' },
            { who: 'rep', text: 'I noticed the athletics trophy. Do you run?', action: 'point' },
            { who: 'cust', text: 'Yes! I ran the Eldoret marathon last year.', action: 'happy' },
            { who: 'rep', text: 'Impressive! I have set aside 30 minutes. Could we start with your plans for the business?', action: 'nod' },
          ],
          say: 'Watch Mercy’s first two minutes with Mr. Langat. She greets him warmly in Swahili, thanks him, and shakes hands confidently. She notices an athletics trophy and asks about it, finding common ground. Mr. Langat lights up talking about his marathon. Then Mercy smoothly confirms the time available and moves to an agenda focused on his business. Rapport first, then business.'
        },
        {
          type: 'summary', title: 'Key takeaways',
          items: ['Delivery matters: body language and tone', 'Use their name, smile and make eye contact', 'Find genuine common ground', 'Respect time and confirm the agenda'],
          say: 'To summarise: delivery matters, so mind your body language and tone. Use the customer’s name, smile and make eye contact. Find genuine common ground, and respect their time by confirming the agenda. Now take the quiz.'
        },
      ],
      quiz: [
        { q: 'What is rapport?', options: ['A written sales report', 'A feeling of connection and trust between people', 'A discount for loyal customers', 'A type of contract'], answer: 1, explain: 'Rapport is the sense of connection and mutual trust.' },
        { q: 'According to Mehrabian’s research on communicating feelings, which carries the most impact?', options: ['Words', 'Tone of voice', 'Body language', 'Email formatting'], answer: 2, explain: 'Body language had the largest share (about 55%) when feelings and attitudes were communicated.' },
        { q: '“Matching” in rapport building means…', options: ['Copying the customer exactly', 'Gently matching pace, energy and style', 'Wearing the same clothes', 'Agreeing with everything'], answer: 1, explain: 'Subtle matching makes people feel comfortable; mimicry feels fake.' },
        { q: 'How did Mercy find common ground?', options: ['She talked about her own holiday', 'She asked about his athletics trophy', 'She offered a loan immediately', 'She discussed politics'], answer: 1, explain: 'She noticed something meaningful to him and asked about it.' },
        { q: 'Why confirm the time and agenda at the start of a meeting?', options: ['It shows respect and gives structure', 'To end the meeting early', 'It is not necessary', 'To avoid questions'], answer: 0, explain: 'Confirming time and agenda respects the customer and creates a clear, professional structure.' },
      ],
    },
    {
      id: 'm4u2',
      title: 'Active Listening',
      slides: [
        {
          type: 'title', icon: '👂', title: 'Active Listening',
          text: 'Listen to understand, not just to reply.',
          say: 'Most people listen in order to reply. Great salespeople listen in order to understand. In this unit, you will learn active listening: a set of skills that makes customers feel heard and helps you discover what they truly need.'
        },
        {
          type: 'process', title: 'The active listening process',
          steps: [
            { h: 'Attend', t: 'Full attention, phone away' },
            { h: 'Encourage', t: 'Nods, “I see”, “go on”' },
            { h: 'Clarify', t: '“What do you mean by…?”' },
            { h: 'Paraphrase', t: '“So what you are saying is…”' },
            { h: 'Summarise', t: 'Confirm key points and feelings' },
          ],
          say: 'Active listening has five steps. Attend: give your full attention and put your phone away. Encourage: nod and use small prompts like “I see” or “go on”. Clarify: ask “What do you mean by that?” when something is unclear. Paraphrase: restate their point in your own words, such as “So what you are saying is…”. And summarise: confirm the key points, and the feelings behind them, before you move on.'
        },
        {
          type: 'compare', title: 'Listening blockers versus listening boosters',
          left: { h: 'Blockers', items: ['Interrupting', 'Planning your reply while they talk', 'Checking your phone', 'Jumping to solutions too early'] },
          right: { h: 'Boosters', items: ['Pausing two seconds before replying', 'Taking brief notes', 'Asking follow-up questions', 'Noticing tone and body language'] },
          say: 'Avoid the listening blockers: interrupting, planning your reply while the customer is still talking, checking your phone, and jumping to solutions too early. Use the boosters instead. Pause for about two seconds before replying, because customers often add the most important detail after a pause. Take brief notes, ask follow-up questions, and notice tone and body language as well as words.'
        },
        {
          type: 'scene', setting: 'cafe', title: 'Real-life scene: hearing what is not said',
          rep: { name: 'Daniel (car sales)' }, cust: { name: 'Mrs. Chebet' },
          repLook: { female: false, shirt: '#334155' }, custLook: { female: true, shirt: '#16a34a', glasses: false },
          lines: [
            { who: 'cust', text: 'I need a reliable car… my old one broke down on the highway at night.', action: 'think' },
            { who: 'rep', text: 'That sounds really frightening. What happened?', action: 'nod' },
            { who: 'cust', text: 'I was alone with my daughter. I just want to feel safe.', action: 'think' },
            { who: 'rep', text: 'So reliability matters, but above all you want to feel safe on the road with your daughter. Is that right?', action: 'nod' },
            { who: 'cust', text: 'Exactly. You understand.', action: 'happy' },
          ],
          say: 'In this scene, Mrs. Chebet asks for a reliable car. Daniel could start listing models. Instead he hears the emotion in her voice and asks what happened. She shares that she was alone at night with her daughter. Daniel paraphrases and names the real need: feeling safe. Now he can recommend a car with strong safety features and roadside assistance, and she feels truly understood.'
        },
        {
          type: 'summary', title: 'Key takeaways',
          items: ['Attend, encourage, clarify, paraphrase, summarise', 'Pause before replying', 'Listen for feelings as well as facts', 'Do not jump to solutions too early'],
          say: 'Remember the five steps: attend, encourage, clarify, paraphrase and summarise. Pause before replying, listen for feelings as well as facts, and do not rush to solutions. Time for the quiz.'
        },
      ],
      quiz: [
        { q: 'Active listening means listening in order to…', options: ['Reply quickly', 'Understand', 'Find a chance to pitch', 'Fill silence'], answer: 1, explain: 'The goal is genuine understanding of the customer’s situation and feelings.' },
        { q: '“So what you are saying is…” is an example of…', options: ['Interrupting', 'Paraphrasing', 'Closing', 'Gatekeeping'], answer: 1, explain: 'Paraphrasing restates their message in your own words to confirm understanding.' },
        { q: 'Which is a listening blocker?', options: ['Taking brief notes', 'Pausing before replying', 'Planning your reply while they talk', 'Asking follow-up questions'], answer: 2, explain: 'Planning your reply means you are not truly listening.' },
        { q: 'What real need did Daniel uncover?', options: ['The cheapest car', 'Feeling safe on the road with her daughter', 'A sports car', 'A larger boot'], answer: 1, explain: 'By listening for emotion, he found that safety was the core need.' },
        { q: 'Why pause about two seconds before replying?', options: ['To appear bored', 'Customers often add important details after a pause', 'To reduce talk time', 'It is impolite to reply fast'], answer: 1, explain: 'Short silences invite customers to share more, often the most important detail.' },
      ],
    },
    {
      id: 'm4u3',
      title: 'Powerful Questioning and SPIN',
      slides: [
        {
          type: 'title', icon: '❓', title: 'Powerful Questioning and SPIN',
          text: 'The quality of your questions determines the quality of your sales.',
          say: 'Questions are the salesperson’s most powerful tool. In this unit, you will learn the difference between open and closed questions, and the SPIN questioning model, which comes from Neil Rackham’s research into thousands of sales calls.'
        },
        {
          type: 'compare', title: 'Open versus closed questions',
          left: { h: 'Closed questions (yes / no / fact)', items: ['“Do you use a supplier now?”', '“How many staff do you have?”', 'Good for confirming facts', 'Too many feel like an interrogation'] },
          right: { h: 'Open questions (explore)', items: ['“How do you handle deliveries today?”', '“What would an ideal solution look like?”', 'Start with what, how, why, tell me', 'Get the customer talking and thinking'] },
          say: 'Closed questions get yes, no, or a fact, such as “Do you use a supplier now?” They are useful for confirming details, but too many feel like an interrogation. Open questions explore. They start with what, how, why, or “tell me about”, such as “How do you handle deliveries today?” or “What would an ideal solution look like?” Open questions get customers talking and thinking, which is exactly what you want in discovery.'
        },
        {
          type: 'process', title: 'The SPIN model',
          steps: [
            { h: 'Situation', t: 'Facts about their current state', c: '#3b82f6' },
            { h: 'Problem', t: 'Difficulties and dissatisfactions', c: '#f59e0b' },
            { h: 'Implication', t: 'Consequences of the problem', c: '#ef4444' },
            { h: 'Need-payoff', t: 'Value of solving it', c: '#22c55e' },
          ],
          say: 'SPIN stands for four types of question. Situation questions gather facts about the current state, but keep them few. Problem questions uncover difficulties and dissatisfactions. Implication questions explore the consequences of those problems, making their cost clear. And need-payoff questions get the customer to describe the value of solving the problem, in their own words. When customers state the benefits themselves, they convince themselves.'
        },
        {
          type: 'scene', setting: 'shop', title: 'Real-life scene: SPIN in action',
          rep: { name: 'Lucy (POS systems)' }, cust: { name: 'Mr. Abdi (supermarket owner)' },
          lines: [
            { who: 'rep', text: 'How do you track sales across your tills today?', action: 'nod' },
            { who: 'cust', text: 'Paper records, and the totals often do not match.', action: 'think' },
            { who: 'rep', text: 'What does that mismatch mean for your stock ordering and profits?', action: 'point' },
            { who: 'cust', text: 'We over-order some items and run out of others. It costs me a lot.', action: 'money' },
            { who: 'rep', text: 'If your tills and stock updated automatically, how would that help you?', action: 'chart' },
            { who: 'cust', text: 'I would order exactly what sells and stop losing money.', action: 'happy' },
          ],
          say: 'Watch Lucy use SPIN. Her situation question asks how sales are tracked. The problem: paper records that do not match. Her implication question explores what that mismatch means, and Mr. Abdi realises he is over-ordering and running out, which costs him money. Finally, a need-payoff question: how would automatic tracking help? He describes the benefit himself. Lucy barely needs to pitch.'
        },
        {
          type: 'summary', title: 'Key takeaways',
          items: ['Open questions explore; closed questions confirm', 'SPIN: Situation, Problem, Implication, Need-payoff', 'Implication questions reveal the cost of problems', 'Let customers state the benefits themselves'],
          say: 'To summarise: open questions explore and closed questions confirm. SPIN stands for situation, problem, implication and need-payoff. Implication questions reveal the true cost of problems, and need-payoff questions let customers state the benefits themselves. Take the quiz, then the communication simulation.'
        },
      ],
      quiz: [
        { q: 'Which is an open question?', options: ['“Do you have a supplier?”', '“How do you handle deliveries today?”', '“Is your budget over KES 100,000?”', '“Are you the owner?”'], answer: 1, explain: 'Open questions start with how, what, why or “tell me” and invite explanation.' },
        { q: 'What does the “I” in SPIN stand for?', options: ['Interest', 'Information', 'Implication', 'Investment'], answer: 2, explain: 'Implication questions explore the consequences of a problem.' },
        { q: '“What does that delay cost you each month?” is which SPIN type?', options: ['Situation', 'Problem', 'Implication', 'Need-payoff'], answer: 2, explain: 'It explores the consequence of the problem.' },
        { q: 'Why are need-payoff questions powerful?', options: ['They make customers describe the value themselves', 'They are closed questions', 'They reveal the budget', 'They end the meeting faster'], answer: 0, explain: 'When customers state the benefits, they persuade themselves.' },
        { q: 'Why should situation questions be kept few?', options: ['They are illegal', 'Too many bore the customer and add little value', 'They reveal too much', 'They are always closed'], answer: 1, explain: 'Do your research beforehand and use few situation questions; they add little value for the customer.' },
      ],
    },
  ],
  simulation: {
    title: 'Discovery conversation with SPIN',
    customer: { name: 'Ms. Akinyi', role: 'HR manager at a manufacturing company in Kisumu', emoji: '👩🏾‍💼' },
    brief: 'You sell staff training programmes. Build rapport, listen actively, and use SPIN questions to uncover her needs before presenting anything.',
    start: 'n1',
    nodes: {
      n1: { say: 'Good morning. So, you wanted to talk about training?', choices: [
        { text: 'Good morning, Ms. Akinyi, thank you for having me. Before anything else, I would love to understand your team. How is training handled today?', score: 2, feedback: 'Warm, respectful and curious. A great situation question to open with.', next: 'n2' },
        { text: 'Yes! We have 30 courses. Let me go through our catalogue.', score: 0, feedback: 'Catalogue-dumping skips rapport and discovery entirely.', next: 'n2' },
        { text: 'Do you do any training?', score: 1, feedback: 'A closed question gets a short answer. Open questions get richer information.', next: 'n2' },
      ] },
      n2: { say: 'We do on-the-job training, but new supervisors struggle. Staff turnover in their teams is high.', choices: [
        { text: 'When you say they struggle, what does that look like day to day?', score: 2, feedback: 'Excellent clarifying question. It invites detail and shows you are listening.', next: 'n3' },
        { text: 'Our leadership course fixes that.', score: 0, feedback: 'Jumping to a solution before understanding the problem.', next: 'n3' },
        { text: 'Turnover is a problem everywhere.', score: 0, feedback: 'Dismissive. Explore her specific situation.', next: 'n3' },
      ] },
      n3: { say: 'They avoid difficult conversations, and good workers leave. Last quarter we lost twelve people.', choices: [
        { text: 'Twelve people is a lot. What does replacing them cost in recruitment, training time and lost output?', score: 2, feedback: 'A strong implication question. It reveals the full cost of the problem.', next: 'n4' },
        { text: 'So, would you like to buy the course?', score: 0, feedback: 'Premature close. Develop the need first.', next: 'end_lost' },
      ] },
      n4: { say: 'Honestly, probably more than two million shillings, and production slows down.', choices: [
        { text: 'If your supervisors could handle those conversations confidently, what would that mean for you and the company?', score: 2, feedback: 'A perfect need-payoff question. Let her describe the value.', next: 'n5' },
        { text: 'Our course costs much less than that, so it is a no-brainer.', score: 1, feedback: 'Logical, but letting her state the value herself is more persuasive.', next: 'end_partial' },
      ] },
      n5: { say: 'Lower turnover, smoother production… and fewer headaches for me!', choices: [
        { text: 'So, to summarise: supervisors need confidence in difficult conversations, to reduce turnover that is costing over two million shillings. May I propose a short programme designed around that?', score: 2, feedback: 'Superb summary of facts and feelings, followed by a permission-based next step.', next: 'end_win' },
        { text: 'Great. I will send our full catalogue.', score: 0, feedback: 'You did great discovery, then ignored it. Tailor your proposal.', next: 'end_partial' },
      ] },
      end_win: { end: true, outcome: 'win', say: 'Yes, please. That is exactly what we need.', debrief: 'Rapport, active listening and a complete SPIN sequence led her to state the need and value herself.' },
      end_partial: { end: true, outcome: 'partial', say: 'Okay… let me think about it.', debrief: 'Good start, but finish the SPIN sequence and summarise before proposing.' },
      end_lost: { end: true, outcome: 'lost', say: 'I am not ready for that conversation.', debrief: 'Asking for the sale before developing the need feels pushy.' },
    },
  },
});
