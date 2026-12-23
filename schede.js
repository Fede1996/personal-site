/* Schedario delle lune.
   Ogni scheda dei pianeti ha tre voci (Cos'è, La luna racconta, Prima di
   darti questo nome o Se pensi a qualcuno che conosci; l'epilessia ne ha
   quattro). Questo script le trasforma in linguette: se ne vede una alla
   volta e si cambia cliccando. Senza JavaScript le voci restano tutte
   visibili una sotto l'altra, come prima.
   Tastiera: frecce sinistra/destra, Home e Fine si spostano fra le linguette. */
(function () {
    'use strict';

    var SELETTORE_VOCI = ':scope > .cos-e, :scope > .luna-racconto, :scope > .aiuto-luna, :scope > .prima-del-nome, :scope > .tratti-luna, :scope > .grafico-luna';
    var contatore = 0;

    // Versione corta del nome della linguetta, per telefono o per le schede
    // con cinque voci (l'epilessia): il nome intero resta per i lettori di schermo.
    var BREVI = {
        "La luna racconta": "Racconto",
        "Prima di darti questa etichetta": "Etichetta",
        "Se pensi a qualcuno che conosci": "Chi conosci",
        "Come posso aiutare": "Aiutare",
        "Se assisti a una crisi": "Crisi",
        "I tratti": "Tratti",
        "Il viaggio": "Viaggio",
        "I passaggi": "Passaggi",
        "La mappa": "Mappa",
        "Il profilo": "Profilo",
        "Come procede": "Procede",
        "Il circolo": "Circolo"
    };

    // Chiave stabile di ogni linguetta, usata dai link: ?tab=chiave#id-della-luna
    var CHIAVI = {
        "Cos'è": "cose",
        "La luna racconta": "racconto",
        "Prima di darti questa etichetta": "etichetta",
        "Se pensi a qualcuno che conosci": "chi-conosci",
        "Come posso aiutare": "aiuto",
        "Se assisti a una crisi": "crisi"
    };
    function chiave(testo) { return CHIAVI[testo] || 'grafico'; }

    function attiva(linguette, pannelli, indice, spostaFocus) {
        linguette.forEach(function (tab, i) {
            var scelto = i === indice;
            tab.setAttribute('aria-selected', scelto ? 'true' : 'false');
            tab.tabIndex = scelto ? 0 : -1;
            pannelli[i].hidden = !scelto;
        });
        if (spostaFocus) linguette[indice].focus();
    }

    function creaSchedario(info) {
        var voci = Array.prototype.slice.call(info.querySelectorAll(SELETTORE_VOCI));
        if (voci.length < 2) return;

        var titolo = info.querySelector('h3');
        var nomeScheda = titolo ? titolo.textContent.trim() : 'scheda';
        var n = ++contatore;

        var schedario = document.createElement('div');
        schedario.className = 'schedario' + (voci.length > 4 ? ' schedario-corte' : '');

        var barra = document.createElement('div');
        barra.className = 'schedario-linguette';
        barra.setAttribute('role', 'tablist');
        barra.setAttribute('aria-label', 'Voci della scheda: ' + nomeScheda);

        var cartella = document.createElement('div');
        cartella.className = 'schedario-cartella';

        info.classList.add('ha-schedario');
        info.insertBefore(schedario, voci[0]);
        schedario.appendChild(barra);
        schedario.appendChild(cartella);

        var linguette = [];
        voci.forEach(function (voce, i) {
            var etichetta = voce.querySelector('.voce-label');
            var testo = etichetta ? etichetta.textContent.trim() : 'Voce ' + (i + 1);
            var idTab = 'linguetta-' + n + '-' + i;
            var idPannello = 'voce-' + n + '-' + i;

            var tab = document.createElement('button');
            tab.type = 'button';
            tab.className = 'schedario-linguetta';
            tab.id = idTab;
            tab.setAttribute('aria-label', testo);
            tab.setAttribute('data-chiave', chiave(testo));
            var lungo = document.createElement('span');
            lungo.className = 'lungo';
            lungo.textContent = testo;
            var breve = document.createElement('span');
            breve.className = 'breve';
            breve.setAttribute('aria-hidden', 'true');
            breve.textContent = BREVI[testo] || testo;
            lungo.setAttribute('aria-hidden', 'true');
            tab.appendChild(lungo);
            tab.appendChild(breve);
            tab.setAttribute('role', 'tab');
            barra.appendChild(tab);
            linguette.push(tab);

            voce.id = voce.id || idPannello;
            tab.setAttribute('aria-controls', voce.id);
            voce.classList.add('schedario-pannello');
            voce.setAttribute('role', 'tabpanel');
            voce.setAttribute('aria-labelledby', idTab);
            voce.tabIndex = 0;
            cartella.appendChild(voce);
        });

        linguette.forEach(function (tab, i) {
            tab.addEventListener('click', function () {
                attiva(linguette, voci, i, false);
            });
            tab.addEventListener('keydown', function (e) {
                var nuovo = null;
                if (e.key === 'ArrowRight') nuovo = (i + 1) % linguette.length;
                else if (e.key === 'ArrowLeft') nuovo = (i - 1 + linguette.length) % linguette.length;
                else if (e.key === 'Home') nuovo = 0;
                else if (e.key === 'End') nuovo = linguette.length - 1;
                if (nuovo === null) return;
                e.preventDefault();
                attiva(linguette, voci, nuovo, true);
            });
        });

        attiva(linguette, voci, 0, false);
    }

    // Un link come ../jupiter/?tab=grafico#adhd apre la scheda e la linguetta giusta.
    // Senza ?tab, o senza JavaScript, il link porta comunque alla scheda.
    function apriDaUrl() {
        var id = decodeURIComponent((location.hash || '').slice(1));
        if (!id) return;
        var scheda = document.getElementById(id);
        if (!scheda) return;
        var richiesta = new URLSearchParams(location.search).get('tab');
        if (richiesta === 'crisi') richiesta = 'aiuto'; // vecchi link dell'epilessia
        if (richiesta) {
            var tab = scheda.querySelector('.schedario-linguetta[data-chiave="' + richiesta + '"]');
            if (tab) tab.click();
        }
        setTimeout(function () {
            scheda.scrollIntoView({ block: 'start' });
        }, 0);
    }

    function avvia() {
        document.querySelectorAll('.book-card .book-info').forEach(creaSchedario);
        apriDaUrl();
        window.addEventListener('hashchange', apriDaUrl);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', avvia);
    } else {
        avvia();
    }
})();
