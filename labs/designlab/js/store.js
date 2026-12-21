/* DESIGNLAB // STORE: projects, pages and elements in localStorage ('pace_designlab_v1', read by the PACE hub);
 * uploaded images in IndexedDB ('pace-designlab' → 'assets'), since data URLs would fill localStorage fast.
 * Also: element defaults, undo/redo history, and project import/export (one JSON file with its images inside). */
(function () {
  const DL = (window.DL = window.DL || {});
  const KEY = 'pace_designlab_v1';
  const uid = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
  DL.uid = uid;

  DL.WIDTHS = [
    { id: 'desktop', name: 'DESKTOP', w: 1440 },
    { id: 'laptop', name: 'LAPTOP', w: 1280 },
    { id: 'tablet', name: 'TABLET', w: 768 },
    { id: 'phone', name: 'PHONE', w: 390 }
  ];
  DL.deviceOf = (w) => (DL.WIDTHS.find((d) => d.w === w) || { id: 'custom', name: 'CUSTOM' });

  const BASE = { op: 1, note: '', name: '', link: null, hidden: false, locked: false };
  // ds: border/line style (solid, dashed, dotted); sp: border position (inside, center, outside);
  // fillOp: fill opacity; fx: the effect stack (see DL.FX in render.js); a1/a2: line start/end heads; ah: head size (0 = auto)
  const SHAPE = { fillOp: 1, ds: 'solid', sp: 'center', fx: [] };
  const FONT = '"Helvetica Neue", Helvetica, Arial, sans-serif';
  DL.DEFAULTS = {
    box: Object.assign({ w: 320, h: 200, fill: '#ececea', stroke: '', sw: 0, r: 0 }, SHAPE),
    text: Object.assign({ w: 320, h: 24, text: 'Text', font: FONT, fs: 18, fw: 400, color: '#111111', align: 'left', lh: 1.4, ls: 0, italic: false, underline: false, upper: false, fill: '', stroke: '', sw: 0 }, SHAPE),
    button: Object.assign({ w: 168, h: 48, text: 'Button', font: FONT, fs: 16, fw: 600, color: '#ffffff', align: 'center', lh: 1.2, ls: 0, fill: '#111111', stroke: '', sw: 0, r: 6, italic: false, underline: false, upper: false }, SHAPE),
    image: Object.assign({ w: 360, h: 240, asset: null, fit: 'cover', r: 0, fill: '#e4e4e0', stroke: '', sw: 0 }, SHAPE),
    ellipse: Object.assign({ w: 160, h: 160, fill: '#d6d6d2', stroke: '', sw: 0 }, SHAPE),
    line: { w: 240, h: 0, stroke: '#111111', sw: 2, ds: 'solid', cap: 'round', a1: 'none', a2: 'none', ah: 0, fx: [] }
  };
  // Saves from before effects: the single SHADOW slider becomes a drop shadow, DASHED becomes a border style
  DL.migrate = function (e) {
    if (e.shadow > 0 && !(e.fx && e.fx.length)) {
      e.fx = [{ type: 'drop', on: true, x: 0, y: Math.round(e.shadow / 3), blur: e.shadow, spread: 0, color: '#000000', op: Math.round(Math.min(0.5, 0.08 + e.shadow / 120) * 100) / 100 }];
    }
    if (e.dash && (!e.ds || e.ds === 'solid')) e.ds = 'dashed';
    delete e.shadow; delete e.dash;
    if (!Array.isArray(e.fx)) e.fx = [];
    return e;
  };
  DL.TYPE_NAMES = { box: 'BOX', text: 'TEXT', button: 'BUTTON', image: 'IMAGE', ellipse: 'ELLIPSE', line: 'LINE' };
  DL.make = function (type, props) {
    const e = Object.assign({ id: uid(), type, x: 0, y: 0 }, BASE, JSON.parse(JSON.stringify(DL.DEFAULTS[type])), props || {});
    if (DL.fitText) DL.fitText(e);
    return e;
  };
  DL.newPage = function (name, width) {
    return { id: uid(), name: name || 'Page', width: width || 1440, height: 1600, bg: '#ffffff', note: '', els: [] };
  };
  DL.newProject = function (name) {
    return {
      id: uid(), name: name || 'Untitled site', created: Date.now(), updated: Date.now(), exported: 0,
      notes: { purpose: '', colors: '', fonts: '', links: '', other: '' },
      pages: ['Home', 'About', 'Contact'].map((n) => DL.newPage(n))
    };
  };

  /* Data */
  function blank() { return { v: 1, projects: [], current: null, log: [], prefs: { snap: true, grid: false, scale: 1, markers: false } }; }
  DL.load = function () {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { d = null; }
    if (!d || !Array.isArray(d.projects)) d = blank();
    d.prefs = Object.assign(blank().prefs, d.prefs || {});
    d.log = Array.isArray(d.log) ? d.log : [];
    d.projects.forEach(DL.repair);
    if (!d.projects.length) { const p = DL.newProject('My website'); d.projects.push(p); d.current = p.id; }
    if (!d.projects.some((p) => p.id === d.current)) d.current = d.projects[0].id;
    DL.data = d;
    return d;
  };
  // Fill in anything missing (older saves, hand-edited or imported files)
  DL.repair = function (p) {
    p.id = p.id || uid();
    p.name = p.name || 'Untitled site';
    p.notes = Object.assign({ purpose: '', colors: '', fonts: '', links: '', other: '' }, p.notes || {});
    p.pages = Array.isArray(p.pages) && p.pages.length ? p.pages : [DL.newPage('Home')];
    p.pages.forEach((pg) => {
      pg.id = pg.id || uid(); pg.name = pg.name || 'Page';
      pg.width = Number(pg.width) || 1440; pg.height = Number(pg.height) || 1600; pg.bg = pg.bg || '#ffffff';
      pg.note = pg.note || '';
      pg.els = (Array.isArray(pg.els) ? pg.els : []).filter((e) => e && DL.DEFAULTS[e.type]).map((e) =>
        DL.migrate(Object.assign({ id: uid(), x: 0, y: 0 }, BASE, JSON.parse(JSON.stringify(DL.DEFAULTS[e.type])), e)));
    });
    return p;
  };

  let saveT = null, lastErr = 0;
  DL.save = function (now) {
    clearTimeout(saveT);
    const go = () => {
      try { localStorage.setItem(KEY, JSON.stringify(DL.data)); }
      catch (e) { if (Date.now() - lastErr > 5000) { lastErr = Date.now(); DL.onError && DL.onError('Could not save: browser storage is full.'); } }
    };
    if (now) go(); else saveT = setTimeout(go, 250);
  };
  // Activity log for the hub's streak: one entry per stretch of work (a new one after 20 idle minutes).
  DL.logActivity = function (kind) {
    const log = DL.data.log, t = Date.now(), last = log[log.length - 1];
    if (kind === 'export' || !last || t - last.t > 20 * 60000) log.push({ t, k: kind || 'edit' });
    else last.t2 = t;
    if (log.length > 3000) log.splice(0, log.length - 3000);
  };

  /* Images (IndexedDB, with an in-memory map as the working copy) */
  const mem = {};
  let dbp = null;
  function db() {
    if (dbp) return dbp;
    dbp = new Promise((res, rej) => {
      try {
        const r = indexedDB.open('pace-designlab', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('assets', { keyPath: 'id' });
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error);
      } catch (e) { rej(e); }
    });
    return dbp;
  }
  DL.assetURL = (id) => mem[id] || null;
  DL.loadAssets = async function () {
    try {
      const d = await db();
      const rows = await new Promise((res, rej) => { const q = d.transaction('assets').objectStore('assets').getAll(); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
      rows.forEach((r) => { mem[r.id] = r.url; });
    } catch (e) { DL.onError && DL.onError('Images cannot be stored in this browser: they last until you close the page.'); }
  };
  DL.putAsset = async function (url, id) {
    id = id || 'img_' + uid();
    mem[id] = url;
    try {
      const d = await db();
      await new Promise((res, rej) => { const tx = d.transaction('assets', 'readwrite'); tx.objectStore('assets').put({ id, url, t: Date.now() }); tx.oncomplete = res; tx.onerror = () => rej(tx.error); });
    } catch (e) { DL.onError && DL.onError('Image kept for this visit only: browser storage refused it.'); }
    return id;
  };
  // Remove images no project uses any more (run on load, so undo within a visit can still bring one back).
  DL.gcAssets = async function () {
    const used = new Set();
    DL.data.projects.forEach((p) => p.pages.forEach((pg) => pg.els.forEach((e) => { if (e.asset) used.add(e.asset); })));
    try {
      const d = await db();
      const tx = d.transaction('assets', 'readwrite'), st = tx.objectStore('assets');
      Object.keys(mem).forEach((id) => { if (!used.has(id)) { st.delete(id); delete mem[id]; } });
    } catch (e) { /* nothing stored, nothing to clean */ }
  };
  // Read an image file, scale it down past 2400 px, keep it as a data URL.
  DL.readImageFile = function (file) {
    return new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onerror = () => rej(fr.error);
      fr.onload = () => {
        const im = new Image();
        im.onerror = () => rej(new Error('Not an image this browser can read.'));
        im.onload = () => {
          const MAX = 2400, big = Math.max(im.naturalWidth, im.naturalHeight);
          if (big <= MAX && fr.result.length < 3e6) return res({ url: fr.result, w: im.naturalWidth, h: im.naturalHeight });
          const s = Math.min(1, MAX / big), c = document.createElement('canvas');
          c.width = Math.round(im.naturalWidth * s); c.height = Math.round(im.naturalHeight * s);
          c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
          const png = /png|gif|webp|svg/.test(file.type);
          res({ url: png ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.9), w: c.width, h: c.height });
        };
        im.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  };

  /* Undo / redo: snapshots of the project's pages */
  const H = { past: [], future: [], cur: null };
  DL.history = H;
  DL.histReset = function (p) { H.past = []; H.future = []; H.cur = JSON.stringify(p.pages); };
  DL.commit = function (p) {
    const s = JSON.stringify(p.pages);
    if (s === H.cur) return false;
    if (H.cur != null) H.past.push(H.cur);
    if (H.past.length > 120) H.past.shift();
    H.cur = s; H.future = [];
    p.updated = Date.now();
    DL.logActivity('edit');
    DL.save();
    return true;
  };
  DL.undo = function (p) {
    if (!H.past.length) return false;
    H.future.push(H.cur); H.cur = H.past.pop(); p.pages = JSON.parse(H.cur); DL.save(); return true;
  };
  DL.redo = function (p) {
    if (!H.future.length) return false;
    H.past.push(H.cur); H.cur = H.future.pop(); p.pages = JSON.parse(H.cur); DL.save(); return true;
  };

  /* Project file: the project plus every image it uses, as data URLs */
  DL.exportProject = function (p) {
    const assets = {};
    p.pages.forEach((pg) => pg.els.forEach((e) => { if (e.asset && mem[e.asset]) assets[e.asset] = mem[e.asset]; }));
    return JSON.stringify({ format: 'pace-designlab-project', v: 1, project: p, assets }, null, 1);
  };
  DL.importProject = async function (text) {
    const j = JSON.parse(text);
    const p = j && (j.project || (j.pages ? j : null));
    if (!p || !Array.isArray(p.pages)) throw new Error('This file is not a DESIGNLAB project.');
    const assets = (j && j.assets) || {};
    for (const id of Object.keys(assets)) { if (/^data:image\//.test(assets[id])) await DL.putAsset(assets[id], id); }
    DL.repair(p);
    if (DL.data.projects.some((x) => x.id === p.id)) { p.id = uid(); p.name += ' (imported)'; }
    p.updated = Date.now();
    DL.data.projects.unshift(p);
    DL.save(true);
    return p;
  };
})();
