COURSE.modules.push({
  id: 'm2',
  title: 'Understanding Customers and How They Buy',
  subtitle: 'Buyer psychology, the buying journey, and building customer personas so you sell the way people buy.',
  color: '#3b82f6',
  icon: '🧠',
  outcomes: [
    'Explain rational and emotional buying motives',
    'Map the stages of the customer buying journey and the seller’s role at each stage',
    'Build a simple customer persona and identify the people in a buying decision',
  ],
  units: [
    {
      id: 'm2u1',
      title: 'Why People Buy: Buyer Psychology',
      slides: [
        {
          type: 'title', icon: '🧠', title: 'Why People Buy',
          text: 'People buy with emotion and justify with logic.',
          say: 'Welcome to module two. To sell well, you must understand why people buy. A famous principle in sales says that people buy with emotion and then justify the decision with logic. Let us unpack what that means for you.'
        },
        {
          type: 'compare', title: 'Rational and emotional motives',
          left: { h: 'Emotional motives', items: ['Fear of loss or risk', 'Pride and status', 'Comfort and convenience', 'Belonging and approval'] },
          right: { h: 'Rational motives', items: ['Price and return on investment', 'Quality and durability', 'Efficiency and time saved', 'After-sales support'] },
          say: 'Buying motives fall into two groups. Emotional motives include fear of loss or risk, pride and status, comfort and convenience, and the wish to belong or be approved of. Rational motives include price and return on investment, quality and durability, efficiency and time saved, and the support offered after the sale. The best sellers speak to both: they connect with the feeling, then provide the facts that justify the choice.'
        },
        {
          type: 'cards', title: 'Five psychological triggers to use ethically',
          items: [
            { icon: '👥', h: 'Social proof', t: 'People follow what others like them do' },
            { icon: '🎓', h: 'Authority', t: 'Expertise and credentials build confidence' },
            { icon: '🎁', h: 'Reciprocity', t: 'Give value first, such as advice or insight' },
            { icon: '⏳', h: 'Genuine urgency', t: 'Real deadlines, never fake ones' },
            { icon: '❤️', h: 'Liking', t: 'People buy from people they like and trust' },
          ],
          say: 'There are five well-known psychological triggers. Social proof: people follow what others like them are doing, so share genuine testimonials. Authority: expertise and credentials build confidence. Reciprocity: when you give value first, such as useful advice, people want to return the favour. Genuine urgency: real deadlines, like the end of a promotion, help people decide, but never invent fake ones. And liking: people buy from people they like and trust. Use these ethically, to help, never to manipulate.'
        },
        {
          type: 'scene', setting: 'market', title: 'Real-life scene: emotion and logic together',
          rep: { name: 'Halima (solar sales)' }, cust: { name: 'Mr. Mutua (farmer)' },
          lines: [
            { who: 'cust', text: 'Solar lamps are expensive. Paraffin is cheaper.', action: 'think' },
            { who: 'rep', text: 'I hear you. How much do you spend on paraffin each week?', action: 'nod' },
            { who: 'cust', text: 'About 400 shillings. And the smoke worries me with the children studying.', action: 'money' },
            { who: 'rep', text: 'This lamp pays for itself in about two months, and your children study in clean, bright light. Your neighbour Mama Njeri bought one last month.', action: 'product' },
            { who: 'cust', text: 'Healthier for the children and it saves money? Let me see it.', action: 'happy' },
          ],
          say: 'In this market scene, Mr. Mutua thinks solar lamps are too expensive. Halima asks about his weekly paraffin spending, which is the rational motive, and he also reveals worry about smoke and his children, which is the emotional motive. Halima answers both: the lamp pays for itself in about two months, protects the children’s health, and his neighbour already uses one. That is logic, emotion and social proof working together.'
        },
        {
          type: 'summary', title: 'Key takeaways',
          items: ['People buy with emotion and justify with logic', 'Uncover both emotional and rational motives', 'Use social proof, authority and reciprocity ethically', 'Never create false urgency'],
          say: 'Remember: people buy with emotion and justify with logic. Uncover both the emotional and rational motives. Use social proof, authority and reciprocity ethically, and never create false urgency. Now try the quiz.'
        },
      ],
      quiz: [
        { q: 'Complete the principle: “People buy with ___ and justify with ___.”', options: ['logic … emotion', 'emotion … logic', 'price … quality', 'discounts … features'], answer: 1, explain: 'Emotion drives the decision, and logic helps the buyer justify it.' },
        { q: 'Which is an emotional buying motive?', options: ['Return on investment', 'Durability', 'Fear of loss', 'Delivery time'], answer: 2, explain: 'Fear of loss or risk is a powerful emotional motive.' },
        { q: 'Sharing a genuine testimonial from a similar customer uses which trigger?', options: ['Reciprocity', 'Social proof', 'Authority', 'Scarcity'], answer: 1, explain: 'Social proof shows that people like them have chosen and benefited.' },
        { q: 'Which use of urgency is ethical?', options: ['Saying stock is almost gone when it is not', 'Mentioning a real promotion end date', 'Pretending the price rises tomorrow', 'Inventing a waiting list'], answer: 1, explain: 'Only real, truthful deadlines are ethical.' },
        { q: 'In the market scene, which rational motive did Halima address?', options: ['The lamp pays for itself in about two months', 'The lamp is fashionable', 'The neighbour likes her', 'The lamp is a new colour'], answer: 0, explain: 'Payback compared with paraffin costs is a rational, financial motive.' },
      ],
    },
    {
      id: 'm2u2',
      title: 'The Customer Buying Journey',
      slides: [
        {
          type: 'title', icon: '🧭', title: 'The Customer Buying Journey',
          text: 'Sell the way your customer buys, one stage at a time.',
          say: 'Every purchase follows a journey, from noticing a problem to becoming a loyal customer. In this unit, you will learn the five stages of the buying journey and exactly what a salesperson should do at each one.'
        },
        {
          type: 'process', title: 'Five stages of the buying journey',
          steps: [
            { h: 'Awareness', t: 'Notices a problem or need' },
            { h: 'Research', t: 'Explores options and information' },
            { h: 'Evaluation', t: 'Compares suppliers and risks' },
            { h: 'Decision', t: 'Chooses and buys' },
            { h: 'Loyalty', t: 'Uses, reviews and refers' },
          ],
          say: 'Here are the five stages. Awareness: the customer notices a problem or need. Research: they explore options online, ask friends and gather information. Evaluation: they compare suppliers, prices and risks. Decision: they choose and buy. And loyalty: they use the product, form an opinion, and hopefully buy again and refer others. Your job is to know which stage a customer is in.'
        },
        {
          type: 'cards', title: 'What the seller does at each stage',
          items: [
            { icon: '📣', h: 'Awareness → Educate', t: 'Share insights that name the problem' },
            { icon: '🔎', h: 'Research → Guide', t: 'Answer questions, offer useful content' },
            { icon: '⚖️', h: 'Evaluation → Prove', t: 'Demos, case studies, comparisons' },
            { icon: '✍️', h: 'Decision → Reassure', t: 'Make buying easy and low-risk' },
            { icon: '🌟', h: 'Loyalty → Delight', t: 'Follow up, support, ask for referrals' },
          ],
          say: 'Match your actions to the stage. At awareness, educate: share insights that help the customer name the problem. During research, guide: answer questions and offer helpful content. At evaluation, prove: use demonstrations, case studies and fair comparisons. At decision, reassure: make buying easy and low-risk with clear terms and guarantees. And for loyalty, delight: follow up, support them, and ask for referrals.'
        },
        {
          type: 'scene', setting: 'phone', title: 'Real-life scene: spotting the stage',
          rep: { name: 'Kevin (IT solutions)' }, cust: { name: 'Ms. Njoroge (school bursar)' },
          repLook: { female: false, shirt: '#0369a1' }, custLook: { female: true, shirt: '#b45309', glasses: true },
          lines: [
            { who: 'cust', text: 'We are comparing three suppliers for school laptops.', action: 'phone' },
            { who: 'rep', text: 'Thank you. What matters most to the board when comparing?', action: 'nod' },
            { who: 'cust', text: 'Durability and repair turnaround. The last batch broke quickly.', action: 'think' },
            { who: 'rep', text: 'I will send a case study from a similar school and our 48-hour repair promise.', action: 'chart' },
            { who: 'cust', text: 'Perfect, that is exactly what the board will want to see.', action: 'happy' },
          ],
          say: 'Listen to this phone call. Ms. Njoroge says she is comparing three suppliers, which tells Kevin she is in the evaluation stage. Instead of starting from the beginning, Kevin asks what the board values when comparing. Durability and repair turnaround are key. So Kevin offers proof: a case study from a similar school and a forty-eight-hour repair promise. He sold the way she was buying.'
        },
        {
          type: 'summary', title: 'Key takeaways',
          items: ['Awareness, research, evaluation, decision, loyalty', 'Identify the customer’s stage first', 'Educate, guide, prove, reassure, delight', 'Loyalty is a stage, so keep selling after the sale'],
          say: 'In summary: the journey runs from awareness to research, evaluation, decision and loyalty. Identify the stage first, then educate, guide, prove, reassure or delight. And remember, loyalty is a stage too, so your work continues after the sale.'
        },
      ],
      quiz: [
        { q: 'A customer says, “We are comparing three suppliers.” Which stage are they in?', options: ['Awareness', 'Research', 'Evaluation', 'Loyalty'], answer: 2, explain: 'Comparing suppliers means they are evaluating options.' },
        { q: 'What should a seller mainly do at the evaluation stage?', options: ['Educate about the problem', 'Prove value with demos and case studies', 'Ask for referrals', 'Send a birthday card'], answer: 1, explain: 'In evaluation, buyers need evidence, so prove your value.' },
        { q: 'Which is the correct order of the buying journey?', options: ['Decision, awareness, research, loyalty, evaluation', 'Awareness, research, evaluation, decision, loyalty', 'Research, awareness, decision, evaluation, loyalty', 'Awareness, decision, research, evaluation, loyalty'], answer: 1, explain: 'Awareness → research → evaluation → decision → loyalty.' },
        { q: 'At the decision stage, the seller should…', options: ['Make buying easy and low-risk', 'Introduce a brand-new product', 'Stop communicating', 'Restart discovery from the beginning'], answer: 0, explain: 'Reassure the buyer and remove friction from the purchase.' },
        { q: 'Why is loyalty considered part of the buying journey?', options: ['It is not important', 'Satisfied customers buy again and refer others', 'It is the marketing team’s job only', 'Customers forget suppliers quickly'], answer: 1, explain: 'Loyal customers create repeat sales and referrals, so the journey continues.' },
      ],
    },
    {
      id: 'm2u3',
      title: 'Customer Personas and Decision Makers',
      slides: [
        {
          type: 'title', icon: '🎭', title: 'Customer Personas and Decision Makers',
          text: 'Know exactly who you are selling to, and who decides.',
          say: 'In this unit, you will learn to build a customer persona, a clear picture of your typical buyer, and to identify all the people involved in a buying decision, especially in business-to-business sales.'
        },
        {
          type: 'cards', title: 'Building a customer persona',
          items: [
            { icon: '🪪', h: 'Profile', t: 'Role, age range, industry, location' },
            { icon: '🎯', h: 'Goals', t: 'What success looks like for them' },
            { icon: '😣', h: 'Pain points', t: 'Problems, frustrations and fears' },
            { icon: '📱', h: 'Channels', t: 'Where they get information' },
            { icon: '🧱', h: 'Objections', t: 'What stops them from buying' },
          ],
          say: 'A persona is a short, research-based description of a typical customer. Include their profile, such as role, age range, industry and location. Their goals, meaning what success looks like for them. Their pain points: problems, frustrations and fears. The channels where they get information, such as WhatsApp groups, LinkedIn or radio. And the objections that usually stop them from buying. A good persona makes every conversation more relevant.'
        },
        {
          type: 'cycle', title: 'Who is in the buying group?', hub: 'Buying decision',
          items: [
            { h: 'Decision maker', t: 'Final authority and budget' },
            { h: 'Influencer', t: 'Shapes opinions and criteria' },
            { h: 'User', t: 'Will use the product daily' },
            { h: 'Gatekeeper', t: 'Controls access and information' },
            { h: 'Champion', t: 'Wants you to win internally' },
          ],
          say: 'In business sales, several people usually shape a decision. The decision maker has final authority and the budget. Influencers, like technical experts, shape the criteria. Users will work with the product every day. Gatekeepers, such as personal assistants or procurement officers, control access and information. And a champion is someone inside who wants you to win. Map all of them, and give each the information they care about.'
        },
        {
          type: 'scene', setting: 'office', title: 'Real-life scene: finding the real decision maker',
          rep: { name: 'Joy (office equipment)' }, cust: { name: 'Mr. Ouma (operations)' },
          lines: [
            { who: 'rep', text: 'Who else, besides yourself, will be involved in choosing the new printers?', action: 'nod' },
            { who: 'cust', text: 'Finance approves the budget, and the admin team uses them every day.', action: 'point' },
            { who: 'rep', text: 'Would it help if I showed the admin team a quick demo, and prepared a cost summary for finance?', action: 'chart' },
            { who: 'cust', text: 'Yes! That would make my job much easier.', action: 'happy' },
          ],
          say: 'Here, Joy asks a simple but powerful question: who else will be involved in the decision? Mr. Ouma reveals that finance approves the budget and the admin team are the daily users. Joy offers a demo for the users and a cost summary for finance. Mr. Ouma becomes her champion, because she is making his job easier.'
        },
        {
          type: 'summary', title: 'Key takeaways',
          items: ['A persona captures goals, pains, channels and objections', 'Most B2B decisions involve several people', 'Ask: “Who else is involved in this decision?”', 'Give each person what they care about'],
          say: 'To recap: a persona captures your buyer’s goals, pains, channels and objections. Most business decisions involve several people. Always ask who else is involved, and give each person the information they care about. Take the quiz, then put your skills to work in the module simulation.'
        },
      ],
      quiz: [
        { q: 'What is a customer persona?', options: ['A real customer’s personal file', 'A research-based description of a typical buyer', 'A list of product prices', 'A sales target'], answer: 1, explain: 'A persona is a profile of a typical customer: goals, pains, channels and objections.' },
        { q: 'Who controls access to the decision maker, such as a personal assistant?', options: ['Champion', 'User', 'Gatekeeper', 'Influencer'], answer: 2, explain: 'Gatekeepers control access and the flow of information.' },
        { q: 'A champion is someone who…', options: ['Signs every contract', 'Wants you to win and supports you internally', 'Blocks all suppliers', 'Uses the product rarely'], answer: 1, explain: 'Champions advocate for your solution inside the organisation.' },
        { q: 'What question helps uncover the whole buying group?', options: ['“Can you sign today?”', '“Who else is involved in this decision?”', '“Do you like our logo?”', '“What is your favourite colour?”'], answer: 1, explain: 'Asking who else is involved reveals decision makers, influencers and users.' },
        { q: 'Which element belongs in a persona?', options: ['Pain points', 'Your commission rate', 'Your company’s history', 'Competitor’s staff names'], answer: 0, explain: 'Pain points are central to understanding what the buyer needs solved.' },
      ],
    },
  ],
  simulation: {
    title: 'Selling to a buying group',
    customer: { name: 'Mr. Kiprono', role: 'operations manager at a hotel in Nakuru', emoji: '👨🏾‍💼' },
    brief: 'You sell commercial laundry services. Mr. Kiprono has called you in. Identify his stage, motives and the people involved in the decision.',
    start: 'n1',
    nodes: {
      n1: { say: 'We have had problems with our current laundry supplier and I am looking at options.', choices: [
        { text: 'I am sorry to hear that. What problems have you been experiencing, and how are they affecting the hotel?', score: 2, feedback: 'Great. You explored pain and impact, which uncovers both rational and emotional motives.', next: 'n2' },
        { text: 'We are the cheapest in Nakuru. Shall I send a price list?', score: 0, feedback: 'You assumed price is the issue. Ask before you present.', next: 'n2' },
        { text: 'Our company was founded in 2005 and we have 40 vans.', score: 0, feedback: 'Company history is not what he asked about. Focus on his problems.', next: 'n2' },
      ] },
      n2: { say: 'Late deliveries. Last weekend guests complained about missing towels, and my manager was not happy with me.', choices: [
        { text: 'That puts you in a difficult position. Apart from your manager, who else will be involved in choosing a new supplier?', score: 2, feedback: 'Excellent. You showed empathy for the personal impact and started mapping the buying group.', next: 'n3' },
        { text: 'We never deliver late. Sign with us and that will not happen.', score: 0, feedback: 'Absolute promises sound unrealistic. Show proof instead, and learn who decides.', next: 'n3' },
        { text: 'Hotels always have towel problems.', score: 0, feedback: 'Dismissive. He needs to feel understood.', next: 'n3' },
      ] },
      n3: { say: 'The general manager signs off, and procurement will compare quotes. Housekeeping will work with you daily.', choices: [
        { text: 'Thank you. I will prepare a reliability report for the general manager, a clear quote for procurement, and could I meet the housekeeping supervisor to understand their schedule?', score: 2, feedback: 'Superb. You tailored value to each person in the buying group.', next: 'end_win' },
        { text: 'Great, I will just send the general manager a contract.', score: 1, feedback: 'Skipping procurement and the users risks surprises later.', next: 'end_partial' },
        { text: 'Can you just decide yourself? It would be faster.', score: 0, feedback: 'Pressuring him to bypass his process damages trust.', next: 'end_lost' },
      ] },
      end_win: { end: true, outcome: 'win', say: 'That is very thorough. Let us set up the housekeeping meeting this week.', debrief: 'You uncovered his stage and motives, including the personal pressure he feels, and served every member of the buying group.' },
      end_partial: { end: true, outcome: 'partial', say: 'Okay, but procurement may have questions…', debrief: 'Map the whole buying group: decision maker, influencers, users and gatekeepers.' },
      end_lost: { end: true, outcome: 'lost', say: 'I cannot do that. We have a process.', debrief: 'Respect the customer’s buying process. Work with it, not around it.' },
    },
  },
});
