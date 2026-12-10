// Booking (/book/) and enquiry (/contact/) forms.
import logoUrl from './assets/cinexphere-logo-transparent.png';

/**
 * Where submissions go. Leave empty until a backend exists (e.g. a form service or your own API):
 * the form then validates and shows the summary, but sends nothing and says so.
 * When set, each form POSTs JSON: { form: 'booking' | 'enquiry', ...fields }.
 */
const ENDPOINTS = { booking: '', enquiry: '' };

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

$$('[data-logo]').forEach(el => { el.src = logoUrl; });
const page = location.pathname.includes('/contact') ? 'contact' : 'book';
$$(`[data-nav="${page}"]`).forEach(a => a.setAttribute('aria-current', 'page'));

const today = (() => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); })();
$$('input[type=date]').forEach(i => { i.min = today; });

const validEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
const validPhone = v => (v.match(/\d/g) || []).length >= 7 && /^[+\d\s()-]+$/.test(v.trim());
const fmtDate = v => v ? new Date(v + 'T00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : '';

/* ---------- rules per form: [field name, label for summary, check(value, form) -> error or ''] ---------- */
const radio = (form, n) => form.querySelector(`input[name="${n}"]:checked`)?.value || '';
const rules = {
  booking: [
    ['session', 'Session', (_, f) => radio(f, 'session') ? '' : 'Choose a session type.'],
    ['date', 'Preferred date', v => !v ? 'Choose a preferred date.' : v < today ? 'Choose today or a later date.' : ''],
    ['altDate', 'Alternative date', (v, f) => !v ? '' : v < today ? 'Choose today or a later date.' : v === f.date.value ? 'Choose a different day from your preferred date.' : ''],
    ['time', 'Preferred time', (_, f) => radio(f, 'time') ? '' : 'Choose a preferred time.'],
    ['people', 'Attendees', (_, f) => radio(f, 'people') ? '' : 'Choose how many people will attend.'],
    ['roomType', 'Room type', (_, f) => radio(f, 'roomType') ? '' : 'Choose a room type.'],
    ['name', 'Full name', v => v.trim().length >= 2 ? '' : 'Enter your full name.'],
    ['phone', 'Phone', v => !v.trim() ? 'Enter your phone number.' : validPhone(v) ? '' : 'Enter a valid phone number.'],
    ['email', 'Email', v => !v.trim() ? 'Enter your email address.' : validEmail(v) ? '' : 'Enter a valid email address, like name@example.com.'],
    ['consent', 'Consent', (_, f) => f.consent.checked ? '' : 'Tick the box so we can use these details to arrange your session.'],
  ],
  enquiry: [
    ['topic', 'Topic', v => v ? '' : 'Choose what your enquiry is about.'],
    ['message', 'Message', v => v.trim().length >= 10 ? '' : 'Tell us a little more (at least 10 characters).'],
    ['name', 'Full name', v => v.trim().length >= 2 ? '' : 'Enter your full name.'],
    ['email', 'Email', v => !v.trim() ? 'Enter your email address.' : validEmail(v) ? '' : 'Enter a valid email address, like name@example.com.'],
    ['phone', 'Phone', v => !v.trim() ? 'Enter your phone number.' : validPhone(v) ? '' : 'Enter a valid phone number.'],
    ['consent', 'Consent', (_, f) => f.consent.checked ? '' : 'Tick the box so we can use these details to reply.'],
  ],
};

function setError(form, name, msg) {
  const errEl = $(`#${name}-err`, form);
  if (errEl) errEl.textContent = msg;
  const group = form.querySelector(`[data-group="${name}"]`);
  const inputs = group ? $$('input', group) : [form.elements[name]].filter(Boolean);
  inputs.forEach(i => i.setAttribute('aria-invalid', msg ? 'true' : 'false'));
  (group || inputs[0]?.closest('.f-field, .f-consent'))?.classList.toggle('invalid', !!msg);
}

function firstControl(form, name) {
  const group = form.querySelector(`[data-group="${name}"]`);
  return group ? (group.querySelector('input:checked') || group.querySelector('input')) : form.elements[name];
}

function validate(form, kind) {
  const errors = [];
  for (const [name, label, check] of rules[kind]) {
    const el = form.elements[name];
    const value = el && 'value' in el ? el.value : '';
    const msg = check(value, form);
    setError(form, name, msg);
    if (msg) errors.push({ name, label, msg });
  }
  return errors;
}

function collect(form) {
  const data = {};
  new FormData(form).forEach((v, k) => { data[k] = typeof v === 'string' ? v.trim() : v; });
  data.consent = form.consent.checked;
  return data;
}

function summaryRows(kind, d, form) {
  if (kind === 'booking') return [
    ['Session', d.session], ['Preferred', `${fmtDate(d.date)} · ${d.time}`], d.altDate && ['Alternative date', fmtDate(d.altDate)],
    ['People', d.people], ['Room', d.roomType], d.roomSize && ['Room size', d.roomSize], d.equipment && ['Equipment', d.equipment],
    d.budget && ['Budget', d.budget], ['Name', d.name], ['Phone', d.phone], ['Email', d.email], d.notes && ['Notes', d.notes],
  ].filter(Boolean);
  const product = form.product.selectedOptions[0];
  return [['Topic', d.topic], d.product && ['Product', product.textContent], ['Message', d.message], ['Name', d.name], ['Email', d.email], ['Phone', d.phone]].filter(Boolean);
}

function wire(form) {
  const kind = form.dataset.form;
  const summary = $(`#${form.id}-summary`);
  const done = $(`#${form.id}-done`);
  let attempted = false;

  // After the first submit attempt, re-check fields as they change so errors clear as soon as they are fixed.
  form.addEventListener('change', () => { if (attempted) validate(form, kind); });
  form.addEventListener('input', e => {
    if (!attempted) return;
    const rule = rules[kind].find(r => r[0] === e.target.name);
    if (rule) setError(form, rule[0], rule[2](e.target.value, form));
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    attempted = true;
    const errors = validate(form, kind);
    if (errors.length) {
      summary.hidden = false;
      summary.innerHTML = `<strong>Please check ${errors.length === 1 ? '1 field' : `${errors.length} fields`}:</strong> ` +
        errors.map(er => `<a href="#" data-goto="${er.name}">${esc(er.label)}</a>`).join(', ');
      summary.focus();
      return;
    }
    summary.hidden = true;
    const data = collect(form);
    const btn = form.querySelector('[type=submit]');
    const endpoint = ENDPOINTS[kind];
    let sent = false;
    if (endpoint) {
      btn.disabled = true; btn.dataset.label = btn.innerHTML; btn.textContent = 'Sending…';
      try {
        const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ form: kind, ...data }) });
        if (!res.ok) throw new Error(res.status);
        sent = true;
      } catch {
        btn.disabled = false; btn.innerHTML = btn.dataset.label;
        summary.hidden = false;
        summary.innerHTML = '<strong>We could not send your request.</strong> Please check your connection and try again.';
        summary.focus();
        return;
      }
    }
    const rows = summaryRows(kind, data, form);
    const title = kind === 'booking' ? 'Thank you, your request is in.' : 'Thank you for your enquiry.';
    const next = kind === 'booking'
      ? 'We will reply to confirm the exact time. Your session is not booked until we have replied.'
      : 'We will reply by email, usually within one working day.';
    done.innerHTML = `
      <p class="eyebrow dot">${kind === 'booking' ? 'Listening session request' : 'Enquiry'}</p>
      <h2 class="h2">${title}</h2>
      <p class="lead">${sent ? next : 'This website is not connected to a booking system yet, so this request has <strong>not</strong> been sent. Here is what would be sent:'}</p>
      <dl class="f-recap">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      <div class="f-done-ctas"><a class="btn btn-light" href="/">Back to home <svg class="i"><use href="#i-arrow-r"/></svg></a>
      <button class="btn-text underline" type="button" data-again>${kind === 'booking' ? 'Make another request' : 'Send another enquiry'}</button></div>`;
    form.hidden = true; done.hidden = false; done.focus();
    done.scrollIntoView({ block: 'start' });
  });

  summary.addEventListener('click', e => {
    const a = e.target.closest('[data-goto]'); if (!a) return;
    e.preventDefault();
    const el = firstControl(form, a.dataset.goto);
    el?.focus(); el?.scrollIntoView({ block: 'center' });
  });
  done.addEventListener('click', e => {
    if (!e.target.closest('[data-again]')) return;
    form.reset(); attempted = false;
    $$('.f-err', form).forEach(p => { p.textContent = ''; });
    $$('[aria-invalid]', form).forEach(i => i.setAttribute('aria-invalid', 'false'));
    $$('.invalid', form).forEach(i => i.classList.remove('invalid'));
    done.hidden = true; form.hidden = false; firstControl(form, rules[kind][0][0]).focus();
  });
}

$$('form[data-form]').forEach(wire);

/* ---------- /contact/?product=… and ?topic=… pre-fill ---------- */
const contactForm = $('#contact-form');
if (contactForm) {
  const q = new URLSearchParams(location.search);
  const product = q.get('product'), topic = q.get('topic');
  const note = $('#prefill-note');
  const opt = product && [...contactForm.product.options].find(o => o.value === product);
  if (opt) {
    contactForm.product.value = product;
    contactForm.topic.value = 'Product enquiry';
    note.hidden = false;
    note.textContent = `Enquiring about the ${opt.textContent.toLowerCase()}.`;
  }
  const t = topic && [...contactForm.topic.options].find(o => o.value.toLowerCase() === topic.toLowerCase());
  if (t) {
    contactForm.topic.value = t.value;
    note.hidden = false;
    note.textContent = t.value === 'Feedback on our service' ? 'Thanks for sharing your experience with us.' : `Topic: ${t.value}.`;
    if (t.value === 'Feedback on our service') contactForm.message.placeholder = 'What did we do well, and what could we do better?';
  }
  if (opt || t) requestAnimationFrame(() => contactForm.message.focus({ preventScroll: true }));
}
