/* Header, footer and behaviour shared by every public page. Edit the navigation here, once. */
(function () {
  const { base, config } = Flex;
  const page = document.body.dataset.page || '';
  const links = [
    ['recharge', 'API.html', 'Recharge and bills'],
    ['courses', 'course.html', 'Courses'],
    ['refer', 'refer-and-earn.html', 'Refer and earn'],
    ['rates', 'rates.html', 'Rates'],
    ['blog', 'blog.html', 'Guides'],
    ['help', 'help.html', 'Help'],
  ];

  const header = Flex.$('#site-header');
  if (header) {
    const signedIn = Flex.api.isSignedIn();
    header.className = 'site-header';
    header.innerHTML = `<div class="wrap site-header-in">${Flex.logo()}
      <nav class="site-nav" id="site-nav" aria-label="Main">
        ${links.map(([id, href, label]) => `<a href="${base}${href}"${id === page ? ' aria-current="page"' : ''}>${label}</a>`).join('')}
      </nav>
      <div class="site-actions">
        ${signedIn
    ? `<a class="btn btn-ink btn-sm" href="${base}API.html">My wallet</a>`
    : `<a class="btn btn-ghost btn-sm" href="${base}login.html">Log in</a><a class="btn btn-ink btn-sm hide-s" href="${base}register.html">Create account</a>`}
        <button class="icon-btn nav-toggle" type="button" aria-label="Menu" aria-expanded="false" aria-controls="site-nav">${Flex.icon('menu')}</button>
      </div></div>`;
    const toggle = Flex.$('.nav-toggle', header);
    const nav = Flex.$('.site-nav', header);
    const setOpen = (open) => {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.innerHTML = Flex.icon(open ? 'x' : 'menu');
    };
    toggle.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) { setOpen(false); toggle.focus(); }
    });
  }

  const footer = Flex.$('#site-footer');
  if (footer) {
    const list = (title, items) => `<div><h2>${title}</h2><ul>${items.map(([href, label]) => `<li><a href="${base}${href}">${label}</a></li>`).join('')}</ul></div>`;
    footer.classList.add('site-footer');
    footer.innerHTML = `<div class="wrap">
      <div class="footer-grid">
        <div class="stack">
          ${Flex.logo(true)}
          <p>Airtime, data, bills and tech courses, paid for from one wallet.</p>
          <form class="stack-s" id="newsletter" novalidate>
            <label class="small" for="newsletter-email">Get new courses and price changes by email</label>
            <div class="newsletter">
              <input class="input" id="newsletter-email" name="email" type="email" autocomplete="email" placeholder="you@example.com">
              <button class="btn btn-primary" type="submit">Subscribe</button>
            </div>
            <span class="error" id="newsletter-email-error" style="color:#ff9d95"></span>
          </form>
        </div>
        ${list('Pay', [['API.html#/airtime', 'Airtime'], ['API.html#/data', 'Data bundles'], ['API.html#/electricity', 'Electricity'], ['API.html#/cable', 'Cable TV'], ['API.html#/exam-pins', 'Exam PINs']])}
        ${list('Company', [['about.html', 'About'], ['course.html', 'Courses'], ['teacher.html', 'Instructors'], ['refer-and-earn.html', 'Refer and earn'], ['developers.html', 'Developers']])}
        <div><h2>Contact</h2><ul>
          <li><a href="${config.phoneHref}">${config.phone}</a></li>
          <li><a href="mailto:${config.email}">${config.email}</a></li>
          <li>${config.address}</li>
          <li><a href="${base}contact.html">Send a message</a></li></ul></div>
      </div>
      <div class="footer-base">
        <span class="row">© ${new Date().getFullYear()} ${config.brand} ${Flex.demoTag()}</span>
        <nav aria-label="Legal"><a href="${base}help.html">Help</a><a href="${base}privacy.html">Privacy</a><a href="${base}terms.html">Terms</a></nav>
      </div></div>`;
    Flex.$('#newsletter').addEventListener('submit', async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      if (!Flex.validate(form, { email: Flex.rules.email })) return;
      await Flex.busy(Flex.$('button', form), 'Subscribing', () => Flex.api.subscribe());
      form.reset();
      Flex.toast('Subscribed. Look out for our next email.', 'good');
    });
  }

  Flex.$$('[data-service-list]').forEach((host) => {
    host.innerHTML = Flex.data.services.map((service) => {
      const href = service.id === 'learning' ? 'course.html' : `API.html#/${service.id}`;
      return `<a class="service" href="${base}${href}">${Flex.icon(service.icon, 'icon-lg')}<b>${service.name}</b><span>${service.blurb}</span></a>`;
    }).join('');
  });

  Flex.$$('[data-contact]').forEach((node) => { node.textContent = config[node.dataset.contact]; });
  Flex.hydrateIcons();
})();
