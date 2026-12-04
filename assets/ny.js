(function () {
  'use strict';
  var B = document.body, base = B.dataset.base || '', NY;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var q = new URLSearchParams(location.search);
  var testT = q.get('test') ? Date.now() + (+q.get('test') || 10) * 1000 : 0;   // ?test=8 -> unlocks in 8 s
  var at = function (c) { return testT || Date.parse(c.unlock || NY.unlock); };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ── fireworks + stars canvas ── */
  var COL = [[0, 245, 255], [255, 45, 120], [180, 77, 255], [247, 255, 0], [0, 255, 159], [255, 255, 255]];
  function fx(cv, o) {
    var c = cv.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 2), W, H, P = [], R = [], S = [], next = 0, run = true;
    function size() { W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr; }
    size(); addEventListener('resize', size);
    if (o.stars) for (var i = 0; i < (reduce ? 50 : 170); i++) S.push({ x: Math.random(), y: Math.random() * .6, r: Math.random() * 1.3 + .3, p: Math.random() * 6.28 });
    function burst(x, y) {
      var a = COL[Math.random() * COL.length | 0], b = COL[Math.random() * COL.length | 0], n = 60 + Math.random() * 50 | 0, ring = Math.random() < .35;
      for (var i = 0; i < n; i++) { var ang = Math.PI * 2 * i / n, v = ring ? 3.4 : Math.random() * 4.6 + 1; P.push({ x: x, y: y, vx: Math.cos(ang) * v * dpr, vy: Math.sin(ang) * v * dpr, l: 1, d: .007 + Math.random() * .01, c: i % 3 ? a : b }); }
    }
    function launch() { R.push({ x: W * (.12 + Math.random() * .76), y: H * .66, ty: H * (.1 + Math.random() * .32), vy: -(8 + Math.random() * 3) * dpr }); }
    function frame(t) {
      if (!run) return; requestAnimationFrame(frame);
      c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H);
      S.forEach(function (s) { c.fillStyle = 'rgba(255,255,255,' + (.35 + .6 * Math.abs(Math.sin(t / 800 + s.p))) + ')'; c.fillRect(s.x * W, s.y * H, s.r * dpr, s.r * dpr); });
      c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
      R = R.filter(function (r) { r.y += r.vy; r.vy *= .985; c.strokeStyle = 'rgba(255,220,180,.9)'; c.lineWidth = 2 * dpr; c.beginPath(); c.moveTo(r.x, r.y); c.lineTo(r.x, r.y + 14 * dpr); c.stroke(); if (r.y <= r.ty || r.vy > -1.5) { burst(r.x, r.y); return false; } return true; });
      P = P.filter(function (p) { p.x += p.vx; p.y += p.vy; p.vy += .04 * dpr; p.vx *= .984; p.vy *= .984; p.l -= p.d; if (p.l <= 0) return false; c.strokeStyle = 'rgba(' + p.c + ',' + p.l + ')'; c.lineWidth = 2.2 * dpr; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 2, p.y - p.vy * 2); c.stroke(); return true; });
      if (o.auto && t > next) { launch(); next = t + 900 + Math.random() * 1800; }
    }
    requestAnimationFrame(frame);
    return { barrage: function (n) { for (var i = 0; i < n; i++) setTimeout(launch, i * 140); }, stop: function () { run = false; c.clearRect(0, 0, W, H); } };
  }

  /* ── synthwave scene: stars, sun, Taj + Melbourne skyline, grid floor ── */
  function skyline() {
    var s = '<svg class="sky-line" viewBox="0 0 1200 220" preserveAspectRatio="xMidYMax slice">', x = 300, seed = 7;
    function r() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    s += '<g class="taj"><path d="M110 130C110 95 150 85 150 50C150 85 190 95 190 130Z"/><line x1="150" y1="50" x2="150" y2="30"/><rect x="105" y="130" width="90" height="90"/>' +
      '<rect x="60" y="165" width="24" height="55"/><path d="M60 165q12-28 24 0z"/><rect x="216" y="165" width="24" height="55"/><path d="M216 165q12-28 24 0z"/>' +
      '<rect x="36" y="95" width="10" height="125"/><path d="M34 95h14l-7-14z"/><rect x="254" y="95" width="10" height="125"/><path d="M252 95h14l-7-14z"/></g>';
    while (x < 1180) {
      var w = 26 + r() * 40 | 0, h = 36 + r() * 90 | 0;
      if ((x > 820 && x < 1010) || (x > 1060 && x < 1170)) { x += w + 4; continue; }
      s += '<rect x="' + x + '" y="' + (220 - h) + '" width="' + w + '" height="' + h + '"/>'; x += w + 4;
    }
    s += '<rect x="860" y="30" width="36" height="190"/><rect class="gold" x="860" y="30" width="36" height="28"/><line x1="878" y1="30" x2="878" y2="8"/>' +
      '<path d="M966 220L973 150L978 100L981 40L984 100L989 150L996 220"/><line x1="973" y1="150" x2="989" y2="150"/><line x1="978" y1="100" x2="984" y2="100"/>' +
      '<g class="wheel"><circle cx="1110" cy="170" r="44"/><line x1="1066" y1="170" x2="1154" y2="170"/><line x1="1110" y1="126" x2="1110" y2="214"/><line x1="1079" y1="139" x2="1141" y2="201"/><line x1="1141" y1="139" x2="1079" y2="201"/></g><path d="M1100 220L1110 170L1120 220"/>';
    return s + '</svg>';
  }
  function scene() {
    var s = el('div', 'scene', '<canvas></canvas><div class="halo"></div><div class="sun"></div>' + skyline() + '<div class="floor"><i></i></div><div class="vig"></div><div class="scan"></div>' +
      '<i class="cn tl"></i><i class="cn tr"></i><i class="cn bl"></i><i class="cn br"></i><div class="hud l">NEW_YEAR.EXE // v2027</div><div class="hud r">INDIA × MELBOURNE</div>');
    B.prepend(s);
    var t = el('div', 'ticker', '<span>' + new Array(4).join('HAPPY NEW YEAR ✦ 2027 ✦ SIGNAL FROM ' + esc(NY.from).toUpperCase() + ' ✦ NEON NIGHTS ✦ ONE MORE LAP AROUND THE SUN ✦ ') + '</span>');
    B.appendChild(t);
    if (!reduce) addEventListener('mousemove', function (e) { s.style.setProperty('--px', (e.clientX / innerWidth - .5).toFixed(3)); });
    return fx($('canvas', s), { stars: true, auto: true });
  }

  /* ── countdown helpers ── */
  function parts(ms) { var s = Math.max(0, ms) / 1000 | 0; return [s / 86400 | 0, s % 86400 / 3600 | 0, s % 3600 / 60 | 0, s % 60]; }
  function cdMarkup() { return ['DAYS', 'HRS', 'MIN', 'SEC'].map(function (l) { return '<div class="u"><b>00</b><small>' + l + '</small></div>'; }).join(''); }
  function setCd(box, ms) { var p = parts(ms), b = box.querySelectorAll('b'); p.forEach(function (v, i) { var t = pad(v); if (b[i].textContent !== t) { b[i].textContent = t; b[i].style.animation = 'none'; void b[i].offsetWidth; b[i].style.animation = ''; } }); }
  function scramble(e) {
    if (!e || reduce) return; var text = e.dataset.text || e.textContent, f = 0, G = '!<>-_\\/[]{}=+*^?#01'; e.dataset.text = text; clearInterval(e._t);
    e._t = setInterval(function () { var o = ''; for (var k = 0; k < text.length; k++) o += text[k] === ' ' ? ' ' : (k / text.length * 26 < f ? text[k] : G[Math.random() * G.length | 0]); e.textContent = o; if (++f > 26) { clearInterval(e._t); e.textContent = text; } }, 32);
  }

  /* ── CARD PAGE: locked placeholder -> midnight sequence -> video -> home button ── */
  function cardPage() {
    var card = NY.cards.filter(function (c) { return c.slug === B.dataset.card; })[0] || NY.cards[0], t = at(card), name = esc(card.name.toUpperCase());
    var sc = scene(), armed = false, revealed = false, bars = '';
    for (var i = 0; i < 10; i++) bars += '<div class="bar" style="--i:' + i + '"></div>';
    var lock = el('main', 'lock', '<div class="eyebrow">// INCOMING TRANSMISSION FOR</div><h1 class="big glitch" data-text="' + name + '">' + name + '</h1><div class="n27">20<s>2</s>7</div>' +
      '<div class="sub" id="sub">YOUR CARD UNLOCKS AT MIDNIGHT</div><div class="cd" id="cd">' + cdMarkup() + '</div><button class="btn" id="go">ARM THE FIREWORKS</button>' +
      '<p class="hint" id="hint">Tap once so the sound is allowed to play. Then keep this page open and it will open itself at midnight.</p><div class="hny">HAPPY<br>NEW YEAR</div>');
    var player = el('section', 'player', '<video playsinline preload="none"></video><canvas></canvas><div class="prog"><i></i></div><div class="ctl"><button id="mute">SOUND ON</button><button id="fs">FULLSCREEN</button></div>' +
      '<div class="end"><div class="eyebrow">// TRANSMISSION COMPLETE</div><h2 class="big">HAPPY NEW YEAR,<br>' + name + '</h2><div class="sub">— ' + esc(NY.from).toUpperCase() + '</div><div class="row"><a class="btn" href="' + base + '">⌂ HOME</a><button class="btn alt" id="again">↻ REPLAY</button></div><p class="hint">More cards are waiting for you on the home page.</p></div>');
    B.appendChild(lock); B.appendChild(player); B.appendChild(el('div', 'flash')); var bx = el('div', 'bars', bars); B.appendChild(bx);
    var v = $('video', player), go = $('#go'), sub = $('#sub'), cd = $('#cd'), hint = $('#hint'), end = $('.end', player), over = null;
    v.src = base + card.video;

    go.onclick = function () {
      if (armed && !revealed && at(card) > Date.now()) return;
      if (!armed) {   // "bless" the video element during a real tap so it may play with sound later (iOS/Chrome)
        armed = true; v.preload = 'auto'; v.volume = 0;
        var p = v.play(); if (p && p.then) p.then(function () { if (!revealed) { v.pause(); v.currentTime = 0; } v.volume = 1; }).catch(function () { v.volume = 1; });
      }
      if (t <= Date.now()) return reveal();
      go.textContent = 'ARMED // STAND BY'; go.className = 'btn armed'; hint.textContent = 'Locked in. Keep this page open, it will open itself at midnight.';
    };
    var shownOpen = false;
    setInterval(function () {
      var ms = t - Date.now(); setCd(cd, ms);
      if (ms <= 0 && !revealed) {
        if (armed) return reveal();
        if (!shownOpen) { shownOpen = true; cd.style.display = 'none'; sub.textContent = 'THE WAIT IS OVER'; go.textContent = 'OPEN YOUR CARD'; go.className = 'btn hot'; hint.textContent = 'Tap to open. Sound on.'; }
      }
    }, 250);

    function reveal() {
      if (revealed) return; revealed = true; B.classList.add('midnight'); sc.barrage(16);
      setTimeout(function () { bx.className = 'bars in'; }, 2700);
      setTimeout(function () {
        lock.style.display = 'none'; sc.stop(); player.classList.add('on'); bx.className = 'bars out';
        v.currentTime = 0; v.muted = false; var p = v.play();
        if (p && p.catch) p.catch(function () { v.muted = true; $('#mute').textContent = 'TAP FOR SOUND'; v.play(); });
      }, 3500);
    }
    v.ontimeupdate = function () { if (v.duration) $('.prog i', player).style.width = v.currentTime / v.duration * 100 + '%'; };
    v.onended = function () { end.classList.add('show'); over = fx($('canvas', player), { auto: true }); };
    v.onclick = function () { v.paused ? v.play() : v.pause(); };
    $('#mute').onclick = function () { v.muted = !v.muted; this.textContent = v.muted ? 'SOUND OFF' : 'SOUND ON'; };
    $('#fs').onclick = function () { var f = player.requestFullscreen || player.webkitRequestFullscreen; if (f) f.call(player); else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen(); };
    $('#again').onclick = function () { end.classList.remove('show'); if (over) over.stop(); v.currentTime = 0; v.play(); };
  }

  /* ── LANDING PAGE ── */
  function boot() {
    try { if (sessionStorage.getItem('b')) return; sessionStorage.setItem('b', '1'); } catch (e) {}
    var b = el('div', 'boot', '<pre></pre><small>PRESS ANY KEY TO SKIP</small>'), pre = $('pre', b), L = ['> NEW_YEAR.EXE v2027', '> loading synthwave ........ OK', '> mounting /cards ......... ' + NY.cards.length + ' FILES', '> fireworks ............... ARMED', '> awaiting midnight_'], i = 0, done = false;
    B.appendChild(b);
    function fin() { if (done) return; done = true; b.classList.add('out'); setTimeout(function () { b.remove(); }, 600); scramble($('h1')); }
    ['click', 'keydown', 'touchstart'].forEach(function (e) { b.addEventListener(e, fin); }); document.addEventListener('keydown', fin, { once: true });
    (function nx() { if (done) return; if (i >= L.length) return setTimeout(fin, 500); pre.textContent += (i ? '\n' : '') + L[i++]; setTimeout(nx, 240); })();
  }
  function landing() {
    scene();
    var first = NY.cards.reduce(function (m, c) { return Math.min(m, at(c)); }, Infinity);
    var pg = el('main', 'page', '<div class="eyebrow">// SIGNAL FROM ' + esc(NY.from).toUpperCase() + '</div><h1 class="big glitch" data-text="NEW YEAR">NEW YEAR</h1><div class="n27">20<s>2</s>7</div>' +
      '<div class="sub" id="lsub">A FEW CARDS. ONE MIDNIGHT.</div><div class="cd" id="lcd" style="margin-top:20px">' + cdMarkup() + '</div><div class="grid"></div><div class="foot">MADE WITH NEON, FIREWORKS & TOO MUCH PYTHON</div>');
    B.appendChild(pg); var grid = $('.grid', pg), cds = [];
    NY.cards.forEach(function (c, i) {
      var a = el('a', 'card', '<span class="tag">CARD ' + pad(i + 1) + '</span><h2>' + esc(c.name.toUpperCase()) + '</h2><div class="st"></div><span class="go">OPEN →</span>'); a.href = base + c.slug + '/';
      a.addEventListener('mousemove', function (e) { var r = a.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; a.style.setProperty('--mx', x + 'px'); a.style.setProperty('--my', y + 'px'); if (!reduce) a.style.transform = 'perspective(800px) rotateX(' + ((y / r.height - .5) * -9) + 'deg) rotateY(' + ((x / r.width - .5) * 9) + 'deg) translateY(-3px)'; });
      a.addEventListener('mouseleave', function () { a.style.transform = ''; });
      grid.appendChild(a); cds.push({ a: a, st: $('.st', a), t: at(c) });
    });
    function tick() {
      var ms = first - Date.now(); if (ms > 0) setCd($('#lcd'), ms); else { $('#lcd').style.display = 'none'; $('#lsub').textContent = 'IT IS 2027. GO OPEN YOUR CARDS.'; }
      cds.forEach(function (o) { var m = o.t - Date.now(), p = parts(m); o.a.classList.toggle('open', m <= 0); o.st.textContent = m > 0 ? 'LOCKED // T-' + (p[0] ? p[0] + 'D ' : '') + pad(p[1]) + ':' + pad(p[2]) + ':' + pad(p[3]) : 'UNLOCKED // OPEN ME'; });
    }
    tick(); setInterval(tick, 1000); boot(); if (!B.querySelector('.boot')) scramble($('h1')); $('h1').addEventListener('mouseenter', function () { scramble($('h1')); });
  }

  fetch(base + 'cards.json').then(function (r) { return r.json(); }).then(function (j) { NY = j; B.dataset.page === 'card' ? cardPage() : landing(); })
    .catch(function (e) { B.textContent = 'Could not load cards.json (' + e + '). If you opened this from a file, serve it: python -m http.server'; });
})();
