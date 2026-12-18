import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

const IN = '/input';
const id = readdirSync(IN)[0];
const rows = JSON.parse(readFileSync(`${IN}/${id}`, 'utf8'));

function flat(obj, prefix, out) {
  for (const k in obj) {
    const v = obj[k];
    const name = prefix ? prefix + '.' + k : k;
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      flat(v, name, out);
    } else {
      out.set(name, Array.isArray(v) ? JSON.stringify(v) : v === null ? '' : String(v));
    }
  }
}

const rowMaps = [];
const cols = new Map();
for (const row of rows) {
  const m = new Map();
  flat(row, '', m);
  rowMaps.push(m);
  for (const c of m.keys()) cols.set(c, true);
}
const names = [...cols.keys()].sort();

function cell(s) {
  return /["\n\r,]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

const lines = [names.map(cell).join(',')];
for (const m of rowMaps) {
  const parts = [];
  for (const n of names) { const v = m.get(n); parts.push(cell(v === undefined ? '' : v)); }
  lines.push(parts.join(','));
}
writeFileSync('/output/' + id.replace(/\.in$/, '.out'), lines.join('\n') + '\n');
