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
for (const entry of fs.readdirSync(templatesDir, { withFileTypes: true })) {
  if (!entry.isDirectory() || entry.name === 'templates') continue;
  const id = entry.name;
  const dir = path.join(templatesDir, id);
  if (!fs.existsSync(path.join(dir, 'index.html'))) continue;
  if (existing.has(id)) continue; // preserve admin metadata for existing templates
  const files = fs.readdirSync(dir);
  const image = files.find(f => /^thumbnail\.(webp|png|jpe?g)$/i.test(f))
    || files.find(f => /\.(webp|png|jpe?g)$/i.test(f));
  const n = (data.templates || []).length + 1;
  data.templates.push({
    id, title: id.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
    category: category(id), description: '',
    thumbnail: image ? `templates/${id}/${image}` : '',
    preview: `templates/${id}/index.html`,
    price: data.site?.price || 20000, active: true, order: n
  });
}
fs.writeFileSync(dataPath, JSON.stringify(data, null, 2) + '\n');
console.log(`Template catalog updated: ${data.templates.length} templates`);
