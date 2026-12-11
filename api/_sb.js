// أدوات Supabase بدون أي مكتبات (fetch فقط)
const crypto = require('crypto');
const base = () => (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
const key = () => process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const H = (extra) => Object.assign({ apikey: key(), Authorization: 'Bearer ' + key() }, extra || {});

function configured() { return !!(base() && key() && process.env.ADMIN_PASSWORD); }

async function kvGet(k) {
  const r = await fetch(`${base()}/rest/v1/kv?key=eq.${encodeURIComponent(k)}&select=value`, { headers: H() });
  if (!r.ok) throw new Error('db-read ' + r.status + ' ' + (await r.text()).slice(0, 200));
  const a = await r.json();
  return a[0] ? a[0].value : null;
}
async function kvSet(k, value) {
  const r = await fetch(`${base()}/rest/v1/kv?on_conflict=key`, {
    method: 'POST',
    headers: H({ 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' }),
    body: JSON.stringify({ key: k, value, updated_at: new Date().toISOString() })
  });
  if (!r.ok) throw new Error('db-write ' + r.status + ' ' + (await r.text()).slice(0, 200));
}
async function kvDel(k) {
  const r = await fetch(`${base()}/rest/v1/kv?key=eq.${encodeURIComponent(k)}`, { method: 'DELETE', headers: H() });
  if (!r.ok) throw new Error('db-delete ' + r.status);
}
async function kvKeys(prefix) {
  const r = await fetch(`${base()}/rest/v1/kv?key=like.${encodeURIComponent(prefix + '*')}&select=key`, { headers: H() });
  if (!r.ok) throw new Error('db-list ' + r.status);
  return (await r.json()).map((x) => x.key);
}

function safeEq(got, want) {
  const a = Buffer.from(String(got || ''));
  const b = Buffer.from(String(want || ''));
  if (!a.length || !b.length || a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function authed(req) {
  const wantPass = process.env.ADMIN_PASSWORD || '';
  const wantUser = process.env.ADMIN_USER || process.env.ADMIN_USERNAME || '';
  const gotPass = String(req.headers['x-admin-password'] || '');
  const gotUser = String(req.headers['x-admin-user'] || '');
  if (!wantPass) return false;
  if (wantUser) {
    return safeEq(gotUser, wantUser) && safeEq(gotPass, wantPass);
  }
  return safeEq(gotPass, wantPass);
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const publicUrl = (obj) => `${base()}/storage/v1/object/public/uploads/${obj}`;

module.exports = { base, key, H, configured, kvGet, kvSet, kvDel, kvKeys, authed, sleep, publicUrl };
