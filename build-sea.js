// Measures each city's distance to the nearest coastline on the map and writes sea.js.
// Run after adding cities: node build-sea.js
const fs = require("fs"), path = require("path"), Game = require("./game.js");
const read = f => fs.readFileSync(path.join(__dirname, f), "utf8");
const cities = Game.parseCities(read("cities.js").match(/`([\s\S]*?)`/)[1]);
const topo = JSON.parse(read("map-source/countries-50m.json"));
const { scale: [sx, sy], translate: [tx, ty] } = topo.transform, uses = {};
const count = a => Array.isArray(a) ? a.forEach(count) : (uses[a < 0 ? ~a : a] = (uses[a < 0 ? ~a : a] || 0) + 1);
topo.objects.countries.geometries.forEach(g => count(g.arcs || []));
// A line used by two countries is a border; used by one country it is a coast.
const coast = topo.arcs.map(arc => { let x = 0, y = 0; return arc.map(([dx, dy]) => [(x += dx) * sx + tx, (y += dy) * sy + ty]); }).filter((_, i) => uses[i] === 1);
const km = {};
for (const c of cities) {
  const kx = 111.2 * Math.cos(c.lat * Math.PI / 180), ky = 111.2; let best = Infinity;
  for (const line of coast) for (let i = 1; i < line.length; i++) {
    const ax = (line[i-1][0] - c.lon) * kx, ay = (line[i-1][1] - c.lat) * ky, dx = (line[i][0] - line[i-1][0]) * kx, dy = (line[i][1] - line[i-1][1]) * ky;
    const t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, Math.hypot(ax + t * dx, ay + t * dy));
  }
  km[c.name] = Math.round(best);
}
fs.writeFileSync(path.join(__dirname, "sea.js"), `// Made by build-sea.js: km from each city to the nearest coastline on the map.\nconst SEA_KM = ${JSON.stringify(km).replace(/,/g, ",\n")};\n`);
const show = (a, b) => cities.filter(c => km[c.name] >= a && km[c.name] < b).map(c => c.name + " " + km[c.name]).join(", ");
console.log("0-20:", show(0, 20), "\n\n20-60:", show(20, 60), "\n\n60-120:", show(60, 120));
