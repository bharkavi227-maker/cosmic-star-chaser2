'use strict';

// =========================================================================
// MAIN LOOP
// =========================================================================
let lastTime = performance.now();
function gameLoop(now) {
  const dt = Math.min(50, now - lastTime);
  lastTime = now;

  if (gameState === 'playing') updateGame(dt);

  if (gameState === 'levelComplete') {
    if (!lcDragging) {
      if (Math.abs(lcSlideV) > 0.5) { lcSlideY += lcSlideV * (dt/16.667) * 0.6; lcSlideV *= 0.9; }
      else if (lcSlideV !== 0) { lcSlideV = 0; lcSlideY = 0; }
    }
    if (!lcDismissed && Math.abs(lcSlideY) > H * 0.6) {
      lcDismissed = true;
      if (gameMode === 'endless') {
        gameState = 'playing';
        resetGame();
        endlessLevel++;
        level = ((endlessLevel - 1) % 10) + 1;
        toast(`♾️ Endless Lv${endlessLevel}`);
      } else if (gameMode === 'classic') {
        if (completedLevelInPlanet === LEVELS_PER_PLANET) {
          const camp = PLANET_CAMPAIGNS[completedPlanet];
          setTimeout(() => {
            speak(`Planet complete! ${camp.name}. ${camp.planetFacts[0]}`);
          }, 500);
          showPlanetFactCard(completedPlanet);
          return;
        }
        if (completedLevelInPlanet < LEVELS_PER_PLANET) {
          currentPlanet = completedPlanet;
          currentLevelInPlanet = completedLevelInPlanet + 1;
          level = themeForCampaign(currentPlanet, currentLevelInPlanet);
          startQuiz();
        } else if (completedPlanet + 1 < PLANET_CAMPAIGNS.length) {
          currentPlanet = completedPlanet + 1;
          currentLevelInPlanet = 1;
          level = themeForCampaign(currentPlanet, currentLevelInPlanet);
          startQuiz();
        } else {
          if (!S.st.universeCleared) {
            S.st.universeCleared = true;
            save();
          }
          showGameOver(true);
        }
      } else if (gameMode === 'coop') {
        startQuiz();
      } else {
        showGameOver(true);
      }
    }
  }

  ctx.clearRect(0, 0, W, H);

  if (gameState === 'title' || gameState === 'nameInput') {
    drawBackground();
  } else if (gameState === 'playing') {
    ctx.save();
    if (shakeT > 0) ctx.translate((Math.random()-0.5)*shakeT, (Math.random()-0.5)*shakeT);
    drawBackground();
    drawHazards();
    drawStars();
    drawBullets();
    rockets.forEach((r, i) => drawRocket(r, i));
    if (boss) { drawBoss(); drawBossAttacks(); }
    else if (gameMode === 'classic') {
      for (const a of bossAttacks) {
        if (!a.hazard) continue;
        ctx.save();
        ctx.shadowColor = a.color; ctx.shadowBlur = 15;
        ctx.fillStyle = a.color;
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI*2); ctx.fill();
        ctx.restore();
      }
    }
    drawParticles();
    ctx.restore();
    drawUI();
  } else if (gameState === 'levelComplete') {
    drawLevelComplete();
  } else if (gameState === 'quiz') {
    drawQuiz();
  } else if (gameState === 'astroChallenge') {
    drawAstroChallenge();
  } else if (gameState === 'win') {
    drawWin();
  } else if (gameState === 'gameOver') {
    drawBackground();
    drawStars();
    rockets.forEach((r, i) => drawRocket(r, i));
    drawUI();
  }

  requestAnimationFrame(gameLoop);
}

// =========================================================================
// PLANET FACT CARD — with Continue to next planet + Home
// =========================================================================
function showPlanetFactCard(planetIdx) {
  const camp = PLANET_CAMPAIGNS[planetIdx];
  const nextIdx = planetIdx + 1;
  const nextCamp = nextIdx < PLANET_CAMPAIGNS.length ? PLANET_CAMPAIGNS[nextIdx] : null;

  const nextButtonHtml = nextCamp
    ? `<button class="btn" style="background:linear-gradient(45deg,#7dff7d,#32ff32);color:#000;margin:6px" onclick="closePanel();continueToNextPlanet()">▶ Continue to ${nextCamp.emoji} ${nextCamp.name}</button>`
    : `<button class="btn" style="background:linear-gradient(45deg,#c58bff,#7fe8ff);color:#000;margin:6px" onclick="closePanel();goToMainMenu()">🌌 Universe Unlocked — Home</button>`;

  openPanel(`<h2>${camp.emoji} ${camp.name} — Campaign Complete!</h2>
    <div style="font-size:60px;margin:10px 0">${camp.emoji}</div>
    <h3>📚 Did you know?</h3>
    ${camp.planetFacts.map(f => `<p style="text-align:left;padding:6px 12px;background:rgba(255,255,255,.06);border-radius:8px;margin:4px 0">• ${f}</p>`).join('')}
    <h3>🎁 Rewards</h3>
    <p>+100🪙 Coin bonus</p>
    ${camp.unlockTrail ? `<p>🎨 "${camp.unlockTrail}" trail unlocked!</p>` : ''}
    <p>🏅 Achievement: "${camp.name} conquered"</p>
    ${nextCamp ? `<h3>Next: ${nextCamp.emoji} ${nextCamp.name}</h3><p style="font-size:11px;color:#aac">${nextCamp.desc}</p>` : `<h3>🌌 Universe Unlocked!</h3><p>All 8 planets conquered. Visit the Explorer to see the Universe!</p>`}
    <div style="margin-top:14px">
      ${nextButtonHtml}
      <button class="btn" style="background:linear-gradient(45deg,#6af,#36f);color:#fff;margin:6px" onclick="closePanel();goToMainMenu()">🏠 Home</button>
    </div>`);

  speak(`Congratulations! You've completed ${camp.name}. ${camp.planetFacts[0]}`);
}

function continueToNextPlanet() {
  const nextIdx = completedPlanet + 1;
  if (nextIdx < PLANET_CAMPAIGNS.length) {
    currentPlanet = nextIdx;
    currentLevelInPlanet = 1;
    level = themeForCampaign(currentPlanet, currentLevelInPlanet);
    startQuiz();
  } else {
    if (!S.st.universeCleared) {
      S.st.universeCleared = true;
      save();
    }
    showGameOver(true);
  }
}

// =========================================================================
// INIT
// =========================================================================
(function init() {
  updateMuteIcon();
  updateContinueButton();
  updateFactOfDay();
  checkMissionsReset();
  const dpad = document.querySelector('.dpad');
  if (dpad) dpad.style.display = S.cfg.dpad ? '' : 'none';

  const link = document.createElement('link');
  link.rel = 'manifest';
  link.href = 'data:application/manifest+json,' + encodeURIComponent(JSON.stringify({
    name: 'Cosmic Star Chaser', short_name: 'CSC', start_url: '.', display: 'standalone',
    background_color: '#0a0a2a', theme_color: '#0a0a2a',
    icons: [{ src: 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y="80" font-size="80">🚀</text></svg>'), sizes: 'any', type: 'image/svg+xml' }]
  }));
  document.head.appendChild(link);

  requestAnimationFrame(gameLoop);
})();

// =========================================================================
// GLOBAL EXPORTS
// =========================================================================
window.showNameInput = showNameInput;
window.startGame = startGame;
window.startMode = startMode;
window.openLevelSelect = openLevelSelect;
window.selectPlanet = selectPlanet;
window.startLevel = startLevel;
window.goToMainMenu = goToMainMenu;
window.continueGame = continueGame;
window.openModeMenu = openModeMenu;
window.openExplore = openExplore;
window.openAstroChallenge = openAstroChallenge;
window.openMissions = openMissions;
window.claimMission = claimMission;
window.openHangar = openHangar;
window.buy = buy;
window.openDailyCrate = openDailyCrate;
window.openProfile = openProfile;
window.openAvatarPicker = openAvatarPicker;
window.setAvatar = setAvatar;
window.setTitle = setTitle;
window.setFavPlanet = setFavPlanet;
window.openEncyclopedia = openEncyclopedia;
window.filterEncycl = filterEncycl;
window.openArticle = openArticle;
window.answerMini = answerMini;
window.openSettings = openSettings;
window.setDiff = setDiff;
window.setCfg = setCfg;
window.openProgress = openProgress;
window.openTut = openTut;
window.closePanel = closePanel;
window.togglePause = togglePause;
window.quitToMenu = quitToMenu;
window.exportSave = exportSave;
window.importSave = importSave;
window.continueToNextPlanet = continueToNextPlanet;
window.restartGame = () => {
  document.getElementById('gameOver').classList.remove('show');
  if (gameState === 'win') { goToMainMenu(); return; }
  gameState = 'playing';
  document.getElementById('mobileControls').classList.add('show');
  resetGame();
};
