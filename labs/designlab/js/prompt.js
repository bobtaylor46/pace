/* DESIGNLAB // PROMPT: the text handed to an AI together with the page images. It names the pages in the order
 * the images are attached, adds the site notes typed on the HAND OFF view, and lists what the pictures cannot say
 * on their own: where each link and button goes, the colours and fonts used, and every per-element note. */
(function () {
  const DL = (window.DL = window.DL || {});

  DL.slug = (s) => String(s || 'page').toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').replace(/-+/g, '-').slice(0, 40) || 'page';
  DL.fileName = (pg, i, suffix) => String(i + 1).padStart(2, '0') + '-' + DL.slug(pg.name) + (suffix || '') + '.png';

  const clip = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  // How an element is named in the prompt: its text when it has some, else its layer name, else its type.
  DL.describe = function (e) {
    const t = DL.TYPE_NAMES[e.type].toLowerCase();
    if ((e.type === 'text' || e.type === 'button') && String(e.text || '').trim()) return '"' + clip(e.text, 48) + '" ' + t;
    if (e.name) return clip(e.name, 48) + ' (' + t + ')';
    return 'the ' + t;
  };
  const at = (e) => { const b = DL.bbox(e); return 'at x ' + Math.round(b.x) + ', y ' + Math.round(b.y) + ', ' + Math.round(b.w) + ' × ' + Math.round(b.h) + ' px'; };
  const block = (s) => String(s || '').trim();

  DL.linkText = function (proj, link) {
    if (!link) return '';
    if (link.page) { const pg = proj.pages.find((p) => p.id === link.page); return pg ? 'the ' + pg.name + ' page' : ''; }
    if (link.url) return link.url;
    return '';
  };

  // Colours and fonts actually used, most used first
  DL.palette = function (proj) {
    const n = {};
    const add = (c, w) => { if (!c || !/^#[0-9a-f]{6}$/i.test(c)) return; c = c.toLowerCase(); n[c] = (n[c] || 0) + w; };
    proj.pages.forEach((pg) => {
      add(pg.bg, 4);
      pg.els.forEach((e) => {
        if (e.hidden) return;
        const area = Math.max(1, Math.sqrt(Math.abs(e.w * e.h)) / 40);
        if (e.type !== 'line' && e.type !== 'image') add(e.fill, area);
        if (e.type === 'text' || e.type === 'button') add(e.color, 1 + (e.fs || 16) / 16);
        if (e.stroke && e.sw > 0) add(e.stroke, 0.5);
      });
    });
    return Object.keys(n).sort((a, b) => n[b] - n[a]);
  };
  DL.fontsUsed = function (proj) {
    const f = {};
    proj.pages.forEach((pg) => pg.els.forEach((e) => {
      if (e.hidden || (e.type !== 'text' && e.type !== 'button')) return;
      const k = DL.fontName(e.font);
      const r = (f[k] = f[k] || { n: 0, sizes: new Set(), weights: new Set() });
      r.n++; r.sizes.add(e.fs); r.weights.add(e.fw);
    }));
    return Object.keys(f).sort((a, b) => f[b].n - f[a].n).map((k) => {
      const s = [...f[k].sizes].sort((a, b) => a - b), w = [...f[k].weights].sort((a, b) => a - b);
      return k + ': ' + (s.length > 1 ? s[0] + ' to ' + s[s.length - 1] + ' px' : s[0] + ' px') + ', weight' + (w.length > 1 ? 's ' : ' ') + w.join(', ');
    });
  };

  DL.buildPrompt = function (proj, opts) {
    opts = opts || {};
    const N = proj.notes || {}, L = [];
    const pages = proj.pages;
    L.push('Build a website from the page designs in the ' + pages.length + ' image' + (pages.length > 1 ? 's' : '') + ' I am attaching.');
    L.push('');
    L.push('SITE: ' + (proj.name || 'Untitled site'));
    L.push('');
    L.push('PAGES, in the order the images are attached:');
    pages.forEach((pg, i) => {
      const dev = DL.deviceOf(pg.width);
      L.push((i + 1) + '. ' + pg.name + ' (' + DL.fileName(pg, i) + '): designed at ' + pg.width + ' px wide (' + dev.name.toLowerCase() + '), ' + pg.height + ' px tall.');
      if (block(pg.note)) L.push('   About this page: ' + block(pg.note).replace(/\n+/g, ' '));
    });
    if (opts.markers && pages.some((pg) => DL.noted(pg).length)) {
      L.push('Pages with notes also come as a second copy (…-notes.png) with numbered markers: the numbers match the element notes below. The markers are not part of the design.');
    }
    L.push('');
    L.push('WHAT THE SITE IS FOR');
    L.push(block(N.purpose) || '(not given: infer it from the designs)');
    L.push('');
    L.push('COLOURS');
    if (block(N.colors)) L.push(block(N.colors));
    const pal = DL.palette(proj).slice(0, 12);
    if (pal.length) L.push('Colours used in the designs, most used first: ' + pal.join(', ') + '.');
    L.push('');
    L.push('FONTS');
    if (block(N.fonts)) L.push(block(N.fonts));
    const fonts = DL.fontsUsed(proj);
    if (fonts.length) { L.push('Fonts used in the designs:'); fonts.forEach((f) => L.push('- ' + f)); }
    L.push('');
    L.push('LINKS AND BUTTONS');
    if (block(N.links)) L.push(block(N.links));
    const links = [];
    pages.forEach((pg) => pg.els.forEach((e) => {
      if (e.hidden) return;
      const to = DL.linkText(proj, e.link);
      if (to) links.push('- ' + pg.name + ': ' + DL.describe(e) + ' goes to ' + to + '.');
    }));
    if (links.length) { L.push('Where each link and button goes:'); links.forEach((x) => L.push(x)); }
    else if (!block(N.links)) L.push('(no links set: link the navigation items to the pages with the same names)');
    const noted = pages.map((pg) => [pg, DL.noted(pg)]).filter((x) => x[1].length);
    if (noted.length) {
      L.push('');
      L.push('NOTES ON SPECIFIC ELEMENTS');
      noted.forEach(([pg, els]) => {
        L.push(pg.name + ':');
        els.forEach((e, i) => L.push('  [' + (i + 1) + '] ' + DL.describe(e) + ', ' + at(e) + ': ' + block(e.note).replace(/\n+/g, ' ')));
      });
    }
    if (block(N.other)) { L.push(''); L.push('OTHER INSTRUCTIONS'); L.push(block(N.other)); }
    L.push('');
    L.push('HOW TO BUILD IT');
    L.push('- Match each image closely: layout, spacing, sizes, colours and type. The pixel sizes above are the reference.');
    L.push('- Use the text in the images as the real copy.');
    L.push('- Grey boxes crossed with an X and labelled IMAGE are image placeholders: use a fitting placeholder image there.');
    L.push('- Each design is drawn at one width: keep that width as the main target and make every page work on phone, tablet and desktop too.');
    L.push('- One shared navigation and footer across pages where the designs repeat them.');
    return L.join('\n');
  };
})();
