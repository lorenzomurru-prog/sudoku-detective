// I fatti raccontati nella storia devono essere veri nei livelli.
const E = require('./engine.js'), C = require('./levels.js'), { SCENES, CHAPTERS } = require('./story.js');
const GEM = ['rubino', 'smeraldo', 'zaffiro', 'topazio', 'ametista', 'diamante'];
const info = n => { const k = C[n - 1]; return [E.PEOPLE[k.culprit], E.HOURS[k.crime / 6 | 0], E.ROOMS[k.crime % 6], GEM[E.rng('l' + n + 'x')() * 6 | 0]].join(' '); };
const who = (a, b) => new Set(C.slice(a - 1, b).map(k => E.PEOPLE[k.culprit]));
const facts = {
  'caso 1: Menta e lo zaffiro': /^Menta .* zaffiro$/.test(info(1)),
  'caso 5: biglietto di Celeste': info(5) === 'Celeste 22 Biblioteca topazio',
  'casi 1-10: cinque ladri, Rosa esclusa': who(1, 10).size === 5 && !who(1, 10).has('Rosa'),
  'caso 10: topazio': info(10).endsWith('topazio'),
  'caso 15: biglietto': info(15).endsWith('21 Terrazza ametista'),
  'entro il 20 rubano tutti e sei': who(1, 20).size === 6,
  'caso 25: zaffiro': info(25).endsWith('zaffiro'),
  'caso 30: biglietto di Bruno': info(30) === 'Bruno 18 Biblioteca diamante',
  'caso 35: biglietto di Viola': info(35) === 'Viola 19 Terrazza zaffiro',
  'caso 48: ultimo furto di Rosa': info(48).startsWith('Rosa') && !who(49, 50).has('Rosa'),
  'casi 49 e 50: solo Menta': [...who(49, 50)].join() === 'Menta',
  'caso 50: Cucina, 22, zaffiro': info(50) === 'Menta 22 Cucina zaffiro',
  'scene ogni 5 livelli': SCENES.map(s => s.at).join() === '0,5,10,15,20,25,30,35,40,45,50',
  'cinque capitoli': CHAPTERS.length === 5 && SCENES.every(s => s.ch === Math.max(0, Math.ceil(s.at / 10) - 1)),
};
const bad = Object.keys(facts).filter(k => !facts[k]);
console.log('fatti controllati', Object.keys(facts).length, 'sbagliati', bad.length, bad.join('; '));
process.exitCode = bad.length ? 1 : 0;
