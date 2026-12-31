// Prints which Firebase settings are present. Never prints values.
import { existsSync, readFileSync } from 'node:fs';
const need = ['VITE_FIREBASE_API_KEY', 'VITE_FIREBASE_AUTH_DOMAIN', 'VITE_FIREBASE_PROJECT_ID', 'VITE_FIREBASE_APP_ID'];
const files = ['.env', '.env.local', '.env.development', '.env.development.local'].filter(existsSync);
if (!files.length) console.log('\n[env] No .env file here. Create one next to package.json (see .env.example).\n');
const values = {};
for (const f of files) {
  const buf = readFileSync(f);
  if (buf[0] === 0xff || buf[0] === 0xfe || buf.includes(0)) { console.log(`\n[env] ${f} is saved as UTF-16, so Vite cannot read it. Open it in Notepad > Save As > Encoding: UTF-8.\n`); continue; }
  for (const line of buf.toString('utf8').replace(/^\uFEFF/, '').split(/\r?\n/)) { const m = line.match(/^\s*(VITE_\w+)\s*=\s*(.*)$/); if (m) values[m[1]] = m[2].trim(); }
}
for (const k of need) console.log(`[env] ${k}: ${!values[k] ? 'MISSING' : /your|here|xxx/i.test(values[k]) ? 'PLACEHOLDER' : 'OK'}`);
