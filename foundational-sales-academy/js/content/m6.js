COURSE.modules.push({
  id: 'm6',
  title: 'Handling Objections with Confidence',
  subtitle: 'Understand why customers object, use the LAER framework, and handle price, timing, competitor and trust objections calmly.',
  color: '#14b8a6',
  icon: '🛡️',
  outcomes: [
    'Explain why objections happen and see them as buying signals',
    'Apply the LAER framework: Listen, Acknowledge, Explore, Respond',
    'Handle the most common objections: price, timing, competitor and trust',
  ],
  units: [
    {
      id: 'm6u1',
      title: 'Why Objections Happen',
      slides: [
        {
          type: 'title', icon: '🤔', title: 'Why Objections Happen',
          text: 'An objection is a request for more information.',
          say: 'Welcome to module six. Many new salespeople fear objections. But an objection is usually not a rejection. It is a request for more information, and it shows the customer is engaged. In this unit, you will learn why objections happen.'
        },
        {
          type: 'cards', title: 'The real reasons behind objections',
          items: [
            { icon: '❔', h: 'Unclear value', t: 'They do not yet see the benefit' },
            { icon: '😟', h: 'Fear of risk', t: 'Worried about making a mistake' },
            { icon: '💸', h: 'Budget pressure', t: 'Money is genuinely tight' },
            { icon: '🧑‍🤝‍🧑', h: 'Others involved', t: 'They need someone else’s approval' },
            { icon: '🕰️', h: 'Bad timing', t: 'Other priorities right now' },
            { icon: '🤨', h: 'Low trust', t: 'Not yet sure about you or your company' },
          ],
          say: 'Objections come from six common sources. Unclear value: they do not yet see the benefit. Fear of risk: they are worried about making a mistake. Budget pressure: money is genuinely tight. Others involved: they need someone else’s approval. Bad timing: they have other priorities right now. And low trust: they are not yet sure about you or your company. Your job is to discover which one is really at play.'
        },
        {
          type: 'compare', title: 'Stated objection versus real concern',
          left: { h: 'What they say', items: ['“It is too expensive.”', '“Send me some information.”', '“We are happy with our supplier.”', '“I need to think about it.”'] },
          right: { h: 'What they might mean', items: ['“I do not see enough value yet.”', '“I want to end this politely.”', '“Changing feels risky.”', '“I have a concern I have not shared.”'] },
          say: 'Often, the stated objection is not the real concern. “It is too expensive” may mean “I do not see enough value yet.” “Send me some information” may be a polite way to end the conversation. “We are happy with our supplier” may mean “changing feels risky.” And “I need to think about it” usually means there is a concern they have not shared. Gentle questions reveal the truth.'
        },
        {
          type: 'scene', setting: 'office', title: 'Real-life scene: uncovering the real concern',
          rep: { name: 'Wanjiku (security systems)' }, cust: { name: 'Mr. Mohamed (warehouse owner)' },
          lines: [
            { who: 'cust', text: 'I need to think about it.', action: 'think' },
            { who: 'rep', text: 'Of course, it is an important decision. To help you think it through, what part are you still unsure about?', action: 'nod' },
            { who: 'cust', text: 'Honestly, the last company installed cameras that stopped working after a month.', action: 'point' },
            { who: 'rep', text: 'That is a fair concern. Let me show you our 24-month warranty and introduce a client you can call.', action: 'sign' },
            { who: 'cust', text: 'That would really help.', action: 'happy' },
          ],
          say: 'Watch how Wanjiku handles “I need to think about it.” She respects the decision, then gently asks which part he is still unsure about. Mr. Mohamed reveals the real concern: a bad experience with cameras that stopped working. That is fear of risk. Now Wanjiku can respond with a warranty and a reference client. Without that question, she would have left with nothing.'
        },
        {
          type: 'summary', title: 'Key takeaways',
          items: ['Objections are requests for information', 'Six roots: value, risk, budget, others, timing, trust', 'The stated objection is often not the real one', 'Ask gently to uncover the real concern'],
          say: 'To summarise: objections are requests for more information. They come from six roots: value, risk, budget, other people, timing and trust. The stated objection is often not the real one, so ask gently to uncover it. Now the quiz.'
        },
      ],
      quiz: [
        { q: 'How should a professional seller view an objection?', options: ['As a final rejection', 'As a request for more information', 'As a personal attack', 'As a reason to give a discount'], answer: 1, explain: 'Objections usually signal engagement and a need for more information.' },
        { q: '“We are happy with our supplier” might really mean…', options: ['Changing feels risky', 'They want a lower price only', 'They never buy anything', 'They love you'], answer: 0, explain: 'Status-quo objections often hide fear of risk.' },
        { q: 'What did Wanjiku ask after hearing “I need to think about it”?', options: ['“When will you decide?”', '“What part are you still unsure about?”', '“Shall I lower the price?”', '“Why are you wasting my time?”'], answer: 1, explain: 'A gentle question uncovered the real concern.' },
        { q: 'Which is one of the six root causes of objections?', options: ['Fear of risk', 'Too much information', 'Product colour', 'Seller’s height'], answer: 0, explain: 'Fear of making a mistake is a very common root cause.' },
        { q: 'What was Mr. Mohamed’s real concern?', options: ['Price', 'Reliability, after a bad past experience', 'Timing', 'Approval from his wife'], answer: 1, explain: 'His previous cameras failed, so he feared risk.' },
      ],
    },
    {
      id: 'm6u2',
      title: 'The LAER Framework',
      slides: [
        {
          type: 'title', icon: '🧭', title: 'The LAER Framework',
          text: 'Listen, Acknowledge, Explore, Respond.',
          say: 'When an objection comes, the worst thing you can do is argue. In this unit, you will learn LAER, a simple four-step framework to handle any objection calmly and professionally.'
        },
        {
          type: 'process', title: 'LAER step by step',
          steps: [
            { h: 'Listen', t: 'Let them finish; do not interrupt', c: '#3b82f6' },
            { h: 'Acknowledge', t: 'Show you understand the concern', c: '#8b5cf6' },
            { h: 'Explore', t: 'Ask questions to find the root', c: '#f59e0b' },
            { h: 'Respond', t: 'Address the real concern, then check', c: '#22c55e' },
          ],
          say: 'LAER has four steps. Listen: let the customer finish completely, without interrupting or getting defensive. Acknowledge: show that you understand, for example, “I understand why that matters.” Acknowledging is not agreeing; it is respecting. Explore: ask questions to find the root of the concern. And respond: address the real concern with information, proof or options, and then check that you have answered it, by asking, “Does that address your concern?”'
        },
        {
          type: 'cards', title: 'Useful phrases for each step',
          items: [
            { icon: '👂', h: 'Listen', t: 'Silence, nodding, brief notes' },
            { icon: '🤝', h: 'Acknowledge', t: '“That is a fair point.” “Many clients felt the same.”' },
            { icon: '🔎', h: 'Explore', t: '“Can you tell me more?” “Compared to what?”' },
            { icon: '✅', h: 'Respond & check', t: '“Here is how we handle that… does that help?”' },
          ],
          say: 'Here are useful phrases. To listen, use silence, nodding and brief notes. To acknowledge, say “That is a fair point,” or “Many of our clients felt the same at first.” To explore, ask “Can you tell me more about that?” or “Compared to what?” And to respond, explain how you handle the concern, then check with “Does that help?” Simple words, delivered calmly, make a huge difference.'
        },
        {
          type: 'scene', setting: 'phone', title: 'Real-life scene: LAER on a phone call',
          rep: { name: 'Moses (internet provider)' }, cust: { name: 'Mrs. Odhiambo (school head)' },
          repLook: { female: false, shirt: '#0f766e' }, custLook: { female: true, shirt: '#a21caf' },
          lines: [
            { who: 'cust', text: 'Your installation takes too long. We cannot wait weeks.', action: 'phone' },
            { who: 'rep', text: 'I understand. Being without internet would disrupt lessons.', action: 'nod' },
            { who: 'rep', text: 'May I ask what date you need it working by?', action: 'phone' },
            { who: 'cust', text: 'Before exams start, on the 15th.', action: 'think' },
            { who: 'rep', text: 'We can install a temporary 4G link within 48 hours, then fibre by the 10th. Does that solve it?', action: 'chart' },
            { who: 'cust', text: 'Yes, it does.', action: 'happy' },
          ],
          say: 'Hear LAER in action. Mrs. Odhiambo objects that installation takes too long. Moses listens fully, then acknowledges that losing internet would disrupt lessons. He explores by asking her deadline: the fifteenth, before exams. Then he responds with a creative option, a temporary 4G link within forty-eight hours and fibre by the tenth, and checks that it solves her problem. Calm, respectful and effective.'
        },
        {
          type: 'summary', title: 'Key takeaways',
          items: ['Never argue with an objection', 'Listen fully, then acknowledge', 'Explore to find the root cause', 'Respond, then check it is resolved'],
          say: 'To summarise: never argue with an objection. Listen fully, then acknowledge. Explore to find the root cause, then respond, and always check the concern is resolved. Over to the quiz.'
        },
      ],
      quiz: [
        { q: 'What does LAER stand for?', options: ['Learn, Ask, Explain, Repeat', 'Listen, Acknowledge, Explore, Respond', 'Look, Agree, Earn, Return', 'Listen, Argue, Explain, Resolve'], answer: 1, explain: 'LAER = Listen, Acknowledge, Explore, Respond.' },
        { q: 'Acknowledging an objection means…', options: ['Agreeing the product is bad', 'Showing you understand the concern', 'Ignoring it politely', 'Offering a discount'], answer: 1, explain: 'Acknowledging respects the concern without necessarily agreeing.' },
        { q: '“Compared to what?” is a question for which step?', options: ['Listen', 'Acknowledge', 'Explore', 'Respond'], answer: 2, explain: 'It explores the basis of the objection.' },
        { q: 'What should you do right after responding?', options: ['Change the subject', 'Check the concern is resolved', 'End the call', 'Raise the price'], answer: 1, explain: 'Asking “Does that address your concern?” confirms resolution.' },
        { q: 'What did Moses learn by exploring?', options: ['Her budget', 'Her exact deadline, before exams on the 15th', 'Her favourite provider', 'Her email address'], answer: 1, explain: 'The deadline let him design a creative solution.' },
      ],
    },
    {
      id: 'm6u3',
      title: 'Handling Common Objections',
      slides: [
        {
          type: 'title', icon: '🧰', title: 'Handling Common Objections',
          text: 'Price, timing, competitor and trust: prepared answers win.',
          say: 'Most objections you will hear fall into four families: price, timing, competitor and trust. In this unit, you will learn proven approaches for each, so you are never caught off guard.'
        },
        {
          type: 'cards', title: 'Four families of objections',
          items: [
            { icon: '💰', h: '“It is too expensive”', t: 'Explore: compared to what? Reframe cost as value and ROI; offer options, not discounts' },
            { icon: '⏰', h: '“Not now”', t: 'Explore the cost of waiting; agree a future date; offer a pilot' },
            { icon: '🏁', h: '“We use a competitor”', t: 'Respect their choice; ask what they would improve; find gaps' },
            { icon: '🤝', h: '“I do not know you”', t: 'Use references, guarantees, trials and small first steps' },
          ],
          say: 'For price objections, explore by asking “compared to what?”, then reframe cost as value and return on investment, and offer options such as a smaller package rather than quick discounts. For timing objections, explore the cost of waiting, agree a future date, or offer a small pilot. For competitor objections, respect their choice and ask what they would improve, looking for gaps. And for trust objections, use references, guarantees, trials and small first steps.'
        },
        {
          type: 'stats', title: 'Reframing price as value',
          items: [
            { n: 'KES 3,000', t: 'monthly cost of the system', c: '#ef4444' },
            { n: 'KES 15,000', t: 'monthly losses it prevents', c: '#22c55e' },
            { n: '5×', t: 'return on every shilling invested', c: '#3b82f6' },
          ],
          say: 'Here is how reframing works. Instead of defending a monthly price of three thousand shillings, show the customer the fifteen thousand shillings of monthly losses it prevents. That is a five times return on every shilling invested. When you use the customer’s own numbers from discovery, the conversation shifts from cost to investment. Price only feels high when value is unclear.'
        },
        {
          type: 'scene', setting: 'market', title: 'Real-life scene: handling a price objection',
          rep: { name: 'Zawadi (agri-inputs)' }, cust: { name: 'Mr. Kibet (maize farmer)' },
          lines: [
            { who: 'cust', text: 'Your certified seed is twice the price of the ordinary seed.', action: 'money' },
            { who: 'rep', text: 'I understand. Price matters a lot before planting season. How many bags per acre do you harvest now?', action: 'nod' },
            { who: 'cust', text: 'About 15 bags.', action: 'think' },
            { who: 'rep', text: 'Farmers near you using this seed harvest around 25 bags. That extra 10 bags is worth far more than the seed difference.', action: 'chart' },
            { who: 'cust', text: 'Put that way, it pays for itself. I will try it on two acres.', action: 'shake-hands' },
          ],
          say: 'In this market scene, Mr. Kibet says the certified seed costs twice as much. Zawadi acknowledges the concern and explores his current harvest: about fifteen bags per acre. She then reframes with local proof: nearby farmers harvest around twenty-five bags. The extra ten bags are worth far more than the price difference. Mr. Kibet agrees to try it on two acres, which is a sensible first step that lowers his risk.'
        },
        {
          type: 'summary', title: 'Key takeaways',
          items: ['Price: reframe as value and return', 'Timing: show the cost of waiting', 'Competitor: respect, then find gaps', 'Trust: references, guarantees, small first steps'],
          say: 'To summarise: for price, reframe as value and return. For timing, show the cost of waiting. For competitors, show respect and then find gaps. And for trust, use references, guarantees and small first steps. Take the quiz, then the objection-handling simulation.'
        },
      ],
      quiz: [
        { q: 'A customer says “It is too expensive.” What is the best first step?', options: ['Immediately offer a discount', 'Explore: “Compared to what?”', 'Defend the price aggressively', 'End the conversation'], answer: 1, explain: 'Exploring reveals what they are comparing against and their real concern.' },
        { q: 'If a system costs KES 3,000 a month and prevents KES 15,000 in losses, what is the return?', options: ['2×', '3×', '5×', '15×'], answer: 2, explain: '15,000 ÷ 3,000 = 5 times return.' },
        { q: 'Which approach suits a trust objection?', options: ['Talk faster', 'References, guarantees and small first steps', 'Criticise competitors', 'Increase the price'], answer: 1, explain: 'Trust is built through proof and lower-risk first steps.' },
        { q: 'When a customer uses a competitor, you should…', options: ['Criticise the competitor', 'Respect their choice and ask what they would improve', 'Give up immediately', 'Promise to beat any price'], answer: 1, explain: 'Respect builds credibility, and improvement questions reveal gaps.' },
        { q: 'How did Zawadi handle the price objection?', options: ['She cut the price in half', 'She compared harvest results to show value', 'She ignored it', 'She criticised ordinary seed sellers'], answer: 1, explain: 'She reframed price as a return using his own harvest numbers and local proof.' },
      ],
    },
  ],
  simulation: {
    title: 'The tough customer',
    customer: { name: 'Mr. Njenga', role: 'procurement manager at a construction company', emoji: '👷🏾‍♂️' },
    brief: 'You sell safety equipment (helmets, boots, harnesses). Mr. Njenga is tough and raises several objections. Use LAER and stay calm.',
    start: 'n1',
    nodes: {
      n1: { say: 'Your prices are 20% higher than our current supplier. Why should I pay more?', choices: [
        { text: 'I understand, budgets are tight on construction projects. May I ask what matters most to you besides price, for example durability or compliance?', score: 2, feedback: 'Textbook LAER: acknowledged, then explored the real priorities.', next: 'n2' },
        { text: 'I can give you a 20% discount right now.', score: 0, feedback: 'Instant discounts kill value and margin. Explore first.', next: 'n_disc' },
        { text: 'Our quality is much better; your supplier sells rubbish.', score: 0, feedback: 'Criticising competitors damages your credibility.', next: 'n2' },
      ] },
      n_disc: { say: 'If you can drop 20% so easily, your prices must have been inflated.', choices: [
        { text: 'That is a fair challenge. Let me step back. Could you tell me what happens when equipment fails on site?', score: 2, feedback: 'Good recovery. Return to value and explore.', next: 'n2' },
        { text: 'Okay, 30% then.', score: 0, feedback: 'Discount spiral. You have lost credibility.', next: 'end_lost' },
      ] },
      n2: { say: 'Well… helmets crack quickly, and last month a site inspector flagged us for non-compliant harnesses.', choices: [
        { text: 'That sounds serious. What did that inspection cost the company in delays or fines?', score: 2, feedback: 'Great implication question. It reveals the true cost of “cheap”.', next: 'n3' },
        { text: 'Our harnesses are certified.', score: 1, feedback: 'Relevant, but explore the impact first to build value.', next: 'n3' },
      ] },
      n3: { say: 'Two days of work stopped, maybe KES 400,000, plus the risk to workers.', choices: [
        { text: 'Our equipment is fully certified with a 2-year replacement guarantee. So the 20% difference protects you from stoppages like that one. Does that address your concern about price?', score: 2, feedback: 'Excellent response, reframing price as risk protection, and checking resolution.', next: 'n4' },
        { text: 'So you see, you should pay more.', score: 0, feedback: 'Correct idea, but blunt. Link value clearly and check.', next: 'end_partial' },
      ] },
      n4: { say: 'Maybe. But I have never worked with your company. How do I know you will deliver?', choices: [
        { text: 'Fair point. I can connect you with two contractors we supply, and we could start with a trial order for one site.', score: 2, feedback: 'References plus a small first step resolve trust objections well.', next: 'end_win' },
        { text: 'You will just have to trust me.', score: 0, feedback: 'Trust must be earned with proof.', next: 'end_partial' },
      ] },
      end_win: { end: true, outcome: 'win', say: 'Send me the references. If they check out, we will trial on the Thika Road site.', debrief: 'You used LAER throughout, avoided discounting, reframed price as risk protection, and built trust with references and a trial.' },
      end_partial: { end: true, outcome: 'partial', say: 'I will consider it along with other quotes.', debrief: 'Close, but responses must link clearly to the customer’s concern and be checked.' },
      end_lost: { end: true, outcome: 'lost', say: 'I do not trust your pricing. We will stay with our supplier.', debrief: 'Discounting without exploring value destroys credibility.' },
    },
  },
});
