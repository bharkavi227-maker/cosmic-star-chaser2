'use strict';

// =========================================================================
// ENCYCLOPEDIA
// =========================================================================
const ENCYCLOPEDIA = {
  'sun': {title:'☀️ The Sun', category:'Stars', body:'Our Sun is a G-type main-sequence star at the center of the Solar System. It\'s about 4.6 billion years old and contains 99.8% of the Solar System\'s mass. It fuses ~600 million tons of hydrogen into helium every second.'},
  'sirius': {title:'🌟 Sirius', category:'Stars', body:'Sirius is the brightest star in Earth\'s night sky. It\'s actually a binary system: Sirius A (the bright one) and Sirius B (a white dwarf). Located about 8.6 light-years away.'},
  'proxima': {title:'✨ Proxima Centauri', category:'Stars', body:'Proxima Centauri is the closest star to our Sun — 4.24 light-years away. It\'s a red dwarf with at least two known exoplanets, including one in the habitable zone.'},
  'orion': {title:'🌌 Orion', category:'Constellations', body:'Orion the Hunter is one of the most recognizable constellations. Its belt of three stars (Alnitak, Alnilam, Mintaka) is visible worldwide. Contains the famous Betelgeuse (red supergiant) and Rigel (blue supergiant).'},
  'big-dipper': {title:'⭐ Big Dipper', category:'Constellations', body:'The Big Dipper is an asterism within Ursa Major (the Great Bear). Its two outer bowl stars point to Polaris, the North Star. Visible most of the year in the Northern Hemisphere.'},
  'polaris': {title:'🧭 Polaris (North Star)', category:'Constellations', body:'Polaris sits almost directly above Earth\'s North Pole, making it appear nearly stationary in the sky. Navigators have used it for centuries. It\'s about 433 light-years away.'},
  'milky-way': {title:'🌌 Milky Way', category:'Galaxies', body:'Our home galaxy is a barred spiral containing 100–400 billion stars. It\'s about 100,000 light-years across. The Solar System orbits its center every ~230 million years.'},
  'andromeda': {title:'🌀 Andromeda', category:'Galaxies', body:'Andromeda is the nearest large galaxy to the Milky Way — about 2.5 million light-years away. It contains about 1 trillion stars and is on a collision course with us (~4 billion years).'},
  'blackhole': {title:'🕳️ Black Holes', category:'Black Holes', body:'A black hole is a region of spacetime where gravity is so strong that not even light can escape. Formed when massive stars collapse. The boundary is called the event horizon.'},
  'event-horizon': {title:'🕳️ Event Horizon', category:'Black Holes', body:'The event horizon is the "point of no return" around a black hole. Beyond it, escape velocity exceeds the speed of light. Nothing that crosses it can return.'},
  'nebula': {title:'☁️ Nebulae', category:'Deep Sky', body:'Nebulae are clouds of gas and dust in space. Some are stellar nurseries where new stars form (like Orion Nebula). Others are the remains of dead stars (planetary nebulae).'},
  'asteroid': {title:'🪨 Asteroids', category:'Solar System', body:'Asteroids are rocky remnants from the Solar System\'s formation. Most orbit in the asteroid belt between Mars and Jupiter. The largest, Ceres, is a dwarf planet.'},
  'comet': {title:'☄️ Comets', category:'Solar System', body:'Comets are icy bodies that develop glowing tails when near the Sun. Their nuclei are made of ice, dust, and rock. Famous: Halley\'s Comet (returns ~76 years).'},
  'precession': {title:'🌍 Precession', category:'Earth Science', body:'Earth\'s axis slowly wobbles like a top, completing one cycle about every 26,000 years. This shifts the zodiac constellations relative to the seasons.'},
  'mercury': {title:'☿ Mercury', category:'Planets', body:'Mercury is the smallest planet and closest to the Sun. A year lasts 88 days. Despite being close to the Sun, it\'s not the hottest planet — that\'s Venus. Mercury has almost no atmosphere, so temperatures swing from -180°C to 430°C.'},
  'venus': {title:'♀ Venus', category:'Planets', body:'Venus is the hottest planet (~465°C) due to a runaway greenhouse effect. Its CO₂ atmosphere is 90× thicker than Earth\'s. A Venusian day (243 Earth days) is longer than its year (225 days).'},
  'earth': {title:'🌍 Earth', category:'Planets', body:'Earth is the only known planet with life. 71% of its surface is water. Its magnetic field and ozone layer protect life from solar radiation. One natural satellite: the Moon.'},
  'mars': {title:'🔴 Mars', category:'Planets', body:'Mars is called the Red Planet because of iron oxide (rust) on its surface. It has Olympus Mons (tallest volcano, ~22km) and Valles Marineris (largest canyon). Two tiny moons: Phobos and Deimos.'},
  'jupiter': {title:'🟠 Jupiter', category:'Planets', body:'Jupiter is the largest planet — a gas giant with a centuries-old storm called the Great Red Spot. It has 95+ known moons including Ganymede (the largest in the Solar System).'},
  'saturn': {title:'🪐 Saturn', category:'Planets', body:'Saturn is famous for its rings — mostly water ice, hundreds of individual ringlets. It has 140+ moons including Titan (with thick atmosphere) and Enceladus (with geysers).'},
  'uranus': {title:'🧊 Uranus', category:'Planets', body:'Uranus is an ice giant tilted about 98 degrees — it rolls on its side. Methane in its atmosphere gives it a blue-green color. Coldest planetary atmosphere in the Solar System.'},
  'neptune': {title:'🔵 Neptune', category:'Planets', body:'Neptune is the farthest recognised planet. It has the fastest winds in the Solar System (~2,100 km/h). Discovered by math in 1846 before being observed.'}
};

