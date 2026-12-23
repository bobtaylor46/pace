/* DESIGNLAB // RENDER: draws a page from the model onto a 2D canvas. The editor canvas and every PNG export
 * use this same function, so an exported image is exactly what the editor shows (minus selection handles).
 * Also: text layout (word wrap), image cache, and a small stored (uncompressed) zip writer. */
(function () {
  const DL = (window.DL = window.DL || {});

  /* Fonts the canvas can draw everywhere (installed with Windows / macOS). A custom family typed by the user
     is used as is, with a sans-serif fallback. */
  DL.FONTS = [
    ['Helvetica / Arial', '"Helvetica Neue", Helvetica, Arial, sans-serif'],
    ['Segoe UI', '"Segoe UI", system-ui, sans-serif'],
    ['Verdana', 'Verdana, Geneva, sans-serif'],
    ['Tahoma', 'Tahoma, Verdana, sans-serif'],
    ['Trebuchet MS', '"Trebuchet MS", sans-serif'],
    ['Arial Black', '"Arial Black", Arial, sans-serif'],
    ['Impact', 'Impact, "Arial Narrow", sans-serif'],
    ['Georgia', 'Georgia, serif'],
    ['Times New Roman', '"Times New Roman", Times, serif'],
    ['Palatino', '"Palatino Linotype", Palatino, serif'],
    ['Garamond', 'Garamond, "Times New Roman", serif'],
    ['Courier New', '"Courier New", Courier, monospace'],
    ['Consolas', 'Consolas, "Courier New", monospace']
  ];
  DL.fontName = function (fam) {
    const f = DL.FONTS.find((x) => x[1] === fam);
    return f ? f[0] : String(fam || '').split(',')[0].replace(/["']/g, '').trim() || 'sans-serif';
  };

  /* Images: asset id → HTMLImageElement, decoded once from its data URL. */
  const imgs = {};
  DL.imageFor = function (id, onload) {
    if (!id) return null;
    const cur = imgs[id];
    if (cur) return cur.complete && cur.naturalWidth ? cur : null;
    const url = DL.assetURL && DL.assetURL(id);
    if (!url) return null;
    const im = new Image();
    im.onload = () => { if (onload) onload(); };
    im.src = url;
    imgs[id] = im;
    return im.complete && im.naturalWidth ? im : null;
  };
  DL.forgetImage = function (id) { delete imgs[id]; };
  DL.imagesReady = function (page) {
    const ids = page.els.filter((e) => e.type === 'image' && e.asset).map((e) => e.asset);
    return Promise.all(ids.map((id) => new Promise((res) => {
      const im = DL.imageFor(id);
      if (im) return res();
      const el = imgs[id];
      if (!el) return res();
      el.addEventListener('load', res, { once: true });
      el.addEventListener('error', res, { once: true });
      setTimeout(res, 4000);
    })));
  };

  /* Text */
  const mctx = document.createElement('canvas').getContext('2d');
  DL.fontCSS = function (e) {
    return (e.italic ? 'italic ' : '') + (e.fw || 400) + ' ' + (e.fs || 16) + 'px ' + (e.font || DL.FONTS[0][1]);
  };
  function setText(ctx, e) {
    ctx.font = DL.fontCSS(e);
    ctx.letterSpacing = (e.ls || 0) + 'px';
  }
  // Word wrap to maxW; long words break by character. Returns an array of lines.
  function wrap(ctx, text, maxW) {
    const out = [];
    String(text == null ? '' : text).split('\n').forEach((para) => {
      const words = para.split(/(\s+)/);
      let line = '';
      words.forEach((w) => {
        if (!w) return;
        const test = line + w;
        if (ctx.measureText(test.replace(/\s+$/, '')).width <= maxW || !line.trim()) {
          // a single word wider than the box: break it
          if (!line.trim() && ctx.measureText(w).width > maxW && w.trim()) {
            let part = '';
            for (const ch of w) {
              if (ctx.measureText(part + ch).width > maxW && part) { out.push(part); part = ch; } else part += ch;
            }
            line = part;
          } else line = test;
        } else {
          out.push(line.replace(/\s+$/, ''));
          line = /^\s+$/.test(w) ? '' : w;
        }
      });
      out.push(line.replace(/\s+$/, ''));
    });
    return out;
  }
  DL.textLines = function (e, ctx) {
    ctx = ctx || mctx;
    setText(ctx, e);
    const pad = e.type === 'button' ? 12 : 0;
    const t = e.upper ? String(e.text || '').toUpperCase() : e.text;
    return wrap(ctx, t, Math.max(4, e.w - pad * 2));
  };
  // Text boxes grow and shrink with their text: call after a change to text, size, font or width.
  DL.fitText = function (e) {
    if (e.type !== 'text') return;
    const n = DL.textLines(e).length;
    e.h = Math.max(1, Math.ceil(n * (e.fs || 16) * (e.lh || 1.3)));
  };

  function roundRect(ctx, x, y, w, h, r) {
    r = Math.max(0, Math.min(r || 0, Math.abs(w) / 2, Math.abs(h) / 2));
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
  }
  DL.roundRect = roundRect;

  // paint: the text's colour (or a gradient); grow > 0 also strokes the glyphs (a shadow's spread)
  function drawTextBlock(ctx, e, lines, top, paint, grow) {
    setText(ctx, e);
    ctx.fillStyle = paint || e.color || '#111111';
    if (grow > 0) { ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = grow * 2; ctx.lineJoin = 'round'; }
    ctx.textBaseline = 'middle';
    const lh = (e.fs || 16) * (e.lh || 1.3);
    const pad = e.type === 'button' ? 12 : 0;
    const align = e.align || 'left';
    ctx.textAlign = align;
    const x = align === 'center' ? e.x + e.w / 2 : align === 'right' ? e.x + e.w - pad : e.x + pad;
    lines.forEach((ln, i) => {
      const y = top + i * lh + lh / 2;
      if (grow > 0) ctx.strokeText(ln, x, y);
      ctx.fillText(ln, x, y);
      if (e.underline && ln) {
        const w = ctx.measureText(ln).width;
        const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
        ctx.fillRect(x0, y + (e.fs || 16) * 0.42, w, Math.max(1, (e.fs || 16) / 14));
      }
    });
  }

  function placeholder(ctx, e) {
    ctx.save();
    roundRect(ctx, e.x, e.y, e.w, e.h, e.r);
    ctx.clip();
    ctx.fillStyle = e.fill || '#e4e4e0';
    ctx.fillRect(e.x, e.y, e.w, e.h);
    ctx.strokeStyle = 'rgba(0,0,0,.18)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(e.x, e.y); ctx.lineTo(e.x + e.w, e.y + e.h);
    ctx.moveTo(e.x + e.w, e.y); ctx.lineTo(e.x, e.y + e.h);
    ctx.stroke();
    const fs = Math.max(10, Math.min(18, e.w / 10));
    ctx.font = '600 ' + fs + 'px "Courier New", monospace';
    ctx.letterSpacing = '1px';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const label = 'IMAGE';
    const tw = ctx.measureText(label).width + 12;
    ctx.fillStyle = e.fill || '#e4e4e0';
    ctx.fillRect(e.x + e.w / 2 - tw / 2, e.y + e.h / 2 - fs * 0.8, tw, fs * 1.6);
    ctx.fillStyle = 'rgba(0,0,0,.5)';
    ctx.fillText(label, e.x + e.w / 2, e.y + e.h / 2);
    ctx.restore();
  }

  function drawImage(ctx, e, onload) {
    const im = DL.imageFor(e.asset, onload);
    if (!im) return placeholder(ctx, e);
    ctx.save();
    roundRect(ctx, e.x, e.y, e.w, e.h, e.r);
    ctx.clip();
    const iw = im.naturalWidth, ih = im.naturalHeight;
    let dw = e.w, dh = e.h, dx = e.x, dy = e.y;
    if (e.fit !== 'fill') {
      const s = e.fit === 'contain' ? Math.min(e.w / iw, e.h / ih) : Math.max(e.w / iw, e.h / ih);
      dw = iw * s; dh = ih * s; dx = e.x + (e.w - dw) / 2; dy = e.y + (e.h - dh) / 2;
    }
    if (e.fit === 'contain' && e.fill) { ctx.fillStyle = e.fill; ctx.fillRect(e.x, e.y, e.w, e.h); }
    ctx.drawImage(im, dx, dy, dw, dh);
    ctx.restore();
  }

  /* ═══ Effects ═══
   * Every element has a stack of effects (e.fx), drawn in this order whatever their order in the list:
   * layer blur (wraps everything) → drop shadows and outer glows → background blur → fill → inner shadows and
   * inner glows → border → extra outlines → text. Shadows use the "silhouette" trick: the element is drawn far
   * off the page and only its shadow is cast back, so a shadow never shows through a see-through fill. */
  const BIG = 100000;
  function rgba(hex, a) {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
    const n = m ? parseInt(m[1], 16) : 0;
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + (a == null ? 1 : a) + ')';
  }
  DL.rgba = rgba;
  DL.FX = {
    drop: { label: 'DROP SHADOW', d: { x: 0, y: 8, blur: 24, spread: 0, color: '#000000', op: 0.25 } },
    inner: { label: 'INNER SHADOW', d: { x: 0, y: 3, blur: 8, spread: 0, color: '#000000', op: 0.3 } },
    glow: { label: 'OUTER GLOW', d: { blur: 22, spread: 0, color: '#4f8cff', op: 0.8 } },
    iglow: { label: 'INNER GLOW', d: { blur: 16, spread: 0, color: '#ffffff', op: 0.6 } },
    outline: { label: 'EXTRA OUTLINE', d: { w: 2, gap: 4, style: 'solid', color: '#111111', op: 1 } },
    gradient: { label: 'GRADIENT', d: { kind: 'linear', angle: 135, c1: '#6a5cff', c2: '#ff7ab6', op: 1 } },
    lblur: { label: 'LAYER BLUR', d: { amt: 4 } },
    bblur: { label: 'BACKGROUND BLUR', d: { amt: 16 } },
    refract: { label: 'REFRACTION', d: { amt: 28, edge: 24, lens: 0, disp: 2, light: 0.6 } }
  };
  DL.fxAllowed = function (e, type) {
    if (e.type === 'line') return ['drop', 'glow', 'gradient', 'lblur'].includes(type);
    if (e.type === 'text' && !e.fill) return !['inner', 'iglow', 'bblur', 'refract'].includes(type);
    if (e.type === 'image') return type !== 'gradient' && type !== 'refract';
    return true;
  };
  DL.newFx = (type, props) => Object.assign({ type, on: true }, JSON.parse(JSON.stringify(DL.FX[type].d)), props || {});
  // Presets add several effects at once (and sometimes a fill opacity)
  DL.FX_PRESETS = [
    { id: 'soft', name: 'Soft shadow (two layers)', fx: [['drop', { y: 12, blur: 32, spread: -6, op: 0.18 }], ['drop', { y: 2, blur: 6, op: 0.12 }]] },
    { id: 'lifted', name: 'Lifted card', fx: [['drop', { y: 24, blur: 48, spread: -12, op: 0.28 }], ['drop', { y: 1, blur: 2, op: 0.1 }]] },
    { id: 'hard', name: 'Hard offset shadow', fx: [['drop', { x: 6, y: 6, blur: 0, color: '#111111', op: 1 }]] },
    { id: 'neon', name: 'Neon glow', fx: [['glow', { blur: 24, color: '#22d3ee', op: 0.9 }], ['glow', { blur: 6, color: '#22d3ee', op: 1 }]] },
    { id: 'glass', name: 'Frosted glass', props: { fillOp: 0.45 }, fx: [['bblur', { amt: 18 }], ['iglow', { blur: 3, color: '#ffffff', op: 0.55 }], ['drop', { y: 10, blur: 30, op: 0.15 }]] },
    { id: 'neu', name: 'Soft UI (raised)', fx: [['drop', { x: 8, y: 8, blur: 18, color: '#000000', op: 0.16 }], ['drop', { x: -8, y: -8, blur: 18, color: '#ffffff', op: 0.9 }]] },
    { id: 'pressed', name: 'Pressed in', fx: [['inner', { x: 3, y: 3, blur: 6, op: 0.25 }], ['inner', { x: -3, y: -3, blur: 6, color: '#ffffff', op: 0.8 }]] },
    { id: 'ring', name: 'Focus ring', fx: [['outline', { w: 3, gap: 3, color: '#3b82f6' }]] },
    { id: 'double', name: 'Double outline', fx: [['outline', { w: 1, gap: 4, color: '#111111' }], ['outline', { w: 1, gap: 9, color: '#111111', op: 0.4 }]] },
    { id: 'liquid', name: 'Liquid glass (refraction)', props: { fillOp: 0.06 }, fx: [['refract', { amt: 30, edge: 26, disp: 2.5, light: 0.75 }], ['drop', { y: 10, blur: 28, op: 0.18 }]] },
    { id: 'lens', name: 'Magnifying lens', props: { fillOp: 0 }, fx: [['refract', { amt: 12, edge: 14, lens: 55, disp: 1.5, light: 0.6 }], ['drop', { y: 6, blur: 18, op: 0.2 }]] },
    { id: 'sunset', name: 'Gradient: sunset', fx: [['gradient', { angle: 135, c1: '#ff8a4c', c2: '#ff2e7e' }]] },
    { id: 'ocean', name: 'Gradient: ocean', fx: [['gradient', { angle: 160, c1: '#2563eb', c2: '#06b6d4' }]] },
    { id: 'mono', name: 'Gradient: graphite', fx: [['gradient', { angle: 180, c1: '#3a3a3f', c2: '#0e0e10' }]] }
  ];
  const active = (e, types) => (e.fx || []).filter((f) => f && f.on !== false && DL.FX[f.type] && (!types || types.includes(f.type)));
  DL.activeFx = active;
  const dsOf = (e) => e.ds || (e.dash ? 'dashed' : 'solid');

  function setDash(ctx, ds, w) {
    if (ds === 'dashed') ctx.setLineDash([w * 3, w * 2]);
    else if (ds === 'dotted') { ctx.setLineDash([0.001, w * 2]); ctx.lineCap = 'round'; }
    else ctx.setLineDash([]);
  }
  // The element's outline as a path, grown outward by g px (negative shrinks). cont: add to the current path.
  function shapePath(ctx, e, g, cont) {
    g = g || 0;
    if (!cont) ctx.beginPath();
    if (e.type === 'ellipse') {
      const cx = e.x + e.w / 2, cy = e.y + e.h / 2, rx = Math.max(0.1, Math.abs(e.w) / 2 + g), ry = Math.max(0.1, Math.abs(e.h) / 2 + g);
      ctx.moveTo(cx + rx, cy); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.closePath();
      return;
    }
    const w = Math.max(0.1, e.w + 2 * g), h = Math.max(0.1, e.h + 2 * g);
    const r0 = e.type === 'text' ? 0 : e.r || 0;
    const r = Math.max(0, Math.min(r0 > 0 ? r0 + g : 0, w / 2, h / 2));
    if (ctx.roundRect) ctx.roundRect(e.x - g, e.y - g, w, h, r); else ctx.rect(e.x - g, e.y - g, w, h);
  }
  DL.shapePath = shapePath;
  function gradient(ctx, e, g) {
    const b = DL.bbox(e), cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    let gr;
    if (g.kind === 'radial') gr = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(1, Math.hypot(b.w, b.h) / 2));
    else {
      const a = ((g.angle || 0) * Math.PI) / 180, dx = Math.sin(a), dy = -Math.cos(a);
      const L = Math.abs((b.w / 2) * dx) + Math.abs((b.h / 2) * dy) || 1;
      gr = ctx.createLinearGradient(cx - dx * L, cy - dy * L, cx + dx * L, cy + dy * L);
    }
    const op = g.op == null ? 1 : g.op;
    gr.addColorStop(0, rgba(g.c1, op)); gr.addColorStop(1, rgba(g.c2, op));
    return gr;
  }
  // A border: inside, centred on, or outside the edge; solid, dashed or dotted
  function strokeShape(ctx, e, w, color, ds, pos, g) {
    if (!(w > 0) || !color) return;
    ctx.save();
    ctx.strokeStyle = color; ctx.lineJoin = 'round';
    ctx.lineWidth = pos === 'inside' || pos === 'outside' ? w * 2 : w;
    setDash(ctx, ds, ds === 'dotted' ? ctx.lineWidth : w); // dots spaced by their real size
    if (pos === 'inside') { shapePath(ctx, e, g); ctx.clip(); }
    else if (pos === 'outside') { ctx.beginPath(); ctx.rect(-BIG, -BIG, BIG * 2, BIG * 2); shapePath(ctx, e, g, true); ctx.clip('evenodd'); }
    shapePath(ctx, e, g); ctx.stroke();
    ctx.restore();
  }
  /* Lines: dash style, caps, and arrowheads at either end */
  function head(ctx, kind, x, y, a, s, sw) {
    if (!kind || kind === 'none') return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.setLineDash([]); ctx.beginPath();
    if (kind === 'arrow') { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.moveTo(-s, -s * 0.55); ctx.lineTo(0, 0); ctx.lineTo(-s, s * 0.55); ctx.stroke(); }
    else if (kind === 'tri') { ctx.moveTo(0, 0); ctx.lineTo(-s, -s * 0.55); ctx.lineTo(-s, s * 0.55); ctx.closePath(); ctx.fill(); }
    else if (kind === 'dot') { ctx.arc(0, 0, Math.max(sw, s * 0.36), 0, Math.PI * 2); ctx.fill(); }
    else if (kind === 'bar') { ctx.moveTo(0, -s * 0.6); ctx.lineTo(0, s * 0.6); ctx.stroke(); }
    ctx.restore();
  }
  function drawLine(ctx, e, paint, grow) {
    const sw = (e.sw || 1) + (grow || 0) * 2;
    const x1 = e.x, y1 = e.y, x2 = e.x + e.w, y2 = e.y + e.h, L = Math.hypot(x2 - x1, y2 - y1);
    const s = (e.ah || Math.max(8, (e.sw || 1) * 3.5 + 4)) + (grow || 0) * 2;
    const ux = L ? (x2 - x1) / L : 1, uy = L ? (y2 - y1) / L : 0, ang = Math.atan2(uy, ux);
    const back = (k) => (k === 'tri' ? Math.min(s * 0.8, L / 2) : 0); // a filled head covers the end of the line
    ctx.strokeStyle = paint; ctx.fillStyle = paint; ctx.lineWidth = sw; ctx.lineJoin = 'round';
    ctx.lineCap = e.cap === 'butt' ? 'butt' : e.cap === 'square' ? 'square' : 'round';
    setDash(ctx, dsOf(e), e.sw || 1);
    ctx.beginPath();
    ctx.moveTo(x1 + ux * back(e.a1), y1 + uy * back(e.a1));
    ctx.lineTo(x2 - ux * back(e.a2), y2 - uy * back(e.a2));
    ctx.stroke();
    ctx.setLineDash([]);
    head(ctx, e.a1, x1, y1, ang + Math.PI, s, sw);
    head(ctx, e.a2, x2, y2, ang, s, sw);
  }
  const fillOp = (e) => (e.fillOp == null ? 1 : e.fillOp);
  // Solid shape of the element (for casting shadows): fill, border and text glyphs, grown by `grow`
  function silhouette(ctx, e, grow) {
    grow = grow || 0;
    if (e.type === 'line') return drawLine(ctx, e, '#000', grow);
    const solid = e.type === 'image' || !!e.fill || (e.type !== 'text' && active(e, ['gradient']).length);
    if (solid) { ctx.save(); if (e.type !== 'image') ctx.globalAlpha *= fillOp(e); ctx.fillStyle = '#000'; shapePath(ctx, e, grow); ctx.fill(); ctx.restore(); }
    if (e.stroke && e.sw > 0) strokeShape(ctx, e, e.sw + grow * 2, '#000', dsOf(e), e.sp || 'center', 0);
    if ((e.type === 'text' || e.type === 'button') && !solid) textOf(ctx, e, '#000', grow);
  }
  function textOf(ctx, e, paint, grow) {
    const lines = DL.textLines(e, ctx);
    if (e.type === 'button') { const lh = (e.fs || 16) * (e.lh || 1.2); drawTextBlock(ctx, e, lines, e.y + (e.h - lines.length * lh) / 2, paint, grow); }
    else drawTextBlock(ctx, e, lines, e.y, paint, grow);
  }
  function castShadow(ctx, e, f, scale) {
    const glow = f.type === 'glow';
    ctx.save();
    ctx.shadowColor = rgba(f.color, f.op);
    ctx.shadowBlur = Math.max(0, f.blur || 0) * scale;
    ctx.shadowOffsetX = ((glow ? 0 : f.x || 0) + BIG) * scale;
    ctx.shadowOffsetY = (glow ? 0 : f.y || 0) * scale;
    ctx.translate(-BIG, 0);
    silhouette(ctx, e, f.spread || 0);
    ctx.restore();
  }
  function innerShadow(ctx, e, f, scale) {
    const glow = f.type === 'iglow', x = glow ? 0 : f.x || 0, y = glow ? 0 : f.y || 0;
    const b = DL.bbox(e), pad = Math.abs(x) + Math.abs(y) + (f.blur || 0) * 2 + Math.abs(f.spread || 0) + 20;
    ctx.save();
    shapePath(ctx, e, 0); ctx.clip();
    ctx.shadowColor = rgba(f.color, f.op);
    ctx.shadowBlur = Math.max(0, f.blur || 0) * scale;
    ctx.shadowOffsetX = (x + BIG) * scale; ctx.shadowOffsetY = y * scale;
    ctx.translate(-BIG, 0);
    ctx.beginPath(); ctx.rect(b.x - pad, b.y - pad, b.w + pad * 2, b.h + pad * 2);
    shapePath(ctx, e, -(f.spread || 0), true);
    ctx.fillStyle = '#000'; ctx.fill('evenodd');
    ctx.restore();
  }
  // Frosted glass: blur what is already drawn behind the element, inside its shape
  function backdrop(ctx, e, f, scale) {
    ctx.save();
    shapePath(ctx, e, 0); ctx.clip();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    ctx.filter = 'blur(' + f.amt * scale + 'px)';
    ctx.drawImage(ctx.canvas, 0, 0);
    ctx.restore();
  }

  /* Refraction: what is already drawn behind the element is bent, as through a piece of glass. Pixels are pulled
   * in from beyond the edge, most strongly at the edge and fading over the bevel width (edge); lens magnifies the
   * middle; disp splits red and blue a little (a colour fringe); light draws a lit rim. Works in device pixels, so
   * the editor at any zoom and the exported PNG bend the same way. */
  function refract(ctx, e, f, scale) { // (no Math.hypot in the pixel loop: it is many times slower than sqrt)
    const m = ctx.getTransform(), cw = ctx.canvas.width, chh = ctx.canvas.height;
    const b = DL.bbox(e), amt = Math.max(0, f.amt || 0), disp = Math.max(0, f.disp || 0);
    const pad = amt + disp + 2;
    const X0 = Math.max(0, Math.floor(m.a * (b.x - pad) + m.e)), Y0 = Math.max(0, Math.floor(m.d * (b.y - pad) + m.f));
    const X1 = Math.min(cw, Math.ceil(m.a * (b.x + b.w + pad) + m.e)), Y1 = Math.min(chh, Math.ceil(m.d * (b.y + b.h + pad) + m.f));
    const W = X1 - X0, H = Y1 - Y0;
    if (W < 2 || H < 2) return;
    const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H;
    const tc = tmp.getContext('2d', { willReadFrequently: true });
    tc.drawImage(ctx.canvas, X0, Y0, W, H, 0, 0, W, H);
    const sd = tc.getImageData(0, 0, W, H).data, out = tc.createImageData(W, H);
    const s32 = new Uint32Array(sd.buffer), o32 = new Uint32Array(out.data.buffer);
    o32.set(s32);
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2, hw = b.w / 2, hh = b.h / 2, ell = e.type === 'ellipse';
    const r = ell ? 0 : Math.min(e.type === 'text' ? 0 : e.r || 0, hw, hh);
    const edge = Math.max(1, f.edge || 24), lens = Math.min(0.9, (f.lens || 0) / 200), mn = Math.min(hw, hh);
    const WM = W - 1.001, HM = H - 1.001;
    // one bilinear sample of channel c at (px, py)
    const ch = (px, py, c) => {
      px = px < 0 ? 0 : px > WM ? WM : px; py = py < 0 ? 0 : py > HM ? HM : py;
      const x0 = px | 0, y0 = py | 0, fx = px - x0, fy = py - y0, i = (y0 * W + x0) * 4 + c, j = i + W * 4;
      return (sd[i] + (sd[i + 4] - sd[i]) * fx) * (1 - fy) + (sd[j] + (sd[j + 4] - sd[j]) * fx) * fy;
    };
    const dx0 = Math.max(0, Math.floor(m.a * b.x + m.e) - X0), dx1 = Math.min(W, Math.ceil(m.a * (b.x + b.w) + m.e) - X0);
    const dy0 = Math.max(0, Math.floor(m.d * b.y + m.f) - Y0), dy1 = Math.min(H, Math.ceil(m.d * (b.y + b.h) + m.f) - Y0);
    const step = DL.draft ? 2 : 1; // the editor computes every other pixel while something is being dragged
    for (let y = dy0; y < dy1; y += step) {
      const qy = (y + Y0 + 0.5 - m.f) / m.d - cy;
      for (let x = dx0; x < dx1; x += step) {
        const qx = (x + X0 + 0.5 - m.e) / m.a - cx;
        let dist = 0, nx = 0, ny = 0;
        if (ell) {
          const ex = qx / hw, ey = qy / hh; dist = (Math.sqrt(ex * ex + ey * ey) - 1) * mn;
          const gx = qx / (hw * hw), gy = qy / (hh * hh), gl = Math.sqrt(gx * gx + gy * gy) || 1; nx = gx / gl; ny = gy / gl;
        } else { // rounded-box distance and outward normal
          const ax = (qx < 0 ? -qx : qx) - (hw - r), ay = (qy < 0 ? -qy : qy) - (hh - r);
          const mx = ax > 0 ? ax : 0, my = ay > 0 ? ay : 0, ol = Math.sqrt(mx * mx + my * my);
          dist = ol + Math.min(ax > ay ? ax : ay, 0) - r;
          if (ol > 0) { nx = qx < 0 ? -mx / ol : mx / ol; ny = qy < 0 ? -my / ol : my / ol; } else if (ax > ay) nx = qx < 0 ? -1 : 1; else ny = qy < 0 ? -1 : 1;
        }
        if (dist > 1) continue;
        const t = 1 - (dist < 0 ? -dist : 0) / edge, tt = t > 0 ? t : 0, bend = amt * tt * tt;
        const bx = (cx + qx * (1 - lens)) * m.a + m.e - X0 - 0.5, by = (cy + qy * (1 - lens)) * m.d + m.f - Y0 - 0.5;
        const ux = nx * m.a, uy = ny * m.d, k = disp * tt;
        const R = ch(bx + ux * (bend + k), by + uy * (bend + k), 0);
        const G = ch(bx + ux * bend, by + uy * bend, 1);
        const B = ch(bx + ux * (bend - k), by + uy * (bend - k), 2);
        const px = (255 << 24) | ((B + 0.5) << 16) | ((G + 0.5) << 8) | (R + 0.5); // opaque: the page under glass is opaque
        const o = y * W + x;
        o32[o] = px;
        if (step === 2) { if (x + 1 < dx1) o32[o + 1] = px; if (y + 1 < dy1) { o32[o + W] = px; if (x + 1 < dx1) o32[o + W + 1] = px; } }
      }
    }
    tc.putImageData(out, 0, 0);
    ctx.save();
    shapePath(ctx, e, 0); ctx.clip();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
    ctx.drawImage(tmp, X0, Y0);
    ctx.restore();
  }
  // The lit rim of a refracting element: bright on the top-left edge, fainter bottom-right
  function rim(ctx, e, f) {
    const b = DL.bbox(e), a = Math.max(0, Math.min(1, f.light || 0));
    if (!a) return;
    ctx.save();
    shapePath(ctx, e, 0); ctx.clip();
    const g = ctx.createLinearGradient(b.x, b.y, b.x + b.w, b.y + b.h);
    g.addColorStop(0, 'rgba(255,255,255,' + a + ')'); g.addColorStop(0.4, 'rgba(255,255,255,0)');
    g.addColorStop(0.6, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,' + a * 0.55 + ')');
    ctx.strokeStyle = g; ctx.lineWidth = Math.max(2, Math.min(6, (f.edge || 24) / 6)) * 2;
    shapePath(ctx, e, 0); ctx.stroke();
    ctx.restore();
  }

  DL.drawEl = function (ctx, e, scale, onload) {
    if (e.hidden) return;
    scale = scale || 1;
    ctx.save();
    ctx.globalAlpha = e.op == null ? 1 : e.op;
    const lb = active(e, ['lblur'])[0];
    if (lb && lb.amt > 0) ctx.filter = 'blur(' + lb.amt * scale + 'px)';
    active(e, ['drop', 'glow']).forEach((f) => castShadow(ctx, e, f, scale));
    const g = active(e, ['gradient'])[0];
    if (e.type === 'line') {
      drawLine(ctx, e, g ? gradient(ctx, e, g) : e.stroke || '#111111', 0);
      ctx.restore();
      return;
    }
    const rf = e.type === 'image' ? null : active(e, ['refract'])[0];
    if (rf) refract(ctx, e, rf, scale);
    const bb = active(e, ['bblur'])[0];
    if (bb && bb.amt > 0) backdrop(ctx, e, bb, scale);
    if (e.type === 'image') drawImage(ctx, e, onload);
    else if (e.fill || (g && e.type !== 'text')) {
      ctx.save(); ctx.globalAlpha *= fillOp(e);
      shapePath(ctx, e, 0); ctx.fillStyle = g ? gradient(ctx, e, g) : e.fill; ctx.fill();
      ctx.restore();
    }
    if (rf) rim(ctx, e, rf);
    if (e.type !== 'text' || e.fill) active(e, ['inner', 'iglow']).forEach((f) => innerShadow(ctx, e, f, scale));
    if (e.stroke && e.sw > 0) strokeShape(ctx, e, e.sw, e.stroke, dsOf(e), e.sp || 'center', 0);
    active(e, ['outline']).forEach((f) => {
      ctx.save(); ctx.globalAlpha *= f.op == null ? 1 : f.op;
      strokeShape(ctx, e, f.w || 1, f.color, f.style, 'center', (f.gap || 0) + (f.w || 1) / 2);
      ctx.restore();
    });
    if (e.type === 'text' || e.type === 'button') textOf(ctx, e, e.type === 'text' && !e.fill && g ? gradient(ctx, e, g) : e.color, 0);
    ctx.restore();
  };

  // Numbered markers for the elements that carry a note (the "annotated" export, and the editor).
  DL.noted = function (page) { return page.els.filter((e) => !e.hidden && String(e.note || '').trim()); };
  DL.bbox = function (e) {
    const x = Math.min(e.x, e.x + e.w), y = Math.min(e.y, e.y + e.h);
    return { x, y, w: Math.abs(e.w), h: Math.abs(e.h) };
  };
  DL.drawMarkers = function (ctx, page, scale, color) {
    DL.noted(page).forEach((e, i) => {
      const b = DL.bbox(e);
      const R = Math.max(11, Math.min(18, 14 / scale));
      const cx = Math.max(R, Math.min(page.width - R, b.x)), cy = Math.max(R, b.y);
      ctx.save();
      ctx.strokeStyle = color; ctx.lineWidth = 2 / scale; ctx.setLineDash([6 / scale, 4 / scale]);
      ctx.strokeRect(b.x, b.y, Math.max(b.w, 1), Math.max(b.h, 1));
      ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.font = '700 ' + Math.round(R * 1.1) + 'px Arial, sans-serif';
      ctx.letterSpacing = '0px'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(i + 1), cx, cy + 0.5);
      ctx.restore();
    });
  };

  /* The whole page, in page coordinates (ctx already scaled by the caller). */
  DL.drawPage = function (ctx, page, opts) {
    opts = opts || {};
    const scale = opts.scale || 1;
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, page.width, page.height); ctx.clip();
    ctx.fillStyle = page.bg || '#ffffff';
    ctx.fillRect(0, 0, page.width, page.height);
    page.els.forEach((e) => { if (!opts.skip || !opts.skip[e.id]) DL.drawEl(ctx, e, scale, opts.onload); });
    if (opts.markers) DL.drawMarkers(ctx, page, scale, opts.markerColor || '#e5006a');
    ctx.restore();
  };

  /* A page as a PNG blob, at its full height. Very tall pages are drawn smaller to stay under Chrome's canvas limits. */
  DL.pageScale = function (page, want) {
    const maxSide = 32000, maxArea = 180e6;
    let s = want || 1;
    s = Math.min(s, maxSide / page.width, maxSide / page.height, Math.sqrt(maxArea / (page.width * page.height)));
    return s;
  };
  DL.pageCanvas = async function (page, opts) {
    opts = opts || {};
    await DL.imagesReady(page);
    const s = DL.pageScale(page, opts.scale || 1);
    const c = document.createElement('canvas');
    c.width = Math.round(page.width * s);
    c.height = Math.round(page.height * s);
    const ctx = c.getContext('2d');
    ctx.scale(s, s);
    DL.drawPage(ctx, page, { scale: s, markers: opts.markers });
    return c;
  };
  DL.pagePNG = async function (page, opts) {
    const c = await DL.pageCanvas(page, opts);
    return new Promise((res) => c.toBlob(res, 'image/png'));
  };

  /* Zip (stored, no compression: PNGs are already compressed) */
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(u8) { let c = 0xffffffff; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
  DL.crc32 = crc32;
  // files: [{ name, data: Uint8Array | string }] → Blob
  DL.zip = function (files) {
    const enc = new TextEncoder();
    const now = new Date();
    const dtime = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
    const ddate = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
    const parts = [], central = [];
    let offset = 0;
    files.forEach((f) => {
      const name = enc.encode(f.name);
      const data = typeof f.data === 'string' ? enc.encode(f.data) : f.data;
      const crc = crc32(data);
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
      h.setUint16(10, dtime, true); h.setUint16(12, ddate, true); h.setUint32(14, crc, true);
      h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, name.length, true); h.setUint16(28, 0, true);
      parts.push(new Uint8Array(h.buffer), name, data);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true);
      c.setUint16(12, dtime, true); c.setUint16(14, ddate, true); c.setUint32(16, crc, true);
      c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, name.length, true);
      c.setUint16(30, 0, true); c.setUint16(32, 0, true); c.setUint16(34, 0, true); c.setUint16(36, 0, true); c.setUint32(38, 0, true);
      c.setUint32(42, offset, true);
      central.push(new Uint8Array(c.buffer), name);
      offset += 30 + name.length + data.length;
    });
    const csize = central.reduce((t, a) => t + a.length, 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
    end.setUint32(12, csize, true); end.setUint32(16, offset, true);
    return new Blob(parts.concat(central, [new Uint8Array(end.buffer)]), { type: 'application/zip' });
  };
})();
