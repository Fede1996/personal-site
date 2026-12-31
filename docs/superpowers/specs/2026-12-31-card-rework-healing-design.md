# Rework carte: cura sulle creature, bilanciamento, pacchetti e Regolamento

Gioco: `game/index.html` (The Last Scribble). Bozza da rivedere prima di toccare il codice.

## Intento
Ora che lo stato "ferita / vita piena" è visibile sulle creature in campo, la cura deve diventare una scelta di gioco.
Oggi quasi tutta la cura riguarda l'eroe; le creature si curano solo con Fioritura (azzera il danno).
Si vuole anche rivedere il bilanciamento degli effetti e aggiungere qualche effetto particolare.

## Obiettivi
- Cura delle creature: nuove parole chiave **Cura X** (una creatura) e **Rigenera X** (a inizio turno).
- Cura mai oltre il massimo. Fioritura non azzera più tutto: cura una quantità fissa.
- Circa 2 effetti particolari per Runa (es. bonus alle creature a vita piena, "cura chi ha subito danno").
- Ritocco dei valori fuori scala (stat/costo), usando il costo in Follia come leva.
- Pacchetti (3 per Runa, 21 Fusioni, 7 Maestrie) ricostruiti con le nuove carte.
- Regolamento aggiornato in blocco alla fine.
- Verifica su Chrome, Firefox, Safari/WebKit, Edge, desktop e cellulare (portrait e landscape).

### Aggiunta richiesta dopo la bozza: meccanica "Silenzio"
- Nuova parola chiave **Silenzio** (come in Hearthstone): su una creatura rimuove tutte le parole chiave (Egida, Impeto, Sanguisuga...), Ultimo Respiro, effetti di Evocazione/turno e i bonus permanenti di ATK/PV, e la rende immune a nuovi effetti della carta stessa. Il danno subito resta.
- Compare nel **Glossario** e nel **Regolamento**.
- Le carte vengono ribilanciate *con* Silenzio in gioco: le creature con effetti forti (Ultimo Respiro, Egida, Sanguisuga, buff) diventano una minaccia che si può spegnere; assegno Silenzio soprattutto a Invidia (controllo), Accidia (sonno) e in piccola parte ad Avarizia; costo/valore calibrati perché non renda inutili le carte a effetto.
- Uno stato visivo "Silenziata" sulla creatura (icona + colore spento) in coerenza con barra vita e gemme.

### Grafica (SVG)
- Nuove icone SVG per **Cura**, **Rigenera** e **Silenzio**, nello stile delle icone del Glossario esistenti, usate nel Glossario, nei chip delle parole chiave sulle creature e nelle carte.

## Non obiettivi
- Nessuno stravolgimento del sistema Rune/Follia/Aza né delle 4 carte base.
- Nessun cambio di id delle carte: pacchetti, salvataggi (`SAVE_V`) e varianti folli li usano.

## Vincoli
- File unico (~450 KB): le modifiche restano in `index.html`.
- Ogni carta ha 3 varianti "folli" (livelli 1-3): un cambio di effetto va replicato lì.
- I salvataggi esistenti non devono rompersi: se cambia la forma dei dati, alzare `SAVE_V` con migrazione.

## Approcci considerati
1. **Ritocco mirato (scelto):** nuove keyword di cura + ritocco dei valori peggiori + ~14 carte nuove/modificate. Basso rischio per salvataggi e pacchetti.
2. Rifacimento completo di tutte le ~90 carte: massimo controllo ma rompe pacchetti, varianti folli e bilanciamento già testato.
3. Solo cura, nessun bilanciamento: più veloce, ma ignora la richiesta.

## Scelte mie (da correggere)
- Dato che non è stato indicato cosa sembra sbilanciato, parto da euristica stat/costo (es. Fauci 5/5 per 2 Mana, Divoratore 5/3 per 1) e lo segnalo nel riepilogo finale come elenco prima/dopo.
- Gola cura sacrificando una creatura; Lussuria è la Runa della cura; Accidia può curare creature paralizzate; le altre Rune ricevono al massimo una carta di cura.
- Nuovo stato visivo "Rigenera" (icona) sulle creature, coerente con barra e gemma già fatte.

## Verifica cross-browser
Controllo di: barra vita, gemma verde/rossa/dorata, crepe, badge "/max", nuove icone; layout cellulare (carte 98px, tooltip non disponibili al tocco), prefers-reduced-motion, `@media (pointer:coarse)`.
Browser: Chromium (Chrome/Edge) e WebKit/Firefox dove disponibili; emulazione mobile con il browser integrato. Safari reale non è testabile qui: lo dico nel riepilogo.

## Lasciato al realizzatore
Valori numerici esatti di ogni carta, testi italiani, scelta delle carte nuove per pacchetto.
