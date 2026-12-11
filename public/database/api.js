// Client for the Express + MySQL API (replaces the old Firestore code in fire.js).
// Function names are the same ones the pages used before.

async function call(method, url, body) {
  const res = await fetch(url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
    credentials: 'same-origin',
  });
  let data = null;
  try { data = await res.json(); } catch { /* empty body */ }
  if (!res.ok) {
    const err = new Error((data && data.error) || `HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return data;
}

// Show the server's (Thai) error message and rethrow
async function guarded(promise) {
  try {
    return await promise;
  } catch (e) {
    if (e.status === 401) {
      window.location = location.pathname.includes('/admin/') ? 'login.html' : '/login.html';
    } else {
      alert(e.message);
    }
    throw e;
  }
}

export function to2(num) {
  return Math.floor(num * 100) / 100;
}

// ---------- login / session
export async function getuser(username, password) {
  try { return await call('POST', '/api/login', { username, password }); } catch { return undefined; }
}
export async function getadmin(username, password) {
  try { return await call('POST', '/api/admin/login', { username, password }); } catch { return undefined; }
}
export async function me() {
  try { return await call('GET', '/api/me'); } catch { return null; }
}
export async function adminme() {
  try { return await call('GET', '/api/admin/me'); } catch { return null; }
}
export async function logout(who) {
  await call('POST', '/api/logout', { who });
}

// ---------- caretaker (index.html) — always the logged-in user's pond
export const fetchallinsump = () => guarded(call('GET', '/api/user/sump'));
export const upweek = (num, weight, pH) => guarded(call('POST', '/api/user/weekly', { num, weight, pH }));
export const upfood = food => guarded(call('POST', '/api/user/food', { food }));
export const delweek = id => guarded(call('DELETE', `/api/user/weekly/${encodeURIComponent(id)}`));

// ---------- office (admin/)
export const fetchallindex = () => guarded(call('GET', '/api/admin/index'));
export const addfarm = name => guarded(call('POST', '/api/admin/farm', { name }));
export const addsump = (area, farm, name) => guarded(call('POST', '/api/admin/sump', { area, farm, name }));
export const upsump = (id, farmp, food, lete, spc) =>
  guarded(call('PUT', `/api/admin/sump/${encodeURIComponent(id)}/stock`, { farmp, food, let: lete, spc }));
export const clearsump = id => guarded(call('POST', `/api/admin/sump/${encodeURIComponent(id)}/clear`));
export const delsump = id => guarded(call('DELETE', `/api/admin/sump/${encodeURIComponent(id)}`));
export const fetchseesump = id => guarded(call('GET', `/api/admin/sump/${encodeURIComponent(id)}`));
export const sendfood = (id, message) => guarded(call('PUT', `/api/admin/sump/${encodeURIComponent(id)}/message`, { message }));
export const updatesumpuser = (uid, sump) => guarded(call('PUT', `/api/admin/user/${encodeURIComponent(uid)}/sump`, { sump }));
export const fetchallhead = () => guarded(call('GET', '/api/admin/lookup'));
export const adddoc = (col, data) => guarded(call('POST', `/api/admin/lookup/${encodeURIComponent(col)}`, data));
export const updatedoc = (col, id, data) => guarded(call('PUT', `/api/admin/lookup/${encodeURIComponent(col)}/${encodeURIComponent(id)}`, data));

// Profile picture: stored as a data URL; old Firestore rows may hold bare base64
export function imgsrc(img, fallback) {
  if (!img || img === '-') return fallback;
  return img.startsWith('data:') ? img : `data:image/png;base64,${img}`;
}

// Growth-trend text shown in the UI (server sends trendKey: growing / same / shrinking)
export const TREND_TEXT = {
  growing: 'กุ้งกำลังเติบโตตามปกติ! 😚',
  same: 'กุ้งมีไซส์ที่เท่าเดิม! 😑',
  shrinking: 'กุ้งมีไซส์ที่ลดลง! 😰',
};
export const TREND_COLOR = { growing: 'green', same: 'blue', shrinking: 'red' };
