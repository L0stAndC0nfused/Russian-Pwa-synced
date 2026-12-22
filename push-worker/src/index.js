/* ════════════════════════════════════════════════════════════════
   Russian for Jenny — notification helper (Cloudflare Worker)

   • Phones register their push subscription here (POST /subscribe).
   • The app asks it to notify the other person (POST /notify).
   • Every 15 minutes it checks each sync space and sends reminders.
   • Storage: one KV namespace (binding "KV"), created automatically on deploy.
   • Reads app state + notification settings from the Firebase Realtime DB
     at spaces/<sync code>/ (same rules as the app).
   No secrets needed: the VAPID key pair is generated on first use and kept in KV.
   ════════════════════════════════════════════════════════════════ */

const DB = 'https://russian-learning-e933b-default-rtdb.europe-west1.firebasedatabase.app';
const SUBJECT = 'https://l0standc0nfused.github.io/Russian-Pwa-synced/';
const APP_URL = 'https://l0standc0nfused.github.io/Russian-Pwa-synced/';
const TZ = 'Europe/London';
const SPACE_RE = /^[a-z0-9-]{16,40}$/;
const ROLES = ['ari', 'jenny'];

/* Default notification settings (the app can change these per person) */
export const DEFAULTS = {
  ari:   { inbox: true, review: true, reminder: true, reminderTime: '18:00', streak: true, streakTime: '21:00' },
  jenny: { dayDone: true, writing: true, nudge: false, nudgeTime: '20:00' },
};

/* ───────── helpers ───────── */
const enc = new TextEncoder();
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };
const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json', ...CORS } });
export function b64u(buf) {
  const b = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = ''; for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function unb64u(str) {
  str = str.replace(/-/g, '+').replace(/_/g, '/'); while (str.length % 4) str += '=';
  const bin = atob(str); const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
const concat = (...arrs) => { const len = arrs.reduce((a, b) => a + b.length, 0); const out = new Uint8Array(len); let o = 0; arrs.forEach(a => { out.set(a, o); o += a.length; }); return out; };
async function hmac(key, data) {
  const k = await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', k, data));
}
async function sha256hex(s) { const d = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(s))); return [...d].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 24); }

/* ───────── VAPID keys (kept in KV) ───────── */
async function getVapid(env) {
  const saved = await env.KV.get('vapid', 'json');
  if (saved) return saved;
  const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const pub = new Uint8Array(await crypto.subtle.exportKey('raw', kp.publicKey));
  const jwk = await crypto.subtle.exportKey('jwk', kp.privateKey);
  const v = { publicKey: b64u(pub), privateJwk: jwk };
  await env.KV.put('vapid', JSON.stringify(v));
  return v;
}
async function vapidHeader(endpoint, vapid) {
  const aud = new URL(endpoint).origin;
  const header = b64u(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const claims = b64u(enc.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: SUBJECT })));
  const key = await crypto.subtle.importKey('jwk', vapid.privateJwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(header + '.' + claims)));
  return `vapid t=${header}.${claims}.${b64u(sig)}, k=${vapid.publicKey}`;
}

/* ───────── RFC 8291 payload encryption (aes128gcm) ───────── */
export async function encryptPayload(sub, plaintext) {
  const uaPublic = unb64u(sub.keys.p256dh);
  const authSecret = unb64u(sub.keys.auth);
  const local = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPublic = new Uint8Array(await crypto.subtle.exportKey('raw', local.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', uaPublic, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const ecdh = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, local.privateKey, 256));
  const prkKey = await hmac(authSecret, ecdh);
  const ikm = await hmac(prkKey, concat(enc.encode('WebPush: info\0'), uaPublic, asPublic, new Uint8Array([1])));
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const prk = await hmac(salt, ikm);
  const cek = (await hmac(prk, concat(enc.encode('Content-Encoding: aes128gcm\0'), new Uint8Array([1])))).slice(0, 16);
  const nonce = (await hmac(prk, concat(enc.encode('Content-Encoding: nonce\0'), new Uint8Array([1])))).slice(0, 12);
  const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const padded = concat(enc.encode(plaintext), new Uint8Array([2]));            // 0x02 = last record
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, padded));
  const rs = new Uint8Array([0, 0, 16, 0]);                                     // record size 4096
  return concat(salt, rs, new Uint8Array([asPublic.length]), asPublic, ct);
}

async function sendPush(env, sub, payload) {
  const vapid = await getVapid(env);
  const body = await encryptPayload(sub, JSON.stringify(payload));
  const res = await fetch(sub.endpoint, {
    method: 'POST',
    headers: { 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '86400', Urgency: 'normal', Authorization: await vapidHeader(sub.endpoint, vapid) },
    body,
  });
  return res.status;
}

/* ───────── subscriptions in KV ───────── */
const subsKey = (space, role) => `subs:${space}:${role}`;
async function getSubs(env, space, role) { return (await env.KV.get(subsKey(space, role), 'json')) || {}; }
async function addSpace(env, space) {
  const list = (await env.KV.get('spaces', 'json')) || [];
  if (!list.includes(space)) { list.push(space); await env.KV.put('spaces', JSON.stringify(list)); }
}
async function pushTo(env, space, role, payload) {
  const subs = await getSubs(env, space, role);
  let sent = 0, removed = 0;
  for (const [id, sub] of Object.entries(subs)) {
    try {
      const st = await sendPush(env, sub, payload);
      if (st === 404 || st === 410) { delete subs[id]; removed++; }
      else if (st >= 200 && st < 300) sent++;
      else console.log('push status', st, new URL(sub.endpoint).host);
    } catch (e) { console.log('push failed', e && e.message); }
  }
  if (removed) await env.KV.put(subsKey(space, role), JSON.stringify(subs));
  return { sent, removed, devices: Object.keys(subs).length };
}

/* ───────── Firebase reads ───────── */
async function fb(space, path) {
  const r = await fetch(`${DB}/spaces/${space}/${path}.json`);
  if (!r.ok) throw new Error('firebase ' + r.status);
  return r.json();
}
async function prefsFor(space, role) {
  let p = null; try { p = await fb(space, `settings/notif/${role}`); } catch (e) {}
  return Object.assign({}, DEFAULTS[role], p || {});
}

/* ───────── time in the UK ───────── */
export function londonNow(date = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false })
    .formatToParts(date).map(p => [p.type, p.value]));
  const hh = parts.hour === '24' ? '00' : parts.hour;
  return { ds: `${parts.year}-${parts.month}-${parts.day}`, hm: `${hh}:${parts.minute}` };
}

/* ───────── scheduled reminders ───────── */
export async function runReminders(env, date = new Date()) {
  const spaces = (await env.KV.get('spaces', 'json')) || [];
  const { ds, hm } = londonNow(date);
  const log = [];
  for (const space of spaces) {
    try {
      const [day, meta, ari, jenny] = await Promise.all([fb(space, `days/${ds}`), fb(space, 'meta'), prefsFor(space, 'ari'), prefsFor(space, 'jenny'), ]);
      const langs = (await fb(space, 'settings/lang').catch(() => null)) || {};
      const ru = r => (langs[r] || (r === 'jenny' ? 'ru' : 'en')) === 'ru';
      if (!meta) continue;
      const done = !!(day && (day.full || day.mark));
      const plan = day && day.plan ? Object.values(day.plan).filter(t => !t.optional) : [];
      const mins = plan.reduce((a, t) => a + (t.min || 0), 0);
      const streak = (meta && meta.streak) || 0;
      const once = async (type, fn) => {
        const k = `sent:${space}:${ds}:${type}`;
        if (await env.KV.get(k)) return;
        await env.KV.put(k, '1', { expirationTtl: 3 * 86400 });
        log.push(type); await fn();
      };
      if (!done && ari.reminder && hm >= ari.reminderTime)
        await once('reminder', () => pushTo(env, space, 'ari', { title: 'Время для русского 🇷🇺', body: ru('ari') ? (mins ? `План на сегодня ждёт — около ${mins} мин.` : 'Русский ждёт тебя.') : (mins ? `Today's plan is waiting — about ${mins} min.` : 'Your Russian is waiting for you.'), tag: 'reminder', url: APP_URL }));
      if (!done && ari.streak && streak > 0 && hm >= ari.streakTime)
        await once('streak', () => pushTo(env, space, 'ari', { title: ru('ari') ? `🔥 Не потеряй серию: ${streak} дн.` : `🔥 Don't lose your ${streak}-day streak`, body: ru('ari') ? 'Даже одни карточки сохранят серию.' : 'Even just your flashcards keeps it going.', tag: 'streak', url: APP_URL }));
      if (!done && jenny.nudge && hm >= jenny.nudgeTime)
        await once('nudge', () => pushTo(env, space, 'jenny', { title: ru('jenny') ? 'Ари ещё не занимался русским' : 'Ari hasn’t done his Russian yet', body: ru('jenny') ? 'Отправишь ему задание или фразу? 💜' : 'Send him a challenge or a phrase? 💜', tag: 'nudge', url: APP_URL }));
    } catch (e) { log.push('error ' + space.slice(0, 6) + ': ' + (e && e.message)); }
  }
  return log;
}

/* ───────── HTTP API ───────── */
async function handle(req, env) {
  const url = new URL(req.url);
  if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
  if (url.pathname === '/' || url.pathname === '/health') return json({ ok: true, app: 'russian-for-jenny-push' });
  if (url.pathname === '/vapid') return json({ key: (await getVapid(env)).publicKey });
  if (url.pathname === '/translate') {   // Russian → English for phrases Jenny sends without the English
    const q = (url.searchParams.get('q') || '').slice(0, 300); if (!q.trim()) return json({ en: '' });
    try {
      const r = await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=ru&tl=en&dt=t&q=' + encodeURIComponent(q));
      const j = await r.json(); return json({ en: ((j[0] || []).map(x => x[0]).join('') || '').trim() });
    } catch (e) { return json({ en: '' }); }
  }
  if (url.pathname === '/tts') {   // Russian speech for phones with no Russian voice installed
    const q = (url.searchParams.get('q') || '').trim().slice(0, 200); if (!q) return json({ error: 'no text' }, 400);
    try {
      const r = await fetch('https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=ru&q=' + encodeURIComponent(q),
        { headers: { 'User-Agent': 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36', 'Referer': 'https://translate.google.com/' } });
      if (!r.ok) return json({ error: 'tts ' + r.status }, 502);
      return new Response(r.body, { headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'public, max-age=2592000', ...CORS } });
    } catch (e) { return json({ error: 'tts failed' }, 502); }
  }
  if (req.method !== 'POST') return json({ error: 'not found' }, 404);
  let body; try { body = await req.json(); } catch (e) { return json({ error: 'bad json' }, 400); }
  const { space, role } = body;
  if (!SPACE_RE.test(space || '')) return json({ error: 'bad space' }, 400);

  if (url.pathname === '/subscribe') {
    if (!ROLES.includes(role) || !body.sub || !body.sub.endpoint || !body.sub.keys) return json({ error: 'bad subscription' }, 400);
    // only accept spaces that really exist in the app's database
    const meta = await fb(space, 'meta').catch(() => null);
    if (!meta) return json({ error: 'unknown space' }, 404);
    const subs = await getSubs(env, space, role);
    subs[await sha256hex(body.sub.endpoint)] = { endpoint: body.sub.endpoint, keys: { p256dh: body.sub.keys.p256dh, auth: body.sub.keys.auth } };
    await env.KV.put(subsKey(space, role), JSON.stringify(subs));
    await addSpace(env, space);
    return json({ ok: true, devices: Object.keys(subs).length });
  }
  if (url.pathname === '/unsubscribe') {
    const subs = await getSubs(env, space, role);
    if (body.endpoint) delete subs[await sha256hex(body.endpoint)];
    await env.KV.put(subsKey(space, role), JSON.stringify(subs));
    return json({ ok: true });
  }
  if (url.pathname === '/notify') {
    const to = body.to; const kind = body.kind;
    if (!ROLES.includes(to)) return json({ error: 'bad recipient' }, 400);
    const p = await prefsFor(space, to);
    if (p[kind] === false) return json({ ok: true, skipped: 'turned off' });
    const r = await pushTo(env, space, to, { title: String(body.title || '').slice(0, 120), body: String(body.body || '').slice(0, 240), tag: kind, url: APP_URL });
    return json({ ok: true, ...r });
  }
  if (url.pathname === '/test') {
    if (!ROLES.includes(role)) return json({ error: 'bad role' }, 400);
    const lg = await fb(space, `settings/lang/${role}`).catch(() => null);
    const isRu = (lg || (role === 'jenny' ? 'ru' : 'en')) === 'ru';
    const r = await pushTo(env, space, role, { title: 'Работает! 🎉', body: isRu ? 'Уведомления на этом телефоне работают.' : 'Notifications are working on this phone.', tag: 'test', url: APP_URL });
    return json({ ok: true, ...r });
  }
  return json({ error: 'not found' }, 404);
}

export default {
  async fetch(req, env) {
    try { return await handle(req, env); }
    catch (e) { console.log('error', e && e.stack); return json({ error: 'server error' }, 500); }
  },
  async scheduled(event, env, ctx) {
    ctx.waitUntil(runReminders(env).then(log => log.length && console.log('reminders', log.join(', '))));
  },
};
