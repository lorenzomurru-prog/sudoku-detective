// Crea levels.js: 50 casi fissi in ordine di difficoltà misurata.
// ATTENZIONE: rilanciarlo cambia i livelli solo se cambiano motore o parametri qui sotto.
const E = require('./engine.js'), fs = require('fs');
const simple = ['at', 'wing', 'same', 'notIn'];
const TIERS = [
  { given: 23, sus: [2, 3], proof: 1, kinds: simple },
  { given: 19, sus: [2, 3], proof: 3 },
  { given: 16, sus: [2, 4], proof: 5, strict: true },
  { given: 13, sus: [3, 5], strict: true },
  { extra: 0, sus: [3, 6], strict: true },
];
const out = [];
let last = 0;
TIERS.forEach((t, n) => {
  E.LEVEL['tier' + n] = t;
  const pool = [];
  for (let i = 0; i < 90; i++) {
    const k = E.generate('campagna' + i, 'tier' + n), r = E.rate(k.giv, k.st, k.crime, k.culprit);
    const given = k.giv.filter(v => v >= 0).length, sus = E.suspects(k.giv, k.crime).length;
    // caselle vuote, sospettati iniziali, lunghezza dei ragionamenti, volte in cui servono le frasi
    pool.push({ k, given, sus, ...r, score: (36 - given) * .5 + sus + r.proof * 1.5 + r.talk * 2 });
  }
  const ok = pool.filter(p => p.score >= last).sort((a, b) => a.score - b.score);
  for (let j = 0; j < 10; j++) out.push(ok[Math.floor((j + .5) * ok.length / 10)]);
  last = out[out.length - 1].score;
});
// I primi 10 livelli insegnano una cosa alla volta. 1-4: solo griglia, senza testimonianze.
function pure(n, given) {
  const R = E.rng('griglia' + n), sol = E.generate('griglia' + n, 'facile2').sol, crime = R() * 36 | 0, giv = sol.slice();
  giv[crime] = -1;
  const solves = () => {
    const g = giv.slice();
    for (let p; (p = E.nextCell(g, [], crime, null));) { if (p.length > 1) return false; g[p[0].i] = p[0].p; }
    return g.every(v => v >= 0);
  };
  const order = sol.map((_, i) => [R(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  for (const i of order) if (giv.filter(v => v >= 0).length > given && giv[i] >= 0) { giv[i] = -1; if (!solves()) giv[i] = sol[i]; }
  return { sol, giv, crime, culprit: sol[crime], st: [] };
}
// 5-10: tra molti casi si tiene quello in cui più frasi degli innocenti servono davvero.
function talking(n, conf) {
  E.LEVEL['inizio' + n] = conf;
  let best = null, top = -1;
  for (let i = 0; i < 40; i++) {
    const k = E.generate('inizio' + i, 'inizio' + n);
    const use = k.st.filter(q => q.s !== k.culprit && E.read(q, true, k.giv).some(x => x.cut.length)).length;
    const same = 6 - new Set(k.st.map(E.text)).size;
    if (use - same * 2 > top) { top = use - same * 2; best = k; }
  }
  return best;
}
const T = given => ({ given, sus: [2, 3], proof: 1, max: 4, kinds: ['at', 'notIn'] }), W = given => ({ ...T(given), max: 2, kinds: simple });
[pure(1, 27), pure(2, 25), pure(3, 23), pure(4, 21), talking(5, T(25)), talking(6, T(24)), talking(7, W(24)), talking(8, W(23)), talking(9, W(22)), talking(10, W(21))]
  .forEach((k, i) => { out[i] = { k, given: k.giv.filter(v => v >= 0).length, sus: E.suspects(k.giv, k.crime).length, ...(k.st.length ? E.rate(k.giv, k.st, k.crime, k.culprit) : { proof: 1, talk: 0 }), score: 0 }; });
const levels = out.map(({ k }) => ({ sol: k.sol.join(''), giv: k.giv.map(v => v < 0 ? '.' : v).join(''), crime: k.crime, st: k.st.map(q => [q.kind, q.y, q.r, q.c]) }));
fs.writeFileSync(__dirname + '/levels.js', `// Generato da build-levels.js: non modificare a mano.
(function (root) {
  const DATA = [
${levels.map(l => '    ' + JSON.stringify(l)).join(',\n')}
  ];
  const CASES = DATA.map(d => ({ sol: [...d.sol].map(Number), giv: [...d.giv].map(v => v === '.' ? -1 : +v), crime: d.crime, culprit: +d.sol[d.crime],
    st: d.st.map(([kind, y, r, c], s) => ({ kind, s, y, r, c })) }));
  if (typeof module !== 'undefined') module.exports = CASES; else root.CASES = CASES;
})(this);
`);
out.forEach((o, i) => { if (i < 10 || i % 10 === 0 || i === 49) console.log('livello', i + 1, 'date', o.given, 'sospettati', o.sus, 'passi', o.proof, 'frasi', o.talk, 'punti', o.score); });
console.log('ordine crescente', out.every((o, i) => i < 11 || o.score >= out[i - 1].score));
