COURSE.modules.push({
  id: 'm8',
  title: 'Account Management, CRM and Personal Effectiveness',
  subtitle: 'Keep and grow customers, manage your pipeline with a CRM, and build the habits, goals and resilience of a top performer.',
  color: '#ef4444',
  icon: '🚀',
  outcomes: [
    'Deliver excellent after-sales follow-up that drives retention, upselling and referrals',
    'Use a CRM to manage a pipeline and track key sales metrics',
    'Plan your time, set SMART goals and build resilience for a lasting sales career',
  ],
  units: [
    {
      id: 'm8u1',
      title: 'After the Sale: Retention and Referrals',
      slides: [
        {
          type: 'title', icon: '💎', title: 'After the Sale: Retention and Referrals',
          text: 'The sale is not the end. It is the beginning of the relationship.',
          say: 'Welcome to the final module. Many salespeople celebrate the sale and disappear. Professionals know that the sale is the beginning of the relationship. In this unit, you will learn how to keep customers, grow accounts and earn referrals.'
        },
        {
          type: 'process', title: 'The after-sales journey',
          steps: [
            { h: 'Thank & onboard', t: 'Smooth start, clear contacts' },
            { h: 'Check in', t: 'First week and first month' },
            { h: 'Review value', t: 'Quarterly results conversations' },
            { h: 'Grow', t: 'Upsell and cross-sell what helps' },
            { h: 'Refer', t: 'Ask happy customers for introductions' },
          ],
          say: 'Here is the after-sales journey. Thank and onboard: give the customer a smooth start and clear contacts. Check in after the first week and the first month, to solve any early problems. Review value regularly, for example in quarterly results conversations. Grow the account by upselling or cross-selling only what genuinely helps. And ask happy customers for referrals and introductions.'
        },
        {
          type: 'cards', title: 'Three ways to grow an account',
          items: [
            { icon: '⬆️', h: 'Upsell', t: 'A higher-value version: more users, premium plan' },
            { icon: '➕', h: 'Cross-sell', t: 'Related products: accessories, add-ons, services' },
            { icon: '🗣️', h: 'Referral', t: 'Introductions to people like them' },
          ],
          say: 'There are three ways to grow an account. Upselling offers a higher-value version, such as more users or a premium plan. Cross-selling offers related products, like accessories, add-ons or services. And referrals bring introductions to people like your customer. The best time to ask for a referral is right after the customer has seen great results. A simple ask works: “Who else do you know who could benefit from this?”'
        },
        {
          type: 'scene', setting: 'office', title: 'Real-life scene: the quarterly review',
          rep: { name: 'Lilian (accounting software)' }, cust: { name: 'Mr. Kariuki (business owner)' },
          lines: [
            { who: 'rep', text: 'In three months, your invoices are paid 12 days faster on average. How has that felt?', action: 'chart' },
            { who: 'cust', text: 'Cash flow is much better. My accountant loves it.', action: 'happy' },
            { who: 'rep', text: 'Wonderful. You mentioned opening a branch in Nyeri. Would adding a second location help you see both in one place?', action: 'point' },
            { who: 'cust', text: 'Yes, let us add it.', action: 'nod' },
            { who: 'rep', text: 'Thank you! Who else do you know who could benefit like you have?', action: 'shake-hands' },
            { who: 'cust', text: 'My cousin runs a hardware shop. I will connect you.', action: 'phone' },
          ],
          say: 'Watch Lilian’s quarterly review. She opens with results: invoices paid twelve days faster, and asks how that has felt. Mr. Kariuki is delighted. She remembers he is opening a branch in Nyeri, and offers a relevant upsell, a second location. He agrees. Then, at the moment of greatest satisfaction, she asks for a referral, and he connects her to his cousin. Retention, growth and referral, in one conversation.'
        },
        {
          type: 'summary', title: 'Key takeaways',
          items: ['Onboard well and check in early', 'Review value with real results', 'Upsell and cross-sell only what helps', 'Ask for referrals after success'],
          say: 'To summarise: onboard well and check in early. Review value with real results. Upsell and cross-sell only what genuinely helps, and ask for referrals right after success. Now the quiz.'
        },
      ],
      quiz: [
        { q: 'When is the best time to ask for a referral?', options: ['Before the first meeting', 'Right after the customer has seen great results', 'When they complain', 'Never'], answer: 1, explain: 'Satisfaction is highest after results, so referrals come naturally.' },
        { q: 'Offering a premium plan with more users is…', options: ['Cross-selling', 'Upselling', 'Prospecting', 'Discounting'], answer: 1, explain: 'Upselling moves the customer to a higher-value version.' },
        { q: 'Offering accessories or add-on services is…', options: ['Cross-selling', 'Upselling', 'Closing', 'Qualifying'], answer: 0, explain: 'Cross-selling offers related products.' },
        { q: 'Why check in during the first week and first month?', options: ['To ask for payment again', 'To solve early problems and ensure a smooth start', 'To sell something new immediately', 'It is not necessary'], answer: 1, explain: 'Early check-ins prevent frustration and build loyalty.' },
        { q: 'How did Lilian open the quarterly review?', options: ['With a price increase', 'With measurable results achieved', 'With a new product brochure', 'With a complaint'], answer: 1, explain: 'Opening with results reinforces value before discussing growth.' },
      ],
    },
    {
      id: 'm8u2',
      title: 'CRM, Pipeline and Sales Metrics',
      slides: [
        {
          type: 'title', icon: '📊', title: 'CRM, Pipeline and Sales Metrics',
          text: 'If it is not in the CRM, it did not happen.',
          say: 'Professional salespeople manage their work with data. In this unit, you will learn what a CRM is, how to manage a sales pipeline, and the key metrics that show how well you are performing.'
        },
        {
          type: 'cards', title: 'What a CRM does for you',
          items: [
            { icon: '🗃️', h: 'One customer record', t: 'Contacts, history, notes in one place' },
            { icon: '⏰', h: 'Reminders', t: 'Never miss a follow-up' },
            { icon: '🛤️', h: 'Pipeline view', t: 'See every deal and its stage' },
            { icon: '📈', h: 'Reports', t: 'Forecasts and performance metrics' },
          ],
          say: 'CRM stands for customer relationship management. A CRM system, such as HubSpot, Zoho or Salesforce, keeps one record per customer, with contacts, history and notes in one place. It sets reminders so you never miss a follow-up. It shows a pipeline view of every deal and its stage. And it produces reports, forecasts and performance metrics. A simple rule: if it is not in the CRM, it did not happen.'
        },
        {
          type: 'funnel', title: 'Pipeline stages (example)',
          items: [
            { h: 'Lead · 100', t: 'New contacts' },
            { h: 'Qualified · 40', t: 'BANT confirmed' },
            { h: 'Proposal · 20', t: 'Solution presented' },
            { h: 'Negotiation · 12', t: 'Terms discussed' },
            { h: 'Won · 8', t: 'Closed deals' },
          ],
          say: 'Here is an example pipeline. One hundred new leads become forty qualified prospects, twenty receive proposals, twelve reach negotiation, and eight deals are won. That is an eight percent conversion from lead to customer. Knowing your numbers is powerful. If you need sixteen wins next quarter, you know you need about two hundred leads, or you need to improve conversion at a weak stage.'
        },
        {
          type: 'stats', title: 'Key sales metrics',
          items: [
            { n: 'Win rate', t: 'Deals won ÷ opportunities' },
            { n: 'Deal size', t: 'Average value per sale' },
            { n: 'Cycle', t: 'Average days from lead to close' },
            { n: 'Activity', t: 'Calls, meetings, proposals per week' },
          ],
          say: 'Track four key metrics. Win rate: the deals you won divided by the opportunities you worked. Average deal size: the typical value of each sale. Sales cycle: the average number of days from lead to close. And activity: the calls, meetings and proposals you complete each week. Activity is the one you control directly, and over time, consistent activity drives every other number.'
        },
        {
          type: 'summary', title: 'Key takeaways',
          items: ['Record every interaction in the CRM', 'Know how many deals are at each stage', 'Track win rate, deal size, cycle and activity', 'Activity is what you control daily'],
          say: 'To summarise: record every interaction in the CRM. Know how many deals sit at each stage of your pipeline. Track win rate, deal size, sales cycle and activity, and remember that activity is what you control every day. Over to the quiz.'
        },
      ],
      quiz: [
        { q: 'What does CRM stand for?', options: ['Customer Revenue Model', 'Customer Relationship Management', 'Central Records Manager', 'Client Rating Method'], answer: 1, explain: 'CRM = Customer Relationship Management.' },
        { q: 'If 100 leads produce 8 wins, what is the lead-to-win conversion?', options: ['80%', '8%', '12%', '0.8%'], answer: 1, explain: '8 ÷ 100 = 8%.' },
        { q: 'Win rate is calculated as…', options: ['Leads ÷ calls', 'Deals won ÷ opportunities', 'Revenue ÷ staff', 'Meetings ÷ days'], answer: 1, explain: 'Win rate = deals won divided by opportunities worked.' },
        { q: 'Which metric does a salesperson control most directly each day?', options: ['Market prices', 'Activity', 'Competitor actions', 'Economic growth'], answer: 1, explain: 'You directly control your calls, meetings and proposals.' },
        { q: 'At an 8% conversion rate, about how many leads are needed for 16 wins?', options: ['100', '160', '200', '1,600'], answer: 2, explain: '16 ÷ 0.08 = 200 leads.' },
      ],
    },
    {
      id: 'm8u3',
      title: 'Time, Goals and Resilience',
      slides: [
        {
          type: 'title', icon: '🏆', title: 'Time, Goals and Resilience',
          text: 'Manage yourself, and your results will follow.',
          say: 'In this final unit, we focus on you. The most successful salespeople manage their time, set clear goals and build resilience. Let us finish the programme by building those habits.'
        },
        {
          type: 'cards', title: 'SMART sales goals',
          items: [
            { icon: '🎯', h: 'Specific', t: 'Clear and well defined' },
            { icon: '📏', h: 'Measurable', t: 'Numbers you can track' },
            { icon: '🧗', h: 'Achievable', t: 'Stretching but realistic' },
            { icon: '🔗', h: 'Relevant', t: 'Linked to your bigger targets' },
            { icon: '⏳', h: 'Time-bound', t: 'A clear deadline' },
          ],
          say: 'Set SMART goals: specific, measurable, achievable, relevant and time-bound. “Sell more” is not a goal. “Book twelve qualified meetings with hardware stores in Nairobi by the end of March” is a SMART goal. It is specific and measurable, achievable with effort, relevant to your target, and has a clear deadline. Break big goals down into weekly activity numbers you can act on today.'
        },
        {
          type: 'compare', title: 'Time management for salespeople',
          left: { h: 'Time wasters', items: ['Unplanned days', 'Chasing unqualified leads', 'Constant social media checking', 'Admin in prime selling hours'] },
          right: { h: 'Time savers', items: ['Plan tomorrow, today', 'Block “golden hours” for calls', 'Prioritise by deal value and stage', 'Batch admin and CRM updates'] },
          say: 'Protect your selling time. Common time wasters are unplanned days, chasing unqualified leads, constantly checking social media, and doing admin in your prime selling hours. Instead, plan tomorrow today. Block “golden hours” when customers are most available, for calls and meetings. Prioritise by deal value and stage, and batch your admin and CRM updates into a fixed time slot.'
        },
        {
          type: 'scene', setting: 'cafe', title: 'Real-life scene: a coaching moment on resilience',
          rep: { name: 'Coach Amina (sales manager)' }, cust: { name: 'Tom (new sales rep)' },
          repLook: { female: true, shirt: '#b91c1c' }, custLook: { female: false, shirt: '#2563eb', glasses: false },
          lines: [
            { who: 'cust', text: 'I heard “no” eleven times today. Maybe sales is not for me.', action: 'think' },
            { who: 'rep', text: 'Eleven conversations is great activity! What did you learn from them?', action: 'nod' },
            { who: 'cust', text: 'Most said the timing was wrong… two asked me to call back next month.', action: 'point' },
            { who: 'rep', text: 'So you created two future opportunities. Every no brings you closer to a yes. Let us plan tomorrow.', action: 'chart' },
            { who: 'cust', text: 'Put that way, it was a productive day!', action: 'happy' },
          ],
          say: 'In this final scene, Tom is discouraged after eleven rejections. His coach, Amina, reframes the day: eleven conversations is great activity. She asks what he learned. Two prospects asked him to call back next month, so he created two future opportunities. Resilience means separating rejection from your self-worth, learning from every conversation, and focusing on the activity you control. Every no brings you closer to a yes.'
        },
        {
          type: 'summary', title: 'Congratulations!',
          items: ['Set SMART goals and weekly activity targets', 'Plan tomorrow today; protect golden hours', 'Learn from every “no”; it is not personal', 'Keep learning: you are now a sales professional'],
          say: 'Congratulations on completing the teaching for the Foundational Sales Programme! Remember: set SMART goals with weekly activity targets. Plan tomorrow today, and protect your golden hours. Learn from every no, because it is never personal. Complete the quiz and the final simulation, then take the final exam to earn your certificate. I am proud of you. Go out and create value for your customers!'
        },
      ],
      quiz: [
        { q: 'Which is a SMART goal?', options: ['“Sell more this year.”', '“Book 12 qualified meetings with Nairobi hardware stores by 31 March.”', '“Be the best salesperson.”', '“Try harder.”'], answer: 1, explain: 'It is specific, measurable, achievable, relevant and time-bound.' },
        { q: 'What does the “T” in SMART stand for?', options: ['Targeted', 'Time-bound', 'Tough', 'Trackable'], answer: 1, explain: 'Time-bound means the goal has a clear deadline.' },
        { q: 'What are “golden hours”?', options: ['Lunch breaks', 'Times when customers are most available, protected for selling', 'Overtime hours', 'Hours for admin work'], answer: 1, explain: 'Protect prime customer-available times for calls and meetings.' },
        { q: 'How did Coach Amina help Tom build resilience?', options: ['She told him to quit', 'She reframed rejections as activity and learning', 'She gave him easier targets', 'She ignored his feelings'], answer: 1, explain: 'She reframed the day and focused him on learning and controllable activity.' },
        { q: 'When is the best time to do admin and CRM updates?', options: ['During golden hours', 'In a batched, fixed time slot outside prime selling hours', 'Never', 'Only at month-end'], answer: 1, explain: 'Batching admin protects your most productive selling time.' },
      ],
    },
  ],
  simulation: {
    title: 'The account review',
    customer: { name: 'Mr. Omondi', role: 'owner of a courier business, your customer for six months', emoji: '🧑🏾‍💼' },
    brief: 'You sold Mr. Omondi a fleet fuel-card service six months ago. Hold a review meeting to retain the account, grow it ethically and earn a referral.',
    start: 'n1',
    nodes: {
      n1: { say: 'Good to see you. What is this meeting about?', choices: [
        { text: 'Thank you for your time. I would like to review the results so far, hear how things are going, and make sure you are getting full value. Is 20 minutes okay?', score: 2, feedback: 'Clear purpose, customer-focused agenda and a time check. Great opening.', next: 'n2' },
        { text: 'I want to sell you our new premium package.', score: 0, feedback: 'Leading with a sale makes the review feel self-serving.', next: 'n2' },
        { text: 'Just checking in, nothing special.', score: 1, feedback: 'Friendly, but vague. Give the meeting a clear, valuable purpose.', next: 'n2' },
      ] },
      n2: { say: 'Okay. Overall it is fine, though my drivers complain that some fuel stations do not accept the card.', choices: [
        { text: 'Thank you for telling me. Which routes are affected? I will check coverage and get back to you by Friday with a solution.', score: 2, feedback: 'Excellent: you listened, took ownership and committed to a specific follow-up.', next: 'n3' },
        { text: 'That is not our fault; those stations are not partners.', score: 0, feedback: 'Defensive. Own the customer’s problem even when the cause is outside your control.', next: 'n3' },
      ] },
      n3: { say: 'The Mombasa route mostly. Anyway, the fuel reports have really helped. Fuel costs are down about 15%.', choices: [
        { text: 'That is a great result, about KES 90,000 a month saved. You mentioned adding six vans. Would you like those included so you get the same savings?', score: 2, feedback: 'You quantified the value and offered a relevant upsell tied to his plans.', next: 'n4' },
        { text: 'Great. Now, have you heard about our insurance products, phone plans and office supplies?', score: 0, feedback: 'Random cross-selling of things he did not need dilutes trust.', next: 'n4' },
      ] },
      n4: { say: 'Yes, add the new vans next month.', choices: [
        { text: 'Thank you! I will confirm in writing today. By the way, since the service has saved you so much, who else do you know who runs vehicles and could benefit?', score: 2, feedback: 'Perfect timing for a referral, right after he has acknowledged the value.', next: 'end_win' },
        { text: 'Great, bye!', score: 1, feedback: 'You missed the ideal moment to ask for a referral.', next: 'end_partial' },
      ] },
      end_win: { end: true, outcome: 'win', say: 'My friend runs a matatu sacco with 40 vehicles. I will introduce you.', debrief: 'You retained the account by solving a problem, grew it with a relevant upsell, and earned a high-value referral.' },
      end_partial: { end: true, outcome: 'partial', say: 'Thanks, talk soon.', debrief: 'Good retention and growth, but always ask for referrals at the moment of greatest satisfaction.' },
    },
  },
});
