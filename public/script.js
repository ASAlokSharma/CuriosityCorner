(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TOPICS = window.TOPICS || [];
  var CATS = window.CATEGORIES || [];
  var catLabel = function (id) { var c = CATS.filter(function (x) { return x.id === id; })[0]; return c ? c.label : id; };

  // Same rules as the server (lib/contact.js)
  var NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M}\s.'-]*$/u;
  var EMAIL_RE = /^[^\s@<>()]+@[^\s@<>()]+\.[^\s@<>()]{2,}$/;
  var SAVE_KEY = 'cc:savedTopics';

  function status(el, msg, type) {
    if (!el) return;
    el.textContent = msg || '';
    el.className = 'form-status' + (type ? ' ' + type : '');
  }

  function post(url, data) {
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      .then(function (res) { return res.json().catch(function () { return {}; }).then(function (json) { return { ok: res.ok && json.ok, json: json }; }); });
  }

  function loadSaved() {
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }
  function saveSaved(arr) {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(arr)); } catch (e) {}
  }
  function isSaved(id) { return loadSaved().indexOf(id) !== -1; }
  function toggleSaved(id) {
    var arr = loadSaved();
    var i = arr.indexOf(id);
    if (i === -1) arr.push(id); else arr.splice(i, 1);
    saveSaved(arr);
    return arr.indexOf(id) !== -1;
  }

  /* ---------- Shared UI ---------- */
  function initMenu() {
    var btn = $('#menuToggle');
    var nav = $('#siteNav');
    var header = $('.site-header');
    if (!btn || !nav || !header) return;
    function setOpen(open) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      header.classList.toggle('nav-open', open);
    }
    btn.addEventListener('click', function () { setOpen(btn.getAttribute('aria-expanded') !== 'true'); });
    nav.addEventListener('click', function (e) {
      var link = e.target.closest('a');
      if (link) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setOpen(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 760) setOpen(false);
    });
  }

  function initCardGlow(root) {
    if (reduceMotion) return;
    var finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!finePointer) return;
    root.addEventListener('pointermove', function (e) {
      var card = e.target.closest('.card');
      if (!card || !root.contains(card)) return;
      var rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', ((e.clientX - rect.left) / rect.width * 100).toFixed(2) + '%');
      card.style.setProperty('--my', ((e.clientY - rect.top) / rect.height * 100).toFixed(2) + '%');
    });
    root.addEventListener('pointerleave', function (e) {
      var card = e.target.closest('.card');
      if (card) { card.style.removeProperty('--mx'); card.style.removeProperty('--my'); }
    }, true);
  }

  function popConfetti(anchor) {
    if (reduceMotion) return;
    var holder = document.createElement('div');
    holder.className = 'confetti-pop';
    holder.setAttribute('aria-hidden', 'true');
    var colors = ['#ffd36a', '#7fd8ff', '#ffb3d9', '#9ef0c8', '#c7b8ff', '#fff3a6'];
    var rect = anchor && anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0 };
    var originX = Math.max(40, Math.min(window.innerWidth - 40, rect.left + (rect.width / 2)));
    var originY = Math.max(40, Math.min(window.innerHeight - 40, rect.top));
    var count = 26;
    for (var i = 0; i < count; i++) {
      var p = document.createElement('span');
      p.className = 'confetti-piece';
      var spread = (Math.random() - 0.5) * 220;
      var startY = originY - 20 + (Math.random() * 30);
      p.style.left = (originX + spread) + 'px';
      p.style.top = startY + 'px';
      p.style.background = colors[i % colors.length];
      p.style.setProperty('--rot', (Math.random() * 720 - 360).toFixed(0) + 'deg');
      p.style.animationDelay = (Math.random() * 0.15).toFixed(2) + 's';
      p.style.width = (8 + Math.random() * 8).toFixed(0) + 'px';
      p.style.height = (10 + Math.random() * 10).toFixed(0) + 'px';
      holder.appendChild(p);
    }
    document.body.appendChild(holder);
    setTimeout(function () { if (holder.parentNode) holder.parentNode.removeChild(holder); }, 2000);
  }

  function sparkleBurst(el) {
    if (reduceMotion || !el) return;
    var rect = el.getBoundingClientRect();
    var host = document.createElement('div');
    host.className = 'sparkle-burst';
    host.style.position = 'fixed';
    host.style.left = rect.left + 'px';
    host.style.top = rect.top + 'px';
    host.style.width = rect.width + 'px';
    host.style.height = rect.height + 'px';
    host.style.pointerEvents = 'none';
    host.style.zIndex = '80';
    var points = [[20,20], [80,18], [50,50], [18,75], [82,72], [50,10]];
    for (var i = 0; i < points.length; i++) {
      var s = document.createElement('span');
      s.className = 'sparkle';
      s.style.left = points[i][0] + '%';
      s.style.top = points[i][1] + '%';
      var angle = (Math.PI * 2 / points.length) * i;
      var dist = 18 + Math.random() * 26;
      s.style.setProperty('--sx', Math.cos(angle) * dist + 'px');
      s.style.setProperty('--sy', Math.sin(angle) * dist - 10 + 'px');
      s.style.animationDelay = (i * 0.03) + 's';
      host.appendChild(s);
    }
    document.body.appendChild(host);
    setTimeout(function () { if (host.parentNode) host.parentNode.removeChild(host); }, 900);
  }

  /* ---------- Share as a branded card image (WhatsApp) ---------- */
  var CAT_COLORS = { science: '#3d8bff', technology: '#ffc233', nature: '#35d6a0', space: '#9b86ff' };
  var logoPromise = null;
  function loadLogo() {
    if (!logoPromise) {
      logoPromise = new Promise(function (resolve) {
        var img = new Image();
        img.onload = function () { resolve(img); };
        img.onerror = function () { resolve(null); };
        img.src = 'WebsiteLogo.png';
      });
    }
    return logoPromise;
  }
  function loadFonts() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all([
      document.fonts.load("800 60px 'Bricolage Grotesque'"),
      document.fonts.load("700 30px 'Figtree'"),
      document.fonts.load("500 30px 'Figtree'")
    ]).catch(function () {});
  }
  function rrect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function wrapLines(ctx, text, maxW) {
    var words = String(text).split(/\s+/), lines = [], line = '';
    words.forEach(function (w) {
      var test = line ? line + ' ' + w : w;
      if (line && ctx.measureText(test).width > maxW) { lines.push(line); line = w; } else line = test;
    });
    if (line) lines.push(line);
    return lines;
  }

  // One layout routine used twice: draw=false measures the height, draw=true paints.
  function paintShareCard(ctx, t, logo, W, H, draw) {
    var INK = '#12143a', DEEP = '#0b0d2a', PAPER = '#f3f5ff', c = CAT_COLORS[t.category] || '#3d8bff';
    var DISP = "'Bricolage Grotesque', 'Trebuchet MS', sans-serif", BODY = "'Figtree', system-ui, sans-serif";
    var M = 64, CX = M + 20, CW = W - (M + 20) * 2, y;

    if (draw) {
      ctx.fillStyle = INK; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(166,171,214,0.16)';
      for (var gx = 14; gx < W; gx += 28) for (var gy = 14; gy < H; gy += 28) { ctx.beginPath(); ctx.arc(gx, gy, 1.3, 0, 7); ctx.fill(); }
    }

    // Header: logo
    var logoH = 110, logoW = logo ? logoH * logo.width / logo.height : 0;
    if (draw && logo) ctx.drawImage(logo, M, 44, logoW, logoH);
    y = 44 + logoH + 36;

    // Content card (measure first, then paint box, then content)
    var cardTop = y, pad = 48, inner = CW - 0;
    var cy = cardTop + pad;
    var ops = [];
    function text(str, font, color, lh, maxW, x) {
      ctx.font = font;
      var lines = wrapLines(ctx, str, maxW);
      lines.forEach(function (ln, i) { ops.push({ t: 'text', s: ln, f: font, c: color, x: x, y: cy + i * lh + lh * 0.78 }); });
      cy += lines.length * lh;
    }
    // tag pill
    ctx.font = "700 28px " + BODY;
    var tagLabel = catLabel(t.category), tagW = ctx.measureText(tagLabel).width + 44;
    ops.push({ t: 'tag', x: CX + pad, y: cy, w: tagW, h: 48, s: tagLabel });
    cy += 48 + 26;
    text(t.title, "800 58px " + DISP, DEEP, 64, inner - pad * 2, CX + pad);
    cy += 22;

    function section(title, body, isFact) {
      ops.push({ t: 'rule', y: cy, x: CX + pad, w: inner - pad * 2 });
      cy += 24;
      ops.push({ t: 'dot', x: CX + pad, y: cy + 6 });
      ctx.font = "800 32px " + DISP;
      ops.push({ t: 'text', s: title, f: "800 32px " + DISP, c: DEEP, x: CX + pad + 34, y: cy + 28 });
      cy += 48;
      body();
      cy += 18;
    }
    var colW = inner - pad * 2;
    section('Simple answer', function () { text(t.answer, "500 33px " + BODY, '#23265a', 48, colW, CX + pad); });
    section('Think of it like this', function () { text(t.analogy, "500 33px " + BODY, '#23265a', 48, colW, CX + pad); });
    section('How it works', function () {
      (t.steps || []).forEach(function (st, i) {
        ops.push({ t: 'num', n: i + 1, x: CX + pad, y: cy + 6 });
        var before = cy;
        text(st, "500 31px " + BODY, '#23265a', 46, colW - 58, CX + pad + 58);
        cy = Math.max(cy, before + 50) + 10;
      });
    });
    // fun fact box
    cy += 6;
    ctx.font = "500 31px " + BODY;
    var factLines = wrapLines(ctx, t.fact, colW - 56).length;
    var boxH = 28 + 44 + factLines * 46 + 28;
    ops.push({ t: 'fact', x: CX + pad, y: cy, w: colW, h: boxH });
    cy += 28;
    ops.push({ t: 'text', s: 'Fun fact', f: "800 32px " + DISP, c: '#ffc233', x: CX + pad + 28, y: cy + 28 });
    cy += 44;
    text(t.fact, "500 31px " + BODY, PAPER, 46, colW - 56, CX + pad + 28);
    cy += 28;

    var cardBottom = cy + pad;
    var footerY = cardBottom + 30 + 12;
    var total = footerY + 150;
    if (!draw) return total;

    // card shadow + body
    ctx.fillStyle = c; rrect(ctx, CX + 14, cardTop + 14, inner, cardBottom - cardTop, 36); ctx.fill();
    ctx.fillStyle = DEEP; rrect(ctx, CX - 4, cardTop - 4, inner + 8, cardBottom - cardTop + 8, 38); ctx.fill();
    ctx.fillStyle = PAPER; rrect(ctx, CX, cardTop, inner, cardBottom - cardTop, 34); ctx.fill();

    ops.forEach(function (o) {
      if (o.t === 'text') { ctx.font = o.f; ctx.fillStyle = o.c; ctx.textBaseline = 'alphabetic'; ctx.fillText(o.s, o.x, o.y); }
      else if (o.t === 'tag') {
        ctx.fillStyle = DEEP; rrect(ctx, o.x - 3, o.y - 3, o.w + 6, o.h + 6, 30); ctx.fill();
        ctx.fillStyle = c; rrect(ctx, o.x, o.y, o.w, o.h, 27); ctx.fill();
        ctx.font = "700 28px " + BODY; ctx.fillStyle = DEEP; ctx.fillText(o.s, o.x + 22, o.y + 34);
      } else if (o.t === 'rule') {
        ctx.strokeStyle = '#b9bfe6'; ctx.lineWidth = 3; ctx.setLineDash([10, 9]);
        ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(o.x + o.w, o.y); ctx.stroke(); ctx.setLineDash([]);
      } else if (o.t === 'dot') {
        ctx.fillStyle = DEEP; rrect(ctx, o.x, o.y, 22, 22, 7); ctx.fill();
        ctx.fillStyle = c; rrect(ctx, o.x + 3, o.y + 3, 16, 16, 5); ctx.fill();
      } else if (o.t === 'num') {
        ctx.fillStyle = DEEP; ctx.beginPath(); ctx.arc(o.x + 21, o.y + 21, 22, 0, 7); ctx.fill();
        ctx.fillStyle = c; ctx.beginPath(); ctx.arc(o.x + 21, o.y + 21, 19, 0, 7); ctx.fill();
        ctx.fillStyle = DEEP; ctx.font = "800 26px " + DISP; ctx.textAlign = 'center'; ctx.fillText(String(o.n), o.x + 21, o.y + 31); ctx.textAlign = 'left';
      } else if (o.t === 'fact') {
        ctx.fillStyle = DEEP; rrect(ctx, o.x, o.y, o.w, o.h, 22); ctx.fill();
      }
    });

    // footer branding
    var host = location.host || 'curiosity corner';
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#ffc233'; ctx.font = "800 40px " + DISP;
    ctx.fillText('Want to know more? Ask us why!', W / 2, footerY + 40);
    ctx.fillStyle = '#e9ebff'; ctx.font = "700 34px " + BODY;
    ctx.fillText(host, W / 2, footerY + 94);
    ctx.fillStyle = '#a6abd6'; ctx.font = "500 26px " + BODY;
    ctx.fillText('Complex things, simply explained', W / 2, footerY + 134);
    ctx.textAlign = 'left';
    return total;
  }

  function renderShareCard(t) {
    return Promise.all([loadLogo(), loadFonts()]).then(function (r) {
      var logo = r[0], W = 1080;
      var m = document.createElement('canvas').getContext('2d');
      var H = paintShareCard(m, t, logo, W, 0, false);
      var canvas = document.createElement('canvas');
      canvas.width = W; canvas.height = H;
      paintShareCard(canvas.getContext('2d'), t, logo, W, H, true);
      return new Promise(function (resolve, reject) {
        canvas.toBlob(function (b) { b ? resolve(b) : reject(new Error('toBlob failed')); }, 'image/png');
      });
    });
  }

  function toast(msg) {
    var el = $('#ccToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'ccToast'; el.className = 'cc-toast'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.remove('show'); }, 4200);
  }

  function downloadBlob(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }

  function shareTopic(id, btn) {
    var t = TOPICS.filter(function (x) { return x.id === id; })[0];
    if (!t || btn.disabled) return;
    var label = $('.wa-label', btn), original = label.textContent;
    btn.disabled = true; label.textContent = 'Making your card...';
    var link = location.origin + '/#topic-' + t.id;
    var text = t.title + '\n\n' + t.answer + '\n\nRead the full explanation: ' + link;
    var fileName = 'curiosity-corner-' + t.id + '.png';

    renderShareCard(t).then(function (blob) {
      var file = typeof File === 'function' ? new File([blob], fileName, { type: 'image/png' }) : null;
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        // Phones: opens the native share sheet with the image attached; pick WhatsApp.
        return navigator.share({ files: [file], title: t.title, text: text }).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          throw err;
        });
      }
      // Desktop fallback: save the image, then open WhatsApp with the text ready.
      downloadBlob(blob, fileName);
      window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
      toast('Card image saved. Attach it in WhatsApp to send it with the message.');
    }).catch(function () {
      toast('Could not make the card. Please try again.');
    }).then(function () {
      btn.disabled = false; label.textContent = original;
    });
  }

  /* ---------- Topic cards ---------- */
  function cardHTML(t, options) {
    options = options || {};
    var id = 'topic-' + t.id;
    var saved = isSaved(t.id);
    var showSave = !options.hideSave;
    return '<article class="card" data-cat="' + t.category + '" data-topic-id="' + esc(t.id) + '" id="' + id + '">' +
      (showSave ? '<button type="button" class="save-btn" data-save-id="' + esc(t.id) + '" aria-pressed="' + (saved ? 'true' : 'false') + '" aria-label="' + (saved ? 'Remove from saved topics' : 'Save this topic for later') + '">' +
        '<span class="heart" aria-hidden="true">' + (saved ? '♥' : '♡') + '</span>' +
        '<span class="save-label">' + (saved ? 'Saved' : 'Save') + '</span>' +
      '</button>' : '') +
      '<button type="button" class="card-head" aria-expanded="false" aria-controls="' + id + '-body">' +
        '<div class="card-top">' +
          '<span class="tag">' + esc(catLabel(t.category)) + '</span>' +
        '</div>' +
        '<h3>' + esc(t.title) + '</h3>' +
        '<p class="card-preview">' + esc(t.answer) + '</p>' +
        '<span class="card-toggle"><span class="plus" aria-hidden="true">+</span><span class="card-toggle-label">Show the full answer</span></span>' +
      '</button>' +
      '<div class="card-body" id="' + id + '-body"><div inert><div class="card-body-inner">' +
        '<div class="part"><h4><i></i>Simple answer</h4><p>' + esc(t.answer) + '</p></div>' +
        '<div class="part"><h4><i></i>Think of it like this</h4><p>' + esc(t.analogy) + '</p></div>' +
        '<div class="part"><h4><i></i>How it works</h4><ol>' + t.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol></div>' +
        '<div class="part fact"><h4><i></i>Fun fact</h4><p>' + esc(t.fact) + '</p></div>' +
        '<div class="card-share"><a href="#' + id + '">Link to this answer</a>' +
          '<button type="button" class="wa-btn" data-share-id="' + esc(t.id) + '"><svg viewBox="0 0 32 32" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M16.04 3C9.4 3 4 8.4 4 15.04c0 2.12.55 4.2 1.6 6.03L4 28l7.1-1.86a12.03 12.03 0 0 0 4.94 1.06C22.68 27.2 28 21.8 28 15.16 28 8.5 22.7 3 16.04 3Zm0 21.9c-1.7 0-3.36-.46-4.8-1.32l-.34-.2-4.2 1.1 1.12-4.1-.22-.36a9.8 9.8 0 0 1-1.5-5.2c0-5.4 4.4-9.8 9.9-9.8 5.4 0 9.8 4.4 9.8 9.8 0 5.5-4.5 10.08-9.76 10.08Zm5.4-7.3c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.8-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.38-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.8.38-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.5.7.3 1.26.48 1.7.62.72.23 1.37.2 1.88.12.57-.09 1.75-.72 2-1.4.25-.7.25-1.3.17-1.4-.07-.13-.27-.2-.57-.35Z"/></svg><span class="wa-label">Share on WhatsApp</span></button></div>' +
      '</div></div></div>' +
    '</article>';
  }

  function setOpen(card, open) {
    card.classList.toggle('open', open);
    var head = $('.card-head', card);
    head.setAttribute('aria-expanded', open ? 'true' : 'false');
    $('.card-toggle-label', card).textContent = open ? 'Hide the answer' : 'Show the full answer';
    var inner = $('.card-body > div', card);
    if (open) inner.removeAttribute('inert'); else inner.setAttribute('inert', '');
  }

  function syncSaveButton(btn, saved) {
    if (!btn) return;
    btn.setAttribute('aria-pressed', saved ? 'true' : 'false');
    btn.setAttribute('aria-label', saved ? 'Remove from saved topics' : 'Save this topic for later');
    var heart = $('.heart', btn);
    var label = $('.save-label', btn);
    if (heart) heart.textContent = saved ? '♥' : '♡';
    if (label) label.textContent = saved ? 'Saved' : 'Save';
  }

  function wireCards(root, onSaveChange) {
    initCardGlow(root);
    root.addEventListener('click', function (e) {
      var saveBtn = e.target.closest('.save-btn');
      if (saveBtn && root.contains(saveBtn)) {
        e.preventDefault();
        e.stopPropagation(); // guard: toggling save must not open the card
        var id = saveBtn.getAttribute('data-save-id');
        var nowSaved = toggleSaved(id);
        syncSaveButton(saveBtn, nowSaved);
        if (onSaveChange) onSaveChange(id, nowSaved);
        return;
      }
      var shareBtn = e.target.closest('.wa-btn');
      if (shareBtn && root.contains(shareBtn)) {
        e.preventDefault();
        e.stopPropagation();
        shareTopic(shareBtn.getAttribute('data-share-id'), shareBtn);
        return;
      }
      var head = e.target.closest('.card-head');
      if (!head) return;
      if (e.target.closest('.save-btn')) return;
      var card = head.closest('.card');
      if (card) setOpen(card, !card.classList.contains('open'));
    });
  }

  function openTopic(id) {
    var card = document.getElementById('topic-' + id);
    if (!card) return;
    setOpen(card, true);
    card.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    card.classList.remove('is-target');
    void card.offsetWidth;
    card.classList.add('is-target');
  }

  /* ---------- Home ---------- */
  function initHome() {
    var grid = $('#grid'), filters = $('#filters'), search = $('#searchBox'), count = $('#resultCount');
    if (!grid) return;
    var state = { cat: 'all', q: '', savedOnly: false };

    grid.innerHTML = TOPICS.map(function (t) { return cardHTML(t); }).join('') +
      '<div class="empty" id="empty" hidden><h3></h3><p id="emptyMsg">Tell us what you are wondering and we will add it.</p><a class="btn" id="emptyCta" href="contact.html">Ask this question</a></div>';

    function updateSaveCount() {
      var badge = $('#savedCount');
      if (badge) badge.textContent = String(loadSaved().length);
    }

    wireCards(grid, function () {
      updateSaveCount();
      render();
    });

    function matchesSearch(t, q) {
      if (!q) return true;
      var hay = (t.title + ' ' + t.answer + ' ' + t.analogy + ' ' + t.steps.join(' ') + ' ' + t.fact + ' ' + catLabel(t.category)).toLowerCase();
      return hay.indexOf(q) !== -1;
    }

    function buildChips() {
      var q = state.q;
      var savedSet = loadSaved();
      var counts = { all: 0, saved: 0 };
      TOPICS.forEach(function (t) {
        var inSaved = savedSet.indexOf(t.id) !== -1;
        var searchOk = matchesSearch(t, q);
        if (searchOk && (!state.savedOnly || inSaved)) {
          counts.all++;
          counts[t.category] = (counts[t.category] || 0) + 1;
        }
        if (searchOk && inSaved) counts.saved++;
      });
      var chips = [{ id: 'all', label: 'All' }].concat(CATS);
      filters.innerHTML = chips.map(function (c) {
        var active = !state.savedOnly && state.cat === c.id;
        return '<button type="button" class="chip" data-cat="' + esc(c.id) + '" aria-pressed="' + active + '">' + esc(c.label) + '<span class="n">' + (counts[c.id] || 0) + '</span></button>';
      }).join('') +
      '<button type="button" class="chip" data-cat="saved" aria-pressed="' + (state.savedOnly ? 'true' : 'false') + '">Saved <span aria-hidden="true">♡</span><span class="badge-count" id="savedCount">' + savedSet.length + '</span></button>' +
      '<button type="button" class="btn btn-ghost chip surprise" id="surprise" aria-label="Surprise me with a random topic">Surprise me ✨</button>';
    }

    function render() {
      buildChips();
      var q = state.q;
      var savedSet = loadSaved();
      var shown = 0;
      TOPICS.forEach(function (t) {
        var el = document.getElementById('topic-' + t.id);
        if (!el) return;
        var inSaved = savedSet.indexOf(t.id) !== -1;
        var ok = matchesSearch(t, q) && (state.cat === 'all' || t.category === state.cat) && (!state.savedOnly || inSaved);
        el.hidden = !ok;
        if (ok) shown++;
      });
      var empty = $('#empty');
      empty.hidden = shown !== 0;
      if (shown === 0) {
        var raw = search.value.trim();
        var h = $('h3', empty);
        var msg = $('#emptyMsg');
        var cta = $('#emptyCta');
        if (state.savedOnly && !raw) {
          h.textContent = 'No saved topics yet';
          msg.textContent = 'Tap the little "Save" heart on any topic you want to keep for later.';
          cta.textContent = 'Browse all topics';
          cta.href = '#';
          cta.onclick = function (ev) { ev.preventDefault(); state.savedOnly = false; state.cat = 'all'; render(); };
        } else if (state.savedOnly && raw) {
          h.textContent = 'No saved topics match "' + raw + '"';
          msg.textContent = 'Try a different search, or look through all your saved topics.';
          cta.textContent = 'Clear search';
          cta.href = '#';
          cta.onclick = function (ev) { ev.preventDefault(); state.q = ''; search.value = ''; render(); search.focus(); };
        } else {
          h.textContent = raw ? 'Nothing about "' + raw + '" yet' : 'Nothing here yet';
          msg.textContent = 'Tell us what you are wondering and we will add it.';
          cta.textContent = 'Ask this question';
          cta.href = 'contact.html' + (raw ? '?topic=' + encodeURIComponent(raw) : '');
          cta.onclick = null;
        }
      }
      var totalLabel = TOPICS.length + ' topics';
      if (state.q || state.cat !== 'all' || state.savedOnly) {
        count.textContent = shown + (shown === 1 ? ' topic' : ' topics') + ' found' + (state.savedOnly ? ' in your saved list' : '');
      } else {
        count.textContent = totalLabel;
      }
    }

    search.addEventListener('input', function () { state.q = search.value.trim().toLowerCase(); render(); });

    filters.addEventListener('click', function (e) {
      var chip = e.target.closest('.chip');
      if (!chip) return;
      if (chip.id === 'surprise') {
        var savedSet = loadSaved();
        var pool = TOPICS.filter(function (t) {
          var inSaved = savedSet.indexOf(t.id) !== -1;
          var ok = (state.cat === 'all' || t.category === state.cat) && (!state.savedOnly || inSaved);
          var el = document.getElementById('topic-' + t.id);
          return ok && el && !el.hidden;
        });
        if (!pool.length) pool = TOPICS.slice();
        var pick = pool[Math.floor(Math.random() * pool.length)];
        if (!pick) return;
        chip.classList.remove('is-spinning');
        void chip.offsetWidth;
        chip.classList.add('is-spinning');
        if (state.savedOnly && savedSet.indexOf(pick.id) === -1) { state.savedOnly = false; }
        state.cat = 'all';
        state.q = '';
        search.value = '';
        render();
        var card = document.getElementById('topic-' + pick.id);
        if (card) {
          card.hidden = false;
          openTopic(pick.id);
          card.classList.remove('is-picked');
          void card.offsetWidth;
          card.classList.add('is-picked');
          sparkleBurst(card);
        }
        return;
      }
      var cat = chip.getAttribute('data-cat');
      if (cat === 'saved') {
        state.savedOnly = !state.savedOnly;
      } else {
        state.cat = cat;
        state.savedOnly = false;
      }
      render();
    });

    render();

    // Deep link: index.html#topic-seasons
    function fromHash() {
      var m = /^#topic-(.+)$/.exec(location.hash);
      if (m && document.getElementById('topic-' + m[1])) openTopic(m[1]);
    }
    fromHash();
    window.addEventListener('hashchange', fromHash);

    // Hero ticker of questions
    var btn = $('#wonderingQ');
    if (btn && TOPICS.length) {
      var i = 0, paused = false;
      var current = function () { return TOPICS[i % TOPICS.length]; };
      btn.textContent = current().title;
      btn.addEventListener('click', function () {
        state.cat = 'all'; state.q = ''; state.savedOnly = false; search.value = ''; render();
        openTopic(current().id);
      });
      btn.addEventListener('mouseenter', function () { paused = true; });
      btn.addEventListener('mouseleave', function () { paused = false; });
      btn.addEventListener('focus', function () { paused = true; });
      btn.addEventListener('blur', function () { paused = false; });
      if (!reduceMotion) {
        setInterval(function () {
          if (paused || document.hidden) return;
          btn.classList.add('is-out');
          setTimeout(function () { i++; btn.textContent = current().title; btn.classList.remove('is-out'); }, 260);
        }, 3600);
      }
    }
  }

  /* ---------- About: sample card ---------- */
  function initAbout() {
    var g = $('#sampleGrid');
    if (!g) return;
    var t = TOPICS.filter(function (x) { return x.id === 'sky-blue'; })[0] || TOPICS[0];
    g.innerHTML = cardHTML(t, { hideSave: true });
    wireCards(g);
  }

  /* ---------- Contact form ---------- */
  function initContact() {
    var form = $('#contactForm');
    if (!form) return;
    var statusEl = $('#formStatus'), btn = $('#sendBtn');

    var params = new URLSearchParams(location.search);
    if (params.get('topic')) $('#topic').value = params.get('topic').slice(0, 150);
    var pc = (params.get('category') || '').toLowerCase();
    var radio = pc && $('#cat-' + pc);
    if (radio) radio.checked = true;

    function setError(field, msg) {
      var wrap = $('#f-' + field), err = $('#e-' + field);
      if (!wrap || !err) return;
      err.textContent = msg || '';
      wrap.classList.toggle('invalid', !!msg);
      var input = wrap.querySelector('input, textarea');
      if (input && input.type !== 'radio') input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    }

    function clearStatus() { status(statusEl, ''); }

    ['name', 'email', 'topic', 'message'].forEach(function (f) {
      var el = $('#' + f);
      if (!el) return;
      el.addEventListener('input', function () { setError(f, ''); clearStatus(); });
      el.addEventListener('blur', function () {
        var data = readData();
        var errors = validate(data);
        if (errors[f]) setError(f, errors[f]);
      });
    });

    function readData() {
      var checked = form.querySelector('input[name="category"]:checked');
      return {
        name: $('#name').value.trim(), email: $('#email').value.trim(), topic: $('#topic').value.trim(),
        category: checked ? checked.value : '', message: $('#message').value.trim(), website: $('#website').value
      };
    }

    function validate(d) {
      var e = {};
      if (!d.name) e.name = 'Pop your name here so we know what to call you.';
      else if (!NAME_RE.test(d.name)) e.name = 'Names work best with letters, spaces, apostrophes, or hyphens.';
      if (!d.email) e.email = 'Add your email so we can send a little confirmation.';
      else if (!EMAIL_RE.test(d.email)) e.email = 'That email looks a bit wobbly. Try something like you@example.com.';
      if (d.topic.length < 3) e.topic = 'Tell us your question (just a few words is plenty).';
      if (!d.category) e.category = 'Pick a category so your question finds the right home.';
      return e;
    }

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      status(statusEl, '');
      var data = readData();
      var errors = validate(data);
      ['name', 'email', 'topic', 'category', 'message'].forEach(function (f) { setError(f, errors[f]); });
      var first = Object.keys(errors)[0];
      if (first) {
        var el = $('#f-' + first).querySelector('input, textarea');
        if (el) el.focus();
        status(statusEl, 'Almost there! A couple of fields need a tiny fix.', 'error');
        return;
      }

      btn.disabled = true;
      var label = btn.textContent;
      btn.textContent = 'Sending your question...';
      post('/api/contact', data).then(function (r) {
        if (r.ok) {
          form.reset();
          ['name', 'email', 'topic', 'category', 'message'].forEach(function (f) { setError(f, ''); });
          status(statusEl, 'Question sent! Check your inbox for a little confirmation note.', 'success');
          popConfetti(btn);
        } else if (r.json.errors) {
          Object.keys(r.json.errors).forEach(function (f) { setError(f, r.json.errors[f]); });
          status(statusEl, 'Almost there! Fix the highlighted bits and try again.', 'error');
        } else {
          status(statusEl, r.json.error || 'Your question got a bit stuck. Please try again in a moment.', 'error');
        }
      }).catch(function () {
        status(statusEl, 'Could not reach the server. Check your connection and give it another go.', 'error');
      }).then(function () { btn.disabled = false; btn.textContent = label; });
    });
  }

  /* ---------- Newsletter (footer, every page) ---------- */
  function initSubscribe() {
    var form = $('#subForm');
    if (!form) return;
    var input = $('#subEmail'), st = $('#subStatus'), btn = $('button[type="submit"]', form) || $('button', form);
    input.addEventListener('input', function () { status(st, ''); });
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var email = input.value.trim();
      if (!EMAIL_RE.test(email)) {
        status(st, 'That email looks a bit wobbly. Try something like you@example.com.', 'error');
        input.focus();
        return;
      }
      btn.disabled = true;
      var label = btn.textContent;
      btn.textContent = 'Subscribing you...';
      post('/api/subscribe', { email: email, website: $('#subWebsite').value }).then(function (r) {
        if (r.ok) {
          form.reset();
          status(st, 'You\'re in! Check your inbox for a tiny welcome note.', 'success');
          popConfetti(btn);
        } else {
          status(st, (r.json.errors && r.json.errors.email) || r.json.error || 'Could not subscribe right now. Please try again in a moment.', 'error');
        }
      }).catch(function () {
        status(st, 'Could not reach the server. Check your connection and try again.', 'error');
      }).then(function () { btn.disabled = false; btn.textContent = label; });
    });
  }

  initMenu();
  initHome(); initAbout(); initContact(); initSubscribe();
})();
