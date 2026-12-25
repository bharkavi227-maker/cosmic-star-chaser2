'use strict';

// =========================================================================
// GAME STATE
// =========================================================================
let gameState = 'title';
let gameMode = 'classic';
let playerName = '', playerAge = '';
let score = 0, totalScore = 0, completedLevelScore = 0;
let level = 1, starsCollected = 0, starsMissed = 0, maxMisses = 10;
let starsAvailable = 0, starsHazards = 0, starsPowerups = 0;
let completedStats = null;
let combo = 0, maxCombo = 0, gameOver = false, paused = false;
let message = '', messageTimer = 0;
let frameCount = 0, elapsed = 0, sessionStart = 0;
let completedLevel = 1;
let completedPlanet = 0;
let completedLevelInPlanet = 1;
let completedStarRating = 0;
let endlessLevel = 1;

let lcSlideY = 0, lcSlideV = 0, lcDragging = false, lcDragStartY = 0, lcDismissed = false;

let rockets = [];
let stars = [], bullets = [], particles = [];
let spawnTimer = 0;
let slowT = 0, invT = 0, bombP = false, flashT = 0, banT = 0, shakeT = 0;
let focusMeter = CFG.FOCUS_MAX, focusActive = false;
let shootCooldown = 0;
let wasOver = false;
let coinsRun = 0;
let starHistory = [];
let cameraX = 0, cameraY = 0;

let boss = null;
let bossAttacks = [];

let hazardTimer = 0;
let hazardPhase = 0;
let gravityPull = 0;
let driftX = 0;

let acQuestions = [], acCurrent = 0, acScore = 0, acAnswered = false, acSelected = -1, acShowFact = false, acWaiting = false;

let mqArticle = null, mqQuestion = null, mqAnswered = false, mqSelected = -1;

let bgStars = [];
for (let l = 0; l < 3; l++) {
  const count = S.cfg.lowQuality ? [30,15,8][l] : [70,40,20][l];
  const speed = [0.15,0.35,0.7][l];
  const sizes = [[0.5,1.2],[1,1.8],[1.5,2.8]][l];
  for (let i = 0; i < count; i++) {
    bgStars.push({
      layer: l, x: Math.random()*W, y: Math.random()*H,
      size: sizes[0] + Math.random()*(sizes[1]-sizes[0]),
      speed, twinkle: Math.random()*Math.PI*2
    });
  }
}

const bgCache = {};
function getBgGradient(theme) {
  const key = theme.name;
  if (bgCache[key]) return bgCache[key];
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, theme.bgTop);
  grad.addColorStop(0.5, theme.bgMid);
  grad.addColorStop(1, theme.bgBottom);
  bgCache[key] = grad;
  return grad;
}

// =========================================================================
// AUDIO
// =========================================================================
let AC, mG, sG, musicTick = 0;
function initAudio() {
  if (AC) return;
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    mG = AC.createGain(); sG = AC.createGain();
    mG.connect(AC.destination); sG.connect(AC.destination);
    vol();
  } catch(e) {}
}
function vol() {
  if (!mG) return;
  mG.gain.value = S.cfg.music ? S.cfg.mv * 0.25 : 0;
  sG.gain.value = S.cfg.sfx ? S.cfg.sv * 0.4 : 0;
}
function tone(freq, dur, type='sine', dest=sG, pan=0) {
  if (!AC) return;
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.value = freq;
  let target = g;
  if (pan && AC.createStereoPanner) {
    const p = AC.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, pan));
    g.connect(p); target = p;
  }
  o.connect(g); target.connect(dest);
  g.gain.setValueAtTime(1, AC.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + dur);
  o.start(); o.stop(AC.currentTime + dur);
}
function engineHum() {
  // Engine hum disabled — removes the buzzing sound.
}
const SFX = {
  good: [[660,0.08,'sine']],
  coin: [[880,0.06,'sine'],[1320,0.05,'sine']],
  powerup: [[523,0.1,'sine'],[784,0.2,'sine']],
  level: [[523,0.15,'sine'],[659,0.15,'sine'],[784,0.3,'sine'],[1047,0.4,'sine']],
  shoot: [[880,0.05,'sine']],
  boom: [[110,0.3,'sine'],[70,0.5,'sine'],[45,0.4,'sine']],
  victory: [[523,0.15,'sine'],[659,0.15,'sine'],[784,0.15,'sine'],[1047,0.3,'sine'],[784,0.2,'sine'],[1047,0.6,'sine']],
  applause: [[523,0.05,'sine'],[659,0.05,'sine'],[784,0.05,'sine'],[523,0.05,'sine'],[659,0.05,'sine'],[784,0.1,'sine']]
};
function sfx(kind, pan=0) {
  if (!AC || !S.cfg.sfx) return;
  const seq = SFX[kind] || [];
  seq.forEach(([f, d, t], i) => {
    setTimeout(() => tone(f, d, t || 'sine', sG, pan), i*85);
  });
}
function pickupSound(points, pan) {
  if (points >= 100) sfx('powerup', pan);
  else if (points >= 40) sfx('coin', pan);
  else sfx('good', pan);
}

const MUSIC_SCALES = {
  1:[262,294,330,392,440,523,587], 2:[294,330,349,392,440,494], 3:[220,247,262,294,330,349],
  4:[262,294,330,349,392,440,466], 5:[330,349,392,440,494,523], 6:[196,220,247,262,294,330],
  7:[523,587,659,698,784,880], 8:[130,131,147,155,175], 9:[262,330,392,494,523,659], 10:[262,294,330,392,440,523]
};
function scheduleMusic() {
  if (!AC || !S.cfg.music) return;
  if (!(gameState === 'playing' && !paused) && gameState !== 'quiz') return;
  const scale = MUSIC_SCALES[Math.min(level, 10)] || MUSIC_SCALES[1];
  tone(scale[(musicTick++) % scale.length], 0.5, 'triangle', mG);
}
setInterval(scheduleMusic, 320);

function speak(text) {
  if (!('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[^\w\s.,!?']/g,''));
    u.rate = 0.9; u.pitch = 1.1; u.volume = S.cfg.sfx ? 0.8 : 0;
    window.speechSynthesis.speak(u);
  } catch(e) {}
}
['pointerdown','keydown','touchstart'].forEach(e => document.addEventListener(e, () => {
  initAudio();
  if (AC && AC.state === 'suspended') AC.resume();
}, { once: false }));

// =========================================================================
// INPUT
// =========================================================================
const keys = {};
let touchX = null, touchY = null, isTouching = false;
let mobileKeys = { up:false, down:false, left:false, right:false };
let coopKeys = { w:false, a:false, s:false, d:false, f:false };

document.addEventListener('keydown', e => {
  keys[e.key] = true;
  coopKeys[e.key.toLowerCase()] = true;
  if ((e.key === 'p' || e.key === 'P') && gameState === 'playing') togglePause();
  if (e.key === 'Shift' && gameState === 'playing') focusActive = true;
  if (e.key === ' ' && gameState === 'playing') { e.preventDefault(); tryShoot(0); }
  if ((e.key === 'f' || e.key === 'F') && gameMode === 'coop' && gameState === 'playing') tryShoot(1);
  if (e.key === 'Enter') {
    if (gameState === 'title') showNameInput();
    else if (gameState === 'nameInput') startGame();
    else if (gameState === 'levelComplete') { lcSlideV = 30; lcSlideY = 1; }
    else if (gameState === 'quiz' && quizWaiting) { quizWaiting = false; nextQuizQuestion(); }
    else if (gameState === 'astroChallenge' && acWaiting) { acWaiting = false; nextAstroQuestion(); }
  }
  if (e.key === 'Escape') closePanel();
});
document.addEventListener('keyup', e => {
  keys[e.key] = false;
  coopKeys[e.key.toLowerCase()] = false;
  if (e.key === 'Shift') focusActive = false;
});

canvas.addEventListener('touchstart', e => {
  e.preventDefault();
  const rect = canvas.getBoundingClientRect();
  const sx = W / rect.width, sy = H / rect.height;
  const t = e.touches[0];
  touchX = (t.clientX - rect.left) * sx;
  touchY = (t.clientY - rect.top) * sy;
  isTouching = true;
  if (gameState === 'quiz') handleQuizClick(touchX, touchY);
  if (gameState === 'astroChallenge') handleAstroClick(touchX, touchY);
}, { passive: false });
canvas.addEventListener('touchmove', e => {
  e.preventDefault();
  const rect = canvas.getBoundingClientRect();
  const sx = W / rect.width, sy = H / rect.height;
  const t = e.touches[0];
  touchX = (t.clientX - rect.left) * sx;
  touchY = (t.clientY - rect.top) * sy;
}, { passive: false });
canvas.addEventListener('touchend', e => { e.preventDefault(); isTouching = false; }, { passive: false });

canvas.addEventListener('mousedown', e => {
  const rect = canvas.getBoundingClientRect();
  const sx = W / rect.width, sy = H / rect.height;
  const x = (e.clientX - rect.left) * sx;
  const y = (e.clientY - rect.top) * sy;
  if (gameState === 'quiz') handleQuizClick(x, y);
  if (gameState === 'astroChallenge') handleAstroClick(x, y);
});

function lcBeginDrag(y) { if (gameState !== 'levelComplete' || lcDismissed) return; lcDragging = true; lcDragStartY = y - lcSlideY; lcSlideV = 0; }
function lcMoveDrag(y) { if (!lcDragging) return; lcSlideY = y - lcDragStartY; }
function lcEndDrag() {
  if (!lcDragging) return;
  lcDragging = false;
  if (Math.abs(lcSlideY) > 120 || Math.abs(lcSlideV) > 6) lcSlideV = lcSlideY > 0 ? 30 : -30;
  else lcSlideY = 0;
}
canvas.addEventListener('touchstart', e => {
  if (gameState !== 'levelComplete') return;
  e.preventDefault();
  const r = canvas.getBoundingClientRect();
  lcBeginDrag((e.touches[0].clientY - r.top) * (H / r.height));
}, { passive: false });
canvas.addEventListener('touchmove', e => {
  if (gameState !== 'levelComplete' || !lcDragging) return;
  e.preventDefault();
  const r = canvas.getBoundingClientRect();
  lcMoveDrag((e.touches[0].clientY - r.top) * (H / r.height));
}, { passive: false });
canvas.addEventListener('touchend', e => {
  if (gameState !== 'levelComplete') return;
  e.preventDefault();
  const moved = Math.abs(lcSlideY);
  lcEndDrag();
  if (moved < 15) { lcSlideV = 30; lcSlideY = 1; }
}, { passive: false });
canvas.addEventListener('mousedown', e => {
  if (gameState !== 'levelComplete') return;
  const r = canvas.getBoundingClientRect();
  lcBeginDrag((e.clientY - r.top) * (H / r.height));
});
canvas.addEventListener('mousemove', e => {
  if (!lcDragging) return;
  const r = canvas.getBoundingClientRect();
  lcMoveDrag((e.clientY - r.top) * (H / r.height));
});
canvas.addEventListener('mouseup', () => {
  if (gameState !== 'levelComplete') { lcEndDrag(); return; }
  const moved = Math.abs(lcSlideY);
  lcEndDrag();
  if (moved < 15) { lcSlideV = 30; lcSlideY = 1; }
});

function bindMobile(btn, key) {
  if (!btn) return;
  btn.addEventListener('touchstart', e => { e.preventDefault(); mobileKeys[key] = true; }, { passive: false });
  btn.addEventListener('touchend', e => { e.preventDefault(); mobileKeys[key] = false; }, { passive: false });
  btn.addEventListener('touchcancel', () => { mobileKeys[key] = false; });
  btn.addEventListener('mousedown', () => { mobileKeys[key] = true; });
  btn.addEventListener('mouseup', () => { mobileKeys[key] = false; });
  btn.addEventListener('mouseleave', () => { mobileKeys[key] = false; });
}
bindMobile(document.getElementById('btnUp'), 'up');
bindMobile(document.getElementById('btnDown'), 'down');
bindMobile(document.getElementById('btnLeft'), 'left');
bindMobile(document.getElementById('btnRight'), 'right');
document.getElementById('btnShoot').addEventListener('click', () => tryShoot(0));
const btnFocus = document.getElementById('btnFocus');
btnFocus.addEventListener('touchstart', e => { e.preventDefault(); focusActive = true; }, { passive: false });
btnFocus.addEventListener('touchend', e => { e.preventDefault(); focusActive = false; }, { passive: false });
btnFocus.addEventListener('mousedown', () => focusActive = true);
btnFocus.addEventListener('mouseup', () => focusActive = false);

document.getElementById('quickMute').addEventListener('click', () => {
  S.cfg.music = !S.cfg.music; S.cfg.sfx = S.cfg.music;
  vol(); save(); updateMuteIcon();
  toast(S.cfg.music ? '🔊 Sound ON' : '🔇 Sound OFF');
});
document.getElementById('quickPause').addEventListener('click', () => {
  if (gameState === 'playing' || paused) togglePause();
});
function updateMuteIcon() {
  document.getElementById('quickMute').textContent = S.cfg.music ? '🔊' : '🔇';
}
function togglePause() {
  if (gameState !== 'playing' && !paused) return;
  paused = !paused;
  if (paused) showPauseMenu();
  else closePanel();
}
function tryShoot(idx) {
  if (gameState !== 'playing' || gameOver || paused) return;
  if (idx !== 0 && gameMode !== 'coop') return;
  if (shootCooldown > 0 || bullets.length >= CFG.MAX_BULLETS) return;
  shootCooldown = CFG.SHOOT_COOLDOWN;
  const r = rockets[idx] || rockets[0];
  bullets.push({ x: r.x, y: r.y - 20, vy: -CFG.BULLET_SPEED, life: 90 });
  sfx('shoot', (r.x / W) * 2 - 1);
}
function buzz(p) { if (navigator.vibrate) { try { navigator.vibrate(p); } catch(e){} } }

let toastT = null;
function toast(text) {
  const el = document.getElementById('toast');
  el.textContent = text;
  el.style.display = 'block';
  clearTimeout(toastT);
  toastT = setTimeout(() => el.style.display = 'none', 3000);
}

