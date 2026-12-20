/* Behaviour for the public pages. Each page names its part in <body data-script="...">. */
(function () {
  const { $, $$, esc, money, icon, api, data } = Flex;
  const script = document.body.dataset.script;
  const params = new URLSearchParams(location.search);

  $$('[data-tier-table]').forEach((host) => { host.innerHTML = Flex.tierTable(host.dataset.tierTable === 'dark'); });
  $$('[data-faq]').forEach((host) => { host.innerHTML = Flex.faqItems(Flex.faqs.filter((item) => item.tags.includes(host.dataset.faq))); });

  function problem(host, message, retry) {
    host.innerHTML = `<div class="empty" style="grid-column:1/-1"><span class="empty-mark">${icon('circle-alert')}</span><h3>That did not load</h3><p>${esc(message)}</p><button class="btn btn-line" type="button">Try again</button></div>`;
    $('button', host).addEventListener('click', retry);
  }
  const skeletons = (count) => Array.from({ length: count }, () => `<div class="course-card"><span class="skeleton" style="aspect-ratio:16/9;border-radius:0"></span><div class="course-card-body"><span class="skeleton" style="height:22px;width:80%"></span><span class="skeleton" style="height:16px;width:55%"></span><span class="skeleton" style="height:24px;width:35%"></span></div></div>`).join('');

  function team(host, courses) {
    host.innerHTML = data.instructors.map((person) => {
      const taught = courses.filter((course) => person.covers.includes(course.category));
      const list = host.dataset.team === 'full' ? `<p class="small">${taught.map((course) => `<a href="course-detail.html?id=${course.id}">${esc(course.title)}</a>`).join(', ')}</p>` : '';
      return `<article class="person"><div class="monogram" style="--cover:${person.color}" aria-hidden="true">${Flex.initials(person.name)}</div><div class="stack-s"><h3>${person.name}</h3><p>${person.role}</p>${list}</div></article>`;
    }).join('');
  }

  const pages = {
    async home() {
      const form = $('#quick-buy');
      const phone = $('#quick-phone');
      const plan = $('#quick-plan');
      let network = null;
      const kind = () => form.elements.kind.value;
      const refresh = () => {
        const found = Flex.detectNetwork(phone.value);
        if (found?.id !== network?.id || !plan.dataset.ready) {
          network = found;
          plan.dataset.ready = '1';
          $('#quick-network').innerHTML = found ? `<span class="detected"><span class="net-dot net-${found.id}"></span>${found.name}</span>` : '';
          plan.innerHTML = found
            ? `<option value="">Choose a plan</option>${data.dataPlans[found.id].map((item) => `<option value="${item.id}">${item.size}, ${item.days} days, ${money(item.price)}</option>`).join('')}`
            : '<option value="">Enter a phone number first</option>';
        }
        $('#quick-amount-field').hidden = kind() === 'data';
        $('#quick-plan-field').hidden = kind() !== 'data';
      };
      form.addEventListener('input', refresh);
      phone.addEventListener('blur', () => { if (phone.value) phone.value = Flex.prettyPhone(phone.value); });
      refresh();
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const rules = { phone: (value) => Flex.rules.phone(value) || (network ? '' : 'We do not know that number. Check the first four digits.') };
        if (kind() === 'airtime') rules.amount = Flex.rules.amount(api.airtimeLimits.min, api.airtimeLimits.max);
        else rules.plan = (value) => (value ? '' : 'Choose a data plan.');
        if (!Flex.validate(form, rules)) return;
        const query = new URLSearchParams({ phone: Flex.cleanPhone(phone.value), network: network.id });
        if (kind() === 'airtime') query.set('amount', form.elements.amount.value); else query.set('plan', plan.value);
        location.href = `API.html#/${kind()}?${query}`;
      });

      const host = $('#featured-courses');
      const load = async () => {
        host.innerHTML = skeletons(4);
        try {
          const all = await api.courses();
          host.innerHTML = ['sql-for-beginners', 'python-for-beginners', 'cybersecurity', 'youtube-videos'].map((id) => Flex.courseCard(all.find((course) => course.id === id))).join('');
        } catch (error) { problem(host, error.message, load); }
      };
      await load();
    },

    async courses() {
      const host = $('#course-results');
      const filters = { category: params.get('category') || '', level: '', sort: 'rating', query: params.get('q') || '' };
      $('#course-search').value = filters.query;
      $('#course-categories').insertAdjacentHTML('beforeend', [['', 'All'], ...Object.entries(data.categories).map(([id, item]) => [id, item.name])]
        .map(([id, name]) => `<label class="choice"><input type="radio" name="category" value="${id}" ${id === filters.category ? 'checked' : ''}><span>${name}</span></label>`).join(''));
      const sorts = { rating: (a, b) => b.rating - a.rating, low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, title: (a, b) => a.title.localeCompare(b.title) };
      let all = [];
      const draw = () => {
        const query = filters.query.toLowerCase();
        const found = all.filter((course) => (!filters.category || course.category === filters.category) && (!filters.level || course.level === filters.level)
          && (!query || `${course.title} ${course.summary} ${course.lessons.join(' ')}`.toLowerCase().includes(query))).sort(sorts[filters.sort]);
        $('#course-count').textContent = `${found.length} ${found.length === 1 ? 'course' : 'courses'}`;
        host.innerHTML = found.length ? found.map(Flex.courseCard).join('') : `<div class="empty" style="grid-column:1/-1"><span class="empty-mark">${icon('search')}</span><h3>No courses match that</h3><p>Try a shorter word, or clear the filters to see everything.</p><button class="btn btn-line" type="button" id="clear-filters">Clear filters</button></div>`;
      };
      const load = async () => {
        host.innerHTML = skeletons(8);
        try { all = await api.courses(); draw(); } catch (error) { problem(host, error.message, load); }
      };
      $('#course-search').addEventListener('input', (event) => { filters.query = event.target.value.trim(); draw(); });
      $('#course-level').addEventListener('change', (event) => { filters.level = event.target.value; draw(); });
      $('#course-sort').addEventListener('change', (event) => { filters.sort = event.target.value; draw(); });
      $('#course-categories').addEventListener('change', (event) => { filters.category = event.target.value; draw(); });
      host.addEventListener('click', (event) => {
        if (!event.target.closest('#clear-filters')) return;
        Object.assign(filters, { category: '', level: '', query: '' });
        $('#course-search').value = ''; $('#course-level').value = ''; $('#course-categories input').checked = true;
        draw(); $('#course-search').focus();
      });
      await load();
    },

    async 'course-detail'() {
      const host = $('#course-detail');
      const course = await api.course(params.get('id') || '').catch(() => null);
      if (!course) {
        host.innerHTML = `<div class="empty"><span class="empty-mark">${icon('book-open')}</span><h1 style="font-size:1.75rem">We could not find that course</h1><p>It may have moved. The full list is one click away.</p><a class="btn btn-primary" href="course.html">See all courses</a></div>`;
        return;
      }
      document.title = `${course.title} | FlexTechHub`;
      const teacher = data.instructors.find((person) => person.covers.includes(course.category));
      const others = (await api.courses()).filter((item) => item.category === course.category && item.id !== course.id).slice(0, 4);
      const draw = () => {
        const enrolled = api.isSignedIn() && api.enrolment(course.id);
        host.innerHTML = `<nav class="crumbs" aria-label="Breadcrumb"><a href="course.html">Courses</a>${icon('chevron-right', 'icon-sm')}<a href="course.html?category=${course.category}">${data.categories[course.category].name}</a></nav>
          <div class="layout-aside"><div class="stack-l">
            ${Flex.cover(course, 'cover-large')}
            <div class="stack"><h1>${esc(course.title)}</h1><p class="lead">${esc(course.summary)}</p>
              <div class="course-meta"><span>${icon('clock', 'icon-sm')}${esc(course.duration)}</span><span>${icon('star', 'icon-sm')}${course.rating.toFixed(1)}</span><span>${icon('trending-up', 'icon-sm')}${esc(course.level)}</span><span>${icon('user', 'icon-sm')}${teacher.name}</span></div></div>
            <div class="stack"><h2 style="font-size:1.5rem">What you will be able to do</h2><ul class="tick-list">${course.outcomes.map((item) => `<li>${icon('check')}<span>${esc(item)}</span></li>`).join('')}</ul></div>
            <div><h2 style="font-size:1.5rem;margin-bottom:8px">Lessons</h2><ol class="lesson-list">${course.lessons.map((lesson, i) => `<li><span class="num">${i + 1}</span><span class="strong">${esc(lesson)}</span></li>`).join('')}</ol></div></div>
          <aside class="sticky slip-shadow"><div class="slip stack"><span class="amount" style="font-size:2.25rem;line-height:1.1">${money(course.price)}</span>
            ${enrolled ? `<p>You are enrolled. ${enrolled.done.length} of ${course.lessons.length} lessons done.</p><a class="btn btn-primary btn-block" href="API.html#/learning/${course.id}">Continue learning</a>`
    : `<p>One payment from your wallet. Start right after.</p><button class="btn btn-primary btn-block" type="button" id="enrol">Enrol now</button>`}
            <hr class="slip-cut" style="margin:4px 0"><dl class="slip-rows"><div><dt>Lessons</dt><dd>${course.lessons.length}</dd></div><div><dt>Takes about</dt><dd>${esc(course.duration)}</dd></div><div><dt>Level</dt><dd>${esc(course.level)}</dd></div></dl></div></aside></div>
          ${others.length ? `<section class="section"><h2 style="margin-bottom:24px">More in ${data.categories[course.category].name.toLowerCase()}</h2><div class="course-grid">${others.map(Flex.courseCard).join('')}</div></section>` : ''}`;
        $('#enrol')?.addEventListener('click', enrol);
      };
      const enrol = async () => {
        if (!api.isSignedIn()) { location.href = `login.html?next=${encodeURIComponent(`course-detail.html?id=${course.id}`)}`; return; }
        const tx = await Flex.askPin({ title: 'Enrol in this course', summary: course.title, amount: course.price, action: 'Pay and enrol', run: (pin) => api.enrol(course.id, pin) });
        if (!tx) return;
        draw();
        Flex.dialog({ title: 'Enrolled', bare: true, className: 'dialog-slip', body: `${Flex.receipt(tx)}<div class="dialog-actions"><a class="btn btn-primary" href="API.html#/learning/${course.id}">Start learning</a><button class="btn btn-line" type="button" data-close>Close</button></div>` });
      };
      draw();
    },

    async teachers() { $$('[data-team]').forEach(async (host) => team(host, await api.courses().catch(() => []))); },

    contact() {
      const form = $('#contact-form');
      if (params.get('topic')) form.elements.topic.value = params.get('topic');
      if (params.get('ref')) form.elements.reference.value = params.get('ref');
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (!Flex.validate(form, { name: Flex.rules.required('your name'), email: Flex.rules.email, message: (value) => (value.length >= 10 ? '' : 'Tell us a little more, at least 10 characters.') })) return;
        const email = form.elements.email.value;
        await Flex.busy($('button[type=submit]', form), 'Sending', () => api.contact());
        form.innerHTML = `<div class="empty"><span class="empty-mark">${icon('mail')}</span><h2 style="font-size:1.5rem">Message sent</h2><p>We will reply to ${esc(email)}.</p><a class="btn btn-line" href="help.html">Read the help page</a></div>`;
      });
    },

    blog() {
      $('#post-list').innerHTML = Flex.posts.map((post) => `<li><a class="post-row" href="single.html?id=${post.id}"><span class="small muted">${Flex.date(post.date)}<br>${post.topic}</span><span class="stack-s"><h2>${post.title}</h2><p>${post.intro}</p></span>${icon('arrow-right')}</a></li>`).join('');
    },

    post() {
      const post = Flex.posts.find((item) => item.id === params.get('id')) || Flex.posts[0];
      const others = Flex.posts.filter((item) => item !== post).slice(0, 2);
      document.title = `${post.title} | FlexTechHub`;
      $('#post').innerHTML = `<nav class="crumbs" aria-label="Breadcrumb"><a href="blog.html">Guides</a>${icon('chevron-right', 'icon-sm')}<span>${post.topic}</span></nav>
        <h1>${post.title}</h1><p class="lead" style="margin:16px 0 8px">${post.intro}</p><p class="small muted" style="margin-bottom:32px">${Flex.date(post.date)}</p><div class="prose">${post.body}</div>
        <section style="margin-top:64px"><h2 style="font-size:1.5rem;margin-bottom:16px">Read next</h2><ul class="post-list">${others.map((item) => `<li><a class="post-row" style="grid-template-columns:1fr 28px" href="single.html?id=${item.id}"><span class="stack-s"><h3>${item.title}</h3><p>${item.intro}</p></span>${icon('arrow-right')}</a></li>`).join('')}</ul></section>`;
    },

    refer() {
      const radios = (name, items, checked) => items.map((tier) => `<label class="choice"><input type="radio" name="${name}" value="${tier.id}" ${tier.id === checked ? 'checked' : ''}><span>${tier.name}</span></label>`).join('');
      $('#calc-tiers').innerHTML = radios('mine', data.tiers, 'reseller');
      $('#calc-targets').innerHTML = radios('theirs', data.tiers.filter((tier) => tier.fee), 'plus');
      const form = $('#calc');
      const draw = () => {
        const mine = data.tiers.find((tier) => tier.id === form.elements.mine.value);
        const theirs = data.tiers.find((tier) => tier.id === form.elements.theirs.value);
        const people = Number($('#calc-people').value);
        const each = theirs.fee * mine.referral / 100;
        $('#calc-people-out').textContent = people;
        $('#calc-total').textContent = money(each * people);
        $('#calc-rows').innerHTML = `<div><dt>${theirs.name} fee</dt><dd>${money(theirs.fee)}</dd></div><div><dt>Your share on ${mine.name}</dt><dd>${mine.referral}%</dd></div><div><dt>You earn per person</dt><dd>${money(each)}</dd></div><div><dt>People</dt><dd>${people}</dd></div>`;
      };
      form.addEventListener('input', draw);
      draw();
    },

    rates() {
      const priced = data.services.filter((service) => service.id !== 'learning');
      $('#rate-table').innerHTML = `<table class="table"><thead><tr><th>Service</th>${data.tiers.map((tier) => `<th class="num">${tier.name}</th>`).join('')}</tr></thead><tbody>${priced.map((service) => `<tr><td><span class="row strong">${icon(service.icon, 'col-wide')}${service.name}</span></td>${data.tiers.map((tier) => `<td class="num">${tier.discount[service.id] ? `${tier.discount[service.id]}%` : 'None'}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
      const host = $('#rate-networks');
      host.insertAdjacentHTML('beforeend', data.networks.map((network, i) => `<label class="choice"><input type="radio" name="network" value="${network.id}" ${i ? '' : 'checked'}><span><span class="net-dot net-${network.id}"></span>${network.name}</span></label>`).join(''));
      const draw = (id) => {
        $('#plan-table').innerHTML = `<table class="table"><thead><tr><th>Plan</th><th>Valid for</th>${data.tiers.map((tier) => `<th class="num">${tier.name}</th>`).join('')}<th><span class="sr-only">Buy</span></th></tr></thead><tbody>${data.dataPlans[id].map((plan) => `<tr><td class="strong">${plan.size}</td><td>${plan.days} days</td>${data.tiers.map((tier) => `<td class="num">${money(plan.price * (1 - tier.discount.data / 100))}</td>`).join('')}<td class="num"><a class="text-link" href="API.html#/data?network=${id}&plan=${plan.id}" aria-label="Buy ${plan.size}">Buy</a></td></tr>`).join('')}</tbody></table>`;
      };
      host.addEventListener('change', (event) => draw(event.target.value));
      draw('mtn');
    },

    help() {
      const draw = (query) => {
        const found = Flex.faqs.filter((item) => `${item.q} ${item.a}`.toLowerCase().includes(query));
        const groups = [...new Set(found.map((item) => item.group))];
        $('#help-results').innerHTML = groups.map((group) => `<section><h2 style="font-size:1.375rem;margin-bottom:12px">${group}</h2><div class="faq">${Flex.faqItems(found.filter((item) => item.group === group))}</div></section>`).join('')
          || `<div class="empty"><span class="empty-mark">${icon('search')}</span><h2 style="font-size:1.375rem">Nothing matches that</h2><p>Try another word, or send us your question.</p><a class="btn btn-line" href="contact.html">Contact us</a></div>`;
        if (query) $$('#help-results details').slice(0, 3).forEach((node) => { node.open = true; });
      };
      $('#help-search').addEventListener('input', (event) => draw(event.target.value.trim().toLowerCase()));
      draw('');
    },
  };

  if (pages[script]) pages[script]();
  if (script !== 'teachers') pages.teachers();
})();
