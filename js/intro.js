/* ==========================================================================
   CINEMATIC ANIMATED OPENING SCREEN
   - Particle Field + Circuit Arcs on Dedicated Black Intro Canvas
   - Custom Glowing CS Monogram SVG Stroke Draw & Radar Scan
   - Decode Reveal for "C Shivakumar" & Neon Role Glow
   - Animated Progress Bar (0% -> 100%) + Smooth Transition to Homepage
   ========================================================================== */

(function () {
  'use strict';

  const introScreen = document.getElementById('intro-screen');
  const introCanvas = document.getElementById('intro-canvas');
  const skipBtn = document.getElementById('intro-skip-btn');
  const replayBtn = document.getElementById('replay-intro-btn');
  const footerReplayBtn = document.getElementById('footer-replay-btn');
  const introNameEl = document.getElementById('intro-name');
  const introRoleEl = document.getElementById('intro-role');
  const loaderBar = document.getElementById('intro-loader-bar');
  const loaderPercent = document.getElementById('intro-loader-percent');
  const loaderLog = document.getElementById('intro-loader-log');
  const pulseWave = document.getElementById('intro-pulse-wave');

  if (!introScreen || !introCanvas) return;

  const TARGET_NAME = 'C SHIVAKUMAR';
  const GLYPHS = '01ABCDEF#$_/*<>';
  const BOOT_LOGS = [
    'BOOTING NEURAL INTERFACE...',
    'SYNCHRONIZING CIRCUIT GRID...',
    'LOADING PYTHON & DSA MODULES...',
    'INITIALIZING EMBEDDED LAB...',
    'SYSTEM ONLINE • WELCOME'
  ];

  let particles = [];
  let ctx = introCanvas.getContext('2d');
  let w = 0, h = 0, raf = null;
  let introActive = false;
  let finishTimer = null;
  let decodeInterval = null;
  let progressInterval = null;
  let exitTimeout = null;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = window.innerWidth;
    h = window.innerHeight;
    introCanvas.width = Math.floor(w * dpr);
    introCanvas.height = Math.floor(h * dpr);
    introCanvas.style.width = w + 'px';
    introCanvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    particles = [];
    const count = w < 768 ? 48 : 95;
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        r: 1 + Math.random() * 2.2,
        alpha: 0.25 + Math.random() * 0.65,
        cyan: Math.random() > 0.3
      });
    }
  }

  function drawIntroFrame(ts) {
    if (!introActive) return;
    const t = ts * 0.001;
    ctx.clearRect(0, 0, w, h);

    // Subtle concentric energy rings pulsing outward
    const cx = w * 0.5;
    const cy = h * 0.46;
    for (let k = 0; k < 3; k++) {
      const r = ((t * 95 + k * 140) % 440) + 60;
      const alpha = Math.max(0, 0.14 * (1 - r / 500));
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(0, 240, 255, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Connected floating digital particles
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.cyan
        ? `rgba(0, 240, 255, ${p.alpha})`
        : `rgba(41, 121, 255, ${p.alpha})`;
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dist = Math.hypot(p.x - q.x, p.y - q.y);
        if (dist < 108) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(0, 240, 255, ${(0.12 * (1 - dist / 108)).toFixed(3)})`;
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }
    }

    raf = requestAnimationFrame(drawIntroFrame);
  }

  function decodeText(target, el, durationMs) {
    let frame = 0;
    const totalFrames = Math.max(20, Math.floor(durationMs / 32));
    clearInterval(decodeInterval);
    decodeInterval = setInterval(() => {
      frame++;
      const revealCount = Math.floor((frame / totalFrames) * target.length);
      let out = '';
      for (let i = 0; i < target.length; i++) {
        if (target[i] === ' ') {
          out += ' ';
        } else if (i < revealCount) {
          out += target[i];
        } else {
          out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
      }
      el.textContent = out;
      if (frame >= totalFrames) {
        clearInterval(decodeInterval);
        el.textContent = target;
      }
    }, 32);
  }

  function clearTimers() {
    clearTimeout(finishTimer);
    clearTimeout(exitTimeout);
    clearInterval(decodeInterval);
    clearInterval(progressInterval);
    if (raf) cancelAnimationFrame(raf);
    raf = null;
  }

  function exitIntro() {
    if (!introActive) return;
    introActive = false;
    clearTimers();

    introScreen.classList.add('intro-exit');
    document.body.classList.remove('intro-locked');

    if (typeof window.triggerHeroEntrance === 'function') {
      setTimeout(() => window.triggerHeroEntrance(), 220);
    }

    exitTimeout = setTimeout(() => {
      introScreen.classList.add('intro-hidden');
    }, 950);
  }

  function startIntro() {
    clearTimers();
    introActive = true;
    document.body.classList.add('intro-locked');
    introScreen.classList.remove('intro-hidden', 'intro-exit');
    window.scrollTo({ top: 0, behavior: 'auto' });

    // Reset visuals
    loaderBar.style.width = '0%';
    loaderPercent.textContent = '0%';
    loaderLog.textContent = BOOT_LOGS[0];
    introNameEl.textContent = '';
    introRoleEl.style.opacity = '0';

    resizeCanvas();
    raf = requestAnimationFrame(drawIntroFrame);

    // Animate CS Monogram SVG strokes with GSAP if available
    if (typeof gsap !== 'undefined') {
      const strokes = introScreen.querySelectorAll('.logo-draw');
      strokes.forEach((path) => {
        const len = path.getTotalLength ? path.getTotalLength() : 280;
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len, opacity: 1 });
        gsap.to(path, {
          strokeDashoffset: 0,
          duration: 1.55,
          ease: 'power3.inOut',
          delay: 0.15
        });
      });

      gsap.fromTo(
        '.intro-logo-stage',
        { scale: 0.72, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.9, ease: 'power3.out' }
      );

      if (pulseWave) {
        gsap.fromTo(
          pulseWave,
          { scale: 0.65, opacity: 0.85 },
          { scale: 2.3, opacity: 0, duration: 1.7, ease: 'power2.out', repeat: 1, delay: 0.4 }
        );
      }

      gsap.fromTo(
        introRoleEl,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.75, ease: 'power2.out', delay: 1.45 }
      );
    } else {
      introRoleEl.style.opacity = '1';
    }

    // Trigger futuristic text decode for C SHIVAKUMAR
    setTimeout(() => {
      if (introActive) decodeText(TARGET_NAME, introNameEl, 980);
    }, 520);

    // Smooth loading progress bar (0% -> 100% over ~3.4s)
    const startTime = performance.now();
    const totalDuration = 3400;
    progressInterval = setInterval(() => {
      const elapsed = performance.now() - startTime;
      const raw = Math.min(1, elapsed / totalDuration);
      // Slight cinematic ease
      const eased = 1 - Math.pow(1 - raw, 2.2);
      const pct = Math.min(100, Math.round(eased * 100));

      loaderBar.style.width = pct + '%';
      loaderPercent.textContent = pct + '%';

      const logIdx = Math.min(
        BOOT_LOGS.length - 1,
        Math.floor(raw * BOOT_LOGS.length)
      );
      loaderLog.textContent = BOOT_LOGS[logIdx];

      if (raw >= 1) {
        clearInterval(progressInterval);
        finishTimer = setTimeout(exitIntro, 420);
      }
    }, 40);
  }

  window.addEventListener('resize', () => {
    if (introActive) resizeCanvas();
  }, { passive: true });

  if (skipBtn) skipBtn.addEventListener('click', exitIntro);
  if (replayBtn) replayBtn.addEventListener('click', startIntro);
  if (footerReplayBtn) footerReplayBtn.addEventListener('click', startIntro);

  // Allow Escape key to skip intro smoothly
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && introActive) exitIntro();
  });

  // Launch intro on initial page load (respect reduced-motion with instant exit)
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    introScreen.classList.add('intro-hidden');
    document.body.classList.remove('intro-locked');
  } else {
    startIntro();
  }
})();
