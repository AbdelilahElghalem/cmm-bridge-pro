// Pure logic of the simulator: no browser, no 3D. The tests run this file in Node.
export const V = 150;            // fast speed, mm/s
export const A = 1000;           // acceleration, mm/s2
export const SLOW = 5;           // touch speed, mm/s
export const TIP = {fine: 49.5, main: 59.5};                       // ball centre to the top of the stylus module, mm
export const LIM = [[-170, 170], [-310, 170], [939.5, 1179.5]];    // axis limits X, Y, Z in the granite's axes, mm
// Boxes that are not in the height map: clamps, stylus rack, calibration sphere [x0, x1, y0, y1, top]
const BOXES = [[-137, -75.3, -37, -12.4, 927], [77.5, 137, -62, -27.8, 927], [-25, 175, -323.5, -254.8, 999.5], [-142.5, -117.5, -277.5, -252.5, 952.5]];
const GRANITE = 850, PLATE = 875, PART = 890;                      // heights, mm

/** Time of a fast move over d mm: trapezoid, or triangle when the move is short. */
export const moveTime = d => d < V * V / A ? 2 * Math.sqrt(d / A) : d / V + V / A;

/** Machine position and state for a recorded run R and a height map H of the part. */
export function machine(R, H) {
  // index of the last item that has started at time t
  const last = (a, t, f) => {
    let l = 0, h = a.length - 1, r = -1;
    while (l <= h) { const m = l + h >> 1; if (f(a[m]) <= t) { r = m; l = m + 1; } else h = m - 1; }
    return r;
  };
  const from = i => i > 0 ? R.seg[i - 1].slice(2, 5) : R.start;
  // seg = [start time, duration, x, y, z, kind, fast]; kind: 0 travel, 1 slow approach, 2 back off, 3 rack
  function pose(t) {
    const i = last(R.seg, t, s => s[0]);
    if (i < 0) return {p: R.start, kind: -1};
    const s = R.seg[i], a = from(i), b = s.slice(2, 5), k = t - s[0];
    if (k >= s[1]) return {p: b, kind: -1};
    const D = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    let u;
    if (!s[6]) u = k / s[1];
    else {
      const ta = Math.min(V / A, s[1] / 2), v = D / (s[1] - ta);
      u = (k < ta ? v * k * k / 2 / ta : k < s[1] - ta ? v * (k - ta / 2) : D - v * (s[1] - k) ** 2 / 2 / ta) / D;
    }
    return {p: a.map((x, c) => x + (b[c] - x) * u), kind: s[5], slow: !s[6]};
  }
  const toolAt = t => R.tool[Math.max(0, last(R.tool, t, q => q[0]))][1];
  const groupAt = t => Math.max(0, last(R.group, t, g => g.t));
  const nTouch = t => last(R.touch, t, q => q[0]) + 1;
  const gEnd = i => i + 1 < R.group.length ? R.group[i + 1].t : R.end;
  /** Height of whatever is under the point x, y. */
  function below(x, y) {
    let h = GRANITE;
    if (Math.abs(x) < 160 && Math.abs(y) < 130) h = PLATE;
    for (const [a, b, c, d, z] of BOXES) if (x > a && x < b && y > c && y < d) h = Math.max(h, z);
    const v = H.h[Math.floor((y - H.y) / H.s)]?.[Math.floor((x - H.x) / H.s)] || 0;
    return v ? Math.max(h, PART + v) : h;
  }
  return {last, from, pose, toolAt, groupAt, nTouch, gEnd, below};
}
