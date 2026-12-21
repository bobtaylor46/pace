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

  function drawTextBlock(ctx, e, lines, top) {
    setText(ctx, e);
    ctx.fillStyle = e.color || '#111111';
    ctx.textBaseline = 'middle';
    const lh = (e.fs || 16) * (e.lh || 1.3);
    const pad = e.type === 'button' ? 12 : 0;
    const align = e.align || 'left';
    ctx.textAlign = align;
    const x = align === 'center' ? e.x + e.w / 2 : align === 'right' ? e.x + e.w - pad : e.x + pad;
    lines.forEach((ln, i) => {
      const y = top + i * lh + lh / 2;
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

  function shadowOn(ctx, e, scale) {
    if (!e.shadow) return;
    ctx.shadowColor = 'rgba(0,0,0,' + Math.min(0.5, 0.08 + e.shadow / 120) + ')';
    ctx.shadowBlur = e.shadow * scale;
    ctx.shadowOffsetY = (e.shadow / 3) * scale;
  }

  DL.drawEl = function (ctx, e, scale, onload) {
    if (e.hidden) return;
    ctx.save();
    ctx.globalAlpha = e.op == null ? 1 : e.op;
    const stroke = e.stroke && e.sw > 0;
    if (e.type === 'box' || e.type === 'button') {
      roundRect(ctx, e.x, e.y, e.w, e.h, e.r);
      if (e.fill) { ctx.save(); shadowOn(ctx, e, scale); ctx.fillStyle = e.fill; ctx.fill(); ctx.restore(); }
      if (stroke) { ctx.lineWidth = e.sw; ctx.strokeStyle = e.stroke; if (e.dash) ctx.setLineDash([e.sw * 3, e.sw * 2]); ctx.stroke(); }
      if (e.type === 'button') {
        const lines = DL.textLines(e, ctx);
        const lh = (e.fs || 16) * (e.lh || 1.2);
        drawTextBlock(ctx, e, lines, e.y + (e.h - lines.length * lh) / 2);
      }
    } else if (e.type === 'ellipse') {
      ctx.beginPath();
      ctx.ellipse(e.x + e.w / 2, e.y + e.h / 2, Math.abs(e.w / 2), Math.abs(e.h / 2), 0, 0, Math.PI * 2);
      if (e.fill) { ctx.save(); shadowOn(ctx, e, scale); ctx.fillStyle = e.fill; ctx.fill(); ctx.restore(); }
      if (stroke) { ctx.lineWidth = e.sw; ctx.strokeStyle = e.stroke; if (e.dash) ctx.setLineDash([e.sw * 3, e.sw * 2]); ctx.stroke(); }
    } else if (e.type === 'line') {
      ctx.beginPath();
      ctx.moveTo(e.x, e.y);
      ctx.lineTo(e.x + e.w, e.y + e.h);
      ctx.lineWidth = e.sw || 1;
      ctx.lineCap = 'round';
      ctx.strokeStyle = e.stroke || '#111111';
      if (e.dash) ctx.setLineDash([(e.sw || 1) * 3, (e.sw || 1) * 2.5]);
      ctx.stroke();
    } else if (e.type === 'text') {
      if (e.fill) { ctx.fillStyle = e.fill; ctx.fillRect(e.x, e.y, e.w, e.h); }
      drawTextBlock(ctx, e, DL.textLines(e, ctx), e.y);
    } else if (e.type === 'image') {
      ctx.save(); shadowOn(ctx, e, scale);
      if (e.shadow) { roundRect(ctx, e.x, e.y, e.w, e.h, e.r); ctx.fillStyle = '#ffffff'; ctx.fill(); }
      ctx.restore();
      drawImage(ctx, e, onload);
      if (stroke) { roundRect(ctx, e.x, e.y, e.w, e.h, e.r); ctx.lineWidth = e.sw; ctx.strokeStyle = e.stroke; ctx.stroke(); }
    }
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
