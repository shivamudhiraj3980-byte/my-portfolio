/* ==========================================================================
   PERSISTENT FULL-VIEWPORT ANIMATED ENVIRONMENT
   - Three.js Lightweight 3D Starfield, Nodes & Floating Wireframes
   - 2D Canvas Animated Circuit Traces, Data Pulses & Energy Waves
   - Mouse-following Spotlight & Parallax Depth
   ========================================================================== */

(function () {
  'use strict';

  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = () => window.innerWidth < 768;

  const pointer = {
    x: window.innerWidth * 0.5,
    y: window.innerHeight * 0.5,
    nx: 0,
    ny: 0,
    tx: 0,
    ty: 0
  };

  let scrollYProgress = 0;

  /* ---------------- Mouse-following Spotlight ---------------- */
  const spotlight = document.getElementById('cursor-spotlight');
  if (spotlight && !prefersReduced) {
    window.addEventListener('pointermove', (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = -(e.clientY / window.innerHeight) * 2 + 1;
      spotlight.classList.add('active');
      spotlight.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
    }, { passive: true });

    document.addEventListener('pointerleave', () => {
      spotlight.classList.remove('active');
    });
  }

  window.addEventListener('scroll', () => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollYProgress = window.scrollY / maxScroll;
  }, { passive: true });

  /* ---------------- 2D Canvas: Circuit Traces & Energy Waves ---------------- */
  const circuitCanvas = document.getElementById('circuit-bg');
  let circuitCtx = null;
  let cw = 0, ch = 0, dpr = 1;
  let circuits = [];
  let floatingDots = [];

  function buildCircuits() {
    circuits = [];
    const count = isMobile() ? 8 : 16;
    for (let i = 0; i < count; i++) {
      const fromLeft = i % 2 === 0;
      let x = fromLeft ? Math.random() * cw * 0.25 : cw * 0.75 + Math.random() * cw * 0.25;
      let y = Math.random() * ch;
      const pts = [{ x, y }];
      const segs = 4 + Math.floor(Math.random() * 4);
      const dir = fromLeft ? 1 : -1;
      for (let s = 0; s < segs; s++) {
        if (s % 2 === 0) {
          x += dir * (55 + Math.random() * 120);
        } else {
          y += (Math.random() > 0.5 ? 1 : -1) * (40 + Math.random() * 100);
        }
        pts.push({ x, y });
      }
      circuits.push({
        pts,
        progress: Math.random(),
        speed: 0.002 + Math.random() * 0.0032,
        hue: Math.random() > 0.35 ? 'rgba(0, 240, 255,' : 'rgba(41, 121, 255,'
      });
    }

    floatingDots = [];
    const dotCount = isMobile() ? 22 : 48;
    for (let i = 0; i < dotCount; i++) {
      floatingDots.push({
        x: Math.random() * cw,
        y: Math.random() * ch,
        vx: (Math.random() - 0.5) * 0.28,
        vy: -0.1 - Math.random() * 0.32,
        r: 1 + Math.random() * 2.1,
        alpha: 0.2 + Math.random() * 0.55,
        cyan: Math.random() > 0.3
      });
    }
  }

  function resizeCircuitCanvas() {
    if (!circuitCanvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    cw = window.innerWidth;
    ch = window.innerHeight;
    circuitCanvas.width = Math.floor(cw * dpr);
    circuitCanvas.height = Math.floor(ch * dpr);
    circuitCanvas.style.width = cw + 'px';
    circuitCanvas.style.height = ch + 'px';
    circuitCtx = circuitCanvas.getContext('2d');
    circuitCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildCircuits();
  }

  function getPointAlongPolyline(pts, t) {
    let total = 0;
    const lengths = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const len = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
      lengths.push(len);
      total += len;
    }
    let target = t * total;
    for (let i = 0; i < lengths.length; i++) {
      if (target <= lengths[i] || i === lengths.length - 1) {
        const localT = lengths[i] > 0 ? target / lengths[i] : 0;
        return {
          x: pts[i].x + (pts[i + 1].x - pts[i].x) * localT,
          y: pts[i].y + (pts[i + 1].y - pts[i].y) * localT
        };
      }
      target -= lengths[i];
    }
    return pts[0];
  }

  function drawCircuitAndWaves(timeSec) {
    if (!circuitCtx) return;
    circuitCtx.clearRect(0, 0, cw, ch);

    // Subtle energy waves flowing across screen
    const waves = [
      { amp: 24, freq: 0.0045, speed: 0.55, yBase: ch * 0.28, color: 'rgba(0, 240, 255, 0.065)' },
      { amp: 32, freq: 0.0036, speed: -0.4, yBase: ch * 0.62, color: 'rgba(41, 121, 255, 0.06)' },
      { amp: 18, freq: 0.006, speed: 0.72, yBase: ch * 0.84, color: 'rgba(0, 240, 255, 0.045)' }
    ];

    const scrollShift = scrollYProgress * 70;
    for (let w = 0; w < waves.length; w++) {
      const wave = waves[w];
      circuitCtx.beginPath();
      const step = isMobile() ? 22 : 14;
      for (let x = 0; x <= cw + step; x += step) {
        const y =
          wave.yBase -
          (w === 1 ? -scrollShift * 0.35 : scrollShift * 0.35) +
          Math.sin(x * wave.freq + timeSec * wave.speed) * wave.amp +
          Math.cos(x * wave.freq * 1.9 - timeSec * wave.speed * 0.65) * (wave.amp * 0.38);
        if (x === 0) circuitCtx.moveTo(x, y);
        else circuitCtx.lineTo(x, y);
      }
      circuitCtx.strokeStyle = wave.color;
      circuitCtx.lineWidth = 1.4;
      circuitCtx.stroke();
    }

    // Circuit PCB traces & moving neon data packets
    for (let i = 0; i < circuits.length; i++) {
      const c = circuits[i];
      circuitCtx.beginPath();
      circuitCtx.moveTo(c.pts[0].x, c.pts[0].y);
      for (let p = 1; p < c.pts.length; p++) {
        circuitCtx.lineTo(c.pts[p].x, c.pts[p].y);
      }
      circuitCtx.strokeStyle = c.hue + '0.11)';
      circuitCtx.lineWidth = 1.1;
      circuitCtx.stroke();

      // Terminal solder pads
      for (let p = 0; p < c.pts.length; p += c.pts.length - 1) {
        circuitCtx.beginPath();
        circuitCtx.arc(c.pts[p].x, c.pts[p].y, 2.6, 0, Math.PI * 2);
        circuitCtx.fillStyle = c.hue + '0.26)';
        circuitCtx.fill();
      }

      if (!prefersReduced) {
        c.progress = (c.progress + c.speed) % 1;
        const head = getPointAlongPolyline(c.pts, c.progress);
        const grad = circuitCtx.createRadialGradient(head.x, head.y, 0, head.x, head.y, 14);
        grad.addColorStop(0, c.hue + '0.92)');
        grad.addColorStop(0.45, c.hue + '0.28)');
        grad.addColorStop(1, c.hue + '0)');
        circuitCtx.beginPath();
        circuitCtx.arc(head.x, head.y, 14, 0, Math.PI * 2);
        circuitCtx.fillStyle = grad;
        circuitCtx.fill();
      }
    }

    // Floating digital dust / stars
    for (let i = 0; i < floatingDots.length; i++) {
      const d = floatingDots[i];
      if (!prefersReduced) {
        d.x += d.vx;
        d.y += d.vy;
        if (d.y < -10) {
          d.y = ch + 10;
          d.x = Math.random() * cw;
        }
        if (d.x < -10) d.x = cw + 10;
        if (d.x > cw + 10) d.x = -10;
      }
      const twinkle = 0.72 + Math.sin(timeSec * 2 + i) * 0.28;
      circuitCtx.beginPath();
      circuitCtx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      circuitCtx.fillStyle = d.cyan
        ? `rgba(0, 240, 255, ${(d.alpha * twinkle).toFixed(3)})`
        : `rgba(61, 155, 255, ${(d.alpha * twinkle).toFixed(3)})`;
      circuitCtx.fill();
    }
  }

  /* ---------------- Three.js Lightweight 3D Environment ---------------- */
  let renderer, scene, camera, starField, wireCore, wireRing, shardGroup;
  let threeReady = false;

  function initThree() {
    const canvas = document.getElementById('three-bg');
    if (!canvas || typeof THREE === 'undefined') return;

    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(window.innerWidth, window.innerHeight);

      scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x000308, 0.018);

      camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.1, 140);
      camera.position.z = 28;

      // 3D Starfield / Digital Particle Field
      const starCount = isMobile() ? 380 : 880;
      const positions = new Float32Array(starCount * 3);
      const colors = new Float32Array(starCount * 3);
      const cCyan = new THREE.Color(0x00f0ff);
      const cBlue = new THREE.Color(0x2979ff);
      const cWhite = new THREE.Color(0xd8f4ff);

      for (let i = 0; i < starCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 90;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 70;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 65 - 8;

        const pick = Math.random();
        const col = pick < 0.45 ? cCyan : pick < 0.8 ? cBlue : cWhite;
        colors[i * 3] = col.r;
        colors[i * 3 + 1] = col.g;
        colors[i * 3 + 2] = col.b;
      }

      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      starGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

      const starMat = new THREE.PointsMaterial({
        size: isMobile() ? 0.28 : 0.22,
        vertexColors: true,
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });

      starField = new THREE.Points(starGeo, starMat);
      scene.add(starField);

      // Subtle futuristic wireframe core floating on right side
      const icoGeo = new THREE.IcosahedronGeometry(7.6, 1);
      const icoMat = new THREE.MeshBasicMaterial({
        color: 0x00f0ff,
        wireframe: true,
        transparent: true,
        opacity: 0.085
      });
      wireCore = new THREE.Mesh(icoGeo, icoMat);
      wireCore.position.set(isMobile() ? 0 : 12, 2, -12);
      scene.add(wireCore);

      // Orbital ring around wireframe core
      const torusGeo = new THREE.TorusGeometry(11.2, 0.055, 8, 96);
      const torusMat = new THREE.MeshBasicMaterial({
        color: 0x2979ff,
        transparent: true,
        opacity: 0.22
      });
      wireRing = new THREE.Mesh(torusGeo, torusMat);
      wireRing.position.copy(wireCore.position);
      wireRing.rotation.x = Math.PI * 0.36;
      scene.add(wireRing);

      // Floating geometric micro-shards (embedded chip aesthetic)
      shardGroup = new THREE.Group();
      const shardGeo = new THREE.OctahedronGeometry(0.42, 0);
      const shardMat = new THREE.MeshBasicMaterial({
        color: 0x00f0ff,
        wireframe: true,
        transparent: true,
        opacity: 0.28
      });
      const shardCount = isMobile() ? 8 : 16;
      for (let i = 0; i < shardCount; i++) {
        const mesh = new THREE.Mesh(shardGeo, shardMat);
        mesh.position.set(
          (Math.random() - 0.5) * 44,
          (Math.random() - 0.5) * 32,
          (Math.random() - 0.5) * 26 - 8
        );
        mesh.scale.setScalar(0.6 + Math.random() * 1.4);
        mesh.userData = {
          rx: (Math.random() - 0.5) * 0.01,
          ry: (Math.random() - 0.5) * 0.012,
          baseY: mesh.position.y,
          phase: Math.random() * Math.PI * 2
        };
        shardGroup.add(mesh);
      }
      scene.add(shardGroup);

      threeReady = true;
    } catch (err) {
      threeReady = false;
    }
  }

  function resizeAll() {
    resizeCircuitCanvas();
    if (threeReady && renderer && camera) {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      if (wireCore && wireRing) {
        wireCore.position.x = isMobile() ? 0 : 12;
        wireRing.position.x = wireCore.position.x;
      }
    }
  }

  /* ---------------- Main Optimized Render Loop ---------------- */
  let rafId = null;
  let tabHidden = false;

  document.addEventListener('visibilitychange', () => {
    tabHidden = document.hidden;
    if (!tabHidden && !rafId) {
      rafId = requestAnimationFrame(animate);
    }
  });

  function animate(now) {
    if (tabHidden) {
      rafId = null;
      return;
    }
    const t = now * 0.001;

    // Smooth pointer interpolation
    pointer.nx += (pointer.tx - pointer.nx) * 0.05;
    pointer.ny += (pointer.ty - pointer.ny) * 0.05;

    drawCircuitAndWaves(t);

    if (threeReady) {
      if (!prefersReduced) {
        starField.rotation.y = t * 0.018 + pointer.nx * 0.06;
        starField.rotation.x = pointer.ny * 0.04 + scrollYProgress * 0.25;

        wireCore.rotation.y = t * 0.1;
        wireCore.rotation.x = t * 0.06 + scrollYProgress * 1.1;
        wireRing.rotation.z = -t * 0.14;
        wireRing.rotation.y = pointer.nx * 0.2;

        shardGroup.children.forEach((m) => {
          m.rotation.x += m.userData.rx;
          m.rotation.y += m.userData.ry;
          m.position.y = m.userData.baseY + Math.sin(t * 0.7 + m.userData.phase) * 0.85;
        });

        camera.position.x += (pointer.nx * 2.2 - camera.position.x) * 0.04;
        camera.position.y += (pointer.ny * 1.4 - scrollYProgress * 3.5 - camera.position.y) * 0.04;
        camera.lookAt(0, -scrollYProgress * 2.5, -10);
      }
      renderer.render(scene, camera);
    }

    rafId = requestAnimationFrame(animate);
  }

  resizeCircuitCanvas();
  initThree();
  window.addEventListener('resize', resizeAll, { passive: true });
  rafId = requestAnimationFrame(animate);
})();
