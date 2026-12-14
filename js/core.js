/* =========================================================
   MATHVERSE - core: helpers, parser, background, nav, hero
   ========================================================= */
const MV = (() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- number helpers ---------- */
  const clean = (n) => (Math.abs(n) < 1e-10 ? 0 : n);
  const round = (n, d = 4) => {
    if (!isFinite(n)) return n;
    const f = Math.pow(10, d);
    let v = Math.round(n * f) / f;
    if (Object.is(v, -0)) v = 0;
    return v;
  };
  const fmt = (n, d = 4) => {
    if (n === null || n === undefined || Number.isNaN(n)) return 'غير معرّف';
    if (!isFinite(n)) return n > 0 ? '∞' : '−∞';
    if (Math.abs(n) >= 1e12 || (Math.abs(n) < 1e-6 && n !== 0 && Math.abs(n) > 1e-12)) return n.toExponential(4);
    return round(n, d).toLocaleString('en-US', { maximumFractionDigits: d });
  };
  // كسر بسيط إن أمكن
  const frac = (x, maxDen = 1000) => {
    if (!isFinite(x)) return fmt(x);
    if (Math.abs(x - Math.round(x)) < 1e-9) return String(Math.round(x) === 0 ? 0 : Math.round(x));
    const sign = x < 0 ? '−' : '';
    const ax = Math.abs(x);
    let h1 = 1, h0 = 0, k1 = 0, k0 = 1, b = ax;
    for (let i = 0; i < 40; i++) {
      const a = Math.floor(b);
      const h2 = a * h1 + h0, k2 = a * k1 + k0;
      if (k2 > maxDen) break;
      h0 = h1; h1 = h2; k0 = k1; k1 = k2;
      if (Math.abs(ax - h1 / k1) < 1e-9) return sign + h1 + '/' + k1;
      if (b - a < 1e-12) break;
      b = 1 / (b - a);
    }
    return sign + fmt(ax);
  };
  const sgnStr = (n) => (n < 0 ? '−' : '+');

  /* ---------- expression parser (آمن بدون eval) ---------- */
  function normalize(s) {
    return String(s)
      .replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/π/g, 'pi')
      .replace(/√/g, 'sqrt').replace(/²/g, '^2').replace(/³/g, '^3').replace(/\s+/g, '')
      .replace(/X/g, 'x').replace(/،/g, ',');
  }
  const FUNCS = {
    sin: 1, cos: 1, tan: 1, asin: 1, acos: 1, atan: 1, sqrt: 1, cbrt: 1, abs: 1, ln: 1, log: 1, exp: 1, floor: 1, ceil: 1, round: 1,
  };
  function evaluate(expr, vars = {}, deg = false) {
    const s = normalize(expr);
    if (!s) throw new Error('أدخل تعبيرًا');
    let i = 0;
    const toRad = (v) => (deg ? (v * Math.PI) / 180 : v);
    const fromRad = (v) => (deg ? (v * 180) / Math.PI : v);
    const fact = (n) => {
      if (n < 0 || !Number.isInteger(n)) throw new Error('المضروب يُعرّف للأعداد الصحيحة غير السالبة');
      if (n > 170) return Infinity;
      let r = 1; for (let k = 2; k <= n; k++) r *= k; return r;
    };
    function applyFn(name, v) {
      switch (name) {
        case 'sin': return Math.sin(toRad(v));
        case 'cos': return Math.cos(toRad(v));
        case 'tan': {
          const c = Math.cos(toRad(v));
          if (Math.abs(c) < 1e-12) return NaN;
          return Math.tan(toRad(v));
        }
        case 'asin': return fromRad(Math.asin(v));
        case 'acos': return fromRad(Math.acos(v));
        case 'atan': return fromRad(Math.atan(v));
        case 'sqrt': return v < 0 ? NaN : Math.sqrt(v);
        case 'cbrt': return Math.cbrt(v);
        case 'abs': return Math.abs(v);
        case 'ln': return v <= 0 ? NaN : Math.log(v);
        case 'log': return v <= 0 ? NaN : Math.log10(v);
        case 'exp': return Math.exp(v);
        case 'floor': return Math.floor(v);
        case 'ceil': return Math.ceil(v);
        case 'round': return Math.round(v);
      }
      throw new Error('دالة غير معروفة: ' + name);
    }
    function parseExpr() {
      let v = parseTerm();
      while (s[i] === '+' || s[i] === '-') {
        const op = s[i++];
        const r = parseTerm();
        v = op === '+' ? v + r : v - r;
      }
      return v;
    }
    function parseTerm() {
      let v = parseUnary();
      for (;;) {
        const c = s[i];
        if (c === '*' || c === '/') {
          i++;
          const r = parseUnary();
          v = c === '*' ? v * r : v / r;
        } else if (c === '(' || (c && /[a-z0-9.]/i.test(c))) {
          v *= parsePower(); // ضرب ضمني: 2x , 3(x+1)
        } else break;
      }
      return v;
    }
    function parseUnary() {
      if (s[i] === '-') { i++; return -parseUnary(); }
      if (s[i] === '+') { i++; return parseUnary(); }
      return parsePower();
    }
    function parsePower() {
      const base = parsePostfix();
      if (s[i] === '^') {
        i++;
        const e = parseUnary(); // ارتباط من اليمين
        return Math.pow(base, e);
      }
      return base;
    }
    function parsePostfix() {
      let v = parsePrimary();
      while (s[i] === '!') { i++; v = fact(v); }
      return v;
    }
    function parsePrimary() {
      const c = s[i];
      if (c === '(') {
        i++;
        const v = parseExpr();
        if (s[i] !== ')') throw new Error('قوس غير مغلق');
        i++;
        return v;
      }
      if (c && /[0-9.]/.test(c)) {
        const m = s.slice(i).match(/^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i);
        if (!m) throw new Error('رقم غير صالح');
        i += m[0].length;
        return parseFloat(m[0]);
      }
      if (c === 'x' && !/^x[a-z]/i.test(s.slice(i, i + 2)) ) {
        i++;
        if (vars.x === undefined) throw new Error('المتغير x غير مسموح هنا');
        return vars.x;
      }
      if (c && /[a-z]/i.test(c)) {
        const m = s.slice(i).match(/^[a-z]+/i);
        let name = m[0].toLowerCase();
        // فصل الثوابت الملتصقة مثل "pix"
        if (!FUNCS[name] && name !== 'pi' && name !== 'e' && name !== 'ans' && !(name in vars)) {
          const known = ['asin', 'acos', 'atan', 'sqrt', 'cbrt', 'floor', 'ceil', 'round', 'sin', 'cos', 'tan', 'abs', 'exp', 'log', 'ln', 'pi', 'ans', 'e', 'x'];
          const k = known.find((kk) => name.startsWith(kk));
          if (!k) throw new Error('رمز غير معروف: ' + name);
          name = k;
        }
        i += name.length;
        if (name === 'x') { if (vars.x === undefined) throw new Error('المتغير x غير مسموح هنا'); return vars.x; }
        if (name === 'pi') return Math.PI;
        if (name === 'e') return Math.E;
        if (name === 'ans') return vars.ans ?? 0;
        if (name in vars) return vars[name];
        if (FUNCS[name]) {
          if (s[i] !== '(') {
            // يسمح بـ sin30 بدون أقواس
            const v = parsePower();
            return applyFn(name, v);
          }
          i++;
          const v = parseExpr();
          if (s[i] !== ')') throw new Error('قوس غير مغلق');
          i++;
          return applyFn(name, v);
        }
      }
      if (c === undefined) throw new Error('التعبير غير مكتمل');
      throw new Error('رمز غير متوقع: ' + c);
    }
    const result = parseExpr();
    if (i < s.length) throw new Error('رمز غير متوقع: ' + s[i]);
    return result;
  }

  /* ---------- canvas helper (HiDPI) ---------- */
  function fitCanvas(canvas) {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, r.width), h = Math.max(1, r.height);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return { ctx, w, h, visible: r.width > 0 && r.height > 0 };
  }
  // نظام إحداثيات بسيط للرسم
  function makePlane(w, h, range, center = [0, 0]) {
    const scale = Math.min(w, h) / (2 * range);
    const ox = w / 2 - center[0] * scale, oy = h / 2 + center[1] * scale;
    return { scale, X: (x) => ox + x * scale, Y: (y) => oy - y * scale, ox, oy, inv: (px, py) => [(px - ox) / scale, (oy - py) / scale] };
  }
  function drawGrid(ctx, w, h, P, step = 1, labels = true) {
    ctx.save();
    ctx.lineWidth = 1;
    const xmin = Math.floor(P.inv(0, 0)[0]), xmax = Math.ceil(P.inv(w, 0)[0]);
    const ymin = Math.floor(P.inv(0, h)[1]), ymax = Math.ceil(P.inv(0, 0)[1]);
    for (let x = Math.ceil(xmin / step) * step; x <= xmax; x += step) {
      ctx.strokeStyle = x === 0 ? 'rgba(255,255,255,.45)' : 'rgba(120,160,255,.10)';
      ctx.beginPath(); ctx.moveTo(P.X(x), 0); ctx.lineTo(P.X(x), h); ctx.stroke();
      if (labels && x !== 0) { ctx.fillStyle = 'rgba(200,215,255,.45)'; ctx.font = '10px JetBrains Mono'; ctx.textAlign = 'center'; ctx.fillText(x, P.X(x), P.oy + 13); }
    }
    for (let y = Math.ceil(ymin / step) * step; y <= ymax; y += step) {
      ctx.strokeStyle = y === 0 ? 'rgba(255,255,255,.45)' : 'rgba(120,160,255,.10)';
      ctx.beginPath(); ctx.moveTo(0, P.Y(y)); ctx.lineTo(w, P.Y(y)); ctx.stroke();
      if (labels && y !== 0) { ctx.fillStyle = 'rgba(200,215,255,.45)'; ctx.font = '10px JetBrains Mono'; ctx.textAlign = 'right'; ctx.fillText(y, P.ox - 4, P.Y(y) + 4); }
    }
    ctx.restore();
  }
  function arrow(ctx, x1, y1, x2, y2, color, width = 3, label) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const len = Math.hypot(x2 - x1, y2 - y1);
    ctx.save();
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = width;
    ctx.shadowColor = color; ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    if (len > 4) {
      const hs = Math.min(14, len * 0.4);
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - hs * Math.cos(a - 0.4), y2 - hs * Math.sin(a - 0.4));
      ctx.lineTo(x2 - hs * Math.cos(a + 0.4), y2 - hs * Math.sin(a + 0.4));
      ctx.closePath(); ctx.fill();
    }
    if (label) { ctx.shadowBlur = 0; ctx.font = 'bold 14px JetBrains Mono'; ctx.fillText(label, x2 + 8, y2 - 8); }
    ctx.restore();
  }

  /* ---------- toast / score / sound / confetti ---------- */
  let toastT;
  function toast(msg, ms = 2400) {
    const t = $('#toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms);
  }
  let score = parseInt(localStorage.getItem('mv_score') || '0', 10) || 0;
  function renderScore() {
    $('#scoreVal').textContent = score;
    const hs = $('#heroScore'); if (hs) hs.textContent = score;
  }
  function addScore(n, el) {
    score = Math.max(0, score + n);
    localStorage.setItem('mv_score', score);
    renderScore();
    const pill = $('#scorePill');
    pill.classList.remove('bump'); void pill.offsetWidth; pill.classList.add('bump');
    setTimeout(() => pill.classList.remove('bump'), 400);
    if (el && n > 0) {
      const r = el.getBoundingClientRect();
      const f = document.createElement('div');
      f.className = 'float-pts'; f.textContent = '+' + n;
      f.style.left = r.left + r.width / 2 - 20 + 'px'; f.style.top = r.top - 10 + 'px';
      document.body.appendChild(f); setTimeout(() => f.remove(), 1200);
    }
  }
  function resetScore() { score = 0; localStorage.setItem('mv_score', 0); renderScore(); }

  let soundOn = localStorage.getItem('mv_sound') !== 'off';
  let actx;
  function tone(freq, dur, type = 'sine', when = 0, vol = 0.12) {
    if (!soundOn) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type; o.frequency.value = freq;
      const t0 = actx.currentTime + when;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g).connect(actx.destination);
      o.start(t0); o.stop(t0 + dur + 0.05);
    } catch (e) { /* ignore */ }
  }
  function sfx(kind) {
    if (kind === 'ok') { tone(660, 0.12, 'triangle'); tone(880, 0.12, 'triangle', 0.1); tone(1320, 0.2, 'triangle', 0.2); }
    else if (kind === 'bad') { tone(220, 0.25, 'sawtooth', 0, 0.06); tone(160, 0.3, 'sawtooth', 0.15, 0.06); }
    else if (kind === 'win') { [523, 659, 784, 1047].forEach((f, k) => tone(f, 0.25, 'triangle', k * 0.12)); }
    else if (kind === 'click') tone(1200, 0.04, 'square', 0, 0.03);
  }

  // confetti
  const fx = { parts: [], running: false };
  function confetti(x, y, count = 90) {
    const c = $('#fx-canvas');
    const colors = ['#00e5ff', '#f5c451', '#2f7bff', '#ffe08a', '#2ee59d', '#ffffff'];
    if (x === undefined) { x = innerWidth / 2; y = innerHeight / 2; }
    for (let k = 0; k < count; k++) {
      const a = Math.random() * Math.PI * 2, sp = 3 + Math.random() * 8;
      fx.parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 4, s: 4 + Math.random() * 6, c: colors[k % colors.length], r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, life: 1 });
    }
    if (!fx.running) {
      fx.running = true;
      const loop = () => {
        const { ctx, w, h } = fitCanvas(c);
        fx.parts = fx.parts.filter((p) => p.life > 0 && p.y < h + 20);
        for (const p of fx.parts) {
          p.vy += 0.22; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life -= 0.008;
          ctx.save(); ctx.globalAlpha = Math.max(0, p.life); ctx.translate(p.x, p.y); ctx.rotate(p.r);
          ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore();
        }
        if (fx.parts.length) requestAnimationFrame(loop);
        else { ctx.clearRect(0, 0, w, h); fx.running = false; }
      };
      requestAnimationFrame(loop);
    }
  }
  function burstAt(el, count = 50) {
    const r = el.getBoundingClientRect();
    confetti(r.left + r.width / 2, r.top + r.height / 2, count);
  }

  /* ---------- tabs ---------- */
  function initTabs() {
    $$('[data-tabs]').forEach((group) => {
      const bar = group.querySelector(':scope > .tab-bar');
      const panels = [...group.querySelectorAll(':scope > .tab-panel')];
      bar.addEventListener('click', (e) => {
        const btn = e.target.closest('.tab-btn');
        if (!btn) return;
        [...bar.children].forEach((b) => b.classList.toggle('active', b === btn));
        panels.forEach((p) => p.classList.toggle('active', p.dataset.panel === btn.dataset.tab));
        sfx('click');
        requestAnimationFrame(() => document.dispatchEvent(new CustomEvent('mv:tab', { detail: btn.dataset.tab })));
      });
    });
  }

  /* ---------- chart defaults ---------- */
  function chartDefaults() {
    if (!window.Chart) return;
    Chart.defaults.color = '#a9b9de';
    Chart.defaults.font.family = "'IBM Plex Sans Arabic', 'JetBrains Mono', sans-serif";
    Chart.defaults.borderColor = 'rgba(120,160,255,.12)';
    Chart.defaults.plugins.legend.labels.usePointStyle = true;
  }

  return { $, $$, clean, round, fmt, frac, sgnStr, evaluate, normalize, fitCanvas, makePlane, drawGrid, arrow, toast, addScore, resetScore, renderScore, sfx, confetti, burstAt, initTabs, chartDefaults,
    get soundOn() { return soundOn; },
    toggleSound() { soundOn = !soundOn; localStorage.setItem('mv_sound', soundOn ? 'on' : 'off'); return soundOn; } };
})();

/* =========================================================
   خلفية الرموز الرياضية المتحركة
   ========================================================= */
(function background() {
  const c = document.getElementById('bg-canvas');
  const ctx = c.getContext('2d');
  const SYMS = ['∑', '∫', 'π', '√', '∞', 'θ', 'Δ', 'λ', '∂', 'φ', '∇', 'σ', 'μ', 'f(x)', 'eˣ', 'sin θ', 'cos θ', 'log x', 'x²', 'dy/dx', 'a²+b²=c²', 'e^(iπ)+1=0', 'ax²+bx+c', 'lim', '≈', '≠', '±', 'n!', '[A]', 'v⃗'];
  let w, h, dpr, syms = [], dots = [], running = true;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = innerWidth; h = innerHeight;
    c.width = w * dpr; c.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const area = w * h;
    const nS = Math.round(Math.min(46, area / 30000));
    const nD = Math.round(Math.min(70, area / 22000));
    syms = Array.from({ length: nS }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.25, vy: -0.1 - Math.random() * 0.3,
      t: SYMS[(Math.random() * SYMS.length) | 0],
      size: 12 + Math.random() * 20, a: 0.06 + Math.random() * 0.18,
      gold: Math.random() < 0.3, rot: (Math.random() - 0.5) * 0.6,
    }));
    dots = Array.from({ length: nD }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3 }));
  }
  let mx = -999, my = -999;
  addEventListener('mousemove', (e) => { mx = e.clientX; my = e.clientY; });
  function frame() {
    if (!running) return;
    ctx.clearRect(0, 0, w, h);
    // شبكة منظور خفيفة
    ctx.strokeStyle = 'rgba(47,123,255,0.04)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    // نقاط متصلة
    for (const d of dots) {
      d.x += d.vx; d.y += d.vy;
      if (d.x < 0 || d.x > w) d.vx *= -1;
      if (d.y < 0 || d.y > h) d.vy *= -1;
    }
    for (let a = 0; a < dots.length; a++) {
      for (let b = a + 1; b < dots.length; b++) {
        const dx = dots[a].x - dots[b].x, dy = dots[a].y - dots[b].y;
        const dd = dx * dx + dy * dy;
        if (dd < 140 * 140) {
          ctx.strokeStyle = `rgba(0,229,255,${0.12 * (1 - Math.sqrt(dd) / 140)})`;
          ctx.beginPath(); ctx.moveTo(dots[a].x, dots[a].y); ctx.lineTo(dots[b].x, dots[b].y); ctx.stroke();
        }
      }
      const md = Math.hypot(dots[a].x - mx, dots[a].y - my);
      if (md < 180) {
        ctx.strokeStyle = `rgba(245,196,81,${0.25 * (1 - md / 180)})`;
        ctx.beginPath(); ctx.moveTo(dots[a].x, dots[a].y); ctx.lineTo(mx, my); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(0,229,255,.5)';
      ctx.fillRect(dots[a].x - 1, dots[a].y - 1, 2, 2);
    }
    // رموز رياضية
    for (const s of syms) {
      s.x += s.vx; s.y += s.vy;
      if (s.y < -40) { s.y = h + 40; s.x = Math.random() * w; }
      if (s.x < -80) s.x = w + 40; if (s.x > w + 80) s.x = -40;
      ctx.save();
      ctx.translate(s.x, s.y); ctx.rotate(s.rot);
      ctx.font = `${s.size}px 'JetBrains Mono', serif`;
      ctx.fillStyle = s.gold ? `rgba(245,196,81,${s.a})` : `rgba(0,229,255,${s.a})`;
      ctx.fillText(s.t, 0, 0);
      ctx.restore();
    }
    requestAnimationFrame(frame);
  }
  resize();
  addEventListener('resize', resize);
  document.addEventListener('visibilitychange', () => {
    running = !document.hidden;
    if (running) requestAnimationFrame(frame);
  });
  requestAnimationFrame(frame);
})();

/* =========================================================
   التنقل، التمرير، الظهور التدريجي، العدادات
   ========================================================= */
(function ui() {
  const { $, $$ } = MV;
  MV.renderScore();
  MV.initTabs();
  MV.chartDefaults();

  // loader & intro overlay
  document.body.classList.add('loading', 'intro-open');
  const hideLoader = () => { $('#loader').classList.add('done'); document.body.classList.remove('loading'); };
  addEventListener('load', () => setTimeout(hideLoader, 700));
  setTimeout(hideLoader, 4000); // احتياط

  const intro = $('#introOverlay');
  const enterBtn = $('#enterSite');
  if (intro && enterBtn) {
    enterBtn.addEventListener('click', () => {
      MV.sfx('ok');
      intro.classList.add('closed');
      document.body.classList.remove('intro-open');
      setTimeout(() => intro.remove(), 600);
    });
  } else {
    document.body.classList.remove('intro-open');
  }

  // nav
  const nav = $('#nav'), bar = $('#scrollBar');
  const links = $$('.nav-links a');
  const sections = links.map((a) => $(a.getAttribute('href')));
  const visited = new Set(JSON.parse(localStorage.getItem('mv_visited') || '[]'));
  function updateExplore() {
    const n = visited.size, total = sections.length;
    $('#exploreTxt').textContent = `${n}/${total}`;
    $('#exploreRing').style.strokeDashoffset = 94.25 * (1 - n / total);
  }
  updateExplore();
  function onScroll() {
    const st = scrollY, dh = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (dh > 0 ? (st / dh) * 100 : 0) + '%';
    nav.classList.toggle('scrolled', st > 30);
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const secObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        const id = en.target.id;
        links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + id));
        if (!visited.has(id)) {
          visited.add(id);
          localStorage.setItem('mv_visited', JSON.stringify([...visited]));
          updateExplore();
          if (visited.size === sections.length) { MV.toast('🎉 رائع! استكشفت جميع أقسام MATHVERSE'); MV.confetti(); }
        }
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach((s) => s && secObs.observe(s));

  const burger = $('#burger'), navLinks = $('#navLinks');
  burger.addEventListener('click', () => { burger.classList.toggle('open'); navLinks.classList.toggle('open'); });
  links.forEach((a) => a.addEventListener('click', () => { burger.classList.remove('open'); navLinks.classList.remove('open'); }));
  document.addEventListener('click', (e) => {
    if (navLinks.classList.contains('open') && !navLinks.contains(e.target) && !burger.contains(e.target)) {
      burger.classList.remove('open'); navLinks.classList.remove('open');
    }
  });

  // sound
  const sb = $('#soundBtn');
  const setSB = () => { sb.textContent = MV.soundOn ? '🔊' : '🔇'; };
  setSB();
  sb.addEventListener('click', () => { MV.toggleSound(); setSB(); MV.toast(MV.soundOn ? 'تم تشغيل المؤثرات الصوتية' : 'تم كتم المؤثرات الصوتية'); });

  // reveal
  const revObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add('visible');
        revObs.unobserve(en.target);
      }
    });
  }, { threshold: 0.12 });
  $$('.reveal').forEach((el, k) => {
    el.style.transitionDelay = (k % 4) * 0.08 + 's';
    revObs.observe(el);
  });

  // counters
  const cntObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target, target = +el.dataset.count, suf = el.dataset.suffix || '';
      const t0 = performance.now();
      const step = (t) => {
        const p = Math.min(1, (t - t0) / 1600);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + (p === 1 ? suf : '');
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      cntObs.unobserve(el);
    });
  }, { threshold: 0.5 });
  $$('[data-count]').forEach((el) => cntObs.observe(el));

  // معادلة تُكتب تلقائيًا
  const formulas = ['e^(iπ) + 1 = 0', 'a² + b² = c²', "f'(x) = lim(h→0) [f(x+h) − f(x)] / h", 'x = (−b ± √(b² − 4ac)) / 2a', '∫₀¹ x² dx = 1/3', 'det(A) = ad − bc', 'P(A|B) = P(B|A)·P(A) / P(B)', 'sin²θ + cos²θ = 1'];
  const tf = $('#typedFormula');
  let fi = 0, ci = 0, del = false;
  (function type() {
    const f = formulas[fi];
    if (!del) { ci++; if (ci > f.length) { del = true; setTimeout(type, 1800); return; } }
    else { ci--; if (ci === 0) { del = false; fi = (fi + 1) % formulas.length; } }
    tf.textContent = f.slice(0, ci);
    setTimeout(type, del ? 25 : 65);
  })();

  /* ---------- القسم الأول: الرياضيات في يومك ---------- */
  const bind = (id, fn) => { const el = $('#' + id); el.addEventListener('input', fn); };
  const fm = (n) => MV.fmt(n, 2);
  function shop() {
    const p = +$('#shopPrice').value, d = +$('#shopDisc').value;
    $('#shopPriceV').textContent = p; $('#shopDiscV').textContent = d;
    const save = (p * d) / 100;
    $('#shopOut').innerHTML = `
      <div class="r-line"><span>مقدار الخصم = السعر × النسبة ÷ 100</span><b>${p} × ${d} ÷ 100 = ${fm(save)}</b></div>
      <div class="r-line"><span>السعر بعد الخصم</span><b>${p} − ${fm(save)} = ${fm(p - save)} ريال</b></div>
      <div class="r-line"><span>طريقة أسرع: السعر × (1 − النسبة)</span><b>${p} × ${MV.round(1 - d / 100, 2)} = ${fm(p - save)}</b></div>`;
  }
  function trip() {
    const d = +$('#tripDist').value, v = +$('#tripSpeed').value;
    $('#tripDistV').textContent = d; $('#tripSpeedV').textContent = v;
    const t = d / v, hh = Math.floor(t), mm = Math.round((t - hh) * 60);
    const H = mm === 60 ? hh + 1 : hh, M = mm === 60 ? 0 : mm;
    $('#tripOut').innerHTML = `
      <div class="r-line"><span>الزمن = المسافة ÷ السرعة</span><b>${d} ÷ ${v} = ${MV.fmt(t, 3)} ساعة</b></div>
      <div class="r-line"><span>تحويل الكسر إلى دقائق</span><b>${MV.fmt(t - hh, 3)} × 60 ≈ ${mm} دقيقة</b></div>
      <span class="big">${H} س ${M} د</span>`;
  }
  function save() {
    const g = +$('#saveGoal').value, m = +$('#saveMonth').value;
    $('#saveGoalV').textContent = g; $('#saveMonthV').textContent = m;
    const n = Math.ceil(g / m);
    $('#saveOut').innerHTML = `
      <div class="r-line"><span>عدد الأشهر = الهدف ÷ الادخار الشهري</span><b>${g} ÷ ${m} = ${MV.fmt(g / m, 2)}</b></div>
      <div class="r-line"><span>نقرّب لأعلى (لأن الشهر لا يتجزأ)</span><b>⌈${MV.fmt(g / m, 2)}⌉ = ${n}</b></div>
      <div class="r-line"><span>المبلغ المدخر بعد ${n} شهرًا</span><b>${n * m} ريال</b></div>
      <span class="big">${n} شهرًا</span>`;
  }
  ['shopPrice', 'shopDisc'].forEach((id) => bind(id, shop));
  ['tripDist', 'tripSpeed'].forEach((id) => bind(id, trip));
  ['saveGoal', 'saveMonth'].forEach((id) => bind(id, save));
  shop(); trip(); save();
})();

/* =========================================================
   المجسم ثلاثي الأبعاد في الواجهة
   ========================================================= */
(function hero3D() {
  const box = document.getElementById('hero3d');
  if (!box || !window.THREE) return;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  box.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0, 8);

  const group = new THREE.Group();
  scene.add(group);

  const outer = new THREE.Mesh(new THREE.IcosahedronGeometry(2.1, 1), new THREE.MeshBasicMaterial({ color: 0xf5c451, wireframe: true, transparent: true, opacity: 0.45 }));
  group.add(outer);
  const pts = new THREE.Points(new THREE.IcosahedronGeometry(2.1, 1), new THREE.PointsMaterial({ color: 0xffe08a, size: 0.09 }));
  group.add(pts);

  const innerGeo = new THREE.IcosahedronGeometry(1.25, 0);
  const inner = new THREE.Mesh(innerGeo, new THREE.MeshStandardMaterial({ color: 0x0b2a6e, metalness: 0.7, roughness: 0.15, emissive: 0x0077aa, emissiveIntensity: 0.35, flatShading: true, transparent: true, opacity: 0.92 }));
  group.add(inner);
  const innerEdges = new THREE.LineSegments(new THREE.EdgesGeometry(innerGeo), new THREE.LineBasicMaterial({ color: 0x00e5ff }));
  inner.add(innerEdges);

  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), new THREE.MeshBasicMaterial({ color: 0xffe08a }));
  group.add(core);

  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.9, 0.018, 8, 200), new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.7 }));
  ring1.rotation.x = Math.PI / 2.4;
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.012, 8, 200), new THREE.MeshBasicMaterial({ color: 0xf5c451, transparent: true, opacity: 0.5 }));
  ring2.rotation.x = Math.PI / 1.7; ring2.rotation.y = 0.5;
  scene.add(ring1, ring2);

  // أقمار صغيرة على المدارات
  const moon1 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 16), new THREE.MeshBasicMaterial({ color: 0x00e5ff }));
  const moon2 = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 16), new THREE.MeshBasicMaterial({ color: 0xf5c451 }));
  ring1.add(moon1); ring2.add(moon2);

  // نجوم
  const starGeo = new THREE.BufferGeometry();
  const N = 400, arr = new Float32Array(N * 3);
  for (let k = 0; k < N; k++) {
    const r = 4 + Math.random() * 6, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
    arr[k * 3] = r * Math.sin(ph) * Math.cos(th); arr[k * 3 + 1] = r * Math.sin(ph) * Math.sin(th); arr[k * 3 + 2] = r * Math.cos(ph);
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0x7fdfff, size: 0.03, transparent: true, opacity: 0.8 }));
  scene.add(stars);

  scene.add(new THREE.AmbientLight(0x6688ff, 0.5));
  const l1 = new THREE.PointLight(0x00e5ff, 2, 30); l1.position.set(5, 3, 5); scene.add(l1);
  const l2 = new THREE.PointLight(0xf5c451, 1.6, 30); l2.position.set(-5, -3, 4); scene.add(l2);

  function resize() {
    const w = box.clientWidth, h = box.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = w < 500 ? 9.5 : 8;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(box);
  resize();

  let tx = 0, ty = 0, visible = true;
  addEventListener('pointermove', (e) => { tx = (e.clientX / innerWidth - 0.5) * 2; ty = (e.clientY / innerHeight - 0.5) * 2; });
  new IntersectionObserver((en) => { visible = en[0].isIntersecting; }).observe(box);

  const clock = new THREE.Clock();
  (function loop() {
    requestAnimationFrame(loop);
    if (!visible || document.hidden) return;
    const t = clock.getElapsedTime();
    outer.rotation.y = t * 0.15; outer.rotation.x = t * 0.08;
    pts.rotation.copy(outer.rotation);
    inner.rotation.y = -t * 0.35; inner.rotation.z = t * 0.2;
    core.rotation.y = t * 1.2; core.scale.setScalar(1 + Math.sin(t * 2) * 0.12);
    ring1.rotation.z = t * 0.2; ring2.rotation.z = -t * 0.15;
    moon1.position.set(Math.cos(t * 0.9) * 2.9, Math.sin(t * 0.9) * 2.9, 0);
    moon2.position.set(Math.cos(-t * 0.6 + 2) * 3.2, Math.sin(-t * 0.6 + 2) * 3.2, 0);
    stars.rotation.y = t * 0.02;
    group.rotation.y += (tx * 0.6 - group.rotation.y) * 0.05;
    group.rotation.x += (ty * 0.4 - group.rotation.x) * 0.05;
    group.position.y = Math.sin(t * 0.8) * 0.12;
    renderer.render(scene, camera);
  })();
})();
