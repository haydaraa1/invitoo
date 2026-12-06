const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const templatesDir = path.join(root, 'templates');
const dataPath = path.join(root, 'site-data.json');
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
const existing = new Map((data.templates || []).map(t => [t.id, t]));
const category = id => id.startsWith('wedding-') ? 'زفاف'
  : id.startsWith('graduation-') ? 'تخرج'
  : id.startsWith('birthday-') ? 'أعياد ميلاد'
  : id.startsWith('quran-') ? 'قرآنية' : 'مناسبات';
const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
for (const entry of fs.readdirSync(templatesDir, { withFileTypes: true })) {
  if (!entry.isDirectory() || entry.name === 'templates') continue;
  const id = entry.name, dir = path.join(templatesDir, id);
  if (!fs.existsSync(path.join(dir, 'index.html'))) continue;
  const files = fs.readdirSync(dir);
  const image = files.find(f => /^thumbnail\.(webp|png|jpe?g)$/i.test(f)) || files.find(f => /\.(webp|png|jpe?g)$/i.test(f));
  if (existing.has(id)) {
    const item = existing.get(id);
    if ((!item.thumbnail || !fs.existsSync(path.join(root, item.thumbnail))) && image) item.thumbnail = `templates/${id}/${image}`;
    continue;
  }
  data.templates.push({ id, title: id.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()), category: category(id), description: '', thumbnail: image ? `templates/${id}/${image}` : '', preview: `templates/${id}/index.html`, price: data.site?.price || 20000, active: true, order: data.templates.length + 1 });
}
data.templates = data.templates || [];
fs.writeFileSync(dataPath, JSON.stringify(data, null, 2) + '\n');

function renderCards(items) {
  const active = items.filter(t => t && t.active !== false).sort((a,b) => (Number(a.order)||0)-(Number(b.order)||0));
  return active.map(t => {
    const href = `/templates/${encodeURIComponent(t.id)}`;
    const thumb = t.thumbnail ? (t.thumbnail.startsWith('http') || t.thumbnail.startsWith('/') ? t.thumbnail : `/${t.thumbnail}`) : '';
    return `<a class="n-card group" href="${esc(href)}"><div class="n-card-media">${thumb ? `<img loading="lazy" src="${esc(thumb)}" alt="${esc(t.title || t.id)}" class="relative h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]">` : ''}<span class="n-card-frame" aria-hidden="true"></span><span class="n-card-cta">معاينة القالب</span></div><div class="px-4 pb-4 pt-3.5 text-center"><span class="n-eyebrow">${esc(t.category || '')}</span><h2 class="mt-1 text-sm font-medium text-[var(--n-ink)]">${esc(t.title || t.id)}</h2>${t.description ? `<p class="mt-1 text-xs leading-6 text-[var(--n-muted)]">${esc(t.description)}</p>` : ''}</div></a>`;
  }).join('\n');
}
function replaceGrid(file) {
  if (!fs.existsSync(file)) return;
  let html = fs.readFileSync(file, 'utf8');
  // Remove the previously injected runtime DOM-mutating script; React owns this exported markup.
  html = html.replace(/\s*<script>\s*\/\* INVITO: render homepage template cards from the same live data as \/templates \*\/[\s\S]*?\(\)\);\s*<\/script>/g, '');
  const marker = '<div class="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">';
  const start = html.indexOf(marker);
  if (start < 0) { console.warn(`Grid not found in ${path.relative(root,file)}`); return; }
  const contentStart = start + marker.length;
  let depth = 1, i = contentStart;
  while (i < html.length && depth) {
    const open = html.indexOf('<div', i), close = html.indexOf('</div>', i);
    if (close < 0) break;
    if (open >= 0 && open < close) { depth++; i = html.indexOf('>', open) + 1; }
    else { depth--; i = close + 6; }
  }
  if (depth !== 0) { console.warn(`Could not balance grid in ${path.relative(root,file)}`); return; }
  const closeStart = i - 6;
  html = html.slice(0, contentStart) + '\n' + renderCards(data.templates) + '\n        ' + html.slice(closeStart);
  fs.writeFileSync(file, html);
  console.log(`Rendered ${data.templates.filter(t => t && t.active !== false).length} active cards in ${path.relative(root,file)}`);
}
replaceGrid(path.join(root, 'templates', 'index.html'));
replaceGrid(path.join(root, 'index.html'));
console.log(`Template catalog updated: ${data.templates.length} templates`);
