const sb = require('./_sb');
const path = require('path');
const fs = require('fs');
const localCatalog = JSON.parse(fs.readFileSync(path.join(__dirname, '../site-data.json'), 'utf8'));

module.exports = async (req, res) => {
  try {
    let live = null;
    if (sb.configured()) {
      try { live = await sb.kvGet('site_data'); } catch (_) {}
    }
    const base = live && typeof live === 'object' ? live : {};
    const liveTemplates = Array.isArray(base.templates) ? base.templates : [];
    const byId = new Map(liveTemplates.filter(t => t && t.id).map(t => [t.id, t]));
    const merged = (localCatalog.templates || []).map(t => byId.get(t.id) || t);
    for (const t of liveTemplates) {
      if (t && t.id && !merged.some(x => x.id === t.id)) merged.push(t);
    }
    const site = Object.assign({}, localCatalog.site || {}, base.site || {});
    // Old INVITO database colors must not override the SEVORA purple identity.
    const legacy = new Set(['#b9955e', '#cad3c7', '#3a322a', '#424c40', '#f5f2ea', '#e4d6bc']);
    const sevora = { primaryColor: '#8050C5', bgColor: '#F8EAF5', inkColor: '#45236F' };
    for (const key of Object.keys(sevora)) {
      const val = String(site[key] || '').trim().toLowerCase();
      if (!val || legacy.has(val)) site[key] = sevora[key];
    }
    const result = Object.assign({}, localCatalog, base, {
      site,
      categories: Array.isArray(base.categories) && base.categories.length ? base.categories : localCatalog.categories,
      templates: merged
    });
    res.setHeader('Cache-Control', 'no-store, max-age=0');
    res.setHeader('CDN-Cache-Control', 'no-store');
    res.setHeader('Vercel-CDN-Cache-Control', 'no-store');
    return res.status(200).json(result);
  } catch (e) {
    return res.status(500).json({ error: 'server' });
  }
};
