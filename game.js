// Game rules only: no screen code here, so it can be tested on its own (see test.js).
const Game = (() => {
  const letters = s => s.normalize("NFD").replace(/[^a-z]/gi, "").toUpperCase();

  const parseCities = text => text.trim().split("\n").map(line => {
    const [name, country, state, lat, lon] = line.split("|");
    return { name, country, state, lat: +lat, lon: +lon, key: letters(name) };
  });

  // Adds capital (national, state or provincial) and sea (true / false / null = unclear, so never used as a clue).
  const UNCLEAR_SEA = ["Montreal", "Washington", "Philadelphia", "Quebec City", "New Orleans", // tidal rivers and lagoons
    "Chicago", "Milwaukee", "Detroit", "Cleveland", "Buffalo", "Toronto", "Hamilton"]; // Great Lakes
  function addFacts(cities, countryText, seaKm) {
    const table = {};
    for (const line of countryText.trim().split("\n")) {
      const [name, capitals] = line.split("|");
      table[name] = capitals.split(",");
    }
    for (const c of cities) {
      const km = seaKm[c.name];
      c.capital = table[c.country].includes(c.name);
      c.sea = km === undefined || UNCLEAR_SEA.includes(c.name) ? null : km < 15 ? true : km >= 60 ? false : null;
    }
    return cities;
  }

  function distanceKm(a, b) {
    const r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLon = (b.lon - a.lon) * r;
    const h = Math.sin(dLat / 2) ** 2 +
      Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2;
    return Math.round(2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h))));
  }

  const start = (from, dest) => ({
    from, dest, log: [], flights: [], hints: [], facts: {}, extras: 0, won: false, directions: [],
    known: { min: 1, max: Infinity, length: null, first: null, last: null, at: {} },
    box: { south: -90, north: 90, west: -180, east: 180 },
  });

  const totalKm = g => [...g.flights, ...g.hints].reduce((s, x) => s + x.km, 0);

  // HINT PRICES. A hint is worth as much as it narrows the search: each time it halves the number of
  // cities that still fit every clue, it costs KM_PER_HALVING. simulate.js compares prices with
  // the flying they save: at 800, a hint costs about what it saves, averaged over both kinds.
  const KM_PER_HALVING = 800, MIN_HINT_KM = 100;
  const price = halvings => Math.max(MIN_HINT_KM, Math.round(halvings * KM_PER_HALVING / 50) * 50);

  // Replays the game so far as if each city were the destination and keeps those giving identical clues.
  function possible(g, cities) {
    const games = [];
    for (const d of cities) {
      if (d === g.from || g.flights.some(f => f.city === d)) continue;
      const r = start(g.from, d);
      if (g.log.every(e => e.city ? fly(r, e.city).clues.join() === e.said : canHint(r, e.type) && reveal(r, e.type) === e.said)) games.push(r);
    }
    return games;
  }
  // What a hint would say in each possible game, and how many of them would say it.
  function outcomes(g, type, cities, games = possible(g, cities)) {
    const count = {};
    for (const r of games) { const t = canHint(r, type) ? peek(r, type).text : "-"; count[t] = (count[t] || 0) + 1; }
    return { count, total: games.length };
  }
  // The average price before buying. It uses only what the player could know, so it gives nothing away.
  function estimate(g, type, cities, games) {
    const { count, total } = outcomes(g, type, cities, games);
    return price(Object.values(count).reduce((s, n) => s + n / total * Math.log2(total / n), 0));
  }
  const FACTS = {
    capital: yes => yes ? "It is a national, state or provincial capital" : "It is not a national, state or provincial capital",
    sea: yes => yes ? "It is on or near the coast" : "It is well inland",
  };

  // Once the length and an end letter are both known, that letter has a fixed place.
  function placeEnds(k) {
    if (k.length === null) return;
    if (k.first) k.at[0] = k.first;
    if (k.last) k.at[k.length - 1] = k.last;
  }

  // Which letter would a paid hint reveal? null when there is none left to sell.
  function nextLetter(g) {
    const k = g.known;
    if (!k.first) return 0;
    if (!k.last) return g.dest.key.length - 1;
    if (k.length === null) return null;
    for (let i = 0; i < k.length; i++) if (!k.at[i]) return i;
    return null;
  }
  const canHint = (g, type) => !g.won && !g.gaveUp && (type === "letter" ? nextLetter(g) !== null
    : !!g.dest[type] && !g.hints.some(h => h.type === type));

  function peek(g, type) {
    const k = g.known, D = g.dest.key;
    if (type === "country") return { text: "Country: " + g.dest.country };
    const i = nextLetter(g);
    return { i, text: !k.first ? "Starts with " + D[0] : !k.last ? "Ends with " + D.at(-1) : `${D[i]} in position ${i + 1}` };
  }
  function reveal(g, type, km = 0) {
    const { i, text } = peek(g, type), k = g.known, D = g.dest.key;
    if (type === "letter") {
      if (!k.first) k.first = D[0]; else if (!k.last) k.last = D.at(-1); else k.at[i] = D[i];
      placeEnds(k);
    }
    g.hints.push({ type, text, km });
    g.log.push({ type, said: text });
    return text;
  }
  // Buys a hint. The charge is what it really narrowed: a lucky, rare answer costs more than a common one.
  function hint(g, type, cities) {
    if (!canHint(g, type)) return null;
    const { count, total } = outcomes(g, type, cities), text = peek(g, type).text;
    reveal(g, type, price(Math.log2(total / count[text])));
    return g.hints.at(-1);
  }

  // An independent copy for "what if" questions; past flights are left out.
  const copy = g => ({ ...g, log: [], flights: [], hints: [...g.hints], facts: { ...g.facts }, directions: [],
    known: { ...g.known, at: { ...g.known.at } }, box: { ...g.box } });

  function fly(g, city) {
    const flight = addFlight(g, city);
    g.log.push({ city, said: flight.clues.join() });
    return flight;
  }
  function addFlight(g, city) {
    const at = g.flights.length ? g.flights[g.flights.length - 1].city : g.from;
    const k = g.known, G = city.key, D = g.dest.key, clues = [];
    const flight = { city, km: distanceKm(at, city), clues };
    g.flights.push(flight);

    if (city === g.dest) {
      g.won = true;
      k.length = D.length;
      [...D].forEach((c, i) => (k.at[i] = c));
      return flight;
    }

    // 1. Name clues. Only things the player did not already know count.
    const knewLength = k.length !== null;
    if (!k.first && G[0] === D[0]) { k.first = D[0]; clues.push(`Starts with ${D[0]}`); }
    if (!k.last && G.at(-1) === D.at(-1)) { k.last = D.at(-1); clues.push(`Ends with ${k.last}`); }
    if (!knewLength) {
      if (G.length === D.length) { k.length = D.length; clues.push(`Exactly ${D.length} letters`); }
      else if (D.length > G.length && G.length + 1 > k.min) { k.min = G.length + 1; clues.push(`More than ${G.length} letters`); }
      else if (D.length < G.length && G.length - 1 < k.max) { k.max = G.length - 1; clues.push(`Fewer than ${G.length} letters`); }
    }
    // "More than 7" plus "fewer than 9" leaves only 8.
    if (k.length === null && k.min === k.max) { k.length = k.min; clues[clues.length - 1] = `Exactly ${k.length} letters`; }
    placeEnds(k);
    if (knewLength && G.length === D.length) {
      const found = [];
      for (let i = 0; i < D.length; i++) if (G[i] === D[i] && !k.at[i]) { k.at[i] = D[i]; found.push(`${D[i]} in position ${i + 1}`); }
      if (found.length) clues.push(found.join(", "));
    }
    if (clues.length) return flight;

    // 2. Nothing new about the name: take turns between a direction and a fact about the city.
    const fact = Object.keys(FACTS).filter(f => typeof g.dest[f] === "boolean" && !(f in g.facts))[0];
    const b = g.box, options = [];
    if (g.dest.lat > city.lat && city.lat > b.south) options.push(["North", "south", city.lat]);
    if (g.dest.lat < city.lat && city.lat < b.north) options.push(["South", "north", city.lat]);
    if (g.dest.lon > city.lon && city.lon > b.west) options.push(["East", "west", city.lon]);
    if (g.dest.lon < city.lon && city.lon < b.east) options.push(["West", "east", city.lon]);
    g.extras++;
    if (fact && (g.extras % 2 === 0 || !options.length)) {
      g.facts[fact] = FACTS[fact](g.dest[fact]);
      clues.push(g.facts[fact]);
    } else if (options.length) {
      // Vary the axis, but always the same for the same guess and destination.
      const [word, edge, value] = options[(G.charCodeAt(0) + G.length + D.length) % options.length];
      b[edge] = value;
      g.directions.push({ word, city });
      clues.push(`${word} of ${city.name}`);
    } else clues.push("Nothing new from here");
    return flight;
  }

  return { letters, parseCities, addFacts, distanceKm, start, fly, hint, canHint, totalKm, possible, estimate, reveal, copy, price, KM_PER_HALVING };
})();
if (typeof module !== "undefined") module.exports = Game;
