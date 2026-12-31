// Measures what flying costs per halving of the possible cities, and whether hints pay off on average.
// Run: node simulate.js [games]
const fs = require("fs"), path = require("path"), Game = require("./game.js");
const load = (f, n) => new Function(fs.readFileSync(path.join(__dirname, f), "utf8") + ";return [" + n + "]")();
const [ct] = load("countries.js", "COUNTRY_DATA"), [sea] = load("sea.js", "SEA_KM"), [cd] = load("cities.js", "CITY_DATA");
const cities = Game.addFacts(Game.parseCities(cd), ct, sea), N = +process.argv[2] || 250;
let seed = 1; const rnd = () => (seed = seed * 48271 % 2147483647) / 2147483647, pick = a => a[Math.floor(rnd() * a.length)];
// Two kinds of player; both only fly to cities that still fit the clues.
const players = {
  "any fitting city": (at, c) => pick(c),
  "a nearby fitting city": (at, c) => pick(c.map(x => [Game.distanceKm(at, x), x]).sort((a, b) => a[0] - b[0]).slice(0, Math.max(1, Math.ceil(c.length / 4))))[1],
};
function play(from, dest, choose, buy) {
  const g = Game.start(from, dest); let bits = 0, flown = 0;
  if (buy) Game.hint(g, buy, cities);
  let left = Game.possible(g, cities);
  while (!g.won) {
    const before = left.length, f = Game.fly(g, choose(g.flights.at(-1)?.city || from, left.map(r => r.dest)));
    left = g.won ? [0] : Game.possible(g, cities);
    bits += Math.log2(before / left.length); flown += f.km;
  }
  return { bits, flown, paid: Game.totalKm(g) - flown, flights: g.flights.length };
}
for (const [name, choose] of Object.entries(players)) {
  for (const buy of [null, "letter", "country"]) {
    seed = 7; const pairs = Array.from({ length: N }, () => { let a = pick(cities), b; do b = pick(cities); while (Game.distanceKm(a, b) < 1500); return [a, b]; });
    const r = pairs.map(([a, b]) => play(a, b, choose, buy)), avg = k => r.reduce((s, x) => s + x[k], 0) / N;
    console.log(name.padEnd(22), (buy || "no hint").padEnd(10), "flights", avg("flights").toFixed(2), " flown", Math.round(avg("flown")), " hint", Math.round(avg("paid")), " total", Math.round(avg("flown") + avg("paid")), " km per halving", Math.round(avg("flown") / avg("bits")));
  }
}
