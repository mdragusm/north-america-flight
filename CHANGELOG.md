# Changelog

## 2026-12-30
- Changed: cities show their state or province instead of their country, and typing one lists its cities. Typing a country still works.
- Changed: 103 cities. Removed Augusta, Macon, Columbus (Georgia), Fayetteville and Kitchener as too little known.
  Added Honolulu, Buffalo, Cancun, Hermosillo, Acapulco, Oaxaca and Halifax, which the rankings just missed.
- Changed: 101 cities instead of 105. Rankings now use metro areas in all three countries, so suburbs like Ecatepec and Mesa are out.
  The land area list has a minimum of 100,000 people, applied before taking the top 50, and also skips suburbs
  (Fort Worth, Chesapeake, Scottsdale, Norman, Peoria, Aurora). Earlier saved games are rescored.
- Copied from `city-flight-game` and limited to 105 cities in the United States, Mexico and Canada.
- Changed: one "country" hint replaces the continent and flag hints, which would say the same thing or nothing here.
- Changed: the capital clue now covers state and provincial capitals. National capitals alone are 3 of 105 cities.
- Changed: Great Lakes cities give no coast clue, since "well inland" would mislead.
- Changed: the map shows North America only, and `world.js` holds only that part.
- Changed: hints cost 800 km per halving (was 1,500, minimum now 100) and the god route has new settings, because distances are shorter.
  Measured with `simulate.js` and `expert-tune.js`.
- Changed: scores are saved under a different name, so they do not mix with the original game's on the same site.
