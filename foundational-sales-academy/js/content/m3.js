COURSE.modules.push({
  id: 'm3',
  title: 'Prospecting and Lead Generation',
  subtitle: 'Find the right customers, reach them through the right channels and qualify leads so you spend time where it counts.',
  color: '#22c55e',
  icon: '🔭',
  outcomes: [
    'Define an ideal customer profile and list quality lead sources',
    'Plan multi-channel outreach: calls, email, social media, WhatsApp and referrals',
    'Qualify leads using the BANT framework',
  ],
  units: [
    {
      id: 'm3u1',
      title: 'Ideal Customers and Lead Sources',
      slides: [
        {
          type: 'title', icon: '🎯', title: 'Ideal Customers and Lead Sources',
          text: 'Fish where the fish are.',
          say: 'Welcome to module three: prospecting. Prospecting means finding potential customers. The secret is to fish where the fish are. In this unit, you will define your ideal customer profile and discover the best places to find leads.'
        },
        {
          type: 'funnel', title: 'The sales funnel',
          items: [
            { h: 'Suspects', t: 'Everyone who might buy' },
            { h: 'Leads', t: 'Showed interest or fit the profile' },
            { h: 'Qualified prospects', t: 'Need, budget and authority confirmed' },
            { h: 'Opportunities', t: 'Actively considering a proposal' },
            { h: 'Customers', t: 'Bought and onboarded' },
          ],
          say: 'Picture the sales funnel. At the top are suspects: everyone who might buy. Some become leads, because they show interest or fit your profile. Leads with confirmed need, budget and authority become qualified prospects. Those actively considering a proposal are opportunities. And at the bottom are customers. Because many drop out at each level, you need a steady flow into the top of the funnel.'
        },
        {
          type: 'cards', title: 'Your ideal customer profile (ICP)',
          items: [
            { icon: '🏢', h: 'Type', t: 'Industry, size, consumer or business' },
            { icon: '📍', h: 'Location', t: 'Areas you can serve well' },
            { icon: '💰', h: 'Ability to pay', t: 'Budget range and payment habits' },
            { icon: '🧩', h: 'Fit', t: 'Problems your solution solves best' },
          ],
          say: 'An ideal customer profile describes the customers who get the most value from your offer and bring you the most value back. Define their type, such as industry, size, or whether they are consumers or businesses. Their location: areas you can serve well. Their ability to pay: budget range and payment habits. And fit: the problems your solution solves best. Study your best existing customers, and you will find the pattern.'
        },
        {
          type: 'cards', title: 'Where to find quality leads',
          items: [
            { icon: '🗣️', h: 'Referrals', t: 'Happy customers introduce others' },
            { icon: '💼', h: 'LinkedIn & social', t: 'Search, engage, connect' },
            { icon: '🎪', h: 'Events & expos', t: 'Trade fairs, chamber meetings' },
            { icon: '📂', h: 'Directories & CRM', t: 'Business lists, old leads, past clients' },
            { icon: '🌐', h: 'Inbound', t: 'Website, adverts, enquiries' },
            { icon: '🤝', h: 'Partners', t: 'Non-competing businesses with your customers' },
          ],
          say: 'Now, where do you find leads? Referrals from happy customers are the warmest and convert best. LinkedIn and other social platforms let you search and engage with prospects. Events and expos, such as trade fairs and chamber of commerce meetings, put you face to face with buyers. Directories and your own CRM hold business lists, old leads and past clients. Inbound leads come from your website, adverts and enquiries. And partners, meaning non-competing businesses that serve the same customers, can share introductions.'
        },
        {
          type: 'summary', title: 'Key takeaways',
          items: ['Keep the top of your funnel full', 'Define your ideal customer profile', 'Referrals are the warmest leads', 'Use a mix of lead sources'],
          say: 'To summarise: keep the top of your funnel full. Define your ideal customer profile by studying your best customers. Referrals are the warmest leads of all, and a healthy pipeline uses a mix of sources. Now, the quiz.'
        },
      ],
      quiz: [
        { q: 'What is prospecting?', options: ['Delivering products to customers', 'Finding potential customers', 'Collecting payments', 'Designing adverts'], answer: 1, explain: 'Prospecting is the activity of finding and identifying potential customers.' },
        { q: 'Which stage of the funnel has confirmed need, budget and authority?', options: ['Suspects', 'Leads', 'Qualified prospects', 'Customers'], answer: 2, explain: 'Qualified prospects have confirmed need, budget and authority.' },
        { q: 'Why must the top of the funnel stay full?', options: ['Because many leads drop out at each stage', 'Because managers like big numbers', 'Because every lead buys', 'It does not need to'], answer: 0, explain: 'Drop-off at every stage means you need a steady inflow of new leads.' },
        { q: 'Which lead source usually converts best?', options: ['Cold lists bought online', 'Referrals from happy customers', 'Random street approaches', 'Untargeted adverts'], answer: 1, explain: 'Referrals come with built-in trust, so they convert best.' },
        { q: 'The best way to define your ideal customer profile is to…', options: ['Guess based on your preferences', 'Study your best existing customers', 'Target everyone equally', 'Copy a competitor’s website'], answer: 1, explain: 'Your best current customers reveal the pattern of who gets the most value.' },
      ],
    },
    {
      id: 'm3u2',
      title: 'Reaching Out: Calls, Email, Social and WhatsApp',
      slides: [
        {
          type: 'title', icon: '📞', title: 'Reaching Out with Confidence',
          text: 'Multi-channel outreach that earns attention.',
          say: 'Finding leads is only half the job. Now you need to reach them in a way that earns attention and respect. In this unit, you will learn how to structure outreach across calls, email, social media and WhatsApp.'
        },
        {
          type: 'process', title: 'The 30-second opening call',
          steps: [
            { h: 'Greet & introduce', t: 'Name, company, warm tone' },
            { h: 'Reason for calling', t: 'Relevant to them' },
            { h: 'Value hook', t: 'A result others achieved' },
            { h: 'Question', t: 'Open, about their situation' },
            { h: 'Next step', t: 'Ask for a short meeting' },
          ],
          say: 'A strong opening call follows five steps in about thirty seconds. Greet the person and introduce yourself and your company with a warm tone. Give a reason for calling that is relevant to them, for example something you noticed about their business. Offer a value hook, such as a result similar customers achieved. Ask an open question about their situation. And then suggest a clear next step, such as a short meeting.'
        },
        {
          type: 'scene', setting: 'phone', title: 'Real-life scene: a cold call that works',
          rep: { name: 'Aisha (logistics sales)' }, cust: { name: 'Mr. Waweru (shop owner)' },
          lines: [
            { who: 'rep', text: 'Good morning Mr. Waweru, this is Aisha from SwiftMove Logistics. Is now a good time for two minutes?', action: 'phone' },
            { who: 'cust', text: 'Two minutes, okay.', action: 'phone' },
            { who: 'rep', text: 'I saw you opened a second branch in Thika. Shops like yours cut delivery costs by about 20% with our shared routes. How are you moving stock between branches today?', action: 'nod' },
            { who: 'cust', text: 'Using my own van, and it is expensive!', action: 'think' },
            { who: 'rep', text: 'Could we meet for 15 minutes on Thursday to see if we can help?', action: 'chart' },
            { who: 'cust', text: 'Thursday at ten works.', action: 'happy' },
          ],
          say: 'Listen to Aisha’s cold call. She greets Mr. Waweru, introduces herself and respectfully checks if it is a good time. She mentions his new branch in Thika, which shows she did her research, and offers a value hook: similar shops cut delivery costs by about twenty percent. Then she asks an open question. He reveals his own van is expensive. Aisha asks for a short Thursday meeting, and he agrees.'
        },
        {
          type: 'cards', title: 'Channel tips',
          items: [
            { icon: '✉️', h: 'Email', t: 'Short, personal subject line, one clear ask' },
            { icon: '💼', h: 'LinkedIn', t: 'Engage with posts before you pitch' },
            { icon: '💬', h: 'WhatsApp', t: 'Only with permission; brief and respectful' },
            { icon: '🔁', h: 'Cadence', t: 'Mix channels over 2–3 weeks, 5–8 touches' },
          ],
          say: 'Each channel has its own rules. Emails should be short, with a personal subject line and one clear ask. On LinkedIn, engage with a prospect’s posts before you pitch. Use WhatsApp only with permission, keeping messages brief and respectful of business hours. And plan a cadence: a sequence of five to eight touches across different channels over two to three weeks. Persistence with value wins, while spam loses.'
        },
        {
          type: 'summary', title: 'Key takeaways',
          items: ['Open calls with a relevant reason and value hook', 'Always ask an open question', 'End with a clear, small next step', 'Use a respectful multi-channel cadence'],
          say: 'In summary: open every call with a relevant reason and a value hook. Always ask an open question, and end with a clear, small next step. Use a respectful, multi-channel cadence, and remember that persistence with value wins. Over to your quiz.'
        },
      ],
      quiz: [
        { q: 'Which is the best reason for calling a prospect?', options: ['“I just wanted to touch base.”', 'Something relevant you noticed about their business', '“I need to hit my target.”', 'Reading your company brochure aloud'], answer: 1, explain: 'A relevant, researched reason shows respect and earns attention.' },
        { q: 'What is a “value hook”?', options: ['A discount code', 'A result similar customers achieved', 'A trick question', 'A long product description'], answer: 1, explain: 'A value hook briefly states a meaningful result to spark interest.' },
        { q: 'When is it appropriate to message a prospect on WhatsApp?', options: ['Any time, day or night', 'Only with their permission', 'Never in business', 'Only to send long brochures'], answer: 1, explain: 'WhatsApp is personal, so use it only with permission, and keep it brief.' },
        { q: 'What did Aisha ask for at the end of her call?', options: ['An immediate order', 'A 15-minute meeting on Thursday', 'A referral', 'Their annual budget'], answer: 1, explain: 'She asked for a small, clear next step: a short meeting.' },
        { q: 'A good outreach cadence typically includes…', options: ['One email and then give up', '5–8 touches across channels over 2–3 weeks', '20 calls in one day to the same person', 'Only social media likes'], answer: 1, explain: 'Several value-adding touches across channels balance persistence and respect.' },
      ],
    },
    {
      id: 'm3u3',
      title: 'Qualifying Leads with BANT',
      slides: [
        {
          type: 'title', icon: '🧪', title: 'Qualifying Leads with BANT',
          text: 'Spend your time on prospects who can and will buy.',
          say: 'Not every lead is worth the same effort. Qualifying means checking whether a prospect can and will buy, so you invest your time wisely. In this unit, you will learn the popular BANT framework.'
        },
        {
          type: 'cards', title: 'The BANT framework',
          items: [
            { icon: '💰', h: 'B — Budget', t: 'Can they afford it, or find the money?' },
            { icon: '👑', h: 'A — Authority', t: 'Who makes and approves the decision?' },
            { icon: '🎯', h: 'N — Need', t: 'Is there a real problem worth solving?' },
            { icon: '⏰', h: 'T — Timeline', t: 'When do they need a solution?' },
          ],
          say: 'BANT stands for four checks. B is for budget: can they afford the solution, or find the money if the value is clear? A is for authority: who makes and approves the decision? N is for need: is there a real problem worth solving? And T is for timeline: when do they need a solution? Need is usually the most important, because a strong need often creates budget.'
        },
        {
          type: 'compare', title: 'Asking BANT questions naturally',
          left: { h: 'Interrogation style', items: ['“What is your budget?”', '“Are you the decision maker?”', '“Do you need this?”', '“When will you buy?”'] },
          right: { h: 'Conversational style', items: ['“How have you budgeted for projects like this before?”', '“Who else usually weighs in on decisions like this?”', '“What happens if nothing changes?”', '“Is there an event driving your timing?”'] },
          say: 'How you ask matters. Blunt, interrogation-style questions like “What is your budget?” or “Are you the decision maker?” can feel rude. Instead, ask conversationally. For example: “How have you budgeted for projects like this before?” “Who else usually weighs in on decisions like this?” “What happens if nothing changes?” And “Is there an event driving your timing?” You get the same information, and keep the rapport.'
        },
        {
          type: 'scene', setting: 'online', title: 'Real-life scene: a qualifying video call',
          rep: { name: 'Peter (software sales)' }, cust: { name: 'Mrs. Mwangi (clinic director)' },
          repLook: { female: false, shirt: '#15803d' }, custLook: { female: true, shirt: '#0e7490' },
          lines: [
            { who: 'rep', text: 'What happens at the clinic if patient records stay on paper for another year?', action: 'laptop' },
            { who: 'cust', text: 'We lose files and patients wait too long. It is a real problem.', action: 'think' },
            { who: 'rep', text: 'Who else would weigh in on choosing a system?', action: 'nod' },
            { who: 'cust', text: 'Our board approves spending at the June meeting. We set aside funds for IT this year.', action: 'point' },
            { who: 'rep', text: 'Then let us prepare a proposal for the June board meeting.', action: 'happy' },
          ],
          say: 'Watch Peter qualify a clinic on a video call. He asks what happens if records stay on paper, and Mrs. Mwangi confirms a real need. He asks who else weighs in, and learns the board has authority. She mentions funds set aside for IT, which is the budget, and the June meeting, which is the timeline. All four BANT boxes are ticked, naturally, so Peter confidently invests in a proposal.'
        },
        {
          type: 'summary', title: 'Key takeaways',
          items: ['BANT: Budget, Authority, Need, Timeline', 'Need is usually the most important', 'Ask conversationally, not like an interrogation', 'Qualify early so you invest time wisely'],
          say: 'To recap: BANT stands for budget, authority, need and timeline. Need is usually the most important. Ask your questions conversationally, and qualify early so you invest your time wisely. Take the quiz, then try the prospecting simulation.'
        },
      ],
      quiz: [
        { q: 'What does BANT stand for?', options: ['Buy, Ask, Negotiate, Thank', 'Budget, Authority, Need, Timeline', 'Benefit, Advantage, Need, Trust', 'Brand, Attention, Notice, Time'], answer: 1, explain: 'BANT = Budget, Authority, Need, Timeline.' },
        { q: 'Which BANT element is usually the most important?', options: ['Budget', 'Authority', 'Need', 'Timeline'], answer: 2, explain: 'A strong need often creates budget and urgency.' },
        { q: 'Which is a conversational way to explore authority?', options: ['“Are you the boss or not?”', '“Who else usually weighs in on decisions like this?”', '“Give me your manager’s number.”', '“Can you sign today?”'], answer: 1, explain: 'This respectful question uncovers the decision process without offending.' },
        { q: '“What happens if nothing changes?” mainly explores…', options: ['Budget', 'Need', 'Authority', 'Timeline'], answer: 1, explain: 'It reveals the cost of inaction and therefore the strength of the need.' },
        { q: 'In the scene, what revealed the timeline?', options: ['The June board meeting', 'Lost paper files', 'The IT budget', 'Patients waiting'], answer: 0, explain: 'The June board meeting set the decision timeline.' },
      ],
    },
  ],
  simulation: {
    title: 'Prospecting call: qualify or move on?',
    customer: { name: 'Mr. Hassan', role: 'owner of a hardware store in Mombasa', emoji: '👨🏾‍🔧' },
    brief: 'You sell an inventory and point-of-sale system. You are cold-calling Mr. Hassan. Open well, find a reason to meet, and qualify with BANT.',
    start: 'n1',
    nodes: {
      n1: { say: 'Hello, Hassan Hardware.', choices: [
        { text: 'Good afternoon Mr. Hassan, this is (your name) from StockSmart. I noticed you recently expanded your store. Do you have two minutes?', score: 2, feedback: 'Strong opening: polite, personal and relevant, and you asked permission.', next: 'n2' },
        { text: 'Hi, are you happy with your current inventory system?', score: 1, feedback: 'A question is good, but introduce yourself and give a reason first.', next: 'n2' },
        { text: 'I am calling to sell you the best POS system in East Africa!', score: 0, feedback: 'A hard pitch in the first second triggers resistance.', next: 'n_resist' },
      ] },
      n_resist: { say: 'I am busy. What do you want?', choices: [
        { text: 'Sorry to interrupt. I saw your new store extension. Many hardware owners struggle to track stock as they grow. Is that something you face?', score: 2, feedback: 'Good recovery with relevance and a question.', next: 'n2' },
        { text: 'It will only take 20 minutes to explain everything.', score: 0, feedback: 'Asking for more time from a busy person loses them.', next: 'end_lost' },
      ] },
      n2: { say: 'Yes, two minutes. We did expand, and honestly stock-taking is a headache now.', choices: [
        { text: 'What happens when stock counts are wrong, for example with sales or theft?', score: 2, feedback: 'Great need question: it explores the cost of the problem.', next: 'n3' },
        { text: 'Our system costs KES 4,000 per month.', score: 0, feedback: 'Price before value. Explore the need first.', next: 'n3' },
        { text: 'Great! When can you sign up?', score: 0, feedback: 'Far too early. You have not qualified or created value.', next: 'end_lost' },
      ] },
      n3: { say: 'We run out of fast-moving items and I suspect some stock walks out the door. Maybe KES 50,000 lost every month.', choices: [
        { text: 'That is significant. If we could help reduce that, who besides you would be involved in deciding, and is there a time you would want this solved by?', score: 2, feedback: 'Excellent. You checked authority and timeline conversationally.', next: 'n4' },
        { text: 'Wow, you must have a lot of thieves.', score: 0, feedback: 'Insensitive. Stay professional and empathetic.', next: 'end_lost' },
      ] },
      n4: { say: 'It is my decision, with my son who manages the store. We want it fixed before the December rush.', choices: [
        { text: 'Could I visit on Tuesday to meet you and your son, see how stock flows today and show a quick demo?', score: 2, feedback: 'Perfect: a specific next step that includes both decision makers, before their deadline.', next: 'end_win' },
        { text: 'I will email you a brochure.', score: 1, feedback: 'A brochure is a weak next step. Ask for a meeting with both decision makers.', next: 'end_partial' },
      ] },
      end_win: { end: true, outcome: 'win', say: 'Tuesday at 11. I will make sure my son is here.', debrief: 'Professional opening, clear need, budget implied by a KES 50,000 monthly loss, authority confirmed and a timeline set. A fully qualified opportunity.' },
      end_partial: { end: true, outcome: 'partial', say: 'Okay, send it.', debrief: 'You qualified well but chose a weak next step. Always aim for a committed meeting.' },
      end_lost: { end: true, outcome: 'lost', say: 'Sorry, not interested. Goodbye.', debrief: 'Pushing too early, or careless comments, ends calls. Lead with relevance and questions.' },
    },
  },
});
