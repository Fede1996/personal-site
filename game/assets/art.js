/* ART — icone vettoriali delle carte (sostituiscono le emoji).
   Stile: sagome piene con contorno scuro, viewBox 64x64, palette fissa (classi sotto).
   API: artHtml(chiave | 'a+b' | 'a+spark')  → <svg> pronto per .win
        godIcon(idRuna)                       → <svg> per le gemme-runa
        ART_ICONS                             → { chiave: corpoSvg } */
(function () {
  const css = `.ico{display:block;width:100%;height:100%}
.ico *{fill:#f4e7c8;stroke:#180c22;stroke-width:2.2;stroke-linejoin:round;stroke-linecap:round}
.ico .n{fill:none}.ico .k{fill:#2a1636}.ico .r{fill:#d6334a}.ico .y{fill:#f0c24a}.ico .o{fill:#f08a3a}.ico .g{fill:#5bbf7a}
.ico .b{fill:#5aa9ff}.ico .p{fill:#e58ab0}.ico .v{fill:#9b6bd6}.ico .m{fill:#b8c2d6}.ico .s{fill:#f0c9a0}.ico .w{fill:#fff}
.ico .br{fill:#8a5a3a}.ico .d{fill:#8e8a99}.ico .t{fill:#5fc2b8}.ico .fi{stroke:none}.ico .th{stroke:#180c22}
.win>.icoo{padding:5px;box-sizing:border-box;filter:drop-shadow(0 2px 3px #000a)}
.ico.gic{display:inline-block;width:1.15em;height:1.15em;vertical-align:-.2em}.rgem>.ico.gic{width:100%;height:100%;padding:2px;box-sizing:border-box}.god .ic>.ico.gic{width:104%;height:104%}.slot>.ico.gic{width:92%;height:92%}.myhero .ico.gic,.rgem>.ico.gic{vertical-align:baseline}.necroart .ico{width:62%;height:62%}.necro .eye .ico.gic{width:1.2em;height:1.2em;vertical-align:middle}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // tubo con contorno: tratto spesso scuro + tratto colorato sopra
  const T = (d, col, w = 7) => `<path class="n" style="stroke:#180c22;stroke-width:${w + 4.4}" d="${d}"/><path class="n" style="stroke:${col};stroke-width:${w}" d="${d}"/>`;
  const Z = (x, y, s) => T(`M${x} ${y} h${s} l${-s} ${s} h${s}`, '#f4e7c8', 3.4);
  const FACE = (skin, eyes, mouth, extra = '') => `<circle class="${skin}" cx="32" cy="33" r="22"/>${extra}${eyes}${mouth}`;
  const SLEEPY = '<path class="n" d="M19 31 q5 5 10 0 M35 31 q5 5 10 0"/>';
  const rot = (a, x, y, body) => `<g transform="rotate(${a} ${x} ${y})">${body}</g>`;
  const sc = (s, x, y, body) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
  const petals = (n, cls, r, d) => Array.from({ length: n }, (_, i) => rot(i * 360 / n, 32, 32, `<ellipse class="${cls}" cx="32" cy="${32 - d}" rx="${r}" ry="${r * 1.25}"/>`)).join('');
  const goblet = `<path class="y" d="M-9 0 H9 C9 14 4 20 0 20 C-4 20 -9 14 -9 0Z"/><path class="w" style="opacity:.55" d="M-9 0 H9 C9 5 8 8 7 9 H-7 C-8 8 -9 5 -9 0Z"/><path class="n" d="M0 20 V34 M-8 36 H8"/>`;
  const demon = (col) => `<path class="${col}" d="M10 28 C10 14 54 14 54 28 V40 C54 52 44 58 32 58 C20 58 10 52 10 40Z"/>
    <path class="y" d="M10 26 L6 6 L22 18Z M54 26 L58 6 L42 18Z"/><path class="n" d="M18 28 L28 33 M46 28 L36 33"/>
    <circle class="y" cx="23" cy="35" r="3.6"/><circle class="y" cx="41" cy="35" r="3.6"/><circle class="k" cx="23" cy="35" r="1.4"/><circle class="k" cx="41" cy="35" r="1.4"/>
    <path class="w" d="M20 46 Q32 54 44 46 L41 53 L37 48 L32 54 L27 48 L23 53Z"/>`;

  const ICONS = {
    quill: `<path d="M52 6 C34 8 22 22 18 42 L12 54 L24 48 C42 44 54 28 52 6Z"/><path class="n" d="M52 6 L14 52 M40 14 L34 24 M46 24 L38 32"/><circle class="k" cx="12" cy="55" r="3.2"/>`,
    drop: `<path class="b" d="M32 6 C44 22 52 31 52 40 A20 20 0 0 1 12 40 C12 31 20 22 32 6Z"/><path class="n" style="stroke:#fff" d="M22 40 a10 10 0 0 0 8 10"/>`,
    blood: `<path class="r" d="M32 4 C42 18 50 27 50 37 A18 18 0 0 1 14 37 C14 27 22 18 32 4Z"/><path class="n" style="stroke:#ffb4bd" d="M23 38 a9 9 0 0 0 7 9"/><path class="r" d="M52 40 C56 46 58 49 58 52 A6 6 0 0 1 46 52 C46 49 48 46 52 40Z"/>`,
    scroll: `<rect x="16" y="14" width="32" height="36"/><path class="n" d="M22 24 H42 M22 31 H42 M22 38 H36"/><rect class="y" x="10" y="8" width="44" height="9" rx="4.5"/><rect class="y" x="10" y="47" width="44" height="9" rx="4.5"/>`,
    page: `<path d="M16 6 H38 L50 18 V52 L44 58 L38 52 L32 58 L26 52 L20 58 L16 54Z"/><path class="n" d="M38 6 V18 H50 M22 28 H42 M22 36 H42 M22 44 H34"/>`,
    worm: `${T('M10 50 C18 30 32 58 42 38 C46 30 42 22 34 20', '#d98aa0', 12)}<circle class="p" cx="32" cy="20" r="11"/><path class="w" d="M24 20 L28 26 L32 20 L36 26 L40 20 L38 14 H26Z"/><circle class="k" cx="27" cy="13" r="2"/><circle class="k" cx="37" cy="13" r="2"/>`,
    dog: `<path d="M16 24 C6 22 4 40 14 44 L18 34Z"/><path d="M48 24 C58 22 60 40 50 44 L46 34Z"/><path d="M16 22 C16 8 48 8 48 22 V38 C48 50 40 56 32 56 C24 56 16 50 16 38Z"/><path class="s" d="M22 40 C26 34 38 34 42 40 C42 50 22 50 22 40Z"/><circle class="k" cx="25" cy="27" r="2.6"/><circle class="k" cx="39" cy="27" r="2.6"/><path class="k" d="M27 38 H37 L32 44Z"/><path class="r" d="M29 47 H35 V53 A3 3 0 0 1 29 53Z"/>`,
    elder: `<path class="w" d="M14 40 C12 14 52 14 50 40 C50 56 40 60 32 60 C24 60 14 56 14 40Z"/><circle class="s" cx="32" cy="30" r="15"/><rect class="k" x="15" y="25" width="34" height="8" rx="2"/><path class="n" d="M49 29 L56 36 M49 29 L57 26"/><path class="w" d="M20 40 C22 54 42 54 44 40 C38 44 26 44 20 40Z"/><path class="n" d="M28 44 Q32 46 36 44"/>`,
    dagger: rot(45, 32, 32, `<path class="m" d="M32 2 L38 38 H26Z"/><path class="n" d="M32 6 V36"/><rect class="y" x="19" y="38" width="26" height="5" rx="2"/><rect class="br" x="29" y="43" width="6" height="12" rx="1"/><circle class="y" cx="32" cy="58" r="3.5"/>`),
    target: `<circle cx="30" cy="34" r="24"/><circle class="r" cx="30" cy="34" r="17"/><circle cx="30" cy="34" r="10"/><circle class="r" cx="30" cy="34" r="4"/><path class="n" d="M30 34 L56 8"/><path class="y" d="M56 8 L48 8 L52 12Z M56 8 L56 16 L52 12Z"/>`,
    wave: `<path class="b" d="M4 30 C12 12 28 10 36 22 C30 20 26 24 28 30 C32 28 40 30 40 38 C46 28 52 24 60 28 V56 H4Z"/><path class="w" style="opacity:.8" d="M4 40 C14 32 22 46 32 40 S50 34 60 42 V47 C50 40 42 50 32 46 S14 38 4 47Z"/>`,
    knife: `<path class="m" d="M26 4 C46 12 50 34 40 42 L26 42Z"/><path class="n" d="M32 12 C40 20 40 32 34 38"/><rect class="y" x="22" y="42" width="22" height="5" rx="2"/><rect class="br" x="27" y="47" width="10" height="13" rx="2"/>`,
    crown: `<path class="y" d="M8 48 L6 18 L21 31 L32 10 L43 31 L58 18 L56 48Z"/><rect class="y" x="8" y="44" width="48" height="10" rx="2"/><circle class="r" cx="20" cy="49" r="2.6"/><circle class="b" cx="32" cy="49" r="2.6"/><circle class="r" cx="44" cy="49" r="2.6"/><circle class="r" cx="32" cy="8" r="3"/>`,
    trident: `<path class="n" d="M32 14 V60"/>${T("M14 8 V26 C14 38 50 38 50 26 V8", "#f0c24a", 5)}<path class="y" d="M32 2 L40 16 H24Z M14 2 L20 12 H8Z M50 2 L56 12 H44Z"/><path class="y" d="M26 56 H38 L35 62 H29Z"/>`,
    openbook: `<path d="M5 14 C16 9 26 11 32 18 V55 C26 48 16 46 5 50Z"/><path d="M59 14 C48 9 38 11 32 18 V55 C38 48 48 46 59 50Z"/><path class="n" d="M11 22 C17 20 22 21 26 24 M11 30 C17 28 22 29 26 32 M11 38 C17 36 22 37 26 40 M53 22 C47 20 42 21 38 24 M53 30 C47 28 42 29 38 32 M53 38 C47 36 42 37 38 40"/>`,
    galaxy: `<circle class="k" cx="32" cy="32" r="26"/>${T('M32 32 a4 4 0 0 1 8 0 a8 8 0 0 1 -16 0 a12 12 0 0 1 24 0 a16 16 0 0 1 -32 0', '#9b6bd6', 4)}<circle class="w fi" cx="14" cy="16" r="1.6"/><circle class="w fi" cx="50" cy="12" r="1.4"/><circle class="w fi" cx="54" cy="46" r="1.8"/><circle class="w fi" cx="18" cy="52" r="1.4"/><circle class="y" cx="32" cy="32" r="3"/>`,
    masks: `${sc(.82, 2, 2, `<path class="v" d="M6 10 H36 V30 C36 44 28 50 21 50 C14 50 6 44 6 30Z"/><path class="k" d="M12 24 L20 28 L12 30Z M30 24 L22 28 L30 30Z"/><path class="n" d="M14 38 Q21 34 28 38"/>`)}${sc(.9, 20, 12, `<path d="M6 10 H36 V30 C36 44 28 50 21 50 C14 50 6 44 6 30Z"/><path class="k" d="M11 22 Q16 18 20 24 Q16 29 11 26Z M31 22 Q26 18 22 24 Q26 29 31 26Z"/><path class="n" d="M12 36 Q21 46 30 36"/>`)}`,
    skull: `<path d="M32 6 C16 6 8 18 8 30 C8 38 12 42 16 44 V54 H48 V44 C52 42 56 38 56 30 C56 18 48 6 32 6Z"/><circle class="k" cx="22" cy="30" r="7"/><circle class="k" cx="42" cy="30" r="7"/><path class="k" d="M32 38 L28 46 H36Z"/><path class="n" d="M24 54 V46 M32 54 V50 M40 54 V46"/>`,
    sprig: `<path class="n" d="M14 58 C18 40 30 24 48 8"/><ellipse class="g" cx="22" cy="42" rx="5.5" ry="10" transform="rotate(-50 22 42)"/><ellipse class="g" cx="36" cy="22" rx="5.5" ry="10" transform="rotate(-40 36 22)"/><ellipse class="g" cx="32" cy="46" rx="5.5" ry="10" transform="rotate(40 32 46)"/><ellipse class="g" cx="46" cy="30" rx="5.5" ry="10" transform="rotate(45 46 30)"/><ellipse class="g" cx="50" cy="12" rx="4" ry="8" transform="rotate(30 50 12)"/>`,
    flower: `${petals(5, 'p', 9, 15)}<circle class="y" cx="32" cy="32" r="7"/>`,
    bloom: `${petals(6, 'r', 8, 16)}${petals(6, 'p', 5, 10)}<circle class="y" cx="32" cy="32" r="4"/>`,
    meat: `<path class="n" d="M38 38 L54 54"/><circle cx="53" cy="48" r="6"/><circle cx="59" cy="55" r="5.5"/><ellipse class="br" cx="26" cy="26" rx="24" ry="19" transform="rotate(-35 26 26)"/><ellipse class="o" cx="24" cy="24" rx="17" ry="12" transform="rotate(-35 24 24)"/><path class="n" style="stroke:#fff;opacity:.6" d="M12 28 C14 18 24 12 32 14"/>`,
    steak: `<path class="r" d="M10 30 C8 14 28 6 42 10 C56 14 58 36 48 48 C38 58 14 54 10 30Z"/><path class="n" style="stroke:#ffd0d6" d="M20 22 C26 18 34 20 38 26 M22 36 C28 32 36 36 40 42"/><circle cx="42" cy="22" r="5"/><circle class="k" cx="42" cy="22" r="1.5"/>`,
    oni: demon('r'),
    imp: demon('v'),
    zzz: `${Z(10, 38, 16)}${Z(30, 22, 12)}${Z(46, 8, 8)}`,
    moon: `<path class="y" d="M40 6 A26 26 0 1 0 58 44 A21 21 0 0 1 40 6Z"/><circle class="w fi" cx="48" cy="18" r="1.8"/><circle class="w fi" cx="56" cy="30" r="1.4"/>`,
    flame: `<path class="o" d="M32 4 C34 16 48 22 48 38 A16 16 0 0 1 16 38 C16 30 22 28 24 18 C28 22 30 20 32 4Z"/><path class="y" d="M32 28 C34 36 40 38 40 44 A8 8 0 0 1 24 44 C24 38 30 36 32 28Z"/>`,
    book: `<rect class="r" x="14" y="6" width="36" height="50" rx="3"/><path class="w" d="M50 9 H54 V54 H50Z"/><path class="y" d="M14 14 H50 M14 48 H50"/><path class="y" d="M32 22 l5 8 -5 8 -5 -8Z"/>`,
    toast: `${rot(-16, 32, 32, `<g transform="translate(20 8)">${goblet}</g>`)}${rot(16, 32, 32, `<g transform="translate(44 8)">${goblet}</g>`)}<circle class="y fi" cx="32" cy="8" r="2"/>`,
    candle: `<path class="y" d="M32 4 C36 10 38 12 38 17 A6 6 0 0 1 26 17 C26 12 30 10 32 4Z"/><rect x="24" y="22" width="16" height="30"/><path class="w" d="M26 28 C26 34 30 34 30 30 V24 H26Z"/><path class="y" d="M12 52 H52 L48 58 H16Z"/>`,
    spiral: `<circle class="k" cx="32" cy="32" r="26"/>${T('M32 32 a4 4 0 0 1 8 0 a8 8 0 0 1 -16 0 a12 12 0 0 1 24 0 a16 16 0 0 1 -32 0', '#e58ab0', 4)}`,
    fox: `<path class="o" d="M10 10 L26 22 H38 L54 10 V36 C54 48 44 56 32 56 C20 56 10 48 10 36Z"/><path d="M20 40 C26 34 38 34 44 40 C42 52 22 52 20 40Z"/><circle class="k" cx="23" cy="30" r="2.6"/><circle class="k" cx="41" cy="30" r="2.6"/><path class="k" d="M28 41 H36 L32 46Z"/>`,
    seal: `<path class="r" d="M32 4 L38 10 L46 8 L48 16 L56 20 L52 28 L58 34 L52 40 L54 48 L46 50 L42 58 L34 54 L28 58 L22 52 L14 52 L14 44 L6 38 L12 30 L8 22 L16 18 L16 10 L24 10Z"/><circle class="n" style="stroke:#7a1424" cx="32" cy="32" r="15"/><path class="n" style="stroke:#7a1424" d="M32 20 V44 M20 32 H44"/>`,
    axe: rot(35, 32, 32, `<rect class="br" x="30" y="6" width="5" height="54" rx="2"/><path class="m" d="M35 10 C54 6 58 26 50 36 C48 30 42 28 35 28Z"/><path class="n" d="M39 14 C48 14 52 22 48 30"/>`),
    swords: `${rot(45, 32, 32, `<path class="w" d="M32 0 L40 40 H24Z"/><rect class="y" x="19" y="40" width="26" height="6" rx="2"/><rect class="br" x="29.5" y="45" width="5" height="11" rx="1"/>`)}${rot(-45, 32, 32, `<path class="w" d="M32 0 L40 40 H24Z"/><rect class="y" x="19" y="40" width="26" height="6" rx="2"/><rect class="br" x="29.5" y="45" width="5" height="11" rx="1"/>`)}`,
    twice: `<g transform="translate(-9 4)"><path class="m" d="M32 2 L39 38 H25Z"/><rect class="d" x="19" y="38" width="26" height="5" rx="2"/><rect class="br" x="29.5" y="42" width="5" height="11" rx="1"/></g><g transform="translate(9 -2)"><path class="w" d="M32 2 L39 38 H25Z"/><rect class="y" x="19" y="38" width="26" height="5" rx="2"/><rect class="br" x="29.5" y="42" width="5" height="11" rx="1"/></g>`,
    horn: `<path class="y" d="M6 28 H20 L50 12 V52 L20 36 H6Z"/><path class="n" d="M20 28 V36"/><path class="r" d="M50 12 L58 8 V56 L50 52Z"/><path class="n" style="stroke:#f4e7c8" d="M30 24 V40"/>`,
    scepter: rot(40, 32, 32, `<rect class="k" x="29" y="16" width="6" height="44" rx="2"/><rect class="y" x="27" y="26" width="10" height="4"/><rect class="y" x="27" y="46" width="10" height="4"/><circle class="v" cx="32" cy="12" r="9"/><path class="n" style="stroke:#fff;opacity:.7" d="M27 10 a6 6 0 0 1 4 -4"/>`),
    map: `<path d="M6 14 L22 8 L42 14 L58 8 V50 L42 56 L22 50 L6 56Z"/><path class="n" d="M22 8 V50 M42 14 V56"/><path class="n" style="stroke-dasharray:3 4" d="M12 44 C20 30 30 40 36 28 C40 22 48 26 52 20"/><path class="r" d="M46 36 l8 8 M54 36 l-8 8" style="stroke:#d6334a;stroke-width:3.5"/>`,
    burst: `<path class="o" d="M32 2 L38 20 L56 12 L44 28 L62 34 L42 40 L52 58 L34 48 L26 62 L22 44 L4 50 L16 36 L2 26 L22 24 L18 6 L30 18Z"/><path class="y" d="M32 16 L36 28 L48 26 L40 34 L46 46 L34 40 L28 50 L26 38 L14 36 L24 30 L22 18 L30 26Z"/>`,
    wizard: `<path class="b" d="M32 2 L47 30 H17Z"/><ellipse class="b" cx="32" cy="31" rx="23" ry="5.5"/><circle class="s" cx="32" cy="42" r="11"/><circle class="k fi" cx="27.5" cy="41" r="1.7"/><circle class="k fi" cx="36.5" cy="41" r="1.7"/><path class="w" d="M21 44 C22 62 42 62 43 44 C38 50 26 50 21 44Z"/><path class="y" d="M32 14 l2.4 5 5.4 .6 -4 3.6 1.2 5.4 -5 -2.8 -5 2.8 1.2 -5.4 -4 -3.6 5.4 -.6Z" style="transform:scale(.5);transform-origin:32px 20px"/>`,
    coin: `<circle class="y" cx="32" cy="32" r="24"/><circle class="n" cx="32" cy="32" r="16"/><path class="n" d="M32 22 V42 M25 27 H39 M25 37 H39"/><path class="n" style="stroke:#fff;opacity:.6" d="M14 24 C16 18 20 14 26 12"/>`,
    monocle: `${FACE('s', '<circle class="k" cx="23" cy="32" r="2.6"/><circle class="k" cx="41" cy="32" r="2.6"/>', '<path class="n" d="M25 45 Q32 50 39 45"/>')}<circle class="n" style="stroke:#f0c24a;stroke-width:3" cx="41" cy="32" r="8.5"/><path class="n" style="stroke:#f0c24a" d="M44 40 C52 50 50 58 58 58"/><path class="n" d="M17 22 Q23 18 28 22 M36 22 Q42 18 48 22"/>`,
    thief: `<path class="k" d="M10 34 C8 14 56 14 54 34 C54 50 44 58 32 58 C20 58 10 50 10 34Z"/><path class="s" d="M14 30 H50 V40 H14Z"/><circle class="k" cx="24" cy="35" r="2.6"/><circle class="k" cx="40" cy="35" r="2.6"/><path class="r" d="M10 26 H54 V30 H10Z"/><path class="r" d="M54 26 L62 22 M54 29 L62 34"/>`,
    joker: rot(-10, 32, 32, `<rect class="w" x="12" y="4" width="40" height="56" rx="5"/><path class="v" d="M32 14 L44 32 L32 50 L20 32Z"/><path class="y" d="M32 24 l2.5 5.5 6 .5 -4.5 4 1.5 6 -5.5 -3.5 -5.5 3.5 1.5 -6 -4.5 -4 6 -.5Z"/>`),
    up: `<path class="g" d="M32 4 L56 30 H42 V58 H22 V30 H8Z"/><path class="w" style="opacity:.5" d="M32 12 L44 26 H38 V50 H34 V26 H26Z"/>`,
    swap: `${T('M12 30 A20 20 0 0 1 48 22', '#e58ab0', 5)}<path class="p" d="M52 10 V30 H34Z"/>${T('M52 34 A20 20 0 0 1 16 42', '#5fc2b8', 5)}<path class="t" d="M12 54 V34 H30Z"/>`,
    mirror: `<ellipse class="y" cx="32" cy="28" rx="19" ry="24"/><ellipse class="b" style="fill:#bfe4ff" cx="32" cy="28" rx="14" ry="19"/><path class="n" style="stroke:#fff;stroke-width:3" d="M23 20 C25 15 29 12 33 12"/><path class="y" d="M26 52 H38 L42 60 H22Z"/>`,
    web: `<g class="n" style="opacity:1">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path class="n" style="stroke:#f4e7c8;stroke-width:2" d="M32 32 L${(32 + 28 * Math.cos(i * Math.PI / 4)).toFixed(1)} ${(32 + 28 * Math.sin(i * Math.PI / 4)).toFixed(1)}"/>`).join('')}${[8, 15, 22].map(r => `<path class="n" style="stroke:#f4e7c8;stroke-width:2" d="${[0, 1, 2, 3, 4, 5, 6, 7].map(i => (i ? 'L' : 'M') + (32 + r * Math.cos(i * Math.PI / 4)).toFixed(1) + ' ' + (32 + r * Math.sin(i * Math.PI / 4)).toFixed(1)).join('')}Z"/>`).join('')}</g>`,
    coffin: `<path class="br" d="M23 4 H41 L52 20 L42 60 H22 L12 20Z"/><path class="y" d="M32 14 V46 M24 24 H40"/>`,
    idol: `<path class="d" d="M18 4 H46 L48 40 C48 52 40 60 32 60 C24 60 16 52 16 40Z"/><path class="n" d="M20 20 H44 M30 22 L28 38 H36"/><path class="k" d="M20 22 H29 V28 H20Z M35 22 H44 V28 H35Z"/><path class="n" d="M24 48 H40"/>`,
    bed: `<rect class="br" x="6" y="12" width="6" height="42" rx="2"/><rect x="12" y="34" width="46" height="12" rx="3"/><rect class="v" x="26" y="28" width="32" height="18" rx="4"/><rect class="w" x="14" y="26" width="14" height="10" rx="4"/><path class="n" d="M6 54 H58"/>`,
    sleepy: `${FACE('s', SLEEPY, '<path class="n" d="M27 44 q5 3 10 0"/>')}${Z(42, 6, 10)}`,
    drowsy: `${FACE('s', SLEEPY, '<path class="n" d="M27 45 q5 -2 10 0"/>', '')}<circle class="b" cx="44" cy="40" r="5"/>${Z(42, 4, 9)}`,
    yawn: `${FACE('s', '<path class="n" d="M19 29 q5 5 10 0 M35 29 q5 5 10 0"/>', '<ellipse class="k" cx="32" cy="44" rx="6" ry="8"/>')}`,
    angry: `${FACE('r', '<circle class="k" cx="23" cy="34" r="2.8"/><circle class="k" cx="41" cy="34" r="2.8"/><path class="n" d="M15 24 L28 30 M49 24 L36 30"/>', '<path class="n" d="M24 48 Q32 40 40 48"/>')}`,
    fog: `<path class="b" style="fill:#c9d4e8" d="M8 22 H44 A7 7 0 0 0 44 8 A10 10 0 0 0 26 10 A7 7 0 0 0 8 22Z"/><path style="fill:#dce4f2" d="M20 40 H56 A7 7 0 0 0 56 26 A10 10 0 0 0 38 28 A7 7 0 0 0 20 40Z"/><path style="fill:#c9d4e8" d="M6 58 H40 A7 7 0 0 0 40 44 A10 10 0 0 0 22 46 A7 7 0 0 0 6 58Z"/>`,
    amphora: `<path class="o" d="M24 4 H40 V12 C52 16 56 30 50 42 C46 52 40 58 32 58 C24 58 18 52 14 42 C8 30 12 16 24 12Z"/><path class="n" d="M16 28 H48 M18 40 H46"/><path class="n" d="M14 18 C4 18 4 34 14 34 M50 18 C60 18 60 34 50 34"/>`,
    notes: `<path class="n" d="M22 48 V14 L48 8 V42"/><path class="k" d="M22 16 L48 10 V18 L22 24Z"/><ellipse class="k" cx="16" cy="48" rx="8" ry="6"/><ellipse class="k" cx="42" cy="42" rx="8" ry="6"/>`,
    lion: `<circle class="br" cx="32" cy="32" r="27"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `<circle class="br" cx="${(32 + 25 * Math.cos(i * Math.PI / 5)).toFixed(1)}" cy="${(32 + 25 * Math.sin(i * Math.PI / 5)).toFixed(1)}" r="7"/>`).join('')}<circle class="br" cx="32" cy="32" r="25"/><circle class="y" cx="32" cy="34" r="17"/><circle class="k" cx="25" cy="30" r="2.4"/><circle class="k" cx="39" cy="30" r="2.4"/><path class="k" d="M28 38 H36 L32 43Z"/><path class="n" d="M32 43 V47 M26 49 Q32 52 38 49"/>`,
    throne: `<path class="r" d="M16 4 H48 V32 H52 V42 H48 V60 H42 V42 H22 V60 H16 V42 H12 V32 H16Z"/><path class="n" d="M16 32 H48"/><path class="y" d="M32 10 l4 7 -4 7 -4 -7Z"/>`,
    suitcase: `<path class="n" d="M22 18 V10 H42 V18"/><rect class="br" x="6" y="18" width="52" height="38" rx="5"/><path class="n" d="M6 34 H58"/><rect class="y" x="26" y="30" width="12" height="8" rx="2"/><path class="y" d="M12 18 V56 M52 18 V56"/>`,
    gift: `<rect class="r" x="8" y="26" width="48" height="30" rx="3"/><rect class="r" x="6" y="18" width="52" height="12" rx="3"/><path class="y" d="M28 18 H36 V56 H28Z"/><path class="y" d="M32 18 C20 4 8 12 18 18Z M32 18 C44 4 56 12 46 18Z"/>`,
    pig: `<path class="p" d="M10 22 L16 8 L28 16 H36 L48 8 L54 22 C58 38 48 56 32 56 C16 56 6 38 10 22Z"/><ellipse class="p" style="fill:#f4a8c6" cx="32" cy="40" rx="11" ry="8"/><circle class="k" cx="28" cy="40" r="1.8"/><circle class="k" cx="36" cy="40" r="1.8"/><circle class="k" cx="22" cy="28" r="2.4"/><circle class="k" cx="42" cy="28" r="2.4"/>`,
    plate: `<circle cx="33" cy="32" r="20"/><circle class="n" cx="33" cy="32" r="13"/><path class="m" d="M7 8 V20 C7 24 13 24 13 20 V8 M10 8 V58"/><path class="m" d="M56 8 C50 14 50 26 54 30 V58 H58 V8Z"/>`,
    cabinet: `<rect class="d" x="10" y="6" width="44" height="52" rx="3"/><path class="n" d="M10 23 H54 M10 40 H54"/><rect class="y" x="26" y="12" width="12" height="4" rx="2"/><rect class="y" x="26" y="29" width="12" height="4" rx="2"/><rect class="y" x="26" y="46" width="12" height="4" rx="2"/>`,
    pair: `<circle class="d" cx="22" cy="20" r="10"/><path class="d" d="M4 54 C4 38 12 32 22 32 C32 32 40 38 40 54Z"/><circle cx="43" cy="22" r="10"/><path d="M26 56 C26 40 34 34 43 34 C52 34 60 40 60 56Z"/>`,
    rat: `<circle class="d" cx="14" cy="16" r="10"/><circle class="p" cx="14" cy="16" r="5"/><circle class="d" cx="50" cy="16" r="10"/><circle class="p" cx="50" cy="16" r="5"/><path class="d" d="M14 24 C14 18 50 18 50 24 C52 36 44 56 32 58 C20 56 12 36 14 24Z"/><path class="p" d="M32 58 L26 46 H38Z"/><circle class="k" cx="24" cy="32" r="2.4"/><circle class="k" cx="40" cy="32" r="2.4"/><path class="n" d="M18 44 L4 42 M18 48 L4 52 M46 44 L60 42 M46 48 L60 52"/>`,
    squid: `<path class="v" d="M32 2 C46 10 50 26 46 38 H18 C14 26 18 10 32 2Z"/>${[14, 24, 32, 40, 50].map((x, i) => T(`M${x} 38 C${x - 4} 48 ${x + 4} 52 ${x} 60`, '#9b6bd6', 5)).join('')}<circle class="w" cx="25" cy="26" r="5"/><circle class="w" cx="39" cy="26" r="5"/><circle class="k" cx="25" cy="27" r="2"/><circle class="k" cx="39" cy="27" r="2"/>`,
    bust: `<circle class="v" cx="32" cy="22" r="13"/><path class="v" d="M8 58 C8 38 18 34 32 34 C46 34 56 38 56 58Z"/><path class="n" style="stroke:#f4e7c8;opacity:.7" d="M26 20 q6 4 12 0"/>`,
    paw: `<path class="k" d="M32 30 C22 30 14 42 18 50 C21 56 28 52 32 52 C36 52 43 56 46 50 C50 42 42 30 32 30Z"/><ellipse class="k" cx="14" cy="26" rx="5.5" ry="7.5" transform="rotate(-20 14 26)"/><ellipse class="k" cx="25" cy="14" rx="5.5" ry="8"/><ellipse class="k" cx="39" cy="14" rx="5.5" ry="8"/><ellipse class="k" cx="50" cy="26" rx="5.5" ry="7.5" transform="rotate(20 50 26)"/>`,
    larva: `${[[10, 46, 7], [20, 40, 8], [31, 34, 9], [42, 28, 10]].map(([x, y, r]) => `<circle class="g" cx="${x}" cy="${y}" r="${r}"/>`).join('')}<circle class="g" cx="50" cy="22" r="11"/><circle class="k" cx="47" cy="19" r="2.4"/><circle class="k" cx="55" cy="19" r="2.4"/><path class="n" d="M47 27 Q51 30 55 27 M46 12 L42 5 M54 12 L58 5"/>`,
    spider: `${[[-1, 18], [-1, 28], [-1, 38], [-1, 46], [1, 18], [1, 28], [1, 38], [1, 46]].map(([s, y]) => `<path class="n" d="M32 32 L${32 + s * 16} ${y - 12} L${32 + s * 28} ${y + 6}"/>`).join('')}<circle class="k" cx="32" cy="42" r="12"/><circle class="k" cx="32" cy="24" r="8"/><circle class="r" cx="29" cy="22" r="2"/><circle class="r" cx="35" cy="22" r="2"/><path class="r" d="M32 36 l3 5 -3 5 -3 -5Z"/>`,
    books: `<rect class="r" x="8" y="42" width="48" height="14" rx="2"/><rect class="b" x="12" y="27" width="42" height="14" rx="2"/><rect class="g" x="6" y="12" width="44" height="14" rx="2"/><path class="y" d="M14 42 V56 M18 27 V41 M12 12 V26"/><path class="n" d="M26 49 H48 M30 34 H46 M24 19 H42"/>`,
    blot: `<path style="fill:#1a0c2a;stroke:#9b6bd6" d="M32 8 C44 4 56 16 52 28 C60 34 56 48 46 48 C46 56 40 62 34 56 C28 60 20 56 20 48 C10 50 4 38 12 30 C6 20 18 10 32 8Z"/><circle class="v fi" cx="26" cy="28" r="3"/><circle class="v fi" cx="40" cy="30" r="3"/><path class="n" style="stroke:#9b6bd6" d="M26 40 Q33 44 40 40"/>`,
    scorpion: `${T("M40 44 C58 42 60 14 40 12", "#f08a3a", 7)}<path class="r" d="M40 12 L28 6 L30 18Z"/><ellipse class="o" cx="28" cy="46" rx="16" ry="10"/><path class="o" d="M10 40 C2 38 4 24 14 26 C16 30 14 34 16 38Z"/><path class="n" d="M18 54 L12 60 M26 56 L24 62 M34 56 L38 62"/><circle class="k" cx="20" cy="44" r="2"/><circle class="k" cx="28" cy="42" r="2"/>`,
    ear: `<path class="s" d="M38 6 C22 4 14 18 18 32 C20 40 28 40 28 48 C28 56 40 60 44 52 C46 48 42 46 46 40 C54 28 52 8 38 6Z"/><path class="n" d="M36 16 C26 16 26 30 34 34 M34 24 C32 24 32 28 35 28"/>`,
    bear: `<circle class="br" cx="14" cy="16" r="9"/><circle class="br" cx="50" cy="16" r="9"/><circle class="s" cx="14" cy="16" r="4"/><circle class="s" cx="50" cy="16" r="4"/><circle class="br" cx="32" cy="34" r="23"/><ellipse class="s" cx="32" cy="42" rx="11" ry="9"/><circle class="k" cx="23" cy="30" r="2.6"/><circle class="k" cx="41" cy="30" r="2.6"/><path class="k" d="M27 38 H37 L32 44Z"/>`,
    bee: `<ellipse class="w" style="fill:#d8f0ff" cx="22" cy="18" rx="11" ry="7" transform="rotate(-30 22 18)"/><ellipse class="w" style="fill:#d8f0ff" cx="40" cy="14" rx="11" ry="7" transform="rotate(25 40 14)"/><ellipse class="y" cx="30" cy="40" rx="20" ry="14"/><path class="k" d="M24 27 V53 M34 26 V54 M44 30 V50" style="stroke:#180c22;stroke-width:5"/><circle class="k" cx="52" cy="38" r="7"/><path class="k" d="M10 40 L2 40 L10 36Z"/><circle class="w" cx="53" cy="36" r="1.6"/>`,
    spark: `<path class="y" d="M32 4 L38 26 L60 32 L38 38 L32 60 L26 38 L4 32 L26 26Z"/>`,
    ghost: `<path class="w" d="M12 56 V30 C12 6 52 6 52 30 V56 L44 50 L38 58 L32 50 L26 58 L20 50Z"/><circle class="k" cx="25" cy="28" r="3.4"/><circle class="k" cx="39" cy="28" r="3.4"/>`,
    // --- rune (Grandi Antichi) ---
    octopus: `<path class="r" d="M12 30 C12 6 52 6 52 30 C52 38 48 42 44 44 H20 C16 42 12 38 12 30Z"/>${[16, 26, 38, 48].map((x, i) => T(`M${x} 42 C${x - 6} 50 ${x + 4} 54 ${x - 2 + i} 60`, '#d6334a', 6)).join('')}<circle class="w" cx="25" cy="28" r="5"/><circle class="w" cx="39" cy="28" r="5"/><circle class="k" cx="26" cy="29" r="2.2"/><circle class="k" cx="40" cy="29" r="2.2"/>`,
    frog: `<path class="g" d="M6 38 C6 26 18 22 32 22 C46 22 58 26 58 38 C58 52 44 56 32 56 C20 56 6 52 6 38Z"/><circle class="g" cx="19" cy="20" r="9"/><circle class="g" cx="45" cy="20" r="9"/><circle class="w" cx="19" cy="19" r="5.5"/><circle class="w" cx="45" cy="19" r="5.5"/><circle class="k" cx="20" cy="19" r="2.6"/><circle class="k" cx="44" cy="19" r="2.6"/><path class="n" d="M12 42 Q32 56 52 42"/><circle class="k fi" cx="28" cy="34" r="1.4"/><circle class="k fi" cx="36" cy="34" r="1.4"/>`,
    eye: `<path class="w" d="M3 32 C15 12 49 12 61 32 C49 52 15 52 3 32Z"/><circle class="b" cx="32" cy="32" r="12"/><circle class="k" cx="32" cy="32" r="6"/><circle class="w fi" cx="28" cy="28" r="2.4"/>`,

    // --- icone UI / glossario ---
    hexagram: `<path class="y" d="M32 4 L58 48 H6Z"/><path class="y" d="M32 60 L6 16 H58Z"/>`,
    bone: `<circle cx="12" cy="46" r="6.5"/><circle cx="18" cy="53" r="6.5"/><circle cx="46" cy="11" r="6.5"/><circle cx="53" cy="18" r="6.5"/><path class="n" style="stroke:#f4e7c8;stroke-width:9;stroke-linecap:butt" d="M17 47 L47 17"/>`,
    thread: `<rect class="br" x="12" y="6" width="40" height="9" rx="3"/><rect class="br" x="12" y="49" width="40" height="9" rx="3"/><rect class="r" x="17" y="15" width="30" height="34"/><path class="n" style="stroke:#ffb4bd" d="M17 23 L47 29 M17 31 L47 37 M17 39 L47 45"/><path class="n" d="M47 40 C60 40 60 54 52 56"/>`,
    flask: `<path d="M26 4 H38 V22 L54 52 C56 58 52 60 48 60 H16 C12 60 8 58 10 52 L26 22Z"/><path class="v" d="M17 42 H47 L54 52 C56 58 52 60 48 60 H16 C12 60 8 58 10 52Z"/><rect class="br" x="23" y="2" width="18" height="6" rx="2"/>`,
    question: `${T('M20 22 C20 6 44 6 44 22 C44 32 32 32 32 42', '#f0c24a', 7)}<circle class="y" cx="32" cy="55" r="4.5"/>`,
    bolt: `<path class="y" d="M38 2 L12 36 H28 L22 62 L52 24 H34Z"/>`,
    key: `<circle class="y" cx="20" cy="20" r="14"/><circle class="k" cx="20" cy="20" r="5"/><path class="y" d="M29 30 L58 58 H48 V50 H42 V44 H36 L24 32Z"/>`,
    runner: `<circle class="s" cx="40" cy="10" r="7"/>${T('M38 20 L30 36 L38 45 L34 59', '#f4e7c8', 5.5)}${T('M30 36 L16 42 L12 54', '#f4e7c8', 5.5)}${T('M37 24 L50 32 M35 25 L22 28', '#f4e7c8', 5)}`,
    dizzy: `${FACE('s', '<path class="n" d="M17 27 l8 8 M25 27 l-8 8 M39 27 l8 8 M47 27 l-8 8"/>', '<path class="n" d="M23 47 q4 -4 8 0 q4 4 8 0"/>')}`,
    hazard: `<circle class="y" cx="32" cy="32" r="27"/>${[0, 1, 2].map(i => rot(i * 120, 32, 32, '<circle class="k" cx="32" cy="17" r="8"/>')).join('')}<circle class="y" cx="32" cy="32" r="5"/>`,
    warn: `<path class="y" d="M32 5 L60 56 H4Z"/><path class="n" style="stroke-width:5" d="M32 22 V40"/><circle class="k" cx="32" cy="48" r="3"/>`,
    phone: `<rect class="k" x="16" y="4" width="32" height="56" rx="6"/><rect class="b" x="20" y="12" width="24" height="36" rx="2"/><circle class="m" cx="32" cy="54" r="2.5"/>`,
    chain: rot(-35, 32, 32, `<rect class="n" style="stroke:#180c22;stroke-width:10.4" x="5" y="25" width="32" height="14" rx="7"/><rect class="n" style="stroke:#b8c2d6;stroke-width:6" x="5" y="25" width="32" height="14" rx="7"/><rect class="n" style="stroke:#180c22;stroke-width:10.4" x="27" y="25" width="32" height="14" rx="7"/><rect class="n" style="stroke:#b8c2d6;stroke-width:6" x="27" y="25" width="32" height="14" rx="7"/>`),
    summon: `<ellipse class="v" cx="32" cy="48" rx="27" ry="12"/><ellipse class="k" cx="32" cy="48" rx="19" ry="6.5"/><path class="y" d="M32 4 L37 20 L53 22 L40 31 L44 44 L32 36 L20 44 L24 31 L11 22 L27 20Z"/>`,
    wave: `<circle class="p" cx="32" cy="32" r="7"/>${T('M20 18 A20 20 0 0 0 20 46', '#9b6bd6', 5)}${T('M44 18 A20 20 0 0 1 44 46', '#9b6bd6', 5)}${T('M11 8 A32 32 0 0 0 11 56', '#e58ab0', 4)}${T('M53 8 A32 32 0 0 1 53 56', '#e58ab0', 4)}`,
    dice: `<rect class="w" x="8" y="8" width="48" height="48" rx="10"/><circle class="r" cx="22" cy="22" r="5"/><circle class="r" cx="42" cy="22" r="5"/><circle class="r" cx="32" cy="32" r="5"/><circle class="r" cx="22" cy="42" r="5"/><circle class="r" cx="42" cy="42" r="5"/>`,
    recycle: [0, 120, 240].map(a => rot(a, 32, 32, `${T('M32 11 A21 21 0 0 1 52 37', '#5bbf7a', 6)}<path class="g" d="M46 33 L59 38 L50 49Z"/>`)).join(''),
    chat: `<path class="w" d="M8 10 H56 V42 H30 L16 56 V42 H8Z"/><circle class="k" cx="22" cy="26" r="3.2"/><circle class="k" cx="32" cy="26" r="3.2"/><circle class="k" cx="42" cy="26" r="3.2"/>`,
    check: `${T('M10 34 L26 50 L54 14', '#5bbf7a', 9)}`,
    close: `${T('M14 14 L50 50', '#d6334a', 9)}${T('M50 14 L14 50', '#d6334a', 9)}`,
    star4: `<path class="v" d="M32 3 C35 22 42 29 61 32 C42 35 35 42 32 61 C29 42 22 35 3 32 C22 29 29 22 32 3Z"/>`,
    star: `<path class="y" d="M32 4 L40 24 L61 25 L45 38 L50 59 L32 47 L14 59 L19 38 L3 25 L24 24Z"/>`,
    hexgem: `<path class="b" d="M32 4 L56 18 V46 L32 60 L8 46 V18Z"/><path class="w" style="opacity:.45" d="M32 4 L56 18 L32 30 L8 18Z"/>`,
    diamond: `<path class="g" d="M32 3 L58 32 L32 61 L6 32Z"/><path class="w" style="opacity:.4" d="M32 3 L58 32 L32 32 L6 32Z"/>`,
    dotc: `<circle class="m" cx="32" cy="32" r="22"/><circle class="w" style="opacity:.5" cx="25" cy="25" r="6"/>`,
    crownr: `<path class="r" d="M8 48 L6 18 L21 31 L32 10 L43 31 L58 18 L56 48Z"/><rect class="r" x="8" y="44" width="48" height="10" rx="2"/><circle class="y" cx="20" cy="49" r="2.6"/><circle class="y" cx="32" cy="49" r="2.6"/><circle class="y" cx="44" cy="49" r="2.6"/><circle class="y" cx="32" cy="8" r="3"/>`,
    arrowr: `<path class="y" d="M6 24 H34 V10 L60 32 L34 54 V40 H6Z"/>`,
    sun: `<circle class="y" cx="32" cy="32" r="13"/>${Array.from({ length: 8 }, (_, i) => rot(i * 45, 32, 32, '<path class="o" d="M32 3 L36 14 H28Z"/>')).join('')}`,
    trident: `<g transform="translate(0 6.8)">${T('M32 52 V16', '#8e8a99', 5)}<path class="b" d="M12 8 V26 C12 38 32 38 32 38 C32 38 52 38 52 26 V8 L44 14 V26 C44 30 38 30 32 30 C26 30 20 30 20 26 V14Z"/><path class="b" d="M32 4 L38 16 H26Z"/></g>`,
    globe: `<circle class="b" cx="32" cy="32" r="24"/><path class="g" d="M14 24 C22 14 30 22 28 30 C26 38 16 38 18 46 C12 40 10 32 14 24Z M38 14 C48 16 54 26 52 34 C46 30 42 36 40 28 C38 22 34 18 38 14Z"/>`,
    scales: `${T('M32 8 V54', '#8e8a99', 5)}${T('M10 18 H54', '#f0c24a', 4)}<path class="y" d="M4 36 L12 18 L20 36 C16 42 8 42 4 36Z"/><path class="y" d="M44 36 L52 18 L60 36 C56 42 48 42 44 36Z"/><rect class="d" x="20" y="54" width="24" height="6" rx="2"/>`,
    tril: `<path class="r" d="M6 58 V8 L58 58Z"/>`,
    trir: `<path class="v" d="M58 58 V8 L6 58Z"/>`,
    play: `<path class="y" d="M14 6 L56 32 L14 58Z"/>`,
    down: `<path class="y" d="M6 14 L58 14 L32 56Z"/>`,
    chev: `${T('M14 10 L34 32 L14 54', '#f0c24a', 8)}${T('M34 10 L54 32 L34 54', '#f0c24a', 8)}`,
    hole: `<ellipse class="br" cx="32" cy="38" rx="27" ry="15"/><ellipse class="k" cx="32" cy="38" rx="20" ry="9.5"/>`,
    hammer: rot(45, 32, 32, `<rect class="br" x="29.5" y="14" width="6" height="46" rx="2"/><rect class="m" x="16" y="4" width="32" height="16" rx="3"/>`),
    gem: `<path class="b" d="M16 8 H48 L60 24 L32 58 L4 24Z"/><path class="n" d="M4 24 H60 M16 8 L24 24 L32 58 L40 24 L48 8 M24 24 L32 8 L40 24"/>`,
    amulet: `<path class="b" d="M12 34 C12 56 22 60 32 60 C42 60 52 56 52 34Z"/><rect class="b" x="9" y="20" width="10" height="26" rx="5"/><rect class="b" x="21" y="8" width="10" height="34" rx="5"/><rect class="b" x="33" y="8" width="10" height="34" rx="5"/><rect class="b" x="45" y="20" width="10" height="26" rx="5"/><ellipse class="w" cx="32" cy="46" rx="9" ry="6"/><circle class="k" cx="32" cy="46" r="3"/>`,
    fountain: `<path class="m" d="M6 44 H58 L52 58 H12Z"/><rect class="d" x="28" y="26" width="8" height="18"/><path class="m" d="M16 28 H48 L43 36 H21Z"/><path class="n" style="stroke:#5aa9ff;stroke-width:3" d="M32 26 V12 M32 12 C26 8 20 12 18 22 M32 12 C38 8 44 12 46 22"/>`,
    castle: `<path class="d" d="M6 58 V22 H14 V16 H20 V22 H26 V12 H38 V22 H44 V16 H50 V22 H58 V58Z"/><path class="k" d="M26 58 V44 a6 6 0 0 1 12 0 V58Z"/><path class="r" d="M32 12 V2 L44 6 L32 9"/>`,
    wing: `<path d="M5 52 C8 24 28 8 59 8 C53 17 53 21 47 25 C52 27 48 33 43 35 C45 39 39 43 35 43 C34 50 22 55 5 52Z"/><path class="n" d="M12 46 C22 32 34 22 52 14 M24 44 C30 36 38 30 46 28"/>`,
    tooth: `<path d="M14 10 C22 6 28 10 32 10 C36 10 42 6 50 10 C54 24 48 32 46 44 C44 58 38 58 36 46 C35 40 29 40 28 46 C26 58 20 58 18 44 C16 32 10 24 14 10Z"/>`,
    tongue: `<path class="p" d="M10 14 H54 C54 38 46 58 32 58 C18 58 10 38 10 14Z"/><path class="n" d="M32 14 V42"/>`,
    spk: `<path class="m" d="M5 24 H17 L31 11 V53 L17 40 H5Z"/><path class="n" d="M40 22 C46 28 46 36 40 42 M46 14 C58 26 58 38 46 50"/>`,
    spklow: `<path class="m" d="M5 24 H17 L31 11 V53 L17 40 H5Z"/><path class="n" d="M40 22 C46 28 46 36 40 42"/>`,
    spkoff: `<path class="m" d="M5 24 H17 L31 11 V53 L17 40 H5Z"/><path class="n" style="stroke:#d6334a;stroke-width:4" d="M41 24 L59 42 M59 24 L41 42"/>`,
    shield: `<path class="b" d="M32 4 L56 12 V32 C56 46 44 56 32 60 C20 56 8 46 8 32 V12Z"/><path class="y" d="M32 14 L44 19 V32 C44 40 38 46 32 49 C26 46 20 40 20 32 V19Z"/>`,
    badge: `<path class="g" d="M32 4 L56 12 V32 C56 46 44 56 32 60 C20 56 8 46 8 32 V12Z"/><path class="y" d="M14 20 L32 30 L50 20 V28 L32 38 L14 28Z"/>`,
    bat: `<path style="fill:#7a4aa8" d="M32 24 L27 14 L24 24 C16 12 8 12 2 18 C8 22 8 30 12 36 C16 32 20 34 24 40 C26 36 28 36 32 38 C36 36 38 36 40 40 C44 34 48 32 52 36 C56 30 56 22 62 18 C56 12 48 12 40 24 L37 14Z"/><circle class="r fi" cx="28" cy="28" r="1.8"/><circle class="r fi" cx="36" cy="28" r="1.8"/>`,
    bin: `<path d="M12 18 H52 L48 58 H16Z"/><rect class="d" x="8" y="10" width="48" height="8" rx="3"/><path class="n" d="M26 10 V5 H38 V10 M25 26 V50 M32 26 V50 M39 26 V50"/>`,
    wall: `<rect class="r" x="4" y="10" width="56" height="44" rx="2"/><path class="n" d="M4 24.7 H60 M4 39.3 H60 M22 10 V24.7 M42 24.7 V39.3 M22 39.3 V54 M10 24.7 V39.3 M52 39.3 V54 M42 10 V24.7"/>`,
    bell: `<path class="y" d="M32 6 C20 6 16 18 16 30 C16 40 10 44 8 48 H56 C54 44 48 40 48 30 C48 18 44 6 32 6Z"/><circle class="y" cx="32" cy="54" r="5"/>`,
    cap: `<path class="k" d="M14 30 V44 C24 54 40 54 50 44 V30 L32 40Z"/><path class="k" d="M32 8 L61 23 L32 38 L3 23Z"/><path class="n" style="stroke:#f0c24a;stroke-width:3" d="M54 26 V46"/><circle class="y" cx="54" cy="48" r="3"/>`,
    lock: `${T('M19 30 V20 A13 13 0 0 1 45 20 V30', '#b8c2d6', 5)}<rect class="y" x="12" y="28" width="40" height="30" rx="5"/><circle class="k" cx="32" cy="41" r="4"/><path class="k" d="M30 42 H34 L35 51 H29Z"/>`,
    bulb: `<path class="y" d="M32 3 C17 3 11 16 15 28 C17 34 24 38 24 44 H40 C40 38 47 34 49 28 C53 16 47 3 32 3Z"/><rect class="m" x="24" y="46" width="16" height="6" rx="2"/><rect class="m" x="27" y="53" width="10" height="5" rx="2"/>`,
    clock: `<rect class="m" x="27" y="2" width="10" height="7" rx="2"/><circle cx="32" cy="35" r="24"/><path class="n" style="stroke-width:3" d="M32 35 V19 M32 35 L44 41"/>`,
    gear: `${[0, 1, 2, 3, 4, 5, 6, 7].map(i => rot(i * 45, 32, 32, '<rect class="m" x="26" y="3" width="12" height="16" rx="2"/>')).join('')}<circle class="m" cx="32" cy="32" r="19"/><circle class="k" cx="32" cy="32" r="7"/>`,
    thermo: `<rect x="25" y="4" width="14" height="42" rx="7"/><circle class="r" cx="32" cy="50" r="11"/><rect class="r" x="29" y="20" width="6" height="30"/><path class="n" d="M43 14 H49 M43 22 H49 M43 30 H49"/>`,
  };
  // alias: chiavi d'arte usate nei dati carta
  const ALIAS = { masksG: 'masks' };
  // icone di Cura, Rigenera, Silenzio (parola chiave) e Silenziata (stato): tutte diverse tra loro e dal resto del Glossario
  Object.assign(ICONS, {
    heal: `<path class="g" d="M24 6 H40 V24 H58 V40 H40 V58 H24 V40 H6 V24 H24Z"/><path class="w" d="M32 16 C43 19 47 28 45 38 C36 38 29 33 32 16Z"/><path class="n" d="M32 22 V42"/>`,
    regen: `<path class="r" d="M32 58 C6 40 4 22 16 16 C25 12 32 18 32 24 C32 18 39 12 48 16 C60 22 58 40 32 58Z"/><path class="n" style="stroke:#ffb4bd" d="M14 28 C14 24 17 21 20 21"/><path class="g" d="M32 24 C28 10 40 3 54 6 C55 18 44 26 32 24Z"/><path class="n" d="M34 22 C41 17 46 13 50 9"/>`,
    silence: `<path class="p" d="M6 32 C16 14 48 14 58 32 C48 50 16 50 6 32Z"/><path class="n" d="M6 32 H58"/><path class="n" style="stroke-width:3" d="M13 26 L21 38 M21 26 L13 38 M28 24 L36 40 M36 24 L28 40 M43 26 L51 38 M51 26 L43 38"/>`,
    silenced: `<circle class="v" cx="32" cy="32" r="24"/><circle class="w" cx="32" cy="32" r="5"/><path class="n" style="stroke:#fff;stroke-width:4" d="M21 24 q-7 8 0 16 M43 24 q7 8 0 16"/><path class="n" style="stroke:#180c22;stroke-width:10" d="M12 52 L52 12"/><path class="n" style="stroke:#d6334a;stroke-width:5.5" d="M12 52 L52 12"/>`,
  });
  // immagini uniche per le carte che condividevano lo stesso disegno
  Object.assign(ICONS, {
    tyrant: `<path class="y" d="M10 40 L8 14 L22 26 L32 8 L42 26 L56 14 L54 40Z"/><rect class="y" x="10" y="40" width="44" height="8" rx="2"/><circle class="r" cx="32" cy="32" r="4.5"/><path class="r" d="M32 50 C35 54 36 56 36 58 A4 4 0 0 1 28 58 C28 56 29 54 32 50Z"/>`,
    hush: `<circle class="s" cx="32" cy="32" r="24"/><circle class="k" cx="23" cy="26" r="3"/><circle class="k" cx="41" cy="26" r="3"/><path class="n" d="M23 44 H41"/><rect class="s" x="28.5" y="30" width="8" height="28" rx="4"/>`,
    usurper: `<g transform="rotate(-22 32 36)"><path class="v" d="M10 44 L8 18 L22 30 L32 12 L42 30 L56 18 L54 44Z"/><rect class="v" x="10" y="44" width="44" height="8" rx="2"/><circle class="r" cx="32" cy="38" r="4"/></g><path class="n" style="stroke:#180c22;stroke-width:7" d="M34 14 L30 28 L40 34 L32 52"/><path class="n" style="stroke:#f4e7c8;stroke-width:3" d="M34 14 L30 28 L40 34 L32 52"/>`,
    maze: `<rect x="6" y="6" width="52" height="52" rx="4"/><path class="n" style="stroke-width:3" d="M13 52 V13 H51 V45 H21 V21 H43 V37 H29 V29"/>`,
    vial: `<path d="M26 8 H38 V12 H36 V24 L48 46 C51 53 46 59 40 59 H24 C18 59 13 53 16 46 L28 24 V12 H26Z"/><path class="g" d="M19 40 H45 L48 46 C51 53 46 59 40 59 H24 C18 59 13 53 16 46Z"/><circle class="w" cx="28" cy="49" r="2.6"/><circle class="w" cx="37" cy="45" r="1.8"/><rect class="br" x="25" y="3" width="14" height="7" rx="2"/>`,
    mortar: `<path class="d" d="M8 30 H56 C56 48 46 58 32 58 C18 58 8 48 8 30Z"/><rect class="br" x="30" y="4" width="9" height="32" rx="4" transform="rotate(25 34 30)"/><path class="g" d="M14 30 C14 18 24 14 30 22 C28 28 22 30 14 30Z"/><path class="g" d="M34 30 C34 20 42 16 48 22 C46 28 40 30 34 30Z"/>`,
    cauldron: `<path class="n" d="M16 56 L12 62 M48 56 L52 62"/><path class="k" d="M10 26 H54 C58 40 52 56 40 58 H24 C12 56 6 40 10 26Z"/><ellipse class="g" cx="32" cy="26" rx="22" ry="7"/><circle class="g" cx="22" cy="14" r="4"/><circle class="g" cx="34" cy="9" r="5"/><circle class="g" cx="45" cy="15" r="3.5"/>`,
    lantern: `<path class="n" d="M24 16 C24 3 40 3 40 16"/><rect class="y" x="20" y="16" width="24" height="34" rx="6"/><rect class="d" x="17" y="48" width="30" height="8" rx="2"/><path class="o" d="M32 24 C39 30 39 38 32 44 C25 38 25 30 32 24Z"/>`,
    fist: `<path class="s" d="M14 28 C14 18 22 16 26 20 C28 14 36 14 38 20 C42 16 50 18 50 26 V44 C50 54 42 58 34 58 C22 58 14 52 14 42Z"/><path class="n" d="M26 22 V32 M38 22 V32 M20 32 H48"/><path class="r" d="M16 40 H48 L46 47 H18Z"/>`,
    helm: `<path class="m" d="M14 58 V28 C14 14 22 8 32 8 C42 8 50 14 50 28 V58 H40 V46 H24 V58Z"/><rect class="k" x="18" y="26" width="28" height="7" rx="2"/><path class="n" d="M32 8 V26"/><path class="r" d="M32 8 C24 0 38 -2 44 4 C40 6 36 6 32 8Z"/>`,
    medbook: `<rect class="b" x="10" y="6" width="44" height="52" rx="3"/><rect class="w" x="15" y="11" width="34" height="42" rx="2"/><path class="r" d="M28 18 H36 V27 H45 V35 H36 V44 H28 V35 H19 V27 H28Z"/>`,
    sickle: `<path class="m" d="M16 10 C46 2 62 30 44 48 C52 30 42 16 16 20Z"/><path class="br" d="M42 46 L50 54 L32 62 L26 56Z"/>`,
    hood: `<path class="r" d="M32 6 C16 6 8 22 10 40 L8 60 H56 L54 40 C56 22 48 6 32 6Z"/><ellipse class="k" cx="32" cy="32" rx="12" ry="14"/><circle class="y" cx="27" cy="30" r="2.4"/><circle class="y" cx="37" cy="30" r="2.4"/>`,
    chasm: `<circle class="k" cx="32" cy="32" r="25"/><path class="n" style="stroke:#180c22;stroke-width:9" d="M33 9 L27 24 L39 32 L27 46 L35 57"/><path class="n" style="stroke:#d6334a;stroke-width:5" d="M33 9 L27 24 L39 32 L27 46 L35 57"/>`,
    pillow: `<path class="b" d="M8 20 C20 14 44 14 56 20 C60 32 60 40 56 48 C44 54 20 54 8 48 C4 40 4 32 8 20Z"/><path class="n" d="M14 24 C20 34 20 36 14 44 M50 24 C44 34 44 36 50 44"/><path class="n" style="stroke:#fff;stroke-width:3.5" d="M26 28 h10 l-10 10 h10"/>`,
    hourglass: `<path d="M16 6 H48 V12 H16Z M16 52 H48 V58 H16Z"/><path d="M19 12 H45 C45 26 37 29 34 32 C37 35 45 38 45 52 H19 C19 38 27 35 30 32 C27 29 19 26 19 12Z"/><path class="o" d="M23 50 C23 43 28 40 32 38 C36 40 41 43 41 50Z"/><path class="n" d="M32 30 V37"/>`,
    cave: `<path class="d" d="M4 58 V36 C4 16 16 8 32 8 C48 8 60 16 60 36 V58Z"/><path class="k" d="M17 58 V42 C17 32 24 28 32 28 C40 28 47 32 47 58Z"/><circle class="y" cx="27" cy="44" r="2.2"/><circle class="y" cx="37" cy="44" r="2.2"/>`,
  });
  window.ART_ICONS = ICONS;
  const body = k => ICONS[ALIAS[k] || k] || ICONS.page;
  /* Centratura: l'ingombro reale (bounding box) di ogni icona si misura una volta in un <svg> nascosto e si memorizza.
     Così le icone singole decentrate/tagliate vengono ricentrate e le carte fuse ('a+b') ricevono due metà ben centrate,
     senza sovrapposizioni e senza uscire dal riquadro. Se la misura non è disponibile si usa il disegno originale. */
  const BB = {}; let probe = null;
  const bboxOf = (ck, inner) => {
    if (BB[ck]) return BB[ck];
    try {
      if (!document.body) return null;
      if (!probe) {
        probe = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        probe.setAttribute('viewBox', '0 0 64 64'); probe.setAttribute('width', '64'); probe.setAttribute('height', '64');
        probe.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;pointer-events:none'; document.body.appendChild(probe);
      }
      probe.innerHTML = '<g>' + inner + '</g>';
      const b = probe.firstChild.getBBox();
      if (b.width > 0 && b.height > 0) return (BB[ck] = { x: b.x, y: b.y, w: b.width, h: b.height });
    } catch (e) { /* misura non disponibile: layout originale */ }
    return null;
  };
  const r2 = n => Math.round(n * 100) / 100, EDGE = 1.5;
  /** Ricentra (e, se esce dal riquadro, rimpicciolisce) un disegno già composto; se è già a posto lo restituisce invariato. */
  const centered = (ck, inner) => {
    const b = bboxOf(ck, inner); if (!b) return inner;
    const ox = b.x + b.w / 2 - 32, oy = b.y + b.h / 2 - 32;
    const out = b.x < EDGE || b.y < EDGE || b.x + b.w > 64 - EDGE || b.y + b.h > 64 - EDGE;
    if (Math.abs(ox) <= 1.5 && Math.abs(oy) <= 1.5 && !out) return inner;
    const s = Math.min(1, (64 - 2 * EDGE) / b.w, (64 - 2 * EDGE) / b.h);
    return `<g transform="translate(${r2(32 - s * (b.x + b.w / 2))} ${r2(32 - s * (b.y + b.h / 2))}) scale(${r2(s)})">${inner}</g>`;
  };
  /** Mette l'icona `k` con il centro del suo ingombro in (cx, cy), alla scala massima `smax` che entra in una cella w×h. */
  const placed = (k, cx, cy, w, h, smax) => {
    const inner = body(k), b = bboxOf('b:' + k, inner); if (!b) return null;
    const s = Math.min(smax, w / b.w, h / b.h);
    return `<g transform="translate(${r2(cx - s * (b.x + b.w / 2))} ${r2(cy - s * (b.y + b.h / 2))}) scale(${r2(s)})">${inner}</g>`;
  };
  window.artHtml = function (key) {
    key = String(key || '');
    if (key.includes('+')) {
      const [a, b] = key.split('+');
      let inner;
      if (b === 'spark') {                                        // impianto: creatura grande + scintilla piccola in alto a destra
        const A = placed(a, 26, 36, 40, 44, .7), S = placed('spark', 49, 15, 18, 18, .5);
        inner = A && S ? A + S : `${sc(.64, -2, 14, body(a))}${sc(.5, 30, 2, body('spark'))}`;
      } else {                                                    // fusione: due metà in due celle affiancate, simmetriche attorno al centro
        const A = placed(a, 17, 32, 29, 40, .66), B = placed(b, 47, 32, 29, 40, .66);
        inner = A && B ? A + B : `${sc(.64, -2, 14, body(a))}${sc(.64, 34, 12, body(b))}`;
      }
      return `<svg class="ico" viewBox="0 0 64 64">${centered(key, inner)}</svg>`;
    }
    return `<svg class="ico" viewBox="0 0 64 64">${centered(key, body(key))}</svg>`;
  };
  window.godIcon = id => { const k = { ira: 'octopus', superbia: 'crown', avarizia: 'eye', invidia: 'masks', lussuria: 'sprig', gola: 'frog', accidia: 'zzz' }[id]; return `<svg class="ico gic" viewBox="0 0 64 64">${centered('god:' + k, ICONS[k])}</svg>`; };
  // ---- conversione automatica delle emoji nel testo dell'interfaccia ----
  const EMAP = { '🖋': 'quill', '🌀': 'spiral', '🩸': 'blood', '🔯': 'hexagram', '🦴': 'bone', '📜': 'scroll', '🧵': 'thread', '⚗': 'flask', '👁': 'eye', '💤': 'zzz', '🔥': 'flame', '❓': 'question', '📖': 'openbook', '⚡': 'bolt', '🕯': 'candle', '🪞': 'mirror', '🌫': 'fog', '🎭': 'masks', '🗝': 'key', '🏃': 'runner', '😵': 'dizzy', '🎯': 'target', '☣': 'hazard', '💀': 'skull', '☠': 'skull', '⚠': 'warn', '📱': 'phone', '🐙': 'octopus', '👑': 'crown', '🌿': 'sprig', '🐸': 'frog', '📚': 'books', '🦂': 'scorpion', '⛓': 'chain', '🕳': 'hole', '⚒': 'hammer', '💎': 'gem', '💠': 'gem', '🪬': 'amulet', '⛲': 'fountain', '🏰': 'castle', '🥩': 'steak', '🪽': 'wing', '🦷': 'tooth', '👅': 'tongue', '🎵': 'notes', '🔇': 'spkoff', '🔊': 'spk', '🔈': 'spklow', '🔰': 'badge', '🕸': 'web', '🔁': 'swap', '♻': 'recycle', '💬': 'chat', '✔': 'check', '✕': 'close', '✦': 'star4', '★': 'star', '⬢': 'hexgem', '◆': 'diamond', '●': 'dotc', '♛': 'crownr', '➜': 'arrowr', '◉': 'eye', '⛧': 'hexagram', '☉': 'sun', '☽': 'moon', '♆': 'trident', '♁': 'globe', '⚖': 'scales', '◣': 'tril', '◢': 'trir', '▶': 'play', '▼': 'down', '▸': 'chev', '🪄': 'summon', '📳': 'wave', '🎲': 'dice', '🦇': 'bat', '🗑': 'bin', '🛡': 'shield', '📣': 'horn', '💧': 'drop', '🏺': 'amphora', '🌡': 'thermo', '🧱': 'wall', '🗡': 'dagger', '🔔': 'bell', '🎓': 'cap', '🔒': 'lock', '💡': 'bulb', '🃏': 'joker', '🗺': 'map', '⚔': 'swords', '⏩': 'twice', '⏱': 'clock', '⚙': 'gear', '⬆': 'up', '🌙': 'moon', '✨': 'spark', '🕵': 'thief', '💥': 'burst', '🥱': 'yawn' };
  Object.assign(EMAP, { '💚': 'heal', '🌱': 'regen', '🤫': 'silence', '🔕': 'silenced' });
  window.ART_EMAP = EMAP;
  const EMO = new RegExp('(' + Object.keys(EMAP).join('|') + ')\\uFE0F?', 'g'), EMO1 = new RegExp(EMO.source);
  const SKIP = /^(SCRIPT|STYLE|TEXTAREA|OPTION|TITLE|svg|text|tspan)$/;
  const convText = n => {
    const p = n.parentNode; if (!p || SKIP.test(p.nodeName) || p.namespaceURI === 'http://www.w3.org/2000/svg' || !EMO1.test(n.nodeValue)) return;
    const f = document.createDocumentFragment(), s = n.nodeValue; let last = 0, m; EMO.lastIndex = 0;
    while ((m = EMO.exec(s))) {
      if (m.index > last) f.appendChild(document.createTextNode(s.slice(last, m.index)));
      const sp = document.createElement('span'); sp.className = 'ei'; sp.innerHTML = window.artHtml(EMAP[m[1]]); f.appendChild(sp); last = m.index + m[0].length;
    }
    if (last < s.length) f.appendChild(document.createTextNode(s.slice(last)));
    p.replaceChild(f, n);
  };
  const conv = root => {
    if (root.nodeType === 3) return convText(root);
    if (root.nodeType !== 1 || SKIP.test(root.nodeName) || root.namespaceURI === 'http://www.w3.org/2000/svg') return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = []; while (w.nextNode()) list.push(w.currentNode);
    list.forEach(convText);
    [root, ...root.querySelectorAll('[title]')].forEach(e => { const t = e.getAttribute && e.getAttribute('title'); if (t && EMO1.test(t)) e.setAttribute('title', t.replace(EMO, '').replace(/\s{2,}/g, ' ').trim()); });
  };
  const start = () => {
    conv(document.body);
    new MutationObserver(ms => ms.forEach(m => { if (m.type === 'characterData') convText(m.target); else m.addedNodes.forEach(conv); }))
      .observe(document.body, { childList: true, subtree: true, characterData: true });
  };
  const st2 = document.createElement('style'); st2.textContent = '.ei{display:inline-block;width:1.15em;height:1.15em;vertical-align:-.22em}.ic>.ei{width:1em;height:1em;line-height:1;vertical-align:middle}.node .ic>.ei{width:1.9em;height:1.9em}.ei>.ico{width:100%;height:100%;padding:0;filter:none}.gi>.ic .ei{width:1.55em;height:1.55em;vertical-align:middle}';
  document.head.appendChild(st2);
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
