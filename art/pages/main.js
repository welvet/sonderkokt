const look = LOOKS[LOOK], $ = id => document.getElementById(id); let ui;
const fit = () => document.documentElement.style.setProperty('--z', Math.max(0.74, Math.min(1.35, Math.min(innerWidth / 1440, innerHeight / 800)))); fit(); addEventListener('resize', fit);
if (/frozen/.test(location.hash)) DAY.frozen = true;
const view = createView($('scene'), { look, people: DRESS, stays: STAYS, fuel: DAY.fuel, dark: DAY.dark, extent: { dusk: 63, paper: 65, poster: 64 }[look.id], target: { dusk: [-1.6, 0, -2.2], paper: [-2, 0, -2.8], poster: [-1.6, 0, -2.4] }[look.id], onPerson: id => ui.pick(id), onBuilding: id => { if (id) ui.open(id); else ui.pick(null); }, onHover: (g, x, y) => ui?.hover(g, x, y), onDraw: () => ui?.place() });
ui = createUI($('ui'), look, DAY, PEOPLE, view, { building: 'police', person: 6 }); window.concept = { view, ui };
