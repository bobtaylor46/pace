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

## Reset

`reset.html` is the break page: breathing, eyes, body or nothing, for 1 to 60 minutes. It is linked from the hub and from the
PACE menu in every lab. On purpose it keeps no history and never counts toward a streak or score. It only remembers your
last choices and the note you left, in `pace.reset`.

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
`node labs/speakpace/tools/verify.js` checks that every answer uses its pattern and grades as correct,
and that the vocabulary words and the sentences to arrange match the lab's own sentences.

Answer history: the labs that ask questions (NEUROPACE, LOGICLAB, MATHLAB, CODEPACE, EXAMLAB, SPEAKPACE, TYPELAB, PIANOLAB) keep
every answer with its date, the question, right or wrong and, where the lab times it, the time taken. It is in the browser's IndexedDB
(`pace-log`), not localStorage, which all labs share and could fill. `shared/pace-log.js` describes a record; a lab's own reset clears its part.
The labs' EXPORT files don't include it.

LOGICLAB builder: each exercise has a ladder of levels in `labs/logiclab/js/builder.js`. Right within the target time moves
up, right but slower stays, wrong moves down; the target follows your own pace and the level is saved.
`node labs/logiclab/tools/check.js` checks the questions at every level and the moves.

SPEAKPACE lessons: learn, recognize, arrange, produce, sprint. ARRANGE uses the tiles in `labs/speakpace/js/content-order.js`,
as a step of its own and at the start of every DRILL in LEARN;
every pattern needs at least 3 sentences there (`verify.js` checks it).

SPEAKPACE word map (VOCAB → MY MAP): `labs/speakpace/js/content-map.js` seats every word in a district and says what each shared
character means; `js/map.js` draws the lines. A new word needs a seat there (`verify.js` checks it).

SPEAKPACE conversations: places on the word map with someone to talk to. The lines are in `labs/speakpace/js/content-talk.js` (format at
the top), the screen and the picture of each place are in `js/talk.js`. Places: MRT STATION and BREAKFAST SHOP (three talks each), CLASSROOM, NIGHT MARKET, OFFICE, GYM, SEASIDE, REPAIR SHOP and HOUSE PARTY (one each). On the Book 3 map: DORM ROOM, ROOM TO RENT, STUDY ROOM, TEA SHOP, CAMPUS VOTE, BALL GAME and AIRPORT. On the Book 4 map: BACKSTAGE, CINEMA, ART MUSEUM, CAFÉ, ROADSIDE, GRANDMA’S and PICNIC. On the Book 5 map: LANTERN FAIR, POLICE DESK, CHARITY RUN, CLINIC, STREAM WALK, SALAD BAR, PHONE COUNTER, TEAHOUSE, FORTUNE STALL and OBSERVATORY. Replies are arranged from tiles first, then said without them. The lab says an arranged reply out loud before the
other person reacts, in a second voice (雲哲; `YOU` in `make-audio.py`). `verify.js` checks every reply.

SPEAKPACE BOOKS 3 to 5: `js/content-book3.js`, `js/content-book4.js` and `js/content-book5.js` hold words and grammar structures of 實用視聽華語 3 to 5, two lessons a level
(B3-1 to B3-7, B4-1 to B4-7, B5-1 to B5-10); `js/content-book.js` adds them to the lab. Each book has its own word map. All their levels are open and do not count in the
speaking index. The sentences and conversations are the lab's own, not the books': the books are copyrighted, so do not copy their text here.

SPEAKPACE vocabulary, ALOUD: next to CHOOSE and TYPE. A voice asks for the word and you say the answer: 中文 → EN asks in Chinese and
listens for English, EN → 中文 asks in English and listens for Chinese. Same words and progress as the other two. Without a
microphone you check yourself.

SPEAKPACE reading aloud: a text opens with the microphone on (Chrome and Edge, zh-TW). `js/reading.js` places what was heard on the text
and finds the words missed; sounds are compared with `js/content-sounds.js`, so a wrong character for the right sound is fine.

SPEAKPACE audio: the built-in sentences and words are recorded in `labs/speakpace/audio` (70 MB; the voices are named in `make-audio.py`) and play offline.
After adding a sentence or word, run `pip install edge-tts` once, then `python labs/speakpace/tools/make-audio.py`; it only
makes what is missing. It sends those texts to Microsoft. `verify.js` lists anything without a recording.

SPEAKPACE TEXTS: paste a Chinese text, copy the prompt into any AI, paste its answer back. The answer format is at the
top of `labs/speakpace/js/texts.js`. The page also has 14 stories, one per lesson of Book 3 (`js/content-readings3.js`). They are the lab's own,
not the book's. `verify.js` checks their words.

A category with no labs yet shows on the hub as a dimmed PLANNED section.

Each lab has a small **◂ PACE** button in its bottom-left corner that goes back to the hub.

## Bringing old progress over

Progress saved while PACE was opened as a file (a `file:///…` address) doesn't appear here on its own.
With `start-pace.cmd` running, open `index.html` as a file in the browser you used before and press **MOVE MY PROGRESS**
(`shared/move.js`, `shared/move.html`). It copies every lab, the settings, DESIGNLAB's images and the answer history; the original stays.
The browser it was moved in is noted in `shared/.browser` (not in git), and `start-pace.cmd` opens that one.
For a single lab, its own **export** and **import** still work.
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
   `pace-theme.js` sets the theme (NOTAN, TIMETABLE or WRITTEN, each in light and dark, or LENS and GLASS, dark only) and the page wipe;
   `pace-skin.css` adds the depth, accent and motion; `pace-nav.css` styles the wipe and the ◂ PACE button.
   A lab with its own theme can skip `pace-skin.css`. Add `focus-mode` to `.app-shell` during
   timed drills and the background grid and grain switch off.
