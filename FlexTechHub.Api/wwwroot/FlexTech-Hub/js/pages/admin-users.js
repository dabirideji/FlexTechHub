/* Manage users: list, add, edit, delete. Same four pages as before, now in the wallet frame. */
(function () {
  if (!Flex.requireSignIn()) return;
  const { $, esc, icon, api, rules } = Flex;
  Flex.shell();
  Flex.markNav('users');
  const host = $('#main');
  const script = document.body.dataset.script;
  const id = new URLSearchParams(location.search).get('id');
  const roles = ['USER', 'STUDENT', 'TEACHER', 'ADMIN'];
  const roleName = (role) => role[0] + role.slice(1).toLowerCase();
  const crumbs = (name) => `<nav class="crumbs" aria-label="Breadcrumb"><a href="Getusers.html">Users</a>${icon('chevron-right', 'icon-sm')}<span>${name}</span></nav>`;
  const missing = () => { host.innerHTML = `<div class="empty"><span class="empty-mark">${icon('user')}</span><h1 style="font-size:1.5rem">We could not find that user</h1><p>They may have been deleted already.</p><a class="btn btn-primary" href="Getusers.html">Back to users</a></div>`; };

  async function list() {
    host.innerHTML = `${Flex.viewHead('Users', 'Everyone with an account, and what they can do.', `<a class="btn btn-primary" href="Createuser.html">${icon('user-plus')}Add user</a>`)}
      <section class="card"><div class="toolbar"><div class="affix grow"><span class="affix-start">${icon('search')}</span><input class="input" type="search" data-q placeholder="Search by name, email or phone" aria-label="Search users"></div><select class="input" data-role aria-label="Role" style="width:auto"><option value="">All roles</option>${roles.map((role) => `<option value="${role}">${roleName(role)}</option>`).join('')}</select></div><div data-list>${'<span class="skeleton" style="height:52px;margin-bottom:10px"></span>'.repeat(5)}</div></section>`;
    const users = await api.users();
    const tone = { ADMIN: 'badge-brand', TEACHER: 'badge-good', STUDENT: 'badge-warn', USER: '' };
    const draw = () => {
      const query = $('[data-q]', host).value.trim().toLowerCase();
      const role = $('[data-role]', host).value;
      const found = users.filter((user) => (!role || user.role === role) && `${user.firstName} ${user.lastName} ${user.email} ${user.phone}`.toLowerCase().includes(query));
      $('[data-list]', host).innerHTML = found.length ? `<div class="table-scroll"><table class="table"><thead><tr><th>Name</th><th class="col-wide">Email</th><th class="col-wide">Phone</th><th>Role</th><th><span class="sr-only">Actions</span></th></tr></thead><tbody>${found.map((user) => {
        const name = esc(`${user.firstName} ${user.lastName}`);
        return `<tr><td><span class="row strong" style="white-space:nowrap"><span class="avatar">${esc(Flex.initials(`${user.firstName} ${user.lastName}`))}</span>${name}</span></td><td class="col-wide">${esc(user.email)}</td><td class="col-wide">${esc(Flex.prettyPhone(user.phone))}</td><td><span class="badge ${tone[user.role] || ''}">${roleName(user.role)}</span></td><td><span class="row" style="justify-content:flex-end;gap:2px"><a class="icon-btn" href="Update.html?id=${encodeURIComponent(user.id)}" aria-label="Edit ${name}">${icon('pencil')}</a><a class="icon-btn" href="Delete.html?id=${encodeURIComponent(user.id)}" aria-label="Delete ${name}" style="color:var(--bad)">${icon('trash-2')}</a></span></td></tr>`;
      }).join('')}</tbody></table></div>` : `<div class="empty"><span class="empty-mark">${icon('search')}</span><h2>No users match that</h2><p>Try part of a name or choose All roles.</p></div>`;
    };
    $('.toolbar', host).addEventListener('input', draw);
    draw();
  }

  async function edit(user) {
    const field = (name, label, value, extra) => `<div class="field"><label for="${name}">${label}</label><input class="input" id="${name}" name="${name}" value="${esc(value || '')}" ${extra || ''}><span class="error" id="${name}-error"></span></div>`;
    const title = user ? `Edit ${esc(user.firstName)}` : 'Add a user';
    host.innerHTML = `${crumbs(title)}${Flex.viewHead(title, user ? '' : 'They will get an email to set their own password.')}
      <section class="card" style="max-width:680px"><form class="stack" novalidate><div class="form-grid">${field('firstName', 'First name', user?.firstName)}${field('lastName', 'Last name', user?.lastName)}${field('email', 'Email', user?.email, 'type="email"')}${field('phone', 'Phone number', user && Flex.prettyPhone(user.phone), 'type="tel"')}
        <fieldset class="choices full"><legend>Role</legend>${roles.map((role) => `<label class="choice"><input type="radio" name="role" value="${role}" ${role === (user?.role || 'USER') ? 'checked' : ''}><span>${roleName(role)}</span></label>`).join('')}</fieldset></div>
        <div class="row"><button class="btn btn-primary" type="submit">${user ? 'Save changes' : 'Add user'}</button><a class="btn btn-ghost" href="Getusers.html">Cancel</a></div></form></section>`;
    $('form', host).addEventListener('submit', async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      if (!Flex.validate(form, { firstName: rules.required('a first name'), lastName: rules.required('a last name'), email: rules.email, phone: rules.phone })) return;
      const values = Object.fromEntries(new FormData(form));
      await Flex.busy($('button', form), 'Saving', () => api.saveUser({ ...(user ? { id: user.id } : {}), ...values, phone: Flex.cleanPhone(values.phone) }));
      location.href = 'Getusers.html';
    });
  }

  async function remove(user) {
    const name = esc(`${user.firstName} ${user.lastName}`);
    host.innerHTML = `${crumbs(`Delete ${esc(user.firstName)}`)}<section class="card stack" style="max-width:520px"><h1 style="font-size:1.75rem">Delete ${name}?</h1><p>They will be signed out and lose access to their wallet and courses. This cannot be undone.</p>
      <dl class="slip-rows"><div><dt>Email</dt><dd>${esc(user.email)}</dd></div><div><dt>Phone</dt><dd>${esc(Flex.prettyPhone(user.phone))}</dd></div><div><dt>Role</dt><dd>${roleName(user.role)}</dd></div></dl>
      <div class="row"><button class="btn btn-danger" type="button" data-delete>Delete user</button><a class="btn btn-ghost" href="Getusers.html">Keep user</a></div></section>`;
    $('[data-delete]', host).addEventListener('click', async (event) => {
      await Flex.busy(event.currentTarget, 'Deleting', () => api.deleteUser(user.id));
      location.href = 'Getusers.html';
    });
  }

  (async () => {
    if (script === 'list') { list(); return; }
    if (script === 'create') { edit(null); return; }
    const user = await api.getUser(id);
    if (!user) missing(); else if (script === 'update') edit(user); else remove(user);
  })();
})();
