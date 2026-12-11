// One-time copy of the old Firestore data (project kungproject-5db56) into MySQL.
//   npm install --no-save firebase
//   mysql -u root < db/schema.sql
//   npm run migrate -- --dry-run   (read-only check first)
//   npm run migrate
// Plain-text passwords from Firestore are stored as bcrypt hashes. Existing rows with the same id are skipped.
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { pool } = require('../server/db');

let firebase;
try {
  firebase = {
    app: require('firebase/app'),
    fs: require('firebase/firestore'),
    auth: require('firebase/auth'),
  };
} catch {
  console.error('Run "npm install --no-save firebase" first.');
  process.exit(1);
}

const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY || 'AIzaSyAYpN6B1cCo6M-stuZ7-7-C7tVTWGu_re0',
  authDomain: 'kungproject-5db56.firebaseapp.com',
  projectId: 'kungproject-5db56',
};

const pad = n => String(n).padStart(2, '0');
function toDateTime(t) {
  if (!t) return null;
  const msv = t.toMillis ? t.toMillis() : t.seconds * 1000 + (t.nanoseconds || 0) / 1e6;
  const d = new Date(msv);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}
const orNull = v => (v && v !== '-' ? v : null);
const num = v => (v === '' || v == null || isNaN(Number(v)) ? null : Number(v));

async function main() {
  const app = firebase.app.initializeApp(firebaseConfig);
  await firebase.auth.signInAnonymously(firebase.auth.getAuth(app));
  const db = firebase.fs.getFirestore(app);
  const all = async col => (await firebase.fs.getDocs(firebase.fs.collection(db, col))).docs.map(d => ({ id: d.id, ...d.data() }));

  // --dry-run: only count documents and show one sample per collection (passwords/images hidden)
  if (process.argv.includes('--dry-run')) {
    const hide = v => (typeof v === 'string' && v.length > 80 ? `<${v.length} chars>` : v);
    for (const col of ['admin', 'user', 'farm', 'farmp', 'spc', 'food', 'sump', 'weeklytable', 'fooday', 'perfeed']) {
      const docs = await all(col);
      const sample = docs[0] ? { ...docs[0] } : null;
      if (sample) {
        if ('password' in sample) sample.password = '***';
        for (const k of Object.keys(sample)) sample[k] = hide(sample[k]);
        if (col === 'perfeed' && docs[0].str) {
          const rows = JSON.parse(docs[0].str);
          sample.str = `${rows.length} rows, first: ${JSON.stringify(rows[0])}, last: ${JSON.stringify(rows[rows.length - 1])}`;
        }
      }
      console.log(`${col}: ${docs.length} docs`, sample ? JSON.stringify(sample) : '');
    }
    process.exit(0);
  }
  const ins = async (sql, params) => (await pool.query(sql, params))[0].affectedRows;
  const count = {};
  const add = (t, n) => (count[t] = (count[t] || 0) + n);

  for (const f of await all('farm')) add('farm', await ins('INSERT IGNORE INTO farm (id, name, color) VALUES (?, ?, ?)', [f.id, f.name || '', f.color || '#fff']));
  for (const f of await all('farmp')) add('farmp', await ins('INSERT IGNORE INTO farmp (id, name, color) VALUES (?, ?, ?)', [f.id, f.name || '', f.color || '#fff']));
  for (const f of await all('spc')) add('spc', await ins('INSERT IGNORE INTO spc (id, name, color) VALUES (?, ?, ?)', [f.id, f.name || '', f.color || '#fff']));
  for (const f of await all('food')) add('food', await ins('INSERT IGNORE INTO food (id, food, color) VALUES (?, ?, ?)', [f.id, f.food || '', f.color || '#fff']));

  const farmIds = new Set((await pool.query('SELECT id FROM farm'))[0].map(r => r.id));
  for (const s of await all('sump')) {
    if (!farmIds.has(s.farm)) { console.warn(`skip sump ${s.id}: unknown farm ${s.farm}`); continue; }
    add('sump', await ins(
      'INSERT IGNORE INTO sump (id, farm_id, name, ord, area, let_count, farmp_id, food_id, spc_id, start_date, status, message, send) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [s.id, s.farm, s.name || '', parseInt(s.order) || 0, num(s.data?.area) || 0, parseInt(s.data?.let) || 0,
        orNull(s.farmp), orNull(s.food), orNull(s.spc), s.date || null, s.status || 'e', String(s.massage ?? s.message ?? ''), s.send ? 1 : 0]));
  }
  const sumpIds = new Set((await pool.query('SELECT id FROM sump'))[0].map(r => r.id));

  for (const table of ['admin', 'user']) {
    for (const u of await all(table)) {
      const cols = [u.id, u.username || u.id, await bcrypt.hash(String(u.password || ''), 10), u.title || '', u.name || '', u.surname || '', orNull(u.img)];
      if (table === 'user') {
        add(table, await ins('INSERT IGNORE INTO user (id, username, password_hash, title, name, surname, img, sump_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          [...cols, sumpIds.has(u.sump) ? u.sump : null]));
      } else {
        add(table, await ins('INSERT IGNORE INTO admin (id, username, password_hash, title, name, surname, img) VALUES (?, ?, ?, ?, ?, ?, ?)', cols));
      }
    }
  }

  for (const w of await all('weeklytable')) {
    if (!sumpIds.has(w.sump)) continue;
    add('weeklytable', await ins('INSERT IGNORE INTO weeklytable (id, sump_id, time, random_num, random_weight, pH) VALUES (?, ?, ?, ?, ?, ?)',
      [w.id, w.sump, toDateTime(w.time), num(w.random_num) || 0, num(w.random_weight) || 1, num(w.pH)]));
  }
  for (const f of await all('fooday')) {
    if (!sumpIds.has(f.sump)) continue;
    add('fooday', await ins('INSERT IGNORE INTO fooday (id, sump_id, time, food) VALUES (?, ?, ?, ?)',
      [f.id, f.sump, toDateTime(f.time), num(f.food) || 0]));
  }
  for (const p of await all('perfeed')) {
    for (const row of JSON.parse(p.str || '[]')) {
      if (num(row.MBW) == null || num(row['%Feed']) == null) continue;
      add('perfeed', await ins('INSERT IGNORE INTO perfeed (MBW, feed_pct) VALUES (?, ?)', [num(row.MBW), num(row['%Feed'])]));
    }
  }

  console.log('Imported rows:', count);
  await pool.end();
  process.exit(0);
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});
