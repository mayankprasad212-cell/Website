

(function () {
  const loader = document.getElementById('loader');
  const consoleContainer = document.getElementById('loader-console');
  if (!loader || !consoleContainer) return;

  document.body.classList.add('dark-loader-active');
  document.body.style.overflow = 'hidden';

  const logs = [
    "BOOT: LogiSort OS v4.2.1 Core Booting...",
    "CAMERA: USB cam opened via cv2.VideoCapture(0) — 320×240 stream active... [READY]",
    "VISION: OpenCV HSV color masking initialised — Red · Green · Blue channels... [OK]",
    "SERIAL: pyserial connected to ESP32 on /dev/ttyUSB0 @ 115200 baud... [CONNECTED]",
    "ESP32: IR sensor armed on GPIO 27 — servo neutral at 90°... [READY]",
    "CLOUD: Firebase REST API & EmailJS handshake... [ONLINE]",
    "MENTOR: Project guided by Suyog Mestry — ESP32 · Python · OpenCV · Firebase · EmailJS... [OK]",
    "STATUS: ALL SYSTEMS STABLE. LOGISORT PRO 4X IS ONLINE."
  ];

  let logIdx = 0;

  function printNextLine() {
    if (logIdx >= logs.length) {
      setTimeout(() => {
        document.body.classList.remove('dark-loader-active');
        loader.classList.add('hidden');
        document.body.style.overflow = '';
        startHero();
        initScrollAnimations();
        initCounters();
      }, 200);
      return;
    }

    const lineText = logs[logIdx];
    const lineDiv = document.createElement('div');
    lineDiv.className = 'console-line active-line';

    if (logIdx === logs.length - 1) {
      lineDiv.classList.add('success-line');
    }

    lineDiv.innerHTML = `<span class="console-prefix">> </span><span class="line-content"></span>`;
    consoleContainer.appendChild(lineDiv);

    consoleContainer.scrollTop = consoleContainer.scrollHeight;

    const contentSpan = lineDiv.querySelector('.line-content');
    let charIdx = 0;

    const typingTimer = setInterval(() => {
      contentSpan.textContent += lineText.substring(charIdx, charIdx + 3);
      charIdx += 3;
      if (charIdx >= lineText.length) {
        clearInterval(typingTimer);
        let html = contentSpan.textContent;
        html = html.replace(/\[(OK|READY|4 CHANNELS|CONNECTED|ONLINE)\]/g, (match, p1) => {
          if (p1 === 'OK' || p1 === 'READY' || p1 === 'CONNECTED' || p1 === 'ONLINE') {
            return `<span class="sys-success">[${p1}]</span>`;
          }
          return `<span class="sys-info">[${p1}]</span>`;
        });
        contentSpan.innerHTML = html;
        lineDiv.classList.remove('active-line');
        logIdx++;
        setTimeout(printNextLine, 10);
      }
    }, 15);
  }

  setTimeout(() => {
    if (!loader.classList.contains('hidden')) {
      loader.classList.add('hidden');
      document.body.style.overflow = '';
      if (typeof startHero === 'function') startHero();
      if (typeof initScrollAnimations === 'function') initScrollAnimations();
      if (typeof initCounters === 'function') initCounters();
    }
  }, 3500);

  setTimeout(printNextLine, 300);
})();

function startHero() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, particles = [];
  const N = 80;

  const hexCanvas = document.createElement('canvas');
  const hexCtx = hexCanvas.getContext('2d');

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;

    hexCanvas.width = W;
    hexCanvas.height = H;
    hexCtx.save();
    hexCtx.globalAlpha = 0.012;
    hexCtx.strokeStyle = '#1c1917';
    hexCtx.lineWidth = 1;
    const hexSize = 65;
    const hexW = hexSize * 2;
    const hexH = Math.sqrt(3) * hexSize;
    for (let row = -1; row < H / hexH + 1; row++) {
      for (let col = -1; col < W / hexW + 1; col++) {
        const offsetX = (row % 2) * hexW / 2;
        const cx = col * hexW + offsetX;
        const cy = row * hexH;
        drawHex(hexCtx, cx, cy, hexSize);
      }
    }
    hexCtx.restore();
  }

  function drawHex(ctx, cx, cy, r) {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 3) * i - Math.PI / 6;
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
  }

  resize();
  window.addEventListener('resize', resize);

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x = Math.random() * W;
      this.y = Math.random() * H;
      this.vx = (Math.random() - 0.5) * 0.3;
      this.vy = (Math.random() - 0.5) * 0.3;
      this.r = Math.random() * 1.5 + 0.5;
      this.alpha = Math.random() * 0.4 + 0.15;
      this.color = Math.random() > 0.8 ? '#ef4444' : '#78716c';
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > W) this.vx *= -1;
      if (this.y < 0 || this.y > H) this.vy *= -1;
    }
    draw() {
      ctx.save();
      ctx.globalAlpha = this.alpha;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.fill();
      ctx.restore();
    }
  }

  for (let i = 0; i < N; i++) particles.push(new Particle());

  function draw() {
    ctx.clearRect(0, 0, W, H);

    ctx.drawImage(hexCanvas, 0, 0);

    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.save();
          ctx.globalAlpha = (1 - dist / 120) * 0.08;
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(draw);
  }

  draw();
}

(function initNavbarScroll() {
  const navbar = document.getElementById('navbar');
  const progressBar = document.getElementById('nav-progress-bar');
  if (!navbar) return;

  let isScrolled = false;
  let ticking = false;

  function updateNavbar() {
    const scrollY = window.scrollY;

    const shouldScroll = scrollY > 40;
    if (shouldScroll !== isScrolled) {
      isScrolled = shouldScroll;
      navbar.classList.toggle('scrolled', isScrolled);
    }

    if (progressBar) {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      const pct = total > 0 ? scrollY / total : 0;
      progressBar.style.transform = `scaleX(${pct})`;
    }

    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(updateNavbar);
      ticking = true;
    }
  }, { passive: true });
})();

(function () {
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');
  hamburger?.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    const spans = hamburger.querySelectorAll('span');
    if (navLinks.classList.contains('open')) {
      spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
      spans[1].style.opacity = '0';
      spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
    } else {
      spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    }
  });

  navLinks?.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger?.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    });
  });
})();

(function () {
  const sections = document.querySelectorAll('section[id]');
  const navA = document.querySelectorAll('.nav-links a');

  const sectionMapping = { // Mapping
    'hero': '#hero',
    'problem': '#problem',
    'solution': '#solution',
    'tech': '#tech',
    'hardware': '#hardware',
    'webapp': '#webapp',
    'uses': '#uses',
    'team': '#team',
    'mentors': '#mentors',
    'github': '#github'
  };

  const navObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const targetHref = sectionMapping[e.target.id];
        if (targetHref) {
          navA.forEach(a => a.classList.remove('active'));
          const active = document.querySelector(`.nav-links a[href="${targetHref}"]`);
          active?.classList.add('active');
        }
      }
    });
  }, { threshold: 0.25 });
  sections.forEach(s => navObs.observe(s));
})();

function initScrollAnimations() {
  const revealTargets = [
    { selector: '.problem-card' },
    { selector: '.pipeline-step' },
    { selector: '.team-card' },
    { selector: '.repo-card' },
    { selector: '.use-card' },
    { selector: '.t-container' },
    { selector: '.gallery-item' },
    { selector: '.log-card' },
  ];

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const delay = parseInt(e.target.dataset.delay || 0);
        setTimeout(() => e.target.classList.add('visible'), delay);
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  revealTargets.forEach(({ selector }) => {
    document.querySelectorAll(selector).forEach(el => obs.observe(el));
  });

  document.querySelectorAll('.pipeline-step').forEach((el, i) => {
    el.style.transitionDelay = (i * 0.08) + 's';
  });
}

function initCounters() {
  const counters = document.querySelectorAll('.stat-num[data-target]');
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        animateCounter(e.target);
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(c => obs.observe(c));
}

function animateCounter(el) {
  const target = parseFloat(el.dataset.target);
  const isDecimal = String(target).includes('.');
  const decimals = isDecimal ? String(target).split('.')[1].length : 0;
  const duration = 1800;
  const start = performance.now();

  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const val = eased * target;
    el.textContent = decimals > 0 ? val.toFixed(decimals) : Math.floor(val);
    if (progress < 1) requestAnimationFrame(update);
    else el.textContent = target;
  }
  requestAnimationFrame(update);
}
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const tab = btn.dataset.tab;
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tech-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    const panel = document.getElementById('tab-' + tab);
    if (panel) {
      panel.classList.add('active');
      panel.querySelectorAll('.tech-item').forEach((item, i) => {
        item.style.opacity = '0';
        item.style.transform = 'translateY(12px)';
        setTimeout(() => {
          item.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
          item.style.opacity = '1';
          item.style.transform = 'translateY(0)';
        }, i * 50);
      });
    }
  });
});

window.addEventListener('scroll', () => {
  const y = window.scrollY;
  const shapes = document.querySelectorAll('.section-bg-shape');
  shapes.forEach((shape, i) => {
    const speed = i % 2 === 0 ? 0.25 : -0.25;
    shape.style.transform = `translateY(calc(-50% + ${y * speed * 0.1}px))`;
  });
}, { passive: true });

function addTiltEffect(selector) {
  document.querySelectorAll(selector).forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / (rect.width / 2);
      const dy = (e.clientY - cy) / (rect.height / 2);
      card.style.transform = `translateY(-4px) rotateX(${-dy * 3}deg) rotateY(${dx * 3}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform 0.5s ease';
    });
    card.addEventListener('mouseenter', () => {
      card.style.transition = 'transform 0.1s ease, box-shadow 0.3s, border-color 0.3s';
    });
  });
}

addTiltEffect('.problem-card');
addTiltEffect('.team-card');
addTiltEffect('.mentor-card');
addTiltEffect('.repo-card');
addTiltEffect('.use-card');

document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href').slice(1);
    const target = document.getElementById(id);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

(function addAmbientField() {
  const hero = document.querySelector('.hero');
  if (!hero) return;
  for (let i = 0; i < 30; i++) {
    const star = document.createElement('div');
    const size = Math.random() * 2 + 1;
    Object.assign(star.style, {
      position: 'absolute',
      width: size + 'px',
      height: size + 'px',
      background: Math.random() > 0.7 ? '#ef4444' : '#78716c',
      borderRadius: '50%',
      left: Math.random() * 100 + '%',
      top: Math.random() * 100 + '%',
      opacity: Math.random() * 0.12 + 0.03,
      animation: `blink ${Math.random() * 3 + 2}s ease-in-out infinite`,
      animationDelay: Math.random() * 3 + 's',
      zIndex: 1,
      pointerEvents: 'none',
    });
    hero.appendChild(star);
  }
})();

(function animPackages() {
  const packages = document.querySelectorAll('.package');
  let t = 0;
  function frame() {
    t += 0.016;
    packages.forEach((pkg, i) => {
      const phase = (i / packages.length) * Math.PI * 2;
      const y = Math.sin(t + phase) * 5;
      pkg.style.transform = `translateY(${y}px)`;
    });
    requestAnimationFrame(frame);
  }
  frame();
})();

(function animChannels() {
  const channels = document.querySelectorAll('.channel');
  let active = 0;
  setInterval(() => {
    channels.forEach((c, i) => {
      c.style.boxShadow = i === active ? '0 0 16px var(--primary)' : '';
      c.style.opacity = i === active ? '1' : '0.4';
    });
    active = (active + 1) % channels.length;
  }, 1000);
})();

(function animScanBeam() {
  const beam = document.querySelector('.scan-beam');
  const packages = document.querySelectorAll('.package');
  if (!beam) return;
  let scanIdx = 0;
  setInterval(() => {
    packages.forEach(p => p.querySelector('.scan-ring')?.remove());
    const pkg = packages[scanIdx % packages.length];
    if (pkg) {
      const ring = document.createElement('div');
      ring.className = 'scan-ring';
      pkg.appendChild(ring);
      setTimeout(() => ring.remove(), 1400);
    }
    scanIdx++;
  }, 1500);
})();

(function glowTrail() {
  const hero = document.querySelector('.hero');
  if (!hero) return;
  hero.addEventListener('mousemove', (e) => {
    const rect = hero.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100 + '%';
    const y = ((e.clientY - rect.top) / rect.height) * 100 + '%';

    hero.style.setProperty('--mouse-x', x);
    hero.style.setProperty('--mouse-y', y);
  }, { passive: true });
})();

(function initTypingEffect() {
  const codes = document.querySelectorAll('.api-endpoint code');
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const el = e.target;
        const text = el.textContent;
        el.textContent = '';
        let i = 0;
        const timer = setInterval(() => {
          el.textContent += text[i++];
          if (i >= text.length) clearInterval(timer);
        }, 30);
        obs.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  codes.forEach(c => obs.observe(c));
})();

let cadInstance = null;

function openCADModal() {
  const modal = document.getElementById('cad-modal');
  const loader = document.getElementById('cad-loader');
  const progress = document.querySelector('.cad-loader-progress');
  const status = document.getElementById('cad-loader-status');
  if (!modal) return;

  modal.classList.add('open');
  document.body.style.overflow = 'hidden';

  if (loader && progress && status) {
    loader.classList.remove('hidden');
    progress.style.width = '0%';
    status.textContent = 'CONNECTING WEBGL ENVIRONMENT...';

    let prg = 0;
    const interval = setInterval(() => {
      prg += Math.random() * 15 + 10;
      if (prg >= 100) {
        prg = 100;
        clearInterval(interval);
        setTimeout(() => {
          loader.classList.add('hidden');
          if (!cadInstance) {
            cadInstance = new LogiSortCAD();
          } else {
            cadInstance.resize();
            cadInstance.startLoop();
          }
        }, 300);
      }
      progress.style.width = prg + '%';
      if (prg < 35) {
        status.textContent = 'CONNECTING WEBGL ENVIRONMENT...';
      } else if (prg < 70) {
        status.textContent = 'CONSTRUCTING MACHINE GEOMETRIES...';
      } else {
        status.textContent = 'CALIBRATING ACTUATORS AND ENCODERS...';
      }
    }, 80);
  } else {
    if (!cadInstance) cadInstance = new LogiSortCAD();
    else {
      cadInstance.resize();
      cadInstance.startLoop();
    }
  }
}

function closeCADModal() {
  const modal = document.getElementById('cad-modal');
  if (!modal) return;

  modal.classList.remove('open');
  document.body.style.overflow = '';

  if (cadInstance) {
    cadInstance.stopLoop();
  }
}

const CAD_SPECS = {
  system: {
    title: "LogiSort Pro 4x (Entire System)",
    desc: "An intelligent, highly efficient automated sorting system integrating computer vision, closed-loop telemetry, and real-time cloud notifications. Running locally on a Raspberry Pi 4 with ESP32 coordination. Estimated total build cost: ₹19,770 (~$241 USD).",
    specs: [
      ["Overall Budget", "₹19,770 / ~$241 USD"],
      ["Core Vision Host", "Raspberry Pi 4 Model B"],
      ["Sensor Controller", "ESP32 Dev Module"],
      ["Webcam Sensor", "Logitech C270 (720p @ 30fps)"],
      ["Motor Actuators", "5x Johnson Gear DC Motors"],
      ["Motor Drivers", "3x 7Semi Vikram 10D Dual Drivers"],
      ["Detection Array", "4x IR Photoelectric + 3x Ultrasonic"]
    ]
  },
  input_conveyor: {
    title: "Main Input Conveyor",
    desc: "The entry point of the sorting system. Packages are loaded here and fed towards the pivoting center. Driven by a high-torque Johnson DC gear motor.",
    specs: [
      ["Dimensions", "450 x 150 mm"],
      ["Drive Motor", "Johnson 12V DC Gear Motor"],
      ["Motor Driver", "7Semi Vikram 10D (Ch 1)"],
      ["Motor Price", "₹850 (~$10 USD)"],
      ["Driver Price", "₹950 (~$11.50 USD)"]
    ]
  },
  ai_camera: {
    title: "Computer Vision Capture System",
    desc: "USB HD webcam suspended on a 3D-printed gantry over the intake feed. Captures real-time frames at 720p 30fps. HSV thresholding and contour validation are calculated locally on the Raspberry Pi 4 Model B.",
    specs: [
      ["Camera Hardware", "Logitech C270 HD Web Camera"],
      ["Resolution", "1280 x 720 @ 30 fps"],
      ["Processing Host", "Raspberry Pi 4 Model B (4GB)"],
      ["Webcam Price", "₹1,800 (~$22 USD)"],
      ["Pi 4 Price", "₹5,800 (~$70 USD)"]
    ]
  },
  central_conveyor: {
    title: "Central Pivoting Conveyor (with Drive Motor)",
    desc: "The active sorting node. Driven by a high-torque central Johnson DC gear motor and pivoted by a 35kg digital metal-gear servo to route packages to the designated output sorting lanes.",
    specs: [
      ["Dimensions", "220 x 150 mm"],
      ["Pivot Range", "120° to 240° (using 35kg Servo)"],
      ["Drive Motor", "Johnson 12V DC Gear Motor"],
      ["Motor Driver", "7Semi Vikram 10D (Ch 2)"],
      ["Alignment Time", "0.28 seconds"],
      ["Drive Motor Price", "₹850 (~$10 USD)"],
      ["Servo Pivot Price", "₹1,200 (~$15 USD)"]
    ]
  },
  servo_base: {
    title: "35kg High-Torque Servo Pivot Base",
    desc: "High-torque 35kg digital metal-gear servo motor mounted directly below the central sorting track. Coordinates the physical pivot angle with high precision, maintaining stable lock-in angles under high belt loads.",
    specs: [
      ["Actuator Model", "35kg Digital Servo (e.g., RDS3235)"],
      ["Rotational Range", "180 degrees (0 - 180° limit)"],
      ["Operating Voltage", "6.0V - 7.4V DC"],
      ["Stall Torque", "35.0 kg·cm @ 7.4V"],
      ["Servo Cost", "₹1,200 (~$15 USD)"]
    ]
  },
  ir_sensor: {
    title: "Closed-Loop IR Sensors",
    desc: "Digital photoelectric obstacle sensors used for package presence detection. One sensor is placed at the entrance of the central conveyor; the other three are placed at the centers of the output conveyors.",
    specs: [
      ["Sensor Type", "IR Obstacle Avoidance Sensor"],
      ["Total Quantity", "4x (1 Central, 3 Output lanes)"],
      ["Trigger Latency", "Under 5.0 ms"],
      ["Sensor Array Cost", "₹280 (₹70 each x 4)"]
    ]
  },
  output_conveyors: {
    title: "Output Sorting Lanes (x3)",
    desc: "Three radial conveyors branching outward at 120°, 180°, and 240°. Powered by three Johnson DC gear motors and monitored by ultrasonic distance sensors at the exits.",
    specs: [
      ["Output Lanes", "3 Lanes (A / B / C)"],
      ["Drive Motors", "3x Johnson 12V DC Gear Motors"],
      ["Motor Drivers", "7Semi Vikram 10D Dual Drivers"],
      ["Exit Sensors", "3x HC-SR04 Ultrasonic Sensors"],
      ["Motors Cost", "₹2,550 (₹850 each x 3)"],
      ["Ultrasonics Cost", "₹360 (₹120 each x 3)"]
    ]
  }
};

class LogiSortCAD {
  constructor() {
    this.container = document.getElementById('cad-canvas-container');
    if (!this.container || !window.THREE) return;

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.controls = null;

    this.parts = {};
    this.explodeFactor = 0;
    this.xray = false;
    this.wireframe = false;
    this.autoRotate = true;
    this.selectedPartId = 'system';

    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.packages = [];
    this.time = 0;
    this.loopRunning = false;
    this.frameId = null;
    this.centralRotation = 0;

    this.cameraTargetPos = new THREE.Vector3(7, 5, 8);
    this.cameraTargetLookAt = new THREE.Vector3(0, 0.5, 0);
    this.cameraCurrentLookAt = new THREE.Vector3(0, 0, 0);

    this.init();
  }

  init() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#fbfbfa'); // Match body background var(--bg-0)
    this.scene.fog = new THREE.FogExp2('#fbfbfa', 0.015);

    this.camera = new THREE.PerspectiveCamera(45, this.container.clientWidth / this.container.clientHeight, 0.1, 100);
    this.camera.position.set(7, 5, 8);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.05; // Don't go below ground
    this.controls.minDistance = 2;
    this.controls.maxDistance = 20;
    this.controls.autoRotate = this.autoRotate;
    this.controls.autoRotateSpeed = 1.0;

    const ambientLight = new THREE.AmbientLight('#ffffff', 0.6);
    this.scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight('#ffffff', 0.8);
    dirLight.position.set(10, 15, 10);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.bias = -0.001;
    this.scene.add(dirLight);

    const fillLight = new THREE.DirectionalLight('#ef4444', 0.15); // Subtle red fill
    fillLight.position.set(-10, 5, -10);
    this.scene.add(fillLight);

    this.buildModel();

    this.bindEvents();

    this.selectPart('system');

    this.startDiagnostics();

    this.startLoop();
  }

  buildModel() {
    this.modelGroup = new THREE.Group();
    this.scene.add(this.modelGroup);

    this.materials = {
      metal: new THREE.MeshStandardMaterial({ color: '#cccccc', metalness: 0.85, roughness: 0.25 }),
      darkMetal: new THREE.MeshStandardMaterial({ color: '#2b2625', metalness: 0.8, roughness: 0.35 }),
      belt: new THREE.MeshStandardMaterial({ color: '#1a1817', metalness: 0.1, roughness: 0.8 }),
      brass: new THREE.MeshStandardMaterial({ color: '#d4af37', metalness: 0.9, roughness: 0.2 }),
      redGlow: new THREE.MeshBasicMaterial({ color: '#ef4444' }),
      scanCone: new THREE.MeshBasicMaterial({ color: '#ef4444', transparent: true, opacity: 0.12, side: THREE.DoubleSide }),
      laser: new THREE.MeshBasicMaterial({ color: '#ef4444' }),
      gateAcrylic: new THREE.MeshStandardMaterial({ color: '#ef4444', transparent: true, opacity: 0.65, roughness: 0.1, metalness: 0.1 }),
      ledGreen: new THREE.MeshBasicMaterial({ color: '#10b981' }),
      ledRed: new THREE.MeshBasicMaterial({ color: '#ef4444' }),
      ledBlue: new THREE.MeshBasicMaterial({ color: '#3b82f6' }),
      pcb: new THREE.MeshStandardMaterial({ color: '#0d5c3a', roughness: 0.5 }),
      acrylicLid: new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.2, roughness: 0.05, metalness: 0.9 }),
      cardboard: new THREE.MeshStandardMaterial({ color: '#d8b48f', roughness: 0.9 }),
      packageAccent: new THREE.MeshStandardMaterial({ color: '#c68a4c', roughness: 0.8 })
    };

    const createConveyor = (length, width, x, y, z, rotationY, hasGantry = false, hasMotor = false, partId = '') => {
      const group = new THREE.Group();
      group.position.set(x, y, z);
      group.rotation.y = rotationY;

      const frameGeo = new THREE.BoxGeometry(length, 0.32, width);
      const frame = new THREE.Mesh(frameGeo, this.materials.metal);
      frame.castShadow = true;
      frame.receiveShadow = true;
      group.add(frame);

      const beltGeo = new THREE.BoxGeometry(length - 0.04, 0.34, width - 0.04);
      const belt = new THREE.Mesh(beltGeo, this.materials.belt);
      belt.receiveShadow = true;
      group.add(belt);

      const railGeo = new THREE.BoxGeometry(length + 0.08, 0.1, 0.03);

      const railBack = new THREE.Mesh(railGeo, this.materials.metal);
      railBack.position.set(0, 0.16, -width / 2 - 0.015);
      group.add(railBack);

      const railFront = new THREE.Mesh(railGeo, this.materials.metal);
      railFront.position.set(0, 0.16, width / 2 + 0.015);
      group.add(railFront);

      const rollerGeo = new THREE.CylinderGeometry(0.16, 0.16, width, 16);

      const roller1 = new THREE.Mesh(rollerGeo, this.materials.metal);
      roller1.rotation.x = Math.PI / 2;
      roller1.position.set(-length / 2, 0, 0);
      group.add(roller1);

      const roller2 = new THREE.Mesh(rollerGeo, this.materials.metal);
      roller2.rotation.x = Math.PI / 2;
      roller2.position.set(length / 2, 0, 0);
      group.add(roller2);

      if (length > 2.0) {
        const legGeo = new THREE.CylinderGeometry(0.05, 0.06, 1.2, 8);
        const leg1 = new THREE.Mesh(legGeo, this.materials.darkMetal);
        leg1.position.set(-length / 2 + 0.4, -0.6, -width / 2 + 0.1);
        leg1.castShadow = true;
        group.add(leg1);

        const leg2 = leg1.clone();
        leg2.position.z = width / 2 - 0.1;
        group.add(leg2);

        const leg3 = leg1.clone();
        leg3.position.x = length / 2 - 0.4;
        group.add(leg3);

        const leg4 = leg3.clone();
        leg4.position.z = width / 2 - 0.1;
        group.add(leg4);
      }

      if (hasGantry) {
        const gantryGroup = new THREE.Group();
        gantryGroup.position.set(0, 0.16, 0);

        const pillarGeo = new THREE.BoxGeometry(0.06, 1.2, 0.04);
        const pillarL = new THREE.Mesh(pillarGeo, this.materials.darkMetal);
        pillarL.position.set(0, 0.6, -width / 2 - 0.03);
        pillarL.castShadow = true;
        gantryGroup.add(pillarL);

        const pillarR = new THREE.Mesh(pillarGeo, this.materials.darkMetal);
        pillarR.position.set(0, 0.6, width / 2 + 0.03);
        pillarR.castShadow = true;
        gantryGroup.add(pillarR);

        const topBeamGeo = new THREE.BoxGeometry(0.06, 0.05, width + 0.12);
        const topBeam = new THREE.Mesh(topBeamGeo, this.materials.darkMetal);
        topBeam.position.set(0, 1.2, 0);
        gantryGroup.add(topBeam);

        group.add(gantryGroup);
      }

      if (hasMotor) {
        const motorGroup = new THREE.Group();
        motorGroup.position.set(length / 2 + 0.15, 0, width / 2 + 0.05);

        const cylGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.3, 12);
        const cyl = new THREE.Mesh(cylGeo, this.materials.darkMetal);
        cyl.rotation.x = Math.PI / 2;
        motorGroup.add(cyl);

        const boxGeo = new THREE.BoxGeometry(0.18, 0.18, 0.25);
        const box = new THREE.Mesh(boxGeo, this.materials.metal);
        box.position.set(0, 0, 0.15);
        motorGroup.add(box);

        group.add(motorGroup);
      }

      group.traverse(child => {
        if (child.isMesh) {
          child.userData.partId = partId || 'system';
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      return group;
    };

    this.parts.input_conveyor = createConveyor(4.0, 0.9, 3.6, 0.4, 0, 0, false, true, 'input_conveyor');
    this.parts.input_conveyor.userData = { partId: 'input_conveyor', defaultPos: new THREE.Vector3(3.6, 0.4, 0), explodeVector: new THREE.Vector3(1.0, 0, 0) };
    this.modelGroup.add(this.parts.input_conveyor);

    this.parts.ai_camera = new THREE.Group();
    this.parts.ai_camera.userData = { partId: 'ai_camera', defaultPos: new THREE.Vector3(3.6, 0.4, 0), explodeVector: new THREE.Vector3(0, 1.2, 0) };

    const camArchPillarGeo = new THREE.BoxGeometry(0.06, 1.2, 0.04);
    const camArchPillarL = new THREE.Mesh(camArchPillarGeo, this.materials.darkMetal);
    camArchPillarL.position.set(0, 0.6, -0.9 / 2 - 0.03);
    camArchPillarL.castShadow = true;
    this.parts.ai_camera.add(camArchPillarL);

    const camArchPillarR = new THREE.Mesh(camArchPillarGeo, this.materials.darkMetal);
    camArchPillarR.position.set(0, 0.6, 0.9 / 2 + 0.03);
    camArchPillarR.castShadow = true;
    this.parts.ai_camera.add(camArchPillarR);

    const camArchTopBeamGeo = new THREE.BoxGeometry(0.06, 0.05, 0.9 + 0.12);
    const camArchTopBeam = new THREE.Mesh(camArchTopBeamGeo, this.materials.darkMetal);
    camArchTopBeam.position.set(0, 1.2, 0);
    this.parts.ai_camera.add(camArchTopBeam);

    const camHeadBox = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.22), this.materials.metal);
    camHeadBox.position.set(0, 1.2, 0);
    this.parts.ai_camera.add(camHeadBox);

    const camLens = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 8), this.materials.darkMetal);
    camLens.position.set(0, 1.1, 0);
    this.parts.ai_camera.add(camLens);

    const coneGeo = new THREE.ConeGeometry(0.45, 1.1, 4, 1, true);
    this.scanCone = new THREE.Mesh(coneGeo, this.materials.scanCone);
    this.scanCone.position.set(0, 0.55, 0);
    this.scanCone.rotation.y = Math.PI / 4;
    this.parts.ai_camera.add(this.scanCone);

    this.parts.ai_camera.traverse(child => {
      if (child.isMesh) {
        child.userData.partId = 'ai_camera';
      }
    });
    this.parts.ai_camera.position.copy(this.parts.ai_camera.userData.defaultPos);
    this.modelGroup.add(this.parts.ai_camera);

    this.parts.central_conveyor = new THREE.Group();
    this.parts.central_conveyor.userData = { partId: 'central_conveyor', defaultPos: new THREE.Vector3(0, 0.4, 0), explodeVector: new THREE.Vector3(0, 0.5, 0) };

    const pivotTrack = createConveyor(1.6, 0.9, 0, 0, 0, 0, false, false, 'central_conveyor');
    this.parts.central_conveyor.add(pivotTrack);
    this.modelGroup.add(this.parts.central_conveyor);

    this.parts.bo_motor = new THREE.Group();
    const motorCasing = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.16, 0.16), new THREE.MeshStandardMaterial({ color: '#e5c122', metalness: 0.1, roughness: 0.5 }));
    motorCasing.castShadow = true;
    this.parts.bo_motor.add(motorCasing);

    const gearExtension = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.14), this.materials.metal);
    gearExtension.position.set(-0.2, 0, -0.01);
    this.parts.bo_motor.add(gearExtension);

    const motorAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.08, 8), this.materials.brass);
    motorAxle.rotation.x = Math.PI / 2;
    motorAxle.position.set(-0.2, 0, 0.08);
    this.parts.bo_motor.add(motorAxle);

    this.parts.bo_motor.traverse(child => {
      if (child.isMesh) {
        child.userData.partId = 'central_conveyor';
      }
    });
    this.parts.bo_motor.position.set(0.4, 0, 0.52);
    this.parts.central_conveyor.add(this.parts.bo_motor);

    this.parts.servo_base = new THREE.Group();
    this.parts.servo_base.userData = { partId: 'servo_base', defaultPos: new THREE.Vector3(0, 0, 0), explodeVector: new THREE.Vector3(0, -0.4, 0) };

    const baseHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.35, 24), this.materials.darkMetal);
    baseHousing.position.set(0, 0.175, 0);
    baseHousing.castShadow = true;
    baseHousing.receiveShadow = true;
    this.parts.servo_base.add(baseHousing);

    const brassHorn = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.1, 16), this.materials.brass);
    brassHorn.position.set(0, 0.4, 0);
    this.parts.servo_base.add(brassHorn);

    this.parts.servo_base.traverse(child => {
      if (child.isMesh) {
        child.userData.partId = 'servo_base';
      }
    });
    this.parts.servo_base.position.copy(this.parts.servo_base.userData.defaultPos);
    this.modelGroup.add(this.parts.servo_base);

    this.parts.ir_sensor = new THREE.Group();
    const sensorHolder = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 0.12), this.materials.darkMetal);
    this.parts.ir_sensor.add(sensorHolder);

    const sensorShell = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.06), new THREE.MeshStandardMaterial({ color: '#d97706', metalness: 0.1, roughness: 0.8 }));
    sensorShell.position.set(-0.06, 0, 0);
    this.parts.ir_sensor.add(sensorShell);

    const opticalLens = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.02, 8), this.materials.metal);
    opticalLens.rotation.z = Math.PI / 2;
    opticalLens.position.set(-0.11, 0, 0);
    this.parts.ir_sensor.add(opticalLens);

    this.parts.ir_sensor.traverse(child => {
      if (child.isMesh) {
        child.userData.partId = 'ir_sensor';
      }
    });
    this.parts.ir_sensor.position.set(0.7, 0.2, 0.5);
    this.parts.central_conveyor.add(this.parts.ir_sensor);

    this.parts.output_conveyors = new THREE.Group();
    this.parts.output_conveyors.userData = { partId: 'output_conveyors', defaultPos: new THREE.Vector3(0, 0, 0), explodeVector: new THREE.Vector3(-0.6, 0, 0) };

    const convA = createConveyor(3.2, 0.9, -1.55, 0.4, -2.68, 2.094, true, true, 'output_conveyors');
    this.parts.output_conveyors.add(convA);

    const convB = createConveyor(3.2, 0.9, -3.1, 0.4, 0, Math.PI, true, true, 'output_conveyors');
    this.parts.output_conveyors.add(convB);

    const convC = createConveyor(3.2, 0.9, -1.55, 0.4, 2.68, 4.189, true, true, 'output_conveyors');
    this.parts.output_conveyors.add(convC);

    this.modelGroup.add(this.parts.output_conveyors);

    this.modelGroup.traverse(child => {
      if (child.isMesh && child.material) {
        child.userData.originalOpacity = child.material.opacity || 1.0;
        child.userData.originalTransparent = child.material.transparent || false;
      }
    });

    this.spawnPackage(5.2, 0.58, 0, 1);
  }

  spawnPackage(x, y, z, channel) {
    const pkgGroup = new THREE.Group();
    pkgGroup.position.set(x, y, z);

    const boxGeo = new THREE.BoxGeometry(0.34, 0.34, 0.34);
    const box = new THREE.Mesh(boxGeo, this.materials.cardboard);
    box.castShadow = true;
    pkgGroup.add(box);

    const tapeGeo = new THREE.BoxGeometry(0.36, 0.05, 0.36);
    const tape = new THREE.Mesh(tapeGeo, this.materials.packageAccent);
    pkgGroup.add(tape);

    const ringGeo = new THREE.RingGeometry(0.2, 0.24, 16);
    const scanRing = new THREE.Mesh(ringGeo, this.materials.redGlow);
    scanRing.rotation.x = -Math.PI / 2;
    scanRing.position.set(0, 0.18, 0);
    scanRing.visible = false;
    pkgGroup.add(scanRing);

    this.modelGroup.add(pkgGroup);
    this.packages.push({
      mesh: pkgGroup,
      ring: scanRing,
      startX: x,
      x: x,
      z: z,
      channel: channel, // 1: A, 2: B, 3: C
      state: 'moving_input',
      scanTimer: 0,
      divertTimer: 0,
      targetAngle: 0,
      distance: 0
    });
  }

  bindEvents() {
    window.addEventListener('resize', this.resize.bind(this));

    const explorerItems = document.querySelectorAll('.cad-explorer-item');
    explorerItems.forEach(btn => {
      btn.addEventListener('click', () => {
        const partId = btn.dataset.part;
        this.selectPart(partId, true);
      });
    });

    const explodeSlider = document.getElementById('cad-explode-slider');
    explodeSlider?.addEventListener('input', (e) => {
      this.explodeFactor = parseFloat(e.target.value);
      this.updateExplosion();
    });

    const xrayToggle = document.getElementById('cad-xray-toggle');
    xrayToggle?.addEventListener('change', (e) => {
      this.xray = e.target.checked;
      this.updateRenderModes();
    });

    const wireframeToggle = document.getElementById('cad-wireframe-toggle');
    wireframeToggle?.addEventListener('change', (e) => {
      this.wireframe = e.target.checked;
      this.updateRenderModes();
    });

    const rotateToggle = document.getElementById('cad-rotate-toggle');
    rotateToggle?.addEventListener('change', (e) => {
      this.autoRotate = e.target.checked;
      this.controls.autoRotate = this.autoRotate;
    });

    const resetCamBtn = document.getElementById('cad-reset-cam');
    resetCamBtn?.addEventListener('click', () => {
      this.selectPart('system', true);
    });

    this.container.addEventListener('click', this.onCanvasClick.bind(this));
  }

  onCanvasClick(e) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);
    const intersects = this.raycaster.intersectObjects(this.modelGroup.children, true);

    if (intersects.length > 0) {
      let obj = intersects[0].object;
      let partId = null;
      while (obj) {
        if (obj.userData && obj.userData.partId) {
          partId = obj.userData.partId;
          break;
        }
        obj = obj.parent;
      }

      if (partId) {
        this.selectPart(partId);
      } else {
        this.selectPart('system');
      }
    } else {
      this.selectPart('system');
    }
  }

  selectPart(partId, triggerFromExplorer = false) {
    this.selectedPartId = partId;

    const explorerItems = document.querySelectorAll('.cad-explorer-item');
    explorerItems.forEach(item => {
      item.classList.toggle('active', item.dataset.part === partId);
    });

    this.modelGroup.traverse(child => {
      if (child.isMesh && child.material) {
        const meshPartId = child.userData.partId;
        if (partId !== 'system' && meshPartId !== partId) {
          child.material.opacity = this.xray ? 0.05 : 0.25;
          child.material.transparent = true;
        } else {
          child.material.opacity = child.userData.originalOpacity || 1.0;
          child.material.transparent = child.userData.originalTransparent || false;

          if (child.material === this.materials.acrylicLid) { child.material.opacity = 0.2; child.material.transparent = true; }
          if (child.material === this.materials.scanCone) { child.material.opacity = 0.12; child.material.transparent = true; }
          if (child.material === this.materials.gateAcrylic) { child.material.opacity = 0.65; child.material.transparent = true; }
        }
      }
    });

    const detailsContainer = document.getElementById('cad-details-content');
    if (detailsContainer && CAD_SPECS[partId]) {
      const partInfo = CAD_SPECS[partId];

      let tableRows = '';
      partInfo.specs.forEach(spec => {
        tableRows += `<tr><td>${spec[0]}</td><td>${spec[1]}</td></tr>`;
      });

      detailsContainer.innerHTML = `
        <div class="cad-part-details">
          <h4>${partInfo.title}</h4>
          <p class="part-desc">${partInfo.desc}</p>
          <table class="cad-spec-table">
            ${tableRows}
          </table>
        </div>
      `;
    }

    if (partId === 'system') {
      this.cameraTargetPos.set(7, 5, 8);
      this.cameraTargetLookAt.set(0, 0.5, 0);
      this.controls.autoRotate = this.autoRotate;
    } else {
      this.controls.autoRotate = false;

      let focusCenter = new THREE.Vector3();
      if (partId === 'ir_sensor') {
        this.parts.ir_sensor.getWorldPosition(focusCenter);
        this.cameraTargetLookAt.copy(focusCenter);
        this.cameraTargetPos.set(focusCenter.x + 0.6, focusCenter.y + 0.4, focusCenter.z + 1.0);
      } else {
        const focusGroup = this.parts[partId];
        if (focusGroup) {
          if (focusGroup.userData && focusGroup.userData.defaultPos) {
            focusCenter.copy(focusGroup.userData.defaultPos);
          }
          this.cameraTargetLookAt.copy(focusCenter);

          switch (partId) {
            case 'input_conveyor':
              this.cameraTargetPos.set(focusCenter.x, focusCenter.y + 2.0, focusCenter.z + 3.8);
              break;
            case 'ai_camera':
              this.cameraTargetPos.set(focusCenter.x, focusCenter.y + 2.2, focusCenter.z + 2.8);
              break;
            case 'central_conveyor':
              this.cameraTargetPos.set(focusCenter.x, focusCenter.y + 2.0, focusCenter.z + 3.0);
              break;
            case 'servo_base':
              this.cameraTargetPos.set(focusCenter.x, focusCenter.y + 0.8, focusCenter.z + 2.2);
              break;
            case 'output_conveyors':
              this.cameraTargetPos.set(-3.0, 3.2, 4.8);
              break;
          }
        }
      }
    }
  }

  updateExplosion() {
    Object.keys(this.parts).forEach(partId => {
      const gp = this.parts[partId];
      if (gp && gp.userData && gp.userData.defaultPos) {
        const defaultPos = gp.userData.defaultPos;
        const explodeVec = gp.userData.explodeVector || new THREE.Vector3(0, 0, 0);
        gp.position.copy(defaultPos).addScaledVector(explodeVec, this.explodeFactor);
      }
    });

    if (this.parts.bo_motor) {
      this.parts.bo_motor.position.set(0.4, 0, 0.52).addScaledVector(new THREE.Vector3(0, 0, 0.35), this.explodeFactor);
    }
    if (this.parts.ir_sensor) {
      this.parts.ir_sensor.position.set(0.7, 0.2, 0.5).addScaledVector(new THREE.Vector3(0.2, 0, 0.25), this.explodeFactor);
    }
  }

  updateRenderModes() {
    this.modelGroup.traverse(child => {
      if (child.isMesh && child.material) {
        child.material.wireframe = this.wireframe;

        if (this.xray) {
          child.material.transparent = true;
          if (this.selectedPartId !== 'system' && child.userData.partId !== this.selectedPartId) {
            child.material.opacity = 0.05;
          } else {
            child.material.opacity = 0.22;
          }
        } else {
          child.material.transparent = child.userData.originalTransparent || false;
          child.material.opacity = child.userData.originalOpacity || 1.0;

          if (this.selectedPartId !== 'system' && child.userData.partId !== this.selectedPartId) {
            child.material.opacity = 0.28;
            child.material.transparent = true;
          }
        }
      }
    });
  }

  startDiagnostics() {
    const diagTemp = document.getElementById('diag-temp');
    const diagFps = document.getElementById('diag-fps');
    const chartBars = document.querySelectorAll('#cad-telemetry-chart .telemetry-bar');

    this.telemetryTimer = setInterval(() => {
      if (diagTemp) {
        diagTemp.textContent = (41.5 + Math.random() * 2.8).toFixed(1) + ' °C';
      }
      if (diagFps) {
        diagFps.textContent = (58.5 + Math.random() * 1.5).toFixed(1);
      }
      if (chartBars.length > 0) {
        chartBars.forEach(bar => {
          const height = Math.floor(Math.random() * 70 + 20);
          bar.style.height = height + '%';
          bar.classList.toggle('active', height > 65);
        });
      }
    }, 800);
  }

  stopDiagnostics() {
    if (this.telemetryTimer) {
      clearInterval(this.telemetryTimer);
      this.telemetryTimer = null;
    }
  }

  startLoop() {
    if (!this.loopRunning) {
      this.loopRunning = true;
      this.animate();
    }
  }

  stopLoop() {
    this.loopRunning = false;
    if (this.frameId) {
      cancelAnimationFrame(this.frameId);
      this.frameId = null;
    }
    this.stopDiagnostics();
  }

  animate() {
    if (!this.loopRunning) return;
    this.frameId = requestAnimationFrame(this.animate.bind(this));

    this.time += 0.016;

    this.controls.update();

    if (this.scanCone) {
      this.scanCone.material.opacity = 0.08 + Math.sin(this.time * 6) * 0.05;
    }

    if (this.camera && this.controls) {
      this.cameraCurrentLookAt.lerp(this.cameraTargetLookAt, 0.06);
      this.controls.target.copy(this.cameraCurrentLookAt);

      if (this.selectedPartId !== 'system') {
        this.camera.position.lerp(this.cameraTargetPos, 0.06);
      }
    }

    this.animateConveyorSimulation();

    this.renderer.render(this.scene, this.camera);
  }

  animateConveyorSimulation() {
    let targetAngle = 0;

    this.packages.forEach((pkg) => {
      if (pkg.state === 'moving_input') {
        pkg.mesh.visible = true;
        pkg.ring.visible = false;

        pkg.x -= 0.04;
        pkg.mesh.position.set(pkg.x, 0.58, 0);

        if (Math.abs(pkg.x - 3.6) < 0.15) {
          pkg.state = 'scanning';
          pkg.scanTimer = 0;
        }

        if (pkg.x <= 0.8) {
          pkg.state = 'loading_center';
        }
      } else if (pkg.state === 'scanning') {
        pkg.x -= 0.015;
        pkg.mesh.position.set(pkg.x, 0.58, 0);
        pkg.ring.visible = true;

        pkg.scanTimer += 0.016;
        if (pkg.scanTimer > 0.4) {
          pkg.state = 'moving_input';
        }
      } else if (pkg.state === 'loading_center') {
        pkg.x -= 0.04;
        pkg.mesh.position.set(pkg.x, 0.58, 0);

        if (pkg.x <= 0) {
          pkg.x = 0;
          pkg.state = 'pivoting';
          const angles = [2.094, Math.PI, 4.189];
          pkg.targetAngle = angles[pkg.channel - 1];
        }
      } else if (pkg.state === 'pivoting') {
        targetAngle = pkg.targetAngle;
        pkg.mesh.position.set(0, 0.58, 0);

        if (Math.abs(this.parts.central_conveyor.rotation.y - targetAngle) < 0.03) {
          pkg.state = 'moving_output';
          pkg.distance = 0;
        }
      } else if (pkg.state === 'moving_output') {
        targetAngle = pkg.targetAngle;
        pkg.distance += 0.04;

        const directions = [
          new THREE.Vector3(-0.5, 0, -0.866),
          new THREE.Vector3(-1.0, 0, 0.0),
          new THREE.Vector3(-0.5, 0, 0.866)
        ];
        const dir = directions[pkg.channel - 1];
        pkg.mesh.position.copy(dir).multiplyScalar(pkg.distance).add(new THREE.Vector3(0, 0.58, 0));

        if (pkg.distance > 3.8) {
          pkg.mesh.visible = false;
          pkg.state = 'reset';
        }
      } else if (pkg.state === 'reset') {
        targetAngle = 0;

        if (Math.abs(this.parts.central_conveyor.rotation.y - 0) < 0.03) {
          pkg.x = 5.2 + Math.random() * 2.0;
          pkg.mesh.position.set(pkg.x, 0.58, 0);
          pkg.channel = Math.floor(Math.random() * 3) + 1;
          pkg.state = 'moving_input';
        }
      }
    });

    const curRot = this.parts.central_conveyor.rotation.y;
    this.parts.central_conveyor.rotation.y += (targetAngle - curRot) * 0.08;
  }

  resize() {
    if (!this.container || !this.renderer || !this.camera) return;
    this.camera.aspect = this.container.clientWidth / this.container.clientHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
  }
}

(function initNavHoverPill() {
  const container = document.getElementById('nav-links');
  const pill = document.getElementById('nav-hover-pill');
  if (!container || !pill) return;

  const links = container.querySelectorAll('a');

  function updatePillPosition(link) {
    const rect = link.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();

    const left = rect.left - containerRect.left;
    const top = rect.top - containerRect.top;
    const width = rect.width;
    const height = rect.height;

    pill.style.width = width + 'px';
    pill.style.height = height + 'px';
    pill.style.transform = `translate(${left}px, ${top}px) scale(1)`;
    pill.style.opacity = '1';
  }

  function resetPill() {
    const activeLink = container.querySelector('a.active');
    if (activeLink) {
      updatePillPosition(activeLink);
    } else {
      pill.style.opacity = '0';
      pill.style.transform = `scale(0.9)`;
    }
  }

  links.forEach(link => {
    link.addEventListener('mouseenter', () => {
      updatePillPosition(link);
    });
  });

  container.addEventListener('mouseleave', () => {
    setTimeout(resetPill, 100);
  });

  const observer = new MutationObserver(() => {
    resetPill();
  });

  links.forEach(link => {
    observer.observe(link, { attributes: true, attributeFilter: ['class'] });
  });

  setTimeout(resetPill, 500);
  window.addEventListener('resize', resetPill);
})();

console.log('%c⬡ LogiSort Pro 4x', 'font-size:22px;font-weight:900;color:#ef4444;padding:8px;');
console.log('%cAI Product Sorting System | CLI Console Initialized.', 'font-size:13px;color:#78716c;');

(function () {
  const toggle = document.getElementById('theme-toggle');
  const icon   = document.getElementById('theme-icon');
  if (!toggle) return;

  const DARK_KEY = 'ls4x-theme';

  function applyTheme(dark) {
    if (dark) {
      document.body.classList.add('dark-mode');
      if (icon) { icon.className = 'fa-solid fa-moon'; }
    } else {
      document.body.classList.remove('dark-mode');
      if (icon) { icon.className = 'fa-solid fa-sun'; }
    }
    localStorage.setItem(DARK_KEY, dark ? 'dark' : 'light');
  }

  const saved = localStorage.getItem(DARK_KEY);
  applyTheme(saved === 'dark');

  toggle.addEventListener('click', () => {
    applyTheme(!document.body.classList.contains('dark-mode'));
  });
})();

(function () {
  const LANG_KEY = 'ls4x-lang';
  const IS_JOURNEY = !!document.querySelector('.j-hero');

  const T = {
    en: {
      'nav-home': 'Home', 'nav-problem': 'Problem', 'nav-solution': 'Solution',
      'nav-tech': 'Tech Stack', 'nav-hardware': 'Hardware', 'nav-webapp': 'Web App',
      'nav-team': 'Team', 'nav-mentor': 'Mentor', 'nav-github': 'GitHub',
      'nav-apps': 'Apps', 'nav-journey': 'Journey (प्रवास)', 'nav-cta': 'View 3D Model', 'nav-back': 'Back to Main',

      'hero-badge': 'Edge Compute × Local AI × Asynchronous I/O (स्वयंचलित)',
      'hero-title-1': 'Closed-Loop', 'hero-title-2': 'Product Sorting', 'hero-title-3': 'Powered by Edge AI',
      'hero-sub': 'An automated (स्वयंचलित), local-first sorting system running on a Raspberry Pi 5. LogiSort Pro 4x uses real-time computer vision and analog IR sensor gating to route packages in under 300ms, syncing live telemetry and notifying customers instantly via EmailJS.',
      'btn-explore': 'Explore System', 'btn-github': 'View on GitHub', 'scroll-hint': 'Scroll to explore',

      'stat-0': '% Accuracy', 'stat-1': 'Failsafe Uptime', 'stat-2': 'Sort Channels', 'stat-3': 's Response',

      'problem-tag': '<i class="fa-solid fa-triangle-exclamation"></i> Problem Statement (अडथळा)',
      'problem-title': 'Why Traditional Sorting <span class="gradient-text">Chokes</span>',
      'problem-desc': 'We studied 4 months of logistics shift data before writing a single line of code. These are the real, recurring failure modes that existing systems ignore.',

      'solution-tag': '<i class="fa-solid fa-lightbulb"></i> Our Solution (निवारण)',
      'solution-title': 'LogiSort Pro 4x — <span class="gradient-text">How It Works (कार्यपद्धती)</span>',
      'solution-desc': 'A closed-loop, edge-integrated sorting pipeline that senses, classifies, decides, and logs in real-time — executing the entire cycle in under 300 milliseconds.',

      'tech-tag': '<i class="fa-solid fa-layer-group"></i> Tech Stack',
      'tech-title': 'The <span class="gradient-text">Actual Stack</span> We Built',
      'tech-desc': 'Every tool listed here is confirmed in our source code — no filler, no buzzwords.',

      'hardware-tag': '<i class="fa-solid fa-screwdriver-wrench"></i> Hardware Architecture',
      'hardware-title': 'Precision <span class="gradient-text">Engineered Hardware</span>',
      'hardware-desc': 'Every component selected for reliability, latency, and cost-efficiency in an industrial deployment environment.',

      'webapp-tag': '<i class="fa-solid fa-mobile-screen-button"></i> Web & Mobile App',
      'webapp-title': 'Full-Stack <span class="gradient-text">App Integration</span>',
      'webapp-desc': 'A live dashboard and mobile app that keeps operators and customers always connected to the sorting process.',

      'team-tag': '<i class="fa-solid fa-user-group"></i> Core Team (संघ)',
      'team-title': 'The <span class="gradient-text">People Who Built</span> It',

      'mentors-tag': '<i class="fa-solid fa-graduation-cap"></i> Core Mentors (मार्गदर्शक)',
      'mentors-title': 'Our <span class="gradient-text">Invaluable Mentors</span>',

      'github-tag': '<i class="fa-brands fa-github"></i> Open Source',
      'github-title': 'Everything is <span class="gradient-text">Public</span>',

      'uses-tag': '<i class="fa-solid fa-industry"></i> Real-World Applications',
      'uses-title': 'Where This System <span class="gradient-text">Actually Deploys</span>',
      'uses-desc': 'Validated deployment contexts — not aspirational use cases. Each reflects a real logistics or manufacturing pain point that optical sorting plus IR verification directly solves.',

      'prob-c0-title': 'Fatigue & Misrouting',
      'prob-c0-desc': 'Human sorters make mistakes. Manual sorting results in a 8–15% error rate, leading to return shipping costs, inventory discrepancies, and frustrated customers.',
      'prob-c0-stat': '~12% average error rate',
      'prob-c1-title': 'The Human Bottleneck',
      'prob-c1-desc': 'Human operations suffer from cognitive strain, shift fatigue, and staffing shortages during peak seasons, leading to processing delays and high overheads.',
      'prob-c1-stat': '3× higher scaling overhead',
      'prob-c2-title': 'High Operating Expenses',
      'prob-c2-desc': 'Sorting centers spend 40–60% of their operational budget on manual labor, with rising wages reducing margins further without increasing sorting reliability.',
      'prob-c2-stat': '$4.2B annual industry waste',
      'prob-c3-title': 'Black-Box Operations',
      'prob-c3-desc': 'Customers have zero visibility into when their specific order gets sorted. They are left in the dark until it leaves the final facility.',
      'prob-c3-stat': '68% demand live telemetry',
      'prob-c4-title': 'Rigid Mechanical Systems',
      'prob-c4-desc': 'Old-school optical sorters rely on fixed barcode positions. If a label is smudged or oriented incorrectly, the system fails and halts.',
      'prob-c4-stat': 'Hours to re-align & reset',
      'prob-c5-title': 'Hardware Overhaul Lock-in',
      'prob-c5-desc': 'Most automated systems are hardcoded for one specific product type. Changing products means rewriting PLCs and rebuilding gates.',
      'prob-c5-stat': '1 setup = 1 product category',

      'step-0-title': '1. Optical Acquisition',
      'step-0-desc': 'A high-speed lens captures 1080p frames as packages pass the entry point, using dynamic exposure to handle changing facility lighting.',
      'step-0-tech': 'IMX708 Camera Module · RPi5',
      'step-1-title': '2. Local HSV Segmentation',
      'step-1-desc': 'OpenCV isolates package colors in HSV space and runs contour bounding algorithms locally on a Raspberry Pi 5 to classify targets in 20ms.',
      'step-1-tech': 'OpenCV · HSV Masking · Python',
      'step-2-title': '3. Dual-Beam IR Verification',
      'step-2-desc': 'Sharp GP2Y0A21 IR sensors detect the physical edge of the package, validating its presence and preventing false camera triggers.',
      'step-2-tech': 'IR Sensors Array · ADC Filters',
      'step-3-title': '4. High-Torque PWM Gating',
      'step-3-desc': 'The ESP32 processes sensor interrupts and actuates digital servo gates to custom angles (30°, 90°, 150°) using decelerating ramp curves.',
      'step-3-tech': 'Arduino C++ · MG996R Servos',
      'step-4-title': '5. Async Telemetry & EmailJS',
      'step-4-desc': 'The system streams live counts to Firebase via WebSockets and sends immediate customer email alerts with sorting confirmation.',
      'step-4-tech': 'EmailJS · REST APIs · WebSockets',

      'highlight-0-title': 'Software-Defined Gating',
      'highlight-0-desc': 'To sort different products, you don\'t need to rebuild the conveyor belt. Just adjust the HSV threshold sliders in the software — no physical downtime or hardware swaps required.',
      'highlight-1-title': '100% Audit Traceability',
      'highlight-1-desc': 'Every package sorted writes telemetry data to a low-latency NoSQL cloud store, creating a complete audit trail of performance metrics, sort distributions, and error rates.',
      'highlight-2-title': 'Edge Compute Reliability',
      'highlight-2-desc': 'All computer vision and hardware routing decisions run directly on the Pi 5. If the facility internet drops, the physical sorting conveyor continues running without losing a single frame.',

      'tab-ai': 'Computer Vision', 'tab-embedded': 'Embedded (ESP32)', 'tab-backend': 'Cloud & Backend', 'tab-frontend': 'Dashboard / App', 'tab-cad': 'CAD & Design',
      'tech-ai-0-title': 'Python Compute Thread',
      'tech-ai-0-desc': 'Serves as the main system orchestrator, running a multi-threaded process loop to manage frame acquisition, serial buffers, database sync, and EmailJS calls.',
      'tech-ai-1-title': 'OpenCV Matrix Processing',
      'tech-ai-1-desc': 'Runs local color segmentation, downscaling frames to 320x240, masking HSV channels, and drawing target contours to isolate packages in 20ms.',
      'tech-ai-2-title': 'Vectorized NumPy Logic',
      'tech-ai-2-desc': 'Performs high-speed array masking and contour calculations, bypasses slow standard pixel-loop iterations, and avoids CPU frame-drops.',
      'tech-ai-3-title': 'PySerial Port Listener',
      'tech-ai-3-desc': 'Coordinates double-handshake UART packets at 115200 baud, transmitting sort confirmations and telemetry from the Raspberry Pi to the ESP32.',

      'tech-embedded-0-title': 'ESP32 Microcontroller',
      'tech-embedded-0-desc': 'Handles real-time hardware routines, sensor polling interrupts, servo PWM timing, and local failsafe emergency conveyor halts.',
      'tech-embedded-1-title': 'Asynchronous C++ Firmware',
      'tech-embedded-1-desc': 'Low-level code utilizing non-blocking timers and circular serial buffers to prevent data loss or sorting desynchronizations.',
      'tech-embedded-2-title': 'ESP32Servo & PID Ramps',
      'tech-embedded-2-desc': 'Drives high-torque MG996R servo gates using custom angular acceleration and deceleration routines to mitigate physical gate bounce.',
      'tech-embedded-3-title': 'Analog IR Debounce',
      'tech-embedded-3-desc': 'Filters raw voltage signals from Sharp GP2Y0A21 IR sensors with a moving-average algorithm to eliminate overhead ambient light noise.',

      'tech-backend-0-title': 'Asynchronous EmailJS SDK',
      'tech-backend-0-desc': 'Sends immediate sorting completion alerts directly from the system compute layer using custom-designed HTML email templates.',
      'tech-backend-1-title': 'Firebase Realtime DB',
      'tech-backend-1-desc': 'Serves as a low-latency NoSQL sync layer, updating inventory counts, system logs, and error rates with under 100ms client latency.',
      'tech-backend-2-title': 'FastAPI Rest Endpoint',
      'tech-backend-2-desc': 'Orchestrates cloud writes and analytics compilations, running a lightweight ASGI server for remote diagnostics endpoints.',

      'tech-frontend-0-title': 'Vanilla ES6+ JS',
      'tech-frontend-0-desc': 'Handles the entire dashboard logic, WebSocket streams, CAD WebGL modal initializing, state caching, and responsive DOM rendering.',
      'tech-frontend-1-title': 'Live Chart.js Graphics',
      'tech-frontend-1-desc': 'Renders real-time warehouse analytics, tracking hourly sort ratios, error metrics, and active channel distribution counts.',
      'tech-frontend-2-title': 'State Cache (LocalStorage)',
      'tech-frontend-2-desc': 'Caches system configuration and operator credentials locally to preserve state across browser reloads.',

      'tech-cad-0-title': 'SolidWorks (Parametric CAD)',
      'tech-cad-0-desc': 'All conveyor frames, servo mounting brackets, gate arms, and sensor holders were fully parametric-modeled in SolidWorks 2023. Re-iteration was instant when real-world tolerances diverged by ±0.3mm from the first prototype — just update the master sketch, regenerate, and re-export.',
      'tech-cad-1-title': 'Interactive 3D CAD Modal (Three.js / WebGL)',
      'tech-cad-1-desc': 'The in-browser 3D viewer renders the actual exported STL of the system on this landing page. Built with Three.js r158, it supports full orbit controls, zoom, and per-material color isolation — visitors see the real mechanical assembly, not a pre-made render mockup.',
      'tech-cad-2-title': 'STL / STEP Export Pipeline',
      'tech-cad-2-desc': 'SolidWorks assemblies were exported to STEP for collaboration handoffs and binary STL for browser loading. STL files were decimated from ~2.8MB to under 400KB in MeshLab without perceptible geometry loss, keeping WebGL render times under 80ms on integrated GPUs.',
      'tech-cad-3-title': 'Mechanical Tolerance Engineering',
      'tech-cad-3-desc': 'Every bracket was designed with 0.2mm print tolerances and M3 heat-set insert recesses. Stack-up tolerance analysis guaranteed the gate arm clears the conveyor belt edge at all servo deflection angles from 0° to 135° without mechanical binding.',
      'tech-cad-4-title': 'FDM 3D Printing (PLA+ / PETG)',
      'tech-cad-4-desc': 'Structural mounts were printed in PETG for heat resistance near the motor driver boards, while cosmetic enclosures used PLA+ at 40% gyroid infill. PrusaSlicer profiles were tuned to 0.15mm layer heights to produce smooth bearing surfaces without post-processing.',

      'hw-0-title': 'Raspberry Pi 5 (8GB RAM)', 'hw-0-tag': 'Primary Compute',
      'hw-0-row-0-name': 'CPU', 'hw-0-row-0-val': 'Cortex-A76 Quad-core 2.4GHz',
      'hw-0-row-1-name': 'RAM', 'hw-0-row-1-val': '8GB LPDDR4X',
      'hw-0-row-2-name': 'OS', 'hw-0-row-2-val': 'Raspberry Pi OS (64-bit)',
      'hw-0-row-3-name': 'Interface', 'hw-0-row-3-val': 'CSI Camera, USB 3.0, GPIO 40-pin',

      'hw-1-title': 'Pi Camera Module 3 Wide', 'hw-1-tag': 'Vision Input',
      'hw-1-row-0-name': 'Resolution', 'hw-1-row-0-val': '12.3MP Sony IMX708',
      'hw-1-row-1-name': 'FOV', 'hw-1-row-1-val': '120° wide-angle lens',
      'hw-1-row-2-name': 'Autofocus', 'hw-1-row-2-val': 'Phase-detection AF',
      'hw-1-row-3-name': 'Frame Rate', 'hw-1-row-3-val': '1080p @ 50fps',

      'hw-2-title': 'Sharp GP2Y0A21 IR Sensors', 'hw-2-tag': 'Precision Detection',
      'hw-2-row-0-name': 'Range', 'hw-2-row-0-val': '10 – 80 cm',
      'hw-2-row-1-name': 'Output', 'hw-2-row-1-val': 'Analog voltage (ADC)',
      'hw-2-row-2-name': 'Response', 'hw-2-row-2-val': '38.3 ms update rate',
      'hw-2-row-3-name': 'Config', 'hw-2-row-3-val': '3 sensors, direct gate alignment',

      'hw-3-title': 'MG996R Digital Servo Motors', 'hw-3-tag': 'Gate Actuation',
      'hw-3-row-0-name': 'Torque', 'hw-3-row-0-val': '9.4 kg·cm @ 4.8V',
      'hw-3-row-1-name': 'Speed', 'hw-3-row-1-val': '0.19s / 60° (no load)',
      'hw-3-row-2-name': 'PWM', 'hw-3-row-2-val': '50Hz, 1-2ms pulse',
      'hw-3-row-3-name': 'Quantity', 'hw-3-row-3-val': '3 servos (one per gate)',

      'hw-dia-main': 'Raspberry Pi 5<br><span>Vision Core</span>',
      'hw-dia-side-0': 'Camera<br><span>12MP</span>',
      'hw-dia-side-1': 'Arduino<br><span>Sensor MCU</span>',
      'hw-dia-side-2': 'Firebase<br><span>Cloud</span>',
      'hw-dia-side-3': 'BO Motor<br><span>Actuator</span>',
      'hw-dia-mini-0': 'IR ARRAY [×3]', 'hw-dia-mini-1': 'SERVOS [×3]', 'hw-dia-mini-2': 'DC BELT MOTOR',

      'app-section-label': 'YOUR PACKAGES',
      'app-card-0-status': 'Sorted → Gate B', 'app-card-0-time': 'Just now',
      'app-card-1-status': 'Processing...', 'app-card-1-time': 'In queue',
      'app-card-2-status': 'Pending', 'app-card-2-time': 'In queue',

      'team-0-name': 'Mayank Prasad', 'team-0-role': 'Full Stack Systems', 'team-0-bio': 'Architected FastAPI core, WebSockets dashboard integration, and circular buffer diagnostics logs.',
      'team-1-name': 'Shiv Srivastava', 'team-1-role': 'CAD Design & Tolerancing', 'team-1-bio': 'Modeled parametric motor-plate links and servo gate-arm structural limits in SolidWorks.',
      'team-2-name': 'Ashutosh', 'team-2-role': 'Sourcing & Fabrications', 'team-2-bio': 'Optimized structural print specs (PETG/PLA+) and negotiated active components sourcing.',
      'team-3-name': 'Akash Verma', 'team-3-role': 'CAD Designer & Hardware Assistant', 'team-3-bio': 'Designed multi-gate layout geometry and assisted in hardware assembly and integration.',
      'team-4-name': 'Akshat', 'team-4-role': 'Team Support', 'team-4-bio': 'Provided consistent support to teammates throughout the project, assisting wherever needed to keep the build moving forward.',

      'mentor-0-name': 'Amit Kumar', 'mentor-0-role': 'GCP Cloud Mentor', 'mentor-0-desc': 'Guided optimization of low-latency telemetry pipelines and sync frequencies to Firebase DB.',
      'mentor-1-name': 'Suresh Sawant', 'mentor-1-role': 'Mechanical Design Mentor', 'mentor-1-desc': 'Reviewed parametric alignment tolerances to eliminate conveyor gate-arm friction binds.',

      'use-0-title': 'E-Commerce sorting', 'use-0-desc': 'Instantly identifies packaging colors and routes orders to designated regional carrier bins.',
      'use-1-title': 'Agricultural grading', 'use-1-desc': 'Sorts produce by dimensions and surface quality using real-time contour calculations.',
      'use-2-title': 'Pharmaceutical inspection', 'use-2-desc': 'Validates capsule counts and packages integrity at high speeds, triggering rejection gates.',
      'use-3-title': 'E-Waste separation', 'use-3-desc': 'Classifies hardware by metal cases versus PCB boards for automated recycling streams.',
      'use-4-title': 'Continuous Quality Control', 'use-4-desc': 'Catches surface scratches or misalignments on fabrication lines, halting feeds automatically.',
      'use-5-title': 'Document filing archives', 'use-5-desc': 'Organizes folder files by color-coded tabs, compiling live archive records database.',

      'j-badge': '<span class="badge-dot"></span>3 Weeks of Nonstop Prototyping & Gating · Takumi Delhi Winners (यशस्वी)',
      'j-title-main': 'The Real Story Behind', 'j-title-accent': 'LogiSort Pro 4x',
      'j-sub': 'We didn\'t just assemble off-the-shelf components. We calculated conveyor physics, calibrated analog sensor filters, and vectorized computer vision models in 3 intensive weeks. Here is the raw truth of our journey.',
      'j-anchor-timeline': 'The Timeline', 'j-anchor-camera': 'Camera Core', 'j-anchor-challenges': 'Real Obstacles', 'j-anchor-gallery': 'Media Gallery',
      'j-nav-grind': 'The Grind', 'j-nav-vision': 'Vision Core', 'j-nav-hardtruths': 'The Hard Truths', 'j-nav-gallery': 'Gallery',

      'j-timeline-tag': '<i class="fa-solid fa-clock-rotate-left"></i> The 3-Week Grind',
      'j-timeline-title': 'From Whiteboard Chaos to <span class="gradient-text">First Place</span>',
      'j-timeline-desc': 'There was no perfect project roadmap. It was a rapid, intense path of mathematical modeling, physical prototyping, C++ firmware calibration, and computer vision deployment under strict time pressure.',

      'j-camera-tag': '<i class="fa-solid fa-camera"></i> Vision Core',
      'j-camera-title': 'The Camera <span class="gradient-text">Core</span>',

      'j-challenges-tag': '<i class="fa-solid fa-triangle-exclamation"></i> The Hard Truths',
      'j-challenges-title': 'Real Obstacles & <span class="gradient-text">How We Solved Them</span>',
      'j-challenges-desc': 'Engineering is never a straight line. Here is the unvarnished truth about the major technical roadblocks that threatened to wreck the system, and how we engineered our way out of them.',

      'j-gallery-tag': '<i class="fa-solid fa-images"></i> Media Hub',
      'j-gallery-title': 'Design <span class="gradient-text">Gallery</span>',
      'j-gallery-desc': 'CAD renders, electronics assemblies, software interfaces, process clips, and our hackathon victory — every visual milestone from our 3-week project.',

      'j-time-0-phase': 'Phase 1: Blueprinting & Design', 'j-time-0-title': 'Parametric Blueprinting & Friction Math', 'j-time-0-desc': 'We kicked off the project by modeling conveyor dynamics in SolidWorks. We calculated package sliding friction, belt speeds, and servo tolerances to ensure flawless sorting with zero physical collisions.', 'j-time-0-badge': 'Day 1–3',
      'j-time-1-phase': 'Phase 2: Chassis Fabrication', 'j-time-1-title': 'Chassis Assembly & 3D Printed Brackets', 'j-time-1-desc': 'Sourced aluminum profiles, BO motors, and laser-cut acrylic structures. We set up FDM 3D printers to fabricate custom sensor holders and servo brackets using high-infill PLA+ and PETG.', 'j-time-1-badge': 'Day 4–7',
      'j-time-2-phase': 'Phase 3: Electronics Setup', 'j-time-2-title': 'ESP32 Control Logic & IR Sensor Wiring', 'j-time-2-desc': 'Wired the ESP32 microcontroller with motor drivers and an array of three GP2Y0A21 IR distance sensors. Calibrated sensor drop-off angles and tested basic pulley belt motion under load.', 'j-time-2-badge': 'Day 8–10',
      'j-time-3-phase': 'Phase 4: Actuator Tuning', 'j-time-3-title': 'PWM Gate Deceleration & Moving-Average Filters', 'j-time-3-desc': 'Wrote asynchronous C++ Arduino code to drive MG996R servo gates. Added custom sinusoidal speed-ramps to prevent gate bounce, and implemented moving-average digital noise filtering for IR sensors.', 'j-time-3-badge': 'Day 11–13',
      'j-time-4-phase': 'Phase 5: Vision Integration', 'j-time-4-title': 'Raspberry Pi 5 OpenCV & HSV Segmentation', 'j-time-4-desc': 'Configured the Logitech C270 camera. Ported HSV color masking and contour segmentation to the Raspberry Pi 5, optimizing frame rates from 8 FPS to a smooth 48 FPS via buffer downscaling.', 'j-time-4-badge': 'Day 14–15',
      'j-time-5-phase': 'Phase 6: Delhi Hackathon Win 🏆', 'j-time-5-title': 'System Integration & Takumi Delhi Triumph', 'j-time-5-desc': 'Assembled the final system at the hackathon. Connected FastAPI WebSockets and Firebase telemetry, resolved last-minute UART packet corruption using checksums, and won Best Graphics & Design!', 'j-time-5-badge': 'Day 16 · 🥇 Winners',

      'j-cam-hl-0-title': 'Logitech C270 HD Webcam — 720p 30fps USB Camera',
      'j-cam-hl-0-desc': 'A cost-effective USB webcam providing a clear 720p stream. Its 60° diagonal field of view is calibrated to cover the main input lane, allowing OpenCV to process frames under consistent, locally-lit exposure profiles.',
      'j-cam-hl-1-title': 'OpenCV HSV Color Segmentation',
      'j-cam-hl-1-desc': 'To avoid heavy machine learning models that would lag the Pi CPU, we convert live frames to HSV space, apply dynamic color masks, run morphological close operations to clean noise, and run contour segmentation at 48+ FPS.',

      'j-road-0-header': 'Latency & Frame Drop', 'j-road-0-title': 'CPU Lag & frames in the dirt',
      'j-road-0-issue': '<strong>The Problem:</strong> Processing raw 1080p feeds on the Raspberry Pi CPU caused frame rates to plunge to 8 FPS. Servo gates actuated too late, causing packages to collide and pile up on the main belt.',
      'j-road-0-solution': '<strong>The Solution:</strong> We downscaled frames to 320x240, vectorized HSV masking using optimized NumPy array logic, and multi-threaded the camera read loop — restoring a lag-free 48 FPS stream.',

      'j-road-1-header': 'Serial Communications', 'j-road-1-title': 'UART Data Corruption & Buffer Crashes',
      'j-road-1-issue': '<strong>The Problem:</strong> Telemetry data exchanged between the Pi (Python) and ESP32 (Arduino C++) at 115200 baud dropped packets constantly, causing missed sensor triggers and gates opening at completely wrong times.',
      'j-road-1-solution': '<strong>The Solution:</strong> We built a custom lightweight packet framing protocol with start/stop bytes and a CRC cyclic checksum. Corrupted packets are discarded instantly, and retransmission is triggered without delay.',

      'j-road-2-header': 'Physical Actuators', 'j-road-2-title': 'Servo Gate Bounce & Package Smash',
      'j-road-2-issue': '<strong>The Problem:</strong> High-torque 35kg 180° digital servo gates actuated so fast they bounced violently on limit contact, knocking lighter cardboard boxes back onto the main belt instead of guiding them.',
      'j-road-2-solution': '<strong>The Solution:</strong> We wrote custom deceleration ramp curves in the ESP32 C++ firmware to simulate PID behavior, slowing the gates down right before limit contact to eliminate mechanical bounce.',

      'j-road-3-header': 'Sensor Integration', 'j-road-3-title': 'IR Sensor Interference from Ambient Lights',
      'j-road-3-issue': '<strong>The Problem:</strong> The facility\'s high-frequency overhead fluorescent lights interfered with our GP2Y0A21 IR sensors, producing random voltage spikes and creating false product-presence counts.',
      'j-road-3-solution': '<strong>The Solution:</strong> We 3D-printed physical shrouds to shade the IR sensors from vertical light rays, and wrote a moving-average digital filter in C++ with hysteretic debouncing.',

      'j-gal-0-tag': 'Sourcing', 'j-gal-0-title': 'Sourcing Raw Components', 'j-gal-0-desc': 'Conveyor motor, chassis profiles, control board, and Sharp IR distance sensors sorted on the table.',
      'j-gal-1-tag': 'Embedded', 'j-gal-1-title': 'ESP32 Control Wiring', 'j-gal-1-desc': 'Breadboard prototype wiring for ESP32 and testing Sharp IR distance sensors.',
      'j-gal-2-tag': 'Embedded', 'j-gal-2-title': 'Conveyor Frame Running', 'j-gal-2-desc': 'Conveyor belt frame assembled and running with its geared DC motor drive.',
      'j-gal-3-tag': 'Embedded', 'j-gal-3-title': 'Conveyor Belt Tracking Test', 'j-gal-3-desc': 'Verifying belt alignment and tracking under constant motor velocity.',
      'j-gal-4-tag': 'Embedded', 'j-gal-4-title': 'Conveyor Sensor Holder', 'j-gal-4-desc': 'Sharp IR distance sensors mounted on a support frame for tracking package arrival.',
      'j-gal-5-tag': 'Embedded', 'j-gal-5-title': 'Servo Gate Bracket', 'j-gal-5-desc': 'Close up showing mounting structure for the sorting gate servos.',
      'j-gal-6-tag': 'Embedded', 'j-gal-6-title': 'Electronics & Power Rails', 'j-gal-6-desc': 'Power distributions block wiring to supply ESP32 controls and high current gate servos.',
      'j-gal-7-tag': 'Embedded', 'j-gal-7-title': 'Bench Sensor Testing', 'j-gal-7-desc': 'Calibrating analog voltages from the distance sensor array with static target items.',
      'j-gal-8-tag': 'Embedded', 'j-gal-8-title': 'Servo Deceleration Test', 'j-gal-8-desc': 'Testing smooth gate servo operations to resolve gate deflector bounce.',
      'j-gal-9-tag': 'Embedded', 'j-gal-9-title': 'Conveyor Mechanical Build', 'j-gal-9-desc': 'Full physical frame profiles of the sorting conveyor belt loop.',
      'j-gal-10-tag': 'Vision', 'j-gal-10-title': 'Logitech Camera Mount', 'j-gal-10-desc': 'Logitech camera installed on its elevated structural frame directly above sorting area.',
      'j-gal-11-tag': 'Embedded', 'j-gal-11-title': 'Main Control Box', 'j-gal-11-desc': 'Housing layout box for power supplies, relays, and motor driving modules.',
      'j-gal-12-tag': 'Embedded', 'j-gal-12-title': 'Chassis Structural Plate', 'j-gal-12-desc': 'Precision cut acrylic base support frame holding the conveyor system components.',
      'j-gal-13-tag': 'Embedded', 'j-gal-13-title': 'Conveyor Belt Pulley', 'j-gal-13-desc': 'Conveyor pulley roller bearings and tracking guides adjustments.',
      'j-gal-14-tag': 'Embedded', 'j-gal-14-title': 'Power Interface Routing', 'j-gal-14-desc': 'Wiring harness channels run along the aluminum frame profiles to eliminate noise spikes.',
      'j-gal-15-tag': 'Vision', 'j-gal-15-title': 'HSV Boundary Masking', 'j-gal-15-desc': 'Calibrating color mask limits in OpenCV dynamically under fluorescent lights.',
      'j-gal-16-tag': 'Vision', 'j-gal-16-title': 'Package Color Identification', 'j-gal-16-desc': 'Verifying color threshold reliability with blue target boxes during sorting tests.',
      'j-gal-17-tag': 'Triumph', 'j-gal-17-title': 'Hackathon Booth Setup', 'j-gal-17-desc': 'LogiSort conveyor sorting rig fully assembled on the Delhi Hackathon presentation table.',
      'j-gal-18-tag': 'Triumph', 'j-gal-18-title': 'LogiSort Assembly Detail', 'j-gal-18-desc': 'Detail view showing physical diverter gates, camera frame, and packages on the belt.',
      'j-gal-19-tag': 'Triumph', 'j-gal-19-title': 'Live Sorting Demo', 'j-gal-19-desc': 'LogiSort sorting packages by color dynamically at the national hackathon.',
      'j-gal-20-tag': 'Triumph', 'j-gal-20-title': 'Sorting Actuator Verification', 'j-gal-20-desc': 'Gate servos actuating to direct blue, green, and red packages into sorting zones.',
    }
  };

  function applyLang(lang) {
    const t = T[lang] || T['en'];

    function setFirst(sel, key) {
      const el = document.querySelector(sel);
      if (el && t[key] !== undefined) el.innerHTML = t[key];
    }

    const navLinks = document.querySelectorAll('.nav-links li a');
    const navKeys = ['nav-home', 'nav-problem', 'nav-solution', 'nav-tech', 'nav-hardware', 'nav-webapp', 'nav-team', 'nav-mentor', 'nav-github', 'nav-apps'];
    navLinks.forEach((a, i) => {
      if (a.classList.contains('nav-journey-btn')) {
        if (t['nav-journey']) {
          const ico = a.querySelector('i');
          a.textContent = ' ' + t['nav-journey'];
          if (ico) a.prepend(ico);
        }
        return;
      }
      if (navKeys[i] && t[navKeys[i]]) a.innerHTML = t[navKeys[i]];
    });

    const navCta = document.querySelector('.nav-cta');
    if (navCta) {
      const ico = navCta.querySelector('i');
      const txt = IS_JOURNEY ? (t['nav-back'] || 'Back to Main') : (t['nav-cta'] || 'View 3D Model');
      navCta.innerHTML = ' ' + txt;
      if (ico) navCta.prepend(ico);
    }

    if (!IS_JOURNEY) {
      setFirst('.hero-badge', 'hero-badge');
      const lines = document.querySelectorAll('.hero-title .title-line');
      if (lines[0] && t['hero-title-1']) lines[0].innerHTML = t['hero-title-1'];
      if (lines[1] && t['hero-title-2']) lines[1].innerHTML = t['hero-title-2'];
      if (lines[2] && t['hero-title-3']) lines[2].innerHTML = t['hero-title-3'];
      setFirst('.hero-sub', 'hero-sub');
      const btnSpan = document.querySelector('.btn-primary span');
      if (btnSpan && t['btn-explore']) btnSpan.innerHTML = t['btn-explore'];
      const btnGhost = document.querySelector('.btn-ghost');
      if (btnGhost && t['btn-github']) {
        const svg = btnGhost.querySelector('svg');
        btnGhost.innerHTML = ' ' + t['btn-github'];
        if (svg) btnGhost.prepend(svg);
      }
      setFirst('.scroll-indicator span', 'scroll-hint');

      const statLabels = document.querySelectorAll('.stat-label');
      statLabels.forEach((el, i) => {
        if (t[`stat-${i}`]) el.innerHTML = t[`stat-${i}`];
      });

      function setSec(id, tagKey, titleKey, descKey) {
        const sec = document.getElementById(id);
        if (!sec) return;
        const tag = sec.querySelector('.section-tag');
        const h2 = sec.querySelector('.section-title');
        const dsc = sec.querySelector('.section-desc');
        if (tag && t[tagKey]) tag.innerHTML = t[tagKey];
        if (h2 && t[titleKey]) h2.innerHTML = t[titleKey];
        if (dsc && t[descKey]) dsc.innerHTML = t[descKey];
      }

      setSec('problem', 'problem-tag', 'problem-title', 'problem-desc');
      setSec('solution', 'solution-tag', 'solution-title', 'solution-desc');
      setSec('tech', 'tech-tag', 'tech-title', 'tech-desc');
      setSec('hardware', 'hardware-tag', 'hardware-title', 'hardware-desc');
      setSec('webapp', 'webapp-tag', 'webapp-title', 'webapp-desc');
      setSec('team', 'team-tag', 'team-title', null);
      setSec('mentors', 'mentors-tag', 'mentors-title', null);
      setSec('github', 'github-tag', 'github-title', null);
      setSec('uses', 'uses-tag', 'uses-title', 'uses-desc');

      const problemCards = document.querySelectorAll('.problem-card');
      problemCards.forEach((card, idx) => {
        const h3 = card.querySelector('h3');
        const p = card.querySelector('p');
        const stat = card.querySelector('.problem-stat');
        if (h3 && t[`prob-c${idx}-title`]) h3.innerHTML = t[`prob-c${idx}-title`];
        if (p && t[`prob-c${idx}-desc`]) p.innerHTML = t[`prob-c${idx}-desc`];
        if (stat && t[`prob-c${idx}-stat`]) stat.innerHTML = t[`prob-c${idx}-stat`];
      });

      const steps = document.querySelectorAll('.pipeline-step');
      steps.forEach((el, idx) => {
        const h3 = el.querySelector('h3');
        const p = el.querySelector('p');
        const tech = el.querySelector('.step-tech');
        if (h3 && t[`step-${idx}-title`]) h3.innerHTML = t[`step-${idx}-title`];
        if (p && t[`step-${idx}-desc`]) p.innerHTML = t[`step-${idx}-desc`];
        if (tech && t[`step-${idx}-tech`]) tech.innerHTML = t[`step-${idx}-tech`];
      });

      const highlights = document.querySelectorAll('.solution-highlight .highlight-card');
      highlights.forEach((el, idx) => {
        const h3 = el.querySelector('h3');
        const p = el.querySelector('p');
        if (h3 && t[`highlight-${idx}-title`]) h3.innerHTML = t[`highlight-${idx}-title`];
        if (p && t[`highlight-${idx}-desc`]) p.innerHTML = t[`highlight-${idx}-desc`];
      });

      const tabMap = { ai: 'tab-ai', embedded: 'tab-embedded', backend: 'tab-backend', frontend: 'tab-frontend', cad: 'tab-cad' };
      document.querySelectorAll('.tech-tabs .tab-btn').forEach(btn => {
        const k = tabMap[btn.dataset.tab];
        if (k && t[k]) btn.innerHTML = t[k];
      });

      const pKeys = ['ai', 'embedded', 'backend', 'frontend', 'cad'];
      pKeys.forEach(pId => {
        const items = document.querySelectorAll(`#tab-${pId} .tech-item`);
        items.forEach((item, idx) => {
          const h4 = item.querySelector('h4');
          const p = item.querySelector('p');
          if (h4 && t[`tech-${pId}-${idx}-title`]) h4.innerHTML = t[`tech-${pId}-${idx}-title`];
          if (p && t[`tech-${pId}-${idx}-desc`]) p.innerHTML = t[`tech-${pId}-${idx}-desc`];
        });
      });

      const specCards = document.querySelectorAll('.hw-specs .spec-card');
      specCards.forEach((card, idx) => {
        const h4 = card.querySelector('h4');
        const tag = card.querySelector('.spec-tag');
        if (h4 && t[`hw-${idx}-title`]) h4.innerHTML = t[`hw-${idx}-title`];
        if (tag && t[`hw-${idx}-tag`]) tag.innerHTML = t[`hw-${idx}-tag`];

        const rows = card.querySelectorAll('.spec-row');
        rows.forEach((row, rIdx) => {
          const span = row.querySelector('span');
          const strong = row.querySelector('strong');
          if (span && t[`hw-${idx}-row-${rIdx}-name`]) span.innerHTML = t[`hw-${idx}-row-${rIdx}-name`];
          if (strong && t[`hw-${idx}-row-${rIdx}-val`]) strong.innerHTML = t[`hw-${idx}-row-${rIdx}-val`];
        });
      });

      const mainLabel = document.querySelector('.main-node .hw-label');
      if (mainLabel && t['hw-dia-main']) mainLabel.innerHTML = t['hw-dia-main'];

      const sideLabels = document.querySelectorAll('.side-node .hw-label');
      sideLabels.forEach((el, idx) => {
        if (t[`hw-dia-side-${idx}`]) el.innerHTML = t[`hw-dia-side-${idx}`];
      });

      const miniLabels = document.querySelectorAll('.sub-nodes .hw-mini');
      miniLabels.forEach((el, idx) => {
        if (t[`hw-dia-mini-${idx}`]) el.innerHTML = t[`hw-dia-mini-${idx}`];
      });

      const appSectionLabel = document.querySelector('.app-section-label');
      if (appSectionLabel && t['app-section-label']) appSectionLabel.innerHTML = t['app-section-label'];

      const appCards = document.querySelectorAll('.app-package-card');
      appCards.forEach((card, idx) => {
        const status = card.querySelector('.pkg-status');
        const time = card.querySelector('.pkg-time');
        if (status && t[`app-card-${idx}-status`]) status.innerHTML = t[`app-card-${idx}-status`];
        if (time && t[`app-card-${idx}-time`]) time.innerHTML = t[`app-card-${idx}-time`];
      });

      const teamCards = document.querySelectorAll('.team-grid .team-card');
      teamCards.forEach((card, idx) => {
        const h3 = card.querySelector('h3');
        const role = card.querySelector('.team-role');
        const bio = card.querySelector('.team-bio');
        if (h3 && t[`team-${idx}-name`]) h3.innerHTML = t[`team-${idx}-name`];
        if (role && t[`team-${idx}-role`]) role.innerHTML = t[`team-${idx}-role`];
        if (bio && t[`team-${idx}-bio`]) bio.innerHTML = t[`team-${idx}-bio`];
      });

      const mentorCards = document.querySelectorAll('.mentors-grid .mentor-card');
      mentorCards.forEach((card, idx) => {
        const h3 = card.querySelector('h3');
        const role = card.querySelector('.mentor-role');
        const desc = card.querySelector('.mentor-desc');
        if (h3 && t[`mentor-${idx}-name`]) h3.innerHTML = t[`mentor-${idx}-name`];
        if (role && t[`mentor-${idx}-role`]) role.innerHTML = t[`mentor-${idx}-role`];
        if (desc && t[`mentor-${idx}-desc`]) desc.innerHTML = t[`mentor-${idx}-desc`];
      });

      const useCards = document.querySelectorAll('.uses-grid .use-card');
      useCards.forEach((card, idx) => {
        const h3 = card.querySelector('h3');
        const p = card.querySelector('p');
        if (h3 && t[`use-${idx}-title`]) h3.innerHTML = t[`use-${idx}-title`];
        if (p && t[`use-${idx}-desc`]) p.innerHTML = t[`use-${idx}-desc`];
      });
    }

    if (IS_JOURNEY) {
      setFirst('.j-hero-badge', 'j-badge');
      const jTitle = document.querySelector('.j-hero-title');
      if (jTitle && t['j-title-main']) {
        const span = jTitle.querySelector('span, .gradient-text');
        if (span) {
          let firstTextNodeFound = false;
          jTitle.childNodes.forEach(n => {
            if (n.nodeType === 3) {
              if (!firstTextNodeFound) {
                n.textContent = t['j-title-main'] + ' ';
                firstTextNodeFound = true;
              } else {
                n.textContent = '';
              }
            }
          });
          span.innerHTML = t['j-title-accent'] || 'LogiSort Pro 4x';
        }
      }
      setFirst('.j-hero-sub', 'j-sub');
      const anchors = document.querySelectorAll('.j-anchor-btn');
      const akeys = ['j-anchor-timeline', 'j-anchor-camera', 'j-anchor-challenges', 'j-anchor-gallery'];
      anchors.forEach((a, i) => {
        if (akeys[i] && t[akeys[i]]) {
          const ico = a.querySelector('i');
          a.innerHTML = ' ' + t[akeys[i]];
          if (ico) a.prepend(ico);
        }
      });
      const pillMap = { timeline: 'j-nav-grind', camera: 'j-nav-vision', challenges: 'j-nav-hardtruths', gallery: 'j-nav-gallery' };
      document.querySelectorAll('.j-nav-pill').forEach(pill => {
        const k = pillMap[pill.dataset.section];
        if (k && t[k]) {
          const ico = pill.querySelector('i');
          pill.innerHTML = ' ' + t[k];
          if (ico) pill.prepend(ico);
        }
      });

      function setJSec(id, tagKey, titleKey, descKey) {
        const sec = document.getElementById(id);
        if (!sec) return;
        const tag = sec.querySelector('.section-tag');
        const h2 = sec.querySelector('.section-title');
        const dsc = sec.querySelector('.section-desc');
        if (tag && t[tagKey]) tag.innerHTML = t[tagKey];
        if (h2 && t[titleKey]) h2.innerHTML = t[titleKey];
        if (dsc && t[descKey]) dsc.innerHTML = t[descKey];
      }
      setJSec('timeline', 'j-timeline-tag', 'j-timeline-title', 'j-timeline-desc');
      setJSec('camera', 'j-camera-tag', 'j-camera-title', 'j-camera-desc');
      setJSec('challenges', 'j-challenges-tag', 'j-challenges-title', 'j-challenges-desc');
      setJSec('gallery', 'j-gallery-tag', 'j-gallery-title', 'j-gallery-desc');

      const tContainers = document.querySelectorAll('.timeline .t-container');
      tContainers.forEach((container, idx) => {
        const phase = container.querySelector('.t-phase-label');
        const h3 = container.querySelector('h3');
        const p = container.querySelector('p');
        const badge = container.querySelector('.t-step-badge');
        if (phase && t[`j-time-${idx}-phase`]) phase.innerHTML = t[`j-time-${idx}-phase`];
        if (h3 && t[`j-time-${idx}-title`]) h3.innerHTML = t[`j-time-${idx}-title`];
        if (p && t[`j-time-${idx}-desc`]) p.innerHTML = t[`j-time-${idx}-desc`];
        if (badge && t[`j-time-${idx}-badge`]) {
          const icon = badge.querySelector('i');
          badge.innerHTML = t[`j-time-${idx}-badge`];
          if (icon) badge.prepend(icon);
        }
      });

      const jCamHighlights = document.querySelectorAll('.cam-info .highlight-card');
      jCamHighlights.forEach((card, idx) => {
        const h3 = card.querySelector('h3');
        const p = card.querySelector('p');
        if (h3 && t[`j-cam-hl-${idx}-title`]) h3.innerHTML = t[`j-cam-hl-${idx}-title`];
        if (p && t[`j-cam-hl-${idx}-desc`]) p.innerHTML = t[`j-cam-hl-${idx}-desc`];
      });

      const logCards = document.querySelectorAll('.log-grid .log-card');
      logCards.forEach((card, idx) => {
        const header = card.querySelector('.log-card-header');
        const h3 = card.querySelector('h3');
        const issue = card.querySelector('.issue');
        const solution = card.querySelector('.solution');
        if (header && t[`j-road-${idx}-header`]) {
          const icon = header.querySelector('i');
          header.innerHTML = t[`j-road-${idx}-header`];
          if (icon) header.prepend(icon);
        }
        if (h3 && t[`j-road-${idx}-title`]) h3.innerHTML = t[`j-road-${idx}-title`];
        if (issue && t[`j-road-${idx}-issue`]) issue.innerHTML = t[`j-road-${idx}-issue`];
        if (solution && t[`j-road-${idx}-solution`]) solution.innerHTML = t[`j-road-${idx}-solution`];
      });

      const galleryItems = document.querySelectorAll('.gallery-grid .gallery-item');
      galleryItems.forEach((item, idx) => {
        const tag = item.querySelector('.gallery-tag');
        const h3 = item.querySelector('h3');
        const p = item.querySelector('p');
        if (tag && t[`j-gal-${idx}-tag`]) tag.innerHTML = t[`j-gal-${idx}-tag`];
        if (h3 && t[`j-gal-${idx}-title`]) h3.innerHTML = t[`j-gal-${idx}-title`];
        if (p && t[`j-gal-${idx}-desc`]) p.innerHTML = t[`j-gal-${idx}-desc`];
      });
    }

    localStorage.setItem(LANG_KEY, lang);
    document.querySelectorAll('.lang-opt').forEach(btn => btn.classList.toggle('active', btn.dataset.lang === lang));
    document.documentElement.lang = lang === 'mr' ? 'mr' : lang === 'hi' ? 'hi' : 'en';
  }

  const saved = localStorage.getItem(LANG_KEY) || 'en';
  applyLang(saved);
  document.querySelectorAll('.lang-opt').forEach(btn => btn.addEventListener('click', () => applyLang(btn.dataset.lang)));
})();
