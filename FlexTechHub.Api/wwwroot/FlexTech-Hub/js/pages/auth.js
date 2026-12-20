/* Log in, create account, reset password. Mocked: passwords are checked for length, then dropped. */
(function () {
  const { $, $$, api, rules } = Flex;
  const script = document.body.dataset.script;
  const params = new URLSearchParams(location.search);

  // Only ever go to a page on this site, whatever ?next= says.
  function destination() {
    try {
      const target = new URL(params.get('next') || 'API.html', location.href);
      return target.origin === location.origin && /^https?:$/.test(target.protocol) ? target.href : 'API.html';
    } catch { return 'API.html'; }
  }

  $$('[data-logo]').forEach((node) => { node.outerHTML = Flex.logo(); });
  $$('[data-demo-only]').forEach((node) => { node.hidden = !Flex.config.demo; });
  $$('[data-keep-next]').forEach((link) => { if (params.get('next')) link.href += `?next=${encodeURIComponent(params.get('next'))}`; });
  Flex.hydrateIcons();

  $$('[data-peek]').forEach((button) => button.addEventListener('click', () => {
    const input = $(`#${button.dataset.peek}`);
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    button.innerHTML = Flex.icon(show ? 'eye-off' : 'eye');
    button.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  }));

  $('[data-demo]')?.addEventListener('click', async (event) => {
    await Flex.busy(event.currentTarget, 'Opening', () => api.loginDemo());
    location.href = destination();
  });

  const form = $('form');
  const submit = $('button[type=submit]', form);
  const forms = {
    login: {
      rules: { id: (value) => (value ? '' : 'Enter your email or phone number.'), password: (value) => (value ? '' : 'Enter your password.') },
      async run(values) {
        try { await Flex.busy(submit, 'Logging in', () => api.login(values)); location.href = destination(); } catch (problem) {
          if (!(problem instanceof Flex.ApiError)) throw problem;
          const note = $('[data-error]'); note.hidden = false; $('span', note).textContent = problem.message;
        }
      },
    },
    register: {
      rules: {
        firstName: rules.required('your first name'), lastName: rules.required('your last name'), email: rules.email, phone: rules.phone,
        password: (value) => (value.length >= 8 ? '' : 'Use at least 8 characters.'),
      },
      async run(values) { await Flex.busy(submit, 'Creating your account', () => api.register(values)); location.href = destination(); },
    },
    reset: {
      rules: { email: rules.email },
      async run(values) {
        await Flex.busy(submit, 'Sending', () => api.requestReset());
        form.innerHTML = `<div class="note note-good">${Flex.icon('mail')}<span>If ${Flex.esc(values.email)} has an account, a reset link is on its way. It works for 30 minutes.</span></div><a class="btn btn-line btn-block" href="login.html">Back to log in</a>`;
      },
    },
  };

  if (script === 'register' && params.get('ref')) {
    form.elements.code.value = params.get('ref').replace(/[^a-z0-9]/gi, '').slice(0, 12).toUpperCase();
  }
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!Flex.validate(form, forms[script].rules)) return;
    const values = Object.fromEntries(new FormData(form));
    Object.keys(values).forEach((key) => { if (key !== 'password') values[key] = values[key].trim(); });
    forms[script].run(values);
  });
})();
