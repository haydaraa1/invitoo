const sb = require('./_sb');

const okId = (s) => typeof s === 'string' && /^[a-zA-Z0-9_-]{4,40}$/.test(s);
const clean = (v, max) => typeof v === 'string' ? v.trim().slice(0, max) : '';

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!sb.configured()) return res.status(503).json({ error: 'database not configured' });

  try {
    if (req.method === 'GET') {
      const c = clean((req.query && req.query.c) || '', 40);
      if (!okId(c)) return res.status(400).json({ error: 'invalid id' });
      const list = await sb.kvGet('guests:' + c);
      return res.status(200).json({ ok: true, id: c, guests: Array.isArray(list) ? list : [] });
    }

    if (req.method === 'POST') {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const c = clean(body.c || (req.query && req.query.c) || '', 40);
      if (!okId(c)) return res.status(400).json({ error: 'invalid id' });

      // Ensure invitation exists (published or pending)
      const inv = await sb.kvGet('pub:' + c);
      const invs = inv ? null : await sb.kvGet('invitations');
      const exists = inv || (Array.isArray(invs) && invs.some((x) => x && x.id === c));
      if (!exists) return res.status(404).json({ error: 'invitation not found' });

      const name = clean(body.name, 120);
      if (!name) return res.status(400).json({ error: 'name required' });
      const status = clean(body.status, 40) || 'confirmed';
      const countRaw = Number(body.count);
      const count = Number.isFinite(countRaw) && countRaw > 0 ? Math.min(50, Math.floor(countRaw)) : 1;
      const phone = clean(body.phone, 40);
      const note = clean(body.note, 200);

      const key = 'guests:' + c;
      const cur = await sb.kvGet(key);
      const list = Array.isArray(cur) ? cur : [];

      // Simple de-dupe: same name+phone within last entry updates timestamp/count
      const norm = (s) => s.toLowerCase().replace(/\s+/g, ' ').trim();
      const idx = list.findIndex((g) => g && norm(g.name || '') === norm(name) && (phone ? (g.phone || '') === phone : true));
      const entry = {
        name,
        status,
        count,
        phone,
        note,
        at: Date.now()
      };
      if (idx >= 0) list[idx] = Object.assign({}, list[idx], entry);
      else list.push(entry);

      // cap
      const capped = list.slice(-500);
      await sb.kvSet(key, capped);
      return res.status(200).json({ ok: true, id: c, guests: capped });
    }

    // Admin delete/replace (requires auth)
    if (req.method === 'PUT') {
      if (!sb.authed(req)) { await sb.sleep(400); return res.status(401).json({ error: 'unauthorized' }); }
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const c = clean(body.c || (req.query && req.query.c) || '', 40);
      if (!okId(c)) return res.status(400).json({ error: 'invalid id' });
      const guests = Array.isArray(body.guests) ? body.guests.slice(0, 500).map((g) => ({
        name: clean(g && g.name, 120),
        status: clean(g && g.status, 40) || 'confirmed',
        count: Math.min(50, Math.max(1, Math.floor(Number(g && g.count) || 1))),
        phone: clean(g && g.phone, 40),
        note: clean(g && g.note, 200),
        at: Number(g && g.at) || Date.now()
      })).filter((g) => g.name) : [];
      await sb.kvSet('guests:' + c, guests);
      return res.status(200).json({ ok: true, id: c, guests });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (e) {
    return res.status(500).json({ error: String(e.message || e) });
  }
};
