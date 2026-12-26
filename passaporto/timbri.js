/* Passaporto a timbri: interfaccia.
   Niente viene salvato né inviato: nome, scelte e motivi stanno solo in questa
   pagina e il PDF si crea sul dispositivo (vedi timbri-pdf.js). */
(function () {
    'use strict';
    var D = window.TIMBRI_DATI;
    if (!D) return;

    var $ = function (id) { return document.getElementById(id); };
    var campoNome = $('nome'), campoSopr = $('soprannome');
    var picker = $('planet-picker'), form = $('passport-form');
    var btn = $('genera-pdf'), hint = $('generate-hint');
    var pvIdent = $('preview-identity'), pvCount = $('preview-count'), pvList = $('preview-list');
    var scelte = {}; // id luna -> id motivo

    if (form) form.addEventListener('submit', function (e) { e.preventDefault(); });

    function el(tag, cls, testo) {
        var e = document.createElement(tag);
        if (cls) e.className = cls;
        if (testo != null) e.textContent = testo;
        return e;
    }

    /* ---- forme dei simboli in SVG ---- */
    var NS = 'http://www.w3.org/2000/svg';
    function disegna(svg, forme, cx, cy, k, spessore) {
        function pt(p) { return (cx + p[0] * k).toFixed(2) + ',' + (cy + p[1] * k).toFixed(2); }
        (forme || []).forEach(function (f) {
            var e;
            if (f[0] === 'c') {
                e = document.createElementNS(NS, 'circle');
                e.setAttribute('cx', cx + f[1] * k); e.setAttribute('cy', cy + f[2] * k); e.setAttribute('r', f[3] * k);
                e.setAttribute('fill', 'none');
            } else if (f[0] === 'l') {
                e = document.createElementNS(NS, 'line');
                e.setAttribute('x1', cx + f[1] * k); e.setAttribute('y1', cy + f[2] * k);
                e.setAttribute('x2', cx + f[3] * k); e.setAttribute('y2', cy + f[4] * k);
            } else {
                e = document.createElementNS(NS, 'polyline');
                e.setAttribute('points', f[1].map(pt).join(' '));
                e.setAttribute('fill', f[0] === 'f' ? 'currentColor' : 'none');
            }
            e.setAttribute('stroke', 'currentColor'); e.setAttribute('stroke-width', spessore);
            e.setAttribute('stroke-linecap', 'round'); e.setAttribute('stroke-linejoin', 'round');
            svg.appendChild(e);
        });
    }
    function simboloMotivo(id) {
        var svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('class', 'timbro-simbolo'); svg.setAttribute('aria-hidden', 'true');
        disegna(svg, window.TIMBRI_GLIFI && window.TIMBRI_GLIFI.motivi[id], 12, 12, 9, 1.8);
        return svg;
    }

    /* ---- timbro in SVG (anteprima) ---- */
    function timbroSvg(p, n) {
        var ns = 'http://www.w3.org/2000/svg';
        var svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('viewBox', '0 0 120 120');
        svg.setAttribute('class', 'timbro-svg');
        svg.setAttribute('role', 'img');
        svg.setAttribute('aria-label', 'Timbro di ' + p.nome + ': ' + n + (n === 1 ? ' luna' : ' lune'));
        svg.style.color = p.hex;
        function c(r, w, dash) {
            var e = document.createElementNS(ns, 'circle');
            e.setAttribute('cx', 60); e.setAttribute('cy', 60); e.setAttribute('r', r);
            e.setAttribute('fill', 'none'); e.setAttribute('stroke', 'currentColor');
            e.setAttribute('stroke-width', w);
            if (dash) e.setAttribute('stroke-dasharray', dash);
            svg.appendChild(e);
        }
        function t(y, s, size, w) {
            var e = document.createElementNS(ns, 'text');
            e.setAttribute('x', 60); e.setAttribute('y', y); e.setAttribute('text-anchor', 'middle');
            e.setAttribute('font-size', size); e.setAttribute('font-weight', w);
            e.setAttribute('fill', 'currentColor'); e.setAttribute('font-family', 'Arial, Helvetica, sans-serif');
            e.textContent = s; svg.appendChild(e);
        }
        c(56, 4); c(48, 1.5); c(41, 1, '3 3');
        disegna(svg, window.TIMBRI_GLIFI && window.TIMBRI_GLIFI.pianeti[p.id], 60, 36, 11, 3);
        t(66, p.nome.toUpperCase(), p.nome.length >= 8 ? 11 : (p.nome.length === 7 ? 12.5 : 18), 800);
        t(84, n + (n === 1 ? ' luna' : ' lune'), 9, 600);
        return svg;
    }

    /* ---- pannelli dei pianeti ---- */
    function costruisciPicker() {
        picker.textContent = '';
        D.pianeti.forEach(function (p) {
            var det = el('details', 'timbri-pianeta');
            det.style.setProperty('--ink-p', p.hex);
            var sum = el('summary');
            sum.appendChild(el('span', 'timbri-tema', p.tema));
            sum.appendChild(el('span', 'timbri-nome', p.nome));
            var conta = el('span', 'timbri-conta', '0 lune');
            conta.setAttribute('data-conta', p.id);
            sum.appendChild(conta);
            det.appendChild(sum);
            var ul = el('ul', 'timbri-lune');
            p.lune.forEach(function (l) {
                var li = el('li', 'timbri-luna');
                var lab = el('label', 'timbri-check');
                var cb = document.createElement('input');
                cb.type = 'checkbox'; cb.setAttribute('data-luna', l.id);
                lab.appendChild(cb); lab.appendChild(el('span', null, l.nome));
                var m = el('label', 'timbri-motivo');
                m.hidden = true;
                m.appendChild(el('span', 'sr-only', 'Perché hai scelto ' + l.nome));
                var sel = document.createElement('select');
                sel.setAttribute('data-motivo', l.id);
                D.motivi.forEach(function (mo) {
                    var o = document.createElement('option'); o.value = mo.id; o.textContent = mo.testo;
                    if (mo.id === 'capire') o.selected = true;
                    sel.appendChild(o);
                });
                m.appendChild(sel);
                li.appendChild(lab); li.appendChild(m);
                ul.appendChild(li);
                cb.addEventListener('change', function () {
                    if (cb.checked) scelte[l.id] = sel.value; else delete scelte[l.id];
                    m.hidden = !cb.checked;
                    aggiorna();
                });
                sel.addEventListener('change', function () { if (cb.checked) scelte[l.id] = sel.value; aggiorna(); });
            });
            det.appendChild(ul);
            picker.appendChild(det);
        });
    }

    function nomiMotivo(id) {
        for (var i = 0; i < D.motivi.length; i++) if (D.motivi[i].id === id) return D.motivi[i].testo;
        return '';
    }
    function stato() {
        var out = [];
        D.pianeti.forEach(function (p) {
            var ls = p.lune.filter(function (l) { return scelte[l.id]; })
                .map(function (l) { return { id: l.id, nome: l.nome, motivoId: scelte[l.id], motivo: nomiMotivo(scelte[l.id]) }; });
            if (ls.length) out.push({ id: p.id, nome: p.nome, tema: p.tema, rgb: p.rgb, hex: p.hex, lune: ls });
        });
        return { nome: campoNome.value.trim(), soprannome: campoSopr.value.trim(), pianeti: out };
    }

    function aggiorna() {
        var s = stato();
        var tot = s.pianeti.reduce(function (a, p) { return a + p.lune.length; }, 0);
        D.pianeti.forEach(function (p) {
            var n = p.lune.filter(function (l) { return scelte[l.id]; }).length;
            var c = picker.querySelector('[data-conta="' + p.id + '"]');
            if (c) c.textContent = n + (n === 1 ? ' luna' : ' lune');
        });
        pvIdent.textContent = s.nome
            ? s.nome + (s.soprannome ? ' · ' + s.soprannome : '')
            : 'Il tuo nome comparirà qui.';
        pvCount.textContent = tot
            ? tot + (tot === 1 ? ' luna scelta' : ' lune scelte') + ' su ' + s.pianeti.length + (s.pianeti.length === 1 ? ' pianeta' : ' pianeti') + '.'
            : 'Nessuna luna selezionata: apri un pianeta e scegli quelle che vuoi esplorare.';
        pvList.textContent = '';
        s.pianeti.forEach(function (p) {
            var li = el('li', 'timbro-item');
            li.appendChild(timbroSvg(p, p.lune.length));
            var ul = el('ul', 'timbro-lune');
            p.lune.forEach(function (l) {
                var x = el('li'); x.appendChild(simboloMotivo(l.motivoId)); x.appendChild(el('strong', null, l.nome)); x.appendChild(el('span', null, ' · ' + l.motivo));
                ul.appendChild(x);
            });
            li.appendChild(ul);
            pvList.appendChild(li);
        });
        var pronto = !!s.nome && tot > 0;
        btn.disabled = !pronto;
        hint.textContent = pronto
            ? 'Pronto: ' + (formato() === 'storie' ? 'le storie si creano' : 'il PDF si crea') + ' sul tuo dispositivo, senza salvare niente.'
            : (!s.nome && !tot ? 'Inserisci il nome e scegli almeno una luna per abilitare il download.'
                : (!s.nome ? 'Inserisci il tuo nome per abilitare il download.' : 'Scegli almeno una luna per abilitare il download.'));
    }

    /* ---- generazione del PDF ---- */
    var avv = $('avanzamento'), fill = $('avanzamento-fill'), testoAv = $('avanzamento-testo');
    function progresso(p, msg) {
        if (fill) fill.style.width = Math.round(p * 100) + '%';
        if (testoAv) testoAv.textContent = msg;
    }
    var formati = document.querySelectorAll('input[name="formato"]');
    function formato() { var r = document.querySelector('input[name="formato"]:checked'); return r ? r.value : 'pdf'; }
    function etichettaBottone() { btn.textContent = formato() === 'storie' ? 'Crea le storie' : 'Genera il PDF'; }
    Array.prototype.forEach.call(formati, function (r) { r.addEventListener('change', etichettaBottone); });

    /* ---- storie Instagram ---- */
    var risStorie = $('storie-risultato'), grigliaStorie = $('storie-griglia');
    var btnZip = $('storie-zip'), btnCondividi = $('storie-condividi');
    var storieCorrenti = [], nomeZip = 'storie-passaporto';
    function liberaStorie() {
        Array.prototype.forEach.call(grigliaStorie.querySelectorAll('img'), function (i) { URL.revokeObjectURL(i.src); });
        grigliaStorie.textContent = ''; storieCorrenti = []; risStorie.hidden = true;
    }
    function scarica(blob, nome) {
        var url = URL.createObjectURL(blob), a = document.createElement('a');
        a.href = url; a.download = nome; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    }
    function mostraStorie(storie) {
        liberaStorie(); storieCorrenti = storie;
        storie.forEach(function (st, i) {
            var li = el('li', 'storia-item');
            var img = document.createElement('img');
            img.src = URL.createObjectURL(st.blob); img.alt = 'Storia ' + (i + 1) + ' di ' + storie.length;
            img.width = 270; img.height = 480; img.loading = 'lazy';
            var b = el('button', 'storia-scarica', 'Scarica'); b.type = 'button';
            b.addEventListener('click', function () { scarica(st.blob, st.nome); });
            li.appendChild(img); li.appendChild(b); grigliaStorie.appendChild(li);
        });
        var files = storie.map(function (st) { return new File([st.blob], st.nome, { type: 'image/png' }); });
        btnCondividi.hidden = !(navigator.canShare && navigator.canShare({ files: files }));
        btnCondividi.onclick = function () { navigator.share({ files: files }).catch(function () {}); };
        risStorie.hidden = false;
        risStorie.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    btnZip.addEventListener('click', function () {
        btnZip.disabled = true;
        window.timbriStorie.zip(storieCorrenti).then(function (z) { scarica(z, nomeZip + '.zip'); })
            .catch(function () {}).then(function () { btnZip.disabled = false; });
    });
    function generaStorie(s) {
        if (!window.timbriStorie) { avv.hidden = false; progresso(0, 'Non riesco a creare le storie: riprova tra un attimo.'); return; }
        btn.disabled = true; avv.hidden = false; liberaStorie(); progresso(0.02, 'Preparo le storie…');
        nomeZip = 'storie-passaporto-' + (s.nome || 'esploratore').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
        window.timbriStorie.genera(s, progresso).then(function (storie) {
            progresso(1, 'Fatto: le storie sono pronte qui sotto.');
            mostraStorie(storie);
            var inv = $('newsletter-invito'); if (inv) inv.hidden = false;
        }).catch(function () {
            progresso(0, 'Qualcosa è andato storto nella creazione delle storie. Riprova.');
        }).then(function () { aggiorna(); });
    }

    btn.addEventListener('click', function () {
        var s = stato();
        if (!s.nome || !s.pianeti.length) return;
        if (formato() === 'storie') { generaStorie(s); return; }
        if (!window.timbriPdf || !window.jspdf) {
            avv.hidden = false;
            progresso(0, 'Non riesco a creare il PDF: la libreria non si è caricata. Controlla la connessione e riprova.');
            return;
        }
        btn.disabled = true; avv.hidden = false; progresso(0.02, 'Preparo il passaporto…');
        window.timbriPdf.genera(s, progresso).then(function () {
            progresso(1, 'Fatto: il passaporto è stato scaricato.');
            var inv = $('newsletter-invito'); if (inv) inv.hidden = false;
        }).catch(function () {
            progresso(0, 'Qualcosa è andato storto nella creazione del PDF. Riprova.');
        }).then(function () { aggiorna(); });
    });

    etichettaBottone();
    [campoNome, campoSopr].forEach(function (c) { c.addEventListener('input', aggiorna); });
    costruisciPicker();
    aggiorna();
})();
