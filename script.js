/* ========================================
   NI8OWL — script.js
   Three.js, GSAP, Animations, Interactions
   ======================================== */

// Register GSAP plugins
if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
} else {
  console.log('GSAP or ScrollTrigger is missing');
}

/* ===== LOADER ===== */
function initLoader() {
  const bar = document.getElementById('loaderBar');
  const percent = document.getElementById('loaderPercent');
  const loader = document.getElementById('loader');

  // Loader canvas particles
  const canvas = document.getElementById('loaderCanvas');
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const loaderParticles = [];
  for (let i = 0; i < 80; i++) {
    loaderParticles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2 + 0.5,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5 - 0.2,
      alpha: Math.random() * 0.6 + 0.2,
      color: Math.random() > 0.5 ? '#c9a227' : '#ff8c00'
    });
  }

  function drawLoaderParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    loaderParticles.forEach(p => {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      p.x += p.vx;
      p.y += p.vy;
      if (p.y < 0) p.y = canvas.height;
      if (p.x < 0) p.x = canvas.width;
      if (p.x > canvas.width) p.x = 0;
    });
    if (!loaderDone) requestAnimationFrame(drawLoaderParticles);
  }
  drawLoaderParticles();

  let progress = 0;
  let loaderDone = false;
  const interval = setInterval(() => {
    progress += Math.random() * 3 + 1;
    if (progress >= 100) {
      progress = 100;
      clearInterval(interval);
      setTimeout(exitLoader, 400);
    }
    if (bar) bar.style.width = progress + '%';
    if (percent) percent.textContent = Math.floor(progress) + '%';
  }, 40);

  function exitLoader() {
    loaderDone = true;
    if (typeof gsap !== 'undefined') {
      gsap.to(loader, {
        opacity: 0,
        scale: 1.05,
        duration: 1,
        ease: 'power2.inOut',
        onComplete: () => {
          if (loader) loader.style.display = 'none';
          initMainAnimations();
        }
      });
    } else {
      if (loader) loader.style.opacity = 0;
      setTimeout(() => {
        if (loader) loader.style.display = 'none';
        initMainAnimations();
      }, 1000);
    }
  }
}
initLoader();

/* ===== HERO THREE.JS ===== */
function initHeroCanvas() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setSize(canvas.offsetWidth, canvas.offsetHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 1);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, canvas.offsetWidth / canvas.offsetHeight, 0.1, 1000);
  camera.position.set(0, 0, 5);

  // Particle system
  const geometry = new THREE.BufferGeometry();
  const count = 3000;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);

  const goldColor = new THREE.Color(0xc9a227);
  const amberColor = new THREE.Color(0xff8c00);
  const whiteColor = new THREE.Color(0xffffff);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 20;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 20;

    const c = Math.random();
    const chosen = c < 0.5 ? goldColor : c < 0.8 ? amberColor : whiteColor;
    colors[i * 3] = chosen.r;
    colors[i * 3 + 1] = chosen.g;
    colors[i * 3 + 2] = chosen.b;
    sizes[i] = Math.random() * 3 + 0.5;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

  const material = new THREE.PointsMaterial({
    size: 0.08,
    vertexColors: true,
    transparent: true,
    opacity: 0.7,
    sizeAttenuation: true
  });

  const particles = new THREE.Points(geometry, material);
  scene.add(particles);

  // Ambient light rings
  const ringGeometry = new THREE.TorusGeometry(3, 0.02, 16, 100);
  const ringMaterial = new THREE.MeshBasicMaterial({ color: 0xc9a227, transparent: true, opacity: 0.1 });
  const ring1 = new THREE.Mesh(ringGeometry, ringMaterial);
  const ring2 = new THREE.Mesh(ringGeometry, new THREE.MeshBasicMaterial({ color: 0xff8c00, transparent: true, opacity: 0.07 }));
  ring2.scale.setScalar(1.5);
  scene.add(ring1, ring2);

  // Grid floor
  const gridHelper = new THREE.GridHelper(30, 30, 0xc9a227, 0x2a1800);
  gridHelper.position.y = -4;
  gridHelper.material.transparent = true;
  gridHelper.material.opacity = 0.2;
  scene.add(gridHelper);

  // Mouse parallax
  let mouseX = 0, mouseY = 0;
  document.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 0.5;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 0.5;
  });

  let time = 0;
  function animate() {
    requestAnimationFrame(animate);
    time += 0.005;

    particles.rotation.y = time * 0.05;
    particles.rotation.x = Math.sin(time * 0.1) * 0.1;

    ring1.rotation.x = time * 0.3;
    ring1.rotation.z = time * 0.2;
    ring2.rotation.x = -time * 0.2;
    ring2.rotation.y = time * 0.3;

    camera.position.x += (mouseX - camera.position.x) * 0.05;
    camera.position.y += (-mouseY - camera.position.y) * 0.05;
    camera.lookAt(scene.position);

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    const w = canvas.offsetWidth;
    const h = canvas.offsetHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  });
}

/* ===== NIGHTLIFE 3D CANVAS ===== */
function initNightlifeCanvas() {
  const canvas = document.getElementById('nightlifeCanvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setSize(canvas.offsetWidth, canvas.offsetHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 1);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, canvas.offsetWidth / canvas.offsetHeight, 0.1, 1000);
  camera.position.set(0, 0, 6);

  // Disco sphere
  const sphereGeo = new THREE.IcosahedronGeometry(2, 2);
  const sphereMat = new THREE.MeshBasicMaterial({
    color: 0xc9a227,
    wireframe: true,
    transparent: true,
    opacity: 0.3
  });
  const discoBall = new THREE.Mesh(sphereGeo, sphereMat);
  scene.add(discoBall);

  // Inner solid sphere
  const innerGeo = new THREE.IcosahedronGeometry(1.8, 1);
  const innerMat = new THREE.MeshBasicMaterial({ color: 0x1a1000, transparent: true, opacity: 0.8 });
  scene.add(new THREE.Mesh(innerGeo, innerMat));

  // Surrounding particles
  const pGeo = new THREE.BufferGeometry();
  const pCount = 2000;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = 3 + Math.random() * 5;
    pPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    pPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    pPos[i * 3 + 2] = r * Math.cos(phi);
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({ color: 0xc9a227, size: 0.06, transparent: true, opacity: 0.5 });
  scene.add(new THREE.Points(pGeo, pMat));

  // Laser beams
  const laserGeometries = [];
  const laserColors = [0xc9a227, 0xff8c00, 0xffd700, 0xffa500];
  for (let i = 0; i < 6; i++) {
    const points = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(
      (Math.random() - 0.5) * 15,
      (Math.random() - 0.5) * 10,
      (Math.random() - 0.5) * 5
    )];
    const lGeo = new THREE.BufferGeometry().setFromPoints(points);
    const lMat = new THREE.LineBasicMaterial({ color: laserColors[i % 4], transparent: true, opacity: 0.3 });
    scene.add(new THREE.Line(lGeo, lMat));
    laserGeometries.push({ geo: lGeo, mat: lMat });
  }

  let time = 0;
  function animate() {
    requestAnimationFrame(animate);
    time += 0.008;

    discoBall.rotation.y = time * 0.3;
    discoBall.rotation.x = time * 0.1;

    // Pulsate sphere color
    const hue = (time * 30) % 360;
    sphereMat.opacity = 0.2 + Math.sin(time * 2) * 0.1;

    // Rotate camera
    camera.position.x = Math.sin(time * 0.3) * 1;
    camera.position.y = Math.cos(time * 0.2) * 0.5;
    camera.lookAt(scene.position);

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    const w = canvas.offsetWidth;
    const h = canvas.offsetHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  });
}

/* ===== CUSTOM CURSOR ===== */
function initCursor() {
  const glow = document.getElementById('cursorGlow');
  const dot = document.getElementById('cursorDot');
  let cx = 0, cy = 0;

  document.addEventListener('mousemove', (e) => {
    cx = e.clientX;
    cy = e.clientY;
    dot.style.left = cx + 'px';
    dot.style.top = cy + 'px';
  });

  function animateGlow() {
    const glowX = parseFloat(glow.style.left || 0);
    const glowY = parseFloat(glow.style.top || 0);
    glow.style.left = (glowX + (cx - glowX) * 0.1) + 'px';
    glow.style.top = (glowY + (cy - glowY) * 0.1) + 'px';
    requestAnimationFrame(animateGlow);
  }
  animateGlow();

  // Scale on hoverable elements
  document.querySelectorAll('a, button, .exp-card, .gal-item, .social-card').forEach(el => {
    el.addEventListener('mouseenter', () => {
      glow.style.width = '80px';
      glow.style.height = '80px';
      dot.style.transform = 'translate(-50%, -50%) scale(1.5)';
    });
    el.addEventListener('mouseleave', () => {
      glow.style.width = '40px';
      glow.style.height = '40px';
      dot.style.transform = 'translate(-50%, -50%) scale(1)';
    });
  });
}

/* ===== NAVBAR ===== */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 80) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });
}

/* ===== HAMBURGER ===== */
window.closeMobileMenu = function () {
  document.getElementById('mobileMenu').classList.remove('open');
};

document.getElementById('hamburger').addEventListener('click', () => {
  document.getElementById('mobileMenu').classList.toggle('open');
});

/* ===== SCROLL REVEAL ===== */
function initScrollReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('[data-scroll-reveal]').forEach(el => observer.observe(el));
}

/* ===== COUNTERS ===== */
function initCounters() {
  const counters = document.querySelectorAll('.counter-num');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !entry.target.dataset.done) {
        entry.target.dataset.done = '1';
        const target = parseInt(entry.target.dataset.target);
        let current = 0;
        const step = target / 60;
        const timer = setInterval(() => {
          current += step;
          if (current >= target) {
            current = target;
            clearInterval(timer);
          }
          entry.target.textContent = Math.floor(current);
        }, 20);
      }
    });
  }, { threshold: 0.3 });

  counters.forEach(c => observer.observe(c));
}

/* ===== HERO PARTICLES (CSS) ===== */
function initHeroParticles() {
  const container = document.getElementById('heroParticles');
  for (let i = 0; i < 50; i++) {
    const p = document.createElement('div');
    p.style.cssText = `
      position: absolute;
      width: ${Math.random() * 3 + 1}px;
      height: ${Math.random() * 3 + 1}px;
      border-radius: 50%;
      background: ${Math.random() > 0.5 ? '#c9a227' : '#ff8c00'};
      left: ${Math.random() * 100}%;
      top: ${Math.random() * 100}%;
      opacity: ${Math.random() * 0.6 + 0.2};
      animation: floatParticle ${Math.random() * 8 + 4}s ease-in-out infinite;
      animation-delay: ${Math.random() * 4}s;
      box-shadow: 0 0 ${Math.random() * 6 + 2}px currentColor;
    `;
    container.appendChild(p);
  }

  // Add CSS for float animation
  if (!document.getElementById('particleStyles')) {
    const style = document.createElement('style');
    style.id = 'particleStyles';
    style.textContent = `
      @keyframes floatParticle {
        0%, 100% { transform: translateY(0) translateX(0); opacity: 0.3; }
        33% { transform: translateY(-30px) translateX(10px); opacity: 0.8; }
        66% { transform: translateY(-10px) translateX(-10px); opacity: 0.5; }
      }
    `;
    document.head.appendChild(style);
  }
}

/* ===== GSAP SCROLL ANIMATIONS ===== */
function initGSAPAnimations() {
  if (typeof gsap === 'undefined') return;
  // Hero parallax
  gsap.to('#heroContent', {
    y: 150,
    opacity: 0.3,
    ease: 'none',
    scrollTrigger: {
      trigger: '#hero',
      start: 'top top',
      end: 'bottom top',
      scrub: true
    }
  });

  // About section
  gsap.from('.about-card', {
    scale: 0.8,
    opacity: 0,
    stagger: 0.15,
    duration: 0.8,
    ease: 'back.out(1.7)',
    scrollTrigger: {
      trigger: '#about',
      start: 'top 70%'
    }
  });

  // Gallery items
  gsap.from('.gal-item', {
    opacity: 0,
    scale: 0.95,
    stagger: 0.05,
    duration: 0.6,
    scrollTrigger: {
      trigger: '#gallery',
      start: 'top 70%'
    }
  });

  // Exp cards
  gsap.from('.exp-card', {
    y: 50,
    opacity: 0,
    stagger: 0.08,
    duration: 0.6,
    scrollTrigger: {
      trigger: '#experiences',
      start: 'top 70%'
    }
  });

  // Events
  gsap.from('.event-item', {
    x: -30,
    opacity: 0,
    stagger: 0.1,
    duration: 0.6,
    scrollTrigger: {
      trigger: '#events',
      start: 'top 70%'
    }
  });

  // Nightlife parallax
  gsap.to('#nightlifeCanvas', {
    y: -80,
    ease: 'none',
    scrollTrigger: {
      trigger: '#nightlife3d',
      start: 'top bottom',
      end: 'bottom top',
      scrub: true
    }
  });
}

/* ===== BOOKING SUBMIT ===== */
window.submitBooking = function () {
  const inputs = document.querySelectorAll('.luxury-input');
  let hasName = false, hasPhone = false;

  inputs.forEach(input => {
    if (input.placeholder && input.placeholder.includes('Name')) {
      if (input.value.trim()) hasName = true;
    }
    if (input.type === 'tel') {
      if (input.value.trim()) hasPhone = true;
    }
  });

  const btn = document.querySelector('.form-buttons .btn-gold');
  const originalText = btn.textContent;

  if (!hasName || !hasPhone) {
    btn.textContent = 'FILL REQUIRED FIELDS';
    btn.style.background = 'linear-gradient(135deg, #8b0000, #cc0000)';
    setTimeout(() => {
      btn.textContent = originalText;
      btn.style.background = '';
    }, 2000);
    return;
  }

  btn.textContent = '✓ RESERVATION CONFIRMED';
  btn.style.background = 'linear-gradient(135deg, #1a5c1a, #28a428)';
  setTimeout(() => {
    btn.textContent = originalText;
    btn.style.background = '';
  }, 3000);
};

/* ===== SMOOTH SCROLL ===== */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

/* ===== INIT ALL ===== */
function initMainAnimations() {
  initHeroCanvas();
  initNightlifeCanvas();
  initCursor();
  initNavbar();
  initScrollReveal();
  initCounters();
  initHeroParticles();
  initGSAPAnimations();
  initSmoothScroll();

  // Hero logo hover glow effect
  const heroLogo = document.getElementById('heroLogo');
  if (heroLogo) {
    heroLogo.addEventListener('mousemove', (e) => {
      const rect = heroLogo.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) / rect.width;
      const y = (e.clientY - rect.top - rect.height / 2) / rect.height;
      heroLogo.style.transform = `perspective(500px) rotateX(${-y * 10}deg) rotateY(${x * 10}deg) scale(1.05)`;
    });
    heroLogo.addEventListener('mouseleave', () => {
      heroLogo.style.transform = '';
    });
  }
}

// Handle resize
window.addEventListener('resize', () => {
  ScrollTrigger.refresh();
});
