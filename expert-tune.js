// Tries settings for expert.js on random routes. Run: node expert-tune.js near halving games [seed]
const fs = require("fs"), path = require("path"), G = require("./game.js"), X = require("./expert.js");
const load = (f, n) => new Function(fs.readFileSync(path.join(__dirname, f), "utf8") + ";return [" + n + "]")();
const [ct] = load("countries.js", "COUNTRY_DATA"), [sea] = load("sea.js", "SEA_KM"), [cd] = load("cities.js", "CITY_DATA");
const C = G.addFacts(G.parseCities(cd), ct, sea), [near, halving, N, s0 = 11] = process.argv.slice(2).map(Number);
let seed = s0; const rnd = () => (seed = seed * 48271 % 2147483647) / 2147483647, pick = () => C[Math.floor(rnd() * C.length)];
let km = 0, fl = 0, hints = 0, t0 = Date.now(), worst = 0;
for (let i = 0; i < N; i++) {
  const a = pick(); let b; do b = pick(); while (G.distanceKm(a, b) < 1500);
  const t = Date.now(), r = X.play(a, b, C, { near, halving }); worst = Math.max(worst, Date.now() - t);
  km += r.km; fl += r.flights; hints += r.moves.length - r.flights;
}
console.log(`near ${near} halving ${halving}: ${Math.round(km / N)} km, ${(fl / N).toFixed(2)} flights, ${(hints / N).toFixed(2)} hints, ${Math.round((Date.now() - t0) / N)} ms per game, slowest ${worst}`);
