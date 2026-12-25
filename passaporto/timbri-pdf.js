/* Passaporto a timbri: creazione del PDF con jsPDF, tutto sul dispositivo.
   Formato A5. Copertina, una pagina con timbro per ogni pianeta visitato,
   pagina finale con le domande da portare a un adulto di cui ti fidi.
   Il testo usa solo caratteri supportati dai font standard del PDF. */
(function () {
    'use strict';
    var W = 148, H = 210;
    var VIOLA = [96, 43, 160], CREMA = [247, 231, 212], INK = [33, 21, 51];

    function pausa() { return new Promise(function (r) { setTimeout(r, 40); }); }
    function sfondo(doc) { doc.setFillColor(CREMA[0], CREMA[1], CREMA[2]); doc.rect(0, 0, W, H, 'F'); }
    function colore(doc, c) { doc.setTextColor(c[0], c[1], c[2]); }
    function dataOggi() {
        try { return new Date().toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' }); }
        catch (e) { return ''; }
    }
    function cornice(doc) {
        doc.setDrawColor(VIOLA[0], VIOLA[1], VIOLA[2]);
        doc.setLineWidth(1.2); doc.rect(8, 8, W - 16, H - 16);
        doc.setLineWidth(0.4); doc.rect(11, 11, W - 22, H - 22);
    }
    function timbro(doc, x, y, r, rgb, nome, riga2, idPianeta) {
        doc.setDrawColor(rgb[0], rgb[1], rgb[2]);
        doc.setLineWidth(1.1); doc.circle(x, y, r, 'S');
        doc.setLineWidth(0.35); doc.circle(x, y, r - 2.6, 'S');
        if (doc.setLineDashPattern) { doc.setLineDashPattern([1, 1], 0); }
        doc.circle(x, y, r - 5.2, 'S');
        if (doc.setLineDashPattern) { doc.setLineDashPattern([], 0); }
        doc.setTextColor(rgb[0], rgb[1], rgb[2]);
        doc.setFont('helvetica', 'bold');
        if (idPianeta) glifoPianeta(doc, idPianeta, x, y - r * 0.4, r * 0.2, rgb);
        doc.setFontSize(nome.length > 7 ? 9 : 11); doc.text(nome.toUpperCase(), x, y + r * 0.2, { align: 'center' });
        doc.setFont('helvetica', 'normal'); doc.setFontSize(5.5);
        doc.text(riga2, x, y + r * 0.52, { align: 'center' });
    }
    // Disegna le forme dei simboli (vedi timbri-glifi.js) con le primitive del PDF
    function disegna(doc, forme, cx, cy, k, rgb, spessore) {
        doc.setDrawColor(rgb[0], rgb[1], rgb[2]); doc.setFillColor(rgb[0], rgb[1], rgb[2]);
        doc.setLineWidth(spessore);
        (forme || []).forEach(function (f) {
            if (f[0] === 'c') doc.circle(cx + f[1] * k, cy + f[2] * k, f[3] * k, 'S');
            else if (f[0] === 'l') doc.line(cx + f[1] * k, cy + f[2] * k, cx + f[3] * k, cy + f[4] * k);
            else if (f[0] === 'p') {
                for (var i = 0; i < f[1].length - 1; i++)
                    doc.line(cx + f[1][i][0] * k, cy + f[1][i][1] * k, cx + f[1][i + 1][0] * k, cy + f[1][i + 1][1] * k);
            } else {
                var pts = f[1], rel = [];
                for (var j = 1; j < pts.length; j++) rel.push([(pts[j][0] - pts[j - 1][0]) * k, (pts[j][1] - pts[j - 1][1]) * k]);
                doc.lines(rel, cx + pts[0][0] * k, cy + pts[0][1] * k, [1, 1], 'F', true);
            }
        });
    }
    function glifoPianeta(doc, id, cx, cy, k, rgb) {
        var G = window.TIMBRI_GLIFI; if (G && G.pianeti[id]) disegna(doc, G.pianeti[id], cx, cy, k, rgb, 0.55);
    }
    function simboloMotivo(doc, id, cx, cy, k, rgb) {
        var G = window.TIMBRI_GLIFI; if (G && G.motivi[id]) disegna(doc, G.motivi[id], cx, cy, k, rgb, 0.4);
    }
    // Carica l'illustrazione di una luna come piccola immagine; se non riesce, null
    function immagineLuna(id) {
        return new Promise(function (resolve) {
            var fine = false;
            function esci(v) { if (!fine) { fine = true; resolve(v); } }
            setTimeout(function () { esci(null); }, 5000);
            try {
                var img = new Image();
                img.onload = function () {
                    try {
                        var cv = document.createElement('canvas'); cv.width = 120; cv.height = 120;
                        var cx = cv.getContext('2d');
                        cx.fillStyle = 'rgb(' + CREMA.join(',') + ')'; cx.fillRect(0, 0, 120, 120);
                        cx.drawImage(img, 0, 0, 120, 120);
                        esci(cv.toDataURL('image/jpeg', 0.85));
                    } catch (e) { esci(null); }
                };
                img.onerror = function () { esci(null); };
                img.src = '../Asset/thumb512/' + id + '.png';
            } catch (e) { esci(null); }
        });
    }
    function qr(doc, url, x, y, size) {
        if (typeof window.qrcode !== 'function') return false;
        var q = window.qrcode(0, 'M'); q.addData(url); q.make();
        var n = q.getModuleCount(), cell = size / n;
        doc.setFillColor(INK[0], INK[1], INK[2]);
        for (var r = 0; r < n; r++) for (var c = 0; c < n; c++)
            if (q.isDark(r, c)) doc.rect(x + c * cell, y + r * cell, cell + 0.05, cell + 0.05, 'F');
        return true;
    }
    function testoCentrato(doc, s, y, size, stile, col) {
        doc.setFont('helvetica', stile || 'normal'); doc.setFontSize(size); colore(doc, col || INK);
        doc.text(s, W / 2, y, { align: 'center' });
    }

    function copertina(doc, s) {
        sfondo(doc); cornice(doc);
        testoCentrato(doc, 'UNA VOCE DAL PROFONDO', 30, 9, 'bold', VIOLA);
        testoCentrato(doc, 'PASSAPORTO', 66, 30, 'bold', INK);
        testoCentrato(doc, "dell'esploratore", 78, 15, 'italic', VIOLA);
        timbro(doc, W / 2, 114, 22, VIOLA, 'UVDP', 'esploratore');
        testoCentrato(doc, 'Appartiene a', 156, 8, 'normal', VIOLA);
        var nome = doc.splitTextToSize(s.nome, W - 40)[0];
        testoCentrato(doc, nome, 166, 18, 'bold', INK);
        if (s.soprannome) testoCentrato(doc, 'detto "' + doc.splitTextToSize(s.soprannome, W - 50)[0] + '"', 175, 10, 'italic', VIOLA);
        testoCentrato(doc, dataOggi(), 190, 8, 'normal', INK);
    }
    function paginaPianeta(doc, p, n, tot, immagini) {
        sfondo(doc); cornice(doc);
        var rgb = p.rgb;
        // Tema come titolo, pianeta come etichetta (come sul sito)
        doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(rgb[0], rgb[1], rgb[2]);
        doc.text(p.nome.toUpperCase(), 20, 26);
        doc.setFontSize(17);
        doc.text(doc.splitTextToSize(p.tema, 70), 20, 36);
        timbro(doc, 112, 38, 17, rgb, p.nome, dataOggi(), p.id);
        doc.setDrawColor(rgb[0], rgb[1], rgb[2]); doc.setLineWidth(0.6); doc.line(20, 58, W - 20, 58);
        var y = 66;
        p.lune.forEach(function (l) {
            var img = immagini[l.id];
            if (img) {
                doc.addImage(img, 'JPEG', 20, y - 4.5, 13, 13);
                doc.setDrawColor(rgb[0], rgb[1], rgb[2]); doc.setLineWidth(0.4); doc.rect(20, y - 4.5, 13, 13);
            } else {
                doc.setFillColor(rgb[0], rgb[1], rgb[2]); doc.circle(26.5, y + 2, 4.5, 'F');
            }
            doc.setFont('helvetica', 'bold'); doc.setFontSize(11.5); colore(doc, INK);
            doc.text(doc.splitTextToSize(l.nome, W - 62)[0], 38, y + 1);
            simboloMotivo(doc, l.motivoId, 40, y + 5.6, 1.9, VIOLA);
            doc.setFont('helvetica', 'normal'); doc.setFontSize(9); colore(doc, VIOLA);
            doc.text(l.motivo, 45, y + 6.6);
            y += 19;
        });
        doc.setFont('helvetica', 'normal'); doc.setFontSize(7); colore(doc, INK);
        doc.text('Divulgazione: non è una diagnosi.', 20, H - 17);
        doc.text(n + ' / ' + tot, W - 20, H - 17, { align: 'right' });
    }
    function paginaFinale(doc, sito) {
        sfondo(doc); cornice(doc);
        testoCentrato(doc, 'Domande da portare', 30, 16, 'bold', INK);
        testoCentrato(doc, 'a un adulto di cui ti fidi', 38, 12, 'italic', VIOLA);
        var dom = ['Cosa ti ha colpito di più nelle schede che hai scelto?',
            'C\'è qualcosa che ti somiglia, o che somiglia a una persona che conosci?',
            'Chi può aiutarci a capirne di piu: il medico, lo psicologo, la scuola?',
            'Cosa ti farebbe stare meglio, adesso?'];
        var y = 56;
        dom.forEach(function (d, i) {
            doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(VIOLA[0], VIOLA[1], VIOLA[2]);
            doc.text(String(i + 1) + '.', 22, y);
            doc.setFont('helvetica', 'normal'); colore(doc, INK);
            var righe = doc.splitTextToSize(d, W - 56);
            doc.text(righe, 30, y);
            y += righe.length * 5 + 7;
        });
        doc.setDrawColor(VIOLA[0], VIOLA[1], VIOLA[2]); doc.setLineWidth(0.5); doc.line(22, y + 1, W - 22, y + 1);
        var nota = doc.splitTextToSize('Questo passaporto non è una diagnosi: raccoglie le tue curiosità, non quello che hai. Se stai male adesso o temi per la tua sicurezza, chiama il 112. Altri numeri utili sono nella pagina Aiuto del sito.', W - 44);
        doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); colore(doc, INK);
        doc.text(nota, 22, y + 9);
        var disegnato = qr(doc, sito, W / 2 - 15, 150, 30);
        if (disegnato) testoCentrato(doc, 'Continua a esplorare', 188, 8, 'bold', VIOLA);
        testoCentrato(doc, sito.replace('https://', ''), 194, 7, 'normal', INK);
    }

    function slug(t) {
        return (t || 'esploratore').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'esploratore';
    }
    function pulisci(s) { // i font standard del PDF non hanno tutti i caratteri: tengo quelli Latin-1
        return (s || '').replace(/[^\u0020-\u007E\u00A0-\u00FF]/g, '');
    }

    window.timbriPdf = {
        genera: function (stato, onProgress) {
            var D = window.TIMBRI_DATI;
            var s = { nome: pulisci(stato.nome) || 'Esploratore', soprannome: pulisci(stato.soprannome), pianeti: stato.pianeti };
            var JsPDF = window.jspdf.jsPDF;
            var doc = new JsPDF({ unit: 'mm', format: 'a5', orientation: 'portrait' });
            var tot = s.pianeti.length + 2, fatto = 0;
            function passo(msg) { fatto++; onProgress(fatto / tot, msg); return pausa(); }
            var immagini = {};
            var ids = [];
            s.pianeti.forEach(function (pi) { pi.lune.forEach(function (l) { ids.push(l.id); }); });
            return Promise.all(ids.map(function (id) {
                return immagineLuna(id).then(function (d) { immagini[id] = d; });
            })).then(function () {
                copertina(doc, s); return passo('Copertina fatta.');
            }).then(function () {
                var p = Promise.resolve();
                s.pianeti.forEach(function (pi, i) {
                    p = p.then(function () {
                        doc.addPage('a5', 'portrait');
                        paginaPianeta(doc, pi, i + 1, s.pianeti.length, immagini);
                        return passo('Timbro di ' + pi.nome + '.');
                    });
                });
                return p;
            }).then(function () {
                doc.addPage('a5', 'portrait');
                paginaFinale(doc, (D && D.sito) || 'https://www.gorrinoofficial.it/');
                return passo('Ultima pagina.');
            }).then(function () {
                doc.save('passaporto-' + slug(s.nome) + '.pdf');
            });
        }
    };
})();
