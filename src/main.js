import * as C from './content.js';
import { Viewer, renderStills } from './speaker.js';
import { store, money, persistent } from './store.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const finishById = id => C.finishes.find(f => f.id === id) ?? C.finishes[0];
const pad = n => String(n).padStart(2, '0');
const icon = (id, cls = 'i') => `<svg class="${cls}"><use href="#${id}"/></svg>`;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ------------------------------------------------------------------ */
/* Static content                                                       */
/* ------------------------------------------------------------------ */

const sources = { promise: C.promise, pillars: C.pillars, specs: C.specs, qualities: C.qualities, subscribe: C.subscribe };
$$('[data-c]').forEach(el => {
  const [k, f] = el.dataset.c.split('.');
  el.textContent = sources[k][f];
});
$$('[data-price]').forEach(el => { el.textContent = money(C.commerce.price); });

$('#benefits').innerHTML = C.promise.benefits.map(b => `
  <article class="benefit"><small>${esc(b.metric)}</small><h3>${esc(b.title)}</h3><p>${esc(b.body)}</p></article>`).join('');

$('#pillars').innerHTML = C.pillars.items.map((p, i) => `
  <li><span>${pad(i + 1)}</span><div><h3>${esc(p.title)}</h3><p>${esc(p.body)}</p><p class="proof">${esc(p.proof)}</p></div></li>`).join('');

$('#specs').innerHTML = C.specs.groups.map((g, i) => `
  <div class="acc-item${i === 0 ? ' open' : ''}">
    <h3><button class="acc-btn" id="acc-b${i}" aria-expanded="${i === 0}" aria-controls="acc-p${i}">
      <span>${pad(i + 1)}</span><strong>${esc(g.title)}</strong>${icon('i-chev')}
    </button></h3>
    <div class="acc-panel" id="acc-p${i}" role="region" aria-labelledby="acc-b${i}">
      <dl>${g.items.map(([k, v]) => `<div class="row"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    </div>
  </div>`).join('');
$('#specs').addEventListener('click', e => {
  const btn = e.target.closest('.acc-btn');
  if (!btn) return;
  const item = btn.closest('.acc-item');
  const open = !item.classList.contains('open');
  item.classList.toggle('open', open);
  btn.setAttribute('aria-expanded', open);
});

$('#gallery').innerHTML = C.qualities.gallery.map((g, i) => `
  <article class="shot">
    <figure><img alt="${esc(g.title)}. ${esc(g.caption)}" data-view="${g.view}" /></figure>
    <div class="shot-cap"><span>${pad(i + 1)}</span><div><h3>${esc(g.title)}</h3><p>${esc(g.caption)}</p></div></div>
  </article>`).join('');

$('#quality-list').innerHTML = C.qualities.items.map(q => `
  <div><h3>${esc(q.title)}</h3><p>${esc(q.body)}</p><small>${esc(q.support)}</small></div>`).join('');

/* ------------------------------------------------------------------ */
/* 3D viewers                                                           */
/* ------------------------------------------------------------------ */

const viewers = {
  hero: new Viewer($('#hero-canvas'), { interactive: $('#hero-stage'), pose: C.chapters[0].pose }),
  config: new Viewer($('#config-canvas'), { interactive: $('#config-stage'), pose: { pos: [0, -0.05, 0], rot: [0.14, -0.38, 0], scale: 1.25 } }),
  final: new Viewer($('#final-canvas'), { interactive: $('#final-stage'), pose: { pos: [0, 0.05, 0], rot: [0.08, 0.05, 0], scale: 1.3 } }),
};

const ctrlHtml = `
  <button data-act="left" aria-label="Rotate product left" title="Rotate left · ←">${icon('i-rot-l')}</button>
  <button data-act="reset" aria-label="Reset view" title="Reset view · Home">Reset</button>
  <button data-act="right" aria-label="Rotate product right" title="Rotate right · →">${icon('i-rot-r')}</button>`;
$$('.view-ctrl').forEach(el => {
  el.setAttribute('role', 'group');
  el.setAttribute('aria-label', 'Product view controls');
  el.innerHTML = ctrlHtml;
  const v = viewers[el.dataset.for];
  el.addEventListener('click', e => {
    const act = e.target.closest('button')?.dataset.act;
    if (act === 'left') v.rotateBy(-0.6);
    if (act === 'right') v.rotateBy(0.6);
    if (act === 'reset') v.reset();
  });
});

/* ------------------------------------------------------------------ */
/* Hero: pinned scroll story                                            */
/* ------------------------------------------------------------------ */

const hero = $('#top');
const heroCopy = $('#hero-copy');
const heroWord = $('#hero-word');
['#hero-eyebrow', '#hero-title', '#hero-body', '#hero-labels'].forEach(s => $(s).classList.add('anim'));

$('#chapters').innerHTML = C.chapters.map((c, i) =>
  `<button data-i="${i}" aria-label="Chapter ${i + 1}: ${esc(c.label)}"><span>${pad(i + 1)}</span>${esc(c.label)}</button>`).join('');
const chapterBtns = $$('#chapters button');

let activeChapter = -1;
function setChapter(i, instant = false) {
  if (i === activeChapter) return;
  activeChapter = i;
  const c = C.chapters[i];
  const apply = () => {
    $('#hero-eyebrow').textContent = c.eyebrow;
    $('#hero-title').textContent = c.headline;
    $('#hero-body').textContent = c.body;
    $('#hero-labels').innerHTML = c.labels.map(esc).join('<i>·</i>');
    heroWord.textContent = c.word;
    heroCopy.classList.remove('out');
    heroWord.classList.remove('swap');
  };
  chapterBtns.forEach((b, j) => {
    b.classList.toggle('active', j === i);
    if (j === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
  });
  viewers.hero.setAccent(c.accent);
  if (instant || reduceMotion) return apply();
  heroCopy.classList.add('out');
  heroWord.classList.add('swap');
  clearTimeout(setChapter.t);
  setChapter.t = setTimeout(apply, 260);
}

const smooth = t => t * t * (3 - 2 * t);
function heroProgress() {
  const r = hero.getBoundingClientRect();
  const span = r.height - innerHeight;
  return Math.min(1, Math.max(0, -r.top / span));
}
function onHeroScroll() {
  const p = heroProgress();
  const n = C.chapters.length;
  const f = p * n;
  const i = Math.min(n - 1, Math.floor(f));
  setChapter(i);
  chapterBtns.forEach((b, j) => b.style.setProperty('--fill', Math.min(1, Math.max(0, f - j)).toFixed(3)));
  // Hold each pose for the first 55% of its chapter, then blend into the next.
  const local = f - i;
  const next = C.chapters[Math.min(n - 1, i + 1)].pose;
  const cur = C.chapters[i].pose;
  const k = local < 0.55 ? 0 : smooth((local - 0.55) / 0.45);
  const mix = (a, b) => a.map((v, j) => v + (b[j] - v) * k);
  viewers.hero.setPose({ pos: mix(cur.pos, next.pos), rot: mix(cur.rot, next.rot), scale: cur.scale + (next.scale - cur.scale) * k });
}
$('#chapters').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const i = +b.dataset.i;
  const span = hero.offsetHeight - innerHeight;
  scrollTo({ top: hero.offsetTop + span * ((i + 0.05) / C.chapters.length), behavior: reduceMotion ? 'auto' : 'smooth' });
});
setChapter(0, true);

/* ------------------------------------------------------------------ */
/* Configurator                                                         */
/* ------------------------------------------------------------------ */

$('#finishes').innerHTML = C.finishes.map(f => `
  <button class="finish" role="radio" data-id="${f.id}" aria-checked="false" tabindex="-1">
    <i class="swatch" style="--sw:${f.swatch}"></i>${esc(f.name)}
  </button>`).join('');
const finishBtns = $$('#finishes .finish');
$('#finishes').addEventListener('click', e => {
  const b = e.target.closest('.finish');
  if (b) store.setSelection({ finish: b.dataset.id });
});
$('#finishes').addEventListener('keydown', e => {
  const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (!d) return;
  e.preventDefault();
  const i = C.finishes.findIndex(f => f.id === store.get().selection.finish);
  const n = (i + d + C.finishes.length) % C.finishes.length;
  store.setSelection({ finish: C.finishes[n].id });
  finishBtns[n].focus();
});
$$('.config .stepper button').forEach(b => b.addEventListener('click', () => {
  store.setSelection({ qty: store.get().selection.qty + +b.dataset.step });
}));

function addSelection() {
  const { finish, qty } = store.get().selection;
  const before = store.get().bag.find(l => l.finish === finish)?.qty ?? 0;
  store.add(finish, qty);
  const after = store.get().bag.find(l => l.finish === finish).qty;
  const capped = after - before < qty;
  openBag(capped
    ? `Preview limit reached: ${C.commerce.maxPerFinish} units per finish.`
    : `${C.product.name} in ${finishById(finish).name} added to your bag.`);
}
$('#add-to-bag').addEventListener('click', addSelection);
$('#bb-add').addEventListener('click', addSelection);
$$('[data-reserve]').forEach(b => b.addEventListener('click', () => {
  const { finish, qty } = store.get().selection;
  openCheckout([{ finish, qty }], 'direct');
}));

/* ------------------------------------------------------------------ */
/* Reactive UI                                                          */
/* ------------------------------------------------------------------ */

let lastFinish = null;
store.subscribe(s => {
  const f = finishById(s.selection.finish);
  if (f.id !== lastFinish) {
    lastFinish = f.id;
    Object.values(viewers).forEach(v => v.setFinish(f));
  }
  finishBtns.forEach(b => {
    const on = b.dataset.id === f.id;
    b.setAttribute('aria-checked', on);
    b.tabIndex = on ? 0 : -1;
  });
  $('#finish-desc').textContent = f.description;
  $('#finish-index').textContent = `${pad(C.finishes.indexOf(f) + 1)} — ${pad(C.finishes.length)}`;
  $$('[data-finish-name]').forEach(el => { el.textContent = f.name; });
  $$('[data-finish-swatch]').forEach(el => el.style.setProperty('--sw', f.swatch));
  $$('[data-qty]').forEach(el => { el.textContent = s.selection.qty; });
  $('#qty').textContent = s.selection.qty;
  const [dec, inc] = $$('.config .stepper button');
  dec.disabled = s.selection.qty <= 1;
  inc.disabled = s.selection.qty >= C.commerce.maxPerFinish;

  const count = store.count();
  const badge = $('.bag-count');
  badge.hidden = count === 0;
  badge.textContent = count;
  $('#bag-open').setAttribute('aria-label', `Open bag, ${count} item${count === 1 ? '' : 's'}`);
  if (!$('#bag').hidden) renderBag();
});

/* ------------------------------------------------------------------ */
/* Dialog helpers (focus trap, Escape, restore focus)                  */
/* ------------------------------------------------------------------ */

let openDialog = null;
function showDialog(el, overlay) {
  const opener = document.activeElement;
  el.hidden = false;
  if (overlay) overlay.hidden = false;
  document.documentElement.style.overflow = 'hidden';
  const onKey = e => {
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    if (e.key !== 'Tab') return;
    const f = $$('button:not([disabled]), a[href], input, [tabindex="0"]', el).filter(x => x.offsetParent);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
    else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
  };
  const close = (restore = true) => {
    el.hidden = true;
    if (overlay) overlay.hidden = true;
    document.documentElement.style.overflow = '';
    document.removeEventListener('keydown', onKey);
    openDialog = null;
    if (restore && opener?.focus) opener.focus();
  };
  document.addEventListener('keydown', onKey);
  openDialog = { el, close };
  requestAnimationFrame(() => $('[data-close], .close', el)?.focus());
  return close;
}

/* ------------------------------------------------------------------ */
/* Bag drawer                                                           */
/* ------------------------------------------------------------------ */

const thumbs = {};
function thumbFor(id) {
  if (!thumbs[id]) [thumbs[id]] = renderStills(finishById(id), ['three-quarter'], 220, 270);
  return thumbs[id];
}

let bagNotice = '';
let closeBag = null;
function openBag(notice = '') {
  bagNotice = notice;
  if (openDialog && openDialog.el !== $('#bag')) openDialog.close(false);
  if ($('#bag').hidden) closeBag = showDialog($('#bag'), $('#bag-overlay'));
  renderBag();
}
$('#bag-open').addEventListener('click', () => openBag());
$('#bag-overlay').addEventListener('click', () => closeBag?.());
$('#bag').addEventListener('click', e => { if (e.target.closest('[data-close]')) closeBag?.(); });

function renderBag() {
  const { bag, lastPreview } = store.get();
  const count = store.count();
  $('#bag-pill').textContent = `${count} item${count === 1 ? '' : 's'}`;
  const body = $('#bag-body'), foot = $('#bag-foot');

  if (!bag.length) {
    body.innerHTML = `
      <div class="empty">
        <h3>A little room for sound.</h3>
        <p>Your bag is empty. Find the finish that feels at home.</p>
        <a class="btn btn-light" href="#materials" data-nav>Explore finishes</a>
        ${lastPreview ? `<button class="btn btn-ghost" data-last>View last preview</button>` : ''}
      </div>`;
    foot.innerHTML = '';
    foot.hidden = true;
    return;
  }

  foot.hidden = false;
  body.innerHTML = `
    <p class="drawer-intro">Your selected finishes, ready to explore in a local checkout preview.</p>
    ${!persistent ? `<p class="notice">Browser storage is unavailable. Your bag is available for this visit only.</p>` : ''}
    ${bagNotice ? `<p class="notice" role="status">${esc(bagNotice)}</p>` : ''}
    <ul aria-label="Bag items" style="list-style:none">
      ${bag.map(l => {
        const f = finishById(l.finish);
        return `<li class="line" data-f="${f.id}">
          <div class="line-thumb" style="background-image:url(${thumbFor(f.id)})" role="img" aria-label="${esc(C.product.name)} product reference"></div>
          <div>
            <h3>${esc(C.product.fullName)}</h3>
            <p class="meta"><i class="swatch" style="--sw:${f.swatch}"></i>${esc(f.name)} · <span class="muted">${money(C.commerce.price)} each</span></p>
            <div class="sw-row" role="group" aria-label="Finish: ${esc(f.name)}">
              ${C.finishes.map(o => `<button data-swap="${o.id}" aria-pressed="${o.id === f.id}" aria-label="Change to ${esc(o.name)}"><i class="swatch" style="--sw:${o.swatch}"></i></button>`).join('')}
            </div>
            <div class="controls">
              <div class="stepper sm" role="group" aria-label="Quantity: ${esc(f.name)}">
                <button data-q="-1" aria-label="Decrease quantity: ${esc(f.name)}">−</button>
                <output aria-label="${esc(f.name)} quantity">${l.qty}</output>
                <button data-q="1" aria-label="Increase quantity: ${esc(f.name)}" ${l.qty >= C.commerce.maxPerFinish ? 'disabled' : ''}>+</button>
              </div>
            </div>
          </div>
          <div style="display:grid;justify-items:end;align-content:space-between">
            <span class="price">${money(l.qty * C.commerce.price)}</span>
            <button class="remove" data-remove aria-label="Remove ${esc(f.name)} from bag">${icon('i-trash')} Remove</button>
          </div>
        </li>`;
      }).join('')}
    </ul>
    <p class="fine muted" style="margin:16px 0">Preview limit: ${C.commerce.maxPerFinish} units per finish.</p>`;

  foot.innerHTML = `
    <div class="sum big"><span>Subtotal</span><strong>${money(store.subtotal())}</strong></div>
    <div class="sum"><span>Shipping &amp; taxes</span><span>Not quoted in preview</span></div>
    <div class="sum sep"><span>Due today</span><span style="color:var(--ink)">${money(0)}</span></div>
    <button class="btn btn-light btn-block" data-checkout>Preview checkout ${icon('i-arrow-r')}</button>
    <a class="btn-text" href="#materials" data-nav>Keep exploring finishes</a>
    <p class="foot-note">${icon('i-lock')} No payment is collected. Reservations open after acoustic validation.</p>`;
}

$('#bag').addEventListener('click', e => {
  const line = e.target.closest('.line');
  const id = line?.dataset.f;
  const t = e.target;
  if (t.closest('[data-swap]')) { bagNotice = ''; store.changeFinish(id, t.closest('[data-swap]').dataset.swap); }
  else if (t.closest('[data-q]')) {
    bagNotice = '';
    const q = store.get().bag.find(l => l.finish === id).qty + +t.closest('[data-q]').dataset.q;
    store.setQty(id, q);
  }
  else if (t.closest('[data-remove]')) { bagNotice = `${finishById(id).name} removed from your bag.`; store.remove(id); }
  else if (t.closest('[data-checkout]')) openCheckout(store.get().bag, 'bag');
  else if (t.closest('[data-last]')) { closeBag?.(false); showDone(store.get().lastPreview); }
  else if (t.closest('[data-nav]')) closeBag?.(false);
});

/* ------------------------------------------------------------------ */
/* Checkout preview                                                     */
/* ------------------------------------------------------------------ */

const coDraft = { name: '', email: '', ack: false }; // memory only, never persisted
let closeCheckout = null;
const validEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

function openCheckout(lines, source) {
  if (openDialog) openDialog.close(false);
  const card = $('#co-card');
  lines = lines.filter(l => l.qty > 0);
  const n = lines.reduce((a, l) => a + l.qty, 0);
  const sub = store.subtotal(lines);

  if (!lines.length) {
    card.innerHTML = `
      <button class="close" data-close aria-label="Close preview checkout">${icon('i-x')}</button>
      <p class="eyebrow">SOLARA / Local preview</p>
      <h2 id="co-title">Your bag is empty.</h2>
      <p class="intro">Choose a finish before starting a checkout preview.</p>
      <div class="co-foot"><span></span><a class="btn btn-light" href="#materials" data-close>Explore finishes</a></div>`;
  } else {
    card.innerHTML = `
      <button class="close" data-close aria-label="Close preview checkout">${icon('i-x')}</button>
      <p class="eyebrow">SOLARA / Local preview</p>
      <h2 id="co-title">Preview checkout.</h2>
      <p class="intro">Review your selection and try the reservation flow. Nothing is sent and no payment is collected.</p>
      <form class="co-grid" id="co-form" novalidate>
        <div>
          <p class="step-h"><span>01</span>Your details</p>
          <p class="fine muted">For this demonstration only. These entries stay in memory for this visit and are never sent.</p>
          <div class="field"><label for="co-name">Name</label><input id="co-name" autocomplete="name" placeholder="Your name" value="${esc(coDraft.name)}" aria-describedby="co-name-e"/><p class="err" id="co-name-e"></p></div>
          <div class="field"><label for="co-email">Email</label><input id="co-email" type="email" autocomplete="email" placeholder="you@example.com" value="${esc(coDraft.email)}" aria-describedby="co-email-e"/><p class="err" id="co-email-e"></p></div>
          <label class="check" id="co-ack-l"><input type="checkbox" id="co-ack" ${coDraft.ack ? 'checked' : ''}/> I understand this is a local preview, not a real preorder.</label>
          <p class="form-err" id="co-err" role="alert"></p>
        </div>
        <aside class="summary" aria-label="Your selection">
          <div class="row-between"><h3>Your selection</h3><span class="pill">${n} item${n === 1 ? '' : 's'}</span></div>
          ${lines.map(l => { const f = finishById(l.finish); return `
            <div class="sum-line"><i class="swatch lg" style="--sw:${f.swatch};width:20px;height:20px"></i>
              <div><strong>${esc(C.product.name)}</strong><p>${esc(f.name)}</p><small>Qty ${l.qty} × ${money(C.commerce.price)}</small></div>
              <strong>${money(l.qty * C.commerce.price)}</strong></div>`; }).join('')}
          <div class="sum"><span>Product subtotal</span><span>${money(sub)}</span></div>
          <div class="sum"><span>Shipping &amp; taxes</span><span>To be confirmed</span></div>
          <div class="sum big"><span>Product estimate</span><strong>${money(sub)}</strong></div>
          <div class="sum" style="border:0"><span>Due now</span><span>${money(0)}</span></div>
          <p class="fine muted">${esc(C.commerce.availability)}. No delivery date is promised.</p>
        </aside>
      </form>
      <div class="co-foot">
        ${source === 'bag' ? `<button class="btn-text underline" data-edit>${icon('i-arrow-l')} Edit bag</button>` : `<button class="btn-text underline" data-close>${icon('i-arrow-l')} Keep exploring</button>`}
        <button class="btn btn-light" type="submit" form="co-form">Complete preview ${icon('i-arrow-r')}</button>
      </div>
      <p class="fine muted">When browser storage is available, only your demonstration reference and product selection are saved. Your name and email are not saved, and no card details are needed.</p>`;

    const form = $('#co-form', card);
    form.addEventListener('input', () => {
      coDraft.name = $('#co-name').value; coDraft.email = $('#co-email').value; coDraft.ack = $('#co-ack').checked;
    });
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const errs = [];
      const setErr = (input, errEl, msg) => {
        input.setAttribute('aria-invalid', !!msg);
        $(errEl).textContent = msg;
        if (msg) errs.push(input);
      };
      setErr($('#co-name'), '#co-name-e', coDraft.name.trim() ? '' : 'Enter your name.');
      setErr($('#co-email'), '#co-email-e', validEmail(coDraft.email) ? '' : 'Enter a valid email address.');
      $('#co-ack-l').classList.toggle('invalid', !coDraft.ack);
      if (!coDraft.ack) errs.push($('#co-ack'));
      $('#co-err').textContent = errs.length ? 'Check the highlighted fields to continue.' : '';
      if (errs.length) return errs[0].focus();

      const submit = $('[type=submit]', card);
      submit.disabled = true;
      submit.textContent = 'Saving preview…';
      await new Promise(r => setTimeout(r, 700));
      const rec = store.completePreview(lines);
      if (source === 'bag') store.clear();
      coDraft.name = coDraft.email = ''; coDraft.ack = false;
      showDone(rec, true);
    });
  }

  if ($('#checkout').hidden) closeCheckout = showDialog($('#checkout'));
  card.onclick = e => {
    if (e.target.closest('[data-close]')) closeCheckout?.();
    if (e.target.closest('[data-edit]')) { closeCheckout?.(false); openBag(); }
    if (e.target.closest('[data-continue]')) closeCheckout?.();
  };
}
$('#checkout').addEventListener('click', e => { if (e.target.id === 'checkout') closeCheckout?.(); });

function showDone(rec, fresh = false) {
  if (!rec) return;
  const card = $('#co-card');
  const n = rec.lines.reduce((a, l) => a + l.qty, 0);
  card.innerHTML = `
    <button class="close" data-close aria-label="Close preview checkout">${icon('i-x')}</button>
    <div class="done">
      <span class="badge">${icon('i-check')}</span>
      <p class="eyebrow">SOLARA / Local preview</p>
      <h2 id="co-title">Preview complete.</h2>
      <p class="intro">A demonstration of your selection. No real order or reservation has been placed.</p>
      <div class="ref">
        <div><small>Demonstration reference</small><strong>${esc(rec.ref)}</strong></div>
        <div><small>Created</small><strong style="font-family:inherit;font-size:15px">${new Date(rec.created).toLocaleString()}</strong></div>
        <div style="grid-column:1/-1;font-size:12.5px;color:var(--ink-2)">
          ${rec.lines.map(l => `${esc(C.product.name)} — ${esc(finishById(l.finish).name)} × ${l.qty}`).join('<br>')}
          <br><strong style="font-family:inherit;font-size:13px;color:var(--ink)">${n} item${n === 1 ? '' : 's'} · ${money(store.subtotal(rec.lines))} estimate · ${money(0)} due</strong>
        </div>
      </div>
      <p class="fine" style="margin-top:18px">${persistent ? 'Saved in this browser. You can reopen this preview from your bag, even after a refresh.' : 'Available for this visit only.'}</p>
      <p class="fine muted">Your name and email have not been stored or sent. No payment, shipment, subscription or account has been created.</p>
      <div class="co-foot"><span></span><button class="btn btn-light" data-continue>Continue exploring</button></div>
    </div>`;
  if ($('#checkout').hidden) {
    closeCheckout = showDialog($('#checkout'));
    $('#co-card').onclick = e => { if (e.target.closest('[data-close],[data-continue]')) closeCheckout?.(); };
  } else if (fresh) $('[data-continue]', card).focus();
}

/* ------------------------------------------------------------------ */
/* Newsletter preview                                                   */
/* ------------------------------------------------------------------ */

$('#newsletter').addEventListener('submit', async e => {
  e.preventDefault();
  const input = $('#newsletter-email');
  const status = $('#nl-status');
  status.className = 'nl-status';
  if (!validEmail(input.value)) {
    input.setAttribute('aria-invalid', 'true');
    status.classList.add('err');
    status.textContent = 'Enter a valid email address.';
    return input.focus();
  }
  input.setAttribute('aria-invalid', 'false');
  status.textContent = 'Checking email…';
  await new Promise(r => setTimeout(r, 600));
  status.classList.add('ok');
  status.textContent = 'Preview complete. Your email has not been saved or sent; no subscription was created.';
  input.value = '';
});

/* ------------------------------------------------------------------ */
/* Scroll-linked chrome: header tone, nav state, buy bar                */
/* ------------------------------------------------------------------ */

const header = $('#header');
const buybar = $('#buybar');
const lightSecs = $$('.sec.light');
const navLinks = $$('.nav a');
const hideBarIn = ['#materials', '#final-preorder'].map(s => $(s));

function onScroll() {
  onHeroScroll();
  const probe = 50;
  header.classList.toggle('on-light', lightSecs.some(s => { const r = s.getBoundingClientRect(); return r.top <= probe && r.bottom >= probe; }));

  let current = null;
  for (const a of navLinks) {
    const r = $(a.getAttribute('href')).getBoundingClientRect();
    if (r.top < innerHeight * 0.4) current = a;
  }
  navLinks.forEach(a => a.classList.toggle('active', a === current));

  const pastHero = hero.getBoundingClientRect().bottom < innerHeight * 0.6;
  const overHidden = hideBarIn.some(s => { const r = s.getBoundingClientRect(); return r.top < innerHeight * 0.75 && r.bottom > innerHeight * 0.25; });
  const show = pastHero && !overHidden;
  buybar.classList.toggle('show', show);
  buybar.setAttribute('aria-hidden', !show);
  $$('a,button', buybar).forEach(el => { el.tabIndex = show ? 0 : -1; });
}
let ticking = false;
addEventListener('scroll', () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => { ticking = false; onScroll(); });
}, { passive: true });
addEventListener('resize', onScroll);
onScroll();

/* ------------------------------------------------------------------ */
/* Loader + deferred gallery stills                                     */
/* ------------------------------------------------------------------ */

const loaderLine = $('.loader-line i');
loaderLine.style.setProperty('--p', '.4');
Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2500))]).then(() => {
  loaderLine.style.setProperty('--p', '1');
  setTimeout(() => document.documentElement.removeAttribute('data-loading'), 450);
});

(window.requestIdleCallback || (fn => setTimeout(fn, 800)))(() => {
  const imgs = $$('#gallery img');
  const urls = renderStills(C.finishes[0], imgs.map(i => i.dataset.view));
  imgs.forEach((img, i) => { img.src = urls[i]; });
});
