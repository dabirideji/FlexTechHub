/* Overview, add money, send, history, referrals and upgrades. */
(function () {
  const { $, $$, esc, money, icon, api, data, views, rules } = Flex;
  const DAY = 86400000;
  const HIDE_KEY = 'flextechhub.hideBalance';
  const tierName = (id) => data.tiers.find((tier) => tier.id === id).name;

  /* ----- Overview ----- */
  views.home = { title: 'Overview', async render(host) {
    const user = api.user();
    const transactions = api.transactions();
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    const recent = transactions.filter((tx) => tx.direction === 'out' && tx.status === 'success' && !['transfer', 'upgrade'].includes(tx.service) && Date.now() - new Date(tx.date) < 30 * DAY);
    const totals = data.services.map((service) => ({ name: service.name, value: recent.filter((tx) => tx.service === service.id).reduce((sum, tx) => sum + tx.amount, 0) })).filter((item) => item.value).sort((a, b) => b.value - a.value).slice(0, 5);
    const spent = recent.reduce((sum, tx) => sum + tx.amount, 0);
    const saved = recent.reduce((sum, tx) => sum + tx.saved, 0);
    const hidden = () => localStorage.getItem(HIDE_KEY) === '1';
    const tier = api.tier();

    host.innerHTML = `${Flex.viewHead(`${greeting}, ${esc(user.firstName)}`)}
      <div class="home-grid"><div>
        <section class="balance" aria-label="Wallet balance">
          <div><div class="balance-label">Wallet balance<button class="icon-btn" type="button" data-hide></button></div><span class="amount" data-amount></span></div>
          <div class="balance-actions"><a class="btn btn-ink" href="#/fund">${icon('plus')}Add money</a><a class="btn btn-line" href="#/transfer">${icon('send')}Send</a><a class="btn btn-line" href="#/history">${icon('history')}History</a></div>
        </section>
        <section class="card"><div class="card-head"><h2>Pay for something</h2></div>
          <div class="quick-grid">${data.services.map((service) => `<a class="quick-link" href="${service.id === 'learning' ? 'course.html' : `#/${service.id}`}">${icon(service.icon)}${service.name}</a>`).join('')}</div></section>
        <section class="card"><div class="card-head"><h2>Recent activity</h2>${transactions.length ? '<a class="text-link" href="#/history">See all</a>' : ''}</div>
          ${transactions.length ? `<div class="tx-list">${transactions.slice(0, 5).map(Flex.txRow).join('')}</div>` : `<div class="empty" style="padding:24px 0"><span class="empty-mark">${icon('receipt')}</span><h3>No payments yet</h3><p>Add money first. Your slips will collect here.</p><a class="btn btn-primary" href="#/fund">Add money</a></div>`}</section>
      </div><div>
        <section class="card"><div class="card-head"><h2>Spent in 30 days</h2></div>
          ${totals.length ? `<div class="stack"><div class="figure"><span class="amount">${money(spent)}</span>${saved ? `<span class="small" style="color:var(--good);font-weight:600">Your ${tier.name} plan saved you ${money(saved)}</span>` : ''}</div>
          <div class="spend">${totals.map((item) => `<div class="spend-row"><span>${item.name}</span><span class="amount">${money(item.value)}</span><span class="spend-bar"><i style="width:${Math.max(3, item.value / totals[0].value * 100)}%"></i></span></div>`).join('')}</div></div>` : '<p>Your spending by service will show here after your first payment.</p>'}</section>
        <section class="card" data-learning></section>
        <section class="card stack"><div class="card-head" style="margin:0"><h2>Commission</h2><span class="badge">${tier.name}</span></div>
          <div class="figure"><span class="amount">${money(api.commission())}</span><span class="small">You earn ${tier.referral}% when someone you invite upgrades.</span></div>
          <div class="row row-wrap"><a class="btn btn-line btn-sm" href="#/referrals">Invite people</a>${tier.id === 'partner' ? '' : '<a class="text-link" href="#/upgrade">Earn more</a>'}</div></section>
      </div></div>`;

    const draw = () => {
      $('[data-amount]', host).textContent = hidden() ? '₦ • • • •' : money(api.balance());
      const toggle = $('[data-hide]', host);
      toggle.innerHTML = icon(hidden() ? 'eye-off' : 'eye');
      toggle.setAttribute('aria-label', hidden() ? 'Show balance' : 'Hide balance');
    };
    $('[data-hide]', host).addEventListener('click', () => { localStorage.setItem(HIDE_KEY, hidden() ? '0' : '1'); draw(); });
    draw();

    const learning = $('[data-learning]', host);
    const current = api.enrolments()[0];
    const course = current && await api.course(current.id).catch(() => null);
    learning.innerHTML = course
      ? `<div class="card-head"><h2>Keep learning</h2></div><div class="stack"><div class="row">${Flex.cover(course, 'cover-thumb')}<div><span class="strong">${esc(course.title)}</span><p class="small">${current.done.length} of ${course.lessons.length} lessons done</p></div></div><div class="progress"><i style="width:${current.done.length / course.lessons.length * 100}%"></i></div><a class="btn btn-line btn-sm" href="#/learning/${course.id}">Continue</a></div>`
      : '<div class="card-head"><h2>Learn something new</h2></div><div class="stack"><p>Pay for a course from this wallet and start today.</p><a class="btn btn-line btn-sm" href="course.html">See courses</a></div>';
  } };

  /* ----- Add money ----- */
  views.fund = { title: 'Add money', render(host) {
    // Placeholder bank details on purpose: nobody should be able to send real money to a demo.
    const account = { bank: 'Demo Bank', number: '0000000000' };
    host.innerHTML = `${Flex.viewHead('Add money', 'Choose how you want to pay in.')}
      <div class="pay"><form class="card stack" novalidate>
        <fieldset class="choices choices-fill"><legend>Method</legend>${[['Bank transfer', 'landmark'], ['USSD', 'hash'], ['Card', 'credit-card']].map(([name, glyph], i) => `<label class="choice"><input type="radio" name="method" value="${name}" ${i ? '' : 'checked'}><span>${icon(glyph)}${name}</span></label>`).join('')}</fieldset>
        <div class="field"><label for="amount">Amount</label><div class="chips">${[1000, 2000, 5000, 10000, 20000].map((value) => `<button class="chip" type="button" data-amount="${value}">${money(value)}</button>`).join('')}</div><div class="affix"><span class="affix-start">₦</span><input class="input input-money" id="amount" name="amount" type="number" inputmode="numeric" min="100"></div><span class="error" id="amount-error"></span></div>
        <div data-method class="stack"></div><button class="btn btn-primary" type="submit"></button></form>
      <aside class="pay-side stack"><div class="card figure"><span>Balance now</span><span class="amount" data-balance>${money(api.balance())}</span></div><div class="note">${icon('shield-check')}<span>We never see or keep your card number. Card payments open on the payment provider's own page.</span></div></aside></div>`;
    const form = $('form', host);
    const submit = $('button[type=submit]', form);
    const draw = () => {
      const method = form.elements.method.value;
      const amount = Number(form.elements.amount.value) || 0;
      $('[data-method]', form).innerHTML = {
        'Bank transfer': `<div class="bank"><span>Your account number</span><div class="row between"><strong>${account.number}</strong><button class="btn btn-line btn-sm" type="button" data-copy="${account.number}" data-copy-label="Account number">${icon('copy', 'icon-sm')}Copy</button></div><span>${account.bank}, FlexTechHub ${esc(api.user().firstName)}</span></div><p class="hint">${Flex.config.demo ? 'Sample details. Do not send real money to this account.' : 'Transfers show in your wallet within a minute.'}</p>`,
        USSD: `<div class="bank"><span>Dial this on the phone linked to your bank</span><div class="row between"><strong class="mono" style="font-size:1.25rem">*000*${amount || 'AMOUNT'}#</strong><button class="btn btn-line btn-sm" type="button" data-copy="*000*${amount}#" data-copy-label="Code">${icon('copy', 'icon-sm')}Copy</button></div></div>${Flex.config.demo ? '<p class="hint">Sample code. It will not charge your bank.</p>' : ''}`,
        Card: '<p>You will finish on a secure payment page, then come back here.</p>',
      }[method];
      submit.textContent = { 'Bank transfer': 'I have sent it', USSD: 'I have dialled it', Card: 'Continue to payment' }[method];
    };
    form.addEventListener('input', draw);
    form.addEventListener('click', (event) => { const chip = event.target.closest('[data-amount]'); if (chip) { form.elements.amount.value = chip.dataset.amount; Flex.fieldError(form.elements.amount, ''); draw(); } });
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!Flex.validate(form, { amount: rules.amount(100, 1000000) })) return;
      const tx = await Flex.busy(submit, 'Confirming your payment', () => api.fund({ method: form.elements.method.value, amount: Number(form.elements.amount.value) }));
      form.reset(); draw(); $('[data-balance]', host).textContent = money(api.balance());
      Flex.showReceipt(tx);
    });
    draw();
  } };

  /* ----- Send to a member ----- */
  views.transfer = { title: 'Send to a member', render(host) {
    host.innerHTML = `${Flex.viewHead('Send to a member', 'Free and instant between FlexTechHub wallets.')}
      <div class="pay"><form class="card stack" novalidate>
        <div class="field"><label for="phone">Their phone number</label><input class="input" id="phone" name="phone" type="tel" inputmode="numeric" placeholder="0816 000 5530"><span class="error" id="phone-error"></span><div data-found hidden></div></div>
        <div class="field"><label for="amount">Amount</label><div class="affix"><span class="affix-start">₦</span><input class="input input-money" id="amount" name="amount" type="number" inputmode="numeric" min="50"></div><span class="error" id="amount-error"></span></div>
        <div class="field"><label for="note">Note <span class="muted">(optional)</span></label><input class="input" id="note" name="note" maxlength="40" placeholder="What is it for?"></div>
        <button class="btn btn-primary" type="submit">Review and send</button></form>
      <aside class="pay-side"><div class="card figure"><span>You can send up to</span><span class="amount" data-left>${money(api.balance())}</span></div></aside></div>`;
    const form = $('form', host);
    const { phone, amount, note } = form.elements;
    const found = $('[data-found]', form);
    let member = null;
    const look = async () => {
      if (member?.phone === Flex.cleanPhone(phone.value)) return true;
      try {
        const result = await api.lookupMember(phone.value);
        member = { name: result.name, phone: Flex.cleanPhone(phone.value) };
        phone.value = Flex.prettyPhone(phone.value); Flex.fieldError(phone, '');
        found.hidden = false; found.className = 'note note-good'; found.innerHTML = `${icon('circle-check')}<span>Sending to <strong>${esc(member.name)}</strong></span>`;
        return true;
      } catch (problem) {
        if (!(problem instanceof Flex.ApiError)) throw problem;
        Flex.fieldError(phone, problem.message); return false;
      }
    };
    phone.addEventListener('input', () => { member = null; found.hidden = true; });
    phone.addEventListener('change', look);
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!(await look()) || !Flex.validate(form, { amount: rules.amount(50, 500000) })) return;
      const value = Number(amount.value);
      const tx = await Flex.askPin({ title: 'Send money', summary: `To ${member.name}`, amount: value, action: `Send ${money(value)}`, working: 'Sending', run: (pin) => api.transfer({ ...member, amount: value, note: note.value.trim(), pin }) });
      if (!tx) return;
      form.reset(); member = null; found.hidden = true; $('[data-left]', host).textContent = money(api.balance());
      Flex.showReceipt(tx);
    });
  } };

  /* ----- History ----- */
  views.history = { title: 'History', render(host) {
    const all = api.transactions();
    const names = { fund: 'Top-ups', transfer: 'Transfers', commission: 'Commission', upgrade: 'Upgrades', ...Object.fromEntries(data.services.map((service) => [service.id, service.name])) };
    const types = [...new Set(all.map((tx) => tx.service))];
    host.innerHTML = `${Flex.viewHead('History', 'Tap a payment to open its slip.', all.length ? `<button class="btn btn-line btn-sm" type="button" data-csv>${icon('download')}Download CSV</button>` : '')}
      <section class="card"><div class="toolbar" ${all.length ? '' : 'hidden'}><div class="affix grow"><span class="affix-start">${icon('search')}</span><input class="input" type="search" data-q placeholder="Search a number, name or reference" aria-label="Search history"></div>
        <select class="input" data-type aria-label="Type" style="width:auto"><option value="">All types</option>${types.map((type) => `<option value="${type}">${names[type]}</option>`).join('')}</select>
        <select class="input" data-status aria-label="Status" style="width:auto"><option value="">Any status</option><option value="success">Done</option><option value="refunded">Refunded</option></select></div><div data-list></div></section>`;
    const pick = () => {
      const query = $('[data-q]', host).value.trim().toLowerCase();
      const compact = query.replace(/\s/g, '');
      return all.filter((tx) => (!$('[data-type]', host).value || tx.service === $('[data-type]', host).value) && (!$('[data-status]', host).value || tx.status === $('[data-status]', host).value)
        && (!query || `${tx.title} ${tx.detail} ${tx.ref}`.toLowerCase().includes(query) || tx.detail.replace(/\s/g, '').includes(compact)));
    };
    const draw = () => {
      const found = pick();
      const days = new Map();
      found.forEach((tx) => { const day = Flex.date(tx.date); days.set(day, [...(days.get(day) || []), tx]); });
      $('[data-list]', host).innerHTML = found.length
        ? `<div class="tx-list">${[...days].map(([day, items]) => `<h2 class="day">${day}</h2>${items.map(Flex.txRow).join('')}`).join('')}</div>`
        : all.length ? `<div class="empty"><span class="empty-mark">${icon('search')}</span><h2>Nothing matches that</h2><p>Try a different word, or choose All types.</p></div>`
          : `<div class="empty"><span class="empty-mark">${icon('receipt')}</span><h2>No payments yet</h2><p>Every payment you make leaves a slip here.</p><a class="btn btn-primary" href="#/airtime">Buy airtime</a></div>`;
    };
    $('.toolbar', host).addEventListener('input', draw);
    $('[data-csv]', host)?.addEventListener('click', () => {
      // A leading = + - @ would run as a formula in a spreadsheet, so quote it out.
      const cell = (value) => `"${String(value).replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"`;
      const lines = [['Date', 'Reference', 'Type', 'Description', 'Detail', 'In or out', 'Amount (NGN)', 'Status'], ...pick().map((tx) => [tx.date, tx.ref, names[tx.service], tx.title, tx.detail, tx.direction, tx.amount, tx.status])];
      Flex.download('flextechhub-history.csv', `\uFEFF${lines.map((line) => line.map(cell).join(',')).join('\r\n')}`, 'text/csv');
      Flex.toast('History downloaded', 'good');
    });
    draw();
  } };

  /* ----- Referrals ----- */
  views.referrals = { title: 'Refer and earn', render(host) {
    const user = api.user();
    const tier = api.tier();
    const people = api.referrals();
    const link = `${new URL('register.html', location.href).href}?ref=${user.code}`;
    host.innerHTML = `${Flex.viewHead('Refer and earn', `You are on ${tier.name}. You earn ${tier.referral}% of every upgrade by someone you invite.`)}
      <div class="stack" style="gap:24px"><div class="two">
        <section class="card stack"><h2>Commission balance</h2><div class="figure"><span class="amount" data-commission>${money(api.commission())}</span></div><div><button class="btn btn-primary" type="button" data-withdraw ${api.commission() ? '' : 'disabled'}>Withdraw to wallet</button></div></section>
        <section class="card stack"><h2>Your link</h2><div class="share"><input class="input mono small" readonly value="${esc(link)}" aria-label="Your referral link"><button class="btn btn-ink" type="button" data-copy="${esc(link)}" data-copy-label="Link">${icon('copy')}Copy</button></div><div class="row row-wrap"><span>Or share your code</span><button class="chip mono" type="button" data-copy="${esc(user.code)}" data-copy-label="Code">${esc(user.code)}${icon('copy', 'icon-sm')}</button><button class="text-link" type="button" data-share>${icon('share-2', 'icon-sm')}Share</button></div></section></div>
        <section class="card"><div class="card-head"><h2>People you invited</h2><span class="muted">${people.length}</span></div>
          ${people.length ? `<div class="table-scroll"><table class="table"><thead><tr><th>Name</th><th class="col-wide">Joined</th><th>Plan</th><th class="num">You earned</th></tr></thead><tbody>${people.map((person) => `<tr><td class="strong">${esc(person.name)}</td><td class="col-wide">${Flex.date(person.joined)}</td><td><span class="badge ${person.tier === 'starter' ? '' : 'badge-good'}">${tierName(person.tier)}</span></td><td class="num amount">${person.earned ? money(person.earned) : 'Not yet'}</td></tr>`).join('')}</tbody></table></div>` : `<div class="empty"><span class="empty-mark">${icon('gift')}</span><h3>Nobody yet</h3><p>Send your link to one person who buys data every week. They are the most likely to upgrade.</p></div>`}</section>
        ${tier.id === 'partner' ? '' : `<div class="note">${icon('trending-up')}<span>Move up a plan to earn a bigger share. <a href="#/upgrade">Compare plans</a></span></div>`}</div>`;
    $('[data-share]', host).addEventListener('click', async () => {
      const text = `Join me on FlexTechHub with code ${user.code}`;
      if (navigator.share) { try { await navigator.share({ title: 'FlexTechHub', text, url: link }); } catch { /* closed the share sheet */ } } else Flex.copy(`${text}: ${link}`, 'Invite');
    });
    $('[data-withdraw]', host).addEventListener('click', () => Flex.dialog({
      title: 'Withdraw commission',
      body: `<form class="stack" novalidate><p>You have ${money(api.commission())} to withdraw.</p><div class="field"><label for="withdraw-amount">Amount</label><div class="affix"><span class="affix-start">₦</span><input class="input input-money" id="withdraw-amount" name="amount" type="number" value="${api.commission()}"></div><span class="error" id="withdraw-amount-error"></span></div><button class="btn btn-primary" type="submit">Move to wallet</button></form>`,
      onOpen: (node, close) => {
        const form = $('form', node);
        form.addEventListener('submit', async (event) => {
          event.preventDefault();
          if (!Flex.validate(form, { amount: rules.amount(100, api.commission()) })) return;
          const tx = await Flex.busy($('button', form), 'Moving it', () => api.withdrawCommission(Number(form.elements.amount.value)));
          close(); views.referrals.render(host); Flex.showReceipt(tx);
        });
      },
    }));
  } };

  /* ----- Upgrade ----- */
  views.upgrade = { title: 'Upgrade plan', render(host) {
    const mine = api.tier();
    host.innerHTML = `${Flex.viewHead('Upgrade plan', 'One payment, no monthly fee. You only pay the difference from your current plan.')}
      <div class="tier-cards">${data.tiers.map((tier) => {
    const due = api.upgradeCost(tier.id);
    return `<article class="tier-card ${tier.id === mine.id ? 'is-current' : ''}"><div><h2 style="font-size:1.375rem">${tier.name}</h2><p class="small">${tier.summary}</p></div>
        <ul><li><b>${tier.referral}%</b> of referral upgrades</li><li><b>${tier.discount.data || 0}%</b> off data</li><li><b>${tier.discount.airtime}%</b> off airtime</li><li><b>${tier.discount.electricity || 0}%</b> off electricity</li></ul>
        ${tier.id === mine.id ? '<span class="badge badge-good">Your plan</span>' : due > 0 ? `<button class="btn ${tier.id === 'reseller' || mine.id === 'reseller' ? 'btn-primary' : 'btn-line'}" type="button" data-tier="${tier.id}">Upgrade for ${money(due)}</button>` : '<span class="muted small">Included</span>'}</article>`;
  }).join('')}</div><p class="hint" style="margin-top:16px">See every discount on the <a href="rates.html">rates page</a>.</p>`;
    $$('[data-tier]', host).forEach((button) => button.addEventListener('click', async () => {
      const { tier } = button.dataset;
      const tx = await Flex.askPin({ title: `Upgrade to ${tierName(tier)}`, summary: 'One-time fee', amount: api.upgradeCost(tier), action: 'Pay and upgrade', run: (pin) => api.upgrade(tier, pin) });
      if (!tx) return;
      views.upgrade.render(host);
      Flex.showReceipt(tx);
    }));
  } };
})();
