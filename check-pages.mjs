import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { BASE_PATH, prefixRootUrl, rewriteJavaScript } from './build-github-pages.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const output = path.join(root, 'pages-dist');
let assetReferences = 0;
async function files(dir) {
  const list = [];
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const absolute = path.join(dir, entry.name);
    assert(!entry.isSymbolicLink(), 'No symlinks in deployment.');
    if (entry.isDirectory()) list.push(...await files(absolute));
    else list.push(absolute);
  }
  return list;
}

for (const language of ['en', 'es', 'uk', 'ru']) {
  const route = language === 'en' ? 'index.html' : language + '/index.html';
  const original = await fs.readFile(path.join(root, 'site-copy', route), 'utf8');
  const html = await fs.readFile(path.join(output, route), 'utf8');
  const data = /<script type="application\/json" id="page-data">([\s\S]*?)<\/script>/;
  assert.equal(html.match(data)?.[1], original.match(data)?.[1], route + ': preserve content JSON');
  assert.equal((html.match(/class="services__item"/g) || []).length, 7);
  const headings = [...html.matchAll(/<h([123])\b[^>]*>([\s\S]*?)<\/h\1>/g)];
  assert.equal(headings.filter(match => /<br\b/.test(match[2])).length, 0);
  for (const match of html.matchAll(/\b(?:href|src|poster|action)="(\/(?!\/)[^"]*)"/g)) {
    const url = new URL(match[1], 'https://pages.invalid');
    assert(url.pathname === BASE_PATH || url.pathname.startsWith(BASE_PATH + '/'), 'Unprefixed URL: ' + match[1]);
    if (url.pathname.includes('/api/')) continue;
    const relative = url.pathname.slice(BASE_PATH.length).replace(/^\//, '');
    const absolute = path.join(output, relative);
    const stat = await fs.stat(absolute);
    if (stat.isDirectory()) await fs.access(path.join(absolute, 'index.html'));
  }
}

for (const file of await files(output)) {
  if (!/\.(?:css|js|html)$/.test(file)) continue;
  const text = await fs.readFile(file, 'utf8');
  for (const match of text.matchAll(/["'(](\/equinorix-main\/assets\/[^"'\s)<]+)/g)) {
    const url = new URL(match[1], 'https://pages.invalid');
    assert(url.searchParams.has('v'), 'Missing asset revision: ' + match[1]);
    await fs.access(path.join(output, url.pathname.slice(BASE_PATH.length + 1)));
    assetReferences++;
  }
}

assert.equal(new URL(prefixRootUrl('/assets/config.js'), 'https://pages.invalid').pathname, BASE_PATH + '/assets/config.js');
assert.equal(prefixRootUrl('https://wa.me/34657383274'), 'https://wa.me/34657383274');
const validator = "source.startsWith('/')";
assert.equal(rewriteJavaScript(validator), validator);
const config = await fs.readFile(path.join(output, 'assets/config.js'), 'utf8');
assert.match(config, /preview:\s*true/);
assert.match(config, /contactEndpoint:\s*'\/equinorix-main\/api\/contact'/);
console.log(JSON.stringify({ passed: true, languages: 4, services: 7, assetReferences, basePath: BASE_PATH }));
