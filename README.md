# Sudoku Detective

Un sudoku 6×6 in cui i numeri sono sospettati. Le righe sono le ore, le colonne le stanze di una villa e i riquadri due ore in un'ala. Ognuno rilascia una testimonianza e mente solo il ladro, cioè chi si trovava sul luogo del furto.

- 50 livelli fissi, da sbloccare in ordine: i primi 10 introducono una regola alla volta, poi la difficoltà sale fino al 50
- una storia in cinque capitoli: una scena ogni cinque livelli, indizi nel taccuino e il finale dopo il caso 50 (`story.js`, coerenza con i livelli controllata da `test-story.js`)
- link di sfida (`#livello-7`, `#oggi`), serie di giorni e codice per spostare i progressi
- caso del giorno, casi casuali e caso guidato
- lettura delle testimonianze sulla griglia, ipotesi «E se mentisse…?» e indizi spiegati passo per passo

## Giocare

https://lorenzomurru-prog.github.io/sudoku-detective/

Si installa sul telefono dal browser («Aggiungi alla schermata Home») e poi funziona anche senza connessione.

## Provarlo in locale

Non c'è nulla da compilare. Alla prima apertura serve la connessione per caratteri ed effetti.

```bash
python3 -m http.server 8765
```

Poi apri http://localhost:8765. I progressi restano nel browser.

## File

| File | Contenuto |
|---|---|
| `index.html` | interfaccia, grafica e partita |
| `engine.js` | generatore, risolutore e spiegazioni |
| `levels.js` | i 50 livelli, creati da `build-levels.js` |
| `sw.js`, `manifest.webmanifest`, `icons/` | installazione e uso offline |
| `test*.js` | verifiche: `node test.js`, `node test-explain.js`, `node test-levels.js` |

## Librerie

Caricate da jsDelivr: [canvas-confetti](https://github.com/catdad/canvas-confetti) (ISC), [rough-notation](https://github.com/rough-stuff/rough-notation) (MIT), [ZzFX](https://github.com/KilledByAPixel/ZzFX) (MIT).
