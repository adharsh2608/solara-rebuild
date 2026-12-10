// Photo-based product viewer. Steps through a ring of photos taken around the
// speaker; drag, arrow keys and the rotate buttons move to the next angle.

const wrap = (i, n) => ((i % n) + n) % n;

export class PhotoViewer {
  /**
   * @param {HTMLElement} stage   element that receives the images and input
   * @param {{src:string,label:string,alt:string}[]} views  photos in walk-around order
   * @param {{start?: number}} opts
   */
  constructor(stage, views, { start = 0 } = {}) {
    this.stage = stage;
    this.views = views;
    this.base = start;   // angle chosen by the page (e.g. hero chapter)
    this.offset = 0;     // user rotation relative to base
    this.current = -1;

    stage.classList.add('photo-stage');
    this.frame = document.createElement('div');
    this.frame.className = 'photo-frame';
    this.imgs = views.map((v, i) => {
      const img = new Image();
      img.src = v.src;
      img.alt = v.alt;
      img.decoding = 'async';
      img.draggable = false;
      if (i !== start) img.loading = 'lazy';
      this.frame.append(img);
      return img;
    });
    this.badge = document.createElement('p');
    this.badge.className = 'photo-badge';
    this.badge.setAttribute('aria-live', 'polite');
    stage.prepend(this.frame);
    this.frame.append(this.badge);

    this._bindInput();
    this._render();
  }

  /** Page-driven angle (resets user rotation so the chosen photo shows). */
  show(i) {
    if (this.base === i && this.offset === 0) return;
    this.base = i;
    this.offset = 0;
    this._render();
  }
  rotateBy(steps) { this.offset += Math.sign(steps) * Math.max(1, Math.round(Math.abs(steps))); this._render(); }
  reset() { this.offset = 0; this._render(); }

  _render() {
    const n = this.views.length;
    const i = wrap(this.base + this.offset, n);
    if (i === this.current) return;
    this.current = i;
    this.imgs.forEach((img, j) => {
      img.classList.toggle('active', j === i);
      img.setAttribute('aria-hidden', j !== i);
    });
    // Warm the neighbours so stepping never waits on the network.
    [wrap(i - 1, n), wrap(i + 1, n)].forEach(j => { this.imgs[j].loading = 'eager'; });
    const v = this.views[i];
    this.badge.innerHTML = `<span>${String(i + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}</span>${v.label}`;
  }

  _bindInput() {
    const el = this.stage;
    let drag = null;
    el.addEventListener('pointerdown', e => {
      if (e.button !== 0 || e.target.closest('button')) return;
      drag = { x: e.clientX, acc: 0 };
      el.setPointerCapture(e.pointerId);
      el.classList.add('is-dragging');
    });
    el.addEventListener('pointermove', e => {
      if (!drag) return;
      drag.acc += e.clientX - drag.x;
      drag.x = e.clientX;
      // One photo step per 70px of horizontal drag.
      while (Math.abs(drag.acc) >= 70) {
        const s = Math.sign(drag.acc);
        this.rotateBy(-s); // drag right = turn the object toward you from the left
        drag.acc -= s * 70;
      }
    });
    const end = () => { drag = null; el.classList.remove('is-dragging'); };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); this.rotateBy(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); this.rotateBy(1); }
      else if (e.key === 'Home') { e.preventDefault(); this.reset(); }
    });
  }
}
