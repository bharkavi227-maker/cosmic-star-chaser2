'use strict';

// =========================================================================
// PERSISTENT STATE
// =========================================================================
const DEFAULT_STATE = {
  version: CFG.SAVE_VERSION,
  coins: 0,
  own: { d:[0], c:[0,1], t:[0], f:[0], b:[0] },
  sel: { d:0, c:0, t:0, f:0, b:0 },
  lastCrateDay: '',
  st: { games:0, stars:0, best:0, combo:0, quiz:0, levels:0, perfect:0, dailyStreak:0, lastPlayDay:'',
        playtime:0, bossDefeats:0, planetVisits:0, planetsUnlocked:['sun','mercury'],
        planetProgress: { mercury:0, venus:0, earth:0, mars:0, jupiter:0, saturn:0, uranus:0, neptune:0 },
        levelStars: {},
        planetsDiscovered: [],
        playHistory: [],
        usedQuiz: {},
        universeCleared: false },
  ach: {},
  cfg: { diff:1, music:true, sfx:true, mv:0.4, sv:0.6, spd:1, dpad:true, reduceMotion:false, colorblind:false, lowQuality:false },
  prog: null,
  tut: false,
  unlocks: { levels:[1], gallery:[], glossary:[] },
  endlessBest: 0,
  missions: {},
  missionDay: '',
  missionWeek: '',
  quizLearn: {},
  profile: { avatar:'🚀', title:'Rookie Explorer', favouritePlanet:'earth' }
};
let S = JSON.parse(JSON.stringify(DEFAULT_STATE));

function migrateSave(raw) {
  if (!raw) return null;
  try {
    let p = typeof raw === 'string' ? JSON.parse(raw) : raw;
    delete p.leaderboard;
    delete p.highScores;
    if (!p.version || p.version < 6) {
      if (!p.st.levelStars) p.st.levelStars = {};
      if (!p.st.playHistory) p.st.playHistory = [];
      if (!p.cfg.lowQuality) p.cfg.lowQuality = false;
      if (!p.profile) p.profile = { avatar:'🚀', title:'Rookie Explorer', favouritePlanet:'earth' };
    }
    for (const k of Object.keys(DEFAULT_STATE)) {
      if (k === 'own' || k === 'sel' || k === 'st' || k === 'cfg' || k === 'unlocks' || k === 'profile') {
        p[k] = Object.assign({}, DEFAULT_STATE[k], p[k] || {});
      } else if (p[k] === undefined) {
        p[k] = DEFAULT_STATE[k];
      }
    }
    if (!p.st.planetProgress) {
      p.st.planetProgress = { mercury:0, venus:0, earth:0, mars:0, jupiter:0, saturn:0, uranus:0, neptune:0 };
    }
    if (!p.st.usedQuiz) p.st.usedQuiz = {};
    if (!Array.isArray(p.st.planetsDiscovered)) p.st.planetsDiscovered = [];
    if (!Array.isArray(p.st.playHistory)) p.st.playHistory = [];
    if (!p.st.levelStars) p.st.levelStars = {};
    p.version = CFG.SAVE_VERSION;
    return p;
  } catch { return null; }
}

(function loadSave() {
  try {
    const raw = localStorage.getItem(CFG.SAVE_KEY)
      || localStorage.getItem('csc_v5')
      || localStorage.getItem('csc_v4')
      || localStorage.getItem('csc_v3')
      || localStorage.getItem('csc_v2');
    const loaded = migrateSave(raw);
    if (loaded) S = loaded;
  } catch(e) { console.warn('Save load failed', e); }
})();

function save() {
  try { localStorage.setItem(CFG.SAVE_KEY, JSON.stringify(S)); }
  catch(e) { console.warn('Save failed', e); }
}

function exportSave() {
  const data = JSON.stringify(S, null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `csc-save-${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast('💾 Save exported!');
}

function importSave(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const parsed = JSON.parse(e.target.result);
      const migrated = migrateSave(parsed);
      if (!migrated) throw new Error('Invalid save');
      S = migrated;
      save();
      toast('✅ Save imported! Reloading...');
      setTimeout(() => location.reload(), 800);
    } catch(err) {
      toast('❌ Invalid save file');
    }
  };
  reader.readAsText(file);
}

const DF = () => DIFFS[S.cfg.diff] || DIFFS[1];

