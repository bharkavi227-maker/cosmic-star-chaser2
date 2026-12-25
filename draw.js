'use strict';

// =========================================================================
// DRAWING
// =========================================================================
function drawBackground() {
  const theme = LEVEL_THEMES[Math.min(level, 10)] || LEVEL_THEMES[1];
  ctx.fillStyle = getBgGradient(theme);
  ctx.fillRect(0, 0, W, H);
  if (!S.cfg.reduceMotion && !S.cfg.lowQuality) {
    const t = elapsed * 0.0003;
    for (let i = 0; i < 4; i++) {
      const nx = W * (0.2 + i*0.22) + Math.sin(t+i)*30 - cameraX*(0.5+i*0.1);
      const ny = H * (0.15 + (i%2)*0.4) + Math.cos(t*0.7+i)*20 - cameraY*(0.3+i*0.1);
      const rad = 180 + i*40;
      const g = ctx.createRadialGradient(nx, ny, 0, nx, ny, rad);
      g.addColorStop(0, theme.bgMid + '40'); g.addColorStop(1, 'transparent');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(nx, ny, rad, 0, Math.PI*2); ctx.fill();
    }
  }
  for (const b of bgStars) {
    const bx = ((b.x - cameraX * b.speed) % W + W) % W;
    const by = ((b.y - cameraY * b.speed) % H + H) % H;
    const brightness = 100 + 155 * Math.sin(b.twinkle);
    ctx.fillStyle = `rgba(${brightness},${brightness},${brightness},0.8)`;
    ctx.beginPath(); ctx.arc(bx, by, b.size, 0, Math.PI*2); ctx.fill();
  }
}

function drawStars() {
  if (starHistory.length > 1) {
    ctx.strokeStyle = 'rgba(180,220,255,0.25)';
    ctx.lineWidth = 1; ctx.beginPath();
    for (let i = 0; i < starHistory.length; i++) {
      const p = starHistory[i];
      if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
  }
  for (const s of stars) {
    if (!S.cfg.lowQuality) {
      makeGlow(s.props ? s.props.color : s.color);
      ctx.save();
      ctx.globalAlpha = 0.6;
      ctx.drawImage(glowCanvas, s.x - s.radius*2, s.y - s.radius*2, s.radius*4, s.radius*4);
      ctx.restore();
    }
    const pulse = Math.sin(frameCount * 0.06 + (s.ph||0)) * 0.8;
    const rad = s.radius + pulse * 0.6;
    ctx.fillStyle = s.props ? s.props.color : s.color;
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1;
    if (S.cfg.colorblind && s.points < 0) {
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const ang = (k/6)*Math.PI*2;
        const px = s.x + Math.cos(ang)*rad;
        const py = s.y + Math.sin(ang)*rad;
        if (k===0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#f00'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(s.x, s.y, rad + 4, 0, Math.PI*2); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(s.x, s.y, rad, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    }
    ctx.font = `${s.radius * 1.2}px Arial`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = 'white';
    ctx.fillText(s.emoji, s.x, s.y);
    ctx.font = '11px Arial'; ctx.fillStyle = 'white'; ctx.textBaseline = 'bottom';
    ctx.fillText(s.label, s.x, s.y + s.radius + 14);
    if (s.points) {
      ctx.fillStyle = s.points > 0 ? '#32ff32' : '#ff3232';
      ctx.fillText((s.points>0?'+':'') + s.points, s.x, s.y + s.radius + 27);
    }
  }
}

function drawRocket(r, idx) {
  const color = COLORS[S.sel.c], design = S.sel.d;
  const trailKey = TRAILS[S.sel.t || 0];
  const trailColors = TRAIL_COLORS[trailKey];
  for (let i = 0; i < r.trail.length; i++) {
    const alpha = i / r.trail.length * 0.6;
    ctx.globalAlpha = alpha;
    if (trailColors) ctx.fillStyle = trailColors[i % trailColors.length];
    else ctx.fillStyle = combo >= 10 ? `hsl(${frameCount*4 % 360},90%,60%)` : color;
    const size = trailKey === 'Sparkle' ? 2 + Math.random()*4 : trailKey === 'Galaxy' ? 4 + (i/r.trail.length)*7 : trailKey === 'Saturn Ring' ? 3 + (i/r.trail.length)*4 : 3 + (i/r.trail.length)*5;
    ctx.beginPath(); ctx.arc(r.trail[i].x, r.trail[i].y, size, 0, Math.PI*2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  let tilt = 0;
  if (r.trail.length >= 2) {
    const p = r.trail[r.trail.length - 2];
    tilt = Math.max(-0.26, Math.min(0.26, (r.x - p.x) * 0.05));
  }
  ctx.save();
  ctx.translate(r.x, r.y); ctx.rotate(tilt); ctx.translate(-r.x, -r.y);

  const flameCol = FLAME_COLORS[FLAMES[S.sel.f || 0]] || FLAME_COLORS.Classic;
  const fh = 15 + Math.random()*10, by = r.y + r.h/2;
  ctx.fillStyle = flameCol.outer;
  ctx.beginPath(); ctx.moveTo(r.x-12, by); ctx.lineTo(r.x, by+fh); ctx.lineTo(r.x+12, by); ctx.fill();
  ctx.fillStyle = flameCol.inner;
  ctx.beginPath(); ctx.moveTo(r.x-6, by); ctx.lineTo(r.x, by+fh/2+Math.random()*5); ctx.lineTo(r.x+6, by); ctx.fill();

  ctx.fillStyle = color;
  ctx.strokeStyle = '#fff9'; ctx.lineWidth = 2;
  ctx.beginPath();
  if (design === 0) {
    ctx.moveTo(r.x, r.y - r.h/2);
    ctx.lineTo(r.x - r.w/2, by);
    ctx.lineTo(r.x + r.w/2, by);
    ctx.closePath();
  } else if (design === 1) {
    ctx.moveTo(r.x, r.y - r.h/2 - 10);
    ctx.lineTo(r.x - 9, by);
    ctx.lineTo(r.x - r.w/2, by + 4);
    ctx.lineTo(r.x - 9, by - 8);
    ctx.lineTo(r.x + 9, by - 8);
    ctx.lineTo(r.x + r.w/2, by + 4);
    ctx.lineTo(r.x + 9, by);
    ctx.closePath();
  } else if (design === 2) {
    ctx.ellipse(r.x, r.y, r.w/3, r.h/2, 0, 0, Math.PI*2);
    ctx.moveTo(r.x - r.w/3, r.y + 8); ctx.lineTo(r.x - r.w/2 - 4, by); ctx.lineTo(r.x - 6, by - 4);
    ctx.moveTo(r.x + r.w/3, r.y + 8); ctx.lineTo(r.x + r.w/2 + 4, by); ctx.lineTo(r.x + 6, by - 4);
  } else if (design === 3) {
    ctx.ellipse(r.x, r.y + 8, r.w/2 + 6, r.h/5, 0, 0, Math.PI*2);
  } else if (design === 4) {
    ctx.moveTo(r.x, r.y - r.h/2 - 6);
    ctx.quadraticCurveTo(r.x + r.w/2, r.y, r.x + r.w/3, by);
    ctx.lineTo(r.x - r.w/3, by);
    ctx.quadraticCurveTo(r.x - r.w/2, r.y, r.x, r.y - r.h/2 - 6);
    ctx.closePath();
  } else {
    const cx = r.x, cy = r.y, R = r.w * 0.7, r2 = R * 0.45;
    for (let k = 0; k < 10; k++) {
      const ang = -Math.PI/2 + k * Math.PI/5;
      const rad = k % 2 === 0 ? R : r2;
      if (k === 0) ctx.moveTo(cx + Math.cos(ang)*rad, cy + Math.sin(ang)*rad);
      else ctx.lineTo(cx + Math.cos(ang)*rad, cy + Math.sin(ang)*rad);
    }
    ctx.closePath();
  }
  ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#add8e6'; ctx.strokeStyle = '#4444aa';
  ctx.beginPath(); ctx.arc(r.x, r.y - (design===3?6:5), design===3?14:11, 0, Math.PI*2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#223';
  [-5, 5].forEach(o => { ctx.beginPath(); ctx.arc(r.x+o, r.y-7, 2, 0, Math.PI*2); ctx.fill(); });

  if (invT > 0) {
    ctx.strokeStyle = `rgba(255,224,102,${invT < 90 && frameCount % 10 < 5 ? 0.2 : 0.8})`;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(r.x, r.y, r.w * 0.8, 0, Math.PI*2); ctx.stroke();
  }
  if (idx === 0 && focusMeter < CFG.FOCUS_MAX) {
    const ratio = focusMeter / CFG.FOCUS_MAX;
    ctx.strokeStyle = 'rgba(100,200,255,0.7)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(r.x, r.y, r.w * 1.1, -Math.PI/2, -Math.PI/2 + Math.PI*2*ratio); ctx.stroke();
  }
  const badge = BADGES[S.sel.b || 0];
  if (badge && badge !== 'None' && idx === 0) {
    ctx.font = '20px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    ctx.fillText(badge, r.x, r.y - r.h/2 - 6);
  }
  ctx.restore();
}

function drawBullets() {
  for (const b of bullets) {
    ctx.save();
    ctx.shadowColor = '#ff6'; ctx.shadowBlur = 12;
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(b.x, b.y, 4, 0, Math.PI*2); ctx.fill();
    ctx.restore();
  }
}
function drawParticles() {
  if (S.cfg.reduceMotion) return;
  for (const p of particles) {
    ctx.globalAlpha = p.l / 30;
    ctx.fillStyle = p.c;
    ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
  }
  ctx.globalAlpha = 1;
}

function drawUI() {
  ctx.font = 'bold 38px Arial';
  ctx.fillStyle = '#ffd700'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  ctx.fillText(`${score}`, 12, 10);

  ctx.font = '17px Arial';
  ctx.fillStyle = '#add8e6';
  if (gameMode === 'classic') {
    const camp = PLANET_CAMPAIGNS[currentPlanet];
    ctx.fillText(`${camp.emoji} ${camp.name} • Lv${currentLevelInPlanet}/${LEVELS_PER_PLANET}${currentLevelInPlanet === LEVELS_PER_PLANET ? ' 👾' : ''}`, 12, 54);
  } else {
    ctx.fillText(`Lv${level} ${LEVEL_THEMES[Math.min(level,10)].name}${gameMode === 'endless' ? ` (∞${endlessLevel})` : gameMode === 'boss' ? ' (BOSS)' : gameMode === 'coop' ? ' (CO-OP)' : ''}`, 12, 54);
  }

  const need = starsNeeded();
  const ratio = Math.min(1, starsCollected / need);
  if (currentLevelInPlanet !== LEVELS_PER_PLANET || gameMode !== 'classic') {
    ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(12, 80, 180, 8);
    ctx.fillStyle = '#32ff32'; ctx.fillRect(12, 80, 180 * ratio, 8);
    ctx.font = '12px Arial'; ctx.fillStyle = '#fff';
    ctx.fillText(`⭐ ${starsCollected}/${need}`, 12, 92);
  }
  ctx.fillStyle = '#ff5555';
  ctx.font = '12px Arial';
  ctx.fillText(`💫 ${starsMissed}/${maxMisses}`, 12, 110);

  if (combo >= 2) {
    ctx.font = 'bold 28px Arial';
    ctx.fillStyle = '#ff0'; ctx.textAlign = 'center';
    ctx.fillText(`🔥 ${combo}x`, W/2, 60);
  }

  ctx.font = '15px Arial'; ctx.fillStyle = '#0ff'; ctx.textAlign = 'right';
  ctx.fillText(`👨‍🚀 ${playerName}`, W - 55, 10);
  ctx.fillStyle = '#ffd700';
  ctx.fillText(`🪙 ${S.coins}`, W - 55, 30);

  let py = 52;
  if (invT > 0) { ctx.fillStyle = '#ffe066'; ctx.fillText(`🛡️ ${Math.ceil(invT/60)}s`, W - 55, py); py += 20; }
  if (slowT > 0) { ctx.fillStyle = '#7fd8ff'; ctx.fillText(`⏳ ${Math.ceil(slowT/60)}s`, W - 55, py); }

  if (message && messageTimer > 0) {
    ctx.font = message.length > 28 ? '17px Arial' : '23px Arial';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const m = ctx.measureText(message);
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(W/2 - m.width/2 - 20, 140, m.width + 40, 36);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1;
    ctx.strokeRect(W/2 - m.width/2 - 20, 140, m.width + 40, 36);
    ctx.fillStyle = '#fff';
    ctx.fillText(message, W/2, 158);
  }

  if (banT > 0 && gameState === 'playing') {
    const a = Math.min(1, banT / 40);
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 230, W, 110);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = 'bold 40px Arial'; ctx.fillStyle = '#ffd700';
    if (gameMode === 'classic') {
      const camp = PLANET_CAMPAIGNS[currentPlanet];
      const isBoss = currentLevelInPlanet === LEVELS_PER_PLANET;
      ctx.fillText(`${camp.emoji} ${camp.name} — ${isBoss ? 'BOSS: ' + camp.boss : 'Level ' + currentLevelInPlanet}`, W/2, 270);
      ctx.font = '14px Arial'; ctx.fillStyle = '#0ff';
      ctx.fillText(camp.desc, W/2, 300);
    } else {
      ctx.fillText(`Level ${level}: ${LEVEL_THEMES[Math.min(level,10)].name}`, W/2, 270);
    }
    ctx.font = '18px Arial'; ctx.fillStyle = '#fff';
    ctx.fillText(currentLevelInPlanet === LEVELS_PER_PLANET ? 'Defeat the boss!' : `Collect ${need} stars!`, W/2, 335);
    ctx.globalAlpha = 1;
  }

  if (flashT > 0) { ctx.fillStyle = `rgba(255,0,0,${flashT/40})`; ctx.fillRect(0, 0, W, H); }
  if (slowT > 0) { ctx.fillStyle = 'rgba(100,200,255,0.08)'; ctx.fillRect(0, 0, W, H); }

  if (paused) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(0, 0, W, H);
    ctx.font = 'bold 56px Arial'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
    ctx.fillText('⏸ PAUSED', W/2, H/2 - 20);
    ctx.font = '24px Arial';
    ctx.fillText('Press P to resume', W/2, H/2 + 40);
  }
}

function drawQuiz() {
  drawBackground();
  ctx.font = 'bold 36px Arial';
  ctx.fillStyle = '#ffd700'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  ctx.fillText('🌟 Planet Quiz! 🌟', W/2, 10);
  ctx.font = '24px Arial'; ctx.fillStyle = '#0ff'; ctx.textAlign = 'left';
  ctx.fillText(`Score: ${quizScore}`, 20, 20);

  if (currentQuestion < totalQuizQuestions) {
    const q = quizQuestions[currentQuestion];
    ctx.font = '26px Arial'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`❓ ${q.question}`, W/2, 120);
    const letters = ['A','B','C','D'];
    for (let i = 0; i < 4; i++) {
      const x = W/2 - 260, y = 280 + i*60, w = 520, h = 50;
      let color = 'white';
      if (quizAnswered) {
        if (i === q.correct) color = '#32ff32';
        else if (i === quizSelected) color = '#ff3232';
      }
      ctx.fillStyle = 'rgba(50,50,100,0.8)'; ctx.strokeStyle = color; ctx.lineWidth = 2;
      ctx.fillRect(x, y, w, h); ctx.strokeRect(x, y, w, h);
      ctx.font = '22px Arial'; ctx.fillStyle = color; ctx.textAlign = 'left';
      ctx.fillText(`${letters[i]}. ${q.options[i]}`, x + 20, y + 25);
    }
    if (quizShowFact) {
      const fact = `💡 ${q.fun_fact}`;
      ctx.font = '18px Arial'; ctx.fillStyle = '#0ff'; ctx.textAlign = 'center';
      const m = ctx.measureText(fact);
      ctx.fillStyle = 'rgba(0,0,50,0.85)';
      ctx.fillRect(W/2 - m.width/2 - 20, 555, m.width + 40, 40);
      ctx.strokeStyle = '#0ff'; ctx.strokeRect(W/2 - m.width/2 - 20, 555, m.width + 40, 40);
      ctx.fillStyle = '#0ff'; ctx.fillText(fact, W/2, 575);
    }
    if (quizWaiting) {
      ctx.font = 'bold 18px Arial'; ctx.fillStyle = '#ff0'; ctx.textAlign = 'center';
      ctx.fillText('👆 Tap (or Enter) to continue', W/2, 245);
    }
  }
}

function drawLevelComplete() {
  drawBackground();
  ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(0, 0, W, H);
  if (!S.cfg.reduceMotion && !S.cfg.lowQuality) {
    for (let i = 0; i < 20; i++) {
      const colors = ['#ffd700','#ffff00','#00ffff','#ff69b4','#32ff32'];
      ctx.fillStyle = colors[i % colors.length];
      ctx.beginPath(); ctx.arc((i*97)%W, (i*131)%H, 2 + (i%3)*1.5, 0, Math.PI*2); ctx.fill();
    }
  }
  const camp = PLANET_CAMPAIGNS[completedPlanet] || PLANET_CAMPAIGNS[0];
  const theme = LEVEL_THEMES[completedLevel] || LEVEL_THEMES[1];
  const trophy = theme.starTypes[theme.trophyStar];
  const stats = completedStats || { collected: starsCollected, available: starsAvailable, missed: starsMissed, hazards: starsHazards, powerups: starsPowerups, required: starsNeeded(), levelScore: completedLevelScore, combo: maxCombo, stars: 1 };
  const offY = lcSlideY;
  const rot = (lcSlideY / H) * 0.05;
  ctx.save();
  ctx.translate(W/2, H/2 + offY); ctx.rotate(rot); ctx.translate(-W/2, -H/2);

  ctx.fillStyle = 'rgba(15,20,45,0.95)'; ctx.strokeStyle = '#ffd700'; ctx.lineWidth = 2;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(W/2 - 340, 30, 680, 520, 24);
  else ctx.rect(W/2 - 340, 30, 680, 520);
  ctx.fill(); ctx.stroke();

  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = 'bold 38px Arial'; ctx.fillStyle = '#ffd700';
  const isBossLevel = completedLevelInPlanet === LEVELS_PER_PLANET;
  ctx.fillText(isBossLevel ? `🎉 ${camp.boss} Defeated!` : `🎉 ${camp.emoji} ${camp.name} Lv${completedLevelInPlanet} Cleared!`, W/2, 70);

  const stars = stats.stars || 1;
  ctx.font = 'bold 48px Arial';
  ctx.fillStyle = '#ffd700';
  ctx.fillText('★'.repeat(stars) + '☆'.repeat(3-stars), W/2, 130);

  const collected = stats.collected;
  const available = Math.max(stats.available, collected);
  const pct = available > 0 ? Math.round((collected / available) * 100) : 100;
  const boxW = 560, boxH = 100, boxX = W/2 - boxW/2, boxY = 180;
  ctx.fillStyle = 'rgba(20,30,60,0.9)'; ctx.strokeStyle = '#ffd700'; ctx.lineWidth = 2;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(boxX, boxY, boxW, boxH, 12);
  else ctx.rect(boxX, boxY, boxW, boxH);
  ctx.fill(); ctx.stroke();

  ctx.font = 'bold 18px Arial'; ctx.fillStyle = '#ffd700'; ctx.textAlign = 'left';
  ctx.fillText('⭐ STAR COLLECTION', boxX + 20, boxY + 25);

  ctx.textAlign = 'center';
  ctx.font = 'bold 32px Arial'; ctx.fillStyle = '#32ff32';
  ctx.fillText(`${collected}`, W/2 - 140, boxY + 60);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 26px Arial';
  ctx.fillText('/', W/2 - 90, boxY + 60);
  ctx.fillStyle = '#0ff'; ctx.font = 'bold 32px Arial';
  ctx.fillText(`${available}`, W/2 - 30, boxY + 60);

  ctx.font = '12px Arial'; ctx.fillStyle = '#aac';
  ctx.fillText('collected', W/2 - 140, boxY + 82);
  ctx.fillText('available', W/2 - 30, boxY + 82);

  ctx.font = 'bold 24px Arial';
  ctx.fillStyle = pct >= 100 ? '#32ff32' : (pct >= 60 ? '#ffd700' : '#ff8c00');
  ctx.textAlign = 'right';
  ctx.fillText(`${pct}%`, boxX + boxW - 20, boxY + 55);
  ctx.font = '12px Arial'; ctx.fillStyle = '#aac';
  ctx.fillText('collected', boxX + boxW - 20, boxY + 80);

  ctx.textAlign = 'center'; ctx.font = '14px Arial'; ctx.fillStyle = '#fff';
  ctx.fillText(`Score: ${stats.levelScore}  •  Missed: ${stats.missed}  •  Best combo: ${stats.combo}x`, W/2, boxY + boxH + 20);

  ctx.font = '18px Arial'; ctx.fillStyle = '#fff';
  ctx.fillText(`🌟 ${trophy.emoji} Trophy: ${trophy.label}`, W/2, 320);

  if (isBossLevel) {
    ctx.font = 'bold 16px Arial'; ctx.fillStyle = '#ffd700';
    ctx.fillText(`🏆 ${camp.name} Campaign Complete!`, W/2, 360);
    ctx.font = '13px Arial'; ctx.fillStyle = '#0ff';
    ctx.fillText(`+100🪙 Bonus • ${camp.unlockTrail ? `"${camp.unlockTrail}" trail unlocked!` : 'Keep going!'}`, W/2, 385);
  }

  const pulse = 0.5 + 0.5 * Math.abs(Math.sin(elapsed / 350));
  ctx.globalAlpha = pulse;
  ctx.font = 'bold 18px Arial'; ctx.fillStyle = '#0ff';
  ctx.fillText('👆 Swipe (or tap) to continue', W/2, 470);
  ctx.globalAlpha = 1;
  ctx.font = '28px Arial'; ctx.fillStyle = '#ffd700';
  ctx.fillText('⬇', W/2, 510);
  ctx.restore();
}

function drawWin() {
  drawBackground();
  if (!S.cfg.reduceMotion && !S.cfg.lowQuality) {
    for (let i = 0; i < 25; i++) {
      const colors = ['#ffd700','#ffff00','#00ffff','#ff69b4','#32ff32','#ff4500'];
      ctx.fillStyle = colors[(Math.random()*colors.length)|0];
      ctx.beginPath(); ctx.arc(Math.random()*W, Math.random()*H, 3 + Math.random()*5, 0, Math.PI*2); ctx.fill();
    }
  }
  ctx.font = 'bold 52px Arial'; ctx.fillStyle = '#ffd700';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🏆 YOU WIN! 🏆', W/2, 130);
  ctx.font = '28px Arial'; ctx.fillStyle = '#0ff';
  ctx.fillText(`Congratulations ${playerName}! 🌟`, W/2, 200);
  ctx.font = '24px Arial'; ctx.fillStyle = '#fff';
  ctx.fillText(`⭐ Final Score: ${totalScore}`, W/2, 280);
  ctx.fillText('🚀 You conquered all 8 planets!', W/2, 320);
  ctx.fillText('🌌 The Universe is now yours.', W/2, 360);
}

