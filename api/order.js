const crypto = require('crypto');
const sb = require('./_sb');
const catalog = require('../site-data.json');

const RAND = 'abcdefghjkmnpqrstuvwxyz23456789';
function newSlug() {
  const bytes = crypto.randomBytes(10);
  let out = '';
  for (let i = 0; i < 10; i++) out += RAND[bytes[i] % RAND.length];
  return out;
}

function cleanStr(v, max) {
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!sb.configured()) return res.status(503).json({ error: 'لم تُضبط قاعدة البيانات بعد (Supabase)' });

  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const template = cleanStr(body.template, 60);
    if (!/^[a-zA-Z0-9_-]{1,60}$/.test(template)) {
      return res.status(400).json({ error: 'معرّف القالب غير صالح' });
    }

    // التحقق من وجود القالب وأنه فعّال
    let liveSite = null;
    try { liveSite = await sb.kvGet('site_data'); } catch (_) {}
    const templates = [
      ...((liveSite && Array.isArray(liveSite.templates)) ? liveSite.templates : []),
      ...(Array.isArray(catalog.templates) ? catalog.templates : [])
    ];
    const tplObj = templates.find((t) => t && t.id === template && t.active !== false);
    if (!tplObj) return res.status(404).json({ error: 'القالب غير موجود أو غير متاح' });

    const customerName = cleanStr(body.customerName, 120);
    const customerContact = cleanStr(body.customerContact, 120);
    const rawTitle = cleanStr(body.title, 140);
    const title = rawTitle || (customerName ? `${tplObj.title || template} — ${customerName}` : `طلب: ${tplObj.title || template}`);

    // قبول النصوص غير الفارغة فقط (الحقول الفارغة تبقى كما هي في القالب)
    const cleanTexts = {};
    if (body.texts && typeof body.texts === 'object' && !Array.isArray(body.texts)) {
      const entries = Object.entries(body.texts).slice(0, 250);
      for (const [k, v] of entries) {
        if (typeof k !== 'string' || typeof v !== 'string') continue;
        const key = k.replace(/\s+/g, ' ').trim();
        const val = v.trim();
        if (!key || !val || key.length > 2000 || val.length > 2000) continue;
        cleanTexts[key] = val.slice(0, 2000);
      }
    }

    // قبول روابط الخرائط الآمنة فقط إن غيّرها الزبون
    const cleanAssets = {};
    if (body.assets && typeof body.assets === 'object' && !Array.isArray(body.assets)) {
      const entries = Object.entries(body.assets).slice(0, 10);
      for (const [k, v] of entries) {
        if (typeof k !== 'string' || typeof v !== 'string') continue;
        const key = k.trim();
        const val = v.trim();
        if (!key || !val || key.length > 600 || val.length > 600) continue;
        if (/^https?:\/\//i.test(key) && /^https?:\/\//i.test(val)) {
          cleanAssets[key] = val;
        }
      }
    }

    // الحقول المنظمة الجديدة (الأسماء، الاسم الإنجليزي، التاريخ والوقت للعدّاد التلقائي، برنامج الحفل)
    let cleanStructured = null;
    if (body.structured && typeof body.structured === 'object' && !Array.isArray(body.structured)) {
      const s = body.structured;
      const rawSched = Array.isArray(s.schedule) ? s.schedule.slice(0, 30) : [];
      const schedule = rawSched
        .filter((it) => it && typeof it === 'object')
        .map((it) => ({
          time: cleanStr(it.time, 40),
          label: cleanStr(it.label, 140)
        }))
        .filter((it) => it.time || it.label);
      cleanStructured = {
        firstName: cleanStr(s.firstName, 100),
        secondName: cleanStr(s.secondName, 100),
        englishFirst: cleanStr(s.englishFirst, 100),
        englishSecond: cleanStr(s.englishSecond, 100),
        venueName: cleanStr(s.venueName, 120),
        venueAddress: cleanStr(s.venueAddress, 160),
        eventDateTime: cleanStr(s.eventDateTime, 40),
        schedule
      };
    }

    const existing = await sb.kvGet('invitations');
    const invs = Array.isArray(existing) ? existing : [];
    const used = new Set(invs.map((i) => i && i.id).filter(Boolean));
    let id = newSlug();
    while (used.has(id)) id = newSlug();

    const noteParts = [];
    if (customerName) noteParts.push('الزبون: ' + customerName);
    if (customerContact) noteParts.push('التواصل: ' + customerContact);
    if (!noteParts.length) noteParts.push('طلب من الموقع');

    // قبول قواعد الاستبدال التلقائي للأسماء (replace) حتى يتغيّر الاسم في كل مكان بالقالب
    const cleanReplace = [];
    if (Array.isArray(body.replace)) {
      for (const p of body.replace.slice(0, 40)) {
        if (!p || typeof p !== 'object') continue;
        const from = cleanStr(p.from, 160);
        const to = cleanStr(p.to, 160);
        if (from && to && from !== to) cleanReplace.push({ from, to });
      }
    }

    // حفظ تعديلات الذكاء الاصطناعي (اللون، النصوص، الصور) داخل الطلب
    let cleanAiEdits = null;
    if (body.aiEdits && typeof body.aiEdits === 'object' && !Array.isArray(body.aiEdits)) {
      const ae = body.aiEdits;
      const theme = (ae.theme && typeof ae.theme === 'object' && ae.theme.main)
        ? {
            name: cleanStr(ae.theme.name, 60),
            main: cleanStr(ae.theme.main, 24),
            deep: cleanStr(ae.theme.deep, 24),
            soft: cleanStr(ae.theme.soft, 24)
          }
        : null;
      const texts = Array.isArray(ae.texts)
        ? ae.texts.slice(0, 30)
            .filter((t) => t && typeof t === 'object')
            .map((t) => ({ from: cleanStr(t.from, 200), to: cleanStr(t.to, 200) }))
            .filter((t) => t.from && t.to)
        : [];
      const images = Array.isArray(ae.images)
        ? ae.images.slice(0, 8)
            .filter((im) => im && typeof im === 'object' && typeof im.dataUrl === 'string' && im.dataUrl.length < 3500000)
            .map((im) => ({ index: Number(im.index) || 0, dataUrl: im.dataUrl }))
        : [];
      if (theme || texts.length || images.length) cleanAiEdits = { theme, texts, images };
    }

    const order = {
      id,
      template,
      title,
      customerName,
      customerContact,
      note: noteParts.join(' | '),
      active: false,
      paid: false,
      status: 'pending',
      source: 'customer',
      created: Date.now(),
      texts: cleanTexts,
      assets: cleanAssets,
      replace: cleanReplace,
      ...(cleanStructured ? { structured: cleanStructured } : {}),
      ...(cleanAiEdits ? { aiEdits: cleanAiEdits } : {})
    };

    invs.unshift(order);
    await sb.kvSet('invitations', invs);

    return res.status(200).json({
      ok: true,
      id,
      template,
      title,
      status: 'pending'
    });
  } catch (e) {
    return res.status(500).json({ error: String(e.message || e) });
  }
};
