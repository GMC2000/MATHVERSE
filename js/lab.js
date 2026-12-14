/* =========================================================
   المختبر الرياضي: الآلة الحاسبة، حلّال المعادلات، الدوال، الأمثلة
   ========================================================= */
(function lab() {
  const { $, $$, fmt, frac, evaluate } = MV;
  const fixNum = (v) => (Math.abs(v - Math.round(v)) < 1e-9 ? Math.round(v) : +v.toPrecision(12));

  /* ================= الآلة الحاسبة ================= */
  const inp = $('#calcInput'), out = $('#calcResult'), hist = $('#calcHistory');
  let deg = true, ans = 0;
  const history = JSON.parse(localStorage.getItem('mv_calc_hist') || '[]');

  function preview() {
    const v = inp.value.trim();
    out.classList.remove('err');
    if (!v) { out.textContent = '= 0'; return; }
    try {
      const r = evaluate(v, { ans }, deg);
      out.textContent = Number.isNaN(r) ? '= غير معرّف' : '= ' + fmt(r, 10);
    } catch (e) { out.textContent = ''; }
  }
  function compute() {
    const v = inp.value.trim();
    if (!v) return;
    try {
      const r = MV.clean(evaluate(v, { ans }, deg));
      if (Number.isNaN(r)) throw new Error('القيمة غير معرّفة (مثل جذر عدد سالب أو log لعدد غير موجب أو tan 90°)');
      ans = r;
      out.classList.remove('err');
      out.textContent = '= ' + fmt(r, 10);
      history.unshift({ e: v, r: fmt(r, 10) });
      history.splice(12);
      localStorage.setItem('mv_calc_hist', JSON.stringify(history));
      renderHist();
    } catch (e) {
      out.classList.add('err');
      out.textContent = '⚠️ ' + e.message;
      MV.sfx('bad');
    }
  }
  function renderHist() {
    hist.innerHTML = history.map((h, k) => `<li data-k="${k}">${escapeHtml(h.e)} = <b>${h.r}</b></li>`).join('') || '<li class="muted">لا توجد عمليات بعد</li>';
  }
  function escapeHtml(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
  function insert(txt) {
    const s = inp.selectionStart ?? inp.value.length, e = inp.selectionEnd ?? inp.value.length;
    inp.value = inp.value.slice(0, s) + txt + inp.value.slice(e);
    const pos = s + txt.length;
    inp.focus(); inp.setSelectionRange(pos, pos);
    preview();
  }
  $('#calcKeys').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    MV.sfx('click');
    if (b.dataset.k !== undefined) return insert(b.dataset.k);
    const a = b.dataset.a;
    if (a === 'clear') { inp.value = ''; preview(); }
    else if (a === 'back') {
      const s = inp.selectionStart ?? inp.value.length, en = inp.selectionEnd ?? s;
      if (s !== en) inp.value = inp.value.slice(0, s) + inp.value.slice(en);
      else if (s > 0) { inp.value = inp.value.slice(0, s - 1) + inp.value.slice(s); inp.setSelectionRange(s - 1, s - 1); }
      preview();
    } else if (a === 'ans') insert('Ans');
    else if (a === 'eq') compute();
  });
  inp.addEventListener('input', preview);
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); compute(); } });
  hist.addEventListener('click', (e) => {
    const li = e.target.closest('li[data-k]'); if (!li) return;
    inp.value = history[+li.dataset.k].e; preview();
  });
  $('#clearHistory').addEventListener('click', () => { history.length = 0; localStorage.removeItem('mv_calc_hist'); renderHist(); });
  $('#angleMode').addEventListener('click', (e) => {
    deg = !deg; e.target.textContent = deg ? 'DEG' : 'RAD';
    MV.toast(deg ? 'وضع الزوايا: الدرجات' : 'وضع الزوايا: الراديان');
    preview();
  });
  inp.value = 'sin(30) + sqrt(16) × 2^3';
  preview(); renderHist();

  /* ================= حلّال المعادلات ================= */
  const poly = (terms) => {
    const parts = [];
    for (const [k0, v] of terms) {
      const k = fixNum(k0);
      if (k === 0) continue;
      const abs = Math.abs(k);
      const body = abs === 1 && v ? v : frac(abs) + v;
      if (!parts.length) parts.push((k < 0 ? '−' : '') + body);
      else parts.push((k < 0 ? ' − ' : ' + ') + body);
    }
    return parts.join('') || '0';
  };
  const par = (n) => (n < 0 ? `(${frac(n)})` : frac(n));
  function simplifySqrt(n) {
    // n عدد صحيح موجب → [k, m] بحيث √n = k√m
    let k = 1, m = n;
    for (let d = 2; d * d <= m; d++) while (m % (d * d) === 0) { m /= d * d; k *= d; }
    return [k, m];
  }
  const step = (n, title, body, cls = '') => `<div class="step ${cls}" style="animation-delay:${n * 0.08}s"><div class="step-n">${cls === 'final' ? '✓' : cls === 'error' ? '!' : n}</div><div class="step-body"><h5>${title}</h5>${body ? `<span class="math">${body}</span>` : ''}</div></div>`;

  function solveEquation() {
    const box = $('#eqSteps');
    const raw = $('#eqInput').value.trim();
    try {
      let t = MV.normalize(raw);
      if (!t) throw new Error('اكتب معادلة أولًا');
      if (!t.includes('=')) t += '=0';
      const sides = t.split('=');
      if (sides.length !== 2 || !sides[0] || !sides[1]) throw new Error('يجب أن تحتوي المعادلة على علامة = واحدة وطرفين');
      const f = (x) => evaluate(sides[0], { x }) - evaluate(sides[1], { x });
      const f0 = f(0), f1 = f(1), fm1 = f(-1);
      let a = fixNum((f1 + fm1) / 2 - f0), b = fixNum((f1 - fm1) / 2), c = fixNum(f0);
      for (const x of [2, -3, 0.5, 5, -7]) {
        const fx = f(x);
        if (!isFinite(fx) || Math.abs(fx - (a * x * x + b * x + c)) > 1e-6 * (1 + Math.abs(fx))) {
          throw new Error('هذه الأداة تحل المعادلات الخطية والتربيعية (كثيرات حدود من الدرجة الأولى أو الثانية) في المتغير x');
        }
      }
      let html = step(1, 'المعادلة المُدخلة', raw);
      html += step(2, 'ننقل جميع الحدود إلى الطرف الأيمن ونبسّط', `${poly([[a, 'x²'], [b, 'x'], [c, '']])} = 0`);
      const verify = (x) => {
        const L = evaluate(sides[0], { x }), R = evaluate(sides[1], { x });
        return `${fmt(L)} = ${fmt(R)} ✔`;
      };
      if (a === 0) {
        if (b === 0) {
          html += c === 0
            ? step(3, 'النتيجة: المعادلة متحققة لأي قيمة x (عدد لا نهائي من الحلول)', '0 = 0', 'final')
            : step(3, 'النتيجة: لا يوجد حل لأن العبارة خاطئة دائمًا', `${frac(c)} = 0 ✗`, 'error');
        } else {
          html += step(3, 'معادلة من الدرجة الأولى. نعزل الحد الذي يحتوي x', `${poly([[b, 'x']])} = ${frac(-c)}`);
          html += step(4, 'نقسم الطرفين على معامل x', `x = ${frac(-c)} ÷ ${par(b)}`);
          const r = fixNum(-c / b);
          html += step(5, 'التحقق بالتعويض في المعادلة الأصلية', verify(r));
          html += step(0, `الحل: x = ${frac(r)}${frac(r).includes('/') ? ' ≈ ' + fmt(r) : ''}`, '', 'final');
        }
      } else {
        html += step(3, 'معادلة تربيعية بالصورة ax² + bx + c = 0 حيث:', `a = ${frac(a)} ، b = ${frac(b)} ، c = ${frac(c)}`);
        const D = fixNum(b * b - 4 * a * c);
        html += step(4, 'نحسب المميز Δ', `Δ = b² − 4ac = ${par(b)}² − 4(${frac(a)})(${frac(c)}) = ${frac(D)}`);
        if (D > 0) {
          html += step(5, 'بما أن Δ > 0 فللمعادلة جذران حقيقيان مختلفان', 'x = (−b ± √Δ) / 2a');
          const sq = Math.sqrt(D);
          const r1 = fixNum((-b + sq) / (2 * a)), r2 = fixNum((-b - sq) / (2 * a));
          let sqTxt;
          if (Number.isInteger(D) && Number.isInteger(sq)) sqTxt = `${sq}`;
          else if (Number.isInteger(D)) { const [k, m] = simplifySqrt(D); sqTxt = k === 1 ? `√${m}` : `${k}√${m}`; }
          else sqTxt = `√${frac(D)}`;
          html += step(6, 'نعوّض في القانون العام', `x = (${frac(-b)} ± ${sqTxt}) / ${par(2 * a)}`);
          html += step(7, 'الجذران', `x₁ = ${frac(r1)}${frac(r1).includes('/') || !Number.isInteger(r1) ? ' ≈ ' + fmt(r1) : ''} ، x₂ = ${frac(r2)}${frac(r2).includes('/') || !Number.isInteger(r2) ? ' ≈ ' + fmt(r2) : ''}`);
          html += step(8, 'التحقق: مجموع الجذرين = −b/a ، وحاصل ضربهما = c/a', `${fmt(r1)} + ${fmt(r2)} = ${fmt(r1 + r2)} ، ${fmt(r1)} × ${fmt(r2)} = ${fmt(r1 * r2)}`);
          const isRat = (r) => !frac(r).includes('.');
          if (isRat(r1) && isRat(r2)) {
            const fa = (r) => (r < 0 ? `(x + ${frac(-r)})` : r === 0 ? 'x' : `(x − ${frac(r)})`);
            html += step(9, 'الصورة التحليلية', `${a === 1 ? '' : a === -1 ? '−' : frac(a)}${fa(r1)}${fa(r2)} = 0`);
          }
          const show = (r) => (isRat(r) ? frac(r) : '≈ ' + fmt(r));
          html += step(0, `مجموعة الحل: { ${show(Math.min(r1, r2))} ، ${show(Math.max(r1, r2))} }`, '', 'final');
        } else if (D === 0) {
          const r = fixNum(-b / (2 * a));
          html += step(5, 'بما أن Δ = 0 فللمعادلة جذر حقيقي واحد مكرر', `x = −b / 2a = ${frac(-b)} / ${par(2 * a)}`);
          html += step(6, 'التحقق بالتعويض', verify(r));
          html += step(0, `الحل: x = ${frac(r)} (جذر مكرر)`, '', 'final');
        } else {
          const re = fixNum(-b / (2 * a)), im = fixNum(Math.sqrt(-D) / Math.abs(2 * a));
          html += step(5, 'بما أن Δ < 0 فلا توجد جذور حقيقية (المنحنى لا يقطع محور x)', `√Δ = √(${frac(D)}) = i√${frac(-D)}`);
          html += step(6, 'الجذران عددان مركبان مترافقان', `x = ${fmt(re)} ± ${fmt(im)}i`);
          html += step(0, 'لا توجد حلول حقيقية للمعادلة', '', 'final');
        }
      }
      box.innerHTML = html;
    } catch (e) {
      box.innerHTML = step(0, '⚠️ ' + e.message, '', 'error');
    }
  }
  $('#eqSolve').addEventListener('click', solveEquation);
  $('#eqInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') solveEquation(); });
  $$('[data-eq]').forEach((b) => b.addEventListener('click', () => { $('#eqInput').value = b.dataset.eq; solveEquation(); }));
  solveEquation();

  // نظام معادلتين - كرامر
  function solveSystem() {
    const g = (id) => +$('#' + id).value;
    const a1 = g('s_a1'), b1 = g('s_b1'), c1 = g('s_c1'), a2 = g('s_a2'), b2 = g('s_b2'), c2 = g('s_c2');
    const D = a1 * b2 - a2 * b1, Dx = c1 * b2 - c2 * b1, Dy = a1 * c2 - a2 * c1;
    let h = step(1, 'النظام', `${poly([[a1, 'x'], [b1, 'y']])} = ${frac(c1)}  ،  ${poly([[a2, 'x'], [b2, 'y']])} = ${frac(c2)}`);
    h += step(2, 'محدد مصفوفة المعاملات D', `D = |${a1} ${b1}; ${a2} ${b2}| = (${a1})(${b2}) − (${a2})(${b1}) = ${fmt(D)}`);
    if (D === 0) {
      h += step(3, Dx === 0 && Dy === 0 ? 'D = 0 و Dx = Dy = 0: للنظام عدد لا نهائي من الحلول (المستقيمان متطابقان)' : 'D = 0: لا يوجد حل (المستقيمان متوازيان)', '', 'error');
    } else {
      h += step(3, 'نستبدل عمود x بعمود الثوابت', `Dx = (${c1})(${b2}) − (${c2})(${b1}) = ${fmt(Dx)}`);
      h += step(4, 'نستبدل عمود y بعمود الثوابت', `Dy = (${a1})(${c2}) − (${a2})(${c1}) = ${fmt(Dy)}`);
      h += step(5, 'قاعدة كرامر', `x = Dx / D = ${fmt(Dx)} / ${fmt(D)} ، y = Dy / D = ${fmt(Dy)} / ${fmt(D)}`);
      h += step(0, `الحل: x = ${frac(Dx / D)} ، y = ${frac(Dy / D)}`, '', 'final');
    }
    $('#sysSteps').innerHTML = h;
  }
  $('#sysSolve').addEventListener('click', solveSystem);
  solveSystem();

  /* ================= مختبر الدوال ================= */
  const FAM = {
    linear: {
      params: { a: [-5, 5, 0.5, 2], b: [-8, 8, 0.5, 1] },
      formula: (p) => `f(x) = ${poly([[p.a, 'x'], [p.b, '']])}`,
      f: (x, p) => p.a * x + p.b,
      info: (p) => `<h5>الدالة الخطية f(x) = ax + b</h5><p>تمثيلها البياني مستقيم. <b>a</b> هو الميل ويحدد شدة الانحدار، و<b>b</b> هو المقطع الصادي.</p>
        <h5>التحليل</h5><p>الميل = ${fmt(p.a)} ⇐ ${p.a > 0 ? 'الدالة متزايدة' : p.a < 0 ? 'الدالة متناقصة' : 'دالة ثابتة'}<br>المقطع الصادي: (0 ، ${fmt(p.b)})<br>${p.a !== 0 ? `المقطع السيني: x = −b/a = ${frac(-p.b / p.a)}` : 'لا يوجد مقطع سيني وحيد'}</p>`,
      marks: (p) => (p.a !== 0 ? [{ x: -p.b / p.a, y: 0 }, { x: 0, y: p.b }] : [{ x: 0, y: p.b }]),
    },
    quadratic: {
      params: { a: [-3, 3, 0.25, 1], b: [-6, 6, 0.5, -2], c: [-8, 8, 0.5, -3] },
      formula: (p) => `f(x) = ${poly([[p.a, 'x²'], [p.b, 'x'], [p.c, '']])}`,
      f: (x, p) => p.a * x * x + p.b * x + p.c,
      info: (p) => {
        if (p.a === 0) return '<h5>تنبيه</h5><p>عندما a = 0 تصبح الدالة خطية وليست تربيعية.</p>';
        const h = -p.b / (2 * p.a), k = p.a * h * h + p.b * h + p.c, D = p.b * p.b - 4 * p.a * p.c;
        let roots = 'لا توجد أصفار حقيقية (Δ < 0)';
        if (D > 1e-12) roots = `x = ${fmt((-p.b + Math.sqrt(D)) / (2 * p.a))} ، x = ${fmt((-p.b - Math.sqrt(D)) / (2 * p.a))}`;
        else if (Math.abs(D) <= 1e-12) roots = `x = ${fmt(h)} (صفر مكرر)`;
        return `<h5>الدالة التربيعية f(x) = ax² + bx + c</h5><p>تمثيلها قطع مكافئ. إشارة <b>a</b> تحدد اتجاه الفتحة.</p>
        <h5>التحليل</h5><p>الفتحة: ${p.a > 0 ? 'للأعلى (قيمة صغرى)' : 'للأسفل (قيمة عظمى)'}<br>الرأس: (${fmt(h)} ، ${fmt(k)})<br>محور التماثل: x = ${fmt(h)}<br>المميز Δ = ${fmt(D)}<br>الأصفار: ${roots}</p>`;
      },
      marks: (p) => {
        if (p.a === 0) return [];
        const h = -p.b / (2 * p.a), D = p.b * p.b - 4 * p.a * p.c;
        const m = [{ x: h, y: p.a * h * h + p.b * h + p.c }];
        if (D >= 0) { m.push({ x: (-p.b + Math.sqrt(D)) / (2 * p.a), y: 0 }, { x: (-p.b - Math.sqrt(D)) / (2 * p.a), y: 0 }); }
        return m;
      },
    },
    cubic: {
      params: { a: [-2, 2, 0.1, 0.5], b: [-6, 6, 0.5, -3], c: [-6, 6, 0.5, 0] },
      formula: (p) => `f(x) = ${poly([[p.a, 'x³'], [p.b, 'x'], [p.c, '']])}`,
      f: (x, p) => p.a * x ** 3 + p.b * x + p.c,
      info: (p) => {
        let crit = 'لا توجد نقاط حرجة (المشتقة لا تنعدم)';
        if (p.a !== 0 && -p.b / (3 * p.a) > 0) { const r = Math.sqrt(-p.b / (3 * p.a)); crit = `x = ±${fmt(r)}`; }
        else if (p.a !== 0 && p.b === 0) crit = 'x = 0 (نقطة انعطاف أفقية)';
        return `<h5>الدالة التكعيبية f(x) = ax³ + bx + c</h5><p>المشتقة f'(x) = 3ax² + b تحدد مناطق التزايد والتناقص.</p>
        <h5>التحليل</h5><p>f'(x) = ${poly([[3 * p.a, 'x²'], [p.b, '']])}<br>النقاط الحرجة: ${crit}<br>${p.c === 0 ? 'الدالة فردية: متماثلة حول نقطة الأصل' : 'المقطع الصادي: (0 ، ' + fmt(p.c) + ')'}</p>`;
      },
      marks: (p) => {
        const m = [{ x: 0, y: p.c }];
        if (p.a !== 0 && -p.b / (3 * p.a) > 0) { const r = Math.sqrt(-p.b / (3 * p.a)); m.push({ x: r, y: p.a * r ** 3 + p.b * r + p.c }, { x: -r, y: -p.a * r ** 3 - p.b * r + p.c }); }
        return m;
      },
    },
    exponential: {
      params: { a: [-3, 3, 0.25, 1], b: [0.2, 3, 0.1, 2] },
      formula: (p) => `f(x) = ${fmt(p.a)} · ${fmt(p.b)}ˣ`,
      f: (x, p) => p.a * Math.pow(p.b, x),
      info: (p) => `<h5>الدالة الأسية f(x) = a·bˣ حيث b > 0 ، b ≠ 1</h5><p>تُستخدم في نمذجة النمو السكاني، الفائدة المركبة، والتحلل الإشعاعي.</p>
        <h5>التحليل</h5><p>${Math.abs(p.b - 1) < 1e-9 ? 'عندما b = 1 تصبح الدالة ثابتة' : p.b > 1 ? 'b > 1 ⇐ نمو أسي' : '0 < b < 1 ⇐ اضمحلال أسي'}<br>المقطع الصادي: (0 ، ${fmt(p.a)})<br>خط التقارب الأفقي: y = 0<br>المجال: جميع الأعداد الحقيقية</p>`,
      marks: (p) => [{ x: 0, y: p.a }],
    },
    logarithmic: {
      params: { a: [-3, 3, 0.25, 2], b: [0.2, 5, 0.1, 2] },
      formula: (p) => `f(x) = ${fmt(p.a)} · log₍${fmt(p.b)}₎(x)`,
      f: (x, p) => (x > 0 && Math.abs(p.b - 1) > 1e-9 ? (p.a * Math.log(x)) / Math.log(p.b) : null),
      info: (p) => `<h5>الدالة اللوغاريتمية f(x) = a·log_b(x)</h5><p>هي الدالة العكسية للدالة الأسية: y = log_b(x) ⇔ bʸ = x.</p>
        <h5>التحليل</h5><p>${Math.abs(p.b - 1) < 1e-9 ? '⚠️ الأساس b = 1 غير مسموح' : `المجال: x > 0<br>تمر بالنقطة (1 ، 0) دائمًا<br>خط التقارب الرأسي: x = 0<br>f(${fmt(p.b)}) = ${fmt(p.a)}`}</p>`,
      marks: (p) => (Math.abs(p.b - 1) > 1e-9 ? [{ x: 1, y: 0 }, { x: p.b, y: p.a }] : []),
    },
    sine: {
      params: { a: [-5, 5, 0.5, 3], b: [0.25, 4, 0.25, 1], c: [-3.14, 3.14, 0.01, 0] },
      formula: (p) => `f(x) = ${fmt(p.a)}·sin(${fmt(p.b)}x ${p.c < 0 ? '−' : '+'} ${fmt(Math.abs(p.c), 2)})`,
      f: (x, p) => p.a * Math.sin(p.b * x + p.c),
      info: (p) => `<h5>دالة الجيب f(x) = a·sin(bx + c)</h5><p>دالة دورية تُستخدم في وصف الموجات الصوتية والتيار المتردد والاهتزازات.</p>
        <h5>التحليل</h5><p>السعة = |a| = ${fmt(Math.abs(p.a))}<br>الدورة = 2π / |b| = ${fmt((2 * Math.PI) / Math.abs(p.b))}<br>الإزاحة الأفقية = −c / b = ${fmt(-p.c / p.b)}<br>المدى: [${fmt(-Math.abs(p.a))} ، ${fmt(Math.abs(p.a))}]</p>`,
      marks: () => [],
    },
    custom: {
      params: {},
      formula: () => 'f(x) = ' + $('#customFn').value,
      f: (x) => evaluate($('#customFn').value, { x }, false),
      info: () => `<h5>دالة من إدخالك</h5><p>اكتب أي دالة في x وسيُرسم تمثيلها البياني فورًا. القيم غير المعرّفة (مثل جذر عدد سالب) لا تُرسم.</p>`,
      marks: () => [],
    },
  };
  let fam = 'quadratic';
  const params = {};
  let chart;
  function buildSliders() {
    const cfg = FAM[fam];
    $('#customWrap').classList.toggle('hidden', fam !== 'custom');
    $('#fnSliders').innerHTML = Object.entries(cfg.params).map(([k, [mn, mx, st, v]]) => {
      params[k] = v;
      return `<label class="field">${k} = <b id="fp_${k}_v">${v}</b><input type="range" data-p="${k}" min="${mn}" max="${mx}" step="${st}" value="${v}" /></label>`;
    }).join('');
    $$('#fnSliders input').forEach((r) => r.addEventListener('input', () => {
      params[r.dataset.p] = +r.value;
      $(`#fp_${r.dataset.p}_v`).textContent = r.value;
      drawFn();
    }));
  }
  function drawFn() {
    const cfg = FAM[fam];
    const pts = [];
    let err = '';
    for (let k = -400; k <= 400; k++) {
      const x = k / 40;
      let y = null;
      try { y = cfg.f(x, params); } catch (e) { err = e.message; break; }
      if (y === null || !isFinite(y) || Number.isNaN(y) || Math.abs(y) > 1e4) y = null;
      pts.push({ x, y });
    }
    // قطع الخط عند القفزات الكبيرة (مثل tan)
    for (let k = 1; k < pts.length; k++) {
      if (pts[k].y !== null && pts[k - 1].y !== null && Math.abs(pts[k].y - pts[k - 1].y) > 40) pts[k] = { x: pts[k].x, y: null };
    }
    $('#fnFormula').textContent = err ? '⚠️ ' + err : cfg.formula(params);
    $('#fnInfo').innerHTML = cfg.info(params);
    const marks = (cfg.marks(params) || []).filter((m) => isFinite(m.x) && isFinite(m.y) && Math.abs(m.x) <= 10 && Math.abs(m.y) <= 10);
    if (!window.Chart) return;
    if (!chart) {
      chart = new Chart($('#fnChart'), {
        type: 'line',
        data: { datasets: [
          { label: 'f(x)', data: pts, borderColor: '#00e5ff', borderWidth: 3, pointRadius: 0, tension: 0, spanGaps: false, fill: false },
          { label: 'نقاط مهمة', data: marks, type: 'scatter', pointRadius: 6, pointBackgroundColor: '#f5c451', pointBorderColor: '#040a1c', pointBorderWidth: 2, showLine: false },
        ] },
        options: {
          responsive: true, maintainAspectRatio: false, animation: { duration: 250 }, parsing: false,
          interaction: { mode: 'nearest', intersect: false },
          scales: {
            x: { type: 'linear', min: -10, max: 10, ticks: { stepSize: 2 }, grid: { color: (c) => (c.tick.value === 0 ? 'rgba(255,255,255,.5)' : 'rgba(120,160,255,.1)') } },
            y: { min: -10, max: 10, ticks: { stepSize: 2 }, grid: { color: (c) => (c.tick.value === 0 ? 'rgba(255,255,255,.5)' : 'rgba(120,160,255,.1)') } },
          },
          plugins: { tooltip: { callbacks: { label: (c) => `(${fmt(c.parsed.x, 2)} ، ${fmt(c.parsed.y, 3)})` } } },
        },
      });
    } else {
      chart.data.datasets[0].data = pts;
      chart.data.datasets[1].data = marks;
      chart.update();
    }
  }
  $('#fnFamily').addEventListener('change', (e) => { fam = e.target.value; buildSliders(); drawFn(); });
  $('#customFn').addEventListener('input', drawFn);
  buildSliders(); drawFn();

  /* ================= أمثلة محلولة ================= */
  const EX = [
    { t: 'حل معادلة تربيعية بالتحليل', tag: 'جبر', q: 'حل المعادلة: <span class="math">2x² − 8x + 6 = 0</span>',
      s: ['نقسم طرفي المعادلة على 2: <span class="math">x² − 4x + 3 = 0</span>', 'نبحث عن عددين حاصل ضربهما 3 ومجموعهما −4: هما −1 و −3', 'نحلل: <span class="math">(x − 1)(x − 3) = 0</span>', 'إما <span class="math">x − 1 = 0</span> أو <span class="math">x − 3 = 0</span>'],
      a: 'x = 1 أو x = 3', eq: '2x^2 - 8x + 6 = 0' },
    { t: 'إيجاد المشتقة وقيمتها عند نقطة', tag: 'تفاضل', q: 'إذا كانت <span class="math">f(x) = 4x³ − 5x² + 7</span> فأوجد <span class="math">f\'(1)</span>',
      s: ['قاعدة القوة: مشتقة <span class="math">xⁿ</span> هي <span class="math">n·xⁿ⁻¹</span> ، ومشتقة الثابت = 0', '<span class="math">f\'(x) = 12x² − 10x</span>', 'نعوّض x = 1: <span class="math">f\'(1) = 12(1)² − 10(1) = 2</span>'],
      a: "f'(1) = 2 وهو ميل المماس عند x = 1" },
    { t: 'حل معادلة لوغاريتمية', tag: 'لوغاريتمات', q: 'حل المعادلة: <span class="math">log₃(x) = 4</span>',
      s: ['نحوّل إلى الصورة الأسية: <span class="math">log_b(x) = y ⇔ bʸ = x</span>', '<span class="math">x = 3⁴</span>', '<span class="math">x = 81</span> ، وهي تحقق شرط المجال x > 0'],
      a: 'x = 81' },
    { t: 'حل معادلة أسية', tag: 'دوال أسية', q: 'حل المعادلة: <span class="math">2ˣ⁺¹ = 32</span>',
      s: ['نكتب 32 كقوة للأساس 2: <span class="math">32 = 2⁵</span>', '<span class="math">2ˣ⁺¹ = 2⁵</span> ، وبما أن الأساسين متساويان تتساوى الأسس', '<span class="math">x + 1 = 5</span>'],
      a: 'x = 4' },
    { t: 'متطابقة مثلثية', tag: 'مثلثات', q: 'إذا كانت <span class="math">cos θ = 0.6</span> و θ زاوية حادة، فأوجد <span class="math">sin θ</span>',
      s: ['نستخدم المتطابقة: <span class="math">sin²θ + cos²θ = 1</span>', '<span class="math">sin²θ = 1 − 0.36 = 0.64</span>', '<span class="math">sin θ = ±0.8</span> ، وبما أن θ حادة فإن sin θ موجب'],
      a: 'sin θ = 0.8' },
    { t: 'حساب نهاية بالتحليل', tag: 'نهايات', q: 'أوجد: <span class="math">lim(x→3) (x² − 9) / (x − 3)</span>',
      s: ['التعويض المباشر يعطي <span class="math">0/0</span> (كمية غير معيّنة)', 'نحلل البسط: <span class="math">x² − 9 = (x − 3)(x + 3)</span>', 'نختصر (x − 3) لأن x ≠ 3 عند حساب النهاية: يبقى <span class="math">x + 3</span>', 'نعوّض: <span class="math">3 + 3 = 6</span>'],
      a: 'النهاية = 6' },
  ];
  const acc = $('#examples');
  acc.innerHTML = EX.map((e, k) => `
    <div class="acc-item">
      <button class="acc-head"><span>${k + 1}. ${e.t}<span class="tag">${e.tag}</span></span><span class="plus">+</span></button>
      <div class="acc-body"><div class="acc-inner">
        <p><b>السؤال:</b> ${e.q}</p>
        <ol>${e.s.map((x) => `<li>${x}</li>`).join('')}</ol>
        <div class="answer">✔ الإجابة: ${e.a}</div>
        ${e.eq ? `<button class="btn btn-ghost sm mt-s" data-try="${e.eq}">جرّبها في الحلّال ←</button>` : ''}
      </div></div>
    </div>`).join('');
  acc.addEventListener('click', (e) => {
    const tr = e.target.closest('[data-try]');
    if (tr) {
      $('#eqInput').value = tr.dataset.try;
      solveEquation();
      $('#eqInput').scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const head = e.target.closest('.acc-head'); if (!head) return;
    const item = head.parentElement, body = item.querySelector('.acc-body');
    const open = item.classList.toggle('open');
    body.style.maxHeight = open ? body.scrollHeight + 'px' : '0';
    MV.sfx('click');
  });
})();
