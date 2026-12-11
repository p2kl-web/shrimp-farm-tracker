const express = require('express');
const bcrypt = require('bcryptjs');
const k = require('./kung');

const router = express.Router();
const hash = pw => bcrypt.hash(String(pw), 10);
const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

async function login(table, username, password) {
  const acc = username ? await k.findAccount(table, username) : null;
  if (!acc || !(await bcrypt.compare(String(password || ''), acc.password_hash))) return null;
  return acc;
}

function requireUser(req, res, next) {
  if (!req.session.userId) return res.status(401).json({ error: 'กรุณาเข้าสู่ระบบ' });
  next();
}
function requireAdmin(req, res, next) {
  if (!req.session.adminId) return res.status(401).json({ error: 'กรุณาเข้าสู่ระบบผู้ดูแลระบบ' });
  next();
}

// ---------- auth
router.post('/login', wrap(async (req, res) => {
  const acc = await login('user', req.body.username, req.body.password);
  if (!acc) return res.status(401).json({ error: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' });
  req.session.userId = acc.id;
  res.json(k.personOut(acc));
}));

router.post('/admin/login', wrap(async (req, res) => {
  const acc = await login('admin', req.body.username, req.body.password);
  if (!acc) return res.status(401).json({ error: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' });
  req.session.adminId = acc.id;
  res.json(k.personOut(acc));
}));

router.post('/logout', (req, res) => {
  if (req.body && req.body.who === 'admin') delete req.session.adminId;
  else if (req.body && req.body.who === 'user') delete req.session.userId;
  else return req.session.destroy(() => res.json({ ok: true }));
  res.json({ ok: true });
});

router.get('/me', requireUser, wrap(async (req, res) => {
  const { query } = require('./db');
  const acc = (await query('SELECT * FROM user WHERE id = ?', [req.session.userId]))[0];
  if (!acc) return res.status(401).json({ error: 'ไม่พบผู้ใช้' });
  res.json(k.personOut(acc));
}));

router.get('/admin/me', requireAdmin, wrap(async (req, res) => {
  const { query } = require('./db');
  const acc = (await query('SELECT * FROM admin WHERE id = ?', [req.session.adminId]))[0];
  if (!acc) return res.status(401).json({ error: 'ไม่พบผู้ดูแลระบบ' });
  res.json(k.personOut(acc));
}));

// ---------- caretaker: always works on the pond assigned to the logged-in user
async function mySump(req) {
  const { query } = require('./db');
  const r = (await query('SELECT sump_id FROM user WHERE id = ?', [req.session.userId]))[0];
  return r && r.sump_id;
}

router.get('/user/sump', requireUser, wrap(async (req, res) => {
  const sumpid = await mySump(req);
  res.json(sumpid ? await k.fetchallinsump(sumpid) : { sump: null });
}));

router.post('/user/weekly', requireUser, wrap(async (req, res) => {
  const sumpid = await mySump(req);
  if (!sumpid) return res.status(400).json({ error: 'คุณยังไม่ได้รับมอบหมายบ่อ' });
  res.json({ trend: await k.upweek(sumpid, req.body.num, req.body.weight, req.body.pH) });
}));

router.post('/user/food', requireUser, wrap(async (req, res) => {
  const sumpid = await mySump(req);
  if (!sumpid) return res.status(400).json({ error: 'คุณยังไม่ได้รับมอบหมายบ่อ' });
  await k.upfood(sumpid, req.body.food);
  res.json({ ok: true });
}));

router.delete('/user/weekly/:id', requireUser, wrap(async (req, res) => {
  const sumpid = await mySump(req);
  if (!(await k.delweek(req.params.id, sumpid))) return res.status(404).json({ error: 'ไม่พบรายการ' });
  res.json({ ok: true });
}));

// ---------- office (admin)
router.use('/admin', requireAdmin);

router.get('/admin/index', wrap(async (req, res) => res.json(await k.fetchallindex())));
router.post('/admin/farm', wrap(async (req, res) => { await k.addfarm(req.body.name); res.json({ ok: true }); }));
router.post('/admin/sump', wrap(async (req, res) => {
  await k.addsump(req.body.area, req.body.farm, req.body.name);
  res.json({ ok: true });
}));
router.get('/admin/sump/:id', wrap(async (req, res) => {
  const data = await k.fetchseesump(req.params.id);
  if (!data) return res.status(404).json({ error: 'ไม่พบบ่อ' });
  res.json(data);
}));
router.put('/admin/sump/:id/stock', wrap(async (req, res) => {
  const b = req.body;
  await k.upsump(req.params.id, b.farmp, b.food, b.let, b.spc);
  res.json({ ok: true });
}));
router.post('/admin/sump/:id/clear', wrap(async (req, res) => { await k.clearsump(req.params.id); res.json({ ok: true }); }));
router.delete('/admin/sump/:id', wrap(async (req, res) => { await k.delsump(req.params.id); res.json({ ok: true }); }));
router.put('/admin/sump/:id/message', wrap(async (req, res) => { await k.sendfood(req.params.id, req.body.message); res.json({ ok: true }); }));
router.put('/admin/user/:id/sump', wrap(async (req, res) => { await k.updatesumpuser(req.params.id, req.body.sump); res.json({ ok: true }); }));

router.get('/admin/lookup', wrap(async (req, res) => res.json(await k.fetchallhead())));
router.post('/admin/lookup/:col', wrap(async (req, res) => { await k.addlookup(req.params.col, req.body, hash); res.json({ ok: true }); }));
router.put('/admin/lookup/:col/:id', wrap(async (req, res) => { await k.updatelookup(req.params.col, req.params.id, req.body, hash); res.json({ ok: true }); }));

router.use((err, req, res, next) => {
  if (err instanceof k.UserError) return res.status(400).json({ error: err.message });
  console.error(err);
  res.status(500).json({ error: 'เกิดข้อผิดพลาดของเซิร์ฟเวอร์/ฐานข้อมูล' });
});

module.exports = router;
