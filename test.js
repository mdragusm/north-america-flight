// Run: node test.js
const fs = require("fs"), path = require("path"), assert = require("assert");
const Game = require("./game.js");
const text = fs.readFileSync(path.join(__dirname, "cities.js"), "utf8").match(/`([\s\S]*)`/)[1];
const load = (file, names) => new Function(fs.readFileSync(path.join(__dirname, file), "utf8") + ";return [" + names + "]")();
const [countryText] = load("countries.js", "COUNTRY_DATA"), [seaKm] = load("sea.js", "SEA_KM");
const cities = Game.addFacts(Game.parseCities(text), countryText, seaKm), find = n => cities.find(c => c.name === n);
for (const c of cities) assert(c.key && c.country && c.state && Math.abs(c.lat) <= 90 && Math.abs(c.lon) <= 180, c.name);
assert.equal(new Set(cities.map(c => c.key)).size, cities.length, "duplicate city");
const rows = countryText.trim().split("\n").map(l => l.split("|"));
assert.equal(new Set(rows.map(r => r[0])).size, rows.length, "duplicate country");
for (const c of cities) assert(typeof c.capital === "boolean" && seaKm[c.name] !== undefined, "no facts for " + c.name);
for (const r of rows) for (const cap of r[1].split(",")) assert.equal(find(cap)?.country, r[0], "capital " + cap);
const tally = f => [true, false, null].map(v => cities.filter(c => c[f] === v).length).join(" yes, ").replace(/ yes, (\d+)$/, " no, $1 unclear");
console.log(rows.length, "countries. Capital:", tally("capital"), "| Coast:", tally("sea"));
console.log(cities.length, "cities, no duplicates, coordinates in range");

// Only the three countries, with the requested number of cities from each.
const inCountry = n => cities.filter(c => c.country === n).length;
assert.deepEqual(["United States", "Mexico", "Canada"].map(inCountry), [69, 24, 10]); assert.equal(cities.length, 103);
// Every city is on the part of the map that is shown, and every destination has a start at least 1,500 km away.
{
  const V = new Function("return " + fs.readFileSync(path.join(__dirname, "index.html"), "utf8").match(/const FULL = (\{.*?\})/)[1])();
  for (const c of cities) {
    assert(c.lon > V.x && c.lon < V.x + V.w && -c.lat > V.y && -c.lat < V.y + V.h, "off the map: " + c.name);
    assert(cities.some(x => Game.distanceKm(x, c) >= 1500), "no far start for " + c.name);
  }
}

// Length closed in from both sides must become an exact length (Tulsa 5, Mobile 6, Chicago 7 -> Mobile).
{
  const r = Game.start(find("Miami"), find("Mobile"));
  const a = Game.fly(r, find("Tulsa")).clues, b = Game.fly(r, find("Chicago")).clues;
  assert(a.includes("More than 5 letters")); assert(b.includes("Exactly 6 letters")); assert.equal(r.known.length, 6);
  console.log("Length test:", a.join("; "), "->", b.join("; "));
}
// Hints cost km, tell the truth, and stop when nothing is left.
{
  const r = Game.start(find("Miami"), find("Tijuana"));
  const buy = t => Game.hint(r, t, cities)?.text ?? null;
  assert.equal(buy("country"), "Country: Mexico"); assert.equal(buy("country"), null);
  assert.equal(buy("letter"), "Starts with T"); assert.equal(buy("letter"), "Ends with A"); assert.equal(buy("letter"), null);
  Game.fly(r, find("Chicago")); assert.equal(buy("letter"), "I in position 2");
  assert.equal(Game.totalKm(r), r.flights[0].km + r.hints.reduce((s, h) => s + h.km, 0));
  console.log("Hint prices for Tijuana:", r.hints.map(h => h.text + " " + h.km + " km").join(", "));
}
// The shown estimate must be the same whatever the answer is, or it would give the answer away.
{
  const shown = new Set(["Tijuana", "Toronto", "Sitka"].map(n => ["letter", "country"].map(t => Game.estimate(Game.start(find("Denver"), find(n)), t, cities)).join()));
  assert.equal(shown.size, 1); console.log("Estimates at the start (letter, country):", [...shown][0]);
}
// Scores and reviews.
{
  const Review = require("./review.js"), a = find("Miami"), b = find("Seattle");
  const s = km => Review.score(a, b, km, cities).score;
  assert.equal(s(6000), s(6000)); assert(s(4500) >= s(6000) && s(6000) >= s(15000) && s(1e6) === 0);
  // With one city left, any other flight is a waste, however short.
  const o = Game.start(a, b); Game.hint(o, "country", cities);
  while (Game.possible(o, cities).length > 1) Game.fly(o, Game.possible(o, cities).find(r => r.dest !== b).dest);
  Game.fly(o, a); Game.fly(o, b);
  const rows = Review.review(o, cities), waste = rows.at(-2); assert.equal(waste.before, 1); assert.equal(waste.verdict, "Could not be the answer");
  console.log("Seattle game:", rows.map(x => x.name + ": " + x.verdict).join("; "));
  for (let n = 0; n < 60; n++) { // random games with hints: counts must chain and the answer must never be lost
    const pick = () => cities[Math.floor(Math.random() * cities.length)], d = pick(), q = Game.start(a === d ? b : a, d);
    for (let i = 0; i < 4 && !q.won; i++) { Game.hint(q, ["letter", "country"][n % 2], cities); const c = pick(); if (c !== q.from && !q.flights.some(f => f.city === c)) Game.fly(q, c); }
    if (!q.won) Game.fly(q, d);
    const w = Review.review(q, cities); assert.equal(w.length, q.flights.length + q.hints.length);
    w.forEach((x, i) => { assert(i === w.length - 1 ? x.won && x.after === 0 : x.after >= 1 && x.after === w[i + 1].before); });
    assert(w.at(-1).fits, "answer was called impossible");
  }
}
// The god route must not depend on the answer until the clues differ, and must always arrive.
{
  const Expert = require("./expert.js"), first = new Set(["San Francisco", "Merida", "Toronto"].map(n => Expert.play(find("Tulsa"), find(n), cities).moves[0].name));
  assert.equal(first.size, 1, "the first move changed with the answer");
  for (const [a, b] of [["Miami", "Seattle"], ["Tijuana", "Montreal"], ["Anchorage", "Honolulu"]]) {
    const r = Expert.play(find(a), find(b), cities); assert.equal(r.moves.at(-1).city, find(b)); assert.equal(r.km, r.moves.reduce((s, m) => s + m.km, 0));
    console.log("God route:", a, r.moves.map(m => `> ${m.name} (${m.km} km, ${m.before}->${m.after})`).join(" "), "=", r.km, "km");
  }
}
// The real destination must always be among the cities counted as possible.
for (let n = 0; n < 300; n++) {
  const pick = () => cities[Math.floor(Math.random() * cities.length)], a = pick(), d = pick(); if (a === d) continue;
  const r = Game.start(a, d);
  for (let i = 0; i < 6 && !r.won; i++) {
    if (Math.random() < .4) Game.hint(r, ["letter", "country"][i % 2], cities); else Game.fly(r, pick());
    if (!r.won) assert(Game.possible(r, cities).some(x => x.dest === d), "lost " + d.name);
  }
}
// Labels must never overlap, even with many eastern cities on the full map.
{
  const place = require("./labels.js"), east = cities.filter(c => c.lon > -100); let hidden = 0, total = 0;
  for (let n = 0; n < 500; n++) for (const zoom of [1, .4]) {
    const v = { x: zoom === 1 ? -172 : -110, y: zoom === 1 ? -78 : -47, w: 120 * zoom, h: 67.5 * zoom }, u = v.w / 100;
    const spots = place([...east].sort(() => Math.random() - .5).slice(0, 10).map(c => ({ x: c.lon, y: -c.lat, width: c.name.length * u * 1.2 })), v, u);
    total += spots.length; hidden += spots.filter(s => !s).length;
    const b = spots.filter(Boolean);
    b.forEach((p, i) => b.slice(i + 1).forEach(q => assert(!(p.l < q.r && p.r > q.l && p.t < q.b && p.b > q.t), "labels overlap")));
  }
  console.log("Labels: 1000 maps of 10 eastern cities, no overlaps,", hidden, "of", total, "labels hidden");
}

// Every clue must be true of the destination, over many random rounds.
const pick = () => cities[Math.floor(Math.random() * cities.length)];
for (let n = 0; n < 20000; n++) {
  const d = pick(), r = Game.start(pick(), d);
  for (let i = 0; i < 12 && !r.won; i++) {
    if (Math.random() < .2) Game.hint(r, ["letter", "country"][n % 2], cities.slice(0, 1).concat(d));
    Game.fly(r, pick());
    const k = r.known, b = r.box, D = d.key;
    if (r.won) break;
    assert(k.length !== null || k.min < k.max, "length should be exact");
    if (r.facts.capital) assert.equal(r.facts.capital.includes("not"), !d.capital);
    if (r.facts.sea) assert.equal(r.facts.sea.includes("coast"), d.sea);
    assert(D.length >= k.min && D.length <= k.max && (k.length === null || k.length === D.length));
    assert(Object.entries(k.at).every(([p, c]) => D[p] === c));
    assert(d.lat >= b.south && d.lat <= b.north && d.lon >= b.west && d.lon <= b.east);
  }
}
console.log("20000 random rounds: every clue true. ALL PASSED");
