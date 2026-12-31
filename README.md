# North America Flight

Guess the hidden destination city by flying to other cities. Each flight gives a clue, and the goal is to arrive in as few km as possible.
A copy of [City Flight](https://github.com/mdragusm/city-flight-game) with only the United States, Mexico and Canada.

Play: https://mdragusm.github.io/north-america-flight/ (or open `index.html`). Scores are saved in each browser only.

The 103 cities. A metro area counts once, under its main city, so suburbs are not in the game:
- United States: the top 50 metro areas by population, plus 17 others from the top 50 by land area among cities of 100,000 people or more.
- Mexico: the top 20 metro areas. Canada: the top 10 metro areas except Kitchener.
- Added by hand because they are well known: Honolulu, Buffalo, Cancun, Hermosillo, Acapulco, Oaxaca and Halifax.
- Left out by hand: Augusta, Macon, Columbus (Georgia) and Fayetteville.

Files:
- `game.js`: rules and clues. `review.js`: score and flight review. `expert.js`: the "god route". `labels.js`: map labels.
- `cities.js`: the cities, one per line. After changing them, run `node build-sea.js` (distance to the coast). `countries.js`: which cities are capitals.
- `build-map.js`: makes the map. Run it after changing the area shown (`FULL` in `index.html`).
- Tests: `node test.js`

City rankings and most coordinates: Wikipedia, December 2026. Country outlines: Natural Earth (public domain).
