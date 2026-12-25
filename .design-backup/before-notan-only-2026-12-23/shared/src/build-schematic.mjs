// Builds shared/pace-schematic.css from shared/src/pace-schematic.tpl.css. Run from anywhere:  node shared/src/build-schematic.mjs
// Builds the stylesheet from the template: inline SVG pieces (dot field, registration crosses,
// year dial) in a light-ink and a dark-ink version, and @T expanded to the selector for both themes.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const here = (f) => fileURLToPath(new URL(f, import.meta.url));
const SRC = process.argv[2] || here('./pace-schematic.tpl.css'), OUT = process.argv[3] || here('../pace-schematic.css');
const enc = (svg) => 'url("data:image/svg+xml,' + svg.replace(/\s+/g, ' ').replace(/"/g, "'").replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E') + '")';
const MONO = "Cascadia Mono, Consolas, monospace";

const dots = (ink, o) => enc(`<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22"><circle cx="11" cy="11" r=".9" fill="${ink}" fill-opacity="${o}"/></svg>`);
const cross = (ink, o) => enc(`<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><path d="M110 104v12M104 110h12" stroke="${ink}" stroke-opacity="${o}" stroke-width="1"/></svg>`);

function dial(ink) {
  const C = 500, P = (r, a) => [C + r * Math.sin(a), C - r * Math.cos(a)];
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const mStart = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  let s = '';
  const line = (r1, r2, a, o, w = 1) => { const [x1, y1] = P(r1, a), [x2, y2] = P(r2, a); s += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${ink}" stroke-opacity="${o}" stroke-width="${w}"/>`; };
  const circ = (r, o, extra = '') => { s += `<circle cx="${C}" cy="${C}" r="${r}" fill="none" stroke="${ink}" stroke-opacity="${o}" stroke-width="1" ${extra}/>`; };
  // rings
  circ(486, .22); circ(458, .32); circ(392, .14, 'stroke-dasharray="2 6"'); circ(300, .16); circ(214, .1, 'stroke-dasharray="1 5"'); circ(120, .16); circ(18, .5);
  // a tick for every day of the year; month starts long, weeks medium
  for (let d = 0; d < 365; d++) {
    const a = (d + .5) / 365 * 2 * Math.PI, isM = mStart.includes(d);
    if (isM) line(440, 486, d / 365 * 2 * Math.PI, .7, 1.2);
    else if (d % 7 === 0) line(444, 458, a, .5);
    else line(450, 458, a, .3);
  }
  // month names, set along the ring between the month's start and the next
  months.forEach((m, i) => {
    const mid = (mStart[i] + (mStart[i + 1] || 365)) / 2 / 365 * 360;
    const [x, y] = P(416, mid * Math.PI / 180);
    s += `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" fill="${ink}" fill-opacity=".62" font-family="${MONO}" font-size="13" letter-spacing="2.5" text-anchor="middle" dominant-baseline="middle" transform="rotate(${mid.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})">${m}</text>`;
    const [nx, ny] = P(472, mStart[i] / 365 * 2 * Math.PI + .03);
    s += `<text x="${nx.toFixed(1)}" y="${ny.toFixed(1)}" fill="${ink}" fill-opacity=".38" font-family="${MONO}" font-size="8" text-anchor="middle" dominant-baseline="middle">${String(i + 1).padStart(2, '0')}</text>`;
  });
  // degree scale on the inner ring, spokes between the middle rings
  for (let g = 0; g < 360; g += 5) line(g % 30 ? 294 : 286, 300, g * Math.PI / 180, g % 30 ? .22 : .45);
  for (let g = 0; g < 360; g += 30) {
    line(214, 286, g * Math.PI / 180, .08);
    const [x, y] = P(270, g * Math.PI / 180);
    s += `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" fill="${ink}" fill-opacity=".4" font-family="${MONO}" font-size="9" text-anchor="middle" dominant-baseline="middle">${String(g).padStart(3, '0')}°</text>`;
  }
  // crosshair through the centre, broken around the hub
  s += `<path d="M${C} 4V${C - 30}M${C} ${C + 30}V996M4 ${C}H${C - 30}M${C + 30} ${C}H996" stroke="${ink}" stroke-opacity=".12" stroke-width="1"/>`;
  s += `<path d="M${C - 8} ${C}h16M${C} ${C - 8}v16" stroke="${ink}" stroke-opacity=".7" stroke-width="1"/>`;
  // two quiet readouts, like an instrument's plate
  s += `<text x="${C + 132}" y="${C - 8}" fill="${ink}" fill-opacity=".42" font-family="${MONO}" font-size="9" letter-spacing="1.5">PACE / ANNUAL CYCLE</text>`;
  s += `<text x="${C + 132}" y="${C + 8}" fill="${ink}" fill-opacity=".28" font-family="${MONO}" font-size="9" letter-spacing="1.5">365 D · 52 W · 12 M</text>`;
  return enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000">${s}</svg>`);
}

// Circuit traces from a chip (sidebar): pins on three sides, each trace runs out, bends 45°, runs on, and ends
// in a ring or a square pad. Seeded, so the drawing is the same on every build.
function circuit(ink) {
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const W = 240, H = 330, cx = 120, cy = 280, half = 26, TOP = 70;
  let s = `<rect x="${cx - half}" y="${cy - half}" width="${half * 2}" height="${half * 2}" fill="none" stroke="${ink}" stroke-opacity=".7"/>`;
  s += `<rect x="${cx - half + 6}" y="${cy - half + 6}" width="${half * 2 - 12}" height="${half * 2 - 12}" fill="${ink}" fill-opacity=".12"/>`;
  const end = (x, y) => rnd() < .55
    ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="none" stroke="${ink}" stroke-opacity=".7"/>`
    : `<rect x="${(x - 3).toFixed(1)}" y="${(y - 3).toFixed(1)}" width="6" height="6" fill="${ink}" fill-opacity=".6"/>`;
  const trace = (pts) => {
    s += `<polyline points="${pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${ink}" stroke-opacity=".45" stroke-width="1"/>`;
    const [x, y] = pts[pts.length - 1]; s += end(x, y);
  };
  // top pins: up, fan out to the sides as they climb
  for (let i = 0; i < 7; i++) {
    const x = cx - half + 6 + i * ((half * 2 - 12) / 6), off = (i - 3) * (10 + rnd() * 10);
    const y1 = cy - half - 10 - rnd() * 30, y2 = y1 - Math.abs(off), y3 = y2 - 30 - rnd() * 150;
    s += `<line x1="${x.toFixed(1)}" y1="${cy - half}" x2="${x.toFixed(1)}" y2="${cy - half - 6}" stroke="${ink}" stroke-opacity=".7"/>`;
    trace([[x, cy - half - 6], [x, y1], [x + off, y2], [x + off, Math.max(TOP, y3)]]);
  }
  // side pins: out, then up at 45°
  [-1, 1].forEach((side) => {
    for (let i = 0; i < 4; i++) {
      const y = cy - half + 8 + i * 12, x0 = cx + side * half, x1 = x0 + side * (8 + rnd() * 18);
      const rise = 20 + i * 18 + rnd() * 20, x2 = x1 + side * rise;
      s += `<line x1="${x0}" y1="${y}" x2="${x0 + side * 6}" y2="${y}" stroke="${ink}" stroke-opacity=".7"/>`;
      trace([[x0 + side * 6, y], [x1, y], [x2, y - rise], [x2, Math.max(TOP + 10, y - rise - 20 - rnd() * 90)]].map(([a, b]) => [Math.min(W - 6, Math.max(6, a)), b]));
    }
  });
  // a few loose components
  for (let i = 0; i < 6; i++) { const x = 20 + rnd() * 200, y = TOP + rnd() * 160; s += `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${rnd() < .5 ? 3 : 8}" height="3" fill="${ink}" fill-opacity=".35"/>`; }
  // quieter than the dial: it is texture behind the sidebar, under the lab list on short screens
  s = s.replace(/(stroke|fill)-opacity="([\d.]+)"/g, (m, k, v) => `${k}-opacity="${(v * .55).toFixed(2)}"`);
  return enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${s}</svg>`);
}

const SEL = 'html:is([data-pace-theme="schematic"], [data-pace-theme="blueprint"])[data-pace-mode]'; // the extra attribute outranks pace-nav.css, which loads later
const out = fs.readFileSync(SRC, 'utf8')
  .replaceAll('@T', SEL)
  .replace('__DOTS_L__', dots('#ffffff', .085)).replace('__DOTS_D__', dots('#000000', .12))
  .replace('__CROSS_L__', cross('#ffffff', .3)).replace('__CROSS_D__', cross('#000000', .35))
  .replace('__DIAL_L__', dial('#ededea')).replace('__DIAL_D__', dial('#111111'))
  .replace('__CIRCUIT_L__', circuit('#ededea')).replace('__CIRCUIT_D__', circuit('#111111'));
if (/__[A-Z_]+__/.test(out)) throw new Error('placeholder left');
fs.writeFileSync(OUT, out);
console.log('bytes', out.length);
