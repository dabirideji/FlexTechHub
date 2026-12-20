/* Wallet and admin frame: sidebar, top bar, phone tabs, notifications. Views are registered on Flex.views. */
(function () {
  const { $, $$, icon, money, esc, api, base } = Flex;
  Flex.views = {};

  const home = `${base}API.html`;
  const groups = [
    ['', [['home', 'layout-grid', 'Overview']]],
    ['Pay', [['airtime', 'phone', 'Airtime'], ['data', 'wifi', 'Data bundles'], ['electricity', 'zap', 'Electricity'], ['cable', 'tv', 'Cable TV'], ['exam-pins', 'ticket', 'Exam PINs'], ['print-cards', 'printer', 'Recharge cards'], ['betting', 'target', 'Betting wallet']]],
    ['Money', [['fund', 'plus', 'Add money'], ['transfer', 'send', 'Send to a member'], ['history', 'history', 'History']]],
    ['Grow', [['referrals', 'gift', 'Refer and earn'], ['upgrade', 'trending-up', 'Upgrade plan'], ['learning', 'graduation-cap', 'My courses'], ['developer', 'code-xml', 'Developer']]],
  ];
  const href = (id) => (id === 'home' ? `${home}#/` : `${home}#/${id}`);

  Flex.shell = function () {
    const user = api.user();
    document.body.insertAdjacentHTML('beforeend', `<div class="app">
      <aside class="side" id="side" aria-label="Wallet menu">
        <div class="row between">${Flex.logo(true)}<button class="side-close" type="button" data-menu-close aria-label="Close menu" style="width:42px">${icon('x')}</button></div>
        <nav class="stack" aria-label="Wallet">${groups.map(([name, items]) => `<div class="side-group">${name ? `<span>${name}</span>` : ''}${items.map(([id, glyph, label]) => `<a href="${href(id)}" data-nav="${id}">${icon(glyph)}${label}</a>`).join('')}</div>`).join('')}</nav>
        <div class="side-group side-end">
          <a href="${base}Users/Getusers.html" data-nav="users">${icon('users')}Manage users</a>
          <a href="${href('profile')}" data-nav="profile">${icon('settings')}Profile and security</a>
          <a href="${href('support')}" data-nav="support">${icon('life-buoy')}Support</a>
          <button type="button" data-logout>${icon('log-out')}Log out</button>
        </div>
      </aside>
      <div class="app-main">
        <header class="topbar">
          <button class="icon-btn menu-btn" type="button" data-menu aria-label="Open menu" aria-controls="side" aria-expanded="false">${icon('menu')}</button>
          ${Flex.demoTag()}
          <div class="topbar-end">
            <a class="wallet-chip" href="${href('fund')}" aria-label="Wallet balance. Add money">${icon('wallet', 'icon-sm')}<span class="amount" data-balance></span></a>
            <button class="icon-btn bell" type="button" data-bell aria-label="Notifications">${icon('bell')}<span class="bell-dot" hidden></span></button>
            <a class="avatar" href="${href('profile')}" aria-label="Profile" style="text-decoration:none" data-avatar>${Flex.initials(`${user.firstName} ${user.lastName}`)}</a>
          </div>
        </header>
        <main class="view" id="main" tabindex="-1"></main>
      </div>
      <nav class="tabs" aria-label="Quick menu">
        ${[['home', 'house', 'Home'], ['data', 'wifi', 'Data'], ['airtime', 'phone', 'Airtime'], ['history', 'history', 'History'], ['learning', 'graduation-cap', 'Courses']].map(([id, glyph, label]) => `<a href="${href(id)}" data-nav="${id}">${icon(glyph)}${label}</a>`).join('')}
      </nav></div>`);

    const side = $('#side');
    const menu = $('[data-menu]');
    const setMenu = (open) => {
      side.classList.toggle('is-open', open);
      menu.setAttribute('aria-expanded', String(open));
      $('.scrim')?.remove();
      if (open) {
        document.body.insertAdjacentHTML('beforeend', '<div class="scrim"></div>');
        $('.scrim').addEventListener('click', () => setMenu(false));
        $('[data-menu-close]').focus();
      }
    };
    menu.addEventListener('click', () => setMenu(true));
    $('[data-menu-close]').addEventListener('click', () => { setMenu(false); menu.focus(); });
    side.addEventListener('click', (event) => { if (event.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && side.classList.contains('is-open')) { setMenu(false); menu.focus(); } });
    $('[data-logout]').addEventListener('click', () => { api.logout(); location.href = `${base}login.html`; });
    $('[data-bell]').addEventListener('click', () => {
      const items = api.notifications();
      Flex.dialog({
        title: 'Notifications',
        body: items.length ? `<div>${items.slice(0, 12).map((item) => `<div class="notice ${item.read ? '' : 'is-new'}"><strong class="strong">${esc(item.title)}</strong><span class="hint">${Flex.ago(item.date)}</span></div>`).join('')}</div>` : '<p>Nothing yet. Receipts and refunds show up here.</p>',
        onClose: () => api.readNotifications(),
      });
    });

    const sync = () => {
      const person = api.user();
      $$('[data-balance]').forEach((node) => { node.textContent = money(api.balance()); });
      $('[data-avatar]').textContent = Flex.initials(`${person.firstName} ${person.lastName}`);
      $('.bell-dot').hidden = !api.notifications().some((item) => !item.read);
    };
    document.addEventListener('flex:change', sync);
    sync();
  };

  Flex.markNav = (id) => $$('[data-nav]').forEach((link) => {
    if (link.dataset.nav === id) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
  });

  Flex.requireSignIn = function () {
    if (api.isSignedIn()) return true;
    const here = location.pathname.split('/').slice(base ? -2 : -1).join('/') + location.search + location.hash;
    location.replace(`${base}login.html?next=${encodeURIComponent(here)}`);
    return false;
  };

  /* ----- Pieces shared by several views ----- */
  Flex.viewHead = (title, text, actions) => `<div class="view-head"><div><h1>${title}</h1>${text ? `<p>${text}</p>` : ''}</div>${actions || ''}</div>`;

  const glyphs = { fund: 'arrow-down-left', transfer: 'send', commission: 'gift', upgrade: 'trending-up', learning: 'graduation-cap' };
  Flex.txIcon = (tx) => glyphs[tx.service] || Flex.data.services.find((service) => service.id === tx.service)?.icon || 'receipt';
  Flex.txRow = function (tx) {
    const tone = tx.status === 'refunded' ? 'refunded' : tx.direction === 'in' ? 'in' : '';
    return `<button class="tx" type="button" data-tx="${tx.ref}"><span class="tx-icon ${tone}">${icon(Flex.txIcon(tx))}</span>
      <span class="tx-main"><span class="strong">${esc(tx.title)}</span><span class="hint">${esc(tx.detail)}</span></span>
      <span class="tx-end"><span class="amount ${tone}">${tx.direction === 'in' ? '+' : ''}${money(tx.amount)}</span><span class="hint">${tx.status === 'refunded' ? 'Refunded' : Flex.ago(tx.date)}</span></span></button>`;
  };

  /* Show a receipt. `extra` adds buttons before the standard ones. */
  Flex.showReceipt = function (tx, extra) {
    const again = { airtime: 1, data: 1, electricity: 1, cable: 1 }[tx.service];
    return Flex.dialog({
      title: 'Receipt', bare: true, className: 'dialog-slip',
      body: `${Flex.receipt(tx)}<div class="dialog-actions">${extra || ''}
        ${tx.service === 'print-cards' && tx.pins ? `<button class="btn btn-primary" type="button" data-cards="${tx.ref}">${icon('printer')}Print cards</button>` : `<button class="btn btn-line" type="button" data-print>${icon('printer')}Print</button>`}
        ${tx.status === 'refunded' ? `<a class="btn btn-line" href="${base}contact.html?ref=${tx.ref}">Get help</a>` : again ? `<a class="btn btn-line" href="${href(tx.service)}" data-close>${icon('refresh-cw')}Buy again</a>` : ''}
        <button class="btn btn-ink" type="button" data-close>Close</button></div>`,
      onOpen: (node) => { $('[data-print]', node)?.addEventListener('click', () => window.print()); },
    });
  };

  function showCards(tx) {
    const shop = (tx.rows.find(([label]) => label === 'Printed for') || [])[1] || '';
    Flex.dialog({
      title: 'Recharge cards', className: 'dialog-wide',
      body: `<div class="cards-sheet print-area">${tx.pins.map((pin) => `<div class="voucher"><span class="strong">${esc(pin.label)}</span><strong class="mono">${pin.value}</strong><span>Dial *311*PIN#</span><span class="hint">Serial ${pin.serial}. ${esc(shop)}</span></div>`).join('')}</div>
        <button class="btn btn-primary" type="button" data-print>${icon('printer')}Print this sheet</button>`,
      onOpen: (node) => $('[data-print]', node).addEventListener('click', () => window.print()),
    });
  }

  document.addEventListener('click', (event) => {
    const row = event.target.closest('[data-tx]');
    if (row) Flex.showReceipt(api.transaction(row.dataset.tx));
    const cards = event.target.closest('[data-cards]');
    if (cards) { cards.closest('dialog').close(); showCards(api.transaction(cards.dataset.cards)); }
  });
})();
