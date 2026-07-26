#!/usr/bin/env node
// Minimal CLI "admin panel" for the stored test-cookie jar (config/cookies.json).
//
//   node scripts/cookies-manager.mjs list
//   node scripts/cookies-manager.mjs add --name session --value abc --domain 127.0.0.1 [--path /] [--httpOnly] [--secure]
//   node scripts/cookies-manager.mjs validate
import path from 'node:path';
import { readFileSync, writeFileSync, existsSync, copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadSiteConfig, loadCookieStore, validateCookiesAgainstUrl } from '../src/config.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const STORE = path.join(ROOT, 'config/cookies.json');
const EXAMPLE = path.join(ROOT, 'config/cookies.example.json');

const [cmd, ...rest] = process.argv.slice(2);
const opt = (name) => {
  const i = rest.indexOf(`--${name}`);
  return i >= 0 ? rest[i + 1] : undefined;
};
const flag = (name) => rest.includes(`--${name}`);

const usage = `Usage:
  cookies-manager list
  cookies-manager add --name <n> --value <v> --domain <d> [--path /] [--httpOnly] [--secure]
  cookies-manager validate`;

function ensureStore() {
  if (!existsSync(STORE)) copyFileSync(EXAMPLE, STORE);
  const data = JSON.parse(readFileSync(STORE, 'utf8'));
  data.cookies ??= [];
  return data;
}

switch (cmd) {
  case 'add': {
    const name = opt('name');
    const value = opt('value');
    const domain = opt('domain');
    if (!name || value === undefined || !domain) {
      console.error(usage);
      process.exit(1);
    }
    const cookie = { name, value, domain, path: opt('path') ?? '/' };
    if (flag('httpOnly')) cookie.httpOnly = true;
    if (flag('secure')) cookie.secure = true;

    const data = ensureStore();
    data.cookies = data.cookies.filter((c) => !(c.name === cookie.name && c.domain === cookie.domain));
    data.cookies.push(cookie);
    writeFileSync(STORE, JSON.stringify(data, null, 2) + '\n');
    console.log(`✔ stored cookie "${cookie.name}" for ${cookie.domain} in config/cookies.json`);
    break;
  }

  case 'list': {
    const store = loadCookieStore();
    console.log(`${store.cookies.length} cookie(s) from ${store.source}:`);
    for (const c of store.cookies) {
      console.log(
        `  ${c.name}=${c.value.length > 24 ? c.value.slice(0, 24) + '…' : c.value}  (${c.domain ?? c.url}${c.path ?? ''}${c.httpOnly ? ', httpOnly' : ''}${c.secure ? ', secure' : ''})`
      );
    }
    break;
  }

  case 'validate': {
    const store = loadCookieStore();
    store.errors.forEach((e) => console.error(`✖ ${e}`));
    try {
      const site = loadSiteConfig();
      validateCookiesAgainstUrl(store.cookies, site.targetUrl).forEach((w) => console.warn(`⚠ ${w}`));
      if (!store.errors.length) {
        console.log(`✔ ${store.cookies.length} cookie(s) parsed; target is ${site.targetUrl}`);
      }
    } catch (err) {
      console.error(`✖ ${err.message}`);
      process.exitCode = 1;
    }
    if (store.errors.length) process.exitCode = 1;
    break;
  }

  default:
    console.log(usage);
}
