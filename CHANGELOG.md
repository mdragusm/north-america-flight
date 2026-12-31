# Changelog

## 2026-12-30
- Copied from `city-flight-game` and limited to 105 cities in the United States, Mexico and Canada.
- Changed: one "country" hint replaces the continent and flag hints, which would say the same thing or nothing here.
- Changed: the capital clue now covers state and provincial capitals. National capitals alone are 3 of 105 cities.
- Changed: Great Lakes cities give no coast clue, since "well inland" would mislead.
- Changed: the map shows North America only, and `world.js` holds only that part.
- Changed: hints cost 800 km per halving (was 1,500, minimum now 100) and the god route has new settings, because distances are shorter.
  Measured with `simulate.js` and `expert-tune.js`.
- Changed: scores are saved under a different name, so they do not mix with the original game's on the same site.
