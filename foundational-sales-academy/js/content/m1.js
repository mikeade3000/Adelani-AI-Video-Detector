COURSE.modules.push({
  id: 'm1',
  title: 'The World of Professional Selling',
  subtitle: 'What selling really is, what great sales professionals do, and the ethics and career paths of the profession.',
  color: '#f97316',
  icon: '🌍',
  outcomes: [
    'Define professional selling as a value exchange, not persuasion or pressure',
    'Describe the attributes, skills and habits of a modern sales professional',
    'Apply ethical principles and explain sales roles and career paths',
  ],
  units: [
    {
      id: 'm1u1',
      title: 'What Selling Really Is',
      slides: [
        {
          type: 'title', icon: '🤝', title: 'What Selling Really Is',
          text: 'Selling is helping people make good decisions that solve real problems.',
          say: 'Hello and welcome to the Foundational Sales Programme. I am Baraka, and I will be your sales coach throughout this course. In this first unit we answer a simple question: what is selling, really? By the end, you will see selling not as pushing products, but as helping people make good decisions that solve real problems.'
        },
        {
          type: 'cycle', title: 'Selling is a value exchange', hub: 'Value exchange',
          items: [
            { h: 'Customer need', t: 'A problem, goal or desire' },
            { h: 'Your solution', t: 'Product, service or idea' },
            { h: 'Value created', t: 'Time, money, status, peace of mind' },
            { h: 'Fair return', t: 'Payment, loyalty, referrals' },
          ],
          say: 'At its heart, selling is a value exchange. It starts with a customer need, which might be a problem, a goal or a desire. You bring a solution, whether it is a product, a service or an idea. When that solution creates real value, such as saved time, saved money or peace of mind, the customer gladly gives a fair return. That return is payment, loyalty and referrals. When both sides win, the exchange repeats.'
        },
        {
          type: 'scene', setting: 'shop', title: 'Real-life scene: two ways to sell a phone',
          rep: { name: 'Grace (sales rep)' }, cust: { name: 'Mr. Otieno' },
          lines: [
            { who: 'cust', text: 'I need a new phone. Mine keeps dying by lunchtime.', action: 'walk' },
            { who: 'rep', text: 'That sounds frustrating! What do you use your phone for most during the day?', action: 'nod' },
            { who: 'cust', text: 'M-Pesa payments for my shop and WhatsApp with suppliers.', action: 'phone' },
            { who: 'rep', text: 'Then battery life matters most. This model lasts two full days and charges in an hour.', action: 'product' },
            { who: 'cust', text: 'Two days? That is exactly what I need.', action: 'happy' },
          ],
          say: 'Let us watch a real-life scene in a phone shop. Mr. Otieno walks in and explains that his phone keeps dying by lunchtime. Instead of pointing at the most expensive phone, Grace shows empathy and asks how he uses his phone. He runs a shop and depends on M-Pesa and WhatsApp all day. Now Grace recommends a phone with two-day battery life, linking it directly to his need. Notice how Mr. Otieno feels understood, not pressured.'
        },
        {
          type: 'compare', title: 'Old-school selling versus professional selling',
          left: { h: 'Old-school selling', items: ['Talks more than listens', 'Pushes whatever is in stock', 'Focuses on the sale today', 'Uses pressure and tricks'] },
          right: { h: 'Professional selling', items: ['Asks questions and listens', 'Matches solutions to needs', 'Builds long-term relationships', 'Earns trust through honesty'] },
          say: 'Compare the two approaches. The old-school seller talks more than they listen, pushes whatever is in stock, and focuses only on today’s sale, sometimes using pressure or tricks. The professional seller asks questions, listens carefully, and matches solutions to real needs. They think about the relationship for years, not minutes. Customers today can research everything online, so trust has become the most valuable thing you can offer.'
        },
        {
          type: 'summary', title: 'Key takeaways',
          items: ['Selling is a fair exchange of value', 'Start with the customer’s need, not your product', 'Questions and listening beat talking', 'Trust and relationships drive repeat business'],
          say: 'Let us summarise. Selling is a fair exchange of value. Always start with the customer’s need, not your product. Questions and careful listening beat talking. And trust builds relationships that bring repeat business and referrals. Now, take the short quiz to check your understanding.'
        },
      ],
      quiz: [
        { q: 'Which statement best describes professional selling?', options: ['Convincing people to buy whatever you have in stock', 'A fair exchange of value that solves a customer’s need', 'Offering the lowest price in the market', 'Talking confidently about product features'], answer: 1, explain: 'Professional selling is a value exchange: your solution meets a real need and the customer gives a fair return.' },
        { q: 'In the phone shop scene, what did Grace do first?', options: ['Showed the most expensive phone', 'Offered a discount', 'Asked how Mr. Otieno uses his phone', 'Explained the camera features'], answer: 2, explain: 'She asked a question to understand his need before recommending anything.' },
        { q: 'Which is a sign of old-school selling?', options: ['Matching solutions to needs', 'Using pressure to close today', 'Listening more than talking', 'Building long-term relationships'], answer: 1, explain: 'Pressure tactics focused only on today’s sale belong to the old-school approach.' },
        { q: 'Why has trust become so important in modern selling?', options: ['Customers can research almost everything online', 'Products no longer matter', 'Prices are fixed by law', 'Sales targets have been removed'], answer: 0, explain: 'Buyers are well informed, so the seller’s honesty and expertise are what set them apart.' },
        { q: 'What does the customer give in return when real value is created?', options: ['Only complaints', 'Payment, loyalty and referrals', 'Nothing until a discount is offered', 'A bigger budget next year automatically'], answer: 1, explain: 'A fair return includes payment, continued loyalty and referrals to others.' },
      ],
    },
    {
      id: 'm1u2',
      title: 'The Modern Sales Professional',
      slides: [
        {
          type: 'title', icon: '🧑🏾‍💼', title: 'The Modern Sales Professional',
          text: 'The mindset, skills and habits of people who succeed in sales.',
          say: 'Welcome to unit two. Great salespeople are not born, they are made. In this unit, we explore the mindset, the skills and the daily habits of the modern sales professional, so that you can start building them from today.'
        },
        {
          type: 'cards', title: 'Six attributes of top performers',
          items: [
            { icon: '💡', h: 'Curiosity', t: 'Genuinely wants to understand people and businesses' },
            { icon: '👂', h: 'Empathy', t: 'Sees the world through the customer’s eyes' },
            { icon: '💪', h: 'Resilience', t: 'Bounces back quickly from rejection' },
            { icon: '📚', h: 'Product & market knowledge', t: 'Knows the offer and the competition' },
            { icon: '🗓️', h: 'Self-discipline', t: 'Plans the day and follows through' },
            { icon: '🛡️', h: 'Integrity', t: 'Keeps promises and tells the truth' },
          ],
          say: 'Research and experience point to six key attributes. First, curiosity: a genuine wish to understand people and their businesses. Second, empathy: seeing the world through the customer’s eyes. Third, resilience: bouncing back quickly from rejection. Fourth, strong product and market knowledge, including the competition. Fifth, self-discipline: planning your day and following through. And sixth, integrity: keeping promises and always telling the truth.'
        },
        {
          type: 'stats', title: 'Why skills matter',
          items: [
            { n: '80%', t: 'of sales typically need five or more follow-ups' },
            { n: '2×', t: 'more listening than talking in successful sales calls' },
            { n: '5×', t: 'cheaper to keep a customer than to win a new one' },
          ],
          note: 'Widely quoted industry rules of thumb, used here to show the principle.',
          say: 'Here are some widely quoted rules of thumb that show why these skills matter. Most sales need five or more follow-ups, yet many sellers give up after one or two. That is where resilience and discipline pay off. In successful sales conversations, the seller often listens about twice as much as they talk. And keeping an existing customer is often around five times cheaper than winning a new one, which is why integrity and relationships are so valuable.'
        },
        {
          type: 'scene', setting: 'office', title: 'Real-life scene: handling rejection',
          rep: { name: 'Brian (sales rep)' }, cust: { name: 'Ms. Achieng (manager)' },
          repLook: { female: false, shirt: '#0f766e' }, custLook: { female: true, shirt: '#7c3aed', glasses: false },
          lines: [
            { who: 'cust', text: 'Thank you, Brian, but we are not ready to change suppliers this quarter.', action: 'think' },
            { who: 'rep', text: 'I understand completely. May I ask what would need to change for you to consider it?', action: 'nod' },
            { who: 'cust', text: 'Our contract renews in March. Delivery reliability is our big issue.', action: 'point' },
            { who: 'rep', text: 'That is helpful. May I send you our delivery record and check in early February?', action: 'chart' },
            { who: 'cust', text: 'Yes, please do. I will look out for it.', action: 'shake-hands' },
          ],
          say: 'Watch how a professional handles a no. Ms. Achieng tells Brian they are not ready to change suppliers. Brian stays calm and curious, and asks what would need to change. He learns that the contract renews in March and that delivery reliability is the real issue. He offers useful evidence and agrees a date to follow up. A rejection has become a future opportunity.'
        },
        {
          type: 'summary', title: 'Key takeaways',
          items: ['Curiosity and empathy open doors', 'Resilience turns “no” into “not yet”', 'Discipline wins the follow-up game', 'Integrity keeps customers for years'],
          say: 'To recap: curiosity and empathy open doors. Resilience turns a no into a not yet. Discipline wins the follow-up game, and integrity keeps customers coming back for years. Time for your quiz.'
        },
      ],
      quiz: [
        { q: 'Which attribute helps a salesperson bounce back quickly after a customer says no?', options: ['Curiosity', 'Resilience', 'Product knowledge', 'Charisma'], answer: 1, explain: 'Resilience is the ability to recover from rejection and keep going.' },
        { q: 'In the scene, how did Brian respond to rejection?', options: ['He argued with the manager', 'He offered a 30% discount', 'He asked what would need to change and agreed a follow-up', 'He left without saying anything'], answer: 2, explain: 'He stayed curious, uncovered the real issue and agreed a date to follow up.' },
        { q: 'Empathy in sales means…', options: ['Agreeing with everything the customer says', 'Seeing the situation through the customer’s eyes', 'Feeling sorry for customers', 'Avoiding difficult questions'], answer: 1, explain: 'Empathy is understanding the customer’s perspective, which guides better questions and solutions.' },
        { q: 'Why does self-discipline matter so much in sales?', options: ['Because most sales need several follow-ups', 'Because customers prefer strict sellers', 'Because it replaces product knowledge', 'It does not matter much'], answer: 0, explain: 'Most sales need multiple follow-ups, and only disciplined sellers consistently do them.' },
        { q: 'A good rule of thumb for a sales conversation is to…', options: ['Talk twice as much as you listen', 'Listen about twice as much as you talk', 'Never ask questions', 'Present every product feature'], answer: 1, explain: 'Top performers listen more than they talk, so they understand needs before presenting.' },
      ],
    },
    {
      id: 'm1u3',
      title: 'Sales Ethics, Roles and Careers',
      slides: [
        {
          type: 'title', icon: '⚖️', title: 'Sales Ethics, Roles and Careers',
          text: 'Selling the right way, and where a sales career can take you.',
          say: 'In this unit, we look at two things that shape your future in sales: ethics, meaning how you sell, and the many roles and career paths open to you.'
        },
        {
          type: 'cards', title: 'The ethical seller’s code',
          items: [
            { icon: '✅', h: 'Be truthful', t: 'Never exaggerate or hide important facts' },
            { icon: '🎯', h: 'Sell what fits', t: 'Only recommend what genuinely helps' },
            { icon: '🔒', h: 'Protect data', t: 'Respect customer privacy and consent' },
            { icon: '🤝', h: 'Keep promises', t: 'Deliver what you commit to, on time' },
          ],
          say: 'Here is a simple ethical code. Be truthful: never exaggerate results or hide important facts like fees or limitations. Sell what fits: only recommend what genuinely helps the customer, even if it means a smaller sale. Protect data: respect customer privacy, follow data protection laws, and get consent before marketing. And keep your promises, delivering what you commit to, on time. Ethical selling is not only right, it is also the most profitable path over time.'
        },
        {
          type: 'scene', setting: 'cafe', title: 'Real-life scene: the honest recommendation',
          rep: { name: 'Faith (insurance adviser)' }, cust: { name: 'Mr. Kamau' },
          lines: [
            { who: 'cust', text: 'I want the premium cover. The most expensive must be the best, right?', action: 'money' },
            { who: 'rep', text: 'Before we choose, can I ask what you most want to protect?', action: 'nod' },
            { who: 'cust', text: 'Mainly my family’s hospital bills.', action: 'think' },
            { who: 'rep', text: 'Then the family health plan covers that fully and costs less. The premium plan adds travel cover you said you do not need.', action: 'sign' },
            { who: 'cust', text: 'Thank you for being honest. I will tell my brother about you.', action: 'shake-hands' },
          ],
          say: 'Here is ethics in action. Mr. Kamau assumes the most expensive insurance cover must be the best. Faith could take the bigger commission, but she first asks what he wants to protect. His priority is his family’s hospital bills. Faith recommends the family health plan, which fits better and costs less. The result? Mr. Kamau trusts her, buys, and promises to refer his brother. Honesty created more value than the bigger sale.'
        },
        {
          type: 'process', title: 'Sales roles and career pathway',
          steps: [
            { h: 'Sales / Customer Rep', t: 'Retail, field or telesales' },
            { h: 'Sales Executive', t: 'Owns accounts and targets' },
            { h: 'Key Account Manager', t: 'Manages major clients' },
            { h: 'Sales Manager', t: 'Leads and coaches a team' },
            { h: 'Head of Sales / Director', t: 'Sets strategy and growth' },
          ],
          say: 'Sales offers a clear career ladder. Many people start as a sales or customer representative in retail, field sales or telesales. Next comes sales executive, owning accounts and targets. Then key account manager, looking after major clients. With leadership skills, you can become a sales manager who leads and coaches a team, and eventually a head of sales or sales director who sets strategy. Sales skills also open doors to business development, marketing and entrepreneurship.'
        },
        {
          type: 'summary', title: 'Key takeaways',
          items: ['Be truthful and sell only what fits', 'Protect customer data and keep promises', 'Honesty builds referrals and repeat sales', 'Sales offers a clear path from rep to director'],
          say: 'To summarise: be truthful and sell only what fits. Protect customer data and keep your promises. Honesty builds referrals and repeat sales. And sales offers a clear career path from representative all the way to director. Well done on completing module one’s teaching. Take the quiz, then try the module simulation.'
        },
      ],
      quiz: [
        { q: 'A customer asks for the most expensive product, but a cheaper one fits their need better. What should an ethical seller do?', options: ['Sell the expensive one, since they asked for it', 'Explain the options honestly and recommend what fits', 'Refuse to sell anything', 'Offer both without explaining the difference'], answer: 1, explain: 'Ethical selling means recommending what genuinely fits the customer’s needs.' },
        { q: 'Which is part of the ethical seller’s code?', options: ['Hiding fees until after payment', 'Adding customers to marketing lists without consent', 'Delivering on promises made', 'Exaggerating results to win the deal'], answer: 2, explain: 'Keeping promises is central to ethical selling.' },
        { q: 'What did Faith gain by being honest with Mr. Kamau?', options: ['Nothing; she lost the sale', 'His trust, the sale and a referral', 'A complaint', 'A larger commission'], answer: 1, explain: 'Honesty earned trust, a sale and a referral to his brother.' },
        { q: 'Which role usually manages a company’s biggest clients?', options: ['Telesales representative', 'Key account manager', 'Receptionist', 'Marketing intern'], answer: 1, explain: 'Key account managers are responsible for major, strategic clients.' },
        { q: 'Why is ethical selling also good business?', options: ['It avoids the need for any targets', 'It builds trust, repeat purchases and referrals over time', 'It guarantees every sale', 'Customers never compare prices'], answer: 1, explain: 'Trust leads to loyalty and referrals, which are the most profitable sales.' },
      ],
    },
  ],
  simulation: {
    title: 'Your first customer conversation',
    customer: { name: 'Mrs. Wanjiru', role: 'owner of a small salon in Nairobi', emoji: '👩🏾‍💼' },
    brief: 'You sell a mobile booking and payment app for small businesses. Mrs. Wanjiru has agreed to a short chat. Show professional, ethical selling.',
    start: 'n1',
    nodes: {
      n1: { say: 'Karibu. I only have ten minutes. What is this about?', choices: [
        { text: 'Thank you for your time! Before I explain anything, may I ask how clients book appointments with you today?', score: 2, feedback: 'Excellent. You respected her time and started with her world, not your product.', next: 'n2' },
        { text: 'Our app is the best in Kenya, with 25 features. Let me show you all of them.', score: 0, feedback: 'Feature-dumping before understanding her needs feels like pressure. Start with questions.', next: 'n2b' },
        { text: 'It is a booking app. Do you want to buy it?', score: 0, feedback: 'Too early to ask for the sale. You have created no value yet.', next: 'n2b' },
      ] },
      n2: { say: 'Mostly phone calls and WhatsApp. Honestly, I miss calls when I am with a client, and some people do not show up.', choices: [
        { text: 'That must be costly. Roughly how many bookings do you think you lose each week?', score: 2, feedback: 'Great. Quantifying the problem helps both of you see its real value.', next: 'n3' },
        { text: 'Our app fixes that. It costs KES 1,500 a month.', score: 1, feedback: 'Linking to her problem is good, but you jumped to price before understanding the impact.', next: 'n3' },
        { text: 'Everyone has that problem. It is normal.', score: 0, feedback: 'Dismissing her pain loses rapport. Show empathy instead.', next: 'n2b' },
      ] },
      n2b: { say: 'Hmm. I have heard many sales pitches. Why should I care?', choices: [
        { text: 'Fair question. Can I ask how you handle bookings today, so I only share what is relevant?', score: 2, feedback: 'Good recovery. Returning to her needs rebuilds trust.', next: 'n2' },
        { text: 'Because everyone is using it now.', score: 0, feedback: 'Social proof without relevance does not persuade. Find her real need.', next: 'end_lost' },
      ] },
      n3: { say: 'Maybe five or six clients a week… that is a lot of money when I think about it.', choices: [
        { text: 'Clients can book and pay a deposit online 24/7, even while you work, and reminders cut no-shows. Would a free two-week trial help you see if it works for your salon?', score: 2, feedback: 'Superb. Benefits linked to her exact problems, plus a low-risk next step.', next: 'end_win' },
        { text: 'It also has a loyalty points feature, a marketing tool and inventory tracking.', score: 1, feedback: 'Extra features she did not ask about dilute your message. Focus on her problems.', next: 'end_partial' },
        { text: 'If you sign today, I can guarantee you will never lose a client again.', score: 0, feedback: 'Over-promising is unethical. Never guarantee what you cannot control.', next: 'end_lost' },
      ] },
      end_win: { end: true, outcome: 'win', say: 'A free trial? Yes, let us set it up now.', debrief: 'You started with her world, quantified the problem, linked benefits to her needs and offered an easy, ethical next step.' },
      end_partial: { end: true, outcome: 'partial', say: 'It sounds complicated. Send me some information and I will think about it.', debrief: 'You found the need but lost focus. Keep your solution tied to the problems the customer shared.' },
      end_lost: { end: true, outcome: 'lost', say: 'I do not think this is for me. Thank you.', debrief: 'Pressure, dismissiveness or over-promising breaks trust. Restart and lead with questions and empathy.' },
    },
  },
});
