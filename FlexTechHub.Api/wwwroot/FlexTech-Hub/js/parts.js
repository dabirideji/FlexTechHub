/* Reusable pieces of markup and the validation rules, shared by the public site and the wallet. */
(function () {
  Flex.rules = {
    email: (value) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) ? '' : 'Enter an email address, like you@example.com.'),
    phone: (value) => (Flex.isPhone(value) ? '' : 'Enter an 11-digit phone number, like 0803 000 1234.'),
    required: (label) => (value) => (value ? '' : `Enter ${label}.`),
    amount: (min, max) => (value) => {
      const amount = Number(value);
      if (!amount) return 'Enter an amount.';
      if (amount < min) return `The smallest amount is ${Flex.money(min)}.`;
      return amount > max ? `The largest amount is ${Flex.money(max)}.` : '';
    },
  };

  Flex.logo = (onInk, href) => `<a class="logo${onInk ? ' logo-on-ink' : ''}" href="${href || `${Flex.base}index.html`}">
    <svg class="logo-mark" viewBox="0 0 30 34" aria-hidden="true"><path fill="#ff6600" d="M5 0h20a5 5 0 0 1 5 5v29a5 5 0 0 0-10 0 5 5 0 0 0-10 0 5 5 0 0 0-10 0V5a5 5 0 0 1 5-5Z"/><path fill="#1c1930" d="M9 6h13v4.200h-8.200v3.600H21V18h-7.200v6H9z"/></svg>
    <span>FlexTechHub</span></a>`;

  Flex.courseCard = (course) => `<article class="course-card">${Flex.cover(course)}
    <div class="course-card-body">
      <h3><a href="${Flex.base}course-detail.html?id=${course.id}">${Flex.esc(course.title)}</a></h3>
      <div class="course-meta">
        <span>${Flex.icon('clock', 'icon-sm')}${Flex.esc(course.duration)}</span>
        <span>${Flex.icon('star', 'icon-sm')}${course.rating.toFixed(1)}</span>
        <span>${Flex.esc(course.level)}</span>
      </div>
      <div class="course-card-foot"><span class="amount">${Flex.money(course.price)}</span><span class="text-link" aria-hidden="true">View course</span></div>
    </div></article>`;

  Flex.statusBadge = (status) => ({
    success: `<span class="badge badge-good">${Flex.icon('check', 'icon-sm')}Done</span>`,
    refunded: `<span class="badge badge-bad">${Flex.icon('refresh-cw', 'icon-sm')}Refunded</span>`,
  }[status]);

  /* A finished transaction as a slip. Used for receipts in the wallet and after enrolment. */
  Flex.receipt = function (tx) {
    const good = tx.status === 'success';
    const incoming = tx.direction === 'in';
    const pins = (tx.pins || []).map((pin) => `
      <div class="pin-line"><div><span class="hint">${Flex.esc(pin.label)}</span><strong class="mono">${pin.value}</strong></div>
      <button class="icon-btn" type="button" data-copy="${pin.value}" aria-label="Copy ${Flex.esc(pin.label)}">${Flex.icon('copy')}</button></div>`).join('');
    return `<div class="slip-shadow"><div class="slip print-area">
      <div class="row between"><span class="row strong">${Flex.icon(good ? 'circle-check' : 'circle-x', good ? 'ok' : 'no')}${good ? 'Done' : 'Failed and refunded'}</span><span class="hint">${Flex.date(tx.date, true)}</span></div>
      <div class="slip-hero"><span class="amount">${Flex.money(tx.amount)}</span><span>${Flex.esc(tx.title)}</span></div>
      ${pins ? `<div class="pins">${pins}</div>` : ''}
      <hr class="slip-cut">
      <dl class="slip-rows">
        ${tx.rows.map(([label, value]) => `<div><dt>${Flex.esc(label)}</dt><dd>${Flex.esc(value)}</dd></div>`).join('')}
        ${tx.saved > 0 && good ? `<div><dt>You saved</dt><dd>${Flex.money(tx.saved)}</dd></div>` : ''}
        <div><dt>${incoming ? 'Added to wallet' : good ? 'Paid from wallet' : 'Returned to wallet'}</dt><dd>${Flex.money(tx.amount)}</dd></div>
        <div><dt>Reference</dt><dd class="mono">${tx.ref}</dd></div>
      </dl>
      ${Flex.config.demo ? '<p class="hint" style="margin-top:14px">Demo receipt. No real money moved.</p>' : ''}
    </div></div>`;
  };

  /* Ask for the PIN, run the work, show the error in place or hand the result back. */
  Flex.askPin = (options) => new Promise((resolve) => {
    let result = null;
    Flex.dialog({
      title: options.title,
      body: `<div class="slip-total"><span>${Flex.esc(options.summary)}</span><span class="amount">${Flex.money(options.amount)}</span></div>
        <form class="stack" novalidate><fieldset class="pin-field"><legend class="field-label">Enter your 4-digit PIN</legend>
          <div class="pin-boxes">${[1, 2, 3, 4].map((n) => `<input class="input" type="password" inputmode="numeric" maxlength="1" autocomplete="off" aria-label="PIN digit ${n}">`).join('')}</div></fieldset>
          ${Flex.config.demo ? `<p class="hint">Demo PIN: <strong class="mono">${Flex.config.demoPin}</strong></p>` : ''}
          <div class="note note-bad" data-error role="alert" hidden>${Flex.icon('circle-alert')}<span></span></div>
          <button class="btn btn-primary btn-block" type="submit">${Flex.esc(options.action)}</button></form>`,
      onOpen(node, close) {
        const boxes = Flex.$$('.pin-boxes input', node);
        const form = Flex.$('form', node);
        const error = Flex.$('[data-error]', node);
        const button = Flex.$('button[type=submit]', node);
        const showError = (message, lowBalance) => {
          error.hidden = false;
          Flex.$('span', error).innerHTML = `${Flex.esc(message)}${lowBalance ? ` <a href="${Flex.base}API.html#/fund">Add money</a>` : ''}`;
        };
        const fill = (text, start) => {
          text.replace(/\D/g, '').split('').forEach((digit, i) => { if (boxes[start + i]) boxes[start + i].value = digit; });
          (boxes.find((box) => !box.value) || button).focus();
        };
        boxes.forEach((box, index) => {
          box.addEventListener('input', () => { const { value } = box; box.value = ''; error.hidden = true; if (/\d/.test(value)) fill(value, index); });
          box.addEventListener('paste', (event) => { event.preventDefault(); fill(event.clipboardData.getData('text'), 0); });
          box.addEventListener('keydown', (event) => { if (event.key === 'Backspace' && !box.value && index) { boxes[index - 1].value = ''; boxes[index - 1].focus(); } });
        });
        boxes[0].focus();
        error.addEventListener('click', (event) => { if (event.target.closest('a')) close(); });
        form.addEventListener('submit', async (event) => {
          event.preventDefault();
          const pin = boxes.map((box) => box.value).join('');
          if (pin.length < 4) { showError('Enter all four digits.'); boxes.find((box) => !box.value).focus(); return; }
          try {
            result = await Flex.busy(button, options.working || 'Paying', () => options.run(pin));
            close();
          } catch (problem) {
            if (!(problem instanceof Flex.ApiError)) throw problem;
            showError(problem.message, problem.code === 'LOW_BALANCE');
            if (problem.code === 'WRONG_PIN') { boxes.forEach((box) => { box.value = ''; }); boxes[0].focus(); }
          }
        });
      },
      onClose: () => resolve(result),
    });
  });

  document.addEventListener('click', (event) => {
    const target = event.target.closest('[data-copy]');
    if (target) Flex.copy(target.dataset.copy, target.dataset.copyLabel || 'Number');
  });
})();
