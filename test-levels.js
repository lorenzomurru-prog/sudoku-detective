// Forza bruta sui 50 livelli: una sola soluzione, tutti diversi.
const E = require('./engine.js'), C = require('./levels.js');
let bad = 0;
for (const k of C) {
  const g = k.giv.slice(); let found = 0, same = false;
  (function go() {
    if (found > 1) return;
    let b = -1, o = null;
    for (let i = 0; i < 36; i++) if (g[i] < 0) { const x = [0, 1, 2, 3, 4, 5].filter(p => !E.PEERS[i].some(j => g[j] === p)); if (!o || x.length < o.length) { b = i; o = x; } }
    if (b < 0) { const l = k.st.length ? k.st.filter(q => !E.check(q, g)) : [{ s: g[k.crime] }]; if (l.length === 1 && l[0].s === g[k.crime]) { found++; same = g.join() === k.sol.join(); } return; }
    for (const p of o) { g[b] = p; if (k.st.filter(q => E.check(q, g) === false).length <= 1) go(); g[b] = -1; }
  })();
  if (found !== 1 || !same) bad++;
}
console.log('livelli', C.length, 'distinti', new Set(C.map(k => k.sol.join() + k.giv.join())).size, 'errati', bad);
process.exitCode = bad ? 1 : 0;
