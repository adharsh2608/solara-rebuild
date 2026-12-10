import { commerce, finishes } from './content.js';

// Bag + last demo reference persist in localStorage (falls back to memory when
// storage is blocked, matching the original's behaviour). Names/emails entered
// in checkout are never persisted.

const BAG_KEY = 'cinexphere.bag.v1';
const PREVIEW_KEY = 'cinexphere.lastPreview.v1';

function storageOk() {
  try { localStorage.setItem('__t', '1'); localStorage.removeItem('__t'); return true; } catch { return false; }
}
export const persistent = storageOk();

function read(key, fallback) {
  if (!persistent) return fallback;
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function write(key, value) {
  if (!persistent) return;
  try { value == null ? localStorage.removeItem(key) : localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
}

const listeners = new Set();
const state = {
  bag: read(BAG_KEY, []).filter(l => l && finishes.some(f => f.id === l.finish) && l.qty > 0),
  lastPreview: read(PREVIEW_KEY, null),
  selection: { finish: finishes[0].id, qty: 1 }, // configurator state
};

function emit() { write(BAG_KEY, state.bag); listeners.forEach(fn => fn(state)); }

export const store = {
  get: () => state,
  subscribe(fn) { listeners.add(fn); fn(state); return () => listeners.delete(fn); },

  setSelection(patch) {
    Object.assign(state.selection, patch);
    state.selection.qty = Math.max(1, Math.min(commerce.maxPerFinish, state.selection.qty));
    emit();
  },

  add(finish, qty = 1) {
    const line = state.bag.find(l => l.finish === finish);
    if (line) line.qty = Math.min(commerce.maxPerFinish, line.qty + qty);
    else state.bag.push({ finish, qty: Math.min(commerce.maxPerFinish, qty) });
    emit();
  },
  setQty(finish, qty) {
    const line = state.bag.find(l => l.finish === finish);
    if (!line) return;
    if (qty <= 0) state.bag = state.bag.filter(l => l !== line);
    else line.qty = Math.min(commerce.maxPerFinish, qty);
    emit();
  },
  // Change a line's finish; merges into an existing line of that finish.
  changeFinish(from, to) {
    if (from === to) return;
    const line = state.bag.find(l => l.finish === from);
    if (!line) return;
    const target = state.bag.find(l => l.finish === to);
    if (target) {
      target.qty = Math.min(commerce.maxPerFinish, target.qty + line.qty);
      state.bag = state.bag.filter(l => l !== line);
    } else line.finish = to;
    emit();
  },
  remove(finish) { state.bag = state.bag.filter(l => l.finish !== finish); emit(); },
  clear() { state.bag = []; emit(); },

  count: () => state.bag.reduce((n, l) => n + l.qty, 0),
  subtotal: lines => (lines ?? state.bag).reduce((n, l) => n + l.qty * commerce.price, 0),

  completePreview(lines) {
    const ref = 'CX-' + Array.from(crypto.getRandomValues(new Uint8Array(4)), b => b.toString(36).padStart(2, '0')).join('').toUpperCase().slice(0, 8);
    state.lastPreview = { ref, created: new Date().toISOString(), lines: structuredClone(lines) };
    write(PREVIEW_KEY, state.lastPreview);
    emit();
    return state.lastPreview;
  },
};

export const money = n => new Intl.NumberFormat(commerce.locale, { style: 'currency', currency: commerce.currency, maximumFractionDigits: 0 }).format(n);
