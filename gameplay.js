'use strict';

// =========================================================================
// RESET
// =========================================================================
function resetGame() {
  const spd = 5 * S.cfg.spd;
  rockets = [{ x: W/2 - (gameMode === 'coop' ? 40 : 0), y: H-100, w: CFG.SHIP_W, h: CFG.SHIP_H, speed: spd, trail: [], shooter: gameMode !== 'coop' }];
  if (gameMode === 'coop') {
    rockets.push({ x: W/2 + 40, y: H-100, w: CFG.SHIP_W, h: CFG.SHIP_H, speed: spd, trail: [], shooter: true, coopKey: true });
  }
  stars = []; bullets = []; particles = []; bossAttacks = [];
  score = 0; starsCollected = 0; starsMissed = 0;
  starsAvailable = 0; starsHazards = 0; starsPowerups = 0;
  completedStats = null;
  lcSlideY = 0; lcSlideV = 0; lcDragging = false; lcDismissed = false;
  maxMisses = DF().lives;
  gameOver = false; paused = false;
  combo = 0; maxCombo = 0;
  spawnTimer = 0;
  message = ''; messageTimer = 0;
  slowT = invT = 0; bombP = false; flashT = 0; banT = 150; shakeT = 0;
  focusMeter = CFG.FOCUS_MAX; focusActive = false;
  shootCooldown = 0;
  coinsRun = 0;
  wasOver = false;
  starHistory = [];
  hazardTimer = 0; hazardPhase = 0; gravityPull = 0; driftX = 0;

  if (gameMode === 'boss' || (gameMode === 'classic' && currentLevelInPlanet === LEVELS_PER_PLANET)) {
    setupBoss();
  } else {
    boss = null;
  }

  for (let i = 0; i < 3; i++) spawnStar();
}

function starsNeeded() { return 4 + level; }

// =========================================================================
// BOSS BATTLE
// =========================================================================
function setupBoss() {
  const camp = gameMode === 'classic' ? PLANET_CAMPAIGNS[currentPlanet] : PLANET_CAMPAIGNS[endlessLevel % 8];
  const isBlackHole = camp.id === 'jupiter' || camp.id === 'uranus' || (gameMode === 'boss' && endlessLevel % 2 === 0);
  boss = {
    x: W/2, y: 120, r: 60,
    hp: 30 + currentLevelInPlanet * 2, maxHp: 30 + currentLevelInPlanet * 2,
    type: isBlackHole ? 'blackhole' : 'asteroid',
    emoji: camp.bossEmoji || '👾',
    name: camp.boss || 'Boss',
    attackTimer: 0, phase: 0,
    color: camp.color
  };
}

function updateBoss(dtn) {
  if (!boss) return;
  boss.attackTimer -= dtn;
  boss.x += Math.sin(frameCount * 0.02) * 1.5;

  if (boss.attackTimer <= 0) {
    boss.attackTimer = 60 + Math.random() * 40;
    if (boss.type === 'asteroid') {
      for (let k = 0; k < 3; k++) {
        const target = rockets[Math.floor(Math.random() * rockets.length)];
        const dx = target.x - boss.x, dy = target.y - boss.y;
        const d = Math.hypot(dx, dy) || 1;
        bossAttacks.push({ x: boss.x, y: boss.y, vx: dx/d * 3, vy: dy/d * 3, r: 12, color: '#c8a87a', life: 200 });
      }
    } else {
      for (let k = 0; k < 2; k++) {
        const angle = Math.random() * Math.PI * 2;
        bossAttacks.push({ x: boss.x, y: boss.y, vx: Math.cos(angle) * 2, vy: Math.sin(angle) * 2, r: 10, color: '#f0f', life: 180 });
      }
    }
  }

  for (let i = bossAttacks.length - 1; i >= 0; i--) {
    const a = bossAttacks[i];
    a.x += a.vx * dtn; a.y += a.vy * dtn; a.life -= dtn;
    if (a.life <= 0 || a.x < -50 || a.x > W + 50 || a.y < -50 || a.y > H + 50) {
      bossAttacks.splice(i, 1); continue;
    }
    for (const r of rockets) {
      if (Math.hypot(a.x - r.x, a.y - r.y) < r.w/2 + a.r) {
        if (invT <= 0) {
          starsMissed++;
          flashT = 15; shakeT = 10;
          sfx('boom');
          buzz([50,30,50]);
          bossAttacks.splice(i, 1);
          break;
        }
      }
    }
  }

  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    if (Math.hypot(b.x - boss.x, b.y - boss.y) < boss.r) {
      bullets.splice(i, 1);
      boss.hp--;
      boom(boss.x, boss.y, '#ffa');
      if (boss.hp <= 0) {
        defeatBoss();
        return;
      }
    }
  }
}

function defeatBoss() {
  boom(boss.x, boss.y, '#ff8c00');
  boom(boss.x, boss.y, '#ffd700');
  boom(boss.x, boss.y, '#fff');
  shakeT = 30;
  flashT = 20;
  sfx('victory');
  S.st.bossDefeats = (S.st.bossDefeats || 0) + 1;
  S.coins += 50;
  updateMission('bossDefeats', 1);
  save();
  const defeatedBoss = boss;
  boss = null;
  showMessage(`💥 ${defeatedBoss.name} defeated! +50🪙`, 200);

  if (gameMode === 'classic' && currentLevelInPlanet === LEVELS_PER_PLANET) {
    setTimeout(() => {
      triggerLevelComplete();
    }, 1500);
  } else {
    setTimeout(() => {
      endlessLevel++;
      level = ((endlessLevel - 1) % 10) + 1;
      totalScore += score;
      score = 0;
      resetGame();
      setupBoss();
      gameState = 'playing';
    }, 2000);
  }
}

function drawBoss() {
  if (!boss) return;
  ctx.save();
  ctx.translate(boss.x, boss.y);
  if (boss.type === 'asteroid') {
    ctx.fillStyle = boss.color || '#8a6a4a';
    ctx.strokeStyle = '#c8a87a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const rad = boss.r + Math.sin(ang * 5 + frameCount * 0.05) * 8;
      if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
    }
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.font = '28px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(boss.emoji, 0, 0);
  } else {
    const grad = ctx.createRadialGradient(0, 0, boss.r * 0.3, 0, 0, boss.r * 1.2);
    grad.addColorStop(0, '#000');
    grad.addColorStop(0.6, '#1a0030');
    grad.addColorStop(1, '#f0f');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(0, 0, boss.r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#f0f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, boss.r, 0, Math.PI * 2); ctx.stroke();
    ctx.font = '28px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(boss.emoji, 0, 0);
  }
  ctx.restore();

  const pct = boss.hp / boss.maxHp;
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(W/2 - 150, 20, 300, 18);
  ctx.fillStyle = pct > 0.5 ? '#32ff32' : pct > 0.25 ? '#ffd700' : '#ff3232';
  ctx.fillRect(W/2 - 148, 22, 296 * pct, 14);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  ctx.strokeRect(W/2 - 150, 20, 300, 18);
  ctx.font = 'bold 13px Arial';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.fillText(`${boss.name} — HP ${boss.hp}/${boss.maxHp}`, W/2, 32);
}

function drawBossAttacks() {
  for (const a of bossAttacks) {
    ctx.save();
    ctx.shadowColor = a.color; ctx.shadowBlur = 15;
    ctx.fillStyle = a.color;
    ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI*2); ctx.fill();
    ctx.restore();
  }
}

// =========================================================================
// PLANET-SPECIFIC HAZARDS
// =========================================================================
function updateHazards(dtn) {
  if (gameMode !== 'classic') return;
  const camp = PLANET_CAMPAIGNS[currentPlanet];
  hazardTimer += dtn;
  hazardPhase += dtn * 0.02;

  switch (camp.hazard) {
    case 'heat': {
      if (hazardTimer > 300) {
        hazardTimer = 0;
        for (let k = 0; k < 2; k++) {
          const x = Math.random() * W;
          bossAttacks.push({ x, y: H + 20, vx: 0, vy: -4, r: 20, color: '#ff4500', life: 200, hazard: true });
        }
        if (!S.cfg.reduceMotion) shakeT = 5;
      }
      break;
    }
    case 'clouds': break;
    case 'dust': {
      if (!S.cfg.reduceMotion && Math.random() < 0.3 && particles.length < 60) {
        particles.push({ x: W + 10, y: Math.random()*H, vx: -3 - Math.random()*2, vy: (Math.random()-0.5)*0.5, l: 90, c: '#c98a5a' });
      }
      break;
    }
    case 'pull': {
      gravityPull = 0.15;
      break;
    }
    case 'rings': {
      if (hazardTimer > 240) {
        hazardTimer = 0;
        const side = Math.random() < 0.5 ? -1 : 1;
        bossAttacks.push({
          x: side < 0 ? -20 : W + 20,
          y: 100 + Math.random() * 400,
          vx: side < 0 ? 4 : -4, vy: 0, r: 25,
          color: '#f4d58d', life: 300, hazard: true, ring: true
        });
      }
      break;
    }
    case 'drift': {
      driftX = Math.sin(hazardPhase) * 1.2;
      break;
    }
    case 'wind': {
      driftX = Math.sin(hazardPhase * 1.8) * 1.5;
      break;
    }
  }

  for (let i = bossAttacks.length - 1; i >= 0; i--) {
    const a = bossAttacks[i];
    if (!a.hazard) continue;
    a.x += a.vx * dtn; a.y += a.vy * dtn; a.life -= dtn;
    if (a.life <= 0 || a.x < -100 || a.x > W + 100 || a.y < -100 || a.y > H + 100) {
      bossAttacks.splice(i, 1); continue;
    }
    for (const r of rockets) {
      if (Math.hypot(a.x - r.x, a.y - r.y) < r.w/2 + a.r) {
        if (invT <= 0) {
          starsMissed++;
          flashT = 12; shakeT = 8;
          sfx('boom');
          buzz([40,20,40]);
          bossAttacks.splice(i, 1);
          break;
        }
      }
    }
  }
}

function drawHazards() {
  if (gameMode !== 'classic') return;
  const camp = PLANET_CAMPAIGNS[currentPlanet];

  if (camp.hazard === 'clouds') {
    const grad = ctx.createRadialGradient(W/2, H/2, 100, W/2, H/2, 500);
    grad.addColorStop(0, 'rgba(200,200,220,0)');
    grad.addColorStop(1, 'rgba(200,200,220,0.35)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  }

  if (camp.hazard === 'dust') {
    ctx.fillStyle = 'rgba(200,140,80,0.08)';
    ctx.fillRect(0, 0, W, H);
  }
}

// =========================================================================
// STAR SPAWNING & COLLISION
// =========================================================================
const PUS = {
  LIFE:  { emoji:'❤️', label:'Extra Life', color:'#ff6b8b' },
  SLOW:  { emoji:'⏳', label:'Slow Motion', color:'#7fd8ff' },
  INV:   { emoji:'🛡️', label:'Invincible', color:'#ffe066' },
  BOMB:  { emoji:'💣', label:'Star Bomb', color:'#ff9d4d' },
  MAGNET:{ emoji:'🧲', label:'Star Magnet', color:'#c58bff' }
};

function spawnStar() {
  if (stars.length >= CFG.MAX_STARS) return;
  const theme = LEVEL_THEMES[Math.min(level, 10)] || LEVEL_THEMES[1];
  if (Math.random() < 0.07) {
    const keys = Object.keys(PUS);
    const k = keys[Math.floor(Math.random()*keys.length)];
    const p = PUS[k];
    starsPowerups++;
    stars.push({ type:'PU', pu:k, x:40+Math.random()*(W-80), y:-20, speed:2, radius:18, emoji:p.emoji, label:p.label, points:0, color:p.color });
    return;
  }
  const typeKeys = Object.keys(theme.starTypes);
  const tk = typeKeys[Math.floor(Math.random()*typeKeys.length)];
  const props = theme.starTypes[tk];
  const isHazard = props.points < 0;
  if (isHazard) starsHazards++; else starsAvailable++;
  stars.push({
    type: tk, props, color: props.color, radius: props.radius,
    x: props.radius + 20 + Math.random()*(W - props.radius*2 - 40),
    y: -props.radius,
    speed: props.speed * DF().spd * (1 + 0.05*(level-1)),
    points: props.points,
    emoji: props.emoji, label: props.label, fact: props.fact,
    wob: level >= 2 && isHazard,
    ph: Math.random()*Math.PI*2,
    hole: /Black Hole|Event Horizon/.test(props.label)
  });
}

function applyPowerUp(kind, x) {
  sfx('powerup', (x/W)*2 - 1);
  buzz([30]);
  if (kind === 'LIFE') starsMissed = Math.max(0, starsMissed - 2);
  if (kind === 'SLOW') slowT = CFG.SLOW_PICKUP;
  if (kind === 'INV') invT = CFG.INVULN_PICKUP;
  if (kind === 'BOMB') bombP = true;
  if (kind === 'MAGNET') {
    stars.forEach(s => {
      if (s.points > 0) {
        const dx = rockets[0].x - s.x, dy = rockets[0].y - s.y;
        const d = Math.hypot(dx, dy) || 1;
        s.x += (dx/d)*4; s.y += (dy/d)*4;
      }
    });
  }
  showMessage(`${PUS[kind].emoji} ${PUS[kind].label}!`, 80);
}

function handleCollision(star) {
  if (slowT > 0) star.y -= star.speed * 0.6;
  if (star.wob) star.x = Math.max(20, Math.min(W-20, star.x + Math.sin(frameCount*0.05 + star.ph)*1.6));
  if (star.hole) {
    rockets.forEach(r => {
      const dx = star.x - r.x, dy = star.y - r.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d < 200) { r.x += (dx/d)*1.2; r.y += (dy/d)*1.2; }
    });
  }
  if (star.pu) {
    for (const r of rockets) {
      if (Math.hypot(r.x - star.x, r.y - star.y) < r.w/2 + star.radius) {
        applyPowerUp(star.pu, star.x); boom(star.x, star.y, star.color); return true;
      }
    }
    return star.y > H + 40;
  }
  for (let bi = bullets.length - 1; bi >= 0; bi--) {
    const b = bullets[bi];
    if (Math.hypot(b.x - star.x, b.y - star.y) < star.radius + 4) {
      bullets.splice(bi, 1);
      boom(star.x, star.y, star.color);
      sfx('boom');
      if (star.points > 0) { score += star.points; starsCollected++; }
      return true;
    }
  }
  for (const r of rockets) {
    const d = Math.hypot(r.x - star.x, r.y - star.y);
    if (d < r.w/2 + star.radius) {
      if (star.points > 0) {
        combo++;
        if (combo > maxCombo) maxCombo = combo;
        let bonus = 0;
        for (let i = 0; i < CFG.COMBO_THRESHOLDS.length; i++) if (combo >= CFG.COMBO_THRESHOLDS[i]) bonus = CFG.COMBO_BONUSES[i];
        score += star.points + bonus;
        starsCollected++;
        coinsRun += DF().m;
        S.coins += DF().m;
        S.st.stars++;
        S.st.combo = Math.max(S.st.combo, maxCombo);
        if (!S.unlocks.glossary.includes(star.label)) S.unlocks.glossary.push(star.label);
        if (!S.unlocks.gallery.includes(star.label)) S.unlocks.gallery.push(star.label);
        boom(star.x, star.y, star.color);
        pickupSound(star.points, (star.x/W)*2 - 1);
        buzz([15]);
        showMessage(`⭐ +${star.points + bonus} ${star.label}! ${star.fact}`, 100);
        starHistory.push({ x: star.x, y: star.y });
        if (starHistory.length > CFG.STAR_HISTORY_MAX) starHistory.shift();
        updateMission('starsToday', 1);
        updateMission('bestComboThisWeek', combo);
        return true;
      } else {
        if (invT > 0) { boom(star.x, star.y, '#fff'); return true; }
        combo = 0;
        score += star.points;
        flashT = 12; shakeT = 8;
        boom(star.x, star.y, '#f33');
        sfx('boom', (star.x/W)*2 - 1);
        buzz([40,30,40]);
        showMessage(`⚠️ ${star.label}! ${star.fact}`, 100);
        return true;
      }
    }
  }
  if (star.y > H + star.radius * 2) {
    starsMissed++; combo = 0;
    return true;
  }
  return false;
}

function getRocketInput(r) {
  let dx = 0, dy = 0;
  if (!r.coopKey) {
    if (keys['ArrowLeft'] || keys['a'] || keys['A']) dx -= r.speed;
    if (keys['ArrowRight'] || keys['d'] || keys['D']) dx += r.speed;
    if (keys['ArrowUp'] || keys['w'] || keys['W']) dy -= r.speed;
    if (keys['ArrowDown'] || keys['s'] || keys['S']) dy += r.speed;
    if (mobileKeys.left) dx -= r.speed;
    if (mobileKeys.right) dx += r.speed;
    if (mobileKeys.up) dy -= r.speed;
    if (mobileKeys.down) dy += r.speed;
    if (isTouching && touchX !== null && touchY !== null) {
      const tx = touchX - r.x, ty = touchY - r.y;
      const d = Math.hypot(tx, ty);
      if (d > 10) { const sp = Math.min(r.speed, d/10); dx += (tx/d)*sp; dy += (ty/d)*sp; }
    }
  } else {
    if (coopKeys['w']) dy -= r.speed;
    if (coopKeys['s']) dy += r.speed;
    if (coopKeys['a']) dx -= r.speed;
    if (coopKeys['d']) dx += r.speed;
  }
  if (gameMode === 'classic') {
    dx += driftX;
    dy += gravityPull;
  }
  return { dx, dy };
}

function boom(x, y, color) {
  if (S.cfg.reduceMotion) return;
  const n = S.cfg.lowQuality ? 6 : 14;
  for (let i = 0; i < n; i++) {
    const a = Math.random()*Math.PI*2, s = 1 + Math.random()*3;
    particles.push({ x, y, vx: Math.cos(a)*s, vy: Math.sin(a)*s, l: 30, c: color });
  }
}
function showMessage(text, dur=60) { message = text; messageTimer = dur; }

// =========================================================================
// UPDATE LOOP
// =========================================================================
function updateGame(dt) {
  if (gameState !== 'playing' || gameOver || paused) return;
  const dtn = dt / 16.667;
  frameCount++;
  elapsed += dt;

  if (focusActive && focusMeter > 0) {
    focusMeter = Math.max(0, focusMeter - dtn);
    slowT = Math.max(slowT, 30);
  } else {
    focusMeter = Math.min(CFG.FOCUS_MAX, focusMeter + dtn * 0.6);
  }
  if (slowT > 0) slowT -= dtn;
  if (invT > 0) invT -= dtn;
  if (banT > 0) banT -= dtn;
  if (flashT > 0) flashT -= dtn;
  if (shakeT > 0) shakeT -= dtn;
  if (shootCooldown > 0) shootCooldown -= dtn;

  for (const r of rockets) {
    const { dx, dy } = getRocketInput(r);
    r.x += dx; r.y += dy;
    r.x = Math.max(r.w/2 + 10, Math.min(W - r.w/2 - 10, r.x));
    r.y = Math.max(r.h/2 + 10, Math.min(H - r.h/2 - 10, r.y));
    if (frameCount % 2 === 0) {
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 25) r.trail.shift();
    }
  }
  cameraX = (rockets[0].x / W - 0.5) * 30;
  cameraY = (rockets[0].y / H - 0.5) * 30;

  if (boss) updateBoss(dtn);
  updateHazards(dtn);

  spawnTimer += dtn;
  const rate = Math.max(15, CFG.SPAWN_BASE - level * 3);
  if (spawnTimer >= rate && !boss) {
    spawnTimer = 0;
    spawnStar();
    if (Math.random() < 0.2 && stars.length < 15) spawnStar();
  }

  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    b.y += b.vy * dtn;
    b.life -= dtn;
    if (b.y < -20 || b.life <= 0) bullets.splice(i, 1);
  }

  for (let i = stars.length - 1; i >= 0; i--) {
    const s = stars[i];
    s.y += s.speed * dtn;
    if (handleCollision(s)) stars.splice(i, 1);
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dtn; p.y += p.vy * dtn; p.l -= dtn;
    if (p.l <= 0) particles.splice(i, 1);
  }

  if (bombP) {
    bombP = false;
    stars = stars.filter(s => {
      if (s.pu) return true;
      if (s.points > 0) { score += s.points; starsCollected++; S.coins += DF().m; S.st.stars++; boom(s.x, s.y, '#ffa'); }
      return false;
    });
    sfx('level');
  }

  if (!gameOver && starsMissed >= maxMisses) {
    gameOver = true;
    showMessage('💫 Game Over!', 9999);
    setTimeout(() => showGameOver(false), 1200);
  }

  const isBossLevel = gameMode === 'classic' && currentLevelInPlanet === LEVELS_PER_PLANET;
  if (gameMode !== 'boss' && !isBossLevel && starsCollected >= starsNeeded() && gameState === 'playing') {
    triggerLevelComplete();
  }

  if (messageTimer > 0) messageTimer -= dtn;
  for (const b of bgStars) b.twinkle += 0.03 * dtn;
  if (frameCount % 60 === 0) checkAchievements();
}

function triggerLevelComplete() {
  if (gameState !== 'playing') return;
  gameState = 'levelComplete';
  completedLevel = level;
  completedPlanet = currentPlanet;
  completedLevelInPlanet = currentLevelInPlanet;
  completedLevelScore = score;

  const need = starsNeeded();
  const missRatio = starsMissed / maxMisses;
  const scoreRatio = score / (need * 80);
  let stars = 1;
  if (missRatio < 0.3 && scoreRatio > 0.7) stars = 2;
  if (missRatio < 0.1 && scoreRatio > 1.2) stars = 3;
  if (starsMissed === 0) stars = 3;
  completedStarRating = stars;

  completedStats = {
    collected: starsCollected, available: starsAvailable, missed: starsMissed,
    hazards: starsHazards, powerups: starsPowerups, required: need,
    levelScore: score, combo: maxCombo, stars
  };
  lcSlideY = 0; lcSlideV = 0; lcDragging = false; lcDismissed = false;
  totalScore += score;
  const bonusCoins = 5 * completedLevel * DF().m;
  S.coins += bonusCoins;

  if (gameMode === 'classic') {
    const camp = PLANET_CAMPAIGNS[currentPlanet];
    const prevProgress = S.st.planetProgress[camp.id] || 0;
    if (currentLevelInPlanet > prevProgress) {
      S.st.planetProgress[camp.id] = currentLevelInPlanet;
    }
    const key = `${camp.id}-${currentLevelInPlanet}`;
    if (!S.st.levelStars[key] || S.st.levelStars[key] < stars) {
      S.st.levelStars[key] = stars;
    }
    if (stars === 3) updateMission('threeStarLevel', 1);

    if (currentLevelInPlanet >= LEVELS_PER_PLANET) {
      if (!S.unlocks.gallery.includes('TROPHY_' + camp.id)) {
        S.unlocks.gallery.push('TROPHY_' + camp.id);
      }
      if (camp.unlockTrail) {
        const trailIdx = TRAILS.indexOf(camp.unlockTrail);
        if (trailIdx >= 0 && !S.own.t.includes(trailIdx)) {
          S.own.t.push(trailIdx);
          toast(`🎁 Unlocked "${camp.unlockTrail}" trail!`);
        }
      }
      S.coins += 100;
      updateMission('planetCompleted', 1);

      const nextIdx = currentPlanet + 1;
      if (nextIdx < PLANET_CAMPAIGNS.length) {
        setTimeout(() => toast(`🎉 ${camp.name} complete! ${PLANET_CAMPAIGNS[nextIdx].name} unlocked! +100🪙`), 300);
      } else if (!S.st.universeCleared) {
        S.st.universeCleared = true;
        setTimeout(() => toast(`🌌 UNIVERSE UNLOCKED! +100🪙`), 300);
      }
    }
  } else {
    S.st.levels = Math.max(S.st.levels, completedLevel);
  }

  unlockPlanetsForLevel(completedLevel + 1);
  updateMission('levelsThisWeek', 1);
  updateMission('bestScoreToday', totalScore);
  if (starsMissed === 0) updateMission('noMissLevel', 1);

  if (gameMode === 'classic') {
    const camp = PLANET_CAMPAIGNS[currentPlanet];
    const nextLevelInPlanet = currentLevelInPlanet + 1;
    if (nextLevelInPlanet <= LEVELS_PER_PLANET) {
      S.prog = { level: nextLevelInPlanet, planet: currentPlanet, total: totalScore, name: playerName, age: playerAge };
    } else if (currentPlanet + 1 < PLANET_CAMPAIGNS.length) {
      S.prog = { level: 1, planet: currentPlanet + 1, total: totalScore, name: playerName, age: playerAge };
    } else {
      S.prog = null;
    }
  }

  S.st.best = Math.max(S.st.best, totalScore);
  save();
  sfx('level');
  sfx('applause');
}

function endlessMode() { return gameMode === 'endless' || gameMode === 'boss'; }

// =========================================================================
// ACHIEVEMENTS
// =========================================================================
const ACH = [
  ['s1', '🌟 First Star', () => S.st.stars >= 1],
  ['s100', '✨ 100 Stars', () => S.st.stars >= 100],
  ['c10', '🔥 10x Combo', () => S.st.combo >= 10],
  ['l3', '🪐 Cleared 3 levels', () => Object.values(S.st.planetProgress).reduce((a,b)=>a+b,0) >= 3],
  ['l10', '🏆 Cleared 10 levels', () => Object.values(S.st.planetProgress).reduce((a,b)=>a+b,0) >= 10],
  ['mercury_done', '☿ Mercury conquered', () => (S.st.planetProgress.mercury || 0) >= 10],
  ['venus_done', '♀ Venus conquered', () => (S.st.planetProgress.venus || 0) >= 10],
  ['earth_done', '🌍 Earth conquered', () => (S.st.planetProgress.earth || 0) >= 10],
  ['mars_done', '🔴 Mars conquered', () => (S.st.planetProgress.mars || 0) >= 10],
  ['jupiter_done', '🟠 Jupiter conquered', () => (S.st.planetProgress.jupiter || 0) >= 10],
  ['saturn_done', '🪐 Saturn conquered', () => (S.st.planetProgress.saturn || 0) >= 10],
  ['uranus_done', '🧊 Uranus conquered', () => (S.st.planetProgress.uranus || 0) >= 10],
  ['neptune_done', '🔵 Neptune conquered', () => (S.st.planetProgress.neptune || 0) >= 10],
  ['universe', '🌌 Universe Master', () => S.st.universeCleared],
  ['q', '🧠 Perfect Quiz', () => S.st.perfect],
  ['rich', '🪙 200 Coins', () => S.coins >= 200],
  ['quiz20', '📚 Quiz Master', () => S.st.quiz >= 20],
  ['streak7', '🔥 7-Day Streak', () => S.st.dailyStreak >= 7],
  ['boss1', '👾 Boss Slayer', () => (S.st.bossDefeats||0) >= 1],
  ['boss5', '💥 Boss Hunter', () => (S.st.bossDefeats||0) >= 5],
  ['allstars', '⭐ 30 three-star levels', () => Object.values(S.st.levelStars).filter(s => s === 3).length >= 30]
];
function checkAchievements() {
  ACH.forEach(a => {
    if (!S.ach[a[0]] && a[2]()) {
      S.ach[a[0]] = 1;
      toast(`🏅 Achievement: ${a[1]}`);
      save();
    }
  });
}

// =========================================================================
// GAME OVER
// =========================================================================
function showGameOver(win = false) {
  if (sessionStart) { S.st.playtime += Math.floor((performance.now() - sessionStart)/1000); sessionStart = 0; }
  document.getElementById('gameOver').classList.add('show');
  document.getElementById('gameOverTitle').classList.toggle('hidden', win);
  document.getElementById('winTitle').classList.toggle('hidden', !win);
  const finalScore = win ? totalScore : totalScore + score;
  document.getElementById('finalScore').textContent = `Final Score: ${finalScore}`;
  const stats = completedStats || { collected: starsCollected, available: starsAvailable };
  const avail = Math.max(stats.available, stats.collected);
  document.getElementById('goStats').textContent =
    `⭐ ${stats.collected}/${avail} stars • Best combo: ${maxCombo}x • 🪙 +${coinsRun}`;

  if (endlessMode()) {
    S.endlessBest = Math.max(S.endlessBest || 0, finalScore);
    save();
  } else if (win) {
    S.st.best = Math.max(S.st.best, finalScore);
    save();
  }
  updateMission('bestScoreToday', finalScore);

  const retryBtn = document.getElementById('retryBtn');
  const mainBtn = document.getElementById('mainMenuBtn');
  if (win) {
    retryBtn.textContent = '🔄 Play from Start';
    retryBtn.onclick = () => { document.getElementById('gameOver').classList.remove('show'); goToMainMenu(); };
    mainBtn.classList.add('hidden');
    gameState = 'win';
  } else {
    const camp = PLANET_CAMPAIGNS[completedPlanet] || PLANET_CAMPAIGNS[0];
    document.getElementById('gameOverTitle').textContent = `💫 Game Over! (${camp.emoji} ${camp.name} Lv${completedLevelInPlanet})`;
    retryBtn.textContent = endlessMode() ? '🔄 Retry' : `🔄 Retry ${camp.name} Lv${completedLevelInPlanet}`;
    retryBtn.onclick = () => {
      document.getElementById('gameOver').classList.remove('show');
      if (endlessMode()) { level = 1; totalScore = 0; endlessLevel = 1; }
      else {
        level = themeForCampaign(completedPlanet, completedLevelInPlanet);
        currentPlanet = completedPlanet;
        currentLevelInPlanet = completedLevelInPlanet;
      }
      completedStats = null;
      gameState = 'playing';
      document.getElementById('mobileControls').classList.add('show');
      resetGame();
    };
    mainBtn.classList.remove('hidden');
    gameState = 'gameOver';
  }
  document.getElementById('mobileControls').classList.remove('show');
  wasOver = true;
  if (win) sfx('victory');
}

// =========================================================================
// QUIZ (with per-planet no-repeat tracking)
// =========================================================================
let quizQuestions = [], currentQuestion = 0, quizScore = 0;
let quizAnswered = false, quizSelected = -1, quizShowFact = false, quizWaiting = false;
let totalQuizQuestions = 3;

function startQuiz() {
  gameState = 'quiz';
  let quizPool = BASE_QUIZ;

  if (gameMode === 'classic') {
    const camp = PLANET_CAMPAIGNS[completedPlanet];
    if (PLANET_QUIZ[camp.id]) {
      if (!S.st.usedQuiz) S.st.usedQuiz = {};
      if (!S.st.usedQuiz[camp.id]) S.st.usedQuiz[camp.id] = [];

      const allQuestions = PLANET_QUIZ[camp.id];
      const usedIdx = S.st.usedQuiz[camp.id];
      const unusedIdx = [];

      for (let i = 0; i < allQuestions.length; i++) {
        if (!usedIdx.includes(i)) unusedIdx.push(i);
      }

      if (unusedIdx.length === 0) {
        S.st.usedQuiz[camp.id] = [];
        for (let i = 0; i < allQuestions.length; i++) unusedIdx.push(i);
      }

      for (let i = unusedIdx.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [unusedIdx[i], unusedIdx[j]] = [unusedIdx[j], unusedIdx[i]];
      }

      const picked = unusedIdx.slice(0, DF().q);
      picked.forEach(idx => S.st.usedQuiz[camp.id].push(idx));

      quizPool = picked.map(idx => {
        const q = allQuestions[idx];
        return {question: q.q, options: q.options, correct: q.correct, fun_fact: q.fact, d: 1};
      });
    }
  } else {
    quizPool = BASE_QUIZ.filter(q => q.d <= DF().d)
      .sort(() => Math.random() - 0.5)
      .slice(0, DF().q);
  }

  quizQuestions = quizPool;
  totalQuizQuestions = quizQuestions.length;
  currentQuestion = 0; quizScore = 0;
  quizAnswered = false; quizSelected = -1; quizShowFact = false; quizWaiting = false;
  document.getElementById('mobileControls').classList.remove('show');
  save();
}

function nextQuizQuestion() {
  currentQuestion++;
  quizAnswered = false; quizSelected = -1; quizShowFact = false;
  if (currentQuestion >= totalQuizQuestions) {
    const c = Math.round(quizScore / 10 * 5 * DF().m);
    S.coins += c;
    S.st.quiz += quizScore / 10;
    if (quizScore === totalQuizQuestions * 10) S.st.perfect = 1;
    updateMission('quizThisWeek', quizScore / 10);
    save();
    checkAchievements();
    gameState = 'playing';
    document.getElementById('mobileControls').classList.add('show');
    resetGame();
    if (c > 0) showMessage(`🧠 Quiz reward: +${c}🪙`, 100);
  }
}

function handleQuizClick(mx, my) {
  if (currentQuestion >= totalQuizQuestions) return;
  if (quizWaiting) { quizWaiting = false; nextQuizQuestion(); return; }
  if (quizAnswered) return;
  const q = quizQuestions[currentQuestion];
  if (!q) return;
  for (let i = 0; i < 4; i++) {
    const x = W/2 - 260, y = 280 + i*60, w = 520, h = 50;
    if (mx >= x && mx <= x+w && my >= y && my <= y+h) {
      quizSelected = i; quizAnswered = true;
      if (i === q.correct) { quizScore += 10; sfx('good'); } else { sfx('bad'); }
      quizShowFact = true; quizWaiting = true;
      speak(q.fun_fact);
      break;
    }
  }
}

// =========================================================================
// ASTRO CHALLENGE
// =========================================================================
function openAstroChallenge() {
  closePanel();
  document.getElementById('ui').classList.add('hidden');
  document.getElementById('ui').classList.remove('active');
  document.getElementById('mobileControls').classList.remove('show');
  gameState = 'astroChallenge';
  acQuestions = [...ASTRO_CHALLENGE].sort(() => Math.random() - 0.5).slice(0, 8);
  acCurrent = 0; acScore = 0; acAnswered = false; acSelected = -1; acShowFact = false; acWaiting = false;
}
function nextAstroQuestion() {
  acCurrent++;
  acAnswered = false; acSelected = -1; acShowFact = false;
  if (acCurrent >= acQuestions.length) {
    const reward = acScore * 3;
    S.coins += reward;
    save();
    toast(`🔮 Astro Challenge: ${acScore}/${acQuestions.length} correct! +${reward}🪙`);
    setTimeout(() => goToMainMenu(), 1500);
  }
}
function handleAstroClick(mx, my) {
  if (acCurrent >= acQuestions.length) return;
  if (acWaiting) { acWaiting = false; nextAstroQuestion(); return; }
  if (acAnswered) return;
  const q = acQuestions[acCurrent];
  if (!q) return;
  for (let i = 0; i < 4; i++) {
    const x = W/2 - 260, y = 300 + i*60, w = 520, h = 50;
    if (mx >= x && mx <= x+w && my >= y && my <= y+h) {
      acSelected = i;
      acAnswered = true;
      if (i === q.correct) { acScore++; sfx('good'); } else sfx('bad');
      acShowFact = true;
      acWaiting = true;
      speak(q.fact);
      break;
    }
  }
}
function drawAstroChallenge() {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#1a0a3a'); grad.addColorStop(0.5, '#2d1b5e'); grad.addColorStop(1, '#1a0a3a');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
  for (const b of bgStars) {
    const br = 100 + 155 * Math.sin(b.twinkle + elapsed * 0.001);
    ctx.fillStyle = `rgba(${br},${br},${br},0.8)`;
    ctx.beginPath(); ctx.arc(b.x, b.y, b.size, 0, Math.PI*2); ctx.fill();
  }
  ctx.font = 'bold 36px Arial';
  ctx.fillStyle = '#ffd700'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  ctx.fillText('🔮 Astro Challenge', W/2, 14);
  ctx.font = '22px Arial'; ctx.fillStyle = '#0ff'; ctx.textAlign = 'left';
  ctx.fillText(`Score: ${acScore}/${acQuestions.length}`, 20, 20);
  ctx.textAlign = 'right';
  ctx.fillText(`Q ${acCurrent+1}/${acQuestions.length}`, W - 20, 20);

  if (acCurrent < acQuestions.length) {
    const q = acQuestions[acCurrent];
    ctx.font = '20px Arial'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const words = q.q.split(' ');
    let line = '', y = 110;
    for (const w of words) {
      const test = line + w + ' ';
      if (ctx.measureText(test).width > 660 && line) {
        ctx.fillText(line.trim(), W/2, y); y += 28; line = w + ' ';
      } else line = test;
    }
    if (line) ctx.fillText(line.trim(), W/2, y);

    const letters = ['A','B','C','D'];
    for (let i = 0; i < 4; i++) {
      const x = W/2 - 260, yy = 300 + i*60, w = 520, h = 50;
      let color = 'white';
      if (acAnswered) {
        if (i === q.correct) color = '#32ff32';
        else if (i === acSelected) color = '#ff3232';
      }
      ctx.fillStyle = 'rgba(50,50,100,0.8)'; ctx.strokeStyle = color; ctx.lineWidth = 2;
      ctx.fillRect(x, yy, w, h); ctx.strokeRect(x, yy, w, h);
      ctx.font = '22px Arial'; ctx.fillStyle = color; ctx.textAlign = 'left';
      ctx.fillText(`${letters[i]}. ${q.options[i]}`, x + 20, yy + 25);
    }
    if (acShowFact) {
      ctx.font = '16px Arial'; ctx.fillStyle = '#0ff'; ctx.textAlign = 'center';
      const fact = '💡 ' + q.fact;
      const m = ctx.measureText(fact);
      ctx.fillStyle = 'rgba(0,0,50,0.85)';
      ctx.fillRect(W/2 - m.width/2 - 20, 545, m.width + 40, 40);
      ctx.strokeStyle = '#0ff'; ctx.strokeRect(W/2 - m.width/2 - 20, 545, m.width + 40, 40);
      ctx.fillStyle = '#0ff'; ctx.fillText(fact, W/2, 565);
    }
    if (acWaiting) {
      ctx.font = 'bold 16px Arial'; ctx.fillStyle = '#ff0'; ctx.textAlign = 'center';
      ctx.fillText('👆 Tap (or Enter) to continue', W/2, 265);
    }
  }
}

