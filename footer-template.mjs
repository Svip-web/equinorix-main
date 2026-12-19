const languages = { en:'/', es:'/es/', uk:'/uk/', ru:'/ru/' };
const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const address = 'AVDA ALJAIMA CONJUNTO MZAFIRO 0 1 00 PISO 450, NUM 26, PORTAL D, 29604 MARBELLA (MALAGA), ESPAÑA';
const whatsapp = "<svg fill=\"currentColor\" aria-hidden=\"true\" focusable=\"false\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 448 512\"><!--! Font Awesome Free 6.7.2 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free (Icons: CC BY 4.0, Fonts: SIL OFL 1.1, Code: MIT License) Copyright 2024 Fonticons, Inc. --><path d=\"M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z\"/></svg>";

export function renderFooter(lang, t, u, contactAnchor = '#footer') {
  const policy = (kind, label) => `<button type="button" data-policy="${kind}">${escape(label)}</button>`;
  const languageLinks = Object.entries(languages).map(([code, href]) => {
    const label = code === 'uk' ? 'UA' : code.toUpperCase();
    return code === lang ? `<span aria-current="page">${label}</span>` : `<a href="${href}" hreflang="${code}" lang="${code}">${label}</a>`;
  }).join(' / ');
  return `<footer class="footer"><div class="container"><div id="footer" class="footer__anchor anchor"></div>
<div class="footer__top">
  <div class="footer__brand"><div class="footer__logo"><img src="/assets/img/logo.png" width="165" height="135" alt="EQUINORIX SL"></div><div class="footer__text">${escape(t.footerText)}</div></div>
  <nav class="footer__navigation" aria-label="${escape(t.menuLabel)}"><ul><li><a href="#wrapper">${escape(t.nav.home)}</a></li><li><a href="#services">${escape(t.nav.services)}</a></li><li><a href="${contactAnchor}">${escape(t.nav.contact)}</a></li></ul></nav>
  <div class="footer__details"><div class="footer__contacts"><p class="footer__title">${escape(t.contacts)}</p><a href="mailto:consultingtaxes5@gmail.com">consultingtaxes5@gmail.com</a><a href="tel:+34657383274">+34 657 38 32 74</a></div><div class="footer__company"><p>EQUINORIX · NIF B22777809</p><address><span>${escape(u.registeredAddressLabel)}:</span> ${escape(address)}</address></div></div>
</div>
<div class="footer__bottom"><div class="footer__meta"><div class="footer__more-text">${escape(t.copyright)}</div><div class="footer__legal">${policy('legal',u.legalLink)}${policy('privacy',u.privacyLink)}${policy('cookies',u.cookiesLink)}<button type="button" id="cookie-settings">${escape(u.cookiesSettings)}</button></div></div><div class="footer__tools"><nav class="footer__more-lang" aria-label="${escape(t.languageLabel)}">${languageLinks}</nav><div class="footer__social"><a href="https://wa.me/34657383274" target="_blank" rel="noopener noreferrer">${whatsapp}<span>WhatsApp</span></a></div></div></div>
</div></footer>`;
}
