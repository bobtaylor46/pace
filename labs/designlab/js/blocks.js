/* DESIGNLAB // BLOCKS: ready-made sections, laid out for the page's width (desktop, tablet or phone).
 * Each returns { h, els } with elements placed from y = 0; the editor moves them to where they go.
 * Everything in a block is plain elements: once placed, each piece can be edited, moved or deleted on its own. */
(function () {
  const DL = (window.DL = window.DL || {});
  const M = (W) => (W >= 1100 ? 96 : W >= 700 ? 40 : 20); // side margin
  const SANS = '"Helvetica Neue", Helvetica, Arial, sans-serif';
  const T = (props) => DL.make('text', Object.assign({ font: SANS }, props));

  DL.BLOCKS = [
    {
      id: 'nav', name: 'NAVIGATION BAR', hint: 'Logo, a link to every page, one button',
      make(W, proj) {
        const m = M(W), h = W < 700 ? 64 : 76, els = [];
        els.push(DL.make('box', { x: 0, y: 0, w: W, h, fill: '#ffffff', name: 'Nav bar' }));
        els.push(DL.make('line', { x: 0, y: h, w: W, h: 0, stroke: '#e4e4e0', sw: 1, name: 'Nav divider' }));
        els.push(T({ x: m, y: h / 2 - 14, w: 200, text: proj.name || 'Brand', fs: 22, fw: 800, ls: -0.5, name: 'Logo' }));
        if (W < 700) {
          [0, 7, 14].forEach((d) => els.push(DL.make('line', { x: W - m - 24, y: h / 2 - 7 + d, w: 24, h: 0, sw: 2, stroke: '#111111', name: 'Menu icon' })));
          els[els.length - 1].note = 'Menu icon: opens a menu with the page links.';
        } else {
          const pages = proj.pages.slice(0, 5);
          const bw = 132;
          let x = W - m - bw - 28 - pages.length * 96;
          pages.forEach((pg) => {
            els.push(T({ x, y: h / 2 - 11, w: 88, text: pg.name, fs: 15, fw: 500, color: '#333333', name: 'Nav link: ' + pg.name, link: { page: pg.id } }));
            x += 96;
          });
          els.push(DL.make('button', { x: W - m - bw, y: h / 2 - 20, w: bw, h: 40, text: 'Get started', fs: 14, name: 'Nav button' }));
        }
        return { h: h + 1, els };
      }
    },
    {
      id: 'hero', name: 'HERO', hint: 'Headline, intro, two buttons, an image',
      make(W) {
        const m = M(W), els = [], wide = W >= 900;
        const h = wide ? 620 : W >= 700 ? 820 : 720;
        els.push(DL.make('box', { x: 0, y: 0, w: W, h, fill: '#f5f5f2', name: 'Hero section' }));
        const tw = wide ? (W - m * 2) * 0.48 : W - m * 2;
        const ty = wide ? 150 : 64;
        const hs = wide ? 60 : W >= 700 ? 52 : 38;
        const hd = T({ x: m, y: ty, w: tw, text: 'A clear headline that says what you do', fs: hs, fw: 800, lh: 1.08, ls: -1, name: 'Hero headline' });
        els.push(hd);
        const sub = T({ x: m, y: ty + hd.h + 24, w: tw * 0.95, text: 'One or two sentences on who it is for and why it helps. Keep it short enough to read at a glance.', fs: wide ? 19 : 17, color: '#555555', lh: 1.5, name: 'Hero intro' });
        els.push(sub);
        const by = sub.y + sub.h + 36;
        els.push(DL.make('button', { x: m, y: by, w: 168, h: 52, text: 'Get started', name: 'Primary button' }));
        els.push(DL.make('button', { x: m + 184, y: by, w: 150, h: 52, text: 'Learn more', fill: '', stroke: '#111111', sw: 1.5, color: '#111111', name: 'Secondary button' }));
        if (wide) els.push(DL.make('image', { x: W / 2 + 24, y: 80, w: W / 2 - m - 24, h: h - 160, r: 12, name: 'Hero image' }));
        else els.push(DL.make('image', { x: m, y: by + 88, w: W - m * 2, h: h - by - 88 - 48, r: 12, name: 'Hero image' }));
        return { h, els };
      }
    },
    {
      id: 'cards', name: 'CARD GRID', hint: 'Section title and three cards',
      make(W) {
        const m = M(W), els = [], cols = W >= 900 ? 3 : W >= 700 ? 2 : 1, gap = W >= 700 ? 24 : 16;
        const cw = (W - m * 2 - gap * (cols - 1)) / cols, ch = 400;
        const rows = Math.ceil(3 / cols), top = 168;
        const h = top + rows * ch + (rows - 1) * gap + 96;
        els.push(DL.make('box', { x: 0, y: 0, w: W, h, fill: '#ffffff', name: 'Cards section' }));
        els.push(T({ x: m, y: 80, w: W - m * 2, text: 'What you get', fs: W >= 700 ? 40 : 30, fw: 800, ls: -0.5, name: 'Section title' }));
        for (let i = 0; i < 3; i++) {
          const cx = m + (i % cols) * (cw + gap), cy = top + Math.floor(i / cols) * (ch + gap);
          els.push(DL.make('box', { x: cx, y: cy, w: cw, h: ch, fill: '#f5f5f2', r: 12, name: 'Card ' + (i + 1) }));
          els.push(DL.make('image', { x: cx + 16, y: cy + 16, w: cw - 32, h: 200, r: 8, name: 'Card ' + (i + 1) + ' image' }));
          els.push(T({ x: cx + 24, y: cy + 240, w: cw - 48, text: 'Card title ' + (i + 1), fs: 22, fw: 700, name: 'Card ' + (i + 1) + ' title' }));
          els.push(T({ x: cx + 24, y: cy + 280, w: cw - 48, text: 'A short description of this item, two lines at most.', fs: 16, color: '#555555', lh: 1.5, name: 'Card ' + (i + 1) + ' text' }));
          els.push(T({ x: cx + 24, y: cy + ch - 48, w: cw - 48, text: 'Read more →', fs: 15, fw: 600, name: 'Card ' + (i + 1) + ' link' }));
        }
        return { h, els };
      }
    },
    {
      id: 'form', name: 'CONTACT FORM', hint: 'Name, email, message and a send button',
      make(W) {
        const m = M(W), els = [], fw = Math.min(560, W - m * 2), x = W >= 900 ? (W - fw) / 2 : m;
        const h = 720;
        els.push(DL.make('box', { x: 0, y: 0, w: W, h, fill: '#ffffff', name: 'Form section' }));
        els.push(T({ x, y: 72, w: fw, text: 'Get in touch', fs: W >= 700 ? 40 : 30, fw: 800, ls: -0.5, name: 'Form title' }));
        els.push(T({ x, y: 130, w: fw, text: 'We reply within two working days.', fs: 17, color: '#555555', name: 'Form intro' }));
        let y = 196;
        [['Name', 52], ['Email', 52], ['Message', 160]].forEach(([label, fh]) => {
          els.push(T({ x, y, w: fw, text: label, fs: 14, fw: 600, name: label + ' label' }));
          els.push(DL.make('box', { x, y: y + 26, w: fw, h: fh, fill: '#ffffff', stroke: '#c9c9c4', sw: 1, r: 6, name: label + ' field' }));
          els.push(T({ x: x + 14, y: y + 26 + 15, w: fw - 28, text: label === 'Email' ? 'you@example.com' : label === 'Name' ? 'Your name' : 'How can we help?', fs: 15, color: '#9a9a95', name: label + ' placeholder' }));
          y += 26 + fh + 22;
        });
        const b = DL.make('button', { x, y: y + 4, w: W < 700 ? fw : 180, h: 52, text: 'Send message', name: 'Send button' });
        b.note = 'Sends the form; show a thank-you message after sending.';
        els.push(b);
        return { h, els };
      }
    },
    {
      id: 'footer', name: 'FOOTER', hint: 'Links to every page and a copyright line',
      make(W, proj) {
        const m = M(W), els = [], h = W >= 700 ? 280 : 360;
        els.push(DL.make('box', { x: 0, y: 0, w: W, h, fill: '#111111', name: 'Footer' }));
        els.push(T({ x: m, y: 56, w: 240, text: proj.name || 'Brand', fs: 22, fw: 800, color: '#ffffff', name: 'Footer logo' }));
        els.push(T({ x: m, y: 96, w: W >= 700 ? 300 : W - m * 2, text: 'One line about the site or the company.', fs: 15, color: '#a1a1a1', lh: 1.5, name: 'Footer blurb' }));
        const pages = proj.pages.slice(0, 6);
        const lx = W >= 700 ? W - m - 180 : m, ly = W >= 700 ? 56 : 160;
        els.push(T({ x: lx, y: ly, w: 180, text: 'PAGES', fs: 12, fw: 700, ls: 1.5, color: '#777777', name: 'Footer links title' }));
        pages.forEach((pg, i) => els.push(T({ x: lx, y: ly + 30 + i * 28, w: 180, text: pg.name, fs: 15, color: '#e5e5e5', name: 'Footer link: ' + pg.name, link: { page: pg.id } })));
        els.push(DL.make('line', { x: m, y: h - 64, w: W - m * 2, h: 0, stroke: '#333333', sw: 1, name: 'Footer divider' }));
        els.push(T({ x: m, y: h - 44, w: W - m * 2, text: '© ' + new Date().getFullYear() + ' ' + (proj.name || 'Brand') + '. All rights reserved.', fs: 13, color: '#888888', name: 'Copyright' }));
        return { h, els };
      }
    }
  ];
})();
