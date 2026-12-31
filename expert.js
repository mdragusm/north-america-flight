// "God route": the best play this program can find from the same start, using only the clues. It never looks at the answer.
const Expert = (() => {
  const G = typeof module !== "undefined" ? require("./game.js") : Game;
  // Settings chosen by expert-tune.js: how heavily to count the distance to what is left, and the km per halving still to do.
  const TUNE = { near: 1, halving: 200 };
  const HINTS = ["letter", "country"];
  const memo = new Map();
  const far = (a, b) => { // distances are asked for millions of times
    let m = memo.get(a); if (!m) memo.set(a, m = new Map());
    let d = m.get(b); if (d === undefined) m.set(b, d = G.distanceKm(a, b)); return d;
  };
  const opening = (from, cities) => cities.filter(c => c !== from).map(c => G.start(from, c));

  // Splits the possible games by what the player would be told.
  function split(states, move) {
    const groups = new Map();
    for (const r of states) {
      if (move.city === r.dest) continue; // found
      const n = G.copy(r);
      const said = move.city ? G.fly(n, move.city).clues.join() : G.canHint(n, move.hint) ? G.reveal(n, move.hint) : "-";
      if (!groups.has(said)) groups.set(said, []);
      groups.get(said).push(n);
    }
    return groups;
  }
  // Rough guess of the km still needed when these cities are left.
  function guessCost(at, states, t) {
    let sum = 0; for (const r of states) sum += far(at, r.dest);
    return sum / states.length * (states.length > 1 ? t.near : 1) + t.halving * Math.log2(states.length);
  }
  function rate(at, states, move, t, after) {
    let cost = move.city ? far(at, move.city) : 0; const to = move.city || at;
    for (const g of split(states, move).values()) {
      const p = g.length / states.length;
      if (move.hint) cost += p * G.price(Math.log2(states.length / g.length));
      cost += p * after(to, g);
    }
    return cost;
  }
  // The move with the lowest expected total km. Looking two moves ahead was tried: under 1% better, so left out.
  function best(at, states, cities, been, t = TUNE) {
    if (states.length === 1) return { city: states[0].dest, cost: far(at, states[0].dest) };
    const moves = cities.filter(c => c !== at && !been.has(c)).map(city => ({ city }));
    for (const hint of HINTS) if (G.canHint(states[0], hint)) moves.push({ hint });
    const quick = (a, g) => guessCost(a, g, t);
    for (const m of moves) m.cost = rate(at, states, m, t, quick);
    moves.sort((a, b) => a.cost - b.cost);
    return moves[0];
  }
  function play(from, dest, cities, t = TUNE) {
    const g = G.start(from, dest), been = new Set([from]), moves = []; let states = opening(from, cities), at = from;
    while (!g.won) {
      const m = best(at, states, cities, been, t), before = states.length;
      if (m.hint) { const h = G.hint(g, m.hint, cities); states = split(states, m).get(h.text); moves.push({ name: "Hint: " + h.text, hint: m.hint, km: h.km, before, after: states.length }); continue; }
      const f = G.fly(g, m.city); been.add(m.city);
      if (!g.won) states = split(states, m).get(f.clues.join());
      moves.push({ name: m.city.name, city: m.city, km: f.km, before, after: g.won ? 0 : states.length, clue: f.clues.join(" · ") }); at = m.city;
    }
    return { moves, km: G.totalKm(g), flights: g.flights.length };
  }
  return { play, best, opening, TUNE };
})();
if (typeof module !== "undefined") module.exports = Expert;
