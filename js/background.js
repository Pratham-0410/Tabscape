// Tabscape's background service worker.
//
// Gmail accounts (js/google-widget.js) asks Gmail's inbox feed which email is signed in at
// /u/0, /u/1, … until a number isn't signed in. For that last number Gmail answers with an
// old-style "sign in required" (HTTP Basic auth), and when a page makes the request the browser
// pops up a Username / Password box over the new tab. Requests made here, in the background,
// never show that box: the answer just comes back as "not signed in".

// Second safeguard: take the "sign in required" header off Gmail's feed replies to these requests,
// so there's nothing a browser could show a sign-in box for. Re-added each time this worker starts
// (session rules last until the browser closes). If a browser refuses it, nothing else changes.
const NO_SIGNIN_BOX = {
  id: 1,
  priority: 1,
  action: { type: 'modifyHeaders', responseHeaders: [{ header: 'www-authenticate', operation: 'remove' }] },
  condition: { urlFilter: '|https://mail.google.com/mail/u/*/feed/atom', resourceTypes: ['xmlhttprequest', 'other'] },
};
// Rule 2 was the old Pomodoro site block (removed in 1.3); clearing it frees anyone updating mid-session.
try {
  chrome.declarativeNetRequest?.updateSessionRules({ removeRuleIds: [1, 2], addRules: [NO_SIGNIN_BOX] }).catch(() => {});
} catch { /* not supported: the background request alone already avoids the box */ }

const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;

async function readGmailSlot(u) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 8000);
  try {
    // Don't follow a redirect to Google's sign-in page; a signed-in inbox answers on its own.
    const r = await fetch(`https://mail.google.com/mail/u/${u}/feed/atom`, { credentials: 'include', redirect: 'manual', cache: 'no-store', signal: ctrl.signal });
    if (r.type === 'opaqueredirect' || !r.ok) return null;
    const xml = await r.text();
    // <title>Gmail - Inbox for name@gmail.com</title>
    const email = ((xml.match(/<title>([^<]*)<\/title>/) || [])[1]?.match(EMAIL) || xml.match(EMAIL) || [])[0];
    return email ? { index: u, email } : null;
  } catch {
    return { error: true }; // offline, or took too long: not the same as "nobody signed in here"
  } finally {
    clearTimeout(t);
  }
}

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  // Only Tabscape's own pages ask (content scripts on websites never send this).
  if (msg?.type !== 'gmail-slot' || sender.id !== chrome.runtime.id || sender.tab?.url?.startsWith('http')) return false;
  readGmailSlot(Number(msg.u) | 0).then(reply);
  return true; // reply comes later
});

// Chrome leaves you on the store page after installing, and tabs already open keep the old new tab page.
// Open Tabscape by its own address, so it shows even before Chrome hands new tabs over to it.
chrome.runtime.onInstalled.addListener(({ reason }) => {
  if (reason === 'install') chrome.tabs.create({ url: chrome.runtime.getURL('newtab.html') });
});

// Reminders (js/reminders.js, the pencil button on the new tab): each one not yet done gets an
// alarm. When it goes off, a notification says what it was. An open new tab also shows it.
// Notifications are an optional permission: chrome.notifications is missing until it's allowed.
const REM = 'rem:';
async function syncReminders() {
  const { reminders } = await chrome.storage.local.get('reminders');
  const list = Array.isArray(reminders?.list) ? reminders.list : [];
  const want = new Map(list.filter((r) => !r.done && Number.isFinite(r.at) && r.at > Date.now() - 6e4).map((r) => [REM + r.id, r.at]));
  const have = await chrome.alarms.getAll();
  for (const a of have) if (a.name.startsWith(REM) && (!want.has(a.name) || Math.abs(a.scheduledTime - want.get(a.name)) > 1000)) await chrome.alarms.clear(a.name);
  const names = new Set((await chrome.alarms.getAll()).map((a) => a.name));
  for (const [name, when] of want) if (!names.has(name)) chrome.alarms.create(name, { when: Math.max(when, Date.now() + 500) });
}
async function remindNow(id) {
  const { reminders } = await chrome.storage.local.get('reminders');
  const r = reminders?.list?.find((x) => x.id === id);
  if (!r || r.done || !chrome.notifications) return;
  await chrome.notifications.create(REM + id, {
    // A full address: a plain path would be looked up from this file's folder (js/).
    type: 'basic', iconUrl: chrome.runtime.getURL('assets/icon128.png'), title: 'Reminder', message: r.text, priority: 1,
    buttons: [{ title: 'Snooze 10 min' }, { title: 'Done' }],
  });
}
async function updateReminder(id, patch) {
  const { reminders } = await chrome.storage.local.get('reminders');
  const list = Array.isArray(reminders?.list) ? reminders.list : [];
  const r = list.find((x) => x.id === id);
  if (!r) return;
  Object.assign(r, patch);
  await chrome.storage.local.set({ reminders: { ...reminders, list } });
}
const syncRemSafe = () => syncReminders().catch(() => {});
chrome.storage.onChanged.addListener((changes, area) => { if (area === 'local' && changes.reminders) syncRemSafe(); });
chrome.alarms.onAlarm.addListener((a) => { if (a.name.startsWith(REM)) remindNow(a.name.slice(REM.length)).catch(() => {}); });
function onRemButton(nid, i) {
  if (!nid.startsWith(REM)) return;
  const id = nid.slice(REM.length);
  chrome.notifications.clear(nid);
  updateReminder(id, i === 0 ? { at: Date.now() + 10 * 6e4 } : { done: true, doneAt: Date.now() }).catch(() => {});
}
function onRemClick(nid) {
  if (!nid.startsWith(REM)) return;
  chrome.notifications.clear(nid);
  chrome.tabs.create({}); // a new tab: Tabscape, with the reminder showing
}
// Listen now if notifications are allowed, or as soon as they are, so Snooze and Done work
// straight away. Adding the same listener twice does nothing.
function listenToNotifications() {
  chrome.notifications?.onButtonClicked.addListener(onRemButton);
  chrome.notifications?.onClicked.addListener(onRemClick);
}
listenToNotifications();
chrome.permissions?.onAdded.addListener(listenToNotifications);
syncRemSafe();
chrome.runtime.onStartup.addListener(syncRemSafe);
