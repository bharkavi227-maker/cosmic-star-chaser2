/* ================================================================
   SPACE EXPLORER MODULE
   ================================================================ */
(function SpaceExplorerModule() {
    'use strict';

    const destinations = [
        { id: 'sun', name: 'The Sun', symbol: '☀️', color: '#ffd34e',
          type: 'Star', distance: 'At the centre of the Solar System',
          year: 'About 4.6 billion years old', day: 'About 25–35 Earth days',
          fact: 'The Sun contains about 99.86% of the mass of the Solar System.',
          mission: 'Visit the heart of our Solar System and learn why its gravity keeps the planets in orbit.' },
        { id: 'mercury', name: 'Mercury', symbol: '☿', color: '#b8b1a8',
          type: 'Terrestrial planet', distance: '57.9 million km from the Sun',
          year: '88 Earth days', day: 'About 59 Earth days',
          fact: 'Mercury is the smallest planet and has extreme temperature changes.',
          mission: 'Explore a cratered world with almost no atmosphere to hold heat.' },
        { id: 'venus', name: 'Venus', symbol: '♀', color: '#e6b66b',
          type: 'Terrestrial planet', distance: '108.2 million km from the Sun',
          year: '225 Earth days', day: 'About 243 Earth days',
          fact: 'Venus is the hottest planet because of its dense CO₂ atmosphere.',
          mission: 'Investigate the thick clouds and intense heat of Earth’s neighbour.' },
        { id: 'earth', name: 'Earth', symbol: '🌍', color: '#4e9cff',
          type: 'Terrestrial planet', distance: '149.6 million km from the Sun (1 AU)',
          year: '365.25 days', day: 'About 24 hours',
          fact: 'Earth is the only world currently known to support life.',
          mission: 'Explore oceans, continents and the atmosphere that make our home habitable.' },
        { id: 'moon', name: 'The Moon', symbol: '🌙', color: '#d7d9e4',
          type: 'Natural satellite of Earth', distance: 'About 384,400 km from Earth',
          year: 'About 27.3 days to orbit Earth', day: 'About 27.3 days',
          fact: 'The Moon is tidally locked — the same side always faces Earth.',
          mission: 'Visit lunar craters and learn how the Moon influences ocean tides.' },
        { id: 'mars', name: 'Mars', symbol: '🔴', color: '#d96b4d',
          type: 'Terrestrial planet', distance: '227.9 million km from the Sun',
          year: '687 Earth days', day: 'About 24h 37m',
          fact: 'Mars has Olympus Mons, the tallest known volcano.',
          mission: 'Search for signs of ancient water and explore the Red Planet’s volcanoes.' },
        { id: 'jupiter', name: 'Jupiter', symbol: '🟠', color: '#d7a879',
          type: 'Gas giant', distance: '778.6 million km from the Sun',
          year: 'About 11.86 Earth years', day: 'About 9h 56m',
          fact: 'Jupiter has a huge storm called the Great Red Spot.',
          mission: 'Observe the Great Red Spot and discover Jupiter’s many moons.' },
        { id: 'saturn', name: 'Saturn', symbol: '🪐', color: '#e4c58b',
          type: 'Gas giant', distance: '1.43 billion km from the Sun',
          year: 'About 29.4 Earth years', day: 'About 10.7 hours',
          fact: 'Saturn’s rings are made mostly of water ice.',
          mission: 'Fly past the rings and compare Saturn’s moons, including Titan.' },
        { id: 'uranus', name: 'Uranus', symbol: '🧊', color: '#82d8dc',
          type: 'Ice giant', distance: '2.87 billion km from the Sun',
          year: 'About 84 Earth years', day: 'About 17h 14m',
          fact: 'Uranus rotates on its side, with an axial tilt of about 98°.',
          mission: 'Study the pale-blue atmosphere and sideways rotation of this ice giant.' },
        { id: 'neptune', name: 'Neptune', symbol: '🔵', color: '#4778e8',
          type: 'Ice giant', distance: '4.50 billion km from the Sun',
          year: 'About 165 Earth years', day: 'About 16 hours',
          fact: 'Neptune has extremely fast winds (~2,100 km/h).',
          mission: 'Explore the distant, windy world at the edge of the planetary region.' },
        { id: 'pluto', name: 'Pluto', symbol: '🟤', color: '#b99b87',
          type: 'Dwarf planet', distance: 'About 5.9 billion km from the Sun',
          year: 'About 248 Earth years', day: 'About 6.4 Earth days',
          fact: 'Pluto is a dwarf planet in the Kuiper Belt.',
          mission: 'Investigate Pluto’s icy surface and its large moon Charon.' },
        { id: 'universe', name: 'The Universe', symbol: '🌌', color: '#c58bff',
          type: 'Beyond our Solar System', distance: 'Beyond all known bounds',
          year: '13.8 billion years old', day: 'Not applicable',
          fact: 'The observable Universe is ~93 billion light-years across.',
          mission: 'Launch into the cosmos after conquering all 8 planets.' }
    ];

    const byId = Object.fromEntries(destinations.map(item => [item.id, item]));

    function discovered() {
        if (!Array.isArray(S.st.planetsDiscovered)) S.st.planetsDiscovered = [];
        return S.st.planetsDiscovered;
    }
    function unlocked(item) {
        if (item.id === 'sun') return true;
        if (item.id === 'moon') return (S.st.planetProgress && S.st.planetProgress.earth >= 10);
        if (item.id === 'pluto' || item.id === 'universe') return S.st.universeCleared;
        const planetIdx = PLANET_CAMPAIGNS.findIndex(c => c.id === item.id);
        if (planetIdx === -1) return S.st.planetsUnlocked.includes(item.id);
        if (planetIdx === 0) return true;
        const prev = PLANET_CAMPAIGNS[planetIdx - 1];
        return ((S.st.planetProgress && S.st.planetProgress[prev.id]) || 0) >= 10;
    }
    function persist() { if (typeof save === 'function') save(); }
    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, char => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        })[char]);
    }

    function mapMarkup() {
        const count = destinations.filter(unlocked).length;
        const cards = destinations.map(item => {
            const open = unlocked(item);
            const visited = discovered().includes(item.id);
            return `
                <button class="space-destination ${open ? 'is-open' : 'is-locked'}" 
                    style="--planet-color:${item.color}" onclick="SpaceExplorer.open('${item.id}')"
                    aria-label="${open ? 'Explore' : 'Locked'} ${escapeHTML(item.name)}">
                    <span class="space-planet">${open ? item.symbol : '🔒'}</span>
                    <span class="space-destination-name">${escapeHTML(item.name)}</span>
                    <span class="space-destination-meta">${open ? (visited ? '✓ Discovered' : item.type) : 'Locked'}</span>
                </button>`;
        }).join('');

        return `
            <section class="space-explorer">
                <header class="space-map-heading">
                    <div><h2>🪐 Solar System Explorer</h2>
                    <p>Complete a planet's 10 campaign levels to unlock the next one.</p></div>
                    <div class="space-counter">${count}/${destinations.length}<small>unlocked</small></div>
                </header>
                <div class="solar-map" role="img" aria-label="Illustrated map of the Solar System">
                    <div class="solar-glow"></div>
                    <div class="solar-sun">☀️</div>
                    ${[
                        ['mercury', 22, 49], ['venus', 30, 67], ['earth', 38, 84],
                        ['mars', 46, 101], ['jupiter', 55, 119], ['saturn', 65, 137],
                        ['uranus', 76, 155], ['neptune', 87, 173], ['pluto', 96, 190]
                    ].map(([id, left, size]) => {
                        const item = byId[id]; const open = unlocked(item);
                        return `<button class="orbit-point ${open ? '' : 'orbit-locked'}" style="left:${left}%;--orbit-size:${Math.max(9, Math.min(25, size/8))}px;--planet-color:${item.color}" onclick="SpaceExplorer.open('${id}')" aria-label="${item.name}">${open ? item.symbol : '·'}</button>`;
                    }).join('')}
                </div>
                <div class="space-destination-grid">${cards}</div>
            </section>`;
    }

    function renderMap() { openPanel(mapMarkup()); }

    function planetProgressBadge(id) {
        const camp = PLANET_CAMPAIGNS.find(c => c.id === id);
        if (!camp) return '';
        const progress = (S.st.planetProgress && S.st.planetProgress[id]) || 0;
        const pct = Math.round((progress / LEVELS_PER_PLANET) * 100);
        return `<div style="background:#1a2352;border:1px solid #4a5a9f;border-radius:8px;padding:10px;margin:10px 0">
            <div style="color:#ffd700;font-weight:bold;font-size:13px;margin-bottom:6px">🎯 Campaign: ${progress}/${LEVELS_PER_PLANET} levels</div>
            <div style="height:8px;background:#0a0e28;border-radius:4px;overflow:hidden">
                <div style="height:100%;width:${pct}%;background:linear-gradient(90deg,#ffd700,#ff8c00)"></div>
            </div>
            ${progress < LEVELS_PER_PLANET ? `<p style="font-size:11px;color:#aac;margin:6px 0 0">Complete ${LEVELS_PER_PLANET - progress} more to unlock the next destination.</p>` : '<p style="font-size:11px;color:#8ff0bd;margin:6px 0 0">✓ Planet campaign complete!</p>'}
        </div>`;
    }

    function openDestination(id) {
        const item = byId[id];
        if (!item) return;
        if (!unlocked(item)) {
            toast(`🔒 Complete the previous planet's campaign to unlock ${item.name}.`);
            return;
        }
        if (!discovered().includes(id)) discovered().push(id);
        S.st.planetVisits = (S.st.planetVisits || 0) + 1;
        updateMission('planetsVisited', 1);
        persist();
        checkAchievements();

        const encyclLink = ENCYCLOPEDIA[id]
            ? `<button class="btn sb" onclick="openArticle('${id}')">📚 Read in Encyclopedia</button>`
            : '';

        openPanel(`
            <article class="space-detail" style="--planet-color:${item.color}">
                <div class="space-detail-emoji">${item.symbol}</div>
                <h2>${escapeHTML(item.name)}</h2>
                <span class="space-type">${escapeHTML(item.type)}</span>
                <p class="space-fact">${escapeHTML(item.fact)}</p>
                <div class="space-data-grid">
                    <div><small>Distance / location</small><b>${escapeHTML(item.distance)}</b></div>
                    <div><small>Year / orbit</small><b>${escapeHTML(item.year)}</b></div>
                    <div><small>Day / rotation</small><b>${escapeHTML(item.day)}</b></div>
                </div>
                <div class="space-mission"><b>🚀 Exploration mission</b><p>${escapeHTML(item.mission)}</p></div>
                ${planetProgressBadge(id)}
                <p class="space-discovered">✓ Destination discovered and saved</p>
                <button class="btn sb" onclick="SpaceExplorer.showMap()">🗺️ Back to Map</button>
                ${encyclLink}
            </article>`);
        speak(item.fact);
    }

    function addStyles() {
        if (document.getElementById('spaceExplorerStyles')) return;
        const style = document.createElement('style');
        style.id = 'spaceExplorerStyles';
        style.textContent = `
            #panel .space-explorer{text-align:left;max-width:760px;margin:0 auto;color:#f4f5ff}
            #panel .space-map-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;text-align:left}
            #panel .space-map-heading h2{margin:0 0 5px;color:#ffe17a}
            #panel .space-map-heading p{font-size:13px;color:#c8d2f2;margin:0}
            #panel .space-counter{flex:0 0 auto;text-align:center;background:#171b49;border:1px solid #5965b7;border-radius:14px;padding:8px 12px;font-size:22px;font-weight:800;color:#ffe17a}
            #panel .space-counter small{display:block;font-size:10px;font-weight:500;color:#d7dcf8}
            #panel .solar-map{height:225px;position:relative;overflow:hidden;margin:14px 0;border:1px solid #39427f;border-radius:16px;background:radial-gradient(ellipse at 0% 50%,#34305d 0,#111638 42%,#070b20 100%)}
            #panel .solar-map:before{content:'';position:absolute;inset:12px 8px;border:1px dashed #59618d;border-radius:50%;opacity:.45}
            #panel .solar-glow{position:absolute;left:-45px;top:50%;width:180px;height:180px;transform:translateY(-50%);border-radius:50%;background:radial-gradient(circle,#ffcf43 0,rgba(255,145,30,.22) 35%,transparent 70%)}
            #panel .solar-sun{position:absolute;left:2%;top:50%;transform:translateY(-50%);font-size:42px;filter:drop-shadow(0 0 13px #ffb52c)}
            #panel .orbit-point{position:absolute;top:50%;transform:translate(-50%,-50%);width:var(--orbit-size);height:var(--orbit-size);min-width:20px;min-height:20px;border-radius:50%;border:1px solid var(--planet-color);background:color-mix(in srgb,var(--planet-color) 30%,#10142e);color:#fff;font-size:12px;padding:0;cursor:pointer;box-shadow:0 0 9px color-mix(in srgb,var(--planet-color) 60%,transparent)}
            #panel .orbit-locked{opacity:.35;border-style:dashed}
            #panel .solar-map-note{position:absolute;bottom:7px;right:9px;font-size:10px;color:#aeb8e2}
            #panel .space-destination-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
            #panel .space-destination{min-width:0;min-height:88px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;border-radius:12px;border:1px solid #3f4b85;background:#151a43;color:#fff;padding:8px;cursor:pointer}
            #panel .space-destination.is-open{border-color:var(--planet-color);background:linear-gradient(145deg,#1d2455,#111633)}
            #panel .space-destination.is-locked{opacity:.62;border-style:dashed}
            #panel .space-planet{font-size:24px;line-height:1.2}
            #panel .space-destination-name{font-weight:700;font-size:13px}
            #panel .space-destination-meta{font-size:10px;color:#c3c9e8;text-align:center}
            #panel .space-detail{max-width:620px;margin:8px auto;text-align:center;color:#f4f5ff}
            #panel .space-detail-emoji{font-size:66px;filter:drop-shadow(0 0 16px var(--planet-color))}
            #panel .space-detail h2{font-size:27px;color:#ffe17a;margin:4px}
            #panel .space-type{display:inline-block;border:1px solid var(--planet-color);border-radius:20px;padding:4px 12px;color:#e4e8ff;font-size:12px}
            #panel .space-fact{background:#171d49;border-left:4px solid var(--planet-color);padding:12px;border-radius:8px;text-align:left;margin:14px 0}
            #panel .space-data-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;text-align:left}
            #panel .space-data-grid div{background:#111735;border:1px solid #333e73;border-radius:9px;padding:9px;min-width:0}
            #panel .space-data-grid small{display:block;color:#aeb8df;font-size:10px;margin-bottom:5px}
            #panel .space-data-grid b{font-size:12px;overflow-wrap:anywhere}
            #panel .space-mission{background:#22204b;border:1px solid #6b5ca9;border-radius:10px;padding:12px;text-align:left;margin:12px 0}
            #panel .space-mission b{color:#ffe17a}
            #panel .space-mission p{margin:6px 0 0;font-size:13px}
            #panel .space-discovered{color:#8ff0bd;font-size:12px}
            @media(max-width:520px){#panel .space-destination-grid{grid-template-columns:repeat(2,minmax(0,1fr))}#panel .space-data-grid{grid-template-columns:1fr}#panel .solar-map{height:190px}#panel .space-map-heading p{max-width:230px}}
        `;
        document.head.appendChild(style);
    }

    function showMap() { renderMap(); }
    function open(id) { openDestination(id); }

    window.SpaceExplorer = { showMap, open, destinations };
    addStyles();
    window.openExplore = showMap;
})();
