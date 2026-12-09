# CODEPACE // PROGRAMMING LAB

A leveled programming course, styled after NEUROPACE. Every level follows the same loop:

1. **01 LEARN**: concept cards with editable, runnable examples, then a checkpoint quiz (all answers correct).
2. **02 DRILL**: four auto-graded exercises, tier I → IV.
3. **03 BUILD**: a project checked in 3–4 milestones.

Gates: drills unlock after the checkpoint, the build after every drill, the next level after the build.
**FREE ROAM** (top bar) lifts every gate. Progress and your code save automatically in the browser
(localStorage); EXPORT / IMPORT on the dashboard moves them between browsers.

## Run it

The app is static files. Python code runs in the browser through Pyodide, downloaded from a CDN on
first use, so the first run needs internet.

Either open `index.html` directly, or serve the folder (most reliable):

```powershell
python -m http.server 8765 --directory codepace
```

then open http://localhost:8765.

## Tracks

Switch language with the PY / JS buttons in the top bar. Each track saves its progress separately.

| Level | Python topic → project | JavaScript topic → project |
|---|---|---|
| L01 | Values, variables, output, input → Receipt printer | Values, `let`/`const`, template strings, input → Receipt printer |
| L02 | Decisions & loops → Number analyzer | `===`, branches, loops → Number analyzer |
| L03 | Lists, dicts, tuples, sets → Inventory ledger | Arrays, objects, Map, Set → Inventory ledger |
| L04 | Functions, scope, recursion → Text analytics | Functions, closures, recursion → Text analytics |
| L05 | Classes & OOP → Bank ledger | Classes, private `#fields`, inheritance → Bank ledger |
| L06 | Exceptions, comprehensions, generators → Log pipeline | Errors, array pipelines, generators → Log pipeline |
| L07 | Big-O, search, sort, stacks, BFS → Maze router | Same algorithms in JS → Maze router |
| L08 | Closures, decorators, context managers, dataclasses → Task scheduler | Promises, async/await, timeouts, retries, concurrency → Async task runner |
| L09 | Matrices, convolution, edges, blobs → Edge detector | Same, in plain JS arrays → Edge detector |

L01–L03 drills are stdin-driven programs (`input()` in both languages); from L04 on, tests call your
functions and classes directly. JavaScript code runs natively in a Web Worker; Python runs in Pyodide.

## Project patterns

Before each project you name the problem-solving pattern it needs (for example BFS on a grid,
or count then rank), choosing from three options. A wrong pick explains when that pattern *would* fit.
The right pick opens the editor and shows how to recognise the pattern and which other projects use it.
The patterns live in `js/patterns.js` and are shared by every track. A track can override one level
with its own `project.pattern`.

## Adding a language

1. **Runner** (`js/runners.js`): register an object in `window.CP_RUNNERS` with `status`, `onStatus`,
   `ensure()` and `exec({ code, mode, tests, stdin, check })` returning `{ stdout, error, tests }`.
2. **Track** (`js/tracks/<lang>.js`): set `window.CP_TRACKS.<id> = { id, label, short, runner, ext, indent,
   blockOpen, finale, blurb, levels, errorHelp }`, using the same level shape as the existing tracks
   (`concepts`, `quiz`, `drills`, `project.milestones`; tests are `[name, source]` pairs in that language).
   In `javascript.js` code lives in a `J` template tag: write `´` for a backtick and `$\{` for `${`.
3. Add a `<script defer>` tag for the track in `index.html`. Its button appears in the top bar.
4. Teach `tools/verify.js` to run it (Python uses local CPython; JavaScript uses Node).

## Verify content

`node tools/verify.js [trackId ...]` (default: all tracks) runs every reference solution against its
tests (each must pass), every starter (each must fail), and every concept example (each must run cleanly).
Python needs `python` on PATH; JavaScript runs in Node with the same harness the browser uses.
