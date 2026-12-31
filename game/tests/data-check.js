/* Controlli sui dati del gioco. Uso: aprire game/index.html in un browser, incollare in console o caricare questo file, poi dataCheck() / engineCheck().
   Restituiscono la lista degli errori (vuota = tutto ok). Nessuna dipendenza. */
(function () {
  const NEW_GL = ['cura', 'rigenera', 'silenzio', 'silenziata'];
  const NEW_ICONS = ['heal', 'regen', 'silence', 'silenced'];

  window.dataCheck = function () {
    const err = [];
    // 1. voci di Glossario nuove complete
    NEW_GL.forEach(k => { const g = GL[k]; if (!g || !g.n || !g.t || !g.ic) err.push('GL.' + k + ' mancante o incompleta'); });
    if (GL.silenzio && GL.silenzio.cat !== 'kw') err.push('GL.silenzio deve essere cat kw');
    if (GL.silenziata && GL.silenziata.cat !== 'st') err.push('GL.silenziata deve essere cat st');
    // 2. icone SVG nuove
    NEW_ICONS.forEach(k => { if (!window.ART_ICONS || !ART_ICONS[k]) err.push('ART_ICONS.' + k + ' mancante'); });
    // 3. nessuna icona ripetuta nel Glossario (risolvo emoji -> chiave SVG)
    const em = window.ART_EMAP || {}, seen = {};
    Object.entries(GL).forEach(([k, v]) => {
      const raw = String(v.ic || '').replace(/<[^>]*>/g, '').replace(/\uFE0F/g, '').trim();
      const res = em[raw] || raw;
      (seen[res] = seen[res] || []).push(k);
    });
    Object.entries(seen).forEach(([ic, ks]) => { if (ks.length > 1) err.push('icona ripetuta nel Glossario: ' + ic + ' in ' + ks.join(', ')); });
    // 3b. nessuna immagine principale condivisa tra carte con nomi diversi (nemici e carte nascoste escluse)
    const byArt = {};
    Object.entries(CARDS).filter(([, d]) => !d.hidden && !d.foe).forEach(([id, d]) => { (byArt[d.art] = byArt[d.art] || []).push(id); });
    Object.entries(byArt).forEach(([art, ids]) => { if (ids.length > 1) err.push('immagine condivisa "' + art + '": ' + ids.join(', ')); });
    Object.entries(CARDS).filter(([, d]) => !d.hidden && !d.foe).forEach(([id, d]) => { const base = String(d.art).split('+')[0]; if (!ART_ICONS[base]) err.push(id + ': SVG inesistente ' + d.art); });
    // 4. pacchetti: 4 id esistenti
    const chk = (name, ids) => { if (!Array.isArray(ids) || ids.length !== 4) err.push(name + ': servono 4 carte'); (ids || []).forEach(id => { if (!CARDS[id]) err.push(name + ': carta inesistente ' + id); }); };
    Object.entries(PACKS).forEach(([r, a]) => a.forEach((p, i) => chk('PACKS.' + r + '[' + i + ']', p.c)));
    FUSIONS.forEach(f => chk('FUSIONS.' + f.id, f.c));
    Object.entries(MASTERY).forEach(([r, p]) => chk('MASTERY.' + r, p.c));
    return err;
  };

  /** Regolamento (Task 6): apre il Regolamento, scorre le schede e verifica che le nuove meccaniche siano spiegate. Richiede la pagina caricata (nessuna partita). */
  window.rulesCheck = function () {
    const err = [];
    const btn = document.querySelector('[data-act="rules"]'); if (!btn) return ['pulsante Regolamento non trovato'];
    btn.click();
    const tabs = [...document.querySelectorAll('.rl-tab')]; let all = '';
    tabs.forEach(t => { t.click(); all += ' ' + (document.getElementById('rulesBody') || {}).textContent; });
    const close = document.getElementById('mclose'); if (close) close.click();
    ['Cura X', 'Rigenera X', 'Silenzio', 'Silenziata'].forEach(w => { if (!all.includes(w)) err.push('Regolamento: manca "' + w + '"'); });
    // ogni parola chiave del Glossario nuova deve comparire anche nel Regolamento con lo stesso nome
    return err;
  };

  /** Magie con Eco al posto di "pesca 1 carta" (nessun doppio pescaggio nelle varianti folli, Eco conservato in fusioni e impianti). */
  window.spellEcoCheck = function () {
    const err = [], saved = G, savedDraw = window.draw, IDS = ['sapere', 'banchetto', 'scettro', 'rogo', 'dono', 'sigillolab'];
    let drawn = 0; window.draw = (side, n) => { drawn += n; };
    const fresh = () => { G = { p: { board: [], hp: 50, fol: 0, aza: 0, mana: 0, reserve: 0, hand: [], runes: [], deck: [], discard: [], therm: {} }, e: { board: [], hp: 90, maxHp: 90, fol: 0 }, phase: 'player', over: false, log: [], portal: null }; };
    try {
      IDS.forEach(id => {
        const d0 = CARDS[id];
        if (d0.eco !== 1) err.push(id + ': atteso eco 1, trovato ' + d0.eco);
        if (!/\bEco\b/.test(d0.txt) || /[Pp]esca 1 carta/.test(d0.txt)) err.push(id + ': testo deve dire Eco e non "pesca 1 carta": ' + d0.txt);
        [0, 55, 70, 85].forEach(fol => {
          let maxFx = 0, eco = null;
          for (let i = 0; i < 30; i++) {
            fresh(); const foe = Object.assign(mk({ id: 'idolo' }), { posture: 'atk', dmg: 0 }); G.e.board = [foe];
            G.p.board = [Object.assign(mk({ id: 'idolo' }), { posture: 'atk', dmg: 0 })];
            const d = eff(mk({ id }), 'p', fol); eco = d.eco || 0; drawn = 0;
            try { d.fx('p', { k: 'c', uid: foe.uid }); } catch (e) { err.push(id + '@' + fol + ': fx ' + e.message); break; }
            maxFx = Math.max(maxFx, drawn);
          }
          if (maxFx > 0 && eco > 0) err.push(id + '@' + fol + ': doppio pescaggio (fx ' + maxFx + ' + eco ' + eco + ')');
          if (maxFx === 0 && eco === 0) err.push(id + '@' + fol + ': nessun pescaggio');
        });
      });
      // fusione magia+magia: Eco si somma, il testo lo dice, fx non pesca
      fresh(); RUN = RUN || null;
      const sp = fuseSpec({ id: 'sapere' }, { id: 'scettro' }, 'ss'); const f = buildFused('fz_t1', sp);
      if (f.eco !== 2) err.push('fusione ss sapere+scettro: eco atteso 2, trovato ' + f.eco);
      if (!/\bEco\b/.test(f.txt)) err.push('fusione ss: il testo deve citare Eco: ' + f.txt);
      drawn = 0; fresh(); G.e.board = []; f.fx('p', null); if (drawn) err.push('fusione ss: fx non deve pescare, pesca ' + drawn);
      [1, 2, 3].forEach(l => { const m = f.mx[l]; const e = m.eco || 0; drawn = 0; fresh(); try { m.fx('p', null); } catch (x) { } if (drawn > 0 && e > 0) err.push('fusione ss variante ' + l + ': doppio pescaggio'); });
      // impianto magia su creatura: la creatura conserva l'Eco della magia
      const sp2 = fuseSpec({ id: 'scriba' }, { id: 'rogo' }, 'imp'); const im = buildFused('fz_t2', sp2);
      if (im.eco !== 1) err.push('impianto scriba+rogo: eco atteso 1, trovato ' + im.eco);
      if (/Evocazione: [^.]*\bEco\b/.test(im.txt)) err.push('impianto: testo con Eco dentro l\'Evocazione: ' + im.txt);
      delete CARDS.fz_t1; delete CARDS.fz_t2;
    } catch (e) { err.push('eccezione: ' + e.message); }
    window.draw = savedDraw; G = saved;
    return err;
  };

  /** Parole chiave sempre in grassetto; "Cura" sempre maiuscola e sempre con il bersaglio esplicito (chi viene curato). */
  window.keywordStyleCheck = function () {
    const err = [];
    // 1) grassetto: ogni parola chiave nuova va in <b class="kw">
    const sample = 'Cura 3 PV al tuo eroe. Rigenera 2. Silenzio a una creatura. Silenziata. Eco. Sanguisuga.';
    const out = boldKw(sample);
    ['Cura', 'Rigenera', 'Silenzio', 'Silenziata', 'Eco', 'Sanguisuga'].forEach(k => { if (!out.includes('<b class="kw">' + k + '</b>')) err.push('grassetto mancante: ' + k); });
    // 2) il legend riconosce tutte le forme di Cura (numero fisso, intervallo "da A a B", completa)
    ['Cura 4 PV a una tua creatura.', 'Cura da 3 a 5 PV al tuo eroe.', 'Cura completamente le tue creature.'].forEach(t => {
      if (!kwLegendKeys({ txt: t }).includes('cura')) err.push('legenda Cura non riconosce: ' + t);
    });
    if (kwLegendKeys({ txt: 'Sanguisuga: Cura il tuo eroe pari ai danni che infligge.', drain: true }).includes('cura')) err.push('Sanguisuga non deve aggiungere la voce Cura alla legenda');
    // 3) scansione del sorgente (stringhe di gioco): minuscolo, senza bersaglio, vecchie forme
    const x = new XMLHttpRequest(); x.open('GET', '/index.html?' + Date.now(), false); x.send(); const src = x.responseText.replace(/\$\{[^}]*\}/g, '0');
    const scan = (re, msg) => { let m, seen = new Set(); const r = new RegExp(re.source, 'g'); while ((m = r.exec(src))) { const ln = src.slice(0, m.index).split('\n').length; const k = ln + ':' + m[0]; if (!seen.has(k)) { seen.add(k); err.push(msg + ' (riga ' + ln + '): «' + src.slice(Math.max(0, m.index - 25), m.index + m[0].length + 45).replace(/\s+/g, ' ') + '»'); } } };
    scan(/\bcur[ai] (?:\d|da \d|completa|i tuoi|il tuo)/, 'cura in minuscolo');
    scan(/\b[Cc]uri\b/, 'forma "curi" (usa Cura + bersaglio)');
    scan(/\bCura (?:da \d+ a \d+|\d+(?:–\d+)?) PV(?! (?:al tuo eroe|a una tua|alla tua|a tutte le tue|a ogni tua|alle tue|a questa creatura|a se stess))/, 'Cura senza bersaglio esplicito');
    return err;
  };

  /** Controlli sui pacchetti ricostruiti (Task 5): cura/Silenzio presenti dove previsto, testi coerenti, Rune compatibili. */
  window.packsCheck = function () {
    const err = [], isHeal = d => d.heal || d.regen || d.vigil || (d.ur || []).includes('healmine3') || /\bCura \d|Rigenera \d/.test(d.txt || '');
    const NEW = ['linfa', 'radice', 'guaritrice', 'cuoco', 'vegliaprof', 'rabbiaferita', 'cavaliere', 'medico', 'sicarioop', 'tacita', 'sigillolab', 'muto', 'nonparola'];
    ['lussuria', 'gola', 'accidia'].forEach(r => { if (!PACKS[r].some(p => p.c.some(id => isHeal(CARDS[id])))) err.push('PACKS.' + r + ': nessun pacchetto con cura'); });
    ['invidia', 'accidia', 'avarizia'].forEach(r => { if (!PACKS[r].some(p => p.c.some(id => CARDS[id].silence))) err.push('PACKS.' + r + ': nessun pacchetto con Silenzio'); });
    Object.entries(PACKS).forEach(([r, a]) => a.forEach((p, i) => {
      const cnt = {}; p.c.forEach(id => { cnt[id] = (cnt[id] || 0) + 1; if (cnt[id] > 2) err.push(`PACKS.${r}[${i}]: ${id} più di 2 volte`); });
      p.c.forEach(id => {
        const rs = CARDS[id].runes || []; if (rs.some(x => x !== r)) err.push(`PACKS.${r}[${i}]: ${id} richiede Rune diverse da ${r}`);
        if (NEW.includes(id) && !p.s.includes(CARDS[id].n.split(' ')[0])) err.push(`PACKS.${r}[${i}] "${p.n}": il testo non cita ${CARDS[id].n}`);
      });
    }));
    return err;
  };

  /** Controlli sul motore con uno stato di gioco finto. Ripristina G alla fine. */
  window.engineCheck = function () {
    const err = [], saved = G;
    try {
      G = { p: { board: [], hp: 50, fol: 0, aza: 0, mana: 0, hand: [], runes: [] }, e: { board: [], hp: 10, fol: 0 }, phase: 'enemy', over: false, log: [] };
      const mkc = (id, o) => Object.assign(mk({ id }), { posture: 'atk', dmg: 0 }, o || {});
      // Cura: porta il danno a 0 ma mai oltre il massimo, nessun log se non c'è nulla da curare
      const a = mkc('golem', { dmg: 3 }); G.p.board = [a];
      healCreature(a.uid, 5, 't'); if (a.dmg !== 0) err.push('healCreature: dmg atteso 0, trovato ' + a.dmg);
      const n0 = G.log.length; healCreature(a.uid, 5, 't'); if (G.log.length !== n0) err.push('healCreature: nessun log a vita piena');
      a.dmg = 3; healCreature(a.uid, 2, 't'); if (a.dmg !== 1) err.push('healCreature: cura parziale attesa dmg 1, trovato ' + a.dmg);
      // Silenzio: toglie keyword, Ultimo Respiro, bonus; il danno resta
      const b = mkc('redivora', { shield: true, buff: 2, dmg: 2 }); G.p.board.push(b);
      if (eff(b, 'p').glyph !== 'egida') err.push('precondizione: redivora ha Egida');
      silenceCreature(b.uid, 't');
      if (eff(b, 'p').glyph) err.push('silenzio: glyph deve sparire');
      if (b.shield) err.push('silenzio: shield deve essere false');
      if (b.dmg !== 2) err.push('silenzio: dmg deve restare 2');
      if (atk(b, 'p') !== CARDS.redivora.atk) err.push('silenzio: atk senza buff atteso ' + CARDS.redivora.atk + ', trovato ' + atk(b, 'p'));
      const ks = kwKeys(eff(b, 'p'), b, 'p');
      if (!ks.includes('silenziata')) err.push('silenzio: kwKeys deve contenere silenziata');
      if (ks.includes('egida') || ks.includes('evoc')) err.push('silenzio: kwKeys non deve mostrare Egida/Evocazione');
      const g = mkc('golem', { dmg: 0 }); G.p.board.push(g);
      if (!(eff(g, 'p').ur || []).length) err.push('precondizione: golem ha Ultimo Respiro');
      silenceCreature(g.uid, 't'); if ((eff(g, 'p').ur || []).length) err.push('silenzio: Ultimo Respiro deve sparire');
      // Rigenera: a inizio turno cura
      CARDS.__regen = { n: 'Test', t: 'c', cost: 1, atk: 1, hp: 4, regen: 2, art: 'quill', txt: '' };
      const r = mkc('__regen', { dmg: 3 }); G.p.board.push(r);
      regenTick('p'); if (r.dmg !== 1) err.push('regenTick: atteso dmg 1, trovato ' + r.dmg);
      silenceCreature(r.uid, 't'); regenTick('p'); if (r.dmg !== 1) err.push('regenTick: creatura silenziata non rigenera');
      delete CARDS.__regen;
    } catch (e) { err.push('eccezione: ' + e.message); }
    G = saved;
    return err;
  };

  /** Controlli su carte Silenzio e ribilanciamento (Task 4). */
  window.silenceCardsCheck = function () {
    const err = [], saved = G, savedDraw = window.draw;
    try {
      G = { p: { board: [], hp: 50, fol: 0, aza: 0, mana: 0, hand: [], runes: [], deck: [], discard: [] }, e: { board: [], hp: 10, fol: 0 }, phase: 'enemy', over: false, log: [] };
      const mkc = (id, o) => Object.assign(mk({ id }), { posture: 'atk', dmg: 0 }, o || {});
      // copertura per Runa
      const sil = Object.entries(CARDS).filter(([, d]) => d.silence);
      ['invidia', 'accidia', 'avarizia'].forEach(r => { if (!sil.some(([, d]) => (d.runes || []).includes(r))) err.push('nessuna carta Silenzio per ' + r); });
      sil.forEach(([id, d]) => { if (d.t === 's' && d.tg !== 'enemyCreature') err.push(id + ': incantesimo Silenzio deve avere tg enemyCreature'); });
      let drawn = 0; window.draw = () => { drawn++; };
      // Parola Tacita: silenzia + 1 danno
      const f1 = mkc('golem'); G.e.board = [f1]; CARDS.tacita.fx('p', { k: 'c', uid: f1.uid });
      if (!f1.silenced || f1.dmg !== 1 || (eff(f1, 'e').ur || []).length) err.push('tacita: silenziata, dmg 1, niente Ultimo Respiro');
      // Sigillo del Labirinto: pesca solo se il bersaglio aveva Ultimo Respiro
      const f2 = mkc('golem'), f3 = mkc('scriba'); G.e.board = [f2, f3];
      CARDS.sigillolab.fx('p', { k: 'c', uid: f3.uid }); if (drawn || !f3.silenced) err.push('sigillolab: silenzia e la pescata è affidata a Eco (fx non pesca)');
      if (CARDS.sigillolab.eco !== 1) err.push('sigillolab: atteso eco 1');
      CARDS.sigillolab.fx('p', { k: 'c', uid: f2.uid }); if (drawn || !f2.silenced) err.push('sigillolab: fx non deve pescare');
      // Muto: silenzia la più forte
      const w = mkc('scriba'), s2 = mkc('idolo'); G.e.board = [w, s2]; CARDS.muto.on('p', mkc('muto'));
      if (!s2.silenced || w.silenced) err.push('muto: deve silenziare solo la più forte');
      // Non-Parola: silenzia le ferite
      const a = mkc('idolo', { dmg: 1 }), b = mkc('idolo'); G.e.board = [a, b]; CARDS.nonparola.on('p', mkc('nonparola'));
      if (!a.silenced || b.silenced) err.push('nonparola: silenzia solo le nemiche ferite');
      // ribilanciamento: statistiche/costo (Sangue = 2 Mana, Scarto = 1, multi-Runa +2 di margine)
      Object.entries(CARDS).filter(([, d]) => d.t === 'c' && !d.hidden && !d.foe).forEach(([id, d]) => {
        const lim = 2 * (d.cost + 2 * (d.blood || 0) + (d.disc || 0)) + 3 + ((d.runes || []).length > 1 ? 2 : 0);
        if (d.atk + d.hp > lim) err.push(id + ': ' + d.atk + '/' + d.hp + ' supera il limite ' + lim);
      });
      const want = { archdorm: [4, 6], redivora: [6, 6], mercante: [4, 3], cartografo: [3, 3], impostore: [3, 2], festa: [3, 5] };
      Object.entries(want).forEach(([id, [at, hp]]) => { const d = CARDS[id]; if (d.atk !== at || d.hp !== hp) err.push(id + ': atteso ' + at + '/' + hp + ', trovato ' + d.atk + '/' + d.hp); });
    } catch (e) { err.push('eccezione: ' + e.message); }
    window.draw = savedDraw; G = saved;
    return err;
  };

  /** Controlli su cura delle carte e effetti particolari (Task 3). */
  window.healCardsCheck = function () {
    const err = [], saved = G, savedDraw = window.draw;
    try {
      G = { p: { board: [], hp: 50, fol: 0, aza: 0, mana: 0, hand: [], runes: [], deck: [], discard: [] }, e: { board: [], hp: 10, fol: 0 }, phase: 'enemy', over: false, log: [] };
      const mkc = (id, o) => Object.assign(mk({ id }), { posture: 'atk', dmg: 0 }, o || {});
      // Fioritura: cura una quantità fissa, non azzera
      const big = mkc('idolo', { dmg: 6 }); G.p.board = [big];
      CARDS.fioritura.fx(); if (big.dmg !== 3) err.push('fioritura: con dmg 6 attesa cura 3 (dmg 3), trovato ' + big.dmg);
      // abbastanza carte di cura
      const healers = Object.keys(CARDS).filter(id => { const d = CARDS[id]; return d.heal || d.regen || d.vigil || (d.ur || []).includes('healmine3') || /\bCura \d|Rigenera \d/.test(d.txt || ''); });
      if (healers.length < 6) err.push('servono almeno 6 carte di cura, trovate ' + healers.length + ': ' + healers.join(','));
      // Guaritrice: cura la creatura più ferita
      const w = mkc('idolo', { dmg: 3 }), g1 = mkc('guaritrice'); G.p.board = [w, g1];
      CARDS.guaritrice.on('p', g1); if (w.dmg !== 0) err.push('guaritrice: attesa cura 3 sulla più ferita, dmg ' + w.dmg);
      // Linfa: cura 4 a una creatura
      const l = mkc('idolo', { dmg: 5 }); G.p.board = [l]; CARDS.linfa.fx('p', { k: 'c', uid: l.uid }); if (l.dmg !== 1) err.push('linfa: attesa cura 4 (dmg 1), trovato ' + l.dmg);
      // Cuoco: Ultimo Respiro cura le creature alleate
      const k1 = mkc('idolo', { dmg: 4 }); G.p.board = [k1]; URES.healmine3.fx('p'); if (k1.dmg !== 1) err.push('healmine3: atteso dmg 1, trovato ' + k1.dmg);
      // Veglia: cura 2 alle creature paralizzate
      const v = mkc('vegliaprof'), pz = mkc('idolo', { dmg: 3, par: 1, stunned: true }), ok = mkc('idolo', { dmg: 3 }); G.p.board = [v, pz, ok];
      regenTick('p'); if (pz.dmg !== 1 || ok.dmg !== 3) err.push('veglia: paralizzata dmg 1 e sana dmg 3, trovati ' + pz.dmg + '/' + ok.dmg);
      // Rabbia Ferita / Cavaliere Immacolato
      const rf = mkc('rabbiaferita'); G.p.board = [rf]; const a0 = atk(rf, 'p'); rf.dmg = 1; if (atk(rf, 'p') !== a0 + 2) err.push('rabbia: da ferita +2 ATK, ' + a0 + '->' + atk(rf, 'p'));
      const ci = mkc('cavaliere'); G.p.board = [ci]; const c0 = atk(ci, 'p'); ci.dmg = 1; if (atk(ci, 'p') !== c0 - 2) err.push('cavaliere: ferito perde il bonus +2, ' + c0 + '->' + atk(ci, 'p'));
      // Medico: pesca solo se c'è una creatura ferita
      let drawn = 0; window.draw = () => { drawn++; };
      const md = mkc('medico'), wd = mkc('idolo', { dmg: 1 }); G.p.board = [md]; CARDS.medico.on('p', md); if (drawn) err.push('medico: nessuna creatura ferita, non deve pescare');
      G.p.board = [md, wd]; CARDS.medico.on('p', md); if (drawn !== 1) err.push('medico: con una ferita deve pescare 1, pescate ' + drawn);
      // Sicario Opportunista: 3 danni a una creatura nemica già ferita
      const foeW = mkc('idolo', { dmg: 1 }), foeH = mkc('idolo', { dmg: 0 }); G.e.board = [foeH, foeW]; G.p.board = [];
      const sic = mkc('sicarioop'); CARDS.sicarioop.on('p', sic);
      if (foeW.dmg !== 4 || foeH.dmg !== 0) err.push('sicarioop: colpisce solo la ferita (dmg 4/0), trovato ' + foeW.dmg + '/' + foeH.dmg);
    } catch (e) { err.push('eccezione: ' + e.message); }
    window.draw = savedDraw; G = saved;
    return err;
  };
})();
