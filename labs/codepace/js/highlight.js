/* CODEPACE // SYNTAX HIGHLIGHTING
 * Tiny regex tokenizers, one per language, keyed by runner name.
 * window.CPHighlight(code, lang) → HTML string with <span class="tk-*"> tokens.
 */
(function () {
  const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const words = (s) => new Set(s.split(/\s+/));

  const GRAMMARS = {
    python: {
      re: /(#[^\n]*)|([rRbBfFuU]{0,2}(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?))|(@[A-Za-z_][\w.]*)|(\b\d[\d_]*(?:\.\d*)?(?:[eE][+-]?\d+)?j?\b)|([A-Za-z_]\w*)/g,
      keywords: words('False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case'),
      builtins: words('print input len range int float str bool list dict set tuple sum min max sorted enumerate zip map filter abs round isinstance issubclass type super any all reversed iter next repr hash object self cls Exception ValueError TypeError KeyError IndexError NotImplementedError RuntimeError StopIteration AssertionError ConnectionError TimeoutError LookupError'),
      defs: words('def class')
    },
    javascript: {
      re: /(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|(`(?:[^`\\]|\\.)*`?|"(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?)|(@[A-Za-z_]\w*)|(\b\d[\d_]*(?:\.\d*)?(?:[eE][+-]?\d+)?n?\b)|([A-Za-z_$][\w$]*)/g,
      keywords: words('const let var function return if else for while do break continue switch case default new class extends super this try catch finally throw typeof instanceof in of await async yield import export null undefined true false'),
      builtins: words('console Math JSON Object Array String Number Boolean Map Set Promise Error TypeError RangeError input'),
      defs: words('function class')
    }
  };

  function highlight(code, lang) {
    const g = GRAMMARS[lang];
    if (!g) return esc(code);
    let out = '';
    let last = 0;
    let prevDef = false;
    g.re.lastIndex = 0;
    let m;
    while ((m = g.re.exec(code))) {
      if (m[0] === '') { g.re.lastIndex++; continue; }
      out += esc(code.slice(last, m.index));
      const text = esc(m[0]);
      let cls = null;
      if (m[1]) cls = 'com';
      else if (m[2]) cls = 'str';
      else if (m[3]) cls = 'dec';
      else if (m[4]) cls = 'num';
      else if (prevDef) cls = 'def';
      else if (g.keywords.has(m[0])) cls = 'kw';
      else if (g.builtins.has(m[0])) cls = 'bi';
      prevDef = !!m[5] && g.defs.has(m[0]);
      out += cls ? `<span class="tk-${cls}">${text}</span>` : text;
      last = g.re.lastIndex;
    }
    return out + esc(code.slice(last));
  }

  window.CPHighlight = highlight;
})();
