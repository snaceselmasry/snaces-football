/* يبني فهرس الفرق data/teams.json من بيانات البطولات
   الشكل: [[معرّف الفريق, الاسم, كود البطولة], ...] — بيستخدمه محلل الأداء للبحث والمفضلات. */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const ROOT = process.cwd();
const DATA = join(ROOT, 'data');

const files = (await readdir(DATA)).filter(f => f.endsWith('.json') && f !== 'teams.json');
const byId = new Map();

for (const f of files) {
  let d;
  try { d = JSON.parse(await readFile(join(DATA, f), 'utf8')); } catch (e) { continue; }
  if (!d || !Array.isArray(d.standings)) continue;
  const code = d.code || f.replace(/\.json$/, '');
  /* البطولات القارية والكؤوس مش أفضل مرجع لفريق — نفضّل دوريه المحلي */
  const INTL = new Set(['CL', 'UEL', 'UECL', 'LIB', 'SUDA', 'ARBCL', 'ASIAN', 'AFCON', 'GULF', 'ARB', 'CWC', 'CLUBWC']);
  const rank = INTL.has(code) || d.kind === 'cup' ? 1 : d.kind === 'league' ? 3 : 2;
  for (const r of d.standings) {
    if (!r || !r.team || r.team.id == null) continue;
    const id = String(r.team.id);
    const prev = byId.get(id);
    if (prev && prev.rank >= rank) continue;
    byId.set(id, { rank, row: [id, String(r.team.name || ''), String(code)] });
  }
}

const rows = [...byId.values()].sort((a, b) => a.row[1].localeCompare(b.row[1])).map(x => x.row);
await writeFile(join(DATA, 'teams.json'), JSON.stringify(rows));
console.log('teams.json: ' + rows.length + ' فريق');
