// Checks course content: every reference solution must pass all of its tests, every starter
// must fail at least one, and every concept example must run cleanly.
// Python tracks run with local CPython (`python` on PATH); JavaScript tracks run in Node with
// the same harness the browser uses.
// Usage: node tools/verify.js [trackId ...]   (default: every track)
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const root = path.join(__dirname, '..');
global.window = {};
const load = (f) => new Function('window', fs.readFileSync(path.join(root, f), 'utf8'))(global.window);
load('js/py-harness.js');
load('js/js-harness.js');
for (const f of fs.readdirSync(path.join(root, 'js/tracks'))) if (f.endsWith('.js')) load('js/tracks/' + f);

const strip = (s) => (s || '').replace(/^\n/, '').replace(/\s+$/, '') + '\n';
const wanted = process.argv.slice(2);
const tracks = Object.values(window.CP_TRACKS).filter((t) => !wanted.length || wanted.includes(t.id));

function jobsFor(track) {
  const jobs = [];
  for (const lv of track.levels) {
    lv.concepts.forEach((c, i) => jobs.push({ label: `${lv.id} concept ${i + 1}`, kind: 'example', code: strip(c.ex), stdin: c.stdin || '' }));
    for (const d of lv.drills) {
      const tests = d.tests.map(([n, s]) => [0, n, strip(s)]);
      jobs.push({ label: `${lv.id} ${d.id} solution`, kind: 'pass', code: strip(d.solution), mode: d.mode, tests });
      jobs.push({ label: `${lv.id} ${d.id} starter`, kind: 'fail', code: strip(d.starter), mode: d.mode, tests });
    }
    const p = lv.project;
    const tests = [];
    p.milestones.forEach((m, mi) => m.tests.forEach(([n, s]) => tests.push([mi, n, strip(s)])));
    jobs.push({ label: `${lv.id} project solution`, kind: 'pass', code: strip(p.solution), mode: p.mode, tests });
    jobs.push({ label: `${lv.id} project starter`, kind: 'fail', code: strip(p.starter), mode: p.mode, tests });
  }
  return jobs;
}

function verifyPython(track) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cp-verify-'));
  fs.writeFileSync(path.join(dir, 'jobs.json'), JSON.stringify(jobsFor(track)));
  fs.writeFileSync(path.join(dir, 'run.py'), window.CP_PY_HARNESS + String.raw`
import json, sys, time
jobs = json.load(open(sys.argv[1], encoding="utf-8"))
bad = 0
for j in jobs:
    t = time.time()
    if j["kind"] == "example":
        r = json.loads(cp_execute(j["code"], "program", "[]", j["stdin"], False))
        ok = r["error"] is None
        detail = r["error"]
    else:
        r = json.loads(cp_execute(j["code"], j["mode"], json.dumps(j["tests"]), "", True))
        passed = [x["pass"] for x in r["tests"]]
        if j["kind"] == "pass":
            ok = r["error"] is None and all(passed)
            detail = r["error"] or "; ".join(x["name"] + ": " + x["msg"] for x in r["tests"] if not x["pass"])
        else:
            ok = not all(passed) or r["error"] is not None
            detail = "starter passes every test"
    dt = time.time() - t
    if not ok:
        bad += 1
        print("FAIL", j["label"], "->", detail)
    elif dt > 1.5:
        print("SLOW", j["label"], f"{dt:.2f}s")
print(f"{len(jobs) - bad}/{len(jobs)} checks ok")
sys.exit(1 if bad else 0)
`);
  try {
    process.stdout.write(execFileSync('python', ['-I', path.join(dir, 'run.py'), path.join(dir, 'jobs.json')], { encoding: 'utf8' }));
    return true;
  } catch (e) {
    process.stdout.write((e.stdout || '') + (e.stderr || ''));
    return false;
  }
}

async function verifyJavaScript(track) {
  const scope = {};
  new Function('self', window.CP_JS_HARNESS)(scope);
  let stray = null;
  const onRej = (reason) => { stray = reason; };
  process.on('unhandledRejection', onRej);
  const jobs = jobsFor(track);
  let bad = 0;
  for (const j of jobs) {
    stray = null;
    const t = Date.now();
    let ok, detail;
    if (j.kind === 'example') {
      const r = await scope.cpExecute({ code: j.code, mode: 'program', stdin: j.stdin, check: false });
      ok = !r.error && !stray;
      detail = r.error || (stray && 'unhandled rejection: ' + stray);
    } else {
      const r = await scope.cpExecute({ code: j.code, mode: j.mode, tests: j.tests, check: true });
      const passed = r.tests.map((x) => x.pass);
      if (j.kind === 'pass') {
        ok = !r.error && passed.length > 0 && passed.every(Boolean);
        detail = r.error || r.tests.filter((x) => !x.pass).map((x) => x.name + ': ' + x.msg).join('; ');
      } else {
        ok = !passed.every(Boolean) || !!r.error;
        detail = 'starter passes every test';
      }
    }
    const dt = Date.now() - t;
    if (!ok) {
      bad++;
      console.log('FAIL', j.label, '->', detail);
    } else if (dt > 1500) {
      console.log('SLOW', j.label, (dt / 1000).toFixed(2) + 's');
    }
  }
  process.off('unhandledRejection', onRej);
  console.log(`${jobs.length - bad}/${jobs.length} checks ok`);
  return bad === 0;
}

load('js/patterns.js');

// Every project needs a pattern question with a real answer and two distinct decoys.
function patternProblems(track) {
  const P = window.CP_PATTERNS;
  const bad = [];
  for (const lv of track.levels) {
    const s = lv.project.pattern || P.projects[lv.id];
    const ids = s ? [s.id, ...(s.decoys || []), ...(s.also || [])] : [];
    if (!s) bad.push(`${lv.id} has no pattern`);
    else if (ids.some((id) => !P.library[id])) bad.push(`${lv.id} names an unknown pattern`);
    else if ((s.decoys || []).length < 2 || new Set([s.id, ...s.decoys]).size !== s.decoys.length + 1) bad.push(`${lv.id} needs 2 distinct decoys`);
  }
  return bad;
}

(async () => {
  let allOk = true;
  for (const track of tracks) {
    console.log(`── ${track.label} (${track.runner})`);
    const pb = patternProblems(track);
    pb.forEach((m) => console.log('FAIL pattern', m));
    console.log(`patterns: ${track.levels.length - pb.length}/${track.levels.length} ok`);
    if (pb.length) allOk = false;
    const ok = track.runner === 'python' ? verifyPython(track) : await verifyJavaScript(track);
    allOk = allOk && ok;
  }
  process.exitCode = allOk ? 0 : 1;
})();
