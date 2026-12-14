/* =========================================================
   الرياضيات والذكاء الاصطناعي: المتجهات، المصفوفات، الاحتمالات، الانحدار، الخلية العصبية
   ========================================================= */
(function aiLab() {
  const { $, $$, fmt, fitCanvas, makePlane, drawGrid, arrow } = MV;

  /* ================= 1) المتجهات ================= */
  function drawVec() {
    const ux = +$('#ux').value, uy = +$('#uy').value;
    const vx = +$('#vx').value, vy = +$('#vy').value;
    $('#uxV').textContent = ux; $('#uyV').textContent = uy;
    $('#vxV').textContent = vx; $('#vyV').textContent = vy;

    const magU = Math.hypot(ux, uy), magV = Math.hypot(vx, vy);
    const dot = ux * vx + uy * vy;
    const cosT = magU > 0 && magV > 0 ? Math.max(-1, Math.min(1, dot / (magU * magV))) : 0;
    const ang = magU > 0 && magV > 0 ? (Math.acos(cosT) * 180) / Math.PI : 0;
    const sx = ux + vx, sy = uy + vy;

    $('#vecOut').innerHTML = `
      <div class="r-line"><span>طول المتجه |u|</span><b>${fmt(magU, 3)}</b></div>
      <div class="r-line"><span>طول المتجه |v|</span><b>${fmt(magV, 3)}</b></div>
      <div class="r-line"><span>الضرب القياسي (u · v)</span><b>${dot}</b></div>
      <div class="r-line"><span>تشابه جيب التمام (cos θ)</span><b>${fmt(cosT, 3)}</b></div>
      <div class="r-line"><span>الزاوية θ بينهما</span><b>${fmt(ang, 1)}°</b></div>
      <div class="r-line"><span>المحصلة (u + v)</span><b>(${sx} ، ${sy})</b></div>`;

    const c = $('#vecCanvas');
    const { ctx, w, h, visible } = fitCanvas(c);
    if (!visible) return;
    const P = makePlane(w, h, 8);
    drawGrid(ctx, w, h, P, 1, true);

    // متوازي أضلاع المحصلة
    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.moveTo(P.X(ux), P.Y(uy)); ctx.lineTo(P.X(sx), P.Y(sy));
    ctx.moveTo(P.X(vx), P.Y(vy)); ctx.lineTo(P.X(sx), P.Y(sy));
    ctx.stroke();
    ctx.restore();

    arrow(ctx, P.ox, P.oy, P.X(sx), P.Y(sy), '#2ee59d', 2.5, 'u+v');
    arrow(ctx, P.ox, P.oy, P.X(ux), P.Y(uy), '#00e5ff', 3.5, 'u');
    arrow(ctx, P.ox, P.oy, P.X(vx), P.Y(vy), '#f5c451', 3.5, 'v');
  }
  ['ux', 'uy', 'vx', 'vy'].forEach((id) => $('#' + id).addEventListener('input', drawVec));

  /* ================= 2) المصفوفات كتحويلات ================= */
  function drawMat() {
    const a = +$('#m_a').value || 0, b = +$('#m_b').value || 0;
    const c = +$('#m_c').value || 0, d = +$('#m_d').value || 0;
    const det = a * d - b * c;
    const tr = a + d;
    $('#matOut').innerHTML = `
      <div class="r-line"><span>المحدد det(A) = ad − bc</span><b>${fmt(det, 3)}</b></div>
      <div class="r-line"><span>الأثر tr(A) = a + d</span><b>${fmt(tr, 3)}</b></div>
      <div class="r-line"><span>تأثير المساحة</span><b>${Math.abs(det) < 1e-9 ? 'تنهار المساحة (مصفوفة مفردة)' : `تُضرب في ${fmt(Math.abs(det), 2)}×${det < 0 ? ' (مع انعكاس)' : ''}`}</b></div>`;

    const cv = $('#matCanvas');
    const { ctx, w, h, visible } = fitCanvas(cv);
    if (!visible) return;
    const P = makePlane(w, h, 4);
    drawGrid(ctx, w, h, P, 1, true);

    const T = (x, y) => [a * x + b * y, c * x + d * y];

    // شبكة محولة خفيفة
    ctx.save();
    ctx.strokeStyle = 'rgba(0,229,255,0.16)';
    ctx.lineWidth = 1;
    for (let k = -4; k <= 4; k++) {
      const p1 = T(k, -4), p2 = T(k, 4);
      ctx.beginPath(); ctx.moveTo(P.X(p1[0]), P.Y(p1[1])); ctx.lineTo(P.X(p2[0]), P.Y(p2[1])); ctx.stroke();
      const q1 = T(-4, k), q2 = T(4, k);
      ctx.beginPath(); ctx.moveTo(P.X(q1[0]), P.Y(q1[1])); ctx.lineTo(P.X(q2[0]), P.Y(q2[1])); ctx.stroke();
    }
    ctx.restore();

    // مربع الوحدة الأصلي
    const sq = [[0, 0], [1, 0], [1, 1], [0, 1]];
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    sq.forEach(([x, y], i) => (i ? ctx.lineTo(P.X(x), P.Y(y)) : ctx.moveTo(P.X(x), P.Y(y))));
    ctx.closePath(); ctx.stroke();
    ctx.restore();

    // مربع الوحدة المحول
    const tsq = sq.map(([x, y]) => T(x, y));
    ctx.save();
    ctx.fillStyle = det < 0 ? 'rgba(255,77,109,0.22)' : 'rgba(245,196,81,0.22)';
    ctx.strokeStyle = '#f5c451';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    tsq.forEach(([x, y], i) => (i ? ctx.lineTo(P.X(x), P.Y(y)) : ctx.moveTo(P.X(x), P.Y(y))));
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();

    // متجهات الأساس المحولة
    arrow(ctx, P.ox, P.oy, P.X(a), P.Y(c), '#00e5ff', 3, 'î\'');
    arrow(ctx, P.ox, P.oy, P.X(b), P.Y(d), '#2ee59d', 3, 'ĵ\'');
  }
  ['m_a', 'm_b', 'm_c', 'm_d'].forEach((id) => $('#' + id).addEventListener('input', drawMat));
  $$('[data-m]').forEach((btn) => btn.addEventListener('click', () => {
    const v = btn.dataset.m;
    let vals;
    if (v === 'rot45') { const s = MV.round(Math.SQRT1_2, 3); vals = [s, -s, s, s]; }
    else if (v === 'rot90') vals = [0, -1, 1, 0];
    else vals = v.split(',').map(Number);
    ['m_a', 'm_b', 'm_c', 'm_d'].forEach((id, i) => { $('#' + id).value = vals[i]; });
    MV.sfx('click');
    drawMat();
  }));

  /* ================= 3) الاحتمالات ================= */
  let probChart = null;
  let probCounts = {};
  let totalRolls = 0;

  function resetProb() {
    const mode = $('#probMode').value;
    probCounts = {};
    totalRolls = 0;
    const keys = mode === 'one' ? [1, 2, 3, 4, 5, 6] : [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    keys.forEach((k) => { probCounts[k] = 0; });
    $('#diceShow').textContent = mode === 'one' ? '🎲' : '🎲 🎲';
    updateProbUI();
  }
  function rollDice(n) {
    const mode = $('#probMode').value;
    let lastStr = '';
    const faces = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
    for (let k = 0; k < n; k++) {
      if (mode === 'one') {
        const d = 1 + ((Math.random() * 6) | 0);
        probCounts[d]++;
        if (k === n - 1) lastStr = `${faces[d - 1]} (${d})`;
      } else {
        const d1 = 1 + ((Math.random() * 6) | 0);
        const d2 = 1 + ((Math.random() * 6) | 0);
        probCounts[d1 + d2]++;
        if (k === n - 1) lastStr = `${faces[d1 - 1]} + ${faces[d2 - 1]} = ${d1 + d2}`;
      }
      totalRolls++;
    }
    const ds = $('#diceShow');
    ds.textContent = lastStr;
    ds.classList.remove('roll'); void ds.offsetWidth; ds.classList.add('roll');
    MV.sfx('click');
    updateProbUI();
  }
  function updateProbUI() {
    const mode = $('#probMode').value;
    const keys = Object.keys(probCounts).map(Number);
    const exp = keys.map((k) => (totalRolls ? (probCounts[k] / totalRolls) * 100 : 0));
    const theo = keys.map((k) => {
      if (mode === 'one') return (1 / 6) * 100;
      return ((6 - Math.abs(k - 7)) / 36) * 100;
    });
    const maxErr = totalRolls ? Math.max(...keys.map((_, i) => Math.abs(exp[i] - theo[i]))) : 0;

    $('#probOut').innerHTML = `
      <div class="r-line"><span>إجمالي الرميات</span><b>${totalRolls}</b></div>
      <div class="r-line"><span>أقصى فرق عن الاحتمال النظري</span><b>${totalRolls ? fmt(maxErr, 2) + '%' : '—'}</b></div>`;

    if (!window.Chart) return;
    if (!probChart) {
      probChart = new Chart($('#probChart'), {
        type: 'bar',
        data: {
          labels: keys,
          datasets: [
            { label: 'التجريبي %', data: exp, backgroundColor: 'rgba(0,229,255,0.6)', borderColor: '#00e5ff', borderWidth: 1, borderRadius: 6 },
            { label: 'النظري %', data: theo, type: 'line', borderColor: '#f5c451', borderWidth: 3, pointRadius: 4, pointBackgroundColor: '#f5c451', tension: 0.2 },
          ],
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          scales: { y: { beginAtZero: true, max: 35, title: { display: true, text: 'النسبة %' } } },
        },
      });
    } else {
      probChart.data.labels = keys;
      probChart.data.datasets[0].data = exp;
      probChart.data.datasets[1].data = theo;
      probChart.update();
    }
  }
  $('#probMode').addEventListener('change', resetProb);
  $('#probReset').addEventListener('click', resetProb);
  $$('[data-roll]').forEach((b) => b.addEventListener('click', () => rollDice(+b.dataset.roll)));

  /* ================= 4) الانحدار الخطي (التعلم الآلي) ================= */
  let regPts = [
    { x: 1, y: 2.2 }, { x: 2, y: 3.1 }, { x: 3, y: 3.8 },
    { x: 4, y: 5.3 }, { x: 5, y: 6.1 }, { x: 6, y: 7.4 },
    { x: 7, y: 8.0 }, { x: 8, y: 9.2 },
  ];
  let regModel = { m: 1, b: 1, r2: 1 };

  function fitLinear() {
    const n = regPts.length;
    if (n < 2) {
      regModel = { m: 0, b: n ? regPts[0].y : 0, r2: 0 };
      return;
    }
    let sx = 0, sy = 0, sxx = 0, sxy = 0;
    for (const p of regPts) { sx += p.x; sy += p.y; sxx += p.x * p.x; sxy += p.x * p.y; }
    const mx = sx / n, my = sy / n;
    const denom = sxx - n * mx * mx;
    const m = Math.abs(denom) < 1e-10 ? 0 : (sxy - n * mx * my) / denom;
    const b = my - m * mx;
    let ssTot = 0, ssRes = 0;
    for (const p of regPts) {
      ssTot += (p.y - my) ** 2;
      ssRes += (p.y - (m * p.x + b)) ** 2;
    }
    const r2 = ssTot < 1e-10 ? 1 : Math.max(0, 1 - ssRes / ssTot);
    regModel = { m, b, r2, mse: ssRes / n };
  }

  function drawReg() {
    fitLinear();
    const { m, b, r2, mse } = regModel;
    const n = regPts.length;
    $('#regOut').innerHTML = n < 2
      ? `<div class="r-line"><span>عدد النقاط: ${n}</span><b>أضف نقطتين على الأقل</b></div>`
      : `<div class="r-line"><span>معادلة النموذج</span><b>ŷ = ${fmt(m, 3)}x ${b < 0 ? '−' : '+'} ${fmt(Math.abs(b), 3)}</b></div>
         <div class="r-line"><span>معامل التحديد R²</span><b>${fmt(r2, 4)}</b></div>
         <div class="r-line"><span>متوسط مربع الخطأ MSE</span><b>${fmt(mse, 4)}</b></div>`;

    const px = +$('#regX').value || 0;
    $('#regPred').textContent = n >= 2 ? `ŷ = ${fmt(m * px + b, 3)}` : '—';

    const cv = $('#regCanvas');
    const { ctx, w, h, visible } = fitCanvas(cv);
    if (!visible) return;
    const P = makePlane(w, h, 6, [5, 5]);
    drawGrid(ctx, w, h, P, 2, true);

    if (n >= 2) {
      // خطوط الخطأ (Residuals)
      ctx.save();
      ctx.strokeStyle = 'rgba(255,77,109,0.45)';
      ctx.setLineDash([4, 4]);
      for (const p of regPts) {
        const yh = m * p.x + b;
        ctx.beginPath(); ctx.moveTo(P.X(p.x), P.Y(p.y)); ctx.lineTo(P.X(p.x), P.Y(yh)); ctx.stroke();
      }
      ctx.restore();

      // خط الانحدار
      ctx.save();
      ctx.strokeStyle = '#f5c451';
      ctx.lineWidth = 3;
      ctx.shadowColor = '#f5c451'; ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(P.X(-1), P.Y(m * -1 + b));
      ctx.lineTo(P.X(11), P.Y(m * 11 + b));
      ctx.stroke();
      ctx.restore();
    }

    // النقاط
    for (const p of regPts) {
      ctx.save();
      ctx.fillStyle = '#00e5ff';
      ctx.strokeStyle = '#040a1c';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(P.X(p.x), P.Y(p.y), 6, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  }
  $('#regCanvas').addEventListener('click', (e) => {
    const cv = $('#regCanvas');
    const r = cv.getBoundingClientRect();
    const P = makePlane(r.width, r.height, 6, [5, 5]);
    const [x, y] = P.inv(e.clientX - r.left, e.clientY - r.top);
    regPts.push({ x: MV.round(x, 2), y: MV.round(y, 2) });
    MV.sfx('click');
    drawReg();
  });
  $('#regRandom').addEventListener('click', () => {
    const m = (Math.random() * 1.4 - 0.3) || 0.8;
    const b = 1 + Math.random() * 4;
    regPts = Array.from({ length: 10 }, (_, i) => {
      const x = 0.8 + i * 0.9;
      return { x, y: MV.round(m * x + b + (Math.random() - 0.5) * 1.8, 2) };
    });
    drawReg();
  });
  $('#regClear').addEventListener('click', () => { regPts = []; drawReg(); });
  $('#regX').addEventListener('input', drawReg);

  /* ================= 5) الخلية العصبية الاصطناعية ================= */
  function drawNeuron() {
    const x1 = +$('#nx1').value, x2 = +$('#nx2').value;
    const w1 = +$('#nw1').value, w2 = +$('#nw2').value, b = +$('#nb').value;
    $('#nx1V').textContent = x1; $('#nx2V').textContent = x2;
    $('#nw1V').textContent = w1; $('#nw2V').textContent = w2;
    $('#nbV').textContent = b;

    const z = w1 * x1 + w2 * x2 + b;
    const sig = 1 / (1 + Math.exp(-z));
    const active = sig >= 0.5;

    $('#neuronOut').innerHTML = `
      <div class="r-line"><span>المجموع الموزون z</span><b>${fmt(z, 3)}</b></div>
      <div class="r-line"><span>المخرجات σ(z)</span><b>${fmt(sig, 4)} (${fmt(sig * 100, 1)}%)</b></div>
      <div class="r-line"><span>القرار (عتبة 0.5)</span><b style="color:${active ? '#2ee59d' : '#ff8aa0'}">${active ? 'تنشيط (1) ✔' : 'خمول (0) ✗'}</b></div>`;

    const c1 = w1 >= 0 ? '#00e5ff' : '#ff4d6d';
    const c2 = w2 >= 0 ? '#00e5ff' : '#ff4d6d';
    const outCol = active ? '#2ee59d' : '#f5c451';
    $('#neuronSvgWrap').innerHTML = `
      <svg viewBox="0 0 420 260" xmlns="http://www.w3.org/2000/svg" style="direction:ltr">
        <defs>
          <filter id="glow"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        </defs>
        <line x1="70" y1="65" x2="210" y2="130" stroke="${c1}" stroke-width="${Math.max(1.5, Math.abs(w1) * 3.5)}" opacity="0.8"/>
        <line x1="70" y1="195" x2="210" y2="130" stroke="${c2}" stroke-width="${Math.max(1.5, Math.abs(w2) * 3.5)}" opacity="0.8"/>
        <line x1="210" y1="35" x2="210" y2="130" stroke="#f5c451" stroke-width="2" stroke-dasharray="4 4"/>
        <line x1="210" y1="130" x2="345" y2="130" stroke="${outCol}" stroke-width="4" filter="url(#glow)"/>

        <text x="135" y="82" fill="${c1}" font-size="13" font-family="JetBrains Mono">w₁=${w1}</text>
        <text x="135" y="182" fill="${c2}" font-size="13" font-family="JetBrains Mono">w₂=${w2}</text>
        <text x="220" y="55" fill="#f5c451" font-size="12" font-family="JetBrains Mono">b=${b}</text>

        <circle cx="65" cy="65" r="24" fill="#0a1634" stroke="#00e5ff" stroke-width="2.5"/>
        <text x="65" y="70" text-anchor="middle" fill="#fff" font-size="13" font-family="JetBrains Mono">x₁=${x1}</text>

        <circle cx="65" cy="195" r="24" fill="#0a1634" stroke="#00e5ff" stroke-width="2.5"/>
        <text x="65" y="200" text-anchor="middle" fill="#fff" font-size="13" font-family="JetBrains Mono">x₂=${x2}</text>

        <circle cx="210" cy="130" r="36" fill="#11224f" stroke="#f5c451" stroke-width="3" filter="url(#glow)"/>
        <text x="210" y="126" text-anchor="middle" fill="#ffe08a" font-size="13" font-family="JetBrains Mono">∑ + σ</text>
        <text x="210" y="144" text-anchor="middle" fill="#93a5cc" font-size="11" font-family="JetBrains Mono">z=${fmt(z, 2)}</text>

        <circle cx="350" cy="130" r="28" fill="#0a1634" stroke="${outCol}" stroke-width="3" filter="url(#glow)"/>
        <text x="350" y="135" text-anchor="middle" fill="${outCol}" font-size="14" font-weight="bold" font-family="JetBrains Mono">${fmt(sig, 2)}</text>
      </svg>`;
  }
  ['nx1', 'nx2', 'nw1', 'nw2', 'nb'].forEach((id) => $('#' + id).addEventListener('input', drawNeuron));

  function redrawAll() {
    drawVec(); drawMat(); drawReg(); drawNeuron();
  }
  document.addEventListener('mv:tab', () => requestAnimationFrame(redrawAll));
  addEventListener('resize', redrawAll);
  resetProb();
  redrawAll();
})();
