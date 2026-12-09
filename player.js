/* ════════════════════════════════════════════════════════════════
   RUSSIAN FOR JENNY — v6  (player: lessons, practice, flashcards,
   drills, sentence builder, recording, speech checking)
   ════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const App = window.App;
const { $, esc, R, S, write, Sound, toast, todayDS, shuffle, fbKey } = App;

/* ───────── normalising + scoring speech ───────── */
function norm(s) { return plain(s).toLowerCase().replace(/ё/g, 'е').replace(/[«»"“”.,!?…:;—–()]/g, ' ').replace(/\s+/g, ' ').trim(); }
function lev(a, b) {
  const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
  const d = Array.from({ length: m + 1 }, (_, i) => [i]); for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[m][n];
}
function speechScore(target, heard) {
  const t = norm(target).split(' ').filter(Boolean), h = norm(heard).split(' ').filter(Boolean);
  if (!t.length) return 0; let hit = 0; const used = new Set();
  t.forEach(w => { const i = h.findIndex((x, k) => !used.has(k) && (x === w || (w.length >= 4 && lev(x, w) <= 1) || (w.length >= 7 && lev(x, w) <= 2))); if (i >= 0) { hit++; used.add(i); } });
  return hit / t.length;
}
App.speechScore = speechScore;

/* ───────── recording ───────── */
let rec = null;
App.recordAudio = function (btn, maxMs = 8000) {
  return new Promise(async (resolve) => {
    if (rec) { rec.stop(); return resolve(null); }
    if (!navigator.mediaDevices || !window.MediaRecorder) { toast('Recording isn’t supported here'); return resolve(null); }
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch (e) { toast('Allow the microphone to record'); return resolve(null); }
    const types = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'];
    const mime = types.find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || '';
    const chunks = [];
    const mr = new MediaRecorder(stream, Object.assign(mime ? { mimeType: mime } : {}, { audioBitsPerSecond: 32000 }));
    rec = mr;
    const old = btn ? btn.innerHTML : '';
    if (btn) { btn.classList.add('rec'); btn.innerHTML = '⏹'; }
    mr.ondataavailable = e => e.data && e.data.size && chunks.push(e.data);
    mr.onstop = () => {
      rec = null; stream.getTracks().forEach(t => t.stop());
      if (btn) { btn.classList.remove('rec'); btn.innerHTML = old; }
      const blob = new Blob(chunks, { type: mr.mimeType || mime || 'audio/webm' });
      if (blob.size < 800) { toast('That was too short — try again'); return resolve(null); }
      const fr = new FileReader(); fr.onload = () => resolve({ data: fr.result, mime: blob.type }); fr.readAsDataURL(blob);
    };
    mr.start(); Sound.tap();
    setTimeout(() => { if (mr.state !== 'inactive') mr.stop(); }, maxMs);
  });
};
App.recordFor = async function (itemId, who, btn) {
  const r = await App.recordAudio(btn, 8000);
  if (!r) return;
  App.saveRecording(itemId, who, r.data, r.mime);
  Sound.check(); toast(who === 'jenny' ? 'Saved — Ari will hear your voice 💜' : 'Saved your recording');
  App.playData(r.data).catch(() => {});
};

/* ───────── speech recognition ───────── */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
function listenRu(onInterim) {
  return new Promise((resolve, reject) => {
    if (!SR) return reject(new Error('unsupported'));
    const r = new SR(); r.lang = 'ru-RU'; r.interimResults = true; r.maxAlternatives = 3; r.continuous = false;
    let finalText = '', alts = [], done = false;
    const finish = () => { if (done) return; done = true; resolve({ text: finalText, alts }); };
    r.onresult = e => {
      let t = '';
      for (let i = 0; i < e.results.length; i++) { t += e.results[i][0].transcript; if (e.results[i].isFinal) { alts = Array.from(e.results[i]).map(a => a.transcript); } }
      finalText = t; onInterim && onInterim(t);
    };
    r.onerror = e => { if (done) return; done = true; reject(e.error || e); };
    r.onend = finish;
    try { r.start(); } catch (e) { reject(e); }
    setTimeout(() => { try { r.stop(); } catch (e) {} }, 7000);
  });
}

/* ═════════════════ PLAYER FRAMEWORK ═════════════════ */
let P = null;   // current session
function openPlayer(session) {
  P = Object.assign({ i: 0, steps: [], retry: [], correct: 0, wrong: 0 }, session);
  $('player').classList.add('open'); Sound.open();
  renderStep();
}
App.closePlayer = function () {
  if (P && P.onClose) P.onClose();
  P = null; $('player').classList.remove('open'); Sound.close();
  try { speechSynthesis.cancel(); } catch (e) {}
  App.renderAll();
};
function progress() {
  const total = P.steps.length; const i = Math.min(P.i, total);
  $('player-fill').style.width = (total ? i / total * 100 : 0) + '%';
  $('player-count').textContent = P.hideCount ? '' : (Math.min(i + 1, total) + '/' + total);
}
function next() { P.i++; if (P.i >= P.steps.length && P.retry.length) { P.steps.push(...P.retry); P.retry = []; } renderStep(); }
App.playerNext = next;
function renderStep() {
  if (!P) return;
  progress();
  const body = $('player-body');
  if (P.i >= P.steps.length) { finish(); return; }
  const st = P.steps[P.i];
  body.innerHTML = ''; body.scrollTop = 0;
  const el = document.createElement('div'); el.className = 'step'; body.appendChild(el);
  STEP[st.type](el, st);
}
function finish() {
  const body = $('player-body');
  const res = P.onFinish ? P.onFinish() : {};
  $('player-fill').style.width = '100%';
  Sound.complete();
  body.innerHTML = `<div class="step" style="text-align:center;justify-content:center">
    <div style="font-size:72px;animation:pop .5s">${res.emoji || '🎉'}</div>
    <div class="step-title" style="margin-top:10px">${esc(res.title || 'Отлично!')}</div>
    <div class="step-text">${res.text || ''}</div>
    ${P.correct + P.wrong ? `<div class="step-text" style="margin-top:10px">${P.correct} right first time · ${P.wrong} to work on</div>` : ''}
    <div class="step-spacer"></div><button class="btn" onclick="App.closePlayer()">Done</button></div>`;
}
const audioBtn = (id, ru, cls = '') => `<button class="audio-btn ${cls}" onclick="event.stopPropagation();App.say(${id ? `'${id}'` : 'null'}, ${esc(JSON.stringify(ru))})">${id && App.recInfo(id).jenny ? '💜' : '🔊'}</button>`;

/* ═════════════════ STEP TYPES ═════════════════ */
const STEP = {};
STEP.intro = (el, st) => {
  const U = UNIT_BY_ID[st.unit]; const stg = STAGES[U.stage];
  el.innerHTML = `<div class="step-kicker" style="color:${stg.color}">${esc(stg.name)}${P.mode === 'practise' ? ' · practice' : ''}</div>
    <div class="step-title">${esc(U.title)}</div><div class="big-ru gold" style="font-size:26px">${R(U.ru)}</div>
    <div class="tip-box">💡 ${esc(stressify(U.tip || ''))}</div>
    ${P.mode === 'learn' ? `<div class="step-text" style="margin-top:14px">You'll hear it, build it, say it, then take it to Jenny. Say <b>everything</b> out loud — that's what makes it stick.</div>` : ''}
    <div class="step-spacer"></div><button class="btn" onclick="App.playerNext()">Let's go</button>`;
};
STEP.phrases = (el, st) => {
  el.innerHTML = `<div class="step-kicker">Listen & repeat</div><div class="step-title">${st.title || 'Phrases'}</div>
    <div class="step-text" style="margin-bottom:12px">Tap each one, listen, and say it out loud twice.</div>
    <div id="ph-list">${st.items.map((it, i) => `<div class="phrase-row" style="animation-delay:${i * 50}ms" data-i="${i}">
      <div class="grow"><div class="phrase-ru">${R(it.ru)}${it.kind === 'jenny' ? ' <span class="jenny-badge">JENNY SAYS</span>' : ''}</div><div class="phrase-en">${esc(it.en)}</div></div>${audioBtn(it.id, it.ru)}</div>`).join('')}</div>
    <div class="step-spacer"></div><button class="btn" id="ph-next" onclick="App.playerNext()">Next</button>`;
  el.querySelectorAll('.phrase-row').forEach(row => row.onclick = () => { const it = st.items[+row.dataset.i]; App.say(it.id, it.ru); row.style.borderColor = 'var(--green)'; });
};
STEP.frame = (el, st) => {
  const U = UNIT_BY_ID[st.unit]; const f = U.frames[st.fi]; const slots = f._slots || f.slots || U.frames[f.slotsFrom].slots;
  const items = expandUnit(U).find(x => x.id === `${U.id}_f${st.fi}`).sentences;
  const tried = new Set(); const need = Math.min(3, slots.length);
  const [pre, post] = stressify(f.ru).split('___');
  el.innerHTML = `<div class="step-kicker">Frame${st.derived ? ' — same words, new frame' : ''}</div><div class="step-title">${esc(f.en)}</div>
    <div class="frame-box"><div class="frame-ru">${esc(pre)}<span class="frame-gap" id="gap">…</span>${esc(post || '')}</div><div class="frame-en" id="fen">Tap a word to drop it in the gap</div></div>
    <div class="chips">${slots.map((s, i) => `<button class="chip" data-i="${i}">${R(s[0])}<small>${esc(s[1])}</small></button>`).join('')}</div>
    <div class="step-text small" style="text-align:center;margin-top:12px" id="fhint">Try at least ${need} — say each sentence out loud.</div>
    <div class="step-spacer"></div><button class="btn" id="fnext" ${P.mode === 'learn' ? 'disabled' : ''} onclick="App.playerNext()">Next</button>`;
  el.querySelectorAll('.chip').forEach(ch => ch.onclick = () => {
    const i = +ch.dataset.i; const s = slots[i]; const it = items[i];
    el.querySelectorAll('.chip').forEach(c => c.classList.remove('on')); ch.classList.add('on', 'tried'); tried.add(i);
    const gap = $('gap'); gap.classList.remove('filled'); void gap.offsetWidth; gap.innerHTML = R(s[0]); gap.classList.add('filled');
    $('fen').textContent = it.en; App.say(it.id, it.ru); Sound.word();
    if (tried.size >= need) { $('fnext').disabled = false; $('fhint').textContent = 'Nice. Try the rest too if you want.'; }
  });
};
STEP.build = (el, st) => {
  const it = st.item; const target = tokens(it.ru);
  const bank = shuffle(target.concat(st.distractors || []));
  let placed = [];
  el.innerHTML = `<div class="step-kicker">Build it</div><div class="step-title" style="font-size:20px">${esc(it.en)}</div>
    <div class="answer-zone" id="az"></div><div class="tile-bank" id="bank">${bank.map((w, i) => `<button class="tile ru" data-i="${i}">${R(w)}</button>`).join('')}</div>
    <div id="fb"></div><div class="step-spacer"></div><button class="btn" id="chk" disabled>Check</button>`;
  const az = $('az');
  const draw = () => { az.innerHTML = placed.map((bi, k) => `<button class="tile ru" data-k="${k}">${R(bank[bi])}</button>`).join(''); $('chk').disabled = !placed.length;
    az.querySelectorAll('.tile').forEach(t => t.onclick = () => { if (st.checked) return; const bi = placed[+t.dataset.k]; placed.splice(+t.dataset.k, 1); el.querySelector(`#bank .tile[data-i="${bi}"]`).classList.remove('used'); Sound.tap(); draw(); }); };
  el.querySelectorAll('#bank .tile').forEach(t => t.onclick = () => { if (st.checked || t.classList.contains('used')) return; t.classList.add('used'); placed.push(+t.dataset.i); Sound.tap(); draw(); });
  $('chk').onclick = () => {
    if (st.checked) return next();
    const ans = placed.map(i => bank[i]).join(' ');
    const ok = norm(ans) === norm(it.ru);
    st.checked = true; az.classList.add(ok ? 'right' : 'wrong');
    result(ok, st, `<div class="feedback ${ok ? 'good' : 'bad'}">${ok ? '✓ ' : '✗ It’s: '}<b class="ru">${R(it.ru)}</b>${ok ? ' — say it out loud!' : ''}</div>`);
    App.say(it.id, it.ru);
    $('chk').textContent = 'Continue'; $('chk').disabled = false;
  };
};
STEP.listen = (el, st) => {
  const it = st.item; const opts = shuffle([it.en].concat(st.wrong));
  el.innerHTML = `<div class="step-kicker">Listen</div><div class="step-title" style="font-size:20px">What does this mean?</div>
    <div class="row" style="justify-content:center;gap:14px;margin:20px 0"><button class="mic-btn" style="margin:0;width:84px;height:84px;font-size:32px" id="lplay">🔊</button>
    <button class="audio-btn" id="lslow" title="Slower" style="width:52px;height:52px">🐢</button></div>
    ${opts.map((o, i) => `<button class="choice" data-o="${esc(o)}">${esc(o)}</button>`).join('')}
    <div id="fb"></div><div class="step-spacer"></div><button class="btn" id="lnext" style="display:none" onclick="App.playerNext()">Continue</button>`;
  const play = rate => App.say(rate ? null : it.id, it.ru, { rate: rate || 0.85 });
  $('lplay').onclick = () => play(); $('lslow').onclick = () => play(0.55);
  setTimeout(() => play(), 350);
  el.querySelectorAll('.choice').forEach(b => b.onclick = () => {
    if (st.checked) return; st.checked = true;
    const ok = b.dataset.o === it.en; b.classList.add(ok ? 'right' : 'wrong');
    if (!ok) el.querySelectorAll('.choice').forEach(x => { if (x.dataset.o === it.en) x.classList.add('right'); });
    result(ok, st, `<div class="feedback ${ok ? 'good' : 'bad'}"><b class="ru">${R(it.ru)}</b> = ${esc(it.en)}</div>`);
    $('lnext').style.display = '';
  });
};
STEP.choose = (el, st) => {
  const it = st.item; const opts = shuffle([it.ru].concat(st.wrong));
  el.innerHTML = `<div class="step-kicker">Pick the Russian</div><div class="step-title" style="font-size:20px">${esc(it.en)}</div><div style="height:12px"></div>
    ${opts.map(o => `<button class="choice ru" style="font-size:17px" data-o="${esc(o)}">${R(o)}</button>`).join('')}
    <div id="fb"></div><div class="step-spacer"></div><button class="btn" id="cnext" style="display:none" onclick="App.playerNext()">Continue</button>`;
  el.querySelectorAll('.choice').forEach(b => b.onclick = () => {
    if (st.checked) return; st.checked = true;
    const ok = b.dataset.o === it.ru; b.classList.add(ok ? 'right' : 'wrong');
    if (!ok) el.querySelectorAll('.choice').forEach(x => { if (x.dataset.o === it.ru) x.classList.add('right'); });
    result(ok, st, ''); App.say(it.id, it.ru); $('cnext').style.display = '';
  });
};
STEP.speak = (el, st) => {
  const it = st.item;
  el.innerHTML = `<div class="step-kicker">Say it</div><div class="step-title" style="font-size:20px">${esc(it.en)}</div>
    <div class="step-text">Say it in Russian. ${SR ? 'Tap the mic and speak.' : 'Record yourself, then compare.'}</div>
    <button class="mic-btn" id="mic">🎙</button><div class="heard" id="heard"></div>
    <div style="text-align:center"><button class="btn small ghost" id="hint" style="display:inline-flex">👀 Show the answer</button></div>
    <div id="ans" style="display:none;text-align:center;margin-top:12px"><div class="big-ru gold" style="font-size:26px">${R(it.ru)}</div><div style="margin-top:8px">${audioBtn(it.id, it.ru)}</div></div>
    <div id="fb"></div><div class="step-spacer"></div>
    <div class="row" id="self" style="display:none"><button class="btn ghost grow" id="nope">Not quite</button><button class="btn green grow" id="yep">I said it ✓</button></div>
    <button class="btn" id="snext" style="display:none" onclick="App.playerNext()">Continue</button>`;
  const showAns = () => { $('ans').style.display = ''; $('hint').style.display = 'none'; };
  $('hint').onclick = () => { showAns(); App.say(it.id, it.ru); };
  const selfRate = () => { $('self').style.display = 'flex'; $('yep').onclick = () => { result(true, st, ''); $('self').style.display = 'none'; $('snext').style.display = ''; }; $('nope').onclick = () => { result(false, st, ''); $('self').style.display = 'none'; $('snext').style.display = ''; }; };
  let busy = false;
  $('mic').onclick = async () => {
    if (st.checked || busy) return;
    if (!SR) {
      const r = await App.recordAudio($('mic'), 6000);
      if (!r) return;
      showAns(); $('heard').innerHTML = `<button class="btn small ghost" style="display:inline-flex" id="mine">▶ Me</button>`;
      $('mine').onclick = () => App.playData(r.data);
      App.playData(r.data).then(() => setTimeout(() => App.say(it.id, it.ru), 300)).catch(() => {});
      selfRate(); return;
    }
    busy = true; $('mic').classList.add('live'); $('heard').textContent = 'Listening…';
    try {
      const res = await listenRu(t => $('heard').textContent = t);
      const heard = [res.text].concat(res.alts || []);
      const best = Math.max(...heard.map(h => speechScore(it.ru, h)));
      $('mic').classList.remove('live'); busy = false;
      if (!res.text) { $('heard').textContent = 'Didn’t catch that — tap and try again'; return; }
      st.tries = (st.tries || 0) + 1;
      if (best >= 0.8) { result(st.tries === 1, st, `<div class="feedback good">✓ Great! I heard: <b class="ru">${esc(res.text)}</b></div>`); showAns(); $('snext').style.display = ''; App.say(it.id, it.ru); }
      else if (st.tries < 3) { $('fb').innerHTML = `<div class="feedback bad">${best >= 0.5 ? 'Close!' : 'Not quite.'} I heard: <b class="ru">${esc(res.text)}</b> — listen and try again.</div>`; showAns(); App.say(it.id, it.ru); }
      else { result(false, st, `<div class="feedback bad">Keep practising this one — it’ll come back later.</div>`); showAns(); $('snext').style.display = ''; }
    } catch (e) {
      $('mic').classList.remove('live'); busy = false;
      $('heard').textContent = (e === 'not-allowed' ? 'Allow the microphone, or ' : 'Speech check isn’t available — ') + 'say it out loud and compare:';
      showAns(); App.say(it.id, it.ru); selfRate();
    }
  };
};
STEP.mission = (el, st) => {
  const U = UNIT_BY_ID[st.unit];
  el.innerHTML = `<div class="step-kicker" style="color:var(--purple)">Your mission</div><div class="step-title">Take it to Jenny 💜</div>
    <div class="mission-box">${esc(stressify(U.mission))}</div>
    <div class="step-text" style="margin-top:14px">It's on your Today list — tick it off once you've done it.</div>
    <div class="step-spacer"></div><button class="btn purple" onclick="App.playerNext()">Got it</button>`;
};
STEP.task = (el, st) => {
  el.innerHTML = `<div class="step-kicker">${esc(st.kicker || '')}</div><div class="step-title">${esc(st.title)}</div><div class="mission-box" style="background:var(--s2);border-color:var(--border)">${esc(stressify(st.text))}</div>
    <div class="step-spacer"></div><button class="btn" onclick="App.playerNext()">OK</button>`;
};
function result(ok, st, html) {
  if (ok) { Sound.right(); if (!st.retried) P.correct++; }
  else { Sound.wrong(); if (!st.retried) { P.wrong++; P.retry.push(Object.assign({}, st, { checked: false, tries: 0, retried: true })); } }
  if (html) $('fb').innerHTML = html;
}
function tokens(ru) { return ru.replace(/[.!?…]+$/, '').split(/\s+/).filter(Boolean); }

/* ═════════════════ EXERCISE GENERATORS ═════════════════ */
function poolFrom(unitIds, kinds = ['phrase', 'sentence', 'jenny']) {
  const out = [];
  unitIds.forEach(id => { const U = UNIT_BY_ID[id]; if (U) expandUnit(U).forEach(it => { if (kinds.includes(it.kind) && !it.ru.includes('___')) out.push(it); }); });
  return out;
}
function learnedIds() { return UNITS.filter(u => App.isLearned(u.id)).map(u => u.id); }
function exBuild(it, pool) {
  const tk = tokens(it.ru).map(norm);
  const others = shuffle(pool.filter(x => x.id !== it.id).flatMap(x => tokens(x.ru))).filter(w => !tk.includes(norm(w)));
  const uniq = []; others.forEach(w => { if (!uniq.some(u => norm(u) === norm(w))) uniq.push(w); });
  const low = w => /^Я$/.test(plain(w)) ? w : w.charAt(0).toLowerCase() + w.slice(1);
  return { type: 'build', item: it, distractors: uniq.slice(0, Math.min(3, Math.max(2, 6 - tk.length))).map(low) };
}
function exListen(it, pool) {
  const wrong = shuffle(pool.filter(x => x.en !== it.en)).map(x => x.en).filter((v, i, a) => a.indexOf(v) === i).slice(0, 2);
  return { type: 'listen', item: it, wrong };
}
function exChoose(it, pool) {
  const wrong = shuffle(pool.filter(x => norm(x.ru) !== norm(it.ru))).map(x => x.ru).filter((v, i, a) => a.indexOf(v) === i).slice(0, 2);
  return { type: 'choose', item: it, wrong };
}
const buildable = it => { const n = tokens(it.ru).length; return n >= 2 && n <= 8; };
function mixExercises(main, older, counts) {
  const pool = main.concat(older);
  const pick = (arr, n, filt = () => true) => shuffle(arr.filter(filt)).slice(0, n);
  const ex = [];
  const fromMain = k => Math.ceil(k * (older.length ? 0.65 : 1));
  pick(main, fromMain(counts.build), buildable).concat(pick(older, counts.build - fromMain(counts.build), buildable)).forEach(it => ex.push(exBuild(it, pool)));
  pick(main, fromMain(counts.listen)).concat(pick(older, counts.listen - fromMain(counts.listen))).forEach(it => ex.push(exListen(it, pool)));
  if (counts.choose) pick(pool, counts.choose).forEach(it => ex.push(exChoose(it, pool)));
  const sp = pick(main, fromMain(counts.speak)).concat(pick(older, counts.speak - fromMain(counts.speak))).map(it => ({ type: 'speak', item: it }));
  // interleave: build/listen shuffled, speaking spread towards the end
  const a = shuffle(ex); const out = [];
  a.forEach((x, i) => { out.push(x); if (sp.length && i % 2 === 1) out.push(sp.shift()); });
  return out.concat(sp);
}

/* ═════════════════ LESSONS ═════════════════ */
App.startLesson = function (unitId, mode) {
  const U = UNIT_BY_ID[unitId]; if (!U) return;
  App.closeSheet && $('sheet').classList.contains('open') && App.closeSheet();
  const items = expandUnit(U);
  const phrases = items.filter(i => i.kind === 'phrase' || i.kind === 'jenny');
  const steps = [{ type: 'intro', unit: unitId }];
  if (mode === 'learn' || mode === 'peek') {
    if (phrases.length) steps.push({ type: 'phrases', items: phrases, title: U.frames ? 'Handy phrases' : 'The phrases' });
    (U.frames || []).forEach((f, fi) => steps.push({ type: 'frame', unit: unitId, fi, derived: f.slotsFrom !== undefined }));
    if (U.listen && mode === 'peek') steps.push({ type: 'task', kicker: 'Listening', title: 'Listening for this unit', text: U.listen });
  }
  if (mode === 'learn') {
    const main = poolFrom([unitId]);
    const older = poolFrom(learnedIds().filter(id => id !== unitId)).slice(-60);
    const n = main.length;
    steps.push(...mixExercises(main, n < 6 ? older : [], { build: Math.min(4, Math.max(2, n)), listen: 3, speak: 3 }));
    steps.push({ type: 'mission', unit: unitId });
  }
  if (mode === 'practise') {
    const main = poolFrom([unitId]);
    const older = poolFrom(learnedIds().filter(id => id !== unitId));
    steps.push(...mixExercises(main, older, { build: 5, listen: 3, speak: 3, choose: 2 }));
    if (U.listen) steps.push({ type: 'task', kicker: 'Bonus listening', title: 'When you have 15 minutes', text: U.listen });
  }
  openPlayer({
    mode, unit: unitId, steps,
    onFinish() {
      const ds = todayDS();
      if (mode === 'learn') {
        const already = App.isLearned(unitId);
        if (!already) write('lessons/' + unitId, { learned: Date.now(), learnedOn: ds });
        write(`days/${ds}/tasks/learn_${unitId}`, true);
        const added = App.addCards(unitCards(U));
        return { emoji: U.bonus ? '🎄' : '📘', title: 'Lesson done!', text: `${added ? added + ' new flashcards added. ' : ''}Now go do your mission with Jenny.` };
      }
      if (mode === 'practise') {
        if (!App.isPractised(unitId)) write('lessons/' + unitId + '/practised', Date.now()), write('lessons/' + unitId + '/practisedOn', ds);
        write(`days/${ds}/tasks/practise_${unitId}`, true);
        return { emoji: '💪', title: 'Practice done!', text: 'Next: write 3 sentences for Jenny to check.' };
      }
      return { emoji: '👀', title: 'Refreshed!', text: '' };
    }
  });
};
App.startReview = function () {
  const ids = learnedIds();
  if (!ids.length) { toast('Do your first lesson first 🙂'); return; }
  const recent = ids.slice(-6), older = ids.slice(0, -6);
  const steps = mixExercises(poolFrom(recent), poolFrom(older), { build: 4, listen: 3, speak: 2, choose: 2 });
  openPlayer({ mode: 'review', steps, onFinish() { write(`days/${todayDS()}/tasks/review`, true); return { emoji: '🧩', title: 'Weekly mix-up done!', text: 'Everything you know, all mixed together.' }; } });
};
App.startDrill = function () {
  const ids = learnedIds();
  if (!ids.length) { toast('Do your first lesson first 🙂'); return; }
  const pool = poolFrom(ids);
  const steps = [];
  shuffle(pool).slice(0, 10).forEach((it, i) => steps.push(i % 2 ? { type: 'speak', item: it } : exListen(it, pool)));
  openPlayer({ mode: 'drill', steps, onFinish() { return { emoji: '🎧', title: 'Drill done!', text: '' }; } });
};

/* ═════════════════ FLASHCARDS ═════════════════ */
App.startCards = function () {
  const { reviews, fresh } = App.dueCards();
  const queue = shuffle(reviews.slice(0, 80)).concat(fresh).map(([id]) => id);
  if (!queue.length) {
    write(`days/${todayDS()}/tasks/cards`, true);
    toast(Object.keys(S.cards).length ? 'Nothing due right now 🎉' : 'Cards appear after your first lesson'); App.renderAll(); return;
  }
  const steps = queue.map(id => ({ type: 'card', id }));
  openPlayer({ mode: 'cards', steps, onFinish() { write(`days/${todayDS()}/tasks/cards`, true); return { emoji: '🃏', title: 'Cards done!', text: 'See you tomorrow — they’ll be back right before you forget them.' }; } });
};
STEP.card = (el, st) => {
  const c = S.cards[st.id]; if (!c) return next();
  const it = App.getItem(c.item); if (!it) return next();
  const isP = c.dir === 'p';
  const isNew = c.st === 0;
  el.innerHTML = `<div class="step-kicker">${isNew ? 'New card' : c.st === 2 ? 'Review' : 'Learning'}${it.kind === 'jennyphrase' ? ' · <span class="jenny-badge">JENNY</span>' : ''}</div>
    <div class="fc" id="fc">
      ${isP ? `<div class="big-en" style="font-size:22px;color:var(--text)">${esc(it.en)}</div><div class="fc-hint">Say it in Russian — out loud — then tap</div>`
            : `<div class="big-ru gold">${R(it.ru)}</div><div style="margin-top:14px">${audioBtn(it.id, it.ru)}</div><div class="fc-hint">What does it mean? Tap to check</div>`}
      <div id="fc-back"></div>
    </div>
    <div id="rates"></div>`;
  if (!isP) setTimeout(() => App.say(it.id, it.ru), 250);
  const flip = () => {
    if (st.flipped) return; st.flipped = true; Sound.tap();
    $('fc-back').innerHTML = `<div class="fc-back">${isP ? `<div class="big-ru gold">${R(it.ru)}</div><div style="margin-top:12px">${audioBtn(it.id, it.ru)}</div>` : `<div class="big-en" style="font-size:19px;color:var(--text)">${esc(it.en)}</div>`}
      ${it.examples ? `<div class="small muted" style="margin-top:12px">${it.examples.map(e => R(e.ru)).join(' · ')}</div>` : ''}</div>`;
    el.querySelector('.fc-hint') && el.querySelector('.fc-hint').remove();
    if (isP) App.say(it.id, it.ru);
    const pv = App.previewRatings(c);
    $('rates').innerHTML = `<div class="rate-row">
      <button class="rate again" data-g="1">Again<small>${pv ? App.fmtInterval(pv[1].due) : ''}</small></button>
      <button class="rate hard" data-g="2">Hard<small>${pv ? App.fmtInterval(pv[2].due) : ''}</small></button>
      <button class="rate good" data-g="3">Good<small>${pv ? App.fmtInterval(pv[3].due) : ''}</small></button>
      <button class="rate easy" data-g="4">Easy<small>${pv ? App.fmtInterval(pv[4].due) : ''}</small></button></div>`;
    $('rates').querySelectorAll('.rate').forEach(b => b.onclick = () => {
      const g = +b.dataset.g; App.rateCard(st.id, g);
      g === 1 ? Sound.wrong() : Sound.right();
      const nc = S.cards[st.id];
      if (nc && nc.due - Date.now() < 15 * 60000) P.steps.push({ type: 'card', id: st.id });   // comes back this session
      next();
    });
  };
  $('fc').onclick = flip;
};

/* ═════════════════ SENTENCE BUILDER ═════════════════ */
App.openBuilder = function () {
  const ids = learnedIds();
  const frames = [];
  ids.forEach(id => (UNIT_BY_ID[id].frames || []).forEach((f, fi) => frames.push({ unit: id, fi, f })));
  if (!frames.length) { toast('Frames unlock as you do lessons — start with today’s'); return; }
  const steps = [{ type: 'builderMenu', frames }];
  openPlayer({ mode: 'builder', steps, hideCount: true });
};
STEP.builderMenu = (el, st) => {
  el.innerHTML = `<div class="step-kicker">Sentence builder</div><div class="step-title">Pick a frame</div><div class="step-text" style="margin-bottom:12px">Swap words in and hear how it sounds. Every frame × every word = a real sentence.</div>
    ${st.frames.slice().reverse().map((x, i) => `<div class="phrase-row" data-i="${st.frames.length - 1 - i}"><div class="grow"><div class="phrase-ru">${R(x.f.ru).replace('___', '<span style="color:var(--gold)">___</span>')}</div><div class="phrase-en">${esc(x.f.en)}</div></div><div class="task-go">›</div></div>`).join('')}`;
  el.querySelectorAll('.phrase-row').forEach(r => r.onclick = () => {
    const x = st.frames[+r.dataset.i];
    P.steps.splice(P.i + 1, P.steps.length, { type: 'frame', unit: x.unit, fi: x.fi }, { type: 'builderMenu', frames: st.frames });
    next();
  });
};

App.STEP = STEP;
App._session = () => P;   // used by automated tests
})();
