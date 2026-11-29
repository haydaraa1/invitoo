const sb = require('./_sb');
module.exports = async (req, res) => {
  try {
    if (!sb.configured()) return res.status(404).json({ error: 'not configured' });
    const d = await sb.kvGet('site_data');
    if (!d) return res.status(404).json({ error: 'empty' });
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=10, stale-while-revalidate=30');
    return res.status(200).json(d);
  } catch (e) { return res.status(500).json({ error: 'server' }); }
};
