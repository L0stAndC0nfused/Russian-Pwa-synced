/* ════════════════════════════════════════════════════════════════
   APP TUTORIAL — a spotlight tour, one for Ari and one for Женя.
   Only starts from ⚙ Settings → App tutorial. Written in both
   languages; shows in whichever language the app is set to.
   ════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const App = window.App;

/* step: { go: view, sheet: 'settings'|'day'|null, sel: selector(s), need: skip if not on screen,
           en: [title, body], ru: [title, body] }   body = 'text' or ['text', ['bullet', …]] */
const ARI = [
  { en: ['👋 Welcome to the tour', 'This walks you through every part of the app, screen by screen. Tap Next to move on, Back to go back, or ✕ to stop. You can restart it any time from ⚙ Settings → App tutorial.'],
    ru: ['👋 Добро пожаловать', 'Эта экскурсия покажет каждую часть приложения, экран за экраном. «Далее» — дальше, «Назад» — назад, ✕ — выйти. Запустить снова можно в ⚙ Настройки → Обучение.'] },
  { go: 'today', sel: '#view-today .hero',
    en: ['Your day at a glance', 'Today’s date, the stage you’re in (Warm-up, then Stages 1–3) and your day streak 🔥. The streak goes up every day you finish your plan — on busy days, just your flashcards count.'],
    ru: ['Твой день с первого взгляда', 'Сегодняшняя дата, этап, на котором ты сейчас (разминка, потом этапы 1–3), и серия дней 🔥. Серия растёт каждый день, когда ты выполняешь план, а в занятые дни достаточно карточек.'] },
  { go: 'today', sel: ['#view-today .today-ring'],
    en: ['Today’s progress', 'The ring fills up as you tick off tasks. Underneath: roughly how many minutes today’s plan takes and how many flashcards are waiting for you.'],
    ru: ['Прогресс за сегодня', 'Кольцо заполняется, когда ты отмечаешь задания. Ниже — примерно сколько минут займёт план и сколько карточек тебя ждёт.'] },
  { go: 'today', sel: '#view-today .task',
    en: ['Your tasks', ['Each task is one thing to do today.', ['Tap a task to start it — lessons, practice, flashcards and writing open straight away.', 'Tap the circle on the left to tick it off. Lessons tick themselves when you finish them.', '⏱ is roughly how long it takes. ▶ starts a timer (for chats and listening).', 'Anything marked “optional” (bonus lessons, challenges) never stops your day counting.']]],
    ru: ['Твои задания', ['Каждое задание — одно дело на сегодня.', ['Нажми на задание, чтобы начать: уроки, практика, карточки и письмо открываются сразу.', 'Нажми на кружок слева, чтобы отметить. Уроки отмечаются сами, когда ты их проходишь.', '⏱ — примерное время. ▶ запускает таймер (для разговора и аудирования).', '«По желанию» (бонусные уроки, задания) никогда не мешает засчитать день.']]] },
  { go: 'today',
    en: ['How the week works', [null, ['Mon & Wed — a new lesson + a mission to try with Jenny.', 'Tue & Thu — practise it, then write 3 sentences for Jenny to check.', 'Fri — the weekly mix-up quiz + listening.', 'Sat — a Russian-only chat with Jenny + her challenge.', 'Sun — listening (cartoons and videos).', 'Flashcards every day.', 'Until 19 Dec it’s short warm-up days (5–10 min) for mocks.', 'Missed a day? The plan just carries on from where you are — nothing piles up.']]],
    ru: ['Как устроена неделя', [null, ['Пн и Ср — новый урок + задание с Женей.', 'Вт и Чт — практика, потом 3 предложения для Жени на проверку.', 'Пт — недельная смесь + аудирование.', 'Сб — разговор только по-русски с Женей + её задание.', 'Вс — аудирование (мультики и видео).', 'Карточки — каждый день.', 'До 19 декабря — короткие дни-разминки (5–10 минут) из-за экзаменов.', 'Пропустил день? План просто продолжится с того места, где ты остановился.']]] },
  { go: 'today', sel: ['#view-today .inbox-card'],
    en: ['Messages from Jenny', 'When Jenny sends you a phrase or a message, or checks your writing, a card with a purple JENNY badge appears at the top of Today. Phrases she sends go straight into your flashcards — in her voice if she recorded it.'],
    ru: ['Сообщения от Жени', 'Когда Женя присылает фразу или сообщение или проверяет твой текст, наверху вкладки «Сегодня» появляется карточка с фиолетовой меткой ЖЕНЯ. Её фразы сразу попадают в твои карточки — с её голосом, если она записала.'] },
  { sel: '#sync-pill',
    en: ['Sync', 'Green = everything is saved and shared with Jenny’s phone. No internet is fine — it saves on your phone and sends when you’re back online. Tap it for the details.'],
    ru: ['Синхронизация', 'Зелёный — всё сохранено и дошло до телефона Жени. Без интернета тоже можно: всё сохранится на телефоне и отправится, когда связь вернётся. Нажми, чтобы увидеть подробности.'] },
  { sel: '#bottom-nav',
    en: ['Five tabs', 'Today, Calendar, Learn, Words and Progress. The ⚙ gear at the top right opens Settings. Let’s look at each tab.'],
    ru: ['Пять вкладок', 'Сегодня, Календарь, Учить, Слова и Прогресс. ⚙ вверху справа — настройки. Посмотрим каждую вкладку.'] },
  { go: 'cal', sel: '#cal-grid', pos: 'bottom',
    en: ['📅 Calendar', [null, ['Tinted days show which stage that day’s lessons are in. Coloured dots are events.', 'Top-left mark: green = everything done, blue = marked complete.', 'Bottom-left mark: you used that day’s words with Jenny.', '💜 = Jenny gave you a challenge that day.', 'Swipe left or right to change month. ● jumps back to today.']]],
    ru: ['📅 Календарь', [null, ['Цветной фон дня — этап, к которому относятся уроки в этот день. Цветные точки — события.', 'Метка слева вверху: зелёная — всё сделано, синяя — день отмечен вручную.', 'Метка слева внизу: слова этого дня использованы в разговоре с Женей.', '💜 — в этот день было задание от Жени.', 'Листай влево-вправо, чтобы сменить месяц. ● — вернуться к сегодняшнему дню.']]] },
  { go: 'cal', sheet: 'day', sel: '#sheet', pos: 'bottom',
    en: ['Tap any day', [null, ['Events: add a note or plan and pick a colour — you and Jenny can both add them.', 'The Russian plan for that day. Future days show what’s coming.', '“Words I used today”: tap a word each time you use it with Jenny (double-tap to undo).', '“Mark day as complete”: for days you practised another way, like a long chat with Jenny.']]],
    ru: ['Нажми на любой день', [null, ['События: добавь заметку или план и выбери цвет — добавлять могут и ты, и Женя.', 'План по русскому на этот день. В будущих днях видно, что впереди.', '«Слова, которые я сегодня использовал»: нажимай на слово каждый раз, когда говоришь его Жене (двойное нажатие — отменить).', '«Отметить день как выполненный» — для дней, когда ты занимался по-другому, например долго говорил с Женей.']]] },
  { go: 'learn', sel: '#view-learn .big-action',
    en: ['📘 Learn — your next lesson', ['Your next lesson is always at the top. Every lesson goes:', ['Hear the phrases and repeat them out loud.', 'Learn the frame — a sentence with a gap ___ you can drop words into.', 'Build sentences by tapping words.', 'Listen and pick what it means.', 'Say it — the app listens and checks you.', 'A mission to try with Jenny.']]],
    ru: ['📘 Учить — следующий урок', ['Следующий урок всегда наверху. Каждый урок устроен так:', ['Послушай фразы и повтори вслух.', 'Выучи шаблон — предложение с пропуском ___, куда можно вставлять слова.', 'Составляй предложения, нажимая на слова.', 'Слушай и выбирай, что это значит.', 'Скажи сам — приложение слушает и проверяет.', 'Задание, которое нужно попробовать с Женей.']]] },
  { go: 'learn', sel: ['#view-learn .big-action[onclick*="practise"]'],
    en: ['🔁 Practise', 'The day after a lesson you practise it: build, listen and speak, mixed with older phrases so nothing fades.'],
    ru: ['🔁 Практика', 'На следующий день после урока ты его отрабатываешь: составляешь, слушаешь и говоришь — вперемешку со старыми фразами, чтобы ничего не забылось.'] },
  { go: 'learn', sel: '#view-learn .big-action[onclick*="startCards"]',
    en: ['🃏 Flashcards', [null, ['Say the answer out loud first, then tap to flip the card.', 'Rate yourself honestly: Again (forgot), Hard, Good or Easy.', 'Each card comes back just before you’d forget it — so a few minutes a day is enough.', 'At most 15 new cards a day, so it never gets out of hand.']]],
    ru: ['🃏 Карточки', [null, ['Сначала скажи ответ вслух, потом нажми, чтобы перевернуть карточку.', 'Честно оцени себя: Снова (забыл), Трудно, Хорошо или Легко.', 'Каждая карточка возвращается прямо перед тем, как ты её забудешь — так что хватает нескольких минут в день.', 'Не больше 15 новых карточек в день.']]] },
  { go: 'learn', sel: '#view-learn .big-action[onclick*="openBuilder"]',
    en: ['🧱 Builder & 🎧 drill', [null, ['Sentence builder: pick any frame you’ve learned, swap words in to make your own sentences and tap to hear them.', 'Listen & speak drill: 10 quick rounds from everything you know — perfect for a spare 5 minutes.']]],
    ru: ['🧱 Конструктор и 🎧 тренировка', [null, ['Конструктор предложений: выбери любой выученный шаблон, вставляй слова, составляй свои предложения и слушай их.', 'Тренировка «слушай и говори»: 10 быстрых раундов по всему, что ты знаешь, — для свободных 5 минут.']]] },
  { go: 'learn', sel: '#view-learn .unit-row',
    en: ['All the lessons', [null, ['✓ = learned. A half circle means it still needs practising.', '★ = bonus lesson (optional).', 'Faded = locked until you get there.', 'Tap a learned lesson to look at it again, or 🔁 to practise it any time.']]],
    ru: ['Все уроки', [null, ['✓ — выучено. Половинка — ещё нужно отработать.', '★ — бонусный урок (по желанию).', 'Бледные — закрыты, пока ты до них не дойдёшь.', 'Нажми на выученный урок, чтобы посмотреть ещё раз, или 🔁, чтобы потренироваться.']]] },
  { go: 'words', sel: '#view-words .card',
    en: ['📖 Words', [null, ['Add your own word or phrase here — it becomes a flashcard.', 'Below: everything you’ve learned, searchable.', '🔊 plays it (💜 = Jenny’s voice).', '🎙 records you saying it, ▶ plays your recording back so you can compare.']]],
    ru: ['📖 Слова', [null, ['Здесь можно добавить своё слово или фразу — оно станет карточкой.', 'Ниже — всё, что ты выучил, с поиском.', '🔊 — послушать (💜 — голос Жени).', '🎙 — записать себя, ▶ — послушать свою запись и сравнить.']]] },
  { go: 'progress', sel: '#view-progress .stats',
    en: ['📈 Progress', 'The big ring shows how many days you’ve done since you started. Tap any tile for details: your streak history, every lesson, flashcard stats, and all your writing with Jenny’s corrections.'],
    ru: ['📈 Прогресс', 'Большое кольцо — сколько дней ты выполнил с самого начала. Нажми на любую плитку, чтобы увидеть подробности: историю серии, все уроки, статистику карточек и все тексты с исправлениями Жени.'] },
  { sel: '.topbar .icon-btn',
    en: ['⚙ Settings', 'Everything else lives in here. Let’s open it.'],
    ru: ['⚙ Настройки', 'Всё остальное — здесь. Давай откроем.'] },
  { sheet: 'settings', sel: '#set-invite',
    en: ['💌 Invite Jenny', 'Sends Jenny the link that sets up her side of the app, already synced with yours. You’ve done this already — it’s here if she ever needs it again (e.g. a new phone).'],
    ru: ['💌 Пригласить Женю', 'Отправляет Жене ссылку, которая настраивает её сторону приложения, уже связанную с твоей. Это уже сделано — кнопка здесь на случай, если понадобится снова (например, новый телефон).'] },
  { sheet: 'settings', sel: '#set-busy',
    en: ['🧘 Busy mode', 'For exam weeks: pick an end date and every day shrinks to just flashcards. Your streak keeps going. Turn it off any time.'],
    ru: ['🧘 Режим занятости', 'Для недель экзаменов: выбери дату окончания, и каждый день будет только с карточками. Серия не прервётся. Выключить можно в любой момент.'] },
  { sheet: 'settings', sel: '#set-notif',
    en: ['🔔 Notifications', 'On for this phone, then choose what you get: Jenny’s phrases and messages, her corrections, a daily reminder and a late streak-saver (with times). “Send a test” checks Jenny’s phone is getting them too.'],
    ru: ['🔔 Уведомления', 'Включи их на этом телефоне и выбери, что получать: фразы и сообщения Жени, её исправления, ежедневное напоминание и позднее «спасение серии» (со временем). «Отправить тест» проверяет, что уведомления доходят и до Жени.'] },
  { sheet: 'settings', sel: '#set-voice',
    en: ['🔊 Russian voice', 'Test the robot voice here. If it sounds English or stays silent, follow the steps underneath to install the Russian voice. Jenny’s recordings always play instead when she’s recorded one.'],
    ru: ['🔊 Русский голос', 'Здесь можно проверить голос робота. Если он звучит по-английски или молчит, следуй инструкции ниже, чтобы установить русский голос. Записи Жени всегда звучат вместо робота.'] },
  { sheet: 'settings', sel: '#set-lang',
    en: ['🌍 Language', 'Switch the whole app to Russian when you fancy a challenge. It only changes this phone — Jenny’s stays the way she likes it.'],
    ru: ['🌍 Язык', 'Переключи всё приложение на русский, когда захочешь усложнить себе жизнь. Меняется только на этом телефоне — у Жени всё останется как ей нравится.'] },
  { sheet: 'settings', sel: '#set-tutorial',
    en: ['🎉 That’s everything!', 'You can restart this tour from here whenever you like. Now go and do today’s plan. Удачи! 💪'],
    ru: ['🎉 Вот и всё!', 'Эту экскурсию можно запустить снова отсюда. А теперь — за сегодняшний план. Удачи! 💪'] },
];

const JENNY = [
  { en: ['👋 Hi Женя!', 'This is a tour of your side of the app. Here you help Ari learn Russian: send him phrases and challenges, check his writing and record your voice for his lessons. Next to move on, ✕ to stop. Restart any time from ⚙ Settings → App tutorial.'],
    ru: ['👋 Привет, Женя!', 'Это экскурсия по твоей стороне приложения. Здесь ты помогаешь Ари учить русский: отправляешь ему фразы и задания, проверяешь его тексты и записываешь свой голос для его уроков. «Далее» — дальше, ✕ — выйти. Запустить снова можно в ⚙ Настройки → Обучение.'] },
  { go: 'jhome', sel: '#view-jhome .today-ring',
    en: ['How Ari is doing today', 'The ring shows how much of today’s plan Ari has done. Underneath: his day streak 🔥 and how many flashcards he’s learned.'],
    ru: ['Как дела у Ари сегодня', 'Кольцо показывает, какую часть плана на сегодня Ари уже выполнил. Ниже — сколько дней подряд он занимается 🔥 и сколько карточек выучил.'] },
  { go: 'jhome', sel: ['#view-jhome .big-action'],
    en: ['Something to check', 'When Ari sends you some writing, this button appears. Tap it to check it.'],
    ru: ['Есть что проверить', 'Когда Ари присылает тебе текст, появляется эта кнопка. Нажми, чтобы проверить.'] },
  { go: 'jhome', sel: ['#view-jhome .jh-learned'],
    en: ['What he’s just learned', 'Ari’s latest lesson. Try using these phrases with him today — hearing them from you is what makes them stick.'],
    ru: ['Что он только что выучил', 'Последний урок Ари. Попробуй использовать эти фразы в разговоре с ним сегодня — когда он слышит их от тебя, они лучше запоминаются.'] },
  { go: 'jhome', sel: '#view-jhome .task',
    en: ['His plan for today', [null, ['All of Ari’s tasks for today. A tick = done.', '“Mission with Jenny” is something he has to try with you — so help him out!', 'The longer descriptions are in English on purpose — they’re Ari’s explanations.']]],
    ru: ['Его план на сегодня', [null, ['Все задания Ари на сегодня. Галочка — выполнено.', '«Задание с Женей» — это то, что он должен попробовать с тобой, так что помоги ему!', 'Подробные описания — на английском специально: это объяснения для Ари.']]] },
  { go: 'jhome', sel: ['#view-jhome .jh-sent'],
    en: ['What you’ve sent', 'Your latest phrases, challenges and messages — you can see if Ari has done the challenge or read the message. ✕ deletes one.'],
    ru: ['Что ты отправила', 'Твои последние фразы, задания и сообщения — видно, выполнил ли Ари задание и прочитал ли сообщение. ✕ удаляет.'] },
  { sel: '#bottom-nav',
    en: ['Five tabs', 'Ari, Send, Check, Record and Calendar. The ⚙ at the top right is Settings.'],
    ru: ['Пять вкладок', 'Ари, Отправить, Проверка, Запись и Календарь. ⚙ вверху справа — настройки.'] },
  { go: 'jsend', sel: '#view-jsend .card:nth-child(1)',
    en: ['💬 A phrase for Ari', [null, ['Type a phrase in Russian and what it means in English. Forget the English? Leave it empty and it’s translated for you.', 'It goes straight into his flashcards.', 'Tap 🎙 to record yourself saying it — then he hears your voice instead of the robot.', 'Add a note if it helps (when to say it, who to say it to).']]],
    ru: ['💬 Фраза для Ари', [null, ['Напиши фразу по-русски и что она значит по-английски. Забыла английский? Оставь поле пустым — перевод появится сам.', 'Она сразу попадёт в его карточки.', 'Нажми 🎙, чтобы записать, как ты её говоришь, — тогда он услышит твой голос, а не робота.', 'Можно добавить заметку (когда это говорить, кому).']]] },
  { go: 'jsend', sel: '#view-jsend .card:nth-child(2)',
    en: ['🎯 A challenge', 'It shows up as a task in his plan — for example “Ask me 3 questions in Russian at dinner”. Ari ticks it off when he’s done it, and you’ll see that. Challenges are optional, so they never break his day.'],
    ru: ['🎯 Задание', 'Оно появится в его плане как задание — например, «Задай мне за ужином 3 вопроса по-русски». Ари отметит его, когда выполнит, и ты это увидишь. Задания необязательные, поэтому день из-за них не «сгорит».'] },
  { go: 'jsend', sel: '#view-jsend .card:nth-child(3)',
    en: ['💌 A message', 'Just write to him in Russian. Reading real messages from you is the best practice he can get. Short, simple sentences work best for now.'],
    ru: ['💌 Сообщение', 'Просто напиши ему по-русски. Читать твои настоящие сообщения — лучшая практика для него. Пока лучше короткие и простые предложения.'] },
  { go: 'jcheck', sel: '#view-jcheck .card',
    en: ['✅ Check', [null, ['On Tuesdays and Thursdays Ari writes 3 sentences for you — they appear here.', 'All correct? Tap “Perfect”.', 'Mistakes? Fix the text right in the box, add a note if you like, and send. He sees your version next to his.', 'The number on the tab = how many are waiting.']]],
    ru: ['✅ Проверка', [null, ['По вторникам и четвергам Ари пишет для тебя 3 предложения — они появляются здесь.', 'Всё правильно? Нажми «Идеально».', 'Есть ошибки? Исправь текст прямо в поле, если хочешь — добавь заметку, и отправь. Он увидит твой вариант рядом со своим.', 'Число на вкладке — сколько текстов ждёт проверки.']]] },
  { go: 'jrecord', sel: ['#view-jrecord .word-row', '#view-jrecord .card'],
    en: ['🎙 Record', [null, ['The most useful thing you can do: record the phrases in your voice.', 'Tap 🎙, say the phrase, tap again to stop. ▶ plays it, ↺ re-records.', 'Start with the newest lesson — “next lesson” means Ari is about to learn it.', 'The numbers show how many you’ve recorded.']]],
    ru: ['🎙 Запись', [null, ['Самое полезное, что ты можешь сделать, — записать фразы своим голосом.', 'Нажми 🎙, скажи фразу, нажми ещё раз, чтобы остановить. ▶ — послушать, ↺ — перезаписать.', 'Начни с самого нового урока — «следующий урок» значит, что Ари скоро будет его проходить.', 'Цифры показывают, сколько уже записано.']]] },
  { go: 'cal', sel: '#cal-grid', pos: 'bottom',
    en: ['📅 Calendar', [null, ['A shared calendar. The green corner mark = Ari did everything that day.', '💜 = a day with one of your challenges.', 'Tap a day to add an event or a note (like weekend plans) — Ari sees them too.', 'Swipe left or right to change month.']]],
    ru: ['📅 Календарь', [null, ['Общий календарь. Зелёная метка в углу — Ари выполнил всё в этот день.', '💜 — день с твоим заданием.', 'Нажми на день, чтобы добавить событие или заметку (например, планы на выходные) — Ари тоже их увидит.', 'Листай влево-вправо, чтобы сменить месяц.']]] },
  { sel: '#sync-pill',
    en: ['Sync', 'Green = everything is saved and has reached Ari’s phone. No internet is fine — it all sends when you’re back online.'],
    ru: ['Синхронизация', 'Зелёный — всё сохранено и дошло до телефона Ари. Без интернета тоже можно: всё отправится, когда связь вернётся.'] },
  { sheet: 'settings', sel: '#set-notif',
    en: ['🔔 Notifications', 'Turn them on for this phone and choose what you hear about: when Ari finishes his Russian for the day, when he sends writing to check, and an evening nudge if he still hasn’t practised (so you can poke him 😉).'],
    ru: ['🔔 Уведомления', 'Включи их на этом телефоне и выбери, о чём сообщать: когда Ари закончил русский за день, когда он прислал текст на проверку, и вечернее напоминание, если он ещё не занимался (тогда можно его подтолкнуть 😉).'] },
  { sheet: 'settings', sel: '#set-lang',
    en: ['🌍 Language', 'The app is in Russian for you. If you’d ever prefer English, switch it here — the choice is saved on this phone.'],
    ru: ['🌍 Язык', 'Для тебя приложение на русском. Если захочешь английский — переключи здесь. Выбор сохранится на этом телефоне.'] },
  { sheet: 'settings', sel: '#set-tutorial',
    en: ['🎉 That’s everything!', 'You can take this tour again from here. Thank you for helping Ari 💜'],
    ru: ['🎉 Вот и всё!', 'Эту экскурсию можно пройти снова отсюда. Спасибо, что помогаешь Ари 💜'] },
];

/* ───── engine ───── */
let steps = [], idx = 0, dir = 1, sheetNow = null, els = null, busy = false;
const T = (en, ru) => App.lang() === 'ru' ? ru : en;
const esc = s => App.esc(s);
const find = sel => {
  if (!sel) return null;
  for (const s of [].concat(sel)) { const e = document.querySelector(s); if (e) { const r = e.getBoundingClientRect(); if (r.width && r.height) return e; } }
  return null;
};
const wait = ms => new Promise(r => setTimeout(r, ms));
function body(b) {
  if (typeof b === 'string') return `<p>${esc(b)}</p>`;
  const [p, list] = b;
  return (p ? `<p>${esc(p)}</p>` : '') + `<ul>${list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
}
function build() {
  els = {};
  els.block = Object.assign(document.createElement('div'), { className: 'tour-block' });
  els.hole = Object.assign(document.createElement('div'), { className: 'tour-hole' });
  els.card = Object.assign(document.createElement('div'), { className: 'tour-card' });
  els.card.setAttribute('data-notr', ''); els.card.setAttribute('role', 'dialog');
  els.block.addEventListener('click', e => e.stopPropagation());
  document.body.append(els.block, els.hole, els.card);
  window.addEventListener('resize', place);
}
async function show(i) {
  if (busy) return; busy = true;
  idx = i; const st = steps[i];
  // set the scene
  const sheetOpen = document.getElementById('sheet').classList.contains('open');
  if (!st.sheet && sheetOpen) { App.closeSheet(); sheetNow = null; await wait(250); }
  if (document.getElementById('subpage').classList.contains('open')) App.closeSub();
  if (st.go) App.go(st.go);
  if (st.sheet && sheetNow !== st.sheet) {
    if (st.sheet === 'settings') App.openSettings(); else if (st.sheet === 'day') App.openDay(App.todayDS());
    sheetNow = st.sheet; await wait(380);
  }
  await wait(60);
  const target = find(st.sel);
  if (st.sel && !target) {           // that thing isn't on screen today (e.g. no messages) → skip it
    busy = false; const n = i + dir;
    if (n >= 0 && n < steps.length) return show(n); dir = -dir; return show(i + dir);
  }
  if (target) { target.scrollIntoView({ block: 'center', behavior: 'smooth' }); await wait(420); }
  const [title, b] = T(st.en, st.ru);
  const total = steps.length;
  els.card.innerHTML = `<button class="tour-x" onclick="App.endTour()" aria-label="Close">✕</button>
    <h3>${esc(title)}</h3>${body(b)}
    <div class="tour-foot"><span class="tour-dots">${i + 1} / ${total}</span><span class="grow"></span>
      ${i > 0 ? `<button class="btn small ghost" onclick="App.tourStep(-1)">${T('Back', 'Назад')}</button>` : ''}
      <button class="btn small" onclick="App.tourStep(1)">${i === total - 1 ? T('Finish', 'Готово') : T('Next', 'Далее')}</button></div>`;
  els.target = target; place();
  busy = false;
}
function place() {
  if (!els) return;
  const vh = window.innerHeight, t = els.target;
  if (!t) {
    Object.assign(els.hole.style, { left: '50%', top: '50%', width: '0px', height: '0px', opacity: '1', borderWidth: '0' });
    Object.assign(els.card.style, { top: Math.max(20, (vh - els.card.offsetHeight) / 2) + 'px', bottom: 'auto' });
    return;
  }
  const r = t.getBoundingClientRect(); const pad = 6;
  const top = Math.max(4, r.top - pad), bottom = Math.min(vh - 4, r.bottom + pad);
  Object.assign(els.hole.style, { left: (r.left - pad) + 'px', top: top + 'px', width: (r.width + pad * 2) + 'px', height: Math.max(0, bottom - top) + 'px', opacity: '1', borderWidth: '2px' });
  const ch = els.card.offsetHeight;
  const below = vh - bottom, above = top;
  if (steps[idx] && steps[idx].pos === 'bottom') Object.assign(els.card.style, { top: 'auto', bottom: 'calc(14px + var(--sab))' });
  else if (below >= ch + 16) Object.assign(els.card.style, { top: (bottom + 10) + 'px', bottom: 'auto' });
  else if (above >= ch + 16) Object.assign(els.card.style, { top: (top - ch - 10) + 'px', bottom: 'auto' });
  else if ((r.top + r.bottom) / 2 > vh / 2) Object.assign(els.card.style, { top: 'calc(10px + var(--sat))', bottom: 'auto' });
  else Object.assign(els.card.style, { top: 'auto', bottom: 'calc(14px + var(--sab))' });
}
App.startTour = function () {
  steps = App.local.role === 'jenny' ? JENNY : ARI;
  App.closeSheet(); sheetNow = null; dir = 1;
  if (!els) build();
  setTimeout(() => show(0), 280);
};
App.tourStep = function (d) {
  if (busy) return; dir = d; const n = idx + d;
  if (n >= steps.length) return App.endTour(true);
  if (n >= 0) show(n);
};
App.endTour = function (finished) {
  if (!els) return;
  window.removeEventListener('resize', place);
  els.block.remove(); els.hole.remove(); els.card.remove(); els = null;
  if (document.getElementById('sheet').classList.contains('open')) App.closeSheet();
  sheetNow = null;
  App.go(App.local.role === 'jenny' ? 'jhome' : 'today');
  if (finished) App.toast(T('Tutorial done ✓', 'Обучение пройдено ✓'));
};
App._tour = { ARI, JENNY, get idx() { return idx; } };
})();
