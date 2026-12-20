/* The whole backend, pretended. Every page talks to Flex.api and nothing else.
   State lives in localStorage so journeys connect: a purchase lowers the balance, prints a receipt and lands in history.
   To go live, replace each method body with a fetch() to the .NET API; the pages do not change. */
(function () {
  const KEY = 'flextechhub.demo.v1';
  const HOUR = 3600000;

  class ApiError extends Error {
    constructor(code, message) { super(message); this.code = code; }
  }
  Flex.ApiError = ApiError;

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const pause = () => wait(260 + Math.random() * 320);
  const digits = (count) => Array.from({ length: count }, () => Math.floor(Math.random() * 10)).join('');
  const iso = (hoursAgo) => new Date(Date.now() - hoursAgo * HOUR).toISOString();
  const reference = (date) => `FTH-${date.slice(2, 10).replace(/-/g, '')}-${digits(6)}`;
  const group = (value, size) => value.replace(new RegExp(`(\\d{${size}})(?=\\d)`, 'g'), '$1 ');
  const testKey = () => `fth_test_${digits(6)}a7c${digits(6)}`;

  /* ----- Seed ----- */
  function seed() {
    const tx = (hoursAgo, service, title, detail, amount, extra) => ({
      ref: reference(iso(hoursAgo)), date: iso(hoursAgo), service, title, detail, amount,
      saved: 0, direction: 'out', status: 'success', rows: [], ...extra,
    });
    return {
      signedIn: false,
      user: { id: 'u1', firstName: 'Tomiwa', lastName: 'Bello', email: 'demo@flextechhub.com', phone: '08030001234', tier: 'plus', joined: iso(24 * 210), code: 'TOMIWA24' },
      pin: Flex.config.demoPin,
      balance: 24850.5,
      commission: 3225,
      transactions: [
        tx(3, 'data', 'MTN 5GB data', '0803 000 1234', 1435.5, { saved: 14.5, rows: [['Network', 'MTN'], ['Plan', '5GB, 30 days'], ['Phone', '0803 000 1234']] }),
        tx(20, 'fund', 'Wallet top-up', 'Bank transfer', 15000, { direction: 'in', rows: [['Method', 'Bank transfer']] }),
        tx(27, 'electricity', 'Ikeja Electric token', 'Meter 4501 2288 903', 4985, { saved: 15, pins: [{ label: 'Token', value: '4821 0937 5516 2048 7731' }], rows: [['Provider', 'Ikeja Electric'], ['Meter', '45012288903'], ['Units', '23.9 kWh']] }),
        tx(52, 'airtime', 'Airtel airtime', '0802 000 4417', 980, { saved: 20, rows: [['Network', 'Airtel'], ['Phone', '0802 000 4417']] }),
        tx(75, 'airtime', 'Glo airtime', '0805 000 9921', 490, { status: 'refunded', saved: 10, rows: [['Network', 'Glo'], ['Phone', '0805 000 9921'], ['Reason', 'Network did not respond. Wallet refunded.']] }),
        tx(98, 'cable', 'GOtv Jolli', 'Card 7023441806', 5771, { saved: 29, rows: [['Provider', 'GOtv'], ['Package', 'Jolli, 1 month'], ['Card number', '7023441806']] }),
        tx(146, 'learning', 'SQL Course for Beginners', 'Course enrolment', 8000, { rows: [['Course', 'SQL Course for Beginners']] }),
        tx(170, 'commission', 'Commission withdrawal', 'To wallet', 2000, { direction: 'in', rows: [['From', 'Commission balance'], ['To', 'Wallet']] }),
        tx(220, 'exam-pins', 'WAEC result checker', '1 PIN', 3880.5, { saved: 19.5, pins: [{ label: 'PIN', value: '5520 1984 7736' }], rows: [['Product', 'WAEC result checker'], ['Quantity', '1']] }),
        tx(290, 'transfer', 'Transfer to Kelechi Obi', '0816 000 5530', 2500, { rows: [['To', 'Kelechi Obi'], ['Phone', '0816 000 5530'], ['Note', 'Lunch']] }),
        tx(340, 'fund', 'Wallet top-up', 'USSD', 20000, { direction: 'in', rows: [['Method', 'USSD']] }),
      ],
      beneficiaries: [
        { id: 'b1', name: 'My line', service: 'airtime', value: '08030001234' },
        { id: 'b2', name: 'Mum', service: 'airtime', value: '08020004417' },
        { id: 'b3', name: 'Home meter', service: 'electricity', value: '45012288903', provider: 'Ikeja Electric' },
        { id: 'b4', name: 'Parlour GOtv', service: 'cable', value: '7023441806', provider: 'gotv' },
      ],
      referrals: [
        { name: 'Bisi A.', joined: iso(24 * 64), tier: 'reseller', earned: 750 },
        { name: 'Kelechi O.', joined: iso(24 * 41), tier: 'partner', earned: 1800 },
        { name: 'Musa I.', joined: iso(24 * 22), tier: 'plus', earned: 225 },
        { name: 'Funke D.', joined: iso(24 * 9), tier: 'starter', earned: 0 },
      ],
      courses: [{ id: 'sql-for-beginners', enrolled: iso(146), done: [0, 1, 2] }],
      notifications: [
        { id: 'n1', title: 'Your MTN 5GB data is active', date: iso(3), read: false },
        { id: 'n2', title: 'Glo airtime failed. We refunded ₦490 to your wallet.', date: iso(75), read: false },
        { id: 'n3', title: 'Musa I. upgraded to Plus. You earned ₦225.', date: iso(170), read: true },
      ],
      tickets: [{ id: 'T-2041', subject: 'Glo airtime did not arrive', status: 'Solved', date: iso(74), reply: 'The network timed out, so we reversed the charge to your wallet.' }],
      apiKey: testKey(),
      webhook: '',
      alerts: { receipts: true, lowBalance: true, offers: false },
      users: [
        { id: '1', role: 'ADMIN', firstName: 'Dabiri', lastName: 'Uthman', email: 'dabiri@example.com', phone: '08140000001' },
        { id: '2', role: 'TEACHER', firstName: 'Faisal', lastName: 'Ali-Adebambo', email: 'faisal@example.com', phone: '08140000002' },
        { id: '3', role: 'TEACHER', firstName: 'Efe', lastName: 'Egbon', email: 'efe@example.com', phone: '08140000003' },
        { id: '4', role: 'STUDENT', firstName: 'Bisi', lastName: 'Adeyemi', email: 'bisi@example.com', phone: '08030000004' },
        { id: '5', role: 'USER', firstName: 'Kelechi', lastName: 'Obi', email: 'kelechi@example.com', phone: '08160000005' },
        { id: '6', role: 'STUDENT', firstName: 'Musa', lastName: 'Ibrahim', email: 'musa@example.com', phone: '08090000006' },
      ],
    };
  }

  let state;
  const announce = () => document.dispatchEvent(new CustomEvent('flex:change'));
  function load() {
    try { state = JSON.parse(localStorage.getItem(KEY)) || seed(); } catch { state = seed(); }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode: state lasts for this page only */ }
    announce();
  }
  load();
  window.addEventListener('storage', (event) => { if (event.key === KEY) { load(); announce(); } });

  /* ----- Internals ----- */
  const tierOf = (id) => Flex.data.tiers.find((tier) => tier.id === id);
  const round = (value) => Math.round(value * 100) / 100;
  const clone = (value) => JSON.parse(JSON.stringify(value));
  const checkPin = (pin) => { if (String(pin) !== state.pin) throw new ApiError('WRONG_PIN', 'That PIN is not correct. Try again.'); };
  const notify = (title) => state.notifications.unshift({ id: `n${Date.now()}`, title, date: new Date().toISOString(), read: false });
  const checkFunds = (charge) => {
    if (charge > state.balance) throw new ApiError('LOW_BALANCE', `Your wallet has ${Flex.money(state.balance)}. Add ${Flex.money(charge - state.balance)} to finish this.`);
  };
  function record(entry) {
    const date = new Date().toISOString();
    const tx = { ref: reference(date), date, saved: 0, direction: 'out', status: 'success', rows: [], ...entry };
    state.transactions.unshift(tx);
    return tx;
  }

  function quote(service, amount) {
    const percent = tierOf(state.user.tier).discount[service] || 0;
    const saved = round(amount * percent / 100);
    return { amount, percent, saved, charge: round(amount - saved) };
  }

  /* All purchases come through here: PIN, balance, charge, deliver (or refund), receipt. */
  async function purchase(order, pin) {
    await pause();
    checkPin(pin);
    const price = quote(order.service, order.amount);
    checkFunds(price.charge);
    await wait(700);
    // Demo hook: a phone, meter or card number ending in 0000 shows the failed-and-refunded path.
    const failed = /0000$/.test(String(order.target || ''));
    const tx = record({
      service: order.service, title: order.title, detail: order.detail, amount: price.charge, saved: price.saved,
      rows: failed ? [...order.rows, ['Reason', 'Network did not respond. Wallet refunded.']] : order.rows,
      pins: failed ? undefined : order.pins, status: failed ? 'refunded' : 'success',
    });
    if (failed) {
      notify(`${order.title} failed. We refunded ${Flex.money(price.charge)} to your wallet.`);
    } else {
      state.balance = round(state.balance - price.charge);
      notify(`${order.title} is done`);
    }
    save();
    return clone(tx);
  }

  let courseCache;
  async function courses() {
    if (!courseCache) {
      const response = await fetch(`${Flex.base}Courses/courses.json`).catch(() => null);
      if (!response || !response.ok) throw new ApiError('NETWORK', 'We could not load the courses. Check your connection and try again.');
      courseCache = await response.json();
    }
    return courseCache;
  }

  /* ----- Public surface ----- */
  Flex.api = {
    /* Session */
    isSignedIn: () => state.signedIn,
    user: () => clone(state.user),
    tier: () => tierOf(state.user.tier),
    balance: () => state.balance,
    commission: () => state.commission,
    quote,
    async login({ id, password }) {
      await pause();
      if (!password || password.length < 6) throw new ApiError('BAD_LOGIN', 'That email and password do not match. Check them and try again.');
      if (/@/.test(id)) state.user.email = id.toLowerCase();
      state.signedIn = true;
      save();
    },
    async loginDemo() { await pause(); state = seed(); state.signedIn = true; save(); },
    // Passwords are never stored or sent anywhere, on purpose.
    async register({ firstName, lastName, email, phone }) {
      await pause();
      const nickname = firstName.replace(/[^a-z]/gi, '').slice(0, 6).toUpperCase() || 'FLEX';
      state = {
        ...seed(), signedIn: true, balance: 0, commission: 0,
        transactions: [], beneficiaries: [], referrals: [], courses: [], tickets: [], notifications: [],
        user: { id: `u${Date.now()}`, firstName, lastName, email: email.toLowerCase(), phone: Flex.cleanPhone(phone), tier: 'starter', joined: new Date().toISOString(), code: `${nickname}${digits(2)}` },
      };
      notify('Welcome to FlexTechHub. Add money to get started.');
      save();
    },
    logout() { state.signedIn = false; save(); },
    async updateProfile(changes) { await pause(); Object.assign(state.user, changes); save(); },
    async changePin(current, next) { await pause(); checkPin(current); state.pin = next; save(); },
    async requestReset() { await pause(); },

    /* Buying */
    airtimeLimits: { min: 50, max: 50000 },
    buyAirtime({ network, phone, amount, pin }) {
      const name = Flex.network(network).name;
      const pretty = Flex.prettyPhone(phone);
      return purchase({ service: 'airtime', title: `${name} airtime`, detail: pretty, target: phone, amount, rows: [['Network', name], ['Phone', pretty], ['Airtime value', Flex.money(amount)]] }, pin);
    },
    buyData({ network, phone, plan, pin }) {
      const name = Flex.network(network).name;
      const pretty = Flex.prettyPhone(phone);
      const item = Flex.data.dataPlans[network].find((entry) => entry.id === plan);
      return purchase({ service: 'data', title: `${name} ${item.size} data`, detail: pretty, target: phone, amount: item.price, rows: [['Network', name], ['Plan', `${item.size}, ${item.days} days`], ['Phone', pretty]] }, pin);
    },
    async lookupMeter(provider, number) {
      await pause();
      if (!/^\d{11,13}$/.test(number)) throw new ApiError('BAD_METER', 'Meter numbers have 11 to 13 digits. Check the number on your meter card.');
      return { name: `${state.user.lastName} ${state.user.firstName}`.toUpperCase() };
    },
    buyElectricity({ provider, meter, type, amount, customer, pin }) {
      const prepaid = type === 'prepaid';
      const rows = [['Provider', provider], ['Meter', meter], ['Customer', customer]];
      if (prepaid) rows.push(['Units', `${(amount / 209.5).toFixed(1)} kWh`]);
      return purchase({
        service: 'electricity', title: prepaid ? `${provider} token` : `${provider} bill`, detail: `Meter ${group(meter, 4)}`, target: meter, amount, rows,
        pins: prepaid ? [{ label: 'Token', value: group(digits(20), 4) }] : undefined,
      }, pin);
    },
    async lookupCard(number) {
      await pause();
      if (!/^\d{10,11}$/.test(number)) throw new ApiError('BAD_CARD', 'Smartcard and IUC numbers have 10 or 11 digits. Check the number on your decoder.');
      return { name: `${state.user.firstName} ${state.user.lastName}`.toUpperCase() };
    },
    buyCable({ provider, pack, card, customer, pin }) {
      const brand = Flex.data.cable.find((entry) => entry.id === provider);
      const item = brand.packages.find((entry) => entry.id === pack);
      return purchase({ service: 'cable', title: `${brand.name} ${item.name}`, detail: `Card ${card}`, target: card, amount: item.price, rows: [['Provider', brand.name], ['Package', `${item.name}, 1 month`], ['Card number', card], ['Customer', customer]] }, pin);
    },
    buyExamPins({ product, quantity, pin }) {
      const item = Flex.data.examPins.find((entry) => entry.id === product);
      const pins = Array.from({ length: quantity }, (_, i) => ({ label: quantity > 1 ? `PIN ${i + 1}` : 'PIN', value: group(digits(12), 4) }));
      return purchase({ service: 'exam-pins', title: item.name, detail: `${quantity} PIN${quantity > 1 ? 's' : ''}`, amount: item.price * quantity, pins, rows: [['Product', item.name], ['Quantity', String(quantity)]] }, pin);
    },
    printCards({ network, value, quantity, shop, pin }) {
      const name = Flex.network(network).name;
      const label = `${name} ${Flex.money(value)}`;
      const pins = Array.from({ length: quantity }, () => ({ label, value: group(digits(16), 4), serial: digits(11) }));
      return purchase({ service: 'print-cards', title: `${label} cards`, detail: `${quantity} cards`, amount: value * quantity, pins, rows: [['Network', name], ['Card value', Flex.money(value)], ['Quantity', String(quantity)], ['Printed for', shop || 'FlexTechHub']] }, pin);
    },
    fundBetting({ bookmaker, account, amount, pin }) {
      return purchase({ service: 'betting', title: `${bookmaker} wallet`, detail: `ID ${account}`, target: account, amount, rows: [['Bookmaker', bookmaker], ['User ID', account]] }, pin);
    },

    /* Wallet */
    async fund({ method, amount }) {
      await pause();
      await wait(600);
      state.balance = round(state.balance + amount);
      const tx = record({ service: 'fund', title: 'Wallet top-up', detail: method, amount, direction: 'in', rows: [['Method', method]] });
      notify(`${Flex.money(amount)} added to your wallet`);
      save();
      return clone(tx);
    },
    async lookupMember(phone) {
      await pause();
      if (!Flex.isPhone(phone)) throw new ApiError('BAD_PHONE', 'Enter an 11-digit phone number, like 0803 000 1234.');
      if (Flex.cleanPhone(phone) === state.user.phone) throw new ApiError('SELF', 'That is your own number. Enter another member\'s.');
      const names = ['Kelechi Obi', 'Bisi Adeyemi', 'Musa Ibrahim', 'Funke Daniels', 'Emeka Nwosu'];
      return { name: names[Number(Flex.cleanPhone(phone).slice(-1)) % names.length] };
    },
    async transfer({ phone, name, amount, note, pin }) {
      await pause();
      checkPin(pin);
      checkFunds(amount);
      await wait(500);
      state.balance = round(state.balance - amount);
      const rows = [['To', name], ['Phone', Flex.prettyPhone(phone)]];
      if (note) rows.push(['Note', note]);
      const tx = record({ service: 'transfer', title: `Transfer to ${name}`, detail: Flex.prettyPhone(phone), amount, rows });
      notify(`You sent ${Flex.money(amount)} to ${name}`);
      save();
      return clone(tx);
    },
    async withdrawCommission(amount) {
      await pause();
      if (amount > state.commission) throw new ApiError('LOW_COMMISSION', `You have ${Flex.money(state.commission)} in commission.`);
      state.commission = round(state.commission - amount);
      state.balance = round(state.balance + amount);
      const tx = record({ service: 'commission', title: 'Commission withdrawal', detail: 'To wallet', amount, direction: 'in', rows: [['From', 'Commission balance'], ['To', 'Wallet']] });
      save();
      return clone(tx);
    },
    upgradeCost: (tierId) => tierOf(tierId).fee - tierOf(state.user.tier).fee,
    async upgrade(tierId, pin) {
      await pause();
      checkPin(pin);
      const next = tierOf(tierId);
      const due = Flex.api.upgradeCost(tierId);
      checkFunds(due);
      await wait(500);
      state.balance = round(state.balance - due);
      state.user.tier = tierId;
      const tx = record({ service: 'upgrade', title: `${next.name} membership`, detail: 'One-time upgrade', amount: due, rows: [['Plan', next.name], ['Referral share', `${next.referral}%`]] });
      notify(`You are now on ${next.name}`);
      save();
      return clone(tx);
    },

    /* History and people */
    transactions: () => clone(state.transactions),
    transaction: (ref) => clone(state.transactions.find((tx) => tx.ref === ref) || null),
    beneficiaries: (service) => clone(state.beneficiaries.filter((item) => !service || item.service === service)),
    async addBeneficiary(item) { await pause(); state.beneficiaries.unshift({ id: `b${Date.now()}`, ...item }); save(); },
    async removeBeneficiary(id) { await pause(); state.beneficiaries = state.beneficiaries.filter((item) => item.id !== id); save(); },
    referrals: () => clone(state.referrals),
    notifications: () => clone(state.notifications),
    readNotifications() { state.notifications.forEach((item) => { item.read = true; }); save(); },
    tickets: () => clone(state.tickets),
    async addTicket({ subject }) {
      await pause();
      const ticket = { id: `T-${digits(4)}`, subject, status: 'Open', date: new Date().toISOString() };
      state.tickets.unshift(ticket);
      save();
      return clone(ticket);
    },
    alerts: () => clone(state.alerts),
    setAlert(name, on) { state.alerts[name] = on; save(); },

    /* Developer */
    apiKey: () => state.apiKey,
    async rotateKey() { await pause(); state.apiKey = testKey(); save(); return state.apiKey; },
    webhook: () => state.webhook,
    async setWebhook(url) { await pause(); state.webhook = url; save(); },

    /* Learning */
    courses,
    async course(id) { return (await courses()).find((item) => item.id === id) || null; },
    enrolments: () => clone(state.courses),
    enrolment: (id) => clone(state.courses.find((item) => item.id === id) || null),
    async enrol(id, pin) {
      const course = await Flex.api.course(id);
      await pause();
      checkPin(pin);
      if (state.courses.some((item) => item.id === id)) throw new ApiError('ENROLLED', 'You are already enrolled in this course.');
      checkFunds(course.price);
      await wait(500);
      state.balance = round(state.balance - course.price);
      state.courses.unshift({ id, enrolled: new Date().toISOString(), done: [] });
      const tx = record({ service: 'learning', title: course.title, detail: 'Course enrolment', amount: course.price, rows: [['Course', course.title], ['Duration', course.duration]] });
      notify(`You are enrolled in ${course.title}`);
      save();
      return clone(tx);
    },
    toggleLesson(id, index) {
      const entry = state.courses.find((item) => item.id === id);
      entry.done = entry.done.includes(index) ? entry.done.filter((i) => i !== index) : [...entry.done, index];
      save();
      return clone(entry);
    },

    /* Admin users (stands in for /api/User/*) */
    async users() { await pause(); return clone(state.users); },
    async getUser(id) { await pause(); return clone(state.users.find((user) => user.id === id) || null); },
    async saveUser(user) {
      await pause();
      if (user.id) Object.assign(state.users.find((entry) => entry.id === user.id), user);
      else state.users.unshift({ ...user, id: String(Date.now()) });
      save();
    },
    async deleteUser(id) { await pause(); state.users = state.users.filter((user) => user.id !== id); save(); },

    /* Public forms */
    async contact() { await pause(); },
    async subscribe() { await pause(); },
    reset() { localStorage.removeItem(KEY); load(); announce(); },
  };
})();
