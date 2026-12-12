COURSE.modules.push({
  id: 'm7',
  title: 'Closing and Win-Win Negotiation',
  subtitle: 'Recognise buying signals, use ethical closing techniques, and negotiate agreements that work for both sides.',
  color: '#f59e0b',
  icon: '✍️',
  outcomes: [
    'Recognise verbal and non-verbal buying signals and use trial closes',
    'Apply ethical closing techniques with confidence',
    'Prepare for and conduct win-win negotiations using trade-offs, not giveaways',
  ],
  units: [
    {
      id: 'm7u1',
      title: 'Buying Signals and Trial Closes',
      slides: [
        {
          type: 'title', icon: '🚦', title: 'Buying Signals and Trial Closes',
          text: 'Customers tell you when they are ready, if you notice.',
          say: 'Welcome to module seven. Customers usually signal when they are ready to buy. Great salespeople notice these signals and test readiness with trial closes. In this unit, you will learn to do both.'
        },
        {
          type: 'compare', title: 'Buying signals to watch for',
          left: { h: 'Verbal signals', items: ['“How soon could you deliver?”', '“Does it come in blue?”', '“What payment options are there?”', '“Can my team be trained?”'] },
          right: { h: 'Non-verbal signals', items: ['Leaning forward, nodding', 'Handling the product again', 'Relaxed, open posture', 'Looking at the contract or price closely'] },
          say: 'Buying signals can be verbal or non-verbal. Verbal signals include questions like “How soon could you deliver?”, “Does it come in blue?”, “What payment options are there?” or “Can my team be trained?” These show the customer is imagining ownership. Non-verbal signals include leaning forward and nodding, handling the product again, a relaxed open posture, and looking closely at the contract or price.'
        },
        {
          type: 'cards', title: 'Trial closes: test the temperature',
          items: [
            { icon: '🌡️', h: '“How does that sound so far?”', t: 'Checks overall interest' },
            { icon: '🔧', h: '“Would this fit how your team works?”', t: 'Checks fit' },
            { icon: '📅', h: '“If we went ahead, when would you want to start?”', t: 'Checks timing' },
            { icon: '❓', h: '“Is there anything stopping you from moving forward?”', t: 'Surfaces hidden objections' },
          ],
          say: 'A trial close is a question that tests how ready the customer is, without asking for the final decision. For example: “How does that sound so far?” “Would this fit how your team works?” “If we went ahead, when would you want to start?” And “Is there anything stopping you from moving forward?” Positive answers mean you can move to close. Hesitation reveals objections you still need to handle.'
        },
        {
          type: 'scene', setting: 'shop', title: 'Real-life scene: spotting the signal',
          rep: { name: 'Sharon (furniture store)' }, cust: { name: 'Mr. & Mrs. Mburu' },
          lines: [
            { who: 'cust', text: 'Would this sofa fit through a narrow door? Our flat is on the fourth floor.', action: 'think' },
            { who: 'rep', text: 'Great question! The legs and arms come off, so it fits easily. How does it feel when you sit on it?', action: 'nod' },
            { who: 'cust', text: 'Very comfortable. Do you deliver on Saturdays?', action: 'happy' },
            { who: 'rep', text: 'We do. Would this Saturday or next Saturday suit you better?', action: 'sign' },
            { who: 'cust', text: 'This Saturday, please!', action: 'shake-hands' },
          ],
          say: 'In this furniture store, the Mburus ask whether the sofa fits through a narrow door. That is a buying signal: they are imagining it in their flat. Sharon answers, then uses a trial close: how does it feel? Next comes another signal: do you deliver on Saturdays? Sharon recognises they are ready, and asks a simple choice question: this Saturday or next? The sale closes naturally.'
        },
        {
          type: 'summary', title: 'Key takeaways',
          items: ['Buying signals show the customer imagining ownership', 'Watch body language as well as words', 'Trial closes test readiness safely', 'Hesitation reveals hidden objections'],
          say: 'To summarise: buying signals show the customer imagining ownership. Watch body language as well as words. Use trial closes to test readiness safely, and treat any hesitation as a hidden objection to explore. Now the quiz.'
        },
      ],
      quiz: [
        { q: 'Which is a verbal buying signal?', options: ['“I am just looking.”', '“How soon could you deliver?”', '“I am not interested.”', '“Your price is high.”'], answer: 1, explain: 'Asking about delivery shows they are imagining ownership.' },
        { q: 'What is a trial close?', options: ['A final contract signature', 'A question that tests readiness without asking for the final decision', 'A free trial product', 'Closing the shop early'], answer: 1, explain: 'Trial closes test the temperature before the final close.' },
        { q: 'Which is a non-verbal buying signal?', options: ['Crossing arms and looking away', 'Leaning forward and handling the product again', 'Checking the time repeatedly', 'Walking towards the exit'], answer: 1, explain: 'Engagement with the product and open body language signal interest.' },
        { q: 'If a trial close gets a hesitant answer, you should…', options: ['Push harder for the order', 'Explore the hidden concern', 'End the meeting', 'Offer a big discount'], answer: 1, explain: 'Hesitation means there is an unresolved objection.' },
        { q: 'Which question did Sharon use to close?', options: ['“Do you want it or not?”', '“Would this Saturday or next Saturday suit you better?”', '“Shall I give you a discount?”', '“Will you think about it?”'], answer: 1, explain: 'A simple choice between two positive options makes deciding easy.' },
      ],
    },
    {
      id: 'm7u2',
      title: 'Closing Techniques',
      slides: [
        {
          type: 'title', icon: '🔑', title: 'Closing Techniques',
          text: 'Closing is simply asking for a decision, confidently and ethically.',
          say: 'Closing is not a trick. It is simply asking for a decision, confidently and ethically, once you have created value. Many sales are lost because the seller never asks. In this unit, you will learn five reliable closing techniques.'
        },
        {
          type: 'cards', title: 'Five ethical closing techniques',
          items: [
            { icon: '🙋', h: 'Direct close', t: '“Shall we go ahead?”' },
            { icon: '🔀', h: 'Alternative close', t: '“Monday or Wednesday delivery?”' },
            { icon: '📋', h: 'Summary close', t: 'Recap needs and benefits, then ask' },
            { icon: '🪜', h: 'Next-step close', t: '“Shall we book the site survey?”' },
            { icon: '🧪', h: 'Trial / pilot close', t: '“Start with one branch for a month?”' },
          ],
          say: 'Here are five ethical closes. The direct close: simply ask, “Shall we go ahead?” The alternative close offers two positive choices, like Monday or Wednesday delivery. The summary close recaps the customer’s needs and the agreed benefits, then asks for the decision. The next-step close asks for the next commitment in a longer sale, such as booking a site survey. And the trial or pilot close reduces risk: start with one branch for a month.'
        },
        {
          type: 'compare', title: 'Ethical closing versus pressure tactics',
          left: { h: 'Avoid', items: ['Fake deadlines and false scarcity', 'Guilt: “I will lose my job if…”', 'Rushing before needs are clear', 'Hiding terms in small print'] },
          right: { h: 'Do', items: ['Ask after value is established', 'Be clear about price and terms', 'Respect a no and keep the door open', 'Stay silent after you ask'] },
          say: 'Closing must stay ethical. Avoid fake deadlines and false scarcity, guilt tactics like “I will lose my job if you do not buy,” rushing before needs are clear, and hiding terms in small print. Instead: ask once value is established, be clear about price and terms, respect a no while keeping the door open, and stay silent after you ask. That silence gives the customer space to decide.'
        },
        {
          type: 'scene', setting: 'office', title: 'Real-life scene: the summary close',
          rep: { name: 'Caroline (fleet tracking)' }, cust: { name: 'Mr. Barasa (transport company)' },
          lines: [
            { who: 'rep', text: 'So, you wanted to cut fuel theft, know where your 20 lorries are, and reduce late deliveries. Our tracking does all three.', action: 'chart' },
            { who: 'cust', text: 'Yes, that covers it.', action: 'nod' },
            { who: 'rep', text: 'Shall we start installation on Monday with the first ten lorries?', action: 'point' },
            { who: 'cust', text: '…Yes, let us do it.', action: 'think' },
            { who: 'rep', text: 'Excellent. I will send the agreement this afternoon.', action: 'sign' },
          ],
          say: 'Watch Caroline use the summary close. She recaps Mr. Barasa’s three needs: cutting fuel theft, tracking twenty lorries, and reducing late deliveries. He confirms. Then she asks a clear question: shall we start installation on Monday with the first ten lorries? And then she stays silent. After a short pause, he agrees. Caroline confirms the next step immediately.'
        },
        {
          type: 'summary', title: 'Key takeaways',
          items: ['If you do not ask, you do not get', 'Direct, alternative, summary, next-step, pilot', 'Never use pressure or false urgency', 'Ask, then stay silent'],
          say: 'To summarise: if you do not ask, you do not get. Use the direct, alternative, summary, next-step or pilot close. Never use pressure or false urgency. And after you ask, stay silent. Time for the quiz.'
        },
      ],
      quiz: [
        { q: '“Would you prefer delivery on Monday or Wednesday?” is which close?', options: ['Direct close', 'Alternative close', 'Summary close', 'Pilot close'], answer: 1, explain: 'It offers two positive choices.' },
        { q: 'What should you do immediately after asking a closing question?', options: ['Keep talking about features', 'Stay silent and let the customer respond', 'Offer a discount', 'Ask another question quickly'], answer: 1, explain: 'Silence gives the customer space to decide.' },
        { q: 'Which is an unethical closing tactic?', options: ['Summarising agreed benefits', 'Inventing a fake deadline', 'Offering a pilot', 'Asking directly'], answer: 1, explain: 'False urgency is manipulation.' },
        { q: 'In a long B2B sale, “Shall we book the site survey?” is an example of…', options: ['Next-step close', 'Alternative close', 'Guilt close', 'Price close'], answer: 0, explain: 'It secures the next commitment in a multi-step sale.' },
        { q: 'Caroline’s summary close began by…', options: ['Stating the price', 'Recapping the customer’s three needs', 'Mentioning competitors', 'Asking for a referral'], answer: 1, explain: 'A summary close recaps needs and benefits before asking.' },
      ],
    },
    {
      id: 'm7u3',
      title: 'Win-Win Negotiation',
      slides: [
        {
          type: 'title', icon: '⚖️', title: 'Win-Win Negotiation',
          text: 'Trade, do not give. Aim for agreements both sides are proud of.',
          say: 'Negotiation often happens just before or after the close. The goal is not to beat the customer, but to reach an agreement that both sides are happy with. In this unit, you will learn the essentials of win-win negotiation.'
        },
        {
          type: 'cards', title: 'Prepare before you negotiate',
          items: [
            { icon: '🎯', h: 'Target', t: 'Your ideal realistic outcome' },
            { icon: '🧱', h: 'Walk-away point', t: 'The minimum you can accept' },
            { icon: '🔄', h: 'Tradeables', t: 'Things you can give that cost you little' },
            { icon: '🚪', h: 'BATNA', t: 'Best alternative if there is no deal' },
          ],
          say: 'Preparation is everything. Know your target, the ideal but realistic outcome. Know your walk-away point, the minimum you can accept. List your tradeables: things you can offer that are valuable to the customer but cost you little, such as training, faster delivery or longer payment terms. And know your BATNA, your best alternative to a negotiated agreement. A strong BATNA gives you confidence.'
        },
        {
          type: 'process', title: 'The golden rule: “If you…, then we…”',
          steps: [
            { h: 'Listen to the ask', t: '“Can you lower the price?”' },
            { h: 'Explore the reason', t: '“What is driving that?”' },
            { h: 'Trade conditionally', t: '“If you sign for 2 years, then we can…”' },
            { h: 'Confirm & record', t: 'Summarise and put it in writing' },
          ],
          say: 'The golden rule of negotiation is: never give, always trade. When the customer asks for a lower price, first listen, then explore the reason: what is driving that? Then trade conditionally: “If you sign for two years, then we can reduce the monthly fee.” Finally, confirm and record the agreement in writing. Every concession should get something in return, or your price loses credibility.'
        },
        {
          type: 'scene', setting: 'cafe', title: 'Real-life scene: trading, not giving',
          rep: { name: 'Irene (catering services)' }, cust: { name: 'Mr. Ndegwa (events manager)' },
          lines: [
            { who: 'cust', text: 'Your quote is good, but I need 10% off.', action: 'money' },
            { who: 'rep', text: 'I understand. Can I ask what is driving the 10%?', action: 'nod' },
            { who: 'cust', text: 'The client cut our budget for this event.', action: 'think' },
            { who: 'rep', text: 'If you book us for all four of your quarterly events, then we can offer 10% across the package.', action: 'point' },
            { who: 'cust', text: 'Four events? That works. Deal.', action: 'shake-hands' },
          ],
          say: 'In this café meeting, Mr. Ndegwa asks for ten percent off. Irene does not simply agree. She explores the reason: his client cut the budget. Then she trades conditionally: if he books all four quarterly events, then she can offer ten percent across the package. He gets his discount, and she gains guaranteed business for the year. That is win-win.'
        },
        {
          type: 'summary', title: 'Key takeaways',
          items: ['Know your target, walk-away and BATNA', 'List low-cost, high-value tradeables', 'Never give; trade with “If you…, then we…”', 'Confirm agreements in writing'],
          say: 'To summarise: know your target, your walk-away point and your BATNA. List low-cost, high-value tradeables. Never give, always trade, using “If you, then we.” And confirm every agreement in writing. Take the quiz, then the closing simulation.'
        },
      ],
      quiz: [
        { q: 'What is the golden rule of negotiation taught here?', options: ['Always give the customer what they ask', 'Never give; always trade', 'Never discuss price', 'Always walk away'], answer: 1, explain: 'Each concession should be traded for something of value.' },
        { q: 'What does BATNA mean?', options: ['Best Alternative To a Negotiated Agreement', 'Basic Agreement To New Accounts', 'Budget And Timeline Negotiation Approach', 'Buyer Approval Then New Action'], answer: 0, explain: 'BATNA is your best option if no deal is reached.' },
        { q: 'A good tradeable is something that…', options: ['Costs you a lot and the customer values little', 'Costs you little and the customer values highly', 'Nobody wants', 'Lowers the price permanently'], answer: 1, explain: 'Low-cost, high-value tradeables create win-win agreements.' },
        { q: 'Which is a conditional trade?', options: ['“Okay, 10% off.”', '“If you sign for two years, then we can reduce the fee.”', '“Prices are fixed.”', '“Take it or leave it.”'], answer: 1, explain: 'The “if you…, then we…” structure trades value for value.' },
        { q: 'What did Irene gain in exchange for the 10% discount?', options: ['Nothing', 'Bookings for all four quarterly events', 'A free meal', 'A shorter contract'], answer: 1, explain: 'She traded the discount for guaranteed annual business.' },
      ],
    },
  ],
  simulation: {
    title: 'Close and negotiate the deal',
    customer: { name: 'Ms. Wairimu', role: 'owner of a chain of three pharmacies', emoji: '👩🏾‍⚕️' },
    brief: 'You sell a pharmacy management system (KES 12,000/month per branch). Discovery and demo went well. Spot the signals, close and negotiate win-win.',
    start: 'n1',
    nodes: {
      n1: { say: 'This looks good. How long would it take to set up in all three branches?', choices: [
        { text: 'About two weeks. That sounds like you can see it working for you. If we went ahead, which branch would you want to start with?', score: 2, feedback: 'You spotted the buying signal and used a smooth trial close.', next: 'n2' },
        { text: 'Two weeks. Anyway, let me show you a few more features.', score: 0, feedback: 'You missed a clear buying signal. More features can create doubt.', next: 'n2b' },
        { text: 'Sign now and I will start tomorrow!', score: 0, feedback: 'Too pushy. Test readiness with a trial close first.', next: 'n2b' },
      ] },
      n2b: { say: 'Hmm. Let me think about whether we really need all this.', choices: [
        { text: 'Of course. Earlier you said expired stock costs about KES 60,000 a month. Is there anything that is making you unsure?', score: 2, feedback: 'Good recovery: you re-anchored value and explored hesitation.', next: 'n2' },
        { text: 'Okay, call me when you are ready.', score: 0, feedback: 'Giving up without exploring loses the sale.', next: 'end_lost' },
      ] },
      n2: { say: 'Probably Westlands, our busiest branch. But KES 36,000 a month for three branches is a lot.', choices: [
        { text: 'I understand. What figure did you have in mind, and what is driving that?', score: 2, feedback: 'Great. You explored before conceding anything.', next: 'n3' },
        { text: 'Okay, I will give you 25% off.', score: 0, feedback: 'Giving without trading. You have devalued your product.', next: 'n3_weak' },
      ] },
      n3_weak: { say: 'Only 25%? Your competitor offered 30%.', choices: [
        { text: 'Let me step back. If you commit to a 12-month contract for all three branches, then we can include staff training and a 10% reduction.', score: 1, feedback: 'Good recovery to conditional trading, but the early discount hurt your position.', next: 'end_partial' },
        { text: 'Fine, 35%.', score: 0, feedback: 'Discount spiral. Margin and credibility gone.', next: 'end_lost' },
      ] },
      n3: { say: 'Cash flow. I would like to pay less in the first months while staff learn the system.', choices: [
        { text: 'That makes sense. If you sign a 12-month agreement for all three branches, then we can start with Westlands only for the first month at no extra cost and include training. Would that work?', score: 2, feedback: 'Superb: a conditional trade that solves her real concern (cash flow) without cutting price.', next: 'n4' },
        { text: 'Sorry, prices are fixed.', score: 0, feedback: 'Rigid. You missed a creative, win-win solution.', next: 'end_partial' },
      ] },
      n4: { say: 'That helps with cash flow. Yes, I think we can do that.', choices: [
        { text: 'Excellent! To confirm: a 12-month agreement for three branches, Westlands first, training included. Shall I send the agreement today for your review?', score: 2, feedback: 'Perfect summary and written confirmation. Professional close.', next: 'end_win' },
        { text: 'Great, see you!', score: 0, feedback: 'Always confirm terms and the next step in writing.', next: 'end_partial' },
      ] },
      end_win: { end: true, outcome: 'win', say: 'Yes, send it today and we will sign this week.', debrief: 'You spotted buying signals, used trial closes, explored the real concern and traded value for commitment. A true win-win.' },
      end_partial: { end: true, outcome: 'partial', say: 'Let me review my options and get back to you.', debrief: 'Explore before conceding, trade conditionally, and confirm agreements clearly.' },
      end_lost: { end: true, outcome: 'lost', say: 'I think I will go with the other provider.', debrief: 'Missed signals and uncontrolled discounting lose deals and margin.' },
    },
  },
});
