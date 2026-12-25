// Jot: the pencil button in the top bar. Type a line and it goes to Notes, or, with a time
// ("call mum at 6pm", or a quick pick), it becomes a reminder. Reminders that are due show as a
// quiet card under the top bar until you snooze or finish them; if you allow notifications, the
// background worker shows one too, so it arrives with no new tab open (js/background.js).
import { note } from './quiet-errors.js';
import * as store from './store.js';
import { reducedMotion } from './motion.js';
import { addNote, openNotes } from './notes.js';
import { KEY, parseWhen, presets, fmtWhen, cleanList, pending, due } from './reminders.js';

const uid = () => Math.random().toString(36).slice(2, 10);
const SNOOZE = 10 * 6e4;
const BELL = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15zM10 20.5a2 2 0 0 0 4 0"/></svg>';
const NOTE = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" d="M7 3.5h7.5L19 8v12.5H7zM14.5 3.5V8H19M10 12.5h6M10 16h4"/></svg>';
const CHECK = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const CROSS = '<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>';
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/**
 * btn: the top-bar button. say(text) shows the page's small notice.
 */
export function initJot({ btn, say }) {
  let list = [];
  let asked = false;      // the browser's question about notifications was shown
  let notifyOn = false;   // notifications are allowed
  let kind = 'auto';      // 'auto' follows the text; 'note' or 'remind' once picked by hand
  let pick = null;        // a quick pick's id, 'custom', or null (the time in the text, if any)
  let customAt = null;

  const panel = document.createElement('div');
  panel.className = 'jot-pop';
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Jot something down');
  panel.innerHTML = `
    <div class="jot-field">
      <input class="jot-input" type="text" maxlength="200" placeholder="Jot a note or a reminder…" aria-label="Note or reminder" autocomplete="off" spellcheck="true">
      <button type="button" class="jot-save" aria-label="Save">Save</button>
    </div>
    <div class="jot-kinds s-seg" role="radiogroup" aria-label="Save as">
      <button type="button" role="radio" data-kind="note">${NOTE}<span>Note</span></button>
      <button type="button" role="radio" data-kind="remind">${BELL}<span>Reminder</span></button>
    </div>
    <div class="jot-times" hidden></div>
    <div class="jot-say"></div>
    <div class="jot-list-wrap" hidden>
      <div class="jot-head">Coming up</div>
      <ul class="jot-list"></ul>
      <div class="jot-notify" hidden><span>These show in the new tab only</span><button type="button">Turn on notifications</button></div>
    </div>
    <div class="jot-foot"><span>Try “call mum at 6pm” or “tea in 20 min”</span><button type="button" class="jot-notes">Open Notes</button></div>`;
  document.body.append(panel);
  const input = panel.querySelector('.jot-input');
  const timesEl = panel.querySelector('.jot-times');
  const sayEl = panel.querySelector('.jot-say');
  const listWrap = panel.querySelector('.jot-list-wrap');
  const listEl = panel.querySelector('.jot-list');
  const notifyEl = panel.querySelector('.jot-notify');

  const dueBox = document.createElement('div');
  dueBox.className = 'rem-due';
  dueBox.setAttribute('aria-live', 'polite');
  document.body.append(dueBox);

  /* ---------- data ---------- */
  async function load() {
    const saved = (await store.get(KEY))[KEY];
    list = cleanList(saved);
    asked = saved?.asked === true;
  }
  const persist = () => store.set({ [KEY]: { list, asked } });
  function update(id, patch) {
    const r = list.find((x) => x.id === id);
    if (!r) return;
    Object.assign(r, patch);
    persist();
    drawAll();
  }
  const remove = (id) => { list = list.filter((x) => x.id !== id); persist(); drawAll(); };

  /* ---------- notifications (optional) ---------- */
  const perms = typeof chrome !== 'undefined' ? chrome.permissions : null; // not there on a plain web page
  const NOTIFY = { permissions: ['notifications'] };
  async function checkNotify() {
    try { notifyOn = !perms || await perms.contains(NOTIFY); } catch { notifyOn = true; } // can't ask here: don't offer it
    notifyEl.hidden = notifyOn || !asked;
  }
  // The browser only shows its question right after a click or key press, so nothing slow may be
  // awaited before this is called.
  async function askNotify() {
    try { await perms?.request(NOTIFY); } catch (err) { note('ask for notifications', err); }
    checkNotify();
  }

  // Saves a new reminder. The first one asks to show notifications, once. It's saved whatever the
  // answer: the card in the new tab doesn't need them.
  function keep(text, at) {
    list.push({ id: uid(), text: String(text).slice(0, 160) || 'Reminder', at: +at, done: false });
    list.sort((a, b) => a.at - b.at);
    const first = !asked;
    asked = true;
    const saved = persist();
    if (first) askNotify();
    return saved;
  }

  /* ---------- the panel ---------- */
  function chosen() {
    const raw = input.value;
    const parsed = parseWhen(raw);
    const k = kind === 'auto' ? (parsed.at || pick ? 'remind' : 'note') : kind;
    let at = null;
    if (k === 'remind') {
      if (pick === 'custom') at = customAt;
      else if (pick) at = presets().find((p) => p.id === pick)?.at || null;
      else at = parsed.at;
    }
    // With a time read from the text, that part comes off ("Call mum", not "Call mum at 6pm").
    const text = (k === 'remind' && parsed.at && !pick ? parsed.text : raw.trim()) || (k === 'remind' ? 'Reminder' : '');
    return { k, at, text, parsed };
  }
  function drawForm() {
    const { k, at, parsed } = chosen();
    for (const b of panel.querySelectorAll('[data-kind]')) b.setAttribute('aria-checked', String(b.dataset.kind === k));
    timesEl.hidden = k !== 'remind';
    if (k === 'remind') {
      const chips = presets().map((p) => `<button type="button" class="jot-chip" data-pick="${p.id}" aria-pressed="${pick === p.id}">${p.label}</button>`);
      if (parsed.at) chips.unshift(`<button type="button" class="jot-chip" data-pick="" aria-pressed="${!pick}">${esc(fmtWhen(parsed.at))}</button>`);
      const v = customAt ? toLocalInput(customAt) : '';
      chips.push(`<label class="jot-chip jot-custom" aria-pressed="${pick === 'custom'}"><span>${pick === 'custom' && customAt ? esc(fmtWhen(customAt)) : 'Pick a time'}</span><input type="datetime-local" value="${v}" min="${toLocalInput(new Date())}" aria-label="Pick a time"></label>`);
      timesEl.innerHTML = chips.join('');
    }
    const ok = input.value.trim() && (k === 'note' || (at && at > Date.now() - 6e4));
    panel.querySelector('.jot-save').disabled = !ok;
    sayEl.innerHTML = !input.value.trim() ? ''
      : k === 'note' ? `${NOTE}<span>Saves to Notes</span>`
      : at ? `${BELL}<span>Reminds you ${esc(fmtWhen(at))}</span>`
      : `${BELL}<span>Pick a time, or add one like “at 6pm”</span>`;
  }
  function drawList() {
    const up = pending(list);
    listWrap.hidden = !up.length;
    listEl.innerHTML = up.slice(0, 5).map((r) => `
      <li data-id="${r.id}" class="${r.at <= Date.now() ? 'is-due' : ''}">
        <button type="button" class="jot-done" aria-label="Done" title="Done">${CHECK}</button>
        <span class="jot-text">${esc(r.text)}</span>
        <span class="jot-when">${esc(r.at <= Date.now() ? 'now' : fmtWhen(r.at))}</span>
        <button type="button" class="jot-del" aria-label="Remove" title="Remove">${CROSS}</button>
      </li>`).join('') + (up.length > 5 ? `<li class="jot-more">${up.length - 5} more</li>` : '');
  }
  function drawBadge() {
    const n = pending(list).length;
    btn.dataset.count = n ? String(n) : '';
    btn.title = n ? `Jot · ${n} reminder${n === 1 ? '' : 's'}` : 'Jot a note or reminder';
    btn.setAttribute('aria-label', btn.title);
  }
  function drawAll() { drawBadge(); drawDue(); if (!panel.hidden) { drawList(); drawForm(); } }

  function place() {
    const r = btn.getBoundingClientRect();
    const w = panel.offsetWidth;
    panel.style.top = r.bottom + 12 + 'px';
    panel.style.left = Math.max(12, Math.min(r.right - w, innerWidth - w - 12)) + 'px';
  }
  function open() {
    if (!panel.hidden) return;
    kind = 'auto'; pick = null; customAt = null;
    input.value = '';
    panel.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    checkNotify();
    drawList(); drawForm(); place();
    if (!reducedMotion()) panel.animate([{ opacity: 0, transform: 'translateY(-6px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.2,.8,.2,1)' });
    input.focus();
  }
  function close() {
    if (panel.hidden) return;
    panel.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
  }
  async function save() {
    const { k, at, text } = chosen();
    if (!input.value.trim()) return;
    if (k === 'note') {
      await addNote(text);
      say('Saved to Notes');
    } else {
      if (!at) { drawForm(); return; }
      await keep(text, at);
      say(`Reminder set for ${fmtWhen(at)}`);
    }
    kind = 'auto'; pick = null; customAt = null;
    input.value = '';
    drawAll();
    input.focus();
  }

  btn.setAttribute('aria-haspopup', 'dialog');
  btn.setAttribute('aria-expanded', 'false');
  btn.addEventListener('click', () => (panel.hidden ? open() : close()));
  input.addEventListener('input', drawForm);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); save(); }
    e.stopPropagation(); // typing here is not "search anywhere"
  });
  panel.addEventListener('click', (e) => {
    const kb = e.target.closest('[data-kind]');
    if (kb) {
      kind = kb.dataset.kind;
      if (kind === 'remind' && !pick && !parseWhen(input.value).at) pick = '1h';
      drawForm(); input.focus(); return;
    }
    const chip = e.target.closest('[data-pick]');
    if (chip) { kind = 'remind'; pick = chip.dataset.pick || null; drawForm(); input.focus(); return; }
    if (e.target.closest('.jot-save')) { save(); return; }
    if (e.target.closest('.jot-notes')) { close(); openNotes(); return; }
    if (e.target.closest('.jot-notify button')) { askNotify(); return; }
    const li = e.target.closest('li[data-id]');
    if (li && e.target.closest('.jot-done')) update(li.dataset.id, { done: true, doneAt: Date.now() });
    else if (li && e.target.closest('.jot-del')) remove(li.dataset.id);
  });
  panel.addEventListener('change', (e) => {
    if (!e.target.matches('input[type=datetime-local]') || !e.target.value) return;
    customAt = new Date(e.target.value);
    kind = 'remind'; pick = 'custom';
    drawForm(); input.focus();
  });
  document.addEventListener('pointerdown', (e) => { if (!panel.hidden && !panel.contains(e.target) && !btn.contains(e.target)) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) { close(); btn.focus(); } }, true);
  addEventListener('resize', () => { if (!panel.hidden) place(); });

  /* ---------- due reminders: a quiet card under the top bar ---------- */
  let shown = new Set();
  function drawDue() {
    const now = Date.now();
    const d = due(list, now).slice(0, 3);
    const ids = new Set(d.map((r) => r.id));
    for (const el of [...dueBox.children]) if (!ids.has(el.dataset.id)) el.remove();
    for (const r of d) {
      let el = dueBox.querySelector(`[data-id="${r.id}"]`);
      if (!el) {
        el = document.createElement('div');
        el.className = 'rem-card';
        el.dataset.id = r.id;
        el.setAttribute('role', 'status');
        el.innerHTML = `<div class="rem-top">${BELL}<span class="rem-kicker">Reminder</span><span class="rem-time"></span></div>
          <div class="rem-text"></div>
          <div class="rem-acts"><button type="button" data-act="snooze">Snooze 10 min</button><button type="button" data-act="done" class="rem-ok">Done</button></div>`;
        dueBox.append(el);
        if (!shown.has(r.id) && !reducedMotion()) el.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' });
        shown.add(r.id);
      }
      el.querySelector('.rem-text').textContent = r.text;
      el.querySelector('.rem-time').textContent = fmtWhen(r.at).replace(/^today /, '');
    }
  }
  dueBox.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-act]');
    const card = e.target.closest('.rem-card');
    if (!b || !card) return;
    if (b.dataset.act === 'done') update(card.dataset.id, { done: true, doneAt: Date.now() });
    else update(card.dataset.id, { at: Date.now() + SNOOZE });
  });

  store.onChange((changes) => { if (changes[KEY]) load().then(drawAll); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) load().then(drawAll); });
  setInterval(() => { drawDue(); if (!panel.hidden) drawList(); }, 15000);
  load().then(drawAll);

  /** For search's "remind me to … at 6pm". */
  async function addReminder(text, at) {
    await load();
    await keep(text, at);
    drawAll();
  }
  return { open, close, addReminder };
}

function toLocalInput(d) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}
