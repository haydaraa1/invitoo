const sb = require('./_sb');
const catalog = require('../site-data.json');

module.exports = async (req, res) => {
  try {
    let live = null;
    if (sb.configured()) {
      try { live = await sb.kvGet('site_data'); } catch (_) {}
    }
    // Keep admin-managed fields for known templates, while adding folders
    // discovered by the build workflow even if Supabase has an older catalog.
    const base = live && typeof live === 'object' ? live : {};
    const liveTemplates = Array.isArray(base.templates) ? base.templates : [];
    const byId = new Map(liveTemplates.filter(t => t && t.id).map(t => [t.id, t]));
    const merged = (catalog.templates || []).map(t => byId.get(t.id) || t);
    for (const t of liveTemplates) {
      if (t && t.id && !merged.some(x => x.id === t.id)) merged.push(t);
    }
    const result = { ...catalog, ...base, templates: merged };
    res.setHeader('Cache-Control', 'no-store, max-age=0');
    res.setHeader('CDN-Cache-Control', 'no-store');
    res.setHeader('Vercel-CDN-Cache-Control', 'no-store');
    return res.status(200).json(result);
  } catch (e) {
    return res.status(500).json({ error: 'server' });
  }
};
