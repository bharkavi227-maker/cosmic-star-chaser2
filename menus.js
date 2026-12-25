'use strict';

// =========================================================================
// UI PANELS
// =========================================================================
function openPanel(html) {
  const p = document.getElementById('panel');
  p.innerHTML = '<div style="max-width:600px;margin:0 auto">' + html + '<button class="btn" style="margin-top:14px" onclick="closePanel()">⬅ Back</button></div>';
  p.classList.add('show');
}
function closePanel() { document.getElementById('panel').classList.remove('show'); }
function showPauseMenu() {
  openPanel(`<h2>⏸ Paused</h2><p>Take a breath, astronaut.</p>
    <button class="btn sb" onclick="togglePause()">▶ Resume</button>
    <button class="btn sb" onclick="openSettings()">⚙️ Settings</button>
    <button class="btn sb" onclick="quitToMenu()">🏠 Quit</button>`);
}
function quitToMenu() { paused = false; closePanel(); goToMainMenu(); }

function showNameInput() {
  document.getElementById('titleScreen').classList.add('hidden');
  document.getElementById('nameInput').classList.remove('hidden');
  gameState = 'nameInput';
  document.getElementById('playerName').focus();
  if (!S.tut) { S.tut = true; save(); openTut(); }
}

function startGame() {
  const nameIn = document.getElementById('playerName');
  const ageIn = document.getElementById('playerAge');
  const err = document.getElementById('ageError');
  playerName = (nameIn.value || '').trim();
  playerAge = (ageIn.value || '').trim();
  if (!playerName) { err.textContent = 'Please enter your name!'; nameIn.classList.add('error'); nameIn.focus(); return; }
  nameIn.classList.remove('error');
  if (!playerAge) { err.textContent = 'Please enter your age!'; ageIn.classList.add('error'); ageIn.focus(); return; }
  const age = parseInt(playerAge);
  if (isNaN(age) || age < CFG.MIN_AGE) { err.textContent = `You must be ${CFG.MIN_AGE}+ to play!`; ageIn.classList.add('error'); ageIn.focus(); return; }
  if (age > 99) { err.textContent = 'Please enter a valid age (10-99)!'; ageIn.classList.add('error'); ageIn.focus(); return; }
  ageIn.classList.remove('error');
  err.textContent = '';
  startMode('classic', 0, 1);
}

function startMode(mode, planetIdx, levelInPlanet) {
  gameMode = mode;
  document.getElementById('ui').classList.add('hidden');
  document.getElementById('ui').classList.remove('active');
  document.getElementById('gameOver').classList.remove('show');
  document.getElementById('mobileControls').classList.add('show');
  gameState = 'playing';
  totalScore = 0;
  endlessLevel = 1;

  if (mode === 'classic') {
    currentPlanet = (planetIdx !== undefined) ? planetIdx : 0;
    const savedProgress = (S.st.planetProgress[PLANET_CAMPAIGNS[currentPlanet].id] || 0);
    currentLevelInPlanet = (levelInPlanet !== undefined) ? levelInPlanet : Math.max(1, savedProgress + 1);
    level = themeForCampaign(currentPlanet, currentLevelInPlanet);
  } else {
    level = 1;
    if (mode === 'boss') setupBoss();
  }

  if (mode === 'classic' && currentLevelInPlanet === LEVELS_PER_PLANET) {
    setupBoss();
  } else if (mode === 'boss') {
    setupBoss();
  }

  sessionStart = performance.now();
  S.st.games++;
  S.prog = null;
  trackDailyStreak();
  recordPlayDay();
  checkMissionsReset();
  save();
  resetGame();
}

function trackDailyStreak() {
  const today = new Date().toDateString();
  if (S.st.lastPlayDay !== today) {
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    if (S.st.lastPlayDay === yesterday) S.st.dailyStreak++;
    else S.st.dailyStreak = 1;
    S.st.lastPlayDay = today;
    if (S.st.dailyStreak >= 3) {
      const bonus = S.st.dailyStreak * 5;
      S.coins += bonus;
      setTimeout(() => toast(`🔥 ${S.st.dailyStreak}-day streak! +${bonus}🪙`), 500);
    }
    save();
  }
}

function recordPlayDay() {
  const today = new Date().toISOString().split('T')[0];
  if (!S.st.playHistory) S.st.playHistory = [];
  if (!S.st.playHistory.includes(today)) {
    S.st.playHistory.push(today);
    if (S.st.playHistory.length > 90) S.st.playHistory = S.st.playHistory.slice(-90);
    save();
  }
}

function goToMainMenu() {
  if (sessionStart) { S.st.playtime += Math.floor((performance.now() - sessionStart) / 1000); sessionStart = 0; save(); }
  document.getElementById('gameOver').classList.remove('show');
  document.getElementById('mobileControls').classList.remove('show');
  document.getElementById('ui').classList.remove('hidden');
  document.getElementById('ui').classList.add('active');
  document.getElementById('titleScreen').classList.remove('hidden');
  document.getElementById('nameInput').classList.add('hidden');
  gameState = 'title';
  gameMode = 'classic';
  level = 1; totalScore = 0;
  currentPlanet = 0;
  currentLevelInPlanet = 1;
  resetGame();
  updateContinueButton();
  updateFactOfDay();
}

function updateContinueButton() {
  const btn = document.getElementById('contBtn');
  if (S.prog) {
    const camp = PLANET_CAMPAIGNS[S.prog.planet || 0];
    btn.classList.remove('hidden');
    btn.textContent = `▶ Continue ${camp.emoji} ${camp.name} Lv${S.prog.level} (${S.prog.name})`;
  } else btn.classList.add('hidden');
}

function continueGame() {
  const p = S.prog;
  if (!p) return;
  playerName = p.name; playerAge = p.age;
  totalScore = p.total;
  currentPlanet = (p.planet !== undefined) ? p.planet : 0;
  currentLevelInPlanet = p.level || 1;
  level = themeForCampaign(currentPlanet, currentLevelInPlanet);
  document.getElementById('ui').classList.add('hidden');
  document.getElementById('ui').classList.remove('active');
  document.getElementById('gameOver').classList.remove('show');
  document.getElementById('mobileControls').classList.add('show');
  gameState = 'playing';
  gameMode = 'classic';
  resetGame();
}

const FACTS_OF_DAY = [
  '☀️ The Sun contains 99.8% of the Solar System\'s mass!',
  '🌟 A day on Venus is longer than its year!',
  '🌌 The Milky Way has ~200 billion stars!',
  '☄️ Halley\'s Comet returns every ~76 years!',
  '🪐 Saturn\'s rings are mostly water ice!',
  '🔭 Light from Proxima Centauri takes 4.24 years to reach us.',
  '🕳️ A teaspoon of a neutron star would weigh a billion tons!',
  '🌍 Earth travels 940 million km around the Sun each year!',
  '🌙 The Moon drifts 3.8 cm farther from Earth each year!',
  '✨ A "shooting star" is really a meteor burning up in our atmosphere!'
];
function updateFactOfDay() {
  const idx = new Date().getDate() % FACTS_OF_DAY.length;
  document.getElementById('factOfDay').textContent = FACTS_OF_DAY[idx];
}

// =========================================================================
// MODE MENU & LEVEL SELECT
// =========================================================================
function openModeMenu() {
  openPanel(`<h2>🎮 Game Modes</h2>
    <div class="grid">
      <div class="card" onclick="closePanel();startMode('classic')">
        <h4>🚀 Campaign</h4>
        <p>8 planets × 10 levels. Boss at level 10!</p>
      </div>
      <div class="card" onclick="openLevelSelect()">
        <h4>🗺️ Level Select</h4>
        <p>Replay for 3 stars. Best rating kept.</p>
      </div>
      <div class="card" onclick="closePanel();startMode('endless')">
        <h4>♾️ Endless Mode</h4>
        <p>Survive as long as possible. Best: ${S.endlessBest}</p>
      </div>
      <div class="card" onclick="closePanel();startMode('coop')">
        <h4>👥 Co-op</h4>
        <p>P1: arrows + Space &nbsp; P2: WASD + F</p>
      </div>
      <div class="card" onclick="closePanel();startMode('boss')">
        <h4>👾 Boss Mode</h4>
        <p>Standalone boss rush.</p>
      </div>
    </div>`);
}

function openLevelSelect() {
  const camp = PLANET_CAMPAIGNS[currentPlanet];
  const completed = S.st.planetProgress[camp.id] || 0;
  const buttons = Array.from({length: LEVELS_PER_PLANET}, (_, i) => i + 1).map(n => {
    const open = n <= completed + 1;
    const done = n <= completed;
    const key = `${camp.id}-${n}`;
    const stars = S.st.levelStars[key] || 0;
    const starStr = done ? `<br><span style="color:#ffd700;font-size:11px">${'★'.repeat(stars)}${'☆'.repeat(3-stars)}</span>` : '';
    const isBossLevel = n === LEVELS_PER_PLANET;
    return `<button class="${open ? 'unlocked' : ''}" ${open ? `onclick="startLevel(${currentPlanet},${n})"` : 'disabled'}>${isBossLevel ? '👾' : (done ? '✓' : (open ? n : '🔒'))}${starStr}</button>`;
  }).join('');

  const planetTabs = PLANET_CAMPAIGNS.map((p, i) => {
    const pUnlocked = planetIsUnlocked(i);
    const pProgress = S.st.planetProgress[p.id] || 0;
    return `<button class="btn sb" style="${i === currentPlanet ? 'outline:2px solid #0ff;' : ''}${pUnlocked ? '' : 'opacity:0.4'}"
      onclick="${pUnlocked ? `selectPlanet(${i})` : `toast('🔒 Complete ${PLANET_CAMPAIGNS[i-1].name} first!')`}">${p.emoji} ${p.name} (${pProgress}/10)</button>`;
  }).join('');

  openPanel(`<h2>🗺️ Level Select</h2>
    <p>${camp.emoji} <b>${camp.name}</b> — ${completed}/10 levels cleared</p>
    <p style="font-size:11px;color:#0ff">${camp.desc}</p>
    <p style="font-size:11px;color:#aac">Pick a planet:</p>
    <div style="margin:4px 0 10px">${planetTabs}</div>
    <p style="font-size:11px;color:#aac">Pick a level:</p>
    <div id="levelSelect">${buttons}</div>
    <p style="font-size:11px;color:#888;margin-top:10px">★ = star rating (based on score + misses). Replay to improve!</p>`);
}

function selectPlanet(idx) { currentPlanet = idx; openLevelSelect(); }

function planetIsUnlocked(planetIdx) {
  if (planetIdx === 0) return true;
  const prev = PLANET_CAMPAIGNS[planetIdx - 1];
  return (S.st.planetProgress[prev.id] || 0) >= LEVELS_PER_PLANET;
}

function startLevel(planetIdx, levelInPlanet) {
  playerName = playerName || 'Astronaut';
  playerAge = playerAge || '10';
  closePanel();
  startMode('classic', planetIdx, levelInPlanet);
}

