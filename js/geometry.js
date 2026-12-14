/* =========================================================
   الهندسة ثلاثية الأبعاد: Three.js + حسابات الحجم والمساحة + Chart.js
   ========================================================= */
(function geometry3D() {
  const { $, $$, fmt } = MV;
  const vp = $('#geoViewport');
  if (!vp) return;

  const SHAPES = {
    cube: {
      name: 'المكعب',
      desc: 'مجسم منتظم له 6 أوجه مربعة متطابقة، و12 حرفًا، و8 رؤوس. كل زواياه قائمة.',
      dims: [{ k: 'a', label: 'طول الضلع a (سم)', min: 1, max: 10, step: 0.5, val: 4 }],
      calc: ({ a }) => {
        const V = a ** 3;
        const S = 6 * a * a;
        const diagFace = a * Math.SQRT2;
        const diagSpace = a * Math.sqrt(3);
        return {
          V, S,
          vf: `V = a³ = ${a}³`,
          sf: `S = 6a² = 6×${a}²`,
          extra: [
            ['مساحة الوجه الواحد (a²)', `${fmt(a * a, 2)} سم²`],
            ['قطر الوجه (a√2)', `${fmt(diagFace, 2)} سم`],
            ['القطر الفراغي (a√3)', `${fmt(diagSpace, 2)} سم`],
            ['مجموع أطوال الأحرف (12a)', `${fmt(12 * a, 2)} سم`],
          ],
          curve: (x) => ({ v: x ** 3, s: 6 * x * x }),
          curveLabel: 'طول الضلع a',
        };
      },
      build: ({ a }, mat, wireMat) => {
        const g = new THREE.BoxGeometry(a, a, a);
        const mesh = new THREE.Mesh(g, mat);
        const edges = new THREE.LineSegments(new THREE.EdgesGeometry(g), wireMat);
        mesh.add(edges);
        return mesh;
      },
    },
    sphere: {
      name: 'الكرة',
      desc: 'مجموعة النقاط في الفراغ التي تبعد مسافة ثابتة (نصف القطر r) عن المركز.',
      dims: [{ k: 'r', label: 'نصف القطر r (سم)', min: 1, max: 8, step: 0.5, val: 3.5 }],
      calc: ({ r }) => {
        const V = (4 / 3) * Math.PI * r ** 3;
        const S = 4 * Math.PI * r * r;
        const C = 2 * Math.PI * r;
        return {
          V, S,
          vf: `V = (4/3)πr³`,
          sf: `S = 4πr²`,
          extra: [
            ['القطر (2r)', `${fmt(2 * r, 2)} سم`],
            ['محيط الدائرة العظمى (2πr)', `${fmt(C, 2)} سم`],
            ['مساحة المقطع المركزي (πr²)', `${fmt(Math.PI * r * r, 2)} سم²`],
          ],
          curve: (x) => ({ v: (4 / 3) * Math.PI * x ** 3, s: 4 * Math.PI * x * x }),
          curveLabel: 'نصف القطر r',
        };
      },
      build: ({ r }, mat, wireMat) => {
        const g = new THREE.SphereGeometry(r, 32, 24);
        const mesh = new THREE.Mesh(g, mat);
        const wire = new THREE.Mesh(new THREE.SphereGeometry(r * 1.004, 16, 12), new THREE.MeshBasicMaterial({ color: 0x00e5ff, wireframe: true, transparent: true, opacity: 0.25 }));
        mesh.add(wire);
        return mesh;
      },
    },
    cylinder: {
      name: 'الأسطوانة',
      desc: 'مجسم له قاعدتان دائريتان متوازيتان ومتطابقتان، وسطح جانبي منحنٍ عمودي عليهما.',
      dims: [
        { k: 'r', label: 'نصف القطر r (سم)', min: 1, max: 7, step: 0.5, val: 2.5 },
        { k: 'h', label: 'الارتفاع h (سم)', min: 1, max: 10, step: 0.5, val: 6 },
      ],
      calc: ({ r, h }) => {
        const base = Math.PI * r * r;
        const lat = 2 * Math.PI * r * h;
        const V = base * h;
        const S = lat + 2 * base;
        return {
          V, S,
          vf: `V = πr²h`,
          sf: `S = 2πrh + 2πr²`,
          extra: [
            ['مساحة القاعدة (πr²)', `${fmt(base, 2)} سم²`],
            ['المساحة الجانبية (2πrh)', `${fmt(lat, 2)} سم²`],
            ['محيط القاعدة (2πr)', `${fmt(2 * Math.PI * r, 2)} سم`],
          ],
          curve: (x) => ({ v: Math.PI * x * x * h, s: 2 * Math.PI * x * h + 2 * Math.PI * x * x }),
          curveLabel: 'نصف القطر r (مع ثبات h)',
        };
      },
      build: ({ r, h }, mat, wireMat) => {
        const g = new THREE.CylinderGeometry(r, r, h, 36, 1);
        const mesh = new THREE.Mesh(g, mat);
        const edges = new THREE.LineSegments(new THREE.EdgesGeometry(g, 20), wireMat);
        mesh.add(edges);
        return mesh;
      },
    },
    cone: {
      name: 'المخروط',
      desc: 'مجسم قاعدته دائرة، ويتناقص مقطعه تدريجيًا إلى نقطة واحدة تُسمى الرأس. حجمه ثلث حجم الأسطوانة المساوية له في القاعدة والارتفاع.',
      dims: [
        { k: 'r', label: 'نصف القطر r (سم)', min: 1, max: 7, step: 0.5, val: 3 },
        { k: 'h', label: 'الارتفاع h (سم)', min: 1, max: 10, step: 0.5, val: 6 },
      ],
      calc: ({ r, h }) => {
        const l = Math.hypot(r, h);
        const base = Math.PI * r * r;
        const lat = Math.PI * r * l;
        const V = (1 / 3) * base * h;
        const S = lat + base;
        return {
          V, S,
          vf: `V = (1/3)πr²h`,
          sf: `S = πrl + πr²`,
          extra: [
            ['طول الراسم l = √(r²+h²)', `${fmt(l, 2)} سم`],
            ['المساحة الجانبية (πrl)', `${fmt(lat, 2)} سم²`],
            ['مساحة القاعدة (πr²)', `${fmt(base, 2)} سم²`],
          ],
          curve: (x) => ({ v: (1 / 3) * Math.PI * x * x * h, s: Math.PI * x * Math.hypot(x, h) + Math.PI * x * x }),
          curveLabel: 'نصف القطر r (مع ثبات h)',
        };
      },
      build: ({ r, h }, mat, wireMat) => {
        const g = new THREE.ConeGeometry(r, h, 36, 1);
        const mesh = new THREE.Mesh(g, mat);
        const edges = new THREE.LineSegments(new THREE.EdgesGeometry(g, 20), wireMat);
        mesh.add(edges);
        return mesh;
      },
    },
  };

  let curKey = 'cube';
  const state = {};
  let geoChart = null;

  // Three.js scene
  let renderer, scene, camera, holder, mat, wireMat;
  let rotX = 0.35, rotY = 0.6, zoom = 14, autoRot = true, wireOnly = false;
  let dragging = false, lx = 0, ly = 0;

  function initThree() {
    if (!window.THREE) return;
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    vp.insertBefore(renderer.domElement, vp.firstChild);

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 1.5, zoom);

    holder = new THREE.Group();
    scene.add(holder);

    const grid = new THREE.GridHelper(18, 18, 0x00e5ff, 0x1b3570);
    grid.position.y = -5.2;
    grid.material.transparent = true;
    grid.material.opacity = 0.35;
    scene.add(grid);

    scene.add(new THREE.AmbientLight(0x88aaff, 0.65));
    const l1 = new THREE.DirectionalLight(0x00e5ff, 1.2); l1.position.set(8, 10, 8); scene.add(l1);
    const l2 = new THREE.DirectionalLight(0xf5c451, 0.9); l2.position.set(-8, -4, 6); scene.add(l2);

    mat = new THREE.MeshStandardMaterial({
      color: 0x1646a8, metalness: 0.45, roughness: 0.25,
      emissive: 0x004466, emissiveIntensity: 0.35,
      transparent: true, opacity: 0.88,
    });
    wireMat = new THREE.LineBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.85 });

    const resize = () => {
      const w = vp.clientWidth, h = vp.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    new ResizeObserver(resize).observe(vp);
    resize();

    // Pointer drag rotation
    vp.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.viewport-tools')) return;
      dragging = true; lx = e.clientX; ly = e.clientY;
      vp.setPointerCapture(e.pointerId);
    });
    vp.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      rotY += (e.clientX - lx) * 0.01;
      rotX = Math.max(-1.4, Math.min(1.4, rotX + (e.clientY - ly) * 0.01));
      lx = e.clientX; ly = e.clientY;
    });
    vp.addEventListener('pointerup', () => { dragging = false; });
    vp.addEventListener('wheel', (e) => {
      e.preventDefault();
      zoom = Math.max(7, Math.min(26, zoom + e.deltaY * 0.01));
    }, { passive: false });

    let visible = true;
    new IntersectionObserver((en) => { visible = en[0].isIntersecting; }).observe(vp);

    (function loop() {
      requestAnimationFrame(loop);
      if (!visible || document.hidden) return;
      if (autoRot && !dragging) rotY += 0.008;
      holder.rotation.y = rotY;
      holder.rotation.x = rotX;
      camera.position.z += (zoom - camera.position.z) * 0.12;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    })();
  }

  function rebuildMesh() {
    if (!holder) return;
    while (holder.children.length) holder.remove(holder.children[0]);
    mat.wireframe = wireOnly;
    const mesh = SHAPES[curKey].build(state[curKey], mat, wireMat);
    holder.add(mesh);
  }

  function renderUI() {
    const cfg = SHAPES[curKey];
    $('#geoLabel').textContent = cfg.name;
    $('#geoTitle').textContent = cfg.name;
    $('#geoDesc').textContent = cfg.desc;

    state[curKey] = state[curKey] || {};
    cfg.dims.forEach((d) => {
      if (state[curKey][d.k] === undefined) state[curKey][d.k] = d.val;
    });

    $('#geoSliders').innerHTML = cfg.dims.map((d) => `
      <label class="field">${d.label}: <b id="gv_${d.k}">${state[curKey][d.k]}</b>
        <input type="range" data-gk="${d.k}" min="${d.min}" max="${d.max}" step="${d.step}" value="${state[curKey][d.k]}" />
      </label>`).join('');

    $$('#geoSliders input').forEach((inp) => inp.addEventListener('input', () => {
      state[curKey][inp.dataset.gk] = +inp.value;
      $(`#gv_${inp.dataset.gk}`).textContent = inp.value;
      updateResults();
      rebuildMesh();
    }));

    updateResults();
    rebuildMesh();
  }

  function updateResults() {
    const cfg = SHAPES[curKey];
    const res = cfg.calc(state[curKey]);
    const vEl = $('#geoV'), sEl = $('#geoS');
    vEl.textContent = fmt(res.V, 2) + ' سم³';
    sEl.textContent = fmt(res.S, 2) + ' سم²';
    $('#geoVf').textContent = res.vf;
    $('#geoSf').textContent = res.sf;
    vEl.classList.remove('flash'); sEl.classList.remove('flash');
    void vEl.offsetWidth;
    vEl.classList.add('flash'); sEl.classList.add('flash');

    $('#geoExtra').innerHTML = res.extra.map(([k, v]) => `<div class="r-line"><span>${k}</span><b>${v}</b></div>`).join('');
    updateChart(res);
  }

  function updateChart(res) {
    if (!window.Chart) return;
    const xs = [], vs = [], ss = [];
    for (let x = 1; x <= 10; x++) {
      xs.push(x);
      const pt = res.curve(x);
      vs.push(MV.round(pt.v, 2));
      ss.push(MV.round(pt.s, 2));
    }
    if (!geoChart) {
      geoChart = new Chart($('#geoChart'), {
        type: 'line',
        data: {
          labels: xs,
          datasets: [
            { label: 'الحجم V (سم³)', data: vs, borderColor: '#00e5ff', backgroundColor: 'rgba(0,229,255,.12)', borderWidth: 3, tension: 0.35, fill: true },
            { label: 'المساحة الكلية S (سم²)', data: ss, borderColor: '#f5c451', backgroundColor: 'rgba(245,196,81,.1)', borderWidth: 3, tension: 0.35, fill: true },
          ],
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          scales: {
            x: { title: { display: true, text: res.curveLabel } },
            y: { beginAtZero: true },
          },
        },
      });
    } else {
      geoChart.data.labels = xs;
      geoChart.data.datasets[0].data = vs;
      geoChart.data.datasets[1].data = ss;
      geoChart.options.scales.x.title.text = res.curveLabel;
      geoChart.update();
    }
  }

  $('#shapeTabs').addEventListener('click', (e) => {
    const b = e.target.closest('.shape-tab');
    if (!b) return;
    $$('#shapeTabs .shape-tab').forEach((x) => x.classList.toggle('active', x === b));
    curKey = b.dataset.shape;
    MV.sfx('click');
    renderUI();
  });

  $('#zoomIn').addEventListener('click', () => { zoom = Math.max(7, zoom - 2); });
  $('#zoomOut').addEventListener('click', () => { zoom = Math.min(26, zoom + 2); });
  $('#autoRotate').addEventListener('click', (e) => { autoRot = !autoRot; e.target.classList.toggle('on', autoRot); });
  $('#wireToggle').addEventListener('click', (e) => { wireOnly = !wireOnly; e.target.classList.toggle('on', wireOnly); rebuildMesh(); });
  $('#resetView').addEventListener('click', () => { rotX = 0.35; rotY = 0.6; zoom = 14; });
  $('#autoRotate').classList.add('on');

  initThree();
  renderUI();
})();
