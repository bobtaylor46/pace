/* EXAMLAB // MOTION TRACKING · the WATCH IT players. Each topic's anim() returns frames [{ fig, note }] for the LEARN view.
 * One scene runs through lessons 3 to 5: a dark watch moves on a bright desk, next to a dark wire. */
(function () {
  'use strict';
  const S = window.MT_SOLVE, px = window.MT_PX, { arr, table } = window.EK;
  const pack = window.EXAM_PACKS.find((p) => p.id === 'mt');
  const anim = (id, f) => { pack.topics.find((t) => t.id === id).anim = f; };
  const inBox = (r, c, b) => r >= b[0] && r < b[0] + b[2] && c >= b[1] && c < b[1] + b[3];
  const OLD = [1, 1, 3, 3], NEW = [3, 5, 3, 3], WIRE = 10;
  const scene = (watch, k) => Array.from({ length: 7 }, (_, r) => Array.from({ length: 12 }, (_, c) => (watch && inBox(r, c, watch) ? 30 : c === WIRE ? 42 : 200) + ((r * 5 + c * 3 + k) % 5) - 2));
  const before = scene(OLD, 0), after = scene(NEW, 2), gap = S.absdiff(before, after), changed = S.threshold(gap, 80), dark = S.threshold(after, 115, true), now = S.and(changed, dark);
  const sm = (m, label, st) => px(m, { num: false, heads: false, label, st });
  const mark = (...bs) => (r, c) => (bs.some((b) => inBox(r, c, b)) ? 'mark' : '');

  const tiny = [[200, 205, 198, 201], [202, 30, 28, 199], [200, 31, 33, 203]];
  anim('pixel', () => [
    { fig: px(tiny), note: 'A tiny picture, 4 pixels wide and 3 tall. We want <b>row 2, column 1</b>.' },
    { fig: px(tiny, { st: (r) => (r === 2 ? 'mark' : '') }), note: 'Row first. Count down from 0: row 0, row 1, <b>row 2</b>.' },
    { fig: px(tiny, { st: (r, c) => (r === 2 && c === 1 ? 'cur' : r === 2 ? 'mark' : '') }), note: 'Then across: column 0, <b>column 1</b>. The number is <b>31</b>.' },
    { fig: px(tiny, { st: (r, c) => (tiny[r][c] < 60 ? 'cur' : '') }), note: '31 is low, so it is dark. It belongs to the object, with (1, 1), (1, 2) and (2, 2).' }
  ]);
  anim('gap', () => [
    { fig: sm(before, 'before') + sm(after, 'after'), note: 'A dark watch moves down and to the right. The dark wire on the right stays.' },
    { fig: px(before.slice(1, 4).map((r) => r.slice(0, 5)), { label: 'before · one corner' }) + px(after.slice(1, 4).map((r) => r.slice(0, 5)), { label: 'after · same corner' }), note: 'Zoom in on the watch’s old place. Compare each pixel with its partner: about 30 became about 200.' },
    { fig: px(gap.slice(1, 4).map((r) => r.slice(0, 5)), { label: 'gap · same corner' }), note: 'The gap is about 170 where the watch was, and only 0 to 4 on the desk. That small part is camera noise.' },
    { fig: sm(gap, 'gap', mark(OLD, NEW)), note: 'The whole gap picture. The watch shows up <b>twice</b>: its old place and its new place. The wire is gone, because it did not change.' }
  ]);
  anim('binary', () => [
    { fig: sm(gap, 'gap'), note: 'The gap picture from lesson 3. Every pixel must now become yes or no.' },
    { fig: sm(S.threshold(gap, 1), 'cut-off 1'), note: 'Cut-off <b>1</b>: far too low. Camera noise passes too, so the desk is full of white dots.' },
    { fig: sm(S.threshold(gap, 80), 'cut-off 80'), note: 'Cut-off <b>80</b>: clean. Only the real change is white.' },
    { fig: sm(S.threshold(gap, 180), 'cut-off 180'), note: 'Cut-off <b>180</b>: too high. No gap here is above 180, so the watch is lost.' }
  ]);
  anim('scene', () => [
    { fig: sm(changed, 'changed'), note: '<b>changed</b>: white at the watch’s old place and its new place.' },
    { fig: sm(changed, 'changed') + sm(dark, 'dark'), note: '<b>dark</b>: white where the after photo is dark. That is the new place, but also the wire.' },
    { fig: sm(changed, 'changed', mark(OLD)) + sm(dark, 'dark', mark(OLD)), note: 'The old place is white in changed but black in dark. 1 AND 0 = <b>0</b>.' },
    { fig: sm(changed, 'changed', mark([0, WIRE, 7, 1])) + sm(dark, 'dark', mark([0, WIRE, 7, 1])), note: 'The wire is black in changed and white in dark. 0 AND 1 = <b>0</b>.' },
    { fig: sm(now, 'now = changed AND dark', mark(NEW)), note: 'Only the new place is white in both. That is where the watch is <b>now</b>.' }
  ]);

  const dots = [[1, 11], [2, 2], [7, 12], [7, 11], [8, 3]];
  const messy = Array.from({ length: 10 }, (_, r) => Array.from({ length: 14 }, (_, c) => (inBox(r, c, [2, 4, 6, 5]) || dots.some(([a, b]) => a === r && b === c) ? 255 : 0)));
  anim('opening', () => [
    { fig: sm(messy, 'now'), note: 'One object and a few specks. Here the grid is 3 x 3, to fit this small picture.' },
    { fig: sm(S.shrink(messy, 3), 'after shrink'), note: '<b>Shrink</b>: every shape loses its edge. The specks are all edge, so they disappear. The object only gets thinner.' },
    { fig: sm(S.open(messy, 3), 'after grow'), note: '<b>Grow</b>: the edge comes back, and the object has its old size. The specks stay gone, because there was nothing left to grow.' },
    { fig: sm(messy, 'now') + sm(S.open(messy, 3), 'clean'), note: 'Before and after. Any white part that the full grid cannot fit inside is removed.' }
  ]);
  const patch = [[100, 100, 100], [100, 190, 100], [100, 100, 100]];
  anim('blur', () => [
    { fig: px(patch, { heads: false, st: (r, c) => (r === 1 && c === 1 ? 'cur' : '') }), note: 'One strange pixel: 190 among 100s. The other photo has 100 here, so the gap is 90. With a cut-off of 50, that is a false white dot.' },
    { fig: px(patch, { heads: false, st: () => 'mark' }), note: 'Add all nine: 8 × 100 + 190 = 990. Divide by 9: <b>110</b>.' },
    { fig: px([[110]], { heads: false, label: 'middle pixel after blur', st: () => 'cur' }), note: 'Now the gap is only 110 − 100 = <b>10</b>. It does not pass 50, and the false dot is gone.' }
  ]);

  const AREAS = [40, 7994, 310], run = S.biggest(AREAS);
  anim('biggest', () => [
    { fig: arr(AREAS, { idx: true, label: 'areas' }) + table(['best', 'bestArea'], [[-1, 0]]), note: 'Three shapes. Before the loop, best = -1 means “nothing found yet”.' }
  ].concat(run.rows.map((x) => ({
    fig: arr(AREAS, { idx: true, label: 'areas', st: { [x.i]: 'cur' } }) + table(['best', 'bestArea'], [[x.best, x.bestArea]]),
    note: `i = ${x.i}: is ${x.area} bigger than ${x.i ? run.rows[x.i - 1].bestArea : 0}? ${x.win ? `Yes. Now best = <b>${x.best}</b> and bestArea = <b>${x.bestArea}</b>.` : `No, so nothing changes. The answer is shape <b>${x.best}</b>.`}`
  }))));

  const shape = Array.from({ length: 8 }, (_, r) => Array.from({ length: 12 }, (_, c) => ((r === 1 && c >= 5 && c <= 6) || (r === 2 && c >= 4 && c <= 8) || (r >= 3 && r <= 4 && c >= 3 && c <= 8) || (r === 5 && c >= 4 && c <= 7) ? 255 : 0)));
  const e = S.edges(S.shapes(shape)[0]), B = { x: e.left, y: e.top, width: e.right - e.left + 1, height: e.bottom - e.top + 1 }, K = S.center(B), pic = (st) => px(shape, { num: false, label: 'clean', st });
  anim('box', () => [
    { fig: pic(), note: 'One white shape. The numbers on the sides are the columns (x) and the rows (y).' },
    { fig: pic((r, c) => (c === e.left || c === e.right ? 'mark' : '')), note: `Smallest x with white: <b>${e.left}</b>. Biggest: <b>${e.right}</b>. Those are left and right.` },
    { fig: pic((r, c) => (r === e.top || r === e.bottom ? 'mark' : '')), note: `Smallest y with white: <b>${e.top}</b>. Biggest: <b>${e.bottom}</b>. Those are top and bottom.` },
    { fig: pic((r, c) => (inBox(r, c, [B.y, B.x, B.height, B.width]) ? (r === K.y && c === K.x ? 'cur' : 'mark') : '')), note: `The box: x = ${B.x}, y = ${B.y}, width = ${B.width}, height = ${B.height}. Both end pixels count, so the width is ${e.right} − ${e.left} + 1. The center is <b>(${K.x}, ${K.y})</b>.` }
  ]);

  anim('clone', () => [
    { fig: arr([50], { label: 'a' }), note: 'a is a picture with one pixel: 50.' },
    { fig: arr([50], { label: 'a and b' }), note: '<b>b = a</b>. No new picture is made. The same pixel now has two names.' },
    { fig: arr([200], { label: 'a and b', st: { 0: 'cur' } }), note: 'Set a to 200. b is the same picture, so b is <b>200</b> too.' },
    { fig: `<div class="ek-stack">${arr([50], { label: 'a' })}${arr([50], { label: 'b', st: { 0: 'new' } })}</div>`, note: 'Start again, this time with <b>b = a.clone()</b>. Now there are two pictures.' },
    { fig: `<div class="ek-stack">${arr([200], { label: 'a', st: { 0: 'cur' } })}${arr([50], { label: 'b' })}</div>`, note: 'Set a to 200. b keeps its own pixel: <b>50</b>. That is how background stays an empty desk.' }
  ]);
  const empty = scene(null, 0), SPOTS = [[0, 1, 3, 3], [2, 3, 3, 3], [4, 6, 3, 3]];
  anim('background', () => [{ fig: sm(empty, 'background = first frame'), note: 'The first frame is the empty desk, with the wire. Save a real copy of it.' }].concat(SPOTS.map((w, i) => ({
    fig: sm(empty, 'background') + sm(scene(w, i + 1), `frame ${i + 1}`) + sm(S.threshold(S.absdiff(empty, scene(w, i + 1)), 80), 'changed', mark(w)),
    note: ['The watch comes in. Only its place differs from the empty desk: <b>one</b> shape.', 'It moves. Its old place looks like the empty desk again, so it does not show up.', 'Still one shape, and the wire never appears. No dark check needed.'][i]
  }))));

  const PTS = [[50, 150], [95, 120], [145, 100], [200, 105], [250, 75], [300, 50]];
  const track = (n) => `<svg class="ek-svg mt-track" viewBox="0 0 360 200" role="img" aria-label="The object and its path after ${n} frames">${PTS.slice(1, n).map((p, i) => `<line x1="${PTS[i][0]}" y1="${PTS[i][1]}" x2="${p[0]}" y2="${p[1]}"/>`).join('')}<rect x="${PTS[n - 1][0] - 20}" y="${PTS[n - 1][1] - 24}" width="40" height="48"/>${PTS.slice(0, n).map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="4"/>`).join('')}</svg>`;
  anim('path', () => PTS.map((p, i) => ({
    fig: track(i + 1) + arr(PTS.slice(0, i + 1).map((q) => `${q[0]},${q[1]}`), { label: 'path', idx: true, st: { [i]: 'new' } }),
    note: i === 0 ? 'Frame 0: box the object, work out its center, push it into path.' : i < PTS.length - 1 ? `Frame ${i}: the new center (${p[0]}, ${p[1]}) goes at the end. ${i + 1} points, ${i} line${i > 1 ? 's' : ''}.` : `${i + 1} points, <b>${i}</b> lines. That line is the object’s path.`
  })));
})();
