# PACE // LEVEL-UP HUB

One home for every lab. Each lab is its own app in `labs/<id>/` and keeps its own progress.
The hub (`index.html`) reads each lab's saved data, never writes it, and shows one overview.

## Why PACE

I didn't start with a plan. I just felt like building this, and it turned into a map of what matters to me:
mind, career, knowledge, language, personal goals and my body. Each one gets a lab, and the hub shows how
they're all going at once.

The point is to manage my life well, not to keep polishing the dashboard. So the rule is:

- **Use it daily.** One session in any lab, even five minutes, keeps the streak alive.
- **Let the data talk.** The heatmap and performance matrix show where my effort actually goes.
- **Build when it bugs me.** The next feature is whatever gets in my way while using it.

Started in December 2026.

## Start

Double-click `start-pace.cmd`. It runs a local server and opens http://127.0.0.1:8765.
Keep that window open while you train. Everything has to be served from that one address:
browsers give each address its own storage, and that is what lets the hub see every lab's progress.

## Labs

Labs are grouped by category on the hub:

| Category | Lab | Folder | Save key |
|---|---|---|---|
| MIND: cognitive training | NEUROPACE: speed & attention | `labs/neuropace` | `neuropace_telemetry_v1` |
| MIND | LOGICLAB: relational & working memory | `labs/logiclab` | `logiclab_v1` |
| MIND | MATHLAB: timed mental arithmetic, easy to pro | `labs/mathlab` | `pace_mathlab_v1` |
| CAREER: career plan | CODEPACE: programming | `labs/codepace` | `codepace.v1` |
| CAREER | CAREERPACE: portfolio & applications | `labs/careerpace` | `careerpace.v1` |
| CAREER | CPEPACE: CPE past problems, most repeated first | `labs/cpepace` | `cpepace.v1` |
| KNOWLEDGE: exam prep | EXAMLAB: adaptive exam drill, one minilab per subject | `labs/examlab` | `examlab.v1` |
| LANGUAGE: languages | SPEAKPACE: Mandarin speaking (TOCFL A2 → B1+) | `labs/speakpace` | `speakpace.v1` |
| PERSONAL: personal goals | GOALPACE: goals, milestones & weekly actions | `labs/goalpace` | `goalpace.v1` |
| PERSONAL | TYPELAB: adaptive typing, home row to code | `labs/typelab` | `pace_typelab_v1` |
| PERSONAL | PIANOLAB: sight-reading speed, notes to two-hand chords, checked by MIDI, microphone or self-check | `labs/pianolab` | `pace_pianolab_v1` |
| PERSONAL | DESIGNLAB: design each page of a website, export the pages as PNGs with an AI prompt (images in IndexedDB `pace-designlab`) | `labs/designlab` | `pace_designlab_v1` |
| PHYSICAL: body | BODYPACE: calisthenics benchmarks, training, recovery & body | `labs/bodypace` | `bodypace.v1` |

SPEAKPACE speech recognition needs Chrome or Edge, an internet connection and microphone access, and sends your
audio to the browser's speech service. Without it, use SELF (say it aloud, then check yourself) or TYPE mode.
`node labs/speakpace/tools/verify.js` checks that every answer uses its pattern and grades as correct.

A category with no labs yet shows on the hub as a dimmed PLANNED section.

Each lab has a small **◂ PACE** button in its bottom-left corner that goes back to the hub.

## Bringing old progress over

The originals are still in their old places, untouched. Progress saved while opening a lab
straight from its file (a `file:///…` address) doesn't appear here on its own. For each lab:
open the old copy, use its **export**, then open it in PACE and **import** the file.
CODEPACE progress made at http://127.0.0.1:8765 carries over automatically.

## Adding a lab

1. Put it in `labs/<id>/index.html`.
2. Add `<script defer src="../../shared/pace-return.js"></script>` before `</body>`.
3. Add an entry to `shared/labs.js`: `id`, `category` (or add a new category to `PACE_CATEGORIES`), `name`, `sub`, `goal`, the `key` it saves under in localStorage,
   and a `summarize(data)` that returns the stats for its card.
4. For the shared look, link `../../shared/pace-base.css` (NEUROPACE's design system), then after the lab's own styles add:
   ```html
   <script src="../../shared/labs.js"></script>
   <script src="../../shared/pace-theme.js"></script>
   <link rel="stylesheet" href="../../shared/pace-skin.css" />
   <link rel="stylesheet" href="../../shared/pace-nav.css" />
   ```
   `pace-theme.js` gives the lab its category's color (`accent` in `PACE_CATEGORIES`) and the page wipe;
   `pace-skin.css` adds the depth, accent and motion; `pace-nav.css` styles the wipe and the ◂ PACE button.
   A lab with its own theme can skip `pace-skin.css`. Add `focus-mode` to `.app-shell` during
   timed drills and the background grid and grain switch off.
