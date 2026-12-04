// Comportamenti comuni a tutte le pagine: header su scroll, menu mobile
// accessibile, flip-card attivabili da tastiera e da touch.
// Caricato con <script src="site.js" defer></script>.

(function () {
    'use strict';

    // ---------- Header opaco allo scroll ----------
    const header = document.querySelector('header');
    if (header) {
        const aggiornaHeader = () => {
            header.classList.toggle('scrolled', window.scrollY > 50);
        };
        window.addEventListener('scroll', aggiornaHeader);
        // Anche al caricamento e al ridimensionamento: se la pagina si apre
        // già scorso l'header deve subito avere il suo sfondo
        window.addEventListener('resize', aggiornaHeader);
        aggiornaHeader();
    }

    // ---------- Menu mobile ----------
    const menu = document.querySelector('.mobile-menu');
    const hamburger = document.querySelector('.hamburger');

    // L'attributo inert (tutto il menu fuori dal tab order quando è chiuso)
    // non è supportato ovunque: qui un fallback che toglie e rimette il
    // tabindex sui contenuti del menu.
    const supportaInert = typeof HTMLElement !== 'undefined' && 'inert' in HTMLElement.prototype;

    function rendiMenuInerte(inerte) {
        if (!menu) return;
        if (supportaInert) {
            menu.inert = inerte;
            return;
        }
        menu.querySelectorAll('a, button').forEach(el => {
            if (inerte) {
                if (!el.hasAttribute('tabindex')) {
                    el.dataset.tabindexSalvato = '1';
                    el.setAttribute('tabindex', '-1');
                }
            } else if (el.dataset.tabindexSalvato) {
                el.removeAttribute('tabindex');
                delete el.dataset.tabindexSalvato;
            }
        });
    }

    function setMenuState(open) {
        if (!menu) return;
        menu.classList.toggle('open', open);
        // Blocca lo scroll della pagina quando il menu è aperto
        document.body.style.overflow = open ? 'hidden' : 'auto';
        if (hamburger) hamburger.setAttribute('aria-expanded', open ? 'true' : 'false');
        rendiMenuInerte(!open);
        if (open) {
            const closeBtn = menu.querySelector('.close-btn');
            if (closeBtn) closeBtn.focus();
        }
    }

    window.toggleMenu = function () {
        if (!menu) return;
        setMenuState(!menu.classList.contains('open'));
    };

    if (menu) {
        // Stato iniziale: chiuso e non tabbabile
        setMenuState(false);

        const closeBtn = menu.querySelector('.close-btn');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                setMenuState(false);
                if (hamburger) hamburger.focus();
            });
        }

        // Chiusura automatica al click su una voce
        menu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                setMenuState(false);
            });
        });

        // Escape chiude e restituisce il focus
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && menu.classList.contains('open')) {
                setMenuState(false);
                if (hamburger) hamburger.focus();
            }
        });

        // Focus trap: con il menu aperto, Tab resta dentro il menu
        menu.addEventListener('keydown', (e) => {
            if (e.key !== 'Tab' || !menu.classList.contains('open')) return;
            const focusables = menu.querySelectorAll('a, button');
            if (!focusables.length) return;
            const first = focusables[0];
            const last = focusables[focusables.length - 1];
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        });
    }

    // ---------- Ancore (es. mars/#burnout) ----------
    // Il browser salta all'ancora appena il testo è lì, ma font e immagini
    // possono spostare il layout subito dopo: la scheda finisce altrove e
    // l'header fisso la copre. A fine caricamento riallineiamo lo scroll
    // alla posizione vera dell'elemento, una sola volta e solo se l'utente
    // non ha già iniziato a navigare (scroll manuale, click, tastiera).
    if (window.location.hash) {
        let utenteHaSpostato = false;
        const segnaSpostamento = () => { utenteHaSpostato = true; };
        ['wheel', 'touchmove', 'pointerdown', 'keydown'].forEach(t =>
            window.addEventListener(t, segnaSpostamento, { passive: true, once: true }));

        const riallineaAncora = () => {
            if (utenteHaSpostato) return;
            let id;
            try { id = decodeURIComponent(window.location.hash.slice(1)); }
            catch (e) { id = window.location.hash.slice(1); }
            const target = id && document.getElementById(id);
            if (!target) return;
            // scroll istantaneo: è una correzione, non una navigazione;
            // lo scroll-margin-top (spazio per l'header) viene rispettato
            target.scrollIntoView({ behavior: 'instant', block: 'start' });
        };

        if (document.readyState === 'complete') {
            riallineaAncora();
        } else {
            window.addEventListener('load', riallineaAncora);
        }
        // Secondo passaggio quando i web font sono pronti: i font di riserva
        // hanno metriche diverse e spostano il target di una decina di px
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(riallineaAncora);
        }
    }

    // ---------- Torna su ----------
    const backToTop = document.querySelector('.back-to-top');
    if (backToTop) {
        const aggiornaTornaSu = () => {
            backToTop.classList.toggle('visibile', window.scrollY > 400);
        };
        window.addEventListener('scroll', aggiornaTornaSu, { passive: true });
        aggiornaTornaSu();
        backToTop.addEventListener('click', () => {
            // scroll istantaneo per chi ha disattivato le animazioni
            const soft = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            window.scrollTo({ top: 0, behavior: soft ? 'smooth' : 'auto' });
        });
    }

    // ---------- Form Brevo incorporato ----------
    // Il form non è più un iframe (sul quale il CSS del sito non può agire):
    // è HTML in pagina e viene inviato in AJAX allo stesso endpoint che usava
    // lo script di Brevo — POST a /serve/…?isAjax=1, risposta JSON.
    //
    // L'endpoint di Brevo accetta anche una mail già in lista (upsert) e
    // risponde comunque con success: non dice "utente già iscritto". Qui
    // teniamo quindi traccia delle iscrizioni riuscite da questo browser e,
    // se la mail è già presente, evitiamo il POST e lo diciamo all'utente.
    // Resta fuori dalle iscrizioni fatte da altri dispositivi, che per noi
    // sono indistinguibili dai nuovi arrivi.
    const ISCRITTI_KEY = 'uvdp-breve-iscritti';

    function emailIscritte() {
        try {
            const raw = localStorage.getItem(ISCRITTI_KEY);
            const elenco = raw ? JSON.parse(raw) : [];
            return Array.isArray(elenco) ? elenco : [];
        } catch (e) {
            return [];
        }
    }

    function segnaIscritta(email) {
        if (!email) return;
        try {
            const elenco = emailIscritte();
            if (!elenco.includes(email)) {
                elenco.push(email);
                localStorage.setItem(ISCRITTI_KEY, JSON.stringify(elenco));
            }
        } catch (e) { /* localStorage non disponibile */ }
    }

    function normalizzaEmail(valore) {
        return (valore || '').trim().toLowerCase();
    }

    document.querySelectorAll('form.brevo-form').forEach((form) => {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const msg = form.querySelector('.brevo-messaggio');
            const btn = form.querySelector('.brevo-submit');
            const hp = form.querySelector('input[name="email_address_check"]');
            const emailInput = form.querySelector('input[name="EMAIL"]');
            const email = normalizzaEmail(emailInput && emailInput.value);

            function mostra(tipo, testo) {
                if (!msg) return;
                msg.hidden = false;
                msg.dataset.tipo = tipo;
                msg.textContent = testo;
            }

            // Dice a chi contiene il form come è andata (evento brevo:esito),
            // nel caso una pagina voglia reagire all'iscrizione.
            function notifica(esito, testo) {
                form.dispatchEvent(new CustomEvent('brevo:esito', {
                    bubbles: true,
                    detail: { esito: esito, messaggio: testo, email: email }
                }));
            }

            // Honeypot compilato: è un bot. Fingo il successo e non invio nulla.
            if (hp && hp.value) {
                mostra('ok', 'La tua iscrizione è andata a buon fine.');
                return;
            }

            // Captcha di Brevo (se attivo sul form): senza token non inviamo.
            // Al momento il form servito non lo espone, ma se lo aggiungono
            // deve valere anche per i nostri POST.
            const captchaBox = form.querySelector('.sib-captcha, .g-recaptcha, .g-recaptcha-v3');
            const body = new FormData(form);
            if (captchaBox && window.grecaptcha && typeof window.grecaptcha.getResponse === 'function') {
                const token = window.grecaptcha.getResponse(captchaBox);
                if (!token) {
                    const testo = 'Conferma che non sei un robot e riprova.';
                    mostra('errore', testo);
                    notifica('errore', testo);
                    return;
                }
                if (!body.has('g-recaptcha-response')) {
                    body.append('g-recaptcha-response', token);
                }
            }

            // Mail già iscritta da questo browser: non reinviare, avvisa e basta.
            if (email && emailIscritte().includes(email)) {
                const testo = 'Utente già iscritto: la tua email era già in lista, non è stato necessario aggiungerla di nuovo.';
                mostra('ok', testo);
                notifica('gia-iscritto', testo);
                return;
            }

            // Nuova iscrizione: serve l'opt-in. È validato qui e non con
            // required sul checkbox, così chi è già iscritto non deve
            // spuntarlo di nuovo.
            const optIn = form.querySelector('input[name="OPT_IN"]');
            if (optIn && !optIn.checked) {
                const testo = 'Serve il tuo consenso: spunta la casella dell\'informativa per iscriverti.';
                mostra('errore', testo);
                notifica('errore', testo);
                if (optIn.focus) optIn.focus();
                return;
            }

            if (btn) btn.disabled = true;
            try {
                const res = await fetch(form.action + '?isAjax=1', {
                    method: 'POST',
                    body: body,
                });
                const data = await res.json();
                if (data.redirect) {
                    window.top.location.replace(data.redirect);
                    return;
                }
                if (data.success) {
                    const testo = 'La tua iscrizione è andata a buon fine.';
                    segnaIscritta(email);
                    mostra('ok', testo);
                    notifica('ok', testo);
                    form.reset();
                } else {
                    const erroreCampo = data.errors && Object.values(data.errors)[0];
                    const testo = erroreCampo || data.message || 'La tua iscrizione non è andata a buon fine. Riprova.';
                    // Se un giorno l'endpoint rifiutasse le mail già in lista,
                    // lo trattiamo come "utente già iscritto" e non come errore.
                    if (/already|exist|duplicate/i.test(testo)) {
                        const avviso = 'Utente già iscritto: la tua email era già in lista, non è stato necessario aggiungerla di nuovo.';
                        segnaIscritta(email);
                        mostra('ok', avviso);
                        notifica('gia-iscritto', avviso);
                    } else {
                        mostra('errore', testo);
                        notifica('errore', testo);
                    }
                }
            } catch (err) {
                const testo = 'La tua iscrizione non è andata a buon fine. Riprova.';
                mostra('errore', testo);
                notifica('errore', testo);
            } finally {
                if (btn) btn.disabled = false;
            }
        });
    });

    // ---------- Flip-card (solo homepage) ----------
    // Pattern disclosure: un pulsante sul fronte apre il retro, che contiene
    // i link dei temi. I due pulsanti stanno fuori dalle facce animate, così
    // il focus si sposta subito senza attendere lo scambio di visibility.
    const cards = document.querySelectorAll('.flip-card:not(.card-disble)');
    // Niente return qui: le pagine dei pianeti non hanno flip-card e, con un
    // return anticipato, se ne veniva via tutto lo script (torna su compreso).
    if (cards.length) {

    function closeCard(card, restoreFocus) {
        card.classList.remove('flipped');
        const toggle = card.querySelector('.flip-toggle');
        if (toggle) {
            toggle.setAttribute('aria-expanded', 'false');
            if (restoreFocus) toggle.focus();
        }
    }

    function openCard(card) {
        // Una sola card girata alla volta (comportamento già presente)
        document.querySelectorAll('.flip-card.flipped').forEach(c => {
            if (c !== card) closeCard(c, false);
        });
        card.classList.add('flipped');
        const toggle = card.querySelector('.flip-toggle');
        if (toggle) toggle.setAttribute('aria-expanded', 'true');
        // Il focus va sul pulsante di chiusura: è già visibile e tabbabile
        const closeBtn = card.querySelector('.flip-close');
        if (closeBtn) closeBtn.focus();
    }

    cards.forEach(card => {
        const toggle = card.querySelector('.flip-toggle');
        const closeBtn = card.querySelector('.flip-close');

        if (toggle) {
            toggle.addEventListener('click', (e) => {
                e.stopPropagation();
                if (card.classList.contains('flipped')) {
                    closeCard(card, true);
                } else {
                    openCard(card);
                }
            });
        }

        if (closeBtn) {
            closeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                closeCard(card, true);
            });
        }

        card.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && card.classList.contains('flipped')) {
                closeCard(card, true);
            }
        });
    });
    }
})();

// ---------- Consenso agli analytics ----------
// Google Analytics si carica SOLO dopo un "Accetta" esplicito: prima di
// quel momento non parte nessuna richiesta verso Google e non si imposta
// nessun cookie. Rifiutare è alla pari di accettare. La scelta si ricorda
// nel browser (è un dato tecnico, non serve altro consenso) e si cambia da
// "Gestisci cookie" nel piè di pagina (qualunque elemento con
// data-gestisci-cookie riapre il banner).
(function () {
    'use strict';

    const GA_ID = 'G-GPJ7HE51SH';
    const CHIAVE = 'uvdp-consenso-analytics'; // 'si' | 'no'

    // Radice del sito, ricavata da dove è caricato site.js (sta in radice):
    // così il link alla privacy è giusto da qualunque cartella.
    const questoScript = document.currentScript ||
        Array.from(document.scripts).find((s) => /site\.js(\?|$)/.test(s.src));
    const radice = questoScript && questoScript.src
        ? new URL('./', questoScript.src).href
        : '/';

    let inMemoria = null; // se localStorage non c'è, almeno per questa visita

    function leggi() {
        try {
            const v = localStorage.getItem(CHIAVE);
            if (v === 'si' || v === 'no') return v;
            return inMemoria;
        } catch (e) {
            return inMemoria;
        }
    }

    function salva(v) {
        inMemoria = v;
        try { localStorage.setItem(CHIAVE, v); } catch (e) { /* localStorage non disponibile */ }
    }

    let caricato = false;
    function caricaAnalytics() {
        window['ga-disable-' + GA_ID] = false;
        if (caricato) return;
        caricato = true;
        window.dataLayer = window.dataLayer || [];
        window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
        window.gtag('js', new Date());
        window.gtag('config', GA_ID);
        const s = document.createElement('script');
        s.async = true;
        s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
        document.head.appendChild(s);
    }

    // Chi revoca: smettiamo di inviare e cancelliamo i cookie di Analytics
    // che il browser ha già.
    function fermaAnalytics() {
        window['ga-disable-' + GA_ID] = true;
        const nomi = document.cookie.split(';')
            .map((c) => c.split('=')[0].trim())
            .filter((n) => n === '_ga' || n.indexOf('_ga_') === 0);
        const parti = location.hostname.split('.');
        const domini = [location.hostname];
        for (let i = 0; i < parti.length - 1; i++) domini.push('.' + parti.slice(i).join('.'));
        const scaduto = '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
        nomi.forEach((n) => {
            document.cookie = n + scaduto;
            domini.forEach((d) => { document.cookie = n + scaduto + '; domain=' + d; });
        });
    }

    function chiudiBanner(banner, ritorno) {
        banner.remove();
        if (ritorno && ritorno.focus) ritorno.focus();
    }

    function mostraBanner(daElemento) {
        if (document.querySelector('.cookie-banner')) return;

        const banner = document.createElement('div');
        banner.className = 'cookie-banner';
        banner.setAttribute('role', 'region');
        banner.setAttribute('aria-label', 'Preferenze sui cookie');

        const testo = document.createElement('p');
        testo.className = 'cookie-testo';
        testo.appendChild(document.createTextNode(
            'Uso Google Analytics, solo se accetti, per capire quali pagine vengono lette. ' +
            'Il passaporto non c\'entra: nome e lune scelte non vengono mai inviati. '));
        const link = document.createElement('a');
        link.href = new URL('privacy/', radice).href;
        link.textContent = 'Privacy e cookie';
        testo.appendChild(link);

        const azioni = document.createElement('div');
        azioni.className = 'cookie-azioni';
        [['no', 'Rifiuta'], ['si', 'Accetta']].forEach(([scelta, etichetta]) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'cookie-btn';
            b.textContent = etichetta;
            b.addEventListener('click', () => {
                salva(scelta);
                if (scelta === 'si') caricaAnalytics(); else fermaAnalytics();
                chiudiBanner(banner, daElemento);
            });
            azioni.appendChild(b);
        });

        banner.appendChild(testo);
        banner.appendChild(azioni);
        document.body.appendChild(banner);
        // Se l'ha aperto l'utente dal piè di pagina, la tastiera passa al banner
        if (daElemento) azioni.querySelector('button').focus();
    }

    document.addEventListener('click', (e) => {
        const t = e.target.closest('[data-gestisci-cookie]');
        if (!t) return;
        e.preventDefault();
        mostraBanner(t);
    });

    const scelta = leggi();
    if (scelta === 'si') caricaAnalytics();
    else if (scelta === null) mostraBanner(null);
})();
