import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const copy = JSON.parse(await fs.readFile(path.join(root, 'legal-content.json'), 'utf8'));
const address = 'AVDA ALJAIMA CONJUNTO MZAFIRO 0 1 00 PISO 450, NUM 26, PORTAL D, 29604 MARBELLA (MALAGA), ESPAÑA';
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

for (const lang of ['en', 'es', 'uk', 'ru']) {
  const file = path.join(root, 'site-copy', lang === 'en' ? '' : lang, 'index.html');
  let html = await fs.readFile(file, 'utf8');
  const dataPattern = /(<script type="application\/json" id="page-data">)([\s\S]*?)(<\/script>)/;
  const data = JSON.parse(html.match(dataPattern)[2]);
  const u = Object.assign(data.u, copy[lang]);
  for (const key of ['legalText', 'policyText', 'cookiePolicyText', 'cookiesText', 'necessaryText', 'formPrivacyText', 'formPrivacyLink', 'registeredAddressLabel']) {
    if (!u[key]?.trim()) throw new Error(`${lang}: missing ${key}`);
  }
  html = html.replace(dataPattern, (_, start, old, end) => start + JSON.stringify(data).replaceAll('<', '\\u003c') + end);
  html = html.replace(/(<button\b[^>]*\bdata-policy="(?:legal|privacy|cookies)"[^>]*?)\sdisabled(?=[\s>])/g, '$1');
  if (!html.includes('href="/assets/legal.css"')) html = html.replace('</head>', '<link rel="stylesheet" href="/assets/legal.css"></head>');
  if (!html.includes('href="/assets/footer-layout.css"')) html = html.replace('</head>', '<link rel="stylesheet" href="/assets/footer-layout.css"></head>');

  html = html.replace(/<div class="footer__company">[\s\S]*?<\/address><\/div>/, '');
  const company = `<div class="footer__company"><p>EQUINORIX · NIF B22777809</p><address><span>${escape(u.registeredAddressLabel)}</span> ${escape(address)}</address></div>`;
  html = html.replace('<div class="footer__more">', company + '<div class="footer__more">');

  html = html.replace(/<p class="form__privacy">[\s\S]*?<\/p>/, '');
  const notice = `<p class="form__privacy">${escape(u.formPrivacyText)} <button type="button" data-policy="privacy">${escape(u.formPrivacyLink)}</button></p>`;
  html = html.replace(/(<form\b[\s\S]*?)(<div class="form__btn">)/, '$1' + notice + '$2');
  html = html.replace(/(<h2 id="cookie-title">[\s\S]*?<\/h2>)(?:<p>[\s\S]*?<\/p>)?/, '$1<p>' + escape(u.cookiesText) + '</p>');
  html = html.replace(/(<strong>[^<]*<\/strong>)(?:<small>[^<]*<\/small>)?(<\/span><\/label><\/div><div class="cookie-actions">)/, '$1<small>' + escape(u.necessaryText) + '</small>$2');
  await fs.writeFile(file, html);
}
console.log('Updated legal, privacy, cookies and company details in all four languages.');
