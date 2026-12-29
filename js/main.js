/* ==========================================================================
   C SHIVAKUMAR — PORTFOLIO INTERACTIONS & ANIMATIONS
   - GSAP ScrollTrigger Reveals & Hero Entrance
   - Interactive Glass Card Glow & Subtle 3D Tilt
   - Skill Progress Bars & Interactive Code Console
   - Learning Journey Scroll-Synced Timeline
   - Project Filtering & Specification Modal
   - Embedded Systems Lab: Clickable MCU Schematic & Live Simulated Waveforms
   - Contact Form Transmission Animation & Copy-to-Clipboard
   ========================================================================== */

(function () {
  'use strict';

  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- Helper: Toast Notification ---------------- */
  const toastEl = document.getElementById('cyber-toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  /* ---------------- Hero Entrance Hook (called after Intro exits) ---------------- */
  let heroRevealed = false;
  window.triggerHeroEntrance = function () {
    if (heroRevealed) return;
    heroRevealed = true;
    if (typeof gsap !== 'undefined' && !prefersReduced) {
      gsap.from('.hero-anim', {
        y: 34,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform'
      });
      gsap.from('.holo-stage', {
        scale: 0.9,
        opacity: 0,
        duration: 1.0,
        delay: 0.2,
        ease: 'power3.out',
        clearProps: 'transform'
      });
    }
  };

  // Fallback if intro was skipped instantly or reduced-motion active
  setTimeout(() => {
    const intro = document.getElementById('intro-screen');
    if (intro && intro.classList.contains('intro-hidden')) {
      window.triggerHeroEntrance();
    }
  }, 450);

  /* ---------------- Role Typewriter Subtitle ---------------- */
  const roleRotator = document.getElementById('hero-role-rotator');
  if (roleRotator) {
    const roles = [
      'Embedded Systems Learner',
      'First-Year B.Tech Student @ MRDU',
      'Python & Logic Explorer',
      'Data Structures Enthusiast',
      'Hardware-Software Builder'
    ];
    let rIdx = 0;
    let charIdx = roles[0].length;
    let deleting = false;

    function tickRole() {
      if (prefersReduced) {
        roleRotator.textContent = roles[0];
        return;
      }
      const word = roles[rIdx];
      if (!deleting) {
        charIdx++;
        roleRotator.textContent = word.slice(0, charIdx);
        if (charIdx >= word.length) {
          deleting = true;
          setTimeout(tickRole, 1900);
          return;
        }
        setTimeout(tickRole, 58);
      } else {
        charIdx--;
        roleRotator.textContent = word.slice(0, charIdx);
        if (charIdx <= 0) {
          deleting = false;
          rIdx = (rIdx + 1) % roles.length;
          setTimeout(tickRole, 340);
          return;
        }
        setTimeout(tickRole, 32);
      }
    }
    setTimeout(() => {
      deleting = true;
      tickRole();
    }, 5200);
  }

  /* ---------------- Navbar Scroll, Scroll Progress & Scroll Spy ---------------- */
  const navbar = document.getElementById('cyber-nav');
  const progressBar = document.getElementById('scroll-progress');
  const backToTop = document.getElementById('back-to-top');
  const navLinks = Array.from(document.querySelectorAll('#mainNav .nav-link[href^="#"]'));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  function onScroll() {
    const y = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

    if (navbar) navbar.classList.toggle('scrolled', y > 36);
    if (progressBar) progressBar.style.width = ((y / maxScroll) * 100).toFixed(2) + '%';
    if (backToTop) backToTop.classList.toggle('show', y > 480);

    // Active nav link spy
    let currentId = sections[0] ? sections[0].id : '';
    const offset = y + 160;
    for (let i = 0; i < sections.length; i++) {
      if (sections[i].offsetTop <= offset) {
        currentId = sections[i].id;
      }
    }
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === '#' + currentId);
    });

    // Learning Journey glowing vertical progress line
    const timeline = document.getElementById('cyber-timeline');
    const tlLine = document.getElementById('timeline-progress-line');
    if (timeline && tlLine) {
      const rect = timeline.getBoundingClientRect();
      const viewMid = window.innerHeight * 0.62;
      const pct = Math.max(0, Math.min(1, (viewMid - rect.top) / rect.height));
      tlLine.style.height = (pct * 100).toFixed(1) + '%';

      timeline.querySelectorAll('.timeline-row').forEach((row) => {
        const rr = row.getBoundingClientRect();
        row.classList.toggle('is-active', rr.top < window.innerHeight * 0.72);
      });
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (backToTop) {
    backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  // Auto-close Bootstrap mobile nav on link click
  const navCollapse = document.getElementById('mainNav');
  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      if (navCollapse && navCollapse.classList.contains('show') && typeof bootstrap !== 'undefined') {
        const inst = bootstrap.Collapse.getInstance(navCollapse);
        if (inst) inst.hide();
      }
    });
  });

  /* ---------------- Interactive Card Radial Glow & Subtle 3D Tilt ---------------- */
  const canHover = window.matchMedia && window.matchMedia('(hover: hover)').matches;
  if (canHover) {
    document.querySelectorAll('.glass-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--mx', x + 'px');
        card.style.setProperty('--my', y + 'px');

        if (card.classList.contains('tilt-card') && !prefersReduced) {
          const rx = ((y / rect.height) - 0.5) * -5.5;
          const ry = ((x / rect.width) - 0.5) * 5.5;
          card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-3px)`;
        }
      });
      card.addEventListener('pointerleave', () => {
        if (card.classList.contains('tilt-card')) {
          card.style.transform = '';
        }
      });
    });
  }

  /* ---------------- GSAP ScrollTrigger Reveals ---------------- */
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined' && !prefersReduced) {
    gsap.registerPlugin(ScrollTrigger);

    document.querySelectorAll('.reveal-up').forEach((el) => {
      gsap.from(el, {
        y: 32,
        opacity: 0,
        duration: 0.78,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: el,
          start: 'top 86%',
          once: true
        }
      });
    });

    // Subtle parallax float on hero portrait stage
    gsap.to('.holo-stage', {
      y: -36,
      ease: 'none',
      scrollTrigger: {
        trigger: '#home',
        start: 'top top',
        end: 'bottom top',
        scrub: 0.6
      }
    });
  }

  /* ---------------- Animate Skill Progress Bars on View ---------------- */
  const skillBars = document.querySelectorAll('.skill-bar-fill[data-target]');
  if ('IntersectionObserver' in window) {
    const barObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const bar = entry.target;
          bar.style.width = bar.getAttribute('data-target') + '%';
          obs.unobserve(bar);
        }
      });
    }, { threshold: 0.25 });
    skillBars.forEach((b) => barObserver.observe(b));
  } else {
    skillBars.forEach((b) => { b.style.width = b.getAttribute('data-target') + '%'; });
  }

  /* ---------------- Interactive Mini Code Console (Skills Section) ---------------- */
  const snippets = {
    python: {
      code: `# Python Learning Practice: Smart Temp Alert Logic
def check_temperature(temp_c):
    if temp_c >= 35.0:
        return "STATUS: HIGH TEMP -> Cooling Fan ON"
    elif temp_c >= 28.0:
        return "STATUS: WARM -> Monitor Actively"
    return "STATUS: NORMAL -> System Idle"

readings = [26.4, 30.2, 36.8]
for r in readings:
    print(f"{r}°C  |  {check_temperature(r)}")`,
      output: `[SIMULATION OUTPUT — Python 3.x Concept]
26.4°C  |  STATUS: NORMAL -> System Idle
30.2°C  |  STATUS: WARM -> Monitor Actively
36.8°C  |  STATUS: HIGH TEMP -> Cooling Fan ON`
    },
    dsa: {
      code: `# Data Structures Practice: Simple LIFO Stack
sensor_stack = []
sensor_stack.append("LDR_READ: 412")
sensor_stack.append("TEMP_READ: 29.5C")
sensor_stack.append("DIST_READ: 18cm")

print("Top (Latest):", sensor_stack[-1])
removed = sensor_stack.pop()
print("Popped:", removed)
print("Remaining Stack:", sensor_stack)`,
      output: `[SIMULATION OUTPUT — Stack LIFO Demo]
Top (Latest): DIST_READ: 18cm
Popped: DIST_READ: 18cm
Remaining Stack: ['LDR_READ: 412', 'TEMP_READ: 29.5C']`
    },
    embedded: {
      code: `// Embedded Concept Pseudocode: LED Blink + Sensor Threshold
const int SENSOR_PIN = A0;
const int LED_PIN = 13;

void loop() {
  int value = analogRead(SENSOR_PIN); // 0..1023
  if (value > 512) {
    digitalWrite(LED_PIN, HIGH);      // Trigger indicator
  } else {
    digitalWrite(LED_PIN, LOW);
  }
  delay(200);                         // Poll every 200 ms
}`,
      output: `[SIMULATION OUTPUT — Virtual MCU Tick]
analogRead(A0) = 684  ->  value > 512 (TRUE)
digitalWrite(LED_PIN=13, HIGH)  // Indicator LED Active
Next polling cycle scheduled in 200ms...`
    }
  };

  const consoleCode = document.getElementById('console-code');
  const consoleOutput = document.getElementById('console-output');
  const runSnippetBtn = document.getElementById('run-snippet-btn');
  const consoleTabs = document.querySelectorAll('.console-tab[data-snippet]');
  let activeSnippet = 'python';

  consoleTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      activeSnippet = tab.getAttribute('data-snippet');
      consoleTabs.forEach((t) => t.classList.toggle('active', t === tab));
      if (consoleCode && snippets[activeSnippet]) {
        consoleCode.textContent = snippets[activeSnippet].code;
      }
      if (consoleOutput) {
        consoleOutput.textContent = '> Ready. Click "Run Demo" to simulate output.';
      }
    });
  });

  if (runSnippetBtn && consoleOutput) {
    runSnippetBtn.addEventListener('click', () => {
      consoleOutput.textContent = '> Executing virtual sandbox...';
      setTimeout(() => {
        consoleOutput.innerHTML = snippets[activeSnippet].output.replace(/\n/g, '<br>');
      }, 340);
    });
  }

  /* ---------------- Timeline Expand/Collapse Interaction ---------------- */
  document.querySelectorAll('.timeline-card').forEach((card) => {
    card.addEventListener('click', () => {
      card.classList.toggle('expanded');
      const icon = card.querySelector('.tl-expand-icon');
      if (icon) {
        icon.className = card.classList.contains('expanded')
          ? 'bi bi-dash-circle text-cyan tl-expand-icon'
          : 'bi bi-plus-circle text-cyan tl-expand-icon';
      }
    });
  });

  /* ---------------- Project Filter & Detail Modal ---------------- */
  const filterBtns = document.querySelectorAll('.filter-btn[data-filter]');
  const projectItems = document.querySelectorAll('.project-item[data-status]');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');
      filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      projectItems.forEach((item) => {
        const match = filter === 'all' || item.getAttribute('data-status') === filter;
        item.classList.toggle('is-hidden', !match);
        if (match && typeof gsap !== 'undefined' && !prefersReduced) {
          gsap.fromTo(item, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' });
        }
      });
    });
  });

  const projectData = {
    'cli-toolkit': {
      title: 'Python Logic & CLI Toolkit',
      status: 'Completed',
      statusClass: 'status-completed',
      summary: 'A foundational collection of beginner Python scripts created to strengthen core logic, conditionals, loops, functions, and clean user interaction in the terminal.',
      stack: ['Python 3', 'Control Flow', 'Functions', 'CLI'],
      highlights: [
        'Temperature converter, unit calculator, and number pattern generator utilities.',
        'Focused on breaking real problems into reusable functions with input validation.',
        'Documented step-by-step flowcharts to reinforce algorithmic thinking.'
      ]
    },
    'portfolio-site': {
      title: 'Futuristic Animated Portfolio',
      status: 'Completed',
      statusClass: 'status-completed',
      summary: 'This personal portfolio designed as a next-generation dark cyber-tech interface featuring a cinematic CS monogram intro, persistent Three.js + Canvas background, GSAP scroll choreography, and an interactive Embedded Systems Lab.',
      stack: ['HTML5', 'CSS3', 'JavaScript', 'Bootstrap 5', 'GSAP', 'Three.js'],
      highlights: [
        'Full-viewport animated circuit traces, energy waves, and 3D starfield parallax.',
        'Responsive glassmorphism cards with mouse-tracking radial lighting.',
        'Optimized DPR scaling and reduced-motion accessibility support.'
      ]
    },
    'dsa-notes': {
      title: 'DSA Practice & Problem Log',
      status: 'Ongoing',
      statusClass: 'status-ongoing',
      summary: 'An active study repository documenting core Data Structures and Algorithms learned during Year 1 B.Tech — translating concepts from theory into working Python programs.',
      stack: ['Python', 'Arrays & Lists', 'Stacks & Queues', 'Linked Lists', 'Sorting'],
      highlights: [
        'Implementing Stack and Queue operations from scratch using Python lists.',
        'Step-by-step practice with Linear Search, Binary Search, and Bubble/Insertion Sort.',
        'Building dry-run trace notes to understand time and space intuition.'
      ]
    },
    'sensor-lab': {
      title: 'LED & Sensor Prototyping Series',
      status: 'Ongoing',
      statusClass: 'status-ongoing',
      summary: 'Hands-on introductory experiments connecting basic electronic components, resistors, LEDs, switches, and simple sensors to learn digital and analog I/O behavior.',
      stack: ['Microcontrollers', 'Breadboard', 'Sensors', 'LEDs', 'Logic'],
      highlights: [
        'Understanding voltage, current limiting, pull-up/pull-down pins, and GPIO control.',
        'Mapping analog sensor values to visual indicator states and serial logs.',
        'Documenting pin diagrams and circuit safety basics for future hardware builds.'
      ]
    },
    'env-monitor': {
      title: 'Smart Environment Monitor',
      status: 'Upcoming',
      statusClass: 'status-upcoming',
      summary: 'Planned microcontroller project that reads live room temperature, humidity, and air-quality sensors, displaying status thresholds on a compact OLED screen with smart alerts.',
      stack: ['ESP32 / Arduino', 'DHT / Gas Sensor', 'OLED I2C', 'Embedded C / Python'],
      highlights: [
        'Will combine sensor interfacing, I2C display protocols, and threshold logic.',
        'Designed to log structured readings for simple Python visualization.',
        'Planned milestone once core microcontroller and protocol basics are complete.'
      ]
    },
    'desk-node': {
      title: 'Automated Desk Assistant Node',
      status: 'Upcoming',
      statusClass: 'status-upcoming',
      summary: 'A future smart-automation prototype using ambient light and proximity sensors to adjust desk lighting, remind about study breaks, and demonstrate hardware-software integration.',
      stack: ['Microcontroller', 'LDR & Ultrasonic', 'PWM Control', 'Automation'],
      highlights: [
        'Explores PWM dimming, non-blocking timing loops, and multi-sensor fusion.',
        'Aims to connect embedded hardware events to a lightweight desktop status panel.',
        'Stepping stone toward intelligent edge-driven electronic systems.'
      ]
    }
  };

  const modalEl = document.getElementById('projectModal');
  document.querySelectorAll('[data-project-modal]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const id = trigger.getAttribute('data-project-modal');
      const data = projectData[id];
      if (!data || !modalEl) return;

      document.getElementById('pm-title').textContent = data.title;
      const badge = document.getElementById('pm-status');
      badge.className = 'status-chip ' + data.statusClass;
      badge.innerHTML = `<span class="status-dot"></span>${data.status}`;
      document.getElementById('pm-summary').textContent = data.summary;

      document.getElementById('pm-stack').innerHTML = data.stack
        .map((s) => `<span class="tech-tag">${s}</span>`).join('');
      document.getElementById('pm-highlights').innerHTML = data.highlights
        .map((h) => `<li class="mb-2 d-flex gap-2"><i class="bi bi-chevron-right text-cyan mt-1"></i><span>${h}</span></li>`).join('');

      if (typeof bootstrap !== 'undefined') {
        bootstrap.Modal.getOrCreateInstance(modalEl).show();
      }
    });
  });

  /* ---------------- Embedded Systems Lab: Interactive MCU Explorer ---------------- */
  const mcuInfo = {
    cpu: {
      tag: 'SUBSYSTEM 01 • CORE',
      title: 'Microcontroller CPU Core',
      desc: 'The central brain executing stored firmware instructions sequentially — fetching, decoding, and running control logic, loops, and conditional checks directly on silicon.',
      learning: 'Mapping Python control-flow thinking to real-time embedded execution loops (setup/loop).',
      pins: 'Clock • ALU • Flash • SRAM'
    },
    gpio: {
      tag: 'SUBSYSTEM 02 • DIGITAL I/O',
      title: 'GPIO Pins (General Purpose I/O)',
      desc: 'Configurable pins that read HIGH/LOW signals from buttons or digital sensors, or drive LEDs, buzzers, and relays based on firmware decisions.',
      learning: 'Output pin states, digital input debouncing, and safe current-limiting resistor calculations.',
      pins: 'D0–D13 • Digital Read/Write'
    },
    adc: {
      tag: 'SUBSYSTEM 03 • ANALOG SENSING',
      title: 'ADC & Sensor Interface',
      desc: 'Analog-to-Digital Converters translate real-world continuous voltages (from light LDRs, temperature thermistors, or potentiometers) into discrete numbers software can analyze.',
      learning: 'Reading analog values (0–1023 / 0–4095), calibration thresholds, and noise smoothing.',
      pins: 'A0–A5 • 10/12-bit Sampling'
    },
    pwm: {
      tag: 'SUBSYSTEM 04 • ACTUATION',
      title: 'PWM & Actuator Drivers',
      desc: 'Pulse-Width Modulation rapidly switches output power to smoothly control LED brightness, servo angles, and DC motor speeds without wasting energy.',
      learning: 'Understanding duty cycle percentages, frequency control, and motor/LED driver logic.',
      pins: 'PWM ~3, ~5, ~6, ~9, ~10'
    },
    comms: {
      tag: 'SUBSYSTEM 05 • PROTOCOLS',
      title: 'UART / I2C / SPI Buses',
      desc: 'Standard serial communication highways that let microcontrollers exchange data with OLED displays, sensor modules, GPS chips, and computers.',
      learning: 'Exploring TX/RX serial debugging first, then multi-device I2C wiring concepts.',
      pins: 'TX/RX • SDA/SCL • MOSI/MISO'
    },
    power: {
      tag: 'SUBSYSTEM 06 • REGULATION',
      title: 'Power Rail & Protection',
      desc: 'Clean, regulated voltage (typically 3.3V or 5V) keeps microcontrollers stable and prevents damage to sensitive sensors and logic pins.',
      learning: 'Differentiating 3.3V vs 5V logic levels, grounding fundamentals, and power budgets.',
      pins: 'VIN • 5V • 3.3V • GND'
    }
  };

  const mcuNodes = document.querySelectorAll('.mcu-node[data-mcu]');
  const labTag = document.getElementById('lab-info-tag');
  const labTitle = document.getElementById('lab-info-title');
  const labDesc = document.getElementById('lab-info-desc');
  const labLearning = document.getElementById('lab-info-learning');
  const labPins = document.getElementById('lab-info-pins');

  function selectMcuNode(key) {
    const d = mcuInfo[key];
    if (!d) return;
    mcuNodes.forEach((n) => n.classList.toggle('active', n.getAttribute('data-mcu') === key));
    if (labTag) labTag.textContent = d.tag;
    if (labTitle) labTitle.textContent = d.title;
    if (labDesc) labDesc.textContent = d.desc;
    if (labLearning) labLearning.textContent = d.learning;
    if (labPins) labPins.textContent = d.pins;
  }

  mcuNodes.forEach((node) => {
    node.addEventListener('click', () => selectMcuNode(node.getAttribute('data-mcu')));
    node.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectMcuNode(node.getAttribute('data-mcu'));
      }
    });
  });

  /* ---------------- Embedded Lab: Simulated Sensor Waveform Canvas ---------------- */
  const teleCanvas = document.getElementById('telemetry-canvas');
  const valTemp = document.getElementById('tele-temp');
  const valLdr = document.getElementById('tele-ldr');
  const valDist = document.getElementById('tele-dist');
  let teleToggleBtn = document.getElementById('tele-toggle-btn');
  let teleRunning = true;

  if (teleToggleBtn) {
    teleToggleBtn.addEventListener('click', () => {
      teleRunning = !teleRunning;
      teleToggleBtn.innerHTML = teleRunning
        ? '<i class="bi bi-pause-fill me-1"></i>Pause Feed'
        : '<i class="bi bi-play-fill me-1"></i>Resume Feed';
    });
  }

  if (teleCanvas) {
    const tctx = teleCanvas.getContext('2d');
    let phase = 0;

    function drawTelemetry() {
      const rect = teleCanvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      if (teleCanvas.width !== Math.floor(rect.width * dpr) || teleCanvas.height !== Math.floor(rect.height * dpr)) {
        teleCanvas.width = Math.max(10, Math.floor(rect.width * dpr));
        teleCanvas.height = Math.max(10, Math.floor(rect.height * dpr));
        tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      const w = rect.width;
      const h = rect.height;
      tctx.clearRect(0, 0, w, h);

      // Oscilloscope grid
      tctx.strokeStyle = 'rgba(0, 240, 255, 0.08)';
      tctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 32) {
        tctx.beginPath();
        tctx.moveTo(gx, 0);
        tctx.lineTo(gx, h);
        tctx.stroke();
      }
      for (let gy = 0; gy < h; gy += 24) {
        tctx.beginPath();
        tctx.moveTo(0, gy);
        tctx.lineTo(w, gy);
        tctx.stroke();
      }

      const drawWave = (color, amp, freq, spd, yOff) => {
        tctx.beginPath();
        for (let x = 0; x <= w; x += 4) {
          const y = h * yOff + Math.sin(x * freq + phase * spd) * amp + Math.cos(x * freq * 0.5 - phase * 0.7) * (amp * 0.35);
          if (x === 0) tctx.moveTo(x, y);
          else tctx.lineTo(x, y);
        }
        tctx.strokeStyle = color;
        tctx.lineWidth = 2;
        tctx.shadowColor = color;
        tctx.shadowBlur = 8;
        tctx.stroke();
        tctx.shadowBlur = 0;
      };

      drawWave('#00f0ff', 16, 0.032, 1.8, 0.38);
      drawWave('#3d9bff', 12, 0.024, 1.2, 0.66);

      if (teleRunning && !prefersReduced) {
        phase += 0.045;
        if (Math.floor(phase * 10) % 4 === 0) {
          if (valTemp) valTemp.textContent = (27.4 + Math.sin(phase * 0.9) * 1.3).toFixed(1) + ' °C';
          if (valLdr) valLdr.textContent = Math.round(620 + Math.cos(phase * 1.1) * 95) + ' lx';
          if (valDist) valDist.textContent = (24.0 + Math.sin(phase * 0.6 + 1.2) * 6.5).toFixed(1) + ' cm';
        }
      }

      requestAnimationFrame(drawTelemetry);
    }

    drawTelemetry();
  }

  /* ---------------- Copy Email Helper ---------------- */
  document.querySelectorAll('[data-copy-email]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const email = btn.getAttribute('data-copy-email');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(
          () => showToast('Email copied: ' + email),
          () => showToast('Email: ' + email)
        );
      } else {
        showToast('Email: ' + email);
      }
    });
  });

  /* ---------------- Futuristic Contact Form Submission ---------------- */
  const contactForm = document.getElementById('cyber-contact-form');
  const formStatus = document.getElementById('form-status-box');
  const submitBtn = document.getElementById('contact-submit-btn');

  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (document.getElementById('c-name')?.value || '').trim();
      const email = (document.getElementById('c-email')?.value || '').trim();
      const topic = (document.getElementById('c-topic')?.value || '').trim();
      const msg = (document.getElementById('c-message')?.value || '').trim();

      if (!name || !email || !msg || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        formStatus.className = 'form-status-box error';
        formStatus.innerHTML = '<i class="bi bi-exclamation-triangle me-2"></i>Please enter a valid name, email address, and message before transmitting.';
        return;
      }

      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status"></span>Transmitting Packet...';

      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="bi bi-send me-2"></i>Transmit Message';
        formStatus.className = 'form-status-box success';
        formStatus.innerHTML = `<i class="bi bi-check-circle me-2"></i>Signal received (front-end demo mode) for <strong>${name}</strong> regarding <em>${topic}</em>. To deliver live emails, connect this form endpoint to Formspree or a backend service.`;
        contactForm.reset();
        showToast('Message validated & simulated');
      }, 900);
    });
  }
})();
