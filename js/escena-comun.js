// ═══════════════════════════════════════════════════════════════════
//  ESCENA COMÚN DE SIMULACIENCIA · v1.3 (3 de diciembre de 2026: tiempo, enlace para clase y teclado)
//
//  Piezas que se repiten en todas las simulaciones rediseñadas como
//  escenas (ver la guía de diseño v2, «simulaciones como escenas»).
//  Este archivo es IDÉNTICO en todas las simulaciones: no se edita en una
//  sola. Si hay que cambiar algo, se cambia en el original y se copia a
//  todas (como i18n.js o sello.js). Lo propio de cada simulación va en sus
//  archivos (escena.js, retos.js…).
//
//  Necesita p5.js en modo global y el objeto global «i18n».
//  Se carga después de p5 y antes de los archivos propios de la simulación.
//
//  Contenido
//    1. Constantes        FUENTE_TEXTO, MOV_REDUCIDO, ANCHO_MOVIL, esMovil(),
//                         letraLegible(), LETRA (tamaño mínimo de letra)
//    2. Temas             TEMAS_ESCENA, actualizarTema(), iniciarSelectorTema()
//    3. Lienzo y mandos   encajarEscena(), colocarSobreLienzo()
//    4. Texto             fuenteJuego(), partirLineas(), trozosRicos(),
//                         partirRico(), textoRico()
//    5. Dibujos comunes   tarjeta(), etiquetaRotulo(), insignia(), chispa(),
//                         estrella(), medirSello(), sello(), salto()
//    6. Accesibilidad     anunciar()
//    7. Paneles           iniciarPopover(), cerrar con [data-cerrar]
//    8. Retos y álbum     crearAlmacen(), iniciarPanelRetos(),
//                         abrirRetos(), cerrarRetos(), abrirAlbum(), cerrarAlbum()
//    9. Textos comunes    TEXTOS_COMUNES, tc(), focoEscribe()
//   10. Tiempo           TIEMPO, pasosDelFotograma(), dtDelFotograma(), iniciarTransporte()
//   11. Enlace           iniciarEnlaceClase()
//   12. Teclado          ayudaTeclado()
// ═══════════════════════════════════════════════════════════════════

const ESCENA_COMUN_VERSION = '1.3';

// ── 1. Constantes ────────────────────────────────────────────────
const FUENTE_TEXTO = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MOV_REDUCIDO = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const ANCHO_MOVIL = 760;    // por debajo, composición vertical (móvil)

function esMovil() { return window.matchMedia(`(max-width: ${ANCHO_MOVIL}px)`).matches; }

// Letra legible desde el fondo del aula (v1.1, 2 de diciembre de 2026).
// Todo tamaño de letra pequeño se agranda aquí, en un solo sitio, para que se
// lea en la pantalla de clase: en escritorio nada informativo baja de 15
// unidades del lienzo (antes 11) y en el móvil de 12. Lo que ya es grande
// (18 o más; 14 o más en el móvil) no cambia, y en medio se reparte en línea
// recta para que se conserve el orden de tamaños (11 → 15, 12,5 → 15,6,
// 14 → 16,3, 16 → 17,1, 18 → 18).
// Por debajo de 10 se entiende que es letra dentro de un dibujo (números de
// una esfera, cargas, símbolos en partículas) y se respeta. Para que una letra
// no se agrande nunca: textSize(fs, 'fija') en p5 o { fija: true } en T().
const LETRA = {
    ancho: { min: 15, libre: 18 },          // escritorio y pizarra
    movil: { min: 12, libre: 14 },          // 760 px o menos
    dibujo: 10,                             // por debajo: letra dentro de un dibujo
};
let _letraMovil = esMovil();
if (window.matchMedia) {
    const mq = window.matchMedia(`(max-width: ${ANCHO_MOVIL}px)`);
    const alCambiar = () => { _letraMovil = mq.matches; };
    mq.addEventListener ? mq.addEventListener('change', alCambiar) : mq.addListener(alCambiar);
}
function letraLegible(s) {
    s = Number(s);
    if (!(s > LETRA.dibujo)) return s;
    const { min, libre } = _letraMovil ? LETRA.movil : LETRA.ancho;
    if (s >= libre) return s;
    if (s < 11) return LETRA.dibujo + (s - LETRA.dibujo) * (min - LETRA.dibujo);   // rampa 10 → 11
    return min + (s - 11) * (libre - min) / (libre - 11);
}
// p5: textSize(fs) pasa por letraLegible; textSize(fs, 'fija') no.
if (window.p5 && p5.prototype.textSize && !p5.prototype.textSize._legible) {
    const textSizeP5 = p5.prototype.textSize;
    p5.prototype.textSize = function (s, fija) {
        if (s === undefined) return textSizeP5.call(this);
        return textSizeP5.call(this, fija === 'fija' ? s : letraLegible(s));
    };
    p5.prototype.textSize._legible = true;
}

// ── 2. Temas ─────────────────────────────────────────────────────
// Colores del lienzo de cada tema. Los colores de estado (sólido, líquido,
// gas y cambio) y de energía (heat, cold) son los mismos en todas las
// simulaciones. Cada simulación añade los de sus objetos (termómetro,
// placa, muelle…) con actualizarTema(PROPIOS), donde PROPIOS tiene las
// mismas cuatro claves: pizarra, dia, marca, contraste.
let THEME = {};

const TEMAS_ESCENA = {
    // Pizarra (tema por defecto): azules de SimulaCiencia, oscuro de tono medio
    pizarra: {
        cardBg: '#123a5c', cardEdge: '#2b5f88', headBg: '#0e2238', headEdge: '#9fb9cc', headText: '#ffffff',
        pillBg: '#0f2c45', modelBg: '#111e2a', hundido: '#0e2b45', changeInk: '#061523',
        paper: '#d6e6f3', paperGrid: '#b9cfe2', paperInk: '#24323f', paperLine: '#061523', paperChange: '#a5281b',
        paperSolid: '#1a5f99', paperLiquid: '#0a6b4c', paperGas: '#a3450b', pen: '#d23f1f',
        curveSolid: '#4aa8f0', curveLiquid: '#1fcf8f', curveGas: '#ff9a4a',
        canvasBg: '#11314f', panelBg: '#15395a', border: '#2d6996',
        text: '#eef7ff', textDim: '#b5d3ec', accent: '#00c8ff', title: '#ffffff',
        solid: '#9ec9ff', liquid: '#34e3a8', gas: '#ffa25a', change: '#ffd84a',
        heat: '#ff8a6a', cold: '#4aa8ff',
        lensBg: '#0f2d49', grid: '#1c4366', axis: '#b5d3ec',
        particle: '#f4fbff', particleEdge: '#071a2b', bond: 'rgba(0,200,255,0.6)',
        ink: '#071a2b', fun: true,
    },
    // Día: claro pero no blanco, con el azul de la marca
    dia: {
        cardBg: '#e9f2fa', cardEdge: '#a9c6de', headBg: '#13304a', headEdge: '#13304a', headText: '#ffffff',
        pillBg: '#f7fbff', modelBg: '#e4eff8', hundido: '#d3e2ef', changeInk: '#ffffff',
        paper: '#d6e6f3', paperGrid: '#b9cfe2', paperInk: '#24323f', paperLine: '#13304a', paperChange: '#a5281b',
        paperSolid: '#1a5f99', paperLiquid: '#0a6b4c', paperGas: '#a3450b', pen: '#d23f1f',
        curveSolid: '#4aa8f0', curveLiquid: '#1fcf8f', curveGas: '#ff9a4a',
        canvasBg: '#eef5fb', panelBg: '#f7fbff', border: '#a9c6de',
        text: '#13304a', textDim: '#3f5f7a', accent: '#0369a1', title: '#0b2236',
        solid: '#1f5fbf', liquid: '#086a4c', gas: '#a63f0b', change: '#9a4708',
        heat: '#b8401c', cold: '#1663b8',
        lensBg: '#e4eff8', grid: '#d3e2ef', axis: '#3f5f7a',
        particle: '#fffaf0', particleEdge: '#13304a', bond: 'rgba(3,105,161,0.55)',
        ink: '#13304a', fun: true,
    },
    // SimulaCiencia: la paleta de simulaciencia.es y de los vídeos del canal
    marca: {
        cardBg: '#ffffff', cardEdge: '#e2e8f0', headBg: '#1e293b', headEdge: '#1e293b', headText: '#ffffff',
        pillBg: '#ffffff', modelBg: '#f1f5f9', hundido: '#e2e8f0', changeInk: '#ffffff',
        paper: '#eef4fa', paperGrid: '#d5e1ec', paperInk: '#1e293b', paperLine: '#1e293b', paperChange: '#6d28d9',
        paperSolid: '#0369a1', paperLiquid: '#0f766e', paperGas: '#c2410c', pen: '#dc2626',
        canvasBg: '#f8fafc', panelBg: '#ffffff', border: '#e2e8f0',
        text: '#1e293b', textDim: '#5a687c', accent: '#0369a1',
        solid: '#0369a1', liquid: '#0f766e', gas: '#c2410c', change: '#6d28d9',
        heat: '#c81e1e', cold: '#0369a1',
        lensBg: '#f1f5f9', grid: '#e2e8f0', axis: '#5a687c',
        particle: '#334155', particleEdge: '#0f172a', bond: 'rgba(3,105,161,0.55)',
    },
    // Alto contraste: negro, blanco y amarillo
    contraste: {
        cardBg: '#000000', cardEdge: '#ffff00', headBg: '#000000', headEdge: '#ffffff', headText: '#ffffff',
        pillBg: '#000000', modelBg: '#000000', hundido: '#222222', changeInk: '#000000',
        paper: '#000000', paperGrid: '#333300', paperInk: '#ffffff', paperLine: '#ffffff', paperChange: '#ffff00',
        paperSolid: '#88aaff', paperLiquid: '#00ff88', paperGas: '#ffaa00', pen: '#ff5533',
        canvasBg: '#000000', panelBg: '#000000', border: '#ffff00',
        text: '#ffffff', textDim: '#cccccc', accent: '#00ffff',
        solid: '#88aaff', liquid: '#00ff88', gas: '#ffaa00', change: '#ffff00',
        heat: '#ff5533', cold: '#33aaff',
        lensBg: '#000000', grid: '#333300', axis: '#ffffff',
        particle: '#ffffff', particleEdge: '#000000', bond: '#00ffff',
    },
};

// Nombre del tema activo según las clases del <body>
function temaActual() {
    const c = document.body.classList;
    if (c.contains('theme-marca')) return 'marca';
    if (c.contains('theme-contrast')) return 'contraste';
    if (c.contains('theme-light')) return 'dia';
    return 'pizarra';
}

// Rellena THEME con los colores comunes del tema activo y los propios de la
// simulación (opcional). Se llama al principio de cada draw().
function actualizarTema(propios) {
    const t = temaActual();
    THEME = Object.assign({}, TEMAS_ESCENA[t], propios && propios[t]);
}

// Botón de ajustes (⚙): abre el panel con los temas y las casillas propias.
// Los botones .theme-opt llevan data-theme = dark | light | marca | contrast.
function iniciarSelectorTema() {
    const themeBtn = document.getElementById('theme-btn');
    const themePanel = document.getElementById('theme-panel');
    const themeOpts = document.querySelectorAll('.theme-opt');
    if (!themeBtn || !themePanel) return;

    const closePanel = () => {
        themePanel.classList.remove('open');
        themePanel.setAttribute('aria-hidden', 'true');
        themePanel.inert = true;
        themeBtn.classList.remove('active');
        themeBtn.setAttribute('aria-expanded', 'false');
    };
    themeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = themePanel.classList.toggle('open');
        themeBtn.classList.toggle('active', isOpen);
        themeBtn.setAttribute('aria-expanded', String(isOpen));
        themePanel.setAttribute('aria-hidden', String(!isOpen));
        themePanel.inert = !isOpen;
    });
    themePanel.inert = !themePanel.classList.contains('open');
    document.addEventListener('click', (e) => {
        if (!themeBtn.contains(e.target) && !themePanel.contains(e.target)) closePanel();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && themePanel.classList.contains('open')) { closePanel(); themeBtn.focus(); }
    });
    themeOpts.forEach(btn => btn.addEventListener('click', () => {
        const theme = btn.dataset.theme;
        document.body.classList.remove('theme-light', 'theme-contrast', 'theme-marca');
        // El tema SimulaCiencia parte del claro y cambia sus colores por los de la marca.
        if (theme === 'marca') document.body.classList.add('theme-light', 'theme-marca');
        else if (theme !== 'dark') document.body.classList.add('theme-' + theme);
        themeOpts.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        closePanel();
    }));
}

// ── 3. Lienzo y mandos ───────────────────────────────────────────
// Escala la escena (#escena) para que quepa entera en la ventana (apaisada)
// o a lo ancho (móvil). Fija la variable CSS --u = 1 unidad del lienzo, con
// la que se miden los mandos HTML colocados encima.
function encajarEscena(cv, ancho, alto, movil) {
    const esc = document.getElementById('escena');
    const main = esc.parentElement;
    const cs = getComputedStyle(main);
    const w = main.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    let s = w / ancho;
    if (!movil) {
        const top = esc.getBoundingClientRect().top + window.scrollY;
        const h = window.innerHeight - top - 40;
        s = Math.min(s, h / alto);
    }
    s = Math.max(0.2, s);
    esc.style.width = Math.floor(ancho * s) + 'px';
    esc.style.setProperty('--u', s + 'px');
    cv.style.width = '100%';
    cv.style.height = 'auto';
}

// Coloca un elemento HTML sobre el lienzo en { x, y, w } (unidades del lienzo)
function colocarSobreLienzo(el, r, ancho, alto) {
    if (!el) return;
    el.style.left = (100 * r.x / ancho) + '%';
    el.style.top = (100 * r.y / alto) + '%';
    if (r.w != null) el.style.width = (100 * r.w / ancho) + '%';
}

// ── 4. Texto ─────────────────────────────────────────────────────
// Fredoka en los temas del juego (Pizarra y Día); fuente del sistema en los demás
function fuenteJuego() { textFont(THEME.fun ? 'Fredoka' : FUENTE_TEXTO); }

// El número y su unidad no se separan nunca al partir una línea
// (°C y atm se pegan siempre, aunque el número venga de una variable: «{T} °C»)
const UNIDADES_PEGADAS = /(\d) (K|kPa|Pa|mmHg|kg|g|L|mL|cm³|m³|m\/s²|m\/s|km\/h|m|cm|mm|km|s|min|h|N|J|W|V|A|Ω|Hz|nm|%)(?=$|[\s.,;:)])/g;
function pegarUnidades(txt) {
    return String(txt).replace(/ (°C|atm)/g, '\u00a0$1').replace(UNIDADES_PEGADAS, '$1\u00a0$2');
}

// Ancho de un texto con la fuente actual, memorizado (textWidth en cada fotograma
// era de lo más caro al partir y escribir los textos del panel)
const _ANCHOS_TXT = new Map(), _ID_FUENTES = new WeakMap();
function _anchoTexto(s) {
    let f = textFont();
    if (typeof f !== 'string') { if (!_ID_FUENTES.has(f)) _ID_FUENTES.set(f, 'f' + Math.random()); f = _ID_FUENTES.get(f); }
    const k = f + '|' + textStyle() + '|' + textSize() + '|' + s;
    let w = _ANCHOS_TXT.get(k);
    if (w === undefined) { if (_ANCHOS_TXT.size > 5000) _ANCHOS_TXT.clear(); w = textWidth(s); _ANCHOS_TXT.set(k, w); }
    return w;
}

// Parte un texto en líneas que caben en «w» (con la fuente y el tamaño actuales)
function partirLineas(txt, w) {
    const palabras = pegarUnidades(txt).split(/[ \t\n]+/);
    const lineas = [];
    let l = '';
    for (const p of palabras) {
        const prueba = l ? l + ' ' + p : p;
        if (l && _anchoTexto(prueba) > w) { lineas.push(l); l = p; } else l = prueba;
    }
    if (l) lineas.push(l);
    return lineas;
}

// Texto con <strong> → trozos { s, b } (b = negrita)
function trozosRicos(html) {
    const out = [];
    String(html).split(/(<strong>|<\/strong>)/).reduce((neg, parte) => {
        if (parte === '<strong>') return true;
        if (parte === '</strong>') return false;
        if (parte) out.push({ s: parte.replace(/<[^>]+>/g, ''), b: neg });
        return neg;
    }, false);
    return out;
}

// Parte los trozos en líneas (palabra a palabra), respetando las negritas
function partirRico(trozos, w) {
    const palabras = [];
    trozos.forEach(t => pegarUnidades(t.s).split(/([ \t\n]+)/).forEach(p => { if (p) palabras.push({ s: p, b: t.b }); }));
    const lineas = []; let l = [], ancho = 0;
    for (const p of palabras) {
        textStyle(p.b ? BOLD : NORMAL);
        const wp = _anchoTexto(p.s);
        if (/^[ \t\n]+$/.test(p.s)) { if (l.length) { l.push(p); ancho += wp; } continue; }
        if (ancho + wp > w && l.length) {
            while (l.length && /^[ \t\n]+$/.test(l[l.length - 1].s)) l.pop();
            lineas.push(l); l = []; ancho = 0;
        }
        l.push(p); ancho += wp;
    }
    if (l.length) lineas.push(l);
    textStyle(NORMAL);
    return lineas;
}

// Escribe las líneas de partirRico() desde (x, y) con interlineado «lead».
// Devuelve la y siguiente. Usa textAlign(LEFT, TOP) y el color actual.
function textoRico(lineas, x, y, lead) {
    textAlign(LEFT, TOP);
    lineas.forEach(l => {
        let xx = x;
        for (const t of l) { textStyle(t.b ? BOLD : NORMAL); text(t.s, xx, y); xx += _anchoTexto(t.s); }
        y += lead;
    });
    textStyle(NORMAL);
    return y;
}

// ── 5. Dibujos comunes ───────────────────────────────────────────
// Escala de un «salto» (pop) que dura ~0,45 s desde t0 (sin movimiento si el
// sistema pide movimiento reducido)
function salto(t0) {
    if (MOV_REDUCIDO) return 1;
    const e = (millis() - t0) / 450;
    if (e >= 1) return 1;
    return 1 + 0.35 * sin(e * PI) * (1 - e);
}

// Tarjeta de la escena: radio 24, borde fino y, en Pizarra/Día, sombra
// sólida 5 px abajo. t = { x, y, w, h }. Nunca una tarjeta dentro de otra.
function tarjeta(t, relleno, radio = 24) {
    if (THEME.fun) { noStroke(); fill(THEME.ink); rect(t.x, t.y + 5, t.w, t.h, radio); }
    stroke(THEME.cardEdge || THEME.border); strokeWeight(1.5); fill(relleno || THEME.cardBg || THEME.panelBg);
    rect(t.x + 1, t.y + 1, t.w - 2, t.h - 2, radio);
}

// Rótulo de tramo o de estado: píldora del color del estado con el texto en
// negrita, que da un pequeño salto cuando cambia (t0 = momento del cambio).
// (x, y) es la esquina superior izquierda. Devuelve { w, h }.
function etiquetaRotulo(txt, col, x, y, fs, t0) {
    const ink = THEME.ink || '#061523';
    textSize(fs); textStyle(BOLD);
    const w = textWidth(txt) + 2 * fs, h = fs * 2;
    push();
    translate(x + w / 2, y + h / 2);
    scale(salto(t0));
    if (THEME.fun) { noStroke(); fill(ink); rect(-w / 2, -h / 2 + 3, w, h, h / 2); stroke(ink); strokeWeight(2.5); }
    else noStroke();
    fill(col); rect(-w / 2, -h / 2, w, h, h / 2);
    noStroke(); fill(lightness(color(col)) > 55 ? ink : '#ffffff');
    textAlign(CENTER, CENTER); text(txt, 0, 1);
    pop();
    textStyle(NORMAL);
    return { w, h };
}

// Insignia de lectura en un eje (valor + unidad), en el color de acento.
// alin = CENTER (centrada en x) o LEFT (empieza en x).
function insignia(txt, x, y, alin, wMin, fs = 14) {
    textFont('Fredoka'); textStyle(BOLD); textSize(fs);
    const w = max(wMin || 0, textWidth(txt) + 20), h = fs + 12;
    const xr = alin === CENTER ? x - w / 2 : x;
    stroke(THEME.ink || '#061523'); strokeWeight(2); fill(THEME.accent || '#00c8ff');
    rect(xr, y - h / 2, w, h, h / 2);
    noStroke(); fill(THEME.ink || '#061523'); textAlign(CENTER, CENTER); text(txt, xr + w / 2, y + 1);
    textStyle(NORMAL);
}

// Chispa de celebración (estrella de 4 puntas con contorno). Va siempre
// fuera de las partículas y de los objetos: nunca representa «calor».
function chispa(x, y, r) {
    stroke(THEME.ink || '#061523'); strokeWeight(1.8); fill(THEME.change || '#ffd84a');
    beginShape();
    for (let i = 0; i < 8; i++) { const a = i * PI / 4, rr = i % 2 ? r * 0.42 : r; vertex(x + cos(a) * rr, y + sin(a) * rr); }
    endShape(CLOSE);
}

// Estrella de 5 puntas (marcas de la gráfica)
function estrella(x, y, r1, r2) {
    beginShape();
    for (let i = 0; i < 10; i++) {
        const a = -HALF_PI + i * PI / 5, r = i % 2 ? r2 : r1;
        vertex(x + cos(a) * r, y + sin(a) * r);
    }
    endShape(CLOSE);
}

// Sello del momento clave: tarjeta crema con borde rojo, girada −5°, con el
// título en mayúsculas (Fredoka) y una frase corta debajo.
function medirSello(titulo, sub, movil) {
    textFont('Fredoka'); textStyle(BOLD); textSize(movil ? 18 : 22);
    const wT = textWidth(titulo);
    textFont(FUENTE_TEXTO); textStyle(BOLD); textSize(movil ? 13 : 15);
    const wS = sub ? textWidth(sub) : 0;
    textStyle(NORMAL);
    return { w: max(movil ? 160 : 224, wT + 40, wS + 36), h: sub ? (movil ? 56 : 64) : (movil ? 40 : 46) };
}
function sello(titulo, sub, x, y, t0, movil) {
    const { w, h } = medirSello(titulo, sub, movil);
    push();
    translate(x, y); rotate(radians(-5)); scale(salto(t0));
    stroke('#a5281b'); strokeWeight(3.5); fill('#fff6d6'); rect(-w / 2, -h / 2, w, h, 10);
    noStroke(); fill('#a5281b'); textFont('Fredoka'); textStyle(BOLD); textSize(movil ? 18 : 22);
    if (sub) {
        textAlign(CENTER, BASELINE); text(titulo, 0, movil ? 0 : 2);
        fill('#5a1a10'); textFont(FUENTE_TEXTO); textSize(movil ? 13 : 15);
        text(sub, 0, movil ? 20 : 24);
    } else {
        textAlign(CENTER, CENTER); text(titulo, 0, 1);
    }
    pop();
    textStyle(NORMAL);
}

// ── 6. Accesibilidad ─────────────────────────────────────────────
// Los lectores de pantalla anuncian el mensaje del panel de estado cuando
// cambia el rótulo (no en cada fotograma). Necesita <div id="anuncio"
// aria-live="polite"> en la página. m = { tag, txt }.
let ultimoAnuncio = '';
function anunciar(m) {
    if (!m || m.tag === ultimoAnuncio) return;
    ultimoAnuncio = m.tag;
    const el = document.getElementById('anuncio');
    if (el) el.textContent = `${m.tag}. ${m.txt}`;
}

// ── 7. Paneles flotantes («?», «Cómo leer»…) ─────────────────────
// Un botón suelto abre y cierra su panel. Se cierra al pulsar fuera, con
// Escape o con su botón [data-cerrar]. Devuelve { abrir, cerrar }.
function iniciarPopover(botonId, panelId) {
    const panel = document.getElementById(panelId), boton = document.getElementById(botonId);
    if (!panel || !boton) return null;
    const marcar = (abierto) => {
        panel.hidden = !abierto;
        boton.setAttribute('aria-expanded', String(abierto));
        boton.classList.toggle('active', abierto);
    };
    boton.addEventListener('click', (e) => { e.stopPropagation(); marcar(panel.hidden); });
    document.addEventListener('click', (e) => {
        if (!panel.hidden && !panel.contains(e.target) && !boton.contains(e.target)) marcar(false);
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !panel.hidden) { marcar(false); boton.focus(); }
    });
    panel.querySelectorAll('[data-cerrar]').forEach(b => b.addEventListener('click', () => { marcar(false); boton.focus(); }));
    return { abrir: () => marcar(true), cerrar: () => marcar(false) };
}

// ── 8. Retos y álbum ─────────────────────────────────────────────
// Ocultos por defecto: el botón «★ Retos» los despliega (o ?retos=1).
// Al volver a abrir la simulación aparecen otra vez ocultos. Lo conseguido
// se guarda en este navegador con localStorage (sin cookies y sin enviar
// nada a ningún sitio). «Borrar lo conseguido» lo vacía tras confirmar.
//
// Página: #btn-retos (con .btn-retos-txt), aside#panel-retos, #lista-retos,
// #btn-ver-album, #btn-borrar, #confirmar-borrar, #btn-borrar-si,
// #btn-borrar-no y div#album (modal) con #album-tabla.

// Almacén en localStorage. vacio() devuelve la estructura inicial.
// Uso: const ALMACEN = crearAlmacen('simulaciencia-<sim>-retos', () => ({ retos: {}, sellos: {} }));
function crearAlmacen(clave, vacio) {
    return {
        vacio,
        leer() {
            try {
                const d = JSON.parse(localStorage.getItem(clave));
                if (d && typeof d === 'object') return Object.assign(vacio(), d);
            } catch (e) { /* sin almacenamiento: se juega igual, sin guardar */ }
            return vacio();
        },
        guardar(datos) { try { localStorage.setItem(clave, JSON.stringify(datos)); } catch (e) { /* nada */ } },
        borrar() { try { localStorage.removeItem(clave); } catch (e) { /* nada */ } },
    };
}

// Lo que pinta cada simulación (se fija con iniciarPanelRetos)
let RETOS_CFG = { pintar: () => {}, pintarAlbum: () => {}, alBorrar: () => {} };

function abrirRetos() {
    const p = document.getElementById('panel-retos'), b = document.getElementById('btn-retos');
    if (!p) return;
    RETOS_CFG.pintar();
    p.hidden = false;
    document.body.classList.add('retos-abiertos');
    b.setAttribute('aria-expanded', 'true'); b.classList.add('active');
    b.querySelector('.btn-retos-txt').textContent = i18n.t('Ocultar');
}
function cerrarRetos() {
    const p = document.getElementById('panel-retos'), b = document.getElementById('btn-retos');
    if (!p) return;
    p.hidden = true;
    const conf = document.getElementById('confirmar-borrar');
    if (conf) conf.hidden = true;
    document.body.classList.remove('retos-abiertos');
    b.setAttribute('aria-expanded', 'false'); b.classList.remove('active');
    b.querySelector('.btn-retos-txt').textContent = i18n.t('Retos');
}
function abrirAlbum() {
    const a = document.getElementById('album');
    if (!a) return;
    RETOS_CFG.pintarAlbum();
    a.hidden = false;
    a.querySelector('.boton-cerrar').focus();
}
function cerrarAlbum() {
    const a = document.getElementById('album');
    if (!a) return;
    a.hidden = true;
    const b = document.getElementById('btn-ver-album');
    if (b) b.focus();
}

// cfg = { pintar(), pintarAlbum(), alBorrar() }: alBorrar vacía los datos
// de la simulación (el almacén ya se ha borrado) y vuelve a pintar.
function iniciarPanelRetos(cfg, almacen) {
    RETOS_CFG = Object.assign(RETOS_CFG, cfg);
    const b = document.getElementById('btn-retos');
    if (!b) return;
    b.addEventListener('click', () => { if (document.getElementById('panel-retos').hidden) abrirRetos(); else cerrarRetos(); });
    const verAlbum = document.getElementById('btn-ver-album');
    if (verAlbum) verAlbum.addEventListener('click', abrirAlbum);
    const album = document.getElementById('album');
    if (album) album.addEventListener('click', (e) => { if (e.target.id === 'album') cerrarAlbum(); });
    document.querySelectorAll('#panel-retos [data-cerrar], #album [data-cerrar]').forEach(x => x.addEventListener('click', () => {
        if (x.closest('#album')) cerrarAlbum(); else { cerrarRetos(); b.focus(); }
    }));
    const conf = document.getElementById('confirmar-borrar');
    const borrar = document.getElementById('btn-borrar');
    if (conf && borrar) {
        borrar.addEventListener('click', () => { conf.hidden = false; document.getElementById('btn-borrar-no').focus(); });
        document.getElementById('btn-borrar-no').addEventListener('click', () => { conf.hidden = true; borrar.focus(); });
        document.getElementById('btn-borrar-si').addEventListener('click', () => {
            if (almacen) almacen.borrar();
            conf.hidden = true;
            RETOS_CFG.alBorrar();
            borrar.focus();
        });
    }
    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        if (album && !album.hidden) cerrarAlbum();
        else if (!document.getElementById('panel-retos').hidden) { cerrarRetos(); b.focus(); }
    });
}

// ── 9. Textos comunes en los cinco idiomas ───────────────────────
// Los textos de las piezas 10 a 12 vienen traducidos aquí para no repetirlos
// en los diccionarios de cada simulación. Si una simulación tiene su propia
// traducción de la misma frase, gana la suya. tc('Pausa') como i18n.t().
const TEXTOS_COMUNES = {
    en: { 'Pausa': 'Pause', 'Seguir': 'Play', 'Paso adelante': 'Step forward', 'Paso atrás': 'Step back', 'Ritmo': 'Speed', 'Reproducción': 'Playback',
        'Ritmo normal': 'Normal speed', 'Cámara lenta: la mitad de rápido': 'Slow motion: half speed', 'Cámara lenta: la cuarta parte de rápido': 'Slow motion: quarter speed',
        'Enlace para clase': 'Class link', 'Copiar otra vez': 'Copy again', 'Enlace': 'Link', 'Cerrar': 'Close',
        'Copia un enlace que abre la simulación tal como está ahora': 'Copies a link that opens the simulation just as it is now',
        'Enlace copiado: abre la simulación tal como está ahora': 'Link copied: it opens the simulation just as it is now',
        'Enlace para clase: abre la simulación tal como está ahora': 'Class link: it opens the simulation just as it is now',
        'Enlace para clase preparado.': 'Class link ready.',
        'Pégalo en el aula virtual, en una presentación o en la ficha. Abrirá {p}.': 'Paste it into your virtual classroom, a slide or a worksheet. It will open {p}.',
        'la simulación tal como está ahora': 'the simulation just as it is now', 'en pausa': 'paused', 'a cámara lenta (ritmo {r})': 'in slow motion (speed {r})',
        'En pausa': 'Paused', 'Un paso adelante': 'One step forward', 'Un paso atrás': 'One step back',
        'Teclado': 'Keyboard', 'Tab y Mayús + Tab: pasar de un mando a otro': 'Tab and Shift + Tab: move between controls',
        'Flechas: mover un deslizador o elegir la opción vecina': 'Arrow keys: move a slider or pick the next option',
        'Espacio: pausa o seguir': 'Space: pause or play', '«.»: un paso adelante': '“.”: one step forward', '«,»: un paso atrás': '“,”: one step back',
        'R: volver al principio': 'R: start again', 'Esc: cerrar un panel o una gráfica ampliada': 'Esc: close a panel or an enlarged graph' },
    ca: { 'Pausa': 'Pausa', 'Seguir': 'Continua', 'Paso adelante': 'Pas endavant', 'Paso atrás': 'Pas enrere', 'Ritmo': 'Ritme', 'Reproducción': 'Reproducció',
        'Ritmo normal': 'Ritme normal', 'Cámara lenta: la mitad de rápido': 'Càmera lenta: la meitat de ràpid', 'Cámara lenta: la cuarta parte de rápido': 'Càmera lenta: la quarta part de ràpid',
        'Enlace para clase': 'Enllaç per a classe', 'Copiar otra vez': 'Torna a copiar', 'Enlace': 'Enllaç', 'Cerrar': 'Tanca',
        'Copia un enlace que abre la simulación tal como está ahora': 'Copia un enllaç que obre la simulació tal com està ara',
        'Enlace copiado: abre la simulación tal como está ahora': 'Enllaç copiat: obre la simulació tal com està ara',
        'Enlace para clase: abre la simulación tal como está ahora': 'Enllaç per a classe: obre la simulació tal com està ara',
        'Enlace para clase preparado.': 'Enllaç per a classe preparat.',
        'Pégalo en el aula virtual, en una presentación o en la ficha. Abrirá {p}.': 'Enganxa’l a l’aula virtual, en una presentació o a la fitxa. Obrirà {p}.',
        'la simulación tal como está ahora': 'la simulació tal com està ara', 'en pausa': 'en pausa', 'a cámara lenta (ritmo {r})': 'a càmera lenta (ritme {r})',
        'En pausa': 'En pausa', 'Un paso adelante': 'Un pas endavant', 'Un paso atrás': 'Un pas enrere',
        'Teclado': 'Teclat', 'Tab y Mayús + Tab: pasar de un mando a otro': 'Tab i Maj + Tab: passar d’un control a un altre',
        'Flechas: mover un deslizador o elegir la opción vecina': 'Fletxes: moure un control lliscant o triar l’opció del costat',
        'Espacio: pausa o seguir': 'Espai: pausa o continua', '«.»: un paso adelante': '«.»: un pas endavant', '«,»: un paso atrás': '«,»: un pas enrere',
        'R: volver al principio': 'R: tornar al principi', 'Esc: cerrar un panel o una gráfica ampliada': 'Esc: tancar un tauler o una gràfica ampliada' },
    va: { 'Pausa': 'Pausa', 'Seguir': 'Continua', 'Paso adelante': 'Pas endavant', 'Paso atrás': 'Pas enrere', 'Ritmo': 'Ritme', 'Reproducción': 'Reproducció', 'Ritmo normal': 'Ritme normal', 'Cámara lenta: la mitad de rápido': 'Càmera lenta: la meitat de ràpid', 'Cámara lenta: la cuarta parte de rápido': 'Càmera lenta: la quarta part de ràpid', 'Enlace para clase': 'Enllaç per a classe', 'Copiar otra vez': 'Torna a copiar', 'Enlace': 'Enllaç', 'Cerrar': 'Tanca', 'Copia un enlace que abre la simulación tal como está ahora': 'Copia un enllaç que obre la simulació tal com està ara', 'Enlace copiado: abre la simulación tal como está ahora': 'Enllaç copiat: obre la simulació tal com està ara', 'Enlace para clase: abre la simulación tal como está ahora': 'Enllaç per a classe: obre la simulació tal com està ara', 'Enlace para clase preparado.': 'Enllaç per a classe preparat.', 'Pégalo en el aula virtual, en una presentación o en la ficha. Abrirá {p}.': 'Enganxa’l a l’aula virtual, en una presentació o a la fitxa. Obrirà {p}.', 'la simulación tal como está ahora': 'la simulació tal com està ara', 'en pausa': 'en pausa', 'a cámara lenta (ritmo {r})': 'a càmera lenta (ritme {r})', 'En pausa': 'En pausa', 'Un paso adelante': 'Un pas endavant', 'Un paso atrás': 'Un pas enrere', 'Teclado': 'Teclat', 'Tab y Mayús + Tab: pasar de un mando a otro': 'Tab i Maj + Tab: passar d’un control a un altre', 'Flechas: mover un deslizador o elegir la opción vecina': 'Fletxes: moure un control lliscant o triar l’opció del costat', 'Espacio: pausa o seguir': 'Espai: pausa o continua', '«.»: un paso adelante': '«.»: un pas endavant', '«,»: un paso atrás': '«,»: un pas enrere', 'R: volver al principio': 'R: tornar al principi', 'Esc: cerrar un panel o una gráfica ampliada': 'Esc: tancar un tauler o una gràfica ampliada' },
    pt: { 'Pausa': 'Pausar', 'Seguir': 'Continuar', 'Paso adelante': 'Passo à frente', 'Paso atrás': 'Passo atrás', 'Ritmo': 'Ritmo', 'Reproducción': 'Reprodução',
        'Ritmo normal': 'Ritmo normal', 'Cámara lenta: la mitad de rápido': 'Câmera lenta: metade da velocidade', 'Cámara lenta: la cuarta parte de rápido': 'Câmera lenta: um quarto da velocidade',
        'Enlace para clase': 'Link para a aula', 'Copiar otra vez': 'Copiar de novo', 'Enlace': 'Link', 'Cerrar': 'Fechar',
        'Copia un enlace que abre la simulación tal como está ahora': 'Copia um link que abre a simulação tal como está agora',
        'Enlace copiado: abre la simulación tal como está ahora': 'Link copiado: abre a simulação tal como está agora',
        'Enlace para clase: abre la simulación tal como está ahora': 'Link para a aula: abre a simulação tal como está agora',
        'Enlace para clase preparado.': 'Link para a aula pronto.',
        'Pégalo en el aula virtual, en una presentación o en la ficha. Abrirá {p}.': 'Cole-o no ambiente virtual, numa apresentação ou na ficha. Vai abrir {p}.',
        'la simulación tal como está ahora': 'a simulação tal como está agora', 'en pausa': 'pausada', 'a cámara lenta (ritmo {r})': 'em câmera lenta (ritmo {r})',
        'En pausa': 'Pausada', 'Un paso adelante': 'Um passo à frente', 'Un paso atrás': 'Um passo atrás',
        'Teclado': 'Teclado', 'Tab y Mayús + Tab: pasar de un mando a otro': 'Tab e Shift + Tab: passar de um controle a outro',
        'Flechas: mover un deslizador o elegir la opción vecina': 'Setas: mover um controle deslizante ou escolher a opção vizinha',
        'Espacio: pausa o seguir': 'Espaço: pausar ou continuar', '«.»: un paso adelante': '«.»: um passo à frente', '«,»: un paso atrás': '«,»: um passo atrás',
        'R: volver al principio': 'R: voltar ao início', 'Esc: cerrar un panel o una gráfica ampliada': 'Esc: fechar um painel ou um gráfico ampliado' },
    eu: { 'Pausa': 'Pausa', 'Seguir': 'Jarraitu', 'Paso adelante': 'Urrats bat aurrera', 'Paso atrás': 'Urrats bat atzera', 'Ritmo': 'Erritmoa', 'Reproducción': 'Erreprodukzioa',
        'Ritmo normal': 'Erritmo normala', 'Cámara lenta: la mitad de rápido': 'Kamera geldoa: erdia bizkor', 'Cámara lenta: la cuarta parte de rápido': 'Kamera geldoa: laurdena bizkor',
        'Enlace para clase': 'Klaserako esteka', 'Copiar otra vez': 'Kopiatu berriro', 'Enlace': 'Esteka', 'Cerrar': 'Itxi',
        'Copia un enlace que abre la simulación tal como está ahora': 'Simulazioa orain dagoen bezala irekitzen duen esteka kopiatzen du',
        'Enlace copiado: abre la simulación tal como está ahora': 'Esteka kopiatuta: simulazioa orain dagoen bezala irekitzen du',
        'Enlace para clase: abre la simulación tal como está ahora': 'Klaserako esteka: simulazioa orain dagoen bezala irekitzen du',
        'Enlace para clase preparado.': 'Klaserako esteka prest.',
        'Pégalo en el aula virtual, en una presentación o en la ficha. Abrirá {p}.': 'Itsatsi ikasgela birtualean, aurkezpen batean edo fitxan. Hau irekiko du: {p}.',
        'la simulación tal como está ahora': 'simulazioa orain dagoen bezala', 'en pausa': 'pausan', 'a cámara lenta (ritmo {r})': 'kamera geldoan ({r} erritmoa)',
        'En pausa': 'Pausan', 'Un paso adelante': 'Urrats bat aurrera', 'Un paso atrás': 'Urrats bat atzera',
        'Teclado': 'Teklatua', 'Tab y Mayús + Tab: pasar de un mando a otro': 'Tab eta Maius + Tab: kontrol batetik bestera igaro',
        'Flechas: mover un deslizador o elegir la opción vecina': 'Geziak: graduatzailea mugitu edo ondoko aukera hautatu',
        'Espacio: pausa o seguir': 'Zuriunea: pausa edo jarraitu', '«.»: un paso adelante': '«.»: urrats bat aurrera', '«,»: un paso atrás': '«,»: urrats bat atzera',
        'R: volver al principio': 'R: hasierara itzuli', 'Esc: cerrar un panel o una gráfica ampliada': 'Esc: panela edo handitutako grafikoa itxi' },
    gl: { 'Pausa': 'Pausa', 'Seguir': 'Seguir', 'Paso adelante': 'Paso adiante', 'Paso atrás': 'Paso atrás', 'Ritmo': 'Ritmo', 'Reproducción': 'Reprodución',
        'Ritmo normal': 'Ritmo normal', 'Cámara lenta: la mitad de rápido': 'Cámara lenta: a metade de rápido', 'Cámara lenta: la cuarta parte de rápido': 'Cámara lenta: a cuarta parte de rápido',
        'Enlace para clase': 'Ligazón para a clase', 'Copiar otra vez': 'Copiar outra vez', 'Enlace': 'Ligazón', 'Cerrar': 'Pechar',
        'Copia un enlace que abre la simulación tal como está ahora': 'Copia unha ligazón que abre a simulación tal como está agora',
        'Enlace copiado: abre la simulación tal como está ahora': 'Ligazón copiada: abre a simulación tal como está agora',
        'Enlace para clase: abre la simulación tal como está ahora': 'Ligazón para a clase: abre a simulación tal como está agora',
        'Enlace para clase preparado.': 'Ligazón para a clase preparada.',
        'Pégalo en el aula virtual, en una presentación o en la ficha. Abrirá {p}.': 'Pégaa na aula virtual, nunha presentación ou na ficha. Abrirá {p}.',
        'la simulación tal como está ahora': 'a simulación tal como está agora', 'en pausa': 'en pausa', 'a cámara lenta (ritmo {r})': 'a cámara lenta (ritmo {r})',
        'En pausa': 'En pausa', 'Un paso adelante': 'Un paso adiante', 'Un paso atrás': 'Un paso atrás',
        'Teclado': 'Teclado', 'Tab y Mayús + Tab: pasar de un mando a otro': 'Tab e Maiús + Tab: pasar dun control a outro',
        'Flechas: mover un deslizador o elegir la opción vecina': 'Frechas: mover un control desprazable ou escoller a opción veciña',
        'Espacio: pausa o seguir': 'Espazo: pausa ou seguir', '«.»: un paso adelante': '«.»: un paso adiante', '«,»: un paso atrás': '«,»: un paso atrás',
        'R: volver al principio': 'R: volver ao principio', 'Esc: cerrar un panel o una gráfica ampliada': 'Esc: pechar un panel ou unha gráfica ampliada' },
};
function tc(es, vars) {
    let s = i18n.t(es);
    if (s === es && i18n.lang !== 'es') s = (TEXTOS_COMUNES[i18n.lang] || {})[es] || es;
    return vars ? s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m)) : s;
}
// ¿El foco está en un sitio donde las teclas sueltas escriben? (no hay atajo)
function focoEscribe(e) { return !!(e.target.closest && e.target.closest('input:not([type=range]):not([type=checkbox]):not([type=radio]), select, textarea, [contenteditable]')); }

// ── 10. Tiempo: pausa, paso a paso y cámara lenta ────────────────
// Para las escenas con movimiento. La escena pide en cada fotograma cuánto
// tiene que avanzar y el resto (botones, teclas, ?pausa=1&ritmo=0.25) es común.
//   · Motor por pasos fijos (un paso por fotograma a ritmo 1):
//       for (let i = pasosDelFotograma(); i > 0; i--) pasoFisica();
//     TIEMPO.fraccion (0–1) sirve para dibujar entre dos pasos si hace falta.
//   · Motor con dt en segundos: avanzar(dtDelFotograma(dtReal, DT_PASO));
// Página: un <div class="transporte-hueco"></div> donde van los botones.
// iniciarTransporte({ hueco, ritmos: [1, 0.5, 0.25], atras: fn | null,
//                     alCambiar: fn, calentar: pasos })
// Con ?pausa=1 la escena corre «calentar» pasos (lo que tarda en asentarse) y se para.
const TIEMPO = { pausa: false, ritmo: 1, acum: 0, pendientes: 0, fraccion: 0, pausarTras: 0, ui: null };
const RITMO_TXT_COMUN = { 1: '1', 0.5: '½', 0.25: '¼', 2: '2', 4: '4' };
function pasosDelFotograma() {
    if (TIEMPO.pausa) { const n = TIEMPO.pendientes; TIEMPO.pendientes = 0; if (n) TIEMPO.fraccion = 0; return n; }
    TIEMPO.acum += TIEMPO.ritmo;
    const n = Math.floor(TIEMPO.acum + 1e-9);
    TIEMPO.acum -= n; TIEMPO.fraccion = TIEMPO.acum;
    if (TIEMPO.pausarTras > 0 && (TIEMPO.pausarTras -= n) <= 0) { TIEMPO.pausarTras = 0; if (TIEMPO.ui) TIEMPO.ui.pausar(true); }
    return n;
}
function dtDelFotograma(dtReal, dtPaso) {
    if (TIEMPO.pausa) { const n = TIEMPO.pendientes; TIEMPO.pendientes = 0; return n * dtPaso; }
    return dtReal * TIEMPO.ritmo;
}
function iniciarTransporte(cfg) {
    const c = Object.assign({ ritmos: [1, 0.5, 0.25], atras: null, alCambiar: () => {}, calentar: 0 }, cfg);
    const hueco = typeof c.hueco === 'string' ? document.querySelector(c.hueco) : c.hueco;
    if (!hueco) return null;
    const btn = (cls, tecla, html, etiqueta) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'boton-suelto ' + cls; b.innerHTML = html;
        if (tecla) b.setAttribute('aria-keyshortcuts', tecla);
        if (etiqueta) { b.setAttribute('aria-label', etiqueta); b.title = etiqueta + (tecla ? ` (${tecla === 'Space' ? '␣' : tecla})` : ''); }
        return b;
    };
    const grupo = document.createElement('div');
    grupo.className = 'transporte'; grupo.setAttribute('role', 'group'); grupo.setAttribute('aria-label', tc('Reproducción'));
    const play = btn('boton-play', 'Space', '');
    const atras = c.atras ? btn('boton-paso', ',', '<span aria-hidden="true">⏮</span>', tc('Paso atrás')) : null;
    const adelante = btn('boton-paso', '.', '<span aria-hidden="true">⏭</span>', tc('Paso adelante'));
    const carril = document.createElement('div');
    carril.className = 'carril ritmo'; carril.setAttribute('role', 'radiogroup'); carril.setAttribute('aria-label', tc('Ritmo'));
    carril.title = tc('Ritmo');
    const nombres = { 1: 'Ritmo normal', 0.5: 'Cámara lenta: la mitad de rápido', 0.25: 'Cámara lenta: la cuarta parte de rápido' };
    c.ritmos.forEach(r => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'carril-btn'; b.dataset.ritmo = String(r); b.setAttribute('role', 'radio');
        b.textContent = RITMO_TXT_COMUN[r] || String(r);
        if (nombres[r]) { b.setAttribute('aria-label', tc(nombres[r])); b.title = tc(nombres[r]); }
        b.addEventListener('click', () => api.fijarRitmo(r));
        carril.appendChild(b);
    });
    carril.addEventListener('keydown', (e) => {
        const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!d) return;
        e.preventDefault();
        const bs = [...carril.children], i = bs.findIndex(b => b.getAttribute('aria-checked') === 'true');
        const sig = bs[Math.max(0, Math.min(bs.length - 1, i + d))]; sig.focus(); sig.click();
    });
    if (atras) grupo.append(atras);
    grupo.append(play, adelante, carril);
    hueco.appendChild(grupo);
    const api = {
        pausar(v) { if (TIEMPO.pausa === v) return; TIEMPO.pausa = v; TIEMPO.acum = 0; api.actualizar(); c.alCambiar(); },
        alternar() { api.pausar(!TIEMPO.pausa); anunciar({ tag: 'tiempo-' + Date.now(), txt: tc(TIEMPO.pausa ? 'En pausa' : 'Seguir') }); },
        paso(d = 1) {
            api.pausar(true);
            if (d < 0) { if (c.atras) c.atras(); else return; }
            else TIEMPO.pendientes++;
            c.alCambiar();
            anunciar({ tag: 'paso-' + Date.now(), txt: tc(d < 0 ? 'Un paso atrás' : 'Un paso adelante') });
        },
        fijarRitmo(r) { if (!c.ritmos.includes(r)) return; TIEMPO.ritmo = r; TIEMPO.acum = 0; api.actualizar(); c.alCambiar(); },
        actualizar() {
            play.innerHTML = TIEMPO.pausa
                ? `<span class="ico-l" aria-hidden="true">▶</span><span class="txt-l">${tc('Seguir')}</span>`
                : `<span class="ico-l" aria-hidden="true">❚❚</span><span class="txt-l">${tc('Pausa')}</span>`;
            play.setAttribute('aria-pressed', String(TIEMPO.pausa));
            play.title = (TIEMPO.pausa ? tc('Seguir') : tc('Pausa')) + ' (␣)';
            play.classList.toggle('active', TIEMPO.pausa);
            [...carril.children].forEach(b => b.setAttribute('aria-checked', String(+b.dataset.ritmo === TIEMPO.ritmo)));
        },
        // Para el enlace para clase y para ?pausa=1&ritmo=0.25
        parametros(p) { if (TIEMPO.ritmo !== 1) p.set('ritmo', String(TIEMPO.ritmo)); if (TIEMPO.pausa) p.set('pausa', '1'); },
        partesNota(partes) {
            if (TIEMPO.ritmo !== 1) partes.push(tc('a cámara lenta (ritmo {r})', { r: RITMO_TXT_COMUN[TIEMPO.ritmo] || TIEMPO.ritmo }));
            if (TIEMPO.pausa) partes.push(tc('en pausa'));
        },
        urlParam: {
            ritmo: (v) => { const r = { '1': 1, normal: 1, '0.5': 0.5, '0,5': 0.5, '½': 0.5, mitad: 0.5, '0.25': 0.25, '0,25': 0.25, '¼': 0.25, cuarto: 0.25, lenta: 0.25 }[v]; if (r) api.fijarRitmo(r); },
            pausa: (v) => { if (!['1', 'si', 'sí', 'true'].includes(v)) return; if (c.calentar > 0) TIEMPO.pausarTras = c.calentar; else api.pausar(true); },
        },
    };
    play.addEventListener('click', api.alternar);
    adelante.addEventListener('click', () => api.paso(1));
    if (atras) atras.addEventListener('click', () => api.paso(-1));
    // Espacio (fuera de un botón), «.» y «,»
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey || focoEscribe(e)) return;
        if (e.key === '.') { e.preventDefault(); api.paso(1); }
        else if (e.key === ',' && c.atras) { e.preventDefault(); api.paso(-1); }
        else if (e.key === ' ' && !e.target.closest('button, summary, a, input')) { e.preventDefault(); api.alternar(); }
    });
    TIEMPO.ui = api;
    api.actualizar();
    return api;
}

// ── 11. Enlace para clase ────────────────────────────────────────
// Un botón (#btn-enlace) copia un enlace que abre la simulación tal como
// está ahora. Los parámetros son los mismos que ya leen las fichas, así
// que los enlaces antiguos siguen valiendo. El panel lo crea este código.
// iniciarEnlaceClase({ ruta: 'gases', parametros: (p) => p.set(…), nota: (partes) => partes.push(…) })
function iniciarEnlaceClase(cfg) {
    const boton = document.getElementById('btn-enlace');
    if (!boton) return null;
    const panel = document.createElement('div');
    panel.id = 'panel-enlace'; panel.className = 'panel-flotante panel-enlace'; panel.hidden = true;
    panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-labelledby', 'enlace-titulo');
    panel.innerHTML = `<div class="panel-cab"><h2 id="enlace-titulo"></h2><button type="button" class="boton-cerrar" data-cerrar="panel-enlace" aria-label="${tc('Cerrar')}">✕</button></div>
        <label class="sr-only" for="enlace-url">${tc('Enlace')}</label>
        <input type="text" id="enlace-url" class="enlace-url" readonly>
        <p id="enlace-nota" class="nota"></p>
        <div class="retos-botones"><button type="button" id="btn-copiar-enlace" class="boton-suelto">${tc('Copiar otra vez')}</button></div>`;
    document.body.appendChild(panel);
    boton.setAttribute('aria-controls', 'panel-enlace');
    const $e = (id) => document.getElementById(id);
    const url = () => {
        const p = new URLSearchParams();
        if (cfg.parametros) cfg.parametros(p);
        if (TIEMPO.ui) TIEMPO.ui.parametros(p);
        if (i18n.lang !== 'es') p.set('lang', i18n.lang);
        const q = p.toString();
        return `https://simulaciencia.es/simulaciones/${cfg.ruta}/` + (q ? '?' + q.replace(/%2C/g, ',') : '');
    };
    const titulo = (ok) => { $e('enlace-titulo').textContent = ok ? '✓ ' + tc('Enlace copiado: abre la simulación tal como está ahora') : tc('Enlace para clase: abre la simulación tal como está ahora'); };
    const copiar = () => {
        const u = $e('enlace-url').value;
        try { navigator.clipboard.writeText(u).then(() => titulo(true), () => titulo(false)); } catch (e) { titulo(false); }
    };
    const preparar = () => {
        $e('enlace-url').value = url();
        const partes = [];
        if (cfg.nota) cfg.nota(partes);
        if (TIEMPO.ui) TIEMPO.ui.partesNota(partes);
        $e('enlace-nota').textContent = tc('Pégalo en el aula virtual, en una presentación o en la ficha. Abrirá {p}.', { p: partes.length ? partes.join(', ') : tc('la simulación tal como está ahora') });
        titulo(false); copiar();
        anunciar({ tag: 'enlace-' + Date.now(), txt: tc('Enlace para clase preparado.') });
    };
    iniciarPopover('btn-enlace', 'panel-enlace');
    boton.addEventListener('click', () => { if (!panel.hidden) { preparar(); $e('enlace-url').select(); } });
    $e('btn-copiar-enlace').addEventListener('click', () => { $e('enlace-url').select(); copiar(); });
    return { url, preparar };
}

// ── 12. Teclado en la ayuda ──────────────────────────────────────
// Añade al final del panel «?» la lista de teclas. extra: frases propias ya traducidas.
function ayudaTeclado(panelId = 'panel-ayuda', extra = []) {
    const panel = document.getElementById(panelId);
    if (!panel || panel.querySelector('.ayuda-teclado')) return;
    const lista = ['Tab y Mayús + Tab: pasar de un mando a otro', 'Flechas: mover un deslizador o elegir la opción vecina'].map(s => tc(s));
    if (TIEMPO.ui) { lista.push(tc('Espacio: pausa o seguir'), tc('«.»: un paso adelante')); if (document.querySelector('.transporte [aria-keyshortcuts=","]')) lista.push(tc('«,»: un paso atrás')); }
    if (document.querySelector('[aria-keyshortcuts="R"]')) lista.push(tc('R: volver al principio'));
    lista.push(...extra, tc('Esc: cerrar un panel o una gráfica ampliada'));
    const d = document.createElement('details');
    d.className = 'ayuda-teclado';
    d.innerHTML = `<summary>${tc('Teclado')}</summary><ul>${lista.map(s => `<li>${s.replace(/^([^:]+):/, '<kbd>$1</kbd>')}</li>`).join('')}</ul>`;
    panel.appendChild(d);
}
