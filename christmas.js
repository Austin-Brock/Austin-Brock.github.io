/* ============================================================
   CHRISTMAS — seasonal page behaviour
   ============================================================

     falling snow     — drifts down the viewport; sweep the pointer
                        through it and the flakes scatter on the gust
     string lights    — a twinkling wire of bulbs under the header
     hanging ornament — on a thread under the header:
                          hover   — it drops a little
                          drag    — pull it anywhere; the thread follows
                          release — swings back with the throw's momentum
                          tap     — it hops
     corner bough     — a fir branch hung with baubles, top-right
     peeking snowman  — hiding behind the about photo
     countdown        — the status bar counts the sleeps to the 25th
     tab title        — look away and Santa calls you back

   Self-disabling: bails immediately unless <html> carries the
   .christmas class, so removing that class turns this off along
   with christmas.css. Nothing here touches the rest of the page.
   ============================================================ */

(function () {
  'use strict';

  var root = document.documentElement;
  if (!root.classList.contains('christmas')) return;

  var NS = 'http://www.w3.org/2000/svg';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  function el(name, attrs) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function rand(lo, hi) { return lo + Math.random() * (hi - lo); }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

  /* ── countdown ──────────────────────────────────────────── */
  /* christmas.css reads --xm-count for the status bar's third item */
  (function countdown() {
    var now = new Date();
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var day = new Date(now.getFullYear(), 11, 25);
    var sleeps = Math.round((day - today) / 86400000);
    var text;
    if (now.getMonth() < 6)  text = 'happy new year';
    else if (sleeps > 1)     text = sleeps + ' sleeps to xmas';
    else if (sleeps === 1)   text = '1 sleep to xmas';
    else if (sleeps === 0)   text = 'merry christmas!';
    else                     text = 'happy holidays';
    root.style.setProperty('--xm-count', '"' + text + '"');
  })();

  /* ── fir boughs ─────────────────────────────────────────── */
  /* A bough is a cubic bezier [x0,y0, x1,y1, x2,y2, x3,y3] of wood
     with needles raked forward along both sides, toward the tip. */
  var GREENS = ['#1f8a4c', '#2aa35b', '#17713d', '#3fbf6f', '#145c33'];

  function bough(c, width, len, count) {
    var g = el('g', {});
    g.appendChild(el('path', {
      'class': 'xm-wood', 'stroke-width': width,
      d: 'M' + c[0] + ',' + c[1] + ' C' + c[2] + ',' + c[3] + ' ' + c[4] + ',' + c[5] + ' ' + c[6] + ',' + c[7]
    }));
    for (var i = 0; i < count; i++) {
      var t = 0.06 + 0.94 * i / (count - 1), u = 1 - t;
      var x = u * u * u * c[0] + 3 * u * u * t * c[2] + 3 * u * t * t * c[4] + t * t * t * c[6];
      var y = u * u * u * c[1] + 3 * u * u * t * c[3] + 3 * u * t * t * c[5] + t * t * t * c[7];
      var dx = 3 * u * u * (c[2] - c[0]) + 6 * u * t * (c[4] - c[2]) + 3 * t * t * (c[6] - c[4]);
      var dy = 3 * u * u * (c[3] - c[1]) + 6 * u * t * (c[5] - c[3]) + 3 * t * t * (c[7] - c[5]);
      var along = Math.atan2(dy, dx);
      /* the last sample also gets a needle straight off the tip */
      var sides = i === count - 1 ? [-1, 0, 1] : [-1, 1];
      for (var s = 0; s < sides.length; s++) {
        var a = along + sides[s] * rand(0.5, 0.85);
        var L = len * rand(0.8, 1.15);
        g.appendChild(el('line', {
          x1: x.toFixed(1), y1: y.toFixed(1),
          x2: (x + Math.cos(a) * L).toFixed(1), y2: (y + Math.sin(a) * L).toFixed(1),
          stroke: pick(GREENS), 'stroke-width': 1.3, 'stroke-linecap': 'round'
        }));
      }
    }
    return g;
  }

  /* a small bauble on a thread, hung from (x,y) */
  function bauble(x, y, drop, r, color) {
    var g = el('g', {});
    g.appendChild(el('line', { 'class': 'xm-thread', x1: x, y1: y, x2: x, y2: y + drop }));
    g.appendChild(el('rect', { x: x - 2, y: y + drop, width: 4, height: 3, fill: '#f5c95c' }));
    g.appendChild(el('circle', { cx: x, cy: y + drop + 2.5 + r, r: r, fill: color }));
    g.appendChild(el('ellipse', {
      cx: x - r * 0.35, cy: y + drop + 2.5 + r * 0.65, rx: r * 0.18, ry: r * 0.34,
      fill: '#fff', opacity: 0.5
    }));
    return g;
  }

  /* ── falling snow ───────────────────────────────────────── */
  var snowLayer = null;
  (function snowfall() {
    if (reduce.matches) return;        /* purely decorative motion */

    snowLayer = document.createElement('div');
    snowLayer.className = 'xm-snow';
    snowLayer.setAttribute('aria-hidden', 'true');

    /* a six-armed crystal, each arm with a pair of barbs */
    var CRYSTAL = '';
    for (var k = 0; k < 6; k++) {
      var a = k * Math.PI / 3;
      var px = function (r, off) { return (Math.cos(a + (off || 0)) * r).toFixed(2); };
      var py = function (r, off) { return (Math.sin(a + (off || 0)) * r).toFixed(2); };
      var bx = Math.cos(a) * 6, by = Math.sin(a) * 6;
      CRYSTAL += 'M0,0 L' + px(10) + ',' + py(10) + ' ';
      CRYSTAL += 'M' + bx.toFixed(2) + ',' + by.toFixed(2) +
                 ' l' + px(3.2, 1.05) + ',' + py(3.2, 1.05) + ' ';
      CRYSTAL += 'M' + bx.toFixed(2) + ',' + by.toFixed(2) +
                 ' l' + px(3.2, -1.05) + ',' + py(3.2, -1.05) + ' ';
    }

    var COUNT = window.innerWidth < 600 ? 16 : 34;
    var flakes = [];

    function reset(l, anywhere) {
      l.x = rand(0, window.innerWidth);
      l.y = anywhere ? rand(-40, window.innerHeight) : rand(-120, -30);
      l.fall = rand(18, 46) * l.weight; /* px / second */
      l.gx = 0; l.gy = 0;               /* gust velocity, decays */
      l.amp = rand(10, 34);
      l.rate = rand(0.4, 1.0);
      l.phase = rand(0, 6.28);
      l.rot = rand(0, 360);
      l.spin = rand(-30, 30);
    }

    for (var i = 0; i < COUNT; i++) {
      var crystal = Math.random() < 0.4;
      var size = Math.round(crystal ? rand(12, 22) : rand(4, 9));
      var node = document.createElement('div');
      node.className = 'xm-flake';
      node.style.opacity = rand(0.45, 0.9).toFixed(2);
      var s = el('svg', { viewBox: '-12 -12 24 24', width: size, height: size });
      if (crystal) {
        s.appendChild(el('path', {
          d: CRYSTAL, fill: 'none', stroke: '#f4faf6', 'stroke-width': 1.4, 'stroke-linecap': 'round'
        }));
      } else {
        s.appendChild(el('circle', { cx: 0, cy: 0, r: 10, fill: '#f4faf6' }));
      }
      node.appendChild(s);
      snowLayer.appendChild(node);
      /* small soft flakes read as further away, so they fall slower */
      var l = { node: node, half: size / 2, weight: crystal ? 1 : 0.7 };
      reset(l, true);
      flakes.push(l);
    }

    /* the pointer drags a little gust of air behind it */
    var lastX = null, lastY = null;
    window.addEventListener('pointermove', function (e) {
      if (lastX !== null) {
        var mx = e.clientX - lastX, my = e.clientY - lastY;
        for (var j = 0; j < flakes.length; j++) {
          var q = flakes[j];
          var dx = q.x - e.clientX, dy = q.y - e.clientY;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            var f = (1 - dist / 120) * 7;
            q.gx = clamp(q.gx + mx * f, -460, 460);
            q.gy = clamp(q.gy + my * f, -460, 460);
          }
        }
      }
      lastX = e.clientX;
      lastY = e.clientY;
    }, { passive: true });

    var last = null;
    function frame(now) {
      var dt = last === null ? 0 : Math.min(0.05, (now - last) / 1000);
      last = now;
      var t = now / 1000;
      var decay = Math.max(0, 1 - 2.4 * dt);

      for (var j = 0; j < flakes.length; j++) {
        var q = flakes[j];
        q.x += q.gx * dt;
        q.y += (q.fall + q.gy) * dt;
        q.gx *= decay;
        q.gy *= decay;
        q.rot += (q.spin + q.gx * 0.8) * dt;

        if (q.y > window.innerHeight + 40 || q.x < -80 || q.x > window.innerWidth + 80) {
          reset(q, false);
        }

        var sway = Math.sin(t * q.rate + q.phase) * q.amp;
        q.node.style.transform =
          'translate3d(' + (q.x + sway - q.half).toFixed(1) + 'px,' + (q.y - q.half).toFixed(1) + 'px,0) ' +
          'rotate(' + q.rot.toFixed(1) + 'deg)';
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  })();

  /* ── string lights ──────────────────────────────────────── */
  var lights = document.createElement('div');
  lights.className = 'xm-lights';
  lights.setAttribute('aria-hidden', 'true');

  /* ── hanging ornament ───────────────────────────────────── */
  var W = 220, H = 420;        /* svg canvas */
  var AX = 110, AY = 0;        /* anchor, flush with the header edge */
  var REST_X = AX, REST_Y = 108;
  var TOP = 11;                /* ornament origin → top of its loop */

  var wrap = document.createElement('div');
  wrap.className = 'xm-ornament-wrap';
  wrap.setAttribute('aria-hidden', 'true');   /* decorative only */

  var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, width: W, height: H });
  wrap.appendChild(svg);

  /* a sprig of fir under the header for the thread to hang from */
  svg.appendChild(bough([AX, 4, AX - 12, 7, AX - 24, 5, AX - 36, 1], 2.2, 9, 7));
  svg.appendChild(bough([AX, 4, AX + 12, 7, AX + 24, 5, AX + 36, 1], 2.2, 9, 7));

  var thread = el('line', { 'class': 'xm-thread', x1: AX, y1: AY + 4, x2: REST_X, y2: REST_Y - TOP });
  svg.appendChild(thread);

  var ornament = el('g', { 'class': 'xm-ornament' });
  var body = el('g', {});
  body.appendChild(el('circle', { 'class': 'xm-loop', cx: 0, cy: -8.6, r: 2.4 }));
  body.appendChild(el('circle', { 'class': 'xm-ball', cx: 0, cy: 10, r: 13 }));
  body.appendChild(el('path', { 'class': 'xm-band', d: 'M-12.2,6 Q0,10.5 12.2,6' }));
  body.appendChild(el('path', { 'class': 'xm-band', d: 'M-12.6,13 Q0,17.5 12.6,13' }));
  body.appendChild(el('ellipse', { 'class': 'xm-shine', cx: -5.5, cy: 4, rx: 2, ry: 3.6, transform: 'rotate(28 -5.5 4)' }));
  body.appendChild(el('rect', { 'class': 'xm-cap', x: -4, y: -6.5, width: 8, height: 5, rx: 1 }));
  /* an invisible, larger hit area so it is easy to grab on touch */
  body.appendChild(el('circle', { cx: 0, cy: 8, r: 21, fill: 'transparent' }));
  ornament.appendChild(body);
  svg.appendChild(ornament);

  var x = REST_X, y = REST_Y, vx = 0, vy = 0;
  var dragging = false, hovering = false, travelled = 0;
  var t0 = (window.performance && performance.now) ? performance.now() : Date.now();

  function render() {
    /* lean into the swing: tilt along the line back to the anchor */
    var tilt = clamp(Math.atan2(AX - x, y - AY) * 180 / Math.PI, -60, 60);
    ornament.setAttribute('transform', 'translate(' + x.toFixed(2) + ',' + y.toFixed(2) + ')');
    body.setAttribute('transform', 'rotate(' + tilt.toFixed(2) + ')');
    var rad = tilt * Math.PI / 180;
    thread.setAttribute('x2', (x + Math.sin(rad) * TOP).toFixed(2));
    thread.setAttribute('y2', (y - Math.cos(rad) * TOP).toFixed(2));
  }

  function frame(now) {
    if (!dragging) {
      var still = reduce.matches;
      var sway = still ? 0 : Math.sin((now - t0) * 0.0011) * 13;
      var bob  = still ? 0 : Math.sin((now - t0) * 0.0019) * 2;
      var tx = REST_X + sway;
      var ty = REST_Y + bob + (hovering ? 30 : 0);
      vx += (tx - x) * 0.10;
      vy += (ty - y) * 0.10;
      vx *= 0.88;
      vy *= 0.88;
      x += vx;
      y += vy;
    }
    render();
    requestAnimationFrame(frame);
  }
  render();
  requestAnimationFrame(frame);

  /* viewBox units per CSS pixel, so any responsive scaling of the
     wrapper still maps the pointer to the right spot */
  function toLocal(e) {
    var r = svg.getBoundingClientRect();
    return [
      clamp((e.clientX - r.left) * (W / r.width),  16, W - 16),
      clamp((e.clientY - r.top)  * (H / r.height), 30, H - 26)
    ];
  }

  ornament.addEventListener('pointerdown', function (e) {
    dragging = true;
    travelled = 0;
    wrap.classList.add('is-grabbed');
    if (ornament.setPointerCapture) {
      try { ornament.setPointerCapture(e.pointerId); } catch (err) { /* older webkit */ }
    }
    e.preventDefault();
  });

  window.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    var p = toLocal(e);
    travelled += Math.abs(p[0] - x) + Math.abs(p[1] - y);
    vx = p[0] - x;            /* carry the throw into the spring */
    vy = p[1] - y;
    x = p[0];
    y = p[1];
  });

  function release() {
    if (!dragging) return;
    dragging = false;
    wrap.classList.remove('is-grabbed');
    if (travelled < 6) vy -= 15;      /* a tap, not a drag: hop */
  }
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);

  ornament.addEventListener('pointerenter', function () {
    hovering = true;
    wrap.classList.add('is-hover');
  });
  ornament.addEventListener('pointerleave', function () {
    hovering = false;
    wrap.classList.remove('is-hover');
  });

  /* ── tab title ──────────────────────────────────────────── */
  var realTitle = document.title;
  var AWAY = '🎅 ho ho ho…';
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      realTitle = document.title === AWAY ? realTitle : document.title;
      document.title = AWAY;
    } else {
      document.title = realTitle;
    }
  });

  /* ── snowman peeking over the about photo ───────────────── */
  function peeker() {
    var holder = document.querySelector('.about-img-wrap');
    if (!holder) return;

    var t = document.createElement('div');
    t.className = 'xm-snowman';
    t.setAttribute('aria-hidden', 'true');

    var ts = el('svg', { viewBox: '0 0 64 64', width: 104, height: 104 });
    ts.appendChild(el('circle', { cx: 32, cy: 54, r: 16, fill: '#e3ecf1' }));
    ts.appendChild(el('circle', { cx: 32, cy: 30, r: 11.5, fill: '#f4faf6' }));
    /* scarf */
    ts.appendChild(el('rect',   { x: 21, y: 38.5, width: 22, height: 4.6, rx: 2.3, fill: '#d62839' }));
    ts.appendChild(el('path',   { d: 'M38 41h4.6v9l-2.3-1.6-2.3 1.6z', fill: '#b81f2f' }));
    /* top hat */
    ts.appendChild(el('rect',   { x: 23.5, y: 4, width: 17, height: 15, rx: 1, fill: '#27323d', stroke: '#465564', 'stroke-width': 0.8 }));
    ts.appendChild(el('rect',   { x: 23.5, y: 14.5, width: 17, height: 3.4, fill: '#d62839' }));
    ts.appendChild(el('rect',   { x: 18.5, y: 18.5, width: 27, height: 3.2, rx: 1.6, fill: '#27323d', stroke: '#465564', 'stroke-width': 0.8 }));
    /* face */
    ts.appendChild(el('circle', { cx: 27.6, cy: 28, r: 1.7, fill: '#1a2026' }));
    ts.appendChild(el('circle', { cx: 36.4, cy: 28, r: 1.7, fill: '#1a2026' }));
    ts.appendChild(el('path',   { d: 'M31.5 30.2l9.5 2.2-9.5 2z', fill: '#f08a24' }));
    [[26.6, 34.2], [28.8, 36], [31.6, 36.8], [34.4, 36.4], [36.8, 34.8]].forEach(function (p) {
      ts.appendChild(el('circle', { cx: p[0], cy: p[1], r: 0.8, fill: '#1a2026' }));
    });
    t.appendChild(ts);

    holder.appendChild(t);
  }

  /* ── corner bough: reaching in from the top-right ───────── */
  var BW = 190, BH = 130;
  var corner = document.createElement('div');
  corner.className = 'xm-bough';
  corner.setAttribute('aria-hidden', 'true');
  var bs = el('svg', { viewBox: '0 0 ' + BW + ' ' + BH, width: BW, height: BH });
  bs.appendChild(bough([194, 2, 160, 8, 126, 20, 98, 42], 4.2, 13, 16));
  bs.appendChild(bough([98, 42, 82, 55, 68, 64, 50, 70], 3.2, 13, 11));
  bs.appendChild(bough([134, 19, 128, 32, 124, 42, 122, 54], 2.4, 11, 8));
  bs.appendChild(bough([100, 41, 90, 36, 78, 35, 66, 38], 2.2, 11, 8));
  bs.appendChild(bough([164, 8, 162, 16, 162, 22, 164, 30], 2.0, 10, 6));
  bs.appendChild(bauble(122, 55, 12, 7.5, '#f5c95c'));
  bs.appendChild(bauble(82, 55, 18, 8.5, '#d62839'));
  bs.appendChild(bauble(164, 31, 9, 6, '#5fb8f0'));
  corner.appendChild(bs);

  /* ── mount ──────────────────────────────────────────────── */
  function mount() {
    document.body.appendChild(lights);
    if (snowLayer) document.body.appendChild(snowLayer);
    document.body.appendChild(corner);
    document.body.appendChild(wrap);
    peeker();               /* needs the about section in the DOM */
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
