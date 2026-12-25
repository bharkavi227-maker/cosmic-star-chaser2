'use strict';

// =========================================================================
// PROFILE
// =========================================================================
function openProfile() {
  const st = S.st;
  const seconds = st.playtime || 0;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const totalLevelsCleared = Object.values(st.planetProgress).reduce((a, b) => a + b, 0);
  const totalStars = Object.values(st.levelStars || {}).reduce((a, b) => a + b, 0);

  const today = new Date();
  let calendarHtml = '<div class="streak-grid">';
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split('T')[0];
    const played = (st.playHistory || []).includes(key);
    calendarHtml += `<div class="streak-cell ${played ? 'filled' : ''}" title="${key}">${d.getDate()}</div>`;
  }
  calendarHtml += '</div>';

  openPanel(`<h2>👤 Player Profile</h2>
    <div class="avatar-circle">${S.profile.avatar || '🚀'}</div>
    <p><b>${playerName || 'Guest'}</b> — ${S.profile.title || 'Rookie Explorer'}</p>
    <p style="font-size:11px;color:#aac">Favourite planet: ${PLANET_CAMPAIGNS.find(c => c.id === S.profile.favouritePlanet)?.emoji || '🌍'} ${PLANET_CAMPAIGNS.find(c => c.id === S.profile.favouritePlanet)?.name || 'Earth'}</p>
    <button class="btn sb" onclick="openAvatarPicker()">✏️ Edit Profile</button>
    <div class="stat-row"><span>⏱️ Total playtime</span><span>${h}h ${m}m</span></div>
    <div class="stat-row"><span>🎮 Games played</span><span>${st.games || 0}</span></div>
    <div class="stat-row"><span>⭐ Stars collected</span><span>${st.stars || 0}</span></div>
    <div class="stat-row"><span>🏆 Best score</span><span>${st.best || 0}</span></div>
    <div class="stat-row"><span>🔥 Best combo</span><span>${st.combo || 0}x</span></div>
    <div class="stat-row"><span>🪐 Campaign levels cleared</span><span>${totalLevelsCleared}/80</span></div>
    <div class="stat-row"><span>⭐ Total level stars</span><span>${totalStars}/240</span></div>
    <div class="stat-row"><span>🧠 Quiz correct</span><span>${st.quiz || 0}</span></div>
    <div class="stat-row"><span>👾 Boss defeats</span><span>${st.bossDefeats || 0}</span></div>
    <div class="stat-row"><span>🪙 Coins</span><span>${S.coins}</span></div>
    <div class="stat-row"><span>🔥 Day streak</span><span>${st.dailyStreak || 0}</span></div>
    <div class="stat-row"><span>♾️ Endless best</span><span>${S.endlessBest || 0}</span></div>
    <div class="stat-row"><span>🌌 Universe cleared</span><span>${st.universeCleared ? '✅' : '—'}</span></div>
    <h3>📅 Last 30 days</h3>
    ${calendarHtml}
    `);
}

const AVATARS = ['🚀','👽','🛸','🌟','🌙','☀️','🪐','🌍','🔭','👨‍🚀','👩‍🚀','🤖','🌕','🛰️','🌠','🌌','☄️','🌑'];
const TITLES = ['Rookie Explorer','Star Chaser','Galaxy Ranger','Cosmic Voyager','Planet Master','Universe Legend'];

function openAvatarPicker() {
  const avatarButtons = AVATARS.map(a => `<button class="btn sb" style="${S.profile.avatar === a ? 'outline:2px solid #0ff' : ''}" onclick="setAvatar('${a}')">${a}</button>`).join('');
  const titleButtons = TITLES.map(t => `<button class="btn sb" style="${S.profile.title === t ? 'outline:2px solid #0ff' : ''}" onclick="setTitle('${t}')">${t}</button>`).join('');
  const planetButtons = PLANET_CAMPAIGNS.map(c => `<button class="btn sb" style="${S.profile.favouritePlanet === c.id ? 'outline:2px solid #0ff' : ''}" onclick="setFavPlanet('${c.id}')">${c.emoji} ${c.name}</button>`).join('');
  openPanel(`<h2>✏️ Edit Profile</h2>
    <h3>Avatar</h3><p>${avatarButtons}</p>
    <h3>Title</h3><p>${titleButtons}</p>
    <h3>Favourite Planet</h3><p>${planetButtons}</p>`);
}
function setAvatar(a) { S.profile.avatar = a; save(); openAvatarPicker(); }
function setTitle(t) { S.profile.title = t; save(); openAvatarPicker(); }
function setFavPlanet(p) { S.profile.favouritePlanet = p; save(); openAvatarPicker(); }

// =========================================================================
// ENCYCLOPEDIA
// =========================================================================
function openEncyclopedia() {
  const cats = {};
  Object.entries(ENCYCLOPEDIA).forEach(([id, a]) => {
    if (!cats[a.category]) cats[a.category] = [];
    cats[a.category].push({ id, ...a });
  });
  let html = '<h2>📚 Space Encyclopedia</h2><input type="search" id="encyclSearch" placeholder="Search articles..." oninput="filterEncycl(this.value)">';
  html += '<div id="encyclList" style="margin-top:8px">';
  Object.keys(cats).sort().forEach(cat => {
    html += `<h3>${cat}</h3><div class="grid">`;
    cats[cat].forEach(a => {
      html += `<div class="card" data-title="${a.title.toLowerCase()} ${a.body.toLowerCase()}" onclick="openArticle('${a.id}')"><h4>${a.title}</h4><p style="font-size:11px">${a.body.slice(0, 80)}...</p></div>`;
    });
    html += '</div>';
  });
  html += '</div>';
  openPanel(html);
}
function filterEncycl(q) {
  const list = document.getElementById('encyclList');
  if (!list) return;
  const cards = list.querySelectorAll('.card');
  const lower = q.toLowerCase();
  cards.forEach(c => { c.style.display = c.dataset.title.includes(lower) ? '' : 'none'; });
}
function openArticle(id) {
  const a = ENCYCLOPEDIA[id];
  if (!a) return;
  const miniQ = generateMiniQuestion(id, a);
  mqArticle = id;
  mqQuestion = miniQ;
  mqAnswered = false;
  mqSelected = -1;
  const quizHtml = miniQ ? `
    <h3>🧠 Mini Challenge</h3>
    <p style="color:#0ff">${miniQ.q}</p>
    ${miniQ.options.map((o,i) => `<button class="btn sb" onclick="answerMini('${id}',${i})">${o}</button>`).join('')}
    <div id="miniResult" style="margin-top:8px;color:#ffd700"></div>
  ` : '';
  openPanel(`<h2>${a.title}</h2><p style="text-align:left">${a.body}</p>${quizHtml}`);
}
function generateMiniQuestion(id) {
  const bank = {
    'sun': { q: 'What percentage of the Solar System\'s mass is the Sun?', options: ['50%','80%','99.8%','70%'], correct: 2 },
    'sirius': { q: 'Sirius is what kind of system?', options: ['Single','Binary','Triple','Cluster'], correct: 1 },
    'proxima': { q: 'How far is Proxima Centauri?', options: ['4.24 ly','8.6 ly','100 ly','1 ly'], correct: 0 },
    'mercury': { q: 'How long is a Mercury year?', options: ['88 days','225 days','365 days','687 days'], correct: 0 },
    'venus': { q: 'Why is Venus the hottest planet?', options: ['Close to Sun','Greenhouse effect','Volcanoes','Magnetic'], correct: 1 },
    'earth': { q: 'How much of Earth is water?', options: ['50%','71%','85%','40%'], correct: 1 },
    'mars': { q: 'What gives Mars its red color?', options: ['Iron oxide','Lava','Dust','Ice'], correct: 0 },
    'jupiter': { q: 'What is the Great Red Spot?', options: ['Volcano','Storm','Crater','Moon'], correct: 1 },
    'saturn': { q: 'What are Saturn\'s rings made of?', options: ['Rock','Ice','Metal','Gas'], correct: 1 },
    'uranus': { q: 'What is unusual about Uranus?', options: ['No rings','Spins on side','Has no moons','No atmosphere'], correct: 1 },
    'neptune': { q: 'How was Neptune discovered?', options: ['Telescope','Math prediction','Accident','Satellite'], correct: 1 }
  };
  const entry = bank[id];
  if (!entry) return null;
  return { q: entry.q, options: entry.options, correct: entry.correct };
}
function answerMini(id, idx) {
  if (mqAnswered) return;
  mqAnswered = true;
  mqSelected = idx;
  const correct = mqQuestion.correct;
  const result = document.getElementById('miniResult');
  if (idx === correct) {
    sfx('good');
    if (!S.quizLearn[id]) {
      S.quizLearn[id] = true;
      S.coins += 10;
      save();
      result.innerHTML = '✅ Correct! +10🪙';
    } else result.innerHTML = '✅ Correct!';
  } else {
    sfx('bad');
    result.innerHTML = `❌ Correct answer: <b>${mqQuestion.options[correct]}</b>`;
  }
  updateMission('quizThisWeek', 1);
}

// =========================================================================
// HANGAR
// =========================================================================
function openHangar() {
  const swatchRow = (type, names, costs, render) => names.map((n,i) => {
    const owned = S.own[type].includes(i);
    const sel = S.sel[type] === i;
    const style = sel ? 'outline:3px solid #fff;' : '';
    let costLabel = '';
    if (!owned) {
      const cost = costs[i];
      if (typeof cost === 'string' && cost.startsWith('planet:')) {
        const planetId = cost.split(':')[1];
        const planet = PLANET_CAMPAIGNS.find(c => c.id === planetId);
        const unlocked = (S.st.planetProgress[planetId] || 0) >= LEVELS_PER_PLANET;
        costLabel = unlocked ? ' 🎁' : ` 🔒 ${planet?.name || planetId}`;
        if (!unlocked) return `<button class="btn sb" disabled style="${style}">${render(n,i)}${costLabel}</button>`;
      } else {
        costLabel = ` 🪙${cost}`;
      }
    }
    return `<button class="btn sb" style="${style}" onclick="buy('${type}',${i})">${render(n,i)}${costLabel}</button>`;
  }).join('');

  const designRow = swatchRow('d', DESIGNS, DESIGN_COSTS, n => n);
  const colorRow = swatchRow('c', COLORS, COLOR_COSTS, (n,i) => `<span style="display:inline-block;width:12px;height:12px;border-radius:2px;background:${COLORS[i]};border:1px solid #fff;vertical-align:middle;margin-right:3px"></span>${i===0?'Grey':''}`);
  const trailRow = swatchRow('t', TRAILS, TRAIL_COSTS, n => n);
  const flameRow = swatchRow('f', FLAMES, FLAME_COSTS, n => n);
  const badgeRow = swatchRow('b', BADGES, BADGE_COSTS, (n,i) => BADGES[i]);

  openPanel(`<h2>🛠️ Hangar</h2><p>🪙 <b>${S.coins}</b></p>
    <h3>Rocket design</h3><p>${designRow}</p>
    <h3>Colour</h3><p>${colorRow}</p>
    <h3>Trail</h3><p>${trailRow}</p>
    <h3>Flame</h3><p>${flameRow}</p>
    <h3>Badge</h3><p>${badgeRow}</p>
    <hr style="border-color:#333;margin:12px 0">
    <h3>🎁 Daily Crate</h3>
    <button class="btn sb" onclick="openDailyCrate()" ${canOpenCrate()?'':'disabled'}>${canOpenCrate()?'📦 Open':'⏳ Today'}</button>`);
}
function canOpenCrate() { return S.lastCrateDay !== new Date().toDateString(); }
function openDailyCrate() {
  if (!canOpenCrate()) { toast('Already opened today!'); return; }
  S.lastCrateDay = new Date().toDateString();
  const reward = 25 + Math.floor(Math.random() * 76);
  S.coins += reward;
  save();
  sfx('level');
  toast(`🎁 Crate: +${reward}🪙`);
  openHangar();
}
function buy(type, i) {
  const costsMap = { d:DESIGN_COSTS, c:COLOR_COSTS, t:TRAIL_COSTS, f:FLAME_COSTS, b:BADGE_COSTS };
  const costs = costsMap[type];
  if (!costs) return;
  if (!S.own[type].includes(i)) {
    const cost = costs[i];
    if (typeof cost === 'string' && cost.startsWith('planet:')) {
      const planetId = cost.split(':')[1];
      if ((S.st.planetProgress[planetId] || 0) < LEVELS_PER_PLANET) {
        toast('Complete that planet first!');
        return;
      }
    } else {
      if (S.coins < cost) { toast('Not enough coins!'); return; }
      S.coins -= cost;
    }
    S.own[type].push(i);
    sfx('powerup');
  }
  S.sel[type] = i;
  save();
  openHangar();
}

// =========================================================================
// SETTINGS / TUTORIAL / PROGRESS
// =========================================================================
function openSettings() {
  const s = S.cfg;
  openPanel(`<h2>⚙️ Settings</h2>
    <h3>Difficulty</h3>
    <p>${DIFFS.map((d,i)=>`<button class="btn sb" style="${i===s.diff?'outline:2px solid #0ff':''}" onclick="setDiff(${i})">${d.n}</button>`).join('')}</p>
    <h3>Music</h3>
    <p><label><input type="checkbox" ${s.music?'checked':''} onchange="setCfg('music',this.checked)"> Enable</label>
    <input type="range" min="0" max="1" step=".05" value="${s.mv}" oninput="setCfg('mv',+this.value)"></p>
    <h3>Sound</h3>
    <p><label><input type="checkbox" ${s.sfx?'checked':''} onchange="setCfg('sfx',this.checked)"> Enable</label>
    <input type="range" min="0" max="1" step=".05" value="${s.sv}" oninput="setCfg('sv',+this.value)"></p>
    <h3>Rocket speed</h3>
    <p><input type="range" min=".6" max="1.6" step=".1" value="${s.spd}" oninput="setCfg('spd',+this.value)"></p>
    <h3>On-screen D-pad</h3>
    <p><input type="checkbox" ${s.dpad?'checked':''} onchange="setCfg('dpad',this.checked)"></p>
    <h3>Accessibility</h3>
    <p><label><input type="checkbox" ${s.reduceMotion?'checked':''} onchange="setCfg('reduceMotion',this.checked)"> Reduce motion</label></p>
    <p><label><input type="checkbox" ${s.colorblind?'checked':''} onchange="setCfg('colorblind',this.checked)"> Colorblind-safe hazards</label></p>
    <h3>Performance</h3>
    <p><label><input type="checkbox" ${s.lowQuality?'checked':''} onchange="setCfg('lowQuality',this.checked)"> Low quality (fewer particles)</label></p>`);
}
function setDiff(i) { S.cfg.diff = i; save(); openSettings(); }
function setCfg(k, v) {
  S.cfg[k] = v; save(); vol(); updateMuteIcon();
  const dpad = document.querySelector('.dpad');
  if (dpad) dpad.style.display = S.cfg.dpad ? '' : 'none';
}
function openTut() {
  openPanel(`<h2>📖 How to Play</h2>
    <p style="text-align:left">🚀 Move: arrows / WASD, drag, or D-pad<br>
    ⭐ Collect stars; avoid red hazards<br>
    🔥 Space / 🔥 button to shoot<br>
    ⏱️ Hold Shift / ⏱️ = slow-mo focus<br>
    🪐 Campaign: 8 planets × 10 levels each<br>
    👾 Boss on Level 10 of each planet<br>
    ⭐ Earn up to 3 stars per level<br>
    🧠 30 unique quiz questions per planet<br>
    🎯 Missions: daily/weekly/hidden rewards<br>
    📚 Encyclopedia: read + mini quiz<br>
    💾 Export/Import save in Profile<br>
    ⏸ P to pause</p>`);
}
function openProgress() {
  const st = S.st;
  const achList = ACH.map(a => `<div class="stat-row"><span>${a[1]}</span><span class="badge">${S.ach[a[0]]?'✅':'🔒'}</span></div>`).join('');
  const planets = PLANET_CAMPAIGNS.map(c => {
    const prog = st.planetProgress[c.id] || 0;
    const stars = Array.from({length:10}, (_,i) => {
      const key = `${c.id}-${i+1}`;
      const st2 = st.levelStars[key] || 0;
      return st2 === 0 ? '☆' : '★'.repeat(st2) + '☆'.repeat(3-st2);
    }).join(' ');
    return `<div class="planet-card">
      <h4>${c.emoji} ${c.name} — ${prog}/10</h4>
      <p style="font-size:10px;color:#ffd700">${stars}</p>
    </div>`;
  }).join('');
  openPanel(`<h2>📊 Progress</h2>
    <h3>Planet Campaigns</h3>${planets}
    <h3>Achievements</h3>${achList}`);
}

// =========================================================================
// MISSIONS
// =========================================================================
function checkMissionsReset() {
  const today = new Date().toDateString();
  const thisWeek = getWeekKey();
  if (S.missionDay !== today) {
    S.missionDay = today;
    MISSION_POOL.filter(m => m.type === 'daily').forEach(m => {
      S.missions[m.id] = { progress: 0, done: false, claimed: false };
    });
  }
  if (S.missionWeek !== thisWeek) {
    S.missionWeek = thisWeek;
    MISSION_POOL.filter(m => m.type === 'weekly').forEach(m => {
      S.missions[m.id] = { progress: 0, done: false, claimed: false };
    });
  }
  MISSION_POOL.filter(m => m.type === 'hidden').forEach(m => {
    if (!S.missions[m.id]) S.missions[m.id] = { progress: 0, done: false, claimed: false };
  });
  save();
}
function getWeekKey() {
  const d = new Date();
  const jan1 = new Date(d.getFullYear(), 0, 1);
  const week = Math.ceil(((d - jan1) / 86400000 + jan1.getDay() + 1) / 7);
  return `${d.getFullYear()}-W${week}`;
}
function updateMission(key, amount) {
  MISSION_POOL.forEach(m => {
    if (m.key !== key) return;
    const state = S.missions[m.id] || { progress: 0, done: false, claimed: false };
    if (state.claimed) return;
    if (key === 'bestScoreToday' || key === 'bestComboThisWeek') {
      state.progress = Math.max(state.progress, amount);
    } else {
      state.progress += amount;
    }
    if (state.progress >= m.target) state.done = true;
    S.missions[m.id] = state;
  });
}
function claimMission(mid) {
  const m = MISSION_POOL.find(x => x.id === mid);
  const state = S.missions[mid];
  if (!m || !state || !state.done || state.claimed) return;
  state.claimed = true;
  S.coins += m.reward;
  save();
  sfx('victory');
  toast(`🎯 Mission complete: ${m.name}! +${m.reward}🪙`);
  openMissions();
}
function openMissions() {
  checkMissionsReset();
  const renderGroup = (type, label) => {
    const items = MISSION_POOL.filter(m => m.type === type);
    return `<h3>${label}</h3>` + items.map(m => {
      const st = S.missions[m.id] || { progress: 0, done: false, claimed: false };
      const pct = Math.min(1, st.progress / m.target);
      const btn = st.claimed ? '<span style="color:#0f0">✅ Done</span>'
        : st.done ? `<button class="btn sb" onclick="claimMission('${m.id}')">Claim +${m.reward}🪙</button>`
        : `${Math.floor(st.progress)}/${m.target}`;
      return `<div class="stat-row" style="display:flex;align-items:center;gap:8px;padding:6px 10px;border-bottom:1px solid #234">
        <span style="font-size:18px">${m.icon}</span>
        <span style="flex:1;text-align:left;font-size:13px">${m.name}</span>
        <span style="font-size:12px;color:#ffd700">${btn}</span>
        <div style="flex-basis:100%;height:6px;background:#222;border-radius:3px;overflow:hidden;margin-top:4px">
          <div style="height:100%;width:${pct*100}%;background:linear-gradient(90deg,#ffd700,#ff8c00)"></div>
        </div>
      </div>`;
    }).join('');
  };
  openPanel(`<h2>🎯 Missions</h2>
    ${renderGroup('daily', '📅 Daily')}
    ${renderGroup('weekly', '📆 Weekly')}
    ${renderGroup('hidden', '🕵️ Hidden')}`);
}

// =========================================================================
// EXPLORATION
// =========================================================================
function openExplore() {
  if (window.SpaceExplorer) window.SpaceExplorer.showMap();
}

function unlockPlanetsForLevel(lv) {
  PLANETS.forEach(p => {
    if (p.unlockLevel <= lv && !S.st.planetsUnlocked.includes(p.id)) {
      S.st.planetsUnlocked.push(p.id);
    }
  });
  PLANET_CAMPAIGNS.forEach((camp, idx) => {
    if (idx === 0) return;
    const prev = PLANET_CAMPAIGNS[idx - 1];
    const prevProgress = S.st.planetProgress[prev.id] || 0;
    if (prevProgress >= LEVELS_PER_PLANET && !S.st.planetsUnlocked.includes(camp.id)) {
      S.st.planetsUnlocked.push(camp.id);
    }
  });
}

