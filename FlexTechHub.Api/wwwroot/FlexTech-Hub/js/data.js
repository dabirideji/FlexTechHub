/* Sample catalogue. Every price, rate and fee here is a placeholder: replace with the real ones before launch. */
window.Flex = window.Flex || {};

Flex.data = {
  networks: [
    { id: 'mtn', name: 'MTN', prefixes: ['0703', '0706', '0803', '0806', '0810', '0813', '0814', '0816', '0903', '0906', '0913', '0916'] },
    { id: 'airtel', name: 'Airtel', prefixes: ['0701', '0708', '0802', '0808', '0812', '0901', '0902', '0904', '0907', '0912'] },
    { id: 'glo', name: 'Glo', prefixes: ['0705', '0805', '0807', '0811', '0815', '0905', '0915'] },
    { id: '9mobile', name: '9mobile', prefixes: ['0809', '0817', '0818', '0908', '0909'] },
  ],

  dataPlans: {
    mtn: [
      { id: 'm1', size: '500MB', days: 7, price: 200 }, { id: 'm2', size: '1GB', days: 30, price: 290 },
      { id: 'm3', size: '1.5GB', days: 30, price: 435 }, { id: 'm4', size: '2GB', days: 30, price: 580 },
      { id: 'm5', size: '3GB', days: 30, price: 870 }, { id: 'm6', size: '5GB', days: 30, price: 1450 },
      { id: 'm7', size: '10GB', days: 30, price: 2900 }, { id: 'm8', size: '20GB', days: 30, price: 5600 },
    ],
    airtel: [
      { id: 'a1', size: '300MB', days: 7, price: 150 }, { id: 'a2', size: '1GB', days: 30, price: 300 },
      { id: 'a3', size: '2GB', days: 30, price: 600 }, { id: 'a4', size: '5GB', days: 30, price: 1500 },
      { id: 'a5', size: '10GB', days: 30, price: 3000 }, { id: 'a6', size: '15GB', days: 30, price: 4400 },
    ],
    glo: [
      { id: 'g1', size: '200MB', days: 14, price: 90 }, { id: 'g2', size: '1GB', days: 30, price: 280 },
      { id: 'g3', size: '2GB', days: 30, price: 560 }, { id: 'g4', size: '3GB', days: 30, price: 840 },
      { id: 'g5', size: '5GB', days: 30, price: 1400 }, { id: 'g6', size: '10GB', days: 30, price: 2800 },
    ],
    '9mobile': [
      { id: 'n1', size: '500MB', days: 30, price: 120 }, { id: 'n2', size: '1GB', days: 30, price: 240 },
      { id: 'n3', size: '2GB', days: 30, price: 480 }, { id: 'n4', size: '5GB', days: 30, price: 1200 },
      { id: 'n5', size: '10GB', days: 30, price: 2400 },
    ],
  },

  cable: [
    { id: 'dstv', name: 'DStv', packages: [
      { id: 'd1', name: 'Padi', price: 4400 }, { id: 'd2', name: 'Yanga', price: 6000 }, { id: 'd3', name: 'Confam', price: 11000 },
      { id: 'd4', name: 'Compact', price: 19000 }, { id: 'd5', name: 'Compact Plus', price: 30000 }, { id: 'd6', name: 'Premium', price: 44500 } ] },
    { id: 'gotv', name: 'GOtv', packages: [
      { id: 'o1', name: 'Smallie', price: 1900 }, { id: 'o2', name: 'Jinja', price: 3900 }, { id: 'o3', name: 'Jolli', price: 5800 },
      { id: 'o4', name: 'Max', price: 8500 }, { id: 'o5', name: 'Supa', price: 11400 } ] },
    { id: 'startimes', name: 'StarTimes', packages: [
      { id: 's1', name: 'Nova', price: 2100 }, { id: 's2', name: 'Basic', price: 4000 }, { id: 's3', name: 'Classic', price: 6000 },
      { id: 's4', name: 'Super', price: 9800 } ] },
  ],

  discos: ['Ikeja Electric', 'Eko Electric', 'Abuja Electric', 'Ibadan Electric', 'Enugu Electric', 'Port Harcourt Electric',
    'Benin Electric', 'Kaduna Electric', 'Kano Electric', 'Jos Electric', 'Aba Power', 'Yola Electric'],

  examPins: [
    { id: 'waec', name: 'WAEC result checker', price: 3900, note: 'One PIN, up to five result checks' },
    { id: 'neco', name: 'NECO result token', price: 1400, note: 'One token per result check' },
    { id: 'jamb', name: 'JAMB UTME profile PIN', price: 7700, note: 'You need your JAMB profile code' },
    { id: 'nabteb', name: 'NABTEB result checker', price: 1150, note: 'One PIN, up to five result checks' },
  ],

  bookmakers: ['Bet9ja', 'BetKing', 'SportyBet', '1xBet', 'NairaBet', 'MSport'],

  services: [
    { id: 'airtime', name: 'Airtime', icon: 'phone', blurb: 'Any network, from ₦50', unit: 'percent' },
    { id: 'data', name: 'Data bundles', icon: 'wifi', blurb: 'Plans from ₦90', unit: 'percent' },
    { id: 'electricity', name: 'Electricity', icon: 'zap', blurb: 'Prepaid tokens and postpaid bills', unit: 'percent' },
    { id: 'cable', name: 'Cable TV', icon: 'tv', blurb: 'DStv, GOtv and StarTimes', unit: 'percent' },
    { id: 'exam-pins', name: 'Exam PINs', icon: 'ticket', blurb: 'WAEC, NECO, JAMB, NABTEB', unit: 'percent' },
    { id: 'print-cards', name: 'Recharge cards', icon: 'printer', blurb: 'Print airtime PINs to sell', unit: 'percent' },
    { id: 'betting', name: 'Betting wallet', icon: 'target', blurb: 'Fund your account by user ID', unit: 'percent' },
    { id: 'learning', name: 'Courses', icon: 'graduation-cap', blurb: 'Pay from the same wallet', unit: 'none' },
  ],

  // discount: percent off each service. referral: percent of a referred member's upgrade fee.
  tiers: [
    { id: 'starter', name: 'Starter', fee: 0, referral: 10, summary: 'For your own line and bills', discount: { airtime: 1, data: 0, electricity: 0, cable: 0, 'exam-pins': 0, 'print-cards': 1, betting: 0 } },
    { id: 'plus', name: 'Plus', fee: 1500, referral: 15, summary: 'For a household or small office', discount: { airtime: 2, data: 1, electricity: 0.3, cable: 0.5, 'exam-pins': 0.5, 'print-cards': 2, betting: 0.2 } },
    { id: 'reseller', name: 'Reseller', fee: 5000, referral: 20, summary: 'For shops that sell every day', discount: { airtime: 3, data: 3, electricity: 0.6, cable: 1, 'exam-pins': 1, 'print-cards': 3, betting: 0.4 } },
    { id: 'partner', name: 'Partner', fee: 12000, referral: 25, summary: 'For agents running their own network', discount: { airtime: 3.5, data: 5, electricity: 1, cable: 1.5, 'exam-pins': 2, 'print-cards': 3.5, betting: 0.5 } },
  ],

  categories: { cloud: { name: 'Cloud and security', color: '#1c1930' }, data: { name: 'Data', color: '#0c4f52' }, software: { name: 'Software', color: '#3b2c8f' }, business: { name: 'Business', color: '#6d3200' }, creator: { name: 'Creator', color: '#861d4c' } },

  instructors: [
    { name: 'Dabiri Uthman', role: 'Lead instructor and web developer', color: '#3b2c8f', covers: ['software', 'creator'] },
    { name: 'Faisal Ali-Adebambo', role: 'Backend developer and instructor', color: '#1c1930', covers: ['cloud', 'data'] },
    { name: 'Efe Egbon', role: 'UI/UX designer and instructor', color: '#861d4c', covers: ['business'] },
  ],
};
