/* =========================================================
   الاختبار النهائي (10 أسئلة) + قسم عن المشروع
   ========================================================= */
(function quizAndAbout() {
  const { $, $$ } = MV;

  /* ================= الاختبار النهائي ================= */
  const QUESTIONS = [
    {
      topic: 'التفاضل',
      q: 'إذا كانت الدالة <span class="math">f(x) = 3x⁴ − 2x² + 5</span> ، فما مشتقتها <span class="math">f\'(x)</span> ؟',
      opts: ['<span class="math">12x³ − 4x</span>', '<span class="math">12x⁴ − 4x</span>', '<span class="math">3x³ − 2x</span>', '<span class="math">12x³ − 4x + 5</span>'],
      ans: 0,
      exp: 'مشتقة xⁿ هي n·xⁿ⁻¹، ومشتقة الثابت 5 تساوي 0؛ إذن 12x³ − 4x.',
    },
    {
      topic: 'اللوغاريتمات',
      q: 'ما قيمة <span class="math">log₂(32) + log₁₀(100)</span> ؟',
      opts: ['6', '7', '8', '5'],
      ans: 1,
      exp: '2⁵ = 32 ⇐ log₂(32) = 5 ، و 10² = 100 ⇐ log₁₀(100) = 2؛ المجموع = 7.',
    },
    {
      topic: 'حساب المثلثات',
      q: 'في مثلث قائم الزاوية، إذا كانت <span class="math">sin θ = 3/5</span> و θ زاوية حادة، فما قيمة <span class="math">cos θ</span> ؟',
      opts: ['<span class="math">2/5</span>', '<span class="math">4/5</span>', '<span class="math">3/4</span>', '<span class="math">5/4</span>'],
      ans: 1,
      exp: 'من المتطابقة sin²θ + cos²θ = 1: cos²θ = 1 − 9/25 = 16/25 ⇐ cos θ = 4/5.',
    },
    {
      topic: 'المعادلات',
      q: 'ما عدد الحلول الحقيقية للمعادلة التربيعية <span class="math">x² − 6x + 9 = 0</span> ؟',
      opts: ['لا يوجد حل حقيقي', 'حل حقيقي واحد (مكرر)', 'حلان حقيقيان مختلفان', 'ثلاثة حلول'],
      ans: 1,
      exp: 'المميز Δ = (−6)² − 4(1)(9) = 36 − 36 = 0، لذا يوجد حل حقيقي واحد مكرر هو x = 3.',
    },
    {
      topic: 'النهايات',
      q: 'ما قيمة النهاية <span class="math">lim(x→2) (x² − 4) / (x − 2)</span> ؟',
      opts: ['0', '2', '4', 'غير موجودة'],
      ans: 2,
      exp: 'نحلل البسط (x − 2)(x + 2) ونختصر (x − 2)، ثم نعوض x = 2 لنحصل على 4.',
    },
    {
      topic: 'الهندسة الفراغية',
      q: 'إذا ضوعف نصف قطر كرة مرتين (أصبح <span class="math">2r</span>)، فكم مرة يتضاعف حجمها؟',
      opts: ['مرتين', '4 مرات', '6 مرات', '8 مرات'],
      ans: 3,
      exp: 'حجم الكرة V = (4/3)πr³ يتناسب طرديًا مع مكعب نصف القطر: 2³ = 8 مرات.',
    },
    {
      topic: 'المصفوفات',
      q: 'ما قيمة محدد المصفوفة <span class="math">[4  3 ; 2  5]</span> ؟',
      opts: ['14', '26', '−14', '6'],
      ans: 0,
      exp: 'المحدد = ad − bc = (4 × 5) − (3 × 2) = 20 − 6 = 14.',
    },
    {
      topic: 'المتجهات',
      q: 'إذا كان المتجه <span class="math">u = (3, −4)</span> ، فما طوله (مقداره) <span class="math">|u|</span> ؟',
      opts: ['1', '5', '7', '25'],
      ans: 1,
      exp: '|u| = √(3² + (−4)²) = √(9 + 16) = √25 = 5.',
    },
    {
      topic: 'الاحتمالات',
      q: 'صندوق يحتوي على 4 كرات زرقاء و6 كرات ذهبية. إذا سُحبت كرة عشوائيًا، فما احتمال أن تكون زرقاء؟',
      opts: ['<span class="math">0.4</span>', '<span class="math">0.6</span>', '<span class="math">0.25</span>', '<span class="math">0.5</span>'],
      ans: 0,
      exp: 'الاحتمال = عدد الكرات الزرقاء ÷ العدد الكلي = 4 ÷ 10 = 0.4.',
    },
    {
      topic: 'التكامل',
      q: 'ما قيمة التكامل المحدود <span class="math">∫₀² 3x² dx</span> ؟',
      opts: ['4', '6', '8', '12'],
      ans: 2,
      exp: 'الدالة الأصلية لـ 3x² هي x³. نعوض من 0 إلى 2: 2³ − 0³ = 8.',
    },
  ];

  const LETTERS = ['أ', 'ب', 'ج', 'د'];
  let cur = 0;
  let userAns = new Array(QUESTIONS.length).fill(null);

  function startQuiz() {
    cur = 0;
    userAns = new Array(QUESTIONS.length).fill(null);
    $('#quizStart').classList.add('hidden');
    $('#quizResult').classList.add('hidden');
    $('#quizBody').classList.remove('hidden');
    renderDots();
    renderQ();
  }

  function renderDots() {
    $('#quizDots').innerHTML = QUESTIONS.map((_, i) => `<button data-qi="${i}">${i + 1}</button>`).join('');
  }

  function updateProgress() {
    const answered = userAns.filter((x) => x !== null).length;
    $('#quizCount').textContent = `السؤال ${cur + 1} من ${QUESTIONS.length} (${QUESTIONS[cur].topic})`;
    $('#quizAnswered').textContent = `تمت الإجابة: ${answered}`;
    $('#quizBar').style.width = ((answered / QUESTIONS.length) * 100) + '%';
    $$('#quizDots button').forEach((b, i) => {
      b.classList.toggle('cur', i === cur);
      b.classList.toggle('done', userAns[i] !== null);
    });
    $('#quizPrev').disabled = cur === 0;
    $('#quizNext').disabled = cur === QUESTIONS.length - 1;
  }

  function renderQ() {
    const q = QUESTIONS[cur];
    $('#quizQ').innerHTML = `${cur + 1}. ${q.q}`;
    $('#quizOpts').innerHTML = q.opts.map((o, i) => `
      <button class="opt ${userAns[cur] === i ? 'selected' : ''}" data-oi="${i}">
        <span class="letter">${LETTERS[i]}</span>
        <span>${o}</span>
      </button>`).join('');
    updateProgress();
  }

  function submitQuiz() {
    const unanswered = userAns.filter((x) => x === null).length;
    if (unanswered > 0 && !confirm(`تبقى ${unanswered} أسئلة لم تُجب عنها. هل تريد إنهاء الاختبار الآن؟`)) return;

    let score = 0;
    QUESTIONS.forEach((q, i) => { if (userAns[i] === q.ans) score++; });
    const pct = Math.round((score / QUESTIONS.length) * 100);

    let title, msg;
    if (pct >= 90) {
      title = 'أداء استثنائي! 🌟';
      msg = 'ممتاز جدًا! إتقانك للمفاهيم الرياضية يؤهلك بقوة لمسار الهندسة وعلوم الحاسب.';
      MV.sfx('win'); MV.confetti();
    } else if (pct >= 70) {
      title = 'أداء رائع! 👏';
      msg = 'نتيجة مميزة! لديك أساس رياضي متين، وراجع الأسئلة القليلة الفائتة لتصل إلى القمة.';
      MV.sfx('ok');
    } else if (pct >= 50) {
      title = 'بداية جيدة! 💪';
      msg = 'أحسنت المحاولة! جرّب المختبر الرياضي والأمثلة المحلولة ثم أعد الاختبار لرفع درجتك.';
    } else {
      title = 'لا تستسلم، الفرصة أمامك! 🚀';
      msg = 'استكشف أقسام المنصة وجرّب الأنشطة التفاعلية، ثم عد للاختبار وستلاحظ الفرق.';
    }

    MV.addScore(score * 10, $('#quizPanel'));

    const resEl = $('#quizResult');
    $('#quizBody').classList.add('hidden');
    resEl.classList.remove('hidden');

    const circ = 2 * Math.PI * 80; // ~502.65
    const offset = circ * (1 - pct / 100);

    resEl.innerHTML = `
      <div class="result-ring">
        <svg viewBox="0 0 180 180">
          <defs>
            <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#f5c451" />
              <stop offset="100%" stop-color="#00e5ff" />
            </linearGradient>
          </defs>
          <circle cx="90" cy="90" r="80" />
          <circle class="fg" id="quizRingFg" cx="90" cy="90" r="80" />
        </svg>
        <div class="rr-text"><div><b>${score}/${QUESTIONS.length}</b><span class="muted">${pct}%</span></div></div>
      </div>
      <h3>${title}</h3>
      <p class="quiz-msg">${msg}</p>
      <p class="small c-gold">حصلت على +${score * 10} نقطة في رصيد المنصة!</p>
      <div class="btn-row" style="justify-content:center;margin-top:14px">
        <button class="btn btn-primary sm" id="quizRetry">إعادة الاختبار 🔄</button>
      </div>
      <div class="review">
        ${QUESTIONS.map((q, i) => {
          const ok = userAns[i] === q.ans;
          const ua = userAns[i] !== null ? q.opts[userAns[i]] : 'لم تُجب';
          return `<div class="review-item ${ok ? '' : 'wrong'}">
            <div class="rq">${i + 1}. ${q.q}</div>
            <div class="ra">${ok ? `<span class="ok">✔ إجابتك صحيحة: ${ua}</span>` : `<span class="bad">✗ إجابتك: ${ua}</span> — <span class="ok">الصحيحة: ${q.opts[q.ans]}</span>`}</div>
            <div class="rx">💡 ${q.exp}</div>
          </div>`;
        }).join('')}
      </div>`;

    requestAnimationFrame(() => {
      const fg = $('#quizRingFg');
      if (fg) fg.style.strokeDashoffset = offset;
    });
    $('#quizRetry').addEventListener('click', startQuiz);
  }

  $('#quizBegin').addEventListener('click', startQuiz);
  $('#quizOpts').addEventListener('click', (e) => {
    const b = e.target.closest('.opt');
    if (!b) return;
    userAns[cur] = +b.dataset.oi;
    MV.sfx('click');
    renderQ();
  });
  $('#quizDots').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-qi]');
    if (!b) return;
    cur = +b.dataset.qi;
    renderQ();
  });
  $('#quizPrev').addEventListener('click', () => { if (cur > 0) { cur--; renderQ(); } });
  $('#quizNext').addEventListener('click', () => { if (cur < QUESTIONS.length - 1) { cur++; renderQ(); } });
  $('#quizSubmit').addEventListener('click', submitQuiz);

})();
