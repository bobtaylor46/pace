/* BODYPACE // DEMOS: a looping side-view figure for every exercise in the lab (ladders, accessories, benchmarks).
 * A pose = hip position, torso angle, and where each hand and foot should be; elbows and knees are solved by
 * two-bone IK, bending toward the side named in the pose (u, d, l, r). Frames between poses interpolate the
 * hip, torso and hand/foot targets, then re-solve the joints, so limbs keep their length.
 * Coordinates: SVG units, x to the right, y down, floor at y = 180; the figure faces right unless noted.
 * Angles in degrees: 0 = right, 90 = down, -90 = up.
 * Public: window.BodyDemos = { has(name), open(name, cue), keyOf(name), all() }.
 */
(function () {
  'use strict';
  const F = 180;                                   // floor
  const L = { torso: 52, ua: 30, fa: 28, th: 42, sh: 40, head: 9, neck: 4, foot: 9 };
  const ARM = L.ua + L.fa, LEG = L.th + L.sh, BODY = LEG + L.torso;
  const rad = (d) => (d * Math.PI) / 180;
  const dir = (d) => [Math.cos(rad(d)), Math.sin(rad(d))];
  const at = (p, d, len) => [p[0] + dir(d)[0] * len, p[1] + dir(d)[1] * len];
  const ang = (a, b) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const BEND = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };

  /* Two-bone IK: joint between root and target, on the side the bend hint points to. */
  function ik(root, target, a, b, bend) {
    const base = ang(root, target);
    if (dist(root, target) >= (a + b) * 0.92) return [at(root, base, a), at(root, base, a + b)];   // near full reach: straight
    const d = dist(root, target);
    if (d < Math.abs(a - b) + 0.01) return [at(root, base, a), at(root, base, a + b)];
    const c = Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d)))) * (180 / Math.PI);
    const j1 = at(root, base + c, a), j2 = at(root, base - c, a);
    const h = BEND[bend] || BEND.d;
    const pick = (j1[0] - root[0]) * h[0] + (j1[1] - root[1]) * h[1] >= (j2[0] - root[0]) * h[0] + (j2[1] - root[1]) * h[1] ? j1 : j2;
    return [pick, target];
  }

  /* Pose helpers */
  // Straight body (feet or knees as the pivot) rising to a shoulder height sy; L = pivot-to-hip length.
  function line(px, py, sy, legLen = LEG) {
    const total = legLen + L.torso;
    const a = (Math.asin(Math.max(-1, Math.min(1, (sy - py) / total))) * 180) / Math.PI;
    const hip = at([px, py], a, legLen);
    return { hip, torso: a, S: at(hip, a, L.torso) };
  }
  // Straight body leaning from a pivot at a given angle.
  function lean(px, py, a, legLen = LEG) {
    const hip = at([px, py], a, legLen);
    return { hip, torso: a, S: at(hip, a, L.torso) };
  }
  const P = (body, arms, legs, extra) => Object.assign({ hip: body.hip, torso: body.torso, arms, legs }, extra || {});
  const pt = (x, y, bend) => [x, y, bend];

  /* ══ Exercises. seq: [pose, hold seconds, move-to-next seconds]; the sequence loops. ══ */
  const EX = {};
  const def = (keys, ex) => keys.split(' ').forEach((k) => { EX[k] = ex; });

  // ── PUSH ──
  (function () {
    const top = line(62, 178, 124), bot = line(62, 178, 166);
    const feet = [pt(62, 178, 'd'), pt(58, 178, 'd')];
    const pushup = (hx) => [[P(top, [pt(hx, F, 'u'), pt(hx - 4, F, 'u')], feet), 0.4, 1.1], [P(bot, [pt(hx, F, 'u'), pt(hx - 4, F, 'u')], feet), 0.25, 0.9]];
    def('pushups', { seq: pushup(188) });
    def('diamondpushups', { seq: pushup(172), note: 'Hands together under the chest.' });

    const ktop = line(110, 176, 124, L.th), kbot = line(110, 176, 166, L.th);
    const kfeet = [pt(70, 177, 'd'), pt(66, 177, 'd')];
    def('kneepushups', { seq: [[P(ktop, [pt(192, F, 'u'), pt(188, F, 'u')], kfeet), 0.4, 1.0], [P(kbot, [pt(192, F, 'u'), pt(188, F, 'u')], kfeet), 0.25, 0.9]] });

    const wtop = lean(150, 178, -66), wbot = lean(150, 178, -52);
    const wh = [pt(262, 58, 'd'), pt(262, 62, 'd')], wf = [pt(150, 178, 'd'), pt(146, 178, 'd')];
    def('wallpushups', { props: [['wall', 266]], seq: [[P(wtop, wh, wf), 0.4, 1.0], [P(wbot, wh, wf), 0.25, 0.9]] });

    const itop = lean(70, 178, -43.4), ibot = lean(70, 178, -33);
    const ih = [pt(180, 140, 'l'), pt(176, 140, 'l')], ifeet = [pt(70, 178, 'd'), pt(66, 178, 'd')];
    def('inclinepushups', { props: [['box', 165, 70, 40]], seq: [[P(itop, ih, ifeet), 0.4, 1.0], [P(ibot, ih, ifeet), 0.25, 0.9]] });

    const dtop = line(62, 133, 124), dbot = line(62, 133, 166);
    const dfeet = [pt(62, 133, 'd'), pt(58, 133, 'd')];
    def('declinepushups', { props: [['box', 30, 50, 45]], seq: [[P(dtop, [pt(196, F, 'u'), pt(192, F, 'u')], dfeet), 0.4, 1.0], [P(dbot, [pt(196, F, 'u'), pt(192, F, 'u')], dfeet), 0.25, 0.9]] });

    const ptop = line(62, 178, 128), pbot = line(62, 178, 166);
    def('pseudoplanchepushups', { seq: [[P(ptop, [pt(161, F, 'l'), pt(157, F, 'l')], feet), 0.4, 1.1], [P(pbot, [pt(161, F, 'u'), pt(157, F, 'u')], feet), 0.25, 0.9]] });

    def('archerpushups', { seq: [[P(top, [pt(188, F, 'u'), pt(244, F, 'd')], feet), 0.4, 1.1], [P(line(62, 178, 164), [pt(188, F, 'u'), pt(244, F, 'd')], feet), 0.25, 0.9]], note: 'One arm bends, the other stays straight out to the side.' });

    const pike = (hip, a) => ({ hip, torso: a });
    const pf = [pt(80, 178, 'r'), pt(76, 178, 'r')];
    def('pikepushups', { seq: [[P(pike([126, 108], 35), [pt(190, F, 'l'), pt(186, F, 'l')], pf), 0.4, 1.1], [P(pike([130, 110], 58), [pt(190, F, 'l'), pt(186, F, 'l')], pf), 0.25, 0.9]] });

    const dipHands = [pt(98, 130, 'l'), pt(94, 130, 'l')], dipFeet = [pt(152, 178, 'u'), pt(148, 178, 'u')];
    def('chairdips', { props: [['box', 30, 70, 50]], seq: [[P({ hip: [101, 126], torso: -95 }, dipHands, dipFeet), 0.4, 1.0], [P({ hip: [101, 156], torso: -95 }, dipHands, dipFeet), 0.25, 0.9]] });

    def('plankshouldertaps', { seq: [[P(top, [pt(188, F, 'u'), pt(184, F, 'u')], [pt(62, 178, 'd'), pt(48, 178, 'd')]), 0.3, 0.45], [P(top, [pt(top.S[0] - 6, top.S[1] + 6, 'u'), pt(184, F, 'u')], [pt(62, 178, 'd'), pt(48, 178, 'd')]), 0.2, 0.45]], note: 'Feet wide, hips stay still. Alternate hands.' });
  })();

  // ── PULL ──
  (function () {
    const flat = { hip: [118, 174], torso: -2 };
    const lift = { hip: [118, 172], torso: -12 };
    const fS = at(flat.hip, flat.torso, L.torso), lS = at(lift.hip, lift.torso, L.torso);
    const sup = [[P(flat, [pt(fS[0] + 56, 176, 'u'), pt(fS[0] + 52, 176, 'u')], [pt(36, 177, 'd'), pt(34, 177, 'd')], { feetAng: 90 }), 0.5, 0.8],
      [P(lift, [pt(lS[0] + 52, lS[1] - 20, 'u'), pt(lS[0] + 48, lS[1] - 20, 'u')], [pt(38, 160, 'd'), pt(36, 160, 'd')], { feetAng: 90 }), 2.2, 0.8]];
    def('supermanhold superman', { seq: sup });

    def('proneytwraises', {
      seq: [[P(lift, [pt(lS[0] + 50, lS[1] - 22, 'u'), pt(lS[0] + 46, lS[1] - 22, 'u')], [pt(36, 177, 'd'), pt(34, 177, 'd')], { feetAng: 90, label: 'Y' }), 0.5, 0.6],
        [P(lift, [pt(lS[0] + 6, lS[1] - 26, 'u'), pt(lS[0] + 2, lS[1] - 26, 'u')], [pt(36, 177, 'd'), pt(34, 177, 'd')], { feetAng: 90, label: 'T' }), 0.5, 0.6],
        [P(lift, [pt(lS[0] + 4, lS[1] - 12, 'u'), pt(lS[0], lS[1] - 12, 'u')], [pt(36, 177, 'd'), pt(34, 177, 'd')], { feetAng: 90, label: 'W' }), 0.5, 0.6]],
      note: 'Arms to a Y (forward), a T (out to the sides), then a W (elbows pulled down).'
    });

    def('reversesnowangels', {
      seq: [[P(lift, [pt(lift.hip[0] + 8, lift.hip[1] - 10, 'u'), pt(lift.hip[0] + 4, lift.hip[1] - 10, 'u')], [pt(36, 177, 'd'), pt(34, 177, 'd')], { feetAng: 90 }), 0.3, 1.1],
        [P(lift, [pt(lS[0] + 52, lS[1] - 14, 'u'), pt(lS[0] + 48, lS[1] - 14, 'u')], [pt(36, 177, 'd'), pt(34, 177, 'd')], { feetAng: 90 }), 0.3, 1.1]]
    });

    const door = [['door', 240]];
    const dh = [pt(236, 60, 'd'), pt(236, 64, 'd')], df = [pt(205, 178, 'd'), pt(201, 178, 'd')];
    def('doorframerows', { props: door, seq: [[P(lean(205, 178, -100), dh, df), 0.3, 0.9], [P(lean(205, 178, -93), dh, df), 0.3, 1.0]] });

    const table = [['table', 140, 150, 70]];
    const th = [pt(150, 112, 'd'), pt(146, 112, 'd')];
    const tf = [pt(22, 178, 'u'), pt(18, 178, 'u')];
    const trow = [[P(line(22, 178, 166), th, tf, { feetAng: -90 }), 0.3, 0.9], [P(line(22, 178, 128), th, tf, { feetAng: -90 }), 0.3, 1.0]];
    def('tablerows', { props: table, seq: trow });
    def('bentkneetablerows', { props: table, seq: [[P({ hip: [104, 168], torso: -3 }, th, [pt(62, 178, 'u'), pt(58, 178, 'u')]), 0.3, 0.9], [P({ hip: [98, 148], torso: -24 }, th, [pt(62, 178, 'u'), pt(58, 178, 'u')]), 0.3, 1.0]] });
    const ff = [pt(22, 133, 'u'), pt(18, 133, 'u')];
    def('feetuptablerows', { props: table.concat([['box', 0, 45, 45]]), seq: [[P(line(22, 133, 166), th, ff, { feetAng: -90 }), 0.3, 0.9], [P(line(22, 133, 126), th, ff, { feetAng: -90 }), 0.3, 1.0]] });
    const b1 = line(22, 178, 166), b2 = line(22, 178, 130);
    def('onearmtablerows', { props: table, seq: [[P(b1, [pt(150, 112, 'd'), pt(b1.S[0] - 30, b1.S[1] - 4, 'u')], tf, { feetAng: -90 }), 0.3, 0.9], [P(b2, [pt(150, 112, 'd'), pt(b2.S[0] - 30, b2.S[1] - 4, 'u')], tf, { feetAng: -90 }), 0.3, 1.0]], note: 'One hand on the edge, the other on your chest. No twisting.' });
  })();

  // ── LEGS ──
  (function () {
    const stand = (x, t = -90) => ({ hip: [x, F - 80], torso: t });
    const hang = (b) => { const S = at(b.hip, b.torso, L.torso); return [pt(S[0] + 4, S[1] + 56, 'r'), pt(S[0], S[1] + 56, 'r')]; };
    const fwd = (b, dy = 4) => { const S = at(b.hip, b.torso, L.torso); return [pt(S[0] + 56, S[1] + dy, 'd'), pt(S[0] + 52, S[1] + dy, 'd')]; };
    const feet = [pt(150, 178, 'r'), pt(146, 178, 'r')];

    const sq = { hip: [124, 150], torso: -62 };
    def('squats squat', { seq: [[P(stand(150), hang(stand(150)), feet), 0.35, 1.0], [P(sq, fwd(sq), feet), 0.2, 0.9]] });

    const lu = { hip: [126, 132], torso: -88 };
    def('reverselunges', { seq: [[P(stand(150), hang(stand(150)), feet), 0.35, 1.0], [P(lu, hang(lu), [pt(162, 178, 'r'), pt(74, 178, 'd')]), 0.25, 0.9]], note: 'Step back, back knee near the floor. Per leg.' });

    const bss = { hip: [130, 138], torso: -86 };
    const bfeet = [pt(162, 178, 'r'), pt(58, 133, 'd')];
    def('bulgariansplitsquats', { props: [['box', 28, 50, 45]], seq: [[P({ hip: [140, 102], torso: -88 }, hang({ hip: [140, 102], torso: -88 }), bfeet), 0.35, 1.0], [P(bss, hang(bss), bfeet), 0.25, 0.9]] });

    const pa = { hip: [150, 98], torso: -88 }, pb = { hip: [134, 158], torso: -55 };
    def('pistolsquats pistol', { seq: [[P(pa, fwd(pa, 20), [pt(150, 178, 'r'), pt(176, 166, 'd')]), 0.35, 1.3], [P(pb, fwd(pb), [pt(150, 178, 'r'), pt(226, 150, 'd')]), 0.25, 1.1]], note: 'Other leg straight out in front. Per leg.' });
    def('assistedpistolsquats', { props: [['door', 236]], seq: [[P(pa, [pt(230, 100, 'd'), pt(226, 104, 'd')], [pt(150, 178, 'r'), pt(176, 166, 'd')]), 0.35, 1.3], [P(pb, [pt(230, 128, 'd'), pt(226, 132, 'd')], [pt(150, 178, 'r'), pt(222, 152, 'd')]), 0.25, 1.1]], note: 'Hold the door frame lightly. Per leg.' });
    const bp = { hip: [118, 126], torso: -70 };
    def('boxpistolsquats', { props: [['box', 64, 60, 52]], seq: [[P(pa, fwd(pa, 20), [pt(150, 178, 'r'), pt(176, 166, 'd')]), 0.35, 1.3], [P(bp, fwd(bp), [pt(150, 178, 'r'), pt(218, 130, 'd')]), 0.3, 1.1]], note: 'Sit down to the box on one leg, stand back up.' });

    const sh = { hip: [138, 136], torso: -70 };
    def('shrimpsquats', { seq: [[P(pa, [pt(pa.hip[0] + 40, pa.hip[1] - 30, 'd'), pt(pa.hip[0] - 22, pa.hip[1] + 10, 'r')], [pt(150, 178, 'r'), pt(pa.hip[0] - 22, pa.hip[1] + 14, 'd')]), 0.35, 1.2],
      [P(sh, [pt(sh.hip[0] + 56, sh.hip[1] - 26, 'd'), pt(sh.hip[0] - 30, sh.hip[1] + 26, 'r')], [pt(160, 178, 'r'), pt(sh.hip[0] - 30, sh.hip[1] + 30, 'd')]), 0.25, 1.0]], note: 'Hold the back foot; the back knee touches the floor. Per leg.' });

    const gb0 = { hip: [122, 174], torso: 180 }, gb1 = { hip: [124, 140], torso: 147 };
    const gbf = [pt(176, 178, 'u'), pt(172, 178, 'u')];
    def('glutebridges', { seq: [[P(gb0, [pt(124, 177, 'u'), pt(124, 177, 'u')], gbf), 0.3, 0.8], [P(gb1, [pt(136, 177, 'u'), pt(136, 177, 'u')], gbf), 0.9, 0.8]] });

    def('wallsit', { props: [['wall', 58]], seq: [[P({ hip: [78, 98], torso: -90 }, [pt(84, 152, 'r'), pt(80, 152, 'r')], [pt(98, 178, 'r'), pt(94, 178, 'r')]), 0.4, 1.0], [P({ hip: [78, 138], torso: -90 }, [pt(118, 132, 'd'), pt(114, 132, 'd')], [pt(120, 178, 'r'), pt(116, 178, 'r')]), 2.4, 1.0]] });

    const step = [['box', 110, 90, 16]];
    def('calfraises', { props: step, seq: [[P({ hip: [150, F - 16 - 80], torso: -90 }, hang({ hip: [150, F - 96], torso: -90 }), [pt(150, 162, 'r'), pt(146, 162, 'r')], { feetAng: 20 }), 0.3, 0.8],
      [P({ hip: [150, F - 16 - 92], torso: -90 }, hang({ hip: [150, F - 108], torso: -90 }), [pt(150, 150, 'r'), pt(146, 150, 'r')], { feetAng: 55 }), 0.6, 1.0]] });
  })();

  // ── CORE ──
  (function () {
    const flatBack = { hip: [120, 174], torso: 180 };
    const sFlat = at(flatBack.hip, 180, L.torso);
    const pl0 = line(62, 178, 172), pl1 = line(62, 178, 150);
    const fore = (b) => { const S = at(b.hip, b.torso, L.torso); return [pt(S[0] + 26, 178, 'd'), pt(S[0] + 22, 178, 'd')]; };
    const pfeet = [pt(62, 178, 'd'), pt(58, 178, 'd')];
    def('plank', { seq: [[P(pl0, fore(pl0), pfeet), 0.4, 0.9], [P(pl1, fore(pl1), pfeet), 2.4, 0.9]] });

    const sp0 = line(62, 178, 172), sp1 = line(62, 178, 150);
    const spArms = (b) => { const S = at(b.hip, b.torso, L.torso); return [pt(S[0] + 26, 178, 'd'), pt(S[0], S[1] - 58, 'r')]; };
    def('sideplank', { seq: [[P(sp0, spArms(sp0), [pt(62, 178, 'd'), pt(66, 172, 'd')]), 0.4, 0.9], [P(sp1, spArms(sp1), [pt(62, 178, 'd'), pt(66, 172, 'd')]), 2.4, 0.9]], note: 'Seen from the front: one forearm down, hips up, body in one line. Per side.' });

    const lieArms = [pt(124, 177, 'u'), pt(124, 177, 'u')];
    const flatLegs = [pt(201, 176, 'u'), pt(199, 176, 'u')];
    const tuck = { hip: [120, 174], torso: 200 };
    const tS = at(tuck.hip, tuck.torso, L.torso);
    def('tuckhollowhold', { seq: [[P(flatBack, lieArms, flatLegs, { feetAng: -90 }), 0.4, 0.9], [P(tuck, [pt(tS[0] + 52, tS[1] + 6, 'u'), pt(tS[0] + 48, tS[1] + 6, 'u')], [pt(176, 150, 'u'), pt(172, 150, 'u')], { feetAng: -40 }), 2.4, 0.9]] });

    def('lyinglegraises', { seq: [[P(flatBack, lieArms, [pt(201, 176, 'u'), pt(199, 176, 'u')], { feetAng: -90 }), 0.3, 1.2], [P(flatBack, lieArms, [pt(122, 90, 'r'), pt(118, 90, 'r')], { feetAng: 0 }), 0.3, 1.4]] });

    const hol = { hip: [120, 172], torso: 196 };
    const hS = at(hol.hip, hol.torso, L.torso);
    const holArms = [pt(hS[0] - 54, hS[1] - 18, 'u'), pt(hS[0] - 54, hS[1] - 18, 'u')];
    const holLegs = [pt(198, 158, 'd'), pt(194, 158, 'd')];
    def('hollowhold hollow', { seq: [[P(flatBack, [pt(sFlat[0] - 56, 176, 'u'), pt(sFlat[0] - 56, 176, 'u')], flatLegs, { feetAng: -90 }), 0.4, 0.9], [P(hol, holArms, holLegs, { feetAng: -60 }), 2.4, 0.9]] });

    const vup = { hip: [120, 174], torso: -125 };
    const vS = at(vup.hip, vup.torso, L.torso), vF = at(vup.hip, -55, LEG);
    def('vups', { seq: [[P(hol, holArms, holLegs, { feetAng: -60 }), 0.3, 0.9], [P(vup, [pt(vF[0] - 4, vF[1] + 2, 'u'), pt(vF[0] - 8, vF[1] + 2, 'u')], [pt(vF[0], vF[1], 'u'), pt(vF[0] - 4, vF[1], 'u')], { feetAng: -30 }), 0.25, 0.9]] });

    const sit = { hip: [120, 174], torso: -90 };
    const lift = { hip: [120, 170], torso: -90 };
    const sitHands = [pt(126, 178, 'l'), pt(122, 178, 'l')];
    def('tucklsit', { seq: [[P(sit, sitHands, [pt(200, 178, 'd'), pt(196, 178, 'd')]), 0.4, 0.8], [P(lift, sitHands, [pt(150, 166, 'u'), pt(146, 166, 'u')], { feetAng: 0 }), 2.2, 0.8]] });
    def('lsit', { seq: [[P(sit, sitHands, [pt(200, 178, 'd'), pt(196, 178, 'd')]), 0.4, 0.8], [P(lift, sitHands, [pt(202, 168, 'd'), pt(198, 168, 'd')], { feetAng: -60 }), 2.2, 0.8]] });

    const dbA = { hip: [120, 174], torso: 180 };
    const dS = at(dbA.hip, 180, L.torso);
    const up = [pt(dS[0], dS[1] - 58, 'r'), pt(dS[0] + 4, dS[1] - 58, 'r')];
    const table = [pt(160, 134, 'u'), pt(156, 134, 'u')];
    def('deadbug', { seq: [[P(dbA, up, table, { feetAng: 0 }), 0.3, 0.8], [P(dbA, [pt(dS[0] - 56, 174, 'u'), up[1]], [table[0], pt(200, 168, 'd')], { feetAng: 0 }), 0.3, 0.8],
      [P(dbA, up, table, { feetAng: 0 }), 0.3, 0.8], [P(dbA, [up[0], pt(dS[0] - 52, 174, 'u')], [pt(200, 168, 'd'), table[1]], { feetAng: 0 }), 0.3, 0.8]], note: 'Opposite arm and leg reach out; the lower back stays on the floor.' });

    const top = line(62, 178, 124);
    def('mountainclimbers', { seq: [[P(top, [pt(188, F, 'u'), pt(184, F, 'u')], [pt(150, 168, 'd'), pt(58, 178, 'd')]), 0.05, 0.3], [P(top, [pt(188, F, 'u'), pt(184, F, 'u')], [pt(62, 178, 'd'), pt(146, 168, 'd')]), 0.05, 0.3]] });
  })();

  // ── SKILL ──
  (function () {
    const crowA = { hip: [124, 150], torso: -20 }, crowB = { hip: [128, 118], torso: 34 };
    def('crowpose', { seq: [[P(crowA, [pt(176, F, 'l'), pt(172, F, 'l')], [pt(130, 178, 'r'), pt(126, 178, 'r')]), 0.4, 1.2], [P(crowB, [pt(176, F, 'l'), pt(172, F, 'l')], [pt(122, 135, 'r'), pt(118, 135, 'r')], { feetAng: -150 }), 2.2, 1.0]] });

    const wall = [['wall', 52]];
    const wpA = line(56, 176, 124), wpB = { hip: [140, 72], torso: 82 };
    def('wallplankwalkuphold', { props: wall, seq: [[P(wpA, [pt(214, F, 'u'), pt(210, F, 'u')], [pt(56, 176, 'd'), pt(56, 172, 'd')]), 0.4, 1.6], [P(wpB, [pt(150, F, 'r'), pt(146, F, 'r')], [pt(58, 92, 'u'), pt(58, 88, 'u')], { feetAng: 180 }), 2.2, 1.4]] });

    const hs = (x, sway = 0) => ({ hip: [x + sway, 70], torso: 90 - sway * 0.6 });
    const hsLegs = (b, dx = 0) => [pt(b.hip[0] + 2 + dx, b.hip[1] - 82, 'r'), pt(b.hip[0] - 2 + dx, b.hip[1] - 82, 'r')];
    const cw = [['wall', 204]];
    def('chesttowallhandstand', { props: cw, seq: [[P(hs(192), [pt(190, F, 'r'), pt(186, F, 'r')], hsLegs(hs(192), 4)), 2.6, 0.8], [P(hs(191), [pt(190, F, 'r'), pt(186, F, 'r')], hsLegs(hs(191), 5)), 0.6, 0.8]], note: 'Belly to the wall, body straight, push tall through the shoulders.' });
    const sB = at([191, 70], 90, L.torso);
    def('wallshouldertaps', { props: cw, seq: [[P(hs(192), [pt(190, F, 'r'), pt(186, F, 'r')], hsLegs(hs(192), 4)), 0.3, 0.5], [P(hs(191), [pt(sB[0] + 4, sB[1] + 10, 'r'), pt(186, F, 'r')], hsLegs(hs(191), 4)), 0.25, 0.5]] });
    def('freestandinghandstand handstand', { seq: [[P(hs(160, -2), [pt(162, F, 'r'), pt(158, F, 'r')], hsLegs(hs(160, -2))), 0.2, 1.1], [P(hs(160, 2), [pt(162, F, 'r'), pt(158, F, 'r')], hsLegs(hs(160, 2))), 0.2, 1.1]], note: 'Fingers press the floor to stay balanced.' });

    const nw = [['wall', 152]];
    def('handstandpushupnegatives', { props: nw, seq: [[P({ hip: [172, 70], torso: 92 }, [pt(178, F, 'r'), pt(174, F, 'r')], [pt(160, -10, 'r'), pt(158, -8, 'r')]), 0.4, 2.6], [P({ hip: [174, 100], torso: 92 }, [pt(178, F, 'r'), pt(174, F, 'r')], [pt(160, 20, 'r'), pt(158, 22, 'r')]), 0.4, 0.7]], note: 'Lower slowly (3 s), head to the floor, then come down and reset.' });

    const qA = { hip: [120, 136], torso: -6 }, qB = { hip: [132, 136], torso: -4 };
    def('wristwarmup', { seq: [[P(qA, [pt(178, F, 'd'), pt(174, F, 'd')], [pt(80, 178, 'd'), pt(76, 178, 'd')], { feetAng: 90 }), 0.3, 1.0], [P(qB, [pt(178, F, 'd'), pt(174, F, 'd')], [pt(80, 178, 'd'), pt(76, 178, 'd')], { feetAng: 90 }), 0.3, 1.0]], note: 'On all fours, rock forward and back over the hands. Add wrist circles.' });
  })();

  /* ══ Solve a pose into drawable points ══ */
  function solve(p) {
    const hip = p.hip, S = at(hip, p.torso, L.torso);
    const head = at(S, p.torso + (p.headTilt || 0), L.neck + L.head);
    const arms = p.arms.map((a) => ik(S, a, L.ua, L.fa, a[2]));
    const legs = p.legs.map((l) => ik(hip, l, L.th, L.sh, l[2]));
    const feet = legs.map(([k, an]) => at(an, p.feetAng != null ? p.feetAng : ang(k, an) - 90, L.foot));
    return { hip, S, head, arms, legs, feet };
  }
  const lerp = (a, b, t) => a + (b - a) * t;
  const lerpA = (a, b, t) => { let d = ((b - a + 540) % 360) - 180; return a + d * t; };
  function mix(A, B, t) {
    const mp = (x, y) => [lerp(x[0], y[0], t), lerp(x[1], y[1], t), t < 0.5 ? x[2] : y[2]];
    return {
      hip: [lerp(A.hip[0], B.hip[0], t), lerp(A.hip[1], B.hip[1], t)],
      torso: lerpA(A.torso, B.torso, t),
      headTilt: lerp(A.headTilt || 0, B.headTilt || 0, t),
      arms: A.arms.map((a, i) => mp(a, B.arms[i])),
      legs: A.legs.map((l, i) => mp(l, B.legs[i])),
      feetAng: A.feetAng == null && B.feetAng == null ? null : lerpA(A.feetAng == null ? 0 : A.feetAng, B.feetAng == null ? 0 : B.feetAng, t),
      label: t < 0.5 ? A.label : B.label
    };
  }
  const ease = (t) => 0.5 - Math.cos(Math.PI * t) / 2;
  function poseAt(ex, time) {
    const total = ex.seq.reduce((s, [, h, m]) => s + h + m, 0);
    let t = time % total;
    for (let i = 0; i < ex.seq.length; i++) {
      const [p, h, m] = ex.seq[i], next = ex.seq[(i + 1) % ex.seq.length][0];
      if (t < h) return p;
      t -= h;
      if (t < m) return mix(p, next, ease(t / m));
      t -= m;
    }
    return ex.seq[0][0];
  }

  /* ══ Draw ══ */
  const NS = 'http://www.w3.org/2000/svg';
  function propsSvg(props) {
    return (props || []).map(([k, x, w, h]) => {
      if (k === 'wall') return `<rect class="dm-prop" x="${x}" y="-200" width="10" height="${F + 200}"/>`;
      if (k === 'door') return `<rect class="dm-prop" x="${x}" y="-200" width="8" height="${F + 200}"/>`;
      if (k === 'box') return `<rect class="dm-prop" x="${x}" y="${F - h}" width="${w}" height="${h}"/>`;
      if (k === 'table') return `<rect class="dm-prop" x="${x}" y="${F - h}" width="${w}" height="6"/><rect class="dm-prop dm-far" x="${x + 8}" y="${F - h + 6}" width="5" height="${h - 6}"/><rect class="dm-prop" x="${x + w - 12}" y="${F - h + 6}" width="5" height="${h - 6}"/>`;
      return '';
    }).join('');
  }
  function figureSvg(q) {
    const seg = (pts, cls) => `<polyline class="${cls}" points="${pts.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')}"/>`;
    const far = seg([q.S, q.arms[1][0], q.arms[1][1]], 'dm-limb dm-far') + seg([q.hip, q.legs[1][0], q.legs[1][1], q.feet[1]], 'dm-limb dm-far');
    const near = seg([q.hip, q.S], 'dm-limb dm-torso') + seg([q.hip, q.legs[0][0], q.legs[0][1], q.feet[0]], 'dm-limb') + seg([q.S, q.arms[0][0], q.arms[0][1]], 'dm-limb');
    return far + near + `<circle class="dm-head" cx="${q.head[0].toFixed(1)}" cy="${q.head[1].toFixed(1)}" r="${L.head}"/>`;
  }
  const keyOf = (name) => String(name || '').toLowerCase().replace(/[^a-z]/g, '');
  const has = (name) => !!EX[keyOf(name)];

  // Frame each exercise around its own figure and props (lying moves would look tiny in a standing-height frame).
  function viewBox(ex) {
    if (ex.vb) return ex.vb;
    const xs = [], ys = [F];
    const add = (p, r = 0) => { xs.push(p[0] - r, p[0] + r); ys.push(p[1] - r, p[1] + r); };
    const total = ex.seq.reduce((s, [, h, m]) => s + h + m, 0);
    for (let t = 0; t < total; t += total / 40) {
      const q = solve(poseAt(ex, t));
      [q.hip, q.S].forEach((p) => add(p, 5)); add(q.head, L.head + 2);
      q.arms.concat(q.legs).forEach(([j, e]) => { add(j, 5); add(e, 5); }); q.feet.forEach((p) => add(p, 4));
    }
    (ex.props || []).forEach(([k, x, w, h]) => {
      if (k === 'wall' || k === 'door') { xs.push(x, x + 10); }
      else { xs.push(x, x + w); ys.push(F - h); }
    });
    let x0 = Math.min(...xs) - 14, x1 = Math.max(...xs) + 14, y0 = Math.min(...ys) - 14, y1 = F + 10;
    const want = 16 / 10, w = x1 - x0, h = y1 - y0;
    if (w / h < want) { const nw = h * want; x0 -= (nw - w) / 2; x1 = x0 + nw; } else { const nh = w / want; y0 = y1 - nh; }
    ex.vb = [x0, y0, x1 - x0, y1 - y0].map((v) => v.toFixed(1)).join(' ');
    return ex.vb;
  }

  // Static frame (for tests / thumbnails) or a live, looping SVG.
  function svgAt(name, time) {
    const ex = EX[keyOf(name)];
    if (!ex) return '';
    const p = poseAt(ex, time);
    const vb = viewBox(ex), [vx, vy, vw] = vb.split(' ').map(Number);
    return `<svg class="dm-svg" viewBox="${vb}" role="img" aria-label="${name} demo"><line class="dm-floor" x1="${vx}" y1="${F}" x2="${vx + vw}" y2="${F}"/>${propsSvg(ex.props)}<g class="dm-fig">${figureSvg(solve(p))}</g>${p.label ? `<text class="dm-label" x="${vx + vw - 8}" y="${vy + 20}" text-anchor="end">${p.label}</text>` : ''}</svg>`;
  }
  function play(host, name) {
    const ex = EX[keyOf(name)];
    if (!ex) return () => {};
    const t0 = performance.now();
    let raf = 0;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const frame = (now) => { host.innerHTML = svgAt(name, reduce ? ex.seq[1 % ex.seq.length][1] / 2 + ex.seq[0][1] + ex.seq[0][2] : (now - t0) / 1000); if (!reduce) raf = requestAnimationFrame(frame); };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }

  /* ══ Viewer: a modal with the loop, the name and the cue ══ */
  let stop = null, lastFocus = null;
  function close() {
    const m = document.getElementById('demo-modal');
    if (!m) return;
    if (stop) stop();
    stop = null; m.remove();
    document.removeEventListener('keydown', onKey);
    if (lastFocus) lastFocus.focus();
  }
  function onKey(e) { if (e.key === 'Escape') { e.preventDefault(); close(); } }
  function open(name, cue) {
    close();
    const ex = EX[keyOf(name)];
    if (!ex) return;
    lastFocus = document.activeElement;
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const m = document.createElement('div');
    m.id = 'demo-modal';
    m.className = 'demo-modal';
    m.innerHTML = `<div class="demo-card" role="dialog" aria-modal="true" aria-label="${esc(name)} demo">
      <div class="demo-head"><span class="module-tag">DEMO // SIDE VIEW</span><button type="button" class="btn btn-ghost btn-sm" data-demo-close>CLOSE <span class="dim">ESC</span></button></div>
      <h3>${esc(name)}</h3>
      <div class="demo-stage"></div>
      ${cue ? `<p>${esc(cue)}</p>` : ''}${ex.note ? `<p class="dim">${esc(ex.note)}</p>` : ''}
    </div>`;
    m.addEventListener('click', (e) => { if (e.target === m || e.target.closest('[data-demo-close]')) close(); });
    document.body.appendChild(m);
    stop = play(m.querySelector('.demo-stage'), name);
    document.addEventListener('keydown', onKey);
    m.querySelector('[data-demo-close]').focus();
  }

  // Start time of each key pose in the loop (for checking every pose on one sheet).
  const keyTimes = (name) => { const ex = EX[keyOf(name)]; let t = 0; return ex ? ex.seq.map(([, h, m]) => { const s = t + 0.01; t += h + m; return s; }) : []; };
  window.BodyDemos = { has, open, keyOf, svgAt, keyTimes, all: () => Object.keys(EX) };
})();
