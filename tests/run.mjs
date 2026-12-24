// Checks of the recorded measuring run. Run: node tests/run.mjs
// With --perturb the safe height is lowered by 40 mm. The collision check must then fail.
import fs from 'node:fs';
import {machine, moveTime, TIP, LIM, V, SLOW} from '../src/js/10-logic.js';
const J = f => JSON.parse(fs.readFileSync(new URL('../src/data/' + f, import.meta.url)));
const R = J('run.json'), H = J('hmap.json');
if (process.argv.includes('--perturb')) for (const s of R.seg) if (s[5] === 0) s[4] -= 40;
const M = machine(R, H);
let bad = 0;
const check = (name, ok, info = '') => { console.log(ok ? 'ok  ' : 'FAIL', name, info); if (!ok) bad++; };
const dist = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));

// 1. axis limits
const out = R.seg.filter(s => [0, 1, 2].some(i => s[2 + i] < LIM[i][0] || s[2 + i] > LIM[i][1]));
check('every target is inside the axis limits', out.length === 0, `${R.seg.length} moves`);

// 2. each move takes the time that its speed profile needs
let worst = 0;
R.seg.forEach((s, i) => { const d = dist(M.from(i), s.slice(2, 5)); worst = Math.max(worst, Math.abs(s[1] - (s[6] ? moveTime(d) : d / SLOW))); });
if (!process.argv.includes('--perturb')) check('move times fit the speed profile', worst < 0.01, `worst ${worst.toFixed(4)} s`);

// 3. never faster than the limit, and no jumps
let top = 0;
for (let t = 0; t < R.end; t += 0.005) top = Math.max(top, dist(M.pose(t).p, M.pose(t + 0.005).p) / 0.005);
check('speed stays under the limit', top < V * 1.02, `top ${top.toFixed(1)} mm/s`);

// 4. every touch comes from a slow approach
const slow = R.touch.every(q => { const i = M.last(R.seg, q[0] - 0.02, s => s[0]); return R.seg[i][5] === 1; });
check('every touch is a slow touch', slow, `${R.touch.length} touches`);

// 5. the probe body (7.6 mm radius) stays clear on all fast moves
let clear = 1e9, where = '';
for (let t = 0; t < R.end; t += 0.02) {
  const q = M.pose(t);
  if (q.kind !== 0) continue;
  for (let k = 0; k < 8; k++) {
    const c = q.p[2] - 19.5 - M.below(q.p[0] + 7.6 * Math.cos(k * Math.PI / 4), q.p[1] + 7.6 * Math.sin(k * Math.PI / 4));
    if (c < clear) { clear = c; where = R.group[M.groupAt(t)].name; }
  }
}
check('the probe body never hits anything on fast moves', clear > 0, `closest ${clear.toFixed(1)} mm, at ${where}`);

// 6. one stylus change, with the lids closed again
check('one stylus change: fine, none, main', R.tool.map(q => q[1]).join() === 'fine,none,main');
check('every rack lid is closed again', [3, 4].every(n => R.lid.filter(l => l[1] === n).at(-1)[2] === 0));

// 7. results: the good part passes, both bad parts fail
check('verdicts', R.parts.map(p => p.verdict).join() === 'PASS,FAIL,FAIL', R.parts.map(p => `${p.name}: ${p.verdict}`).join('; '));
check('verdict follows from the rows', R.parts.every(p => p.verdict === (p.rows.some(r => r[5] === 'FAIL') ? 'FAIL' : p.rows.some(r => r[5] === 'UNSURE') ? 'UNSURE' : 'PASS')));

// 8. tool lengths differ by the stylus difference (40 - 30 mm)
check('stylus lengths', TIP.main - TIP.fine === 10);
console.log(bad ? `${bad} check(s) failed` : 'all checks passed');
process.exit(bad ? 1 : 0);
