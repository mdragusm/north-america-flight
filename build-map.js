// Turns map-source/countries-50m.json (Natural Earth, via world-atlas 2.0.2) into world.js.
// Countries without a city in cities.js go in a separate, grayed-out shape.
// Run after adding a city in a new country: node build-map.js
const fs = require("fs"), path = require("path");
const topo = JSON.parse(fs.readFileSync(path.join(__dirname, "map-source", "countries-50m.json"), "utf8"));
const { scale: [sx, sy], translate: [tx, ty] } = topo.transform;
const arcs = topo.arcs.map(arc => { let x = 0, y = 0; return arc.map(([dx, dy]) => [(x += dx) * sx + tx, (y += dy) * sy + ty]); });
const ring = ids => ids.flatMap((id, i) => { const a = id < 0 ? [...arcs[~id]].reverse() : arcs[id]; return i ? a.slice(1) : a; });
// Only the part of the world that index.html shows is kept.
const FULL = new Function("return " + fs.readFileSync(path.join(__dirname, "index.html"), "utf8").match(/const FULL = (\{.*?\})/)[1])();
const f = n => +n.toFixed(2);
let crossing = 0;
const draw = points => {
  const xs = points.map(p => p[0]), ys = points.map(p => -p[1]);
  if (Math.max(...xs) < FULL.x || Math.min(...xs) > FULL.x + FULL.w || Math.max(...ys) < FULL.y || Math.min(...ys) > FULL.y + FULL.h) return "";
  const out = []; let last = "";
  for (const [x, y] of points) { const p = `${f(x)} ${f(-y)}`; if (p !== last) out.push(p); last = p; }
  return out.length > 2 ? "M" + out.join("L") + "Z" : "";
};
// A shape crossing the 180 degree line is drawn past the edge, plus a copy on the other side.
const toPath = points => {
  let shift = 0;
  const flat = points.map(([x, y], i) => {
    const d = i ? x - points[i - 1][0] : 0;
    if (d > 180) shift -= 360; else if (d < -180) shift += 360;
    return [x + shift, y];
  });
  if (shift) flat.push([flat.at(-1)[0], -90], [flat[0][0], -90]); // Antarctica: circles the pole
  const xs = flat.map(p => p[0]), lo = Math.min(...xs), hi = Math.max(...xs);
  let path = draw(flat);
  if (hi > 180.01) path += draw(flat.map(([x, y]) => [x - 360, y]));
  if (lo < -180.01) path += draw(flat.map(([x, y]) => [x + 360, y]));
  if (hi > 180.01 || lo < -180.01) { crossing++; console.log("crosses 180:", Math.round(lo), "to", Math.round(hi), "net shift", shift); }
  return path;
};
const shapes = topo.objects.countries.geometries;
// Map names that differ from the names in cities.js.
const SAME = { "United States of America": "United States", "Bosnia and Herz.": "Bosnia and Herzegovina", "Macedonia": "North Macedonia",
  "Dem. Rep. Congo": "DR Congo", "Côte d'Ivoire": "Ivory Coast", "Dominican Rep.": "Dominican Republic", "Fr. Polynesia": "French Polynesia",
  "Hong Kong": "China", "Macao": "China", "Türkiye": "Turkey", "Czech Rep.": "Czechia" };
const inGame = new Set(fs.readFileSync(path.join(__dirname, "cities.js"), "utf8").match(/`([\s\S]*?)`/)[1].trim().split("\n").map(l => l.split("|")[1]));
const nameOf = g => SAME[g.properties.name] || g.properties.name, onMap = new Set(shapes.map(nameOf));
const missing = [...inGame].filter(c => !onMap.has(c));
if (missing.length) throw new Error("not found on the map, add to SAME: " + missing.join(", "));
const outline = list => list.map(g => (g.type === "Polygon" ? [g.arcs] : g.arcs || []).flat().map(r => toPath(ring(r))).join("")).join("");
const without = shapes.filter(g => !inGame.has(nameOf(g)));
const world = outline(shapes.filter(g => inGame.has(nameOf(g)))), empty = outline(without);
console.log("No city in the game:", without.map(nameOf).sort().join(", "));
if (!/^[MLZ0-9 .\-]+$/.test(world + empty)) throw new Error("unexpected characters in map path");
fs.writeFileSync(path.join(__dirname, "world.js"), `// Made by build-map.js. Country outlines: Natural Earth (public domain).\nconst WORLD_PATH = "${world}";\nconst EMPTY_PATH = "${empty}";\n`);
console.log(shapes.length, "countries,", Math.round((world.length + empty.length) / 1024), "KB,", crossing, "shapes cross the 180 line");
