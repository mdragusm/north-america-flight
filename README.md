# North America Flight

Guess the hidden destination city by flying to other cities. Each flight gives a clue, and the goal is to arrive in as few km as possible.
A copy of [City Flight](https://github.com/mdragusm/city-flight-game) with only the United States, Mexico and Canada.

Play: https://mdragusm.github.io/north-america-flight/ (or open `index.html`). Scores are saved in each browser only.

The 105 cities (city limits, not metro areas):
- United States: the top 50 by population, plus the 25 others in the top 50 by land area.
- Mexico: the top 20 by population. Canada: the top 10 by population.

Files:
- `game.js`: rules and clues. `review.js`: score and flight review. `expert.js`: the "god route". `labels.js`: map labels.
- `cities.js`: the cities, one per line. After changing them, run `node build-sea.js` (distance to the coast). `countries.js`: which cities are capitals.
- `build-map.js`: makes the map. Run it after changing the area shown (`FULL` in `index.html`).
- Tests: `node test.js`

City rankings and most coordinates: Wikipedia, December 2026. Country outlines: Natural Earth (public domain).
