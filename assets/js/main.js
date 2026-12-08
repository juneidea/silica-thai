/* Silica Thai — interactions
   Loader → pinned horizontal Products gallery → About Us → Contact Us.
   No dependencies. */
(() => {
  'use strict';

  const DATA = window.SILICA;
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => t * t * (3 - 2 * t);
  const pad = (n) => String(n).padStart(2, '0');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  const section = $('.products');
  const stage = $('.products-stage');
  const track = $('.track');
  const intro = $('.products-intro');
  const header = $('.site-header');
  const about = $('#about');
  const contact = $('#contact');
  const footer = $('.site-footer');
  const progressFill = $('.progress-fill');
  const countNow = $('.count-now');
  const hint = $('.stage-hint');
  const chip = $('.cursor-chip');

  /* --------------------------------------------------------------------------
     Gallery composition
     Units are multiples of --u (≈1% of viewport height); the band is 77u tall,
     captions included. Each `big` piece anchors the eye, alternately high and
     low. The piece right after it tucks into the space left below or above it
     when it fits; the rest step beyond, alternating top and bottom. So the
     rhythm stays deliberate and repeatable whatever order products.js lists.
     An item's `row` ('top' or 'bottom') overrides where it sits.
  -------------------------------------------------------------------------- */
  const BAND = 77;
  const SIZES = {
    big: { area: 2300, maxW: 62, maxH: 54 },
    medium: { area: 980, maxW: 44, maxH: 34 },
    small: { area: 470, maxW: 28, maxH: 27 },
  };
  const LIFT = [0, 2.2, 1]; // a little vertical irregularity, by position

  function ratioOf(item) {
    if (item.type === 'video') return 16 / 9;
    const [a, b] = String(item.ratio || '1').split('/').map(Number);
    return a > 0 ? a / (b > 0 ? b : 1) : 1;
  }

  // cap: caption height in units. maxW: widest a piece may be, in units.
  // capW[i]: width of each caption in units, which can run past a small card.
  function compose(cap, maxW, capW = []) {
    const TOP = 3;
    const BOT = 2;
    const GAP = 5; // between pieces side by side
    const VGAP = 3.5; // between a caption and the piece below it
    const out = [];
    // Slide right until clear of every placed piece this one would overlap.
    const clearX = (x, y, w, hh) => {
      for (let moved = true; moved;) {
        moved = false;
        for (const r of out) {
          if (y < r.y + r.hh + VGAP && y + hh + VGAP > r.y && x < r.x + r.cw + GAP && x + w + GAP > r.x) {
            x = r.x + r.cw + GAP;
            moved = true;
          }
        }
      }
      return x;
    };
    let prev = null;
    let lastAnchor = 'bottom'; // so the first big piece sits high
    let zone = 'bottom';
    DATA.gallery.forEach((item, i) => {
      const s = SIZES[item.size] || SIZES.small;
      const ratio = ratioOf(item);
      let w = Math.sqrt(s.area * ratio);
      let h = w / ratio;
      if (w > s.maxW) { w = s.maxW; h = w / ratio; }
      if (h > s.maxH) { h = s.maxH; w = h * ratio; }
      if (w > maxW) { w = maxW; h = w / ratio; }
      const hh = h + cap;
      const lift = LIFT[i % LIFT.length];
      const cw = Math.max(w, capW[i] || 0); // footprint, caption included
      const r = { x: 0, y: 0, w, h, hh, cw, big: item.size === 'big', anchor: '', tucked: false };
      const row = item.row === 'top' || item.row === 'bottom' ? item.row : '';
      if (r.big) {
        // Alternate high and low, but after a piece that stepped beyond,
        // take the row it left open.
        r.anchor = row || (prev && !prev.big && !prev.tucked
          ? (zone === 'top' ? 'bottom' : 'top')
          : (lastAnchor === 'top' ? 'bottom' : 'top'));
        lastAnchor = r.anchor;
        r.y = r.anchor === 'top' ? TOP + 2 + lift : BAND - BOT - hh - 2 - lift;
        r.x = clearX(prev ? prev.x + 6 : 0, r.y, cw, hh);
        zone = r.anchor;
      } else if (prev && prev.big && row !== prev.anchor) {
        // Tuck under (or over) the big piece, starting past its middle.
        const y = prev.anchor === 'top' ? BAND - BOT - hh : TOP;
        if (prev.anchor === 'top' ? y >= prev.y + prev.hh + VGAP : y + hh + VGAP <= prev.y) {
          r.y = y;
          r.x = clearX(prev.x + prev.w * 0.55, y, cw, hh);
          zone = prev.anchor === 'top' ? 'bottom' : 'top';
          r.tucked = true;
        }
      }
      if (!r.big && !r.tucked) {
        zone = row || (zone === 'top' ? 'bottom' : 'top');
        r.y = zone === 'top' ? TOP + lift : BAND - BOT - hh - lift;
        r.x = clearX(prev ? prev.x + prev.w * 0.3 : 0, r.y, cw, hh);
      }
      out.push(r);
      prev = r;
    });
    return out;
  }

  const IVORY = [243, 238, 229];
  const GRAY = [228, 229, 230];

  const state = {
    W: 0, H: 0, u: 8, travel: 0, top: 0, aboutTop: 0, contactTop: 0, footerTop: 0, headerH: 72, bandShift: 0,
    x: 0, target: 0, drawnX: null, last: 0,
    ready: false, opening: false, revealBase: 0, dialogOpen: false, dragging: false,
    momentum: 0, scrollCarry: 0, bg: -1, countIdx: -1,
    nav: '', solid: null, dark: null,
  };

  const cards = [];

  /* ---------------------------------------------------------------------- */
  function buildGallery() {
    const items = DATA.gallery;
    items.forEach((item, i) => {
      const card = makeCard(item, i);
      track.appendChild(card.el);
      cards.push(card);
    });
    $('.count-total').textContent = pad(items.length);
    $('.product-count').textContent = `${Object.keys(DATA.products).length} product ranges`;
  }

  function makeCard(item, index) {
    const product = DATA.products[item.product] || { name: item.caption };
    const el = document.createElement('div');
    el.className = `card card--${item.size || 'small'} card--${item.type}`;
    el.setAttribute('role', 'listitem');
    el.style.setProperty('--focus', item.focus || '50% 50%');
    const label = item.tag ? `${item.caption}, ${item.tag}` : item.caption;
    const media = item.type === 'video'
      ? '<video muted loop playsinline preload="none" disablepictureinpicture aria-hidden="true" tabindex="-1"></video>'
      : `<img alt="${esc(product.name)}" decoding="async" draggable="false">`;
    el.innerHTML = `
      <div class="card-reveal">
        <button class="card-tilt" type="button" aria-label="${esc(label)}. View product details">
          <span class="card-frame">
            <span class="card-media">${media}</span>
            <span class="card-glare"></span>
          </span>
          <span class="card-caption"><span class="card-num">${pad(index + 1)}</span><span class="card-name">${esc(item.caption)}</span>${item.tag ? `<span class="card-tag">${esc(item.tag)}</span>` : ''}</span>
        </button>
      </div>`;
    const card = {
      el, item, index, product,
      tilt: $('.card-tilt', el),
      frame: $('.card-frame', el),
      caption: $('.card-caption', el),
      media: $('.card-media', el),
      glare: $('.card-glare', el),
      mediaEl: $('.card-media > *', el),
      left: 0, width: 0, frameH: 0,
      requested: false, loaded: false, revealed: false, playing: false, retryAt: 0, ready: null,
      h: { rx: 0, ry: 0, mx: 0, my: 0, gx: 50, gy: 50, go: 0, s: 1 }, // current hover pose
      ht: { rx: 0, ry: 0, mx: 0, my: 0, gx: 50, gy: 50, go: 0, s: 1 }, // target hover pose
    };
    if (item.type === 'video') {
      const v = card.mediaEl;
      v.muted = true;
      v.defaultMuted = true;
      if (item.poster) v.poster = item.poster;
    }
    card.tilt.addEventListener('click', () => openDetail(card));
    return card;
  }

  /* Media loading: `card.ready` resolves once the still (or a video's poster)
     can be shown. Mobile browsers don't fetch video data before playback,
     so nothing waits on the video itself. */
  function requestMedia(card) {
    if (card.ready) return card.ready;
    card.requested = true;
    const { item, mediaEl: m } = card;
    card.ready = new Promise((resolve) => {
      const done = () => {
        if (!card.loaded) {
          card.loaded = true;
          card.el.classList.add('is-loaded');
        }
        resolve();
      };
      if (item.type === 'video') {
        if (item.poster) {
          const img = new Image();
          img.onload = img.onerror = done;
          img.src = item.poster;
        } else {
          m.addEventListener('loadeddata', done, { once: true });
          setTimeout(done, 2500);
        }
        m.addEventListener('error', done, { once: true });
        m.preload = 'auto';
        m.src = item.src;
      } else {
        m.addEventListener('load', done, { once: true });
        m.addEventListener('error', done, { once: true });
        m.src = item.src;
        if (m.complete && m.naturalWidth) done();
      }
    });
    return card.ready;
  }

  /* ---------------------------------------------------------------------- */
  function measure() {
    const W = root.clientWidth;
    const H = stage.clientHeight || window.innerHeight;
    const portrait = W / H < 0.9;
    root.classList.toggle('is-portrait', portrait);
    state.W = W;
    state.H = H;
    state.headerH = header.offsetHeight || 72;
    const gutter = clamp(W * 0.032, 16, 48);
    const ui = 64; // space kept for the progress bar

    let u;
    let bandTop;
    if (portrait) {
      const introBottom = intro.offsetTop + intro.offsetHeight;
      bandTop = introBottom + 30;
      u = Math.max(3, Math.min(W * 0.0165, (H - bandTop - ui) / BAND));
      const free = H - ui - bandTop - BAND * u;
      if (free > 0) bandTop += free * 0.45;
      stage.style.removeProperty('--intro-top');
    } else {
      u = Math.max(3, Math.min(H * 0.0095, W * 0.0135, (H - state.headerH - ui - 16) / BAND));
      bandTop = (H + state.headerH - ui) / 2 - (BAND * u) / 2;
    }
    state.u = u;
    // On tall screens the band starts below the title, then glides up to centre as the title fades.
    state.bandShift = portrait ? Math.min(0, (H + state.headerH - ui) / 2 - (BAND * u) / 2 - bandTop) : 0;
    root.style.setProperty('--u', `${u}px`);
    stage.style.setProperty('--band-top', `${bandTop}px`);
    if (!portrait) stage.style.setProperty('--intro-top', `${bandTop + u * 21}px`);

    const padLeft = portrait ? gutter : Math.max(W * 0.34, intro.offsetLeft + intro.offsetWidth + u * 5);
    stage.style.setProperty('--pad-left', `${padLeft}px`);

    // Captions are a fixed size in px, so the composition depends on u.
    const capW = cards.map((c) => c.caption.offsetWidth / u);
    const layout = compose(27 / u, portrait ? ((W - 2 * gutter) / u) * 0.9 : (W * 0.62) / u, capW);
    let last = 0;
    cards.forEach((c, i) => {
      const r = layout[i];
      const s = c.el.style;
      s.setProperty('--x', r.x.toFixed(2));
      s.setProperty('--y', r.y.toFixed(2));
      s.setProperty('--w', r.w.toFixed(2));
      s.setProperty('--h', r.h.toFixed(2));
      c.left = padLeft + r.x * u;
      c.width = r.w * u;
      c.frameH = r.h * u;
      // A caption can run wider than a small card; keep it in view too.
      last = Math.max(last, c.left + Math.max(c.width, c.caption.scrollWidth));
    });
    // Travel ends exactly when the final card has fully entered view.
    const endPad = portrait ? gutter : Math.max(gutter, W * 0.05);
    state.travel = Math.max(0, Math.round(last + endPad - W));
    section.style.height = `${H + state.travel}px`;

    state.top = section.offsetTop;
    state.aboutTop = about.offsetTop;
    state.contactTop = contact.offsetTop;
    state.footerTop = footer.offsetTop;
    state.drawnX = null;
  }

  /* ---------------------------------------------------------------------- */
  function tick(now) {
    const dt = Math.min(0.05, (now - (state.last || now)) / 1000);
    state.last = now;
    const sy = window.scrollY;

    const p = state.travel ? clamp((sy - state.top) / state.travel) : 0;
    state.target = -p * state.travel;
    const k = reduceMotion ? 1 : 1 - Math.exp(-dt * (state.dragging ? 24 : 9));
    state.x += (state.target - state.x) * k;
    if (Math.abs(state.target - state.x) < 0.08) state.x = state.target;

    const x = state.x;
    if (x !== state.drawnX) {
      state.drawnX = x;
      const ps = state.travel ? -x / state.travel : 0;
      const fade = clamp(-x / (state.W * 0.55));
      const shiftY = state.bandShift * ease(fade);
      track.style.transform = `translate3d(${x.toFixed(2)}px,${shiftY.toFixed(2)}px,0)`;
      // The title drifts slower than the cards, so the images glide over it.
      intro.style.transform = `translate3d(${(x * 0.36).toFixed(2)}px,0,0)`;
      intro.style.opacity = (1 - fade).toFixed(3);
      progressFill.style.transform = `scaleX(${ps.toFixed(4)})`;
      hint.style.opacity = (1 - clamp(ps * 14)).toFixed(3);
      setBackground(ps);
      setCount(x, ps);
    }

    updateCards(x, sy);
    updateHover(dt);
    updateMomentum(dt);
    updateChrome(sy);
    requestAnimationFrame(tick);
  }

  // Warm ivory → light gray as the visitor travels left to right.
  function setBackground(ps) {
    const e = ease(clamp(ps));
    if (Math.abs(e - state.bg) < 0.002) return;
    state.bg = e;
    const c = IVORY.map((v, i) => Math.round(v + (GRAY[i] - v) * e));
    const rgb = `rgb(${c[0]},${c[1]},${c[2]})`;
    stage.style.backgroundColor = rgb;
    root.style.setProperty('--bg', rgb);
  }

  function setCount(x, ps) {
    const ref = state.W * (0.35 + 0.45 * ps);
    let best = 0;
    let bestD = Infinity;
    for (const c of cards) {
      const d = Math.abs(c.left + c.width / 2 + x - ref);
      if (d < bestD) { bestD = d; best = c.index; }
    }
    if (best !== state.countIdx) {
      state.countIdx = best;
      countNow.textContent = pad(best + 1);
    }
  }

  function updateCards(x, sy) {
    const W = state.W;
    const stageVisible = sy < state.top + state.H + state.travel && sy + state.H > state.top;
    let batch = 0;
    for (const c of cards) {
      const l = c.left + x;
      const r = l + c.width;
      if (!c.requested && l < W * 2.2 && r > -W) requestMedia(c);
      if (state.ready && !state.opening && !c.revealed && stageVisible && l < W * 0.96 && r > 0) {
        c.revealed = true;
        c.el.style.setProperty('--delay', `${state.revealBase + batch * 110}ms`);
        c.el.classList.add('is-in');
        batch++;
      }
      if (c.item.type === 'video') {
        const visible = state.ready && stageVisible && l < W && r > 0;
        setPlaying(c, visible && !state.dialogOpen && !document.hidden);
      }
    }
    if (batch && state.revealBase) state.revealBase = 0;
  }

  // Videos play muted and inline while visible, and pause offscreen.
  function setPlaying(c, want) {
    if (reduceMotion) want = false;
    if (want === c.playing) return;
    const v = c.mediaEl;
    if (want) {
      if (performance.now() < c.retryAt) return;
      requestMedia(c);
      c.playing = true;
      const pr = v.play();
      if (pr && pr.catch) pr.catch(() => { c.playing = false; c.retryAt = performance.now() + 1500; });
    } else {
      c.playing = false;
      v.pause();
    }
  }

  function updateChrome(sy) {
    const y = sy + state.H * 0.4;
    const nav = y >= state.contactTop ? 'contact' : y >= state.aboutTop ? 'about' : 'products';
    if (nav !== state.nav) {
      state.nav = nav;
      $$('.nav a').forEach((a) => a.classList.toggle('is-active', a.dataset.nav === nav));
    }
    const dark = state.footerTop - sy <= state.headerH * 0.5;
    const solid = !dark && sy > state.aboutTop - state.headerH;
    if (solid !== state.solid) { state.solid = solid; header.classList.toggle('is-solid', solid); }
    if (dark !== state.dark) { state.dark = dark; header.classList.toggle('on-dark', dark); }
  }

  /* --------------------------------------------------------------------------
     Hover: tilt toward the cursor, shift the image inside its crop.
     Computed from the card's own live rect on an inner layer, so it behaves
     the same at any gallery position.
  -------------------------------------------------------------------------- */
  const hoverSet = new Set();
  const pointer = { x: -999, y: -999 };
  const chipPos = { x: -999, y: -999 };
  let hovered = null;

  function setupHover() {
    if (!finePointer || reduceMotion) return;
    root.classList.add('has-chip');
    window.addEventListener('pointermove', (e) => { pointer.x = e.clientX; pointer.y = e.clientY; }, { passive: true });
    for (const c of cards) {
      c.el.addEventListener('pointerenter', (e) => {
        if (e.pointerType === 'touch') return;
        hovered = c;
        hoverSet.add(c);
        aim(c, e.clientX, e.clientY);
        if (chipPos.x < -900) { chipPos.x = e.clientX; chipPos.y = e.clientY; }
        chip.classList.add('is-on');
      });
      c.el.addEventListener('pointermove', (e) => { if (hovered === c) aim(c, e.clientX, e.clientY); });
      c.el.addEventListener('pointerleave', () => release(c));
    }
  }

  function aim(c, px, py) {
    const r = c.el.getBoundingClientRect();
    const nx = clamp(((px - r.left) / r.width) * 2 - 1, -1, 1);
    const ny = clamp(((py - r.top) / (c.frameH || r.height)) * 2 - 1, -1, 1);
    const t = c.ht;
    t.rx = -ny * 6.5;
    t.ry = nx * 8.5;
    t.mx = -nx * 2.8;
    t.my = -ny * 2.8;
    t.gx = (nx + 1) * 50;
    t.gy = (ny + 1) * 50;
    t.go = 1;
    t.s = 1.012;
  }

  function release(c) {
    if (hovered === c) { hovered = null; chip.classList.remove('is-on'); }
    Object.assign(c.ht, { rx: 0, ry: 0, mx: 0, my: 0, go: 0, s: 1 });
  }

  function updateHover(dt) {
    if (!finePointer || reduceMotion) return;
    // A card can glide out from under a still cursor while the gallery moves.
    if (hovered) {
      const r = hovered.el.getBoundingClientRect();
      if (pointer.x < r.left || pointer.x > r.right || pointer.y < r.top || pointer.y > r.bottom) release(hovered);
    }
    const k = 1 - Math.exp(-dt * 10);
    for (const c of hoverSet) {
      const h = c.h;
      const t = c.ht;
      let settled = true;
      for (const key in t) {
        h[key] += (t[key] - h[key]) * k;
        if (Math.abs(t[key] - h[key]) > 0.01) settled = false;
      }
      if (settled && t.go === 0) {
        c.tilt.style.transform = '';
        c.media.style.transform = '';
        c.glare.style.removeProperty('--go');
        hoverSet.delete(c);
        continue;
      }
      c.tilt.style.transform = `perspective(900px) rotateX(${h.rx.toFixed(3)}deg) rotateY(${h.ry.toFixed(3)}deg) scale(${h.s.toFixed(4)})`;
      c.media.style.transform = `translate3d(${h.mx.toFixed(3)}%,${h.my.toFixed(3)}%,0)`;
      c.glare.style.setProperty('--gx', `${h.gx.toFixed(1)}%`);
      c.glare.style.setProperty('--gy', `${h.gy.toFixed(1)}%`);
      c.glare.style.setProperty('--go', h.go.toFixed(3));
    }
    const kc = 1 - Math.exp(-dt * 16);
    chipPos.x += (pointer.x - chipPos.x) * kc;
    chipPos.y += (pointer.y - chipPos.y) * kc;
    chip.style.transform = `translate3d(${chipPos.x.toFixed(1)}px,${chipPos.y.toFixed(1)}px,0)`;
  }

  /* --------------------------------------------------------------------------
     Input: horizontal swipes, trackpad sideways scroll and arrow keys all
     move the page scroll, so there is a single source of truth.
  -------------------------------------------------------------------------- */
  function scrollByCarry(dy) {
    state.scrollCarry += dy;
    const whole = Math.trunc(state.scrollCarry);
    if (whole) {
      state.scrollCarry -= whole;
      window.scrollBy(0, whole);
    }
  }

  function setupInput() {
    let sx = 0;
    let sy = 0;
    let lx = 0;
    let lt = 0;
    let axis = null;
    let vel = 0;

    stage.addEventListener('touchstart', (e) => {
      if (!state.ready || opener || e.touches.length !== 1) { axis = 'none'; return; }
      state.momentum = 0;
      const t = e.touches[0];
      sx = lx = t.clientX;
      sy = t.clientY;
      lt = performance.now();
      axis = null;
      vel = 0;
    }, { passive: true });

    stage.addEventListener('touchmove', (e) => {
      if (axis === 'none' || axis === 'y' || e.touches.length !== 1) return;
      const t = e.touches[0];
      const dx = t.clientX - sx;
      const dy = t.clientY - sy;
      if (!axis) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
        if (axis === 'y') return;
        state.dragging = true;
      }
      if (e.cancelable) e.preventDefault();
      const now = performance.now();
      const step = lx - t.clientX; // finger moves left → gallery advances
      scrollByCarry(step);
      vel = vel * 0.3 + (step / Math.max(8, now - lt)) * 0.7;
      lx = t.clientX;
      lt = now;
    }, { passive: false });

    const end = () => {
      if (axis === 'x') {
        state.dragging = false;
        if (performance.now() - lt < 100 && Math.abs(vel) > 0.08) state.momentum = vel; // px per ms
      }
      axis = null;
    };
    stage.addEventListener('touchend', end, { passive: true });
    stage.addEventListener('touchcancel', end, { passive: true });

    stage.addEventListener('wheel', (e) => {
      if (!state.ready || opener) { e.preventDefault(); return; }
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      state.momentum = 0;
      window.scrollBy(0, e.deltaX * (e.deltaMode === 1 ? 32 : 1));
    }, { passive: false });
    window.addEventListener('wheel', () => { state.momentum = 0; }, { passive: true });

    window.addEventListener('keydown', (e) => {
      if (state.dialogOpen || opener || e.altKey || e.metaKey || e.ctrlKey) return;
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '')) return;
      const y = window.scrollY;
      if (y < state.top - 2 || y > state.top + state.travel + 2) return;
      e.preventDefault();
      window.scrollBy({ top: (e.key === 'ArrowRight' ? 1 : -1) * state.W * 0.42, behavior: reduceMotion ? 'auto' : 'smooth' });
    });

    // Keyboard focus on an offscreen card brings it into view.
    track.addEventListener('focusin', (e) => {
      const c = cards.find((card) => card.el.contains(e.target));
      if (!c) return;
      const l = c.left + state.target;
      if (l >= 0 && l + c.width <= state.W) return;
      const want = clamp(c.left + c.width / 2 - state.W / 2, 0, state.travel);
      window.scrollTo({ top: state.top + want, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
    // Browsers without overflow: clip could scroll the stage itself on focus.
    stage.addEventListener('scroll', () => { if (stage.scrollLeft) stage.scrollLeft = 0; });
  }

  function updateMomentum(dt) {
    if (!state.momentum) return;
    scrollByCarry(state.momentum * dt * 1000);
    state.momentum *= Math.exp(-dt * 3.4);
    if (Math.abs(state.momentum) < 0.02) state.momentum = 0;
  }

  /* --------------------------------------------------------------------------
     Navigation, section reveals
  -------------------------------------------------------------------------- */
  function sectionTop(id) {
    if (id === 'products') return 0;
    const el = document.getElementById(id);
    return el ? el.offsetTop : 0;
  }

  function setupNav() {
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || a.hasAttribute('data-enquire')) return;
      const id = a.getAttribute('href').slice(1);
      if (!document.getElementById(id)) return;
      e.preventDefault();
      state.momentum = 0;
      window.scrollTo({ top: sectionTop(id), behavior: reduceMotion ? 'auto' : 'smooth' });
      history.replaceState(null, '', id === 'products' ? location.pathname : `#${id}`);
    });
  }

  function setupReveals() {
    const els = $$('[data-reveal]');
    if (!('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('is-in')); return; }
    const io = new IntersectionObserver((entries) => {
      entries
        .filter((en) => en.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
        .forEach((en, i) => {
          en.target.style.setProperty('--rd', `${i * 80}ms`);
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    els.forEach((el) => io.observe(el));
  }

  /* --------------------------------------------------------------------------
     Product detail panel
  -------------------------------------------------------------------------- */
  const dialog = $('.detail');
  const detailMedia = $('.detail-media');
  let currentProduct = '';

  function openDetail(card) {
    const p = card.product;
    const item = card.item;
    currentProduct = p.name;

    detailMedia.innerHTML = '';
    if (item.type === 'video') {
      const v = document.createElement('video');
      Object.assign(v, { muted: true, defaultMuted: true, loop: true, playsInline: true, poster: item.poster || '', src: item.src });
      v.setAttribute('playsinline', '');
      v.setAttribute('aria-hidden', 'true');
      detailMedia.appendChild(v);
      if (!reduceMotion) v.play().catch(() => {});
    } else {
      const img = document.createElement('img');
      img.src = item.src;
      img.alt = p.name;
      img.style.objectPosition = item.focus || '50% 50%';
      detailMedia.appendChild(img);
    }

    $('.detail-eyebrow').innerHTML = `<span>${pad(card.index + 1)} / ${pad(cards.length)}</span><span class="eyebrow-rule"></span><span>${esc(item.tag || 'Silica Thai')}</span>`;
    $('.detail-title').textContent = p.name;
    $('.detail-thai').textContent = p.thai || '';
    $('.detail-summary').textContent = p.summary || '';
    $('.detail-highlights').innerHTML = (p.highlights || []).map((h) => `<li>${esc(h)}</li>`).join('');
    $('.detail-sections').innerHTML = (p.sections || []).map((s) => `
      <section class="detail-section">
        <h3>${esc(s.title)}</h3>
        ${s.note ? `<p>${esc(s.note)}</p>` : ''}
        ${s.items ? `<ul class="detail-list">${s.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : ''}
        ${s.chips ? `<ul class="chips">${s.chips.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : ''}
      </section>`).join('');
    $('.detail-tables').innerHTML = (p.tables || []).map((t) => `
      <div class="detail-table">
        <h3>${esc(t.title)}</h3>
        <table>
          <thead><tr>${t.head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
          <tbody>${t.rows.map((r) => `<tr>${r.map((v) => `<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody>
        </table>
      </div>`).join('');

    $('.detail-scroll').scrollTop = 0;
    state.momentum = 0;
    state.dialogOpen = true;
    root.classList.add('has-dialog');
    dialog.showModal();
    requestAnimationFrame(() => requestAnimationFrame(() => dialog.classList.add('is-open')));
  }

  function closeDetail(after) {
    if (!state.dialogOpen) return;
    dialog.classList.remove('is-open');
    dialog.classList.add('is-closing');
    setTimeout(() => {
      dialog.close();
      dialog.classList.remove('is-closing');
      root.classList.remove('has-dialog');
      state.dialogOpen = false;
      const v = $('video', detailMedia);
      if (v) { v.pause(); v.removeAttribute('src'); v.load(); }
      detailMedia.innerHTML = '';
      if (typeof after === 'function') after();
    }, reduceMotion ? 0 : 460);
  }

  function setupDetail() {
    dialog.addEventListener('cancel', (e) => { e.preventDefault(); closeDetail(); });
    dialog.addEventListener('click', (e) => { if (e.target === dialog) closeDetail(); });
    $('.detail-close').addEventListener('click', () => closeDetail());
    $('[data-enquire]').addEventListener('click', (e) => {
      e.preventDefault();
      const form = $('.contact-form');
      const select = form.elements.product;
      if ([...select.options].some((o) => o.value === currentProduct)) select.value = currentProduct;
      closeDetail(() => {
        window.scrollTo({ top: sectionTop('contact'), behavior: reduceMotion ? 'auto' : 'smooth' });
        setTimeout(() => form.elements.name.focus({ preventScroll: true }), reduceMotion ? 0 : 900);
      });
    });
  }

  /* --------------------------------------------------------------------------
     Contact form → opens the visitor's email app, addressed to Silica Thai
  -------------------------------------------------------------------------- */
  function setupForm() {
    const form = $('.contact-form');
    const select = form.elements.product;
    Object.values(DATA.products).forEach((p) => select.add(new Option(p.name, p.name)));
    select.add(new Option('Other / not sure', 'Other'));
    const note = $('.form-note', form);

    form.addEventListener('input', (e) => e.target.closest('.field')?.classList.remove('is-invalid'));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = (n) => form.elements[n].value.trim();
      let firstBad = null;
      for (const n of ['name', 'email', 'message']) {
        const ok = v(n) && (n !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v(n)));
        form.elements[n].closest('.field').classList.toggle('is-invalid', !ok);
        if (!ok && !firstBad) firstBad = form.elements[n];
      }
      if (firstBad) {
        firstBad.focus();
        note.textContent = 'Please add your name, a valid email and a message.';
        note.className = 'form-note is-error';
        return;
      }
      const subject = `Website enquiry${v('product') ? `: ${v('product')}` : ''} (${v('name')}${v('company') ? `, ${v('company')}` : ''})`;
      const body = [
        `Name: ${v('name')}`,
        v('company') ? `Company: ${v('company')}` : null,
        `Email: ${v('email')}`,
        v('phone') ? `Phone: ${v('phone')}` : null,
        v('product') ? `Product: ${v('product')}` : null,
        '',
        v('message'),
      ].filter((l) => l !== null).join('\n');
      window.location.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      note.textContent = `Your email app should open with the enquiry ready to send. If not, write to ${form.dataset.email}.`;
      note.className = 'form-note is-success';
    });
  }

  /* --------------------------------------------------------------------------
     Loader
  -------------------------------------------------------------------------- */
  function runLoader(critical) {
    const num = $('.loader-num');
    const bead = $('.loader-bead');
    $$('.loader-word span').forEach((s, i) => s.style.setProperty('--i', i));
    const t0 = performance.now();
    const MIN = reduceMotion ? 250 : 1300;
    const MAX = 5000;
    const total = critical.length + 1;
    let done = 0;
    critical.forEach((p) => p.then(() => { done++; }));
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { done++; });
    let shown = 0;
    let prev = t0;
    return new Promise((resolve) => {
      const step = (now) => {
        const elapsed = now - t0;
        const dt = Math.min(0.5, (now - prev) / 1000);
        prev = now;
        const real = elapsed > MAX ? 1 : done / total;
        const goal = Math.min(real, elapsed / MIN);
        shown += (goal - shown) * (reduceMotion ? 1 : 1 - Math.exp(-dt * 9)); // time-based, frame-rate independent
        if (goal >= 1 && shown > 0.995) shown = 1;
        num.textContent = Math.round(shown * 100);
        bead.style.setProperty('--fill', shown.toFixed(3));
        if (shown >= 1) { setTimeout(resolve, reduceMotion ? 0 : 260); return; }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  /* --------------------------------------------------------------------------
     Opener: the first video fills the screen as the loader lifts, holds for a
     moment, then settles into its place in the gallery while the title and
     the other pieces arrive. Any scroll, swipe or key starts it sooner.
  -------------------------------------------------------------------------- */
  const OPEN_HOLD = 2100; // ms after the loader starts lifting (it takes 1.3s)
  const OPEN_MIN = 800; // earliest a visitor can cut the hold short
  const OPEN_SHRINK = 1500;
  let opener = null;

  // Scale the frame up from its resting box so it covers the whole stage.
  function coverOpener() {
    const f = opener.frame;
    f.style.transition = 'none';
    f.style.transform = 'none';
    const r = f.getBoundingClientRect();
    const st = stage.getBoundingClientRect();
    const s = Math.max(st.width / r.width, st.height / r.height);
    const tx = st.left + (st.width - r.width * s) / 2 - r.left;
    const ty = st.top + (st.height - r.height * s) / 2 - r.top;
    f.style.transformOrigin = '0 0';
    f.style.transform = `translate3d(${tx.toFixed(2)}px,${ty.toFixed(2)}px,0) scale(${s.toFixed(4)})`;
  }

  function prepareOpener(c) {
    opener = c;
    c.revealed = true;
    c.el.classList.add('is-opener', 'is-in');
    coverOpener();
    state.opening = true;
    root.classList.add('is-opening', 'is-locked');
  }

  function runOpener() {
    const c = opener;
    const f = c.frame;
    const t0 = performance.now();
    let started = false;
    const triggers = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
    const early = () => setTimeout(shrink, Math.max(0, t0 + OPEN_MIN - performance.now()));
    const shrink = () => {
      if (started) return;
      started = true;
      clearTimeout(timer);
      triggers.forEach((t) => window.removeEventListener(t, early));
      state.opening = false;
      state.revealBase = 650;
      root.classList.remove('is-opening'); // title, captions and controls follow on their own delays
      f.style.transition = `transform ${OPEN_SHRINK}ms cubic-bezier(.72,0,.2,1)`;
      f.style.transform = '';
      setTimeout(finish, OPEN_SHRINK + 40);
    };
    const finish = () => {
      f.style.transition = '';
      f.style.transformOrigin = '';
      c.el.classList.remove('is-opener');
      root.classList.remove('is-locked');
      opener = null;
    };
    const timer = setTimeout(shrink, OPEN_HOLD);
    triggers.forEach((t) => window.addEventListener(t, early, { passive: true }));
  }

  /* --------------------------------------------------------------------------
     Boot
  -------------------------------------------------------------------------- */
  async function boot() {
    buildGallery();
    setupForm();
    setupDetail();
    setupNav();
    setupInput();
    setupHover();
    setupReveals();

    window.scrollTo(0, 0);
    measure();
    const critical = cards.filter((c) => c.left < state.W).map((c) => requestMedia(c));
    requestAnimationFrame(tick);

    await runLoader(critical);

    measure(); // fonts are in, so the title width is final
    const id = location.hash.slice(1);
    const jump = id && id !== 'products' && document.getElementById(id);
    const first = cards[0];
    if (!reduceMotion && !jump && first && first.item.type === 'video') prepareOpener(first);

    root.classList.remove('is-loading');
    root.classList.add('is-ready');
    state.revealBase = reduceMotion ? 0 : 700;
    state.ready = true;
    if (opener) runOpener();
    setTimeout(() => $('.loader')?.remove(), 1700);

    if (jump) setTimeout(() => window.scrollTo({ top: sectionTop(id), behavior: 'auto' }), 60);
  }

  let lastW = 0;
  let lastH = 0;
  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const W = root.clientWidth;
      const H = stage.clientHeight;
      if (W === lastW && Math.abs(H - lastH) < 80) return; // ignore mobile toolbar show/hide
      lastW = W;
      lastH = H;
      const p = state.travel ? clamp((window.scrollY - state.top) / state.travel) : 0;
      const inGallery = window.scrollY <= state.top + state.travel;
      measure();
      if (opener && state.opening) coverOpener();
      if (inGallery) window.scrollTo(0, state.top + p * state.travel);
      state.x = state.target = -p * state.travel;
    }, 140);
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return;
    cards.forEach((c) => { if (c.item.type === 'video') setPlaying(c, false); });
  });

  boot();
})();
