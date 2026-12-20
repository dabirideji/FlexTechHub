/* One place for brand facts. Change them here and every page follows. */
window.Flex = window.Flex || {};

Flex.config = {
  brand: 'FlexTechHub',
  email: 'info@flextechhub.com',
  phone: '+234 814 254 6500',
  phoneHref: 'tel:+2348142546500',
  address: 'No. 4 Ikeja Street, Lagos State',

  // The whole frontend runs on js/mock-api.js: no real money moves and nothing leaves the browser.
  // While that is true, keep this on so visitors are not misled. It shows a small "Demo" tag.
  demo: true,

  // Signed-in demo user can approve payments with this PIN.
  demoPin: '1234',
};

// Pages in sub-folders (Users/) need "../" in front of links. Work it out from this script's own URL.
Flex.base = (function () {
  const src = document.currentScript.getAttribute('src');
  return src.replace(/js\/config\.js.*$/, '');
})();
