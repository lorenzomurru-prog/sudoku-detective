// Verifica indipendente: forza bruta, senza usare le deduzioni del motore.
const E = require('./engine.js');
const per = +process.argv[2] || 100;
for (const level of ['facile2', 'medio2', 'difficile2']) {
  let bad = 0, giv = 0, max = 0, tot = 0;
  for (let n = 0; n < per; n++) {
    const t = performance.now(), k = E.generate('test' + n, level), ms = performance.now() - t;
    max = Math.max(max, ms); tot += ms; giv += k.giv.filter(g => g >= 0).length;
    const g = k.giv.slice(); let found = 0, same = false;
    (function go() {
      if (found > 1) return;
      let best = -1, opts = null;
      for (let i = 0; i < 36; i++) if (g[i] < 0) {
        const o = [0, 1, 2, 3, 4, 5].filter(p => !E.PEERS[i].some(j => g[j] === p));
        if (!opts || o.length < opts.length) { best = i; opts = o; }
      }
      if (best < 0) {
        const lies = k.st.filter(q => !E.check(q, g));
        if (lies.length === 1 && lies[0].s === g[k.crime]) { found++; same = g.every((v, i) => v === k.sol[i]); }
        return;
      }
      for (const p of opts) {
        g[best] = p;
        if (k.st.filter(q => E.check(q, g) === false).length <= 1) go();
        g[best] = -1;
      }
    })();
    if (found !== 1 || !same) bad++;
  }
  console.log(level, 'casi', per, 'ambigui/errati', bad, 'indizi medi', (giv / per).toFixed(1), 'ms medi', (tot / per).toFixed(0), 'max', max.toFixed(0));
}
const k = E.generate('demo', 'medio2'); k.st.forEach(q => console.log(E.PEOPLE[q.s] + ':', E.text(q)));
