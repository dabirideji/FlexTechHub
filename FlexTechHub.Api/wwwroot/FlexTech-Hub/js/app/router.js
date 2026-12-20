/* Hash router for API.html: #/airtime?phone=..., #/learning/<id>. Each view draws into a fresh <div>. */
(function () {
  if (!Flex.requireSignIn()) return;
  Flex.shell();
  const main = Flex.$('#main');
  let first = true;

  async function show() {
    const [path, query] = location.hash.replace(/^#\/?/, '').split('?');
    const [name, ...rest] = path.split('/');
    const id = Object.hasOwn(Flex.views, name) ? name : 'home';
    if (name && id === 'home' && name !== 'home') history.replaceState(null, '', '#/');
    Flex.$$('dialog[open]').forEach((node) => node.close());
    const view = Flex.views[id];
    document.title = `${view.title} | FlexTechHub`;
    Flex.markNav(id);
    const host = document.createElement('div');
    main.replaceChildren(host);
    window.scrollTo(0, 0);
    await view.render(host, { params: new URLSearchParams(query || ''), sub: rest.join('/') });
    if (!first) main.focus({ preventScroll: true });
    first = false;
  }

  window.addEventListener('hashchange', show);
  show();
})();
