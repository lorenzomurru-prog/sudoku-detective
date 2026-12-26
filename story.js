// La storia dei 50 livelli. Ogni scena si apre quando sono vinti tutti i livelli fino a `at`.
// I fatti citati (chi, dove, quando, quale gemma) devono combaciare con levels.js: li controlla test-story.js.
// who: 0 Viola, 1 Bruno, 2 Rosa, 3 Menta, 4 Greta, 5 Celeste.
(function (root) {
  const CHAPTERS = [
    { title: 'Un inverno a Villa Corallo', color: '#9b1626' },
    { title: 'I biglietti', color: '#0d5c5e' },
    { title: 'Gemme di vetro', color: '#4b2d80' },
    { title: 'Sei segreti', color: '#1c4a7d' },
    { title: "L'ultima notte", color: '#3a1420' },
  ];
  const SCENES = [
    { at: 0, ch: 0, panels: [
      { villa: 1, t: 'Villa Corallo, inverno. Sei stanze, sei persone e una collezione di sei gemme che tutti invidiano.' },
      { who: [3, 0, 1, 2, 5, 4], t: 'La contessa Viola, il maggiordomo Bruno, la cuoca Rosa, il dottor Menta, l\'attrice Greta e il capitano Celeste.' },
      { gem: '#2b62e3', t: 'Ogni sera una gemma sparisce. Ogni volta si ritrova, e presto si ricomincia. Hanno chiamato te per scoprire perché.' }] },
    { at: 5, ch: 0, clue: 'Chi ruba lo fa sotto ricatto.', panels: [
      { who: [5], note: ['Alle 22, in Biblioteca.', 'Prendi il topazio,', 'o tutti sapranno', 'del naufragio.'], t: 'Nella tasca del capitano Celeste trovi un biglietto. «Non volevo rubare», mormora. «Qualcuno mi ricatta.»' }] },
    { at: 10, ch: 0, clue: 'Le gemme ritrovate sono copie di vetro.', panels: [
      { who: [3, 4, 0, 1, 5], t: 'Dieci casi, cinque ladri diversi. Tutti raccontano la stessa storia: un biglietto sotto la porta e un segreto da proteggere.' },
      { gem: '#ff9d1c', fake: 1, t: 'Poi guardi meglio il topazio appena recuperato. Sotto la lampada non brilla. È vetro. Qualcuno si tiene gli originali.' }] },
    { at: 15, ch: 1, clue: 'Dai biglietti è stata tagliata via l\'intestazione.', panels: [
      { note: ['Alle 21, in Terrazza.', "Prendi l'ametista,", 'e non farne parola', 'con nessuno.'], cut: 1, t: 'Metti in fila i biglietti. Carta spessa, grafia ordinata e il bordo in alto sempre tagliato via. Perché?' }] },
    { at: 20, ch: 1, clue: 'Il biglietto di Menta non l\'ha visto nessuno.', panels: [
      { who: [4, 2, 1, 0, 5], t: 'Ormai hanno rubato tutti e sei, almeno una volta. Chiedi a ognuno di mostrarti il suo biglietto, e quasi tutti lo consegnano.' },
      { who: [3], t: '«Il mio l\'ho bruciato», dice il dottor Menta. «Mi vergognavo.» Poi prende la borsa e torna al suo giro serale di visite.' }] },
    { at: 25, ch: 2, clue: 'Le copie sono opera di una mano molto ferma.', panels: [
      { gem: '#2b62e3', fake: 1, t: 'Un gioielliere esamina le copie. «Perfette», dice. «Servono una buona lente, pazienza e una mano molto ferma.»' },
      { who: [1, 4], t: 'Bruno abbassa la voce: «La signorina Greta porta gioielli finti in scena. Saprà bene dove si fanno.» Greta ride, ma non risponde.' }] },
    { at: 30, ch: 2, clue: 'I biglietti odorano di canfora.', panels: [
      { note: ['Alle 18, in Biblioteca.', 'Prendi il diamante,', 'o addio al posto', 'di maggiordomo.'], cut: 1, t: 'Il biglietto di Bruno ha un odore pungente. Annusi anche gli altri: sanno tutti di canfora.' },
      { who: [0, 2], t: 'Viola guarda Rosa: «In cucina ci sono barattoli di ogni tipo.» Rosa si offende: «Barattoli di spezie, contessa!»' }] },
    { at: 35, ch: 3, clue: 'Su un biglietto resta un timbro che comincia per D.', panels: [
      { note: ['Alle 19, in Terrazza.', 'Prendi lo zaffiro,', 'o parlerò dei debiti.'], cut: 1, stamp: 1, t: 'Questa volta le forbici hanno sbagliato di poco. In alto resta un pezzo di timbro, con una lettera: D.' },
      { who: [0], t: '«D come debiti», sospira la contessa Viola. «Ne ho parecchi. Ma come faceva a saperlo?»' }] },
    { at: 40, ch: 3, clue: 'I segreti sono usciti quando qualcuno stava male.', panels: [
      { who: [4, 5, 0], t: 'A chi avevano confidato i loro segreti? «A nessuno», giura Greta. «Ne ho parlato solo una notte, con la febbre alta.»' },
      { who: [5, 0], t: '«Io mentre mi ricucivano la mano», ricorda Celeste. «Io quando non riuscivo più a dormire», dice Viola. Poi si guardano, in silenzio.' }] },
    { at: 45, ch: 4, clue: 'Presto chi ricatta dovrà rubare da solo.', panels: [
      { who: [3, 2, 0, 1, 4, 5], t: 'Riunisci tutti e mostri le copie. «Chi vi ricatta si tiene le gemme vere. Più obbedite, più diventa ricco.»' },
      { villa: 1, t: 'Promettono di smettere. A qualcuno servirà ancora un po\' di coraggio, ma presto chi scrive i biglietti resterà solo.' }] },
    { at: 50, ch: 4, clue: 'Era Menta, dal primo caso all\'ultimo.', panels: [
      { who: [3], gem: '#2b62e3', t: 'Ore 22, in Cucina. Il dottor Menta ha lo zaffiro in mano e, stavolta, nessun biglietto da incolpare.' },
      { bag: 1, t: 'Nella sua borsa, tra la canfora e i ricettari, ci sono le sei gemme vere. D come dottore.' },
      { who: [4, 5, 0], t: 'I segreti glieli avevano affidati i pazienti: Greta con la febbre, Celeste con la mano ferita, Viola nelle notti insonni.' },
      { who: [3], t: '«Nel primo caso mi sono fatto prendere apposta», ammette. «Chi sospetta di un ladro già scoperto?»' },
      { who: [2, 1], t: 'Dopo l\'ultimo furto di Rosa nessuno ha più obbedito ai biglietti. Così gli ultimi due colpi ha dovuto farli lui.' },
      { who: [3], note: ['Al dottor Menta,', 'per vent\'anni di cure,', 'lascerò le mie gemme.', 'Corallo'], t: 'Il vecchio Corallo gli aveva promesso la collezione e non aveva mai mantenuto la parola. Menta ha deciso di prendersela.' },
      { villa: 1, end: 1, t: 'Le gemme tornano al loro posto e i segreti restano segreti. A Villa Corallo, finalmente, si dorme.' }] },
  ];
  const api = { CHAPTERS, SCENES };
  if (typeof module !== 'undefined') module.exports = api; else root.STORY = api;
})(this);
