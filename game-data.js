'use strict';

// =========================================================================
// DIFFICULTY & COSMETICS
// =========================================================================
const DIFFS = [
  {n:'Easy', spd:0.8, lives:14, q:3, m:1, d:1},
  {n:'Normal', spd:1.0, lives:10, q:3, m:1, d:2},
  {n:'Hard', spd:1.25, lives:8, q:4, m:2, d:3},
  {n:'Expert', spd:1.5, lives:6, q:5, m:3, d:3}
];

const DESIGNS = ['Classic','Dart','Shuttle','Saucer','Comet','Star'];
const DESIGN_COSTS = [0,60,120,200,260,320];
const COLORS = ['#dcdcdc','#ff6b6b','#4dd2ff','#7dff7d','#ffd24d','#c58bff','#ff9d4d','#ff69b4'];
const COLOR_COSTS = [0,0,20,20,40,40,60,80];
const TRAILS = ['None','Sparkle','Flame','Rainbow','Galaxy','Saturn Ring'];
const TRAIL_COSTS = [0,40,80,140,220,'planet:saturn'];
const TRAIL_COLORS = {
  None:null, Sparkle:['#fff9c4','#ffe066','#ffffff'], Flame:['#ff8c00','#ffd700','#ff4500'],
  Rainbow:['#ff6b6b','#ffd24d','#7dff7d','#4dd2ff','#c58bff'], Galaxy:['#b3f0ff','#ffffff','#c58bff','#7fe8ff'],
  'Saturn Ring':['#f4d58d','#e4c58b','#fff5d9','#c9a961']
};
const FLAMES = ['Classic','Blue','Green','Pink'];
const FLAME_COSTS = [0,50,50,90];
const FLAME_COLORS = {
  Classic:{outer:'#ff8c00',inner:'#ffd700'}, Blue:{outer:'#4dd2ff',inner:'#ffffff'},
  Green:{outer:'#7dff7d',inner:'#c8ffc8'}, Pink:{outer:'#ff69b4',inner:'#ffd1ec'}
};
const BADGES = ['None','🥇','🌟','🚀','👽','🛸'];
const BADGE_COSTS = [0,30,50,80,120,160];

// =========================================================================
// PLANETS (Exploration Mode)
// =========================================================================
const PLANETS = [
  {id:'mercury',name:'Mercury',emoji:'🌑',color:'#a89078',unlockLevel:1,x:0.08,y:0.5,
    facts:['Smallest planet in the Solar System','Orbits the Sun in just 88 Earth days','Surface temperatures swing from -180°C to 430°C']},
  {id:'venus',name:'Venus',emoji:'🟡',color:'#f0c070',unlockLevel:2,x:0.19,y:0.42,
    facts:['Hottest planet: ~465°C','Day is longer than its year','Thick CO₂ atmosphere traps heat']},
  {id:'earth',name:'Earth',emoji:'🌍',color:'#3a8dff',unlockLevel:1,x:0.32,y:0.5,
    facts:['The only known planet with life','71% of its surface is water','Has one large natural satellite: the Moon']},
  {id:'mars',name:'Mars',emoji:'🔴',color:'#ff7043',unlockLevel:3,x:0.44,y:0.58,
    facts:['The Red Planet','Home to the tallest volcano, Olympus Mons','Has two tiny moons: Phobos and Deimos']},
  {id:'jupiter',name:'Jupiter',emoji:'🟠',color:'#e0a96d',unlockLevel:4,x:0.58,y:0.44,
    facts:['Largest planet in the Solar System','The Great Red Spot is a centuries-old storm','Has 95+ confirmed moons']},
  {id:'saturn',name:'Saturn',emoji:'🪐',color:'#f4d58d',unlockLevel:5,x:0.70,y:0.52,
    facts:['Famous for its spectacular rings','Rings are mostly water ice','Has more than 140 known moons']},
  {id:'uranus',name:'Uranus',emoji:'🧊',color:'#99ffff',unlockLevel:6,x:0.82,y:0.46,
    facts:['An ice giant that spins on its side','Axial tilt about 98 degrees','Orbits the Sun every 84 years']},
  {id:'neptune',name:'Neptune',emoji:'🔵',color:'#4f8bff',unlockLevel:7,x:0.92,y:0.54,
    facts:['Farthest planet from the Sun','Wind speeds reach 2,100 km/h','Discovered by math before observation']},
  {id:'sun',name:'The Sun',emoji:'☀️',color:'#ffd700',unlockLevel:1,x:0.5,y:0.5,
    facts:['Contains 99.8% of the Solar System\'s mass','About 4.6 billion years old','Fuses ~600 million tons of hydrogen per second']}
];

// =========================================================================
// MISSIONS
// =========================================================================
const MISSION_POOL = [
  {id:'d_collect10', type:'daily', name:'Collect 10 stars', target:10, key:'starsToday', reward:15, icon:'⭐'},
  {id:'d_play2', type:'daily', name:'Play 2 rounds', target:2, key:'roundsToday', reward:10, icon:'🎮'},
  {id:'d_score500', type:'daily', name:'Reach 500 score', target:500, key:'bestScoreToday', reward:20, icon:'💰'},
  {id:'d_3star', type:'daily', name:'Earn a 3-star level', target:1, key:'threeStarLevel', reward:25, icon:'🌟'},
  {id:'w_level3', type:'weekly', name:'Clear 3 levels', target:3, key:'levelsThisWeek', reward:40, icon:'🪐'},
  {id:'w_quiz10', type:'weekly', name:'Answer 10 quiz questions', target:10, key:'quizThisWeek', reward:30, icon:'🧠'},
  {id:'w_combo15', type:'weekly', name:'Reach 15x combo', target:15, key:'bestComboThisWeek', reward:50, icon:'🔥'},
  {id:'w_planet', type:'weekly', name:'Complete a planet campaign', target:1, key:'planetCompleted', reward:75, icon:'🏆'},
  {id:'h_perfect', type:'hidden', name:'Get a perfect quiz', target:1, key:'perfectQuiz', reward:60, icon:'🌟'},
  {id:'h_noMiss', type:'hidden', name:'Clear a level without missing a star', target:1, key:'noMissLevel', reward:80, icon:'💎'},
  {id:'h_explore3', type:'hidden', name:'Visit 3 planets', target:3, key:'planetsVisited', reward:40, icon:'🪐'},
  {id:'h_boss1', type:'hidden', name:'Defeat a boss', target:1, key:'bossDefeats', reward:100, icon:'👾'}
];

