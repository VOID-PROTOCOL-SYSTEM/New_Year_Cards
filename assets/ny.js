(function () {
  'use strict';
  var B = document.body, base = B.dataset.base || '', NY, root = (function () { var u = new URL(base || './', location.href); u.search = ''; u.hash = ''; return u.href; })(), U = function (p) { return root + p; };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var q = new URLSearchParams(location.search), beatFx = null;
  var isLite = function () { return document.documentElement.classList.contains('lite'); };
  function autoLite() { return matchMedia('(pointer: coarse)').matches || innerWidth < 820 || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4; }
  var testT = q.get('test') ? Date.now() + (+q.get('test') || 10) * 1000 : 0;   // ?test=8 -> unlocks in 8 s
  var at = function (c) { return testT || Date.parse(c.unlock || NY.unlock); };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ── fireworks / confetti / stars / bokeh canvas ── */
  var COL = [[0, 245, 255], [255, 45, 120], [180, 77, 255], [247, 255, 0], [0, 255, 159], [255, 255, 255]];
  var CC = ['#00f5ff', '#ff2d78', '#b44dff', '#f7ff00', '#00ff9f', '#ffffff', '#ffd24a'];
  function fx(cv, o) {
    var c = cv.getContext('2d'), dpr = 1, W, H, P = [], R = [], S = [], C = [], K = [], sh = null, next = 0, nextS = 3000, run = true, i;
    function size() { var base = isLite() ? 1 : Math.min(devicePixelRatio || 1, 1.75), s = Math.min(1, Math.sqrt(1.5e6 / (innerWidth * innerHeight * base * base))); dpr = base * s; W = cv.width = innerWidth * dpr | 0; H = cv.height = innerHeight * dpr | 0; }   // capped pixel count: phones were drawing millions of pixels per frame
    size(); addEventListener('resize', size);
    if (o.stars) for (i = 0; i < (reduce ? 50 : 170); i++) S.push({ x: Math.random(), y: Math.random() * .6, r: Math.random() * 1.3 + .3, p: Math.random() * 6.28 });
    if (o.bokeh && !reduce) for (i = 0; i < o.bokeh; i++) K.push({ x: Math.random(), y: Math.random(), r: 18 + Math.random() * 50, v: .0006 + Math.random() * .0012, c: COL[Math.random() * 5 | 0], a: .06 + Math.random() * .1 });
    function burst(x, y) {
      var a = COL[Math.random() * COL.length | 0], b = COL[Math.random() * COL.length | 0], n = (isLite() ? 30 : 60) + Math.random() * (isLite() ? 20 : 50) | 0, ring = Math.random() < .35;
      for (var i = 0; i < n; i++) { var ang = Math.PI * 2 * i / n, v = ring ? 3.4 : Math.random() * 4.6 + 1; P.push({ x: x, y: y, vx: Math.cos(ang) * v * dpr, vy: Math.sin(ang) * v * dpr, l: 1, d: .007 + Math.random() * .01, c: i % 3 ? a : b }); }
    }
    function launch() { R.push({ x: W * (.12 + Math.random() * .76), y: H * .7, ty: H * (.1 + Math.random() * .32), vy: -(8 + Math.random() * 3) * dpr }); }
    function piece(x, y, vx, vy) { C.push({ x: x, y: y, vx: vx, vy: vy, r: Math.random() * 6.28, vr: (Math.random() - .5) * .3, w: (5 + Math.random() * 6) * dpr, h: (3 + Math.random() * 4) * dpr, c: CC[Math.random() * CC.length | 0], f: Math.random() * 6.28 }); }
    function frame(t) {
      if (!run) return; requestAnimationFrame(frame);
      c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H);
      S.forEach(function (s) { c.fillStyle = 'rgba(255,255,255,' + (.35 + .6 * Math.abs(Math.sin(t / 800 + s.p))) + ')'; c.fillRect(s.x * W, s.y * H, s.r * dpr, s.r * dpr); });
      if (o.drift && C.length < (isLite() ? Math.min(o.drift, 14) : o.drift) && Math.random() < .15) piece(Math.random() * W, -12 * dpr, 0, 1.2 * dpr);
      C = C.filter(function (p) {
        p.vy = Math.min(p.vy + .28 * dpr, 3 * dpr); p.vx *= .985; p.f += .12; p.x += p.vx + Math.sin(p.f) * .7 * dpr; p.y += p.vy; p.r += p.vr; if (p.y > H + 20) return false;
        c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.scale(1, Math.abs(Math.cos(p.f))); c.globalAlpha = .9; c.fillStyle = p.c; c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); c.restore(); return true;
      });
      c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
      if (!isLite()) K.forEach(function (k) { k.y -= k.v; if (k.y < -.1) { k.y = 1.1; k.x = Math.random(); } var x = k.x * W, y = k.y * H, r = k.r * dpr, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + k.c + ',' + k.a + ')'); g.addColorStop(1, 'rgba(' + k.c + ',0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill(); });
      if (o.stars && !reduce && t > nextS) { sh = { x: W * (.1 + Math.random() * .6), y: H * Math.random() * .25, vx: (11 + Math.random() * 5) * dpr, vy: (3 + Math.random() * 3) * dpr, l: 1 }; nextS = t + 4500 + Math.random() * 5000; }
      if (sh) { var g = c.createLinearGradient(sh.x, sh.y, sh.x - sh.vx * 7, sh.y - sh.vy * 7); g.addColorStop(0, 'rgba(255,255,255,' + sh.l + ')'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.strokeStyle = g; c.lineWidth = 2 * dpr; c.beginPath(); c.moveTo(sh.x, sh.y); c.lineTo(sh.x - sh.vx * 7, sh.y - sh.vy * 7); c.stroke(); sh.x += sh.vx; sh.y += sh.vy; sh.l -= .016; if (sh.l <= 0) sh = null; }
      R = R.filter(function (r) { r.y += r.vy; r.vy *= .985; c.strokeStyle = 'rgba(255,220,180,.9)'; c.lineWidth = 2 * dpr; c.beginPath(); c.moveTo(r.x, r.y); c.lineTo(r.x, r.y + 14 * dpr); c.stroke(); if (r.y <= r.ty || r.vy > -1.5) { burst(r.x, r.y); return false; } return true; });
      P = P.filter(function (p) { p.x += p.vx; p.y += p.vy; p.vy += .04 * dpr; p.vx *= .984; p.vy *= .984; p.l -= p.d; if (p.l <= 0) return false; c.strokeStyle = 'rgba(' + p.c + ',' + p.l + ')'; c.lineWidth = 2.2 * dpr; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 2, p.y - p.vy * 2); c.stroke(); return true; });
      if (o.auto && t > next) { launch(); next = t + 900 + Math.random() * 1800; }
    }
    requestAnimationFrame(frame);
    return {
      launch: launch, barrage: function (n) { for (var i = 0; i < n; i++) setTimeout(launch, i * 140); },
      burstAt: function (x, y) { if (run) burst(x * dpr, y * dpr); },
      spark: function (x, y) { if (run && P.length < 600) P.push({ x: x * dpr, y: y * dpr, vx: (Math.random() - .5) * 2 * dpr, vy: (Math.random() - .5) * 2 * dpr, l: 1, d: .045, c: COL[Math.random() * COL.length | 0] }); },
      confetti: function (n) { for (var i = 0; i < n; i++) { var left = i % 2; piece(left ? 0 : W, H, (left ? 1 : -1) * (3 + Math.random() * 9) * dpr, -(9 + Math.random() * 11) * dpr); } },
      pause: function () { run = false; }, resume: function () { if (!run) { run = true; requestAnimationFrame(frame); } },
      stop: function () { run = false; c.clearRect(0, 0, W, H); }
    };
  }

  /* ── synthwave scene: Taj + Melbourne skyline with windows, reflection, beams, string lights ── */
  function skyline() {
    var seed = 11, H = 240, x, g, i;
    function r() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    function pick(a) { return a[r() * a.length | 0]; }
    function lm(x, w) { return [[0, 312], [635, 762], [770, 846], [855, 906], [945, 1026], [1050, 1178]].some(function (a) { return x + w > a[0] && x < a[1]; }); }
    var d = '<defs><linearGradient id="bf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#241046"/><stop offset="1" stop-color="#080312"/></linearGradient>' +
      [['wc', '#00f5ff'], ['wm', '#ff2d78'], ['wy', '#f7ff00']].map(function (p) { return '<pattern id="' + p[0] + '" width="9" height="11" patternUnits="userSpaceOnUse"><rect x="2.5" y="3" width="3.5" height="4.5" fill="' + p[1] + '"/></pattern>'; }).join('') +
      '<pattern id="ar" width="13" height="22" patternUnits="userSpaceOnUse"><path d="M2 22V13Q6.5 4 11 13V22" fill="none" stroke="#00f5ff" stroke-width="1"/></pattern></defs>';
    g = '<g id="skyG"><g class="bk">';
    for (x = 0; x < 1200;) { var w = 16 + r() * 20 | 0, h = 80 + r() * 110 | 0; g += r() < .3 ? '<path d="M' + x + ' ' + H + 'V' + (H - h) + 'L' + (x + w / 2) + ' ' + (H - h - 14) + 'L' + (x + w) + ' ' + (H - h) + 'V' + H + 'Z"/>' : '<rect x="' + x + '" y="' + (H - h) + '" width="' + w + '" height="' + h + '"/>'; x += w + 2; }
    g += '</g><g class="cy">';
    for (x = 312; x < 1190;) {
      var bw = 24 + r() * 30 | 0, bh = 60 + r() * 100 | 0;
      if (lm(x, bw)) { x += 6; continue; }
      var y = H - bh, cx = x + bw / 2, t = r() * 5 | 0;
      g += '<rect x="' + x + '" y="' + y + '" width="' + bw + '" height="' + bh + '" fill="url(#bf)"/>';
      if (t === 0) g += '<line x1="' + cx + '" y1="' + y + '" x2="' + cx + '" y2="' + (y - 18) + '"/><circle class="bc" cx="' + cx + '" cy="' + (y - 19) + '" r="2"/>';
      else if (t === 1) g += '<rect x="' + (x + bw * .2) + '" y="' + (y - 10) + '" width="' + bw * .6 + '" height="10" fill="url(#bf)"/><rect x="' + (x + bw * .35) + '" y="' + (y - 18) + '" width="' + bw * .3 + '" height="8" fill="url(#bf)"/>';
      else if (t === 2) g += '<path d="M' + x + ' ' + y + 'L' + (x + bw) + ' ' + (y - 14) + 'V' + y + 'Z" fill="url(#bf)"/>';
      else if (t === 3) g += '<path d="M' + x + ' ' + y + 'L' + cx + ' ' + (y - 22) + 'L' + (x + bw) + ' ' + y + 'Z" fill="url(#bf)"/>';
      g += '<rect class="win" x="' + (x + 3) + '" y="' + (y + 5) + '" width="' + (bw - 6) + '" height="' + (bh - 9) + '" fill="url(#' + pick(['wc', 'wc', 'wm', 'wy']) + ')" style="animation-delay:-' + (r() * 5).toFixed(1) + 's"/>';
      if (r() < .45) g += '<line class="tr" x1="' + x + '" y1="' + (y + bh * .3 | 0) + '" x2="' + (x + bw) + '" y2="' + (y + bh * .3 | 0) + '"/>';
      x += bw + 3;
    }
    // Rialto, Eureka Tower, Flinders St Station
    g += '<rect x="775" y="72" width="28" height="168" fill="url(#bf)"/><rect x="805" y="104" width="30" height="136" fill="url(#bf)"/><rect x="781" y="62" width="16" height="10" fill="url(#bf)"/><line x1="789" y1="62" x2="789" y2="36"/><circle class="bc" cx="789" cy="34" r="2"/>' +
      '<rect class="win" x="778" y="78" width="22" height="156" fill="url(#wc)"/><rect class="win" x="808" y="110" width="24" height="124" fill="url(#wy)" style="animation-delay:-2s"/>' +
      '<rect x="862" y="52" width="36" height="188" fill="url(#bf)"/><rect class="win" x="865" y="92" width="30" height="142" fill="url(#wc)"/><line class="tr" x1="862" y1="130" x2="898" y2="130"/><line class="tr" x1="862" y1="180" x2="898" y2="180"/><line x1="880" y1="22" x2="880" y2="42"/><circle class="bc" cx="880" cy="20" r="2"/>' +
      '<rect class="gold" x="866" y="42" width="28" height="10"/><rect class="gold" x="862" y="52" width="36" height="40"/><line class="gl" x1="862" y1="64" x2="898" y2="64"/><line class="gl" x1="862" y1="76" x2="898" y2="76"/>' +
      '<rect x="640" y="206" width="124" height="34" fill="url(#bf)"/><rect x="640" y="214" width="124" height="26" fill="url(#ar)" style="stroke:none"/><rect x="692" y="182" width="26" height="24" fill="url(#bf)"/>' +
      '<path class="grn" d="M690 182Q705 138 720 182Z"/><rect class="grn" x="702" y="132" width="6" height="9"/><line class="grn" x1="705" y1="132" x2="705" y2="118"/><circle class="clk" cx="705" cy="194" r="6"/><path class="clk" d="M705 190V194H708"/>' +
      '<path d="M642 206v-14l5-8 5 8v14M752 206v-14l5-8 5 8v14"/>';
    g += '</g>';
    // Taj Mahal
    g += '<g class="taj"><rect x="28" y="222" width="264" height="18"/><rect x="62" y="176" width="36" height="46"/><path d="M60 176Q80 148 100 176Z"/><rect x="222" y="176" width="36" height="46"/><path d="M220 176Q240 148 260 176Z"/>' +
      '<rect x="100" y="150" width="120" height="72"/><path d="M146 222V184Q160 162 174 184V222"/><path d="M110 222V196Q118 184 126 196V222M194 222V196Q202 184 210 196V222"/><rect x="124" y="138" width="72" height="12"/>' +
      '<path d="M118 138C106 104 142 98 160 62C178 98 214 104 202 138Z"/><line x1="160" y1="62" x2="160" y2="44"/><circle cx="160" cy="40" r="3.5"/>' +
      '<rect x="101" y="130" width="12" height="20"/><path d="M99 130Q107 112 115 130Z"/><rect x="207" y="130" width="12" height="20"/><path d="M205 130Q213 112 221 130Z"/>' +
      '<rect x="44" y="104" width="10" height="118"/><rect x="266" y="104" width="10" height="118"/><rect x="41" y="132" width="16" height="3"/><rect x="41" y="162" width="16" height="3"/><rect x="41" y="192" width="16" height="3"/><rect x="263" y="132" width="16" height="3"/><rect x="263" y="162" width="16" height="3"/><rect x="263" y="192" width="16" height="3"/>' +
      '<path d="M42 104Q49 86 56 104Z"/><path d="M264 104Q271 86 278 104Z"/><line x1="49" y1="86" x2="49" y2="76"/><line x1="271" y1="86" x2="271" y2="76"/></g>';
    // Arts Centre spire + Melbourne Star
    g += '<g class="cy"><rect x="950" y="208" width="70" height="32" fill="url(#bf)"/><path d="M968 240L978 150L983 96L986 38L989 96L994 150L1004 240" fill="url(#bf)"/>';
    [[200, 972, 1000], [170, 975, 997], [140, 978, 994], [110, 980, 992], [80, 982, 990]].forEach(function (a, i, arr) { g += '<line x1="' + a[1] + '" y1="' + a[0] + '" x2="' + a[2] + '" y2="' + a[0] + '"/>'; if (arr[i + 1]) g += '<line x1="' + a[1] + '" y1="' + a[0] + '" x2="' + arr[i + 1][2] + '" y2="' + arr[i + 1][0] + '"/><line x1="' + a[2] + '" y1="' + a[0] + '" x2="' + arr[i + 1][1] + '" y2="' + arr[i + 1][0] + '"/>'; });
    g += '<circle class="bc" cx="986" cy="36" r="2"/></g><g class="wh"><path d="M1115 165L1092 240M1115 165L1138 240"/><g class="wheel"><circle cx="1115" cy="165" r="48"/><circle cx="1115" cy="165" r="36"/>';
    for (i = 0; i < 12; i++) { var an = i * Math.PI / 6, ca = Math.cos(an), sa = Math.sin(an); g += '<line x1="1115" y1="165" x2="' + (1115 + 48 * ca).toFixed(1) + '" y2="' + (165 + 48 * sa).toFixed(1) + '"/><circle class="gd" cx="' + (1115 + 48 * ca).toFixed(1) + '" cy="' + (165 + 48 * sa).toFixed(1) + '" r="3"/>'; }
    g += '</g><circle class="gd" cx="1115" cy="165" r="4"/></g></g></g>';
    var WN = { wc: '', wm: '', wy: '' }, BC = '';
    g = g.replace(/<rect class="win"[^>]*?fill="url\(#(w[cmy])\)"[^>]*\/>/g, function (m, k) { WN[k] += m.replace(' class="win"', '').replace(/ style="[^"]*"/, ''); return ''; });
    g = g.replace(/<circle class="bc"[^>]*\/>/g, function (m) { BC += m; return ''; });
    var ov = function (c, inner) { return '<svg class="sky-line wl ' + c + '" viewBox="0 0 1200 240" preserveAspectRatio="xMidYMax slice">' + inner + '</svg>'; };
    return ['<svg class="sky-line" viewBox="0 0 1200 240" preserveAspectRatio="xMidYMax slice">' + d + g + '</svg>' + ov('w-c', WN.wc) + ov('w-m', WN.wm) + ov('w-y', WN.wy) + ov('w-b', BC), '<svg class="refl" viewBox="0 0 1200 240" preserveAspectRatio="xMidYMax slice"><use href="#skyG"/></svg>'];
  }
  function lights() {
    var s = '<svg class="lights" viewBox="0 0 1200 60" preserveAspectRatio="xMidYMin slice"><path d="', G = ['', '', '', '', ''], cols = ['#ff2d78', '#00f5ff', '#f7ff00', '#b44dff', '#00ff9f'], n = 0;
    for (var i = 0; i < 4; i++) { var x = i * 300; s += 'M' + x + ' 0Q' + (x + 150) + ' 56 ' + (x + 300) + ' 0'; for (var k = 1; k < 10; k++) { var t = k / 10, c = cols[n % 5], cx = (x + 300 * t).toFixed(1), cy = (112 * t * (1 - t) + 5).toFixed(1); G[n % 5] += '<circle cx="' + cx + '" cy="' + cy + '" r="9" fill="' + c + '" opacity=".22"/><circle cx="' + cx + '" cy="' + cy + '" r="4" fill="' + c + '"/>'; n++; } }
    return s + '"/>' + G.map(function (g, i) { return '<g class="bg" style="animation-delay:' + (i * .4) + 's">' + g + '</g>'; }).join('') + '</svg>';
  }
  function sparkle(p) {
    [[-4, 18, 22], [100, 10, 30], [8, 92, 16], [96, 86, 24], [50, -14, 18], [-8, 55, 14], [104, 52, 18]].forEach(function (a, i) { var s = el('span', 'sp', '✦'); s.style.cssText = 'left:' + a[0] + '%;top:' + a[1] + '%;font-size:' + a[2] + 'px;animation-delay:' + (i * .37) + 's'; p.appendChild(s); });
  }
  function scene() {
    var sk = skyline();
    var s = el('div', 'scene', '<i class="beam b1"></i><i class="beam b2"></i><i class="beam b3"></i><div class="halo"></div><div class="sun"></div><div class="haze"></div>' + sk[0] + '<div class="mist"></div><div class="floor"><i></i>' + sk[1] + '</div><canvas></canvas><div class="vig"></div><div class="pulse"></div><div class="scan"></div>' +
      lights() + '<i class="cn tl"></i><i class="cn tr"></i><i class="cn bl"></i><i class="cn br"></i><div class="hud l">NEW_YEAR.EXE // v2027</div><div class="hud r">INDIA × MELBOURNE</div>');
    B.prepend(s);
    B.appendChild(el('div', 'ticker', '<span>' + new Array(4).join('HAPPY NEW YEAR ✦ 2027 ✦ SIGNAL FROM ' + esc(NY.from).toUpperCase() + ' ✦ NEON NIGHTS ✦ ONE MORE LAP AROUND THE SUN ✦ ') + '</span>'));
    var f = fx($('canvas', s), { stars: true, auto: true, bokeh: 12, drift: reduce ? 0 : 45 }), bn = 0;
    onBeat = function () { if (++bn % 4 === 0) f.launch(); };
    if (!reduce) addEventListener('pointermove', function (e) { s.style.setProperty('--px', (e.clientX / innerWidth - .5).toFixed(3)); if (e.pointerType === 'mouse') f.spark(e.clientX, e.clientY); });
    document.addEventListener('pointerdown', function (e) { if (!e.target.closest('a,button,.card,.player,.boot')) f.burstAt(e.clientX, e.clientY); });
    return f;
  }

  /* ── background music + beat sync (fades out 5 s before midnight, returns ~1 s after the video ends) ── */
  var M = { begin: function () {}, hold: function () {}, hardStop: function () {}, release: function () {} }, onBeat = null;
  function initMusic() {
    if (!NY.music) return;
    var a = new Audio(U(NY.music)), want = true, held = false, playing = false, vol = 0, t, btn = el('button', 'mt', '♪ MUSIC ON'), extra = +(q.get('delay') || NY.beatDelay || 0);
    var ac, an, gain, fb, pl, lo = 2, hi = 7, avgF = 0, peakF = 1e-9, peakL = 1e-6, last = 0, lt = 0, beat = 0, bass = 0, dirty = false, Q = [], BM = null, bi = 0, lastPos = 0, bn = 0, looping = false, root = document.documentElement.style;
    try { want = localStorage.getItem('music') !== 'off'; } catch (e) {}
    a.loop = true; a.volume = 0; a.preload = 'auto'; btn.hidden = true; B.appendChild(btn);
    a.addEventListener('canplay', function () { btn.hidden = false; });
    // each page is a fresh load, so remember where the track was and carry on from there (plus the time that passed)
    function savePos() { try { if (playing) sessionStorage.setItem('musicPos', JSON.stringify([a.currentTime, Date.now()])); } catch (e) {} }
    setInterval(savePos, 500); addEventListener('pagehide', savePos);
    a.addEventListener('loadedmetadata', function () { try { var s = JSON.parse(sessionStorage.getItem('musicPos')); if (s && a.duration) a.currentTime = (s[0] + (Date.now() - s[1]) / 1000) % a.duration; } catch (e) {} });
    if (NY.beats) fetch(U(NY.beats)).then(function (r) { return r.json(); }).then(function (j) { BM = j.beats; }).catch(function () {});   // pre-analysed beat times: exact sync btn.textContent = want ? '♪ MUSIC ON' : '♪ MUSIC OFF';
    function setVol(v) { vol = v; if (gain) gain.gain.value = v; else a.volume = v; }
    function fade(to, ms, cb) { clearInterval(t); var from = vol, n = Math.max(1, ms / 50 | 0), i = 0; t = setInterval(function () { i++; setVol(Math.max(0, Math.min(1, from + (to - from) * i / n))); if (i >= n) { clearInterval(t); if (cb) cb(); } }, 50); }
    function graph() {   // analyser sits BEFORE the fade gain, so fades never look like beats
      var AC = window.AudioContext || window.webkitAudioContext; if (ac || !AC || reduce) return;
      try {
        ac = new AC(); var s = ac.createMediaElementSource(a); gain = ac.createGain(); gain.gain.value = vol; an = ac.createAnalyser(); an.fftSize = 2048; an.smoothingTimeConstant = .2; fb = new Float32Array(an.frequencyBinCount); pl = new Float32Array(an.frequencyBinCount);
        var bw = ac.sampleRate / an.fftSize; lo = Math.max(1, Math.round(40 / bw)); hi = Math.max(lo + 1, Math.round(150 / bw));
        s.connect(an); an.connect(gain); gain.connect(ac.destination); a.volume = 1; runLoop();
      } catch (e) { ac = an = gain = null; }
    }
    function runLoop() { if (!looping && !reduce) { looping = true; loop(); } }
    function hw() { return ac ? ((ac.baseLatency || 0) + (ac.outputLatency || 0)) * 1000 : 0; }
    function lat() { return Math.max(0, Math.min(600, ((ac.baseLatency || 0) + (ac.outputLatency || 0)) * 1000 - 20) + extra); }   // line visuals up with what the ear hears
    function loop() {
      requestAnimationFrame(loop); var now = performance.now(), n = 0, hit = 0, i;
      if (BM && playing) {   // beat map: pulse exactly when the track's own beat plays, lined up with the speaker delay
        var pos = a.currentTime - (Math.min(600, hw()) + extra) / 1000, dB = Math.min(100, now - (lt || now)) / 16.7, k0 = Math.min(1, vol / .3);
        if (pos < lastPos - .5) bi = 0; lastPos = pos;
        while (bi < BM.length && BM[bi][0] <= pos) { if (pos - BM[bi][0] < .12) hit = Math.max(hit, .3 + .7 * BM[bi][1]); bi++; }
        bn = Math.max(bn * Math.pow(.93, dB), hit * .85); n = bn * k0; if (k0 < .5) hit = 0;
        Q.push({ at: now, n: n, hit: hit });
      } else if (an && playing) {
        an.getFloatFrequencyData(fb); var dt = Math.min(100, now - (lt || now)) / 16.7, w = 1 - Math.pow(.96, dt), L = 0, f = 0, c;   // frame-rate independent
        for (i = lo; i <= hi; i++) { c = Math.pow(10, fb[i] / 20); L += c; f += Math.max(0, c - pl[i]); pl[i] = c; }   // L = bass level, f = spectral flux (new bass energy = an onset)
        L /= (hi - lo + 1); f /= (hi - lo + 1);
        peakL = Math.max(peakL * Math.pow(.998, dt), L); n = L / peakL; peakF = Math.max(peakF * Math.pow(.998, dt), f);
        if (f / peakF > .25 && f > avgF * 2.2 && now - last > 260) { last = now; hit = Math.min(1, .6 + (f / Math.max(avgF, 1e-12) - 2.2) * .08); }
        avgF += (f - avgF) * w;
        var k = Math.min(1, vol / .3); n *= k; if (k < .5) hit = 0;
        Q.push({ at: now + lat(), n: n, hit: hit });
      } else Q.push({ at: now, n: 0, hit: 0 });
      lt = now;
      while (Q.length && Q[0].at <= now) { var it = Q.shift(); bass += (it.n - bass) * .45; if (it.hit) { beat = Math.max(beat, it.hit); if (onBeat) onBeat(); if (q.get('debug')) (window.__beats = window.__beats || []).push([now, a.currentTime]); } }
      beat *= Math.pow(.87, Math.min(100, now - (window.__pt || now)) / 16.7); window.__pt = now;
      if (beatFx) beatFx(beat, bass);
    }
    function start(g) { if (!want || held) return; if (g) graph(); runLoop(); if (ac && ac.state === 'suspended') ac.resume(); var p = a.play(); if (p && p.then) p.then(function () { playing = true; fade(.5, 1500); }).catch(function () {}); }
    function stop(ms) { if (!playing) return; fade(0, ms, function () { a.pause(); playing = false; }); }
    btn.onclick = function () { want = !want; try { localStorage.setItem('music', want ? 'on' : 'off'); } catch (e) {} btn.textContent = want ? '♪ MUSIC ON' : '♪ MUSIC OFF'; want ? start(true) : stop(300); };
    M = { begin: function () { start(true); }, hold: function () { held = true; stop(3500); }, hardStop: function () { held = true; stop(250); }, release: function () { held = false; setTimeout(function () { start(true); }, 1000); } };
  }

  /* ── countdown helpers ── */
  function parts(ms) { var s = Math.max(0, ms) / 1000 | 0; return [s / 86400 | 0, s % 86400 / 3600 | 0, s % 3600 / 60 | 0, s % 60]; }
  function cdMarkup() { return ['DAYS', 'HRS', 'MIN', 'SEC'].map(function (l) { return '<div class="u"><b>00</b><small>' + l + '</small></div>'; }).join(''); }
  function setCd(box, ms) { var p = parts(ms), b = box.querySelectorAll('b'); p.forEach(function (v, i) { var t = pad(v); if (b[i].textContent !== t) { b[i].textContent = t; b[i].style.animation = 'none'; void b[i].offsetWidth; b[i].style.animation = ''; } }); }
  function scramble(e) {
    if (!e || reduce) return; var text = e.dataset.text || e.textContent, f = 0, G = '!<>-_\\/[]{}=+*^?#01'; e.dataset.text = text; clearInterval(e._t);
    e._t = setInterval(function () { var o = ''; for (var k = 0; k < text.length; k++) o += text[k] === ' ' ? ' ' : (k / text.length * 26 < f ? text[k] : G[Math.random() * G.length | 0]); e.textContent = o; if (++f > 26) { clearInterval(e._t); e.textContent = text; } }, 32);
  }

  /* ── APP: one page, many views. Music, scene and video player live outside the views, so nothing restarts when you move around ── */
  var app = { entered: false, cur: null, busy: false }, sc, player, v, endEl, bx;
  function cardBy(slug) { return NY.cards.filter(function (c) { return c.slug === slug; })[0]; }
  function silentWav() { var n = 800, d = new DataView(new ArrayBuffer(44 + n)), s = function (o, t) { for (var i = 0; i < t.length; i++) d.setUint8(o + i, t.charCodeAt(i)); }; s(0, 'RIFF'); d.setUint32(4, 36 + n, true); s(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, 8000, true); d.setUint32(28, 8000, true); d.setUint16(32, 1, true); d.setUint16(34, 8, true); s(36, 'data'); d.setUint32(40, n, true); for (var i = 0; i < n; i++) d.setUint8(44 + i, 128); return URL.createObjectURL(new Blob([d], { type: 'audio/wav' })); }
  function bless() {   // inside the one real tap: let this video element play with sound for the rest of the visit (survives source changes)
    var s = silentWav(); v.src = s; v.loop = true; v.volume = 0;
    var done = function () { if (v.src === s) { v.pause(); v.removeAttribute('src'); } v.loop = false; v.volume = 1; }, p = v.play();
    if (p && p.then) p.then(done).catch(done); else done();
  }

  /* ── CARD VIEW: locked placeholder -> final countdown -> video -> end screen ── */
  function cardView(card) {
    var t = at(card), name = esc(card.name.toUpperCase()), revealed = false, held = false, ended = false, lastS = 0, wl = null, over = null, blobUrl = null, entered = false, abort = window.AbortController ? new AbortController() : null;
    var lock = el('main', 'lock', '<div class="eyebrow">// INCOMING TRANSMISSION FOR</div><h1 class="big glitch" data-text="' + name + '">' + name + '</h1><div class="n27">20<s>2</s>7</div>' +
      '<div class="sub" id="sub">YOUR CARD UNLOCKS AT MIDNIGHT</div><div class="cd" id="cd">' + cdMarkup() + '</div><button class="btn" id="go" style="display:none">ARM</button>' +
      '<div class="stat" id="stat" style="display:none"><div class="ldb"><i id="ldi"></i></div><span id="ldt">LOADING YOUR CARD</span><span id="wkt"></span></div>' +
      '<p class="hint" id="hint">Keep this page open and it will open itself at midnight.</p>');
    var fin = el('div', 'final'); B.appendChild(lock); sparkle($('.n27', lock)); B.appendChild(fin);
    var go = $('#go', lock), cd = $('#cd', lock), hint = $('#hint', lock), ldt = $('#ldt', lock), ldi = $('#ldi', lock), wkt = $('#wkt', lock);
    $('h2', endEl).innerHTML = 'HAPPY NEW YEAR,<br>' + name; $('.sub', endEl).textContent = '— ' + NY.from.toUpperCase();
    var dl = $('#dl', endEl); dl.href = U(card.video); dl.setAttribute('download', card.slug + '-new-year-2027.mp4');

    function useVideo() { v.src = blobUrl || U(card.video); v.loop = false; v.load(); }
    function loadVideo() {   // download the whole card now, so midnight never waits on the network
      var type = /\.webm$/i.test(card.video) ? 'video/webm' : 'video/mp4';
      function prog(f, got) { ldi.style.width = (f * 100).toFixed(0) + '%'; ldt.textContent = f > 0 ? 'LOADING YOUR CARD ' + (f * 100 | 0) + '%' : 'LOADING YOUR CARD ' + (got / 1e6).toFixed(1) + ' MB'; }
      fetch(U(card.video), abort ? { signal: abort.signal } : {}).then(function (r) {
        if (!r.ok) throw 0; var total = +r.headers.get('content-length') || 0, got = 0, chunks = [], rd = r.body && r.body.getReader ? r.body.getReader() : null;
        if (!rd) return r.blob();
        return (function pump() { return rd.read().then(function (x) { if (x.done) return new Blob(chunks, { type: type }); chunks.push(x.value); got += x.value.length; prog(total ? got / total : 0, got); return pump(); }); })();
      }).then(function (b) { blobUrl = URL.createObjectURL(b); ldi.style.width = '100%'; ldt.textContent = 'CARD LOADED ✓'; ldt.className = 'ok'; })
        .catch(function () { if (!ldt.className) ldt.textContent = 'WILL STREAM AT MIDNIGHT'; });
    }
    function setWk(ok) { wkt.textContent = ok ? 'SCREEN STAYS AWAKE ✓' : 'KEEP YOUR SCREEN ON'; wkt.className = ok ? 'ok' : ''; }
    function wake() {   // stop the phone locking its screen while it waits for midnight
      if (!navigator.wakeLock) return setWk(false);
      navigator.wakeLock.request('screen').then(function (l) { wl = l; setWk(true); l.addEventListener('release', function () { wl = null; if (entered && !ended) setWk(false); }); }).catch(function () { setWk(false); });
    }
    function vis() { if (document.visibilityState === 'visible' && entered && !wl && !ended && !revealed) wake(); }
    document.addEventListener('visibilitychange', vis);

    var tk = setInterval(function () {
      var ms = t - Date.now(); setCd(cd, ms);
      if (ms <= 5000 && !held) { held = true; M.hold(); }
      var s = Math.ceil(ms / 1000);
      if (ms > 0 && ms <= 10000 && !revealed) { if (s !== lastS) { lastS = s; fin.innerHTML = '<b>' + s + '</b>'; fin.classList.add('on'); sc.launch(); } } else fin.classList.remove('on');
      if (ms <= 0 && !revealed && app.entered) reveal(false);
    }, 250);

    function reveal(fast) {   // fast = arrived here by tapping a card on the home page (the shutter has already played)
      if (revealed) return; revealed = true; B.classList.add('playing', 'vid'); M.hardStop(); fin.classList.remove('on');
      function play() {
        lock.style.display = 'none'; sc.pause(); player.classList.add('on'); useVideo(); v.currentTime = 0; v.muted = false; var p = v.play();
        if (p && p.catch) p.catch(function () { v.muted = true; $('#mute').textContent = 'TAP FOR SOUND'; v.play(); });
      }
      if (fast) return play();
      B.classList.add('midnight'); bx.className = 'bars in';
      setTimeout(function () { play(); bx.className = 'bars out'; }, 650);
    }
    v.onended = function () { if (!revealed) return; ended = true; if (wl) wl.release(); B.classList.remove('vid'); M.release(); endEl.classList.add('show'); over = fx($('canvas', player), { auto: true }); over.confetti(220); over.barrage(8); };
    $('#again').onclick = function () { endEl.classList.remove('show'); ended = false; B.classList.add('vid'); M.hardStop(); if (over) over.stop(); v.currentTime = 0; v.play(); if (!wl) wake(); };

    return {
      beat: [[$('.big', lock), .025], [$('.n27', lock), .035], [cd, .03]],
      enter: function (fast) {
        entered = true; wake();
        if (t <= Date.now()) return reveal(fast);
        go.style.display = ''; go.textContent = 'ARMED // STAND BY'; go.className = 'btn armed'; hint.textContent = 'Locked in. Keep this page open, it opens itself at midnight.'; $('#stat', lock).style.display = ''; loadVideo();
      },
      unmount: function () {
        clearInterval(tk); document.removeEventListener('visibilitychange', vis); if (wl) wl.release(); if (abort) abort.abort(); if (over) over.stop();
        v.onended = null; v.pause(); v.removeAttribute('src'); v.load(); if (blobUrl) URL.revokeObjectURL(blobUrl);
        player.classList.remove('on'); endEl.classList.remove('show'); B.classList.remove('midnight', 'playing', 'vid'); lock.remove(); fin.remove(); sc.resume();
        if (revealed || held) M.release();
      }
    };
  }

  /* ── LANDING VIEW ── */
  function boot() {
    try { if (sessionStorage.getItem('b')) return; sessionStorage.setItem('b', '1'); } catch (e) {}
    var b = el('div', 'boot', '<pre></pre><small>PRESS ANY KEY TO SKIP</small>'), pre = $('pre', b), L = ['> NEW_YEAR.EXE v2027', '> loading synthwave ........ OK', '> mounting /cards ......... ' + NY.cards.length + ' FILES', '> fireworks ............... ARMED', '> awaiting midnight_'], i = 0, done = false;
    B.appendChild(b);
    function fin() { if (done) return; done = true; b.classList.add('out'); setTimeout(function () { b.remove(); }, 600); scramble($('h1')); }
    ['click', 'keydown', 'touchstart'].forEach(function (e) { b.addEventListener(e, fin); }); document.addEventListener('keydown', fin, { once: true });
    (function nx() { if (done) return; if (i >= L.length) return setTimeout(fin, 500); pre.textContent += (i ? '\n' : '') + L[i++]; setTimeout(nx, 240); })();
  }
  function landingView() {
    var first = NY.cards.reduce(function (m, c) { return Math.min(m, at(c)); }, Infinity);
    var pg = el('main', 'page', '<div class="eyebrow">// SIGNAL FROM ' + esc(NY.from).toUpperCase() + '</div><h1 class="big glitch" data-text="NEW YEAR">NEW YEAR</h1><div class="n27">20<s>2</s>7</div>' +
      '<div class="sub" id="lsub">A FEW CARDS. ONE MIDNIGHT.</div><div class="cd" id="lcd" style="margin-top:20px">' + cdMarkup() + '</div><div class="grid"></div><div class="foot">MADE WITH NEON, FIREWORKS & TOO MUCH PYTHON</div>');
    B.appendChild(pg); sparkle($('.n27', pg)); var grid = $('.grid', pg), cds = [];
    NY.cards.forEach(function (c, i) {
      var a = el('a', 'card', '<span class="tag">CARD ' + pad(i + 1) + '</span><h2>' + esc(c.name.toUpperCase()) + '</h2><div class="st"></div><span class="go">OPEN →</span>'); a.href = U(c.slug + '/');
      a.addEventListener('click', function (e) { if (!e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); nav(c.slug); } });
      a.addEventListener('mousemove', function (e) { var r = a.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; a.style.setProperty('--mx', x + 'px'); a.style.setProperty('--my', y + 'px'); if (!reduce) a.style.transform = 'perspective(800px) rotateX(' + ((y / r.height - .5) * -9) + 'deg) rotateY(' + ((x / r.width - .5) * 9) + 'deg) translateY(-3px)'; });
      a.addEventListener('mouseleave', function () { a.style.transform = ''; });
      grid.appendChild(a); cds.push({ a: a, st: $('.st', a), t: at(c) });
    });
    function tick() {
      var ms = first - Date.now(); if (ms > 0) setCd($('#lcd', pg), ms); else { $('#lcd', pg).style.display = 'none'; $('#lsub', pg).textContent = 'IT IS 2027. GO OPEN YOUR CARDS.'; }
      cds.forEach(function (o) { var m = o.t - Date.now(), p = parts(m); o.a.classList.toggle('open', m <= 0); o.st.textContent = m > 0 ? 'LOCKED // T-' + (p[0] ? p[0] + 'D ' : '') + pad(p[1]) + ':' + pad(p[2]) + ':' + pad(p[3]) : 'UNLOCKED // OPEN ME'; });
    }
    tick(); var tk = setInterval(tick, 1000); $('h1', pg).addEventListener('mouseenter', function () { scramble($('h1', pg)); });
    return { beat: [[$('h1', pg), .025], [$('.n27', pg), .035], [$('#lcd', pg), .03]], enter: function (fast) { if (fast) scramble($('h1', pg)); }, unmount: function () { clearInterval(tk); pg.remove(); } };
  }

  /* ── router: the address bar and back button still work, but nothing reloads ── */
  function mount(slug) { var c = slug && cardBy(slug); app.cur = c ? cardView(c) : landingView(); document.title = c ? c.name + ' // NEW YEAR 2027' : 'NEW YEAR // 2027'; }
  function slugNow() { var rp = new URL(root).pathname, p = location.pathname.slice(rp.length).replace(/index\.html$/, '').replace(/\/$/, ''); return cardBy(p) ? p : null; }
  function nav(slug, push) {
    if (app.busy) return; app.busy = true; bx.className = 'bars in';
    setTimeout(function () {
      app.cur.unmount(); if (push !== false) history.pushState({}, '', root + (slug ? slug + '/' : '') + location.search);
      mount(slug); app.cur.enter(true); bx.className = 'bars out'; scrollTo(0, 0); setTimeout(function () { app.busy = false; }, 500);
    }, 520);
  }

  function init() {
    var pref = null; try { pref = localStorage.getItem('lite'); } catch (e) {}
    document.documentElement.classList.toggle('lite', q.get('lite') !== null ? q.get('lite') === '1' : pref !== null ? pref === '1' : autoLite());
    sc = scene();
    var sunE = $('.sun'), haloE = $('.halo'), pulseE = $('.pulse'), lb = -1, ls = -1;
    beatFx = function (b, s) {   // only transform + opacity on a handful of layers: smooth even on phones
      b = b < .004 ? 0 : b; s = s < .004 ? 0 : s; if (b === lb && s === ls) return; lb = b; ls = s;
      sunE.style.transform = 'translate(-50%,8%) scale(' + (1 + b * .05).toFixed(3) + ')'; haloE.style.transform = 'translate(-50%,50%) scale(' + (1 + b * .12).toFixed(3) + ')'; haloE.style.opacity = (.75 + s * .25).toFixed(2); pulseE.style.opacity = (b * .6).toFixed(2);
      ((app.cur && app.cur.beat) || []).forEach(function (x) { x[0].style.transform = 'scale(' + (1 + b * x[1]).toFixed(3) + ')'; });
    };
    var fxb = el('button', 'mt fxb', isLite() ? '⚡ FX: LITE' : '⚡ FX: FULL'); B.appendChild(fxb);
    fxb.onclick = function () { var l = !isLite(); document.documentElement.classList.toggle('lite', l); fxb.textContent = l ? '⚡ FX: LITE' : '⚡ FX: FULL'; try { localStorage.setItem('lite', l ? '1' : '0'); } catch (e) {} dispatchEvent(new Event('resize')); }; var bars = ''; for (var i = 0; i < 10; i++) bars += '<div class="bar" style="--i:' + i + '"></div>';
    player = el('section', 'player', '<video playsinline preload="none"></video><canvas></canvas><div class="prog"><i></i></div><div class="ctl"><button id="mute">SOUND ON</button><button id="fs">FULLSCREEN</button></div>' +
      '<div class="end"><div class="eyebrow">// TRANSMISSION COMPLETE</div><h2 class="big"></h2><div class="sub"></div><div class="row"><a class="btn" id="home" href="' + root + '">⌂ HOME</a><button class="btn alt" id="again">↻ REPLAY</button><a class="btn alt" id="dl">⇩ DOWNLOAD</a></div><p class="hint">More cards are waiting for you on the home page.</p></div>');
    B.appendChild(player); B.appendChild(el('div', 'flash')); bx = el('div', 'bars', bars); B.appendChild(bx);
    v = $('video', player); endEl = $('.end', player);
    v.ontimeupdate = function () { if (v.duration) $('.prog i', player).style.width = v.currentTime / v.duration * 100 + '%'; };
    v.onclick = function () { v.paused ? v.play() : v.pause(); };
    $('#mute').onclick = function () { v.muted = !v.muted; this.textContent = v.muted ? 'SOUND OFF' : 'SOUND ON'; };
    $('#fs').onclick = function () { var f = player.requestFullscreen || player.webkitRequestFullscreen; if (f) f.call(player); else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen(); };
    $('#home').onclick = function (e) { if (!e.metaKey && !e.ctrlKey) { e.preventDefault(); nav(null); } };
    var slug = slugNow(), c = cardBy(slug); mount(slug); history.replaceState({}, '', location.href);
    addEventListener('popstate', function () { nav(slugNow(), false); });
    var gate = el('button', 'gate', '<span class="eyebrow">' + (c ? '// ENCRYPTED CARD' : '// SIGNAL FROM ' + esc(NY.from).toUpperCase()) + '</span><span class="big glitch" data-text="' + (c ? esc(c.name.toUpperCase()) : 'NEW YEAR 2027') + '">' + (c ? esc(c.name.toUpperCase()) : 'NEW YEAR 2027') + '</span><span class="ring"><b>TAP TO ENTER</b></span><span class="hint">sound on · best with headphones</span>'); B.appendChild(gate);
    gate.onclick = function () {   // the one tap: starts the music and unlocks sound for the video, for every page that follows
      M.begin(); bless(); app.entered = true; gate.classList.add('out'); setTimeout(function () { gate.remove(); }, 600);
      if (!c) { boot(); if (!B.querySelector('.boot')) scramble($('h1')); }
      app.cur.enter(false);
    };
  }

  fetch(base + 'cards.json').then(function (r) { return r.json(); }).then(function (j) { NY = j; initMusic(); init(); })
    .catch(function (e) { B.textContent = 'Could not load cards.json (' + e + '). If you opened this from a file, serve it: python -m http.server'; });
})();
