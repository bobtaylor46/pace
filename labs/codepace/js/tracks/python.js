/* CODEPACE // PYTHON TRACK
 * Content schema is documented in README.md. Code blocks use String.raw (C``)
 * so backslashes stay literal. Never put a backtick or "${" inside a C`` block.
 *
 * Test helpers available inside every test (see js/runners.js):
 *   eq(actual, expected)        assert equality with a readable message
 *   near(actual, expected, tol) float comparison
 *   raises(Exc, fn, *args)      assert fn(*args) raises Exc, returns the exception
 *   run(inputs)                 (program mode) run the user's program with stdin lines, returns stdout
 *   lines(inputs)               run(...) split into stripped lines
 *   capture(fn, *args)          call fn, returns (result, printed_text)
 */
(function () {
  const C = String.raw;

  const levels = [
    /* ───────────────────────────── L01 ───────────────────────────── */
    {
      id: 'L01', code: 'FOUNDATIONS', title: 'VALUES, VARIABLES & OUTPUT',
      summary: 'print, variables, numbers, strings, input and f-strings.',
      concepts: [
        {
          title: 'OUTPUT & COMMENTS',
          body: C`<p>A Python program runs top to bottom, one statement per line. <code>print()</code> writes text to the console and ends with a newline.</p>
<ul><li><code>print("a", "b")</code> prints <code>a b</code>: arguments are joined by a space.</li>
<li><code>sep=</code> changes the joiner, <code>end=</code> changes the trailing newline.</li>
<li>Everything after <code>#</code> on a line is a comment. Python ignores it.</li></ul>`,
          ex: C`# comments explain intent
print("Hello")
print("a", "b", "c")
print("a", "b", "c", sep="-")
print("no newline", end=" | ")
print("same line")`
        },
        {
          title: 'VARIABLES & TYPES',
          body: C`<p>A variable is a name bound to a value: <code>age = 20</code>. The value has a type, the name does not, so the same name can later hold something else.</p>
<ul><li><code>int</code> whole numbers, <code>float</code> decimals, <code>str</code> text, <code>bool</code> <code>True</code>/<code>False</code>.</li>
<li><code>type(x)</code> tells you the type.</li>
<li>Names use <code>snake_case</code>, cannot start with a digit, and are case-sensitive.</li></ul>`,
          ex: C`age = 20
height = 1.75
name = "Ada"
is_student = True
print(type(age), type(height), type(name), type(is_student))
age = age + 1
print(name, "is now", age)`
        },
        {
          title: 'ARITHMETIC',
          body: C`<p>Operators: <code>+ - * /</code>, floor division <code>//</code>, remainder <code>%</code>, power <code>**</code>. Precedence follows maths; use parentheses to be explicit.</p>
<ul><li><code>/</code> always returns a float: <code>6 / 3</code> is <code>2.0</code>.</li>
<li><code>//</code> and <code>%</code> split a number: <code>125 // 60</code> is <code>2</code>, <code>125 % 60</code> is <code>5</code>.</li>
<li>Convert with <code>int("42")</code>, <code>float("3.5")</code>, <code>str(7)</code>. <code>round(x, 2)</code> rounds.</li></ul>`,
          ex: C`print(7 / 2, 7 // 2, 7 % 2, 2 ** 10)
total_seconds = 125
print(total_seconds // 60, "min", total_seconds % 60, "s")
print(int("42") + 1, float("3.5") * 2)`
        },
        {
          title: 'STRINGS & INPUT',
          body: C`<p>Strings are sequences of characters. Index from 0: <code>s[0]</code> is the first, <code>s[-1]</code> the last. Slice with <code>s[start:stop]</code> (stop is excluded).</p>
<ul><li>Methods return new strings: <code>.upper()</code>, <code>.lower()</code>, <code>.strip()</code>, <code>.replace(a, b)</code>. <code>.split()</code> breaks text into a list of words: <code>"a b".split()</code> → <code>["a", "b"]</code>, and you index it the same way.</li>
<li>f-strings embed values: <code>f"{name} is {age}"</code>. Format specs: <code>f"{x:.2f}"</code> shows 2 decimals.</li>
<li><code>input()</code> reads one line as a <b>str</b>. Convert it before doing maths. (Use the STDIN box to feed it.)</li></ul>`,
          ex: C`s = "  Python Lab  "
clean = s.strip()
print(clean.upper(), len(clean), clean[0], clean[-3:])
words = clean.split()
print(words[0], "/", words[1])
price = 4.5
print(f"Price: {price:.2f}")
qty = int(input())
print(f"{qty} x {price:.2f} = {qty * price:.2f}")`,
          stdin: '3'
        }
      ],
      quiz: [
        { q: 'What does <code>7 // 2</code> evaluate to?', opts: ['3.5', '3', '4', '1'], a: 1, why: '<code>//</code> is floor division: it drops the fractional part.' },
        { q: 'What type does <code>input()</code> return?', opts: ['int', 'str', 'float', 'depends on what was typed'], a: 1, why: 'input() always returns text; convert with int() or float().' },
        { q: 'What is <code>"python"[1:4]</code>?', opts: ['"pyt"', '"yth"', '"ytho"', '"pyth"'], a: 1, why: 'Index 1 up to (not including) 4: y, t, h.' },
        { q: 'What does <code>f"{2/8:.2f}"</code> produce?', opts: ['"0.25"', '"0.2"', '"2/8"', '"0.250"'], a: 0, why: '<code>.2f</code> formats a float with exactly 2 decimals.' }
      ],
      drills: [
        {
          id: 'd1', tier: 1, title: 'BOOT SEQUENCE', mode: 'program',
          prompt: C`<p>Print exactly two lines:</p><pre>Hello, CODEPACE
Level 1 online</pre>`,
          starter: C`# print two lines
`,
          tests: [
            ['prints the two exact lines', C`eq(run([]), "Hello, CODEPACE\nLevel 1 online\n")`]
          ],
          hint: 'Two print() calls. Watch capitalisation and the comma.',
          solution: C`print("Hello, CODEPACE")
print("Level 1 online")`
        },
        {
          id: 'd2', tier: 1, title: 'KM → MILES', mode: 'program', stdin: '42.195',
          prompt: C`<p>Read a distance in km (one line). Print it converted to miles (1 km = 0.621371 mi) with 2 decimals, echoing the input exactly as typed:</p><pre>42.195 km = 26.22 mi</pre>`,
          starter: C`text = input()
# convert text to a float, then print the result
`,
          tests: [
            ['42.195 → 26.22', C`eq(run(["42.195"]).strip(), "42.195 km = 26.22 mi")`],
            ['5 → 3.11', C`eq(run(["5"]).strip(), "5 km = 3.11 mi")`],
            ['0 → 0.00', C`eq(run(["0"]).strip(), "0 km = 0.00 mi")`]
          ],
          hint: 'km = float(text); then f"{text} km = {km * 0.621371:.2f} mi"',
          solution: C`text = input()
km = float(text)
print(f"{text} km = {km * 0.621371:.2f} mi")`
        },
        {
          id: 'd3', tier: 2, title: 'CLOCK SPLIT', mode: 'program', stdin: '3725',
          prompt: C`<p>Read a whole number of seconds. Print it as hours, minutes and seconds:</p><pre>3725  →  1h 2m 5s</pre>`,
          starter: C`seconds = int(input())
`,
          tests: [
            ['3725 → 1h 2m 5s', C`eq(run(["3725"]).strip(), "1h 2m 5s")`],
            ['59 → 0h 0m 59s', C`eq(run(["59"]).strip(), "0h 0m 59s")`],
            ['86399 → 23h 59m 59s', C`eq(run(["86399"]).strip(), "23h 59m 59s")`]
          ],
          hint: 'hours = seconds // 3600. The remainder (seconds % 3600) splits into minutes and seconds the same way with 60.',
          solution: C`seconds = int(input())
hours = seconds // 3600
minutes = seconds % 3600 // 60
secs = seconds % 60
print(f"{hours}h {minutes}m {secs}s")`
        },
        {
          id: 'd4', tier: 3, title: 'ID BADGE', mode: 'program', stdin: '  grace hopper ',
          prompt: C`<p>Read a full name "first last" (may have stray spaces, any case). Print two lines:</p><pre>Initials: G.H.
Handle: hopper_g</pre><p>Handle = last name in lowercase, underscore, first initial in lowercase.</p>`,
          starter: C`full = input()
`,
          tests: [
            ['grace hopper', C`eq(lines(["  grace hopper "]), ["Initials: G.H.", "Handle: hopper_g"])`],
            ['Ada Lovelace', C`eq(lines(["Ada Lovelace"]), ["Initials: A.L.", "Handle: lovelace_a"])`],
            ['ALAN TURING', C`eq(lines(["ALAN TURING"]), ["Initials: A.T.", "Handle: turing_a"])`]
          ],
          hint: 'parts = full.split() gives ["grace", "hopper"]. parts[0][0] is the first letter of the first name.',
          solution: C`full = input()
parts = full.split()
first = parts[0]
last = parts[1]
print(f"Initials: {first[0].upper()}.{last[0].upper()}.")
print(f"Handle: {last.lower()}_{first[0].lower()}")`
        }
      ],
      project: {
        title: 'RECEIPT PRINTER', mode: 'program', stdin: 'Coffee\n4.50\n3\n8',
        brief: C`<p>Build a till receipt. The program reads four lines: item name, unit price, quantity, tax rate in percent. It prints:</p>
<pre>ITEM: Coffee
QTY: 3 @ 4.50
SUBTOTAL: 13.50
TAX (8%): 1.08
TOTAL: 14.58</pre><p>All money has 2 decimals. The tax line shows the rate exactly as typed.</p>`,
        starter: C`name = input()
price = float(input())
# read quantity and tax rate next
`,
        milestones: [
          {
            title: 'HEADER LINES', desc: 'Read all four inputs; print the ITEM and QTY lines.',
            tests: [
              ['ITEM line', C`eq(lines(["Coffee", "4.50", "3", "8"])[0], "ITEM: Coffee")`],
              ['QTY line with 2-decimal price', C`eq(lines(["Coffee", "4.50", "3", "8"])[1], "QTY: 3 @ 4.50")`],
              ['second order', C`eq(lines(["Notebook", "2.25", "4", "5"])[:2], ["ITEM: Notebook", "QTY: 4 @ 2.25"])`]
            ]
          },
          {
            title: 'SUBTOTAL', desc: 'Price × quantity.',
            tests: [
              ['SUBTOTAL 13.50', C`assert "SUBTOTAL: 13.50" in lines(["Coffee", "4.50", "3", "8"]), "missing SUBTOTAL: 13.50"`],
              ['SUBTOTAL 9.00', C`assert "SUBTOTAL: 9.00" in lines(["Notebook", "2.25", "4", "5"]), "missing SUBTOTAL: 9.00"`]
            ]
          },
          {
            title: 'TAX & TOTAL', desc: 'Tax line with the typed rate, then the grand total.',
            tests: [
              ['full receipt (coffee)', C`eq(lines(["Coffee", "4.50", "3", "8"]), ["ITEM: Coffee", "QTY: 3 @ 4.50", "SUBTOTAL: 13.50", "TAX (8%): 1.08", "TOTAL: 14.58"])`],
              ['full receipt (notebook)', C`eq(lines(["Notebook", "2.25", "4", "5"]), ["ITEM: Notebook", "QTY: 4 @ 2.25", "SUBTOTAL: 9.00", "TAX (5%): 0.45", "TOTAL: 9.45"])`]
            ]
          }
        ],
        hint: 'Keep the rate text for printing and a float copy for maths: tax = subtotal * rate / 100.',
        solution: C`name = input()
price = float(input())
qty = int(input())
rate_text = input()
rate = float(rate_text)
subtotal = price * qty
tax = subtotal * rate / 100
print(f"ITEM: {name}")
print(f"QTY: {qty} @ {price:.2f}")
print(f"SUBTOTAL: {subtotal:.2f}")
print(f"TAX ({rate_text}%): {tax:.2f}")
print(f"TOTAL: {subtotal + tax:.2f}")`
      }
    },

    /* ───────────────────────────── L02 ───────────────────────────── */
    {
      id: 'L02', code: 'CONTROL FLOW', title: 'DECISIONS & LOOPS',
      summary: 'Booleans, if/elif/else, while, for and range, accumulators.',
      concepts: [
        {
          title: 'BOOLEANS & COMPARISONS',
          body: C`<p>Comparisons <code>== != &lt; &lt;= &gt; &gt;=</code> produce <code>True</code> or <code>False</code>. Combine them with <code>and</code>, <code>or</code>, <code>not</code>.</p>
<ul><li><code>and</code>/<code>or</code> short-circuit: the right side runs only if needed.</li>
<li>Chained comparisons work: <code>0 &lt;= x &lt;= 100</code>.</li>
<li>Truthiness: <code>0</code>, <code>""</code>, empty containers and <code>None</code> count as false.</li></ul>`,
          ex: C`x = 42
print(x > 10, x == 42, x != 42)
print(0 <= x <= 100 and x % 2 == 0)
print(not (x > 50 or x < 0))
print(bool(""), bool("hi"), bool(0), bool(7))`
        },
        {
          title: 'IF / ELIF / ELSE',
          body: C`<p>Branches run the first block whose condition is true. Blocks are defined by <b>indentation</b> (4 spaces).</p>
<ul><li>Order matters: test the most specific condition first.</li>
<li><code>else</code> is optional and catches everything left over.</li></ul>`,
          ex: C`temp = int(input())
if temp >= 30:
    print("hot")
elif temp >= 15:
    print("mild")
else:
    print("cold")`,
          stdin: '22'
        },
        {
          title: 'WHILE LOOPS',
          body: C`<p><code>while condition:</code> repeats while the condition stays true. Something inside must eventually make it false.</p>
<ul><li><code>break</code> leaves the loop now; <code>continue</code> skips to the next round.</li>
<li>Use while when you don't know the number of rounds in advance.</li></ul>`,
          ex: C`n = 1
while n < 100:
    n = n * 3
print("first power of 3 above 100:", n)

count = 0
while True:
    count += 1
    if count == 5:
        break
print("stopped at", count)`
        },
        {
          title: 'FOR LOOPS & RANGE',
          body: C`<p><code>for x in sequence:</code> visits each item. <code>range(stop)</code>, <code>range(start, stop)</code>, <code>range(start, stop, step)</code> produce integers; stop is excluded.</p>
<ul><li>Accumulator pattern: start a total at 0 and add inside the loop.</li>
<li>Strings are sequences too: <code>for ch in "abc"</code>.</li></ul>`,
          ex: C`total = 0
for i in range(1, 11):
    total += i
print("sum 1..10 =", total)
for i in range(10, 0, -3):
    print(i, end=" ")
print()
for ch in "loop":
    print(ch.upper(), end="")
print()`
        }
      ],
      quiz: [
        { q: 'Which numbers does <code>range(2, 10, 3)</code> produce?', opts: ['2 5 8', '2 5 8 11', '3 6 9', '2 4 6 8'], a: 0, why: 'Start at 2, step 3, stop before 10.' },
        { q: 'What is <code>not (3 &gt; 2 and 1 &gt; 2)</code>?', opts: ['True', 'False', 'Error', 'None'], a: 0, why: '3 > 2 and 1 > 2 is False; not False is True.' },
        { q: 'Which statement exits a loop immediately?', opts: ['continue', 'pass', 'break', 'return'], a: 2, why: 'break ends the loop; continue only skips the rest of this round.' },
        { q: 'What is <code>-3 % 2</code> in Python?', opts: ['-1', '1', '0', 'Error'], a: 1, why: 'Python\'s % takes the sign of the divisor, so -3 % 2 is 1. That is why n % 2 works for odd negatives too.' }
      ],
      drills: [
        {
          id: 'd1', tier: 1, title: 'PARITY CHECK', mode: 'program', stdin: '7',
          prompt: C`<p>Read an integer and print <code>even</code> or <code>odd</code>.</p>`,
          starter: C`n = int(input())
`,
          tests: [
            ['4 → even', C`eq(run(["4"]).strip(), "even")`],
            ['7 → odd', C`eq(run(["7"]).strip(), "odd")`],
            ['0 → even', C`eq(run(["0"]).strip(), "even")`],
            ['-3 → odd', C`eq(run(["-3"]).strip(), "odd")`]
          ],
          hint: 'n % 2 == 0 means even.',
          solution: C`n = int(input())
if n % 2 == 0:
    print("even")
else:
    print("odd")`
        },
        {
          id: 'd2', tier: 2, title: 'GRADE BANDS', mode: 'program', stdin: '85',
          prompt: C`<p>Read a score. Print <code>A</code> (90+), <code>B</code> (80+), <code>C</code> (70+), <code>D</code> (60+) or <code>F</code>. Scores outside 0–100 print <code>invalid</code>.</p>`,
          starter: C`score = int(input())
`,
          tests: [
            ['boundaries A/B', C`eq([run([s]).strip() for s in ["95", "90", "89", "80"]], ["A", "A", "B", "B"])`],
            ['C, D, F', C`eq([run([s]).strip() for s in ["72", "60", "59", "0"]], ["C", "D", "F", "F"])`],
            ['out of range', C`eq([run([s]).strip() for s in ["101", "-1"]], ["invalid", "invalid"])`]
          ],
          hint: 'Check invalid first, then go from the highest band down with elif.',
          solution: C`score = int(input())
if score < 0 or score > 100:
    print("invalid")
elif score >= 90:
    print("A")
elif score >= 80:
    print("B")
elif score >= 70:
    print("C")
elif score >= 60:
    print("D")
else:
    print("F")`
        },
        {
          id: 'd3', tier: 2, title: 'MULTIPLES SUM', mode: 'program', stdin: '10',
          prompt: C`<p>Read <code>n</code>. Print the sum of all natural numbers <b>below</b> n that are divisible by 3 or 5. (n = 10 → 3+5+6+9 = 23)</p>`,
          starter: C`n = int(input())
total = 0
`,
          tests: [
            ['10 → 23', C`eq(run(["10"]).strip(), "23")`],
            ['1 → 0', C`eq(run(["1"]).strip(), "0")`],
            ['16 → 60', C`eq(run(["16"]).strip(), "60")`],
            ['1000 → 233168', C`eq(run(["1000"]).strip(), "233168")`]
          ],
          hint: 'for i in range(n): if i % 3 == 0 or i % 5 == 0: total += i',
          solution: C`n = int(input())
total = 0
for i in range(n):
    if i % 3 == 0 or i % 5 == 0:
        total += i
print(total)`
        },
        {
          id: 'd4', tier: 3, title: 'COLLATZ STEPS', mode: 'program', stdin: '6',
          prompt: C`<p>Read a positive integer n. Repeat: if n is even, halve it; otherwise n = 3n + 1. Print how many steps it takes to reach 1.</p><pre>6 → 3 → 10 → 5 → 16 → 8 → 4 → 2 → 1   (8 steps)</pre>`,
          starter: C`n = int(input())
steps = 0
`,
          tests: [
            ['6 → 8', C`eq(run(["6"]).strip(), "8")`],
            ['1 → 0', C`eq(run(["1"]).strip(), "0")`],
            ['7 → 16', C`eq(run(["7"]).strip(), "16")`],
            ['27 → 111', C`eq(run(["27"]).strip(), "111")`]
          ],
          hint: 'A while n != 1 loop. Use // for halving so n stays an int.',
          solution: C`n = int(input())
steps = 0
while n != 1:
    if n % 2 == 0:
        n = n // 2
    else:
        n = 3 * n + 1
    steps += 1
print(steps)`
        }
      ],
      project: {
        title: 'NUMBER ANALYZER', mode: 'program', stdin: '28',
        brief: C`<p>Read an integer n and print a report:</p>
<pre>DIVISORS: 1 2 4 7 14 28
PRIME: no
PERFECT: yes</pre>
<p>A prime has exactly two divisors. A perfect number equals the sum of its divisors excluding itself. If n ≤ 0, print only <code>INVALID</code>.</p>`,
        starter: C`n = int(input())
`,
        milestones: [
          {
            title: 'DIVISOR SCAN', desc: 'Print the DIVISORS line, ascending, space-separated.',
            tests: [
              ['6', C`eq(lines(["6"])[0], "DIVISORS: 1 2 3 6")`],
              ['7', C`eq(lines(["7"])[0], "DIVISORS: 1 7")`],
              ['1', C`eq(lines(["1"])[0], "DIVISORS: 1")`]
            ]
          },
          {
            title: 'PRIMALITY', desc: 'Second line PRIME: yes/no.',
            tests: [
              ['7 is prime', C`eq(lines(["7"])[1], "PRIME: yes")`],
              ['6 and 1 are not', C`eq([lines(["6"])[1], lines(["1"])[1]], ["PRIME: no", "PRIME: no"])`],
              ['97 is prime', C`eq(lines(["97"])[1], "PRIME: yes")`]
            ]
          },
          {
            title: 'PERFECTION & GUARD', desc: 'Third line PERFECT: yes/no; n ≤ 0 prints only INVALID.',
            tests: [
              ['6 and 28 perfect', C`eq([lines(["6"])[2], lines(["28"])[2]], ["PERFECT: yes", "PERFECT: yes"])`],
              ['1 and 12 not perfect', C`eq([lines(["1"])[2], lines(["12"])[2]], ["PERFECT: no", "PERFECT: no"])`],
              ['full report 28', C`eq(lines(["28"]), ["DIVISORS: 1 2 4 7 14 28", "PRIME: no", "PERFECT: yes"])`],
              ['0 and -5 invalid', C`eq([lines(["0"]), lines(["-5"])], [["INVALID"], ["INVALID"]])`]
            ]
          }
        ],
        hint: 'One loop over range(1, n + 1) can build the divisor text, count divisors and sum the proper ones at the same time.',
        solution: C`n = int(input())
if n <= 0:
    print("INVALID")
else:
    text = ""
    count = 0
    proper_sum = 0
    for d in range(1, n + 1):
        if n % d == 0:
            text = text + " " + str(d)
            count += 1
            if d != n:
                proper_sum += d
    print("DIVISORS:" + text)
    print("PRIME: " + ("yes" if count == 2 else "no"))
    print("PERFECT: " + ("yes" if proper_sum == n else "no"))`
      }
    },

    /* ───────────────────────────── L03 ───────────────────────────── */
    {
      id: 'L03', code: 'DATA STRUCTURES', title: 'LISTS, DICTS, TUPLES & SETS',
      summary: 'Store, look up, count and group data with the core containers.',
      concepts: [
        {
          title: 'LISTS',
          body: C`<p>A list is an ordered, mutable sequence: <code>nums = [3, 1, 2]</code>.</p>
<ul><li>Index and slice like strings. <code>.append(x)</code>, <code>.pop()</code>, <code>.insert(i, x)</code>, <code>.remove(x)</code> change it in place.</li>
<li><code>len</code>, <code>sum</code>, <code>min</code>, <code>max</code>, <code>sorted(...)</code> (new list) and <code>x in nums</code> work on any list.</li>
<li><code>"a b".split()</code> makes a list; <code>" ".join(words)</code> glues a list of strings back together.</li></ul>`,
          ex: C`nums = [int(t) for t in "5 3 9 1".split()]
nums.append(7)
print(nums, len(nums), sum(nums), min(nums), max(nums))
print(sorted(nums), nums[1:3], 9 in nums)
print("-".join(["a", "b", "c"]))`
        },
        {
          title: 'LOOPING OVER LISTS',
          body: C`<p>Loop over items directly; use <code>enumerate</code> when you also need the index. Building a new list inside a loop with <code>append</code> is the classic pattern; the one-line form <code>[expr for x in items]</code> is a list comprehension.</p>`,
          ex: C`words = ["red", "green", "blue"]
for i, w in enumerate(words):
    print(i, w)
lengths = []
for w in words:
    lengths.append(len(w))
print(lengths, [w.upper() for w in words])`
        },
        {
          title: 'DICTIONARIES',
          body: C`<p>A dict maps keys to values: <code>ages = {"ada": 36}</code>. Lookups by key are fast.</p>
<ul><li><code>d[key] = value</code> adds or updates; <code>d.get(key, default)</code> avoids a KeyError.</li>
<li>Counting pattern: <code>counts[w] = counts.get(w, 0) + 1</code>.</li>
<li>Iterate with <code>for k, v in d.items()</code>; <code>sorted(d)</code> gives sorted keys. <code>del d[k]</code> removes.</li></ul>`,
          ex: C`counts = {}
for w in "the cat and the hat".split():
    counts[w] = counts.get(w, 0) + 1
print(counts)
for word in sorted(counts):
    print(word, counts[word])
print(counts.get("dog", 0))`
        },
        {
          title: 'TUPLES & SETS',
          body: C`<p>A tuple is a fixed sequence: <code>point = (3, 4)</code>. Unpack it: <code>x, y = point</code>. Tuples can be dict keys.</p>
<p>A set holds unique items with fast membership: <code>{1, 2, 3}</code>. Operations: <code>|</code> union, <code>&amp;</code> intersection, <code>-</code> difference. Sets have no order.</p>`,
          ex: C`x, y = (3, 4)
print(x, y)
seen = set()
for ch in "mississippi":
    seen.add(ch)
print(sorted(seen))
a, b = {1, 2, 3}, {2, 3, 4}
print(a | b, a & b, a - b)`
        }
      ],
      quiz: [
        { q: 'What is <code>[4, 5, 6][-1]</code>?', opts: ['4', '6', '-1', 'Error'], a: 1, why: 'Negative indexes count from the end.' },
        { q: '<code>d.get("x", 0)</code> when "x" is missing returns…', opts: ['None', 'KeyError', '0', '"x"'], a: 2, why: 'get returns the default instead of raising.' },
        { q: 'What is <code>len({1, 1, 2, 2, 3})</code>?', opts: ['5', '3', '2', '1'], a: 1, why: 'Sets drop duplicates.' },
        { q: 'Which can be a dict key?', opts: ['[1, 2]', '(1, 2)', '{1, 2}', '{"a": 1}'], a: 1, why: 'Keys must be immutable (hashable); tuples are, lists/sets/dicts are not.' }
      ],
      drills: [
        {
          id: 'd1', tier: 1, title: 'SERIES STATS', mode: 'program', stdin: '4 8 1 9 3',
          prompt: C`<p>Read one line of space-separated integers. Print:</p><pre>MIN: 1
MAX: 9
MEAN: 5.00</pre>`,
          starter: C`nums = [int(t) for t in input().split()]
`,
          tests: [
            ['4 8 1 9 3', C`eq(lines(["4 8 1 9 3"]), ["MIN: 1", "MAX: 9", "MEAN: 5.00"])`],
            ['single value', C`eq(lines(["7"]), ["MIN: 7", "MAX: 7", "MEAN: 7.00"])`],
            ['negatives', C`eq(lines(["-2 2 3"]), ["MIN: -2", "MAX: 3", "MEAN: 1.00"])`],
            ['fractional mean', C`eq(lines(["1 2"])[2], "MEAN: 1.50")`]
          ],
          hint: 'mean = sum(nums) / len(nums)',
          solution: C`nums = [int(t) for t in input().split()]
print(f"MIN: {min(nums)}")
print(f"MAX: {max(nums)}")
print(f"MEAN: {sum(nums) / len(nums):.2f}")`
        },
        {
          id: 'd2', tier: 2, title: 'DEDUPE STREAM', mode: 'program', stdin: 'a b a c b',
          prompt: C`<p>Read a line of words. Print the distinct words in the order they first appear, space-separated.</p><pre>a b a c b  →  a b c</pre>`,
          starter: C`words = input().split()
`,
          tests: [
            ['a b a c b', C`eq(run(["a b a c b"]).strip(), "a b c")`],
            ['all same', C`eq(run(["x x x"]).strip(), "x")`],
            ['order kept', C`eq(run(["zeta alpha zeta beta alpha"]).strip(), "zeta alpha beta")`]
          ],
          hint: 'Keep a set of words seen so far and a list for the output.',
          solution: C`words = input().split()
seen = set()
out = []
for w in words:
    if w not in seen:
        seen.add(w)
        out.append(w)
print(" ".join(out))`
        },
        {
          id: 'd3', tier: 2, title: 'WORD FREQUENCY', mode: 'program', stdin: 'The cat the hat',
          prompt: C`<p>Read a line. Count words case-insensitively and print <code>word: count</code> for each distinct word, alphabetically.</p><pre>The cat the hat  →  cat: 1
                     hat: 1
                     the: 2</pre>`,
          starter: C`words = input().lower().split()
counts = {}
`,
          tests: [
            ['The cat the hat', C`eq(lines(["The cat the hat"]), ["cat: 1", "hat: 1", "the: 2"])`],
            ['single word', C`eq(lines(["Hello"]), ["hello: 1"])`],
            ['mixed case', C`eq(lines(["b A a B c"]), ["a: 2", "b: 2", "c: 1"])`]
          ],
          hint: 'counts[w] = counts.get(w, 0) + 1, then loop over sorted(counts).',
          solution: C`words = input().lower().split()
counts = {}
for w in words:
    counts[w] = counts.get(w, 0) + 1
for w in sorted(counts):
    print(f"{w}: {counts[w]}")`
        },
        {
          id: 'd4', tier: 3, title: 'ANAGRAM GROUPS', mode: 'program', stdin: 'listen silent enlist google tinsel banana',
          prompt: C`<p>Read a line of words. Group anagrams (same letters, any order). Print one group per line, words space-separated in input order; groups ordered by first appearance.</p><pre>listen silent enlist tinsel
google
banana</pre>`,
          starter: C`words = input().split()
`,
          tests: [
            ['example', C`eq(lines(["listen silent enlist google tinsel banana"]), ["listen silent enlist tinsel", "google", "banana"])`],
            ['pairs', C`eq(lines(["ab ba cd dc ab"]), ["ab ba ab", "cd dc"])`],
            ['no anagrams', C`eq(lines(["one two"]), ["one", "two"])`]
          ],
          hint: 'A key for a word: "".join(sorted(word)). Map key → list of words. Dicts remember insertion order.',
          solution: C`words = input().split()
groups = {}
for w in words:
    key = "".join(sorted(w))
    if key not in groups:
        groups[key] = []
    groups[key].append(w)
for key in groups:
    print(" ".join(groups[key]))`
        }
      ],
      project: {
        title: 'INVENTORY LEDGER', mode: 'program', stdin: 'ADD apple 5\nADD pear 2\nREMOVE apple 2\nQUERY apple\nREPORT\nEND',
        brief: C`<p>A command-driven stock tracker. Read commands one per line until <code>END</code>:</p>
<ul><li><code>ADD name qty</code> adds stock.</li>
<li><code>REMOVE name qty</code> removes stock; if there isn't enough, print <code>ERROR: insufficient name</code> and change nothing.</li>
<li><code>QUERY name</code> prints <code>name: qty</code> (0 if unknown).</li>
<li><code>REPORT</code> prints every item with qty &gt; 0 as <code>name: qty</code> alphabetically, then <code>TOTAL: n</code>; or just <code>EMPTY</code> if there is nothing in stock.</li></ul>`,
        starter: C`stock = {}
while True:
    line = input()
    if line == "END":
        break
    parts = line.split()
    # dispatch on parts[0]
`,
        milestones: [
          {
            title: 'ADD & QUERY', desc: 'Track additions; QUERY prints current quantity.',
            tests: [
              ['add then query', C`eq(lines(["ADD apple 5", "ADD apple 3", "QUERY apple", "END"]), ["apple: 8"])`],
              ['unknown item is 0', C`eq(lines(["QUERY pear", "END"]), ["pear: 0"])`]
            ]
          },
          {
            title: 'REMOVE & GUARD', desc: 'Remove stock; refuse to go below zero.',
            tests: [
              ['remove', C`eq(lines(["ADD apple 5", "REMOVE apple 2", "QUERY apple", "END"]), ["apple: 3"])`],
              ['insufficient', C`eq(lines(["ADD apple 1", "REMOVE apple 2", "QUERY apple", "END"]), ["ERROR: insufficient apple", "apple: 1"])`],
              ['remove unknown', C`eq(lines(["REMOVE kiwi 1", "END"]), ["ERROR: insufficient kiwi"])`]
            ]
          },
          {
            title: 'REPORT', desc: 'Sorted report with total; EMPTY when nothing is in stock.',
            tests: [
              ['report', C`eq(lines(["ADD pear 2", "ADD apple 5", "REMOVE apple 2", "REPORT", "END"]), ["apple: 3", "pear: 2", "TOTAL: 5"])`],
              ['zero items hidden', C`eq(lines(["ADD fig 1", "REMOVE fig 1", "ADD date 4", "REPORT", "END"]), ["date: 4", "TOTAL: 4"])`],
              ['empty', C`eq(lines(["REPORT", "ADD fig 1", "REMOVE fig 1", "REPORT", "END"]), ["EMPTY", "EMPTY"])`]
            ]
          }
        ],
        hint: 'stock.get(name, 0) handles unknown items. For REPORT, build a list of names with qty > 0 first.',
        solution: C`stock = {}
while True:
    line = input()
    if line == "END":
        break
    parts = line.split()
    cmd = parts[0]
    if cmd == "ADD":
        stock[parts[1]] = stock.get(parts[1], 0) + int(parts[2])
    elif cmd == "REMOVE":
        name, qty = parts[1], int(parts[2])
        if stock.get(name, 0) < qty:
            print(f"ERROR: insufficient {name}")
        else:
            stock[name] -= qty
    elif cmd == "QUERY":
        print(f"{parts[1]}: {stock.get(parts[1], 0)}")
    elif cmd == "REPORT":
        names = [n for n in sorted(stock) if stock[n] > 0]
        if not names:
            print("EMPTY")
        else:
            for n in names:
                print(f"{n}: {stock[n]}")
            print(f"TOTAL: {sum(stock[n] for n in names)}")`
      }
    },

    /* ───────────────────────────── L04 ───────────────────────────── */
    {
      id: 'L04', code: 'FUNCTIONS', title: 'FUNCTIONS, SCOPE & RECURSION',
      summary: 'Package logic into reusable, testable units. From here on drills test your functions directly.',
      concepts: [
        {
          title: 'DEFINING FUNCTIONS',
          body: C`<p><code>def name(params):</code> defines a function; <code>return value</code> sends a result back. Without return, a function returns <code>None</code>.</p>
<p><b>Return, don't print.</b> From this level on, the checker calls your functions and inspects what they return.</p>`,
          ex: C`def area(width, height):
    """Return the area of a rectangle."""
    return width * height

def greet(name):
    print("hi", name)   # prints, returns None

print(area(3, 4))
result = greet("Ada")
print(result)`
        },
        {
          title: 'ARGUMENTS',
          body: C`<p>Parameters can have defaults: <code>def power(x, exp=2)</code>. Callers may pass by keyword: <code>power(exp=3, x=2)</code>.</p>
<ul><li><code>*args</code> collects extra positional arguments into a tuple; <code>**kwargs</code> collects keyword ones into a dict.</li>
<li>Never use a mutable default like <code>[]</code>; use <code>None</code> and create the list inside.</li></ul>`,
          ex: C`def power(x, exp=2):
    return x ** exp

def total(*nums):
    return sum(nums)

print(power(5), power(2, 10), power(exp=3, x=2))
print(total(1, 2, 3, 4))`
        },
        {
          title: 'SCOPE',
          body: C`<p>Names assigned inside a function are <b>local</b>: they vanish when it returns and don't touch outer names. Functions can read globals, but good functions take what they need as parameters and return results (pure functions are easy to test).</p>`,
          ex: C`count = 10
def bump(count):
    count = count + 1   # local copy
    return count
print(bump(count), count)`
        },
        {
          title: 'RECURSION & FUNCTIONS AS VALUES',
          body: C`<p>A recursive function calls itself on a smaller problem and stops at a <b>base case</b>.</p>
<p>Functions are values: you can pass them around. <code>sorted(items, key=f)</code> sorts by <code>f(item)</code>. A <code>lambda</code> is a tiny inline function: <code>key=lambda p: p[1]</code>.</p>`,
          ex: C`def factorial(n):
    if n <= 1:          # base case
        return 1
    return n * factorial(n - 1)

print(factorial(5))
pairs = [("b", 2), ("a", 3), ("c", 1)]
print(sorted(pairs, key=lambda p: p[1]))
print(sorted(pairs, key=lambda p: -p[1]))
print(isinstance([1, 2], list))`
        }
      ],
      quiz: [
        { q: 'A function with no return statement returns…', opts: ['0', 'None', 'an empty string', 'an error'], a: 1, why: 'Falling off the end returns None.' },
        { q: 'Given <code>def f(a, b=2)</code>, what is b in <code>f(1)</code>?', opts: ['1', '2', 'None', 'Error'], a: 1, why: 'Missing arguments take their default.' },
        { q: 'What stops a recursive function from running forever?', opts: ['A return type', 'A base case', 'A global variable', 'A loop'], a: 1, why: 'The base case returns without recursing.' },
        { q: '<code>sorted(words, key=len)</code> sorts words by…', opts: ['alphabet', 'length', 'reverse', 'frequency'], a: 1, why: 'The key function is applied to each item and its result is compared.' }
      ],
      drills: [
        {
          id: 'd1', tier: 1, title: 'TEMP CONVERTER', mode: 'module',
          prompt: C`<p>Write <code>celsius_to_f(c)</code> returning c × 9/5 + 32.</p>`,
          starter: C`def celsius_to_f(c):
    pass
`,
          tests: [
            ['0 → 32', C`eq(celsius_to_f(0), 32)`],
            ['100 → 212', C`eq(celsius_to_f(100), 212)`],
            ['-40 → -40', C`eq(celsius_to_f(-40), -40)`],
            ['37.5 → 99.5', C`near(celsius_to_f(37.5), 99.5)`]
          ],
          hint: 'return c * 9 / 5 + 32',
          solution: C`def celsius_to_f(c):
    return c * 9 / 5 + 32`
        },
        {
          id: 'd2', tier: 2, title: 'CLAMP', mode: 'module',
          prompt: C`<p>Write <code>clamp(x, lo=0, hi=1)</code> that limits x to the range [lo, hi].</p>`,
          starter: C`def clamp(x, lo=0, hi=1):
    pass
`,
          tests: [
            ['defaults', C`eq([clamp(-0.5), clamp(0.3), clamp(7)], [0, 0.3, 1])`],
            ['custom range', C`eq([clamp(5, 10, 20), clamp(15, 10, 20), clamp(25, 10, 20)], [10, 15, 20])`],
            ['keywords', C`eq(clamp(300, hi=255), 255)`]
          ],
          hint: 'return max(lo, min(x, hi))',
          solution: C`def clamp(x, lo=0, hi=1):
    return max(lo, min(x, hi))`
        },
        {
          id: 'd3', tier: 2, title: 'PALINDROME', mode: 'module',
          prompt: C`<p>Write <code>is_palindrome(s)</code>: True if s reads the same backwards, ignoring case and anything that isn't a letter or digit.</p>`,
          starter: C`def is_palindrome(s):
    pass
`,
          tests: [
            ['simple', C`eq([is_palindrome("racecar"), is_palindrome("python")], [True, False])`],
            ['sentence', C`eq(is_palindrome("A man, a plan, a canal: Panama"), True)`],
            ['digits & empty', C`eq([is_palindrome("12 21"), is_palindrome(""), is_palindrome("ab")], [True, True, False])`]
          ],
          hint: 'Build a cleaned string with ch.isalnum() and ch.lower(); compare with cleaned[::-1].',
          solution: C`def is_palindrome(s):
    cleaned = "".join(ch.lower() for ch in s if ch.isalnum())
    return cleaned == cleaned[::-1]`
        },
        {
          id: 'd4', tier: 3, title: 'DEEP FLATTEN', mode: 'module',
          prompt: C`<p>Write a <b>recursive</b> <code>flatten(nested)</code> that turns arbitrarily nested lists into one flat list.</p><pre>[1, [2, [3, 4]], 5]  →  [1, 2, 3, 4, 5]</pre>`,
          starter: C`def flatten(nested):
    pass
`,
          tests: [
            ['example', C`eq(flatten([1, [2, [3, 4]], 5]), [1, 2, 3, 4, 5])`],
            ['empty lists', C`eq(flatten([[], [[]], 1]), [1])`],
            ['deep', C`eq(flatten([[[["x"]]], "y"]), ["x", "y"])`],
            ['input untouched', C`
data = [1, [2]]
flatten(data)
eq(data, [1, [2]])`]
          ],
          hint: 'For each item: if isinstance(item, list), extend the result with flatten(item); else append it.',
          solution: C`def flatten(nested):
    out = []
    for item in nested:
        if isinstance(item, list):
            out.extend(flatten(item))
        else:
            out.append(item)
    return out`
        }
      ],
      project: {
        title: 'TEXT ANALYTICS TOOLKIT', mode: 'module',
        brief: C`<p>Build a small library of composable text functions.</p>
<ul><li><code>tokenize(text)</code> → list of lowercase words. Any character that isn't a letter, digit or space acts as a separator.</li>
<li><code>word_freq(text)</code> → dict word → count. <code>top_words(text, n=3)</code> → list of <code>(word, count)</code>, most frequent first, ties alphabetical.</li>
<li><code>summary(text)</code> → <code>"words=5 unique=4 top=hello"</code>; with no words: <code>"words=0 unique=0 top=-"</code>.</li></ul>`,
        starter: C`def tokenize(text):
    pass

def word_freq(text):
    pass

def top_words(text, n=3):
    pass

def summary(text):
    pass
`,
        milestones: [
          {
            title: 'TOKENIZER', desc: 'tokenize() lowercases and splits on punctuation.',
            tests: [
              ['basic', C`eq(tokenize("Hello, world! Hello."), ["hello", "world", "hello"])`],
              ['punctuation joins nothing', C`eq(tokenize("it's 2 o'clock"), ["it", "s", "2", "o", "clock"])`],
              ['empty', C`eq(tokenize("  ...  "), [])`]
            ]
          },
          {
            title: 'FREQUENCIES', desc: 'word_freq() and top_words() with tie-break.',
            tests: [
              ['freq', C`eq(word_freq("a b A c b a"), {"a": 3, "b": 2, "c": 1})`],
              ['top 2', C`eq(top_words("a b A c b a", 2), [("a", 3), ("b", 2)])`],
              ['ties alphabetical', C`eq(top_words("z y x y z w"), [("y", 2), ("z", 2), ("w", 1)])`]
            ]
          },
          {
            title: 'SUMMARY', desc: 'One-line summary built from the other functions.',
            tests: [
              ['summary', C`eq(summary("Hello world, hello there you"), "words=5 unique=4 top=hello")`],
              ['empty', C`eq(summary("!!!"), "words=0 unique=0 top=-")`]
            ]
          }
        ],
        hint: 'top_words: sorted(word_freq(text).items(), key=lambda p: (-p[1], p[0]))[:n]',
        solution: C`def tokenize(text):
    cleaned = ""
    for ch in text.lower():
        cleaned += ch if ch.isalnum() or ch == " " else " "
    return cleaned.split()

def word_freq(text):
    counts = {}
    for w in tokenize(text):
        counts[w] = counts.get(w, 0) + 1
    return counts

def top_words(text, n=3):
    return sorted(word_freq(text).items(), key=lambda p: (-p[1], p[0]))[:n]

def summary(text):
    words = tokenize(text)
    top = top_words(text, 1)
    name = top[0][0] if top else "-"
    return f"words={len(words)} unique={len(set(words))} top={name}"`
      }
    },

    /* ───────────────────────────── L05 ───────────────────────────── */
    {
      id: 'L05', code: 'OBJECTS', title: 'CLASSES & OBJECT-ORIENTED DESIGN',
      summary: 'Model state and behaviour together: classes, dunder methods, inheritance.',
      concepts: [
        {
          title: 'CLASSES & INSTANCES',
          body: C`<p>A class is a blueprint; each instance has its own attributes. <code>__init__</code> runs on creation; <code>self</code> is the instance being worked on.</p>`,
          ex: C`class Dog:
    def __init__(self, name, age=1):
        self.name = name
        self.age = age

    def birthday(self):
        self.age += 1
        return self.age

rex = Dog("Rex")
print(rex.name, rex.age, rex.birthday(), rex.age)`
        },
        {
          title: 'METHODS & STATE',
          body: C`<p>Methods read and change <code>self</code>'s attributes, so objects remember things between calls. Keep invariants inside the class: validate in the method rather than trusting callers.</p>
<p>Import standard modules at the top: <code>import math</code> then <code>math.pi</code>, <code>math.sqrt(x)</code>.</p>`,
          ex: C`import math

class Circle:
    def __init__(self, r):
        self.r = r
    def area(self):
        return math.pi * self.r ** 2
    def scale(self, k):
        if k <= 0:
            return False
        self.r *= k
        return True

c = Circle(1)
print(round(c.area(), 3), c.scale(2), round(c.area(), 3), c.scale(-1))`
        },
        {
          title: 'DUNDER METHODS',
          body: C`<p>Special "double underscore" methods hook objects into Python syntax:</p>
<ul><li><code>__repr__</code> / <code>__str__</code> → how it prints.</li>
<li><code>__eq__</code> → <code>==</code>; <code>__add__</code> → <code>+</code>; <code>__len__</code> → <code>len()</code>.</li></ul>`,
          ex: C`class Money:
    def __init__(self, cents):
        self.cents = cents
    def __add__(self, other):
        return Money(self.cents + other.cents)
    def __eq__(self, other):
        return isinstance(other, Money) and self.cents == other.cents
    def __repr__(self):
        return f"Money({self.cents})"

print(Money(150) + Money(75), Money(5) == Money(5))`
        },
        {
          title: 'INHERITANCE',
          body: C`<p><code>class Child(Parent):</code> reuses the parent's methods. Override a method to specialise it; call the parent's version with <code>super()</code>. Code that only calls shared methods works for every subclass (polymorphism).</p>`,
          ex: C`class Animal:
    def __init__(self, name):
        self.name = name
    def speak(self):
        return "..."
    def intro(self):
        return f"{self.name} says {self.speak()}"

class Cat(Animal):
    def speak(self):
        return "meow"

for a in [Animal("thing"), Cat("Tom")]:
    print(a.intro())`
        }
      ],
      quiz: [
        { q: 'Inside a method, <code>self</code> refers to…', opts: ['the class', 'the instance the method was called on', 'the parent class', 'the module'], a: 1, why: 'obj.method() passes obj as self.' },
        { q: 'When does <code>__init__</code> run?', opts: ['When the class is defined', 'When an instance is created', 'When print() is called', 'When the program ends'], a: 1, why: 'Calling the class creates an instance and runs __init__ on it.' },
        { q: 'Which method makes <code>a == b</code> compare your objects by value?', opts: ['__cmp__', '__eq__', '__equal__', '__hash__'], a: 1, why: '== calls __eq__. Without it, == compares identity.' },
        { q: 'What does <code>super().__init__(name)</code> do in a subclass?', opts: ['Creates a second object', 'Runs the parent class\'s __init__ on this instance', 'Deletes the parent', 'Nothing'], a: 1, why: 'It lets the parent set up its part of the object.' }
      ],
      drills: [
        {
          id: 'd1', tier: 1, title: 'TALLY COUNTER', mode: 'module',
          prompt: C`<p>Write class <code>Counter</code> with attribute <code>value</code> (starts at 0), <code>increment(by=1)</code> which returns the new value, and <code>reset()</code>.</p>`,
          starter: C`class Counter:
    def __init__(self):
        pass
`,
          tests: [
            ['starts at 0', C`eq(Counter().value, 0)`],
            ['increment', C`
c = Counter()
c.increment()
eq(c.increment(5), 6)`],
            ['reset & independent', C`
a, b = Counter(), Counter()
a.increment(3)
a.reset()
b.increment()
eq((a.value, b.value), (0, 1))`]
          ],
          hint: 'self.value = 0 in __init__; increment does self.value += by and returns it.',
          solution: C`class Counter:
    def __init__(self):
        self.value = 0
    def increment(self, by=1):
        self.value += by
        return self.value
    def reset(self):
        self.value = 0`
        },
        {
          id: 'd2', tier: 2, title: 'VECTOR2', mode: 'module',
          prompt: C`<p>Write <code>Vector2(x, y)</code> supporting <code>+</code>, <code>==</code>, <code>repr</code> → <code>Vector2(1, 2)</code>, and <code>length()</code> (Euclidean).</p>`,
          starter: C`class Vector2:
    def __init__(self, x, y):
        self.x = x
        self.y = y
`,
          tests: [
            ['add & eq', C`eq(Vector2(1, 2) + Vector2(3, 4), Vector2(4, 6))`],
            ['not equal', C`assert Vector2(1, 2) != Vector2(2, 1), "Vector2(1, 2) should differ from Vector2(2, 1)"`],
            ['repr', C`eq(repr(Vector2(1, 2)), "Vector2(1, 2)")`],
            ['length', C`near(Vector2(3, 4).length(), 5.0)`]
          ],
          hint: '__add__ returns a new Vector2; __eq__ compares x and y; length uses math.sqrt or ** 0.5.',
          solution: C`class Vector2:
    def __init__(self, x, y):
        self.x = x
        self.y = y
    def __add__(self, other):
        return Vector2(self.x + other.x, self.y + other.y)
    def __eq__(self, other):
        return isinstance(other, Vector2) and (self.x, self.y) == (other.x, other.y)
    def __repr__(self):
        return f"Vector2({self.x}, {self.y})"
    def length(self):
        return (self.x ** 2 + self.y ** 2) ** 0.5`
        },
        {
          id: 'd3', tier: 2, title: 'STACK', mode: 'module',
          prompt: C`<p>Write class <code>Stack</code>: <code>push(x)</code>, <code>pop()</code> and <code>peek()</code> (both return <code>None</code> when empty), <code>is_empty()</code>, and <code>len(stack)</code>.</p>`,
          starter: C`class Stack:
    def __init__(self):
        self.items = []
`,
          tests: [
            ['LIFO order', C`
s = Stack()
for x in [1, 2, 3]:
    s.push(x)
eq([s.pop(), s.pop(), s.peek(), len(s)], [3, 2, 1, 1])`],
            ['empty behaviour', C`
s = Stack()
eq([s.pop(), s.peek(), s.is_empty(), len(s)], [None, None, True, 0])`]
          ],
          hint: 'Use the list end as the top: append / pop(). Define __len__.',
          solution: C`class Stack:
    def __init__(self):
        self.items = []
    def push(self, x):
        self.items.append(x)
    def pop(self):
        return self.items.pop() if self.items else None
    def peek(self):
        return self.items[-1] if self.items else None
    def is_empty(self):
        return not self.items
    def __len__(self):
        return len(self.items)`
        },
        {
          id: 'd4', tier: 3, title: 'SHAPE FAMILY', mode: 'module',
          prompt: C`<p>Write base class <code>Shape(name)</code> with <code>area()</code> returning 0 and <code>describe()</code> → <code>"Rectangle with area 6.00"</code>. Subclasses <code>Rectangle(w, h)</code> and <code>Circle(r)</code> pass their name to <code>super().__init__</code> and override <code>area()</code>.</p>`,
          starter: C`import math

class Shape:
    def __init__(self, name):
        self.name = name
`,
          tests: [
            ['rectangle', C`eq(Rectangle(2, 3).describe(), "Rectangle with area 6.00")`],
            ['circle', C`eq(Circle(1).describe(), "Circle with area 3.14")`],
            ['inheritance', C`
assert isinstance(Circle(2), Shape), "Circle must subclass Shape"
assert "describe" not in Circle.__dict__, "describe() should be inherited, not copied"
eq(Shape("blob").describe(), "blob with area 0.00")`]
          ],
          hint: 'describe() lives only in Shape and calls self.area(); each subclass overrides area().',
          solution: C`import math

class Shape:
    def __init__(self, name):
        self.name = name
    def area(self):
        return 0
    def describe(self):
        return f"{self.name} with area {self.area():.2f}"

class Rectangle(Shape):
    def __init__(self, w, h):
        super().__init__("Rectangle")
        self.w, self.h = w, h
    def area(self):
        return self.w * self.h

class Circle(Shape):
    def __init__(self, r):
        super().__init__("Circle")
        self.r = r
    def area(self):
        return math.pi * self.r ** 2`
        }
      ],
      project: {
        title: 'BANK LEDGER SYSTEM', mode: 'module',
        brief: C`<p>Model a tiny bank.</p>
<ul><li><code>Account(owner, balance=0)</code>: <code>deposit(amt)</code> / <code>withdraw(amt)</code> return True on success, False for amounts ≤ 0 or insufficient funds.</li>
<li>Successful operations append to <code>history</code> as tuples like <code>("deposit", 50)</code>. <code>repr</code> → <code>Account('Ada', 50)</code>.</li>
<li><code>SavingsAccount(owner, balance=0, rate=0.02)</code> subclasses Account: <code>add_interest()</code> adds <code>round(balance × rate, 2)</code> logged as <code>("interest", amt)</code>; at most 3 successful withdrawals.</li>
<li><code>Bank</code>: <code>open(account)</code>, <code>get(owner)</code>, <code>transfer(src, dst, amt)</code> by owner name → bool, <code>total()</code>.</li></ul>`,
        starter: C`class Account:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance
`,
        milestones: [
          {
            title: 'ACCOUNT CORE', desc: 'deposit / withdraw with validation.',
            tests: [
              ['deposit/withdraw', C`
a = Account("Ada")
eq([a.deposit(100), a.withdraw(30), a.balance], [True, True, 70])`],
              ['rejects bad amounts', C`
a = Account("Ada", 10)
eq([a.deposit(0), a.deposit(-5), a.withdraw(11), a.withdraw(-1), a.balance], [False, False, False, False, 10])`]
            ]
          },
          {
            title: 'HISTORY & REPR', desc: 'Log successful operations; readable repr.',
            tests: [
              ['history', C`
a = Account("Ada")
a.deposit(50); a.withdraw(80); a.withdraw(20)
eq(a.history, [("deposit", 50), ("withdraw", 20)])`],
              ['repr', C`eq(repr(Account("Ada", 50)), "Account('Ada', 50)")`],
              ['separate histories', C`
a, b = Account("A"), Account("B")
a.deposit(1)
eq(b.history, [])`]
            ]
          },
          {
            title: 'SAVINGS ACCOUNT', desc: 'Interest and a withdrawal limit via inheritance.',
            tests: [
              ['is an Account', C`assert issubclass(SavingsAccount, Account), "SavingsAccount must subclass Account"`],
              ['interest', C`
s = SavingsAccount("Bo", 1000, rate=0.05)
s.add_interest()
eq([s.balance, s.history[-1]], [1050.0, ("interest", 50.0)])`],
              ['withdraw limit', C`
s = SavingsAccount("Bo", 100)
eq([s.withdraw(1), s.withdraw(1), s.withdraw(1), s.withdraw(1), s.balance], [True, True, True, False, 97])`],
              ['failed withdrawals don\'t count', C`
s = SavingsAccount("Bo", 5)
s.withdraw(50); s.withdraw(50)
eq([s.withdraw(1), s.withdraw(1), s.withdraw(1)], [True, True, True])`]
            ]
          },
          {
            title: 'BANK', desc: 'Accounts by owner, transfers, totals.',
            tests: [
              ['transfer', C`
bank = Bank()
bank.open(Account("Ada", 100)); bank.open(Account("Bo", 5))
eq([bank.transfer("Ada", "Bo", 40), bank.get("Ada").balance, bank.get("Bo").balance, bank.total()], [True, 60, 45, 105])`],
              ['failed transfer changes nothing', C`
bank = Bank()
bank.open(Account("Ada", 10)); bank.open(Account("Bo", 0))
eq([bank.transfer("Ada", "Bo", 50), bank.transfer("Ada", "Nobody", 1), bank.get("Ada").balance, bank.get("Bo").balance], [False, False, 10, 0])`],
              ['works with savings', C`
bank = Bank()
bank.open(SavingsAccount("S", 10)); bank.open(Account("T"))
for _ in range(4):
    bank.transfer("S", "T", 1)
eq(bank.get("T").balance, 3)`]
            ]
          }
        ],
        hint: 'transfer: look both accounts up first (return False if missing), then only deposit if withdraw succeeded. SavingsAccount.withdraw calls super().withdraw() and counts successes.',
        solution: C`class Account:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance
        self.history = []

    def deposit(self, amt):
        if amt <= 0:
            return False
        self.balance += amt
        self.history.append(("deposit", amt))
        return True

    def withdraw(self, amt):
        if amt <= 0 or amt > self.balance:
            return False
        self.balance -= amt
        self.history.append(("withdraw", amt))
        return True

    def __repr__(self):
        return f"Account({self.owner!r}, {self.balance})"


class SavingsAccount(Account):
    def __init__(self, owner, balance=0, rate=0.02):
        super().__init__(owner, balance)
        self.rate = rate
        self.withdrawals = 0

    def add_interest(self):
        amt = round(self.balance * self.rate, 2)
        self.balance += amt
        self.history.append(("interest", amt))
        return amt

    def withdraw(self, amt):
        if self.withdrawals >= 3:
            return False
        ok = super().withdraw(amt)
        if ok:
            self.withdrawals += 1
        return ok


class Bank:
    def __init__(self):
        self.accounts = {}

    def open(self, account):
        self.accounts[account.owner] = account

    def get(self, owner):
        return self.accounts.get(owner)

    def transfer(self, src, dst, amt):
        a, b = self.get(src), self.get(dst)
        if a is None or b is None:
            return False
        if not a.withdraw(amt):
            return False
        b.deposit(amt)
        return True

    def total(self):
        return sum(acc.balance for acc in self.accounts.values())`
      }
    },

    /* ───────────────────────────── L06 ───────────────────────────── */
    {
      id: 'L06', code: 'ROBUST CODE', title: 'ERRORS, COMPREHENSIONS & GENERATORS',
      summary: 'Handle failure deliberately and process data in clean, lazy pipelines.',
      concepts: [
        {
          title: 'EXCEPTIONS',
          body: C`<p><code>try</code> runs code that may fail; <code>except SomeError as e</code> handles it; <code>else</code> runs if nothing failed; <code>finally</code> always runs.</p>
<ul><li>Catch specific exceptions (<code>ValueError</code>, <code>KeyError</code>), never a bare <code>except:</code>.</li>
<li><code>raise ValueError("message")</code> signals a problem to the caller.</li></ul>`,
          ex: C`def parse_age(text):
    try:
        age = int(text)
    except ValueError:
        return None
    else:
        if age < 0:
            raise ValueError("age cannot be negative")
        return age
    finally:
        print("checked", repr(text))

print(parse_age("21"), parse_age("abc"))
try:
    parse_age("-4")
except ValueError as e:
    print("error:", e)`
        },
        {
          title: 'CUSTOM EXCEPTIONS',
          body: C`<p>Subclass <code>Exception</code> to name your own failure modes. Callers can then catch exactly your error. The message passed to the constructor becomes <code>str(e)</code>.</p>`,
          ex: C`class OutOfStock(Exception):
    pass

def take(stock, item):
    if stock.get(item, 0) == 0:
        raise OutOfStock(f"no {item} left")
    stock[item] -= 1

try:
    take({"tea": 0}, "tea")
except OutOfStock as e:
    print(type(e).__name__, "-", e)`
        },
        {
          title: 'COMPREHENSIONS & BUILT-INS',
          body: C`<p>Comprehensions build collections declaratively:</p>
<ul><li><code>[x * x for x in nums if x % 2 == 0]</code> list; <code>{k: v for k, v in pairs}</code> dict; <code>{x % 3 for x in nums}</code> set.</li>
<li><code>zip(a, b)</code> pairs items; <code>any()</code>/<code>all()</code> test conditions; <code>map</code>/<code>filter</code> apply functions.</li></ul>`,
          ex: C`nums = [1, 2, 3, 4, 5, 6]
print([x * x for x in nums if x % 2 == 0])
names, scores = ["a", "b", "c"], [90, 72, 85]
print({n: s for n, s in zip(names, scores)})
print(any(s > 88 for s in scores), all(s > 70 for s in scores))
print(sorted(names, key=lambda n: -scores[names.index(n)]))`
        },
        {
          title: 'GENERATORS',
          body: C`<p>A function with <code>yield</code> becomes a generator: it produces values one at a time, pausing between them. Nothing runs until you iterate. Generators chain into memory-friendly pipelines and work on endless streams.</p>`,
          ex: C`def countdown(n):
    while n > 0:
        yield n
        n -= 1

g = countdown(3)
print(next(g), list(g))

def evens(stream):
    for x in stream:
        if x % 2 == 0:
            yield x

print(sum(evens(range(1_000_000))))`
        }
      ],
      quiz: [
        { q: 'When does a <code>finally</code> block run?', opts: ['Only on error', 'Only on success', 'Always', 'Never if there is a return'], a: 2, why: 'finally runs on success, on exception, and even after return.' },
        { q: 'What is <code>[x * x for x in range(4) if x % 2]</code>?', opts: ['[0, 4]', '[1, 9]', '[0, 1, 4, 9]', '[1, 3]'], a: 1, why: 'x % 2 is truthy for odd x: 1 and 3, squared.' },
        { q: 'What makes a function a generator?', opts: ['return a list', 'the yield keyword', 'the @generator decorator', 'returning iter()'], a: 1, why: 'Any yield in the body turns it into a generator function.' },
        { q: 'Which is best practice?', opts: ['except: pass', 'except Exception: pass', 'except ValueError: handle it', 'never use try'], a: 2, why: 'Catch only what you expect and can handle.' }
      ],
      drills: [
        {
          id: 'd1', tier: 1, title: 'SAFE PARSE', mode: 'module',
          prompt: C`<p>Write <code>safe_int(text, default=0)</code>: return <code>int(text)</code>, or <code>default</code> if it can't be parsed.</p>`,
          starter: C`def safe_int(text, default=0):
    pass
`,
          tests: [
            ['valid', C`eq([safe_int("42"), safe_int(" -7 ")], [42, -7])`],
            ['invalid', C`eq([safe_int("4.2"), safe_int("abc"), safe_int("", default=-1)], [0, 0, -1])`]
          ],
          hint: 'try: return int(text) / except ValueError: return default',
          solution: C`def safe_int(text, default=0):
    try:
        return int(text)
    except ValueError:
        return default`
        },
        {
          id: 'd2', tier: 2, title: 'COMPREHENSION OPS', mode: 'module',
          prompt: C`<p>Write two one-liners:</p><ul><li><code>squares_of_evens(nums)</code> → squares of the even numbers, in order.</li><li><code>invert(d)</code> → dict with keys and values swapped.</li></ul>`,
          starter: C`def squares_of_evens(nums):
    pass

def invert(d):
    pass
`,
          tests: [
            ['squares', C`eq(squares_of_evens([1, 2, 3, 4, -6]), [4, 16, 36])`],
            ['empty', C`eq(squares_of_evens([]), [])`],
            ['invert', C`eq(invert({"a": 1, "b": 2}), {1: "a", 2: "b"})`]
          ],
          hint: '[x * x for x in nums if x % 2 == 0] and {v: k for k, v in d.items()}',
          solution: C`def squares_of_evens(nums):
    return [x * x for x in nums if x % 2 == 0]

def invert(d):
    return {v: k for k, v in d.items()}`
        },
        {
          id: 'd3', tier: 3, title: 'CHUNK GENERATOR', mode: 'module',
          prompt: C`<p>Write a <b>generator</b> <code>chunks(items, size)</code> that yields consecutive lists of up to <code>size</code> items. If size ≤ 0, raise <code>ValueError</code> (when iteration starts is fine).</p><pre>list(chunks([1,2,3,4,5], 2))  →  [[1, 2], [3, 4], [5]]</pre>`,
          starter: C`def chunks(items, size):
    pass
`,
          tests: [
            ['example', C`eq(list(chunks([1, 2, 3, 4, 5], 2)), [[1, 2], [3, 4], [5]])`],
            ['is a generator', C`
import types
assert isinstance(chunks([1], 1), types.GeneratorType), "use yield"`],
            ['works on any iterable', C`eq(list(chunks(range(6), 3)), [[0, 1, 2], [3, 4, 5]])`],
            ['bad size', C`raises(ValueError, lambda: list(chunks([1], 0)))`]
          ],
          hint: 'Collect into a batch list; when len(batch) == size, yield it and start a new one. Yield any leftover at the end.',
          solution: C`def chunks(items, size):
    if size <= 0:
        raise ValueError("size must be positive")
    batch = []
    for x in items:
        batch.append(x)
        if len(batch) == size:
            yield batch
            batch = []
    if batch:
        yield batch`
        },
        {
          id: 'd4', tier: 3, title: 'GUARDED WITHDRAW', mode: 'module',
          prompt: C`<p>Define <code>InsufficientFunds(Exception)</code>. Write <code>withdraw(balance, amount)</code> returning the new balance. Raise <code>ValueError</code> if amount ≤ 0, and <code>InsufficientFunds("need N more")</code> if amount exceeds balance.</p>`,
          starter: C`class InsufficientFunds(Exception):
    pass

def withdraw(balance, amount):
    pass
`,
          tests: [
            ['ok', C`eq(withdraw(100, 30), 70)`],
            ['insufficient', C`
e = raises(InsufficientFunds, withdraw, 10, 25)
eq(str(e), "need 15 more")`],
            ['invalid amount', C`raises(ValueError, withdraw, 10, 0)`],
            ['is an Exception', C`assert issubclass(InsufficientFunds, Exception)`]
          ],
          hint: 'raise InsufficientFunds(f"need {amount - balance} more")',
          solution: C`class InsufficientFunds(Exception):
    pass

def withdraw(balance, amount):
    if amount <= 0:
        raise ValueError("amount must be positive")
    if amount > balance:
        raise InsufficientFunds(f"need {amount - balance} more")
    return balance - amount`
        }
      ],
      project: {
        title: 'LOG PIPELINE', mode: 'module',
        brief: C`<p>Parse and analyse server logs shaped like:</p>
<pre>2026-12-08 10:15:02 ERROR auth: token expired</pre>
<ul><li><code>ParseError(Exception)</code>. <code>parse_line(line)</code> → dict with keys <code>date, time, level, source, message</code>. Raise ParseError if parts are missing, there is no <code>": "</code> after the source, or level isn't one of DEBUG/INFO/WARN/ERROR.</li>
<li><code>parse_logs(lines, errors=None)</code> → <b>generator</b> of records, skipping bad lines; if an <code>errors</code> list is given, append the 1-based line number of each bad line.</li>
<li><code>level_counts(records)</code> → dict; <code>filter_records(records, level=None, source=None)</code> → list.</li>
<li><code>top_sources(records, n=2, level="ERROR")</code> → list of <code>(source, count)</code> for that level, count desc, ties by name.</li></ul>`,
        starter: C`class ParseError(Exception):
    pass

LEVELS = {"DEBUG", "INFO", "WARN", "ERROR"}

def parse_line(line):
    pass

SAMPLE = [
    "2026-12-08 10:15:02 ERROR auth: token expired",
    "2026-12-08 10:15:09 INFO web: GET /home 200",
    "garbage line",
    "2026-12-08 10:16:11 ERROR db: timeout after 30s",
    "2026-12-08 10:17:45 WARN web: slow response: 2.1s",
    "2026-12-08 10:18:00 ERROR auth: bad signature",
    "2026-12-08 10:18:30 FATAL core: meltdown",
]
`,
        milestones: [
          {
            title: 'LINE PARSER', desc: 'parse_line() with strict validation.',
            tests: [
              ['parses', C`eq(parse_line("2026-12-08 10:15:02 ERROR auth: token expired"), {"date": "2026-12-08", "time": "10:15:02", "level": "ERROR", "source": "auth", "message": "token expired"})`],
              ['message may contain ": "', C`eq(parse_line("2026-12-08 10:17:45 WARN web: slow response: 2.1s")["message"], "slow response: 2.1s")`],
              ['rejects junk', C`
raises(ParseError, parse_line, "garbage line")
raises(ParseError, parse_line, "2026-12-08 10:18:30 FATAL core: meltdown")
raises(ParseError, parse_line, "2026-12-08 10:18:30 INFO no colon here")
assert issubclass(ParseError, Exception)`]
            ]
          },
          {
            title: 'STREAMING PARSE', desc: 'Generator that skips and reports bad lines.',
            tests: [
              ['generator', C`
import types
assert isinstance(parse_logs([]), types.GeneratorType), "parse_logs must use yield"`],
              ['skips bad lines', C`eq([r["source"] for r in parse_logs(SAMPLE)], ["auth", "web", "db", "web", "auth"])`],
              ['reports line numbers', C`
errs = []
list(parse_logs(SAMPLE, errs))
eq(errs, [3, 7])`]
            ]
          },
          {
            title: 'AGGREGATES', desc: 'Counts and filters over records.',
            tests: [
              ['level counts', C`eq(level_counts(parse_logs(SAMPLE)), {"ERROR": 3, "INFO": 1, "WARN": 1})`],
              ['filter by level', C`eq([r["message"] for r in filter_records(parse_logs(SAMPLE), level="ERROR")], ["token expired", "timeout after 30s", "bad signature"])`],
              ['filter by both', C`eq(len(filter_records(list(parse_logs(SAMPLE)), level="INFO", source="web")), 1)`],
              ['no filter', C`eq(len(filter_records(parse_logs(SAMPLE))), 5)`]
            ]
          },
          {
            title: 'HOTSPOTS', desc: 'Rank noisy sources.',
            tests: [
              ['top errors', C`eq(top_sources(parse_logs(SAMPLE)), [("auth", 2), ("db", 1)])`],
              ['other level', C`eq(top_sources(parse_logs(SAMPLE), n=5, level="WARN"), [("web", 1)])`],
              ['tie-break by name', C`
recs = [{"level": "ERROR", "source": s} for s in ["b", "a", "b", "a", "c"]]
eq(top_sources(recs, n=3), [("a", 2), ("b", 2), ("c", 1)])`]
            ]
          }
        ],
        hint: 'line.split(" ", 3) gives date, time, level, rest; rest.split(": ", 1) gives source and message. In parse_logs use enumerate(lines, 1) and try/except ParseError.',
        solution: C`class ParseError(Exception):
    pass

LEVELS = {"DEBUG", "INFO", "WARN", "ERROR"}

def parse_line(line):
    parts = line.split(" ", 3)
    if len(parts) != 4:
        raise ParseError(f"too few fields: {line!r}")
    date, time, level, rest = parts
    if level not in LEVELS:
        raise ParseError(f"bad level {level!r}")
    if ": " not in rest:
        raise ParseError("missing source separator")
    source, message = rest.split(": ", 1)
    return {"date": date, "time": time, "level": level, "source": source, "message": message}

def parse_logs(lines, errors=None):
    for i, line in enumerate(lines, 1):
        try:
            yield parse_line(line)
        except ParseError:
            if errors is not None:
                errors.append(i)

def level_counts(records):
    counts = {}
    for r in records:
        counts[r["level"]] = counts.get(r["level"], 0) + 1
    return counts

def filter_records(records, level=None, source=None):
    return [r for r in records
            if (level is None or r["level"] == level)
            and (source is None or r["source"] == source)]

def top_sources(records, n=2, level="ERROR"):
    counts = {}
    for r in records:
        if r["level"] == level:
            counts[r["source"]] = counts.get(r["source"], 0) + 1
    return sorted(counts.items(), key=lambda p: (-p[1], p[0]))[:n]

SAMPLE = [
    "2026-12-08 10:15:02 ERROR auth: token expired",
    "2026-12-08 10:15:09 INFO web: GET /home 200",
    "garbage line",
    "2026-12-08 10:16:11 ERROR db: timeout after 30s",
    "2026-12-08 10:17:45 WARN web: slow response: 2.1s",
    "2026-12-08 10:18:00 ERROR auth: bad signature",
    "2026-12-08 10:18:30 FATAL core: meltdown",
]`
      }
    },

    /* ───────────────────────────── L07 ───────────────────────────── */
    {
      id: 'L07', code: 'ALGORITHMS', title: 'SEARCH, SORT, STACKS & GRAPHS',
      summary: 'Reason about cost and implement the classic algorithms behind real systems.',
      concepts: [
        {
          title: 'BIG-O THINKING',
          body: C`<p>Big-O describes how work grows with input size n. Drop constants; keep the dominant term.</p>
<ul><li><b>O(1)</b> dict/set lookup, list index. <b>O(log n)</b> binary search. <b>O(n)</b> one loop / <code>x in list</code>. <b>O(n log n)</b> good sorting. <b>O(n²)</b> nested loops over the same data.</li>
<li>Swapping a list for a set inside a loop often turns O(n²) into O(n).</li></ul>`,
          ex: C`import time
data = list(range(50_000))
as_set = set(data)
t = time.perf_counter()
hits = sum(1 for x in range(0, 50_000, 250) if x in data)
t1 = time.perf_counter() - t
t = time.perf_counter()
hits = sum(1 for x in range(0, 50_000, 250) if x in as_set)
t2 = time.perf_counter() - t
print(f"list: {t1*1000:.1f} ms   set: {t2*1000:.3f} ms")`
        },
        {
          title: 'BINARY SEARCH',
          body: C`<p>On <b>sorted</b> data, compare with the middle element and discard half each step: O(log n). Track <code>lo</code> and <code>hi</code> bounds; stop when they cross. Off-by-one errors live here, so trace small cases by hand.</p>`,
          ex: C`def first_at_least(items, target):
    lo, hi = 0, len(items)        # answer in [lo, hi]
    while lo < hi:
        mid = (lo + hi) // 2
        if items[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    return lo

print(first_at_least([1, 3, 3, 5, 8], 3), first_at_least([1, 3, 5], 9))`
        },
        {
          title: 'DIVIDE & CONQUER SORTING',
          body: C`<p>Merge sort: split the list in half, sort each half recursively, then <b>merge</b> two sorted lists with two pointers. Always O(n log n) and stable (equal items keep their order). Python's <code>sorted</code> (Timsort) is a tuned merge-sort hybrid.</p>`,
          ex: C`def merge(a, b):
    i = j = 0
    out = []
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            out.append(a[i]); i += 1
        else:
            out.append(b[j]); j += 1
    return out + a[i:] + b[j:]

print(merge([1, 4, 9], [2, 3, 10, 11]))`
        },
        {
          title: 'STACKS, QUEUES & BFS',
          body: C`<p>A stack (list <code>append</code>/<code>pop</code>) is last-in-first-out; a queue (<code>collections.deque</code>, <code>append</code>/<code>popleft</code>) is first-in-first-out.</p>
<p><b>Breadth-first search</b> explores a graph level by level from a start node using a queue plus a <code>visited</code> set, so the first time it reaches a node is via a shortest path (unweighted). Record each node's parent to rebuild the path.</p>`,
          ex: C`from collections import deque
graph = {"A": ["B", "C"], "B": ["D"], "C": ["D", "E"], "D": ["F"], "E": ["F"], "F": []}

def bfs_dist(start):
    dist = {start: 0}
    q = deque([start])
    while q:
        node = q.popleft()
        for nxt in graph[node]:
            if nxt not in dist:
                dist[nxt] = dist[node] + 1
                q.append(nxt)
    return dist

print(bfs_dist("A"))`
        }
      ],
      quiz: [
        { q: 'Binary search requires the input to be…', opts: ['unique', 'sorted', 'numeric', 'small'], a: 1, why: 'Discarding half only works if order tells you which half.' },
        { q: 'Typical cost of <code>x in some_list</code>?', opts: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], a: 2, why: 'It scans the list. A set or dict makes it O(1) on average.' },
        { q: 'BFS uses which structure to decide what to visit next?', opts: ['stack', 'queue', 'heap', 'tree'], a: 1, why: 'FIFO order processes nodes level by level.' },
        { q: 'Merge sort\'s running time is…', opts: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'], a: 1, why: 'log n levels of splitting, O(n) merge work per level.' }
      ],
      drills: [
        {
          id: 'd1', tier: 2, title: 'BINARY SEARCH', mode: 'module',
          prompt: C`<p>Write <code>binary_search(items, target)</code> on a sorted list: return an index of target or -1. Must be O(log n): it is tested on a list of one million items with a probe budget.</p>`,
          starter: C`def binary_search(items, target):
    pass
`,
          tests: [
            ['finds', C`eq([binary_search([1, 3, 5, 7, 9], t) for t in [1, 7, 9]], [0, 3, 4])`],
            ['missing', C`eq([binary_search([1, 3, 5], 4), binary_search([], 1), binary_search([2], 9)], [-1, -1, -1])`],
            ['logarithmic probes', C`
class Probe(list):
    reads = 0
    def __getitem__(self, i):
        Probe.reads += 1
        return list.__getitem__(self, i)
big = Probe(range(0, 2_000_000, 2))
eq(binary_search(big, 1_234_566), 617_283)
assert Probe.reads < 60, f"used {Probe.reads} reads; expected about 20"`]
          ],
          hint: 'lo, hi = 0, len(items) - 1; while lo <= hi: mid = (lo + hi) // 2 …',
          solution: C`def binary_search(items, target):
    lo, hi = 0, len(items) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if items[mid] == target:
            return mid
        if items[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`
        },
        {
          id: 'd2', tier: 2, title: 'BRACKET BALANCE', mode: 'module',
          prompt: C`<p>Write <code>balanced(s)</code>: True if every <code>( [ {</code> is closed by the matching bracket in the right order. Other characters are ignored.</p>`,
          starter: C`def balanced(s):
    pass
`,
          tests: [
            ['balanced', C`eq([balanced("([]{})"), balanced("f(a[1]) { x }"), balanced("")], [True, True, True])`],
            ['wrong order', C`eq([balanced("([)]"), balanced("(()"), balanced("())"), balanced("}")], [False, False, False, False])`]
          ],
          hint: 'Push openers on a stack; on a closer, the stack top must be its partner. At the end the stack must be empty.',
          solution: C`def balanced(s):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in "([{":
            stack.append(ch)
        elif ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
    return not stack`
        },
        {
          id: 'd3', tier: 3, title: 'MERGE SORT', mode: 'module',
          prompt: C`<p>Implement <code>merge_sort(items)</code> returning a <b>new</b> sorted list. Don't call <code>sorted()</code> or <code>.sort()</code>.</p>`,
          starter: C`def merge_sort(items):
    pass
`,
          tests: [
            ['sorts', C`eq(merge_sort([5, 2, 9, 1, 5, 6]), [1, 2, 5, 5, 6, 9])`],
            ['edge cases', C`eq([merge_sort([]), merge_sort([1]), merge_sort([2, 1])], [[], [1], [1, 2]])`],
            ['input not mutated', C`
data = [3, 1, 2]
merge_sort(data)
eq(data, [3, 1, 2])`],
            ['no built-in sort', C`
import builtins
real = builtins.sorted
def banned(*a, **k):
    raise AssertionError("sorted() is not allowed here")
builtins.sorted = banned
try:
    eq(merge_sort(list(range(50, 0, -1))), list(range(1, 51)))
finally:
    builtins.sorted = real`]
          ],
          hint: 'Base case: len ≤ 1 → return a copy. Split at mid, recurse on both halves, merge with two pointers.',
          solution: C`def merge_sort(items):
    if len(items) <= 1:
        return list(items)
    mid = len(items) // 2
    left = merge_sort(items[:mid])
    right = merge_sort(items[mid:])
    out = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i]); i += 1
        else:
            out.append(right[j]); j += 1
    return out + left[i:] + right[j:]`
        },
        {
          id: 'd4', tier: 4, title: 'ISLAND COUNT', mode: 'module',
          prompt: C`<p>Write <code>count_islands(grid)</code>: grid is a list of strings of <code>#</code> (land) and <code>.</code> (water). Count groups of land connected up/down/left/right.</p>`,
          starter: C`def count_islands(grid):
    pass
`,
          tests: [
            ['example', C`eq(count_islands(["##..", "#..#", "..##", "#..."]), 3)`],
            ['diagonals do not connect', C`eq(count_islands(["#.", ".#"]), 2)`],
            ['empty & all land', C`eq([count_islands([]), count_islands(["...", "..."]), count_islands(["###", "###"])], [0, 0, 1])`],
            ['large (no recursion limit)', C`eq(count_islands(["#" * 300] * 300), 1)`]
          ],
          hint: 'Loop over cells; when you hit unvisited land, count it and flood-fill its island with a BFS queue (not recursion, the big test is 90 000 cells).',
          solution: C`from collections import deque

def count_islands(grid):
    seen = set()
    count = 0
    for r in range(len(grid)):
        for c in range(len(grid[r])):
            if grid[r][c] == "#" and (r, c) not in seen:
                count += 1
                seen.add((r, c))
                q = deque([(r, c)])
                while q:
                    y, x = q.popleft()
                    for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                        if 0 <= ny < len(grid) and 0 <= nx < len(grid[ny]) \
                                and grid[ny][nx] == "#" and (ny, nx) not in seen:
                            seen.add((ny, nx))
                            q.append((ny, nx))
    return count`
        }
      ],
      project: {
        title: 'MAZE ROUTER', mode: 'module',
        brief: C`<p>Route through a maze given as a list of strings: <code>#</code> wall, <code>.</code> open, <code>S</code> start, <code>E</code> exit. Positions are <code>(row, col)</code>.</p>
<ul><li><code>find(grid, ch)</code> → position of the first <code>ch</code> (row-major) or None. <code>neighbors(grid, pos)</code> → walkable adjacent positions in order up, down, left, right.</li>
<li><code>shortest_path_length(grid)</code> → number of moves from S to E, or -1.</li>
<li><code>shortest_path(grid)</code> → list of positions from S to E inclusive, or [] if unreachable.</li>
<li><code>render(grid, path)</code> → new list of strings with <code>*</code> on path cells (S and E unchanged).</li></ul>`,
        starter: C`from collections import deque

MAZE = [
    "S.#.....",
    ".##.###.",
    "....#...",
    ".##...#E",
]

def find(grid, ch):
    pass

def neighbors(grid, pos):
    pass
`,
        milestones: [
          {
            title: 'GRID PRIMITIVES', desc: 'find() and neighbors().',
            tests: [
              ['find', C`eq([find(MAZE, "S"), find(MAZE, "E"), find(MAZE, "X")], [(0, 0), (3, 7), None])`],
              ['neighbors', C`eq([neighbors(MAZE, (0, 0)), neighbors(MAZE, (2, 3))], [[(1, 0), (0, 1)], [(1, 3), (3, 3), (2, 2)]])`],
              ['edges & walls', C`eq(neighbors(["S#", "#E"], (0, 0)), [])`]
            ]
          },
          {
            title: 'BFS DISTANCE', desc: 'Shortest number of moves.',
            tests: [
              ['maze', C`eq(shortest_path_length(MAZE), 12)`],
              ['adjacent', C`eq(shortest_path_length(["SE"]), 1)`],
              ['blocked', C`eq(shortest_path_length(["S#E"]), -1)`]
            ]
          },
          {
            title: 'PATH RECONSTRUCTION', desc: 'Return the actual route.',
            tests: [
              ['valid shortest path', C`
p = shortest_path(MAZE)
eq((p[0], p[-1], len(p)), ((0, 0), (3, 7), 13))
for (a, b), (c, d) in zip(p, p[1:]):
    assert abs(a - c) + abs(b - d) == 1, f"jump between {(a, b)} and {(c, d)}"
    assert MAZE[c][d] != "#", f"path goes through wall {(c, d)}"`],
              ['unreachable', C`eq(shortest_path(["S#E"]), [])`]
            ]
          },
          {
            title: 'RENDERER', desc: 'Draw the path onto a copy of the grid.',
            tests: [
              ['render small', C`eq(render(["S..", "##.", "E.."], shortest_path(["S..", "##.", "E.."])), ["S**", "##*", "E**"])`],
              ['original untouched', C`
g = ["S.E"]
render(g, shortest_path(g))
eq(g, ["S.E"])`],
              ['counts', C`eq(sum(row.count("*") for row in render(MAZE, shortest_path(MAZE))), 11)`]
            ]
          }
        ],
        hint: 'BFS from S storing parent[pos]. When you pop E, walk parents back to S and reverse. render: turn rows into lists of chars, mark, then "".join.',
        solution: C`from collections import deque

MAZE = [
    "S.#.....",
    ".##.###.",
    "....#...",
    ".##...#E",
]

def find(grid, ch):
    for r, row in enumerate(grid):
        c = row.find(ch)
        if c != -1:
            return (r, c)
    return None

def neighbors(grid, pos):
    r, c = pos
    out = []
    for nr, nc in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
        if 0 <= nr < len(grid) and 0 <= nc < len(grid[nr]) and grid[nr][nc] != "#":
            out.append((nr, nc))
    return out

def _bfs(grid):
    start, end = find(grid, "S"), find(grid, "E")
    parent = {start: None}
    q = deque([start])
    while q:
        cur = q.popleft()
        if cur == end:
            return parent, end
        for nxt in neighbors(grid, cur):
            if nxt not in parent:
                parent[nxt] = cur
                q.append(nxt)
    return parent, None

def shortest_path(grid):
    parent, end = _bfs(grid)
    if end is None:
        return []
    path = []
    cur = end
    while cur is not None:
        path.append(cur)
        cur = parent[cur]
    return path[::-1]

def shortest_path_length(grid):
    p = shortest_path(grid)
    return len(p) - 1 if p else -1

def render(grid, path):
    rows = [list(row) for row in grid]
    for r, c in path:
        if rows[r][c] not in "SE":
            rows[r][c] = "*"
    return ["".join(row) for row in rows]`
      }
    },

    /* ───────────────────────────── L08 ───────────────────────────── */
    {
      id: 'L08', code: 'ADVANCED PYTHON', title: 'CLOSURES, DECORATORS & PROTOCOLS',
      summary: 'Write the abstractions frameworks are built on: decorators, context managers, dataclasses.',
      concepts: [
        {
          title: 'CLOSURES',
          body: C`<p>An inner function remembers variables from the scope it was created in, even after the outer function returns. Use <code>nonlocal</code> to rebind such a variable.</p>`,
          ex: C`def make_multiplier(k):
    def mul(x):
        return x * k
    return mul

def make_accumulator():
    total = 0
    def add(x):
        nonlocal total
        total += x
        return total
    return add

double = make_multiplier(2)
acc = make_accumulator()
print(double(21), acc(5), acc(10))`
        },
        {
          title: 'DECORATORS',
          body: C`<p>A decorator takes a function and returns a replacement, usually a wrapper that adds behaviour. <code>@dec</code> above <code>def f</code> means <code>f = dec(f)</code>. A decorator <b>factory</b> takes arguments and returns a decorator. Use <code>functools.wraps</code> to keep the original name and docstring.</p>`,
          ex: C`import functools

def shout(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        return str(fn(*args, **kwargs)).upper()
    return wrapper

def repeat(n):                 # factory
    def deco(fn):
        @functools.wraps(fn)
        def wrapper(*args, **kwargs):
            return [fn(*args, **kwargs) for _ in range(n)]
        return wrapper
    return deco

@shout
def greet(name):
    return f"hi {name}"

@repeat(3)
def ping():
    return "ping"

print(greet("ada"), greet.__name__, ping())`
        },
        {
          title: 'CONTEXT MANAGERS',
          body: C`<p><code>with obj as x:</code> calls <code>obj.__enter__()</code> (its return value is x) and guarantees <code>__exit__(exc_type, exc, tb)</code> runs, even if the block raises. Returning True from <code>__exit__</code> suppresses the exception. <code>contextlib.contextmanager</code> builds one from a generator.</p>`,
          ex: C`from contextlib import contextmanager

class Tag:
    def __init__(self, name):
        self.name = name
    def __enter__(self):
        print(f"<{self.name}>")
        return self
    def __exit__(self, exc_type, exc, tb):
        print(f"</{self.name}>")
        return False          # don't swallow errors

@contextmanager
def indent():
    print("  begin")
    yield
    print("  end")

with Tag("div"), indent():
    print("    body")`
        },
        {
          title: 'DATACLASSES & FUNCTOOLS',
          body: C`<p><code>@dataclass</code> writes <code>__init__</code>, <code>__repr__</code> and <code>__eq__</code> from type-annotated fields. Mutable defaults need <code>field(default_factory=list)</code>.</p>
<p><code>functools.lru_cache</code> memoises a function; <code>heapq</code> gives a priority queue (smallest first; push tuples like <code>(priority, name)</code>).</p>`,
          ex: C`from dataclasses import dataclass, field
from functools import lru_cache
import heapq

@dataclass
class Job:
    name: str
    priority: int = 0
    tags: list = field(default_factory=list)

print(Job("build", 2), Job("a") == Job("a"))

@lru_cache(maxsize=None)
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)
print(fib(90))

h = []
for p, name in [(3, "c"), (1, "a"), (2, "b")]:
    heapq.heappush(h, (p, name))
print([heapq.heappop(h)[1] for _ in range(3)])`
        }
      ],
      quiz: [
        { q: '<code>@deco</code> above <code>def f(): ...</code> is equivalent to…', opts: ['deco()', 'f = deco(f)', 'f = deco', 'deco = f(deco)'], a: 1, why: 'The decorator receives the function and its return value replaces it.' },
        { q: 'When does <code>__exit__</code> run?', opts: ['Only on success', 'Only on exception', 'Whenever the with block ends, error or not', 'Never automatically'], a: 2, why: 'That guarantee is the point of context managers.' },
        { q: 'What does <code>nonlocal x</code> allow?', opts: ['Reading a global', 'Rebinding x from an enclosing function scope', 'Deleting x', 'Making x constant'], a: 1, why: 'Without it, assignment creates a new local.' },
        { q: 'Why <code>field(default_factory=list)</code> in a dataclass?', opts: ['It\'s faster', 'So each instance gets its own new list', 'Lists are not allowed', 'For type checking'], a: 1, why: 'A plain [] default would be shared by every instance.' }
      ],
      drills: [
        {
          id: 'd1', tier: 2, title: 'ID GENERATOR', mode: 'module',
          prompt: C`<p>Write <code>make_id_gen(prefix)</code> returning a function that yields <code>"prefix-1"</code>, <code>"prefix-2"</code>… on successive calls. Generators made separately are independent. Use a closure, not a global.</p>`,
          starter: C`def make_id_gen(prefix):
    pass
`,
          tests: [
            ['sequence', C`
g = make_id_gen("job")
eq([g(), g(), g()], ["job-1", "job-2", "job-3"])`],
            ['independent', C`
a, b = make_id_gen("a"), make_id_gen("b")
a(); a()
eq([a(), b()], ["a-3", "b-1"])`]
          ],
          hint: 'count = 0 in the outer function; the inner function uses nonlocal count.',
          solution: C`def make_id_gen(prefix):
    count = 0
    def next_id():
        nonlocal count
        count += 1
        return f"{prefix}-{count}"
    return next_id`
        },
        {
          id: 'd2', tier: 3, title: 'CALL COUNTER', mode: 'module',
          prompt: C`<p>Write decorator <code>count_calls</code>: the wrapped function behaves the same, exposes <code>.calls</code> (number of calls so far), and keeps its <code>__name__</code>.</p>`,
          starter: C`import functools

def count_calls(fn):
    pass
`,
          tests: [
            ['counts', C`
@count_calls
def add(a, b=0):
    return a + b
eq([add(1, 2), add(5, b=5), add.calls], [3, 10, 2])`],
            ['keeps metadata', C`
@count_calls
def hello():
    "doc"
eq((hello.__name__, hello.__doc__, hello.calls), ("hello", "doc", 0))`],
            ['separate counters', C`
@count_calls
def f(): pass
@count_calls
def g(): pass
f(); f(); g()
eq((f.calls, g.calls), (2, 1))`]
          ],
          hint: 'Inside the decorator define wrapper with @functools.wraps(fn); set wrapper.calls = 0 and increment wrapper.calls inside it.',
          solution: C`import functools

def count_calls(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        wrapper.calls += 1
        return fn(*args, **kwargs)
    wrapper.calls = 0
    return wrapper`
        },
        {
          id: 'd3', tier: 3, title: 'SUPPRESSOR', mode: 'module',
          prompt: C`<p>Write a context manager class <code>Suppress(*exc_types)</code> that swallows the listed exception types (and their subclasses), storing the caught exception in <code>.caught</code> (None if nothing was caught). Other exceptions must propagate.</p>`,
          starter: C`class Suppress:
    def __init__(self, *exc_types):
        self.exc_types = exc_types
        self.caught = None
`,
          tests: [
            ['swallows', C`
with Suppress(KeyError) as s:
    {}["missing"]
eq(type(s.caught), KeyError)`],
            ['subclasses too', C`
with Suppress(LookupError) as s:
    [][3]
eq(type(s.caught), IndexError)`],
            ['nothing raised', C`
with Suppress(ValueError) as s:
    x = 1
eq(s.caught, None)`],
            ['others propagate', C`
def boom():
    with Suppress(KeyError):
        raise ValueError("nope")
raises(ValueError, boom)`]
          ],
          hint: '__enter__ returns self. In __exit__, if exc_type is not None and issubclass(exc_type, self.exc_types): store exc and return True.',
          solution: C`class Suppress:
    def __init__(self, *exc_types):
        self.exc_types = exc_types
        self.caught = None
    def __enter__(self):
        return self
    def __exit__(self, exc_type, exc, tb):
        if exc_type is not None and issubclass(exc_type, self.exc_types):
            self.caught = exc
            return True
        return False`
        },
        {
          id: 'd4', tier: 4, title: 'RETRY FACTORY', mode: 'module',
          prompt: C`<p>Write decorator factory <code>retry(times, on=(Exception,))</code>: call the function up to <code>times</code> times while it raises one of <code>on</code>; return the first success; if every attempt fails, re-raise the last exception. Exceptions not in <code>on</code> propagate immediately.</p>`,
          starter: C`import functools

def retry(times, on=(Exception,)):
    pass
`,
          tests: [
            ['eventually succeeds', C`
state = {"n": 0}
@retry(3)
def flaky():
    state["n"] += 1
    if state["n"] < 3:
        raise ConnectionError("down")
    return "ok"
eq((flaky(), state["n"]), ("ok", 3))`],
            ['gives up', C`
state = {"n": 0}
@retry(2)
def broken():
    state["n"] += 1
    raise TimeoutError(f"try {state['n']}")
e = raises(TimeoutError, broken)
eq((str(e), state["n"]), ("try 2", 2))`],
            ['only retries listed errors', C`
state = {"n": 0}
@retry(5, on=(ConnectionError,))
def bad():
    state["n"] += 1
    raise KeyError("x")
raises(KeyError, bad)
eq(state["n"], 1)`],
            ['passes args, keeps name', C`
@retry(2)
def add(a, b):
    return a + b
eq((add(2, b=3), add.__name__), (5, "add"))`]
          ],
          hint: 'Three layers: retry(times, on) → decorator(fn) → wrapper(*args, **kwargs). Loop range(times) with try/except on, remembering the last error.',
          solution: C`import functools

def retry(times, on=(Exception,)):
    def decorator(fn):
        @functools.wraps(fn)
        def wrapper(*args, **kwargs):
            last = None
            for _ in range(times):
                try:
                    return fn(*args, **kwargs)
                except on as e:
                    last = e
            raise last
        return wrapper
    return decorator`
        }
      ],
      project: {
        title: 'TASK SCHEDULER CORE', mode: 'module',
        brief: C`<p>The core of a build system / job runner.</p>
<ul><li><code>@dataclass Task(name: str, priority: int = 0, deps: list = [] )</code> (use a factory). <code>Scheduler</code>: <code>add(task)</code> (duplicate name → ValueError), <code>len()</code>, <code>name in scheduler</code>.</li>
<li><code>order()</code> → list of names where every task comes after its deps. Among tasks that are ready at the same time, pick higher priority first, then name alphabetically.</li>
<li><code>CycleError(Exception)</code>: <code>order()</code> raises it on a dependency cycle, and raises <code>ValueError</code> if a dep names an unknown task.</li>
<li><code>run(fn)</code> → dict name → result, calling <code>fn(task)</code> in order. If fn raises, record <code>"FAILED: ExcName"</code>; tasks that depend on a failed or skipped task are not called and get <code>"SKIPPED"</code>.</li></ul>`,
        starter: C`from dataclasses import dataclass, field
import heapq

class CycleError(Exception):
    pass

@dataclass
class Task:
    name: str
    # add priority and deps

class Scheduler:
    def __init__(self):
        self.tasks = {}
`,
        milestones: [
          {
            title: 'MODEL', desc: 'Task dataclass and Scheduler registry.',
            tests: [
              ['dataclass', C`
t = Task("build", 2, ["fetch"])
eq((t, Task("x").deps, Task("a") == Task("a")), (Task("build", 2, ["fetch"]), [], True))`],
              ['own deps list', C`
a, b = Task("a"), Task("b")
a.deps.append("z")
eq(b.deps, [])`],
              ['registry', C`
s = Scheduler()
s.add(Task("a")); s.add(Task("b"))
raises(ValueError, s.add, Task("a"))
eq((len(s), "a" in s, "z" in s), (2, True, False))`]
            ]
          },
          {
            title: 'ORDERING', desc: 'Dependency order with priority tie-breaks.',
            tests: [
              ['chain', C`
s = Scheduler()
for t in [Task("deploy", deps=["test"]), Task("test", deps=["build"]), Task("build")]:
    s.add(t)
eq(s.order(), ["build", "test", "deploy"])`],
              ['priority then name', C`
s = Scheduler()
for t in [Task("c"), Task("b"), Task("a"), Task("hot", priority=5), Task("after", priority=9, deps=["c"])]:
    s.add(t)
eq(s.order(), ["hot", "a", "b", "c", "after"])`],
              ['diamond', C`
s = Scheduler()
for t in [Task("top"), Task("l", 1, ["top"]), Task("r", 2, ["top"]), Task("end", deps=["l", "r"])]:
    s.add(t)
eq(s.order(), ["top", "r", "l", "end"])`]
            ]
          },
          {
            title: 'VALIDATION', desc: 'Detect cycles and unknown dependencies.',
            tests: [
              ['cycle', C`
s = Scheduler()
for t in [Task("a", deps=["c"]), Task("b", deps=["a"]), Task("c", deps=["b"]), Task("free")]:
    s.add(t)
raises(CycleError, s.order)
assert issubclass(CycleError, Exception)`],
              ['self cycle', C`
s = Scheduler()
s.add(Task("me", deps=["me"]))
raises(CycleError, s.order)`],
              ['unknown dep', C`
s = Scheduler()
s.add(Task("a", deps=["ghost"]))
raises(ValueError, s.order)`]
            ]
          },
          {
            title: 'EXECUTION', desc: 'Run tasks, contain failures, skip dependents.',
            tests: [
              ['runs in order', C`
s = Scheduler()
for t in [Task("b", deps=["a"]), Task("a")]:
    s.add(t)
seen = []
res = s.run(lambda t: seen.append(t.name) or t.name.upper())
eq((seen, res), (["a", "b"], {"a": "A", "b": "B"}))`],
              ['failure propagation', C`
s = Scheduler()
for t in [Task("fetch"), Task("build", deps=["fetch"]), Task("test", deps=["build"]), Task("lint")]:
    s.add(t)
def fn(t):
    if t.name == "fetch":
        raise ConnectionError("offline")
    return "ok"
eq(s.run(fn), {"fetch": "FAILED: ConnectionError", "lint": "ok", "build": "SKIPPED", "test": "SKIPPED"})`],
              ['skipped tasks never called', C`
s = Scheduler()
for t in [Task("a"), Task("b", deps=["a"])]:
    s.add(t)
called = []
def fn(t):
    called.append(t.name)
    if t.name == "a":
        raise RuntimeError
s.run(fn)
eq(called, ["a"])`]
            ]
          }
        ],
        hint: 'Kahn\'s algorithm: count unmet deps per task; push tasks with 0 onto a heap as (-priority, name); pop, emit, decrement dependents. If you emit fewer than len(tasks), there is a cycle.',
        solution: C`from dataclasses import dataclass, field
import heapq

class CycleError(Exception):
    pass

@dataclass
class Task:
    name: str
    priority: int = 0
    deps: list = field(default_factory=list)

class Scheduler:
    def __init__(self):
        self.tasks = {}

    def add(self, task):
        if task.name in self.tasks:
            raise ValueError(f"duplicate task {task.name}")
        self.tasks[task.name] = task

    def __len__(self):
        return len(self.tasks)

    def __contains__(self, name):
        return name in self.tasks

    def order(self):
        waiting = {}
        dependents = {name: [] for name in self.tasks}
        for t in self.tasks.values():
            for d in t.deps:
                if d not in self.tasks:
                    raise ValueError(f"unknown dependency: {d}")
                dependents[d].append(t.name)
            waiting[t.name] = len(t.deps)
        heap = [(-t.priority, t.name) for t in self.tasks.values() if waiting[t.name] == 0]
        heapq.heapify(heap)
        out = []
        while heap:
            _, name = heapq.heappop(heap)
            out.append(name)
            for nxt in dependents[name]:
                waiting[nxt] -= 1
                if waiting[nxt] == 0:
                    heapq.heappush(heap, (-self.tasks[nxt].priority, nxt))
        if len(out) != len(self.tasks):
            raise CycleError("dependency cycle detected")
        return out

    def run(self, fn):
        results = {}
        bad = set()
        for name in self.order():
            task = self.tasks[name]
            if any(d in bad for d in task.deps):
                results[name] = "SKIPPED"
                bad.add(name)
                continue
            try:
                results[name] = fn(task)
            except Exception as e:
                results[name] = f"FAILED: {type(e).__name__}"
                bad.add(name)
        return results`
      }
    },

    /* ───────────────────────────── L09 ───────────────────────────── */
    {
      id: 'L09', code: 'EXPERT // VISION', title: 'NUMERICAL CORE & IMAGE PROCESSING',
      summary: 'Build the maths under computer vision from scratch: matrices, convolution, edges, blobs.',
      concepts: [
        {
          title: 'IMAGES AS GRIDS',
          body: C`<p>A grayscale image is a 2-D grid of intensities (0 = black, 255 = white): a list of rows, <code>img[r][c]</code>. Its shape is <code>(height, width)</code>. Colour images add a third axis (channels).</p>
<p>Always build new grids with comprehensions; <code>[[0] * w] * h</code> repeats the <b>same</b> row object h times.</p>`,
          ex: C`h, w = 4, 6
img = [[(r * 40 + c * 20) % 256 for c in range(w)] for r in range(h)]
print("shape:", (len(img), len(img[0])))
for row in img:
    print(" ".join(f"{v:3d}" for v in row))

bad = [[0] * 3] * 2
bad[0][0] = 9
print("aliasing bug:", bad)`
        },
        {
          title: 'MATRIX OPERATIONS',
          body: C`<p>Transpose swaps rows and columns: <code>[list(col) for col in zip(*m)]</code>. Matrix product <code>(n×k)·(k×m)</code> gives n×m where entry (i, j) is the dot product of row i of A and column j of B. Shapes must agree, so validate them.</p>`,
          ex: C`A = [[1, 2], [3, 4], [5, 6]]
B = [[1, 0, 2], [0, 1, 3]]
T = [list(col) for col in zip(*A)]
print("A^T:", T)
P = [[sum(a * b for a, b in zip(row, col)) for col in zip(*B)] for row in A]
print("A·B:", P)`
        },
        {
          title: 'CONVOLUTION KERNELS',
          body: C`<p>Slide a small kernel over the image; each output pixel is the weighted sum of the neighbourhood under the kernel. (CV libraries usually compute this "cross-correlation" and still call it convolution.)</p>
<ul><li><b>valid</b> mode: only positions where the kernel fits → output shrinks by k−1.</li>
<li><b>same</b> mode: pad the border (e.g. with zeros) so output keeps the input size.</li>
<li>Box blur averages; Sobel kernels respond to horizontal/vertical intensity changes. Edge magnitude = √(gx² + gy²).</li></ul>`,
          ex: C`img = [[0, 0, 0, 9, 9, 9]] * 4
sobel_x = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]]
def conv_valid(img, k):
    kh, kw = len(k), len(k[0])
    return [[sum(k[i][j] * img[r + i][c + j] for i in range(kh) for j in range(kw))
             for c in range(len(img[0]) - kw + 1)]
            for r in range(len(img) - kh + 1)]
for row in conv_valid(img, sobel_x):
    print(row)`
        },
        {
          title: 'SEGMENTATION & BLOBS',
          body: C`<p>Thresholding turns intensities into a binary mask. Connected-component labelling (flood fill with BFS) groups touching foreground pixels into objects; each object's bounding box is its min/max row and column. This is the classic pipeline behind simple detectors, and exactly what NumPy/OpenCV vectorise for speed: <code>cv2.threshold</code>, <code>cv2.connectedComponentsWithStats</code>.</p>`,
          ex: C`mask = [[1, 1, 0, 0],
        [0, 1, 0, 1],
        [0, 0, 0, 1]]
from collections import deque
seen, boxes = set(), []
for r in range(3):
    for c in range(4):
        if mask[r][c] and (r, c) not in seen:
            q, cells = deque([(r, c)]), []
            seen.add((r, c))
            while q:
                y, x = q.popleft(); cells.append((y, x))
                for ny, nx in ((y+1, x), (y-1, x), (y, x+1), (y, x-1)):
                    if 0 <= ny < 3 and 0 <= nx < 4 and mask[ny][nx] and (ny, nx) not in seen:
                        seen.add((ny, nx)); q.append((ny, nx))
            ys, xs = [p[0] for p in cells], [p[1] for p in cells]
            boxes.append((min(ys), min(xs), max(ys), max(xs)))
print(boxes)`
        }
      ],
      quiz: [
        { q: 'Valid-mode output size for a 3×3 kernel on a 5×5 image?', opts: ['5×5', '3×3', '7×7', '2×2'], a: 1, why: 'Each dimension shrinks by k − 1 = 2.' },
        { q: 'What is wrong with <code>[[0] * w] * h</code>?', opts: ['Nothing', 'Every row is the same list object', 'It makes w×w', 'Zeros are floats'], a: 1, why: 'Mutating one row changes them all; use a comprehension.' },
        { q: 'A Sobel kernel mainly detects…', opts: ['colour', 'edges / intensity gradients', 'noise', 'faces'], a: 1, why: 'It approximates the image derivative in one direction.' },
        { q: '(3×2)·(2×4) produces a matrix of shape…', opts: ['3×4', '2×2', '4×3', 'undefined'], a: 0, why: 'Outer dimensions survive: n×m.' }
      ],
      drills: [
        {
          id: 'd1', tier: 2, title: 'SHAPE & TRANSPOSE', mode: 'module',
          prompt: C`<p>Write <code>shape(m)</code> → <code>(rows, cols)</code> (empty matrix → <code>(0, 0)</code>) and <code>transpose(m)</code> → new list of lists.</p>`,
          starter: C`def shape(m):
    pass

def transpose(m):
    pass
`,
          tests: [
            ['shape', C`eq([shape([[1, 2, 3], [4, 5, 6]]), shape([]), shape([[7]])], [(2, 3), (0, 0), (1, 1)])`],
            ['transpose', C`eq(transpose([[1, 2, 3], [4, 5, 6]]), [[1, 4], [2, 5], [3, 6]])`],
            ['returns lists', C`assert all(type(r) is list for r in transpose([[1, 2]])), "rows must be lists, not tuples"`]
          ],
          hint: 'transpose: [list(col) for col in zip(*m)]',
          solution: C`def shape(m):
    return (len(m), len(m[0]) if m else 0)

def transpose(m):
    return [list(col) for col in zip(*m)]`
        },
        {
          id: 'd2', tier: 3, title: 'MATMUL', mode: 'module',
          prompt: C`<p>Write <code>matmul(a, b)</code> for lists of lists. Raise <code>ValueError</code> if the inner dimensions don't match.</p>`,
          starter: C`def matmul(a, b):
    pass
`,
          tests: [
            ['2x2', C`eq(matmul([[1, 2], [3, 4]], [[5, 6], [7, 8]]), [[19, 22], [43, 50]])`],
            ['3x2 · 2x3', C`eq(matmul([[1, 2], [3, 4], [5, 6]], [[1, 0, 2], [0, 1, 3]]), [[1, 2, 8], [3, 4, 18], [5, 6, 28]])`],
            ['identity', C`eq(matmul([[2, 3]], [[1, 0], [0, 1]]), [[2, 3]])`],
            ['shape mismatch', C`raises(ValueError, matmul, [[1, 2]], [[1, 2]])`]
          ],
          hint: 'Check len(a[0]) == len(b). Entry (i, j) = sum(a[i][k] * b[k][j] for k ...).',
          solution: C`def matmul(a, b):
    if not a or not b or len(a[0]) != len(b):
        raise ValueError("shape mismatch")
    cols = list(zip(*b))
    return [[sum(x * y for x, y in zip(row, col)) for col in cols] for row in a]`
        },
        {
          id: 'd3', tier: 3, title: 'VALID CONVOLUTION', mode: 'module',
          prompt: C`<p>Write <code>convolve(img, kernel)</code>: valid-mode cross-correlation (no kernel flip, no padding). Kernels may be any size up to the image size and need not be square.</p>`,
          starter: C`def convolve(img, kernel):
    pass
`,
          tests: [
            ['box sum', C`eq(convolve([[1, 2, 3], [4, 5, 6], [7, 8, 9]], [[1, 1], [1, 1]]), [[12, 16], [24, 28]])`],
            ['identity kernel', C`eq(convolve([[1, 2, 3], [4, 5, 6], [7, 8, 9]], [[0, 0, 0], [0, 1, 0], [0, 0, 0]]), [[5]])`],
            ['no flip, non-square', C`eq(convolve([[1, 2, 3, 4]], [[1, 0, -1]]), [[-2, -2]])`],
            ['vertical edge', C`eq(convolve([[0, 0, 9, 9]] * 3, [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]]), [[36, 36]])`]
          ],
          hint: 'Output has len(img) - kh + 1 rows and len(img[0]) - kw + 1 columns; out[r][c] sums kernel[i][j] * img[r + i][c + j].',
          solution: C`def convolve(img, kernel):
    kh, kw = len(kernel), len(kernel[0])
    oh, ow = len(img) - kh + 1, len(img[0]) - kw + 1
    return [[sum(kernel[i][j] * img[r + i][c + j] for i in range(kh) for j in range(kw))
             for c in range(ow)] for r in range(oh)]`
        },
        {
          id: 'd4', tier: 4, title: 'BLOB COUNTER', mode: 'module',
          prompt: C`<p>Write <code>threshold(img, t)</code> → binary grid (1 where pixel ≥ t, else 0) and <code>count_blobs(mask)</code> → number of 4-connected groups of 1s. Must handle 200×200 masks.</p>`,
          starter: C`from collections import deque

def threshold(img, t):
    pass

def count_blobs(mask):
    pass
`,
          tests: [
            ['threshold', C`eq(threshold([[10, 200], [128, 127]], 128), [[0, 1], [1, 0]])`],
            ['new grid', C`
img = [[5]]
threshold(img, 1)
eq(img, [[5]])`],
            ['blobs', C`eq(count_blobs([[1, 1, 0, 0], [0, 1, 0, 1], [1, 0, 0, 1]]), 3)`],
            ['big checkerboard', C`eq(count_blobs([[(r + c) % 2 for c in range(200)] for r in range(200)]), 20000)`]
          ],
          hint: 'Same flood fill as island counting, with 1/0 instead of #/.',
          solution: C`from collections import deque

def threshold(img, t):
    return [[1 if v >= t else 0 for v in row] for row in img]

def count_blobs(mask):
    h = len(mask)
    seen = set()
    count = 0
    for r in range(h):
        for c in range(len(mask[r])):
            if mask[r][c] and (r, c) not in seen:
                count += 1
                seen.add((r, c))
                q = deque([(r, c)])
                while q:
                    y, x = q.popleft()
                    for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                        if 0 <= ny < h and 0 <= nx < len(mask[ny]) and mask[ny][nx] and (ny, nx) not in seen:
                            seen.add((ny, nx))
                            q.append((ny, nx))
    return count`
        }
      ],
      project: {
        title: 'EDGE DETECTOR & OBJECT FINDER', mode: 'module',
        brief: C`<p>A from-scratch vision pipeline, the same stages OpenCV runs.</p>
<ul><li><code>pad(img, p, value=0)</code> → image with a p-pixel constant border. <code>convolve_same(img, kernel)</code> → same-size output using zero padding (odd square kernels).</li>
<li><code>sobel_magnitude(img)</code> → <code>round(sqrt(gx² + gy²))</code> per pixel, with gx/gy from same-mode Sobel X/Y.</li>
<li><code>normalize(img)</code> → ints linearly rescaled to 0–255 (<code>round</code>); a constant image becomes all 0.</li>
<li><code>detect_objects(img, t)</code> → bounding boxes <code>(top, left, bottom, right)</code> of 4-connected regions with pixel ≥ t, sorted.</li></ul>`,
        starter: C`import math
from collections import deque

SOBEL_X = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]]
SOBEL_Y = [[-1, -2, -1], [0, 0, 0], [1, 2, 1]]

SCENE = [
    [0,   0,   0,   0,   0,   0,   0,   0],
    [0, 200, 210,   0,   0,   0,   0,   0],
    [0, 220, 230,   0,   0, 180,   0,   0],
    [0,   0,   0,   0,   0, 190,   0,   0],
    [0,   0,   0,   0,   0, 170,   0,   0],
    [0,   0,  90,   0,   0,   0,   0, 250],
]

def pad(img, p, value=0):
    pass
`,
        milestones: [
          {
            title: 'PADDING & SAME CONV', desc: 'Border handling.',
            tests: [
              ['pad', C`eq(pad([[1, 2]], 1), [[0, 0, 0, 0], [0, 1, 2, 0], [0, 0, 0, 0]])`],
              ['pad value & no alias', C`
out = pad([[5]], 2, value=9)
out[0][0] = -1
eq((len(out), len(out[0]), out[1][0], out[2][2]), (5, 5, 9, 5))`],
              ['same size', C`eq(convolve_same([[1, 2], [3, 4]], [[1, 1, 1], [1, 1, 1], [1, 1, 1]]), [[10, 10], [10, 10]])`],
              ['identity', C`eq(convolve_same(SCENE, [[0, 0, 0], [0, 1, 0], [0, 0, 0]]), SCENE)`]
            ]
          },
          {
            title: 'EDGE MAGNITUDE', desc: 'Sobel gradient magnitude.',
            tests: [
              ['flat image has no edges', C`eq(sobel_magnitude([[7] * 4] * 4)[1][1:3], [0, 0])`],
              ['step edge', C`eq(sobel_magnitude([[0, 0, 10, 10]] * 3)[1], [0, 40, 40, 40])`],
              ['diagonal', C`eq(sobel_magnitude([[0, 0, 0], [0, 0, 0], [0, 0, 9]])[1][1], 13)`],
              ['shape kept', C`
m = sobel_magnitude(SCENE)
eq((len(m), len(m[0])), (6, 8))`]
            ]
          },
          {
            title: 'NORMALISE', desc: 'Map any range onto 0–255.',
            tests: [
              ['rescale', C`eq(normalize([[10, 20], [30, 60]]), [[0, 51], [102, 255]])`],
              ['constant', C`eq(normalize([[4, 4], [4, 4]]), [[0, 0], [0, 0]])`],
              ['ints', C`assert all(type(v) is int for row in normalize([[0.5, 1.5]]) for v in row), "values must be ints"`]
            ]
          },
          {
            title: 'OBJECT FINDER', desc: 'Threshold + components + boxes.',
            tests: [
              ['scene', C`eq(detect_objects(SCENE, 128), [(1, 1, 2, 2), (2, 5, 4, 5), (5, 7, 5, 7)])`],
              ['lower threshold finds more', C`eq(len(detect_objects(SCENE, 50)), 4)`],
              ['nothing', C`eq(detect_objects(SCENE, 255), [])`]
            ]
          }
        ],
        hint: 'convolve_same = valid convolution of pad(img, k // 2). normalize: (v - lo) * 255 / (hi - lo). detect_objects: threshold, then BFS each component tracking min/max row/col.',
        solution: C`import math
from collections import deque

SOBEL_X = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]]
SOBEL_Y = [[-1, -2, -1], [0, 0, 0], [1, 2, 1]]

SCENE = [
    [0,   0,   0,   0,   0,   0,   0,   0],
    [0, 200, 210,   0,   0,   0,   0,   0],
    [0, 220, 230,   0,   0, 180,   0,   0],
    [0,   0,   0,   0,   0, 190,   0,   0],
    [0,   0,   0,   0,   0, 170,   0,   0],
    [0,   0,  90,   0,   0,   0,   0, 250],
]

def pad(img, p, value=0):
    w = len(img[0]) + 2 * p
    top = [[value] * w for _ in range(p)]
    mid = [[value] * p + list(row) + [value] * p for row in img]
    bottom = [[value] * w for _ in range(p)]
    return top + mid + bottom

def convolve_same(img, kernel):
    k = len(kernel)
    src = pad(img, k // 2)
    return [[sum(kernel[i][j] * src[r + i][c + j] for i in range(k) for j in range(k))
             for c in range(len(img[0]))] for r in range(len(img))]

def sobel_magnitude(img):
    gx = convolve_same(img, SOBEL_X)
    gy = convolve_same(img, SOBEL_Y)
    return [[round(math.sqrt(a * a + b * b)) for a, b in zip(rx, ry)] for rx, ry in zip(gx, gy)]

def normalize(img):
    lo = min(min(row) for row in img)
    hi = max(max(row) for row in img)
    if hi == lo:
        return [[0 for _ in row] for row in img]
    return [[round((v - lo) * 255 / (hi - lo)) for v in row] for row in img]

def detect_objects(img, t):
    mask = [[v >= t for v in row] for row in img]
    h, w = len(mask), len(mask[0])
    seen = set()
    boxes = []
    for r in range(h):
        for c in range(w):
            if mask[r][c] and (r, c) not in seen:
                seen.add((r, c))
                q = deque([(r, c)])
                top, left, bottom, right = r, c, r, c
                while q:
                    y, x = q.popleft()
                    top, bottom = min(top, y), max(bottom, y)
                    left, right = min(left, x), max(right, x)
                    for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                        if 0 <= ny < h and 0 <= nx < w and mask[ny][nx] and (ny, nx) not in seen:
                            seen.add((ny, nx))
                            q.append((ny, nx))
                boxes.append((top, left, bottom, right))
    return sorted(boxes)`
      }
    }
  ];

  window.CP_TRACKS = window.CP_TRACKS || {};
  window.CP_TRACKS.python = {
    id: 'python',
    label: 'PYTHON',
    short: 'PY',
    runner: 'python',
    ext: 'py',
    indent: 4,
    blockOpen: /:\s*(#.*)?$/,
    finale: 'NEXT STEP: REBUILD L09 WITH NUMPY + OPENCV.',
    blurb: '9 LEVELS · BEGINNER → EXPERT · ENDS IN FROM-SCRATCH COMPUTER VISION',
    levels,
    // [pattern, explanation]: first match wins. $1… insert capture groups.
    errorHelp: [
      [/^TIMEOUT/, 'A loop never finished. Make sure its condition eventually becomes false (update the loop variable) or that a break is reached.'],
      [/got None$/, 'Your function returned None. Did you print the result instead of returning it, or forget the return statement on some path?'],
      [/expected '[^']*', got -?\d/, 'Expected text but got a number. Convert with str(), or build the text with an f-string.'],
      [/expected -?\d[\d.]*, got '/, 'Expected a number but got text. input() returns a string: convert with int() or float().'],
      [/^IndentationError|^TabError/, 'Indentation problem. Lines after one ending in ":" must be indented 4 spaces, and every line in the same block must line up exactly.'],
      [/^SyntaxError: expected ':'/, 'Lines starting with if / elif / else / for / while / def / class / try / with need a colon at the end.'],
      [/^SyntaxError: (unterminated string|EOL|unterminated triple)/, 'A string is missing its closing quote.'],
      [/^SyntaxError: '\(' was never closed|^SyntaxError: '\[' was never closed|^SyntaxError: '\{' was never closed/, 'A bracket is opened but never closed. The mistake is usually on the reported line or just before it.'],
      [/^SyntaxError: invalid syntax\. Maybe you meant '==' or ':='/, 'Use == to compare values; a single = assigns.'],
      [/^SyntaxError/, 'Python could not read this line. Look for a missing colon, an unclosed bracket or quote, or = where == was meant. The real mistake is often on the line just before.'],
      [/^NameError: name '(\w+)' is not defined/, 'Python does not know "$1". Check the spelling and capitalisation, and define it before it is used. If a test reports this, your code must define something named exactly "$1".'],
      [/^UnboundLocalError/, 'You assign to this name inside a function, so Python treats it as local everywhere in that function. Pass the value in as a parameter, or declare it nonlocal / global.'],
      [/^TypeError: can only concatenate str/, 'You joined text and a number with +. Convert the number with str(x), or use an f-string.'],
      [/^TypeError: unsupported operand type\(s\).*'str'/, 'Maths on text. input() returns a string: convert it with int() or float() first.'],
      [/^TypeError: .*missing \d+ required positional argument/, 'A function was called with fewer arguments than its def lists. Check the parameters, or give some of them default values.'],
      [/^TypeError: .*takes \d+ positional arguments? but \d+ (were|was) given/, 'Called with too many arguments. Methods inside a class need self as their first parameter.'],
      [/^TypeError: '(\w+)' object is not callable/, 'You used () on a $1, which is not a function. A variable may be shadowing a function name (e.g. sum = 0, then sum(...)).'],
      [/^TypeError: '(\w+)' object is not subscriptable/, 'You used [ ] on a $1, which does not support indexing. Often a function returned None by mistake.'],
      [/^TypeError: '(\w+)' object is not iterable/, 'You looped over a $1, which is not a sequence. Did you mean range(n)?'],
      [/^ValueError: invalid literal for int\(\)/, 'int() got text that is not a whole number. Strip spaces first, or use float() for decimals.'],
      [/^ValueError: too many values to unpack|^ValueError: not enough values to unpack/, 'The number of names on the left of = does not match the number of items on the right.'],
      [/^IndexError/, 'You asked for a position past the end. Valid indexes run from 0 to len - 1: check loop bounds and empty lists.'],
      [/^KeyError/, 'That key is not in the dictionary. Check with "key in d", or use d.get(key, default).'],
      [/^AttributeError: 'NoneType'/, 'You used a method or attribute on None. Usually a function returned nothing, or you stored the result of .sort() / .append(), which return None.'],
      [/^AttributeError: '(\w+)' object has no attribute '(\w+)'/, 'A $1 has no "$2". Check the spelling; in a class, make sure __init__ sets self.$2 or the method is defined.'],
      [/^ZeroDivisionError/, 'Division by zero. Guard the case where the divisor (often len(...)) is 0.'],
      [/^RecursionError/, 'The recursion never stops: the base case is never reached, or each call does not make the problem smaller.'],
      [/^EOFError/, 'The program called input() more times than there were input lines. Put one line per input() call in the STDIN box.'],
      [/^ModuleNotFoundError/, 'That module is not available here. This course only needs the standard library.'],
      [/^AssertionError: sorted\(\) is not allowed/, 'This drill is about writing the algorithm yourself. Do not call sorted() or .sort().'],
      [/expected (\[|\(|\{)/, 'Compare the expected and actual values closely: order, types (list vs tuple) and exact text all matter.']
    ]
  };
})();
