import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderFooter } from './footer-template.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const copy = JSON.parse(await fs.readFile(path.join(root, 'legal-content.json'), 'utf8'));
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

for (const lang of ['en', 'es', 'uk', 'ru']) {
  const file = path.join(root, 'site-copy', lang === 'en' ? '' : lang, 'index.html');
  let html = await fs.readFile(file, 'utf8');
  const dataPattern = /(<script type="application\/json" id="page-data">)([\s\S]*?)(<\/script>)/;
  const data = JSON.parse(html.match(dataPattern)[2]);
  const u = Object.assign(data.u, copy[lang]);
  delete u.formPrivacyText;
  delete u.formPrivacyLink;
  for (const key of ['legalText', 'policyText', 'cookiePolicyText', 'cookiesText', 'necessaryText', 'registeredAddressLabel']) {
    if (!u[key]?.trim()) throw new Error(`${lang}: missing ${key}`);
  }
  html = html.replace(dataPattern, (_, start, old, end) => start + JSON.stringify(data).replaceAll('<', '\\u003c') + end);
  html = html.replace(/(<button\b[^>]*\bdata-policy="(?:legal|privacy|cookies)"[^>]*?)\sdisabled(?=[\s>])/g, '$1');
  if (!html.includes('href="/assets/legal.css"')) html = html.replace('</head>', '<link rel="stylesheet" href="/assets/legal.css"></head>');
  if (!html.includes('href="/assets/footer-layout.css"')) html = html.replace('</head>', '<link rel="stylesheet" href="/assets/footer-layout.css"></head>');
  if (!html.includes('href="/assets/contact-modal.css"')) html = html.replace('</head>', '<link rel="stylesheet" href="/assets/contact-modal.css"></head>');

  html = html.replace(/<footer\b[\s\S]*?<\/footer>/, renderFooter(lang, data.t, u));

  html = html.replace(/<p class="form__privacy">[\s\S]*?<\/p>/, '');
  html = html.replace(/(<h2 id="cookie-title">[\s\S]*?<\/h2>)(?:<p>[\s\S]*?<\/p>)?/, '$1<p>' + escape(u.cookiesText) + '</p>');
  html = html.replace(/(<strong>[^<]*<\/strong>)(?:<small>[^<]*<\/small>)?(<\/span><\/label><\/div><div class="cookie-actions">)/, '$1<small>' + escape(u.necessaryText) + '</small>$2');
  await fs.writeFile(file, html);
}
console.log('Updated legal, privacy, cookies and company details in all four languages.');
