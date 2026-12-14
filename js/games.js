/* =========================================================
   الألعاب والتحديات: تحدي السرعة، المربع السحري، خمّن العدد
   ========================================================= */
(function gamesLab() {
  const { $, $$ } = MV;
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (arr) => arr.sort(() => Math.random() - 0.5);

  /* ================= 1) تحدي السرعة الرياضي ================= */
  const CFG = {
    easy: { pts: 10, sec: 15 },
    medium: { pts: 20, sec: 20 },
    hard: { pts: 30, sec: 25 },
  };
  let level = 'easy', qIdx = 0, roundScore = 0, streak = 0, correctCount = 0;
  let timerId = null, tLeft = 0, curQ = null, answered = false;
  let best = parseInt(localStorage.getItem('mv_game_best') || '0', 10) || 0;
  $('#gBest').textContent = best;

  function makeNumericOpts(ans, spread = [1, 2, 3, -1, -2, -3, 4, -4]) {
    const s = new Set([ans]);
    while (s.size < 4) {
      const cand = ans + pick(spread);
      if (cand !== ans) s.add(cand);
    }
    return shuffle([...s]).map(String);
  }

  function genQuestion(lvl) {
    if (lvl === 'easy') {
      const t = rnd(0, 3);
      if (t === 0) {
        const a = rnd(12, 48), b = rnd(11, 39), ans = a + b;
        return { q: `ما ناتج <span class="math">${a} + ${b}</span> ؟`, opts: makeNumericOpts(ans, [1, -1, 2, -2, 10, -10]), ans: String(ans), exp: `${a} + ${b} = ${ans}` };
      }
      if (t === 1) {
        const a = rnd(6, 13), b = rnd(4, 12), ans = a * b;
        return { q: `ما ناتج <span class="math">${a} × ${b}</span> ؟`, opts: makeNumericOpts(ans, [a, -a, b, -b, 2, -2]), ans: String(ans), exp: `${a} × ${b} = ${ans}` };
      }
      if (t === 2) {
        const n = rnd(4, 15), sq = n * n;
        return { q: `ما قيمة <span class="math">√${sq}</span> ؟`, opts: makeNumericOpts(n), ans: String(n), exp: `${n}² = ${sq}` };
      }
      const x = rnd(2, 12), a = rnd(2, 6), b = rnd(3, 15), c = a * x + b;
      return { q: `إذا كان <span class="math">${a}x + ${b} = ${c}</span> ، فما قيمة <span class="math">x</span> ؟`, opts: makeNumericOpts(x), ans: String(x), exp: `${a}x = ${c - b} ⇐ x = ${x}` };
    }

    if (lvl === 'medium') {
      const t = rnd(0, 3);
      if (t === 0) {
        const b = pick([2, 3, 5]), e = rnd(2, b === 2 ? 6 : 4), val = b ** e;
        return { q: `ما قيمة <span class="math">log₍${b}₎(${val})</span> ؟`, opts: makeNumericOpts(e), ans: String(e), exp: `${b}^${e} = ${val}` };
      }
      if (t === 1) {
        const [a, b, c] = pick([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17]]);
        return { q: `مثلث قائم ضلعا القائمة فيه <span class="math">${a}</span> و <span class="math">${b}</span>. ما طول الوتر؟`, opts: makeNumericOpts(c), ans: String(c), exp: `√(${a}² + ${b}²) = √${a * a + b * b} = ${c}` };
      }
      if (t === 2) {
        const p = pick([10, 20, 25, 40, 50]), n = pick([80, 120, 200, 300]), ans = (p * n) / 100;
        return { q: `ما قيمة <span class="math">${p}%</span> من <span class="math">${n}</span> ؟`, opts: makeNumericOpts(ans, [5, -5, 10, -10, 15]), ans: String(ans), exp: `${p / 100} × ${n} = ${ans}` };
      }
      const r1 = rnd(1, 6), r2 = rnd(r1 + 1, 8), sum = r1 + r2, prod = r1 * r2;
      return { q: `ما مجموع جذري المعادلة <span class="math">x² − ${sum}x + ${prod} = 0</span> ؟`, opts: makeNumericOpts(sum), ans: String(sum), exp: `مجموع الجذرين = −b/a = ${sum}` };
    }

    // hard
    const t = rnd(0, 3);
    if (t === 0) {
      const a = rnd(2, 6), p = rnd(2, 4), x0 = rnd(1, 3), ans = a * p * x0 ** (p - 1);
      return { q: `إذا كانت <span class="math">f(x) = ${a}x^${p}</span> ، فما قيمة <span class="math">f'(${x0})</span> ؟`, opts: makeNumericOpts(ans, [2, -2, 4, -4, 6, -6]), ans: String(ans), exp: `f'(x) = ${a * p}x^${p - 1} ⇐ f'(${x0}) = ${ans}` };
    }
    if (t === 1) {
      const a = rnd(1, 5), b = rnd(1, 5), c = rnd(1, 5), d = rnd(1, 5);
      const det = a * d - b * c;
      return { q: `ما محدد المصفوفة <span class="math">[${a} ${b} ; ${c} ${d}]</span> ؟`, opts: makeNumericOpts(det), ans: String(det), exp: `(${a}×${d}) − (${b}×${c}) = ${det}` };
    }
    if (t === 2) {
      const a = rnd(2, 5), ans = 2 * a + 1;
      return { q: `ما قيمة النهاية <span class="math">lim(x→${a}) (x² − ${a * a}) / (x − ${a}) + 1</span> ؟`, opts: makeNumericOpts(ans), ans: String(ans), exp: `بعد الاختصار: (x + ${a}) + 1 = ${a} + ${a} + 1 = ${ans}` };
    }
    const n = rnd(4, 6), ans = (n * (n - 1)) / 2;
    return { q: `ما عدد طرق اختيار طالبين من بين <span class="math">${n}</span> طلاب <span class="math">C(${n},2)</span> ؟`, opts: makeNumericOpts(ans), ans: String(ans), exp: `(${n}×${n - 1}) ÷ 2 = ${ans}` };
  }

  function setLevelLock(locked) {
    $$('#levels .level').forEach((b) => { b.disabled = locked; });
  }

  function startRound() {
    qIdx = 0; roundScore = 0; streak = 0; correctCount = 0;
    $('#gScore').textContent = 0;
    $('#gStreak').textContent = '0 🔥';
    $('#gameIntro').classList.add('hidden');
    $('#gameEnd').classList.add('hidden');
    $('#gamePlay').classList.remove('hidden');
    setLevelLock(true);
    nextQuestion();
  }

  function nextQuestion() {
    if (qIdx >= 10) return endRound();
    qIdx++;
    answered = false;
    $('#gQnum').textContent = `${qIdx}/10`;
    $('#gFeedback').textContent = '';
    $('#gFeedback').className = 'g-feedback';
    $('#gNext').classList.add('hidden');

    curQ = genQuestion(level);
    $('#gQuestion').innerHTML = curQ.q;
    $('#gOptions').innerHTML = curQ.opts.map((o) => `<button class="opt math" data-v="${o}">${o}</button>`).join('');

    const totalSec = CFG[level].sec;
    tLeft = totalSec;
    const bar = $('#gTimerBar');
    bar.style.width = '100%';
    bar.classList.remove('low');
    clearInterval(timerId);
    const t0 = performance.now();
    timerId = setInterval(() => {
      const elapsed = (performance.now() - t0) / 1000;
      tLeft = Math.max(0, totalSec - elapsed);
      const pct = (tLeft / totalSec) * 100;
      bar.style.width = pct + '%';
      if (pct < 30) bar.classList.add('low');
      if (tLeft <= 0) {
        clearInterval(timerId);
        handleAnswer(null);
      }
    }, 80);
  }

  function handleAnswer(btn) {
    if (answered) return;
    answered = true;
    clearInterval(timerId);
    const stage = $('#gameStage');
    const btns = $$('#gOptions .opt');
    btns.forEach((b) => {
      b.disabled = true;
      if (b.dataset.v === curQ.ans) b.classList.add('correct');
    });

    const ok = btn && btn.dataset.v === curQ.ans;
    if (ok) {
      correctCount++;
      streak++;
      const speedBonus = tLeft >= CFG[level].sec / 2 ? 5 : 0;
      const gained = CFG[level].pts + speedBonus;
      roundScore += gained;
      $('#gScore').textContent = roundScore;
      $('#gStreak').textContent = `${streak} 🔥`;
      MV.addScore(gained, btn);
      MV.sfx('ok');
      stage.classList.add('flash-ok');
      setTimeout(() => stage.classList.remove('flash-ok'), 450);
      $('#gFeedback').className = 'g-feedback ok';
      $('#gFeedback').innerHTML = `إجابة صحيحة! +${gained} نقطة${speedBonus ? ' (تشمل +5 سرعة ⚡)' : ''}<span class="exp">${curQ.exp}</span>`;
    } else {
      streak = 0;
      $('#gStreak').textContent = '0 🔥';
      if (btn) btn.classList.add('wrong');
      MV.sfx('bad');
      stage.classList.add('shake', 'flash-bad');
      setTimeout(() => stage.classList.remove('shake', 'flash-bad'), 450);
      $('#gFeedback').className = 'g-feedback bad';
      $('#gFeedback').innerHTML = `${btn ? 'إجابة خاطئة!' : 'انتهى الوقت!'} الإجابة الصحيحة: ${curQ.ans}<span class="exp">${curQ.exp}</span>`;
    }
    $('#gNext').textContent = qIdx === 10 ? 'عرض النتيجة 🏁' : 'السؤال التالي ←';
    $('#gNext').classList.remove('hidden');
  }

  function endRound() {
    setLevelLock(false);
    $('#gamePlay').classList.add('hidden');
    const end = $('#gameEnd');
    end.classList.remove('hidden');
    if (roundScore > best) {
      best = roundScore;
      localStorage.setItem('mv_game_best', best);
      $('#gBest').textContent = best;
    }
    const stars = correctCount >= 9 ? '⭐⭐⭐' : correctCount >= 6 ? '⭐⭐' : correctCount >= 3 ? '⭐' : '💫';
    if (correctCount >= 7) { MV.sfx('win'); MV.burstAt(end, 80); }
    end.innerHTML = `
      <div class="stars">${stars}</div>
      <h3>انتهت الجولة!</h3>
      <p class="muted">أجبت بشكل صحيح عن <b>${correctCount} من 10</b> أسئلة، وجمعت <b class="c-gold">${roundScore}</b> نقطة.</p>
      <div class="btn-row" style="justify-content:center;margin-top:16px">
        <button class="btn btn-primary sm" id="gAgain">العب مرة أخرى 🔄</button>
      </div>`;
    $('#gAgain').addEventListener('click', startRound);
  }

  $('#levels').addEventListener('click', (e) => {
    const b = e.target.closest('.level');
    if (!b || b.disabled) return;
    $$('#levels .level').forEach((x) => x.classList.toggle('active', x === b));
    level = b.dataset.level;
    MV.sfx('click');
  });
  $('#gStart').addEventListener('click', startRound);
  $('#gNext').addEventListener('click', nextQuestion);
  $('#gOptions').addEventListener('click', (e) => {
    const b = e.target.closest('.opt');
    if (b && !b.disabled) handleAnswer(b);
  });

  /* ================= 2) لغز المربع السحري ================= */
  const MAGIC_SOL = [8, 1, 6, 3, 5, 7, 4, 9, 2];
  const magicBox = $('#magic');
  let magicSolved = false;

  function buildMagic() {
    magicSolved = false;
    magicBox.innerHTML = Array.from({ length: 9 }, (_, i) => {
      const pre = i === 4 ? 5 : '';
      return `<input type="number" min="1" max="9" data-i="${i}" value="${pre}" ${pre ? 'readonly class="locked"' : ''} />`;
    }).join('');
    $('#magicMsg').textContent = 'المركز = 5 مثبت لتسهيل البداية.';
  }
  $('#magicCheck').addEventListener('click', () => {
    const cells = $$('input', magicBox);
    const vals = cells.map((c) => +c.value);
    cells.forEach((c) => c.classList.remove('bad', 'good'));
    if (vals.some((v) => !Number.isInteger(v) || v < 1 || v > 9)) {
      $('#magicMsg').innerHTML = '<span style="color:var(--bad)">⚠️ املأ جميع الخانات بأعداد من 1 إلى 9.</span>';
      return;
    }
    if (new Set(vals).size !== 9) {
      $('#magicMsg').innerHTML = '<span style="color:var(--bad)">⚠️ يجب استخدام كل رقم من 1 إلى 9 مرة واحدة فقط.</span>';
      return;
    }
    const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    const bad = lines.filter(([a,b,c]) => vals[a] + vals[b] + vals[c] !== 15);
    if (bad.length) {
      bad.flat().forEach((idx) => cells[idx].classList.add('bad'));
      MV.sfx('bad');
      $('#magicMsg').innerHTML = `<span style="color:var(--bad)">✗ هناك ${bad.length} صف/عمود/قطر لا يساوي 15.</span>`;
    } else {
      cells.forEach((c) => c.classList.add('good'));
      MV.sfx('win'); MV.burstAt(magicBox, 60);
      if (!magicSolved) { MV.addScore(40, magicBox); magicSolved = true; }
      $('#magicMsg').innerHTML = '<span style="color:var(--ok)">✔ عبقري! كل المجاميع = 15 (+40 نقطة)</span>';
    }
  });
  $('#magicHint').addEventListener('click', () => {
    const cells = $$('input', magicBox);
    const empty = cells.filter((c) => !c.value);
    if (!empty.length) return;
    const target = empty[0];
    target.value = MAGIC_SOL[+target.dataset.i];
    MV.sfx('click');
  });
  $('#magicReset').addEventListener('click', buildMagic);
  buildMagic();

  /* ================= 3) لغز خمّن العدد ================= */
  let secret, gLow, gHigh, gTries, gDone;
  function newGuess() {
    secret = rnd(1, 100);
    gLow = 1; gHigh = 100; gTries = 0; gDone = false;
    $('#guessIn').value = '';
    $('#guessLow').textContent = 1;
    $('#guessHigh').textContent = 100;
    $('#guessBar').style.left = '0%';
    $('#guessBar').style.width = '100%';
    $('#guessMsg').textContent = 'ابدأ بالتخمين! (تلميح: ابدأ بـ 50)';
  }
  function tryGuess() {
    if (gDone) return;
    const v = Math.floor(+$('#guessIn').value);
    if (!v || v < 1 || v > 100) { MV.toast('أدخل عددًا بين 1 و 100'); return; }
    gTries++;
    if (v === secret) {
      gDone = true;
      const pts = gTries <= 7 ? 30 : 15;
      MV.sfx('win'); MV.burstAt($('#guessMsg'), 50);
      MV.addScore(pts, $('#guessMsg'));
      $('#guessMsg').innerHTML = `<span style="color:var(--ok)">🎉 أحسنت! العدد هو <b>${secret}</b> ووجدته في <b>${gTries}</b> محاولات (+${pts} نقطة)</span>`;
      return;
    }
    if (v < secret) {
      gLow = Math.max(gLow, v + 1);
      $('#guessMsg').innerHTML = `العدد المطلوب <b>أكبر</b> من ${v} ⬆️ (المحاولة ${gTries})`;
    } else {
      gHigh = Math.min(gHigh, v - 1);
      $('#guessMsg').innerHTML = `العدد المطلوب <b>أصغر</b> من ${v} ⬇️ (المحاولة ${gTries})`;
    }
    $('#guessLow').textContent = gLow;
    $('#guessHigh').textContent = gHigh;
    $('#guessBar').style.left = (gLow - 1) + '%';
    $('#guessBar').style.width = Math.max(2, gHigh - gLow + 1) + '%';
    MV.sfx('click');
  }
  $('#guessBtn').addEventListener('click', tryGuess);
  $('#guessIn').addEventListener('keydown', (e) => { if (e.key === 'Enter') tryGuess(); });
  $('#guessNew').addEventListener('click', newGuess);
  newGuess();
})();
