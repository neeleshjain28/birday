/* ============================================================
   PAGE LOAD CURTAIN
   ============================================================ */
window.addEventListener('load', () => {
  const curtain = document.getElementById('curtain');
  setTimeout(() => curtain.classList.add('hide'), 900);
  launchConfetti(140);
});

/* ============================================================
   FLOATING BACKGROUND ELEMENTS (balloons / hearts / stars / gifts)
   ============================================================ */
(function seedFloatingLayer(){
  const layer = document.getElementById('floatingLayer');
  const glyphs = ['🎈','✨','⭐','💛','🎁','🫧','💫'];
  const count = window.innerWidth < 700 ? 14 : 24;

  for (let i = 0; i < count; i++) {
    const el = document.createElement('span');
    el.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
    const size = 14 + Math.random() * 20;
    el.style.left = Math.random() * 100 + 'vw';
    el.style.fontSize = size + 'px';
    el.style.setProperty('--drift', (Math.random() * 160 - 80) + 'px');
    el.style.animationDuration = (14 + Math.random() * 16) + 's';
    el.style.animationDelay = (Math.random() * 20) + 's';
    layer.appendChild(el);
  }
})();

/* ============================================================
   AMBIENT PARTICLE CANVAS (sparkles drifting + mouse trail)
   ============================================================ */
const pCanvas = document.getElementById('particleCanvas');
const pCtx = pCanvas.getContext('2d');
let pw, ph;
function resizeParticleCanvas(){
  pw = pCanvas.width = window.innerWidth;
  ph = pCanvas.height = window.innerHeight;
}
resizeParticleCanvas();
window.addEventListener('resize', resizeParticleCanvas);

const ambientParticles = [];
const AMBIENT_COUNT = window.innerWidth < 700 ? 40 : 80;
for (let i = 0; i < AMBIENT_COUNT; i++){
  ambientParticles.push({
    x: Math.random() * pw,
    y: Math.random() * ph,
    r: Math.random() * 1.6 + 0.4,
    vy: Math.random() * 0.15 + 0.03,
    vx: (Math.random() - 0.5) * 0.08,
    a: Math.random() * 0.6 + 0.2,
    tw: Math.random() * Math.PI * 2
  });
}

const trailParticles = [];
let mouseX = pw / 2, mouseY = ph / 2;
window.addEventListener('mousemove', (e) => {
  mouseX = e.clientX; mouseY = e.clientY;
  for (let i = 0; i < 2; i++){
    trailParticles.push({
      x: mouseX + (Math.random() - 0.5) * 6,
      y: mouseY + (Math.random() - 0.5) * 6,
      r: Math.random() * 2 + 0.6,
      life: 1,
      vx: (Math.random() - 0.5) * 0.6,
      vy: (Math.random() - 0.5) * 0.6 - 0.2
    });
  }
  if (trailParticles.length > 160) trailParticles.splice(0, trailParticles.length - 160);

  const dot = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  if (dot && ring){
    dot.style.left = mouseX + 'px'; dot.style.top = mouseY + 'px';
    ring.style.left = mouseX + 'px'; ring.style.top = mouseY + 'px';
  }
});

function animateParticles(){
  pCtx.clearRect(0, 0, pw, ph);

  // ambient starfield
  ambientParticles.forEach(p => {
    p.tw += 0.02;
    const alpha = p.a * (0.6 + 0.4 * Math.sin(p.tw));
    pCtx.beginPath();
    pCtx.fillStyle = `rgba(232,199,102,${alpha})`;
    pCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    pCtx.fill();
    p.y -= p.vy; p.x += p.vx;
    if (p.y < -10){ p.y = ph + 10; p.x = Math.random() * pw; }
  });

  // mouse light trail
  for (let i = trailParticles.length - 1; i >= 0; i--){
    const t = trailParticles[i];
    t.life -= 0.02; t.x += t.vx; t.y += t.vy;
    if (t.life <= 0){ trailParticles.splice(i, 1); continue; }
    pCtx.beginPath();
    pCtx.fillStyle = `rgba(255,233,168,${t.life * 0.7})`;
    pCtx.shadowColor = 'rgba(232,199,102,.8)';
    pCtx.shadowBlur = 8;
    pCtx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
    pCtx.fill();
    pCtx.shadowBlur = 0;
  }

  requestAnimationFrame(animateParticles);
}
animateParticles();

/* ============================================================
   CUSTOM CURSOR RING FOLLOW + HOVER SCALE
   ============================================================ */
const ring = document.getElementById('cursorRing');
document.querySelectorAll('a, button, .gallery-item, .btn').forEach(el => {
  el.addEventListener('mouseenter', () => ring && ring.classList.add('cursor-hover'));
  el.addEventListener('mouseleave', () => ring && ring.classList.remove('cursor-hover'));
});
document.addEventListener('mousedown', () => { if (ring) ring.style.transform = 'translate(-50%,-50%) scale(0.8)'; });
document.addEventListener('mouseup', () => { if (ring) ring.style.transform = 'translate(-50%,-50%) scale(1)'; });

/* sparkle burst on click */
document.addEventListener('click', (e) => {
  sparkleExplosion(e.clientX, e.clientY);
});
function sparkleExplosion(x, y){
  const n = 14;
  for (let i = 0; i < n; i++){
    const angle = (Math.PI * 2 * i) / n;
    const speed = 2 + Math.random() * 2.5;
    trailParticles.push({
      x, y,
      r: Math.random() * 2 + 1,
      life: 1,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed
    });
  }
}

/* ============================================================
   CONFETTI CANVAS
   ============================================================ */
const cCanvas = document.getElementById('confettiCanvas');
const cCtx = cCanvas.getContext('2d');
function resizeConfettiCanvas(){
  cCanvas.width = window.innerWidth;
  cCanvas.height = window.innerHeight;
}
resizeConfettiCanvas();
window.addEventListener('resize', resizeConfettiCanvas);

const confettiColors = ['#e8c766', '#ffe9a8', '#b8892f', '#2c3f9e', '#f4efe2', '#e0507a'];
let confettiPieces = [];
let confettiRunning = false;

function launchConfetti(amount = 100){
  for (let i = 0; i < amount; i++){
    confettiPieces.push({
      x: Math.random() * cCanvas.width,
      y: -20 - Math.random() * cCanvas.height * 0.4,
      w: 6 + Math.random() * 6,
      h: 4 + Math.random() * 8,
      color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
      rot: Math.random() * 360,
      vRot: (Math.random() - 0.5) * 10,
      vy: 2 + Math.random() * 3,
      vx: (Math.random() - 0.5) * 2,
      life: 0,
      maxLife: 260 + Math.random() * 120
    });
  }
  if (!confettiRunning){ confettiRunning = true; requestAnimationFrame(runConfetti); }
}

function runConfetti(){
  cCtx.clearRect(0, 0, cCanvas.width, cCanvas.height);
  confettiPieces.forEach(p => {
    p.y += p.vy; p.x += p.vx; p.rot += p.vRot; p.life++;
    const fade = p.life > p.maxLife - 40 ? Math.max(0, (p.maxLife - p.life) / 40) : 1;
    cCtx.save();
    cCtx.translate(p.x, p.y);
    cCtx.rotate(p.rot * Math.PI / 180);
    cCtx.globalAlpha = fade;
    cCtx.fillStyle = p.color;
    cCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    cCtx.restore();
  });
  confettiPieces = confettiPieces.filter(p => p.life < p.maxLife && p.y < cCanvas.height + 40);
  if (confettiPieces.length > 0){
    requestAnimationFrame(runConfetti);
  } else {
    confettiRunning = false;
    cCtx.clearRect(0, 0, cCanvas.width, cCanvas.height);
  }
}

/* ============================================================
   MUSIC BUTTON
   ============================================================ */
const musicBtn = document.getElementById('musicBtn');
const musicIcon = document.getElementById('musicIcon');
const bgMusic = document.getElementById('bgMusic');
const playMusicBtn = document.getElementById('playMusicBtn');
let isPlaying = false;

function toggleMusic(){
  if (!isPlaying){
    bgMusic.play().catch(() => {
      /* file may be missing until the user adds music/birthday.mp3 */
    });
    isPlaying = true;
    musicBtn.classList.add('playing');
    musicIcon.classList.remove('fa-music');
    musicIcon.classList.add('fa-pause');
    if (playMusicBtn) playMusicBtn.querySelector('i').className = 'fa-solid fa-pause';
  } else {
    bgMusic.pause();
    isPlaying = false;
    musicBtn.classList.remove('playing');
    musicIcon.classList.remove('fa-pause');
    musicIcon.classList.add('fa-music');
    if (playMusicBtn) playMusicBtn.querySelector('i').className = 'fa-solid fa-play';
  }
}
musicBtn.addEventListener('click', toggleMusic);
if (playMusicBtn) playMusicBtn.addEventListener('click', toggleMusic);

/* ============================================================
   VIEW MEMORIES / SURPRISE / POPUP
   ============================================================ */
document.getElementById('viewMemoriesBtn').addEventListener('click', () => {
  document.getElementById('gallery').scrollIntoView({ behavior: 'smooth' });
});

const popupOverlay = document.getElementById('popupOverlay');
document.getElementById('surpriseBtn').addEventListener('click', () => {
  popupOverlay.classList.add('show');
  launchConfetti(160);
});
document.getElementById('popupClose').addEventListener('click', () => {
  popupOverlay.classList.remove('show');
});
popupOverlay.addEventListener('click', (e) => {
  if (e.target === popupOverlay) popupOverlay.classList.remove('show');
});

/* ============================================================
   SCROLL REVEALS (timeline, gallery, message)
   ============================================================ */
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting){
      entry.target.classList.add('in-view');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.18 });

document.querySelectorAll(
  '.gallery-item, .timeline-item, .message-card, .section-head'
).forEach((el, i) => {
  el.classList.add('observe');
  el.style.transitionDelay = (i % 6) * 0.08 + 's';
  observer.observe(el);
});

/* ============================================================
   3D TILT ON GALLERY / CARDS
   ============================================================ */
document.querySelectorAll('.tilt').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(700px) rotateX(${-y * 10}deg) rotateY(${x * 12}deg) scale(1.02)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = 'perspective(700px) rotateX(0) rotateY(0) scale(1)';
  });
});

/* ============================================================
   SECTION RAIL DOT NAV
   ============================================================ */
const railDots = document.querySelectorAll('.rail-dot');
const railTargets = Array.from(railDots).map(d => document.getElementById(d.dataset.target)).filter(Boolean);

function updateRail(){
  let currentIndex = 0;
  railTargets.forEach((sec, i) => {
    const rect = sec.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 0.5) currentIndex = i;
  });
  railDots.forEach((d, i) => d.classList.toggle('active', i === currentIndex));
}
window.addEventListener('scroll', updateRail, { passive: true });
updateRail();

railDots.forEach(dot => {
  dot.addEventListener('click', () => {
    const target = document.getElementById(dot.dataset.target);
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  });
});

/* ============================================================
   TYPING EFFECT FOR HERO EYEBROW (subtle accent)
   ============================================================ */
window.addEventListener('DOMContentLoaded', () => {
  // gentle delayed confetti burst for extra flourish shortly after load
  setTimeout(() => launchConfetti(60), 2200);
});
