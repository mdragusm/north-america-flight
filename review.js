// Scores a finished game against simulated players, and reviews it flight by flight.
const Review = (() => {
  const G = typeof module !== "undefined" ? require("./game.js") : Game;
  const PLAYERS = 400, VERSION = 3; // raise VERSION after changing the players: saved games are then rescored

  // Does a city fit everything shown under "What you know"? Returns null, or the reason it does not.
  function misfit(g, c) {
    const k = g.known, n = c.key.length, b = g.box;
    if (k.length !== null && n !== k.length) return `the name has ${k.length} letters`;
    if (n < k.min) return `the name has at least ${k.min} letters`;
    if (n > k.max) return `the name has at most ${k.max} letters`;
    if (k.first && c.key[0] !== k.first) return `the name starts with ${k.first}`;
    if (k.last && c.key.at(-1) !== k.last) return `the name ends with ${k.last}`;
    for (const i in k.at) if (c.key[i] !== k.at[i]) return `letter ${+i + 1} is ${k.at[i]}`;
    if (c.lat < b.south || c.lat > b.north || c.lon < b.west || c.lon > b.east) return "it is in the shaded area";
    for (const f in g.facts) if (typeof c[f] === "boolean" && c[f] !== g.dest[f]) return g.facts[f].replace(/^It is/, "the answer is");
    for (const h of g.hints) if (h.type !== "letter" && c[h.type] !== g.dest[h.type]) return `the country is ${g.dest.country}`;
    return null;
  }

  // The same route and players every time, so a result always gets the same score.
  function randomFor(text) {
    let s = 7; for (const ch of text) s = (s * 31 + ch.charCodeAt(0)) % 2147483647;
    s = s || 1; const next = () => (s = s * 48271 % 2147483647) / 2147483647;
    for (let i = 0; i < 5; i++) next(); return next;
  }

  // ASSUMPTIONS about people, not measurements. Each simulated player differs in:
  //   memory: share of ordinary cities that come to mind (35-85%; national, state and provincial capitals 90%)
  //   careful: half also use what a clue does not say (no "Starts with M" means it is not M)
  //   range: how far they roam, from the nearest 15% of fitting cities up to all of them
  //   slips: 1 guess in 10 ignores the clues
  // With nothing left in mind they look through the full list, as a player can by typing a state, province or country.
  function playOnce(from, dest, cities, rnd) {
    const memory = .35 + rnd() * .5, careful = rnd() < .5, range = .15 + rnd() * .85;
    const inMind = new Set(cities.filter(c => rnd() < (c.capital ? .9 : memory)));
    const g = G.start(from, dest), been = new Set([from]);
    let strict = careful ? cities.filter(c => c !== from).map(c => G.start(from, c)) : null, at = from, km = 0;
    while (!g.won) {
      const open = cities.filter(c => !been.has(c)), slip = rnd() < .1;
      const fit = slip ? open : careful ? strict.map(r => r.dest) : open.filter(c => !misfit(g, c));
      let list = fit.filter(c => inMind.has(c)); if (!list.length) list = fit;
      const near = list.map(c => [G.distanceKm(at, c), c]).sort((a, b) => a[0] - b[0]);
      const [d, c] = near[Math.floor(rnd() * Math.max(1, Math.ceil(near.length * range)))];
      const said = G.fly(g, c).clues.join(); km += d; at = c; been.add(c);
      if (careful && !g.won) strict = strict.filter(r => r.dest !== c && G.fly(r, c).clues.join() === said);
    }
    return { km, flights: g.flights.length };
  }
  function simulate(from, dest, cities, players = PLAYERS) {
    const rnd = randomFor(from.name + ">" + dest.name);
    return Array.from({ length: players }, () => playOnce(from, dest, cities, rnd));
  }
  // Percentage of simulated players who needed more km. Ties count half.
  function score(from, dest, km, cities) {
    const s = simulate(from, dest, cities), avg = k => s.reduce((t, x) => t + x[k], 0) / s.length;
    const beaten = s.reduce((t, x) => t + (x.km > km ? 1 : x.km === km ? .5 : 0), 0);
    return { score: Math.round(100 * beaten / s.length), km: Math.round(avg("km")), flights: avg("flights") };
  }

  // What a guess is expected to do, averaged over every city that could still be the answer.
  function expected(states, city) {
    const groups = {}; let same = 0;
    for (const r of states) {
      const s = r.dest === city ? "found" : G.fly(G.copy(r), city).clues.join();
      groups[s] = (groups[s] || 0) + 1;
    }
    let halvings = 0;
    for (const n of Object.values(groups)) { same += n * n / states.length; halvings += n / states.length * Math.log2(states.length / n); }
    return { left: same, halvings };
  }

  function review(g, cities) {
    let states = cities.filter(c => c !== g.from).map(c => G.start(g.from, c)), at = g.from, flight = 0, hint = 0;
    const live = G.start(g.from, g.dest), rows = [];
    for (const e of g.log) {
      const before = states.length;
      if (!e.city) {
        states = states.filter(r => G.canHint(r, e.type) && G.reveal(r, e.type) === e.said);
        G.reveal(live, e.type);
        rows.push({ name: "Hint: " + e.said, km: g.hints[hint++].km, before, after: states.length, verdict: "Hint" });
        continue;
      }
      const c = e.city, km = g.flights[flight++].km, won = c === g.dest, fits = states.some(r => r.dest === c);
      const row = { name: c.name, km, before, fits, won };
      const reason = misfit(live, c), mine = expected(states, c);
      // Value of a guess: what it should narrow, at the same rate hints are sold, minus the flight.
      const value = (x, d) => x.halvings * G.KM_PER_HALVING - d;
      const options = states.map(r => { const d = G.distanceKm(at, r.dest), x = expected(states, r.dest); return { c: r.dest, d, x, v: value(x, d) }; }).sort((a, b) => b.v - a.v);
      const v = value(mine, km), rank = options.filter(o => o.v > v).length / options.length;
      G.fly(live, c);
      states = states.filter(r => r.dest === c ? won : !won && G.fly(r, c).clues.join() === e.said);
      row.after = won ? 0 : states.length; row.typical = mine.left;
      const best = options[0], better = best && best.c !== c ? `${best.c.name} was better value: ${best.d.toLocaleString()} km, typically ${Math.max(1, Math.round(best.x.left))} left` : "";
      if (won) { row.verdict = before === 1 ? "Found it" : "Found it, lucky"; row.note = before === 1 ? "The only city left" : `1 of ${before} possible cities`; }
      else {
        // A city that is already ruled out can still be worth flying to for its clue. It must rank as high as any good guess,
        // and really narrow the search: being close by is not enough.
        const scout = !fits && rank <= 1 / 3 && mine.left <= before * .6;
        row.verdict = scout ? "Good guess" : !fits ? "Could not be the answer" : rank <= 1 / 3 ? "Good guess" : rank <= 2 / 3 ? "Fair guess" : "Costly guess";
        row.note = scout ? `Could not be the answer (${reason ? "you knew " + reason : "an earlier guess had ruled it out"}), but worth it for the clue` : !fits ? (reason ? "You knew " + reason : "An earlier guess had ruled it out by what it did not say") : rank <= 1 / 3 ? "" : better;
        if (before > 2 && row.after <= mine.left / 2) row.verdict += ", lucky";
        else if (before > 2 && row.after >= mine.left * 1.6) row.verdict += ", unlucky";
      }
      rows.push(row); at = c;
    }
    return rows;
  }
  return { score, simulate, review, misfit, VERSION, PLAYERS };
})();
if (typeof module !== "undefined") module.exports = Review;
