const sb = require('./_sb');
const BUCKET = 'uploads';
const okPath = (p) => typeof p === 'string' && /^uploads\/[A-Za-z0-9_\-.\/]+$/.test(p) && !p.includes('..') && !p.includes('//');
const okId = (s) => typeof s === 'string' && /^[a-zA-Z0-9_-]{4,40}$/.test(s);
const obj = (p) => p.replace(/^uploads\//, '');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const action = (req.query && req.query.action) || (req.body && req.body.action) || '';
  try {
    if (action === 'ping') return res.status(200).json({ ok: true, configured: sb.configured() });
    if (!sb.configured()) return res.status(500).json({ error: 'لم تُضبط متغيرات البيئة في Vercel (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY / ADMIN_PASSWORD)' });
    if (!sb.authed(req)) { await sb.sleep(500); return res.status(401).json({ error: 'كلمة المرور غير صحيحة' }); }

    if (action === 'check') return res.status(200).json({ ok: true });

    if (action === 'load') {
      const [siteData, invitations] = await Promise.all([sb.kvGet('site_data'), sb.kvGet('invitations')]);
      return res.status(200).json({ siteData, invitations: Array.isArray(invitations) ? invitations : [] });
    }

    if (action === 'save' && req.method === 'POST') {
      const { siteData, invitations, knownIds } = req.body || {};
      if (!siteData || typeof siteData !== 'object' || !Array.isArray(siteData.templates)) return res.status(400).json({ error: 'بيانات الموقع غير صالحة' });
      let invs = Array.isArray(invitations) ? invitations : [];
      if (invs.some((i) => !okId(i.id))) return res.status(400).json({ error: 'رمز دعوة غير صالح' });
      if (Array.isArray(knownIds)) {
        const known = new Set(knownIds);
        const curIds = new Set(invs.map((i) => i.id));
        const serverInvs = (await sb.kvGet('invitations')) || [];
        const newlyArrived = Array.isArray(serverInvs)
          ? serverInvs.filter((i) => i && okId(i.id) && !known.has(i.id) && !curIds.has(i.id))
          : [];
        if (newlyArrived.length) invs = [...newlyArrived, ...invs];
      }
      await sb.kvSet('site_data', siteData);
      await sb.kvSet('invitations', invs);
      const live = invs.filter((i) => i.active !== false);
      for (const i of live) {
        await sb.kvSet('pub:' + i.id, {
          id: i.id,
          template: i.template,
          title: i.title,
          active: true,
          texts: i.texts || {},
          assets: i.assets || {},
          replace: i.replace || [],
          ...(i.structured ? { structured: i.structured } : {}),
          ...(i.aiEdits ? { aiEdits: i.aiEdits } : {})
        });
      }
      const keep = new Set(live.map((i) => 'pub:' + i.id));
      for (const k of await sb.kvKeys('pub:')) if (!keep.has(k)) await sb.kvDel(k);
      return res.status(200).json({ ok: true, live: live.length, invitations: invs });
    }

    if (action === 'upload' && req.method === 'POST') {
      const { path, contentType, data } = req.body || {};
      if (!okPath(path) || typeof data !== 'string') return res.status(400).json({ error: 'مسار الملف غير صالح' });
      const buf = Buffer.from(data, 'base64');
      const r = await fetch(`${sb.base()}/storage/v1/object/${BUCKET}/${obj(path)}`, {
        method: 'POST',
        headers: sb.H({ 'Content-Type': contentType || 'application/octet-stream', 'x-upsert': 'true' }),
        body: buf
      });
      if (!r.ok) return res.status(502).json({ error: 'فشل الرفع إلى Supabase: ' + (await r.text()).slice(0, 200) });
      return res.status(200).json({ url: sb.publicUrl(obj(path)) });
    }

    if (action === 'sign' && req.method === 'POST') {
      const { path } = req.body || {};
      if (!okPath(path)) return res.status(400).json({ error: 'مسار الملف غير صالح' });
      const r = await fetch(`${sb.base()}/storage/v1/object/upload/sign/${BUCKET}/${obj(path)}`, {
        method: 'POST', headers: sb.H({ 'Content-Type': 'application/json', 'x-upsert': 'true' }), body: '{}'
      });
      if (!r.ok) return res.status(502).json({ error: 'تعذّر إنشاء رابط الرفع: ' + (await r.text()).slice(0, 200) });
      const j = await r.json();
      const rel = j.url || j.signedURL || '';
      const signedUrl = /^https?:/.test(rel) ? rel : `${sb.base()}/storage/v1${rel.startsWith('/') ? '' : '/'}${rel}`;
      return res.status(200).json({ signedUrl, url: sb.publicUrl(obj(path)) });
    }

    return res.status(400).json({ error: 'طلب غير معروف' });
  } catch (e) {
    return res.status(500).json({ error: String(e.message || e) });
  }
};
