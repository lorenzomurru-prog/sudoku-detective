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
out.forEach((o, i) => { if (i % 5 === 0 || i === 49) console.log('livello', i + 1, 'date', o.given, 'sospettati', o.sus, 'passi', o.proof, 'frasi', o.talk, 'punti', o.score); });
console.log('ordine crescente', out.every((o, i) => !i || o.score >= out[i - 1].score));
