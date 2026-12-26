// Motore di Sudoku Detective: genera e verifica i casi.
// Griglia 6x6: righe = ore, colonne = stanze, riquadri 2x3 = due ore in un'ala.
// Ogni persona rilascia una testimonianza; mente solo il colpevole, cioè chi
// occupa la casella del furto.
(function (root) {
  const N = 6;
  const PEOPLE = ['Viola', 'Bruno', 'Rosa', 'Menta', 'Greta', 'Celeste'];
  const ROOMS = ['Serra', 'Cucina', 'Salone', 'Biblioteca', 'Studio', 'Terrazza'];
  const IN = ['nella Serra', 'in Cucina', 'nel Salone', 'in Biblioteca', 'nello Studio', 'in Terrazza'];
  const HOURS = [18, 19, 20, 21, 22, 23];
  const wing = c => (c < 3 ? 0 : 1);

  const UNITS = [];
  for (let i = 0; i < N; i++) {
    UNITS.push([...Array(N)].map((_, k) => i * N + k));
    UNITS.push([...Array(N)].map((_, k) => k * N + i));
    const r0 = (i >> 1) * 2, c0 = (i % 2) * 3;
    UNITS.push([...Array(N)].map((_, k) => (r0 + (k / 3 | 0)) * N + c0 + k % 3));
  }
  const PEERS = [...Array(36)].map((_, i) =>
    [...new Set(UNITS.filter(u => u.includes(i)).flat())].filter(j => j !== i));

  function rng(seed) { // mulberry32 con hash della stringa
    let h = 2166136261;
    for (const ch of String(seed)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    return () => {
      h = h + 0x6D2B79F5 | 0;
      let t = Math.imul(h ^ h >>> 15, 1 | h);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  // Una variabile {p, axis, i}: dov'è p all'ora i (axis 'r') o a che ora p è nella stanza i ('c').
  const cellOf = (v, k) => (v.axis === 'r' ? v.i * N + k : k * N + v.i);
  const KINDS = {
    at: { vars: (s, y, r, c) => [{ p: s, axis: 'r', i: r }], test: (q, a) => a === q.c,
      text: q => `Alle ${HOURS[q.r]} ero ${IN[q.c]}.` },
    notIn: { vars: (s, y, r, c) => [{ p: y, axis: 'r', i: r }], test: (q, a) => a !== q.c,
      text: q => `Alle ${HOURS[q.r]} ${PEOPLE[q.y]} non era ${IN[q.c]}.` },
    wing: { vars: (s, y, r, c) => [{ p: y, axis: 'r', i: r }], test: (q, a) => wing(a) === wing(q.c),
      text: q => `Alle ${HOURS[q.r]} ${PEOPLE[q.y]} era nell'ala ${wing(q.c) ? 'est' : 'ovest'}.` },
    next: { vars: (s, y, r, c) => [{ p: s, axis: 'r', i: r }, { p: y, axis: 'r', i: r }], test: (q, a, b) => Math.abs(a - b) === 1,
      text: q => `Alle ${HOURS[q.r]} ero nella stanza accanto a quella di ${PEOPLE[q.y]}.` },
    same: { vars: (s, y, r, c) => [{ p: s, axis: 'r', i: r }, { p: y, axis: 'r', i: r }], test: (q, a, b) => wing(a) === wing(b),
      text: q => `Alle ${HOURS[q.r]} ero nella stessa ala di ${PEOPLE[q.y]}.` },
    before: { vars: (s, y, r, c) => [{ p: s, axis: 'c', i: c }, { p: y, axis: 'c', i: c }], test: (q, a, b) => a < b,
      text: q => `Ero ${IN[q.c]} prima di ${PEOPLE[q.y]}.` },
    after1: { vars: (s, y, r, c) => [{ p: s, axis: 'c', i: c }, { p: y, axis: 'c', i: c }], test: (q, a, b) => a === b + 1,
      text: q => `Ero ${IN[q.c]} esattamente un'ora dopo ${PEOPLE[q.y]}.` },
  };

  const vars = q => KINDS[q.kind].vars(q.s, q.y, q.r, q.c);
  const text = q => KINDS[q.kind].text(q);
  // Vero, falso, o null se la griglia non ha ancora le caselle necessarie.
  function check(q, grid) {
    const pos = [];
    for (const v of vars(q)) {
      let at = -1;
      for (let k = 0; k < N; k++) if (grid[cellOf(v, k)] === v.p) at = k;
      if (at < 0) return null;
      pos.push(at);
    }
    return KINDS[q.kind].test(q, ...pos);
  }

  // Pura deduzione: singoli e testimonianze. false = contraddizione.
  function propagate(D, stm) {
    let ch = true;
    const cut = (i, m) => { const n = D[i] & m; if (n !== D[i]) { D[i] = n; ch = true; } return n; };
    while (ch) {
      ch = false;
      for (let i = 0; i < 36; i++) {
        if (!D[i]) return false;
        if (!(D[i] & D[i] - 1)) for (const j of PEERS[i]) if (!cut(j, ~D[i])) return false;
      }
      for (const u of UNITS) for (let p = 0; p < N; p++) {
        let n = 0, at = -1;
        for (const i of u) if (D[i] >> p & 1) { n++; at = i; }
        if (!n) return false;
        if (n === 1) cut(at, 1 << p);
      }
      for (const { q, truth } of stm) {
        const vs = vars(q), T = KINDS[q.kind].test;
        const dom = vs.map(v => [0, 1, 2, 3, 4, 5].filter(k => D[cellOf(v, k)] >> v.p & 1));
        vs.forEach((v, n) => {
          for (const k of dom[n]) {
            const ok = vs.length === 1 ? T(q, k) === truth
              : dom[1 - n].some(o => o !== k && (n ? T(q, o, k) : T(q, k, o)) === truth);
            if (!ok && !cut(cellOf(v, k), ~(1 << v.p))) return false;
          }
        });
      }
    }
    return true;
  }

  const start = giv => giv.map(g => (g < 0 ? 63 : 1 << g));
  function hypothesis(giv, st, crime, liar) {
    const D = start(giv);
    D[crime] &= 1 << liar;
    return propagate(D, st.map((q, j) => ({ q, truth: j !== liar }))) ? D : null;
  }
  // Risolvibile di sola logica: ogni ipotesi sbagliata crolla, quella giusta riempie tutto.
  function solvable(giv, st, crime, culprit) {
    for (let l = 0; l < N; l++) {
      const D = hypothesis(giv, st, crime, l);
      if (l !== culprit ? D : !D || D.some(m => m & m - 1)) return false;
    }
    return true;
  }
  // Il colpevole non deve essere evidente senza ascoltare e incrociare i testimoni.
  // Livelli. `extra`: caselle date oltre al minimo; `given`: totale voluto; `sus`: quanti possono
  // stare sul luogo del furto; `proof`: passi massimi di ogni deduzione; `strict`: nessuna frase
  // è smentita dalla sola griglia. I livelli senza numero restano per riaprire le vecchie partite.
  const ALL = Object.keys(KINDS), LEVEL = {
    facile: { extra: 6, sus: [3, 6], strict: true }, medio: { extra: 3, sus: [3, 6], strict: true }, difficile: { extra: 0, sus: [3, 6], strict: true },
    facile2: { given: 22, sus: [2, 3], proof: 2, kinds: ['at', 'wing', 'same', 'notIn'] },
    medio2: { given: 17, sus: [2, 4], proof: 4, strict: true },
    difficile2: { extra: 2, sus: [3, 6], strict: true },
  };
  // Chi, a colpo d'occhio, non è già altrove in quell'ora, stanza o riquadro.
  const suspects = (grid, crime) => [0, 1, 2, 3, 4, 5].filter(p => !PEERS[crime].some(j => grid[j] === p));
  // Risolve come un giocatore e riporta la deduzione più lunga e quante caselle chiedono le testimonianze.
  function rate(giv, st, crime, culprit) {
    let proof = 0, talk = 0;
    for (const s of suspects(giv, crime)) if (s !== culprit) proof = Math.max(proof, refute(giv, st, crime, s).length);
    const g = giv.slice();
    for (; ;) {
      let p = nextCell(g, [], crime, null);
      if (!p) { p = nextCell(g, st, crime, culprit); if (p) talk++; }
      if (!p) return { proof, talk };
      proof = Math.max(proof, p.length);
      g[p[p.length - 1].i] = p[p.length - 1].p;
    }
  }
  function mysterious(giv, st, crime, L) {
    if (giv[crime] >= 0) return false;
    const D = start(giv);
    propagate(D, []);
    let n = 0;
    for (let p = 0; p < N; p++) n += D[crime] >> p & 1;
    return n >= L.sus[0] && (!L.strict || st.every(q => propagate(start(giv), [{ q, truth: true }])));
  }

  function generate(seed, level) {
    const L = LEVEL[level], kinds = L.kinds || ALL;
    const R = rng(seed + '|' + level), int = n => R() * n | 0;
    const shuffle = a => { for (let i = a.length; i > 1;) { const j = int(i--);[a[i], a[j]] = [a[j], a[i]]; } return a; };
    const seq = n => [...Array(n).keys()];
    function solution() {
      const g = Array(36).fill(-1);
      const go = i => i === 36 || shuffle(seq(N)).some(p => {
        if (PEERS[i].some(j => g[j] === p)) return false;
        g[i] = p;
        if (go(i + 1)) return true;
        g[i] = -1;
        return false;
      });
      go(0);
      return g;
    }
    for (let tries = 1; ; tries++) {
      const sol = solution(), crime = int(36), culprit = sol[crime];
      const count = {}, st = [];
      for (let s = 0; s < N; s++) for (; ;) {
        const kind = kinds[int(kinds.length)];
        const q = { kind, s, y: (s + 1 + int(5)) % N, r: int(N), c: int(N) };
        if ((count[kind] || 0) >= (L.max || 2) || check(q, sol) !== (s !== culprit)) continue;
        if (kind === 'notIn' && q.r * N + q.c === crime) continue;
        count[kind] = (count[kind] || 0) + 1;
        st.push(q);
        break;
      }
      const giv = sol.slice();
      giv[crime] = -1;
      if (!solvable(giv, st, crime, culprit)) continue;
      const order = shuffle(seq(36)).filter(i => i !== crime);
      for (const i of order) {
        const keep = giv[i];
        giv[i] = -1;
        if (!solvable(giv, st, crime, culprit)) giv[i] = keep;
      }
      if (!mysterious(giv, st, crime, L)) continue;
      let extra = L.given ? L.given - giv.filter(g => g >= 0).length : L.extra;
      for (const i of shuffle(order)) if (extra > 0 && giv[i] < 0) {
        giv[i] = sol[i];
        if (mysterious(giv, st, crime, L)) extra--; else giv[i] = -1;
      }
      if (extra > 0 || suspects(giv, crime).length > L.sus[1]) continue;
      if (L.proof && rate(giv, st, crime, culprit).proof > L.proof) continue;
      return { seed, level, sol, giv, crime, culprit, st, tries };
    }
  }

  // ---------- spiegazioni ----------
  // Deduce passo per passo ricordando da cosa dipende ogni conclusione; alla fine
  // restano solo i passi necessari. liar = null: si usano solo le regole del sudoku.
  const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' o ' + a[a.length - 1];
  // Nei primi livelli stanze, ore e ali non hanno ancora un nome: si parla di righe e colonne.
  let show = { rooms: true, hours: true, wings: true };
  const view = v => { show = v; };
  const at = i => (show.hours ? `alle ${HOURS[i / N | 0]}` : `nella riga ${(i / N | 0) + 1}`) + (show.rooms ? ' ' + IN[i % N] : `, colonna ${i % N + 1}`);
  const cap = s => s[0].toUpperCase() + s.slice(1);
  function unitName(u) {
    const r = u[0] / N | 0, c = u[0] % N;
    return (u[5] / N | 0) === r ? (show.hours ? `alle ${HOURS[r]}` : `nella riga ${r + 1}`) : u[5] % N === c ? (show.rooms ? IN[c] : `nella colonna ${c + 1}`)
      : !show.wings ? `nel riquadro ${['in alto', 'al centro', 'in basso'][r / 2]} a ${c ? 'destra' : 'sinistra'}` : `tra le ${HOURS[r]} e le ${HOURS[r + 1]}, nell'ala ${c ? 'est' : 'ovest'},`;
  }
  function run(grid, st, crime, liar, talkFirst) {
    const D = Array(36).fill(63), el = {}, placed = Array(36).fill(null), nodes = [], todo = [];
    let fail = null;
    const node = o => { o.id = nodes.length; nodes.push(o); return o; };
    const place = (i, p, o) => { placed[i] = node({ i, p, ...o }); todo.push(i); };
    const drop = (i, p, o) => { if (D[i] >> p & 1) { D[i] &= ~(1 << p); el[i * N + p] = node(o); return true; } };
    const gone = (i, p) => el[i * N + p];
    const by = els => els.flatMap(e => e.deps).filter(x => x.i >= 0).map(x => x.i); // chi blocca
    if (liar !== null) place(crime, liar, { deps: [] });
    grid.forEach((p, i) => { if (p >= 0 && !(liar !== null && i === crime)) place(i, p, { deps: [] }); });
    const spread = () => {
      while (todo.length) {
        const i = todo.shift(), { p } = placed[i], deps = [placed[i]];
        for (let o = 0; o < N; o++) if (o !== p) drop(i, o, { deps });
        for (const j of PEERS[i]) drop(j, p, { deps });
      }
      for (let i = 0; i < 36; i++) if (!D[i])
        return fail = node({ deps: [0, 1, 2, 3, 4, 5].map(p => gone(i, p)), cells: [i, ...by([0, 1, 2, 3, 4, 5].map(p => gone(i, p)))], text: `${cap(at(i))} non può esserci nessuno: tutti e sei sono già esclusi.` });
      for (const u of UNITS) for (let p = 0; p < N; p++) if (u.every(i => !(D[i] >> p & 1)))
        return fail = node({ deps: u.map(i => gone(i, p)), cells: [...u, ...by(u.map(i => gone(i, p)))], text: `${cap(unitName(u))} non resta posto per ${PEOPLE[p]}.` });
    };
    const single = () => {
      for (const u of UNITS) for (let p = 0; p < N; p++) {
        const c = u.filter(i => D[i] >> p & 1);
        if (c.length !== 1 || placed[c[0]]) continue;
        place(c[0], p, { deps: u.filter(i => i !== c[0]).map(i => gone(i, p)), cells: u, text: `${cap(unitName(u))} ${PEOPLE[p]} può stare solo qui: ${at(c[0])}.` });
        return true;
      }
      for (let i = 0; i < 36; i++) if (!placed[i] && !(D[i] & D[i] - 1)) {
        const p = Math.log2(D[i]);
        place(i, p, { deps: [0, 1, 2, 3, 4, 5].filter(o => o !== p).map(o => gone(i, o)), cells: [i], text: `${cap(at(i))} può esserci solo ${PEOPLE[p]}.` });
        return true;
      }
    };
    const talk = () => {
      for (const q of st) {
        const truth = q.s !== liar, vs = vars(q), T = KINDS[q.kind].test, all = [0, 1, 2, 3, 4, 5];
        const has = (v, k) => D[cellOf(v, k)] >> v.p & 1;
        const dom = vs.map(v => all.filter(k => has(v, k)));
        const said = `${PEOPLE[q.s]} ${truth ? 'dice il vero' : 'mente'}: «${text(q)}»`;
        for (let n = 0; n < vs.length; n++) {
          const v = vs[n], cut = [];
          for (const k of dom[n]) {
            const sup = vs.length === 1 ? (T(q, k) === truth ? null : [])
              : all.filter(o => o !== k && (n ? T(q, o, k) : T(q, k, o)) === truth);
            if (!sup || sup.some(o => has(vs[1 - n], o))) continue;
            cut.push([k, sup.map(o => gone(cellOf(vs[1 - n], o), vs[1 - n].p))]);
          }
          if (!cut.length) continue;
          const cells = [...new Set(vs.flatMap(w => all.map(k => cellOf(w, k))))];
          if (cut.length === dom[n].length) {
            const out = all.filter(k => !has(v, k)).map(k => gone(cellOf(v, k), v.p));
            fail = node({ deps: [...out, ...cut.flatMap(c => c[1])], cells, say: q.s,
              text: `${PEOPLE[q.s]} dovrebbe ${truth ? 'dire il vero' : 'mentire'}, ma «${text(q)}» ${truth ? 'non può essere vero' : 'non può essere falso'}.` });
            return true;
          }
          const left = dom[n].filter(k => !cut.some(c => c[0] === k));
          const tell = { text: `${said} Quindi ${PEOPLE[v.p]} ${v.axis === 'r' ? `alle ${HOURS[v.i]} era ${list(left.map(k => IN[k]))}` : `era ${IN[v.i]} alle ${list(left.map(k => HOURS[k]))}`}.` };
          const deps = [...all.filter(k => !has(v, k)).map(k => gone(cellOf(v, k), v.p)), ...cut.flatMap(c => c[1])];
          const why = node({ deps, cells, say: q.s, ...tell });
          for (const [k] of cut) drop(cellOf(v, k), v.p, { deps: [why] });
          return true;
        }
      }
    };
    for (; ;) {
      spread();
      if (fail) break;
      if (talkFirst ? talk() || single() : single() || talk()) { if (fail) break; continue; }
      break;
    }
    const proof = goal => {
      const seen = new Set(), go = x => { if (!seen.has(x)) { seen.add(x); x.deps.forEach(go); } };
      go(goal);
      return [...seen].filter(x => x.text).sort((a, b) => a.id - b.id);
    };
    return { fail, placed, proof, first: nodes.filter(x => x.text && x.p >= 0)[0] };
  }
  // La dimostrazione più corta che `liar` non può essere il bugiardo.
  function refute(grid, st, crime, liar) {
    const twin = PEERS[crime].find(j => grid[j] === liar);
    if (twin !== undefined) return [{ deps: [], cells: [crime, twin], text: `${PEOPLE[liar]} era ${at(twin)}: non poteva trovarsi anche ${at(crime)}.` }];
    return [false, true].map(t => run(grid, st, crime, liar, t)).filter(r => r.fail).map(r => r.proof(r.fail)).sort((a, b) => a.length - b.length)[0] || null;
  }
  // La prossima casella deducibile, con i passi che la dimostrano.
  function nextCell(grid, st, crime, liar) {
    return [false, true].map(t => run(grid, st, crime, liar, t)).filter(r => !r.fail && r.first).map(r => r.proof(r.first)).sort((a, b) => a.length - b.length)[0] || null;
  }

  // Cosa dice una frase, vera o falsa, sulla griglia attuale: per ogni persona citata
  // le posizioni ancora possibili (keep) e quelle escluse proprio dalla frase (cut).
  const open = grid => grid.map((v, i) => v >= 0 ? 1 << v : [0, 1, 2, 3, 4, 5].reduce((m, p) => PEERS[i].some(j => grid[j] === p) ? m : m | 1 << p, 0));
  function narrow(D, q, truth) {
    const vs = vars(q), T = KINDS[q.kind].test, all = [0, 1, 2, 3, 4, 5];
    const dom = vs.map(v => all.filter(k => D[cellOf(v, k)] >> v.p & 1));
    return vs.map((v, n) => {
      const keep = dom[n].filter(k => vs.length === 1 ? T(q, k) === truth : dom[1 - n].some(o => o !== k && (n ? T(q, o, k) : T(q, k, o)) === truth));
      return { v, keep, cut: dom[n].filter(k => !keep.includes(k)) };
    });
  }
  const read = (q, truth, grid) => narrow(open(grid), q, truth).map(x => ({ ...x,
    text: x.keep.length ? `${PEOPLE[x.v.p]} era ${x.v.axis === 'r' ? `${list(x.keep.map(k => IN[k]))} alle ${HOURS[x.v.i]}` : `${IN[x.v.i]} alle ${list(x.keep.map(k => HOURS[k]))}`}` : '' }));
  // Appunti: candidati di ogni casella vuota, tenendo conto delle frasi ritenute vere.
  function notes(grid, trusted) {
    const D = open(grid);
    for (let ch = true; ch;) {
      ch = false;
      for (const q of trusted) for (const { v, cut } of narrow(D, q, true)) for (const k of cut) { D[cellOf(v, k)] &= ~(1 << v.p); ch = true; }
    }
    return D.map((m, i) => grid[i] >= 0 ? 0 : m);
  }

  const api = { N, PEOPLE, ROOMS, IN, HOURS, UNITS, PEERS, rng, vars, cellOf, text, check, hypothesis, generate, run, refute, nextCell, suspects, rate, read, notes, LEVEL, view, at };
  if (typeof module !== 'undefined') module.exports = api; else root.Engine = api;
})(this);
