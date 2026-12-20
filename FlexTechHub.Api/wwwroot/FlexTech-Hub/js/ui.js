/* Small shared helpers: formatting, escaping, toasts, dialogs, form state. No dependencies. */
(function () {
  const whole = new Intl.NumberFormat('en-NG', { maximumFractionDigits: 0 });
  const kobo = new Intl.NumberFormat('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  // Whole naira stays short (₦500); anything with kobo always shows two digits (₦24,850.50).
  Flex.money = function (value) {
    const amount = Math.abs(Math.round(value * 100) / 100);
    return `${value < 0 ? '-' : ''}₦${(Number.isInteger(amount) ? whole : kobo).format(amount)}`;
  };
  Flex.esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  Flex.$ = (selector, root) => (root || document).querySelector(selector);
  Flex.$$ = (selector, root) => Array.from((root || document).querySelectorAll(selector));
  Flex.initials = (name) => String(name).split(/[\s-]+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');

  Flex.date = function (iso, withTime) {
    const options = { day: 'numeric', month: 'short', year: 'numeric' };
    if (withTime) Object.assign(options, { hour: 'numeric', minute: '2-digit' });
    return new Intl.DateTimeFormat('en-NG', options).format(new Date(iso));
  };

  Flex.ago = function (iso) {
    const minutes = Math.round((Date.now() - new Date(iso)) / 60000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes} min ago`;
    if (minutes < 1440) return `${Math.round(minutes / 60)} hr ago`;
    if (minutes < 2880) return 'Yesterday';
    return Flex.date(iso);
  };

  /* ----- Phone numbers ----- */
  Flex.cleanPhone = (value) => String(value).replace(/\D/g, '').replace(/^234/, '0').slice(0, 11);
  Flex.isPhone = (value) => /^0[789][01]\d{8}$/.test(Flex.cleanPhone(value));
  Flex.prettyPhone = (value) => Flex.cleanPhone(value).replace(/^(\d{4})(\d{3})(\d+)$/, '$1 $2 $3');
  Flex.detectNetwork = function (value) {
    const prefix = Flex.cleanPhone(value).slice(0, 4);
    return Flex.data.networks.find((network) => network.prefixes.includes(prefix)) || null;
  };
  Flex.network = (id) => Flex.data.networks.find((network) => network.id === id);

  /* ----- Toasts ----- */
  Flex.toast = function (message, kind) {
    let host = Flex.$('.toasts');
    if (!host) {
      host = document.createElement('div');
      host.className = 'toasts';
      host.setAttribute('role', 'status');
      host.setAttribute('aria-live', 'polite');
      document.body.append(host);
    }
    const node = document.createElement('div');
    node.className = `toast ${kind ? `toast-${kind}` : ''}`;
    node.innerHTML = `${Flex.icon(kind === 'good' ? 'circle-check' : kind === 'bad' ? 'circle-alert' : 'info')}<span>${Flex.esc(message)}</span>`;
    host.append(node);
    setTimeout(() => node.remove(), 4200);
  };

  /* ----- Dialogs (native <dialog>: focus trap and Esc come for free) ----- */
  Flex.dialog = function (options) {
    const node = document.createElement('dialog');
    node.className = `dialog ${options.className || ''}`;
    node.setAttribute('aria-label', options.title || 'Dialog');
    node.innerHTML = options.bare ? options.body : `
      <div class="dialog-head"><h2 style="font-size:1.375rem">${Flex.esc(options.title)}</h2>
        <button class="icon-btn" type="button" data-close aria-label="Close">${Flex.icon('x')}</button></div>
      <div class="dialog-body">${options.body}</div>`;
    document.body.append(node);
    Flex.hydrateIcons(node);
    const close = () => node.close();
    node.addEventListener('click', (event) => {
      if (event.target === node || event.target.closest('[data-close]')) close();
    });
    node.addEventListener('close', () => { node.remove(); if (options.onClose) options.onClose(); });
    node.showModal();
    if (options.onOpen) options.onOpen(node, close);
    return { node, close };
  };

  Flex.confirm = (options) => new Promise((resolve) => {
    let answer = false;
    Flex.dialog({
      title: options.title,
      body: `<p>${Flex.esc(options.message)}</p><div class="row" style="justify-content:flex-end">
        <button class="btn btn-ghost" type="button" data-close>Cancel</button>
        <button class="btn ${options.danger ? 'btn-danger' : 'btn-primary'}" type="button" data-yes>${Flex.esc(options.action)}</button></div>`,
      onOpen: (node, close) => Flex.$('[data-yes]', node).addEventListener('click', () => { answer = true; close(); }),
      onClose: () => resolve(answer),
    });
  });

  /* ----- Button and form state ----- */
  Flex.busy = async function (button, label, work) {
    const original = button.innerHTML;
    button.setAttribute('aria-busy', 'true');
    button.innerHTML = `<span class="spinner"></span>${Flex.esc(label)}`;
    try { return await work(); } finally { button.removeAttribute('aria-busy'); button.innerHTML = original; }
  };

  Flex.fieldError = function (input, message) {
    const error = Flex.$(`#${input.id}-error`) || input.closest('.field')?.querySelector('.error');
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (error) { error.textContent = message || ''; error.classList.toggle('is-on', Boolean(message)); }
    return !message;
  };

  /* rules: { fieldName: (value, form) => 'message' | '' }. Focuses the first bad field. */
  Flex.validate = function (form, rules) {
    let first = null;
    Object.entries(rules).forEach(([name, rule]) => {
      const input = form.elements[name];
      const message = rule(String(input.value || '').trim(), form);
      const target = input.length && !input.id ? input[0] : input;
      if (!Flex.fieldError(target, message) && !first) first = target;
    });
    if (first) first.focus();
    return !first;
  };

  Flex.copy = async function (text, label) {
    try { await navigator.clipboard.writeText(text); } catch {
      const area = document.createElement('textarea');
      area.value = text; document.body.append(area); area.select(); document.execCommand('copy'); area.remove();
    }
    Flex.toast(`${label || 'Text'} copied`, 'good');
  };

  Flex.download = function (filename, content, type) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([content], { type: type || 'text/plain' }));
    link.download = filename; link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };

  Flex.cover = (course, className) => `<div class="cover ${className || ''}" style="--cover:${Flex.data.categories[course.category].color}" aria-hidden="true"><b>${Flex.esc(course.code)}</b></div>`;

  Flex.demoTag = () => (Flex.config.demo ? '<span class="demo-tag" title="Sample data. No real money moves.">Demo</span>' : '');
})();
