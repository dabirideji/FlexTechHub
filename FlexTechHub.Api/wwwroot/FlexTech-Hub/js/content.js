/* Words that appear on more than one page: FAQs and guides. Edit copy here. */
Flex.faqs = [
  { group: 'Payments', tags: ['home'], q: 'How fast does airtime or data arrive?', a: 'Usually within seconds of approving it. If a network is slow, the slip in your history shows the latest status.' },
  { group: 'Payments', tags: ['home'], q: 'What if a payment fails?', a: 'The charge goes back to your wallet and the receipt says why. You do not need to ask for it.' },
  { group: 'Payments', tags: [], q: 'Where do I find my electricity token again?', a: 'Open History, pick the payment and copy the token from the slip. It stays there.' },
  { group: 'Payments', tags: [], q: 'I sent airtime to the wrong number. Can I get it back?', a: 'No. Networks do not reverse delivered airtime or data, so check the number on the slip before you approve.' },
  { group: 'Wallet and account', tags: ['home'], q: 'How do I add money?', a: 'Send a bank transfer to the account number shown in your wallet, or dial the USSD code for your bank. The money shows up in your balance.' },
  { group: 'Wallet and account', tags: [], q: 'I forgot my PIN. What now?', a: 'Open Profile and security and set a new one. If you are signed out, reset your password first.' },
  { group: 'Wallet and account', tags: [], q: 'Will anyone from FlexTechHub ask for my PIN?', a: 'Never. Not by phone, email or chat. If someone does, end the conversation and tell us.' },
  { group: 'Refer and earn', tags: ['referral'], q: 'Do I have to pay to join?', a: 'No. Opening an account is free, and Starter members can refer people from day one.' },
  { group: 'Refer and earn', tags: ['referral'], q: 'When do I get paid?', a: 'As soon as someone you referred upgrades. The share lands in your commission balance right away.' },
  { group: 'Refer and earn', tags: ['referral'], q: 'How do I withdraw commission?', a: 'Open Refer and earn in your wallet, choose Withdraw, and enter an amount. It moves to your main balance, ready to spend.' },
  { group: 'Refer and earn', tags: ['referral'], q: 'What happens if I upgrade later?', a: 'You pay the difference between your plan and the new one. Every upgrade after that pays you at the new rate.' },
  { group: 'Courses', tags: ['home'], q: 'Can I pay for a course from my wallet?', a: 'Yes. Courses use the same balance and PIN as everything else, and show up under My courses straight away.' },
  { group: 'Courses', tags: [], q: 'Do I need experience?', a: 'Not for courses marked Beginner. Intermediate courses list what you should know first.' },
];

Flex.posts = [
  {
    id: 'check-balance-codes', date: '2026-12-08', topic: 'Data and airtime', title: 'The balance codes that work on every network',
    intro: 'Nigeria\'s networks now share one set of short codes, so you can stop remembering four.',
    body: `<p>MTN, Airtel, Glo and 9mobile use the same short codes for everyday tasks. Learn these four and they will work on whichever SIM is in your phone.</p>
      <table class="table"><thead><tr><th>To do this</th><th>Dial</th></tr></thead><tbody><tr><td>Check airtime balance</td><td class="mono strong">*310#</td></tr><tr><td>Load a recharge card</td><td class="mono strong">*311*PIN#</td></tr><tr><td>Buy a data plan</td><td class="mono strong">*312#</td></tr><tr><td>Check data balance</td><td class="mono strong">*323#</td></tr></tbody></table>
      <h2>Before you complain about missing data</h2><p>Dial <span class="mono">*323#</span> first. New data often sits beside an older plan, and phones keep using the old one until it ends.</p>
      <p>Still not there? Open the slip in your FlexTechHub history. If it says Refunded, the money is already back in your wallet and you can try again.</p>`,
  },
  {
    id: 'make-data-last', date: '2026-11-24', topic: 'Data and airtime', title: 'Five settings that make 5GB last longer',
    intro: 'Most data goes to things you did not ask for. These settings stop that.',
    body: `<ol><li><strong>Turn on data saver.</strong> On Android it is under Network and internet. On iPhone, look for Low Data Mode under your SIM.</li><li><strong>Stop videos playing by themselves.</strong> Instagram, X, Facebook and TikTok all have a data saving switch.</li><li><strong>Update apps on Wi-Fi only.</strong> One big update can use more than a week of chat.</li><li><strong>Lower video quality.</strong> 480p is clear on a phone and uses a fraction of what 1080p does.</li><li><strong>Back up photos on Wi-Fi only.</strong> Check both your photo app and WhatsApp.</li></ol>
      <h2>Then pick the right plan</h2><p>If you always run out early, a bigger monthly plan usually costs less per gigabyte than two small ones. Compare them on the <a href="rates.html">rates page</a>.</p>`,
  },
  {
    id: 'start-reselling', date: '2026-11-03', topic: 'Reselling', title: 'Selling airtime and data from your shop',
    intro: 'What you need, what you earn, and the mistakes that cost new sellers money.',
    body: `<p>Reselling works on small margins and many sales. The slip shows your discount on every order, so you can see what you keep before you approve.</p>
      <h2>Start small</h2><p>Put in what you expect to sell in two days, not a month. Keep that money apart from your shop float so you can tell whether it is working.</p>
      <h2>Work out when an upgrade pays</h2><p>Take the fee for the next plan and divide it by the extra discount. If Reseller costs you ₦3,500 more and saves an extra 2% on data, it pays for itself after ₦175,000 in data sales.</p>
      <h2>Avoid the two common losses</h2><ul><li>Read the number back to the customer before you approve. Delivered airtime cannot be reversed.</li><li>Take payment first. Credit to friends is how most sellers stop.</li></ul>`,
  },
  {
    id: 'first-tech-course', date: '2026-10-15', topic: 'Learning', title: 'Which tech course should you take first?',
    intro: 'Start from the work you want to do each day, not from the tool people are talking about.',
    body: `<p>Tools change. The kind of day each job gives you does not change much, so choose on that.</p>
      <table class="table"><thead><tr><th>If you enjoy</th><th>Start with</th></tr></thead><tbody><tr><td>Finding answers in numbers</td><td><a href="course-detail.html?id=sql-for-beginners">SQL for Beginners</a></td></tr><tr><td>Building things that run</td><td><a href="course-detail.html?id=python-for-beginners">Python for Beginners</a></td></tr><tr><td>Fixing what is broken</td><td><a href="course-detail.html?id=it-fundamentals">IT Fundamentals</a></td></tr><tr><td>Getting people to agree</td><td><a href="course-detail.html?id=business-analysis">Business Analysis</a></td></tr><tr><td>Telling stories on camera</td><td><a href="course-detail.html?id=youtube-videos">YouTube Videos</a></td></tr></tbody></table>
      <h2>Give it three weeks</h2><p>Set aside an hour on four days a week. If you still look forward to it after three weeks, keep going. If not, switch. You have lost very little.</p>`,
  },
];

Flex.faqItems = (items) => items.map((item) => `<details><summary>${item.q}${Flex.icon('chevron-down')}</summary><p>${item.a}</p></details>`).join('');

Flex.tierTable = function (dark) {
  const { tiers } = Flex.data;
  const cells = (pick) => tiers.map((tier) => `<td class="${tier.id === 'reseller' ? 'is-pick' : ''}">${pick(tier)}</td>`).join('');
  const row = (label, pick) => `<tr><th scope="row">${label}</th>${cells(pick)}</tr>`;
  const percent = (id) => (tier) => (tier.discount[id] ? `${tier.discount[id]}%` : 'No discount');
  return `<table class="tier-table ${dark ? '' : 'tier-light'}"><thead><tr><th><span class="sr-only">Feature</span></th>${tiers.map((tier) => `<th scope="col" class="${tier.id === 'reseller' ? 'is-pick' : ''}">${tier.name}</th>`).join('')}</tr></thead><tbody>
    ${row('One-time fee', (tier) => (tier.fee ? Flex.money(tier.fee) : 'Free'))}
    ${row('Your share when a referral upgrades', (tier) => `${tier.referral}%`)}
    ${row('Off data', percent('data'))}${row('Off airtime', percent('airtime'))}${row('Off electricity', percent('electricity'))}
    ${dark ? '' : row('Best for', (tier) => `<span style="font-weight:400;white-space:normal;display:block;min-width:130px">${tier.summary}</span>`)}</tbody></table>`;
};
