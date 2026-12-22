/* ════════════════════════════════════════════════════════════════
   RUSSIAN FOR JENNY — v6  (core: storage, sync, plan, views)
   ════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const App = window.App = window.App || {};
const VERSION = '6.2.5';
const FULL_START = '2026-12-19';          // proper plan starts after mocks
const WARMUP_START = '2026-12-09';
const LS_KEY = 'ru6';
const KEYS = ['meta', 'days', 'lessons', 'cards', 'events', 'custom', 'audioIdx', 'inbox', 'writing', 'settings'];
const FB_CONFIG = {
  apiKey: "AIzaSyAE189ZUFqHC-JQmJn4BF5eDEsN3lArojo",
  authDomain: "russian-learning-e933b.firebaseapp.com",
  databaseURL: "https://russian-learning-e933b-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "russian-learning-e933b",
  storageBucket: "russian-learning-e933b.firebasestorage.app",
  messagingSenderId: "949490334534",
  appId: "1:949490334534:web:b64e74531c803376e1c347"
};
const EVENT_COLORS = ['#ef4444','#f97316','#f59e0b','#eab308','#84cc16','#22c55e','#14b8a6','#06b6d4',
                      '#3b82f6','#6366f1','#8b5cf6','#a855f7','#ec4899','#f43f5e','#ffffff','#94a3b8'];
const MN = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DN = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

/* ───────── utils ───────── */
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const R = s => esc(stressify(s));
const pad = n => String(n).padStart(2, '0');
const toDS = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const dsToDate = ds => { const [y, m, d] = ds.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (ds, n) => { const d = dsToDate(ds); d.setDate(d.getDate() + n); return toDS(d); };
const todayDS = () => toDS(new Date());
const uid = (n = 12) => { const a = 'abcdefghjkmnpqrstuvwxyz23456789'; let s = ''; const r = crypto.getRandomValues(new Uint8Array(n)); for (const x of r) s += a[x % a.length]; return s; };
const fbKey = s => String(s).replace(/[.#$\[\]\/]/g, '_');
const clone = o => o == null ? o : JSON.parse(JSON.stringify(o));
function getPath(o, p) { return p.split('/').reduce((a, k) => (a == null ? undefined : a[k]), o); }
function setPath(o, p, v) {
  const ks = p.split('/'); let cur = o;
  for (let i = 0; i < ks.length - 1; i++) { if (cur[ks[i]] == null || typeof cur[ks[i]] !== 'object') cur[ks[i]] = {}; cur = cur[ks[i]]; }
  const last = ks[ks.length - 1];
  if (v === null || v === undefined) delete cur[last]; else cur[last] = v;
}
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function fmtDate(ds) { const d = dsToDate(ds); return DN[d.getDay()] + ' ' + d.getDate() + ' ' + MN[d.getMonth()]; }
Object.assign(App, { $, esc, R, toDS, dsToDate, addDays, todayDS, uid, fbKey, shuffle, fmtDate, getPath, VERSION, FULL_START, EVENT_COLORS });

/* ───────── local storage ───────── */
let local;
try { local = JSON.parse(localStorage.getItem(LS_KEY) || 'null'); } catch (e) { local = null; }
if (!local) local = { role: null, space: null, cache: {}, pending: {}, prefs: { sound: true }, seen: {} };
local.cache = local.cache || {}; local.pending = local.pending || {}; local.prefs = local.prefs || { sound: true }; local.seen = local.seen || {};
KEYS.forEach(k => { if (!local.cache[k] || typeof local.cache[k] !== 'object') local.cache[k] = {}; });
delete local.cache.audio;
const S = local.cache;
App.S = S; App.local = local;
let persistTimer = null;
function persist(now) {
  clearTimeout(persistTimer);
  const doIt = () => { try { localStorage.setItem(LS_KEY, JSON.stringify(local)); } catch (e) { console.warn('localStorage full?', e); } };
  if (now) doIt(); else persistTimer = setTimeout(doIt, 150);
}
App.persist = persist;

/* ───────── hash links (#join=CODE&as=jenny) ───────── */
(function readHash() {
  const h = new URLSearchParams(location.hash.slice(1));
  const join = h.get('join');
  if (join && /^[a-z0-9-]{16,40}$/.test(join)) {
    if (local.space !== join) { local.space = join; KEYS.forEach(k => S[k] = {}); local.pending = {}; }
    if (h.get('as') === 'jenny' || h.get('as') === 'ari') local.role = h.get('as');
    persist(true);
    history.replaceState(null, '', location.pathname + location.search);
  }
})();

/* ───────── sound ───────── */
let AC = null;
function tone(f, type, dur, vol, delay = 0) {
  if (!local.prefs.sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const o = AC.createOscillator(), g = AC.createGain(); o.connect(g); g.connect(AC.destination); o.type = type;
    const t = AC.currentTime + delay; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.start(t); o.stop(t + dur + 0.05);
  } catch (e) {}
}
const Sound = {
  tap() { tone(480, 'sine', .06, .12); },
  check() { tone(523, 'sine', .12, .18); setTimeout(() => tone(784, 'sine', .18, .14), 80); },
  uncheck() { tone(392, 'sine', .08, .1); },
  open() { tone(440, 'sine', .1, .1); tone(550, 'sine', .12, .08, .06); },
  close() { tone(350, 'sine', .1, .08); },
  complete() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 'sine', .2, .15, i * .1)); },
  right() { tone(660, 'sine', .1, .16); tone(990, 'sine', .16, .12, .07); },
  wrong() { tone(220, 'triangle', .18, .14); },
  word() { tone(600, 'sine', .07, .1); tone(900, 'sine', .09, .08, .05); },
  timerDone() { [523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, 'triangle', .25, .2, i * .12)); },
  tick() { tone(660, 'square', .02, .04); },
};
App.Sound = Sound;

/* ───────── toast ───────── */
let toastT = null;
function toast(msg, ms = 2600) { const t = $('toast'); t.innerHTML = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms); }
App.toast = toast;

/* ═════════════════ SYNC ═════════════════ */
const Sync = App.Sync = {
  db: null, root: null, connected: false, saving: 0, error: null, received: {}, ready: false,
  init() {
    if (!window.firebase) { this.error = null; this.pill(); return; }
    try { firebase.initializeApp(FB_CONFIG); this.db = firebase.database(); }
    catch (e) { console.error(e); this.error = 'Firebase failed to start'; this.pill(); return; }
    this.db.ref('.info/connected').on('value', s => { this.connected = !!s.val(); if (this.connected) this.flush(); this.pill(); });
    if (local.space) this.attach();
    this.pill();
  },
  attach() {
    if (!this.db || !local.space) return;
    if (this.root) KEYS.forEach(k => this.root.child(k).off());
    this.root = this.db.ref('spaces/' + local.space);
    this.received = {}; this.ready = false;
    KEYS.forEach(k => {
      this.root.child(k).on('value', snap => this.apply(k, snap.val()), err => this.fail(err));
    });
  },
  apply(k, val) {
    S[k] = val && typeof val === 'object' ? val : {};
    for (const p in local.pending) if (p === k || p.startsWith(k + '/')) setPath(S, p, clone(local.pending[p]));
    this.received[k] = true;
    if (!this.ready && KEYS.every(x => this.received[x])) { this.ready = true; App.onReady && App.onReady(); }
    if (this.error && this.error.startsWith('Locked')) this.error = null;
    persist(); App.scheduleRender(k); this.pill();
  },
  write(path, val) {
    val = val === undefined ? null : clone(val);
    if (!path.startsWith('audio/')) setPath(S, path, clone(val));   // recordings are cached separately, not in S
    KEYS.forEach(k => { if (!S[k] || typeof S[k] !== 'object') S[k] = {}; });
    // a parent write supersedes pending child writes
    for (const p in local.pending) if (p.startsWith(path + '/')) delete local.pending[p];
    local.pending[path] = val;
    persist(true); App.scheduleRender(path.split('/')[0]);
    this.push(path, val);
  },
  update(obj) { Object.keys(obj).forEach(p => this.write(p, obj[p])); },
  push(path, val) {
    if (!this.root) { this.pill(); return; }
    this.saving++; this.pill();
    const sent = JSON.stringify(val);
    this.root.child(path).set(val).then(() => {
      if (JSON.stringify(local.pending[path]) === sent) delete local.pending[path];
      persist();
    }).catch(err => this.fail(err)).finally(() => { this.saving = Math.max(0, this.saving - 1); this.pill(); });
  },
  flush() { Object.keys(local.pending).forEach(p => this.push(p, local.pending[p])); },
  fail(err) {
    console.warn('sync error', err);
    const msg = String(err && (err.code || err.message) || err);
    this.error = /permission/i.test(msg) ? 'Locked — the database rules need updating' : 'Sync error: ' + msg;
    this.pill();
  },
  pending() { return Object.keys(local.pending).length; },
  pill() {
    const el = $('sync-pill'), lab = $('sync-label'); if (!el) return;
    el.className = 'sync-pill';
    if (!local.space) { lab.textContent = 'Not paired'; el.classList.add('offline'); return; }
    if (this.error) { el.classList.add('error'); lab.textContent = 'Sync off'; return; }
    if (!this.db) { el.classList.add('offline'); lab.textContent = 'On phone only'; return; }
    if (!this.connected) { el.classList.add('offline'); lab.textContent = this.pending() ? 'Offline · ' + this.pending() + ' to send' : 'Offline'; return; }
    if (this.saving || this.pending()) { el.classList.add('saving'); lab.textContent = 'Saving…'; return; }
    el.classList.add('ok'); lab.textContent = 'Synced';
  },
  async once(path) {
    if (!this.root) throw new Error('not connected');
    const snap = await this.root.child(path).once('value'); return snap.val();
  },
};
const write = (p, v) => Sync.write(p, v);
App.write = write;

/* ═════════════════ AUDIO (recordings + text-to-speech) ═════════════════ */
const memAudio = {};
/* Android WebView wrappers (Hermit etc.) have no text-to-speech, speech recognition or reliable offline mode */
const IN_WRAPPER = /; wv\)/.test(navigator.userAgent) || !('speechSynthesis' in window);
App.IN_WRAPPER = IN_WRAPPER;
const Voice = App.Voice = {
  voice: null, all: [], loaded: false,
  cloud: false,      // true once we know this phone can't speak Russian itself → use the online voice
  init() {
    try { this.cloud = localStorage.getItem('ru6_cloudtts') === '1'; } catch (e) {}
    if (!('speechSynthesis' in window)) return;
    const load = () => { this.all = speechSynthesis.getVoices() || []; if (this.all.length) this.loaded = true; this.voice = this.pick(); };
    load(); speechSynthesis.onvoiceschanged = load;
  },
  pick() {
    const ru = this.all.filter(v => /^ru([-_]|$)/i.test(v.lang) || /russian|русск/i.test(v.name));
    return ru.find(v => /google/i.test(v.name)) || ru.find(v => /milena|yuri|katya/i.test(v.name)) || ru[0] || null;
  },
  setCloud(on) { this.cloud = on; try { localStorage.setItem('ru6_cloudtts', on ? '1' : ''); } catch (e) {} },
  cache: {},
  async speakCloud(text, rate = 0.85) {
    const base = pushUrl(); if (!base) return false;
    const q = plain(text).replace(/[«»]/g, '').trim(); if (!q) return true;
    try {
      let src = this.cache[q];
      if (!src) {
        const r = await fetch(`${base}/tts?q=${encodeURIComponent(q)}`); if (!r.ok) throw new Error('tts ' + r.status);
        src = this.cache[q] = URL.createObjectURL(await r.blob());
      }
      if (currentAudio) { try { currentAudio.pause(); } catch (e) {} }
      const a = currentAudio = new Audio(src); a.playbackRate = Math.max(0.5, Math.min(1, rate / 0.85)); a.preservesPitch = true;
      await a.play(); return true;
    } catch (e) { console.warn('cloud tts', e); return false; }
  },
  speak(text, rate = 0.85) {
    const noSynth = !('speechSynthesis' in window);
    // no Russian voice on this phone (or we found out earlier it stays silent) → online voice
    if (this.cloud || noSynth || (this.loaded && !this.voice)) {
      this.speakCloud(text, rate).then(ok => {
        if (!ok) toast(IN_WRAPPER ? 'No Russian voice inside Hermit-style apps. Open the app in Chrome and use ⋮ → Add to Home screen instead.' : 'This phone can’t read Russian aloud — see ⚙ Settings → Russian voice', 5000);
      });
      return;
    }
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(plain(text).replace(/[«»]/g, ''));
      u.lang = 'ru-RU'; u.rate = rate; if (this.voice) u.voice = this.voice;
      let started = false; const my = this.seq = (this.seq || 0) + 1;
      u.onstart = () => { started = true; };
      u.onerror = e => { if (!started && my === this.seq && !['interrupted', 'canceled', 'not-allowed'].includes(e.error)) { this.setCloud(true); this.speakCloud(text, rate); } };
      speechSynthesis.speak(u);
      // some phones accept the text but never say anything — fall back to the online voice
      setTimeout(() => { if (!started && my === this.seq && !speechSynthesis.speaking) { speechSynthesis.cancel(); this.setCloud(true); this.speakCloud(text, rate); } }, 2500);
    } catch (e) { console.warn(e); this.speakCloud(text, rate); }
  },
};
function audioKey(itemId) { return fbKey(itemId); }
function recInfo(itemId) { return S.audioIdx[audioKey(itemId)] || {}; }
async function getRecording(itemId, who) {
  const key = audioKey(itemId) + '__' + who;
  if (memAudio[key]) return memAudio[key];
  try { const c = localStorage.getItem('ru6a_' + key); if (c) return (memAudio[key] = c); } catch (e) {}
  const data = await Sync.once('audio/' + key);
  if (data) { memAudio[key] = data; try { localStorage.setItem('ru6a_' + key, data); } catch (e) {} }
  return data;
}
let currentAudio = null;
async function playData(data) {
  if (currentAudio) { try { currentAudio.pause(); } catch (e) {} }
  currentAudio = new Audio(data); await currentAudio.play();
}
/* Play the best audio for an item: Jenny's voice → Ari's voice → text-to-speech */
async function say(itemId, text, opts = {}) {
  const info = itemId ? recInfo(itemId) : {};
  const order = opts.who ? [opts.who] : ['jenny', 'ari'];
  for (const who of order) {
    if (info[who]) {
      try { const d = await getRecording(itemId, who); if (d) { await playData(d); return who; } } catch (e) { console.warn(e); }
    }
  }
  if (opts.who) { toast('Couldn’t load that recording (offline?)'); return null; }
  Voice.speak(text, opts.rate);
  return 'tts';
}
async function saveRecording(itemId, who, dataUrl, mime) {
  const key = audioKey(itemId) + '__' + who;
  memAudio[key] = dataUrl; try { localStorage.setItem('ru6a_' + key, dataUrl); } catch (e) {}
  write('audio/' + key, dataUrl);
  write('audioIdx/' + audioKey(itemId) + '/' + who, Date.now());
}
Object.assign(App, { say, saveRecording, recInfo, playData, getRecording });

/* ═════════════════ ITEMS (curriculum + custom + Jenny) ═════════════════ */
function getItem(id) {
  if (ITEM_BY_ID[id]) return ITEM_BY_ID[id];
  if (id.startsWith('c_')) { const c = S.custom[id.slice(2)]; if (c) return { id, kind: 'custom', ru: c.ru, en: c.en, by: c.by }; }
  if (id.startsWith('i_')) { const m = S.inbox[id.slice(2)]; if (m) return { id, kind: 'jennyphrase', ru: m.ru, en: m.en, by: 'jenny' }; }
  return null;
}
App.getItem = getItem;

/* ═════════════════ FLASHCARDS (FSRS) ═════════════════ */
const F = window.FSRS ? FSRS.fsrs({ request_retention: 0.9, maximum_interval: 365, enable_fuzz: true }) : null;
function toFs(c) { return { due: new Date(c.due), stability: c.s || 0, difficulty: c.d || 0, elapsed_days: c.ed || 0, scheduled_days: c.sd || 0, reps: c.r || 0, lapses: c.l || 0, state: c.st || 0, last_review: c.lr ? new Date(c.lr) : undefined }; }
function fromFs(k) { return { due: +k.due, s: k.stability, d: k.difficulty, ed: k.elapsed_days, sd: k.scheduled_days, r: k.reps, l: k.lapses, st: k.state, lr: k.last_review ? +k.last_review : 0 }; }
function addCards(list) {
  const now = Date.now(); const upd = {};
  list.forEach((c, i) => { if (!S.cards[c.id]) upd['cards/' + c.id] = { item: c.item, dir: c.dir, due: now + i, s: 0, d: 0, ed: 0, sd: 0, r: 0, l: 0, st: 0, lr: 0, added: now }; });
  Sync.update(upd);
  return Object.keys(upd).length;
}
function previewRatings(card) {
  if (!F) return null;
  const r = F.repeat(toFs(card), new Date()); const out = {};
  [1, 2, 3, 4].forEach(g => out[g] = r[g].card);
  return out;
}
function rateCard(id, grade) {
  const c = S.cards[id]; if (!c || !F) return;
  const r = F.repeat(toFs(c), new Date())[grade].card;
  write('cards/' + id, Object.assign({}, c, fromFs(r)));
  const ds = todayDS(); const d = S.days[ds] || {};
  write('days/' + ds + '/reviews', (d.reviews || 0) + 1);
  if (c.st === 0) write('days/' + ds + '/newSeen', (d.newSeen || 0) + 1);
}
const NEW_PER_DAY = 15;
function dueCards() {
  const now = Date.now(), endOfToday = dsToDate(addDays(todayDS(), 1)).getTime();
  const all = Object.entries(S.cards).filter(([id, c]) => getItem(c.item));
  const reviews = all.filter(([, c]) => c.st !== 0 && c.due <= Math.max(now, c.st === 2 ? endOfToday - 1 : now)).sort((a, b) => a[1].due - b[1].due);
  const newLeft = Math.max(0, NEW_PER_DAY - ((S.days[todayDS()] || {}).newSeen || 0));
  const fresh = all.filter(([, c]) => c.st === 0).sort((a, b) => a[1].due - b[1].due).slice(0, newLeft);
  return { reviews, fresh, count: reviews.length + fresh.length };
}
function fmtInterval(due) {
  const m = Math.round((+due - Date.now()) / 60000);
  if (m < 60) return Math.max(1, m) + 'm'; const h = Math.round(m / 60); if (h < 24) return h + 'h';
  const d = Math.round(h / 24); if (d < 31) return d + 'd'; const mo = Math.round(d / 30); return mo < 12 ? mo + 'mo' : Math.round(mo / 12) + 'y';
}
Object.assign(App, { addCards, rateCard, dueCards, previewRatings, fmtInterval });

/* ═════════════════ CURRICULUM STATE ═════════════════ */
const unitStage = id => (UNIT_BY_ID[id] || {}).stage || 0;
const isLearned = id => !!(S.lessons[id] && S.lessons[id].learned);
const isPractised = id => !!(S.lessons[id] && S.lessons[id].practised);
function nextUnit(skip = []) { return CORE_ORDER.find(id => !isLearned(id) && !skip.includes(id)) || null; }
function toPractiseUnit(extraLearned = []) {
  const learned = CORE_ORDER.filter(id => (isLearned(id) || extraLearned.includes(id)) && unitStage(id) > 0 && !isPractised(id));
  return learned.length ? learned[learned.length - 1] : null;
}
function currentStage() {
  const n = nextUnit(); if (n) return unitStage(n);
  return STAGES[STAGES.length - 1].id;
}
function focusUnit() {
  const learned = CORE_ORDER.filter(isLearned);
  return learned.length ? learned[learned.length - 1] : CORE_ORDER[0];
}
function busyOn(ds) { const b = S.settings.busyUntil; return !!b && ds <= b && ds >= (S.settings.busyFrom || '0000'); }
Object.assign(App, { isLearned, isPractised, nextUnit, toPractiseUnit, currentStage, focusUnit, unitStage, busyOn });

/* ═════════════════ DAY PLANS ═════════════════ */
function tLearn(u, opts = {}) {
  const U = UNIT_BY_ID[u];
  return { id: 'learn_' + u, type: 'learn', unit: u, icon: U.bonus ? '🎄' : '📘', name: (U.bonus ? 'Bonus: ' : 'Lesson: ') + U.title, ru: U.ru,
    desc: U.stage === 0 ? 'Short warm-up lesson — listen, repeat, build.' : 'Learn the frame, build sentences, say them out loud.', min: opts.min || (U.stage === 0 ? 6 : 10) };
}
function tMission(u) { const U = UNIT_BY_ID[u]; return { id: 'mission_' + u, type: 'tick', unit: u, icon: '💜', name: 'Mission with Jenny', desc: U.mission, min: 5 }; }
function tPractise(u) { const U = UNIT_BY_ID[u]; return { id: 'practise_' + u, type: 'practise', unit: u, icon: '🔁', name: 'Practise: ' + U.title, ru: U.ru, desc: 'Build, listen and speak — mixed with older stuff.', min: 10 }; }
function tWrite(u) {
  const U = UNIT_BY_ID[u];
  const f = (U.frames || [])[0];
  const prompt = U.write || (f ? `Write 3 of your own sentences with «${plain(f.ru)}» and send them to Jenny to check.` : 'Write 3 sentences using today’s phrases and send them to Jenny to check.');
  return { id: 'write_' + u, type: 'write', unit: u, icon: '✍️', name: 'Write it for Jenny', desc: prompt, min: 5 };
}
function tCards(min = 8, desc = 'Everything that’s due today. Say each one out loud.') { return { id: 'cards', type: 'cards', icon: '🃏', name: 'Flashcards', desc, min }; }
function planFor(ds, ctx) {
  const t = [];
  const dow = dsToDate(ds).getDay();
  const stage = ctx.next ? unitStage(ctx.next) : 3;
  if (busyOn(ds)) return [tCards(8, 'Busy mode — just keep your cards ticking over. That’s a full day.')];
  if (ds < FULL_START) {
    if (ctx.next && unitStage(ctx.next) === 0) { t.push(tLearn(ctx.next)); t.push(tCards(4, 'Today’s new phrases plus anything due. Say each one out loud.')); t.push(tMission(ctx.next)); }
    else { t.push(tCards(6)); t.push({ id: 'lifelines', type: 'tick', icon: '🛟', name: 'Use your lifelines', desc: 'Use at least 3 lifeline phrases with Jenny today (не понимаю, повтори, как сказать…?).', min: 5 }); }
  } else {
    t.push(tCards());
    const learnDay = () => { if (ctx.next) { t.push(tLearn(ctx.next)); t.push(tMission(ctx.next)); } else t.push(tListen(stage)); };
    switch (dow) {
      case 1: case 3: learnDay(); break;
      case 2: case 4: if (ctx.toPractise) { t.push(tPractise(ctx.toPractise)); t.push(tWrite(ctx.toPractise)); } else learnDay(); break;
      case 5: t.push({ id: 'review', type: 'review', icon: '🧩', name: 'Weekly mix-up', desc: 'A quick quiz mixing everything you’ve learned so far.', min: 8 });
              t.push({ id: 'listen', type: 'tick', icon: '🎧', name: 'Quick listen', desc: LISTENING[Math.min(stage, 3)], min: 10, timer: 600 }); break;
      case 6: { const m = CHAT_MINUTES[Math.min(stage, 3)];
              t.push({ id: 'chat', type: 'tick', icon: '🗣️', name: `Russian-only chat (${m} min)`, desc: 'Only Russian with Jenny. Lifelines allowed: «Как сказать…?», «Повтори», «Медленнее».', min: m, timer: m * 60 });
              t.push({ id: 'askchallenge', type: 'tick', icon: '🎯', name: 'Get a challenge from Jenny', desc: 'Ask Jenny to send you a challenge in the app (Jenny mode → Send).', min: 2 }); break; }
      case 0: t.push(tListen(stage)); if (ctx.toPractise) t.push(Object.assign(tPractise(ctx.toPractise), { optional: true, name: 'Catch-up (optional): ' + UNIT_BY_ID[ctx.toPractise].title })); break;
    }
  }
  const md = ds.slice(5);
  UNITS.filter(u => u.bonus).forEach(u => {
    const inWin = u.from <= u.to ? (md >= u.from && md <= u.to) : (md >= u.from || md <= u.to);
    if (inWin && !isLearned(u.id) && !ctx.bonusDone) t.push(tLearn(u.id, { min: 6 }));
  });
  return t;
}
function tListen(stage) { return { id: 'listen', type: 'tick', icon: '🎧', name: 'Listening', desc: LISTENING[Math.min(stage, 3)], min: 15, timer: 900 }; }
function challengeTasks(ds) {
  return Object.entries(S.inbox).filter(([, m]) => m.type === 'challenge' && (m.day === ds || (!m.done && ds === todayDS() && (m.day || '') <= ds)))
    .map(([id, m]) => ({ id: 'ch_' + id, type: 'challenge', msg: id, icon: '🎯', name: 'Jenny’s challenge', desc: m.text, min: 5, jenny: true, optional: true }));
}
let frozenFor = null;
/* Today's plan is frozen once real data has loaded, so finishing a lesson doesn't change the list. */
function todayPlan() {
  const ds = todayDS(); const d = S.days[ds];
  let base;
  if (busyOn(ds)) base = planFor(ds, { hasCards: true });          // busy mode wins over a plan frozen earlier today
  else if (d && d.plan) base = Object.values(d.plan).sort((a, b) => a.o - b.o);
  else {
    base = planFor(ds, { next: nextUnit(), toPractise: toPractiseUnit(), hasCards: Object.keys(S.cards).length > 0 || isLearned('w1') });
    if (canFreeze() && frozenFor !== ds) { frozenFor = ds; const obj = {}; base.forEach((t, i) => obj[t.id] = Object.assign({}, t, { o: i })); write('days/' + ds + '/plan', obj); }
  }
  return base.concat(challengeTasks(ds));
}
function canFreeze() { return !!local.role && local.role === 'ari' && (Sync.ready || !Sync.root || Sync.error); }
function planForDay(ds) {
  const t = todayDS();
  if (ds === t) return todayPlan();
  const d = S.days[ds];
  if (ds < t) return d && d.plan ? Object.values(d.plan).sort((a, b) => a.o - b.o).concat(challengeTasks(ds)) : [];
  return projection()[ds] || [];
}
let projCache = null, projKey = '';
function projection() {
  const key = JSON.stringify([todayDS(), S.lessons, S.settings]);
  if (projCache && key === projKey) return projCache;
  const today = todayDS(); const plan = todayPlan(); const out = {};
  const learnedSim = [];
  plan.forEach(t => { if (t.type === 'learn' && !UNIT_BY_ID[t.unit].bonus) learnedSim.push(t.unit); });
  let practisedSim = plan.filter(t => t.type === 'practise').map(t => t.unit);
  const sim = { next: nextUnit(learnedSim), toPractise: null };
  const lp = () => { const l = CORE_ORDER.filter(id => (isLearned(id) || learnedSim.includes(id)) && unitStage(id) > 0 && !isPractised(id) && !practisedSim.includes(id)); return l.length ? l[l.length - 1] : null; };
  sim.toPractise = lp();
  let bonusDone = false;
  for (let i = 1; i <= 400; i++) {
    const ds = addDays(today, i);
    const p = planFor(ds, { next: sim.next, toPractise: sim.toPractise, hasCards: true, bonusDone });
    p.forEach(t => {
      if (t.type === 'learn') { if (UNIT_BY_ID[t.unit].bonus) bonusDone = true; else { learnedSim.push(t.unit); sim.next = nextUnit(learnedSim); } }
      if (t.type === 'practise' && !t.optional) practisedSim.push(t.unit);
    });
    sim.toPractise = lp();
    p.stage = sim.next ? unitStage(sim.next) : STAGES.length - 1;
    out[ds] = p;
  }
  projCache = out; projKey = key;
  return out;
}
function taskDone(ds, t) {
  const d = S.days[ds] || {}; const ticks = d.tasks || {};
  if (ticks[t.id]) return true;
  if (t.type === 'learn') return isLearned(t.unit) && (S.lessons[t.unit].learnedOn || '') <= ds;
  if (t.type === 'practise') return isPractised(t.unit) && (S.lessons[t.unit].practisedOn || '') <= ds;
  if (t.type === 'challenge') return !!(S.inbox[t.msg] || {}).done;
  if (t.type === 'cards' && ds === todayDS()) {
    if (dueCards().count > 0 || !Object.keys(S.cards).length) return false;
    // don't count it as done while today's lesson (which adds new cards) is still to do
    return !todayPlan().some(x => x.type === 'learn' && !UNIT_BY_ID[x.unit].bonus && !isLearned(x.unit));
  }
  return false;
}
function dayStatus(ds) {
  const d = S.days[ds] || {};
  if (ds === todayDS()) {
    const plan = todayPlan().filter(t => !t.optional);
    const full = plan.length > 0 && plan.every(t => taskDone(ds, t));
    return full ? 'full' : (d.mark ? 'partial' : (d.full ? 'full' : null));
  }
  if (d.full) return 'full';
  if (d.mark) return 'partial';
  return null;
}
/* keep days/<today>/full in step so other days + Jenny's phone see it */
function syncTodayStatus() {
  if (local.role !== 'ari') return;
  const ds = todayDS();
  // one-off: exam week 14–18 Dec 2026 → flashcards only, full plan back on Sat 19th
  if (canFreeze() && Sync.ready && !S.settings.examBreakDec26 && ds >= '2026-12-14' && ds <= '2026-12-18') {
    write('settings/examBreakDec26', true); write('settings/busyUntil', '2026-12-18'); write('settings/busyFrom', ds);
  }
  const plan = todayPlan().filter(t => !t.optional);
  const full = plan.length > 0 && plan.every(t => taskDone(ds, t));
  const d = S.days[ds] || {};
  if (!!d.full !== full) { write('days/' + ds + '/full', full || null); if (full) { Sound.complete(); toast('🎉 Day complete!'); } }
  if (full && !d.toldJenny) { write('days/' + ds + '/toldJenny', true); App.notify('jenny', 'dayDone', 'Ari finished his Russian today ✅', `🔥 ${streak()} day streak — tell him well done!`); }
  const st = streak(); if ((S.meta || {}).streak !== st) write('meta/streak', st);
}
function streak() {
  let s = 0; let ds = todayDS();
  if (!dayStatus(ds)) ds = addDays(ds, -1);
  while (dayStatus(ds) && ds >= WARMUP_START) { s++; ds = addDays(ds, -1); }
  return s;
}
function longestStreak() {
  const ds0 = WARMUP_START; let best = 0, cur = 0;
  for (let ds = ds0; ds <= todayDS(); ds = addDays(ds, 1)) { if (dayStatus(ds)) { cur++; best = Math.max(best, cur); } else cur = 0; }
  return best;
}
Object.assign(App, { planForDay, todayPlan, taskDone, dayStatus, streak, projection });

/* ═════════════════ RENDER SCHEDULING ═════════════════ */
let activeView = 'today', renderPending = false, sheetRenderer = null;
App.scheduleRender = function () {
  if (renderPending) return; renderPending = true;
  requestAnimationFrame(() => { renderPending = false; renderAll(); });
};
function hasFocus(el) { const a = document.activeElement; return a && el && el.contains(a) && /INPUT|TEXTAREA/.test(a.tagName); }
function renderAll() {
  if (!local.role || !local.space) { renderOnboarding(); return; }
  syncTodayStatus();
  const v = $('view-' + activeView);
  if (!hasFocus(v)) VIEWS[activeView] && VIEWS[activeView]();
  if (sheetRenderer && $('sheet').classList.contains('open') && !hasFocus($('sheet'))) sheetRenderer();
  if (App.subRenderer && $('subpage').classList.contains('open') && !hasFocus($('subpage'))) App.subRenderer();
  renderNav();
  Sync.pill();
  updateBadge();
}
App.renderAll = renderAll;

/* ═════════════════ NAV ═════════════════ */
const NAV_ARI = [['today', '⭐', 'TODAY'], ['cal', '📅', 'CALENDAR'], ['learn', '📘', 'LEARN'], ['words', '📖', 'WORDS'], ['progress', '📈', 'PROGRESS']];
const NAV_JENNY = [['jhome', '🙋‍♂️', 'ARI'], ['jsend', '💌', 'SEND'], ['jcheck', '✅', 'CHECK'], ['jrecord', '🎙️', 'RECORD'], ['cal', '📅', 'CALENDAR']];
const TITLES = { today: 'Сегодня', cal: 'Календарь', learn: 'Учиться', words: 'Слова', progress: 'Прогресс', jhome: 'Привет, Женя!', jsend: 'Отправить', jcheck: 'Проверить', jrecord: 'Записать' };
function renderNav() {
  const nav = local.role === 'jenny' ? NAV_JENNY : NAV_ARI;
  const badge = { jcheck: Object.values(S.writing).filter(w => !w.review).length, today: unseenInbox().length };
  $('bottom-nav').innerHTML = nav.map(([id, ic, lab]) => `<button class="nav-btn${activeView === id ? ' active' : ''}" onclick="App.go('${id}')">
    <div class="nav-indicator"></div><div class="nav-icon">${ic}</div><div class="nav-label">${lab}</div>${badge[id] ? `<div class="nav-badge">${badge[id]}</div>` : ''}</button>`).join('');
  $('topbar-title').textContent = TITLES[activeView] || '';
}
App.go = function (v) {
  if (v !== activeView) Sound.tap();
  activeView = v;
  document.querySelectorAll('.view').forEach(el => el.classList.toggle('active', el.id === 'view-' + v));
  VIEWS[v] && VIEWS[v](); renderNav();
};

/* ═════════════════ ONBOARDING ═════════════════ */
function renderOnboarding() {
  $('bottom-nav').innerHTML = '';
  $('topbar-title').textContent = 'Русский';
  document.querySelectorAll('.view').forEach(el => el.classList.toggle('active', el.id === 'view-today'));
  const v = $('view-today');
  if (!local.role) {
    v.innerHTML = `<div class="onboard">
      <div class="big-ru gold">Привет! 👋</div>
      <div class="step-text" style="margin-top:8px">This is Ari's Russian app — rebuilt. Who's using this phone?</div>
      <div class="who"><button onclick="App.setRole('ari')"><span>🙋‍♂️</span>Ari</button><button onclick="App.setRole('jenny')"><span>🙋‍♀️</span>Jenny</button></div>
      <div class="step-text small" style="margin-top:22px">Jenny gets her own mode: send Ari phrases and challenges, check his writing, record her voice for his flashcards and see how he's doing.</div>
    </div>`;
    return;
  }
  // role chosen but no space yet
  if (local.role === 'ari') {
    v.innerHTML = `<div class="onboard">
      <div class="step-title">Set up syncing</div>
      <div class="step-text">Your phone and Jenny's share a private space. Start a new one (you can invite Jenny next), or type a code you already have.</div>
      <button class="btn" style="margin-top:20px" onclick="App.createSpace()">✨ Start fresh</button>
      <div class="sec-label">Already have a code?</div>
      <button class="btn ghost" onclick="App.pasteInvite()">📋 Paste my link</button>
      <div class="row" style="margin-top:10px"><input class="input grow" id="join-code" placeholder="ru-xxxxxxxxxxxxxxxx" autocapitalize="off" autocomplete="off"><button class="btn small" onclick="App.joinSpace()">Join</button></div>
      <button class="btn ghost" style="margin-top:22px" onclick="App.setRole(null)">‹ Back</button>
    </div>`;
  } else {
    v.innerHTML = `<div class="onboard">
      <div class="step-title">Привет, Женя! 💜</div>
      <div class="step-text">Ask Ari to send you the invite link from his app (Settings → Invite Jenny) and open it on this phone. Or paste the code here:</div>
      <button class="btn purple" style="margin-top:16px" onclick="App.pasteInvite()">📋 Paste invite link</button>
      <div class="small muted" style="margin:14px 0 8px">…or type the code:</div>
      <div class="row"><input class="input grow" id="join-code" placeholder="ru-xxxxxxxxxxxxxxxx" autocapitalize="off" autocomplete="off"><button class="btn small purple" onclick="App.joinSpace()">Join</button></div>
      <button class="btn ghost" style="margin-top:22px" onclick="App.setRole(null)">‹ Back</button>
    </div>`;
  }
}
App.setRole = function (r) { Sound.tap(); local.role = r; persist(true); boot2(); };
App.createSpace = function () {
  local.space = 'ru-' + uid(16); KEYS.forEach(k => S[k] = {}); persist(true);
  Sync.attach();
  write('meta/created', Date.now()); write('meta/version', VERSION); write('meta/start', WARMUP_START); write('meta/fullStart', FULL_START);
  boot2();
  setTimeout(() => App.importOld(true), 800);
};
App.pasteInvite = async function () {
  let text = '';
  try { text = await navigator.clipboard.readText(); } catch (e) {}
  const m = /join=([a-z0-9-]{16,40})/i.exec(text || '') || /\b(ru-[a-z0-9]{16})\b/i.exec(text || '');
  if (!m) { toast('No invite link found — copy the link from Ari’s message first, or type the code', 5000); return; }
  $('join-code').value = m[1].toLowerCase(); App.joinSpace();
};
App.joinSpace = function () {
  const code = ($('join-code').value || '').trim().toLowerCase();
  if (!/^[a-z0-9-]{16,40}$/.test(code)) { toast('That code doesn’t look right'); return; }
  local.space = code; KEYS.forEach(k => S[k] = {}); local.pending = {}; persist(true); Sync.attach(); boot2();
};

/* ═════════════════ IMPORT OLD (v5) DATA ═════════════════ */
const OLD_VOCAB = [[['Привет','Hi'],['Пока','Bye'],['Да','Yes'],['Нет','No'],['Спасибо','Thank you']],[['Пожалуйста','Please / Welcome'],['Хорошо','Good / OK'],['Плохо','Bad'],['Я','I'],['Ты','You']],[['Он / Она','He / She'],['Мы','We'],['Они','They'],['Есть','There is'],['Дом','House']],[['Вода','Water'],['Еда','Food'],['Время','Time'],['День','Day'],['Ночь','Night']],[['Иду','I go (walking)'],['Еду','I go (vehicle)'],['Говорю','I speak'],['Понимаю','I understand'],['Знаю','I know']],[['Хочу','I want'],['Могу','I can'],['Люблю','I love'],['Думаю','I think'],['Вижу','I see']],[['Большой','Big'],['Маленький','Small'],['Красивый','Beautiful'],['Новый','New'],['Старый','Old']],[['Сегодня','Today'],['Завтра','Tomorrow'],['Вчера','Yesterday'],['Сейчас','Now'],['Потом','Later']],[['Магазин','Shop'],['Улица','Street'],['Город','City'],['Страна','Country'],['Работа','Work']],[['Семья','Family'],['Мама','Mum'],['Папа','Dad'],['Друг','Friend (m)'],['Подруга','Friend (f)']],[['Читаю','I read'],['Пишу','I write'],['Слушаю','I listen'],['Смотрю','I watch'],['Учусь','I study']],[['Нравится','I like'],['Интересно','Interesting'],['Скучно','Boring'],['Важно','Important'],['Трудно','Difficult']],[['Помогать','To help'],['Встречать','To meet'],['Ждать','To wait'],['Спрашивать','To ask'],['Отвечать','To answer']],[['Утро','Morning'],['Вечер','Evening'],['Неделя','Week'],['Месяц','Month'],['Год','Year']],[['Много','A lot'],['Мало','A little'],['Очень','Very'],['Совсем','Completely'],['Почти','Almost']],[['Погода','Weather'],['Дождь','Rain'],['Снег','Snow'],['Солнце','Sun'],['Ветер','Wind']],[['Поезд','Train'],['Самолёт','Plane'],['Машина','Car'],['Автобус','Bus'],['Метро','Metro']],[['Деньги','Money'],['Цена','Price'],['Дорого','Expensive'],['Дёшево','Cheap'],['Платить','To pay']],[['Больной','Sick'],['Здоровый','Healthy'],['Врач','Doctor'],['Больница','Hospital'],['Лекарство','Medicine']],[['Книга','Book'],['Фильм','Film'],['Музыка','Music'],['Песня','Song'],['Игра','Game']],[['Кухня','Kitchen'],['Ванная','Bathroom'],['Спальня','Bedroom'],['Гостиная','Living room'],['Окно','Window']],[['Несмотря на','Despite'],['Хотя','Although'],['Поэтому','Therefore'],['Однако','However'],['Кроме того','Besides']],[['Согласен','I agree'],['Не согласен','I disagree'],['Возможно','Perhaps'],['Конечно','Of course'],['Наверное','Probably']],[['Предлагать','To suggest'],['Решать','To decide'],['Объяснять','To explain'],['Описывать','To describe'],['Сравнивать','To compare']],[['Успех','Success'],['Неудача','Failure'],['Возможность','Opportunity'],['Проблема','Problem'],['Решение','Solution']],[['Чувствовать','To feel'],['Казаться','To seem'],['Становиться','To become'],['Оставаться','To remain'],['Происходить','To happen']],[['Несправедливый','Unfair'],['Справедливый','Fair'],['Общество','Society'],['Право','Right/Law'],['Свобода','Freedom']],[['Подходить','To approach/suit'],['Достигать','To achieve'],['Преодолевать','To overcome'],['Развиваться','To develop'],['Совершенствовать','To perfect']],[['Взаимодействие','Interaction'],['Сотрудничество','Cooperation'],['Соглашение','Agreement'],['Противоречие','Contradiction'],['Последствие','Consequence']]];
let importing = false;
App.importOld = async function (silent) {
  if (!Sync.db) { if (!silent) toast('Not connected'); return; }
  if (importing || (silent && S.meta && S.meta.imported)) return;
  importing = true;
  try {
    const snap = await Sync.db.ref('progress').once('value'); const old = snap.val();
    if (!old) { if (!silent) toast('No old data found'); write('meta/imported', 'none'); return; }
    let ev = 0, cw = 0, rec = 0;
    Object.entries(old.events || {}).forEach(([ds, list]) => {
      (Array.isArray(list) ? list : Object.values(list || {})).forEach(e => { if (e && e.text) { write(`events/${ds}/${uid(10)}`, { text: e.text, color: e.color || '#8b5cf6', by: 'ari' }); ev++; } });
    });
    const customIds = {};
    (old.customVocab || []).forEach((w, i) => { if (w && w.r) { const id = uid(10); customIds['c' + i] = id; write('custom/' + id, { ru: w.r, en: w.e || '', by: 'ari', ts: Date.now() }); cw++; } });
    Object.entries(old.vocabAudio || {}).forEach(([k, data]) => {
      if (!data) return; let item = null;
      if (customIds[k]) item = 'c_' + customIds[k];
      else { const m = /^w(\d+)_(\d+)$/.exec(k); if (m && OLD_VOCAB[+m[1]] && OLD_VOCAB[+m[1]][+m[2]]) { const w = OLD_VOCAB[+m[1]][+m[2]]; const id = uid(10); write('custom/' + id, { ru: w[0], en: w[1], by: 'ari', ts: Date.now(), old: true }); item = 'c_' + id; cw++; } }
      if (item) { saveRecording(item, 'ari', data, (/^data:([^;]+)/.exec(data) || [])[1] || 'audio/webm'); rec++; }
    });
    write('meta/imported', Date.now());
    toast(`Kept from the old app: ${ev} events, ${cw} words, ${rec} recordings`, 4500);
  } catch (e) {
    console.warn(e);
    write('meta/imported', null);
    if (!silent || /permission/i.test(String(e))) toast('Couldn’t read the old data yet — fix the database rules, then Settings → Import old data', 5000);
  } finally { importing = false; }
};

/* ═════════════════ TODAY (Ari) ═════════════════ */
function unseenInbox() { return Object.entries(S.inbox).filter(([id, m]) => m.type !== 'challenge' && !m.seen).sort((a, b) => b[1].ts - a[1].ts); }
function unseenReviews() { return Object.entries(S.writing).filter(([, w]) => w.review && !w.reviewSeen); }
const VIEWS = {};
VIEWS.today = function () {
  const ds = todayDS(); const d = dsToDate(ds);
  const plan = todayPlan();
  const req = plan.filter(t => !t.optional); const doneN = req.filter(t => taskDone(ds, t)).length;
  const pct = req.length ? Math.round(doneN / req.length * 100) : 0;
  const stage = STAGES[currentStage()] || STAGES[0];
  const due = dueCards().count;
  const warm = ds < FULL_START;
  let h = `<div class="hero">
    <div class="hero-date">${DN[d.getDay()]}, ${d.getDate()} ${MN[d.getMonth()]}</div>
    <div class="hero-big">${warm ? 'Warm-up day' : pct === 100 ? 'All done! 🎉' : 'Today'}</div>
    <div class="hero-row"><span class="pill" style="background:${stage.color}22;color:${stage.color}">${stage.name}</span>
    <span class="pill" style="background:#d4a84322;color:var(--gold)">🔥 ${streak()} day streak</span></div></div>`;
  if (IN_WRAPPER) h += `<div class="card small" style="margin-top:12px;border-color:var(--gold)">⚠️ You're in an app wrapper (like Hermit), so the Russian voice and speech checking won't work. Move to Chrome instead:<br>1. Tap the button below to copy your link.<br>2. Paste it into Chrome, tap <b>Ari</b>.<br>3. ⋮ → <b>Add to Home screen</b>. Your progress comes with you.
    <button class="btn small" style="margin-top:10px;width:100%" onclick="App.copyMoveLink()">📋 Copy my link for Chrome</button></div>`;
  if (warm) h += `<div class="card small muted" style="margin-top:12px">Mocks mode until 18 Dec: 5–10 minutes a day. The full plan starts on <b style="color:var(--text)">Saturday 19 December</b>.</div>`;
  if (busyOn(ds)) h += `<div class="card busy-banner small" style="margin-top:12px">🧘 Busy mode is on until ${fmtDate(S.settings.busyUntil)}. Only flashcards today. <a style="color:var(--blue)" onclick="App.setBusy(null)">Turn off</a></div>`;
  // Jenny inbox
  unseenInbox().forEach(([id, m]) => {
    h += `<div class="card inbox-card tap" onclick="App.openInbox('${id}')"><div class="row"><span class="jenny-badge">JENNY</span><span class="small muted">${m.type === 'phrase' ? 'sent you a phrase' : 'sent you a message'}</span></div>
      <div class="phrase-ru" style="margin-top:8px">${m.type === 'phrase' ? R(m.ru) : esc(m.text)}</div>${m.en ? `<div class="phrase-en">${esc(m.en)}</div>` : ''}</div>`;
  });
  unseenReviews().forEach(([id, w]) => {
    h += `<div class="card inbox-card tap" onclick="App.openReview('${id}')"><div class="row"><span class="jenny-badge">JENNY</span><span class="small muted">checked your writing ${w.review.verdict === 'ok' ? '✅' : '✏️'}</span></div>
      <div class="phrase-en" style="margin-top:6px">Tap to see what she said</div></div>`;
  });
  h += `<div class="card" style="margin-top:12px"><div class="today-ring">${ringSVG(pct, 56)}<div class="grow"><div style="font-weight:700">${doneN} of ${req.length} done</div>
    <div class="small muted">${req.reduce((a, t) => a + (t.min || 0), 0)} min planned · ${due} card${due === 1 ? '' : 's'} due</div></div></div></div>`;
  h += `<div class="sec-label">Today's plan</div>`;
  plan.forEach((t, i) => h += taskHTML(ds, t, i, true));
  h += `<div class="small muted" style="text-align:center;margin:14px 0 6px">Missed a day? No problem — the plan just carries on from where you are.</div>`;
  $('view-today').innerHTML = h;
};
function ringSVG(pct, size = 56) {
  const r = size / 2 - 5, c = 2 * Math.PI * r;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--s3)" stroke-width="6"/>
  <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--gold)" stroke-width="6" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c - c * pct / 100}" transform="rotate(-90 ${size / 2} ${size / 2})" style="transition:stroke-dashoffset .8s"/>
  <text x="50%" y="52%" text-anchor="middle" dominant-baseline="middle" fill="var(--text)" font-size="${size / 4.4}" font-weight="700">${pct}%</text></svg>`;
}
function taskHTML(ds, t, i, interactive) {
  const done = taskDone(ds, t);
  const actionable = interactive && ['learn', 'practise', 'cards', 'review', 'write'].includes(t.type);
  const due = t.type === 'cards' && ds === todayDS() ? dueCards().count : null;
  const sub = t.type === 'cards' && due !== null ? (due ? `${due} due now` : 'Nothing due 🎉') : t.min ? `⏱ ${t.min} min` : '';
  return `<div class="task${done ? ' done' : ''}" style="animation-delay:${i * 40}ms" onclick="App.taskTap('${ds}','${t.id}')">
    <div class="task-check" onclick="event.stopPropagation();App.taskTick('${ds}','${t.id}')">${done ? '✓' : ''}</div>
    <div class="grow"><div class="task-name">${t.jenny ? '<span class="jenny-badge">JENNY</span> ' : ''}${esc(t.name)}</div>${t.ru ? `<div class="small" style="color:var(--gold);margin-top:2px">${R(t.ru)}</div>` : ''}
    <div class="task-desc">${t.type === 'write' || t.type === 'tick' || t.type === 'challenge' ? linkifyRu(t.desc) : esc(t.desc)}</div>
    <div class="task-meta">${sub}${t.optional ? ' · optional' : ''}</div></div>
    ${actionable && !done ? '<div class="task-go">›</div>' : t.timer && !done ? `<button class="btn small ghost" style="align-self:center" onclick="event.stopPropagation();App.openTimer('${esc(t.name)}',${t.timer})">▶</button>` : ''}
  </div>`;
}
function linkifyRu(s) { return esc(stressify(s || '')); }
App.taskTap = function (ds, id) {
  const t = planForDay(ds).find(x => x.id === id); if (!t) return;
  if (ds !== todayDS()) { App.openDay(ds); return; }
  if (t.type === 'learn') return App.startLesson(t.unit, 'learn');
  if (t.type === 'practise') return App.startLesson(t.unit, 'practise');
  if (t.type === 'cards') return App.startCards();
  if (t.type === 'review') return App.startReview();
  if (t.type === 'write') return App.openWrite(t.unit);
  if (t.type === 'challenge') return App.openTaskSheet(ds, t);
  App.openTaskSheet(ds, t);
};
App.taskTick = function (ds, id) {
  if (local.role !== 'ari') return;
  const t = planForDay(ds).find(x => x.id === id); if (!t) return;
  if (ds > todayDS()) { toast('That’s a future day'); return; }
  if (['learn', 'practise'].includes(t.type) && !taskDone(ds, t)) { App.taskTap(ds, id); return; }
  if (t.type === 'challenge') { const m = S.inbox[t.msg]; write('inbox/' + t.msg + '/done', m.done ? null : Date.now()); write('inbox/' + t.msg + '/day', ds); m.done ? Sound.uncheck() : Sound.check(); return; }
  const cur = !!((S.days[ds] || {}).tasks || {})[id];
  write(`days/${ds}/tasks/${id}`, cur ? null : true);
  cur ? Sound.uncheck() : Sound.check();
  if (ds !== todayDS()) recomputePast(ds);
};
function recomputePast(ds) {
  const plan = planForDay(ds).filter(t => !t.optional);
  const full = plan.length > 0 && plan.every(t => taskDone(ds, t));
  write('days/' + ds + '/full', full || null);
}
App.openTaskSheet = function (ds, t) {
  Sound.open();
  sheetRenderer = () => {
    const done = taskDone(ds, t);
    $('sheet-body').innerHTML = `<div class="task-icon" style="font-size:40px;width:auto;text-align:left">${t.icon || '•'}</div>
      <div class="sheet-title" style="margin-top:8px">${esc(t.name)}</div>
      <div class="tip-box" style="font-size:15px;color:var(--text)">${linkifyRu(t.desc)}</div>
      ${t.unit && t.type === 'tick' ? `<button class="btn ghost" style="margin-top:14px" onclick="App.startLesson('${t.unit}','peek')">👀 Look at the phrases again</button>` : ''}
      ${t.timer ? `<button class="btn ghost" style="margin-top:10px" onclick="App.openTimer('${esc(t.name)}',${t.timer})">▶ Start ${Math.round(t.timer / 60)}-min timer</button>` : ''}
      <button class="btn ${done ? 'ghost' : 'green'}" style="margin-top:12px" onclick="App.taskTick('${ds}','${t.id}');App.closeSheet()">${done ? 'Mark as not done' : '✓ Done'}</button>`;
  };
  openSheet();
};

/* ── Jenny's inbox items (Ari side) ── */
App.openInbox = function (id) {
  const m = S.inbox[id]; if (!m) return;
  write('inbox/' + id + '/seen', Date.now());
  if (m.type === 'phrase') {
    const n = addCards([{ id: 'i_' + id + '-r', item: 'i_' + id, dir: 'r' }, { id: 'i_' + id + '-p', item: 'i_' + id, dir: 'p' }]);
    Sound.word();
    sheetRenderer = () => {
      $('sheet-body').innerHTML = `<span class="jenny-badge">JENNY</span><div class="big-ru gold" style="margin-top:10px">${R(m.ru)}</div><div class="big-en">${esc(m.en || '')}</div>${m.enAuto ? '<div class="small muted">🤖 auto-translated</div>' : ''}
      ${m.note ? `<div class="tip-box">${esc(m.note)}</div>` : ''}
      <button class="btn purple" style="margin-top:18px" onclick="App.say('i_${id}', ${esc(JSON.stringify(m.ru))})">🔊 ${recInfo('i_' + id).jenny ? 'Hear Jenny say it' : 'Hear it'}</button>
      <div class="small muted" style="margin-top:12px;text-align:center">${n ? 'Added to your flashcards ✓' : 'Already in your flashcards'}</div>`;
    };
    openSheet();
    if (recInfo('i_' + id).jenny) say('i_' + id, m.ru);
  } else {
    sheetRenderer = () => { $('sheet-body').innerHTML = `<span class="jenny-badge">JENNY</span><div class="phrase-ru" style="margin-top:12px;font-size:22px;line-height:1.4">${esc(m.text)}</div><div class="small muted" style="margin-top:10px">${new Date(m.ts).toLocaleString()}</div>`; };
    openSheet();
  }
};
App.openReview = function (id) {
  const w = S.writing[id]; if (!w) return;
  write('writing/' + id + '/reviewSeen', Date.now());
  sheetRenderer = () => {
    $('sheet-body').innerHTML = `<span class="jenny-badge">JENNY</span> <span class="small muted">checked your writing</span>
      <div class="sec-label">You wrote</div><div class="card" style="white-space:pre-wrap;font-size:16px">${esc(w.text)}</div>
      ${w.review.verdict === 'ok' ? `<div class="feedback good" style="font-size:16px">✅ Perfect — no mistakes!</div>` : `<div class="sec-label">Jenny’s version</div><div class="card" style="white-space:pre-wrap;font-size:16px;border-color:#a78bfa66">${esc(w.review.correction || '')}</div>`}
      ${w.review.note ? `<div class="tip-box">💜 ${esc(w.review.note)}</div>` : ''}`;
  };
  openSheet();
};

/* ── writing task ── */
App.openWrite = function (u) {
  const U = UNIT_BY_ID[u]; const t = tWrite(u);
  Sound.open();
  sheetRenderer = () => {
    const sent = Object.entries(S.writing).filter(([, w]) => w.unit === u).sort((a, b) => b[1].ts - a[1].ts);
    $('sheet-body').innerHTML = `<div class="sheet-title">✍️ Write it for Jenny</div><div class="sheet-sub">${esc(U.title)} · ${R(U.ru)}</div>
      <div class="tip-box">${linkifyRu(t.desc)}</div>
      ${(U.frames || []).slice(0, 2).map(f => `<div class="frame-box" style="padding:12px;margin:10px 0 0"><div class="frame-ru" style="font-size:20px">${R(f.ru).replace('___', '<span class="frame-gap">…</span>')}</div></div>`).join('')}
      <textarea class="input ru" id="write-box" style="margin-top:14px" placeholder="Пиши здесь… (Russian keyboard: add it in your phone's keyboard settings)"></textarea>
      <button class="btn purple" style="margin-top:12px" onclick="App.sendWriting('${u}')">💌 Send to Jenny</button>
      ${sent.length ? `<div class="sec-label">Sent before</div>` + sent.map(([id, w]) => `<div class="card small" onclick="${w.review ? `App.openReview('${id}')` : ''}"><div style="white-space:pre-wrap">${esc(w.text)}</div><div class="muted" style="margin-top:6px">${w.review ? (w.review.verdict === 'ok' ? '✅ Jenny: perfect' : '✏️ Jenny corrected it — tap') : '⏳ Waiting for Jenny'}</div></div>`).join('') : ''}`;
  };
  openSheet();
};
App.sendWriting = function (u) {
  const text = ($('write-box').value || '').trim();
  if (text.length < 3) { toast('Write something first 🙂'); return; }
  const id = uid(10);
  write('writing/' + id, { text, unit: u, ts: Date.now(), by: 'ari' });
  write(`days/${todayDS()}/tasks/write_${u}`, true);
  App.notify('jenny', 'writing', '✍️ Ari wrote some Russian for you to check', text.slice(0, 120));
  Sound.complete(); toast('Sent to Jenny 💌'); App.closeSheet();
};

/* ═════════════════ CALENDAR ═════════════════ */
let calMonth = null, selectedDS = null;
VIEWS.cal = function () {
  const t = todayDS();
  if (!calMonth) { const d = dsToDate(t); calMonth = { y: d.getFullYear(), m: d.getMonth() }; }
  const { y, m } = calMonth;
  const first = new Date(y, m, 1); const startDow = (first.getDay() + 6) % 7; const dim = new Date(y, m + 1, 0).getDate();
  const proj = projection();
  let cells = '';
  for (let i = 0; i < 42; i++) {
    const day = i - startDow + 1;
    if (day < 1 || day > dim) { const n = new Date(y, m, day).getDate(); cells += `<div class="day-cell other"><span class="day-num">${n}</span></div>`; continue; }
    const ds = toDS(new Date(y, m, day));
    const before = ds < WARMUP_START;
    const st = dayStatus(ds);
    const evs = Object.values(S.events[ds] || {});
    const plan = ds >= t ? (ds === t ? todayPlan() : proj[ds] || []) : planForDay(ds);
    const pu = plan.find(x => x.unit && !UNIT_BY_ID[x.unit].bonus);
    const stg = pu ? STAGES[unitStage(pu.unit)] : (plan.stage !== undefined ? STAGES[plan.stage] : (plan.length ? STAGES[currentStage()] : null));
    const wu = (S.days[ds] || {}).words || {}; const wvals = Object.values(wu).filter(v => v > 0).length;
    const wTotal = useWords(ds).length;
    const chall = challengeTasks(ds).length;
    let dots = '';
    if (stg && !before) dots += `<div class="day-dot" style="background:${stg.color}88"></div>`;
    evs.slice(0, 4).forEach(e => dots += `<div class="day-dot" style="background:${e.color || '#a78bfa'}"></div>`);
    cells += `<div class="day-cell${ds === t ? ' today' : ''}${ds === selectedDS ? ' selected' : ''}${before ? ' before' : ''}" style="${stg && !before ? `background:${stg.color}12` : ''}" onclick="App.openDay('${ds}')">
      ${st ? `<div class="cell-done ${st}"></div>` : ''}${wvals ? `<div class="cell-word ${wvals >= wTotal && wTotal ? 'all' : 'some'}"></div>` : ''}${chall ? '<div class="cell-jenny">💜</div>' : ''}
      <span class="day-num">${day}</span><div class="day-dots">${dots}</div></div>`;
  }
  $('view-cal').innerHTML = `<div class="cal-header"><div class="cal-month-label">${MN[m]} <span>${y}</span></div>
    <div class="cal-nav"><button class="icon-btn" onclick="App.calMove(-1)">‹</button><button class="icon-btn" onclick="App.calToday()">●</button><button class="icon-btn" onclick="App.calMove(1)">›</button></div></div>
    <div class="weekday-row">${(App.lang && App.lang() === 'ru' ? ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'] : 'MTWTFSS'.split('')).map(c => `<div class="wd">${c}</div>`).join('')}</div>
    <div class="cal-grid" id="cal-grid">${cells}</div>`;
  attachSwipe($('cal-grid'));
};
App.calMove = function (dir) { Sound.tap(); let { y, m } = calMonth; m += dir; if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } calMonth = { y, m }; VIEWS.cal(); };
App.calToday = function () { calMonth = null; VIEWS.cal(); };
function attachSwipe(el) {
  let x0 = null, y0 = null;
  el.addEventListener('touchstart', e => { x0 = e.changedTouches[0].screenX; y0 = e.changedTouches[0].screenY; }, { passive: true });
  el.addEventListener('touchend', e => { if (x0 === null) return; const dx = x0 - e.changedTouches[0].screenX, dy = y0 - e.changedTouches[0].screenY; if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) App.calMove(dx > 0 ? 1 : -1); x0 = null; }, { passive: true });
}
function useWords(ds) {
  const plan = planForDay(ds); const pu = plan.find(t => t.unit && UNIT_BY_ID[t.unit]);
  let u = pu ? pu.unit : null;
  if (!u || (!isLearned(u) && ds <= todayDS())) u = focusUnit();
  const U = UNIT_BY_ID[u]; if (!U) return [];
  const items = expandUnit(U);
  const words = [];
  (U.frames || []).forEach((f, fi) => (f.slots || []).forEach((s, si) => { if (words.length < 6) words.push({ id: `${u}_f${fi}s${si}`, ru: s[0], en: s[1] }); }));
  items.filter(i => i.kind === 'phrase').forEach(p => { if (words.length < 6) words.push({ id: p.id, ru: p.ru.replace(/[.!?]$/, ''), en: p.en }); });
  return words;
}
App.openDay = function (ds) {
  Sound.open(); selectedDS = ds; if (activeView === 'cal') VIEWS.cal();
  let color = EVENT_COLORS[10];
  sheetRenderer = () => {
    const t = todayDS(); const plan = planForDay(ds); const st = dayStatus(ds);
    const evs = Object.entries(S.events[ds] || {});
    const isAri = local.role === 'ari';
    let h = `<div class="row"><div class="grow"><div class="sheet-title">${DN[dsToDate(ds).getDay()]} ${dsToDate(ds).getDate()}</div><div class="sheet-sub">${MN[dsToDate(ds).getMonth()]} ${dsToDate(ds).getFullYear()}${ds === t ? ' · today' : ds > t ? ' · planned' : ''}</div></div>
      <button class="icon-btn" onclick="App.closeSheet()">✕</button></div>`;
    if (st) h += `<div class="pill" style="margin-top:10px;background:${st === 'full' ? '#4ade8022' : '#60a5fa22'};color:${st === 'full' ? 'var(--green)' : 'var(--blue)'}">${st === 'full' ? '✓ Everything done' : '◑ Marked complete'}</div>`;
    h += `<div class="sec-label">Events</div>`;
    evs.forEach(([id, e]) => h += `<div class="event-item"><div class="event-bullet" style="background:${e.color}"></div><div class="grow">${esc(e.text)}${e.by === 'jenny' ? ' <span class="jenny-badge">JENNY</span>' : ''}</div><button class="event-del" onclick="App.delEvent('${ds}','${id}')">✕</button></div>`);
    h += `<div class="row" style="margin-top:10px"><input class="input grow" id="ev-input" placeholder="Add an event or note…" maxlength="100" onkeydown="if(event.key==='Enter')App.addEvent('${ds}')"><button class="btn small purple" onclick="App.addEvent('${ds}')">+</button></div>
      <div class="color-picker" id="cp">${EVENT_COLORS.map(c => `<div class="color-swatch${c === color ? ' selected' : ''}" style="background:${c}" data-c="${c}" onclick="App.pickColor(this)"></div>`).join('')}</div>`;
    if (ds >= WARMUP_START) {
      h += `<div class="sec-label">${ds > t ? 'Planned' : 'Russian'}${busyOn(ds) ? ' · busy mode' : ''}</div>`;
      if (!plan.length) h += `<div class="small muted">Nothing recorded for this day.</div>`;
      plan.forEach((x, i) => h += taskHTML(ds, x, i, ds === t && isAri));
      if (ds <= t) {
        const words = useWords(ds); const wu = (S.days[ds] || {}).words || {};
        if (words.length) {
          h += `<div class="sec-label">Words I used today — tap · double-tap to undo</div><div class="use-grid">`;
          words.forEach(w => { const c = wu[fbKey(w.id)] || 0; h += `<div class="use-chip${c ? ' used' : ''}" onclick="App.useWord('${ds}','${fbKey(w.id)}')">${c > 1 ? `<div class="use-count">x${c}</div>` : ''}<div class="use-ru">${R(w.ru)}</div><div class="use-en">${esc(w.en)}</div></div>`; });
          h += `</div>`;
        }
        if (isAri && plan.length) h += `<button class="btn ${st === 'full' ? 'green' : st === 'partial' ? 'ghost' : 'ghost'}" style="margin-top:16px" onclick="App.toggleMark('${ds}')">${st === 'full' ? '✓ Day complete (all tasks)' : st === 'partial' ? '◑ Marked complete — tap to undo' : 'Mark day as complete'}</button>`;
      }
    }
    $('sheet-body').innerHTML = h;
  };
  App.pickColor = el => { color = el.dataset.c; document.querySelectorAll('#cp .color-swatch').forEach(s => s.classList.toggle('selected', s === el)); Sound.tap(); };
  App.addEvent = d => { const v = ($('ev-input').value || '').trim(); if (!v) return; write(`events/${d}/${uid(10)}`, { text: v, color, by: local.role }); Sound.check(); $('ev-input').value = ''; sheetRenderer(); };
  openSheet();
};
App.delEvent = (ds, id) => { write(`events/${ds}/${id}`, null); Sound.uncheck(); };
const lastTap = {};
App.useWord = function (ds, key) {
  Sound.word();
  const now = Date.now(), k = ds + key, dbl = now - (lastTap[k] || 0) < 400; lastTap[k] = now;
  const cur = (((S.days[ds] || {}).words) || {})[key] || 0;
  write(`days/${ds}/words/${key}`, Math.max(0, cur + (dbl ? -2 : 1)) || null);  // dbl: undo the first tap + one more
};
App.toggleMark = function (ds) {
  const d = S.days[ds] || {};
  if (dayStatus(ds) === 'full' && !d.mark) { toast('All tasks are done — this day is complete'); return; }
  write(`days/${ds}/mark`, d.mark ? null : true); d.mark ? Sound.uncheck() : Sound.complete();
};

/* ═════════════════ LEARN ═════════════════ */
VIEWS.learn = function () {
  const nu = nextUnit(); const pu = toPractiseUnit(); const due = dueCards().count;
  let h = '';
  if (nu) { const U = UNIT_BY_ID[nu]; h += `<div class="big-action primary" onclick="App.startLesson('${nu}','learn')"><div class="ba-icon">📘</div><div class="grow"><div class="ba-title">Next lesson: ${esc(U.title)}</div><div class="ba-sub">${R(U.ru)} · ${STAGES[U.stage].short}</div></div><div class="task-go">›</div></div>`; }
  if (pu) { const U = UNIT_BY_ID[pu]; h += `<div class="big-action" onclick="App.startLesson('${pu}','practise')"><div class="ba-icon">🔁</div><div class="grow"><div class="ba-title">Practise: ${esc(U.title)}</div><div class="ba-sub">Build · listen · speak</div></div><div class="task-go">›</div></div>`; }
  h += `<div class="big-action" onclick="App.startCards()"><div class="ba-icon">🃏</div><div class="grow"><div class="ba-title">Flashcards</div><div class="ba-sub">${due ? due + ' due now' : 'Nothing due — nice'} · ${Object.keys(S.cards).length} cards total</div></div><div class="task-go">›</div></div>
    <div class="big-action" onclick="App.openBuilder()"><div class="ba-icon">🧱</div><div class="grow"><div class="ba-title">Sentence builder</div><div class="ba-sub">Pick a frame, swap words, hear it</div></div><div class="task-go">›</div></div>
    <div class="big-action" onclick="App.startDrill()"><div class="ba-icon">🎧</div><div class="grow"><div class="ba-title">Listen & speak drill</div><div class="ba-sub">10 quick rounds from everything you know</div></div><div class="task-go">›</div></div>`;
  STAGES.forEach(st => {
    const us = UNITS.filter(u => u.stage === st.id);
    const done = us.filter(u => isLearned(u.id)).length;
    h += `<div class="sec-label" style="color:${st.color}">${st.name} · ${done}/${us.length}</div>`;
    us.forEach((u, i) => {
      const L = isLearned(u.id), P = isPractised(u.id); const open = L || u.id === nu || u.bonus;
      h += `<div class="unit-row${open ? '' : ' locked'}" onclick="${open ? `App.startLesson('${u.id}','${L ? 'peek' : 'learn'}')` : `App.toast('Finish the lessons before this one first')`}">
        <div class="unit-dot ${L && (P || u.stage === 0 || u.bonus) ? 'done' : L ? 'half' : ''}">${L ? '✓' : u.bonus ? '★' : i + 1}</div>
        <div class="grow"><div style="font-weight:600;font-size:14.5px">${esc(u.title)}</div><div class="small" style="color:var(--gold)">${R(u.ru)}</div></div>
        ${L ? `<button class="btn small ghost" onclick="event.stopPropagation();App.startLesson('${u.id}','practise')">🔁</button>` : ''}</div>`;
    });
  });
  $('view-learn').innerHTML = h;
};

/* ═════════════════ WORDS (phrasebook) ═════════════════ */
let wordSearch = '';
VIEWS.words = function () {
  const q = wordSearch.toLowerCase();
  const match = (ru, en) => !q || plain(ru).toLowerCase().includes(q) || (en || '').toLowerCase().includes(q);
  let h = `<div class="card"><div class="small muted" style="font-weight:700;letter-spacing:.08em;text-transform:uppercase;margin-bottom:8px">Add your own word or phrase</div>
    <div class="row"><input class="input grow ru" id="cw-ru" placeholder="Русский…"><input class="input grow" id="cw-en" placeholder="English…"></div>
    <button class="btn small" style="margin-top:10px;width:100%" onclick="App.addCustom()">+ Add (it becomes a flashcard)</button></div>
    <input class="input" id="w-search" placeholder="🔍 Search everything you've learned…" value="${esc(wordSearch)}" oninput="App.wordSearch(this.value)" style="margin-bottom:6px">`;
  const jp = Object.entries(S.inbox).filter(([, m]) => m.type === 'phrase' && match(m.ru, m.en)).sort((a, b) => b[1].ts - a[1].ts);
  if (jp.length) { h += `<div class="sec-label" style="color:var(--purple)">From Jenny</div>`; jp.forEach(([id, m]) => h += wordRow('i_' + id, m.ru, m.en, true)); }
  const cw = Object.entries(S.custom).filter(([, c]) => match(c.ru, c.en)).sort((a, b) => (b[1].ts || 0) - (a[1].ts || 0));
  if (cw.length) { h += `<div class="sec-label">My words</div>`; cw.forEach(([id, c]) => h += wordRow('c_' + id, c.ru, c.en, false, `<button class="event-del" onclick="App.delCustom('${id}')">✕</button>`)); }
  UNITS.filter(u => isLearned(u.id)).slice().reverse().forEach(u => {
    const items = expandUnit(u).filter(i => i.kind !== 'frame' && match(i.ru, i.en));
    if (!items.length) return;
    h += `<div class="sec-label">${esc(u.title)}</div>`;
    items.forEach(i => h += wordRow(i.id, i.ru, i.en, i.kind === 'jenny'));
  });
  if (!UNITS.some(u => isLearned(u.id))) h += `<div class="small muted" style="text-align:center;margin:30px 0">Everything you learn in lessons shows up here, with audio.</div>`;
  $('view-words').innerHTML = h;
};
function wordRow(itemId, ru, en, jenny, extra = '') {
  const ri = recInfo(itemId);
  return `<div class="word-row"><div class="grow"><div class="word-ru">${R(ru)}${jenny ? ' <span class="jenny-badge">JENNY</span>' : ''}</div><div class="word-en">${esc(en)}</div></div>
    <button class="audio-btn${ri.jenny ? ' jenny' : ''}" onclick="App.say('${itemId}', ${esc(JSON.stringify(ru))})" title="Play">${ri.jenny ? '💜' : '🔊'}</button>
    ${ri.ari ? `<button class="audio-btn" onclick="App.say('${itemId}','',{who:'ari'})" title="My recording">▶</button>` : ''}
    <button class="audio-btn" id="rec-${fbKey(itemId)}" onclick="App.recordFor('${itemId}','ari',this)" title="Record yourself">🎙</button>${extra}</div>`;
}
App.wordSearch = v => { wordSearch = v; const el = $('w-search'); VIEWS.words(); const n = $('w-search'); n.focus(); n.setSelectionRange(v.length, v.length); };
App.addCustom = function () {
  const ru = ($('cw-ru').value || '').trim(), en = ($('cw-en').value || '').trim();
  if (!ru || !en) { toast('Fill in both boxes'); return; }
  const id = uid(10); write('custom/' + id, { ru, en, by: 'ari', ts: Date.now() });
  addCards([{ id: 'c_' + id + '-r', item: 'c_' + id, dir: 'r' }, { id: 'c_' + id + '-p', item: 'c_' + id, dir: 'p' }]);
  Sound.check(); toast('Added — it’s a flashcard now'); $('cw-ru').value = ''; $('cw-en').value = ''; VIEWS.words();
};
App.delCustom = function (id) { write('custom/' + id, null); write('cards/c_' + id + '-r', null); write('cards/c_' + id + '-p', null); Sound.uncheck(); };

/* ═════════════════ PROGRESS ═════════════════ */
VIEWS.progress = function () {
  const t = todayDS(); let days = 0, done = 0;
  for (let ds = WARMUP_START; ds <= t; ds = addDays(ds, 1)) { days++; if (dayStatus(ds)) done++; }
  const pct = days ? Math.round(done / days * 100) : 0; const circ = 427.26;
  const learnedUnits = UNITS.filter(u => isLearned(u.id));
  const phrasesKnown = Object.values(S.cards).filter(c => c.st === 2).length;
  const totalCards = Object.keys(S.cards).length;
  const writings = Object.keys(S.writing).length;
  let h = `<div class="ring-wrap"><svg width="160" height="160" viewBox="0 0 160 160"><defs><linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#d4a843"/><stop offset="100%" stop-color="#f0c866"/></linearGradient></defs>
    <circle class="ring-bg" cx="80" cy="80" r="68"/><circle class="ring-fill" cx="80" cy="80" r="68" stroke-dasharray="${circ}" stroke-dashoffset="${circ - circ * pct / 100}"/>
    <text class="ring-big" x="80" y="73">${pct}%</text><text class="ring-small" x="80" y="95">${done} / ${days} days</text></svg></div>
    <div class="stats">
      <div class="stat" onclick="App.openSubpage('streak')"><div class="stat-arrow">›</div><div class="stat-val" style="color:var(--gold)">${streak()}</div><div class="stat-label">Day streak 🔥</div></div>
      <div class="stat" onclick="App.openSubpage('lessons')"><div class="stat-arrow">›</div><div class="stat-val" style="color:var(--blue)">${learnedUnits.length}</div><div class="stat-label">Lessons done</div></div>
      <div class="stat" onclick="App.openSubpage('cards')"><div class="stat-arrow">›</div><div class="stat-val" style="color:var(--green)">${phrasesKnown}</div><div class="stat-label">Cards learned</div></div>
      <div class="stat" onclick="App.openSubpage('jenny')"><div class="stat-arrow">›</div><div class="stat-val" style="color:var(--purple)">${writings}</div><div class="stat-label">Sent to Jenny</div></div>
    </div><div class="sec-label">Stages</div>`;
  STAGES.forEach(st => {
    const us = UNITS.filter(u => u.stage === st.id && !u.bonus); const d = us.filter(u => isLearned(u.id)).length;
    h += `<div style="margin-bottom:14px"><div class="row"><div class="grow" style="color:${st.color};font-weight:600;font-size:13.5px">${st.name}</div><div class="small muted">${d}/${us.length}</div></div><div class="bar"><div class="bar-fill" style="width:${us.length ? d / us.length * 100 : 0}%;background:${st.color}"></div></div></div>`;
  });
  h += `<div class="small muted" style="text-align:center;margin-top:8px">${totalCards} flashcards in your deck</div>`;
  $('view-progress').innerHTML = h;
};
App.openSubpage = function (kind) {
  Sound.open();
  const titles = { streak: 'Day streak 🔥', lessons: 'Lessons', cards: 'Flashcards', jenny: 'Writing for Jenny' };
  $('subpage-title').textContent = titles[kind];
  App.subRenderer = () => {
    let h = '';
    if (kind === 'streak') {
      const s = streak(), l = longestStreak();
      h = `<div style="text-align:center;padding:20px 0 26px"><div style="font-size:70px">🔥</div><div style="font-size:52px;font-weight:700;color:var(--gold)">${s}</div><div class="muted">day streak</div></div>
        <div class="card"><div class="small muted">Longest streak</div><div style="font-size:26px;font-weight:700;color:var(--gold)">${l} days</div></div>
        <div class="card small muted">Busy days count as long as you do your flashcards. Turn on busy mode in Settings during exams.</div>`;
      h += `<div class="sec-label">Last 4 weeks</div><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px">`;
      for (let i = 27; i >= 0; i--) { const ds = addDays(todayDS(), -i); const st = dayStatus(ds); h += `<div title="${ds}" style="aspect-ratio:1;border-radius:6px;background:${st === 'full' ? 'var(--green)' : st === 'partial' ? 'var(--blue)' : 'var(--s2)'}"></div>`; }
      h += `</div>`;
    } else if (kind === 'lessons') {
      UNITS.filter(u => isLearned(u.id)).forEach(u => { const L = S.lessons[u.id]; h += `<div class="word-row"><div class="grow"><div style="font-weight:600">${esc(u.title)}</div><div class="small" style="color:var(--gold)">${R(u.ru)}</div></div><div class="small muted" style="text-align:right">learned ${L.learnedOn ? fmtDate(L.learnedOn) : ''}${L.practised ? '<br>practised ✓' : ''}</div></div>`; });
      if (!h) h = '<div class="muted">No lessons yet — your first one is on the Today tab.</div>';
    } else if (kind === 'cards') {
      const cs = Object.values(S.cards); const by = [0, 0, 0, 0]; cs.forEach(c => by[c.st || 0]++);
      const rev = Object.values(S.days).reduce((a, d) => a + (d.reviews || 0), 0);
      h = `<div class="stats"><div class="stat"><div class="stat-val">${by[0]}</div><div class="stat-label">New</div></div><div class="stat"><div class="stat-val" style="color:var(--gold)">${by[1] + by[3]}</div><div class="stat-label">Learning</div></div>
        <div class="stat"><div class="stat-val" style="color:var(--green)">${by[2]}</div><div class="stat-label">Learned</div></div><div class="stat"><div class="stat-val" style="color:var(--blue)">${rev}</div><div class="stat-label">Reviews done</div></div></div>
        <div class="card small muted" style="margin-top:12px">Flashcards use FSRS — the same scheduling as modern Anki. Each card comes back just before you'd forget it, so the daily pile stays small if you keep showing up.</div>`;
    } else if (kind === 'jenny') {
      const ws = Object.entries(S.writing).sort((a, b) => b[1].ts - a[1].ts);
      ws.forEach(([id, w]) => h += `<div class="card" onclick="${w.review ? `App.openReview('${id}')` : ''}"><div style="white-space:pre-wrap">${esc(w.text)}</div><div class="small muted" style="margin-top:6px">${new Date(w.ts).toLocaleDateString()} · ${w.review ? (w.review.verdict === 'ok' ? '✅ perfect' : '✏️ corrected — tap') : '⏳ waiting'}</div></div>`);
      if (!ws.length) h = '<div class="muted">Writing tasks you send to Jenny show up here with her corrections.</div>';
    }
    $('subpage-body').innerHTML = h;
  };
  App.subRenderer(); $('subpage').classList.add('open');
};
App.closeSub = function () { Sound.close(); $('subpage').classList.remove('open'); App.subRenderer = null; };

/* ═════════════════ JENNY MODE ═════════════════ */
const IS_IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const STANDALONE = window.navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
function installCard() {
  if (!IS_IOS || STANDALONE) return '';
  return `<div class="card" style="margin-top:6px;border-color:var(--purple)"><div style="font-weight:700;font-size:16px">📲 Make it an app on your iPhone</div>
    <div class="small" style="line-height:1.7;margin-top:6px">1. Tap <b>Copy invite</b> below.<br>2. Tap the <b>Share</b> button (square with an arrow — in Chrome it's in the address bar) → <b>Add to Home Screen</b> → <b>Add</b>.<br>3. Open it from your home screen, tap <b>Jenny</b> → <b>Paste invite link</b>.</div>
    <button class="btn small purple" style="margin-top:10px;width:100%" onclick="App.copyInviteSelf()">📋 Copy invite</button></div>`;
}
App.copyInviteSelf = async function () {
  const link = location.origin + location.pathname + '#join=' + local.space + '&as=' + (local.role || 'jenny');
  try { await navigator.clipboard.writeText(link); toast('Copied ✓ Now: Share → Add to Home Screen'); } catch (e) { toast('Your code: ' + local.space, 10000); }
};
VIEWS.jhome = function () {
  const ds = todayDS(); const plan = todayPlan();
  const req = plan.filter(t => !t.optional); const doneN = req.filter(t => taskDone(ds, t)).length;
  const toCheck = Object.values(S.writing).filter(w => !w.review).length;
  const learned = UNITS.filter(u => isLearned(u.id));
  const last = learned[learned.length - 1];
  let h = installCard() + `<div class="card" style="margin-top:6px"><div class="today-ring">${ringSVG(req.length ? Math.round(doneN / req.length * 100) : 0, 64)}<div class="grow">
    <div style="font-weight:700;font-size:16px">Ari today: ${doneN}/${req.length}</div><div class="small muted">🔥 ${streak()} day streak · ${Object.values(S.cards).filter(c => c.st === 2).length} cards learned</div></div></div></div>`;
  if (toCheck) h += `<div class="big-action primary" onclick="App.go('jcheck')"><div class="ba-icon">✅</div><div class="grow"><div class="ba-title">${toCheck} thing${toCheck > 1 ? 's' : ''} to check</div><div class="ba-sub">Ari wrote some Russian for you</div></div><div class="task-go">›</div></div>`;
  if (last) h += `<div class="card jh-learned"><div class="small muted">He's just learned</div><div style="font-weight:700;font-size:16px;margin-top:4px">${esc(last.title)}</div><div style="color:var(--gold)">${R(last.ru)}</div>
    <div class="small muted" style="margin-top:8px">Try using it with him today — it helps it stick.</div></div>`;
  h += `<div class="sec-label">His plan today</div>`;
  plan.forEach((t, i) => h += taskHTML(ds, t, i, false));
  const mine = Object.entries(S.inbox).sort((a, b) => b[1].ts - a[1].ts).slice(0, 8);
  if (mine.length) {
    h += `<div class="sec-label jh-sent">You sent</div>`;
    mine.forEach(([id, m]) => h += `<div class="word-row"><div class="grow"><div style="font-weight:600">${m.type === 'phrase' ? R(m.ru) : esc(m.text)}</div><div class="small muted">${m.type}${m.type === 'challenge' ? (m.done ? ' · done ✓' : ' · not done yet') : m.seen ? ' · seen ✓' : ' · not seen yet'}</div></div><button class="event-del" onclick="App.delInbox('${id}')">✕</button></div>`);
  }
  $('view-jhome').innerHTML = h;
};
VIEWS.jsend = function () {
  $('view-jsend').innerHTML = `<div class="card" style="margin-top:6px"><div style="font-weight:700;font-size:16px">💬 A phrase for Ari</div><div class="small muted" style="margin-top:2px">It goes straight into his flashcards. Record your voice and he'll hear you say it.</div>
      <input class="input ru" id="js-ru" placeholder="По-русски…" style="margin-top:12px" onblur="App.autoEnglish()"><input class="input" id="js-en" placeholder="In English… (leave empty to auto-translate)" style="margin-top:8px" oninput="this.dataset.auto='';document.getElementById('js-auto').style.display='none'">
      <div class="small muted" id="js-auto" style="display:none;margin-top:4px">🤖 Auto-translated — fix it if it’s not quite right</div>
      <input class="input" id="js-note" placeholder="Note (optional) — when to use it" style="margin-top:8px">
      <div class="row" style="margin-top:10px"><button class="btn small ghost grow" id="js-rec" onclick="App.jennyRecordDraft(this)">🎙 Record it (optional)</button><button class="btn small ghost" id="js-play" style="display:none" onclick="App.playDraft()">▶</button></div>
      <button class="btn purple" style="margin-top:12px" onclick="App.jennySend('phrase')">Send phrase</button></div>
    <div class="card"><div style="font-weight:700;font-size:16px">🎯 A challenge</div><div class="small muted" style="margin-top:2px">Shows up as a task on his day. E.g. “Ask me 3 questions in Russian at dinner”.</div>
      <textarea class="input" id="js-ch" placeholder="Your challenge…" style="margin-top:12px;min-height:70px"></textarea>
      <button class="btn purple" style="margin-top:10px" onclick="App.jennySend('challenge')">Send challenge</button></div>
    <div class="card"><div style="font-weight:700;font-size:16px">💌 A message</div><div class="small muted" style="margin-top:2px">Write it in Russian — reading real messages from you is the best practice.</div>
      <textarea class="input ru" id="js-msg" placeholder="Сообщение…" style="margin-top:12px;min-height:70px"></textarea>
      <button class="btn purple" style="margin-top:10px" onclick="App.jennySend('note')">Send message</button></div>`;
};
let draftAudio = null;
App.jennyRecordDraft = async function (btn) {
  const r = await App.recordAudio(btn, 8000); if (r) { draftAudio = r; $('js-play').style.display = ''; btn.textContent = '🎙 Re-record'; }
};
App.playDraft = () => draftAudio && playData(draftAudio.data);
/* Russian → English when Jenny leaves the English box empty (two free services, whichever answers) */
async function translateRuEn(text) {
  const q = encodeURIComponent(plain(text).trim()); if (!q) return '';
  const tryOne = async (url, pick) => { const c = new AbortController(); const tm = setTimeout(() => c.abort(), 5000);
    try { const r = await fetch(url, { signal: c.signal }); if (!r.ok) return ''; return (pick(await r.json()) || '').trim(); } catch (e) { return ''; } finally { clearTimeout(tm); } };
  let en = await tryOne(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=ru&tl=en&dt=t&q=${q}`, j => (j[0] || []).map(x => x[0]).join(''));
  if (!en && pushUrl()) en = await tryOne(`${pushUrl()}/translate?q=${q}`, j => j.en);
  if (!en) en = await tryOne(`https://api.mymemory.translated.net/get?q=${q}&langpair=ru|en`, j => j.responseStatus == 200 ? j.responseData.translatedText : '');
  return en;
}
App.translateRuEn = translateRuEn;
App.autoEnglish = async function () {
  const ru = ($('js-ru').value || '').trim(), enEl = $('js-en');
  if (!ru || (enEl.value.trim() && !enEl.dataset.auto)) return;
  const en = await translateRuEn(ru);
  if (en && $('js-ru') && $('js-ru').value.trim() === ru && (!enEl.value.trim() || enEl.dataset.auto)) { enEl.value = en; enEl.dataset.auto = '1'; $('js-auto').style.display = ''; }
};
let sending = false;
App.jennySend = async function (type) {
  if (sending) return; sending = true;
  try { await jennySend(type); } finally { sending = false; }
};
async function jennySend(type) {
  const id = uid(10); const msg = { type, ts: Date.now(), by: 'jenny' };
  if (type === 'phrase') { msg.ru = ($('js-ru').value || '').trim(); msg.en = ($('js-en').value || '').trim(); const n = ($('js-note').value || '').trim(); if (n) msg.note = n; if (!msg.ru) { toast('Type the Russian first'); return; }
    if ($('js-en').dataset.auto && msg.en) msg.enAuto = true;
    if (!msg.en) { toast('Translating…'); const en = await translateRuEn(msg.ru); if (en) { msg.en = en; msg.enAuto = true; } } }
  if (type === 'challenge') { msg.text = ($('js-ch').value || '').trim(); if (!msg.text) { toast('Write the challenge first'); return; } }
  if (type === 'note') { msg.text = ($('js-msg').value || '').trim(); if (!msg.text) { toast('Write something first'); return; } }
  write('inbox/' + id, msg);
  if (type === 'phrase' && draftAudio) { saveRecording('i_' + id, 'jenny', draftAudio.data, draftAudio.mime); draftAudio = null; }
  const titles = { phrase: '💜 Jenny sent you a phrase', challenge: '🎯 Jenny sent you a challenge', note: '💌 A message from Jenny' };
  App.notify('ari', 'inbox', titles[type], type === 'phrase' ? `${plain(msg.ru)}${msg.en ? ' — ' + msg.en : ''}` : msg.text.slice(0, 160));
  Sound.complete(); toast('Sent to Ari 💜'); VIEWS.jsend();
}
App.delInbox = id => { write('inbox/' + id, null); Sound.uncheck(); };
VIEWS.jcheck = function () {
  const ws = Object.entries(S.writing).sort((a, b) => b[1].ts - a[1].ts);
  const todo = ws.filter(([, w]) => !w.review), done = ws.filter(([, w]) => w.review);
  let h = todo.length ? '' : `<div class="card small muted" style="margin-top:6px">Nothing to check right now. When Ari does a writing task it appears here.</div>`;
  todo.forEach(([id, w]) => {
    const U = UNIT_BY_ID[w.unit];
    h += `<div class="card" style="margin-top:6px"><div class="small muted">${U ? esc(U.title) + ' · ' + R(U.ru) : ''} · ${new Date(w.ts).toLocaleDateString()}</div>
      <div style="white-space:pre-wrap;font-size:17px;margin-top:8px">${esc(w.text)}</div>
      <button class="btn green" style="margin-top:12px" onclick="App.review('${id}','ok')">✅ Perfect</button>
      <div class="sec-label">Or correct it</div>
      <textarea class="input ru" id="fix-${id}">${esc(w.text)}</textarea>
      <input class="input" id="note-${id}" placeholder="Note for Ari (optional)" style="margin-top:8px">
      <button class="btn purple" style="margin-top:10px" onclick="App.review('${id}','fix')">✏️ Send correction</button></div>`;
  });
  if (done.length) { h += `<div class="sec-label">Checked</div>`; done.slice(0, 15).forEach(([, w]) => h += `<div class="card small"><div style="white-space:pre-wrap">${esc(w.review.verdict === 'ok' ? w.text : w.review.correction)}</div><div class="muted" style="margin-top:4px">${w.review.verdict === 'ok' ? '✅ perfect' : '✏️ corrected'}${w.reviewSeen ? ' · Ari has seen it' : ''}</div></div>`); }
  $('view-jcheck').innerHTML = h;
};
App.review = function (id, verdict) {
  const r = { verdict, ts: Date.now() };
  if (verdict === 'fix') { r.correction = ($('fix-' + id).value || '').trim(); const n = ($('note-' + id).value || '').trim(); if (n) r.note = n; }
  else { const n = ($('note-' + id) || {}).value; if (n && n.trim()) r.note = n.trim(); }
  write('writing/' + id + '/review', r); Sound.complete(); toast('Sent back to Ari 💜');
  App.notify('ari', 'review', '✅ Jenny checked your writing', verdict === 'ok' ? 'Perfect — no mistakes! 🎉' : 'She corrected it — tap to see her version.');
};
VIEWS.jrecord = function () {
  const units = UNITS.filter(u => isLearned(u.id) || u.id === nextUnit());
  const nu = nextUnit();
  let h = `<div class="card small muted" style="margin-top:6px">Your voice replaces the robot voice in Ari's lessons and flashcards. Start with the newest lesson — tap 🎙, say the phrase, tap again to stop.</div>`;
  units.slice().reverse().forEach(u => {
    const items = expandUnit(u).filter(i => i.kind !== 'frame' && (i.kind !== 'sentence' || i.slot < 4));
    const missing = items.filter(i => !recInfo(i.id).jenny).length;
    h += `<div class="sec-label">${esc(u.title)}${u.id === nu ? ' · next lesson' : ''} · ${items.length - missing}/${items.length}</div>`;
    items.forEach(i => {
      const has = recInfo(i.id).jenny;
      h += `<div class="word-row"><div class="grow"><div class="word-ru" style="${has ? '' : 'color:var(--text)'}">${R(i.ru)}</div><div class="word-en">${esc(i.en)}</div></div>
        ${has ? `<button class="audio-btn jenny" onclick="App.say('${i.id}','',{who:'jenny'})">▶</button>` : ''}
        <button class="audio-btn" onclick="App.recordFor('${i.id}','jenny',this)">${has ? '↺' : '🎙'}</button></div>`;
    });
  });
  $('view-jrecord').innerHTML = h;
};

/* ═════════════════ NOTIFICATIONS ═════════════════ */
const NOTIF_DEFAULTS = {
  ari:   { inbox: true, review: true, reminder: true, reminderTime: '18:00', streak: true, streakTime: '21:00' },
  jenny: { dayDone: true, writing: true, nudge: false, nudgeTime: '20:00' },
};
const NOTIF_LABELS = {
  ari:   [['inbox', '💜 When Jenny sends a phrase, challenge or message'], ['review', '✅ When Jenny checks your writing'],
          ['reminder', '⏰ Daily reminder if you haven’t done your Russian', 'reminderTime'], ['streak', '🔥 Streak-saver if you still haven’t', 'streakTime']],
  jenny: [['dayDone', '✅ When Ari finishes his Russian for the day'], ['writing', '✍️ When Ari sends writing to check'],
          ['nudge', '💜 Evening nudge if Ari hasn’t practised', 'nudgeTime']],
};
const IS_IOS_N = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const STANDALONE_N = window.navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
const pushUrl = () => (S.settings.pushUrl || '').replace(/\/+$/, '');
const notifPrefs = role => Object.assign({}, NOTIF_DEFAULTS[role], ((S.settings.notif || {})[role]) || {});
function pushSupported() { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; }
function b64uToBytes(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; const b = atob(s); return Uint8Array.from(b, c => c.charCodeAt(0)); }
App.notify = function (to, kind, title, body) {
  const url = pushUrl(); if (!url || !local.space) return;
  const tl = ((S.settings.lang || {})[to]) || (to === 'jenny' ? 'ru' : 'en');   // in the other person's language
  if (App.trFor) { title = App.trFor(title, tl); body = App.trFor(body, tl); }
  try {
    fetch(url + '/notify', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({ space: local.space, to, kind, title, body }) }).catch(() => {});
  } catch (e) {}
};
async function subscribeHere(interactive) {
  const url = pushUrl(); if (!url) throw new Error('nourl');
  const reg = await navigator.serviceWorker.ready;
  const { key } = await (await fetch(url + '/vapid')).json();
  let sub = await reg.pushManager.getSubscription();
  if (sub && local.prefs.pushKey && local.prefs.pushKey !== key) { try { await sub.unsubscribe(); } catch (e) {} sub = null; }
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64uToBytes(key) });
  const r = await fetch(url + '/subscribe', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ space: local.space, role: local.role, sub: sub.toJSON() }) });
  const res = await r.json();
  if (!r.ok) throw new Error(res.error || 'subscribe failed');
  if (local.prefs.pushRole && local.prefs.pushRole !== local.role) {   // phone switched person: drop the old registration
    fetch(url + '/unsubscribe', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ space: local.space, role: local.prefs.pushRole, endpoint: sub.endpoint }) }).catch(() => {});
  }
  local.prefs.pushOn = true; local.prefs.pushKey = key; local.prefs.pushRole = local.role; local.prefs.pushChecked = todayDS(); persist(true);
  return res;
}
App.enablePush = async function () {
  if (!pushUrl()) { toast('Add the helper link first (step above)'); return; }
  if (IS_IOS_N && !STANDALONE_N) { toast('Open the app from its home-screen icon first, then turn notifications on there', 6000); return; }
  if (!pushSupported()) { toast(App.IN_WRAPPER ? 'Not possible inside Hermit — use the Chrome-installed app' : 'This browser can’t do notifications', 6000); return; }
  let perm;
  try { perm = await Notification.requestPermission(); } catch (e) { perm = 'denied'; }
  if (perm !== 'granted') { toast('Notifications are blocked — allow them for this app in your phone’s Settings, then try again', 7000); return; }
  try { await subscribeHere(true); Sound.complete(); toast('🔔 Notifications are on for this phone'); }
  catch (e) { console.warn(e); toast(e.message === 'unknown space' ? 'The helper can’t see your sync space yet — check the sync pill is green' : 'Couldn’t reach the helper — check the link and your internet', 6000); }
  App.scheduleRender();
};
App.disablePush = async function () {
  try {
    const reg = await navigator.serviceWorker.ready; const sub = await reg.pushManager.getSubscription();
    if (sub) { fetch(pushUrl() + '/unsubscribe', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ space: local.space, role: local.role, endpoint: sub.endpoint }) }).catch(() => {}); await sub.unsubscribe(); }
  } catch (e) {}
  local.prefs.pushOn = false; persist(true); toast('Notifications off for this phone'); App.scheduleRender();
};
App.testPush = async function (other) {
  const role = other ? (local.role === 'jenny' ? 'ari' : 'jenny') : local.role;
  const name = role === 'jenny' ? 'Jenny' : 'Ari';
  try {
    const r = await (await fetch(pushUrl() + '/test', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ space: local.space, role }) })).json();
    if (other) toast(r.sent ? `Test sent to ${name}’s phone ✓` : `${name}’s phone hasn’t turned notifications on yet`, 6000);
    else toast(r.sent ? 'Test sent — it should pop up in a few seconds' : 'The helper has no notification address for this phone — tap “Turn on” again', 6000);
  } catch (e) { toast('Couldn’t reach the helper'); }
};
App.savePushUrl = async function () {
  let v = ($('push-url').value || '').trim();
  if (v && !/^https?:\/\//.test(v)) v = 'https://' + v;
  v = v.replace(/\/+$/, '');
  if (!/^https:\/\/[a-z0-9.-]+\.workers\.dev$/i.test(v)) { toast('That doesn’t look like a workers.dev link — copy it from your Cloudflare Worker page', 6000); return; }
  try { const r = await (await fetch(v + '/health')).json(); if (!r.ok) throw 0; }
  catch (e) { toast('Couldn’t reach that link — check it’s the Worker’s URL and that it finished deploying', 6000); return; }
  write('settings/pushUrl', v); Sound.check(); toast('Helper connected ✓ Now turn notifications on');
};
App.setNotif = function (key, val) { write(`settings/notif/${local.role}/${key}`, val); Sound.tap(); };
function notifSettingsHTML() {
  const url = pushUrl(); const p = notifPrefs(local.role); const on = local.prefs.pushOn && 'Notification' in window && Notification.permission === 'granted';
  let h = `<div class="sec-label">🔔 Notifications</div><div class="card" id="set-notif">`;
  if (!url) {
    h += `<div class="small muted">Step 1 — paste the link of your notification helper (your Cloudflare Worker, ending in <b>.workers.dev</b>).</div>
      <div class="row" style="margin-top:10px"><input class="input grow" id="push-url" placeholder="https://….workers.dev" autocapitalize="off" autocomplete="off" inputmode="url"><button class="btn small" onclick="App.savePushUrl()">Save</button></div>`;
  } else {
    h += `<div class="small muted">Helper: <span style="color:var(--text)">${esc(url.replace('https://', ''))}</span> <a style="color:var(--blue)" onclick="App.write('settings/pushUrl', null)">change</a></div>`;
    if (IS_IOS_N && !STANDALONE_N) h += `<div class="small" style="margin-top:10px;color:var(--gold)">On iPhone, notifications only work in the installed app — open it from its home-screen icon and turn them on there.</div>`;
    h += on ? `<div class="row" style="margin-top:12px"><div class="grow" style="color:var(--green);font-weight:700">On for this phone ✓</div><button class="btn small ghost" onclick="App.testPush()">Send a test</button></div>
              <button class="btn small ghost" style="margin-top:8px;width:100%" onclick="App.testPush(true)">📨 Send a test to ${local.role === 'jenny' ? 'Ari' : 'Jenny'}’s phone</button>
              <button class="btn small ghost" style="margin-top:8px;width:100%" onclick="App.disablePush()">Turn off on this phone</button>`
            : `<button class="btn" style="margin-top:12px" onclick="App.enablePush()">🔔 Turn on notifications on this phone</button>`;
    h += `<div class="small muted" style="margin:16px 0 4px;font-weight:700;letter-spacing:.06em;text-transform:uppercase">Notify ${local.role === 'jenny' ? 'Jenny' : 'me'} about</div>`;
    NOTIF_LABELS[local.role].forEach(([k, label, tk]) => {
      h += `<div class="row" style="padding:9px 0;border-bottom:1px solid var(--border)"><div class="grow small">${label}</div>
        ${tk ? `<input type="time" class="input" style="width:auto;padding:6px 8px;font-size:13px" value="${p[tk]}" onchange="App.setNotif('${tk}', this.value)">` : ''}
        <button class="btn small ${p[k] ? 'green' : 'ghost'}" style="min-width:56px" onclick="App.setNotif('${k}', ${!p[k]})">${p[k] ? 'On' : 'Off'}</button></div>`;
    });
  }
  return h + `</div>`;
}
/* keep this phone's subscription fresh (once a day, silently) */
async function refreshPush() {
  try {
    if (!local.prefs.pushOn || !pushUrl() || !pushSupported() || Notification.permission !== 'granted') return;
    if (local.prefs.pushChecked === todayDS() && local.prefs.pushRole === local.role) return;
    await subscribeHere(false);
  } catch (e) { console.warn('push refresh', e); }
}
function updateBadge() {
  if (!('setAppBadge' in navigator)) return;
  const n = local.role === 'jenny' ? Object.values(S.writing).filter(w => !w.review).length : unseenInbox().length + unseenReviews().length;
  try { n ? navigator.setAppBadge(n) : navigator.clearAppBadge(); } catch (e) {}
}

/* ═════════════════ SHEET / SETTINGS ═════════════════ */
function openSheet() { $('backdrop').classList.add('open'); $('sheet').classList.add('open'); sheetRenderer && sheetRenderer(); $('sheet').querySelector('.sheet-scroll').scrollTop = 0; }
App.openSheet = function (renderer) { sheetRenderer = renderer; openSheet(); };
App.closeSheet = function () { Sound.close(); $('backdrop').classList.remove('open'); $('sheet').classList.remove('open'); sheetRenderer = null; selectedDS = null; if (activeView === 'cal') VIEWS.cal(); };
(function sheetDrag() {
  const h = $('sheet-handle'); let y0 = null;
  h.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; }, { passive: true });
  h.addEventListener('touchmove', e => { if (y0 === null) return; const dy = Math.max(0, e.touches[0].clientY - y0); $('sheet').style.transform = `translateY(${dy}px)`; }, { passive: true });
  h.addEventListener('touchend', e => { if (y0 === null) return; const dy = e.changedTouches[0].clientY - y0; $('sheet').style.transform = ''; y0 = null; if (dy > 90) App.closeSheet(); });
})();
App.openSyncInfo = function () {
  Sound.open();
  sheetRenderer = () => {
    const p = Sync.pending();
    $('sheet-body').innerHTML = `<div class="sheet-title">Sync</div>
      <div class="card" style="margin-top:12px"><div class="row"><div class="grow">Status</div><b>${esc($('sync-label').textContent)}</b></div>
      <div class="row" style="margin-top:6px"><div class="grow">Waiting to send</div><b>${p}</b></div>
      <div class="row" style="margin-top:6px"><div class="grow">Connected</div><b>${Sync.connected ? 'yes' : 'no'}</b></div></div>
      ${Sync.error ? `<div class="feedback bad">${esc(Sync.error)}</div><div class="tip-box">Everything you do is still saved on this phone and will sync once the database is unlocked. Ari: see the setup steps Claude gave you (Firebase console → Realtime Database → Rules).</div>` : ''}
      <div class="small muted" style="margin-top:12px">Your progress saves on this phone first, then syncs to Jenny's. Offline is fine — it sends when you're back online.</div>`;
  };
  openSheet();
};
App.openSettings = function () {
  Sound.open();
  sheetRenderer = () => {
    const link = location.origin + location.pathname + '#join=' + local.space + '&as=jenny';
    const v = Voice.voice; const busy = S.settings.busyUntil && S.settings.busyUntil >= todayDS();
    $('sheet-body').innerHTML = `<div class="sheet-title">Settings</div>
      <div class="sec-label">This phone</div>
      <div class="card" id="set-role"><div class="row"><div class="grow">Using as <b>${local.role === 'jenny' ? 'Jenny 🙋‍♀️' : 'Ari 🙋‍♂️'}</b></div><button class="btn small ghost" onclick="App.switchRole()">Switch</button></div>
        <div class="small muted" style="margin-top:10px">New phone? Send yourself this link and open it in Chrome on the new phone — everything comes with you.</div>
        <button class="btn ghost" style="margin-top:8px" onclick="App.shareNewPhone()">📲 Move to a new phone</button></div>
      ${local.role === 'ari' ? `<div class="sec-label">Jenny</div><div class="card" id="set-invite"><div class="small muted">Send Jenny this link — opening it on her iPhone sets up Jenny mode. Then she taps Share → Add to Home Screen.</div>
        <button class="btn purple" style="margin-top:12px" onclick="App.shareInvite()">💌 Invite Jenny</button>
        <div class="small muted" style="margin-top:10px">Sync code</div><div class="code">${esc(local.space || '')}</div></div>
      <div class="sec-label">Busy mode</div><div class="card" id="set-busy"><div class="small muted">For exam weeks: days shrink to just flashcards and still count for your streak.</div>
        ${busy ? `<div style="margin-top:10px">On until <b>${fmtDate(S.settings.busyUntil)}</b></div><button class="btn ghost" style="margin-top:10px" onclick="App.setBusy(null)">Turn off</button>` :
        `<div class="row" style="margin-top:10px"><input type="date" class="input grow" id="busy-until" value="${addDays(todayDS(), 6)}" min="${todayDS()}"><button class="btn small" onclick="App.setBusy($('busy-until').value)">Turn on</button></div>`}</div>` : ''}
      ${notifSettingsHTML()}
      <div class="sec-label">Russian voice</div><div class="card" id="set-voice"><div class="small">${Voice.cloud || (Voice.loaded && !v) || !('speechSynthesis' in window) ? `Using the <b>online Russian voice</b> — this phone doesn’t have one, so it needs internet.` : v ? `Using <b>${esc(v.name)}</b>` : '<span style="color:var(--gold)">No Russian voice found yet.</span>'}</div>
        <button class="btn ghost" style="margin-top:10px" onclick="App.Voice.speak('Привет! Я говорю по-русски.')">🔊 Test: «Привет! Я говорю по-русски.»</button>
        ${Voice.cloud ? `<button class="btn small ghost" style="margin-top:8px" onclick="App.Voice.setCloud(false);App.openSettings()">Try the phone’s own voice again</button>` : ''}
        <div class="small muted" style="margin-top:10px;line-height:1.55">If it sounds English or silent: <b>Android</b> — Settings → search “Text-to-speech” → Speech Services by Google → Install voice data → Russian. <b>iPhone</b> — Settings → Accessibility → Spoken Content → Voices → Russian → download Milena. Jenny's recordings always play instead of the robot when she's recorded one.</div></div>
      <div class="sec-label">General</div>
      <div class="card" id="set-tutorial"><div class="row"><div class="grow"><b>App tutorial</b><div class="small muted">A guided tour of every feature, step by step.</div></div></div>
        <button class="btn purple" style="margin-top:10px" onclick="App.startTour()">📖 Start the tutorial</button></div>
      <div class="card" id="set-lang"><div class="row"><div class="grow">Language</div>
        <div class="seg" data-notr><button class="btn small ${App.lang() === 'en' ? '' : 'ghost'}" onclick="App.setLang('en')">English</button><button class="btn small ${App.lang() === 'ru' ? '' : 'ghost'}" onclick="App.setLang('ru')">Русский</button></div></div></div>
      <div class="card"><div class="row"><div class="grow">Sounds</div><button class="btn small ghost" onclick="App.toggleSound()">${local.prefs.sound ? 'On' : 'Off'}</button></div></div>
      ${local.role === 'ari' ? `<div class="card"><div class="small muted">Bring over events, custom words and voice recordings from the old app (it runs automatically once; use this if it couldn't the first time).</div><button class="btn ghost" style="margin-top:10px" onclick="App.importOld(false)">Import old data</button></div>
      <div class="card"><div class="small muted">Wipe lessons, flashcards and day ticks (keeps events, words, recordings and Jenny's stuff).</div><button class="btn red" style="margin-top:10px" id="reset-btn" onclick="App.resetProgress(this)">Reset learning progress</button></div>` : ''}
      <div class="small muted" style="text-align:center;margin-top:16px">Russian for Jenny · v${VERSION}</div>`;
  };
  openSheet();
};
App.switchRole = function () {
  const before = App.lang();
  local.role = local.role === 'jenny' ? 'ari' : 'jenny'; persist(true); App.closeSheet();
  if (App.lang() !== before) { App.write('settings/lang/' + local.role, App.lang()); if (local.prefs.pushOn) subscribeHere(false).catch(() => {}); setTimeout(() => location.reload(), 400); return; }
  boot2();
  if (local.prefs.pushOn) subscribeHere(false).then(() => toast('Notifications now go to ' + (local.role === 'jenny' ? 'Jenny' : 'Ari') + ' on this phone')).catch(() => {});
};
App.shareInvite = async function () {
  const link = location.origin + location.pathname + '#join=' + local.space + '&as=jenny';
  const text = 'Привет! Open this in Safari or Chrome to join my Russian app 💜 ' + link;
  try { if (navigator.share) { await navigator.share({ title: 'Russian for Jenny', text, url: link }); return; } } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(link); toast('Invite link copied — paste it to Jenny'); } catch (e) { toast('Copy this: ' + link, 8000); }
};
App.shareNewPhone = async function () {
  const link = location.origin + location.pathname + '#join=' + local.space + '&as=' + (local.role || 'ari');
  if (navigator.share) { try { await navigator.share({ title: 'Russian app — my link', url: link }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(link); toast('Link copied — send it to your new phone and open it in Chrome', 5000); } catch (e) { toast('Copy this: ' + link, 12000); }
};
App.copyMoveLink = async function () {
  const link = location.origin + location.pathname + '#join=' + local.space;
  try { await navigator.clipboard.writeText(link); toast('Copied — now paste it into Chrome'); }
  catch (e) { toast('Copy this into Chrome: ' + link, 10000); }
};
App.setBusy = function (until) {
  if (until) { write('settings/busyUntil', until); write('settings/busyFrom', todayDS()); toast('Busy mode on 🧘'); }
  else { write('settings/busyUntil', null); write('settings/busyFrom', null); toast('Busy mode off'); }
  // re-plan today if it hasn't been started
  const d = S.days[todayDS()] || {}; if (!d.tasks || !Object.keys(d.tasks).length) { write('days/' + todayDS() + '/plan', null); frozenFor = null; }
};
App.toggleSound = function () { local.prefs.sound = !local.prefs.sound; persist(); sheetRenderer(); };
App.resetProgress = function (btn) {
  if (!btn.dataset.armed) { btn.dataset.armed = '1'; btn.textContent = 'Tap again to confirm'; setTimeout(() => { if (btn) { delete btn.dataset.armed; btn.textContent = 'Reset learning progress'; } }, 3000); return; }
  write('lessons', null); write('cards', null); write('days', null); write('settings/busyUntil', null); write('settings/busyFrom', null); frozenFor = null;
  toast('Learning progress reset'); App.closeSheet();
};

/* ═════════════════ TIMER ═════════════════ */
let tTotal = 0, tLeft = 0, tRun = false, tInt = null;
App.openTimer = function (name, secs) { Sound.open(); tTotal = secs; tLeft = secs; tRun = false; clearInterval(tInt); $('timer-task-name').textContent = name; $('timer-play-btn').textContent = '▶'; $('timer-status').textContent = 'READY'; tDraw(); $('timer-overlay').classList.add('open'); };
App.closeTimer = function () { Sound.close(); clearInterval(tInt); tRun = false; $('timer-overlay').classList.remove('open'); };
App.toggleTimer = function () {
  if (tLeft <= 0) return; tRun = !tRun; $('timer-play-btn').textContent = tRun ? '⏸' : '▶'; $('timer-status').textContent = tRun ? 'GO' : 'PAUSED'; Sound.tap();
  if (tRun) tInt = setInterval(() => { tLeft--; if (tLeft <= 0) { tLeft = 0; tRun = false; clearInterval(tInt); $('timer-play-btn').textContent = '✓'; $('timer-status').textContent = 'DONE'; Sound.timerDone(); if (navigator.vibrate) navigator.vibrate([200, 100, 200]); } else if (tLeft <= 10) Sound.tick(); tDraw(); }, 1000);
  else clearInterval(tInt);
};
App.resetTimer = function () { Sound.uncheck(); clearInterval(tInt); tRun = false; tLeft = tTotal; $('timer-play-btn').textContent = '▶'; $('timer-status').textContent = 'READY'; tDraw(); };
App.addMinute = function () { Sound.tap(); tLeft += 60; if (tLeft > tTotal) tTotal = tLeft; tDraw(); };
function tDraw() { const m = Math.floor(tLeft / 60), s = tLeft % 60; $('timer-digits').textContent = pad(m) + ':' + pad(s); const r = $('t-ring'); r.style.strokeDashoffset = 615.75 * (1 - (tTotal ? tLeft / tTotal : 0)); r.className.baseVal = 't-ring-fill' + (tLeft <= 30 && tLeft > 0 ? ' warning' : ''); }

/* ═════════════════ BOOT ═════════════════ */
function boot2() {
  if (!local.role || !local.space) { renderOnboarding(); Sync.pill(); return; }
  activeView = local.role === 'jenny' ? 'jhome' : 'today';
  if (!Sync.root && Sync.db) Sync.attach();
  App.go(activeView);
  Sync.pill();
}
App.onReady = function () {
  if (local.role === 'ari' && S.meta && !S.meta.imported) App.importOld(true);
  setTimeout(refreshPush, 1500);
  App.scheduleRender();
};
// midnight rollover
(function schedMidnight() { const n = new Date(); const ms = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1) - n + 500; setTimeout(() => { App.scheduleRender(); schedMidnight(); }, ms); })();
document.addEventListener('visibilitychange', () => { if (document.hidden) persist(true); else App.scheduleRender(); });
window.addEventListener('pagehide', () => persist(true));

window.addEventListener('DOMContentLoaded', () => {
  Voice.init();
  Sync.init();
  boot2();
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(e => console.warn('SW', e));
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (reloaded) return; reloaded = true;
      if (!$('player').classList.contains('open')) location.reload(); else toast('App updated — it’ll refresh next time you open it');
    });
  }
});
})();
