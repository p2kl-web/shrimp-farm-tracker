// Data logic that used to run in the browser (public/database/fire.js), now on the server with MySQL.
const crypto = require('crypto');
const { query, pool } = require('./db');

const DAY = 24 * 60 * 60 * 1000;
const newId = () => crypto.randomUUID();
const to2 = num => Math.floor(num * 100) / 100;
const ms = dt => new Date(String(dt).replace(' ', 'T')).getTime();
const ymd = dt => String(dt).slice(0, 10);
function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function nowDateTime() {
  const d = new Date();
  return `${today()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
}

// Same shape the pages used with Firestore: {id, farm, name, order, data:{area,let}, farmp, food, spc, date, status, message, send}
function sumpOut(r) {
  return {
    id: r.id, farm: r.farm_id, name: r.name, order: r.ord,
    data: { area: r.area, let: r.let_count },
    farmp: r.farmp_id || '', food: r.food_id || '', spc: r.spc_id || '',
    date: r.start_date || '', status: r.status, message: r.message, send: !!r.send,
  };
}
function personOut(r) {
  const { password_hash, sump_id, ...rest } = r;
  const out = { ...rest, img: r.img || '-' };
  if ('sump_id' in r) out.sump = r.sump_id || '-';
  return out;
}

// Growth trend from the last two weekly records. `size` = shrimp per kg, so a smaller number = bigger shrimp.
function trendOf(weekly) {
  if (weekly.length < 2) return 'same';
  const diff = weekly[weekly.length - 1].size - weekly[weekly.length - 2].size;
  if (diff < 0) return 'growing';
  if (diff == 0) return 'same';
  return 'shrinking';
}

async function perfeedTable() {
  return query('SELECT MBW, feed_pct FROM perfeed ORDER BY MBW');
}

// %feed for an average shrimp weight in grams (table lookup; fixes the old out-of-range perfeed[i+1])
function feedPercent(table, grams) {
  if (!table.length || !(grams >= 2)) return 0;
  const w = Math.floor(grams * 10) / 10;
  const exact = table.find(p => Math.abs(p.MBW - w) < 0.05);
  if (exact) return exact.feed_pct;
  const next = table.find(p => p.MBW >= w);
  return (next || table[table.length - 1]).feed_pct;
}

// Weekly rows with age, size, accumulated food, food in the last 7 days and %feed
function buildWeekly(rows, sump, foods, table) {
  const start = sump.start_date ? ms(sump.start_date + ' 00:00:00') : null;
  return rows.map(w => {
    const t = ms(w.time);
    const size = to2(w.random_num / w.random_weight);
    const out = {
      id: w.id, sump: w.sump_id, time: ymd(w.time),
      random_num: w.random_num, random_weight: w.random_weight, pH: w.pH ?? '-',
      age: start == null ? '-' : Math.floor((t - start) / DAY),
      size,
    };
    if (foods) {
      out.sumfood = 0;
      out.food7 = 0;
      for (const f of foods) {
        const ft = ms(f.time);
        if (ft <= t) {
          out.sumfood += f.food;
          if (t - ft < 7 * DAY) out.food7 += f.food;
        }
      }
      out.sumfood = to2(out.sumfood);
      out.food7 = to2(out.food7);
    }
    if (table) out['%feed'] = feedPercent(table, size ? 1000 / size : 0);
    return out;
  });
}

async function getSumpRow(id) {
  return (await query('SELECT * FROM sump WHERE id = ?', [id]))[0];
}

async function lookupById(tableName, id) {
  if (!id) return { name: '-', food: '-' };
  return (await query(`SELECT * FROM ${tableName} WHERE id = ?`, [id]))[0] || { name: '-', food: '-' };
}

// ---------- auth
async function findAccount(table, username) {
  return (await query(`SELECT * FROM ${table} WHERE username = ?`, [username]))[0];
}

// ---------- caretaker page (index.html)
async function fetchallinsump(sumpid) {
  const row = await getSumpRow(sumpid);
  if (!row) return null;
  const sump = sumpOut(row);
  sump.food = await lookupById('food', row.food_id);
  sump.farm = await lookupById('farm', row.farm_id);
  sump.spc = await lookupById('spc', row.spc_id);
  const foods = await query('SELECT * FROM fooday WHERE sump_id = ? ORDER BY time, seq', [sumpid]);
  const weekly = await query('SELECT * FROM weeklytable WHERE sump_id = ? ORDER BY time, seq', [sumpid]);
  return {
    sump,
    food_table: foods.map(f => ({ id: f.id, time: ymd(f.time), food: f.food })).reverse(),
    weeklytable: buildWeekly(weekly, row, foods, null),
  };
}

async function upweek(sumpid, num, weight, pH) {
  if (!(Number(num) > 0) || !(Number(weight) > 0)) throw new UserError('กรุณากรอกจำนวนและน้ำหนักให้ถูกต้อง');
  await query('INSERT INTO weeklytable (id, sump_id, time, random_num, random_weight, pH) VALUES (?, ?, ?, ?, ?, ?)',
    [newId(), sumpid, nowDateTime(), Number(num), Number(weight), pH === '' || pH == null ? null : Number(pH)]);
  return checkTrend(sumpid);
}

async function upfood(sumpid, food) {
  if (!(Number(food) >= 0) || food === '') throw new UserError('กรุณากรอกปริมาณอาหาร');
  await query('INSERT INTO fooday (id, sump_id, time, food) VALUES (?, ?, ?, ?)', [newId(), sumpid, nowDateTime(), Number(food)]);
}

async function delweek(id, sumpid) {
  const r = await query('DELETE FROM weeklytable WHERE id = ? AND sump_id = ?', [id, sumpid]);
  return r.affectedRows;
}

// After a weekly record: alert once (LINE) when the shrimp stop growing, reset when they grow again
async function checkTrend(sumpid) {
  const row = await getSumpRow(sumpid);
  const weekly = buildWeekly(await query('SELECT * FROM weeklytable WHERE sump_id = ? ORDER BY time, seq', [sumpid]), row, null, null);
  const trend = trendOf(weekly);
  if (weekly.length >= 2 && trend !== 'growing' && !row.send) {
    const farm = await lookupById('farm', row.farm_id);
    const prev = weekly[weekly.length - 2].size, last = weekly[weekly.length - 1].size;
    const text = `พบความผิดปกติ\nฟาร์ม: ${farm.name}\nบ่อ: ${row.name}\n` +
      (trend === 'same' ? `ไซส์กุ้งเท่าเดิม (${last} ตัว/กก.)` : `กุ้งตัวเล็กลง จากไซส์ ${prev} เป็น ${last} ตัว/กก.`);
    await require('./notify').sendLine(text);
    await query('UPDATE sump SET send = 1 WHERE id = ?', [sumpid]);
  } else if (trend === 'growing' && row.send) {
    await query('UPDATE sump SET send = 0 WHERE id = ?', [sumpid]);
  }
  return trend;
}

// ---------- admin main page
async function fetchallindex() {
  const [allfarm, allfarmp, allfood, allspc] = await Promise.all([
    query('SELECT * FROM farm ORDER BY name'), query('SELECT * FROM farmp ORDER BY name'),
    query('SELECT * FROM food ORDER BY food'), query('SELECT * FROM spc ORDER BY name'),
  ]);
  const sumps = await query("SELECT * FROM sump WHERE status IN ('-', 'e') ORDER BY ord");
  const weekly = await query("SELECT w.* FROM weeklytable w JOIN sump s ON s.id = w.sump_id WHERE s.status IN ('-', 'e') ORDER BY w.time, w.seq");
  const bySump = {};
  for (const w of weekly) (bySump[w.sump_id] ||= []).push(w);

  const allsump = { all: [] };
  const farmName = Object.fromEntries(allfarm.map(f => [f.id, f.name]));
  for (const row of sumps) {
    const name = farmName[row.farm_id];
    if (name === undefined) continue;
    const sump = sumpOut(row);
    sump.weeklytable = buildWeekly(bySump[row.id] || [], row, null, null);
    sump.trendKey = trendOf(sump.weeklytable);
    (allsump[name] ||= []).push(sump);
    allsump.all.push(sump);
  }
  return { allfarm, allfarmp, allfood, allspc, allsump };
}

async function addfarm(name) {
  if (!name) throw new UserError('กรุณากรอกชื่อฟาร์ม');
  await query('INSERT INTO farm (id, name) VALUES (?, ?)', [newId(), name]);
}

async function addsump(area, farm, name) {
  if (!name) throw new UserError('กรุณากรอกชื่อบ่อ');
  if (!(await query('SELECT 1 FROM farm WHERE id = ?', [farm])).length) throw new UserError('ไม่พบฟาร์ม');
  const [{ maxord }] = await query('SELECT COALESCE(MAX(ord), 0) AS maxord FROM sump');
  await query("INSERT INTO sump (id, farm_id, name, ord, area, status) VALUES (?, ?, ?, ?, ?, 'e')",
    [newId(), farm, name, maxord + 1, Number(area) || 0]);
}

// Stock an empty pond
async function upsump(sumpid, farmp, food, lete, spc) {
  if (!(Number(lete) > 0)) throw new UserError('กรุณากรอกจำนวนกุ้งที่ปล่อย');
  await query("UPDATE sump SET farmp_id = ?, food_id = ?, spc_id = ?, let_count = ?, start_date = ?, status = '-', send = 0 WHERE id = ?",
    [farmp || null, food || null, spc || null, Number(lete), today(), sumpid]);
}

// Harvest/clean: archive this crop (status = today's date), create a fresh empty pond in the same place
// and move its caretakers to the new pond (the old code compared the wrong object and never moved them)
async function clearsump(sumpid) {
  const row = await getSumpRow(sumpid);
  if (!row) throw new UserError('ไม่พบบ่อ');
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const id = newId();
    await conn.query("INSERT INTO sump (id, farm_id, name, ord, area, status) VALUES (?, ?, ?, ?, ?, 'e')",
      [id, row.farm_id, row.name, row.ord, row.area]);
    await conn.query('UPDATE sump SET status = ? WHERE id = ?', [today(), sumpid]);
    await conn.query('UPDATE user SET sump_id = ? WHERE sump_id = ?', [id, sumpid]);
    await conn.commit();
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}

async function delsump(sumpid) {
  await query('UPDATE user SET sump_id = NULL WHERE sump_id = ?', [sumpid]);
  await query('DELETE FROM sump WHERE id = ?', [sumpid]); // weekly/food rows cascade
}

async function fetchseesump(sumpid) {
  const row = await getSumpRow(sumpid);
  if (!row) return null;
  const sump = sumpOut(row);
  sump.farm = await lookupById('farm', row.farm_id);
  sump.farmp = await lookupById('farmp', row.farmp_id);
  sump.food = await lookupById('food', row.food_id);
  sump.spc = await lookupById('spc', row.spc_id);
  const foods = await query('SELECT * FROM fooday WHERE sump_id = ? ORDER BY time, seq', [sumpid]);
  const weekly = await query('SELECT * FROM weeklytable WHERE sump_id = ? ORDER BY time, seq', [sumpid]);
  const users = await query('SELECT * FROM user ORDER BY name');
  return {
    sump,
    food_table: foods.map(f => ({ id: f.id, time: ymd(f.time), food: f.food })),
    weeklytable: buildWeekly(weekly, row, foods, await perfeedTable()),
    alluser: users.map(personOut),
  };
}

async function updatesumpuser(uid, sump) {
  await query('UPDATE user SET sump_id = ? WHERE id = ?', [sump && sump !== '-' ? sump : null, uid]);
}

async function sendfood(id, v) {
  await query('UPDATE sump SET message = ? WHERE id = ?', [String(v ?? ''), id]);
}

// ---------- admin "edit" page (de.html)
const LOOKUPS = { farm: 'name', farmp: 'name', spc: 'name', food: 'food' };

async function fetchallhead() {
  const g = [];
  for (const t of ['farm', 'farmp', 'spc', 'food']) g.push(await query(`SELECT * FROM ${t} ORDER BY ${LOOKUPS[t]}`));
  g.push((await query('SELECT * FROM user ORDER BY username')).map(personOut));
  g.push((await query('SELECT * FROM admin ORDER BY username')).map(personOut));
  return {
    g,
    col: ['farm', 'farmp', 'spc', 'food', 'user', 'admin'],
    name: ['ฟาร์ม', 'ฟาร์มเพาะ', 'ชนิดกุ้ง', 'อาหาร', 'ผู้ดูแลบ่อ', 'ผู้ดูแลระบบ'],
  };
}

async function addlookup(col, body, hash) {
  if (LOOKUPS[col]) {
    const v = body[LOOKUPS[col]] || body.name;
    if (!v) throw new UserError('กรุณากรอกชื่อ');
    await query(`INSERT INTO ${col} (id, ${LOOKUPS[col]}) VALUES (?, ?)`, [newId(), v]);
    return;
  }
  if (col !== 'user' && col !== 'admin') throw new UserError('ไม่รู้จักประเภทข้อมูล');
  if (!body.username || !body.password) throw new UserError('กรุณากรอก username และ password');
  if (await findAccount(col, body.username)) throw new UserError('username นี้มีอยู่แล้ว');
  await query(`INSERT INTO ${col} (id, username, password_hash, title, name, surname, img) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [newId(), body.username, await hash(body.password), body.title || '', body.name || '', body.surname || '',
      body.img && body.img !== '-' ? body.img : null]);
}

async function updatelookup(col, id, body, hash) {
  if (LOOKUPS[col]) {
    const v = body[LOOKUPS[col]] || body.name;
    if (!v) throw new UserError('กรุณากรอกชื่อ');
    await query(`UPDATE ${col} SET ${LOOKUPS[col]} = ? WHERE id = ?`, [v, id]);
    return;
  }
  if (col !== 'user' && col !== 'admin') throw new UserError('ไม่รู้จักประเภทข้อมูล');
  const sets = [], vals = [];
  for (const k of ['username', 'title', 'name', 'surname']) if (body[k] != null) { sets.push(`${k} = ?`); vals.push(body[k]); }
  if (body.password) { sets.push('password_hash = ?'); vals.push(await hash(body.password)); }
  if (!sets.length) return;
  await query(`UPDATE ${col} SET ${sets.join(', ')} WHERE id = ?`, [...vals, id]);
}

class UserError extends Error {}

module.exports = {
  UserError, to2, personOut, findAccount,
  fetchallinsump, upweek, upfood, delweek,
  fetchallindex, addfarm, addsump, upsump, clearsump, delsump,
  fetchseesump, updatesumpuser, sendfood,
  fetchallhead, addlookup, updatelookup,
};
