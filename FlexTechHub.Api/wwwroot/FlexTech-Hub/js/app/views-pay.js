/* Everything you can buy. One payPage() drives all seven services: a form, and a slip that fills in as you type. */
(function () {
  const { $, $$, esc, money, icon, api, data, views, rules } = Flex;

  /* cfg: { service, title, text, fields, read(form) -> { title, amount, rows }, rules(form), pay(values, pin), setup(form, refresh) } */
  function payPage(host, cfg) {
    const tier = api.tier();
    host.innerHTML = `${Flex.viewHead(cfg.title, cfg.text)}
      <div class="pay"><form class="card stack" novalidate>${cfg.fields}<button class="btn btn-primary" type="submit">Review and pay</button></form>
      <aside class="pay-side slip-shadow" aria-live="polite" aria-label="Your order"><div class="slip" data-slip></div></aside></div>`;
    const form = $('form', host);
    const slip = $('[data-slip]', host);
    const refresh = () => {
      const order = cfg.read(form);
      const price = api.quote(cfg.service, order.amount || 0);
      slip.innerHTML = `<span class="strong">${esc(order.title)}</span>
        <div class="slip-hero"><span class="amount">${money(price.charge)}</span><span class="muted" style="font-weight:500">${order.amount ? 'from your wallet' : 'Fill in the form to see the price'}</span></div>
        <hr class="slip-cut"><dl class="slip-rows">${order.rows.map(([label, value]) => `<div><dt>${label}</dt><dd class="${value ? '' : 'unset'}">${value ? esc(value) : 'Not set'}</dd></div>`).join('')}
        ${price.saved ? `<div><dt>${tier.name} discount, ${price.percent}%</dt><dd style="color:var(--good)">-${money(price.saved)}</dd></div>` : ''}
        ${order.amount ? `<div><dt>Wallet after</dt><dd>${price.charge > api.balance() ? 'Not enough money' : money(api.balance() - price.charge)}</dd></div>` : ''}</dl>`;
    };
    form.addEventListener('input', refresh);
    form.addEventListener('change', refresh);
    if (cfg.setup) cfg.setup(form, refresh);
    refresh();
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!Flex.validate(form, cfg.rules(form))) return;
      if (cfg.before && !(await cfg.before(form))) return;
      const order = cfg.read(form);
      const price = api.quote(cfg.service, order.amount);
      const tx = await Flex.askPin({ title: 'Approve payment', summary: order.title, amount: price.charge, action: `Pay ${money(price.charge)}`, run: (pin) => cfg.pay(form, pin) });
      if (!tx) return;
      Flex.showReceipt(tx, tx.status === 'success' && cfg.saveable?.(form) ? `<button class="btn btn-line" type="button" data-save-number>${icon('bookmark')}Save number</button>` : '');
      $('[data-save-number]')?.addEventListener('click', (click) => saveNumber(cfg.saveable(form), click.currentTarget));
      refresh();
    });
    return { form, refresh };
  }

  function saveNumber(item, button) {
    button.closest('dialog').close();
    Flex.dialog({
      title: 'Save this number',
      body: `<form class="stack" novalidate><div class="field"><label for="save-name">Name</label><input class="input" id="save-name" name="name" placeholder="Mum, Shop, Home meter"><span class="error" id="save-name-error"></span></div><button class="btn btn-primary" type="submit">Save</button></form>`,
      onOpen: (node, close) => {
        const form = $('form', node);
        form.addEventListener('submit', async (event) => {
          event.preventDefault();
          if (!Flex.validate(form, { name: rules.required('a name') })) return;
          await Flex.busy($('button', form), 'Saving', () => api.addBeneficiary({ ...item, name: form.elements.name.value.trim() }));
          close();
          Flex.toast('Saved. You will see it next time you pay.', 'good');
        });
      },
    });
  }

  /* ----- Field builders ----- */
  const error = (id) => `<span class="error" id="${id}-error"></span>`;
  const savedChips = (service) => {
    const items = api.beneficiaries(service);
    return items.length ? `<div class="chips" aria-label="Saved numbers">${items.map((item) => `<button class="chip" type="button" data-fill="${esc(item.value)}" data-provider="${esc(item.provider || '')}">${icon('bookmark', 'icon-sm')}${esc(item.name)}</button>`).join('')}</div>` : '';
  };
  const phoneField = () => `<div class="field"><label for="phone">Phone number</label>${savedChips('airtime')}<input class="input" id="phone" name="phone" type="tel" inputmode="numeric" autocomplete="off" placeholder="0803 000 1234">${error('phone')}</div>`;
  const networkField = () => `<fieldset class="choices choices-nets"><legend>Network</legend>${data.networks.map((network) => `<label class="choice"><input type="radio" name="network" value="${network.id}"><span><span class="net-dot net-${network.id}"></span>${network.name}</span></label>`).join('')}<span class="error" data-network-error style="width:100%"></span></fieldset>`;
  const amountField = (values, min) => `<div class="field"><label for="amount">Amount</label><div class="chips">${values.map((value) => `<button class="chip" type="button" data-amount="${value}">${money(value)}</button>`).join('')}</div><div class="affix"><span class="affix-start">₦</span><input class="input input-money" id="amount" name="amount" type="number" inputmode="numeric" min="${min}"></div>${error('amount')}</div>`;
  const stepper = (label, max) => `<div class="field"><label for="quantity">${label}</label><div><div class="stepper"><button class="icon-btn" type="button" data-step="-1" aria-label="One less">${icon('minus')}</button><input id="quantity" name="quantity" type="number" min="1" max="${max}" value="1"><button class="icon-btn" type="button" data-step="1" aria-label="One more">${icon('plus')}</button></div></div>${error('quantity')}</div>`;
  const quantityRule = (max) => (value) => (Number.isInteger(Number(value)) && Number(value) >= 1 && Number(value) <= max ? '' : `Choose between 1 and ${max}.`);

  function wireCommon(form, refresh) {
    form.addEventListener('click', (event) => {
      const amount = event.target.closest('[data-amount]');
      const step = event.target.closest('[data-step]');
      if (amount) { form.elements.amount.value = amount.dataset.amount; Flex.fieldError(form.elements.amount, ''); refresh(); }
      if (step) { const input = form.elements.quantity; input.value = Math.min(Number(input.max), Math.max(1, Number(input.value) + Number(step.dataset.step))); refresh(); }
    });
  }

  /* Phone + network: typing a number picks its network; people who ported can still change it. */
  function wirePhone(form, params, refresh, onNetwork) {
    const { phone } = form.elements;
    let known = '';
    const setNetwork = (id) => { if (id) { form.elements.network.value = id; $('[data-network-error]', form).classList.remove('is-on'); } onNetwork?.(form.elements.network.value); };
    const typed = () => { const found = Flex.detectNetwork(phone.value); if (found && found.id !== known) { known = found.id; setNetwork(found.id); } if (!found) known = ''; };
    phone.addEventListener('input', typed);
    phone.addEventListener('blur', () => { if (phone.value) phone.value = Flex.prettyPhone(phone.value); });
    form.addEventListener('click', (event) => {
      const chip = event.target.closest('[data-fill]');
      if (chip) { phone.value = Flex.prettyPhone(chip.dataset.fill); Flex.fieldError(phone, ''); typed(); refresh(); }
    });
    form.addEventListener('change', (event) => { if (event.target.name === 'network') setNetwork(event.target.value); });
    if (params.get('phone')) phone.value = Flex.prettyPhone(params.get('phone'));
    setNetwork((Flex.network(params.get('network')) || Flex.detectNetwork(phone.value))?.id || '');
  }
  const networkChosen = (form) => {
    const chosen = Boolean(form.elements.network.value);
    const node = $('[data-network-error]', form);
    node.textContent = chosen ? '' : 'Choose a network.';
    node.classList.toggle('is-on', !chosen);
    return chosen;
  };
  const savePhone = (form) => { const value = Flex.cleanPhone(form.elements.phone.value); return api.beneficiaries('airtime').some((item) => item.value === value) ? null : { service: 'airtime', value }; };
  const netName = (form) => Flex.network(form.elements.network.value)?.name || '';

  /* ----- Airtime ----- */
  views.airtime = { title: 'Airtime', render(host, { params }) {
    const { min, max } = api.airtimeLimits;
    const { form, refresh } = payPage(host, {
      service: 'airtime', title: 'Buy airtime', text: 'Sent to the phone as soon as you approve it.',
      fields: `${phoneField()}${networkField()}${amountField([100, 200, 500, 1000, 2000], min)}`,
      read: (f) => ({ title: netName(f) ? `${netName(f)} airtime` : 'Airtime', amount: Number(f.elements.amount.value) || 0, rows: [['Phone', f.elements.phone.value && Flex.prettyPhone(f.elements.phone.value)], ['Network', netName(f)], ['Airtime value', f.elements.amount.value && money(Number(f.elements.amount.value))]] }),
      rules: () => ({ phone: rules.phone, amount: rules.amount(min, max) }),
      before: networkChosen, saveable: savePhone,
      pay: (f, pin) => api.buyAirtime({ network: f.elements.network.value, phone: Flex.cleanPhone(f.elements.phone.value), amount: Number(f.elements.amount.value), pin }),
    });
    wireCommon(form, refresh);
    wirePhone(form, params, refresh);
    if (params.get('amount')) form.elements.amount.value = params.get('amount');
    refresh();
  } };

  /* ----- Data ----- */
  views.data = { title: 'Data bundles', render(host, { params }) {
    const chosen = (f) => (data.dataPlans[f.elements.network.value] || []).find((plan) => plan.id === $('input[name=plan]:checked', f)?.value);
    const { form, refresh } = payPage(host, {
      service: 'data', title: 'Buy data', text: 'Type the number and we will find the network.',
      fields: `${phoneField()}${networkField()}<fieldset class="plans" data-plans></fieldset><span class="error" data-plan-error></span>`,
      read: (f) => { const plan = chosen(f); return { title: netName(f) ? `${netName(f)} data` : 'Data', amount: plan?.price || 0, rows: [['Phone', f.elements.phone.value && Flex.prettyPhone(f.elements.phone.value)], ['Network', netName(f)], ['Plan', plan && `${plan.size}, ${plan.days} days`]] }; },
      rules: () => ({ phone: rules.phone }),
      before: (f) => { const net = networkChosen(f); const node = $('[data-plan-error]', f); node.textContent = net && !chosen(f) ? 'Choose a plan.' : ''; node.classList.toggle('is-on', Boolean(node.textContent)); return net && Boolean(chosen(f)); },
      saveable: savePhone,
      pay: (f, pin) => api.buyData({ network: f.elements.network.value, phone: Flex.cleanPhone(f.elements.phone.value), plan: chosen(f).id, pin }),
    });
    let shown = null;
    const drawPlans = (id) => {
      if (id === shown) return;
      shown = id;
      $('[data-plans]', form).innerHTML = `<legend>Plan</legend>${id ? data.dataPlans[id].map((plan) => `<label class="plan"><input type="radio" name="plan" value="${plan.id}" ${plan.id === params.get('plan') ? 'checked' : ''}><span><b>${plan.size}</b>${plan.days} days<em>${money(plan.price)}</em></span></label>`).join('') : '<p class="hint" style="grid-column:1/-1">Plans show here once you pick a network.</p>'}`;
    };
    wirePhone(form, params, refresh, drawPlans);
    form.addEventListener('change', (event) => { if (event.target.name === 'plan') $('[data-plan-error]', form).classList.remove('is-on'); });
    refresh();
  } };

  /* Number that must be checked with the provider first (meter, smartcard). */
  function wireLookup(form, field, lookup, refresh) {
    const note = $('[data-customer]', form);
    const input = form.elements[field];
    let checked = '';
    const clear = () => { checked = ''; note.hidden = true; form.dataset.customer = ''; };
    const check = async () => {
      const value = input.value.trim();
      if (checked === value && form.dataset.customer) return true;
      note.hidden = false; note.className = 'note'; note.innerHTML = `${icon('refresh-cw')}<span>Checking the number</span>`;
      try {
        const found = await lookup(value);
        if (input.value.trim() !== value) return false;
        checked = value; form.dataset.customer = found.name;
        note.className = 'note note-good'; note.innerHTML = `${icon('circle-check')}<span>This belongs to <strong>${esc(found.name)}</strong></span>`;
        Flex.fieldError(input, ''); refresh(); return true;
      } catch (problem) {
        if (!(problem instanceof Flex.ApiError)) throw problem;
        clear(); Flex.fieldError(input, problem.message); input.focus(); return false;
      }
    };
    input.addEventListener('input', () => { clear(); if (/^\d{10,13}$/.test(input.value.trim())) Flex.fieldError(input, ''); });
    input.addEventListener('change', () => { if (input.value.trim()) check(); });
    return { check, clear };
  }

  /* ----- Electricity ----- */
  views.electricity = { title: 'Electricity', render(host, { params }) {
    let lookup;
    const type = (f) => f.elements.type.value;
    const { form, refresh } = payPage(host, {
      service: 'electricity', title: 'Pay for electricity', text: 'Prepaid tokens show on your slip and stay in your history.',
      fields: `<div class="field"><label for="provider">Provider</label><select class="input" id="provider" name="provider">${data.discos.map((name) => `<option>${name}</option>`).join('')}</select></div>
        <fieldset class="choices choices-fill"><legend>Meter type</legend><label class="choice"><input type="radio" name="type" value="prepaid" checked><span>Prepaid</span></label><label class="choice"><input type="radio" name="type" value="postpaid"><span>Postpaid</span></label></fieldset>
        <div class="field"><label for="meter">Meter number</label>${savedChips('electricity')}<input class="input mono" id="meter" name="meter" inputmode="numeric" maxlength="13" placeholder="45012288903">${error('meter')}<div data-customer hidden aria-live="polite"></div></div>${amountField([2000, 5000, 10000, 20000], 1000)}`,
      read: (f) => ({ title: f.elements.provider.value, amount: Number(f.elements.amount.value) || 0, rows: [['Meter', f.elements.meter.value], ['Customer', f.dataset.customer], ['Type', type(f) === 'prepaid' ? 'Prepaid' : 'Postpaid'], ['Amount', f.elements.amount.value && money(Number(f.elements.amount.value))]] }),
      rules: () => ({ meter: (value) => (/^\d{11,13}$/.test(value) ? '' : 'Meter numbers have 11 to 13 digits.'), amount: rules.amount(1000, 200000) }),
      before: () => lookup.check(),
      saveable: (f) => (api.beneficiaries('electricity').some((item) => item.value === f.elements.meter.value) ? null : { service: 'electricity', value: f.elements.meter.value, provider: f.elements.provider.value }),
      pay: (f, pin) => api.buyElectricity({ provider: f.elements.provider.value, meter: f.elements.meter.value, type: type(f), amount: Number(f.elements.amount.value), customer: f.dataset.customer, pin }),
    });
    wireCommon(form, refresh);
    lookup = wireLookup(form, 'meter', (value) => api.lookupMeter(form.elements.provider.value, value), refresh);
    form.addEventListener('click', (event) => { const chip = event.target.closest('[data-fill]'); if (chip) { form.elements.meter.value = chip.dataset.fill; form.elements.provider.value = chip.dataset.provider; lookup.clear(); refresh(); lookup.check(); } });
    if (params.get('meter')) form.elements.meter.value = params.get('meter');
  } };

  /* ----- Cable ----- */
  views.cable = { title: 'Cable TV', render(host) {
    let lookup;
    const brand = (f) => data.cable.find((item) => item.id === f.elements.provider.value);
    const pack = (f) => brand(f).packages.find((item) => item.id === $('input[name=pack]:checked', f)?.value);
    const { form, refresh } = payPage(host, {
      service: 'cable', title: 'Renew cable TV', text: 'Your decoder is back on a few minutes after you pay.',
      fields: `<fieldset class="choices choices-fill"><legend>Provider</legend>${data.cable.map((item, i) => `<label class="choice"><input type="radio" name="provider" value="${item.id}" ${i ? '' : 'checked'}><span>${item.name}</span></label>`).join('')}</fieldset>
        <div class="field"><label for="card">Smartcard or IUC number</label>${savedChips('cable')}<input class="input mono" id="card" name="card" inputmode="numeric" maxlength="11" placeholder="7023441806">${error('card')}<div data-customer hidden aria-live="polite"></div></div>
        <fieldset class="plans" data-packs></fieldset><span class="error" data-pack-error></span>`,
      read: (f) => { const item = $('[data-packs] input', f) ? pack(f) : null; return { title: brand(f).name, amount: item?.price || 0, rows: [['Card number', f.elements.card.value], ['Customer', f.dataset.customer], ['Package', item && `${item.name}, 1 month`]] }; },
      rules: () => ({ card: (value) => (/^\d{10,11}$/.test(value) ? '' : 'Smartcard and IUC numbers have 10 or 11 digits.') }),
      before: async (f) => { const node = $('[data-pack-error]', f); const ok = Boolean(pack(f)); node.textContent = ok ? '' : 'Choose a package.'; node.classList.toggle('is-on', !ok); return ok && lookup.check(); },
      saveable: (f) => (api.beneficiaries('cable').some((item) => item.value === f.elements.card.value) ? null : { service: 'cable', value: f.elements.card.value, provider: f.elements.provider.value }),
      pay: (f, pin) => api.buyCable({ provider: f.elements.provider.value, pack: pack(f).id, card: f.elements.card.value, customer: f.dataset.customer, pin }),
    });
    const drawPacks = () => { $('[data-packs]', form).innerHTML = `<legend>Package</legend>${brand(form).packages.map((item) => `<label class="plan"><input type="radio" name="pack" value="${item.id}"><span><b>${item.name}</b>1 month<em>${money(item.price)}</em></span></label>`).join('')}`; };
    lookup = wireLookup(form, 'card', api.lookupCard, refresh);
    form.addEventListener('change', (event) => { if (event.target.name === 'provider') { drawPacks(); refresh(); } if (event.target.name === 'pack') $('[data-pack-error]', form).classList.remove('is-on'); });
    form.addEventListener('click', (event) => { const chip = event.target.closest('[data-fill]'); if (chip) { form.elements.card.value = chip.dataset.fill; form.elements.provider.value = chip.dataset.provider; drawPacks(); lookup.clear(); refresh(); lookup.check(); } });
    drawPacks();
  } };

  /* ----- Exam PINs ----- */
  views['exam-pins'] = { title: 'Exam PINs', render(host) {
    const product = (f) => data.examPins.find((item) => item.id === f.elements.product.value);
    const { form, refresh } = payPage(host, {
      service: 'exam-pins', title: 'Buy exam PINs', text: 'Your PIN shows on the slip and stays in your history.',
      fields: `<fieldset class="plans plans-wide"><legend>Which exam?</legend>${data.examPins.map((item, i) => `<label class="plan"><input type="radio" name="product" value="${item.id}" ${i ? '' : 'checked'}><span><b>${item.name}</b>${item.note}<em>${money(item.price)}</em></span></label>`).join('')}</fieldset>${stepper('How many?', 5)}`,
      read: (f) => { const quantity = Number(f.elements.quantity.value) || 0; return { title: product(f).name, amount: product(f).price * quantity, rows: [['Price each', money(product(f).price)], ['Quantity', String(quantity || '')]] }; },
      rules: () => ({ quantity: quantityRule(5) }),
      pay: (f, pin) => api.buyExamPins({ product: product(f).id, quantity: Number(f.elements.quantity.value), pin }),
    });
    wireCommon(form, refresh);
  } };

  /* ----- Recharge cards to sell ----- */
  views['print-cards'] = { title: 'Recharge cards', render(host) {
    const value = (f) => Number(f.elements.value.value);
    const { form, refresh } = payPage(host, {
      service: 'print-cards', title: 'Print recharge cards', text: 'Make a sheet of airtime PINs to cut up and sell.',
      fields: `${networkField()}<fieldset class="choices choices-fill"><legend>Card value</legend>${[100, 200, 500, 1000].map((amount, i) => `<label class="choice"><input type="radio" name="value" value="${amount}" ${i ? '' : 'checked'}><span>${money(amount)}</span></label>`).join('')}</fieldset>${stepper('How many cards?', 40)}
        <div class="field"><label for="shop">Name on the card <span class="muted">(optional)</span></label><input class="input" id="shop" name="shop" maxlength="28" placeholder="Bello Ventures"></div>`,
      read: (f) => { const quantity = Number(f.elements.quantity.value) || 0; return { title: netName(f) ? `${netName(f)} cards` : 'Recharge cards', amount: netName(f) ? value(f) * quantity : 0, rows: [['Network', netName(f)], ['Card value', money(value(f))], ['Cards', String(quantity || '')], ['Name on card', f.elements.shop.value]] }; },
      rules: () => ({ quantity: quantityRule(40) }), before: networkChosen,
      pay: (f, pin) => api.printCards({ network: f.elements.network.value, value: value(f), quantity: Number(f.elements.quantity.value), shop: f.elements.shop.value.trim(), pin }),
    });
    wireCommon(form, refresh);
    form.addEventListener('change', (event) => { if (event.target.name === 'network') $('[data-network-error]', form).classList.remove('is-on'); });
  } };

  /* ----- Betting ----- */
  views.betting = { title: 'Betting wallet', render(host) {
    const { form, refresh } = payPage(host, {
      service: 'betting', title: 'Fund a betting wallet', text: 'For people 18 and over. Only stake what you can afford to lose.',
      fields: `<div class="field"><label for="bookmaker">Bookmaker</label><select class="input" id="bookmaker" name="bookmaker">${data.bookmakers.map((name) => `<option>${name}</option>`).join('')}</select></div>
        <div class="field"><label for="account">User ID</label><input class="input mono" id="account" name="account" inputmode="numeric" maxlength="14" placeholder="8841205">${error('account')}</div>${amountField([500, 1000, 2000, 5000], 100)}`,
      read: (f) => ({ title: `${f.elements.bookmaker.value} wallet`, amount: Number(f.elements.amount.value) || 0, rows: [['User ID', f.elements.account.value], ['Amount', f.elements.amount.value && money(Number(f.elements.amount.value))]] }),
      rules: () => ({ account: (value) => (/^\d{5,14}$/.test(value) ? '' : 'Enter the user ID from your betting account. It is numbers only.'), amount: rules.amount(100, 100000) }),
      pay: (f, pin) => api.fundBetting({ bookmaker: f.elements.bookmaker.value, account: f.elements.account.value, amount: Number(f.elements.amount.value), pin }),
    });
    wireCommon(form, refresh);
  } };
})();
