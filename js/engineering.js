/* =========================================================
   الرياضيات والهندسة: ارتفاع المبنى، المسافة، قانون جيوب التمام، ميل المنحدر
   ========================================================= */
(function engineeringLab() {
  const { $, fmt, fitCanvas, makePlane, drawGrid } = MV;

  /* ================= 1) ارتفاع المبنى ================= */
  function drawHeight() {
    const d = +$('#hD').value, deg = +$('#hA').value, h0 = +$('#hE').value;
    $('#hDV').textContent = d; $('#hAV').textContent = deg; $('#hEV').textContent = h0;
    const rad = (deg * Math.PI) / 180;
    const H = d * Math.tan(rad) + h0;
    const sight = d / Math.cos(rad);

    $('#heightOut').innerHTML = `
      <div class="r-line"><span>d · tan(${deg}°)</span><b>${fmt(d * Math.tan(rad), 2)} م</b></div>
      <div class="r-line"><span>طول خط النظر (الوتر)</span><b>${fmt(sight, 2)} م</b></div>
      <span class="big">H = ${fmt(H, 2)} م</span>`;

    const cv = $('#heightCanvas');
    const { ctx, w, h, visible } = fitCanvas(cv);
    if (!visible) return;

    const padX = 55, padY = 40;
    const maxW = w - padX * 2, maxH = h - padY * 2;
    const scale = Math.min(maxW / Math.max(d, 20), maxH / Math.max(H, 20));
    const groundY = h - padY;
    const engX = padX;
    const bldX = engX + d * scale;
    const eyeY = groundY - h0 * scale;
    const topY = groundY - H * scale;
    const bldW = Math.max(36, Math.min(70, w * 0.1));

    // الأرض
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(20, groundY); ctx.lineTo(w - 20, groundY); ctx.stroke();

    // المبنى
    ctx.save();
    ctx.fillStyle = 'rgba(47, 123, 255, 0.22)';
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 2;
    ctx.fillRect(bldX, topY, bldW, groundY - topY);
    ctx.strokeRect(bldX, topY, bldW, groundY - topY);
    // نوافذ
    ctx.fillStyle = 'rgba(245, 196, 81, 0.35)';
    for (let wy = topY + 12; wy < groundY - 16; wy += 18) {
      for (let wx = bldX + 8; wx < bldX + bldW - 10; wx += 14) {
        ctx.fillRect(wx, wy, 7, 10);
      }
    }
    ctx.restore();

    // المهندس
    ctx.save();
    ctx.strokeStyle = '#f5c451'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(engX, groundY); ctx.lineTo(engX, eyeY); ctx.stroke();
    ctx.fillStyle = '#f5c451';
    ctx.beginPath(); ctx.arc(engX, eyeY - 4, 4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // خط أفقي من العين + خط النظر
    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath(); ctx.moveTo(engX, eyeY); ctx.lineTo(bldX, eyeY); ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = '#f5c451'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(engX, eyeY); ctx.lineTo(bldX, topY); ctx.stroke();
    ctx.restore();

    // قوس الزاوية
    ctx.save();
    ctx.strokeStyle = '#2ee59d'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(engX, eyeY, Math.min(38, d * scale * 0.4), -rad, 0); ctx.stroke();
    ctx.fillStyle = '#2ee59d'; ctx.font = 'bold 12px JetBrains Mono';
    ctx.fillText(`${deg}°`, engX + 42, eyeY - 8);
    ctx.fillStyle = '#00e5ff';
    ctx.fillText(`d = ${d}m`, (engX + bldX) / 2 - 20, groundY + 18);
    ctx.fillStyle = '#ffe08a';
    ctx.fillText(`H = ${fmt(H, 1)}m`, bldX + 4, Math.max(18, topY - 8));
    ctx.restore();
  }
  ['hD', 'hA', 'hE'].forEach((id) => $('#' + id).addEventListener('input', drawHeight));

  /* ================= 2) المسافة بين نقطتين ================= */
  function drawDist() {
    const x1 = +$('#dx1').value || 0, y1 = +$('#dy1').value || 0;
    const x2 = +$('#dx2').value || 0, y2 = +$('#dy2').value || 0;
    const dx = x2 - x1, dy = y2 - y1;
    const d = Math.hypot(dx, dy);
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    const slope = Math.abs(dx) < 1e-10 ? 'غير معرّف (رأسي)' : fmt(dy / dx, 3);

    $('#distOut').innerHTML = `
      <div class="r-line"><span>Δx = x₂ − x₁</span><b>${fmt(dx, 2)}</b></div>
      <div class="r-line"><span>Δy = y₂ − y₁</span><b>${fmt(dy, 2)}</b></div>
      <div class="r-line"><span>نقطة المنتصف</span><b>(${fmt(mx, 2)} ، ${fmt(my, 2)})</b></div>
      <div class="r-line"><span>الميل m</span><b>${slope}</b></div>
      <span class="big">d = ${fmt(d, 3)}</span>`;

    const cv = $('#distCanvas');
    const { ctx, w, h, visible } = fitCanvas(cv);
    if (!visible) return;
    const maxCoord = Math.max(6, Math.abs(x1), Math.abs(y1), Math.abs(x2), Math.abs(y2)) + 2;
    const P = makePlane(w, h, maxCoord);
    drawGrid(ctx, w, h, P, maxCoord > 12 ? 2 : 1, true);

    // مثلث فيثاغورس
    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = 'rgba(245,196,81,0.55)'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(P.X(x1), P.Y(y1)); ctx.lineTo(P.X(x2), P.Y(y1)); ctx.lineTo(P.X(x2), P.Y(y2));
    ctx.stroke();
    ctx.restore();

    // القطعة المستقيمة
    ctx.save();
    ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 3.5;
    ctx.shadowColor = '#00e5ff'; ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.moveTo(P.X(x1), P.Y(y1)); ctx.lineTo(P.X(x2), P.Y(y2)); ctx.stroke();
    ctx.restore();

    // النقطتان والمنتصف
    [[x1, y1, '#f5c451', `A(${x1},${y1})`], [x2, y2, '#f5c451', `B(${x2},${y2})`], [mx, my, '#2ee59d', 'M']].forEach(([x, y, col, lbl]) => {
      ctx.save();
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(P.X(x), P.Y(y), col === '#2ee59d' ? 5 : 7, 0, Math.PI * 2); ctx.fill();
      ctx.font = 'bold 12px JetBrains Mono';
      ctx.fillText(lbl, P.X(x) + 8, P.Y(y) - 8);
      ctx.restore();
    });
  }
  ['dx1', 'dy1', 'dx2', 'dy2'].forEach((id) => $('#' + id).addEventListener('input', drawDist));

  /* ================= 3) قانون جيوب التمام ================= */
  function drawCos() {
    const a = +$('#cA').value, b = +$('#cB').value, Cdeg = +$('#cC').value;
    $('#cAV').textContent = a; $('#cBV').textContent = b; $('#cCV').textContent = Cdeg;
    const Crad = (Cdeg * Math.PI) / 180;
    const c = Math.sqrt(Math.max(0, a * a + b * b - 2 * a * b * Math.cos(Crad)));
    const area = 0.5 * a * b * Math.sin(Crad);
    const Adeg = c > 0 ? (Math.acos(Math.max(-1, Math.min(1, (b * b + c * c - a * a) / (2 * b * c)))) * 180) / Math.PI : 0;
    const Bdeg = 180 - Cdeg - Adeg;

    $('#cosOut').innerHTML = `
      <div class="r-line"><span>الضلع المقابل c</span><b>${fmt(c, 3)} م</b></div>
      <div class="r-line"><span>الزاوية A ، الزاوية B</span><b>${fmt(Adeg, 1)}° ، ${fmt(Bdeg, 1)}°</b></div>
      <div class="r-line"><span>مساحة المثلث ½ab·sin(C)</span><b>${fmt(area, 2)} م²</b></div>`;

    const cv = $('#cosCanvas');
    const { ctx, w, h, visible } = fitCanvas(cv);
    if (!visible) return;

    // الرأس C عند الأصل، الضلع b على محور x الموجب، الضلع a بزاوية Cdeg
    const pC = [0, 0];
    const pA = [b, 0];
    const pB = [a * Math.cos(Crad), a * Math.sin(Crad)];
    const xs = [pC[0], pA[0], pB[0]], ys = [pC[1], pA[1], pB[1]];
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    const span = Math.max(maxX - minX, maxY - minY, 4);
    const scale = (Math.min(w, h) - 90) / span;
    const cx = w / 2 - ((minX + maxX) / 2) * scale;
    const cy = h / 2 + ((minY + maxY) / 2) * scale;
    const X = (x) => cx + x * scale, Y = (y) => cy - y * scale;

    ctx.save();
    ctx.fillStyle = 'rgba(0,229,255,0.14)';
    ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(X(pC[0]), Y(pC[1]));
    ctx.lineTo(X(pA[0]), Y(pA[1]));
    ctx.lineTo(X(pB[0]), Y(pB[1]));
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // تسميات الأضلاع
    ctx.fillStyle = '#ffe08a'; ctx.font = 'bold 13px JetBrains Mono';
    ctx.fillText(`b = ${b}m`, X((pC[0] + pA[0]) / 2) - 18, Y(0) + 20);
    ctx.fillText(`a = ${a}m`, X(pB[0] / 2) - 45, Y(pB[1] / 2) - 6);
    ctx.fillStyle = '#2ee59d';
    ctx.fillText(`c = ${fmt(c, 2)}m`, X((pA[0] + pB[0]) / 2) + 8, Y((pA[1] + pB[1]) / 2) - 8);
    ctx.fillStyle = '#fff';
    ctx.fillText(`C=${Cdeg}°`, X(0) - 8, Y(0) + 20);
    ctx.restore();
  }
  ['cA', 'cB', 'cC'].forEach((id) => $('#' + id).addEventListener('input', drawCos));

  /* ================= 4) ميل المنحدر ================= */
  function drawRamp() {
    const rise = +$('#rR').value, run = +$('#rL').value;
    $('#rRV').textContent = rise; $('#rLV').textContent = run;
    const slope = rise / run;
    const pct = slope * 100;
    const deg = (Math.atan(slope) * 180) / Math.PI;
    const len = Math.hypot(rise, run);
    const ratio = run / rise;
    const safe = ratio >= 12;

    $('#rampOut').innerHTML = `
      <div class="r-line"><span>النسبة (1 : x)</span><b>1 : ${fmt(ratio, 1)}</b></div>
      <div class="r-line"><span>نسبة الميل المئوية</span><b>${fmt(pct, 1)}%</b></div>
      <div class="r-line"><span>زاوية الميل θ</span><b>${fmt(deg, 2)}°</b></div>
      <div class="r-line"><span>طول سطح المنحدر</span><b>${fmt(len, 2)} م</b></div>
      <div class="r-line"><span>معيار الكراسي المتحركة (≥ 1:12)</span><b style="color:${safe ? '#2ee59d' : '#ff8aa0'}">${safe ? 'مطابق ✔' : 'شديد الانحدار ⚠'}</b></div>`;

    const cv = $('#rampCanvas');
    const { ctx, w, h, visible } = fitCanvas(cv);
    if (!visible) return;
    const pad = 45;
    const scale = Math.min((w - pad * 2) / Math.max(run, 2), (h - pad * 2) / Math.max(rise, 1));
    const bx = pad, by = h - pad;
    const tx = bx + run * scale, ty = by - rise * scale;

    ctx.save();
    ctx.fillStyle = safe ? 'rgba(46,229,157,0.16)' : 'rgba(255,77,109,0.16)';
    ctx.strokeStyle = safe ? '#2ee59d' : '#ff8aa0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bx, by); ctx.lineTo(tx, by); ctx.lineTo(tx, ty); ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#ffe08a'; ctx.font = 'bold 12px JetBrains Mono';
    ctx.fillText(`الطول الأفقي = ${run}m`, (bx + tx) / 2 - 45, by + 20);
    ctx.fillText(`${rise}m`, tx + 6, (by + ty) / 2);
    ctx.fillStyle = '#00e5ff';
    ctx.fillText(`θ = ${fmt(deg, 1)}°`, bx + 20, by - 10);
    ctx.restore();
  }
  ['rR', 'rL'].forEach((id) => $('#' + id).addEventListener('input', drawRamp));

  function redrawAll() {
    drawHeight(); drawDist(); drawCos(); drawRamp();
  }
  document.addEventListener('mv:tab', () => requestAnimationFrame(redrawAll));
  addEventListener('resize', redrawAll);
  redrawAll();
})();
