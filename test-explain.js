// Le spiegazioni devono scagionare tutti gli innocenti, mai il colpevole, e dare solo caselle giuste.
const E = require('./engine.js');
for (const level of ['facile2', 'medio2', 'difficile2']) {
  let bad = 0; const len = [], best = [];
  for (let n = 0; n < 150; n++) {
    const k = E.generate('exp' + n, level), L = [];
    for (let s = 0; s < 6; s++) {
      const p = E.refute(k.giv, k.st, k.crime, s);
      if (s === k.culprit ? p : !p) bad++;
      if (p) { L.push(p.length); len.push(p.length); }
    }
    best.push(Math.min(...L));
    // gli appunti con tutte le frasi degli innocenti non escludono mai la soluzione
    E.notes(k.giv, k.st.filter(q => q.s !== k.culprit)).forEach((m, i) => { if (k.giv[i] < 0 && !(m >> k.sol[i] & 1)) bad++; });
    const g = k.giv.slice(); // risolve tutto seguendo solo gli indizi
    for (let t = 0; t < 40; t++) {
      const p = E.nextCell(g, [], k.crime, null) || E.nextCell(g, k.st, k.crime, k.culprit);
      if (!p) break;
      const c = p[p.length - 1];
      if (k.sol[c.i] !== c.p) bad++;
      g[c.i] = c.p;
    }
    g[k.crime] = k.culprit;
    if (g.some((v, i) => v !== k.sol[i])) bad++;
  }
  const avg = a => (a.reduce((x, y) => x + y) / a.length).toFixed(1);
  console.log(level, 'errori', bad, '| passi medi', avg(len), '| la più corta: media', avg(best), 'max', Math.max(...best));
}
const k = E.generate('exp1', 'medio2'), s = (k.culprit + 1) % 6;
console.log('Se mentisse', E.PEOPLE[s]); E.refute(k.giv, k.st, k.crime, s).forEach(x => console.log(' -', x.text));
