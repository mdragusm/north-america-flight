// Finds a spot for every city label so that labels never cover each other or another city's dot.
// points: [{ x, y, width }] in map units, newest last. unit = 1% of the visible map width.
function placeLabels(points, view, unit) {
  const height = unit * 2.6, dot = unit * 1.1, taken = [], result = [];
  const dots = points.map(p => ({ l: p.x - dot, r: p.x + dot, t: p.y - dot, b: p.y + dot }));
  const hits = (a, b) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;
  const inside = b => b.l >= view.x && b.r <= view.x + view.w && b.t >= view.y && b.b <= view.y + view.h;
  const dirs = [[1, 0], [-1, 0], [1, -1], [1, 1], [-1, -1], [-1, 1], [0, -1], [0, 1]];
  for (let i = points.length - 1; i >= 0; i--) { // newest first, so it gets the best spot
    const p = points[i];
    const visible = p.x >= view.x && p.x <= view.x + view.w && p.y >= view.y && p.y <= view.y + view.h;
    let spot = null;
    for (let far = 0; far < 14 && !spot; far++) for (const [dx, dy] of dirs) {
      const gap = unit * (1.5 + far * 1.5);
      const l = dx > 0 ? p.x + gap : dx < 0 ? p.x - gap - p.width : p.x - p.width / 2;
      const mid = p.y + dy * (dx ? unit * (1.4 + far * 1.5) : gap + height / 2);
      const box = { l, r: l + p.width, t: mid - height / 2, b: mid + height / 2 };
      if ((visible && !inside(box)) || taken.some(t => hits(t, box)) || dots.some(d => hits(d, box))) continue;
      spot = { ...box, far }; break;
    }
    if (spot) taken.push(spot);
    result[i] = spot; // null = no room: the label appears after zooming in
  }
  return result;
}
if (typeof module !== "undefined") module.exports = placeLabels;
