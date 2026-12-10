# Russian for Jenny (v6)

Ari's Russian learning app — a PWA hosted on GitHub Pages, synced between Ari's Android phone and Jenny's iPhone through Firebase Realtime Database.

## What's in it
- **Curriculum** (`curriculum.js`): warm-up "lifelines" (9–18 Dec 2026), then Stage 1 power frames, Stage 2 cases-through-frames, Stage 3 conversation. Each lesson = sentence frames + swap words, listen, build, speak, then a mission with Jenny.
- **Daily plan**: progress-based — missing a day never piles up undone lessons. Mon/Wed learn, Tue/Thu practise + write for Jenny, Fri mix-up quiz, Sat Russian-only chat, Sun listening. Busy mode = flashcards only.
- **Flashcards**: FSRS spaced repetition (`vendor/ts-fsrs.umd.js`).
- **Jenny mode**: send phrases (with her voice), challenges and messages; check Ari's writing; record native audio for lesson phrases.
- **Language**: English or Русский per phone (⚙ Settings → Language). Jenny defaults to Russian, Ari to English. `i18n.js` swaps the on-screen text; lesson content stays as written.
- **Tutorial**: ⚙ Settings → App tutorial — a spotlight tour of every feature, separate for Ari and Jenny, in both languages (`tour.js`).
- **Offline**: service worker caches the whole app; progress saves on the phone first and syncs when back online.

## Files
`index.html` · `app.css` · `app.js` (storage, sync, plans, views) · `player.js` (lessons, cards, drills) · `curriculum.js` · `i18n.js` (Russian interface) · `tour.js` (tutorial) · `sw.js` · `manifest.json` · `icons/` · `vendor/` (Firebase compat SDK 10.14.1, ts-fsrs 4.7.1)

## Firebase rules
Paste `database.rules.json` into Firebase console → Realtime Database → Rules. Data lives under `spaces/<sync code>`; the old v5 data at `progress` stays readable (for the one-time import) but can't be written.

## Releasing an update
Bump the version in `sw.js` (`VERSION`), and the `?v=` query strings in `index.html` + `sw.js`, so phones pick up the new files.
