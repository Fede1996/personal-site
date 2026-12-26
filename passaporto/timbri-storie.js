/* Passaporto a timbri: storie Instagram (1080 x 1920 px, PNG).
   Una copertina, una storia per ogni pianeta visitato e una chiusura con il QR
   e il link del sito. Tutto si disegna su canvas, sul dispositivo: niente viene
   inviato. Stessi colori del PDF: viola, kaki, crema, nero. */
(function () {
    'use strict';
    var W = 1080, H = 1920;
    var VIOLA = '#602ba0', KAKI = '#c2be95', CREMA = '#e8e4cd', NERO = '#161616';
    var SANS = 'Arimo, Arial, Helvetica, sans-serif';
    var SERIF = "'Instrumental Serif', Georgia, serif";
    var SERIF_IT = "'Instrumental Serif Italic', Georgia, serif";
    var LUNE_PER_STORIA = 6;

    function pausa() { return new Promise(function (r) { setTimeout(r, 30); }); }
    function sitoPulito() {
        var D = window.TIMBRI_DATI;
        var url = ((D && D.sito) || 'https://www.gorrinoofficial.it').replace(/\/+$/, '');
        return { url: url, testo: url.replace(/^https?:\/\//, '') };
    }
    function pulisci(s) { return (s || '').replace(/\s+/g, ' ').trim(); }

    /* ---------- utilità di disegno ---------- */
    function nuovaTela() {
        var cv = document.createElement('canvas');
        cv.width = W; cv.height = H;
        return { cv: cv, ctx: cv.getContext('2d') };
    }
    function fondo(ctx, col) { ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); }
    function spaziatura(ctx, px) { if ('letterSpacing' in ctx) ctx.letterSpacing = px + 'px'; }
    function testo(ctx, s, x, y, font, col, allinea, spazio) {
        ctx.font = font; ctx.fillStyle = col; ctx.textAlign = allinea || 'left'; ctx.textBaseline = 'alphabetic';
        spaziatura(ctx, spazio || 0);
        ctx.fillText(s, x, y);
        spaziatura(ctx, 0);
    }
    function avvolgi(ctx, s, font, maxW) {
        ctx.font = font; spaziatura(ctx, 0);
        var parole = s.split(' '), righe = [], r = '';
        parole.forEach(function (p) {
            var prova = r ? r + ' ' + p : p;
            if (r && ctx.measureText(prova).width > maxW) { righe.push(r); r = p; } else r = prova;
        });
        if (r) righe.push(r);
        return righe;
    }
    function adatta(ctx, s, stile, dim, min, maxW, famiglia) {
        var d = dim;
        for (;;) {
            ctx.font = stile + ' ' + d + 'px ' + famiglia;
            if (ctx.measureText(s).width <= maxW || d <= min) return d;
            d -= 2;
        }
    }
    function cerchio(ctx, x, y, r, riempi, tratto, lw) {
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
        if (riempi) { ctx.fillStyle = riempi; ctx.fill(); }
        if (tratto) { ctx.strokeStyle = tratto; ctx.lineWidth = lw; ctx.stroke(); }
    }
    /* Pseudo-casuale con seme: le stelle di sfondo sono sempre le stesse per la stessa pagina */
    function seme(n) { var s = n * 9301 + 49297; return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
    function stelle(ctx, n, col, alfa, evita) {
        var rnd = seme(n + 7);
        ctx.save(); ctx.fillStyle = col;
        for (var i = 0; i < 70; i++) {
            var x = rnd() * W, y = rnd() * H, r = 2 + rnd() * 5;
            if (evita && y > evita[0] && y < evita[1]) continue;
            ctx.globalAlpha = alfa * (0.4 + rnd() * 0.6);
            cerchio(ctx, x, y, r, col);
        }
        ctx.restore();
    }
    /* Forme dei glifi (timbri-glifi.js): cerchi, linee, spezzate, forme piene */
    function glifo(ctx, forme, cx, cy, k, col, lw) {
        ctx.save();
        ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        (forme || []).forEach(function (f) {
            ctx.beginPath();
            if (f[0] === 'c') { ctx.arc(cx + f[1] * k, cy + f[2] * k, f[3] * k, 0, Math.PI * 2); ctx.stroke(); }
            else if (f[0] === 'l') { ctx.moveTo(cx + f[1] * k, cy + f[2] * k); ctx.lineTo(cx + f[3] * k, cy + f[4] * k); ctx.stroke(); }
            else {
                f[1].forEach(function (p, i) {
                    if (i) ctx.lineTo(cx + p[0] * k, cy + p[1] * k); else ctx.moveTo(cx + p[0] * k, cy + p[1] * k);
                });
                if (f[0] === 'f') { ctx.closePath(); ctx.fill(); } else ctx.stroke();
            }
        });
        ctx.restore();
    }
    function glifiPianeta(id) { var G = window.TIMBRI_GLIFI; return G && G.pianeti[id]; }
    function glifiMotivo(id) { var G = window.TIMBRI_GLIFI; return G && G.motivi[id]; }

    /* Timbro tondo come nell'anteprima del sito: tre cerchi, glifo, nome, numero di lune */
    function timbro(ctx, cx, cy, r, col, nome, riga2, idPianeta, angolo) {
        var s = r / 60;
        ctx.save();
        ctx.translate(cx, cy); ctx.rotate((angolo || 0) * Math.PI / 180); ctx.scale(s, s); ctx.translate(-60, -60);
        ctx.globalAlpha = 0.95;
        cerchio(ctx, 60, 60, 56, null, col, 4);
        cerchio(ctx, 60, 60, 48, null, col, 1.5);
        ctx.setLineDash([3, 3]); cerchio(ctx, 60, 60, 41, null, col, 1); ctx.setLineDash([]);
        glifo(ctx, glifiPianeta(idPianeta), 60, 36, 11, col, 3);
        var n = nome.toUpperCase();
        var dim = n.length >= 8 ? 11 : (n.length === 7 ? 12.5 : 18);
        testo(ctx, n, 60, 66, 'bold ' + dim + 'px ' + SANS, col, 'center');
        if (riga2) testo(ctx, riga2, 60, 84, 'bold 9px ' + SANS, col, 'center');
        ctx.restore();
    }
    function cornice(ctx, col1, col2) {
        ctx.strokeStyle = col1; ctx.lineWidth = 6; ctx.strokeRect(48, 48, W - 96, H - 96);
        ctx.strokeStyle = col2; ctx.lineWidth = 2; ctx.strokeRect(70, 70, W - 140, H - 140);
    }
    function linkInPiede(ctx, y, colTesto, colSfondo) {
        var sito = sitoPulito().testo;
        ctx.font = 'bold 42px ' + SANS;
        var w = ctx.measureText(sito).width + 90;
        if (colSfondo) {
            ctx.beginPath();
            if (ctx.roundRect) ctx.roundRect((W - w) / 2, y - 62, w, 92, 46); else ctx.rect((W - w) / 2, y - 62, w, 92);
            ctx.fillStyle = colSfondo; ctx.fill();
        }
        testo(ctx, sito, W / 2, y, 'bold 42px ' + SANS, colTesto, 'center');
    }

    /* ---------- immagini delle lune ---------- */
    function caricaLuna(id) {
        return new Promise(function (resolve) {
            var fine = false;
            function esci(v) { if (!fine) { fine = true; resolve(v); } }
            setTimeout(function () { esci(null); }, 6000);
            try {
                var img = new Image();
                img.onload = function () { esci(img); };
                img.onerror = function () { esci(null); };
                img.src = '../Asset/thumb512/' + id + '.png';
            } catch (e) { esci(null); }
        });
    }
    /* Mascotte: disegnata centrata in (cx, cy), nel quadrato di lato `lato`, senza deformarla */
    function mascotte(ctx, img, cx, cy, lato, alfa) {
        if (!img) return;
        // Le immagini hanno ampi margini trasparenti: ritaglio sul contenuto (calcolato una volta)
        if (!img.__box) {
            img.__box = { x: 0, y: 0, w: img.naturalWidth, h: img.naturalHeight };
            try {
                var c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
                var g = c.getContext('2d'); g.drawImage(img, 0, 0);
                var d = g.getImageData(0, 0, c.width, c.height).data, x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
                for (var y = 0; y < c.height; y += 2) for (var x = 0; x < c.width; x += 2)
                    if (d[(y * c.width + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
                if (x1 > x0 && y1 > y0) img.__box = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
            } catch (e) { /* resta l'immagine intera */ }
        }
        var b = img.__box, sc = lato / Math.max(b.w, b.h);
        ctx.save(); ctx.globalAlpha = alfa == null ? 1 : alfa;
        ctx.drawImage(img, b.x, b.y, b.w, b.h, cx - b.w * sc / 2, cy - b.h * sc / 2, b.w * sc, b.h * sc);
        ctx.restore();
    }
    /* Titolo su più righe: rimpicciolisce il corpo finché sta in maxW e nel numero di righe indicato */
    function titolo(ctx, s, maxW, maxRighe) {
        var d = 88, righe;
        for (;;) {
            righe = avvolgi(ctx, s, d + 'px ' + SERIF, maxW);
            var largo = righe.some(function (r) { return ctx.measureText(r).width > maxW; });
            if ((!largo && righe.length <= (maxRighe || 4)) || d <= 50) break;
            d -= 4;
        }
        return { righe: righe, d: d };
    }
    function disegnaLuna(ctx, img, x, y, r, col) {
        cerchio(ctx, x, y, r, KAKI);
        if (img) {
            ctx.save();
            ctx.beginPath(); ctx.arc(x, y, r - 3, 0, Math.PI * 2); ctx.clip();
            var l = Math.max(img.naturalWidth, img.naturalHeight) || 1, sc = (r * 2 - 6) / l * 1.05;
            ctx.drawImage(img, x - img.naturalWidth * sc / 2, y - img.naturalHeight * sc / 2, img.naturalWidth * sc, img.naturalHeight * sc);
            ctx.restore();
        }
        cerchio(ctx, x, y, r, null, col, 4);
    }

    /* ---------- le storie ---------- */
    function dataOggi() {
        try { return new Date().toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' }); }
        catch (e) { return ''; }
    }
    function storiaCopertina(s, immagini) {
        var t = nuovaTela(), ctx = t.ctx;
        fondo(ctx, VIOLA);
        stelle(ctx, 1, KAKI, 0.55);
        cornice(ctx, KAKI, CREMA);
        spaziatura(ctx, 0);
        testo(ctx, 'UNA VOCE DAL PROFONDO', W / 2, 270, 'bold 36px ' + SANS, KAKI, 'center', 9);
        // Rombo del passaporto, a righe doppie, con il simbolo dentro
        var G = window.TIMBRI_GLIFI && window.TIMBRI_GLIFI.pianeti.uvdp;
        glifo(ctx, G, W / 2, 700, 380, CREMA, 7);
        mascotte(ctx, immagini.mascotte, W / 2, 705, 270);
        if (!immagini.mascotte) testo(ctx, 'UVDP', W / 2, 722, 'bold 58px ' + SANS, CREMA, 'center', 5);
        testo(ctx, 'PASSAPORTO', W / 2, 1155, 'bold 124px ' + SANS, CREMA, 'center', 2);
        testo(ctx, "dell'esploratore", W / 2, 1260, '100px ' + SERIF_IT, KAKI, 'center');
        ctx.fillStyle = KAKI; ctx.fillRect(W / 2 - 90, 1318, 180, 5);
        testo(ctx, 'Appartiene a', W / 2, 1402, '40px ' + SANS, KAKI, 'center');
        var d = adatta(ctx, s.nome, 'bold', 104, 48, W - 220, SANS);
        testo(ctx, s.nome, W / 2, 1502, 'bold ' + d + 'px ' + SANS, CREMA, 'center');
        if (s.soprannome) {
            var sop = 'detto "' + s.soprannome + '"';
            var d2 = adatta(ctx, sop, 'italic', 64, 34, W - 240, SERIF_IT);
            testo(ctx, sop, W / 2, 1580, d2 + 'px ' + SERIF_IT, KAKI, 'center');
        }
        testo(ctx, dataOggi(), W / 2, 1650, '34px ' + SANS, KAKI, 'center');
        linkInPiede(ctx, 1760, NERO, CREMA);
        return t;
    }
    function rgba(hex, a) {
        var n = parseInt(hex.slice(1), 16);
        return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
    }
    function rettangoloTondo(ctx, x, y, w, h, r) {
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
    }
    /* Tutto centrato sull'asse verticale: etichetta, mascotte nel disco, timbro, titolo, schede delle lune */
    function storiaPianeta(p, lune, immagini, n, tot, parte, parti) {
        var t = nuovaTela(), ctx = t.ctx, cx = W / 2;
        fondo(ctx, CREMA);
        stelle(ctx, 10 + n, KAKI, 0.7, [230, 700]);
        ctx.fillStyle = VIOLA; ctx.fillRect(0, 0, W, 26);
        ctx.fillStyle = NERO; ctx.fillRect(0, H - 26, W, 26);
        testo(ctx, p.nome.toUpperCase() + (parti > 1 ? '  ·  ' + parte + '/' + parti : ''), cx, 200, 'bold 40px ' + SANS, p.hex, 'center', 10);
        // Disco con la mascotte del pianeta
        var cy = 470, R = 205;
        cerchio(ctx, cx, cy, R, rgba(p.hex, 0.13), p.hex, 6);
        ctx.save(); ctx.setLineDash([2, 16]); ctx.lineCap = 'round'; cerchio(ctx, cx, cy, R + 26, null, p.hex, 5); ctx.restore();
        mascotte(ctx, immagini[p.id], cx - 4, cy + 4, 360);
        timbro(ctx, cx + 178, cy + 168, 112, p.hex, p.nome, lune.length + (lune.length === 1 ? ' luna' : ' lune'), p.id, -10);
        // Titolo
        var tt = titolo(ctx, p.tema, 860, 2);
        // Fascia del titolo di altezza fissa (due righe): il titolo ci sta al centro, così le storie hanno tutte lo stesso ritmo
        var nr = tt.righe.length, y1 = 850 - (nr - 1) * (tt.d + 8) / 2 + tt.d * 0.3;
        tt.righe.forEach(function (r, i) { testo(ctx, r, cx, y1 + i * (tt.d + 8), tt.d + 'px ' + SERIF, NERO, 'center'); });
        var yRegola = 975;
        ctx.fillStyle = p.hex; ctx.fillRect(150, yRegola - 2, 330, 4); ctx.fillRect(W - 480, yRegola - 2, 330, 4);
        glifo(ctx, glifiPianeta(p.id), cx, yRegola, 22, p.hex, 3.5);
        // Schede delle lune: blocco centrato nello spazio che resta
        var alto = yRegola + 36, basso = 1665, passo = lune.length <= 3 ? 138 : (lune.length <= 5 ? 120 : 108), schedaH = passo - 12;
        var blocco = lune.length * passo - (passo - schedaH);
        var y0 = alto + (basso - alto - blocco) / 2;
        lune.forEach(function (l, i) {
            var yc = y0 + i * passo + schedaH / 2;
            rettangoloTondo(ctx, 120, yc - schedaH / 2, 840, schedaH, 28);
            ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fill();
            ctx.strokeStyle = rgba(p.hex, 0.55); ctx.lineWidth = 2.5; ctx.stroke();
            disegnaLuna(ctx, immagini[l.id], 120 + 62, yc, 38, p.hex);
            var maxW = 960 - 250 - 34;
            var d = adatta(ctx, l.nome, 'bold', 44, 30, maxW, SANS), righe;
            if (ctx.measureText(l.nome).width > maxW) { righe = avvolgi(ctx, l.nome, 'bold 30px ' + SANS, maxW).slice(0, 2); d = 30; } else righe = [l.nome];
            var base = yc - (righe.length === 2 ? 20 : 6);
            righe.forEach(function (r, k) { testo(ctx, r, 250, base + k * (d + 4), 'bold ' + d + 'px ' + SANS, NERO, 'left'); });
            var ym = base + (righe.length - 1) * (d + 4) + 40;
            glifo(ctx, glifiMotivo(l.motivoId), 266, ym - 11, 15, VIOLA, 3);
            testo(ctx, l.motivo, 296, ym, '32px ' + SANS, VIOLA, 'left');
        });
        // Piede centrato
        testo(ctx, 'Divulgazione: non è una diagnosi   ·   ' + n + ' / ' + tot, cx, 1712, '29px ' + SANS, NERO, 'center');
        linkInPiede(ctx, 1798, CREMA, VIOLA);
        return t;
    }
    /* Chiusura: tutto sull'asse centrale, la mascotte siede sopra il QR */
    function storiaFinale(immagini) {
        var t = nuovaTela(), ctx = t.ctx, sito = sitoPulito(), cx = W / 2;
        fondo(ctx, NERO);
        stelle(ctx, 99, KAKI, 0.6);
        cornice(ctx, VIOLA, KAKI);
        testo(ctx, 'Continua', cx, 270, '124px ' + SERIF, CREMA, 'center');
        testo(ctx, 'a esplorare', cx, 385, '124px ' + SERIF_IT, KAKI, 'center');
        var lato = 400, qx = cx - lato / 2, qy = 760, pad = 44;
        mascotte(ctx, immagini.mascotte, cx, qy - pad - 105, 330);
        ctx.fillStyle = CREMA;
        rettangoloTondo(ctx, qx - pad, qy - pad, lato + pad * 2, lato + pad * 2, 36); ctx.fill();
        if (typeof window.qrcode === 'function') {
            var q = window.qrcode(0, 'M'); q.addData(sito.url); q.make();
            var nm = q.getModuleCount(), cella = lato / nm;
            ctx.fillStyle = NERO;
            for (var r = 0; r < nm; r++) for (var c = 0; c < nm; c++)
                if (q.isDark(r, c)) ctx.fillRect(qx + c * cella, qy + r * cella, Math.ceil(cella), Math.ceil(cella));
        }
        var yb = qy + lato + pad + 100;
        testo(ctx, 'Scarica anche tu il tuo passaporto', cx, yb, 'bold 46px ' + SANS, CREMA, 'center');
        linkInPiede(ctx, yb + 120, CREMA, VIOLA);
        testo(ctx, 'Chi ami merita la sua mappa.', cx, yb + 250, 'italic 54px ' + SERIF_IT, KAKI, 'center');
        testo(ctx, 'Una Voce Dal Profondo', cx, yb + 330, 'bold 28px ' + SANS, KAKI, 'center', 6);
        return t;
    }

    /* ---------- esportazione ---------- */
    function inBlob(cv) {
        return new Promise(function (resolve, reject) {
            try { cv.toBlob(function (b) { b ? resolve(b) : reject(new Error('vuoto')); }, 'image/png'); }
            catch (e) { reject(e); }
        });
    }
    function slug(t) {
        return (t || 'esploratore').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'esploratore';
    }

    /* ZIP senza compressione (le PNG sono già compresse): bastano intestazioni e CRC */
    var tabellaCrc = null;
    function crc32(bytes) {
        if (!tabellaCrc) {
            tabellaCrc = [];
            for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; tabellaCrc[n] = c >>> 0; }
        }
        var crc = 0xFFFFFFFF;
        for (var i = 0; i < bytes.length; i++) crc = tabellaCrc[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
        return (crc ^ 0xFFFFFFFF) >>> 0;
    }
    function creaZip(voci) { // voci: [{nome, bytes}]
        var parti = [], centrale = [], offset = 0, enc = new TextEncoder();
        function u16(v) { return [v & 255, (v >>> 8) & 255]; }
        function u32(v) { return [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]; }
        voci.forEach(function (v) {
            var nome = enc.encode(v.nome), crc = crc32(v.bytes), len = v.bytes.length;
            var loc = [0x50, 0x4b, 3, 4].concat(u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(len), u32(len), u16(nome.length), u16(0));
            parti.push(new Uint8Array(loc), nome, v.bytes);
            centrale.push(new Uint8Array([0x50, 0x4b, 1, 2].concat(u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(len), u32(len), u16(nome.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(offset))), nome);
            offset += loc.length + nome.length + len;
        });
        var tamCentrale = 0; centrale.forEach(function (c) { tamCentrale += c.length; });
        var fine = new Uint8Array([0x50, 0x4b, 5, 6].concat(u16(0), u16(0), u16(voci.length), u16(voci.length), u32(tamCentrale), u32(offset), u16(0)));
        return new Blob(parti.concat(centrale, [fine]), { type: 'application/zip' });
    }

    window.timbriStorie = {
        /* Restituisce una promessa con l'elenco { nome, blob } delle storie, nell'ordine di pubblicazione */
        genera: function (stato, onProgress) {
            var s = { nome: pulisci(stato.nome) || 'Esploratore', soprannome: pulisci(stato.soprannome), pianeti: stato.pianeti };
            var avvia = (document.fonts && document.fonts.load)
                ? Promise.all(['bold 40px Arimo', '40px Arimo', "40px 'Instrumental Serif'", "40px 'Instrumental Serif Italic'"].map(function (f) { return document.fonts.load(f).catch(function () {}); }))
                : Promise.resolve();
            var immagini = {}, ids = [];
            s.pianeti.forEach(function (p) { ids.push(p.id); p.lune.forEach(function (l) { ids.push(l.id); }); });
            ids.push('mascotte');
            var pagine = []; // funzioni che disegnano una storia
            var tot = 0;
            s.pianeti.forEach(function (p) { tot += Math.ceil(p.lune.length / LUNE_PER_STORIA); });
            var totStorie = tot + 2, fatte = 0;
            function passo(msg) { fatte++; onProgress(fatte / (totStorie + 1), msg); return pausa(); }

            function disegnaTutte(conImmagini) {
                var lista = [{ nome: '01-copertina', tela: storiaCopertina(s, conImmagini ? immagini : {}), msg: 'Copertina fatta.' }];
                var k = 1;
                s.pianeti.forEach(function (p, i) {
                    var gruppi = Math.ceil(p.lune.length / LUNE_PER_STORIA);
                    for (var g = 0; g < gruppi; g++) {
                        k++;
                        var lune = p.lune.slice(g * LUNE_PER_STORIA, (g + 1) * LUNE_PER_STORIA);
                        lista.push({
                            nome: (k < 10 ? '0' : '') + k + '-' + slug(p.nome) + (gruppi > 1 ? '-' + (g + 1) : ''),
                            tela: storiaPianeta(p, lune, conImmagini ? immagini : {}, i + 1, s.pianeti.length, g + 1, gruppi),
                            msg: 'Storia di ' + p.nome + '.'
                        });
                    }
                });
                k++;
                lista.push({ nome: (k < 10 ? '0' : '') + k + '-link', tela: storiaFinale(conImmagini ? immagini : {}), msg: 'Storia finale.' });
                return lista;
            }
            function esporta(lista) {
                var out = [], p = Promise.resolve();
                lista.forEach(function (v) {
                    p = p.then(function () { return inBlob(v.tela.cv); }).then(function (b) {
                        out.push({ nome: v.nome + '.png', blob: b });
                        return passo(v.msg);
                    });
                });
                return p.then(function () { return out; });
            }
            return avvia.then(function () {
                onProgress(0.03, 'Preparo le immagini delle lune…');
                return Promise.all(ids.map(function (id) { return caricaLuna(id).then(function (im) { immagini[id] = im; }); }));
            }).then(function () {
                return esporta(disegnaTutte(true)).catch(function () {
                    // Immagini bloccate dal browser (pagina aperta da file): rifaccio le storie senza
                    fatte = 0;
                    return esporta(disegnaTutte(false));
                });
            }).then(function (out) {
                onProgress(1, 'Storie pronte.');
                return out;
            });
        },
        zip: function (storie, nomeBase) {
            return Promise.all(storie.map(function (st) {
                return st.blob.arrayBuffer().then(function (buf) { return { nome: st.nome, bytes: new Uint8Array(buf) }; });
            })).then(creaZip);
        }
    };
})();
