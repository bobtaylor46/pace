/* CODEPACE // JAVASCRIPT TRACK
 * Same schema as python.js. Blocks use the J`` tag: write ´ (acute accent) for a backtick
 * and $\{ for a template-literal "${", because both would otherwise end or interpolate the block.
 *
 * Test helpers (js/js-harness.js): eq (deep equality), near, raises(Err, fn), await rejects(Err, promise),
 * run(inputs) and lines(inputs) in program mode. Tests may use await.
 */
(function () {
  const J = (s, ...v) => String.raw(s, ...v).replace(/´/g, '`').replace(/\$\\\{/g, '${');

  const levels = [
    /* ───────────────────────────── L01 ───────────────────────────── */
    {
      id: 'L01', code: 'FOUNDATIONS', title: 'VALUES, VARIABLES & OUTPUT',
      summary: 'console.log, const/let, numbers, strings, template literals and input.',
      concepts: [
        {
          title: 'OUTPUT & COMMENTS',
          body: J`<p>A script runs top to bottom. <code>console.log()</code> prints its arguments separated by spaces, then a newline.</p>
<ul><li><code>//</code> starts a line comment; <code>/* … */</code> wraps a block comment.</li>
<li>End statements with <code>;</code>. JavaScript can insert them for you, but being explicit avoids surprises.</li></ul>`,
          ex: J`// comments explain intent
console.log("Hello");
console.log("a", "b", "c");
console.log("a" + "-" + "b");
/* block comment */
console.log(1, true, null);`
        },
        {
          title: 'CONST, LET & TYPES',
          body: J`<p>Declare with <code>const</code> by default; use <code>let</code> only when the name must be reassigned. (Avoid the old <code>var</code>.)</p>
<ul><li>Primitive types: <code>number</code> (integers and decimals are the same type), <code>string</code>, <code>boolean</code>, <code>null</code>, <code>undefined</code>.</li>
<li><code>typeof x</code> tells you the type. A declared but unassigned variable is <code>undefined</code>.</li></ul>`,
          ex: J`const name = "Ada";
let age = 36;
age = age + 1;
console.log(name, age, typeof name, typeof age);
console.log(typeof true, typeof undefined, typeof null); // "object" for null is a historic quirk
let later;
console.log(later);`
        },
        {
          title: 'NUMBERS & MATH',
          body: J`<p>Operators: <code>+ - * / % **</code>. <code>/</code> keeps decimals: <code>7 / 2</code> is <code>3.5</code>; use <code>Math.floor</code> for whole-number division.</p>
<ul><li><code>Number("42")</code> converts text; bad text gives <code>NaN</code> ("not a number").</li>
<li><code>+</code> with a string concatenates: <code>"5" + 3</code> is <code>"53"</code>.</li>
<li><code>x.toFixed(2)</code> rounds for display and returns a <b>string</b>.</li></ul>`,
          ex: J`console.log(7 / 2, Math.floor(7 / 2), 7 % 2, 2 ** 10);
console.log(0.1 + 0.2, (0.1 + 0.2).toFixed(2));
console.log(Number("42") + 1, Number("abc"), "5" + 3, "5" * 3);`
        },
        {
          title: 'STRINGS & INPUT',
          body: J`<p>Template literals use backticks and embed values: <code>´$\{name} is $\{age}´</code>.</p>
<ul><li><code>s.length</code>, <code>s[0]</code>, <code>s.at(-1)</code>, <code>s.slice(start, end)</code>; methods like <code>trim()</code>, <code>toUpperCase()</code>, <code>includes()</code> return new values.</li>
<li><code>s.split(" ")</code> gives an array of pieces; index it with <code>[0]</code>.</li>
<li>In this course <code>input()</code> reads one line of STDIN as a <b>string</b> (like <code>prompt()</code> in browsers). Convert it with <code>Number()</code> before doing maths.</li></ul>`,
          ex: J`const s = "  JavaScript Lab  ";
const clean = s.trim();
console.log(clean.toUpperCase(), clean.length, clean[0], clean.slice(-3));
const words = clean.split(" ");
console.log(words[0], "/", words[1]);
const price = 4.5;
const qty = Number(input());
console.log(´$\{qty} x $\{price.toFixed(2)} = $\{(qty * price).toFixed(2)}´);`,
          stdin: '3'
        }
      ],
      quiz: [
        { q: 'What is <code>Math.floor(7 / 2)</code>?', opts: ['3.5', '3', '4', '1'], a: 1, why: '7 / 2 is 3.5; Math.floor rounds down.' },
        { q: 'What does <code>typeof input()</code> give?', opts: ['"number"', '"string"', '"object"', 'depends on what was typed'], a: 1, why: 'input() always returns text.' },
        { q: 'What is <code>"5" + 3</code>?', opts: ['8', '"53"', 'NaN', 'an error'], a: 1, why: 'With a string involved, + concatenates.' },
        { q: 'What does <code>(2 / 8).toFixed(2)</code> return?', opts: ['the string "0.25"', 'the number 0.25', '"0.3"', '0.250'], a: 0, why: 'toFixed formats for display and returns a string.' }
      ],
      drills: [
        {
          id: 'd1', tier: 1, title: 'BOOT SEQUENCE', mode: 'program',
          prompt: J`<p>Print exactly two lines:</p><pre>Hello, CODEPACE
Level 1 online</pre>`,
          starter: J`// print two lines
`,
          tests: [['prints the two exact lines', J`eq(run([]), "Hello, CODEPACE\nLevel 1 online\n")`]],
          hint: 'Two console.log() calls. Watch capitalisation and the comma.',
          solution: J`console.log("Hello, CODEPACE");
console.log("Level 1 online");`
        },
        {
          id: 'd2', tier: 1, title: 'KM → MILES', mode: 'program', stdin: '42.195',
          prompt: J`<p>Read a distance in km. Print it in miles (1 km = 0.621371 mi) with 2 decimals, echoing the input exactly as typed:</p><pre>42.195 km = 26.22 mi</pre>`,
          starter: J`const text = input();
// convert text to a number, then print the result
`,
          tests: [
            ['42.195 → 26.22', J`eq(run(["42.195"]).trim(), "42.195 km = 26.22 mi")`],
            ['5 → 3.11', J`eq(run(["5"]).trim(), "5 km = 3.11 mi")`],
            ['0 → 0.00', J`eq(run(["0"]).trim(), "0 km = 0.00 mi")`]
          ],
          hint: 'const km = Number(text); then a template literal with (km * 0.621371).toFixed(2).',
          solution: J`const text = input();
const km = Number(text);
console.log(´$\{text} km = $\{(km * 0.621371).toFixed(2)} mi´);`
        },
        {
          id: 'd3', tier: 2, title: 'CLOCK SPLIT', mode: 'program', stdin: '3725',
          prompt: J`<p>Read a whole number of seconds. Print hours, minutes and seconds:</p><pre>3725  →  1h 2m 5s</pre>`,
          starter: J`const seconds = Number(input());
`,
          tests: [
            ['3725 → 1h 2m 5s', J`eq(run(["3725"]).trim(), "1h 2m 5s")`],
            ['59 → 0h 0m 59s', J`eq(run(["59"]).trim(), "0h 0m 59s")`],
            ['86399 → 23h 59m 59s', J`eq(run(["86399"]).trim(), "23h 59m 59s")`]
          ],
          hint: 'hours = Math.floor(seconds / 3600). Then split the remainder (seconds % 3600) the same way with 60.',
          solution: J`const seconds = Number(input());
const hours = Math.floor(seconds / 3600);
const minutes = Math.floor((seconds % 3600) / 60);
const secs = seconds % 60;
console.log(´$\{hours}h $\{minutes}m $\{secs}s´);`
        },
        {
          id: 'd4', tier: 3, title: 'ID BADGE', mode: 'program', stdin: '  grace hopper ',
          prompt: J`<p>Read a full name "first last" (stray outer spaces, any case). Print:</p><pre>Initials: G.H.
Handle: hopper_g</pre><p>Handle = last name lowercase, underscore, first initial lowercase.</p>`,
          starter: J`const full = input();
`,
          tests: [
            ['grace hopper', J`eq(lines(["  grace hopper "]), ["Initials: G.H.", "Handle: hopper_g"])`],
            ['Ada Lovelace', J`eq(lines(["Ada Lovelace"]), ["Initials: A.L.", "Handle: lovelace_a"])`],
            ['ALAN TURING', J`eq(lines(["ALAN TURING"]), ["Initials: A.T.", "Handle: turing_a"])`]
          ],
          hint: 'const parts = full.trim().split(" "); parts[0][0] is the first letter of the first name.',
          solution: J`const full = input();
const parts = full.trim().split(" ");
const first = parts[0];
const last = parts[1];
console.log(´Initials: $\{first[0].toUpperCase()}.$\{last[0].toUpperCase()}.´);
console.log(´Handle: $\{last.toLowerCase()}_$\{first[0].toLowerCase()}´);`
        }
      ],
      project: {
        title: 'RECEIPT PRINTER', mode: 'program', stdin: 'Coffee\n4.50\n3\n8',
        brief: J`<p>Read four lines: item name, unit price, quantity, tax rate in percent. Print:</p>
<pre>ITEM: Coffee
QTY: 3 @ 4.50
SUBTOTAL: 13.50
TAX (8%): 1.08
TOTAL: 14.58</pre><p>Money always has 2 decimals; the tax line shows the rate exactly as typed.</p>`,
        starter: J`const name = input();
const price = Number(input());
// read quantity and tax rate next
`,
        milestones: [
          {
            title: 'HEADER LINES', desc: 'Read all four inputs; print ITEM and QTY.',
            tests: [
              ['ITEM line', J`eq(lines(["Coffee", "4.50", "3", "8"])[0], "ITEM: Coffee")`],
              ['QTY line', J`eq(lines(["Coffee", "4.50", "3", "8"])[1], "QTY: 3 @ 4.50")`],
              ['second order', J`eq(lines(["Notebook", "2.25", "4", "5"]).slice(0, 2), ["ITEM: Notebook", "QTY: 4 @ 2.25"])`]
            ]
          },
          {
            title: 'SUBTOTAL', desc: 'Price × quantity.',
            tests: [
              ['SUBTOTAL 13.50', J`eq(lines(["Coffee", "4.50", "3", "8"]).includes("SUBTOTAL: 13.50"), true)`],
              ['SUBTOTAL 9.00', J`eq(lines(["Notebook", "2.25", "4", "5"]).includes("SUBTOTAL: 9.00"), true)`]
            ]
          },
          {
            title: 'TAX & TOTAL', desc: 'Tax with the typed rate, then the grand total.',
            tests: [
              ['coffee receipt', J`eq(lines(["Coffee", "4.50", "3", "8"]), ["ITEM: Coffee", "QTY: 3 @ 4.50", "SUBTOTAL: 13.50", "TAX (8%): 1.08", "TOTAL: 14.58"])`],
              ['notebook receipt', J`eq(lines(["Notebook", "2.25", "4", "5"]), ["ITEM: Notebook", "QTY: 4 @ 2.25", "SUBTOTAL: 9.00", "TAX (5%): 0.45", "TOTAL: 9.45"])`]
            ]
          }
        ],
        hint: 'Keep the rate text for printing and Number(rateText) for maths: tax = subtotal * rate / 100.',
        solution: J`const name = input();
const price = Number(input());
const qty = Number(input());
const rateText = input();
const subtotal = price * qty;
const tax = subtotal * Number(rateText) / 100;
console.log(´ITEM: $\{name}´);
console.log(´QTY: $\{qty} @ $\{price.toFixed(2)}´);
console.log(´SUBTOTAL: $\{subtotal.toFixed(2)}´);
console.log(´TAX ($\{rateText}%): $\{tax.toFixed(2)}´);
console.log(´TOTAL: $\{(subtotal + tax).toFixed(2)}´);`
      }
    },

    /* ───────────────────────────── L02 ───────────────────────────── */
    {
      id: 'L02', code: 'CONTROL FLOW', title: 'DECISIONS & LOOPS',
      summary: 'Strict equality, truthiness, if/else, switch, while and for loops.',
      concepts: [
        {
          title: 'COMPARISONS & TRUTHINESS',
          body: J`<p>Always compare with <code>===</code> and <code>!==</code>: they check type and value. The loose <code>==</code> converts types first (<code>5 == "5"</code> is true), which hides bugs.</p>
<ul><li>Combine with <code>&amp;&amp;</code>, <code>||</code>, <code>!</code>. They short-circuit.</li>
<li>Falsy values: <code>false 0 "" null undefined NaN</code>. Everything else is truthy, even <code>[]</code> and <code>"0"</code>.</li>
<li><code>a ?? b</code> gives b only when a is null/undefined; <code>a || b</code> also replaces 0 and "".</li></ul>`,
          ex: J`const x = 42;
console.log(x > 10, x === 42, x !== 42);
console.log(5 == "5", 5 === "5");
console.log(x >= 0 && x <= 100, !(x > 50 || x < 0));
console.log(Boolean(""), Boolean("hi"), Boolean(0), Boolean([]));
console.log(null ?? "default", 0 || "fallback", 0 ?? "kept");`
        },
        {
          title: 'IF / ELSE & SWITCH',
          body: J`<p><code>if (cond) { … } else if (cond) { … } else { … }</code> runs the first matching branch. The ternary <code>cond ? a : b</code> picks a value.</p>
<p><code>switch</code> compares one value with <code>===</code> against cases; each case needs <code>break</code> or it falls through to the next.</p>`,
          ex: J`const temp = Number(input());
if (temp >= 30) {
  console.log("hot");
} else if (temp >= 15) {
  console.log("mild");
} else {
  console.log("cold");
}
const parity = temp % 2 === 0 ? "even" : "odd";
switch (parity) {
  case "even":
    console.log("even degrees");
    break;
  default:
    console.log("odd degrees");
}`,
          stdin: '22'
        },
        {
          title: 'WHILE LOOPS',
          body: J`<p><code>while (cond) { … }</code> repeats while cond is truthy; something inside must change it. <code>break</code> exits; <code>continue</code> skips to the next round. <code>x++</code>, <code>x += 2</code>, <code>x *= 3</code> update in place.</p>`,
          ex: J`let n = 1;
while (n < 100) {
  n *= 3;
}
console.log("first power of 3 above 100:", n);
let count = 0;
while (true) {
  count++;
  if (count === 5) break;
}
console.log("stopped at", count);`
        },
        {
          title: 'FOR LOOPS',
          body: J`<p>The classic loop: <code>for (let i = 0; i &lt; n; i++) { … }</code> (start; keep going while; step). <code>for (const ch of "abc")</code> visits each item of a string or array.</p>
<p>Accumulator pattern: start a total at 0 (or "" for text) and add inside the loop.</p>`,
          ex: J`let total = 0;
for (let i = 1; i <= 10; i++) {
  total += i;
}
console.log("sum 1..10 =", total);
let out = "";
for (let i = 10; i > 0; i -= 3) out += i + " ";
console.log(out);
for (const ch of "loop") console.log(ch.toUpperCase());`
        }
      ],
      quiz: [
        { q: '<code>5 == "5"</code> and <code>5 === "5"</code> are…', opts: ['true, true', 'true, false', 'false, false', 'false, true'], a: 1, why: '== converts types first; === does not.' },
        { q: 'In JavaScript, <code>-3 % 2</code> is…', opts: ['1', '-1', '0', 'NaN'], a: 1, why: 'JS % keeps the sign of the left side, so test oddness with n % 2 !== 0.' },
        { q: 'Which value is falsy?', opts: ['"0"', '[]', '0', '"false"'], a: 2, why: 'Only the number 0 is falsy; non-empty strings and all arrays are truthy.' },
        { q: '<code>for (let i = 2; i &lt; 10; i += 3)</code> visits…', opts: ['2 5 8', '2 5 8 11', '3 6 9', '2 4 6 8'], a: 0, why: 'Start 2, add 3, stop before 10.' }
      ],
      drills: [
        {
          id: 'd1', tier: 1, title: 'PARITY CHECK', mode: 'program', stdin: '-3',
          prompt: J`<p>Read an integer and print <code>even</code> or <code>odd</code>. Negative numbers count too.</p>`,
          starter: J`const n = Number(input());
`,
          tests: [
            ['4 → even', J`eq(run(["4"]).trim(), "even")`],
            ['7 → odd', J`eq(run(["7"]).trim(), "odd")`],
            ['0 → even', J`eq(run(["0"]).trim(), "even")`],
            ['-3 → odd', J`eq(run(["-3"]).trim(), "odd")`]
          ],
          hint: 'In JS, -3 % 2 is -1, so test n % 2 === 0 for even rather than n % 2 === 1 for odd.',
          solution: J`const n = Number(input());
console.log(n % 2 === 0 ? "even" : "odd");`
        },
        {
          id: 'd2', tier: 2, title: 'GRADE BANDS', mode: 'program', stdin: '85',
          prompt: J`<p>Read a score. Print <code>A</code> (90+), <code>B</code> (80+), <code>C</code> (70+), <code>D</code> (60+) or <code>F</code>. Outside 0–100 print <code>invalid</code>.</p>`,
          starter: J`const score = Number(input());
`,
          tests: [
            ['A/B boundaries', J`eq(["95", "90", "89", "80"].map((s) => run([s]).trim()), ["A", "A", "B", "B"])`],
            ['C, D, F', J`eq(["72", "60", "59", "0"].map((s) => run([s]).trim()), ["C", "D", "F", "F"])`],
            ['out of range', J`eq(["101", "-1"].map((s) => run([s]).trim()), ["invalid", "invalid"])`]
          ],
          hint: 'Check invalid first, then go from the highest band down with else if.',
          solution: J`const score = Number(input());
if (score < 0 || score > 100) {
  console.log("invalid");
} else if (score >= 90) {
  console.log("A");
} else if (score >= 80) {
  console.log("B");
} else if (score >= 70) {
  console.log("C");
} else if (score >= 60) {
  console.log("D");
} else {
  console.log("F");
}`
        },
        {
          id: 'd3', tier: 2, title: 'MULTIPLES SUM', mode: 'program', stdin: '10',
          prompt: J`<p>Read <code>n</code>. Print the sum of all natural numbers <b>below</b> n divisible by 3 or 5. (10 → 3+5+6+9 = 23)</p>`,
          starter: J`const n = Number(input());
let total = 0;
`,
          tests: [
            ['10 → 23', J`eq(run(["10"]).trim(), "23")`],
            ['1 → 0', J`eq(run(["1"]).trim(), "0")`],
            ['16 → 60', J`eq(run(["16"]).trim(), "60")`],
            ['1000 → 233168', J`eq(run(["1000"]).trim(), "233168")`]
          ],
          hint: 'for (let i = 0; i < n; i++) { if (i % 3 === 0 || i % 5 === 0) total += i; }',
          solution: J`const n = Number(input());
let total = 0;
for (let i = 0; i < n; i++) {
  if (i % 3 === 0 || i % 5 === 0) total += i;
}
console.log(total);`
        },
        {
          id: 'd4', tier: 3, title: 'COLLATZ STEPS', mode: 'program', stdin: '6',
          prompt: J`<p>Read a positive integer n. Repeat: even → halve it; odd → 3n + 1. Print the number of steps to reach 1.</p><pre>6 → 3 → 10 → 5 → 16 → 8 → 4 → 2 → 1   (8 steps)</pre>`,
          starter: J`let n = Number(input());
let steps = 0;
`,
          tests: [
            ['6 → 8', J`eq(run(["6"]).trim(), "8")`],
            ['1 → 0', J`eq(run(["1"]).trim(), "0")`],
            ['7 → 16', J`eq(run(["7"]).trim(), "16")`],
            ['27 → 111', J`eq(run(["27"]).trim(), "111")`]
          ],
          hint: 'while (n !== 1) { … steps++; }',
          solution: J`let n = Number(input());
let steps = 0;
while (n !== 1) {
  n = n % 2 === 0 ? n / 2 : 3 * n + 1;
  steps++;
}
console.log(steps);`
        }
      ],
      project: {
        title: 'NUMBER ANALYZER', mode: 'program', stdin: '28',
        brief: J`<p>Read an integer n and print:</p>
<pre>DIVISORS: 1 2 4 7 14 28
PRIME: no
PERFECT: yes</pre>
<p>A prime has exactly two divisors; a perfect number equals the sum of its divisors excluding itself. If n ≤ 0 print only <code>INVALID</code>.</p>`,
        starter: J`const n = Number(input());
`,
        milestones: [
          {
            title: 'DIVISOR SCAN', desc: 'DIVISORS line, ascending, space-separated.',
            tests: [
              ['6', J`eq(lines(["6"])[0], "DIVISORS: 1 2 3 6")`],
              ['7', J`eq(lines(["7"])[0], "DIVISORS: 1 7")`],
              ['1', J`eq(lines(["1"])[0], "DIVISORS: 1")`]
            ]
          },
          {
            title: 'PRIMALITY', desc: 'Second line PRIME: yes/no.',
            tests: [
              ['7 is prime', J`eq(lines(["7"])[1], "PRIME: yes")`],
              ['6 and 1 are not', J`eq([lines(["6"])[1], lines(["1"])[1]], ["PRIME: no", "PRIME: no"])`],
              ['97 is prime', J`eq(lines(["97"])[1], "PRIME: yes")`]
            ]
          },
          {
            title: 'PERFECTION & GUARD', desc: 'Third line PERFECT: yes/no; n ≤ 0 prints only INVALID.',
            tests: [
              ['6 and 28 perfect', J`eq([lines(["6"])[2], lines(["28"])[2]], ["PERFECT: yes", "PERFECT: yes"])`],
              ['1 and 12 not perfect', J`eq([lines(["1"])[2], lines(["12"])[2]], ["PERFECT: no", "PERFECT: no"])`],
              ['full report 28', J`eq(lines(["28"]), ["DIVISORS: 1 2 4 7 14 28", "PRIME: no", "PERFECT: yes"])`],
              ['0 and -5 invalid', J`eq([lines(["0"]), lines(["-5"])], [["INVALID"], ["INVALID"]])`]
            ]
          }
        ],
        hint: 'One loop from 1 to n can build the divisor text, count divisors and sum the proper ones together.',
        solution: J`const n = Number(input());
if (n <= 0) {
  console.log("INVALID");
} else {
  let text = "";
  let count = 0;
  let properSum = 0;
  for (let d = 1; d <= n; d++) {
    if (n % d === 0) {
      text += " " + d;
      count++;
      if (d !== n) properSum += d;
    }
  }
  console.log("DIVISORS:" + text);
  console.log("PRIME: " + (count === 2 ? "yes" : "no"));
  console.log("PERFECT: " + (properSum === n ? "yes" : "no"));
}`
      }
    },

    /* ───────────────────────────── L03 ───────────────────────────── */
    {
      id: 'L03', code: 'DATA STRUCTURES', title: 'ARRAYS, OBJECTS, MAPS & SETS',
      summary: 'Store, sort, count and group data with the built-in collections.',
      concepts: [
        {
          title: 'ARRAYS',
          body: J`<p>An array is an ordered list: <code>const nums = [3, 1, 2]</code>. <code>const</code> stops reassignment, not changes to the contents.</p>
<ul><li><code>push</code>/<code>pop</code> at the end, <code>length</code>, <code>includes</code>, <code>indexOf</code>, <code>slice(a, b)</code> (copy), <code>join(sep)</code>.</li>
<li><code>"5 3 9".split(" ").map(Number)</code> turns a line of text into numbers.</li>
<li>Spread an array into arguments: <code>Math.max(...nums)</code>.</li></ul>`,
          ex: J`const nums = "5 3 9 1".split(" ").map(Number);
nums.push(7);
console.log(nums, nums.length, Math.min(...nums), Math.max(...nums));
console.log(nums.includes(9), nums.indexOf(9), nums.slice(1, 3));
console.log(["a", "b", "c"].join("-"));`
        },
        {
          title: 'SORTING & LOOPING',
          body: J`<p><code>arr.sort()</code> sorts <b>in place</b> and, without a compare function, compares items <b>as strings</b>: <code>[10, 9, 1].sort()</code> gives <code>[1, 10, 9]</code>. For numbers pass <code>(a, b) =&gt; a - b</code>. Copy first with <code>[...arr]</code> if you need the original.</p>
<p>Loop with <code>for (const x of arr)</code>, or <code>for (const [i, x] of arr.entries())</code> when you need the index.</p>`,
          ex: J`const nums = [10, 9, 1, 100];
console.log([...nums].sort());
console.log([...nums].sort((a, b) => a - b));
for (const [i, n] of nums.entries()) console.log(i, n);
let total = 0;
for (const n of nums) total += n;
console.log("total", total, "original untouched:", nums);`
        },
        {
          title: 'OBJECTS & MAPS',
          body: J`<p>An object maps string keys to values: <code>counts[word] = (counts[word] ?? 0) + 1</code> is the counting pattern. <code>Object.keys(o)</code> / <code>Object.entries(o)</code> list it.</p>
<p>A <code>Map</code> accepts any key type, keeps insertion order and has <code>get</code>, <code>set</code>, <code>has</code>, <code>size</code>. Prefer it for lookup tables built at run time.</p>`,
          ex: J`const counts = {};
for (const w of "the cat and the hat".split(" ")) {
  counts[w] = (counts[w] ?? 0) + 1;
}
console.log(counts);
for (const word of Object.keys(counts).sort()) console.log(word, counts[word]);
const m = new Map();
m.set("x", 1).set("y", 2);
console.log(m.get("x"), m.has("z"), m.size);`
        },
        {
          title: 'SETS, DESTRUCTURING & SPREAD',
          body: J`<p>A <code>Set</code> stores unique values with fast <code>has</code>. Destructuring unpacks: <code>const [a, b, ...rest] = arr</code>, <code>const { name, age = 0 } = obj</code>. Spread <code>...</code> copies or merges arrays and objects.</p>`,
          ex: J`const [first, second, ...rest] = [3, 4, 5, 6];
console.log(first, second, rest);
const { name, age = 0 } = { name: "Ada" };
console.log(name, age);
const seen = new Set("mississippi");
console.log([...seen].sort().join(""));
const a = new Set([1, 2, 3]), b = new Set([2, 3, 4]);
console.log([...a].filter((x) => b.has(x)), { ...{ x: 1 }, y: 2 });`
        }
      ],
      quiz: [
        { q: 'What does <code>[10, 9, 1].sort()</code> produce?', opts: ['[1, 9, 10]', '[1, 10, 9]', '[10, 9, 1]', 'an error'], a: 1, why: 'Without a compare function, items are compared as strings.' },
        { q: '<code>counts.missing ?? 0</code> when the key is absent is…', opts: ['undefined', '0', 'null', 'an error'], a: 1, why: 'Missing keys read as undefined, and ?? replaces it with 0.' },
        { q: '<code>new Set([1, 1, 2, 2, 3]).size</code> is…', opts: ['5', '3', '2', '1'], a: 1, why: 'Sets keep unique values only.' },
        { q: 'After <code>const [a, ...b] = [1, 2, 3]</code>, b is…', opts: ['2', '[2, 3]', '[1, 2, 3]', '3'], a: 1, why: 'The rest pattern collects the remaining items into an array.' }
      ],
      drills: [
        {
          id: 'd1', tier: 1, title: 'SERIES STATS', mode: 'program', stdin: '4 8 1 9 3',
          prompt: J`<p>Read a line of space-separated integers. Print:</p><pre>MIN: 1
MAX: 9
MEAN: 5.00</pre>`,
          starter: J`const nums = input().split(" ").map(Number);
`,
          tests: [
            ['4 8 1 9 3', J`eq(lines(["4 8 1 9 3"]), ["MIN: 1", "MAX: 9", "MEAN: 5.00"])`],
            ['single value', J`eq(lines(["7"]), ["MIN: 7", "MAX: 7", "MEAN: 7.00"])`],
            ['negatives', J`eq(lines(["-2 2 3"]), ["MIN: -2", "MAX: 3", "MEAN: 1.00"])`],
            ['fractional mean', J`eq(lines(["1 2"])[2], "MEAN: 1.50")`]
          ],
          hint: 'Math.min(...nums); sum with a loop; mean = sum / nums.length.',
          solution: J`const nums = input().split(" ").map(Number);
let sum = 0;
for (const n of nums) sum += n;
console.log(´MIN: $\{Math.min(...nums)}´);
console.log(´MAX: $\{Math.max(...nums)}´);
console.log(´MEAN: $\{(sum / nums.length).toFixed(2)}´);`
        },
        {
          id: 'd2', tier: 2, title: 'DEDUPE STREAM', mode: 'program', stdin: 'a b a c b',
          prompt: J`<p>Read a line of words. Print the distinct words in first-seen order, space-separated.</p><pre>a b a c b  →  a b c</pre>`,
          starter: J`const words = input().split(" ");
`,
          tests: [
            ['a b a c b', J`eq(run(["a b a c b"]).trim(), "a b c")`],
            ['all same', J`eq(run(["x x x"]).trim(), "x")`],
            ['order kept', J`eq(run(["zeta alpha zeta beta alpha"]).trim(), "zeta alpha beta")`]
          ],
          hint: 'A Set keeps insertion order: [...new Set(words)].',
          solution: J`const words = input().split(" ");
console.log([...new Set(words)].join(" "));`
        },
        {
          id: 'd3', tier: 2, title: 'WORD FREQUENCY', mode: 'program', stdin: 'The cat the hat',
          prompt: J`<p>Read a line. Count words case-insensitively; print <code>word: count</code> for each distinct word, alphabetically.</p>`,
          starter: J`const words = input().toLowerCase().split(" ");
const counts = {};
`,
          tests: [
            ['The cat the hat', J`eq(lines(["The cat the hat"]), ["cat: 1", "hat: 1", "the: 2"])`],
            ['single word', J`eq(lines(["Hello"]), ["hello: 1"])`],
            ['mixed case', J`eq(lines(["b A a B c"]), ["a: 2", "b: 2", "c: 1"])`]
          ],
          hint: 'counts[w] = (counts[w] ?? 0) + 1, then loop over Object.keys(counts).sort().',
          solution: J`const words = input().toLowerCase().split(" ");
const counts = {};
for (const w of words) counts[w] = (counts[w] ?? 0) + 1;
for (const w of Object.keys(counts).sort()) console.log(´$\{w}: $\{counts[w]}´);`
        },
        {
          id: 'd4', tier: 3, title: 'ANAGRAM GROUPS', mode: 'program', stdin: 'listen silent enlist google tinsel banana',
          prompt: J`<p>Read a line of words. Group anagrams; print one group per line (words in input order, groups by first appearance).</p><pre>listen silent enlist tinsel
google
banana</pre>`,
          starter: J`const words = input().split(" ");
`,
          tests: [
            ['example', J`eq(lines(["listen silent enlist google tinsel banana"]), ["listen silent enlist tinsel", "google", "banana"])`],
            ['pairs', J`eq(lines(["ab ba cd dc ab"]), ["ab ba ab", "cd dc"])`],
            ['no anagrams', J`eq(lines(["one two"]), ["one", "two"])`]
          ],
          hint: 'Key for a word: [...word].sort().join(""). A Map from key to array keeps first-appearance order.',
          solution: J`const words = input().split(" ");
const groups = new Map();
for (const w of words) {
  const key = [...w].sort().join("");
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(w);
}
for (const group of groups.values()) console.log(group.join(" "));`
        }
      ],
      project: {
        title: 'INVENTORY LEDGER', mode: 'program', stdin: 'ADD apple 5\nADD pear 2\nREMOVE apple 2\nQUERY apple\nREPORT\nEND',
        brief: J`<p>A command-driven stock tracker. Read commands until <code>END</code>:</p>
<ul><li><code>ADD name qty</code> adds stock.</li>
<li><code>REMOVE name qty</code>; if there isn't enough print <code>ERROR: insufficient name</code> and change nothing.</li>
<li><code>QUERY name</code> prints <code>name: qty</code> (0 if unknown).</li>
<li><code>REPORT</code> prints items with qty &gt; 0 alphabetically as <code>name: qty</code>, then <code>TOTAL: n</code>; or just <code>EMPTY</code>.</li></ul>`,
        starter: J`const stock = new Map();
while (true) {
  const line = input();
  if (line === "END") break;
  const [cmd, name, qtyText] = line.split(" ");
  // handle each command
}
`,
        milestones: [
          {
            title: 'ADD & QUERY', desc: 'Track additions; QUERY prints the quantity.',
            tests: [
              ['add then query', J`eq(lines(["ADD apple 5", "ADD apple 3", "QUERY apple", "END"]), ["apple: 8"])`],
              ['unknown is 0', J`eq(lines(["QUERY pear", "END"]), ["pear: 0"])`]
            ]
          },
          {
            title: 'REMOVE & GUARD', desc: 'Remove stock; refuse to go below zero.',
            tests: [
              ['remove', J`eq(lines(["ADD apple 5", "REMOVE apple 2", "QUERY apple", "END"]), ["apple: 3"])`],
              ['insufficient', J`eq(lines(["ADD apple 1", "REMOVE apple 2", "QUERY apple", "END"]), ["ERROR: insufficient apple", "apple: 1"])`],
              ['remove unknown', J`eq(lines(["REMOVE kiwi 1", "END"]), ["ERROR: insufficient kiwi"])`]
            ]
          },
          {
            title: 'REPORT', desc: 'Sorted report with total; EMPTY when nothing is in stock.',
            tests: [
              ['report', J`eq(lines(["ADD pear 2", "ADD apple 5", "REMOVE apple 2", "REPORT", "END"]), ["apple: 3", "pear: 2", "TOTAL: 5"])`],
              ['zero items hidden', J`eq(lines(["ADD fig 1", "REMOVE fig 1", "ADD date 4", "REPORT", "END"]), ["date: 4", "TOTAL: 4"])`],
              ['empty', J`eq(lines(["REPORT", "ADD fig 1", "REMOVE fig 1", "REPORT", "END"]), ["EMPTY", "EMPTY"])`]
            ]
          }
        ],
        hint: 'stock.get(name) ?? 0 handles unknown items. Remember Number(qtyText). For REPORT, filter names with qty > 0 and sort them first.',
        solution: J`const stock = new Map();
while (true) {
  const line = input();
  if (line === "END") break;
  const [cmd, name, qtyText] = line.split(" ");
  const qty = Number(qtyText);
  const have = stock.get(name) ?? 0;
  if (cmd === "ADD") {
    stock.set(name, have + qty);
  } else if (cmd === "REMOVE") {
    if (have < qty) console.log(´ERROR: insufficient $\{name}´);
    else stock.set(name, have - qty);
  } else if (cmd === "QUERY") {
    console.log(´$\{name}: $\{have}´);
  } else if (cmd === "REPORT") {
    const names = [...stock.keys()].filter((n) => stock.get(n) > 0).sort();
    if (names.length === 0) {
      console.log("EMPTY");
    } else {
      let total = 0;
      for (const n of names) {
        console.log(´$\{n}: $\{stock.get(n)}´);
        total += stock.get(n);
      }
      console.log(´TOTAL: $\{total}´);
    }
  }
}`
      }
    },

    /* ───────────────────────────── L04 ───────────────────────────── */
    {
      id: 'L04', code: 'FUNCTIONS', title: 'FUNCTIONS, CLOSURES & RECURSION',
      summary: 'Reusable, testable units. From here on drills call your functions directly.',
      concepts: [
        {
          title: 'DECLARING FUNCTIONS',
          body: J`<p>Two common forms: <code>function area(w, h) { return w * h; }</code> and the arrow <code>const area = (w, h) =&gt; w * h;</code> (a one-expression arrow returns it automatically).</p>
<p>Without <code>return</code> a function returns <code>undefined</code>. <b>Return, don't log</b>: the checker inspects return values.</p>`,
          ex: J`function area(width, height) {
  return width * height;
}
const double = (x) => x * 2;
const greet = (name) => {
  console.log("hi", name); // logs, returns undefined
};
console.log(area(3, 4), double(21));
console.log(greet("Ada"));`
        },
        {
          title: 'PARAMETERS',
          body: J`<p>Defaults: <code>function power(x, exp = 2)</code>. Rest parameters collect extra arguments: <code>function total(...nums)</code>. JavaScript has no keyword arguments; for many options pass an object and destructure it: <code>function fmt(n, { digits = 2 } = {})</code>.</p>`,
          ex: J`function power(x, exp = 2) {
  return x ** exp;
}
function total(...nums) {
  let s = 0;
  for (const n of nums) s += n;
  return s;
}
function fmt(n, { digits = 2, unit = "" } = {}) {
  return n.toFixed(digits) + unit;
}
console.log(power(5), power(2, 10), total(1, 2, 3, 4));
console.log(fmt(3.14159), fmt(3.14159, { digits: 4, unit: " rad" }));`
        },
        {
          title: 'SCOPE & CLOSURES',
          body: J`<p><code>let</code> and <code>const</code> are block-scoped: they exist only inside the nearest <code>{ }</code>. A function remembers the variables around it when it was created; that bundle is a <b>closure</b>, and it is how JS keeps private state.</p>`,
          ex: J`function makeCounter() {
  let count = 0;
  return () => {
    count += 1;
    return count;
  };
}
const a = makeCounter();
const b = makeCounter();
console.log(a(), a(), a(), b());
if (true) {
  const inside = "block";
}
console.log(typeof inside);`
        },
        {
          title: 'RECURSION & CALLBACKS',
          body: J`<p>A recursive function calls itself on a smaller problem and stops at a <b>base case</b>. Functions are values: pass them as callbacks, e.g. a compare function for <code>sort</code>. <code>Array.isArray(x)</code> tests for arrays.</p>`,
          ex: J`function factorial(n) {
  if (n <= 1) return 1; // base case
  return n * factorial(n - 1);
}
console.log(factorial(5));
const pairs = [["b", 2], ["a", 3], ["c", 1]];
console.log([...pairs].sort((p, q) => p[1] - q[1]));
console.log([...pairs].sort((p, q) => q[1] - p[1] || (p[0] < q[0] ? -1 : 1)));
console.log(Array.isArray(pairs), Array.isArray("no"));`
        }
      ],
      quiz: [
        { q: 'A function without <code>return</code> returns…', opts: ['0', 'null', 'undefined', 'an error'], a: 2, why: 'Falling off the end returns undefined.' },
        { q: 'Given <code>function f(a, b = 2)</code>, b in <code>f(1)</code> is…', opts: ['1', '2', 'undefined', 'null'], a: 1, why: 'Missing arguments take their default.' },
        { q: 'What does <code>const sq = (x) =&gt; x * x</code> return for <code>sq(3)</code>?', opts: ['undefined', '9', '"x * x"', '6'], a: 1, why: 'A single-expression arrow function returns that expression.' },
        { q: 'A closure is…', opts: ['a function that ends the program', 'a function plus the variables it captured from where it was created', 'a private class', 'a loop'], a: 1, why: 'Closures let functions keep state between calls.' }
      ],
      drills: [
        {
          id: 'd1', tier: 1, title: 'TEMP CONVERTER', mode: 'module',
          prompt: J`<p>Write <code>celsiusToF(c)</code> returning c × 9/5 + 32.</p>`,
          starter: J`function celsiusToF(c) {
}
`,
          tests: [
            ['0 → 32', J`eq(celsiusToF(0), 32)`],
            ['100 → 212', J`eq(celsiusToF(100), 212)`],
            ['-40 → -40', J`eq(celsiusToF(-40), -40)`],
            ['37.5 → 99.5', J`near(celsiusToF(37.5), 99.5)`]
          ],
          hint: 'return c * 9 / 5 + 32;',
          solution: J`function celsiusToF(c) {
  return c * 9 / 5 + 32;
}`
        },
        {
          id: 'd2', tier: 2, title: 'CLAMP', mode: 'module',
          prompt: J`<p>Write <code>clamp(x, lo = 0, hi = 1)</code> that limits x to [lo, hi].</p>`,
          starter: J`function clamp(x, lo = 0, hi = 1) {
}
`,
          tests: [
            ['defaults', J`eq([clamp(-0.5), clamp(0.3), clamp(7)], [0, 0.3, 1])`],
            ['custom range', J`eq([clamp(5, 10, 20), clamp(15, 10, 20), clamp(25, 10, 20)], [10, 15, 20])`],
            ['byte range', J`eq(clamp(300, 0, 255), 255)`]
          ],
          hint: 'Math.max(lo, Math.min(x, hi))',
          solution: J`function clamp(x, lo = 0, hi = 1) {
  return Math.max(lo, Math.min(x, hi));
}`
        },
        {
          id: 'd3', tier: 2, title: 'PALINDROME', mode: 'module',
          prompt: J`<p>Write <code>isPalindrome(s)</code>: true if s reads the same backwards, ignoring case and anything that isn't a letter or digit.</p>`,
          starter: J`function isPalindrome(s) {
}
`,
          tests: [
            ['simple', J`eq([isPalindrome("racecar"), isPalindrome("javascript")], [true, false])`],
            ['sentence', J`eq(isPalindrome("A man, a plan, a canal: Panama"), true)`],
            ['digits & empty', J`eq([isPalindrome("12 21"), isPalindrome(""), isPalindrome("ab")], [true, true, false])`]
          ],
          hint: 'const clean = s.toLowerCase().replace(/[^a-z0-9]/g, ""); compare with [...clean].reverse().join("").',
          solution: J`function isPalindrome(s) {
  const clean = s.toLowerCase().replace(/[^a-z0-9]/g, "");
  return clean === [...clean].reverse().join("");
}`
        },
        {
          id: 'd4', tier: 3, title: 'DEEP FLATTEN', mode: 'module',
          prompt: J`<p>Write a <b>recursive</b> <code>flatten(nested)</code> that turns arbitrarily nested arrays into one flat array, without using <code>.flat()</code>.</p><pre>[1, [2, [3, 4]], 5]  →  [1, 2, 3, 4, 5]</pre>`,
          starter: J`function flatten(nested) {
}
`,
          tests: [
            ['example', J`eq(flatten([1, [2, [3, 4]], 5]), [1, 2, 3, 4, 5])`],
            ['empty arrays', J`eq(flatten([[], [[]], 1]), [1])`],
            ['deep', J`eq(flatten([[[["x"]]], "y"]), ["x", "y"])`],
            ['no .flat(), input untouched', J`
const realFlat = Array.prototype.flat;
Array.prototype.flat = () => { throw new Error(".flat() is not allowed here"); };
try {
  const data = [1, [2]];
  eq(flatten(data), [1, 2]);
  eq(data, [1, [2]]);
} finally {
  Array.prototype.flat = realFlat;
}`]
          ],
          hint: 'For each item: if Array.isArray(item), push(...flatten(item)); otherwise push(item).',
          solution: J`function flatten(nested) {
  const out = [];
  for (const item of nested) {
    if (Array.isArray(item)) out.push(...flatten(item));
    else out.push(item);
  }
  return out;
}`
        }
      ],
      project: {
        title: 'TEXT ANALYTICS TOOLKIT', mode: 'module',
        brief: J`<p>A small library of composable text functions.</p>
<ul><li><code>tokenize(text)</code> → array of lowercase words; anything that isn't a-z, 0-9 or a space separates words.</li>
<li><code>wordFreq(text)</code> → object word → count. <code>topWords(text, n = 3)</code> → array of <code>[word, count]</code>, most frequent first, ties alphabetical.</li>
<li><code>summary(text)</code> → <code>"words=5 unique=4 top=hello"</code>; with no words <code>"words=0 unique=0 top=-"</code>.</li></ul>`,
        starter: J`function tokenize(text) {
}

function wordFreq(text) {
}

function topWords(text, n = 3) {
}

function summary(text) {
}
`,
        milestones: [
          {
            title: 'TOKENIZER', desc: 'Lowercase and split on punctuation.',
            tests: [
              ['basic', J`eq(tokenize("Hello, world! Hello."), ["hello", "world", "hello"])`],
              ['apostrophes split', J`eq(tokenize("it's 2 o'clock"), ["it", "s", "2", "o", "clock"])`],
              ['empty', J`eq(tokenize("  ...  "), [])`]
            ]
          },
          {
            title: 'FREQUENCIES', desc: 'wordFreq and topWords with tie-break.',
            tests: [
              ['freq', J`eq(wordFreq("a b A c b a"), { a: 3, b: 2, c: 1 })`],
              ['top 2', J`eq(topWords("a b A c b a", 2), [["a", 3], ["b", 2]])`],
              ['ties alphabetical', J`eq(topWords("z y x y z w"), [["y", 2], ["z", 2], ["w", 1]])`]
            ]
          },
          {
            title: 'SUMMARY', desc: 'One line built from the other functions.',
            tests: [
              ['summary', J`eq(summary("Hello world, hello there you"), "words=5 unique=4 top=hello")`],
              ['empty', J`eq(summary("!!!"), "words=0 unique=0 top=-")`]
            ]
          }
        ],
        hint: 'tokenize: text.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(" ").filter((w) => w !== ""). topWords: Object.entries(...).sort(compare).slice(0, n).',
        solution: J`function tokenize(text) {
  return text.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(" ").filter((w) => w !== "");
}

function wordFreq(text) {
  const counts = {};
  for (const w of tokenize(text)) counts[w] = (counts[w] ?? 0) + 1;
  return counts;
}

function topWords(text, n = 3) {
  return Object.entries(wordFreq(text))
    .sort((p, q) => q[1] - p[1] || (p[0] < q[0] ? -1 : 1))
    .slice(0, n);
}

function summary(text) {
  const words = tokenize(text);
  const top = topWords(text, 1);
  return ´words=$\{words.length} unique=$\{new Set(words).size} top=$\{top.length ? top[0][0] : "-"}´;
}`
      }
    },

    /* ───────────────────────────── L05 ───────────────────────────── */
    {
      id: 'L05', code: 'OBJECTS', title: 'CLASSES & OBJECT-ORIENTED DESIGN',
      summary: 'this, classes, getters, private #fields and inheritance.',
      concepts: [
        {
          title: 'OBJECTS & THIS',
          body: J`<p>Object literals group data and behaviour. Inside a method, <code>this</code> is the object the method was called on. Arrow functions do <b>not</b> get their own <code>this</code>, so use method syntax for methods.</p>`,
          ex: J`const dog = {
  name: "Rex",
  age: 1,
  birthday() {
    this.age += 1;
    return this.age;
  },
};
console.log(dog.name, dog.birthday(), dog.age);`
        },
        {
          title: 'CLASSES',
          body: J`<p>A <code>class</code> is a blueprint: <code>constructor</code> runs on <code>new</code> and sets up <code>this</code>; methods are shared by every instance. Define <code>toString()</code> to control how an instance turns into text.</p>`,
          ex: J`class Circle {
  constructor(r) {
    this.r = r;
  }
  area() {
    return Math.PI * this.r ** 2;
  }
  toString() {
    return ´Circle(r=$\{this.r})´;
  }
}
const c = new Circle(2);
console.log(c.area().toFixed(3), String(c), c instanceof Circle);`
        },
        {
          title: 'GETTERS, STATIC & PRIVATE',
          body: J`<p><code>get size() { … }</code> is read like a property: <code>s.size</code>. <code>static</code> members belong to the class itself. Fields starting with <code>#</code> are truly private: code outside the class cannot read them, so the class controls its own invariants.</p>`,
          ex: J`class Temperature {
  #celsius = 0;
  static created = 0;
  constructor(c) {
    this.#celsius = c;
    Temperature.created++;
  }
  get fahrenheit() {
    return this.#celsius * 9 / 5 + 32;
  }
}
const t = new Temperature(100);
console.log(t.fahrenheit, Temperature.created, Object.keys(t));`
        },
        {
          title: 'INHERITANCE',
          body: J`<p><code>class Cat extends Animal</code> reuses Animal's methods. A subclass constructor must call <code>super(...)</code> before using <code>this</code>. Override a method to specialise it; shared code that calls it works for every subclass (polymorphism).</p>`,
          ex: J`class Animal {
  constructor(name) {
    this.name = name;
  }
  speak() {
    return "...";
  }
  intro() {
    return ´$\{this.name} says $\{this.speak()}´;
  }
}
class Cat extends Animal {
  speak() {
    return "meow";
  }
}
for (const a of [new Animal("thing"), new Cat("Tom")]) console.log(a.intro());`
        }
      ],
      quiz: [
        { q: 'Inside <code>obj.method()</code>, <code>this</code> is…', opts: ['the class', 'obj', 'the global object', 'undefined always'], a: 1, why: 'this is the object before the dot.' },
        { q: 'A subclass constructor must call ___ before using this.', opts: ['init()', 'super(...)', 'this.parent()', 'new'], a: 1, why: 'super() runs the parent constructor that creates the object.' },
        { q: 'What can code outside a class do with a <code>#secret</code> field?', opts: ['read it', 'write it', 'nothing', 'only delete it'], a: 2, why: 'Private fields are invisible outside the class body.' },
        { q: 'A <code>get size()</code> accessor is used as…', opts: ['s.size()', 's.size', 's.getSize()', 'size(s)'], a: 1, why: 'Getters are read like properties.' }
      ],
      drills: [
        {
          id: 'd1', tier: 1, title: 'TALLY COUNTER', mode: 'module',
          prompt: J`<p>Write class <code>Counter</code> with property <code>value</code> (starts at 0), <code>increment(by = 1)</code> returning the new value, and <code>reset()</code>.</p>`,
          starter: J`class Counter {
  constructor() {
  }
}
`,
          tests: [
            ['starts at 0', J`eq(new Counter().value, 0)`],
            ['increment', J`
const c = new Counter();
c.increment();
eq(c.increment(5), 6);`],
            ['reset & independent', J`
const a = new Counter(), b = new Counter();
a.increment(3);
a.reset();
b.increment();
eq([a.value, b.value], [0, 1]);`]
          ],
          hint: 'this.value = 0 in the constructor; increment does this.value += by and returns it.',
          solution: J`class Counter {
  constructor() {
    this.value = 0;
  }
  increment(by = 1) {
    this.value += by;
    return this.value;
  }
  reset() {
    this.value = 0;
  }
}`
        },
        {
          id: 'd2', tier: 2, title: 'VECTOR2', mode: 'module',
          prompt: J`<p>Write <code>Vector2(x, y)</code> with <code>add(other)</code> (new vector), <code>equals(other)</code>, <code>length()</code>, and <code>toString()</code> → <code>Vector2(1, 2)</code>.</p>`,
          starter: J`class Vector2 {
  constructor(x, y) {
    this.x = x;
    this.y = y;
  }
}
`,
          tests: [
            ['add', J`eq(new Vector2(1, 2).add(new Vector2(3, 4)).equals(new Vector2(4, 6)), true)`],
            ['add returns new', J`
const v = new Vector2(1, 1);
const w = v.add(new Vector2(1, 1));
eq([v.x, w.x, w instanceof Vector2], [1, 2, true]);`],
            ['equals', J`eq(new Vector2(1, 2).equals(new Vector2(2, 1)), false)`],
            ['toString & length', J`
eq(String(new Vector2(1, 2)), "Vector2(1, 2)");
near(new Vector2(3, 4).length(), 5);`]
          ],
          hint: 'Math.hypot(this.x, this.y) gives the length.',
          solution: J`class Vector2 {
  constructor(x, y) {
    this.x = x;
    this.y = y;
  }
  add(other) {
    return new Vector2(this.x + other.x, this.y + other.y);
  }
  equals(other) {
    return other instanceof Vector2 && this.x === other.x && this.y === other.y;
  }
  length() {
    return Math.hypot(this.x, this.y);
  }
  toString() {
    return ´Vector2($\{this.x}, $\{this.y})´;
  }
}`
        },
        {
          id: 'd3', tier: 2, title: 'PRIVATE STACK', mode: 'module',
          prompt: J`<p>Write class <code>Stack</code> storing items in a <b>private</b> <code>#items</code> field: <code>push(x)</code>, <code>pop()</code> and <code>peek()</code> (both return <code>undefined</code> when empty), <code>isEmpty()</code>, and a <code>size</code> getter.</p>`,
          starter: J`class Stack {
  #items = [];
}
`,
          tests: [
            ['LIFO order', J`
const s = new Stack();
for (const x of [1, 2, 3]) s.push(x);
eq([s.pop(), s.pop(), s.peek(), s.size], [3, 2, 1, 1]);`],
            ['empty behaviour', J`
const s = new Stack();
eq([s.pop(), s.peek(), s.isEmpty(), s.size], [undefined, undefined, true, 0]);`],
            ['items are private', J`
const s = new Stack();
s.push(1);
eq(Object.keys(s), []);`]
          ],
          hint: 'Use this.#items.at(-1) for peek, and get size() { return this.#items.length; }.',
          solution: J`class Stack {
  #items = [];
  push(x) {
    this.#items.push(x);
  }
  pop() {
    return this.#items.pop();
  }
  peek() {
    return this.#items.at(-1);
  }
  isEmpty() {
    return this.#items.length === 0;
  }
  get size() {
    return this.#items.length;
  }
}`
        },
        {
          id: 'd4', tier: 3, title: 'SHAPE FAMILY', mode: 'module',
          prompt: J`<p>Base class <code>Shape(name)</code> with <code>area()</code> returning 0 and <code>describe()</code> → <code>"Rectangle with area 6.00"</code>. Subclasses <code>Rectangle(w, h)</code> and <code>Circle(r)</code> call <code>super</code> with their name and override <code>area()</code>.</p>`,
          starter: J`class Shape {
  constructor(name) {
    this.name = name;
  }
}
`,
          tests: [
            ['rectangle', J`eq(new Rectangle(2, 3).describe(), "Rectangle with area 6.00")`],
            ['circle', J`eq(new Circle(1).describe(), "Circle with area 3.14")`],
            ['inheritance', J`
eq(new Circle(2) instanceof Shape, true);
eq(Object.prototype.hasOwnProperty.call(Circle.prototype, "describe"), false);
eq(new Shape("blob").describe(), "blob with area 0.00");`]
          ],
          hint: 'describe() lives only in Shape and calls this.area(); subclasses override area().',
          solution: J`class Shape {
  constructor(name) {
    this.name = name;
  }
  area() {
    return 0;
  }
  describe() {
    return ´$\{this.name} with area $\{this.area().toFixed(2)}´;
  }
}

class Rectangle extends Shape {
  constructor(w, h) {
    super("Rectangle");
    this.w = w;
    this.h = h;
  }
  area() {
    return this.w * this.h;
  }
}

class Circle extends Shape {
  constructor(r) {
    super("Circle");
    this.r = r;
  }
  area() {
    return Math.PI * this.r ** 2;
  }
}`
        }
      ],
      project: {
        title: 'BANK LEDGER SYSTEM', mode: 'module',
        brief: J`<p>Model a tiny bank.</p>
<ul><li><code>Account(owner, balance = 0)</code>: <code>deposit(amt)</code> / <code>withdraw(amt)</code> return true on success, false for amounts ≤ 0 or insufficient funds.</li>
<li>Successful operations push <code>[type, amount]</code> onto <code>history</code>. <code>toString()</code> → <code>Account(Ada, 50)</code>.</li>
<li><code>SavingsAccount(owner, balance = 0, rate = 0.02)</code> extends Account: <code>addInterest()</code> adds balance × rate rounded to cents, logged as <code>["interest", amt]</code>; at most 3 successful withdrawals.</li>
<li><code>Bank</code>: <code>open(account)</code>, <code>get(owner)</code>, <code>transfer(from, to, amt)</code> by owner → boolean, <code>total()</code>.</li></ul>`,
        starter: J`class Account {
  constructor(owner, balance = 0) {
    this.owner = owner;
    this.balance = balance;
  }
}
`,
        milestones: [
          {
            title: 'ACCOUNT CORE', desc: 'deposit / withdraw with validation.',
            tests: [
              ['deposit/withdraw', J`
const a = new Account("Ada");
eq([a.deposit(100), a.withdraw(30), a.balance], [true, true, 70]);`],
              ['rejects bad amounts', J`
const a = new Account("Ada", 10);
eq([a.deposit(0), a.deposit(-5), a.withdraw(11), a.withdraw(-1), a.balance], [false, false, false, false, 10]);`]
            ]
          },
          {
            title: 'HISTORY & TOSTRING', desc: 'Log successful operations; readable text.',
            tests: [
              ['history', J`
const a = new Account("Ada");
a.deposit(50); a.withdraw(80); a.withdraw(20);
eq(a.history, [["deposit", 50], ["withdraw", 20]]);`],
              ['toString', J`eq(String(new Account("Ada", 50)), "Account(Ada, 50)")`],
              ['separate histories', J`
const a = new Account("A"), b = new Account("B");
a.deposit(1);
eq(b.history, []);`]
            ]
          },
          {
            title: 'SAVINGS ACCOUNT', desc: 'Interest and a withdrawal limit via inheritance.',
            tests: [
              ['is an Account', J`eq(new SavingsAccount("Bo") instanceof Account, true)`],
              ['interest', J`
const s = new SavingsAccount("Bo", 1000, 0.05);
s.addInterest();
eq([s.balance, s.history.at(-1)], [1050, ["interest", 50]]);`],
              ['rounds to cents', J`
const s = new SavingsAccount("Bo", 10.01, 0.333);
s.addInterest();
eq(s.history.at(-1), ["interest", 3.33]);`],
              ['withdraw limit', J`
const s = new SavingsAccount("Bo", 100);
eq([s.withdraw(1), s.withdraw(1), s.withdraw(1), s.withdraw(1), s.balance], [true, true, true, false, 97]);`],
              ['failed withdrawals don\'t count', J`
const s = new SavingsAccount("Bo", 5);
s.withdraw(50); s.withdraw(50);
eq([s.withdraw(1), s.withdraw(1), s.withdraw(1)], [true, true, true]);`]
            ]
          },
          {
            title: 'BANK', desc: 'Accounts by owner, transfers, totals.',
            tests: [
              ['transfer', J`
const bank = new Bank();
bank.open(new Account("Ada", 100)); bank.open(new Account("Bo", 5));
eq([bank.transfer("Ada", "Bo", 40), bank.get("Ada").balance, bank.get("Bo").balance, bank.total()], [true, 60, 45, 105]);`],
              ['failed transfer changes nothing', J`
const bank = new Bank();
bank.open(new Account("Ada", 10)); bank.open(new Account("Bo", 0));
eq([bank.transfer("Ada", "Bo", 50), bank.transfer("Ada", "Nobody", 1), bank.get("Ada").balance, bank.get("Bo").balance], [false, false, 10, 0]);`],
              ['works with savings', J`
const bank = new Bank();
bank.open(new SavingsAccount("S", 10)); bank.open(new Account("T"));
for (let i = 0; i < 4; i++) bank.transfer("S", "T", 1);
eq(bank.get("T").balance, 3);`]
            ]
          }
        ],
        hint: 'Round cents with Math.round(x * 100) / 100. SavingsAccount.withdraw calls super.withdraw() and counts successes. transfer looks both accounts up first.',
        solution: J`class Account {
  constructor(owner, balance = 0) {
    this.owner = owner;
    this.balance = balance;
    this.history = [];
  }
  deposit(amt) {
    if (amt <= 0) return false;
    this.balance += amt;
    this.history.push(["deposit", amt]);
    return true;
  }
  withdraw(amt) {
    if (amt <= 0 || amt > this.balance) return false;
    this.balance -= amt;
    this.history.push(["withdraw", amt]);
    return true;
  }
  toString() {
    return ´Account($\{this.owner}, $\{this.balance})´;
  }
}

class SavingsAccount extends Account {
  constructor(owner, balance = 0, rate = 0.02) {
    super(owner, balance);
    this.rate = rate;
    this.withdrawals = 0;
  }
  addInterest() {
    const amt = Math.round(this.balance * this.rate * 100) / 100;
    this.balance += amt;
    this.history.push(["interest", amt]);
    return amt;
  }
  withdraw(amt) {
    if (this.withdrawals >= 3) return false;
    const ok = super.withdraw(amt);
    if (ok) this.withdrawals++;
    return ok;
  }
}

class Bank {
  constructor() {
    this.accounts = new Map();
  }
  open(account) {
    this.accounts.set(account.owner, account);
  }
  get(owner) {
    return this.accounts.get(owner);
  }
  transfer(from, to, amt) {
    const a = this.get(from), b = this.get(to);
    if (!a || !b || !a.withdraw(amt)) return false;
    b.deposit(amt);
    return true;
  }
  total() {
    let sum = 0;
    for (const acc of this.accounts.values()) sum += acc.balance;
    return sum;
  }
}`
      }
    },

    /* ───────────────────────────── L06 ───────────────────────────── */
    {
      id: 'L06', code: 'ROBUST CODE', title: 'ERRORS, ARRAY PIPELINES & GENERATORS',
      summary: 'Fail deliberately with typed errors; process data with map/filter/reduce and lazy generators.',
      concepts: [
        {
          title: 'TRY / CATCH / FINALLY',
          body: J`<p><code>throw new Error("message")</code> stops normal flow. <code>try { … } catch (err) { … } finally { … }</code> handles it; <code>finally</code> always runs. Built-in types include <code>TypeError</code>, <code>RangeError</code>, <code>SyntaxError</code>; check with <code>err instanceof RangeError</code>.</p>`,
          ex: J`function parseAge(text) {
  const n = Number(text);
  if (!Number.isInteger(n)) throw new TypeError(´not a whole number: $\{text}´);
  if (n < 0) throw new RangeError("age cannot be negative");
  return n;
}
for (const t of ["21", "abc", "-4"]) {
  try {
    console.log("ok", parseAge(t));
  } catch (err) {
    console.log(err.name, "-", err.message);
  } finally {
    console.log("checked", t);
  }
}`
        },
        {
          title: 'CUSTOM ERRORS',
          body: J`<p>Subclass <code>Error</code> to name your failure modes, and set <code>this.name</code> so messages and logs show it. Callers can then catch exactly your error with <code>instanceof</code>.</p>`,
          ex: J`class OutOfStock extends Error {
  constructor(item) {
    super(´no $\{item} left´);
    this.name = "OutOfStock";
    this.item = item;
  }
}
function take(stock, item) {
  if (!stock[item]) throw new OutOfStock(item);
  stock[item]--;
}
try {
  take({ tea: 0 }, "tea");
} catch (err) {
  if (err instanceof OutOfStock) console.log(err.name, "-", err.message, "-", err.item);
  else throw err;
}`
        },
        {
          title: 'ARRAY PIPELINES',
          body: J`<p>Array methods take callbacks and return new values: <code>map</code> transforms, <code>filter</code> keeps, <code>reduce</code> folds into one value, <code>some</code>/<code>every</code> test, <code>find</code> returns the first match. <code>Object.entries</code> / <code>Object.fromEntries</code> convert between objects and pairs.</p>`,
          ex: J`const nums = [1, 2, 3, 4, 5, 6];
console.log(nums.filter((x) => x % 2 === 0).map((x) => x * x));
console.log(nums.reduce((acc, x) => acc + x, 0));
const scores = { ada: 90, bo: 72, cy: 85 };
console.log(Object.entries(scores).filter(([, s]) => s > 80).map(([n]) => n));
console.log(Object.fromEntries(Object.entries(scores).map(([n, s]) => [n, s + 5])));
console.log(nums.some((x) => x > 5), nums.every((x) => x > 0), nums.find((x) => x > 3));`
        },
        {
          title: 'ITERATORS & GENERATORS',
          body: J`<p><code>function*</code> defines a generator: each <code>yield</code> hands out one value and pauses. Nothing runs until something iterates it (<code>for...of</code>, spread, <code>next()</code>), so generators make lazy, memory-friendly pipelines and can describe infinite sequences.</p>`,
          ex: J`function* countdown(n) {
  while (n > 0) yield n--;
}
const g = countdown(3);
console.log(g.next().value, [...g]);

function* naturals() {
  let n = 1;
  while (true) yield n++;
}
function* take(iter, k) {
  for (const x of iter) {
    if (k-- <= 0) return;
    yield x;
  }
}
console.log([...take(naturals(), 5)]);`
        }
      ],
      quiz: [
        { q: 'When does <code>finally</code> run?', opts: ['Only on error', 'Only on success', 'Always', 'Never after return'], a: 2, why: 'finally runs whether the try block succeeds, throws or returns.' },
        { q: '<code>[1, 2, 3, 4].filter(x =&gt; x % 2).map(x =&gt; x * 10)</code> is…', opts: ['[10, 30]', '[20, 40]', '[10, 20, 30, 40]', '[1, 3]'], a: 0, why: 'filter keeps the odd numbers (x % 2 is 1, truthy), then map multiplies.' },
        { q: 'Why set <code>this.name</code> in a custom Error?', opts: ['It is required', 'So err.name and messages show your error type instead of "Error"', 'To make it faster', 'To make it private'], a: 1, why: 'Subclasses inherit name "Error" unless you set it.' },
        { q: 'A generator function body runs…', opts: ['immediately when called', 'only as values are requested', 'twice', 'in a separate thread'], a: 1, why: 'Calling it creates an iterator; code runs on next().' }
      ],
      drills: [
        {
          id: 'd1', tier: 1, title: 'STRICT PARSE', mode: 'module',
          prompt: J`<p>Write <code>safeInt(text, fallback = 0)</code>: return the integer if <code>text</code> (ignoring outer spaces) is a whole number, otherwise <code>fallback</code>. Note <code>parseInt("12abc")</code> is 12, so it is too lenient here.</p>`,
          starter: J`function safeInt(text, fallback = 0) {
}
`,
          tests: [
            ['valid', J`eq([safeInt("42"), safeInt(" -7 ")], [42, -7])`],
            ['invalid', J`eq([safeInt("4.2"), safeInt("abc"), safeInt("12abc"), safeInt("", -1)], [0, 0, 0, -1])`]
          ],
          hint: 'const t = text.trim(); const n = Number(t); return t !== "" && Number.isInteger(n) ? n : fallback;',
          solution: J`function safeInt(text, fallback = 0) {
  const t = text.trim();
  const n = Number(t);
  return t !== "" && Number.isInteger(n) ? n : fallback;
}`
        },
        {
          id: 'd2', tier: 2, title: 'PIPELINE OPS', mode: 'module',
          prompt: J`<p>Write two one-liners:</p><ul><li><code>squaresOfEvens(nums)</code> → squares of the even numbers, in order.</li><li><code>invert(obj)</code> → object with keys and values swapped.</li></ul>`,
          starter: J`const squaresOfEvens = (nums) => {};

const invert = (obj) => {};
`,
          tests: [
            ['squares', J`eq(squaresOfEvens([1, 2, 3, 4, -6]), [4, 16, 36])`],
            ['empty', J`eq(squaresOfEvens([]), [])`],
            ['invert', J`eq(invert({ a: "1", b: "2" }), { 1: "a", 2: "b" })`]
          ],
          hint: 'nums.filter(...).map(...) and Object.fromEntries(Object.entries(obj).map(([k, v]) => [v, k])).',
          solution: J`const squaresOfEvens = (nums) => nums.filter((x) => x % 2 === 0).map((x) => x * x);

const invert = (obj) => Object.fromEntries(Object.entries(obj).map(([k, v]) => [v, k]));`
        },
        {
          id: 'd3', tier: 3, title: 'CHUNK GENERATOR', mode: 'module',
          prompt: J`<p>Write a <b>generator</b> <code>chunks(items, size)</code> yielding consecutive arrays of up to <code>size</code> items from any iterable. If size ≤ 0, throw <code>RangeError</code> (when iteration starts is fine).</p><pre>[...chunks([1, 2, 3, 4, 5], 2)]  →  [[1, 2], [3, 4], [5]]</pre>`,
          starter: J`function* chunks(items, size) {
}
`,
          tests: [
            ['example', J`eq([...chunks([1, 2, 3, 4, 5], 2)], [[1, 2], [3, 4], [5]])`],
            ['is a generator', J`eq(Object.prototype.toString.call(chunks([1], 1)), "[object Generator]")`],
            ['any iterable', J`eq([...chunks("abcdef", 3)], [["a", "b", "c"], ["d", "e", "f"]])`],
            ['bad size', J`raises(RangeError, () => [...chunks([1], 0)])`]
          ],
          hint: 'Collect into batch; when batch.length === size, yield it and start a new one. Yield any leftover at the end.',
          solution: J`function* chunks(items, size) {
  if (size <= 0) throw new RangeError("size must be positive");
  let batch = [];
  for (const x of items) {
    batch.push(x);
    if (batch.length === size) {
      yield batch;
      batch = [];
    }
  }
  if (batch.length) yield batch;
}`
        },
        {
          id: 'd4', tier: 3, title: 'GUARDED WITHDRAW', mode: 'module',
          prompt: J`<p>Define <code>InsufficientFunds</code> extending Error (with <code>name</code> set). Write <code>withdraw(balance, amount)</code> returning the new balance; throw <code>RangeError</code> if amount ≤ 0 and <code>InsufficientFunds("need N more")</code> if amount exceeds balance.</p>`,
          starter: J`class InsufficientFunds extends Error {
}

function withdraw(balance, amount) {
}
`,
          tests: [
            ['ok', J`eq(withdraw(100, 30), 70)`],
            ['insufficient', J`
const e = raises(InsufficientFunds, () => withdraw(10, 25));
eq([e.message, e.name], ["need 15 more", "InsufficientFunds"]);`],
            ['invalid amount', J`raises(RangeError, () => withdraw(10, 0))`],
            ['is an Error', J`eq(new InsufficientFunds("x") instanceof Error, true)`]
          ],
          hint: 'constructor(msg) { super(msg); this.name = "InsufficientFunds"; }',
          solution: J`class InsufficientFunds extends Error {
  constructor(message) {
    super(message);
    this.name = "InsufficientFunds";
  }
}

function withdraw(balance, amount) {
  if (amount <= 0) throw new RangeError("amount must be positive");
  if (amount > balance) throw new InsufficientFunds(´need $\{amount - balance} more´);
  return balance - amount;
}`
        }
      ],
      project: {
        title: 'LOG PIPELINE', mode: 'module',
        brief: J`<p>Parse and analyse server logs shaped like:</p>
<pre>2026-12-08 10:15:02 ERROR auth: token expired</pre>
<ul><li><code>ParseError</code> extends Error. <code>parseLine(line)</code> → <code>{ date, time, level, source, message }</code>; throw ParseError if fields are missing, there is no <code>": "</code> after the source, or the level isn't DEBUG/INFO/WARN/ERROR.</li>
<li><code>parseLogs(lines, errors)</code> → <b>generator</b> of records skipping bad lines; if an <code>errors</code> array is given, push each bad line's 1-based number.</li>
<li><code>levelCounts(records)</code> → object; <code>filterRecords(records, { level, source } = {})</code> → array.</li>
<li><code>topSources(records, n = 2, level = "ERROR")</code> → <code>[source, count]</code> pairs, count desc, ties by name.</li></ul>`,
        starter: J`class ParseError extends Error {
}

const LEVELS = new Set(["DEBUG", "INFO", "WARN", "ERROR"]);

function parseLine(line) {
}

const SAMPLE = [
  "2026-12-08 10:15:02 ERROR auth: token expired",
  "2026-12-08 10:15:09 INFO web: GET /home 200",
  "garbage line",
  "2026-12-08 10:16:11 ERROR db: timeout after 30s",
  "2026-12-08 10:17:45 WARN web: slow response: 2.1s",
  "2026-12-08 10:18:00 ERROR auth: bad signature",
  "2026-12-08 10:18:30 FATAL core: meltdown",
];
`,
        milestones: [
          {
            title: 'LINE PARSER', desc: 'parseLine with strict validation.',
            tests: [
              ['parses', J`eq(parseLine("2026-12-08 10:15:02 ERROR auth: token expired"), { date: "2026-12-08", time: "10:15:02", level: "ERROR", source: "auth", message: "token expired" })`],
              ['message may contain ": "', J`eq(parseLine("2026-12-08 10:17:45 WARN web: slow response: 2.1s").message, "slow response: 2.1s")`],
              ['rejects junk', J`
raises(ParseError, () => parseLine("garbage line"));
raises(ParseError, () => parseLine("2026-12-08 10:18:30 FATAL core: meltdown"));
raises(ParseError, () => parseLine("2026-12-08 10:18:30 INFO no colon here"));
eq([new ParseError("x") instanceof Error, new ParseError("x").name], [true, "ParseError"]);`]
            ]
          },
          {
            title: 'STREAMING PARSE', desc: 'Generator that skips and reports bad lines.',
            tests: [
              ['generator', J`eq(Object.prototype.toString.call(parseLogs([])), "[object Generator]")`],
              ['skips bad lines', J`eq([...parseLogs(SAMPLE)].map((r) => r.source), ["auth", "web", "db", "web", "auth"])`],
              ['reports line numbers', J`
const errs = [];
[...parseLogs(SAMPLE, errs)];
eq(errs, [3, 7]);`]
            ]
          },
          {
            title: 'AGGREGATES', desc: 'Counts and filters over records.',
            tests: [
              ['level counts', J`eq(levelCounts(parseLogs(SAMPLE)), { ERROR: 3, INFO: 1, WARN: 1 })`],
              ['filter by level', J`eq(filterRecords(parseLogs(SAMPLE), { level: "ERROR" }).map((r) => r.message), ["token expired", "timeout after 30s", "bad signature"])`],
              ['filter by both', J`eq(filterRecords([...parseLogs(SAMPLE)], { level: "INFO", source: "web" }).length, 1)`],
              ['no filter', J`eq(filterRecords(parseLogs(SAMPLE)).length, 5)`]
            ]
          },
          {
            title: 'HOTSPOTS', desc: 'Rank noisy sources.',
            tests: [
              ['top errors', J`eq(topSources(parseLogs(SAMPLE)), [["auth", 2], ["db", 1]])`],
              ['other level', J`eq(topSources(parseLogs(SAMPLE), 5, "WARN"), [["web", 1]])`],
              ['tie-break by name', J`
const recs = ["b", "a", "b", "a", "c"].map((source) => ({ level: "ERROR", source }));
eq(topSources(recs, 3), [["a", 2], ["b", 2], ["c", 1]]);`]
            ]
          }
        ],
        hint: 'A regex splits the head from the rest: /^(\\S+) (\\S+) (\\S+) (.*)$/. Then rest.indexOf(": ") separates source and message. In parseLogs, loop with an index and try/catch ParseError.',
        solution: J`class ParseError extends Error {
  constructor(message) {
    super(message);
    this.name = "ParseError";
  }
}

const LEVELS = new Set(["DEBUG", "INFO", "WARN", "ERROR"]);

function parseLine(line) {
  const m = /^(\S+) (\S+) (\S+) (.*)$/.exec(line);
  if (!m) throw new ParseError("too few fields");
  const [, date, time, level, rest] = m;
  if (!LEVELS.has(level)) throw new ParseError(´bad level $\{level}´);
  const cut = rest.indexOf(": ");
  if (cut === -1) throw new ParseError("missing source separator");
  return { date, time, level, source: rest.slice(0, cut), message: rest.slice(cut + 2) };
}

function* parseLogs(lines, errors) {
  let i = 0;
  for (const line of lines) {
    i++;
    try {
      yield parseLine(line);
    } catch (err) {
      if (!(err instanceof ParseError)) throw err;
      if (errors) errors.push(i);
    }
  }
}

function levelCounts(records) {
  const counts = {};
  for (const r of records) counts[r.level] = (counts[r.level] ?? 0) + 1;
  return counts;
}

function filterRecords(records, { level, source } = {}) {
  return [...records].filter((r) =>
    (level === undefined || r.level === level) && (source === undefined || r.source === source));
}

function topSources(records, n = 2, level = "ERROR") {
  const counts = {};
  for (const r of records) if (r.level === level) counts[r.source] = (counts[r.source] ?? 0) + 1;
  return Object.entries(counts).sort((p, q) => q[1] - p[1] || (p[0] < q[0] ? -1 : 1)).slice(0, n);
}

const SAMPLE = [
  "2026-12-08 10:15:02 ERROR auth: token expired",
  "2026-12-08 10:15:09 INFO web: GET /home 200",
  "garbage line",
  "2026-12-08 10:16:11 ERROR db: timeout after 30s",
  "2026-12-08 10:17:45 WARN web: slow response: 2.1s",
  "2026-12-08 10:18:00 ERROR auth: bad signature",
  "2026-12-08 10:18:30 FATAL core: meltdown",
];`
      }
    },

    /* ───────────────────────────── L07 ───────────────────────────── */
    {
      id: 'L07', code: 'ALGORITHMS', title: 'SEARCH, SORT, STACKS & GRAPHS',
      summary: 'Reason about cost and implement the classic algorithms.',
      concepts: [
        {
          title: 'BIG-O THINKING',
          body: J`<p>Big-O describes how work grows with input size n.</p>
<ul><li><b>O(1)</b> <code>Set.has</code>, <code>Map.get</code>, array index. <b>O(log n)</b> binary search. <b>O(n)</b> one loop, <code>arr.includes</code>, <code>arr.shift()</code>. <b>O(n log n)</b> good sorting. <b>O(n²)</b> nested loops over the same data.</li>
<li>Swapping an array lookup for a Set inside a loop often turns O(n²) into O(n).</li></ul>`,
          ex: J`const data = Array.from({ length: 50000 }, (_, i) => i);
const asSet = new Set(data);
let t = performance.now();
let hits = 0;
for (let x = 0; x < 50000; x += 25) if (data.includes(x)) hits++;
const t1 = performance.now() - t;
t = performance.now();
for (let x = 0; x < 50000; x += 25) if (asSet.has(x)) hits++;
const t2 = performance.now() - t;
console.log(´array: $\{t1.toFixed(1)} ms   set: $\{t2.toFixed(2)} ms´);`
        },
        {
          title: 'BINARY SEARCH',
          body: J`<p>On <b>sorted</b> data, compare with the middle element and discard half each step: O(log n). Keep <code>lo</code>/<code>hi</code> bounds and stop when they cross; use <code>Math.floor((lo + hi) / 2)</code> for the middle.</p>`,
          ex: J`function firstAtLeast(items, target) {
  let lo = 0, hi = items.length;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (items[mid] < target) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}
console.log(firstAtLeast([1, 3, 3, 5, 8], 3), firstAtLeast([1, 3, 5], 9));`
        },
        {
          title: 'MERGE SORT',
          body: J`<p>Split the array in half, sort each half recursively, then <b>merge</b> the two sorted halves with two pointers. Always O(n log n) and stable. Modern <code>Array.prototype.sort</code> is a stable merge-sort hybrid (TimSort).</p>`,
          ex: J`function merge(a, b) {
  const out = [];
  let i = 0, j = 0;
  while (i < a.length && j < b.length) out.push(a[i] <= b[j] ? a[i++] : b[j++]);
  return out.concat(a.slice(i), b.slice(j));
}
console.log(merge([1, 4, 9], [2, 3, 10, 11]));`
        },
        {
          title: 'STACKS, QUEUES & BFS',
          body: J`<p>Stack: <code>push</code>/<code>pop</code>. Queue: <code>arr.shift()</code> is O(n), so for big queues keep a <code>head</code> index instead.</p>
<p><b>Breadth-first search</b> explores a graph level by level from a start using a queue and a <code>visited</code> set, so it reaches each node first by a shortest (unweighted) path. Record each node's parent to rebuild the route.</p>`,
          ex: J`const graph = { A: ["B", "C"], B: ["D"], C: ["D", "E"], D: ["F"], E: ["F"], F: [] };
function bfsDist(start) {
  const dist = new Map([[start, 0]]);
  const queue = [start];
  for (let head = 0; head < queue.length; head++) {
    const node = queue[head];
    for (const next of graph[node]) {
      if (!dist.has(next)) {
        dist.set(next, dist.get(node) + 1);
        queue.push(next);
      }
    }
  }
  return dist;
}
console.log(bfsDist("A"));`
        }
      ],
      quiz: [
        { q: 'Binary search requires the input to be…', opts: ['unique', 'sorted', 'numeric', 'small'], a: 1, why: 'Order tells you which half to discard.' },
        { q: 'Typical cost of <code>arr.includes(x)</code>?', opts: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], a: 2, why: 'It scans; Set.has is O(1) on average.' },
        { q: 'Why avoid <code>queue.shift()</code> in a big BFS?', opts: ['It is not allowed', 'It re-indexes the whole array: O(n) per call', 'It returns undefined', 'It sorts the array'], a: 1, why: 'Use a head index (or a deque) to keep dequeue O(1).' },
        { q: 'Merge sort\'s running time is…', opts: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'], a: 1, why: 'log n levels of splitting, O(n) merging per level.' }
      ],
      drills: [
        {
          id: 'd1', tier: 2, title: 'BINARY SEARCH', mode: 'module',
          prompt: J`<p>Write <code>binarySearch(items, target)</code> on a sorted array: return an index of target or -1. Must be O(log n): it is tested on one million items with a read budget.</p>`,
          starter: J`function binarySearch(items, target) {
}
`,
          tests: [
            ['finds', J`eq([1, 7, 9].map((t) => binarySearch([1, 3, 5, 7, 9], t)), [0, 3, 4])`],
            ['missing', J`eq([binarySearch([1, 3, 5], 4), binarySearch([], 1), binarySearch([2], 9)], [-1, -1, -1])`],
            ['logarithmic reads', J`
let reads = 0;
const base = Array.from({ length: 1000000 }, (_, i) => i * 2);
const big = new Proxy(base, { get(t, k) { if (typeof k === "string" && /^\d+$/.test(k)) reads++; return t[k]; } });
eq(binarySearch(big, 1234566), 617283);
if (reads >= 60) throw new Error("used " + reads + " reads; expected about 20");`]
          ],
          hint: 'let lo = 0, hi = items.length - 1; while (lo <= hi) { const mid = Math.floor((lo + hi) / 2); … }',
          solution: J`function binarySearch(items, target) {
  let lo = 0, hi = items.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const v = items[mid];
    if (v === target) return mid;
    if (v < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`
        },
        {
          id: 'd2', tier: 2, title: 'BRACKET BALANCE', mode: 'module',
          prompt: J`<p>Write <code>balanced(s)</code>: true if every <code>( [ {</code> is closed by its partner in the right order. Other characters are ignored.</p>`,
          starter: J`function balanced(s) {
}
`,
          tests: [
            ['balanced', J`eq([balanced("([]{})"), balanced("f(a[1]) { x }"), balanced("")], [true, true, true])`],
            ['wrong order', J`eq(["([)]", "(()", "())", "}"].map(balanced), [false, false, false, false])`]
          ],
          hint: 'Push openers on a stack; a closer must match stack.pop(). The stack must end empty.',
          solution: J`function balanced(s) {
  const pairs = { ")": "(", "]": "[", "}": "{" };
  const stack = [];
  for (const ch of s) {
    if ("([{".includes(ch)) stack.push(ch);
    else if (ch in pairs && stack.pop() !== pairs[ch]) return false;
  }
  return stack.length === 0;
}`
        },
        {
          id: 'd3', tier: 3, title: 'MERGE SORT', mode: 'module',
          prompt: J`<p>Implement <code>mergeSort(items)</code> returning a <b>new</b> sorted array of numbers, without <code>.sort()</code>.</p>`,
          starter: J`function mergeSort(items) {
}
`,
          tests: [
            ['sorts numbers', J`eq(mergeSort([5, 2, 9, 1, 5, 6, 10]), [1, 2, 5, 5, 6, 9, 10])`],
            ['edge cases', J`eq([mergeSort([]), mergeSort([1]), mergeSort([2, 1])], [[], [1], [1, 2]])`],
            ['input not mutated', J`
const data = [3, 1, 2];
mergeSort(data);
eq(data, [3, 1, 2]);`],
            ['no built-in sort', J`
const real = Array.prototype.sort;
Array.prototype.sort = () => { throw new Error(".sort() is not allowed here"); };
try {
  eq(mergeSort(Array.from({ length: 50 }, (_, i) => 50 - i)), Array.from({ length: 50 }, (_, i) => i + 1));
} finally {
  Array.prototype.sort = real;
}`]
          ],
          hint: 'Base case: length ≤ 1 → return a copy. Split at mid with slice, recurse, merge with two pointers.',
          solution: J`function mergeSort(items) {
  if (items.length <= 1) return items.slice();
  const mid = Math.floor(items.length / 2);
  const left = mergeSort(items.slice(0, mid));
  const right = mergeSort(items.slice(mid));
  const out = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length) out.push(left[i] <= right[j] ? left[i++] : right[j++]);
  return out.concat(left.slice(i), right.slice(j));
}`
        },
        {
          id: 'd4', tier: 4, title: 'ISLAND COUNT', mode: 'module',
          prompt: J`<p>Write <code>countIslands(grid)</code>: grid is an array of strings of <code>#</code> (land) and <code>.</code> (water). Count groups of land connected up/down/left/right.</p>`,
          starter: J`function countIslands(grid) {
}
`,
          tests: [
            ['example', J`eq(countIslands(["##..", "#..#", "..##", "#..."]), 3)`],
            ['diagonals do not connect', J`eq(countIslands(["#.", ".#"]), 2)`],
            ['empty & all land', J`eq([countIslands([]), countIslands(["...", "..."]), countIslands(["###", "###"])], [0, 0, 1])`],
            ['large (no recursion limit)', J`eq(countIslands(Array(300).fill("#".repeat(300))), 1)`]
          ],
          hint: 'Loop over cells; on unvisited land, count it and flood-fill with a BFS queue (recursion would overflow on 90 000 cells). Key cells as r * width + c or "r,c".',
          solution: J`function countIslands(grid) {
  const seen = new Set();
  let count = 0;
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (grid[r][c] !== "#" || seen.has(r + "," + c)) continue;
      count++;
      seen.add(r + "," + c);
      const queue = [[r, c]];
      for (let head = 0; head < queue.length; head++) {
        const [y, x] = queue[head];
        for (const [ny, nx] of [[y + 1, x], [y - 1, x], [y, x + 1], [y, x - 1]]) {
          const key = ny + "," + nx;
          if (ny >= 0 && ny < grid.length && nx >= 0 && nx < grid[ny].length && grid[ny][nx] === "#" && !seen.has(key)) {
            seen.add(key);
            queue.push([ny, nx]);
          }
        }
      }
    }
  }
  return count;
}`
        }
      ],
      project: {
        title: 'MAZE ROUTER', mode: 'module',
        brief: J`<p>Route through a maze given as an array of strings: <code>#</code> wall, <code>.</code> open, <code>S</code> start, <code>E</code> exit. Positions are <code>[row, col]</code>.</p>
<ul><li><code>find(grid, ch)</code> → position of the first <code>ch</code> (row by row) or <code>null</code>. <code>neighbors(grid, [r, c])</code> → walkable adjacent positions in order up, down, left, right.</li>
<li><code>shortestPathLength(grid)</code> → moves from S to E, or -1.</li>
<li><code>shortestPath(grid)</code> → positions from S to E inclusive, or [] if unreachable.</li>
<li><code>render(grid, path)</code> → new array of strings with <code>*</code> on path cells (S and E unchanged).</li></ul>`,
        starter: J`const MAZE = [
  "S.#.....",
  ".##.###.",
  "....#...",
  ".##...#E",
];

function find(grid, ch) {
}

function neighbors(grid, [r, c]) {
}
`,
        milestones: [
          {
            title: 'GRID PRIMITIVES', desc: 'find() and neighbors().',
            tests: [
              ['find', J`eq([find(MAZE, "S"), find(MAZE, "E"), find(MAZE, "X")], [[0, 0], [3, 7], null])`],
              ['neighbors', J`eq([neighbors(MAZE, [0, 0]), neighbors(MAZE, [2, 3])], [[[1, 0], [0, 1]], [[1, 3], [3, 3], [2, 2]]])`],
              ['edges & walls', J`eq(neighbors(["S#", "#E"], [0, 0]), [])`]
            ]
          },
          {
            title: 'BFS DISTANCE', desc: 'Shortest number of moves.',
            tests: [
              ['maze', J`eq(shortestPathLength(MAZE), 12)`],
              ['adjacent', J`eq(shortestPathLength(["SE"]), 1)`],
              ['blocked', J`eq(shortestPathLength(["S#E"]), -1)`]
            ]
          },
          {
            title: 'PATH RECONSTRUCTION', desc: 'Return the actual route.',
            tests: [
              ['valid shortest path', J`
const p = shortestPath(MAZE);
eq([p[0], p.at(-1), p.length], [[0, 0], [3, 7], 13]);
for (let i = 1; i < p.length; i++) {
  const [a, b] = p[i - 1], [c, d] = p[i];
  if (Math.abs(a - c) + Math.abs(b - d) !== 1) throw new Error("jump between " + p[i - 1] + " and " + p[i]);
  if (MAZE[c][d] === "#") throw new Error("path goes through wall " + p[i]);
}`],
              ['unreachable', J`eq(shortestPath(["S#E"]), [])`]
            ]
          },
          {
            title: 'RENDERER', desc: 'Draw the path onto a copy of the grid.',
            tests: [
              ['render small', J`
const g = ["S..", "##.", "E.."];
eq(render(g, shortestPath(g)), ["S**", "##*", "E**"]);`],
              ['original untouched', J`
const g = ["S.E"];
render(g, shortestPath(g));
eq(g, ["S.E"]);`],
              ['counts', J`eq(render(MAZE, shortestPath(MAZE)).join("").split("*").length - 1, 11)`]
            ]
          }
        ],
        hint: 'BFS from S storing parent.set(key, prevPos). When you reach E, walk parents back to S and reverse. render: split rows into char arrays, mark, then join.',
        solution: J`const MAZE = [
  "S.#.....",
  ".##.###.",
  "....#...",
  ".##...#E",
];

function find(grid, ch) {
  for (let r = 0; r < grid.length; r++) {
    const c = grid[r].indexOf(ch);
    if (c !== -1) return [r, c];
  }
  return null;
}

function neighbors(grid, [r, c]) {
  const out = [];
  for (const [nr, nc] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) {
    if (nr >= 0 && nr < grid.length && nc >= 0 && nc < grid[nr].length && grid[nr][nc] !== "#") out.push([nr, nc]);
  }
  return out;
}

function shortestPath(grid) {
  const start = find(grid, "S"), end = find(grid, "E");
  const key = ([r, c]) => r + "," + c;
  const parent = new Map([[key(start), null]]);
  const queue = [start];
  for (let head = 0; head < queue.length; head++) {
    const cur = queue[head];
    if (key(cur) === key(end)) {
      const path = [];
      for (let p = cur; p; p = parent.get(key(p))) path.push(p);
      return path.reverse();
    }
    for (const next of neighbors(grid, cur)) {
      if (!parent.has(key(next))) {
        parent.set(key(next), cur);
        queue.push(next);
      }
    }
  }
  return [];
}

function shortestPathLength(grid) {
  const p = shortestPath(grid);
  return p.length ? p.length - 1 : -1;
}

function render(grid, path) {
  const rows = grid.map((row) => [...row]);
  for (const [r, c] of path) if (!"SE".includes(rows[r][c])) rows[r][c] = "*";
  return rows.map((row) => row.join(""));
}`
      }
    },

    /* ───────────────────────────── L08 ───────────────────────────── */
    {
      id: 'L08', code: 'ASYNC JAVASCRIPT', title: 'EVENT LOOP, PROMISES & ASYNC/AWAIT',
      summary: 'How JavaScript waits without blocking, and how to coordinate many async jobs.',
      concepts: [
        {
          title: 'THE EVENT LOOP',
          body: J`<p>JavaScript runs one thing at a time. Slow work (timers, network, files) is handed off, and its callback is queued for later. After the current script finishes, the loop runs all queued <b>microtasks</b> (promise callbacks) first, then the next <b>macrotask</b> (timers, events).</p>
<p>So code never pauses for a timer: it continues, and the callback runs later.</p>`,
          ex: J`console.log("1: sync start");
setTimeout(() => console.log("4: timer (macrotask)"), 0);
Promise.resolve().then(() => console.log("3: promise (microtask)"));
console.log("2: sync end");`
        },
        {
          title: 'PROMISES',
          body: J`<p>A Promise is a placeholder for a future value: pending, then fulfilled or rejected. Create one with <code>new Promise((resolve, reject) =&gt; …)</code>. Chain with <code>.then(fn)</code> (each returns a new promise) and handle failures once at the end with <code>.catch(fn)</code>.</p>`,
          ex: J`const wait = (ms, value) => new Promise((resolve) => setTimeout(() => resolve(value), ms));
wait(100, 21)
  .then((n) => n * 2)
  .then((n) => console.log("result", n))
  .catch((err) => console.log("failed", err.message));
const failing = new Promise((_, reject) => setTimeout(() => reject(new Error("boom")), 50));
failing.catch((err) => console.log("caught:", err.message));`
        },
        {
          title: 'ASYNC / AWAIT',
          body: J`<p>An <code>async</code> function always returns a Promise. Inside it, <code>await p</code> pauses <i>that function</i> (not the program) until p settles, and throws if p rejects, so normal <code>try/catch</code> works.</p>
<p>Awaiting one thing after another is sequential; start them together and <code>await Promise.all([...])</code> to run them in parallel.</p>`,
          ex: J`const wait = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));
const ms = (t) => Math.round((Date.now() - t) / 100) * 100 + "ms";
async function sequential() {
  const t = Date.now();
  const a = await wait(100, "a");
  const b = await wait(100, "b");
  console.log("sequential", a, b, ms(t));
}
async function parallel() {
  const t = Date.now();
  const [a, b] = await Promise.all([wait(100, "a"), wait(100, "b")]);
  console.log("parallel  ", a, b, ms(t));
}
sequential().then(parallel);`
        },
        {
          title: 'COMBINATORS & TIMEOUTS',
          body: J`<p><code>Promise.all</code> waits for every promise and rejects as soon as one rejects. <code>Promise.allSettled</code> waits for all and reports each outcome. <code>Promise.race</code> settles like the first to settle, which is how timeouts are built: race the work against a timer that rejects.</p>`,
          ex: J`const wait = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));
const fail = (ms, msg) => new Promise((_, rej) => setTimeout(() => rej(new Error(msg)), ms));
(async () => {
  console.log(await Promise.race([wait(200, "slow"), wait(50, "fast")]));
  const settled = await Promise.allSettled([wait(10, "ok"), fail(20, "nope")]);
  console.log(settled.map((s) => s.status));
  try {
    await Promise.all([wait(10, 1), fail(20, "one failed")]);
  } catch (err) {
    console.log("all rejected:", err.message);
  }
})();`
        }
      ],
      quiz: [
        { q: 'In what order does the event-loop example print?', opts: ['1, 4, 3, 2', '1, 2, 3, 4', '1, 2, 4, 3', '1, 3, 2, 4'], a: 1, why: 'Sync code first, then microtasks (promises), then timers.' },
        { q: 'What does an <code>async</code> function return?', opts: ['Its value directly', 'Always a Promise', 'undefined', 'A generator'], a: 1, why: 'Its return value becomes the promise\'s fulfilled value.' },
        { q: '<code>Promise.all([a, b, c])</code> rejects when…', opts: ['all reject', 'any one rejects', 'the first resolves', 'never'], a: 1, why: 'It fails fast on the first rejection; use allSettled to see every outcome.' },
        { q: 'Two independent requests run fastest with…', opts: ['await a; await b;', 'await Promise.all([a(), b()])', 'a nested callback', 'a while loop'], a: 1, why: 'Starting both before awaiting runs them concurrently.' }
      ],
      drills: [
        {
          id: 'd1', tier: 2, title: 'DELAY', mode: 'module',
          prompt: J`<p>Write <code>delay(ms, value)</code> returning a Promise that resolves to <code>value</code> after <code>ms</code> milliseconds.</p>`,
          starter: J`function delay(ms, value) {
}
`,
          tests: [
            ['returns a promise', J`eq(delay(1) instanceof Promise, true)`],
            ['resolves to value', J`eq(await delay(10, "x"), "x")`],
            ['waits', J`
const t = Date.now();
await delay(60);
eq(Date.now() - t >= 50, true);`]
          ],
          hint: 'return new Promise((resolve) => setTimeout(() => resolve(value), ms));',
          solution: J`function delay(ms, value) {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}`
        },
        {
          id: 'd2', tier: 3, title: 'TIMEOUT GUARD', mode: 'module',
          prompt: J`<p>Define <code>TimeoutError</code> (extends Error, name set). Write <code>withTimeout(promise, ms)</code>: resolve or reject like <code>promise</code> if it settles within <code>ms</code>, otherwise reject with <code>TimeoutError</code>.</p>`,
          starter: J`class TimeoutError extends Error {
}

function withTimeout(promise, ms) {
}
`,
          tests: [
            ['fast enough', J`eq(await withTimeout(new Promise((r) => setTimeout(() => r("ok"), 10)), 200), "ok")`],
            ['too slow', J`
const e = await rejects(TimeoutError, withTimeout(new Promise((r) => setTimeout(r, 300)), 30));
eq(e.name, "TimeoutError");`],
            ['passes errors through', J`await rejects(RangeError, withTimeout(Promise.reject(new RangeError("bad")), 100))`]
          ],
          hint: 'Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new TimeoutError(...)), ms))])',
          solution: J`class TimeoutError extends Error {
  constructor(message) {
    super(message);
    this.name = "TimeoutError";
  }
}

function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new TimeoutError(´timed out after $\{ms}ms´)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}`
        },
        {
          id: 'd3', tier: 3, title: 'ASYNC RETRY', mode: 'module',
          prompt: J`<p>Write <code>async retry(fn, times)</code>: call the async function <code>fn()</code> up to <code>times</code> times until it resolves; return its value. If every attempt fails, reject with the last error.</p>`,
          starter: J`async function retry(fn, times) {
}
`,
          tests: [
            ['eventually succeeds', J`
let n = 0;
const flaky = async () => { n++; if (n < 3) throw new Error("down"); return "ok"; };
eq([await retry(flaky, 5), n], ["ok", 3]);`],
            ['gives up', J`
let n = 0;
const broken = async () => { n++; throw new RangeError("try " + n); };
const e = await rejects(RangeError, retry(broken, 2));
eq([e.message, n], ["try 2", 2]);`],
            ['returns a promise', J`eq(retry(async () => 1, 1) instanceof Promise, true)`]
          ],
          hint: 'A for loop with try { return await fn(); } catch (err) { last = err; } then throw last.',
          solution: J`async function retry(fn, times) {
  let last;
  for (let i = 0; i < times; i++) {
    try {
      return await fn();
    } catch (err) {
      last = err;
    }
  }
  throw last;
}`
        },
        {
          id: 'd4', tier: 4, title: 'CONCURRENCY LIMIT', mode: 'module',
          prompt: J`<p>Write <code>async mapLimit(items, limit, fn)</code>: call the async <code>fn(item)</code> for every item with at most <code>limit</code> calls in flight at once, and resolve to the results <b>in input order</b>. Reject if any call rejects.</p>`,
          starter: J`async function mapLimit(items, limit, fn) {
}
`,
          tests: [
            ['results in order', J`
const sleep = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));
eq(await mapLimit([30, 5, 20, 1], 2, (x) => sleep(x, x * 10)), [300, 50, 200, 10]);`],
            ['respects the limit', J`
let active = 0, peak = 0;
const job = async (x) => { active++; peak = Math.max(peak, active); await new Promise((r) => setTimeout(r, 15)); active--; return x; };
await mapLimit([1, 2, 3, 4, 5, 6, 7], 3, job);
eq(peak, 3);`],
            ['is concurrent', J`
const t = Date.now();
await mapLimit([1, 2, 3, 4], 4, () => new Promise((r) => setTimeout(r, 60)));
eq(Date.now() - t < 150, true);`],
            ['propagates errors', J`await rejects(TypeError, mapLimit([1, 2, 3], 2, async (x) => { if (x === 2) throw new TypeError("bad"); return x; }))`]
          ],
          hint: 'Start `limit` worker loops; each takes the next index (a shared counter) until none are left, storing results[i]. await Promise.all(workers).',
          solution: J`async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i]);
    }
  }
  const workers = Array.from({ length: Math.min(limit, items.length) }, worker);
  await Promise.all(workers);
  return results;
}`
        }
      ],
      project: {
        title: 'ASYNC TASK RUNNER', mode: 'module',
        brief: J`<p>The core of a build tool / job queue.</p>
<ul><li><code>Scheduler</code>: <code>add({ name, priority = 0, deps = [] })</code> (duplicate name → Error), <code>has(name)</code>, <code>get(name)</code> → the stored task, <code>size</code> getter.</li>
<li><code>order()</code> → names where every task follows its deps; among tasks ready together, higher priority first, then name alphabetically.</li>
<li><code>CycleError</code> (extends Error): <code>order()</code> throws it on a cycle, and throws <code>Error("unknown dependency: x")</code> for a missing dep.</li>
<li><code>async run(fn, { concurrency = 2 } = {})</code> → object name → result. Start a task only after all its deps succeeded; never more than <code>concurrency</code> running; fill free slots in <code>order()</code> order. A rejection records <code>"FAILED: ErrorName"</code>; tasks depending on a failed or skipped task get <code>"SKIPPED"</code> and are never called.</li></ul>`,
        starter: J`class CycleError extends Error {
}

class Scheduler {
  constructor() {
    this.tasks = new Map();
  }
}
`,
        milestones: [
          {
            title: 'MODEL', desc: 'Registry with defaults and duplicate guard.',
            tests: [
              ['defaults', J`
const s = new Scheduler();
s.add({ name: "a" });
s.add({ name: "b", priority: 2, deps: ["a"] });
eq([s.get("a"), s.get("b")], [{ name: "a", priority: 0, deps: [] }, { name: "b", priority: 2, deps: ["a"] }]);`],
              ['registry', J`
const s = new Scheduler();
s.add({ name: "a" }); s.add({ name: "b" });
raises(Error, () => s.add({ name: "a" }));
eq([s.size, s.has("a"), s.has("z")], [2, true, false]);`]
            ]
          },
          {
            title: 'ORDERING', desc: 'Dependency order with priority tie-breaks.',
            tests: [
              ['chain', J`
const s = new Scheduler();
s.add({ name: "deploy", deps: ["test"] }); s.add({ name: "test", deps: ["build"] }); s.add({ name: "build" });
eq(s.order(), ["build", "test", "deploy"]);`],
              ['priority then name', J`
const s = new Scheduler();
for (const t of [{ name: "c" }, { name: "b" }, { name: "a" }, { name: "hot", priority: 5 }, { name: "after", priority: 9, deps: ["c"] }]) s.add(t);
eq(s.order(), ["hot", "a", "b", "c", "after"]);`],
              ['diamond', J`
const s = new Scheduler();
for (const t of [{ name: "top" }, { name: "l", priority: 1, deps: ["top"] }, { name: "r", priority: 2, deps: ["top"] }, { name: "end", deps: ["l", "r"] }]) s.add(t);
eq(s.order(), ["top", "r", "l", "end"]);`]
            ]
          },
          {
            title: 'VALIDATION', desc: 'Cycles and unknown dependencies.',
            tests: [
              ['cycle', J`
const s = new Scheduler();
for (const t of [{ name: "a", deps: ["c"] }, { name: "b", deps: ["a"] }, { name: "c", deps: ["b"] }, { name: "free" }]) s.add(t);
const e = raises(CycleError, () => s.order());
eq([e instanceof Error, e.name], [true, "CycleError"]);`],
              ['self cycle', J`
const s = new Scheduler();
s.add({ name: "me", deps: ["me"] });
raises(CycleError, () => s.order());`],
              ['unknown dep', J`
const s = new Scheduler();
s.add({ name: "a", deps: ["ghost"] });
eq(raises(Error, () => s.order()).message, "unknown dependency: ghost");`]
            ]
          },
          {
            title: 'ASYNC EXECUTION', desc: 'Concurrency, dependencies, failure propagation.',
            tests: [
              ['results', J`
const s = new Scheduler();
s.add({ name: "b", deps: ["a"] }); s.add({ name: "a" });
eq(await s.run(async (t) => t.name.toUpperCase()), { a: "A", b: "B" });`],
              ['deps finish before dependents start', J`
const s = new Scheduler();
for (const t of [{ name: "x" }, { name: "y" }, { name: "z", deps: ["x", "y"] }]) s.add(t);
const log = [];
await s.run(async (t) => { log.push("start " + t.name); await new Promise((r) => setTimeout(r, t.name === "x" ? 40 : 10)); log.push("end " + t.name); });
eq(log.indexOf("start z") > log.indexOf("end x"), true);
eq(log.slice(0, 2), ["start x", "start y"]);`],
              ['concurrency limit', J`
const s = new Scheduler();
for (const n of ["a", "b", "c", "d", "e"]) s.add({ name: n });
let active = 0, peak = 0;
const t0 = Date.now();
await s.run(async () => { active++; peak = Math.max(peak, active); await new Promise((r) => setTimeout(r, 40)); active--; }, { concurrency: 2 });
eq([peak, Date.now() - t0 >= 110], [2, true]);`],
              ['failure propagation', J`
const s = new Scheduler();
for (const t of [{ name: "fetch" }, { name: "build", deps: ["fetch"] }, { name: "test", deps: ["build"] }, { name: "lint" }]) s.add(t);
const called = [];
const res = await s.run(async (t) => {
  called.push(t.name);
  if (t.name === "fetch") throw new TypeError("offline");
  return "ok";
});
eq(res, { fetch: "FAILED: TypeError", lint: "ok", build: "SKIPPED", test: "SKIPPED" });
eq(called.sort(), ["fetch", "lint"]);`]
            ]
          }
        ],
        hint: 'order(): Kahn\'s algorithm. Count unmet deps; repeatedly pick the ready task with the highest priority (then name). run(): keep a status per task and a pump() that marks skips and starts ready tasks while running < concurrency; call pump() again whenever a task settles, and resolve when nothing is running or startable.',
        solution: J`class CycleError extends Error {
  constructor(message) {
    super(message);
    this.name = "CycleError";
  }
}

class Scheduler {
  constructor() {
    this.tasks = new Map();
  }
  add({ name, priority = 0, deps = [] }) {
    if (this.tasks.has(name)) throw new Error(´duplicate task $\{name}´);
    this.tasks.set(name, { name, priority, deps: [...deps] });
  }
  has(name) {
    return this.tasks.has(name);
  }
  get(name) {
    return this.tasks.get(name);
  }
  get size() {
    return this.tasks.size;
  }
  order() {
    const waiting = new Map();
    const dependents = new Map([...this.tasks.keys()].map((n) => [n, []]));
    for (const t of this.tasks.values()) {
      for (const d of t.deps) {
        if (!this.tasks.has(d)) throw new Error(´unknown dependency: $\{d}´);
        dependents.get(d).push(t.name);
      }
      waiting.set(t.name, t.deps.length);
    }
    const ready = [...this.tasks.keys()].filter((n) => waiting.get(n) === 0);
    const better = (a, b) => {
      const pa = this.tasks.get(a).priority, pb = this.tasks.get(b).priority;
      return pa !== pb ? pb - pa : (a < b ? -1 : 1);
    };
    const out = [];
    while (ready.length) {
      ready.sort(better);
      const name = ready.shift();
      out.push(name);
      for (const next of dependents.get(name)) {
        waiting.set(next, waiting.get(next) - 1);
        if (waiting.get(next) === 0) ready.push(next);
      }
    }
    if (out.length !== this.tasks.size) throw new CycleError("dependency cycle detected");
    return out;
  }
  run(fn, { concurrency = 2 } = {}) {
    const order = this.order();
    const status = new Map(order.map((n) => [n, "pending"]));
    const results = {};
    let running = 0;
    return new Promise((resolve) => {
      const pump = () => {
        for (const n of order) {
          if (status.get(n) === "pending" && this.tasks.get(n).deps.some((d) => status.get(d) === "bad")) {
            status.set(n, "bad");
            results[n] = "SKIPPED";
          }
        }
        for (const n of order) {
          if (running >= concurrency) break;
          if (status.get(n) !== "pending") continue;
          if (!this.tasks.get(n).deps.every((d) => status.get(d) === "ok")) continue;
          status.set(n, "running");
          running++;
          Promise.resolve()
            .then(() => fn(this.tasks.get(n)))
            .then(
              (value) => { results[n] = value; status.set(n, "ok"); },
              (err) => { results[n] = "FAILED: " + ((err && err.name) || "Error"); status.set(n, "bad"); }
            )
            .finally(() => { running--; pump(); });
        }
        if (running === 0 && [...status.values()].every((s) => s === "ok" || s === "bad")) resolve(results);
      };
      pump();
    });
  }
}`
      }
    },

    /* ───────────────────────────── L09 ───────────────────────────── */
    {
      id: 'L09', code: 'EXPERT // VISION', title: 'NUMERICAL CORE & IMAGE PROCESSING',
      summary: 'Build the maths under computer vision from scratch: matrices, convolution, edges, blobs.',
      concepts: [
        {
          title: 'IMAGES AS GRIDS',
          body: J`<p>A grayscale image is a 2-D grid of intensities (0 = black, 255 = white): an array of rows, <code>img[r][c]</code>, with shape <code>[height, width]</code>. In browsers, canvas pixel data is a flat <code>Uint8ClampedArray</code> of RGBA values: pixel (r, c) starts at index <code>(r * width + c) * 4</code>.</p>
<p>Build grids with <code>Array.from</code>; <code>Array(h).fill(Array(w).fill(0))</code> reuses <b>one</b> row object for every row.</p>`,
          ex: J`const h = 4, w = 6;
const img = Array.from({ length: h }, (_, r) => Array.from({ length: w }, (_, c) => (r * 40 + c * 20) % 256));
console.log("shape:", [img.length, img[0].length]);
for (const row of img) console.log(row.map((v) => String(v).padStart(3)).join(" "));
const bad = Array(2).fill(Array(3).fill(0));
bad[0][0] = 9;
console.log("aliasing bug:", bad);`
        },
        {
          title: 'MATRIX OPERATIONS',
          body: J`<p>Transpose swaps rows and columns. A matrix product (n×k)·(k×m) is n×m where entry (i, j) is the dot product of row i of A with column j of B. Validate shapes before multiplying.</p>`,
          ex: J`const A = [[1, 2], [3, 4], [5, 6]];
const B = [[1, 0, 2], [0, 1, 3]];
const T = A[0].map((_, c) => A.map((row) => row[c]));
console.log("A^T:", T);
const P = A.map((row) => B[0].map((_, j) => row.reduce((s, a, k) => s + a * B[k][j], 0)));
console.log("A·B:", P);`
        },
        {
          title: 'CONVOLUTION KERNELS',
          body: J`<p>Slide a small kernel over the image; each output pixel is the weighted sum of the neighbourhood under it. (Vision libraries usually compute this "cross-correlation" and still call it convolution.)</p>
<ul><li><b>valid</b> mode: only positions where the kernel fits; the output shrinks by k−1.</li>
<li><b>same</b> mode: pad the border (e.g. with zeros) to keep the size.</li>
<li>Sobel kernels respond to intensity changes; edge magnitude = √(gx² + gy²) = <code>Math.hypot(gx, gy)</code>.</li></ul>`,
          ex: J`const img = Array.from({ length: 4 }, () => [0, 0, 0, 9, 9, 9]);
const sobelX = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]];
function convValid(img, k) {
  const kh = k.length, kw = k[0].length;
  return Array.from({ length: img.length - kh + 1 }, (_, r) =>
    Array.from({ length: img[0].length - kw + 1 }, (_, c) => {
      let s = 0;
      for (let i = 0; i < kh; i++) for (let j = 0; j < kw; j++) s += k[i][j] * img[r + i][c + j];
      return s;
    }));
}
for (const row of convValid(img, sobelX)) console.log(row);`
        },
        {
          title: 'SEGMENTATION & BLOBS',
          body: J`<p>Thresholding turns intensities into a binary mask; connected-component labelling (BFS flood fill) groups touching foreground pixels into objects; each object's bounding box is its min/max row and column. This is what OpenCV's <code>threshold</code> and <code>connectedComponentsWithStats</code> do (also available in the browser via OpenCV.js).</p>`,
          ex: J`const mask = [[1, 1, 0, 0], [0, 1, 0, 1], [0, 0, 0, 1]];
const seen = new Set(), boxes = [];
for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
  if (!mask[r][c] || seen.has(r * 4 + c)) continue;
  const box = [r, c, r, c], queue = [[r, c]];
  seen.add(r * 4 + c);
  for (let h = 0; h < queue.length; h++) {
    const [y, x] = queue[h];
    box[0] = Math.min(box[0], y); box[1] = Math.min(box[1], x);
    box[2] = Math.max(box[2], y); box[3] = Math.max(box[3], x);
    for (const [ny, nx] of [[y + 1, x], [y - 1, x], [y, x + 1], [y, x - 1]]) {
      if (ny >= 0 && ny < 3 && nx >= 0 && nx < 4 && mask[ny][nx] && !seen.has(ny * 4 + nx)) {
        seen.add(ny * 4 + nx);
        queue.push([ny, nx]);
      }
    }
  }
  boxes.push(box);
}
console.log(boxes);`
        }
      ],
      quiz: [
        { q: 'Valid-mode output size for a 3×3 kernel on a 5×5 image?', opts: ['5×5', '3×3', '7×7', '2×2'], a: 1, why: 'Each dimension shrinks by k − 1 = 2.' },
        { q: 'What is wrong with <code>Array(h).fill(Array(w).fill(0))</code>?', opts: ['Nothing', 'Every row is the same array object', 'It makes w×w', 'fill() is slow'], a: 1, why: 'fill() puts the same reference in every slot.' },
        { q: 'In canvas RGBA data, pixel (r, c) of a width-w image starts at index…', opts: ['r * c', '(r * w + c) * 4', 'r + c * 4', '(c * w + r) * 3'], a: 1, why: 'Row-major order, 4 bytes per pixel.' },
        { q: '(3×2)·(2×4) produces a matrix of shape…', opts: ['3×4', '2×2', '4×3', 'undefined'], a: 0, why: 'Outer dimensions survive.' }
      ],
      drills: [
        {
          id: 'd1', tier: 2, title: 'SHAPE & TRANSPOSE', mode: 'module',
          prompt: J`<p>Write <code>shape(m)</code> → <code>[rows, cols]</code> (empty → <code>[0, 0]</code>) and <code>transpose(m)</code> → a new array of arrays.</p>`,
          starter: J`function shape(m) {
}

function transpose(m) {
}
`,
          tests: [
            ['shape', J`eq([shape([[1, 2, 3], [4, 5, 6]]), shape([]), shape([[7]])], [[2, 3], [0, 0], [1, 1]])`],
            ['transpose', J`eq(transpose([[1, 2, 3], [4, 5, 6]]), [[1, 4], [2, 5], [3, 6]])`],
            ['new array', J`
const m = [[1, 2]];
transpose(m)[0][0] = 99;
eq(m, [[1, 2]]);`]
          ],
          hint: 'transpose: m[0].map((_, c) => m.map((row) => row[c]))',
          solution: J`function shape(m) {
  return [m.length, m.length ? m[0].length : 0];
}

function transpose(m) {
  if (!m.length) return [];
  return m[0].map((_, c) => m.map((row) => row[c]));
}`
        },
        {
          id: 'd2', tier: 3, title: 'MATMUL', mode: 'module',
          prompt: J`<p>Write <code>matmul(a, b)</code> for arrays of arrays. Throw <code>RangeError</code> if the inner dimensions don't match.</p>`,
          starter: J`function matmul(a, b) {
}
`,
          tests: [
            ['2x2', J`eq(matmul([[1, 2], [3, 4]], [[5, 6], [7, 8]]), [[19, 22], [43, 50]])`],
            ['3x2 · 2x3', J`eq(matmul([[1, 2], [3, 4], [5, 6]], [[1, 0, 2], [0, 1, 3]]), [[1, 2, 8], [3, 4, 18], [5, 6, 28]])`],
            ['identity', J`eq(matmul([[2, 3]], [[1, 0], [0, 1]]), [[2, 3]])`],
            ['shape mismatch', J`raises(RangeError, () => matmul([[1, 2]], [[1, 2]]))`]
          ],
          hint: 'Check a[0].length === b.length. Entry (i, j) sums a[i][k] * b[k][j].',
          solution: J`function matmul(a, b) {
  if (!a.length || !b.length || a[0].length !== b.length) throw new RangeError("shape mismatch");
  return a.map((row) => b[0].map((_, j) => row.reduce((s, x, k) => s + x * b[k][j], 0)));
}`
        },
        {
          id: 'd3', tier: 3, title: 'VALID CONVOLUTION', mode: 'module',
          prompt: J`<p>Write <code>convolve(img, kernel)</code>: valid-mode cross-correlation (no flip, no padding). Kernels may be any size up to the image size, not necessarily square.</p>`,
          starter: J`function convolve(img, kernel) {
}
`,
          tests: [
            ['box sum', J`eq(convolve([[1, 2, 3], [4, 5, 6], [7, 8, 9]], [[1, 1], [1, 1]]), [[12, 16], [24, 28]])`],
            ['identity kernel', J`eq(convolve([[1, 2, 3], [4, 5, 6], [7, 8, 9]], [[0, 0, 0], [0, 1, 0], [0, 0, 0]]), [[5]])`],
            ['no flip, non-square', J`eq(convolve([[1, 2, 3, 4]], [[1, 0, -1]]), [[-2, -2]])`],
            ['vertical edge', J`eq(convolve(Array(3).fill([0, 0, 9, 9]), [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]]), [[36, 36]])`]
          ],
          hint: 'Output has img.length - kh + 1 rows and img[0].length - kw + 1 columns.',
          solution: J`function convolve(img, kernel) {
  const kh = kernel.length, kw = kernel[0].length;
  return Array.from({ length: img.length - kh + 1 }, (_, r) =>
    Array.from({ length: img[0].length - kw + 1 }, (_, c) => {
      let s = 0;
      for (let i = 0; i < kh; i++) for (let j = 0; j < kw; j++) s += kernel[i][j] * img[r + i][c + j];
      return s;
    }));
}`
        },
        {
          id: 'd4', tier: 4, title: 'BLOB COUNTER', mode: 'module',
          prompt: J`<p>Write <code>threshold(img, t)</code> → new binary grid (1 where pixel ≥ t) and <code>countBlobs(mask)</code> → number of 4-connected groups of 1s. Must handle 200×200 masks.</p>`,
          starter: J`function threshold(img, t) {
}

function countBlobs(mask) {
}
`,
          tests: [
            ['threshold', J`eq(threshold([[10, 200], [128, 127]], 128), [[0, 1], [1, 0]])`],
            ['new grid', J`
const img = [[5]];
threshold(img, 1);
eq(img, [[5]]);`],
            ['blobs', J`eq(countBlobs([[1, 1, 0, 0], [0, 1, 0, 1], [1, 0, 0, 1]]), 3)`],
            ['big checkerboard', J`eq(countBlobs(Array.from({ length: 200 }, (_, r) => Array.from({ length: 200 }, (_, c) => (r + c) % 2))), 20000)`]
          ],
          hint: 'The island flood fill again, on 1/0 instead of #/.; a Uint8Array of visited flags indexed r * w + c is fast.',
          solution: J`function threshold(img, t) {
  return img.map((row) => row.map((v) => (v >= t ? 1 : 0)));
}

function countBlobs(mask) {
  const h = mask.length, w = h ? mask[0].length : 0;
  const seen = new Uint8Array(h * w);
  let count = 0;
  for (let r = 0; r < h; r++) {
    for (let c = 0; c < w; c++) {
      if (!mask[r][c] || seen[r * w + c]) continue;
      count++;
      seen[r * w + c] = 1;
      const queue = [[r, c]];
      for (let head = 0; head < queue.length; head++) {
        const [y, x] = queue[head];
        for (const [ny, nx] of [[y + 1, x], [y - 1, x], [y, x + 1], [y, x - 1]]) {
          if (ny >= 0 && ny < h && nx >= 0 && nx < w && mask[ny][nx] && !seen[ny * w + nx]) {
            seen[ny * w + nx] = 1;
            queue.push([ny, nx]);
          }
        }
      }
    }
  }
  return count;
}`
        }
      ],
      project: {
        title: 'EDGE DETECTOR & OBJECT FINDER', mode: 'module',
        brief: J`<p>A from-scratch vision pipeline, the same stages OpenCV runs.</p>
<ul><li><code>pad(img, p, value = 0)</code> → image with a p-pixel constant border. <code>convolveSame(img, kernel)</code> → same-size output with zero padding (odd square kernels).</li>
<li><code>sobelMagnitude(img)</code> → <code>Math.round(Math.hypot(gx, gy))</code> per pixel from same-mode Sobel X/Y.</li>
<li><code>normalize(img)</code> → integers linearly rescaled to 0–255 with <code>Math.round</code>; a constant image becomes all 0.</li>
<li><code>detectObjects(img, t)</code> → bounding boxes <code>[top, left, bottom, right]</code> of 4-connected regions with pixel ≥ t, sorted by top then left.</li></ul>`,
        starter: J`const SOBEL_X = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]];
const SOBEL_Y = [[-1, -2, -1], [0, 0, 0], [1, 2, 1]];

const SCENE = [
  [0,   0,   0,   0,   0,   0,   0,   0],
  [0, 200, 210,   0,   0,   0,   0,   0],
  [0, 220, 230,   0,   0, 180,   0,   0],
  [0,   0,   0,   0,   0, 190,   0,   0],
  [0,   0,   0,   0,   0, 170,   0,   0],
  [0,   0,  90,   0,   0,   0,   0, 250],
];

function pad(img, p, value = 0) {
}
`,
        milestones: [
          {
            title: 'PADDING & SAME CONV', desc: 'Border handling.',
            tests: [
              ['pad', J`eq(pad([[1, 2]], 1), [[0, 0, 0, 0], [0, 1, 2, 0], [0, 0, 0, 0]])`],
              ['pad value & no alias', J`
const out = pad([[5]], 2, 9);
out[0][0] = -1;
eq([out.length, out[0].length, out[1][0], out[2][2]], [5, 5, 9, 5]);`],
              ['same size', J`eq(convolveSame([[1, 2], [3, 4]], [[1, 1, 1], [1, 1, 1], [1, 1, 1]]), [[10, 10], [10, 10]])`],
              ['identity', J`eq(convolveSame(SCENE, [[0, 0, 0], [0, 1, 0], [0, 0, 0]]), SCENE)`]
            ]
          },
          {
            title: 'EDGE MAGNITUDE', desc: 'Sobel gradient magnitude.',
            tests: [
              ['flat image has no edges', J`eq(sobelMagnitude(Array.from({ length: 4 }, () => [7, 7, 7, 7]))[1].slice(1, 3), [0, 0])`],
              ['step edge', J`eq(sobelMagnitude(Array.from({ length: 3 }, () => [0, 0, 10, 10]))[1], [0, 40, 40, 40])`],
              ['diagonal', J`eq(sobelMagnitude([[0, 0, 0], [0, 0, 0], [0, 0, 9]])[1][1], 13)`],
              ['shape kept', J`
const m = sobelMagnitude(SCENE);
eq([m.length, m[0].length], [6, 8]);`]
            ]
          },
          {
            title: 'NORMALISE', desc: 'Map any range onto 0–255.',
            tests: [
              ['rescale', J`eq(normalize([[10, 20], [30, 60]]), [[0, 51], [102, 255]])`],
              ['constant', J`eq(normalize([[4, 4], [4, 4]]), [[0, 0], [0, 0]])`],
              ['integers', J`eq(normalize([[0.5, 1.5, 1]]).flat().every(Number.isInteger), true)`]
            ]
          },
          {
            title: 'OBJECT FINDER', desc: 'Threshold + components + boxes.',
            tests: [
              ['scene', J`eq(detectObjects(SCENE, 128), [[1, 1, 2, 2], [2, 5, 4, 5], [5, 7, 5, 7]])`],
              ['lower threshold finds more', J`eq(detectObjects(SCENE, 50).length, 4)`],
              ['nothing', J`eq(detectObjects(SCENE, 255), [])`]
            ]
          }
        ],
        hint: 'convolveSame = valid convolution of pad(img, k >> 1). normalize: (v - lo) * 255 / (hi - lo). detectObjects: threshold, then BFS each component tracking min/max row and column; sort with (a, b) => a[0] - b[0] || a[1] - b[1].',
        solution: J`const SOBEL_X = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]];
const SOBEL_Y = [[-1, -2, -1], [0, 0, 0], [1, 2, 1]];

const SCENE = [
  [0,   0,   0,   0,   0,   0,   0,   0],
  [0, 200, 210,   0,   0,   0,   0,   0],
  [0, 220, 230,   0,   0, 180,   0,   0],
  [0,   0,   0,   0,   0, 190,   0,   0],
  [0,   0,   0,   0,   0, 170,   0,   0],
  [0,   0,  90,   0,   0,   0,   0, 250],
];

function pad(img, p, value = 0) {
  const w = img[0].length + 2 * p;
  const border = () => Array.from({ length: p }, () => Array(w).fill(value));
  const mid = img.map((row) => [...Array(p).fill(value), ...row, ...Array(p).fill(value)]);
  return [...border(), ...mid, ...border()];
}

function convolveSame(img, kernel) {
  const k = kernel.length;
  const src = pad(img, k >> 1);
  return img.map((row, r) => row.map((_, c) => {
    let s = 0;
    for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) s += kernel[i][j] * src[r + i][c + j];
    return s;
  }));
}

function sobelMagnitude(img) {
  const gx = convolveSame(img, SOBEL_X);
  const gy = convolveSame(img, SOBEL_Y);
  return gx.map((row, r) => row.map((a, c) => Math.round(Math.hypot(a, gy[r][c]))));
}

function normalize(img) {
  const flat = img.flat();
  const lo = Math.min(...flat), hi = Math.max(...flat);
  if (hi === lo) return img.map((row) => row.map(() => 0));
  return img.map((row) => row.map((v) => Math.round((v - lo) * 255 / (hi - lo))));
}

function detectObjects(img, t) {
  const h = img.length, w = img[0].length;
  const seen = new Uint8Array(h * w);
  const boxes = [];
  for (let r = 0; r < h; r++) {
    for (let c = 0; c < w; c++) {
      if (img[r][c] < t || seen[r * w + c]) continue;
      seen[r * w + c] = 1;
      const box = [r, c, r, c];
      const queue = [[r, c]];
      for (let head = 0; head < queue.length; head++) {
        const [y, x] = queue[head];
        box[0] = Math.min(box[0], y); box[1] = Math.min(box[1], x);
        box[2] = Math.max(box[2], y); box[3] = Math.max(box[3], x);
        for (const [ny, nx] of [[y + 1, x], [y - 1, x], [y, x + 1], [y, x - 1]]) {
          if (ny >= 0 && ny < h && nx >= 0 && nx < w && img[ny][nx] >= t && !seen[ny * w + nx]) {
            seen[ny * w + nx] = 1;
            queue.push([ny, nx]);
          }
        }
      }
      boxes.push(box);
    }
  }
  return boxes.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}`
      }
    }
  ];

  window.CP_TRACKS = window.CP_TRACKS || {};
  window.CP_TRACKS.javascript = {
    id: 'javascript',
    label: 'JAVASCRIPT',
    short: 'JS',
    runner: 'javascript',
    ext: 'js',
    indent: 2,
    blockOpen: /[{[(]\s*(\/\/.*)?$/,
    finale: 'Next step: run L09 on real canvas pixels, then try OpenCV.js.',
    blurb: '9 levels · Beginner → expert · Async JS · Ends in from-scratch computer vision',
    levels,
    errorHelp: [
      [/^TIMEOUT/, 'Something never finished: a loop whose condition never becomes false, or a promise that never resolves or rejects.'],
      [/got undefined$/, 'Your function returned undefined. Did you console.log the result instead of returning it, forget return in a { } arrow body, or miss a return on some path?'],
      [/got \[Promise\]$/, 'You returned a Promise where a value was expected. await it, or make sure the function is not marked async.'],
      [/got NaN$/, 'NaN means a number calculation got bad input. Convert text with Number() and check for missing values.'],
      [/expected "[^"]*", got -?\d/, 'Expected text but got a number. Build the text with a template literal or String(x).'],
      [/expected -?\d[\d.]*, got "/, 'Expected a number but got text. input() returns a string: convert with Number(). Also remember toFixed() returns a string.'],
      [/^ReferenceError: (\w+) is not defined/, 'JavaScript does not know "$1". Check spelling and capitalisation, and declare it with const/let/function. If a test reports this, your code must define something named exactly "$1".'],
      [/^ReferenceError: Cannot access '(\w+)' before initialization/, '"$1" is used before its const/let line runs. Move the declaration earlier.'],
      [/^TypeError: Assignment to constant variable/, 'You reassigned a const. Use let for values that change (const arrays and objects can still be modified).'],
      [/^TypeError: Cannot read properties of (undefined|null) \(reading '([^']+)'\)/, 'You read .$2 from $1. The value you expected (an object, array item or return value) does not exist: check indexes, keys and what the previous function returns.'],
      [/^TypeError: Cannot set properties of (undefined|null)/, 'You tried to set a property on $1. Make sure the object exists first.'],
      [/^TypeError: (.+) is not a function/, '"$1" is not a function. Check the method name (e.g. toUpperCase vs toUppercase) and that the value is the type you think.'],
      [/^TypeError: (.+) is not iterable/, '"$1" cannot be looped over with for...of or spread. Arrays, strings, Maps, Sets and generators can; plain objects need Object.entries().'],
      [/^TypeError: Class constructor (\w+) cannot be invoked without 'new'/, 'Create class instances with new $1(...).'],
      [/^ReferenceError: Must call super constructor/, 'In a subclass constructor, call super(...) before using this.'],
      [/^RangeError: Maximum call stack size exceeded/, 'The recursion never stops: the base case is not reached, or each call does not make the problem smaller.'],
      [/^SyntaxError: Unexpected end of input/, 'A bracket, brace or string is never closed. Count your { } and ( ).'],
      [/^SyntaxError: Unexpected token/, 'JavaScript could not parse the code near that symbol. Look for a missing comma, bracket or brace, or an extra one.'],
      [/^SyntaxError: Identifier '(\w+)' has already been declared/, '"$1" is declared twice in the same scope. Remove one declaration or rename it.'],
      [/^SyntaxError: await is only valid/, 'await only works inside async functions. Mark the function async.'],
      [/^SyntaxError: Invalid or unexpected token/, 'There is a character JavaScript does not understand, often an unclosed string or a smart quote copied from a document.'],
      [/^SyntaxError/, 'JavaScript could not read your code. Look for unclosed brackets or strings, missing commas between items, or a typo in a keyword.'],
      [/the program asked for more input/, 'The program called input() more times than there were input lines. Put one line per input() call in the STDIN box.'],
      [/is not allowed here/, 'This drill is about writing the algorithm yourself, without that built-in.'],
      [/expected rejection with (\w+)/, 'The promise rejected with the wrong error type. Throw / reject with $1.'],
      [/expected the promise to reject/, 'The promise resolved when it should have rejected. Make sure the error path throws or calls reject.'],
      [/expected (\[|\{)/, 'Compare expected and actual closely: order, nesting and value types (5 vs "5") all matter.']
    ]
  };
})();
