/* Passaporto a timbri: creazione del PDF con jsPDF, tutto sul dispositivo.
   Formato A5. Copertina, una pagina con timbro per ogni pianeta visitato,
   pagina finale con le domande da portare a un adulto di cui ti fidi.
   Il testo usa solo caratteri supportati dai font standard del PDF. */
(function () {
    'use strict';
    var W = 148, H = 210;
    /* Palette del passaporto (la stessa delle storie): viola, kaki, crema, nero */
    var VIOLA = [96, 43, 160], KAKI = [194, 190, 149], CREMA = [232, 228, 205], INK = [22, 22, 22];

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
        doc.setDrawColor(KAKI[0], KAKI[1], KAKI[2]); doc.setLineWidth(0.8); doc.rect(11, 11, W - 22, H - 22);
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
    // Mascotte come PNG con trasparenza (misura contenuta: nel PDF sta in ~35 mm)
    function immagineMascotte(id) {
        return new Promise(function (resolve) {
            var fine = false;
            function esci(v) { if (!fine) { fine = true; resolve(v); } }
            setTimeout(function () { esci(null); }, 5000);
            try {
                var img = new Image();
                img.onload = function () {
                    try {
                        // Ritaglio sul contenuto (l'immagine ha ampi margini trasparenti) e lo porto in un quadrato
                        var w = img.naturalWidth, h = img.naturalHeight;
                        var src = document.createElement('canvas'); src.width = w; src.height = h;
                        var sg = src.getContext('2d'); sg.drawImage(img, 0, 0);
                        var d = sg.getImageData(0, 0, w, h).data, x0 = w, y0 = h, x1 = 0, y1 = 0;
                        for (var y = 0; y < h; y += 2) for (var x = 0; x < w; x += 2)
                            if (d[(y * w + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
                        if (!(x1 > x0 && y1 > y0)) { x0 = 0; y0 = 0; x1 = w; y1 = h; }
                        var bw = x1 - x0, bh = y1 - y0, L = 300, sc = L / Math.max(bw, bh);
                        var cv = document.createElement('canvas'); cv.width = L; cv.height = L;
                        cv.getContext('2d').drawImage(img, x0, y0, bw, bh, (L - bw * sc) / 2, (L - bh * sc) / 2, bw * sc, bh * sc);
                        esci(cv.toDataURL('image/png'));
                    } catch (e) { esci(null); }
                };
                img.onerror = function () { esci(null); };
                img.src = '../Asset/thumb512/' + id + '.png';
            } catch (e) { esci(null); }
        });
    }
    function mascotte(doc, img, x, y, lato) {
        if (!img) return;
        try { doc.addImage(img, 'PNG', x, y, lato, lato); } catch (e) { /* senza mascotte il PDF resta valido */ }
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

    function miscela(c, t) { // crema che vira verso il colore c (t da 0 a 1)
        return [Math.round(CREMA[0] + (c[0] - CREMA[0]) * t), Math.round(CREMA[1] + (c[1] - CREMA[1]) * t), Math.round(CREMA[2] + (c[2] - CREMA[2]) * t)];
    }
    // Copertina: tutto sull'asse centrale, dall'alto in basso
    function copertina(doc, s, mascotte0) {
        sfondo(doc); cornice(doc);
        var cx = W / 2;
        testoCentrato(doc, 'U N A   V O C E   D A L   P R O F O N D O', 32, 8, 'bold', VIOLA);
        // Disco con la mascotte e il timbro UVDP che lo sigilla
        var cy = 78, R = 31, t = miscela(VIOLA, 0.12);
        doc.setFillColor(t[0], t[1], t[2]); doc.setDrawColor(VIOLA[0], VIOLA[1], VIOLA[2]); doc.setLineWidth(0.8);
        doc.circle(cx, cy, R, 'FD');
        doc.setLineWidth(0.3); if (doc.setLineDashPattern) doc.setLineDashPattern([0.6, 1.6], 0);
        doc.circle(cx, cy, R + 3.2, 'S'); if (doc.setLineDashPattern) doc.setLineDashPattern([], 0);
        mascotte(doc, mascotte0, cx - 21, cy - 21, 42);
        timbro(doc, cx + 25, cy + 23, 15, VIOLA, 'UVDP', 'esploratore', 'uvdp');
        testoCentrato(doc, 'PASSAPORTO', 133, 29, 'bold', INK);
        testoCentrato(doc, "dell'esploratore", 144, 15, 'italic', VIOLA);
        doc.setDrawColor(KAKI[0], KAKI[1], KAKI[2]); doc.setLineWidth(0.8); doc.line(cx - 14, 151, cx + 14, 151);
        testoCentrato(doc, 'Appartiene a', 161, 8, 'normal', VIOLA);
        var nome = doc.splitTextToSize(s.nome, W - 44)[0];
        testoCentrato(doc, nome, 171, 18, 'bold', INK);
        if (s.soprannome) testoCentrato(doc, 'detto "' + doc.splitTextToSize(s.soprannome, W - 54)[0] + '"', 179, 10, 'italic', VIOLA);
        testoCentrato(doc, dataOggi(), 190, 8, 'normal', INK);
    }
    function paginaPianeta(doc, p, n, tot, immagini, mascottaPianeta) {
        sfondo(doc); cornice(doc);
        var rgb = p.rgb, cx = W / 2;
        // Tutto sull'asse centrale: etichetta, disco con la mascotte, titolo, regola, schede delle lune
        doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(rgb[0], rgb[1], rgb[2]);
        doc.text(p.nome.toUpperCase().split('').join(' '), cx, 23, { align: 'center' });
        var cy = 44, R = 19;
        doc.setFillColor(Math.round(CREMA[0] + (rgb[0] - CREMA[0]) * 0.14), Math.round(CREMA[1] + (rgb[1] - CREMA[1]) * 0.14), Math.round(CREMA[2] + (rgb[2] - CREMA[2]) * 0.14));
        doc.setDrawColor(rgb[0], rgb[1], rgb[2]); doc.setLineWidth(0.5);
        doc.circle(cx, cy, R, 'FD');
        mascotte(doc, mascottaPianeta, cx - 14, cy - 14, 28);
        timbro(doc, cx + 22, cy + 15, 14, rgb, p.nome, p.lune.length + (p.lune.length === 1 ? ' luna' : ' lune'), p.id);
        doc.setFont('helvetica', 'bold'); doc.setTextColor(rgb[0], rgb[1], rgb[2]);
        var corpo = 16, righe;
        for (;;) {
            doc.setFontSize(corpo); righe = doc.splitTextToSize(p.tema, W - 44);
            if (righe.length <= 2 || corpo <= 11) break;
            corpo -= 1;
        }
        doc.text(righe.slice(0, 2), cx, 79, { align: 'center' });
        var yR = 79 + (Math.min(righe.length, 2) - 1) * 7 + 7;
        doc.setLineWidth(0.5); doc.line(24, yR, cx - 8, yR); doc.line(cx + 8, yR, W - 24, yR);
        doc.setFillColor(rgb[0], rgb[1], rgb[2]); doc.circle(cx, yR, 1.1, 'F');
        // Schede: blocco centrato nello spazio che resta
        var passo = p.lune.length <= 3 ? 19 : (p.lune.length <= 5 ? 16.5 : 14.5), alto = yR + 5, basso = H - 23;
        var blocco = p.lune.length * passo;
        var y = alto + Math.max(0, (basso - alto - blocco) / 2);
        p.lune.forEach(function (l) {
            var img = immagini[l.id], yc = y + passo / 2 - 1;
            doc.setFillColor(255, 255, 255); doc.setDrawColor(KAKI[0], KAKI[1], KAKI[2]); doc.setLineWidth(0.3);
            doc.roundedRect(24, y, W - 48, passo - 2, 3, 3, 'FD');
            if (img) {
                doc.addImage(img, 'JPEG', 27, yc - 5.2, 10.4, 10.4);
            } else {
                doc.setFillColor(rgb[0], rgb[1], rgb[2]); doc.circle(32, yc, 5, 'F');
            }
            doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); colore(doc, INK);
            doc.text(doc.splitTextToSize(l.nome, W - 48 - 18)[0], 41, yc - 0.6);
            simboloMotivo(doc, l.motivoId, 43, yc + 3.4, 1.7, VIOLA);
            doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); colore(doc, VIOLA);
            doc.text(l.motivo, 47.5, yc + 4.3);
            y += passo;
        });
        doc.setFont('helvetica', 'normal'); doc.setFontSize(7); colore(doc, INK);
        doc.text('Divulgazione: non è una diagnosi   ·   ' + n + ' / ' + tot, cx, H - 15, { align: 'center' });
    }
    // Ultima pagina: domande in schede, nota, e in fondo QR e mascotte come coppia centrata
    function paginaFinale(doc, sito, mascotte0) {
        sito = sito.replace(/\/+$/, ''); // niente slash finale: né nel QR né nel testo
        sfondo(doc); cornice(doc);
        var cx = W / 2;
        testoCentrato(doc, 'Domande da portare', 27, 16, 'bold', INK);
        testoCentrato(doc, 'a un adulto di cui ti fidi', 35, 12, 'italic', VIOLA);
        var dom = ['Cosa ti ha colpito di più nelle schede che hai scelto?',
            'C\'è qualcosa che ti somiglia, o che somiglia a una persona che conosci?',
            'Chi può aiutarci a capirne di più: il medico, lo psicologo, la scuola?',
            'Cosa ti farebbe stare meglio, adesso?'];
        var notaTesto = 'Questo passaporto non è una diagnosi: raccoglie le tue curiosità, non quello che hai. Se stai male adesso o temi per la tua sicurezza, chiama il 112. Altri numeri utili sono nella pagina Aiuto del sito.';
        // Le domande devono stare fra y=44 e y=116, la nota fra 120 e 134: rimpicciolisco il corpo finché ci stanno
        var corpo = 10, righe, alte;
        for (;;) {
            doc.setFont('helvetica', 'normal'); doc.setFontSize(corpo);
            righe = dom.map(function (d) { return doc.splitTextToSize(d, W - 48 - 22); });
            alte = righe.map(function (r) { return r.length * corpo * 0.4 + 5; });
            var tot = alte.reduce(function (a, b) { return a + b; }, 0) + 4 * (alte.length - 1);
            if (tot <= 64 || corpo <= 7.5) break;
            corpo -= 0.5;
        }
        var y = 44;
        dom.forEach(function (d, i) {
            var h = alte[i];
            doc.setFillColor(255, 255, 255); doc.setDrawColor(KAKI[0], KAKI[1], KAKI[2]); doc.setLineWidth(0.3);
            doc.roundedRect(24, y, W - 48, h, 3, 3, 'FD');
            doc.setFillColor(VIOLA[0], VIOLA[1], VIOLA[2]); doc.circle(32, y + h / 2, 3.2, 'F');
            doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(CREMA[0], CREMA[1], CREMA[2]);
            doc.text(String(i + 1), 32, y + h / 2 + 1.1, { align: 'center' });
            doc.setFont('helvetica', 'normal'); doc.setFontSize(corpo); colore(doc, INK);
            var bloccoH = righe[i].length * corpo * 0.4;
            doc.text(righe[i], 39, y + (h - bloccoH) / 2 + corpo * 0.3);
            y += h + 4;
        });
        var nota = doc.splitTextToSize(notaTesto, W - 56);
        doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); colore(doc, INK);
        var yNota = Math.max(y + 3, 108);
        doc.text(nota, cx, yNota, { align: 'center' });
        // In fondo: QR e mascotte, coppia centrata
        var qrY = 139, lato = 30;
        var qrX = mascotte0 ? cx - 38 : cx - lato / 2;
        var disegnato = qr(doc, sito, qrX, qrY, lato);
        mascotte(doc, mascotte0, cx, qrY - 4, 38);
        if (disegnato) testoCentrato(doc, 'Continua a esplorare', 181, 9, 'bold', VIOLA);
        testoCentrato(doc, sito.replace(/^https?:\/\//, ''), 187, 8, 'normal', INK);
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
            var mascotteImg = {}, ids = [];
            s.pianeti.forEach(function (pi) { pi.lune.forEach(function (l) { ids.push(l.id); }); });
            var idMasc = ['mascotte'].concat(s.pianeti.map(function (pi) { return pi.id; }));
            return Promise.all(idMasc.map(function (id) {
                return immagineMascotte(id).then(function (d) { mascotteImg[id] = d; });
            }).concat(ids.map(function (id) {
                return immagineLuna(id).then(function (d) { immagini[id] = d; });
            }))).then(function () {
                copertina(doc, s, mascotteImg.mascotte); return passo('Copertina fatta.');
            }).then(function () {
                var p = Promise.resolve();
                s.pianeti.forEach(function (pi, i) {
                    p = p.then(function () {
                        doc.addPage('a5', 'portrait');
                        paginaPianeta(doc, pi, i + 1, s.pianeti.length, immagini, mascotteImg[pi.id]);
                        return passo('Timbro di ' + pi.nome + '.');
                    });
                });
                return p;
            }).then(function () {
                doc.addPage('a5', 'portrait');
                paginaFinale(doc, (D && D.sito) || 'https://www.gorrinoofficial.it', mascotteImg.mascotte);
                return passo('Ultima pagina.');
            }).then(function () {
                doc.save('passaporto-' + slug(s.nome) + '.pdf');
            });
        }
    };
})();
