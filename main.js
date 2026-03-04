/* ─── Custom Cursor ─────────────────────────────────── */
const cursor = document.getElementById('cursor');
const cursorRing = document.getElementById('cursorRing');

document.addEventListener('mousemove', (e) => {
  cursor.style.left = e.clientX + 'px';
  cursor.style.top  = e.clientY + 'px';
  setTimeout(() => {
    cursorRing.style.left = e.clientX + 'px';
    cursorRing.style.top  = e.clientY + 'px';
  }, 80);
});

document.querySelectorAll('a, button, .service-card, .featured-main, .featured-small, .arc-item, .slider-item').forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursor.style.transform       = 'translate(-50%,-50%) scale(2)';
    cursorRing.style.width       = '48px';
    cursorRing.style.height      = '48px';
    cursorRing.style.borderColor = 'rgba(200,169,126,0.8)';
  });
  el.addEventListener('mouseleave', () => {
    cursor.style.transform       = 'translate(-50%,-50%) scale(1)';
    cursorRing.style.width       = '32px';
    cursorRing.style.height      = '32px';
    cursorRing.style.borderColor = 'rgba(200,169,126,0.5)';
  });
});

/* ─── Gold Particle Sprinkles ───────────────────────── */
const canvas = document.getElementById('particles-canvas');
const ctx    = canvas.getContext('2d');

function resizeCanvas() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

const PARTICLE_COUNT = 120;
const particles = [];

const goldColors = [
  'rgba(255, 220, 120, ',
  'rgba(240, 195,  90, ',
  'rgba(255, 240, 160, ',
  'rgba(210, 165,  70, ',
  'rgba(255, 200,  80, ',
];

function randomBetween(a, b) {
  return a + Math.random() * (b - a);
}

class Particle {
  constructor() { this.reset(true); }

  reset(initial = false) {
    const cx = window.innerWidth  * 0.5;
    const cy = window.innerHeight * 0.5;
    this.x    = cx + randomBetween(-window.innerWidth  * 0.45, window.innerWidth  * 0.45);
    this.y    = initial ? randomBetween(0, window.innerHeight)
                        : cy + randomBetween(-window.innerHeight * 0.45, window.innerHeight * 0.45);
    this.size     = randomBetween(0.8, 2.8);
    this.speedX   = randomBetween(-0.35, 0.35);
    this.speedY   = randomBetween(-0.7, -0.15);
    this.opacity  = randomBetween(0.1, 0.9);
    this.fade     = randomBetween(0.003, 0.008);
    this.twinkle  = randomBetween(0.01, 0.03);
    this.twinkleDir = 1;
    this.color    = goldColors[Math.floor(Math.random() * goldColors.length)];
    this.isStar   = Math.random() < 0.25;
    this.rotation = randomBetween(0, Math.PI * 2);
    this.rotSpeed = randomBetween(-0.02, 0.02);
  }

  update() {
    this.x += this.speedX;
    this.y += this.speedY;
    this.rotation += this.rotSpeed;
    this.opacity += this.twinkle * this.twinkleDir;
    if (this.opacity > 0.95 || this.opacity < 0.05) this.twinkleDir *= -1;
    this.opacity -= this.fade * 0.3;
    if (this.y < -10 || this.opacity <= 0) this.reset();
  }

  draw() {
    ctx.save();
    ctx.globalAlpha = Math.max(this.opacity, 0);
    ctx.fillStyle   = this.color + this.opacity + ')';
    ctx.strokeStyle = this.color + this.opacity + ')';
    if (this.isStar) {
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rotation);
      ctx.lineWidth = this.size * 0.5;
      ctx.beginPath();
      ctx.moveTo(-this.size * 2.5, 0);
      ctx.lineTo( this.size * 2.5, 0);
      ctx.moveTo(0, -this.size * 2.5);
      ctx.lineTo(0,  this.size * 2.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, this.size * 0.6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const grad = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size * 2);
      grad.addColorStop(0,   this.color + this.opacity + ')');
      grad.addColorStop(0.4, this.color + this.opacity * 0.6 + ')');
      grad.addColorStop(1,   this.color + '0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size * 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new Particle());

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach(p => { p.update(); p.draw(); });
  requestAnimationFrame(animateParticles);
}
animateParticles();

/* ─── Scroll Expansion ──────────────────────────────── */
let targetProgress  = 0;
let currentProgress = 0;
let mediaFullyExpanded = false;
let rafId = null;

const videoWrapper = document.getElementById('videoWrapper');
const bgLayer      = document.getElementById('bgLayer');
const titleTop     = document.getElementById('titleTop');
const titleBottom  = document.getElementById('titleBottom');
const scrollHint   = document.getElementById('scrollHint');
const content      = document.getElementById('content');
const videoOverlay = document.getElementById('videoOverlay');

const isMobile = window.innerWidth < 768;

function lerp(a, b, t) { return a + (b - a) * t; }

function updateHero(progress) {
  const w  = 300 + progress * (isMobile ? 650  : 1250);
  const h  = 400 + progress * (isMobile ? 200  : 400);
  const tx = progress * (isMobile ? 180 : 150);

  videoWrapper.style.width  = Math.min(w, window.innerWidth  * 0.95) + 'px';
  videoWrapper.style.height = Math.min(h, window.innerHeight * 0.85) + 'px';

  bgLayer.style.opacity    = 1 - progress;
  scrollHint.style.opacity = 1 - progress * 3;

  titleTop.style.transform    = `translateX(-${tx}vw)`;
  titleBottom.style.transform = `translateX(${tx}vw)`;

  const overlayOp = 0.5 - progress * 0.3;
  videoOverlay.style.opacity = Math.max(overlayOp, 0.1);

  if (progress >= 0.999 && !mediaFullyExpanded) {
    mediaFullyExpanded = true;
    content.classList.add('visible');
  } else if (progress < 0.999 && mediaFullyExpanded) {
    mediaFullyExpanded = false;
  }
  if (progress < 0.85) content.classList.remove('visible');
}

function animate() {
  currentProgress = lerp(currentProgress, targetProgress, 0.08);
  if (Math.abs(currentProgress - targetProgress) < 0.0001) {
    currentProgress = targetProgress;
    updateHero(currentProgress);
    rafId = null;
    return;
  }
  updateHero(currentProgress);
  rafId = requestAnimationFrame(animate);
}

function startAnimation() {
  if (!rafId) rafId = requestAnimationFrame(animate);
}

window.addEventListener('wheel', (e) => {
  if (mediaFullyExpanded && e.deltaY < 0 && window.scrollY <= 5) {
    mediaFullyExpanded = false;
    e.preventDefault();
    return;
  }
  if (!mediaFullyExpanded) {
    e.preventDefault();
    targetProgress = Math.min(Math.max(targetProgress + e.deltaY * 0.0007, 0), 1);
    startAnimation();
  }
}, { passive: false });

window.addEventListener('scroll', () => {
  if (!mediaFullyExpanded) window.scrollTo(0, 0);
});

let touchStartY = 0;
window.addEventListener('touchstart', (e) => { touchStartY = e.touches[0].clientY; }, { passive: false });
window.addEventListener('touchmove', (e) => {
  if (!touchStartY) return;
  const deltaY = touchStartY - e.touches[0].clientY;
  if (mediaFullyExpanded && deltaY < -20 && window.scrollY <= 5) {
    mediaFullyExpanded = false;
    e.preventDefault();
    return;
  }
  if (!mediaFullyExpanded) {
    e.preventDefault();
    const factor = deltaY < 0 ? 0.006 : 0.004;
    targetProgress = Math.min(Math.max(targetProgress + deltaY * factor, 0), 1);
    startAnimation();
    touchStartY = e.touches[0].clientY;
  }
}, { passive: false });
window.addEventListener('touchend', () => { touchStartY = 0; });

/* ─── Arc Shop Section ──────────────────────────────── */
(function () {
  const arcItems      = document.querySelectorAll('.arc-item');
  const showcase      = document.getElementById('arcShowcase');
  const showcaseClose = document.getElementById('arcShowcaseClose');
  const showcaseName  = document.getElementById('arcShowcaseName');
  const showcaseCat   = document.getElementById('arcShowcaseCategory');
  const showcasePrice = document.getElementById('arcShowcasePrice');
  const showcaseDesc  = document.getElementById('arcShowcaseDesc');

  const START_ANGLE = 25;
  const END_ANGLE   = 155;
  const RADIUS      = 520;
  const count = arcItems.length;
  const step  = (END_ANGLE - START_ANGLE) / (count - 1);

  const origins = [];

  arcItems.forEach((item, i) => {
    const angle    = START_ANGLE + step * i;
    const angleRad = (angle * Math.PI) / 180;
    const x = Math.cos(angleRad) * RADIUS;
    const y = Math.sin(angleRad) * RADIUS;

    item.style.left   = `calc(50% + ${x}px)`;
    item.style.bottom = `${y}px`;
    item.style.setProperty('--tilt', (angle / 4 - 20) + 'deg');
    item.style.animationDelay = `${i * 80}ms`;
    origins.push({ x, y, angle });

    const video = item.querySelector('video');
    if (video) { video.pause(); video.currentTime = 0; }
    item.addEventListener('mouseenter', () => { if (video && activeIndex === null) video.play(); });
    item.addEventListener('mouseleave', () => { if (video && activeIndex === null) { video.pause(); video.currentTime = 0; } });
    item.addEventListener('click', () => openShowcase(item, i));
  });

  let activeIndex = null;

  function openShowcase(item, i) {
    if (activeIndex === i) { closeShowcase(); return; }
    activeIndex = i;

    showcaseName.textContent  = item.dataset.name;
    showcaseCat.textContent   = item.dataset.category;
    showcasePrice.textContent = item.dataset.price;
    showcaseDesc.textContent  = item.dataset.desc;

    const itemRect = item.getBoundingClientRect();
    const vpCx = window.innerWidth  / 2;
    const vpCy = window.innerHeight / 2;
    const itemCx = itemRect.left + itemRect.width  / 2;
    const itemCy = itemRect.top  + itemRect.height / 2;
    const dx = vpCx - itemCx;
    const dy = vpCy - itemCy;

    arcItems.forEach((el, j) => {
      if (j === i) {
        el.style.transition = 'transform 0.75s cubic-bezier(0.33,1,0.68,1), filter 0.5s, opacity 0.5s';
        el.style.transform  = `translate(calc(-50% + ${dx}px), calc(50% + ${dy}px)) rotate(0deg) scale(2.6)`;
        el.style.zIndex     = '50';
        el.style.filter     = 'none';
        el.style.opacity    = '1';
        const v = el.querySelector('video');
        if (v) v.play();
      } else {
        el.style.transition = 'transform 0.6s ease, filter 0.6s ease, opacity 0.6s ease';
        el.style.filter     = 'grayscale(100%) brightness(0.3)';
        el.style.opacity    = '0.5';
        el.style.transform  = `translate(-50%, 50%) rotate(${origins[j].angle / 4 - 20}deg) scale(0.85)`;
        el.style.zIndex     = '1';
        const v = el.querySelector('video');
        if (v) { v.pause(); v.currentTime = 0; }
      }
    });

    showcase.classList.add('open');
  }

  function closeShowcase() {
    activeIndex = null;
    arcItems.forEach((el, j) => {
      el.style.transition = 'transform 0.65s cubic-bezier(0.33,1,0.68,1), filter 0.5s, opacity 0.5s';
      el.style.transform  = `translate(-50%, 50%) rotate(${origins[j].angle / 4 - 20}deg) scale(1)`;
      el.style.filter     = 'none';
      el.style.opacity    = '1';
      el.style.zIndex     = '';
      const v = el.querySelector('video');
      if (v) { v.pause(); v.currentTime = 0; }
    });
    showcase.classList.remove('open');
  }

  showcaseClose.addEventListener('click', closeShowcase);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeShowcase(); });
})();

/* ─── Before / After Comparison Slider ─────────────── */
(function () {
  const container  = document.getElementById('compareContainer');
  const afterWrap  = document.getElementById('compareAfterWrap');
  const divider    = document.getElementById('compareDivider');
  const hint       = document.getElementById('compareHint');
  if (!container) return;

  let isDragging = false;
  let pos = 50; // percentage

  function setPos(pct) {
    pos = Math.max(0, Math.min(100, pct));
    afterWrap.style.clipPath  = `inset(0 ${100 - pos}% 0 0)`;
    divider.style.left        = `${pos}%`;
  }

  function getPct(clientX) {
    const rect = container.getBoundingClientRect();
    return ((clientX - rect.left) / rect.width) * 100;
  }

  // Mouse
  container.addEventListener('mousedown', (e) => {
    isDragging = true;
    container.classList.add('dragging');
    setPos(getPct(e.clientX));
    // Hide hint after first interaction
    if (hint) hint.style.opacity = '0';
  });
  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    setPos(getPct(e.clientX));
  });
  window.addEventListener('mouseup', () => {
    isDragging = false;
    container.classList.remove('dragging');
  });

  // Touch
  container.addEventListener('touchstart', (e) => {
    isDragging = true;
    container.classList.add('dragging');
    setPos(getPct(e.touches[0].clientX));
    if (hint) hint.style.opacity = '0';
  }, { passive: true });
  window.addEventListener('touchmove', (e) => {
    if (!isDragging) return;
    setPos(getPct(e.touches[0].clientX));
  }, { passive: true });
  window.addEventListener('touchend', () => {
    isDragging = false;
    container.classList.remove('dragging');
  });

  // Init at 50%
  setPos(50);
})();

/* ─── Hover Slider (Services) ───────────────────────── */
const sliderItems        = document.querySelectorAll('.slider-item');
const sliderGifs         = document.querySelectorAll('.slider-gif');
const sliderDescriptions = document.querySelectorAll('.slider-description');

function activateSlide(index) {
  sliderItems.forEach(el        => el.classList.remove('active'));
  sliderGifs.forEach(el         => el.classList.remove('active'));
  sliderDescriptions.forEach(el => el.classList.remove('active'));

  sliderItems[index].classList.add('active');
  sliderGifs[index].classList.add('active');
  sliderDescriptions[index].classList.add('active');

  sliderGifs.forEach((gif, i) => {
    const video = gif.querySelector('video');
    if (!video) return;
    if (i === index) { video.play(); }
    else { video.pause(); video.currentTime = 0; }
  });
}

sliderItems.forEach(item => {
  item.addEventListener('mouseenter', () => activateSlide(parseInt(item.dataset.index)));
});

activateSlide(0);

/* ─── Init ──────────────────────────────────────────── */
updateHero(0);