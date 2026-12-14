/* =========================================================
   التشفير والأمن الرقمي: فحص الأولية، الغربال، قيصر، RSA المصغر
   ========================================================= */
(function cryptoLab() {
  const { $, $$ } = MV;

  /* ================= 1) فاحص الأعداد الأولية والتحليل ================= */
  function isPrime(n) {
    if (n < 2) return false;
    if (n === 2 || n === 3) return true;
    if (n % 2 === 0 || n % 3 === 0) return false;
    for (let i = 5; i * i <= n; i += 6) {
      if (n % i === 0 || n % (i + 2) === 0) return false;
    }
    return true;
  }

  function factorize(n) {
    const map = new Map();
    let rem = n;
    for (let d = 2; d * d <= rem; d += d === 2 ? 1 : 2) {
      while (rem % d === 0) {
        map.set(d, (map.get(d) || 0) + 1);
        rem = Math.floor(rem / d);
      }
    }
    if (rem > 1) map.set(rem, (map.get(rem) || 0) + 1);
    return map;
  }

  function checkPrime() {
    const n = Math.floor(+$('#primeIn').value);
    const out = $('#primeOut');
    if (!Number.isFinite(n) || n < 2 || n > 9999999999) {
      out.innerHTML = '<div class="verdict no">⚠️ أدخل عددًا صحيحًا بين 2 و 9,999,999,999</div>';
      return;
    }
    const prime = isPrime(n);
    const factors = factorize(n);
    const fStr = [...factors.entries()].map(([p, e]) => (e > 1 ? `${p}^${e}` : `${p}`)).join(' × ');
    const divs = [...factors.values()].reduce((acc, e) => acc * (e + 1), 1);

    out.innerHTML = `
      <div class="verdict ${prime ? 'yes' : 'no'}">${prime ? `✔ العدد ${n.toLocaleString('en-US')} عدد أولي` : `✖ العدد ${n.toLocaleString('en-US')} عدد مؤلف (غير أولي)`}</div>
      <div class="factor-tree">${n} = ${fStr}</div>
      <div class="r-line"><span>عدد القواسم الموجبة</span><b>${divs}</b></div>
      <div class="r-line"><span>أصغر عامل أولي</span><b>${[...factors.keys()][0]}</b></div>
      <div class="r-line"><span>حد الفحص √n</span><b>${Math.floor(Math.sqrt(n))}</b></div>`;
  }
  $('#primeBtn').addEventListener('click', checkPrime);
  $('#primeIn').addEventListener('keydown', (e) => { if (e.key === 'Enter') checkPrime(); });
  $$('[data-p]').forEach((b) => b.addEventListener('click', () => { $('#primeIn').value = b.dataset.p; checkPrime(); }));
  checkPrime();

  /* ================= 2) غربال إراتوستينس ================= */
  const grid = $('#sieveGrid');
  let sieveTimer = null;

  function buildSieve() {
    clearInterval(sieveTimer);
    sieveTimer = null;
    $('#sieveStatus').textContent = 'جاهز للتشغيل';
    grid.innerHTML = Array.from({ length: 100 }, (_, i) => {
      const n = i + 1;
      return `<div class="sieve-cell ${n === 1 ? 'one' : ''}" data-n="${n}">${n}</div>`;
    }).join('');
  }

  function runSieve() {
    buildSieve();
    const cells = $$('.sieve-cell', grid);
    const state = new Array(101).fill(0); // 0: unknown, 1: prime, -1: crossed
    state[1] = -1;
    let p = 2;
    const primes = [];

    const step = () => {
      while (p <= 10 && state[p] === -1) p++;
      if (p > 10) {
        clearInterval(sieveTimer);
        sieveTimer = null;
        for (let k = 2; k <= 100; k++) {
          if (state[k] !== -1) {
            state[k] = 1;
            cells[k - 1].classList.remove('current');
            cells[k - 1].classList.add('prime');
            if (!primes.includes(k)) primes.push(k);
          }
        }
        $('#sieveStatus').textContent = `انتهى! وُجد ${primes.length} عددًا أوليًا حتى 100.`;
        MV.sfx('ok');
        return;
      }

      cells.forEach((c) => c.classList.remove('current'));
      state[p] = 1;
      primes.push(p);
      cells[p - 1].classList.add('current', 'prime');
      let count = 0;
      for (let m = p * p; m <= 100; m += p) {
        if (state[m] !== -1) {
          state[m] = -1;
          cells[m - 1].classList.add('crossed');
          count++;
        }
      }
      $('#sieveStatus').textContent = `العدد الأولي ${p}: شُطب ${count} من مضاعفاته`;
      p++;
    };

    step();
    sieveTimer = setInterval(step, 950);
  }
  $('#sieveStart').addEventListener('click', runSieve);
  $('#sieveReset').addEventListener('click', buildSieve);
  buildSieve();

  /* ================= 3) تشفير قيصر ================= */
  const AR = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي';
  const EN = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const EN_L = EN.toLowerCase();

  function shiftText(txt, k) {
    let res = '';
    for (const ch of txt) {
      const ia = AR.indexOf(ch);
      if (ia !== -1) { res += AR[(ia + k + 280) % 28]; continue; }
      const ie = EN.indexOf(ch);
      if (ie !== -1) { res += EN[(ie + k + 260) % 26]; continue; }
      const iel = EN_L.indexOf(ch);
      if (iel !== -1) { res += EN_L[(iel + k + 260) % 26]; continue; }
      res += ch;
    }
    return res;
  }

  function renderAlphaMap(k) {
    const sample = AR.slice(0, 14);
    $('#alphaMap').innerHTML = [...sample].map((ch, idx) => `<div class="am"><span>${ch}</span><b>${AR[(idx + k) % 28]}</b></div>`).join('');
  }

  function doCaesar(dir) {
    const k = +$('#caesarK').value;
    $('#caesarKV').textContent = k;
    renderAlphaMap(k);
    const out = shiftText($('#caesarIn').value, dir * k);
    $('#caesarOut').textContent = out;
    $('#bruteOut').innerHTML = '';
  }

  $('#caesarK').addEventListener('input', () => doCaesar(1));
  $('#caesarEnc').addEventListener('click', () => { MV.sfx('click'); doCaesar(1); });
  $('#caesarDec').addEventListener('click', () => { MV.sfx('click'); doCaesar(-1); });
  $('#caesarBrute').addEventListener('click', () => {
    const txt = $('#caesarOut').textContent || $('#caesarIn').value;
    let html = '<div class="muted small">تجربة جميع المفاتيح الممكنة (1 إلى 27):</div>';
    for (let k = 1; k <= 27; k++) {
      html += `<div><span>k=${k}</span>${shiftText(txt, -k)}</div>`;
    }
    $('#bruteOut').innerHTML = html;
    MV.toast('تمت تجربة جميع المفاتيح! هذا يوضح ضعف قيصر أمام الحاسوب.');
  });
  doCaesar(1);

  /* ================= 4) RSA المصغر ================= */
  const gcd = (a, b) => (b === 0n ? a : gcd(b, a % b));
  function modInv(e, phi) {
    let [oldR, r] = [e, phi], [oldS, s] = [1n, 0n];
    while (r !== 0n) {
      const q = oldR / r;
      [oldR, r] = [r, oldR - q * r];
      [oldS, s] = [s, oldS - q * s];
    }
    if (oldR !== 1n) return null;
    return ((oldS % phi) + phi) % phi;
  }
  function modPow(base, exp, mod) {
    let res = 1n, b = ((base % mod) + mod) % mod, e = exp;
    while (e > 0n) {
      if (e & 1n) res = (res * b) % mod;
      b = (b * b) % mod;
      e >>= 1n;
    }
    return res;
  }

  function runRSA() {
    const p = +$('#rsaP').value, q = +$('#rsaQ').value;
    const e = +$('#rsaE').value, m = +$('#rsaM').value;
    const box = $('#rsaOut');
    const step = (n, t, b, cls = '') => `<div class="step ${cls}"><div class="step-n">${cls === 'final' ? '✓' : cls === 'error' ? '!' : n}</div><div class="step-body"><h5>${t}</h5>${b ? `<span class="math">${b}</span>` : ''}</div></div>`;

    if (!isPrime(p) || !isPrime(q) || p === q) {
      box.innerHTML = step(0, 'يجب أن يكون p و q عددين أوليين مختلفين (مثال: 61 و 53)', '', 'error');
      return;
    }
    const P = BigInt(p), Q = BigInt(q), E = BigInt(e), M = BigInt(m);
    const N = P * Q, phi = (P - 1n) * (Q - 1n);

    if (E <= 1n || E >= phi || gcd(E, phi) !== 1n) {
      box.innerHTML = step(0, `يجب أن يكون e أوليًا نسبيًا مع φ(n) = ${phi} وأصغر منه (جرب e = 17 أو 7)`, '', 'error');
      return;
    }
    if (M < 0n || M >= N) {
      box.innerHTML = step(0, `الرسالة m يجب أن تكون عددًا أصغر من n = ${N}`, '', 'error');
      return;
    }

    const d = modInv(E, phi);
    const c = modPow(M, E, N);
    const dec = modPow(c, d, N);

    box.innerHTML =
      step(1, 'حساب المعيار n ودالة أويلر φ(n)', `n = p×q = ${N} ، φ(n) = (p−1)(q−1) = ${phi}`) +
      step(2, 'إيجاد المفتاح الخاص d بحيث e·d ≡ 1 (mod φ(n))', `المفتاح العام: (e=${E}, n=${N}) | الخاص: (d=${d}, n=${N})`) +
      step(3, 'التشفير: c = mᵉ mod n', `c = ${M}^${E} mod ${N} = ${c}`) +
      step(4, 'فك التشفير: m = cᵈ mod n', `m = ${c}^${d} mod ${N} = ${dec}`, 'final');
  }
  $('#rsaBtn').addEventListener('click', () => { MV.sfx('click'); runRSA(); });
  runRSA();
})();
