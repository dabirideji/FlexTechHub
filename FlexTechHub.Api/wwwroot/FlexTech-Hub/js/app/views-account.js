/* Courses, developer settings, profile and support. */
(function () {
  const { $, $$, esc, money, icon, api, views, rules } = Flex;

  /* ----- My courses ----- */
  async function lesson(host, id) {
    const course = await api.course(id).catch(() => null);
    const entry = api.enrolment(id);
    if (!course || !entry) {
      host.innerHTML = `<div class="empty"><span class="empty-mark">${icon('book-open')}</span><h1 style="font-size:1.5rem">You are not enrolled in this course</h1><p>Enrol first, then your lessons open here.</p><a class="btn btn-primary" href="${course ? `course-detail.html?id=${course.id}` : 'course.html'}">See the course</a></div>`;
      return;
    }
    const total = course.lessons.length;
    const video = /^https:\/\/(www\.)?youtube\.com\//.test(course.links[0] || '') ? course.links[0] : '';
    host.innerHTML = `<nav class="crumbs" aria-label="Breadcrumb"><a href="#/learning">My courses</a>${icon('chevron-right', 'icon-sm')}<span>${esc(course.title)}</span></nav>
      <div class="pay"><section class="card"><h1 style="font-size:1.75rem">${esc(course.title)}</h1><p style="margin:8px 0 20px">${esc(course.summary)}</p>
        <div>${course.lessons.map((name, i) => `<label class="lesson-check"><input type="checkbox" data-lesson="${i}" ${entry.done.includes(i) ? 'checked' : ''}><span>${i + 1}. ${esc(name)}</span></label>`).join('')}</div></section>
      <aside class="pay-side stack"><div data-progress></div>${video ? `<a class="btn btn-primary" href="${esc(video)}" target="_blank" rel="noopener noreferrer">${icon('play')}Watch the video</a>` : ''}<p class="hint">Tick a lesson when you finish it. We keep your place.</p></aside></div>`;
    const draw = (done) => {
      const complete = done.length === total;
      $('[data-progress]', host).innerHTML = complete
        ? `<div class="slip-shadow"><div class="slip print-area"><span class="row strong">${icon('badge-check', 'ok')}Course complete</span><div class="slip-hero"><span style="font-family:var(--font-display);font-size:1.75rem;line-height:1.15">${esc(`${api.user().firstName} ${api.user().lastName}`)}</span><span>${esc(course.title)}</span></div><hr class="slip-cut"><dl class="slip-rows"><div><dt>Lessons</dt><dd>${total}</dd></div><div><dt>Finished</dt><dd>${Flex.date(new Date())}</dd></div></dl><button class="btn btn-line btn-sm" type="button" data-print style="margin-top:16px">${icon('printer')}Print</button></div></div>`
        : `<div class="card stack"><div class="figure"><span class="amount">${Math.round(done.length / total * 100)}%</span><span>${done.length} of ${total} lessons done</span></div><div class="progress"><i style="width:${done.length / total * 100}%"></i></div></div>`;
      $('[data-print]', host)?.addEventListener('click', () => window.print());
    };
    host.addEventListener('change', (event) => { if (event.target.dataset.lesson) draw(api.toggleLesson(id, Number(event.target.dataset.lesson)).done); });
    draw(entry.done);
  }

  views.learning = { title: 'My courses', async render(host, { sub }) {
    if (sub) { await lesson(host, sub); return; }
    const entries = api.enrolments();
    const all = await api.courses().catch(() => []);
    const rows = entries.map((entry) => ({ entry, course: all.find((course) => course.id === entry.id) })).filter((row) => row.course);
    const next = all.filter((course) => !entries.some((entry) => entry.id === course.id)).sort((a, b) => b.rating - a.rating).slice(0, 3);
    host.innerHTML = `${Flex.viewHead('My courses', '', '<a class="btn btn-line btn-sm" href="course.html">Browse all courses</a>')}
      <section class="card">${rows.length ? rows.map(({ entry, course }) => `<div class="learn-row">${Flex.cover(course, 'cover-thumb')}<div class="stack-s"><h2>${esc(course.title)}</h2><span class="small">${entry.done.length} of ${course.lessons.length} lessons done</span><div class="progress"><i style="width:${entry.done.length / course.lessons.length * 100}%"></i></div></div><a class="btn btn-primary btn-sm" href="#/learning/${course.id}">${entry.done.length === course.lessons.length ? 'Review' : 'Continue'}</a></div>`).join('') : `<div class="empty"><span class="empty-mark">${icon('graduation-cap')}</span><h2>No courses yet</h2><p>Pick one, pay from your wallet and it opens here.</p><a class="btn btn-primary" href="course.html">See courses</a></div>`}</section>
      ${next.length ? `<h2 style="font-size:1.375rem;margin:40px 0 16px">You might like</h2><div class="course-grid">${next.map(Flex.courseCard).join('')}</div>` : ''}`;
  } };

  /* ----- Developer ----- */
  views.developer = { title: 'Developer', render(host) {
    let shown = false;
    host.innerHTML = `${Flex.viewHead('Developer', 'Use FlexTechHub from your own server.', '<a class="btn btn-line btn-sm" href="developers.html">Read the docs</a>')}
      <div class="stack" style="gap:24px"><section class="card stack"><h2>Test key</h2><div class="share"><input class="input mono" readonly data-key aria-label="Test API key"><button class="btn btn-line" type="button" data-show></button><button class="btn btn-ink" type="button" data-copy-key>${icon('copy')}Copy</button></div>
        <div class="note note-warn">${icon('triangle-alert')}<span>Keep this on your server. A key in a web page or app can be read by anyone.</span></div><div><button class="text-link" type="button" data-rotate>${icon('refresh-cw', 'icon-sm')}Make a new key</button></div></section>
      <section class="card"><form class="stack" novalidate><div><h2>Webhook</h2><p>We post to this address when a payment finishes or is refunded.</p></div><div class="field"><label for="webhook">Address</label><input class="input mono" id="webhook" name="webhook" type="url" placeholder="https://example.com/hooks/flextechhub" value="${esc(api.webhook())}"><span class="error" id="webhook-error"></span></div><div><button class="btn btn-primary" type="submit">Save address</button></div></form></section></div>`;
    const draw = () => {
      const key = api.apiKey();
      $('[data-key]', host).value = shown ? key : `${key.slice(0, 9)}${'•'.repeat(15)}`;
      $('[data-show]', host).innerHTML = shown ? `${icon('eye-off')}Hide` : `${icon('eye')}Show`;
    };
    $('[data-show]', host).addEventListener('click', () => { shown = !shown; draw(); });
    $('[data-copy-key]', host).addEventListener('click', () => Flex.copy(api.apiKey(), 'Key'));
    $('[data-rotate]', host).addEventListener('click', async () => {
      if (!(await Flex.confirm({ title: 'Make a new key?', message: 'The current key stops working straight away. Anything using it will need the new one.', action: 'Make a new key', danger: true }))) return;
      await api.rotateKey(); draw(); Flex.toast('New key ready', 'good');
    });
    $('form', host).addEventListener('submit', async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      if (!Flex.validate(form, { webhook: (value) => (!value || /^https:\/\/[^\s.]+\.[^\s]+$/.test(value) ? '' : 'Use a full address that starts with https://') })) return;
      await Flex.busy($('button', form), 'Saving', () => api.setWebhook(form.elements.webhook.value.trim()));
      Flex.toast('Webhook address saved', 'good');
    });
    draw();
  } };

  /* ----- Profile and security ----- */
  views.profile = { title: 'Profile and security', render(host) {
    const user = api.user();
    const alerts = api.alerts();
    const field = (id, label, value, extra) => `<div class="field"><label for="${id}">${label}</label><input class="input" id="${id}" name="${id}" value="${esc(value)}" ${extra || ''}><span class="error" id="${id}-error"></span></div>`;
    host.innerHTML = `${Flex.viewHead('Profile and security', `Member since ${Flex.date(user.joined)}, on the ${api.tier().name} plan.`)}
      <div class="two"><section class="card"><form class="stack" data-details novalidate><h2>Your details</h2><div class="form-grid">${field('firstName', 'First name', user.firstName, 'autocomplete="given-name"')}${field('lastName', 'Last name', user.lastName, 'autocomplete="family-name"')}</div>${field('email', 'Email', user.email, 'type="email" autocomplete="email"')}${field('phone', 'Phone number', Flex.prettyPhone(user.phone), 'type="tel" autocomplete="tel-national"')}<div><button class="btn btn-primary" type="submit">Save details</button></div></form></section>
      <section class="card"><form class="stack" data-pin novalidate><div><h2>Payment PIN</h2><p>You enter this every time you pay.</p></div>${field('current', 'Current PIN', '', 'type="password" inputmode="numeric" maxlength="4" autocomplete="off"')}${field('next', 'New PIN', '', 'type="password" inputmode="numeric" maxlength="4" autocomplete="off"')}<div><button class="btn btn-line" type="submit">Change PIN</button></div></form></section>
      <section class="card"><h2 style="margin-bottom:12px">Saved numbers</h2><div data-saved></div></section>
      <section class="card"><h2 style="margin-bottom:4px">Alerts</h2>${[['receipts', 'Email me a receipt for every payment'], ['lowBalance', 'Tell me when my balance is under ₦500'], ['offers', 'Tell me about price drops']].map(([id, label]) => `<label class="switch-row"><span>${label}</span><input class="switch" type="checkbox" role="switch" data-alert="${id}" ${alerts[id] ? 'checked' : ''}></label>`).join('')}</section></div>`;
    const drawSaved = () => {
      const items = api.beneficiaries();
      $('[data-saved]', host).innerHTML = items.length ? items.map((item) => `<div class="switch-row"><span class="row"><span class="tx-icon">${icon(Flex.data.services.find((service) => service.id === item.service).icon)}</span><span class="tx-main"><span class="strong">${esc(item.name)}</span><span class="hint">${esc(item.service === 'airtime' ? Flex.prettyPhone(item.value) : item.value)}</span></span></span><button class="icon-btn" type="button" data-remove="${item.id}" aria-label="Remove ${esc(item.name)}">${icon('trash-2')}</button></div>`).join('') : '<p>None yet. After you pay for a new number, choose Save number on the slip.</p>';
    };
    drawSaved();
    host.onclick = async (event) => {
      const button = event.target.closest('[data-remove]');
      if (!button) return;
      const item = api.beneficiaries().find((entry) => entry.id === button.dataset.remove);
      if (!(await Flex.confirm({ title: `Remove ${item.name}?`, message: 'You can save it again after your next payment.', action: 'Remove', danger: true }))) return;
      await api.removeBeneficiary(item.id); drawSaved(); Flex.toast(`${item.name} removed`);
    };
    $$('[data-alert]', host).forEach((input) => input.addEventListener('change', () => { api.setAlert(input.dataset.alert, input.checked); Flex.toast(input.checked ? 'Alert on' : 'Alert off'); }));
    $('[data-details]', host).addEventListener('submit', async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      if (!Flex.validate(form, { firstName: rules.required('your first name'), lastName: rules.required('your last name'), email: rules.email, phone: rules.phone })) return;
      const { firstName, lastName, email, phone } = form.elements;
      await Flex.busy($('button', form), 'Saving', () => api.updateProfile({ firstName: firstName.value.trim(), lastName: lastName.value.trim(), email: email.value.trim(), phone: Flex.cleanPhone(phone.value) }));
      Flex.toast('Details saved', 'good');
    });
    $('[data-pin]', host).addEventListener('submit', async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const four = (value) => (/^\d{4}$/.test(value) ? '' : 'A PIN is four digits.');
      if (!Flex.validate(form, { current: four, next: (value) => four(value) || (value === form.elements.current.value ? 'Choose a PIN you have not just used.' : '') })) return;
      try {
        await Flex.busy($('button', form), 'Changing', () => api.changePin(form.elements.current.value, form.elements.next.value));
        form.reset(); Flex.toast('PIN changed', 'good');
      } catch (problem) { Flex.fieldError(form.elements.current, problem.message); form.elements.current.focus(); }
    });
  } };

  /* ----- Support ----- */
  views.support = { title: 'Support', render(host) {
    host.innerHTML = `${Flex.viewHead('Support', 'Most questions are answered on the <a href="help.html">help page</a>.')}
      <div class="two"><section class="card"><form class="stack" novalidate><h2>Tell us what happened</h2>
        <div class="field"><label for="tx-ref">Payment <span class="muted">(optional)</span></label><select class="input" id="tx-ref" name="ref"><option value="">Not about a payment</option>${api.transactions().slice(0, 10).map((tx) => `<option value="${tx.ref}">${esc(tx.title)}, ${money(tx.amount)}, ${Flex.date(tx.date)}</option>`).join('')}</select></div>
        <div class="field"><label for="subject">What went wrong?</label><textarea class="input" id="subject" name="subject" maxlength="200" placeholder="My token did not load on the meter"></textarea><span class="error" id="subject-error"></span></div><div><button class="btn btn-primary" type="submit">Open a ticket</button></div></form></section>
      <section class="card"><h2 style="margin-bottom:8px">Your tickets</h2><div data-tickets></div></section></div>`;
    const draw = () => {
      const tickets = api.tickets();
      $('[data-tickets]', host).innerHTML = tickets.length ? tickets.map((ticket) => `<div class="notice" style="gap:6px"><div class="row between"><strong class="strong">${esc(ticket.subject)}</strong><span class="badge ${ticket.status === 'Solved' ? 'badge-good' : 'badge-warn'}">${ticket.status}</span></div>${ticket.reply ? `<p class="small">${esc(ticket.reply)}</p>` : ''}<span class="hint">${ticket.id}, ${Flex.ago(ticket.date)}</span></div>`).join('') : '<p>No tickets. If a payment goes wrong, open one here and we will look into it.</p>';
    };
    draw();
    $('form', host).addEventListener('submit', async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      if (!Flex.validate(form, { subject: (value) => (value.length >= 8 ? '' : 'Add a few more words so we can help.') })) return;
      const ticket = await Flex.busy($('button', form), 'Opening', () => api.addTicket({ subject: form.elements.subject.value.trim() }));
      form.reset(); draw(); Flex.toast(`Ticket ${ticket.id} opened`, 'good');
    });
  } };
})();
