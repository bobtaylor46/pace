/* EXAMLAB // MOTION TRACKING IN C++ · nine lessons to do before building the tracker.
 * From the user's own notes "Learn before you build: motion tracking in C++" (1 Jan 2027): one unit per lesson, the code
 * explained line by line (lesson.code), and its exercises turned into fresh questions. "On the computer" exercises are
 * the units' tasks. Answers come from packs/mt-solve.js; the WATCH IT players are in packs/mt-anim.js.
 * gen(d) returns { q, fig, a, w, why } (q, fig and why are HTML; the options are plain text) or { q, work, why }. */
(function () {
  'use strict';
  const { int, pick, chance, shuffle, sample, range, distinct, lerp, tier, esc, code, c, table } = window.EK;
  const S = window.MT_SOLVE;
  const fill = (a, w, more) => {
    const out = [], add = (x) => { const s = String(x); if (s !== String(a) && !out.includes(s)) out.push(s); };
    w.forEach(add);
    for (let i = 0; out.length < 3 && i < 80; i++) add(more(i));
    return out;
  };

  /* A picture drawn as its own pixels: every cell is painted with its value.
     opt: label, num (false hides the numbers), heads (row and column numbers), st(r, c) → class (cur, mark, dim). */
  const px = (m, opt) => {
    const o = Object.assign({ num: true, heads: true }, opt);
    const head = o.heads ? `<tr><th></th>${m[0].map((_, j) => `<th scope="col">${j}</th>`).join('')}</tr>` : '';
    const rows = m.map((row, r) => `<tr>${o.heads ? `<th scope="row">${r}</th>` : ''}${row.map((v, j) => `<td class="${(o.st && o.st(r, j)) || ''}" style="background:rgb(${v},${v},${v});color:${v > 120 ? '#0b0b0c' : '#f4f4f5'}">${o.num ? v : ''}</td>`).join('')}</tr>`).join('');
    return `<figure class="mt-pic${o.num ? '' : ' small'}">${o.label ? `<figcaption>${esc(o.label)}</figcaption>` : ''}<table class="mt-px">${head}${rows}</table></figure>`;
  };
  window.MT_PX = px;

  /* Questions that are about understanding: [tier, question, answer, wrong answers, why, extra]. Easier ones stay in the mix. */
  const fromPool = (pool) => {
    let last = null;
    return (d) => {
      const t = tier(d, 4), ok = pool.filter((x) => x[0] <= t + 1 && x !== last), hard = ok.filter((x) => x[0] >= t);
      const x = last = pick(hard.length && chance(0.65) ? hard : ok);
      return Object.assign({ q: x[1], a: x[2], w: sample(x[3], 3), why: x[4] }, x[5] || {});
    };
  };

  const units = [
    { id: 'l1', week: 'L1', name: 'A PICTURE IS A GRID OF NUMBERS', intro: 'A computer does not see a watch. It sees a big table of numbers, and each number is one tiny square of the picture, called a pixel.' },
    { id: 'l2', week: 'L2', name: 'OPENING AND SAVING PICTURES', intro: 'OpenCV keeps a picture in a variable of type cv::Mat. “Mat” is short for matrix, which is the grid from lesson 1.',
      task: { q: `Print the pixel in the middle of your ${c('before')} photo. Use ${c('before.rows / 2')} and ${c('before.cols / 2')}. Does the number fit what you see there?`, a: `${code('std::cout << (int)before.at<uchar>(before.rows / 2, before.cols / 2);')}<p>A low number means dark and a high number means bright. The ${c('(int)')} makes it print as a number instead of a character.</p>` } },
    { id: 'l3', week: 'L3', name: 'THE GAP BETWEEN TWO PICTURES', intro: 'To see what moved, compare the same pixel in both pictures and measure how far apart the two numbers are. That is the gap.' },
    { id: 'l4', week: 'L4', name: 'TURNING GAPS INTO YES OR NO', intro: 'A gap is a number, but the program needs a decision: did this pixel change, yes or no? You choose a cut-off. This is called thresholding.',
      task: { q: 'Run your program with cut-offs of 10, 80 and 180. Write one sentence about what each result looks like.', a: '<p>Yours will vary. Usually 10 is full of noise, 80 is fairly clean, and 180 is missing some or all of the object.</p>' } },
    { id: 'l5', week: 'L5', name: 'COMBINING TWO CHECKS WITH AND', intro: 'One check is often not enough. This is the AND from Digital Logic, done at every pixel.' },
    { id: 'l6', week: 'L6', name: 'CLEANING UP SPECKS', intro: 'Real photos leave small white dots that are not your object. Smooth the photo before comparing, and remove the leftover specks after.' },
    { id: 'l7', week: 'L7', name: 'FINDING THE SHAPE, DRAWING A BOX', intro: 'So far the computer only has white pixels. It does not know they belong together. This lesson turns them into one object with a position.' },
    { id: 'l8', week: 'L8', name: 'READING A VIDEO', intro: 'A video is many pictures shown quickly. Each one is called a frame. You run the same steps on each frame, in a loop.',
      task: { q: 'Write a program that opens a short video, counts its frames, and prints the count.', a: `${code('cv::VideoCapture video("watch.mp4");\nif (!video.isOpened()) {\n    std::cout << "Could not open the video\\n";\n    return 1;\n}\ncv::Mat frame;\nint count = 0;\nwhile (video.read(frame)) {\n    count++;\n}\nstd::cout << count << "\\n";')}<p>Check it: seconds × frames per second should be close to your count.</p>` } },
    { id: 'l9', week: 'L9', name: 'TRACKING OVER TIME', intro: 'Tracking means remembering where the object was in every frame. You already have its center for one frame, so save it to a list each time.',
      task: { label: 'ON PAPER', q: 'Without looking back, write the ten steps for one frame in order, and the OpenCV function for each. If you can do this, you are ready to build the project.', a: `${table(['order', 'step', 'function'], S.STEPS.map(([s, f], i) => [i + 1, s, i === 7 ? `your own loop, with ${c(f)}` : i === 8 ? `${c(f)}, then ${c('cv::rectangle')}` : c(f)]))}<p>Drawing the box and saving the center can be swapped, as long as you get the box first.</p>` } }
  ];
  const topics = [];
  const T = (o) => topics.push(o);

  /* a bright desk (distinct numbers) with a dark object on it; cells = [[row, col] …] */
  const desk = (R, C, cells) => {
    const hi = shuffle(range(180, 240)), lo = shuffle(range(15, 60));
    return range(0, R - 1).map((r) => range(0, C - 1).map((k) => (cells.some(([a, b]) => a === r && b === k) ? lo.pop() : hi.pop())));
  };
  const block = (r, k, h, w) => { const out = []; for (let i = 0; i < h; i++) for (let j = 0; j < w; j++) out.push([r + i, k + j]); return out; };
  const rc = (l) => l.map(([r, k]) => `(${r}, ${k})`).join(', ');

  /* ═════════ L1 · a picture is a grid of numbers ═════════ */
  T({
    id: 'pixel', unit: 'l1', name: 'Find a pixel by row and column',
    lesson: { idea: 'In a grayscale picture each pixel is one number from 0 (black) to 255 (white). You find it by its row and its column.', how: ['Counting starts at 0, like arrays in C++.', 'The top-left corner is row 0, column 0.', 'Go down to the row first, then across to the column.'], trap: 'Row 2 is the third row, and (2, 1) is not the same place as (1, 2).' },
    gen(d) {
      const R = lerp(d, 3, 6), C = lerp(d, 4, 8), h = 2, w = int(2, 3), m = desk(R, C, block(int(0, R - h), int(0, C - w), h, w));
      let r, k; do { r = int(0, R - 1); k = int(0, C - 1); } while (r === k);
      const at = (i, j) => (m[i] && m[i][j] != null ? m[i][j] : null), st = (i, j) => `row ${i}, column ${j}`;
      const why = `<p>Go down to row ${r} (the ${r + 1}${['st', 'nd', 'rd'][r] || 'th'} row, because counting starts at 0), then across to column ${k}: <b>${m[r][k]}</b>.</p>${px(m, { st: (i, j) => (i === r && j === k ? 'cur' : i === r || j === k ? 'mark' : '') })}`;
      if (d >= 45 && chance(0.5)) return { q: `Where is the pixel with the value <b>${m[r][k]}</b>?`, fig: px(m, { heads: false }), a: st(r, k), w: fill(st(r, k), [st(k, r), st(r + 1, k + 1)], () => st(int(0, R - 1), int(0, C - 1))), why };
      return { q: `What number is at <b>row ${r}, column ${k}</b>?`, fig: px(m, { heads: d < 60 }), a: m[r][k], w: fill(m[r][k], [at(k, r), at(r - 1, k - 1)].filter((x) => x != null), () => m[int(0, R - 1)][int(0, C - 1)]), why };
    }
  });
  T({
    id: 'object', unit: 'l1', name: 'Which pixels are the object?',
    lesson: { idea: 'A dark object on a bright desk is just a group of low numbers next to each other.', how: ['Look for the numbers that are far from the rest.', 'Write each one as (row, column).', 'Go row by row so you do not miss one.'], trap: 'Write the row first. (1, 3) means row 1, column 3.' },
    gen(d) {
      const R = lerp(d, 3, 5), C = lerp(d, 4, 7), n = lerp(d, 3, 6);
      const h = 2, w = Math.ceil(n / 2), r0 = int(0, R - h), c0 = int(0, C - w);
      const cells = block(r0, c0, h, w).slice(0, n), m = desk(R, C, cells), a = rc(cells);
      return { q: 'Which pixels belong to the dark object? Each answer is (row, column).', fig: px(m), a, w: fill(a, [rc(cells.map(([r, k]) => [k, r])), rc(cells.map(([r, k]) => [r + 1, k + 1])), rc(cells.slice(0, -1))], (i) => rc(cells.map(([r, k]) => [r + (i % 2), k + 1 + i]))), why: `<p>The low numbers are the object: <b>${a}</b>.</p>${px(m, { st: (r, k) => (cells.some(([x, y]) => x === r && y === k) ? 'cur' : '') })}` };
    }
  });
  T({
    id: 'size', unit: 'l1', name: 'Size, brightness and direction',
    lesson: { idea: 'Size is written width x height. A photo of 899 x 1599 has 899 columns and 1599 rows.', how: ['Number of pixels = width × height.', 'Near 0 is dark, near 255 is bright, 128 is a medium gray.', 'Going down makes the row number bigger. Going right makes the column number bigger.'], trap: 'In maths, y grows upward. In a picture, the row number grows downward.' },
    gen(d) {
      const t = tier(d, 4), kind = pick([['gray', 'move'], ['gray', 'move', 'shape'], ['shape', 'count'], ['count', 'back']][t]);
      if (kind === 'gray') {
        const names = ['Black', 'A dark gray', 'A medium gray, about halfway', 'A light gray', 'White'], i = int(0, 4), v = [0, int(25, 60), int(122, 134), int(195, 230), 255][i];
        return { q: `A pixel has the value <b>${v}</b>. What does it look like?`, a: names[i], w: sample(names.filter((_, k) => k !== i), 3), why: `<p>0 is black and 255 is white, so ${v} is ${names[i].toLowerCase()}.</p>` };
      }
      if (kind === 'move') {
        const row = chance(0.5), p = distinct(2, 5, 90), [a, b] = p, dir = row ? (b > a ? 'Down' : 'Up') : b > a ? 'Right' : 'Left', x = int(3, 60);
        return { q: row ? `You move from row ${a} to row ${b} in the same column. Which way did you go in the picture?` : `You move from (row ${x}, column ${a}) to (row ${x}, column ${b}). Which way did you go in the picture?`, a: dir, w: ['Up', 'Down', 'Left', 'Right'].filter((y) => y !== dir), why: row ? '<p>Row 0 is at the top, and row numbers grow as you go down.</p>' : '<p>Column 0 is on the left, and column numbers grow as you go right.</p>' };
      }
      if (kind === 'shape') {
        const [w, h] = sample([640, 480, 899, 1599, 1920, 1080, 720, 1280], 2), f = (a, b) => `${a} columns and ${b} rows`;
        return { q: `A photo is <b>${w} x ${h}</b>. How many columns and rows does it have?`, a: f(w, h), w: [f(h, w), f(w - 1, h - 1), `${w * h} columns and 1 row`], why: `<p>Size is width x height. Width counts columns: ${w}. Height counts rows: ${h}.</p>` };
      }
      const big = d >= 75, w = big ? pick([640, 800, 899, 1280]) : int(2, 9) * 10, h = big ? pick([480, 600, 1599, 720]) : int(2, 9) * 10 + int(1, 5), a = w * h;
      if (kind === 'back') return { q: `A picture has <b>${a}</b> pixels and is ${w} pixels wide. What is the last row number?`, a: h - 1, w: fill(h - 1, [h, h + 1, w - 1], (i) => h + i + 2), why: `<p>${a} ÷ ${w} = ${h} rows. Counting starts at 0, so the last one is row <b>${h - 1}</b>.</p>` };
      return { q: `How many pixels are in a picture of <b>${w} x ${h}</b>?`, a, w: fill(a, [2 * (w + h), w + h, a + w], (i) => a - w * (i + 1)), why: `<p>${w} × ${h} = <b>${a}</b> pixels.</p>` };
    }
  });

  /* ═════════ L2 · opening and saving pictures ═════════ */
  const NAMES = ['cat', 'desk', 'watch', 'cup', 'phone', 'book'];
  T({
    id: 'loadsave', unit: 'l2', name: 'Write the line: load, save, print',
    lesson: {
      idea: `${c('imread')} opens a picture, ${c('imwrite')} saves one, and ${c('cv::')} means “this comes from OpenCV”, the same way ${c('std::')} means “this comes from the standard library”.`,
      code: [
        ['cv::Mat before = cv::imread("before.jpeg",\n                            cv::IMREAD_GRAYSCALE);', `${c('cv::Mat before')} makes a picture variable called ${c('before')}. ${c('cv::imread')} reads a picture file: the first slot is the file name, and ${c('cv::IMREAD_GRAYSCALE')} turns the picture gray while loading.`],
        ['std::cout << before.cols << " x "\n          << before.rows << "\\n";', `${c('before.cols')} is the width and ${c('before.rows')} is the height.`],
        ['cv::imwrite("copy.png", before);', `${c('cv::imwrite')} saves a picture. First slot: the new file’s name. Second slot: the picture to save.`]
      ],
      how: ['Loading gives you something back, so it needs a variable on the left.', 'Saving gives the picture to a file, so the variable goes inside the brackets.', 'The file name always comes first, in quotes.'], trap: 'The new file name comes before the picture in imwrite, not after it.' },
    gen(d) {
      const v = pick(NAMES), f = `${v}.png`, t = tier(d, 4), kind = pick([['load', 'save'], ['load', 'save'], ['save', 'size', 'pixel'], ['pixel', 'size', 'load']][t]);
      const Q = {
        load: () => [`Which line loads ${c(f)} in gray into a variable called ${c(v)}?`, `cv::Mat ${v} = cv::imread("${f}", cv::IMREAD_GRAYSCALE);`, [`cv::Mat ${v} = cv::imwrite("${f}", cv::IMREAD_GRAYSCALE);`, `cv::imread("${f}", ${v});`, `cv::Mat ${v} = cv::imread(cv::IMREAD_GRAYSCALE, "${f}");`, `std::Mat ${v} = std::imread("${f}", cv::IMREAD_GRAYSCALE);`, `cv::Mat ${v} = cv::imread(${v}.png);`], 'Make a cv::Mat, then imread with the file name first and the gray setting second.'],
        save: () => [`Which line saves the picture ${c(v)} as ${c('gray_' + f)}?`, `cv::imwrite("gray_${f}", ${v});`, [`cv::imwrite(${v}, "gray_${f}");`, `cv::imread("gray_${f}", ${v});`, `${v} = cv::imwrite("gray_${f}");`, `cv::imwrite(gray_${f}, ${v});`], 'imwrite takes the new file name first (in quotes), then the picture.'],
        size: () => [`Which line prints the size of ${c(v)} as width x height?`, `std::cout << ${v}.cols << " x " << ${v}.rows;`, [`std::cout << ${v}.rows << " x " << ${v}.cols;`, `std::cout << ${v}.size << " x " << ${v};`, `std::cout << cv::cols(${v}) << " x " << cv::rows(${v});`], 'The width is the number of columns and the height is the number of rows.'],
        pixel: () => { const [r, k] = distinct(2, 1, 90); return [`Which line prints the pixel of ${c(v)} at row ${r}, column ${k}, as a number?`, `std::cout << (int)${v}.at<uchar>(${r}, ${k});`, [`std::cout << (int)${v}.at<uchar>(${k}, ${r});`, `std::cout << ${v}.at<uchar>(${r}, ${k});`, `std::cout << (int)${v}.imread(${r}, ${k});`], 'at takes the row first, then the column. Without (int), a uchar prints as a character instead of a number.']; }
      }[kind]();
      return { q: Q[0], a: Q[1], w: sample(Q[2], 3), why: `${code(Q[1])}<p>${esc(Q[3])}</p>`, codeOptions: true };
    }
  });
  T({
    id: 'empty', unit: 'l2', name: 'Check that the photo opened',
    lesson: {
      idea: `${c('imread')} does not stop your program when the file name is wrong. It just gives you an empty picture, so you have to check.`,
      code: [['if (before.empty()) {', `${c('before.empty()')} is true when the picture has nothing in it.`], ['    std::cout << "Could not open the photo\\n";', 'Say what went wrong, so you are not left guessing.'], ['    return 1;\n}', `${c('return 1')} ends the program and signals that something went wrong.`]],
      how: ['Load the picture.', `Right after that, test ${c('.empty()')}.`, 'If it is empty, print a message and stop.'], trap: 'The crash comes later, at the first line that uses the empty picture. The real mistake is further up.' },
    gen: fromPool([
      [0, `You write ${c('cv::imread("befor.jpeg", …)')} with a typo in the name. What happens on that line?`, 'No crash: you get an empty picture', ['The program crashes on that line', 'The program does not compile', 'OpenCV opens the closest file name', 'You get a fully black photo of the right size'], `<p>${c('imread')} gives you an empty picture, and the trouble starts later when you use it. That is why you check ${c('.empty()')}.</p>`],
      [0, `When is ${c('before.empty()')} true?`, 'When the picture has nothing in it', ['When every pixel is black', 'When every pixel is white', 'When the photo shows an empty desk'], '<p>Empty means no pixels at all. A black photo still has pixels; they are all 0.</p>'],
      [1, `What does ${c('return 1;')} do in ${c('main')}?`, 'Ends the program and signals that something went wrong', ['Goes back one line', 'Tries to load the photo one more time', 'Ends the program and signals that all went well'], `<p>${c('return 0')} means all went well. Any other number, like 1, signals a problem.</p>`],
      [1, 'Where should the empty check go?', 'Right after imread, before the picture is used', ['At the end of the program', 'Before imread', 'Only after imwrite'], '<p>Before imread there is nothing to check. After the first use it is too late.</p>'],
      [2, `The file name is wrong and there is no check. What does ${c('std::cout << before.cols')} print?`, '0', ['255', '-1', '899'], '<p>An empty picture has 0 columns and 0 rows.</p>'],
      [2, 'Your program crashes at absdiff, but that line looks right. What should you check first?', 'Whether both photos really opened', ['Whether the cut-off is too high', 'Whether the desk is bright enough', 'Whether imwrite has the right file name'], '<p>A wrong file name does not stop imread. The empty picture only hurts at the first line that uses it.</p>'],
      [3, 'You load two photos. Which check covers both?', 'if (before.empty() || after.empty())', ['if (before.empty() && after.empty())', 'if (before == after)', 'if (!before.empty())'], '<p>Stop if <b>either</b> one failed: that is OR. With AND, one missing photo would slip through.</p>', { codeOptions: true }]
    ])
  });
  T({
    id: 'at', unit: 'l2', name: 'Look at one pixel with at',
    lesson: {
      idea: `${c('at')} means “give me the pixel at this position”, with the row first, then the column.`,
      code: [['int value = before.at<uchar>(2, 1);', `Row 2, column 1. ${c('uchar')} is a small whole number from 0 to 255, which is how each gray pixel is stored.`]],
      how: ['Read the first number as the row: go down.', 'Read the second number as the column: go across.', 'rows / 2 and cols / 2 give the middle. Whole-number division drops the .5.'], trap: 'at takes (row, column), but lesson 7’s cv::Point takes (x, y), which is (column, row).' },
    gen(d) {
      const R = lerp(d, 3, 6), C = lerp(d, 4, 7), m = desk(R, C, block(int(0, R - 2), int(0, C - 2), 2, 2)), mid = d >= 50 && chance(0.5);
      let r, k; do { r = int(0, R - 1); k = int(0, C - 1); } while (r === k);
      if (mid) { r = R >> 1; k = C >> 1; }
      const a = m[r][k], call = mid ? 'pic.at<uchar>(pic.rows / 2, pic.cols / 2)' : `pic.at<uchar>(${r}, ${k})`;
      return { q: `This picture is called ${c('pic')}. What does ${c(call)} give you?`, fig: px(m, { heads: d < 50 }), a, w: fill(a, [m[k] && m[k][r], m[r - 1] && m[r - 1][k - 1], m[r][k - 1]].filter((x) => x != null), () => m[int(0, R - 1)][int(0, C - 1)]), why: `<p>${mid ? `${R} rows / 2 = ${r} and ${C} columns / 2 = ${k} (whole numbers). ` : ''}Row ${r}, column ${k}: <b>${a}</b>.</p>${px(m, { st: (i, j) => (i === r && j === k ? 'cur' : '') })}` };
    }
  });

  /* ═════════ L3 · the gap between two pictures ═════════ */
  T({
    id: 'gap', unit: 'l3', name: 'Work out the gap',
    lesson: {
      idea: 'gap = |after − before|. The absolute value matters because a change can go either way: 120 to 40 changed just as much as 40 to 120.',
      code: [['cv::Mat gap;', 'Makes an empty picture to hold the answer.'], ['cv::absdiff(before, after, gap);', `Short for “absolute difference”. It takes ${c('before')} and ${c('after')}, works out the gap at <b>every</b> pixel, and puts the results in ${c('gap')}.`]],
      how: ['Take the bigger number minus the smaller one.', 'Do it for each pixel with its partner in the other picture.', 'The result is a picture too: dark areas barely changed, bright areas changed a lot.'], trap: 'Both pictures must be the same size, since each pixel needs a partner.' },
    gen(d) {
      const n = lerp(d, 2, 5), L = 'ABCDE', big = () => { const p = [int(20, 70), int(150, 235)]; return chance(0.5) ? p : p.reverse(); };
      const rows = shuffle([big, big, () => { const v = int(80, 220); return [v, v + pick([-3, -2, -1, 1, 2, 3])]; }, () => { const v = int(20, 220); return [v, v]; }, big].slice(0, n)).map((f) => f());
      const gaps = rows.map(([b, a]) => Math.abs(a - b)), f = (g) => g.map((x, i) => `${L[i]} = ${x}`).join(', '), a = f(gaps);
      const bump = () => { const g = gaps.slice(), i = int(0, n - 1); g[i] = Math.max(0, g[i] + pick([-20, -10, 10, 20])); return f(g); };
      return { q: 'What is the gap at each pixel?', fig: table(['pixel', 'before', 'after'], rows.map(([b, x], i) => [L[i], b, x])), a, w: fill(a, [f(rows.map(([b, x]) => S.minus(x, b))), bump()], bump), why: table(['pixel', 'before', 'after', 'gap'], rows.map(([b, x], i) => [L[i], b, x, `<b>${gaps[i]}</b>`])) };
    }
  });
  T({
    id: 'minus', unit: 'l3', name: 'Why not plain after − before',
    lesson: { idea: 'A pixel can only hold 0 to 255, so it cannot hold a negative number. OpenCV turns 40 − 120 into 0, and you would lose a real change.', how: ['Work out after − before.', 'If it is negative, OpenCV stores 0.', 'So every pixel that got darker disappears.'], trap: 'A dark object arriving on a bright desk makes pixels darker. That is exactly the change plain minus loses.' },
    gen(d) {
      const dark = [int(170, 230), int(20, 60)], light = [int(20, 60), int(170, 230)], two = d >= 35;
      const P = two ? shuffle([dark, light]) : [chance(0.7) ? dark : light], r = P.map(([b, a]) => S.minus(a, b)), L = 'BC';
      const f = (v) => v.map((x, i) => (two ? `${L[i]} = ${x}` : x)).join(', '), a = f(r);
      return { q: `OpenCV stores plain ${c('after - before')}. What ends up in ${two ? 'each pixel' : 'this pixel'}?`, fig: table(['pixel', 'before', 'after'], P.map(([b, x], i) => [L[i], b, x])), a, w: fill(a, [f(P.map(([b, x]) => x - b)), f(P.map(([b, x]) => Math.abs(x - b))), f(P.map(() => 0)), f(P.map(([b, x]) => S.minus(b, x))), f(P.map(() => 255))], (i) => f(r.map((x) => x + 10 * (i + 1)))), why: `${table(['pixel', 'after − before', 'stored', 'real gap'], P.map(([b, x], i) => [L[i], `${x} − ${b} = ${x - b}`, `<b>${r[i]}</b>`, Math.abs(x - b)]))}<p>${P.some(([b, x]) => x < b) ? 'The pixel that got darker is stored as 0, so a real change is lost. absdiff keeps it.' : 'This one got brighter, so nothing is lost. A pixel that got darker would become 0.'}</p>` };
    }
  });
  T({
    id: 'readgap', unit: 'l3', name: 'Read a gap picture',
    lesson: { idea: 'Tiny gaps come from the camera, not from movement. Two photos of the same desk never match exactly.', how: ['Gap 0: nothing changed.', 'A small gap, such as 2: camera noise.', 'A big gap, such as 170: something really moved.'], trap: 'If the phone moves, every pixel is compared with a slightly different place on the desk, and the whole picture “changes”.' },
    gen: fromPool([
      [0, `You compare a photo with itself. What does ${c('gap')} look like?`, 'Completely black', ['Completely white', 'The same as the photo', 'Random gray dots'], '<p>Every gap is 0, and 0 is black.</p>'],
      [0, 'A pixel goes from 200 to 198. What is this most likely?', 'Camera noise', ['The object arrived here', 'The object left this place', 'A mistake in absdiff'], '<p>The gap is only 2. Real movement between a bright desk and a dark object gives a gap above 100.</p>'],
      [1, `In ${c('gap')}, one area is very bright. What does it mean?`, 'The two photos are very different there', ['The desk is bright there', 'Nothing changed there', 'The photo is damaged there'], '<p>The gap picture shows change, not light. Bright = big gap.</p>'],
      [1, 'A watch moves from left to right between two photos. Where is the gap big?', 'At its old place and its new place', ['Only at its new place', 'Only at its old place', 'Everywhere between the two places'], '<p>At the old place, watch became desk. At the new place, desk became watch. Both changed.</p>'],
      [2, 'The phone moved slightly between the photos, and the desk has a printed pattern. What goes wrong?', 'The pattern shows up as change even though the desk did not move', ['The gap is 0 everywhere', 'absdiff refuses to run', 'Only the object disappears'], '<p>Each pixel is now compared with a slightly different place on the desk.</p>'],
      [2, 'One photo is 899 x 1599 and the other is 800 x 600. Can you use absdiff?', 'No: every pixel needs a partner', ['Yes: the extra pixels count as 0', 'Yes: OpenCV resizes the small one', 'Yes, if both are gray'], '<p>Both pictures must be the same size.</p>'],
      [3, 'The room light gets a bit brighter between the photos. What does gap look like?', 'A faint gray nearly everywhere', ['Completely black', 'White only on the object', 'White only on the desk edges'], '<p>Every pixel went up a little, so every gap is a little above 0. That is one more reason to use a cut-off in lesson 4.</p>'],
      [3, 'A black watch moves onto a part of the desk that is also black. What is the gap at its new place?', 'Small, so the move is hard to see', ['Large, because the watch is there now', 'Exactly 255', 'Negative'], '<p>Black became black. The gap only sees a change in brightness, not a change of object.</p>']
    ])
  });

  /* ═════════ L4 · turning gaps into yes or no ═════════ */
  const threshQ = (inv) => (d) => {
    const cut = inv ? int(8, 15) * 10 - pick([0, 5]) : int(4, 12) * 10, n = lerp(d, 4, 7);
    const extra = shuffle([cut - int(20, 35), cut + int(20, 60), cut + 2, cut - 1, int(0, 255)]).filter((v) => v !== cut && v !== cut + 1), vals = shuffle([...new Set([cut, cut + 1].concat(extra))].slice(0, n));
    return {
      q: `The cut-off is <b>${cut}</b> with ${c(inv ? 'cv::THRESH_BINARY_INV' : 'cv::THRESH_BINARY')}. What does each ${inv ? 'pixel' : 'gap'} become? Fill in <b>1 for white</b> and <b>0 for black</b>.`,
      work: { type: 'tt', cols: [inv ? 'pixel' : 'gap'], outs: ['white?'], rows: vals.map((v) => [v]), want: vals.map((v) => [S.passes(v, cut, inv) ? 1 : 0]) },
      why: `${table([inv ? 'pixel' : 'gap', `above ${cut}?`, 'becomes'], vals.map((v) => [v, v > cut ? 'yes' : 'no', `<b>${S.passes(v, cut, inv) ? 'white (255)' : 'black (0)'}</b>`]))}<p>Exactly ${cut} is not above ${cut}.</p>`
    };
  };
  T({
    id: 'binary', unit: 'l4', name: 'THRESH_BINARY: above is white',
    lesson: {
      idea: 'Above the cut-off means yes (white, 255). Otherwise it means no (black, 0).',
      code: [['cv::Mat changed;', 'An empty picture for the answer.'], ['cv::threshold(gap, changed, 80, 255,\n              cv::THRESH_BINARY);', `Five slots: the picture to check (${c('gap')}), where the answer goes (${c('changed')}), the cut-off (80), the number given to pixels that pass (255, white), and the rule to use.`]],
      how: ['Compare each gap with the cut-off.', 'Bigger than the cut-off: white.', 'Equal or smaller: black.'], trap: 'A pixel has to be above the cut-off. A gap of exactly 80 does not pass.' },
    gen: threshQ(false)
  });
  T({
    id: 'inverse', unit: 'l4', name: 'THRESH_BINARY_INV: the opposite',
    lesson: {
      idea: 'Sometimes you want the low numbers, like a dark watch on a bright desk. THRESH_BINARY_INV flips the rule: above the cut-off becomes black, and everything else becomes white.',
      code: [['cv::Mat dark;', 'An empty picture for the answer.'], ['cv::threshold(after, dark, 115, 255,\n              cv::THRESH_BINARY_INV);', `Checks the photo itself, not the gap. Pixels of 115 or less become white, so ${c('dark')} shows the dark things.`]],
      how: ['Ask the same question: is it above the cut-off?', 'Yes: black. No: white.', 'So a pixel exactly on the cut-off becomes white here.'], trap: 'White no longer means “high number”. In dark, white means “this was a dark pixel”.' },
    gen: threshQ(true)
  });
  T({
    id: 'midcut', unit: 'l4', name: 'Choose a starting cut-off',
    lesson: { idea: 'When you have two groups of numbers, start in the middle: add them and divide by 2.', how: ['Find a typical number for the object and one for the desk.', 'Watch around 30, desk around 200: (30 + 200) / 2 = 115.', 'Look at the result, then adjust.'], trap: 'The middle is half of the sum, not half of the difference.' },
    gen(d) {
      const lo = int(2, 8) * 10, hi = lo + int(d < 50 ? 5 : 3, 8) * 20 + (d >= 50 ? pick([0, 10]) : 0), obj = chance(0.6) ? lo : hi, t = obj === lo ? hi : lo, a = (lo + hi) / 2;
      return { q: `An object is around <b>${obj}</b> and the table is around <b>${t}</b>. What cut-off would you start with?`, a, w: fill(a, [(hi - lo) / 2, hi - lo, lo + hi, hi], (i) => a + 10 * (i + 1)), why: `<p>(${lo} + ${hi}) / 2 = <b>${a}</b>, halfway between the two groups.</p>` };
    }
  });
  T({
    id: 'tune', unit: 'l4', name: 'Raise it or lower it?',
    lesson: { idea: 'Too low lets noise in. Too high loses parts of the object.', how: ['Tiny white dots all over: raise the cut-off.', 'Big holes in the object: lower it.', 'Change one thing at a time and look again.'], trap: 'This is for THRESH_BINARY. With the INV rule, raising the cut-off makes more pixels white, not fewer.' },
    gen: fromPool([
      [0, `Your ${c('changed')} picture is full of tiny white dots all over the desk. What should you do?`, 'Raise the cut-off', ['Lower the cut-off', 'Set the cut-off to 0', 'Change 255 to 80'], '<p>The dots are small gaps from noise. A higher cut-off stops them from passing.</p>'],
      [0, `Your object shows up in ${c('changed')} with big holes in it. What should you do?`, 'Lower the cut-off', ['Raise the cut-off', 'Set the cut-off to 255', 'Swap before and after'], '<p>In the holes the change is weaker. A lower cut-off lets it pass too.</p>'],
      [1, `In ${c('cv::threshold(gap, changed, 80, 255, cv::THRESH_BINARY)')}, which slot is the cut-off?`, 'The third: 80', ['The first: gap', 'The second: changed', 'The fourth: 255'], '<p>In order: picture to check, where the answer goes, cut-off, number for pixels that pass, rule.</p>'],
      [1, `In ${c('cv::threshold(gap, changed, 80, 255, cv::THRESH_BINARY)')}, what is 255 for?`, 'The number given to pixels that pass', ['The largest gap allowed', 'The number of pixels to check', 'A second cut-off'], '<p>Pixels that pass become 255, which is white.</p>'],
      [1, 'You set the cut-off to 0 with THRESH_BINARY. What does the result look like?', 'Nearly everything is white, because any noise passes', ['Completely black', 'Only the object is white', 'The same as gap'], '<p>Any gap of 1 or more is above 0, and camera noise is almost everywhere.</p>'],
      [2, 'You set the cut-off to 255 with THRESH_BINARY. What does the result look like?', 'Completely black', ['Completely white', 'Only the object is white', 'The same as gap'], '<p>No pixel can be above 255, so nothing passes.</p>'],
      [2, 'Your gaps are 1 to 6 on the desk and 140 to 175 on the object. Which cut-off is safe?', '80', ['3', '160', '200'], '<p>80 is far above the noise and far below the object. 3 lets noise in, 160 makes holes, and 200 loses the object.</p>'],
      [3, `For ${c('dark')} you use THRESH_BINARY_INV at 115. Parts of the desk’s shadow (around 105) turn white. What helps?`, 'Lower the cut-off below 105', ['Raise the cut-off above 115', 'Set the cut-off to 255', 'Nothing: shadows always pass'], '<p>With INV, pixels at or below the cut-off become white. At 90, a shadow of 105 is above it and turns black. A watch around 30 still passes.</p>'],
      [3, 'You raise the cut-off with THRESH_BINARY_INV. What happens to the amount of white?', 'It grows or stays the same', ['It shrinks or stays the same', 'It never changes', 'Black and white swap'], '<p>INV makes everything up to the cut-off white. A higher cut-off reaches more pixels.</p>']
    ])
  });

  /* ═════════ L5 · combining two checks with AND ═════════ */
  const PLACES = { 'Empty desk': [0, 0], Wire: [0, 1], 'Watch’s old place': [1, 0], 'Watch’s new place': [1, 1], 'Wire, covered by the watch now': [0, 1], 'Wire, covered by the watch before': [0, 1] };
  T({
    id: 'scene', unit: 'l5', name: 'The watch scene, place by place',
    lesson: {
      idea: `${c('changed')} shows the watch’s old place and its new place. ${c('dark')} shows its new place, but also the wire, which never moved. Only the new place is white in <b>both</b>.`,
      code: [['cv::Mat now;', 'An empty picture for the answer.'], ['cv::bitwise_and(changed, dark, now);', 'The first two slots are the black-and-white pictures to combine. The third is where the answer goes.']],
      how: ['changed: was this place different before and after?', 'dark: is it dark in the after photo?', 'now = changed AND dark.'], trap: 'If the watch covers part of the wire, that part was dark before and is dark after. It did not change, so the watch gets a strip missing there.' },
    gen(d) {
      const t = tier(d, 4), names = Object.keys(PLACES), rows = shuffle(names.slice(0, 4).concat(t >= 2 ? [names[4]] : [], t >= 3 ? [names[5]] : []));
      const given = t === 0, or = t >= 3, val = (n) => { const [C, D] = PLACES[n]; return (given ? [] : [C, D]).concat([C & D], or ? [C | D] : []); };
      const outs = (given ? [] : ['changed', 'dark']).concat(['now'], or ? ['changed OR dark'] : []);
      return {
        q: `A dark watch moved on a bright desk. A dark wire lies there and never moved. Fill in the table: <b>1 for white</b>, <b>0 for black</b>. (${c('now')} is ${c('changed')} AND ${c('dark')}.)`,
        work: { type: 'tt', cols: ['place'].concat(given ? ['changed', 'dark'] : []), outs, rows: rows.map((n) => [n].concat(given ? PLACES[n] : [])), want: rows.map(val) },
        why: `${table(['place', 'changed', 'dark', 'now'], rows.map((n) => { const [C, D] = PLACES[n]; return [n].concat([C, D].map((v) => (v ? 'white' : 'black')), [`<b>${C & D ? 'white' : 'black'}</b>`]); }))}${t >= 2 ? '<p>Where watch and wire overlap, dark became dark: no change, so it is black in changed.</p>' : ''}`
      };
    }
  });
  const REGIONS = [
    { what: 'only the watch’s <b>new</b> place', e: 'C AND D', f: (C, D) => C & D, best: 1, why: 'It changed, and it is dark now.', code: 'cv::bitwise_and(changed, dark, out);' },
    { what: 'only the watch’s <b>old</b> place', e: 'C AND D′', f: (C, D) => C & (1 - D), best: 2, why: 'It changed, and it is not dark now.', code: 'cv::bitwise_not(dark, notDark);\ncv::bitwise_and(changed, notDark, out);' },
    { what: 'only the <b>wire</b> (dark, but it did not change)', e: 'C′ AND D', f: (C, D) => (1 - C) & D, best: 2, why: 'It is dark now, and it did not change.', code: 'cv::bitwise_not(changed, same);\ncv::bitwise_and(same, dark, out);' },
    { what: 'the old place, the new place <b>and</b> the wire', e: 'C OR D', f: (C, D) => C | D, best: 1, why: 'White if either picture is white.', code: 'cv::bitwise_or(changed, dark, out);' }
  ];
  T({
    id: 'maskboard', unit: 'l5', name: 'Build it with gates',
    lesson: { idea: 'Each pixel goes through the same small circuit. C is changed, D is dark, and the output F is white (1) where you want white.', how: ['Say it in words: “it changed, and it is not dark now”.', 'Turn “and” into AND, “or” into OR, “not” into NOT.', 'So the watch’s old place is C AND D′.'], trap: 'The old place is not just NOT D: the empty desk is not dark either, and it never changed.' },
    gen(d) {
      const R = pick(d < 25 ? [REGIONS[0], REGIONS[3]] : d < 50 ? REGIONS : REGIONS.slice(1, 3)), want = [0, 1, 2, 3].map((m) => R.f(m >> 1, m & 1));
      const why = `<p><b>F = ${R.e}</b>. ${R.why}</p>${table(['C (changed)', 'D (dark)', 'place', 'F'], [0, 1, 2, 3].map((m) => [m >> 1, m & 1, ['empty desk', 'wire', 'old place', 'new place'][m], `<b>${want[m]}</b>`]))}`;
      if (d < 40 && chance(0.5)) return { q: `Let C be ${c('changed')} and D be ${c('dark')}. Which expression is white for ${R.what}?`, a: R.e, w: sample(REGIONS.filter((x) => x !== R).map((x) => x.e).concat('C′ AND D′'), 3), why };
      return { q: `Let C be ${c('changed')} and D be ${c('dark')}. Build the circuit whose output F is 1 for ${R.what}.`, work: { type: 'circ', ins: ['C', 'D'], out: 'F', want, gates: ['NOT', 'AND', 'OR'], best: R.best }, why };
    }
  });
  T({
    id: 'maskcode', unit: 'l5', name: 'AND, OR and NOT in OpenCV',
    lesson: {
      idea: '“Bitwise” means it works on the bits. White is 255, which is 11111111. Black is 0, which is 00000000. So AND of two whites is white, and anything AND black is black.',
      code: [['cv::bitwise_and(a, b, out);', 'White where <b>both</b> are white.'], ['cv::bitwise_or(a, b, out);', 'White where <b>either</b> is white.'], ['cv::bitwise_not(a, out);', 'Takes one picture and swaps black and white.']],
      how: ['Write the expression first.', 'Do each NOT first, into an extra picture.', 'Then combine with AND or OR.'], trap: 'bitwise_not has only two slots: picture in, picture out.' },
    gen(d) {
      if (d >= 30 && chance(0.3)) {
        const f = pick(['and', 'or']), [x, y] = pick([[255, 0], [255, 255], [0, 0], [0, 255]]), a = f === 'and' ? x & y : x | y;
        return { q: `One pixel is ${x} in ${c('a')} and ${y} in ${c('b')}. What is it after ${c(`cv::bitwise_${f}(a, b, out)`)}?`, a: a ? '255 (white)' : '0 (black)', w: [a ? '0 (black)' : '255 (white)', '1 (almost black)', '128 (gray)'], why: `<p>${x.toString(2).padStart(8, '0')} ${f.toUpperCase()} ${y.toString(2).padStart(8, '0')} = <b>${a.toString(2).padStart(8, '0')}</b>, which is ${a}.</p>` };
      }
      const R = pick(d < 30 ? [REGIONS[0], REGIONS[3]] : REGIONS), bad = ['cv::bitwise_not(changed, dark, out);', 'cv::bitwise_and(out, changed, dark);', 'cv::bitwise_not(dark, notDark);\ncv::bitwise_or(changed, notDark, out);'];
      return { q: `Which code makes ${c('out')} white for ${R.what}?`, a: R.code, w: shuffle(REGIONS.filter((x) => x !== R).map((x) => x.code)).slice(0, 2).concat(pick(bad)), codeOptions: true, why: `<p>${R.why} That is <b>${R.e}</b>.</p>${code(R.code)}` };
    }
  });

  /* ═════════ L6 · cleaning up specks ═════════ */
  T({
    id: 'blur', unit: 'l6', name: 'Blur a pixel by hand',
    lesson: {
      idea: 'Blurring replaces each pixel with the average of itself and its neighbors. One strange pixel gets pulled back toward the ones around it.',
      code: [['cv::Mat beforeSoft;', 'An empty picture for the smooth version.'], ['cv::blur(before, beforeSoft, cv::Size(5, 5));', `The first two slots are the picture to smooth and where the answer goes. ${c('cv::Size(5, 5)')} is the neighborhood: a square 5 pixels wide and 5 tall. A bigger square means a blurrier picture.`]],
      how: ['Add all the numbers in the square, the middle one too.', 'Divide by how many there are: 9 for 3 x 3.', `Blur both photos the same way, then use the soft versions in ${c('absdiff')}.`], trap: 'The middle pixel counts too: divide by 9, not by 8.' },
    gen(d) {
      const b = int(6, 15) * 10, k = int(6, 11), n8 = range(1, 8).map(() => b);
      if (d >= 35) for (let i = 0; i < 8; i += 2) { const x = int(0, lerp(d, 2, 12)); n8[i] += x; n8[i + 1] -= x; } // pairs cancel, so the average stays whole
      const s = shuffle(n8), mid = b + 9 * k, m = [[s[0], s[1], s[2]], [s[3], mid, s[4]], [s[5], s[6], s[7]]], avg = S.mean(m.flat()), fig = px(m, { heads: false, st: (r, j) => (r === 1 && j === 1 ? 'mark' : '') });
      const sum = `(${s.join(' + ')} + ${mid}) / 9 = ${avg * 9} / 9 = <b>${avg}</b>`;
      if (d >= 45 && chance(0.55)) {
        const cut = pick([30, 40, 50]), g1 = mid - b, g2 = avg - b, f = (x, y) => `Without blur ${x} (${x > cut ? 'white' : 'black'}), with blur ${y} (${y > cut ? 'white' : 'black'})`, a = f(g1, g2);
        return { q: `The other photo has ${b} in all nine places. The cut-off is ${cut}. What is the gap at the middle pixel, and does it turn white?`, fig, a, w: fill(a, [f(g2, g1), f(g1, g1), f(g2, g2)], (i) => f(g1 + i + 1, g2)), why: `<p>Without blur: ${mid} − ${b} = ${g1}, above ${cut}: a false white dot.</p><p>With blur: ${sum}. Then ${avg} − ${b} = ${g2}, not above ${cut}. The speck is gone.</p>` };
      }
      return { q: 'Blur the middle pixel of this 3 x 3 patch by averaging all nine numbers.', fig, a: avg, w: fill(avg, [b, Math.round((avg * 9) / 8), (b + mid) / 2, mid], (i) => avg + 5 * (i + 1)), why: `<p>${sum}</p>` };
    }
  });
  T({
    id: 'opening', unit: 'l6', name: 'What survives the opening?',
    lesson: {
      idea: 'Shrink, then grow. Shrinking wears away the edges of every white shape, so small dots disappear completely. Growing adds the edges back. The dots stay gone, because there is nothing left to grow.',
      code: [['cv::Mat window = cv::Mat::ones(5, 5, CV_8U);', `A 5 x 5 grid filled with 1s. It sets how much to shrink and grow. ${c('CV_8U')} means each number is 0 to 255, like a gray pixel.`], ['cv::Mat clean;', 'An empty picture for the answer.'], ['cv::morphologyEx(now, clean,\n                 cv::MORPH_OPEN, window);', `${c('cv::morphologyEx')} changes shapes. Its slots are: picture in, picture out, which move, and the grid. ${c('cv::MORPH_OPEN')} is the “shrink, then grow” move.`]],
      how: ['Look at the thinnest side of the shape.', 'If a full 5 x 5 square fits inside, that part stays.', 'If it does not fit, that part is removed.'], trap: 'A long line can have hundreds of pixels and still vanish, because it is thin.' },
    gen(d) {
      const k = d < 40 ? 5 : pick([3, 5, 7]), n = lerp(d, 3, 4), small = () => [int(1, k - 1), int(1, k - 1)], line = () => { const p = [d < 50 ? int(1, k - 2) : k - 1, int(8, 25) * 10]; return chance(0.5) ? p : p.reverse(); };
      const big = () => [int(k + 5, 90), int(k + 5, 90)], edge = () => (chance(0.5) ? [k, int(k, 60)] : [k, k]);
      const shapes = shuffle([small(), line(), big(), d >= 50 ? edge() : big()].slice(0, n)), ok = (s) => Math.min(...s) >= k, nm = (s) => `${s[0]} x ${s[1]}`;
      const names = shapes.map(nm), f = (l) => (l.length ? (l.length === names.length ? 'All of them' : l.length === 1 ? `Only the ${l[0]}` : `The ${l.slice(0, -1).join(', the ')} and the ${l[l.length - 1]}`) : 'None of them');
      const a = f(shapes.filter(ok).map(nm)), sub = () => f(names.filter(() => chance(0.5)));
      return { q: `You open with a <b>${k} x ${k}</b> grid. Which of these white shapes survive: ${names.join(', ')}? (width x height in pixels)`, a, w: fill(a, [f(shapes.filter((s) => s[0] * s[1] > k * k).map(nm)), f(shapes.filter((s) => Math.max(...s) >= k).map(nm))], sub), why: `${table(['shape', 'thinnest side', `${k} x ${k} fits?`], shapes.map((s) => [nm(s), Math.min(...s), ok(s) ? '<b>yes, stays</b>' : 'no, removed']))}` };
    }
  });
  T({
    id: 'cleanfacts', unit: 'l6', name: 'Which cleaning, and when',
    lesson: { idea: 'Blur works on the gray photos, before the comparison. Opening works on the black-and-white picture, after the threshold.', how: ['Blur both photos.', 'absdiff, then threshold.', 'Open the black-and-white result.'], trap: 'If you blur only one photo, every sharp edge on the desk turns into a gap.' },
    gen: fromPool([
      [0, 'Which step do you run on the gray photos, before comparing?', 'Blur', ['Opening', 'Finding contours', 'Drawing the box'], '<p>Blur smooths the photos. Opening needs a black-and-white picture, so it comes after the threshold.</p>'],
      [0, `What does ${c('cv::MORPH_OPEN')} do?`, 'Shrinks white shapes, then grows them', ['Grows white shapes, then shrinks them', 'Opens a picture file', 'Averages each pixel with its neighbors'], '<p>Shrink first: the specks vanish. Then grow: the object gets its size back.</p>'],
      [1, 'Why not use a huge grid, like 101 x 101, to be extra safe?', 'It removes your object too, if that square cannot fit inside it', ['It leaves more specks', 'OpenCV allows at most 5 x 5', 'It turns the picture gray'], '<p>Anything thinner than 101 pixels disappears, and that may be your watch.</p>'],
      [1, `You change ${c('cv::Size(5, 5)')} to ${c('cv::Size(15, 15)')} in the blur. What happens?`, 'The picture gets blurrier', ['The picture gets sharper', 'The picture gets bigger', 'Only 15 pixels are blurred'], '<p>Each pixel is averaged with many more neighbors.</p>'],
      [2, 'What happens to small dots if you grow first and then shrink?', 'They stay, at about their old size', ['They disappear', 'They become as big as the object', 'They turn gray'], '<p>Growing makes them bigger first, so shrinking only brings them back to about their old size.</p>'],
      [2, 'You blur only the before photo. What happens in gap?', 'Sharp edges on the desk show up as change', ['Nothing: blur does not matter to absdiff', 'The whole gap becomes 0', 'absdiff refuses to run'], '<p>A soft edge compared with a sharp one leaves a gap. Blur both the same way.</p>'],
      [3, 'In the shrink step, when does a white pixel stay white?', 'When every pixel under the grid is white', ['When at least one pixel under the grid is white', 'When more than half are white', 'Always'], '<p>One black pixel under the grid is enough to wear it away. That is why edges go first.</p>'],
      [3, 'After opening, a thin strap on your watch is gone but the watch is still there. Why?', 'The strap is thinner than the grid', ['The strap did not move', 'The strap has too few pixels in total', 'The cut-off is too low'], '<p>Opening removes any white <b>part</b> the full grid cannot fit inside, even when it is attached to something big.</p>']
    ])
  });

  /* ═════════ L7 · shape and box ═════════ */
  T({
    id: 'biggest', unit: 'l7', name: 'Follow the “keep the biggest” loop',
    lesson: {
      idea: 'The object is usually the biggest shape. This is the same “find the maximum” loop you know from arrays.',
      code: [
        ['std::vector<std::vector<cv::Point>> shapes;', `One shape is a list of points along its outline. There can be many shapes, so ${c('shapes')} is a list of those lists.`],
        ['cv::findContours(clean, shapes,\n    cv::RETR_EXTERNAL,\n    cv::CHAIN_APPROX_SIMPLE);', `Finds every white shape in ${c('clean')} and fills ${c('shapes')}. “Contour” means outline. ${c('RETR_EXTERNAL')}: only outer outlines, ignore holes inside. ${c('CHAIN_APPROX_SIMPLE')}: skip points you do not need, such as those in the middle of a straight edge.`],
        ['int best = -1;\ndouble bestArea = 0;', `${c('best')} remembers which shape is biggest so far. If it is still -1 at the end, no shape was found.`],
        ['for (int i = 0; i < (int)shapes.size(); i++) {\n    double area = cv::contourArea(shapes[i]);', `Visit every shape. ${c('cv::contourArea')} gives roughly how many pixels are inside it.`],
        ['    if (area > bestArea) {\n        bestArea = area;\n        best = i;\n    }\n}', 'Bigger than the biggest so far? Remember its area and its number.']
      ],
      how: ['Write best = -1 and bestArea = 0.', 'For each area: bigger than bestArea? Change both. Otherwise change nothing.', 'best is the position in the list, counted from 0.'], trap: 'best is the number of the shape, not its area.' },
    gen(d) {
      const n = lerp(d, 3, 6), start = d >= 60 && chance(0.6) ? 500 : 0, areas = sample([int(20, 90), int(100, 450), int(510, 900), int(1000, 3000), int(3100, 6000), int(6100, 9000)], n), r = S.biggest(areas, start), k = d < 25 ? n - 1 : int(1, n - 1), s = r.rows[k];
      const f = (b, x) => `best = ${b}, bestArea = ${x}`, a = f(s.best, s.bestArea);
      return { q: `The shapes have the areas ${areas.map((x) => `<b>${x}</b>`).join(', ')}, in this order.${start ? ` This time ${c('bestArea')} starts at <b>500</b>, so specks never win.` : ''} What are ${c('best')} and ${c('bestArea')} after step i = ${k}?`, a, w: fill(a, [f(s.best + 1, s.bestArea), f(k, areas[k]), f(r.best, r.bestArea), f(-1, start)], () => { const i = int(0, n - 1); return f(i, areas[i]); }), why: table(['i', 'area', 'bigger?', 'best', 'bestArea'], [['start', '', '', -1, start]].concat(r.rows.slice(0, k + 1).map((x) => [x.i, x.area, x.win ? 'yes' : 'no', `<b>${x.best}</b>`, `<b>${x.bestArea}</b>`]))) };
    }
  });
  T({
    id: 'box', unit: 'l7', name: 'The box around a shape',
    lesson: {
      idea: `${c('cv::boundingRect')} gives the smallest upright box that holds the whole shape.`,
      code: [
        ['if (best != -1) {', 'Only go on if a shape was found.'],
        ['    cv::Rect box = cv::boundingRect(shapes[best]);', `${c('cv::Rect')} is a box with four numbers: ${c('x')} and ${c('y')} (its top-left corner), ${c('width')} and ${c('height')}.`],
        ['    cv::Mat photo = cv::imread("after.jpeg",\n                               cv::IMREAD_COLOR);', 'Load the photo again in color, so the box can be green.'],
        ['    cv::rectangle(photo, box,\n                  cv::Scalar(0, 255, 0), 3);', 'Draws the box on the picture. The last slot, 3, is the line thickness.'],
        ['    cv::imwrite("box.png", photo);\n}', 'Saves the result.']
      ],
      how: ['Left is the smallest x, right is the biggest x.', 'Top is the smallest y, bottom is the biggest y.', 'The edges can come from four different points.'], trap: 'Top is the smallest y, because y grows downward.' },
    gen(d) {
      const n = lerp(d, 3, 6), xs = distinct(n, 1, 30).map((v) => v * 5), ys = distinct(n, 1, 30).map((v) => v * 5), pts = xs.map((x, i) => ({ x, y: ys[i] })), e = S.edges(pts);
      const f = (l, r, t, b) => `left ${l}, right ${r}, top ${t}, bottom ${b}`, a = f(e.left, e.right, e.top, e.bottom), p0 = pts[0], p1 = pts[n - 1];
      return { q: `A shape touches these points, written as (x, y): ${pts.map((p) => `<b>(${p.x}, ${p.y})</b>`).join(', ')}. What are the edges of its box?`, a, w: fill(a, [f(e.left, e.right, e.bottom, e.top), f(e.top, e.bottom, e.left, e.right), f(p0.x, p1.x, p0.y, p1.y)], (i) => f(e.left, e.right + 5 * (i + 1), e.top, e.bottom)), why: `<p>x values: ${xs.slice().sort((x, y) => x - y).join(', ')}. Left ${e.left}, right ${e.right}.</p><p>y values: ${ys.slice().sort((x, y) => x - y).join(', ')}. Top ${e.top}, bottom ${e.bottom} (y grows downward).</p>` };
    }
  });
  T({
    id: 'center', unit: 'l7', name: 'The center of the box',
    lesson: { idea: 'To track an object, one point is easier than a whole box. Start at the corner and go half the width across and half the height down.', how: [`center x = ${c('box.x + box.width / 2')}`, `center y = ${c('box.y + box.height / 2')}`, 'These are whole numbers in C++, so 81 / 2 is 40.'], trap: 'Half the width alone is not the center. You must add the corner.' },
    gen(d) {
      const o = () => (d >= 50 && chance(0.5) ? 1 : 0), b = { x: int(2, 50) * 10, y: int(2, 50) * 10, width: int(2, 12) * 10 + o(), height: int(2, 12) * 10 + o() }, k = S.center(b), f = (x, y) => `(${x}, ${y})`, a = f(k.x, k.y);
      return { q: `A box has x = <b>${b.x}</b>, y = <b>${b.y}</b>, width = <b>${b.width}</b>, height = <b>${b.height}</b>. Where is its center, as (x, y), in C++ whole numbers?`, a, w: fill(a, [f(b.x + b.width, b.y + b.height), f(Math.floor(b.width / 2), Math.floor(b.height / 2)), f(b.x + Math.floor(b.height / 2), b.y + Math.floor(b.width / 2)), f(Math.floor((b.x + b.width) / 2), Math.floor((b.y + b.height) / 2))], (i) => f(k.x + 10 * (i + 1), k.y)), why: `<p>x: ${b.x} + ${b.width} / 2 = ${b.x} + ${k.x - b.x} = <b>${k.x}</b></p><p>y: ${b.y} + ${b.height} / 2 = ${b.y} + ${k.y - b.y} = <b>${k.y}</b></p>` };
    }
  });
  T({
    id: 'boxfacts', unit: 'l7', name: 'Colors, points and the empty list',
    lesson: { idea: `${c('cv::Scalar(0, 255, 0)')} is a color. OpenCV’s order is <b>blue, green, red</b>, not red, green, blue. So this is green.`, how: ['Read the three numbers as blue, green, red.', `${c('cv::Point')} is one position: an x (column) and a y (row).`, `Always check ${c('best != -1')} before using ${c('shapes[best]')}.`], trap: 'cv::Scalar(255, 0, 0) is blue, although it looks like red.' },
    gen: fromPool([
      [0, `What color is ${c('cv::Scalar(0, 0, 255)')}?`, 'Red', ['Blue', 'Green', 'White'], '<p>The order is blue, green, red. Only the last one, red, is on.</p>'],
      [0, `What color is ${c('cv::Scalar(255, 0, 0)')}?`, 'Blue', ['Red', 'Green', 'Black'], '<p>The order is blue, green, red. The first one is blue.</p>'],
      [1, `Nothing moved, so ${c('shapes')} is empty. What is ${c('best')} after the loop?`, '-1', ['0', '1', '255'], '<p>The loop never runs, so best keeps its starting value.</p>'],
      [1, `${c('best')} is -1 and you use ${c('shapes[best]')} without checking. What could happen?`, 'The program may crash or read garbage', ['You get the last shape', 'You get an empty box, safely', 'The code does not compile'], `<p>${c('shapes[-1]')} does not exist. C++ does not check this for you.</p>`],
      [1, `What is ${c('cv::Point(40, 12)')}?`, 'Column 40, row 12', ['Row 40, column 12', 'A box 40 wide and 12 tall', 'A pixel with the value 40'], '<p>A point is (x, y). x is the column and y is the row.</p>'],
      [2, 'How is one shape stored?', 'As a list of points along its outline', ['As a list of all the pixels inside it', 'As four numbers', 'As a small black-and-white picture'], `<p>That is ${c('std::vector<cv::Point>')}. shapes is a list of those lists.</p>`],
      [2, 'Your object has a hole in the middle. What does cv::RETR_EXTERNAL do with the hole?', 'Ignores it: only outer outlines count', ['Makes it a second shape', 'Fills it with white in the picture', 'Removes the whole object'], '<p>External means the outside outline only.</p>'],
      [2, `What color is ${c('cv::Scalar(0, 255, 255)')}?`, 'Yellow', ['Pink', 'Light blue', 'White'], '<p>Blue 0, green 255, red 255. Green light plus red light is yellow.</p>'],
      [3, `${c('p')} is a ${c('cv::Point')}. How do you read that pixel from a gray picture ${c('pic')}?`, 'pic.at<uchar>(p.y, p.x)', ['pic.at<uchar>(p.x, p.y)', 'pic.at<uchar>(p.width, p.height)', 'pic.imread(p.x, p.y)'], '<p>at wants the row first. The row is y, so y goes first.</p>', { codeOptions: true }]
    ])
  });

  /* ═════════ L8 · reading a video ═════════ */
  T({
    id: 'frames', unit: 'l8', name: 'Count the frames',
    lesson: {
      idea: 'Phones usually record 30 frames every second. The loop body runs once per frame.',
      code: [
        ['cv::VideoCapture video("watch.mp4");', 'Opens the video file.'],
        ['if (!video.isOpened()) {\n    std::cout << "Could not open the video\\n";\n    return 1;\n}', `${c('video.isOpened()')} is false if it could not be opened.`],
        ['cv::Mat frame, gray, background;\nwhile (video.read(frame)) {', `${c('video.read(frame)')} puts the next frame in ${c('frame')}. It returns true if there was one and false at the end, so the loop stops by itself.`],
        ['    cv::cvtColor(frame, gray,\n                 cv::COLOR_BGR2GRAY);', `Changes the color type. ${c('COLOR_BGR2GRAY')} means “from blue-green-red to gray”.`],
        ['    if (background.empty()) {\n        background = gray.clone();\n    }', `Runs only on the first frame, because ${c('background')} is empty only then.`],
        ['    // compare background and gray here\n}', 'Lessons 3 to 7 go here, once per frame.']
      ],
      how: ['Frames = seconds × frames per second.', 'Seconds = frames ÷ frames per second.', 'Turn minutes into seconds first.'], trap: 'The loop runs once for each frame, not once for each second.' },
    gen(d) {
      const fps = d < 30 ? 30 : pick([24, 25, 30, 60]), s = int(2, 12);
      if (d >= 50 && chance(0.5)) { const n = s * fps, a = `${s} seconds`; return { q: `The loop ran <b>${n}</b> times. The video has ${fps} frames per second. How long is the video?`, a, w: fill(a, [`${s * 2} seconds`, `${n} seconds`, `${s + 1} seconds`], (i) => `${s + 2 + i} seconds`), why: `<p>${n} ÷ ${fps} = <b>${s}</b> seconds.</p>` }; }
      const min = d >= 65 ? 1 : 0, sec = min * 60 + s, n = sec * fps;
      return { q: `A video is <b>${min ? '1 minute and ' : ''}${s} seconds</b> long at <b>${fps}</b> frames per second. How many times does the loop run?`, a: n, w: fill(n, [s * fps + (min ? fps : 0), sec, n + fps, sec + fps], (i) => n - fps * (i + 1)), why: `<p>${min ? `1 minute and ${s} seconds = ${sec} seconds. ` : ''}${sec} × ${fps} = <b>${n}</b> times.</p>` };
    }
  });
  T({
    id: 'clone', unit: 'l8', name: 'Shared picture or real copy?',
    lesson: {
      idea: `This is a famous OpenCV trap. Writing ${c('b = a')} with pictures does <b>not</b> make a second picture. Both names point to the same pixels, like two pointers to the same memory.`,
      code: [['cv::Mat b = a;', 'One picture with two names. Change one and the other changes too.'], ['cv::Mat b = a.clone();', 'A real, separate copy.']],
      how: ['Draw one box for each real picture.', `${c('=')} writes a second name on the same box.`, `${c('.clone()')} draws a new box with the same number inside.`], trap: `Without ${c('.clone()')}, background would share its pixels with gray, and every new frame would overwrite your empty desk.` },
    gen(d) {
      const [v1, v2, v3] = sample(range(1, 24), 3).map((x) => x * 10), deep = d >= 45, k1 = chance(0.5), k2 = chance(0.5), ops = [['new', 'a', v1], [k1 ? 'clone' : 'share', 'b', 'a']];
      if (deep) ops.push([k2 ? 'clone' : 'share', 'c', 'b']);
      const who = deep ? pick(['a', 'b']) : 'a'; ops.push(['set', who, v2]);
      if (d >= 75) ops.push(['set', 'c', v3]);
      const ask = deep ? pick(['a', 'b', 'c'].filter((x) => x !== (d >= 75 ? 'c' : who))) : 'b', a = S.pictures(ops)(ask);
      const src = ops.map(([op, n, x]) => (op === 'new' ? `cv::Mat ${n} = cv::Mat(1, 1, CV_8U, cv::Scalar(${x}));` : op === 'set' ? `${n}.at<uchar>(0, 0) = ${x};` : `cv::Mat ${n} = ${x}${op === 'clone' ? '.clone()' : ''};`)).join('\n') + `\nstd::cout << (int)${ask}.at<uchar>(0, 0);`;
      const names = deep ? ['a', 'b', 'c'] : ['a', 'b'], rows = ops.map((_, i) => { const get = S.pictures(ops.slice(0, i + 1)), have = ops.slice(0, i + 1).map((o) => o[1]); return [c(src.split('\n')[i])].concat(names.map((n) => (have.includes(n) ? get(n) : ''))); });
      return { q: `${c('a')} is a tiny picture with one pixel. What does this print?`, fig: code(src), a, w: fill(a, [v1, v2].concat(d >= 75 ? [v3] : []).concat([0, v1 + v2, 255]), (i) => a + i + 1), why: `${table(['after this line'].concat(names), rows)}<p>It prints <b>${a}</b>. ${c('=')} shares the pixels; ${c('.clone()')} makes its own copy.</p>` };
    }
  });
  T({
    id: 'background', unit: 'l8', name: 'Compare with the empty desk',
    lesson: { idea: 'With two photos, the watch showed up twice: its old place and its new place. In a video, start filming with an <b>empty desk</b>, save that first frame, and compare every later frame with it. The only big change is then the object, where it is now.', how: ['First frame: the empty desk. Save it as background.', 'Every later frame: gap between background and gray.', 'You no longer need the dark check from lesson 5.'], trap: 'If the object is already there in the first frame, the program thinks it is part of the desk.' },
    gen: fromPool([
      [0, 'What should the first frame of the video show?', 'The empty desk', ['The object in the middle', 'Your hand holding the object', 'A black screen'], '<p>It is saved as the background, and every later frame is compared with it.</p>'],
      [0, `What does ${c('video.read(frame)')} return after the last frame?`, 'false, so the loop stops', ['true, and the video starts again', 'The number of frames', 'An error that stops the program'], '<p>It returns true while there is a next frame and false at the end.</p>'],
      [1, `The line ${c('if (background.empty())')} is inside the loop. How often does its body run?`, 'Once, on the first frame', ['On every frame', 'Never', 'Once per second'], '<p>After the first frame, background is no longer empty.</p>'],
      [1, 'Why does comparing with the empty desk give only one shape?', 'The object’s old places look like the empty desk again', ['The video is smaller than a photo', 'absdiff ignores old frames', 'The object is darker in a video'], '<p>Once the object leaves a place, that place matches the background again, so its gap is small.</p>'],
      [2, `Someone writes ${c('background = gray;')} without ${c('.clone()')}. What is the gap on every frame?`, '0 everywhere', ['255 everywhere', 'Right on the first frame only, then random', 'Correct: it makes no difference'], '<p>background and gray are the same picture, so you compare each frame with itself.</p>'],
      [2, 'The object is already on the desk in the first frame, then it moves away. How many shapes do you see?', 'Two: where it is now and where it started', ['One: where it is now', 'One: where it started', 'None'], '<p>The program thinks the object is part of the empty desk, so its starting place counts as changed once it leaves.</p>'],
      [2, `What does ${c('cv::COLOR_BGR2GRAY')} mean?`, 'From blue-green-red to gray', ['From gray to blue-green-red', 'Make the background gray', 'Remove two colors'], '<p>The 2 reads as “to”. OpenCV keeps colors in the order blue, green, red.</p>'],
      [3, 'Halfway through, someone switches on a lamp. What happens to the gap from then on?', 'Large parts of the desk count as changed', ['Nothing changes', 'Only the object counts as changed', 'The gap becomes 0'], '<p>The saved background is still the darker desk. Every later frame is compared with it.</p>']
    ])
  });

  /* ═════════ L9 · tracking over time ═════════ */
  T({
    id: 'speed', unit: 'l9', name: 'How far, how fast?',
    lesson: { idea: 'The distance between two centers comes from the Pythagorean theorem: d = √((x₂ − x₁)² + (y₂ − y₁)²). Speed is distance divided by time.', how: ['Subtract the x values and the y values.', 'Square both, add, take the square root.', 'Time = frames ÷ frames per second. At 30 per second, one frame lasts 1/30 of a second.'], trap: 'The answer is in pixels per second, not centimeters. The program does not know how far the camera is from the desk.' },
    gen(d) {
      const [p, q, h] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]].slice(0, d < 30 ? 2 : 4)), m = pick([5, 10]), sx = d >= 40 && chance(0.5) ? -1 : 1, dx = p * m * sx, dy = q * m, A = { x: int(20, 40) * 10, y: int(5, 20) * 10 }, B = { x: A.x + dx, y: A.y + dy }, D = S.distance(A, B);
      const base = `<p>dx = ${B.x} − ${A.x} = ${dx}, dy = ${B.y} − ${A.y} = ${dy}.</p><p>√(${Math.abs(dx)}² + ${dy}²) = √${dx * dx + dy * dy} = <b>${h * m}</b> pixels.</p>`, from = `The center goes from <b>(${A.x}, ${A.y})</b> to <b>(${B.x}, ${B.y})</b>`;
      if (d < 35 || chance(0.25)) return { q: `${from}. How far did it move?`, a: `${D} pixels`, w: fill(`${D} pixels`, [`${Math.abs(dx) + dy} pixels`, `${dx * dx + dy * dy} pixels`, `${Math.abs(dy - Math.abs(dx))} pixels`], (i) => `${D + 5 * (i + 1)} pixels`), why: base };
      const fps = 30, n = pick([5, 10, 15, 30]), v = S.speed(D, n, fps), u = (x) => `${x} pixels per second`;
      return { q: `${from} in <b>${n}</b> frames, at ${fps} frames per second. What is its speed?`, a: u(v), w: fill(u(v), [u(D * fps), u(D), u(Math.round((D / n) * 10) / 10), u((Math.abs(dx) + dy) * (fps / n))], (i) => u(v + 10 * (i + 1))), why: `${base}<p>Time = ${n} / ${fps} of a second. Speed = ${D} ÷ (${n}/${fps}) = ${D} × ${fps} / ${n} = <b>${v}</b> pixels per second.</p>` };
    }
  });
  T({
    id: 'path', unit: 'l9', name: 'Save the path and draw it',
    lesson: {
      idea: `${c('path')} is a list of centers, one per frame. After the loop, join the points with lines.`,
      code: [
        ['std::vector<cv::Point> path;   // before the loop', 'Lives <b>outside</b> the loop. If it were inside, it would start empty again on every frame.'],
        ['cv::Point center(box.x + box.width / 2,\n                 box.y + box.height / 2);', 'Inside the loop, after you have the box: make the center point.'],
        ['path.push_back(center);', `${c('push_back')} adds the new center at the end of the list.`],
        ['for (int i = 1; i < (int)path.size(); i++) {\n    cv::line(picture, path[i - 1], path[i],\n             cv::Scalar(0, 0, 255), 3);\n}', `After the loop: draw from each point to the next. ${c('picture')} is whatever you want to draw on, for example a copy of the last frame. It starts at 1 because each line needs a point before it.`]
      ],
      how: ['Before the loop: make the list.', 'In the loop: push_back the center.', 'After the loop: n points give n − 1 lines.'], trap: 'If no shape is found in a frame, skip it and do not save a point.' },
    gen(d) {
      if (chance(0.4)) {
        const n = int(10, 90), miss = d >= 40 ? int(2, 8) : 0, pts = n - miss, a = pts - 1;
        return { q: miss ? `A video has <b>${n}</b> frames. The object is missing in ${miss} of them, and those are skipped. How many lines does the drawing loop make?` : `${c('path')} has <b>${n}</b> points. How many lines does the drawing loop make?`, a, w: fill(a, [pts, pts + 1, n - 1, n], (i) => a - 1 - i), why: `<p>${miss ? `${n} − ${miss} = ${pts} points. ` : ''}Each line needs a point before it, so there is one fewer: <b>${a}</b>.</p>` };
      }
      return pathPool(d);
    }
  });
  const pathPool = fromPool([
    [0, `Where should ${c('std::vector<cv::Point> path;')} go?`, 'Before the loop', ['Inside the loop', 'After the loop', 'Inside the if that checks best'], '<p>Inside the loop it would start empty again on every frame.</p>'],
    [0, `What does ${c('path.push_back(center)')} do?`, 'Adds the center at the end of the list', ['Moves the object back', 'Replaces the last center', 'Adds the center at the front of the list'], '<p>So the list stays in time order.</p>'],
    [1, 'No shape is found in a frame. What should the program do?', 'Skip the frame and save no point', ['Save the point (0, 0)', 'Stop the program', 'Use shapes[-1]'], '<p>A false (0, 0) would draw a line to the corner of the picture.</p>'],
    [1, 'Most points are near (300, 250), but one is at (20, 900). What probably happened?', 'In that frame a speck or something else was picked', ['The object really jumped there and back', 'The video is too short', 'The list was sorted'], '<p>Set a minimum area, or ignore a point that jumps too far from the last one.</p>'],
    [2, 'Small specks are sometimes picked as the object. What is the simplest fix?', 'Start bestArea at a minimum size, such as 500', ['Start best at 500', 'Draw a thicker line', 'Remove .clone()'], `<p>Then a shape must be above 500 to win. ${c('best')} is a position in the list, so leave it at -1.</p>`],
    [2, 'Your hand moves the object in the video. What may go wrong?', 'The hand is the biggest shape, so it gets tracked', ['The background changes', 'The frames are read in the wrong order', 'Nothing: hands are ignored'], '<p>Keep other things out of the video at first.</p>'],
    [3, `The drawing loop starts at ${c('i = 0')} instead of 1. What goes wrong?`, 'The first step uses path[-1], which does not exist', ['One line too few is drawn', 'The path is drawn backwards', 'Nothing: the result is the same'], `<p>Each line goes from ${c('path[i - 1]')} to ${c('path[i]')}, so i must start at 1.</p>`]
  ]);
  T({
    id: 'order', unit: 'l9', name: 'Put the steps in order',
    lesson: { idea: 'One frame goes through the whole chain, and each step needs the result of the one before.', how: ['Prepare: read the frame, turn it gray, blur it.', 'Decide: gap with the background, threshold, remove specks.', 'Locate: find the shapes, pick the biggest, box it, save the center.'], trap: 'Specks are removed after the threshold, because opening needs a black-and-white picture.' },
    gen(d) {
      const N = S.STEPS.map((x) => x[0]), arrow = (l) => l.map((i) => N[i]).join(' → ');
      const why = `<ol>${N.map((n) => `<li>${n}</li>`).join('')}</ol>`;
      if (d < 35) { const i = int(0, 7), a = N[i + 1]; return { q: `In one frame, which step comes right after “<b>${N[i]}</b>”?`, a, w: sample(N.filter((_, k) => k !== i && k !== i + 1), 3), why }; }
      const k = lerp(d, 3, 5), l = sample(range(0, 9), k).sort((x, y) => x - y), a = arrow(l), bad = () => arrow(shuffle(l));
      const near = l.slice(); const j = int(0, k - 2); [near[j], near[j + 1]] = [near[j + 1], near[j]];
      return { q: 'Which order is right for one frame? (Some steps are left out.)', a, w: fill(a, [arrow(near)], bad), why };
    }
  });
  T({
    id: 'functions', unit: 'l9', name: 'Which function does it?',
    lesson: { idea: 'If you can name the function for every step without looking, you are ready to build the project.', how: [`${c('video.read')}, ${c('cv::cvtColor')}, ${c('cv::blur')}`, `${c('cv::absdiff')}, ${c('cv::threshold')}, ${c('cv::morphologyEx')}`, `${c('cv::findContours')}, ${c('cv::contourArea')} in your own loop, ${c('cv::boundingRect')}, ${c('path.push_back')}`], trap: 'boundingRect works out the box. rectangle draws it.' },
    gen(d) {
      const i = int(0, 9), [s, f] = S.STEPS[i], back = d >= 40 && chance(0.5), col = back ? 0 : 1, why = `<p>To ${s}: <b>${esc(f)}</b>.</p>`;
      const near = S.STEPS.filter((_, k) => k !== i && (d < 50 || Math.abs(k - i) <= 4)).map((x) => x[col]);
      return back ? { q: `What is ${c(f)} for in the tracker?`, a: s, w: sample(near, 3), why } : { q: `Which function do you use to <b>${s}</b>?`, a: f, w: sample(near, 3), why };
    }
  });

  window.EXAM_PACKS.push({
    id: 'mt', name: 'Motion Tracking in C++', short: 'TRACKING', course: 'LEARN BEFORE YOU BUILD', match: ['Motion Tracking in C++', 'MOTION TRACKING'],
    blurb: 'The project: a program that watches a video and follows one object as it moves. Nine small ideas, one per lesson. Do one or two a day.',
    units, topics
  });
})();
