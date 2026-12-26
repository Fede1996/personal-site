/* Simboli del passaporto: i glifi astronomici dei pianeti e i tre simboli dei
   motivi (mi ci ritrovo, voglio capirla, penso a qualcuno). Sono descritti con
   poche forme, così si disegnano uguali nell'anteprima (SVG) e nel PDF.
   Coordinate da -1 a 1. Forme: ['c',cx,cy,r] cerchio, ['l',x1,y1,x2,y2] linea,
   ['p',[[x,y],...]] linea spezzata, ['f',[[x,y],...]] forma piena. */
(function () {
    'use strict';
    function arco(cx, cy, r, a0, a1, n) {
        var pts = [];
        for (var i = 0; i <= n; i++) {
            var t = (a0 + (a1 - a0) * i / n) * Math.PI / 180;
            pts.push([+(cx + r * Math.cos(t)).toFixed(3), +(cy + r * Math.sin(t)).toFixed(3)]);
        }
        return pts;
    }
    var cuore = [];
    for (var i = 0; i < 40; i++) {
        var t = i / 40 * 2 * Math.PI;
        cuore.push([+(16 * Math.pow(Math.sin(t), 3) / 17).toFixed(3),
            +(-(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17 + 0.05).toFixed(3)]);
    }
    window.TIMBRI_GLIFI = {
        pianeti: {
            /* timbro di copertina: rombo esterno e, dentro, una cornice a rombo a doppia linea */
            uvdp: [['p', [[0, -0.95], [0.95, 0], [0, 0.95], [-0.95, 0], [0, -0.95]]], ['p', [[0, -0.56], [0.56, 0], [0, 0.56], [-0.56, 0], [0, -0.56]]], ['p', [[0, -0.36], [0.36, 0], [0, 0.36], [-0.36, 0], [0, -0.36]]]],
            earth: [['c', 0, 0, 0.8], ['l', -0.8, 0, 0.8, 0], ['l', 0, -0.8, 0, 0.8]],
            mercury: [['c', 0, 0.05, 0.34], ['p', arco(0, -0.63, 0.34, 0, 180, 10)], ['l', 0, 0.39, 0, 0.95], ['l', -0.3, 0.7, 0.3, 0.7]],
            venus: [['c', 0, -0.3, 0.5], ['l', 0, 0.2, 0, 0.95], ['l', -0.35, 0.6, 0.35, 0.6]],
            mars: [['c', -0.15, 0.2, 0.5], ['l', 0.2, -0.15, 0.78, -0.73], ['p', [[0.3, -0.73], [0.78, -0.73], [0.78, -0.25]]]],
            jupiter: [['p', [[-0.7, -0.5], [-0.55, -0.78], [-0.28, -0.85], [-0.05, -0.68], [0.0, -0.4], [-0.15, -0.1], [-0.45, 0.15], [-0.75, 0.3]]], ['l', -0.75, 0.3, 0.75, 0.3], ['l', 0.3, -0.9, 0.3, 0.95]],
            saturn: [['l', -0.45, -0.7, 0.15, -0.7], ['l', -0.15, -0.95, -0.15, -0.05], ['p', [[-0.15, -0.3], [0.1, -0.42], [0.35, -0.3], [0.4, 0.0], [0.3, 0.3], [0.05, 0.55], [-0.1, 0.75], [0.05, 0.92], [0.28, 0.82]]]],
            uranus: [['l', -0.45, -0.85, -0.45, 0.1], ['l', 0.45, -0.85, 0.45, 0.1], ['l', -0.45, -0.3, 0.45, -0.3], ['l', 0, -0.3, 0, 0.3], ['c', 0, 0.58, 0.26]],
            neptune: [['l', 0, -0.9, 0, 0.9], ['l', -0.35, 0.5, 0.35, 0.5], ['p', arco(0, -0.3, 0.55, 0, 180, 14)], ['l', -0.55, -0.3, -0.55, -0.85], ['l', 0.55, -0.3, 0.55, -0.85], ['p', [[-0.8, -0.6], [-0.55, -0.9], [-0.3, -0.6]]], ['p', [[0.3, -0.6], [0.55, -0.9], [0.8, -0.6]]], ['p', [[-0.25, -0.65], [0, -0.95], [0.25, -0.65]]]]
        },
        motivi: {
            ritrovo: [['f', cuore]],
            capire: [['c', -0.2, -0.2, 0.55], ['l', 0.2, 0.2, 0.85, 0.85]],
            persona: [['c', -0.35, -0.5, 0.3], ['p', arco(-0.35, 0.8, 0.65, 215, 325, 8)], ['c', 0.5, -0.35, 0.25], ['p', arco(0.5, 0.75, 0.55, 215, 325, 8)]]
        }
    };
})();
