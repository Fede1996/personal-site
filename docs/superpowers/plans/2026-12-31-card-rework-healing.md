# Rework carte: cura, Silenzio, bilanciamento, pacchetti — Piano

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Aggiungere cura delle creature (Cura, Rigenera) e la meccanica Silenzio, ribilanciare le carte, ricostruire i pacchetti, aggiornare Glossario e Regolamento, con icone SVG nuove, verificando su browser desktop e mobile.

**Architecture:** Tutto resta in `game/index.html` (dati carte `CARDS`, motore `hit/kill/heal/startTurn/eff`, glossario `GL`) più le icone in `game/assets/art.js`. Le nuove parole chiave seguono il pattern esistente: voce `GL`, chiave in `kwKeys`/`kwLegendKeys`, icona in `ART_ICONS` mappata da `EMAP` (che converte in automatico le emoji in SVG).

**Tech Stack:** HTML/CSS/JS vanilla a file unico; nessun build, nessun framework di test. Verifica con uno script di controllo dati (`game/tests/data-check.js`, eseguito nella console del browser) e prove nel browser integrato.

**Spec:** `docs/superpowers/specs/2026-12-31-card-rework-healing-design.md`

## Global Constraints

- Gli id delle carte non cambiano (pacchetti, salvataggi e varianti folli li usano); le carte nuove ricevono id nuovi.
- Ogni pacchetto ha esattamente 4 carte; 3 pacchetti per Runa, 21 Fusioni, 7 Maestrie; le 4 carte base (`BASIC`) restano.
- Ogni cambio di effetto di una carta va replicato nelle sue 3 varianti folli (livelli 1-3).
- Se cambia la forma dei dati salvati, alzare `SAVE_V` (ora 4) e migrare.
- Testi del gioco in italiano. Nomi: **Cura X**, **Rigenera X**, **Silenzio**.
- Ogni voce del Glossario ha un'icona SVG propria: nessuna icona ripetuta (controllo automatico in `dataCheck`). Silenzio (parola chiave) e Silenziata (stato) hanno icone diverse.
- Cura mai oltre il massimo effettivo (`eff(c).hp`); il danno è `c.dmg`.
- Silenzio: rimuove parole chiave, Ultimo Respiro, effetti di Evocazione/turno e bonus permanenti (`c.buff`) di una creatura; il danno `c.dmg` resta.
- Verifica su Chromium/Edge/Firefox desktop e emulazione mobile (verticale e orizzontale); Safari reale non testabile qui, da dichiarare.
- Non committare senza richiesta; non usare `git add -A`.

## Review Focus

- Silenzio su una creatura con Egida ancora attiva: l'Egida va persa e non deve più essere mostrata.
- Silenzio su creatura con Ultimo Respiro che poi muore: nessun effetto alla morte.
- Cura su creatura a vita piena o ferita di 1: non supera il massimo, nessun log di "+0".
- Cura/Rigenera su creatura nemica o bersaglio non valido: bersagli ammessi solo sulle proprie creature.
- Salvataggio vecchio (SAVE_V 4) caricato dopo le modifiche: nessun errore, mazzo con id ancora validi.

---

## File Structure

- Modify `game/index.html` — dati carte, motore, glossario, regolamento, CSS stato "silenziata/rigenera".
- Modify `game/assets/art.js` — icone `heal`, `regen`, `silence` e mappatura emoji.
- Create `game/tests/data-check.js` — controlli sui dati (id esistenti, pacchetti da 4, glossario completo).

### Task 1: Icone SVG e voci di Glossario

**Files:**
- Modify: `game/assets/art.js` (oggetto `ICONS`, mappa `EMAP`)
- Modify: `game/index.html` (oggetto `GL`, `kwKeys`, `kwLegendKeys`)
- Create: `game/tests/data-check.js`

**Interfaces:**
- Produces: chiavi `GL.cura`, `GL.rigenera`, `GL.silenzio` (cat `'kw'`) e `GL.silenziata` (cat `'st'`); `window.ART_ICONS.heal|regen|silence`; funzione `window.dataCheck(): string[]` (lista di errori, vuota se ok).

- [ ] **Step 1: Scrivere `dataCheck`** in `game/tests/data-check.js`: per ogni chiave `cura|rigenera|silenzio|silenziata` verifica `GL[k]` con `n`,`t`,`ic`; verifica `ART_ICONS.heal/regen/silence/silenced`; **le icone del Glossario non si ripetono**: risolvere ogni `GL[k].ic` nella chiave SVG di `EMAP` (le emoji senza SVG contano come sé stesse) e fallire se due voci diverse danno la stessa chiave; per ogni pacchetto in `PACKS`, `FUSIONS`, `MASTERY` verifica 4 id presenti in `CARDS`; ogni `EMAP` emoji usata in `GL.*.ic` esiste.
- [ ] **Step 2: Eseguirlo** nella console del browser (`dataCheck()`): atteso fallire sulle 4 voci GL e 3 icone.
- [ ] **Step 3: Disegnare le 4 icone, tutte diverse tra loro e da quelle già presenti** in `ICONS` (viewBox 64, classi colore esistenti `.g .r .y .w .n`, tratto scuro automatico): `heal` = croce verde con foglia (parola chiave Cura), `regen` = freccia circolare verde con gocciolina (Rigenera), `silence` = bocca sigillata da una croce/cucitura, grigio `.m` (parola chiave Silenzio, l'effetto), `silenced` = creatura/pergamena con un cerchio barrato viola `.v` e onde sonore spezzate (stato Silenziata, quello che porta il bersaglio); aggiungere `'💚':'heal','🌱':'regen','🤫':'silence','🔇':'silenced'` in `EMAP`.
- [ ] **Step 4: Aggiungere le 4 voci `GL`** con `ic` = rispettivamente `'💚'` (cura), `'🌱'` (rigenera), `'🤫'` (silenzio, cat `kw`), `'🔇'` (silenziata, cat `st`), e testi: Cura X "Ripristina X PV a una tua creatura (mai oltre il massimo)"; Rigenera X "A inizio del tuo turno la creatura recupera X PV"; Silenzio "Rimuove parole chiave, Ultimo Respiro, effetti di Evocazione/turno e bonus permanenti dalla creatura bersaglio; il danno subito resta"; Silenziata (stato) "Ha perso tutti i suoi effetti".
- [ ] **Step 5: In `kwKeys`/`kwLegendKeys`** aggiungere `d.heal`→`'cura'`, `d.regen`→`'rigenera'`, `d.silence`→`'silenzio'`, `c.silenced`→`'silenziata'`, e le regex `has(/\bCura\b \d/,'cura')`, `has(/\bRigenera\b/,'rigenera')`, `has(/\bSilenzio\b/,'silenzio')`.
- [ ] **Step 6: Rieseguire `dataCheck()`**: atteso lista vuota; aprire il Glossario (tasto G) e controllare che le 4 icone appaiano come SVG.

### Task 2: Motore — Cura, Rigenera, Silenzio

**Files:**
- Modify: `game/index.html` (`eff`, `hpNow`, `kill`, `startTurn`, `heal`, `boardCard`, CSS)

**Interfaces:**
- Produces: `healCreature(uid: string, n: number, src: string): void`, `silenceCreature(uid: string, src: string): void`; flag istanza `c.silenced: boolean`; proprietà carta `heal?: number`, `regen?: number`, `silence?: boolean`.
- Consumes: `findC(uid)`, `eff(c, side)`, `log(msg, side)`, `sfx('heal')`, `S(side)`.

- [ ] **Step 1: Test in console** (da aggiungere a `data-check.js` come `engineCheck()`): con un `G` finto, creatura 4/4 con `dmg=3`: `healCreature(uid,5,'t')` → `dmg===0`; su creatura con `dmg=0` → nessun cambiamento né log; creatura con `glyph:'egida'`, `shield=true`, `ur:['draw1']`, `buff=2` dopo `silenceCreature` → `eff(c).glyph` falsy, `eff(c).ur` vuoto, `atk(c)` senza il buff, `c.shield===false`, `dmg` invariato.
- [ ] **Step 2: Eseguire `engineCheck()`**: atteso fallire (funzioni non definite).
- [ ] **Step 3: Implementare `healCreature` e `silenceCreature`** vicino a `setVuln`; `silenceCreature` imposta `c.silenced=true; c.shield=false; c.buff=0;` e logga. In `eff()`: se `c.silenced` restituire la carta base senza `glyph, drain, twice, kwPar, ur, on, turn, eco, mx` e con `txt:''`. In `kill()`: saltare `ur` se silenziata; nel reset istanza aggiungere `silenced:false`.
- [ ] **Step 4: Rigenera** in `startTurn` (dove già si richiama `d.turn`): se `d.regen` e non silenziata, `healCreature(c.uid, d.regen, d.n)` per le creature del giocatore; per il nemico stessa regola nel suo turno.
- [ ] **Step 5: Grafica**: in `boardCard` aggiungere classe `silenced` (chip dello stato con l'icona `silenced` tramite `kwKeys`→`'silenziata'`, diversa dall'icona della parola chiave Silenzio; ritratto desaturato con CSS `.mn.silenced .win{filter:grayscale(.8)}`) e un'animazione breve verde sulla gemma quando cura (classe `healed` per 600 ms).
- [ ] **Step 6: Rieseguire `engineCheck()`**: atteso nessun errore; provare nel browser una creatura ferita curata (barra e gemma tornano verdi).

### Task 3: Rework cura delle carte esistenti

**Files:** Modify `game/index.html` (`CARDS` Lussuria/Gola/Accidia/neutre, varianti folli).

**Interfaces:** Consumes `healCreature`, proprietà `heal`/`regen`.

- [ ] **Step 1: Aggiungere a `engineCheck`** le asserzioni: `CARDS.fioritura.fx` non azzera più `dmg` (con `dmg=5` e +3 cura resta 2); esistono almeno 6 carte con `heal`, `regen` o testo "Cura"; nessuna carta cura più del 150% del suo costo in Mana (regola di bilancio, vedi tabella nel commento sopra `CARDS`).
- [ ] **Step 2: Fioritura** (`CARDS.fioritura` e le 3 varianti, righe con "guariscono"): cura 3/5/8 a tutte le proprie creature invece di `dmg=0`; testi aggiornati.
- [ ] **Step 3: Nuove carte Lussuria**: `linfa` (incantesimo, costo 1, `tg:'ownCreature'`, Cura 4), `radice` (creatura 1/4 costo 2, Rigenera 2), `guaritrice` (creatura 2/3 costo 3, Evocazione: Cura 3 a una tua creatura). Ognuna con 3 varianti folli (cura più alta ma a sorte, come le carte attuali).
- [ ] **Step 4: Gola**: `festino` (incantesimo costo 2, Costo in Sangue 1: Cura 8 a una creatura e pesca 1). **Accidia**: `sonnoprof` (creatura 2/5 costo 3, Egida, le creature tue paralizzate recuperano 2 PV a inizio turno).
- [ ] **Step 5: Effetti particolari** (2 per Runa, definiti con `fx`/`on`/`turn` esistenti): es. Ira "colpisce di +2 se bersaglio a vita piena", Superbia "+1 ATK finché a vita piena", Avarizia "pesca se cura", Invidia "copia solo se ferita". Ogni effetto in tabella dentro un commento `/* EFFETTI PARTICOLARI */` sopra `CARDS`.
- [ ] **Step 6: Eseguire `engineCheck()` e `dataCheck()`**: attesi vuoti.

### Task 4: Carte Silenzio e ribilanciamento

**Files:** Modify `game/index.html` (`CARDS`, `PACKS`, varianti folli).

**Interfaces:** Consumes `silenceCreature`; Produces carte `muto`, `tacita`, `sigillolab`, `nonparola`.

- [ ] **Step 1: Asserzioni in `engineCheck`**: ogni carta con `silence:true` ha `tg:'enemyCreature'` (o è una creatura con Evocazione che lo applica); esiste almeno una carta Silenzio per Invidia, Accidia e Avarizia; nessuna carta con costo ≤2 e (atk+hp) > 2×costo+3 (limite statistica/costo).
- [ ] **Step 2: Carte Silenzio**: `tacita` (Invidia, incantesimo costo 2, Silenzio + 1 danno), `muto` (Accidia, creatura 3/3 costo 3, Evocazione: Silenzio), `sigillolab` (Avarizia, incantesimo costo 1, Silenzio + pesca 1 se il bersaglio aveva Ultimo Respiro), `nonparola` (Invidia, creatura 4/3 costo 4, Evocazione: Silenzio al più forte).
- [ ] **Step 3: Ribilanciare i valori fuori scala** con la regola dello Step 1: abbassare ATK/HP o alzare costo/Follia; elenco prima/dopo in un commento `/* BILANCIAMENTO 2026-12-31 */`.
- [ ] **Step 4: Eseguire `engineCheck()`**: atteso vuoto.

### Task 5: Pacchetti iniziali

**Files:** Modify `game/index.html` (`PACKS`, `FUSIONS`, `MASTERY`).

- [ ] **Step 1: Estendere `dataCheck`**: ogni pacchetto contiene 4 id esistenti senza duplicati > 2 copie; ogni Runa ha almeno 1 pacchetto con una carta di cura e (Invidia/Accidia/Avarizia) con Silenzio; testo `s` del pacchetto cita le sue carte.
- [ ] **Step 2: Ricostruire** i pacchetti per Runa con le nuove carte (cura per Lussuria/Gola/Accidia, Silenzio per Invidia/Accidia/Avarizia) e ritoccare `s`.
- [ ] **Step 3: Verificare le Fusioni e Maestrie** che citano carte cambiate; aggiornare descrizioni.
- [ ] **Step 4: Eseguire `dataCheck()`**: atteso vuoto; aprire la schermata dei pacchetti e controllare l'anteprima.

### Task 6: Regolamento

**Files:** Modify `game/index.html` (`TABS` del Regolamento, voci su Cura e Silenzio).

- [ ] **Step 1: Aggiungere** nella scheda "Combattimento" una voce **Cura e Rigenera** (spiega gemma verde/rossa, barra, massimo potenziato) e una voce **Silenzio** (cosa rimuove e cosa resta).
- [ ] **Step 2: Aggiornare** "Mazzo e Rune" per i nuovi pacchetti e i valori ribilanciati.
- [ ] **Step 3: Controllare** che ogni parola chiave del Regolamento esista in `GL` (aggiungerlo a `dataCheck`).

### Task 7: Verifica browser e cellulare

**Files:** nessuno (solo prove); eventuali fix CSS in `game/index.html`.

- [ ] **Step 1: Desktop** (Chromium, Firefox, Edge): giocare uno scontro con una creatura ferita, curata, silenziata; controllare barra, gemme (verde, rossa, dorata), icone SVG nel Glossario e sui chip; nessun errore in console.
- [ ] **Step 2: Mobile** con `resize_window` (375×812 e 812×375): le icone non si sovrappongono al badge, la gemma "/max" e le crepe sono leggibili, il Glossario scorre, niente hover necessario (tocco).
- [ ] **Step 3: Accessibilità animazioni**: con `prefers-reduced-motion` le animazioni `hurt` e `healed` sono disattivate (aggiungere regola se manca).
- [ ] **Step 4: Riepilogo** con carte cambiate prima/dopo, browser provati e limiti (Safari reale non provato).
