/* Ricerca nell'indice delle lune: filtra mentre si scrive, senza accenti e
   senza maiuscole. Senza JavaScript l'elenco resta completo. */
(function () {
    'use strict';
    var campo = document.getElementById('cerca-luna');
    if (!campo) return;
    var voci = Array.prototype.slice.call(document.querySelectorAll('.indice-lista li'));
    var gruppi = Array.prototype.slice.call(document.querySelectorAll('.indice-lettera'));
    var vuoto = document.getElementById('indice-vuoto');
    var conteggio = document.getElementById('indice-conteggio');
    function norm(t) {
        return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    }
    function filtra() {
        var q = norm(campo.value.trim());
        var tot = 0;
        voci.forEach(function (li) {
            var ok = !q || li.getAttribute('data-cerca').indexOf(q) !== -1;
            li.hidden = !ok;
            if (ok) tot++;
        });
        gruppi.forEach(function (g) {
            g.hidden = !g.querySelector('li:not([hidden])');
        });
        vuoto.hidden = tot !== 0;
        conteggio.textContent = tot === 1 ? '1 luna' : tot + ' lune';
    }
    campo.addEventListener('input', filtra);
})();
