/* EXAMLAB // MOTION TRACKING · solvers. The picture steps of the lessons, done on small grids (arrays of rows) the way
 * OpenCV does them, so every answer and animation in packs/mt.js is worked out and not typed in. */
(function () {
  'use strict';
  const S = {};
  const each = (m, f) => m.map((row, r) => row.map((v, c) => f(v, r, c)));
  const clamp = (v) => Math.max(0, Math.min(255, v));
  S.absdiff = (a, b) => each(a, (v, r, c) => Math.abs(v - b[r][c]));
  S.minus = (a, b) => clamp(a - b); // a pixel cannot go below 0 or above 255
  S.passes = (v, cut, inv) => (v > cut) !== !!inv; // strictly above the cut-off
  S.threshold = (m, cut, inv) => each(m, (v) => (S.passes(v, cut, inv) ? 255 : 0));
  S.and = (a, b) => each(a, (v, r, c) => v & b[r][c]);
  S.mean = (list) => list.reduce((s, v) => s + v, 0) / list.length;
  /* k × k neighbourhood (k odd); places outside the picture are ignored, which is OpenCV's default for shrink and grow */
  const near = (m, r, c, k) => { const h = k >> 1, out = []; for (let i = r - h; i <= r + h; i++) for (let j = c - h; j <= c + h; j++) if (m[i] && m[i][j] != null) out.push(m[i][j]); return out; };
  S.shrink = (m, k) => each(m, (v, r, c) => Math.min(...near(m, r, c, k)));
  S.grow = (m, k) => each(m, (v, r, c) => Math.max(...near(m, r, c, k)));
  S.open = (m, k) => S.grow(S.shrink(m, k), k);
  S.close = (m, k) => S.shrink(S.grow(m, k), k);
  /* white shapes: lists of {x, y}; pixels touching at a corner belong together, as in findContours */
  S.shapes = (m) => {
    const seen = each(m, () => false), out = [];
    each(m, (v, r, c) => {
      if (!v || seen[r][c]) return;
      const shape = [], todo = [[r, c]]; seen[r][c] = true;
      while (todo.length) {
        const [i, j] = todo.pop(); shape.push({ x: j, y: i });
        for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) if (m[a] && m[a][b] && !seen[a][b]) { seen[a][b] = true; todo.push([a, b]); }
      }
      out.push(shape);
    });
    return out;
  };
  S.edges = (pts) => { const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y); return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) }; };
  S.center = (b) => ({ x: b.x + Math.floor(b.width / 2), y: b.y + Math.floor(b.height / 2) }); // int division
  /* the "keep the biggest" loop: the state after every step */
  S.biggest = (areas, start) => {
    let best = -1, bestArea = start || 0;
    const rows = areas.map((area, i) => { const win = area > bestArea; if (win) { bestArea = area; best = i; } return { i, area, win, best, bestArea }; });
    return { best, bestArea, rows };
  };
  S.distance = (p, q) => Math.hypot(q.x - p.x, q.y - p.y);
  S.speed = (dist, frames, fps) => (dist * fps) / frames;
  /* picture variables: '=' shares the pixels, 'clone' copies them. ops: [op, name, value or other name] */
  S.pictures = (ops) => {
    const mem = {};
    ops.forEach(([op, name, x]) => { if (op === 'new') mem[name] = { v: x }; else if (op === 'share') mem[name] = mem[x]; else if (op === 'clone') mem[name] = { v: mem[x].v }; else mem[name].v = x; });
    return (name) => mem[name].v;
  };
  S.STEPS = [
    ['read the frame', 'video.read'], ['turn it gray', 'cv::cvtColor'], ['blur it', 'cv::blur'], ['find the gap with the background', 'cv::absdiff'],
    ['threshold', 'cv::threshold'], ['remove specks', 'cv::morphologyEx'], ['find the shapes', 'cv::findContours'], ['pick the biggest shape', 'cv::contourArea'],
    ['put a box around it', 'cv::boundingRect'], ['save the center', 'path.push_back']
  ];
  window.MT_SOLVE = S;
})();
