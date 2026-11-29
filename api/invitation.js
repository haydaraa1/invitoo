const sb = require('./_sb');
module.exports = async (req, res) => {
  try {
    const c = String((req.query && req.query.c) || '');
    if (!/^[a-zA-Z0-9_-]{4,40}$/.test(c) || !sb.configured()) return res.status(404).json({ error: 'not found' });
    const d = await sb.kvGet('pub:' + c);
    if (!d) return res.status(404).json({ error: 'not found' });
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=5, stale-while-revalidate=20');
    return res.status(200).json(d);
  } catch (e) { return res.status(500).json({ error: 'server' }); }
};
