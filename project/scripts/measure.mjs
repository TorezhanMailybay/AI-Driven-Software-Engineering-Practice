// Reproducible measures for Assignment #04. Usage: node scripts/measure.mjs [path-to-src]   (default ./src)
import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(process.argv[2] ?? 'src');
const files = [];
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); fs.statSync(p).isDirectory() ? walk(p) : /\.(ts|tsx)$/.test(f) && !/\.test\.|\.d\.ts$/.test(f) && files.push(p); } })(root);
const strip = (l) => l.replace(/\/\/.*$/, '');
const rules = {
  'HH:MM -> minutes conversion of the start field': { re: /timeStrToMinutes\(startStr\)/, skip: /CheckForm/ },
  'bookings joined to a room (roomName/roomId ===)': { re: /\.room(Name|Id)\s*===/ },
  'start >= end ordering check': { re: /\b(s|start)\s*>=\s*(e|end)\b/ },
};
const out = { files: files.length, loc: 0, rules: {} };
let dup = 0;
const lines = files.flatMap((f) => fs.readFileSync(f, 'utf8').split('\n').map((t, i) => ({ f: path.relative(root, f), n: i + 1, t: strip(t) })));
out.loc = lines.filter((l) => l.t.trim()).length;
for (const [name, { re, skip }] of Object.entries(rules)) {
  const hits = lines.filter((l) => re.test(l.t) && !(skip && skip.test(l.f))).map((l) => `${l.f}:${l.n}`);
  out.rules[name] = hits; if (hits.length > 1) dup += hits.length - 1;
}
out.duplicatedLocations = dup;
out.linesPerFile = Object.fromEntries(files.map((f) => [path.relative(root, f), fs.readFileSync(f, 'utf8').split('\n').length - 1]));
console.log(JSON.stringify(out, null, 2));
