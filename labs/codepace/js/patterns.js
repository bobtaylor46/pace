/* CODEPACE // PROJECT PATTERNS
 * Before each project the learner names the problem-solving pattern it needs ("spot it before
 * building"). Patterns are language-neutral, so every track shares this file.
 *   library:  id → { name, gist (what you do), cue (how to recognise it in a brief) }
 *   projects: levelId → { id, decoys: [id, id], also: [id...] }   (also = secondary patterns)
 * A track can override a level with its own `project.pattern` of the same shape.
 */
window.CP_PATTERNS = {
  library: {
    ipo: {
      name: 'INPUT → COMPUTE → FORMAT',
      gist: 'Read a fixed set of values, convert them to the right types, calculate, then print them in an exact layout.',
      cue: 'A known, fixed number of inputs and one report out. Nothing repeats.'
    },
    scan: {
      name: 'SCAN & ACCUMULATE',
      gist: 'Loop over a range or collection, keep running results (a total, a list, a flag), and decide at the end.',
      cue: 'Words like "all", "every", "how many", "sum of", "is there any" across many candidates.'
    },
    commands: {
      name: 'COMMAND LOOP OVER KEYED STATE',
      gist: 'Read commands until a stop word, dispatch on the first word, and update a dictionary/map looked up by name.',
      cue: 'A stream of instructions (ADD, REMOVE, QUERY…) that change stored things identified by name.'
    },
    countRank: {
      name: 'COUNT, THEN RANK',
      gist: 'Build a frequency map, then sort by (count descending, key ascending) and take the top n.',
      cue: '"Most frequent", "top n", "how many of each", ties broken alphabetically.'
    },
    guarded: {
      name: 'GUARDED STATE (INVARIANTS)',
      gist: 'An object owns its data; every method checks the rules before changing it, and subclasses tighten or extend the rules.',
      cue: 'Something must never become invalid (a negative balance, an overdraft) and changes go through methods.'
    },
    pipeline: {
      name: 'PARSE → FILTER → AGGREGATE',
      gist: 'Turn raw lines into structured records, reject or skip malformed ones, filter the stream, then summarise.',
      cue: 'Raw text records, some of them broken, and questions about subsets of them.'
    },
    bfs: {
      name: 'BFS / FLOOD FILL ON A GRID',
      gist: 'Keep a queue of frontier cells and a visited set; a parent map rebuilds the path, and repeated fills count regions.',
      cue: '"Shortest path in steps", equal-cost moves on a grid or graph, or "count connected regions".'
    },
    topo: {
      name: 'DEPENDENCY GRAPH → TOPOLOGICAL ORDER',
      gist: 'Tasks are nodes and "needs" are edges; repeatedly take the tasks whose dependencies are done, choosing by priority. Leftovers mean a cycle.',
      cue: '"X must happen before Y", build steps, prerequisites, detecting circular dependencies.'
    },
    window: {
      name: 'SLIDING WINDOW / NEIGHBOURHOOD',
      gist: 'For every position, combine the values in a fixed window around it (often with weights) to produce the output at that position.',
      cue: 'Each output value depends on its neighbours: blur, edges, moving averages, convolution.'
    },
    divide: {
      name: 'DIVIDE & CONQUER',
      gist: 'Split the input in halves, solve each half (often recursively), then combine the answers.',
      cue: 'Sorted data to search, or a problem that gets easy once the input is half the size.'
    }
  },
  projects: {
    L01: { id: 'ipo', decoys: ['scan', 'commands'], also: [] },
    L02: { id: 'scan', decoys: ['ipo', 'countRank'], also: [] },
    L03: { id: 'commands', decoys: ['scan', 'pipeline'], also: [] },
    L04: { id: 'countRank', decoys: ['commands', 'divide'], also: ['pipeline'] },
    L05: { id: 'guarded', decoys: ['commands', 'ipo'], also: [] },
    L06: { id: 'pipeline', decoys: ['countRank', 'guarded'], also: ['countRank'] },
    L07: { id: 'bfs', decoys: ['divide', 'topo'], also: [] },
    L08: { id: 'topo', decoys: ['bfs', 'commands'], also: ['guarded'] },
    L09: { id: 'window', decoys: ['divide', 'pipeline'], also: ['bfs'] }
  }
};
