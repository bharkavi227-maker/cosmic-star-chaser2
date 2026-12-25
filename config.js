'use strict';

// =========================================================================
// CONFIG
// =========================================================================
const CFG = {
  W: 800, H: 600, MIN_AGE: 10, MAX_LEVEL: 10,
  SHIP_W: 40, SHIP_H: 50,
  MAX_STARS: 20, SPAWN_BASE: 50,
  COMBO_THRESHOLDS: [3,5,10,15], COMBO_BONUSES: [10,20,40,80],
  SHOOT_COOLDOWN: 12, BULLET_SPEED: 12,
  FOCUS_MAX: 180, INVULN_PICKUP: 360, SLOW_PICKUP: 420,
  STAR_HISTORY_MAX: 8, MAX_BULLETS: 5,
  SAVE_KEY: 'csc_v6', SAVE_VERSION: 6
};

// =========================================================================
// PLANET CAMPAIGNS — 8 planets × 10 levels each
// =========================================================================
const PLANET_CAMPAIGNS = [
  { id:'mercury', name:'Mercury', emoji:'☿',  color:'#b8b1a8', themeStart:1,
    hazard:'heat', boss:'Solar Flare', bossEmoji:'☀️',
    desc:'Heat waves scorch the surface. Dodge rising fire pillars.',
    badge:'☿', unlockTrail:null,
    planetFacts:['Smallest planet — 88-day year','Extreme temp swings (-180°C to 430°C)','Almost no atmosphere'] },
  { id:'venus', name:'Venus', emoji:'♀',  color:'#e6b66b', themeStart:3,
    hazard:'clouds', boss:'Toxic Cloud', bossEmoji:'🌫️',
    desc:'Thick clouds slow your ship. Navigate blind spots.',
    badge:'♀', unlockTrail:null,
    planetFacts:['Hottest planet — ~465°C','Day longer than its year','Thick CO₂ atmosphere'] },
  { id:'earth', name:'Earth', emoji:'🌍', color:'#4e9cff', themeStart:5,
    hazard:'gravity', boss:'Meteor Swarm', bossEmoji:'☄️',
    desc:'Your home planet. A balanced introduction to hazards.',
    badge:'🌍', unlockTrail:null,
    planetFacts:['Only known planet with life','71% water surface','One moon: Luna'] },
  { id:'mars', name:'Mars', emoji:'🔴', color:'#d96b4d', themeStart:7,
    hazard:'dust', boss:'Dust Devil', bossEmoji:'🌪️',
    desc:'Dust storms sweep the red plains, reducing visibility.',
    badge:'🔴', unlockTrail:null,
    planetFacts:['The Red Planet','Olympus Mons — tallest volcano','Two small moons: Phobos & Deimos'] },
  { id:'jupiter', name:'Jupiter', emoji:'🟠', color:'#d7a879', themeStart:9,
    hazard:'pull', boss:'Great Red Spot', bossEmoji:'🌀',
    desc:'Massive gravity pulls your ship toward the giant.',
    badge:'🟠', unlockTrail:null,
    planetFacts:['Largest planet in Solar System','Great Red Spot — ancient storm','95+ confirmed moons'] },
  { id:'saturn', name:'Saturn', emoji:'🪐', color:'#e4c58b', themeStart:1,
    hazard:'rings', boss:'Ring Guardian', bossEmoji:'💫',
    desc:'Icy rings hurtle toward you. Thread the gaps.',
    badge:'🪐', unlockTrail:'Saturn Ring',
    planetFacts:['Spectacular icy rings','Rings are 99% water ice','140+ known moons'] },
  { id:'uranus', name:'Uranus', emoji:'🧊', color:'#82d8dc', themeStart:3,
    hazard:'drift', boss:'Sideways Storm', bossEmoji:'🌊',
    desc:'An ice giant tilted on its side. Ship drifts sideways.',
    badge:'🧊', unlockTrail:null,
    planetFacts:['Spins on its side — 98° tilt','Coldest planetary atmosphere','84-year orbit'] },
  { id:'neptune', name:'Neptune', emoji:'🔵', color:'#4778e8', themeStart:5,
    hazard:'wind', boss:'Great Dark Spot', bossEmoji:'🌪️',
    desc:'Fierce winds push and pull. Master the chaos.',
    badge:'🔵', unlockTrail:null,
    planetFacts:['Farthest recognised planet','Fastest winds — 2,100 km/h','165-year orbit'] }
];
const LEVELS_PER_PLANET = 10;

let currentPlanet = 0;
let currentLevelInPlanet = 1;

function themeForCampaign(planetIdx, levelInPlanet) {
  const camp = PLANET_CAMPAIGNS[planetIdx];
  return ((camp.themeStart - 1 + (levelInPlanet - 1)) % 10) + 1;
}

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d', { alpha: false });
const W = CFG.W, H = CFG.H;

// Glow cache
const glowCanvas = document.createElement('canvas');
glowCanvas.width = glowCanvas.height = 128;
const glowCtx = glowCanvas.getContext('2d');
function makeGlow(color) {
  glowCtx.clearRect(0,0,128,128);
  const g = glowCtx.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0, color);
  g.addColorStop(0.4, color + 'aa');
  g.addColorStop(1, 'transparent');
  glowCtx.fillStyle = g;
  glowCtx.fillRect(0,0,128,128);
}

// =========================================================================
// LEVEL THEMES
// =========================================================================
const LEVEL_THEMES = {
  1: { name:'Nearby Stars', bgTop:'#1a0a3a', bgMid:'#2d1b5e', bgBottom:'#1a0a3a', trophyStar:'GOLD_STAR',
    starTypes:{
      SPARKLE:{color:'#fff066',radius:20,points:20,speed:1.5,label:'Proxima Centauri',emoji:'✨',fact:"Closest star to our Sun!"},
      RAINBOW:{color:'#ff8de0',radius:18,points:40,speed:2,label:'Vega',emoji:'🌈',fact:"One of the brightest stars!"},
      GOLD_STAR:{color:'#ffd700',radius:22,points:60,speed:1.8,label:'Sirius',emoji:'🌟',fact:"Brightest star in our night sky!"},
      BUBBLE:{color:'#7fe8ff',radius:16,points:80,speed:2.5,label:'Alpha Centauri',emoji:'🫧',fact:"Nearest star system to us!"},
      CLOUD:{color:'#9a9aa8',radius:26,points:-30,speed:1,label:'Nebula',emoji:'☁️',fact:"Gas & dust cloud, not a star!"}
    }},
  2: { name:'Constellation Stars', bgTop:'#050a2e', bgMid:'#0d1a52', bgBottom:'#050a2e', trophyStar:'UFO',
    starTypes:{
      COMET:{color:'#88ffcc',radius:18,points:30,speed:2.2,label:'Polaris',emoji:'🧭',fact:"The North Star!"},
      MOON:{color:'#e8e8ff',radius:22,points:50,speed:1.8,label:'Betelgeuse',emoji:'🔴',fact:"Giant red star in Orion!"},
      PLANET:{color:'#ffb84d',radius:24,points:70,speed:1.5,label:'Rigel',emoji:'🔵',fact:"Blue supergiant in Orion!"},
      UFO:{color:'#66ffcc',radius:16,points:110,speed:3,label:'Antares',emoji:'❤️',fact:"Heart of the Scorpius stars!"},
      ASTEROID:{color:'#5c5c66',radius:28,points:-40,speed:1.2,label:'Asteroid',emoji:'🪨',fact:"Rocky object, not a star!"}
    }},
  3: { name:'Giant Stars', bgTop:'#2a0a2a', bgMid:'#4d0d3d', bgBottom:'#2a0a2a', trophyStar:'DIAMOND',
    starTypes:{
      UNICORN:{color:'#ff9de8',radius:20,points:40,speed:2.5,label:'Arcturus',emoji:'🟠',fact:"Bright orange giant star!"},
      CANDY:{color:'#ff6699',radius:18,points:55,speed:2.8,label:'Aldebaran',emoji:'👁️',fact:"The fiery eye of Taurus!"},
      DIAMOND:{color:'#b3f0ff',radius:16,points:130,speed:3.5,label:'Canopus',emoji:'💎',fact:"2nd-brightest star in our sky!"},
      FIREWORK:{color:'#ffaa33',radius:24,points:90,speed:2,label:'Deneb',emoji:'🎆',fact:"A far-away supergiant star!"},
      BLACKHOLE:{color:'#000000',radius:30,points:-50,speed:1.4,label:'Black Hole',emoji:'🕳️',fact:"Not even light escapes it!"}
    }},
  4: { name:'Planets', bgTop:'#1a0f05', bgMid:'#3d2210', bgBottom:'#1a0f05', trophyStar:'I2',
    starTypes:{
      I0:{color:'#ff7043',radius:20,points:40,speed:2,label:'Mars',emoji:'🔴',fact:"The Red Planet!"},
      I1:{color:'#e0a96d',radius:26,points:60,speed:1.8,label:'Jupiter',emoji:'🟠',fact:"Largest planet in the Solar System!"},
      I2:{color:'#f4d58d',radius:24,points:90,speed:2.2,label:'Saturn',emoji:'🪐',fact:"Famous for its icy rings!"},
      I3:{color:'#4f8bff',radius:20,points:110,speed:2.8,label:'Neptune',emoji:'🔵',fact:"Farthest planet from the Sun!"},
      HZ:{color:'#5c5c66',radius:28,points:-40,speed:1.3,label:'Asteroid',emoji:'🪨',fact:"Rocky space debris!"}
    }},
  5: { name:'Moons', bgTop:'#0a1a1f', bgMid:'#12363f', bgBottom:'#0a1a1f', trophyStar:'I2',
    starTypes:{
      I0:{color:'#e8e8ff',radius:20,points:40,speed:2,label:'Moon',emoji:'🌙',fact:"Earth's only natural satellite!"},
      I1:{color:'#9fd3ff',radius:18,points:70,speed:2.4,label:'Europa',emoji:'🧊',fact:"Jupiter's icy moon!"},
      I2:{color:'#ffb347',radius:24,points:100,speed:2,label:'Titan',emoji:'🟡',fact:"Saturn's moon with atmosphere!"},
      I3:{color:'#ffe14d',radius:18,points:120,speed:3,label:'Io',emoji:'🌋',fact:"The most volcanic world!"},
      HZ:{color:'#444444',radius:26,points:-40,speed:1.4,label:'Space Debris',emoji:'🛰️',fact:"Junk orbiting a planet!"}
    }},
  6: { name:'Comets & Dwarf Planets', bgTop:'#06142a', bgMid:'#0f2f5e', bgBottom:'#06142a', trophyStar:'I1',
    starTypes:{
      I0:{color:'#aaefff',radius:16,points:50,speed:3,label:"Halley's Comet",emoji:'☄️',fact:"Returns every 76 years!"},
      I1:{color:'#d9b99b',radius:20,points:80,speed:2.2,label:'Pluto',emoji:'🟤',fact:"A dwarf planet since 2006!"},
      I2:{color:'#bbbbbb',radius:18,points:100,speed:2.6,label:'Ceres',emoji:'⚪',fact:"Dwarf planet in the belt!"},
      I3:{color:'#ccffee',radius:16,points:130,speed:3.4,label:'Eris',emoji:'❄️',fact:"A distant icy dwarf planet!"},
      HZ:{color:'#5c5c66',radius:28,points:-45,speed:1.4,label:'Asteroid',emoji:'🪨',fact:"Rocky space debris!"}
    }},
  7: { name:'Star Clusters', bgTop:'#10062e', bgMid:'#2a1066', bgBottom:'#10062e', trophyStar:'I1',
    starTypes:{
      I0:{color:'#99ccff',radius:16,points:50,speed:2.8,label:'Pleiades',emoji:'✨',fact:"The Seven Sisters!"},
      I1:{color:'#ffcf66',radius:20,points:70,speed:2.2,label:'Hyades',emoji:'🌟',fact:"Nearest open cluster!"},
      I2:{color:'#fff1a8',radius:24,points:100,speed:2,label:'Omega Centauri',emoji:'💫',fact:"Millions of stars!"},
      I3:{color:'#ffd0f0',radius:18,points:130,speed:3.2,label:'Beehive Cluster',emoji:'🐝',fact:"Praesepe in Cancer!"},
      HZ:{color:'#8a8a99',radius:28,points:-45,speed:1.3,label:'Dust Cloud',emoji:'☁️',fact:"Gas & dust!"}
    }},
  8: { name:'Black Hole Zone', bgTop:'#000000', bgMid:'#1a0030', bgBottom:'#000000', trophyStar:'I3',
    starTypes:{
      I0:{color:'#ff9d00',radius:20,points:60,speed:2.6,label:'Accretion Disk',emoji:'🍩',fact:"Hot glowing matter!"},
      I1:{color:'#bbffff',radius:16,points:90,speed:3,label:'Neutron Star',emoji:'⚡',fact:"City-sized, super dense!"},
      I2:{color:'#ff00ff',radius:18,points:110,speed:3.2,label:'Pulsar',emoji:'📡',fact:"Cosmic lighthouse!"},
      I3:{color:'#ffffff',radius:16,points:140,speed:3.6,label:'Hawking Radiation',emoji:'🔆',fact:"Faint glow from black holes!"},
      HZ:{color:'#000000',radius:34,points:-60,speed:1.4,label:'Event Horizon',emoji:'🕳️',fact:"The point of no return!"}
    }},
  9: { name:'Galaxy Voyage', bgTop:'#05051a', bgMid:'#1a1040', bgBottom:'#05051a', trophyStar:'I0',
    starTypes:{
      I0:{color:'#ccddff',radius:24,points:60,speed:2,label:'Andromeda',emoji:'🌀',fact:"Nearest large galaxy!"},
      I1:{color:'#ffffff',radius:26,points:80,speed:1.8,label:'Milky Way',emoji:'🌌',fact:"Our home galaxy!"},
      I2:{color:'#99bbff',radius:20,points:110,speed:2.6,label:'Whirlpool',emoji:'🌊',fact:"A spiral galaxy!"},
      I3:{color:'#ee88cc',radius:18,points:140,speed:3.2,label:'Sombrero',emoji:'👒',fact:"Bright central bulge!"},
      HZ:{color:'#333333',radius:30,points:-50,speed:1.4,label:'Dark Cloud',emoji:'🌫️',fact:"Dust blocking light!"}
    }},
  10: { name:'Solar System Mission', bgTop:'#0a0a14', bgMid:'#14284f', bgBottom:'#0a0a14', trophyStar:'I3',
    starTypes:{
      I0:{color:'#ffd700',radius:26,points:60,speed:1.8,label:'Sun',emoji:'☀️',fact:"Our star!"},
      I1:{color:'#3a8dff',radius:20,points:90,speed:2.4,label:'Earth',emoji:'🌍',fact:"The only life-bearing world!"},
      I2:{color:'#f0c070',radius:20,points:110,speed:2.8,label:'Venus',emoji:'🟡',fact:"Hottest planet!"},
      I3:{color:'#99ffff',radius:20,points:150,speed:3.4,label:'Uranus',emoji:'🧊',fact:"Spins on its side!"},
      HZ:{color:'#5c5c66',radius:30,points:-60,speed:1.6,label:'Asteroid Belt',emoji:'🪨',fact:"Between Mars and Jupiter!"}
    }}
};
const LEVEL_GLOSSARY = {};
Object.entries(LEVEL_THEMES).forEach(([lvl,t]) => {
  Object.values(t.starTypes).forEach(s => {
    if (!LEVEL_GLOSSARY[s.label]) LEVEL_GLOSSARY[s.label] = { ...s, level: +lvl };
  });
});

