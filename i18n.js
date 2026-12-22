/* ════════════════════════════════════════════════════════════════
   RUSSIAN FOR JENNY — interface language (English / Русский)
   The app is written in English; when the language is Russian, every
   piece of on-screen text is swapped as it appears (one observer for
   the whole page), so new screens/toasts are covered automatically.
   Lesson content made for Ari (English meanings, tips, missions) is
   left as is — it's the point of the lessons.
   Default: Женя → Russian, Ari → English. Saved per phone.
   ════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const App = window.App;
const local = App.local;

const plural = (n, one, few, many) => { n = Math.abs(+n); const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many; };
const DAYS = { Sunday: 'воскресенье', Monday: 'понедельник', Tuesday: 'вторник', Wednesday: 'среда', Thursday: 'четверг', Friday: 'пятница', Saturday: 'суббота' };
const MON = { January: 'Январь', February: 'Февраль', March: 'Март', April: 'Апрель', May: 'Май', June: 'Июнь', July: 'Июль', August: 'Август', September: 'Сентябрь', October: 'Октябрь', November: 'Ноябрь', December: 'Декабрь' };
const MON_G = { January: 'января', February: 'февраля', March: 'марта', April: 'апреля', May: 'мая', June: 'июня', July: 'июля', August: 'августа', September: 'сентября', October: 'октября', November: 'ноября', December: 'декабря' };
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const dayDate = (d, n, m) => `${cap(DAYS[d])}, ${n} ${MON_G[m]}`;

/* unit titles → Russian titles (plain, no stress marks) */
const UNIT_RU = {}; (typeof UNITS !== 'undefined' ? UNITS : []).forEach(u => UNIT_RU[u.title] = plain(u.ru));
const unitRu = t => UNIT_RU[t] || t;
const STAGE_RU = { 'Warm-up · Lifelines': 'Разминка · Спасательные фразы', 'Stage 1 · Power frames': 'Этап 1 · Главные шаблоны', 'Stage 2 · Sounding grown-up': 'Этап 2 · Говорим по-взрослому', 'Stage 3 · Real conversation': 'Этап 3 · Настоящий разговор' };
const STAGE_SHORT = { 'Warm-up': 'Разминка', 'Stage 1': 'Этап 1', 'Stage 2': 'Этап 2', 'Stage 3': 'Этап 3' };

const RU = {
  // shell / sync
  'Starting…': 'Запуск…', 'Not paired': 'Не связано', 'Sync off': 'Синхр. выкл.', 'On phone only': 'Только на телефоне', 'Offline': 'Офлайн',
  'Saving…': 'Сохранение…', 'Synced': 'Синхронизировано', 'Sync': 'Синхронизация', 'Status': 'Статус', 'Waiting to send': 'Ждёт отправки', 'Connected': 'Подключено',
  'yes': 'да', 'no': 'нет', 'Locked — the database rules need updating': 'Заблокировано — нужно обновить правила базы данных',
  'Everything you do is still saved on this phone and will sync once the database is unlocked. Ari: see the setup steps Claude gave you (Firebase console → Realtime Database → Rules).': 'Всё, что ты делаешь, сохраняется на этом телефоне и синхронизируется, когда база данных будет разблокирована.',
  'Your progress saves on this phone first, then syncs to Jenny\'s. Offline is fine — it sends when you\'re back online.': 'Прогресс сначала сохраняется на телефоне, потом синхронизируется. Без интернета тоже можно — всё отправится, когда связь вернётся.',
  'Firebase failed to start': 'Firebase не запустился',
  // nav
  'TODAY': 'СЕГОДНЯ', 'CALENDAR': 'КАЛЕНДАРЬ', 'LEARN': 'УЧИТЬ', 'WORDS': 'СЛОВА', 'PROGRESS': 'ПРОГРЕСС', 'ARI': 'АРИ', 'SEND': 'ОТПРАВИТЬ', 'CHECK': 'ПРОВЕРКА', 'RECORD': 'ЗАПИСЬ',
  // onboarding
  'This is Ari\'s Russian app — rebuilt. Who\'s using this phone?': 'Это приложение Ари для русского языка. Кто пользуется этим телефоном?',
  'Ari': 'Ари', 'Jenny': 'Женя',
  'Jenny gets her own mode: send Ari phrases and challenges, check his writing, record her voice for his flashcards and see how he\'s doing.': 'У Жени свой режим: отправлять Ари фразы и задания, проверять его письмо, записывать свой голос для его карточек и следить за его успехами.',
  'Set up syncing': 'Настрой синхронизацию', 'Your phone and Jenny\'s share a private space. Start a new one (you can invite Jenny next), or type a code you already have.': 'Твой телефон и телефон Жени используют общее личное пространство. Создай новое или введи код, который у тебя уже есть.',
  '✨ Start fresh': '✨ Начать заново', 'Already have a code?': 'Уже есть код?', 'Join': 'Войти', '‹ Back': '‹ Назад', '📋 Paste my link': '📋 Вставить мою ссылку',
  'Ask Ari to send you the invite link from his app (Settings → Invite Jenny) and open it on this phone. Or paste the code here:': 'Попроси Ари прислать ссылку-приглашение из его приложения и открой её на этом телефоне. Или вставь код сюда:',
  '📋 Paste invite link': '📋 Вставить ссылку-приглашение', '…or type the code:': '…или введи код:', 'That code doesn’t look right': 'Этот код выглядит неправильно',
  'No invite link found — copy the link from Ari’s message first, or type the code': 'Ссылка не найдена — сначала скопируй ссылку из сообщения Ари или введи код',
  // today
  'Warm-up day': 'День разминки', 'All done! 🎉': 'Всё сделано! 🎉', 'Today': 'Сегодня', "Today's plan": 'План на сегодня',
  'Mocks mode until 18 Dec: 5–10 minutes a day. The full plan starts on': 'Режим пробных экзаменов до 18 декабря: 5–10 минут в день. Полный план начинается в',
  'Saturday 19 December': 'субботу, 19 декабря', 'Turn off': 'Выключить',
  'Missed a day? No problem — the plan just carries on from where you are.': 'Пропустил день? Ничего страшного — план просто продолжится с того места, где ты остановился.',
  'sent you a phrase': 'прислала фразу', 'sent you a message': 'прислала сообщение', 'checked your writing': 'проверила твой текст', 'Tap to see what she said': 'Нажми, чтобы увидеть, что она написала',
  'Nothing due 🎉': 'Ничего не нужно повторять 🎉', 'Mark as not done': 'Отметить как невыполненное', '✓ Done': '✓ Готово', '👀 Look at the phrases again': '👀 Посмотреть фразы ещё раз',
  'Hear Jenny say it': 'Послушать, как говорит Женя', 'Hear it': 'Послушать', 'Added to your flashcards ✓': 'Добавлено в карточки ✓', 'Already in your flashcards': 'Уже есть в карточках',
  'You wrote': 'Ты написал', 'Perfect — no mistakes!': 'Идеально — без ошибок!', 'Jenny’s version': 'Вариант Жени',
  '✍️ Write it for Jenny': '✍️ Напиши для Жени', '💌 Send to Jenny': '💌 Отправить Жене', 'Sent before': 'Отправлено раньше', '✅ Jenny: perfect': '✅ Женя: идеально',
  '✏️ Jenny corrected it — tap': '✏️ Женя исправила — нажми', '⏳ Waiting for Jenny': '⏳ Ждём Женю', 'Write something first 🙂': 'Сначала напиши что-нибудь 🙂', 'Sent to Jenny 💌': 'Отправлено Жене 💌',
  '⚠️ You\'re in an app wrapper (like Hermit), so the Russian voice and speech checking won\'t work. Move to Chrome instead:': '⚠️ Ты в приложении-обёртке (как Hermit), поэтому русский голос и проверка речи не работают. Перейди в Chrome:',
  '1. Tap the button below to copy your link.': '1. Нажми кнопку ниже, чтобы скопировать ссылку.', '2. Paste it into Chrome, tap': '2. Вставь её в Chrome, нажми',
  'Your progress comes with you.': 'Прогресс сохранится.', '📋 Copy my link for Chrome': '📋 Скопировать ссылку для Chrome', 'Copied — now paste it into Chrome': 'Скопировано — теперь вставь в Chrome',
  'Add to Home screen': 'Добавить на главный экран', 'Add to Home Screen': 'Добавить на экран «Домой»',
  // task names / descriptions (generic)
  'Short warm-up lesson — listen, repeat, build.': 'Короткий урок-разминка — слушай, повторяй, составляй.',
  'Learn the frame, build sentences, say them out loud.': 'Выучи шаблон, составь предложения, скажи их вслух.',
  'Mission with Jenny': 'Задание с Женей', 'Build, listen and speak — mixed with older stuff.': 'Составляй, слушай и говори — вместе со старым материалом.',
  'Write it for Jenny': 'Напиши для Жени', 'Write 3 sentences using today’s phrases and send them to Jenny to check.': 'Напиши 3 предложения с сегодняшними фразами и отправь Жене на проверку.',
  'Flashcards': 'Карточки', 'Everything that’s due today. Say each one out loud.': 'Всё, что нужно повторить сегодня. Произноси каждую вслух.',
  'Today’s new phrases plus anything due. Say each one out loud.': 'Сегодняшние новые фразы и всё, что пора повторить. Произноси каждую вслух.',
  'Busy mode — just keep your cards ticking over. That’s a full day.': 'Режим занятости — только карточки. Этого достаточно для полного дня.',
  'Use your lifelines': 'Используй спасательные фразы', 'Use at least 3 lifeline phrases with Jenny today (не понимаю, повтори, как сказать…?).': 'Используй сегодня с Женей хотя бы 3 спасательные фразы (не понимаю, повтори, как сказать…?).',
  'Weekly mix-up': 'Недельная смесь', 'A quick quiz mixing everything you’ve learned so far.': 'Быстрая викторина по всему, что ты уже выучил.',
  'Quick listen': 'Быстрое аудирование', 'Listening': 'Аудирование', 'Get a challenge from Jenny': 'Получи задание от Жени',
  'Ask Jenny to send you a challenge in the app (Jenny mode → Send).': 'Попроси Женю прислать тебе задание в приложении.',
  'Only Russian with Jenny. Lifelines allowed: «Как сказать…?», «Повтори», «Медленнее».': 'Только по-русски с Женей. Можно: «Как сказать…?», «Повтори», «Медленнее».',
  'Jenny’s challenge': 'Задание от Жени',
  "Watch 5–10 min of «Маша и Медведь» or «Смешарики». Don't translate — just enjoy the sounds.": 'Посмотри 5–10 минут «Маши и Медведя» или «Смешариков». Не переводи — просто слушай.',
  'Watch one Easy Russian video with Russian + English subtitles, then again with Russian only. Note 3 words.': 'Посмотри одно видео Easy Russian с русскими и английскими субтитрами, потом ещё раз только с русскими. Запиши 3 слова.',
  'Watch 15 min of «Смешарики» or Easy Russian with Russian subtitles only. Pause when lost.': 'Посмотри 15 минут «Смешариков» или Easy Russian только с русскими субтитрами. Ставь на паузу, если непонятно.',
  'Watch 20–30 min of a Russian show (e.g. «Кухня») with Russian subtitles. Tell Jenny what happened.': 'Посмотри 20–30 минут русского сериала (например, «Кухня») с русскими субтитрами. Расскажи Жене, что было.',
  // calendar / day sheet
  'today': 'сегодня', 'planned': 'запланировано', '✓ Everything done': '✓ Всё сделано', '◑ Marked complete': '◑ Отмечено как выполненное', 'Events': 'События',
  'Add an event or note…': 'Добавь событие или заметку…', 'Planned': 'Запланировано', 'Russian': 'Русский', 'Nothing recorded for this day.': 'За этот день ничего нет.',
  'Words I used today — tap · double-tap to undo': 'Слова, которые я сегодня использовал — нажми · двойное нажатие, чтобы отменить',
  '✓ Day complete (all tasks)': '✓ День выполнен (все задания)', '◑ Marked complete — tap to undo': '◑ Отмечено — нажми, чтобы отменить', 'Mark day as complete': 'Отметить день как выполненный',
  'All tasks are done — this day is complete': 'Все задания выполнены — день завершён', 'That’s a future day': 'Это будущий день',
  // learn
  'Build · listen · speak': 'Составляй · слушай · говори', 'Nothing due — nice': 'Нечего повторять — отлично', 'Sentence builder': 'Конструктор предложений',
  'Pick a frame, swap words, hear it': 'Выбери шаблон, меняй слова, слушай', 'Listen & speak drill': 'Тренировка: слушай и говори', '10 quick rounds from everything you know': '10 быстрых раундов по всему, что ты знаешь',
  'Finish the lessons before this one first': 'Сначала пройди предыдущие уроки', 'Do your first lesson first 🙂': 'Сначала пройди первый урок 🙂',
  'Frames unlock as you do lessons — start with today’s': 'Шаблоны открываются по мере уроков — начни с сегодняшнего',
  // words
  'Add your own word or phrase': 'Добавь своё слово или фразу', 'English…': 'По-английски…', '+ Add (it becomes a flashcard)': '+ Добавить (станет карточкой)',
  "🔍 Search everything you've learned…": '🔍 Поиск по всему, что ты выучил…', 'From Jenny': 'От Жени', 'My words': 'Мои слова',
  'Everything you learn in lessons shows up here, with audio.': 'Всё, что ты учишь на уроках, появляется здесь — с озвучкой.', 'Fill in both boxes': 'Заполни оба поля',
  'Added — it’s a flashcard now': 'Добавлено — теперь это карточка', 'Play': 'Слушать', 'My recording': 'Моя запись', 'Record yourself': 'Запиши себя',
  // progress
  'Day streak 🔥': 'Дней подряд 🔥', 'Lessons done': 'Уроков пройдено', 'Cards learned': 'Карточек выучено', 'Sent to Jenny': 'Отправлено Жене', 'Stages': 'Этапы',
  'Day streak 🔥 ': 'Дней подряд 🔥', 'Lessons': 'Уроки', 'Writing for Jenny': 'Тексты для Жени', 'day streak': 'дней подряд', 'Longest streak': 'Самая длинная серия', 'Last 4 weeks': 'Последние 4 недели',
  'Busy days count as long as you do your flashcards. Turn on busy mode in Settings during exams.': 'Занятые дни засчитываются, если ты сделал карточки. Во время экзаменов включай режим занятости в настройках.',
  'No lessons yet — your first one is on the Today tab.': 'Уроков пока нет — первый ждёт на вкладке «Сегодня».', 'practised ✓': 'отработано ✓',
  'New': 'Новые', 'Learning': 'Изучаются', 'Learned': 'Выучены', 'Reviews done': 'Повторений',
  'Flashcards use FSRS — the same scheduling as modern Anki. Each card comes back just before you\'d forget it, so the daily pile stays small if you keep showing up.': 'Карточки работают по алгоритму FSRS, как в Anki. Каждая карточка возвращается прямо перед тем, как ты её забудешь.',
  'Writing tasks you send to Jenny show up here with her corrections.': 'Здесь появляются тексты для Жени и её исправления.',
  '✅ perfect': '✅ идеально', '✏️ corrected — tap': '✏️ исправлено — нажми', '⏳ waiting': '⏳ ждём',
  // jenny mode
  'Ari wrote some Russian for you': 'Ари написал что-то по-русски для тебя', "He's just learned": 'Он только что выучил', 'Try using it with him today — it helps it stick.': 'Попробуй использовать это с ним сегодня — так лучше запоминается.',
  'His plan today': 'Его план на сегодня', 'You sent': 'Ты отправила',
  '💬 A phrase for Ari': '💬 Фраза для Ари', 'It goes straight into his flashcards. Record your voice and he\'ll hear you say it.': 'Она сразу попадёт в его карточки. Запиши свой голос — он услышит, как ты её говоришь.',
  'In English…': 'По-английски…', 'Note (optional) — when to use it': 'Заметка (необязательно) — когда это говорить', '🎙 Record it (optional)': '🎙 Записать (необязательно)', '🎙 Re-record': '🎙 Перезаписать',
  'Send phrase': 'Отправить фразу', '🎯 A challenge': '🎯 Задание', 'Shows up as a task on his day. E.g. “Ask me 3 questions in Russian at dinner”.': 'Появится как задание в его дне. Например: «Задай мне за ужином 3 вопроса по-русски».',
  'Your challenge…': 'Твоё задание…', 'Send challenge': 'Отправить задание', '💌 A message': '💌 Сообщение', 'Write it in Russian — reading real messages from you is the best practice.': 'Пиши по-русски — читать твои настоящие сообщения для него лучшая практика.',
  'Send message': 'Отправить сообщение', 'Type the Russian first': 'Сначала напиши по-русски', 'Write the challenge first': 'Сначала напиши задание', 'Write something first': 'Сначала напиши что-нибудь', 'Sent to Ari 💜': 'Отправлено Ари 💜',
  'Nothing to check right now. When Ari does a writing task it appears here.': 'Пока нечего проверять. Когда Ари выполнит письменное задание, оно появится здесь.',
  '✅ Perfect': '✅ Идеально', 'Or correct it': 'Или исправь', 'Note for Ari (optional)': 'Заметка для Ари (необязательно)', '✏️ Send correction': '✏️ Отправить исправление', 'Checked': 'Проверено',
  'Sent back to Ari 💜': 'Отправлено Ари 💜', 'Ari has seen it': 'Ари увидел',
  'Your voice replaces the robot voice in Ari\'s lessons and flashcards. Start with the newest lesson — tap 🎙, say the phrase, tap again to stop.': 'Твой голос заменит робота в уроках и карточках Ари. Начни с самого нового урока — нажми 🎙, скажи фразу, нажми ещё раз, чтобы остановить.',
  'Saved — Ari will hear your voice 💜': 'Сохранено — Ари услышит твой голос 💜', 'Saved your recording': 'Запись сохранена',
  '📲 Make it an app on your iPhone': '📲 Сделай приложение на iPhone', '📋 Copy invite': '📋 Скопировать приглашение', 'Copied ✓ Now: Share → Add to Home Screen': 'Скопировано ✓ Теперь: Поделиться → На экран «Домой»',
  '1. Tap': '1. Нажми', 'below.': 'ниже.', '2. Tap the': '2. Нажми кнопку', 'button (square with an arrow — in Chrome it\'s in the address bar) →': '(квадрат со стрелкой — в Chrome она в адресной строке) →',
  '3. Open it from your home screen, tap': '3. Открой его с главного экрана, нажми', 'Copy invite': 'Скопировать приглашение', 'Share': 'Поделиться', 'Add': 'Добавить', 'Paste invite link': 'Вставить ссылку-приглашение',
  // settings
  'Settings': 'Настройки', 'This phone': 'Этот телефон', 'Using as': 'Пользователь:', 'Switch': 'Сменить', 'Jenny 🙋‍♀️': 'Женя 🙋‍♀️', 'Ari 🙋‍♂️': 'Ари 🙋‍♂️',
  'Send Jenny this link — opening it on her iPhone sets up Jenny mode. Then she taps Share → Add to Home Screen.': 'Отправь Жене эту ссылку — на её iPhone откроется режим Жени.',
  '💌 Invite Jenny': '💌 Пригласить Женю', 'Sync code': 'Код синхронизации', 'Busy mode': 'Режим занятости',
  'For exam weeks: days shrink to just flashcards and still count for your streak.': 'Для недель экзаменов: в день только карточки, и серия не прерывается.',
  'On until': 'Включён до', 'Turn on': 'Включить', 'Russian voice': 'Русский голос', 'Using': 'Голос:', 'No Russian voice found yet.': 'Русский голос пока не найден.',
  '🔊 Test: «Привет! Я говорю по-русски.»': '🔊 Проверка: «Привет! Я говорю по-русски.»', 'If it sounds English or silent:': 'Если звучит по-английски или не звучит:',
  '— Settings → search “Text-to-speech” → Speech Services by Google → Install voice data → Russian.': '— Настройки → «Синтез речи» → Speech Services by Google → установить русский.',
  '— Settings → Accessibility → Spoken Content → Voices → Russian → download Milena. Jenny\'s recordings always play instead of the robot when she\'s recorded one.': '— Настройки → Универсальный доступ → Устный контент → Голоса → Русский → скачать Milena.',
  'General': 'Общее', 'Sounds': 'Звуки', 'On': 'Вкл', 'Off': 'Выкл',
  'Bring over events, custom words and voice recordings from the old app (it runs automatically once; use this if it couldn\'t the first time).': 'Перенести события, свои слова и записи из старого приложения (обычно происходит автоматически).',
  'Import old data': 'Перенести старые данные', 'Wipe lessons, flashcards and day ticks (keeps events, words, recordings and Jenny\'s stuff).': 'Стереть уроки, карточки и отметки дней (события, слова, записи и материалы Жени останутся).',
  'Reset learning progress': 'Сбросить прогресс', 'Tap again to confirm': 'Нажми ещё раз для подтверждения', 'Learning progress reset': 'Прогресс сброшен',
  'Busy mode on 🧘': 'Режим занятости включён 🧘', 'Busy mode off': 'Режим занятости выключен', 'Invite link copied — paste it to Jenny': 'Ссылка скопирована — отправь её Жене',
  'Russian for Jenny': 'Русский с Женей', 'No old data found': 'Старых данных нет', 'Not connected': 'Нет подключения',
  'Couldn’t read the old data yet — fix the database rules, then Settings → Import old data': 'Не удалось прочитать старые данные — исправь правила базы, потом Настройки → Перенести старые данные',
  'No Russian voice inside Hermit-style apps. Open the app in Chrome and use ⋮ → Add to Home screen instead.': 'В приложениях вроде Hermit нет русского голоса. Открой приложение в Chrome и добавь на главный экран.',
  'This browser can’t read Russian aloud — try Chrome': 'Этот браузер не умеет читать по-русски — попробуй Chrome', 'Couldn’t load that recording (offline?)': 'Не удалось загрузить запись (нет интернета?)',
  'App updated — it’ll refresh next time you open it': 'Приложение обновлено — изменения появятся при следующем открытии',
  // notifications settings
  '🔔 Notifications': '🔔 Уведомления', 'Step 1 — paste the link of your notification helper (your Cloudflare Worker, ending in': 'Шаг 1 — вставь ссылку помощника уведомлений (Cloudflare Worker, заканчивается на',
  'Save': 'Сохранить', 'Helper:': 'Помощник:', 'change': 'изменить',
  'On iPhone, notifications only work in the installed app — open it from its home-screen icon and turn them on there.': 'На iPhone уведомления работают только в установленном приложении — открой его со значка на экране «Домой» и включи там.',
  'On for this phone ✓': 'Включены на этом телефоне ✓', 'Send a test': 'Отправить тест', 'Turn off on this phone': 'Выключить на этом телефоне', '🔔 Turn on notifications on this phone': '🔔 Включить уведомления на этом телефоне',
  'Notify me about': 'Уведомлять меня о', 'Notify Jenny about': 'Уведомлять Женю о',
  '💜 When Jenny sends a phrase, challenge or message': '💜 Когда Женя присылает фразу, задание или сообщение', '✅ When Jenny checks your writing': '✅ Когда Женя проверяет твой текст',
  '⏰ Daily reminder if you haven’t done your Russian': '⏰ Ежедневное напоминание, если ты не позанимался', '🔥 Streak-saver if you still haven’t': '🔥 Спасение серии, если ты всё ещё не позанимался',
  '✅ When Ari finishes his Russian for the day': '✅ Когда Ари выполнит русский за день', '✍️ When Ari sends writing to check': '✍️ Когда Ари присылает текст на проверку',
  '💜 Evening nudge if Ari hasn’t practised': '💜 Вечернее напоминание, если Ари не позанимался',
  'Add the helper link first (step above)': 'Сначала добавь ссылку помощника (шаг выше)', 'Open the app from its home-screen icon first, then turn notifications on there': 'Сначала открой приложение со значка на экране «Домой», потом включи уведомления там',
  'Not possible inside Hermit — use the Chrome-installed app': 'Внутри Hermit это невозможно — используй приложение, установленное через Chrome', 'This browser can’t do notifications': 'Этот браузер не поддерживает уведомления',
  'Notifications are blocked — allow them for this app in your phone’s Settings, then try again': 'Уведомления заблокированы — разреши их для приложения в настройках телефона и попробуй снова',
  '🔔 Notifications are on for this phone': '🔔 Уведомления включены на этом телефоне', 'The helper can’t see your sync space yet — check the sync pill is green': 'Помощник пока не видит твоё пространство — проверь, что индикатор синхронизации зелёный',
  'Couldn’t reach the helper — check the link and your internet': 'Не удалось связаться с помощником — проверь ссылку и интернет', 'Notifications off for this phone': 'Уведомления выключены на этом телефоне',
  'Test sent — it should pop up in a few seconds': 'Тест отправлен — уведомление появится через несколько секунд', 'The helper has no notification address for this phone — tap “Turn on” again': 'У помощника нет адреса этого телефона — снова нажми «Включить»',
  'Couldn’t reach the helper': 'Не удалось связаться с помощником', 'That doesn’t look like a workers.dev link — copy it from your Cloudflare Worker page': 'Это не похоже на ссылку workers.dev — скопируй её со страницы Cloudflare Worker',
  'Couldn’t reach that link — check it’s the Worker’s URL and that it finished deploying': 'Ссылка не отвечает — проверь, что это адрес Worker и что он развернулся',
  'Helper connected ✓ Now turn notifications on': 'Помощник подключён ✓ Теперь включи уведомления',
  'Language': 'Язык', 'App tutorial': 'Обучение', '📖 Start the tutorial': '📖 Начать обучение', 'A guided tour of every feature, step by step.': 'Пошаговая экскурсия по всем функциям.',
  // timer
  'READY': 'ГОТОВ', 'GO': 'СТАРТ', 'PAUSED': 'ПАУЗА', 'DONE': 'ГОТОВО',
  // player
  "Let's go": 'Поехали', 'Next': 'Далее', 'Check': 'Проверить', 'Continue': 'Продолжить', 'Got it': 'Понятно', 'OK': 'OK', 'Done': 'Готово',
  'Listen & repeat': 'Слушай и повторяй', 'Handy phrases': 'Полезные фразы', 'The phrases': 'Фразы', 'Tap each one, listen, and say it out loud twice.': 'Нажми на каждую, послушай и скажи вслух два раза.',
  'JENNY SAYS': 'ГОВОРИТ ЖЕНЯ', 'JENNY': 'ЖЕНЯ', 'Frame': 'Шаблон', 'Frame — same words, new frame': 'Шаблон — те же слова, новый шаблон', 'Tap a word to drop it in the gap': 'Нажми на слово, чтобы вставить его в пропуск',
  'Nice. Try the rest too if you want.': 'Отлично. Попробуй и остальные, если хочешь.', 'Build it': 'Составь', 'What does this mean?': 'Что это значит?', 'Listen': 'Слушай', 'Slower': 'Медленнее',
  'Pick the Russian': 'Выбери по-русски', 'Say it': 'Скажи', 'Say it in Russian. Tap the mic and speak.': 'Скажи по-русски. Нажми на микрофон и говори.', 'Say it in Russian. Record yourself, then compare.': 'Скажи по-русски. Запиши себя и сравни.',
  '👀 Show the answer': '👀 Показать ответ', 'Not quite': 'Не совсем', 'I said it ✓': 'Я сказал ✓', 'Listening…': 'Слушаю…', 'Didn’t catch that — tap and try again': 'Не расслышал — нажми и попробуй снова',
  '✓ Great! I heard:': '✓ Отлично! Я услышал:', 'Close! I heard:': 'Почти! Я услышал:', 'Not quite. I heard:': 'Не совсем. Я услышал:', '— listen and try again.': '— послушай и попробуй снова.',
  'Keep practising this one — it’ll come back later.': 'Тренируй дальше — эта фраза ещё вернётся.', 'Allow the microphone, or say it out loud and compare:': 'Разреши микрофон или скажи вслух и сравни:',
  'Speech check isn’t available — say it out loud and compare:': 'Проверка речи недоступна — скажи вслух и сравни:', '▶ Me': '▶ Я',
  'Your mission': 'Твоё задание', 'Take it to Jenny 💜': 'Попробуй с Женей 💜', "It's on your Today list — tick it off once you've done it.": 'Оно в списке на сегодня — отметь, когда выполнишь.',
  'Lesson done!': 'Урок пройден!', 'Now go do your mission with Jenny.': 'Теперь выполни задание с Женей.', 'Practice done!': 'Практика пройдена!', 'Next: write 3 sentences for Jenny to check.': 'Дальше: напиши 3 предложения для Жени.',
  'Refreshed!': 'Повторено!', 'Weekly mix-up done!': 'Недельная смесь пройдена!', 'Everything you know, all mixed together.': 'Всё, что ты знаешь, вперемешку.', 'Drill done!': 'Тренировка пройдена!',
  'Cards done!': 'Карточки готовы!', 'See you tomorrow — they’ll be back right before you forget them.': 'До завтра — они вернутся прямо перед тем, как ты их забудешь.',
  'New card': 'Новая карточка', 'Review': 'Повторение', 'New card ·': 'Новая карточка ·', 'Review ·': 'Повторение ·', 'Learning ·': 'Изучается ·',
  'Say it in Russian — out loud — then tap': 'Скажи по-русски — вслух — потом нажми', 'What does it mean? Tap to check': 'Что это значит? Нажми, чтобы проверить',
  'Again': 'Снова', 'Hard': 'Трудно', 'Good': 'Хорошо', 'Easy': 'Легко', 'Nothing due right now 🎉': 'Сейчас нечего повторять 🎉', 'Cards appear after your first lesson': 'Карточки появятся после первого урока',
  'Sentence builder ': 'Конструктор предложений', 'Pick a frame': 'Выбери шаблон', 'Swap words in and hear how it sounds. Every frame × every word = a real sentence.': 'Меняй слова и слушай, как звучит. Каждый шаблон × каждое слово = настоящее предложение.',
  'Listening for this unit': 'Аудирование к этому уроку', 'Bonus listening': 'Бонус: аудирование', 'When you have 15 minutes': 'Когда будет 15 минут', 'Listening ': 'Аудирование',
  "You'll hear it, build it, say it, then take it to Jenny. Say": 'Ты услышишь, составишь, скажешь, а потом попробуешь с Женей. Говори', 'everything': 'всё',
  "out loud — that's what makes it stick.": 'вслух — так лучше запоминается.', 'Отлично!': 'Отлично!',
  'Recording isn’t supported here': 'Запись здесь не поддерживается', 'Allow the microphone to record': 'Разреши микрофон для записи', 'That was too short — try again': 'Слишком коротко — попробуй снова',
  'right first time': 'верно с первого раза', 'to work on': 'на доработку',
  '✏️ corrected': '✏️ исправлено', '🔊 Hear it': '🔊 Послушать', '🔊 Hear Jenny say it': '🔊 Послушать Женю',
  'Пиши здесь… (Russian keyboard: add it in your phone\'s keyboard settings)': 'Пиши здесь…',
  'Translating…': 'Перевожу…', 'In English… (leave empty to auto-translate)': 'По-английски… (можно оставить пустым — переведётся само)',
  '🤖 Auto-translated — fix it if it’s not quite right': '🤖 Переведено автоматически — исправь, если не совсем точно', '🤖 auto-translated': '🤖 автоперевод',
  'New phone? Send yourself this link and open it in Chrome on the new phone — everything comes with you.': 'Новый телефон? Отправь себе эту ссылку и открой её на новом телефоне — всё перенесётся.',
  '📲 Move to a new phone': '📲 Перенести на новый телефон', 'Link copied — send it to your new phone and open it in Chrome': 'Ссылка скопирована — отправь её на новый телефон и открой',
  'Using the': 'Голос:', 'online Russian voice': 'русский онлайн-голос', '— this phone doesn’t have one, so it needs internet.': '— на этом телефоне нет своего, поэтому нужен интернет.',
  'Try the phone’s own voice again': 'Снова попробовать голос телефона', 'This phone can’t read Russian aloud — see ⚙ Settings → Russian voice': 'Этот телефон не умеет читать по-русски — см. ⚙ Настройки → Русский голос',
  // notifications
  'Ari finished his Russian today ✅': 'Ари закончил русский на сегодня ✅', '✍️ Ari wrote some Russian for you to check': '✍️ Ари написал тебе по-русски — проверь',
  '💜 Jenny sent you a phrase': '💜 Женя прислала тебе фразу', '🎯 Jenny sent you a challenge': '🎯 Женя прислала тебе задание', '💌 A message from Jenny': '💌 Сообщение от Жени',
  '✅ Jenny checked your writing': '✅ Женя проверила твой текст', 'Perfect — no mistakes! 🎉': 'Идеально — без ошибок! 🎉', 'She corrected it — tap to see her version.': 'Она исправила — нажми, чтобы увидеть её вариант.',
  // stage names, short
  ...STAGE_RU,
};
/* patterns for text with numbers / names in it */
const P = [
  [/^Russian for Jenny · v([\d.]+)$/, (m, v) => `Русский с Женей · v${v}`],
  [/^checked your writing (.+)$/, (m, e) => `проверила твой текст ${e}`],
  [/^(.+) · Ari has seen it$/, (m, a) => `${tr(a) || a} · Ари увидел`],
  [/^(\d+)\/(\d+)\/(\d{4}) · (.+)$/, (m, mo, d, y, r) => `${d}.${mo.padStart(2, '0')}.${y} · ${tr(r) || r}`],
  [/^🔥 (\d+) day streak — tell him well done!$/, (m, n) => `🔥 ${n} ${plural(n, 'день', 'дня', 'дней')} подряд — похвали его!`],
  [/^(\d+) of (\d+) done$/, (m, a, b) => `${a} из ${b} выполнено`],
  [/^(\d+) min planned · (\d+) cards? due$/, (m, a, b) => `${a} мин в плане · ${b} ${plural(b, 'карточка', 'карточки', 'карточек')} к повторению`],
  [/^🔥 (\d+) day streak$/, (m, n) => `🔥 ${n} ${plural(n, 'день', 'дня', 'дней')} подряд`],
  [/^⏱ (\d+) min( · optional)?$/, (m, n, o) => `⏱ ${n} мин${o ? ' · по желанию' : ''}`],
  [/^(\d+) due now$/, (m, n) => `${n} к повторению`],
  [/^(\d+) due now( · optional)?$/, (m, n, o) => `${n} к повторению${o ? ' · по желанию' : ''}`],
  [/^Nothing due 🎉 · optional$/, () => 'Ничего не нужно повторять 🎉 · по желанию'],
  [/^(.+) · (\d+) cards total$/, (m, a, n) => `${tr(a) || a} · всего ${n} ${plural(n, 'карточка', 'карточки', 'карточек')}`],
  [/^Lesson: (.+)$/, (m, t) => `Урок: ${unitRu(t)}`], [/^Bonus: (.+)$/, (m, t) => `Бонус: ${unitRu(t)}`],
  [/^Practise: (.+)$/, (m, t) => `Практика: ${unitRu(t)}`], [/^Catch-up \(optional\): (.+)$/, (m, t) => `Догнать (по желанию): ${unitRu(t)}`],
  [/^Next lesson: (.+)$/, (m, t) => `Следующий урок: ${unitRu(t)}`],
  [/^Russian-only chat \((\d+) min\)$/, (m, n) => `Разговор только по-русски (${n} мин)`],
  [/^▶ Start (\d+)-min timer$/, (m, n) => `▶ Запустить таймер на ${n} мин`],
  [/^Write 3 of your own sentences with «(.+)» and send them to Jenny to check\.$/, (m, f) => `Напиши 3 своих предложения с «${f}» и отправь Жене на проверку.`],
  [/^(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday), (\d+) (\w+)$/, (m, d, n, mo) => dayDate(d, n, mo)],
  [/^(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday) (\d+) (\w+)$/, (m, d, n, mo) => MON_G[mo] ? dayDate(d, n, mo) : null],
  [/^(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday) (\d+)$/, (m, d, n) => `${cap(DAYS[d])} ${n}`],
  [/^(January|February|March|April|May|June|July|August|September|October|November|December) (\d{4})( · today| · planned)?$/, (m, mo, y, s) => `${MON[mo]} ${y}${s ? (s.includes('today') ? ' · сегодня' : ' · запланировано') : ''}`],
  [/^(January|February|March|April|May|June|July|August|September|October|November|December)$/, (m, mo) => MON[mo]],
  [/^🧘 Busy mode is on until (\w+) (\d+) (\w+)\. Only flashcards today\.$/, (m, d, n, mo) => `🧘 Режим занятости до ${dayDate(d, n, mo)}. Сегодня только карточки.`],
  [/^learned (\w+) (\d+) (\w+)$/, (m, d, n, mo) => `выучено: ${dayDate(d, n, mo)}`],
  [/^Kept from the old app: (\d+) events, (\d+) words, (\d+) recordings$/, (m, a, b, c) => `Перенесено из старого приложения: событий — ${a}, слов — ${b}, записей — ${c}`],
  [/^Copy this: (.+)$/, (m, x) => `Скопируй: ${x}`], [/^Copy this into Chrome: (.+)$/, (m, x) => `Скопируй в Chrome: ${x}`], [/^Your code: (.+)$/, (m, x) => `Твой код: ${x}`],
  [/^Test sent to (Ari|Jenny)’s phone ✓$/, (m, n) => `Тест отправлен на телефон ${n === 'Ari' ? 'Ари' : 'Жени'} ✓`],
  [/^(Ari|Jenny)’s phone hasn’t turned notifications on yet$/, (m, n) => `На телефоне ${n === 'Ari' ? 'Ари' : 'Жени'} ещё не включены уведомления`],
  [/^📨 Send a test to (Ari|Jenny)’s phone$/, (m, n) => `📨 Отправить тест на телефон ${n === 'Ari' ? 'Ари' : 'Жени'}`],
  [/^Notifications now go to (Ari|Jenny) on this phone$/, (m, n) => `Уведомления на этом телефоне теперь для ${n === 'Ari' ? 'Ари' : 'Жени'}`],
  [/^Ari today: (\d+)\/(\d+)$/, (m, a, b) => `Ари сегодня: ${a}/${b}`],
  [/^🔥 (\d+) day streak · (\d+) cards learned$/, (m, a, b) => `🔥 ${a} ${plural(a, 'день', 'дня', 'дней')} подряд · ${b} ${plural(b, 'карточка выучена', 'карточки выучены', 'карточек выучено')}`],
  [/^(\d+) things? to check$/, (m, n) => `Проверить: ${n}`],
  [/^(phrase|challenge|note) · (.+)$/, (m, t, s) => `${{ phrase: 'фраза', challenge: 'задание', note: 'сообщение' }[t]} · ${{ 'done ✓': 'выполнено ✓', 'not done yet': 'ещё не выполнено', 'seen ✓': 'прочитано ✓', 'not seen yet': 'ещё не прочитано' }[s] || s}`],
  [/^(.+?)( · next lesson)? · (\d+)\/(\d+)$/, (m, t, nx, a, b) => UNIT_RU[t] || STAGE_RU[t] ? `${UNIT_RU[t] || STAGE_RU[t]}${nx ? ' · следующий урок' : ''} · ${a}/${b}` : null],
  [/^(\d+) \/ (\d+) days$/, (m, a, b) => `${a} / ${b} ${plural(b, 'день', 'дня', 'дней')}`],
  [/^(\d+) flashcards in your deck$/, (m, n) => `${n} ${plural(n, 'карточка', 'карточки', 'карточек')} в колоде`],
  [/^(\d+) days$/, (m, n) => `${n} ${plural(n, 'день', 'дня', 'дней')}`],
  [/^(\d+) new flashcards added\. Now go do your mission with Jenny\.$/, (m, n) => `Добавлено новых карточек: ${n}. Теперь выполни задание с Женей.`],
  [/^(\d+) right first time · (\d+) to work on$/, (m, a, b) => `${a} верно с первого раза · ${b} на доработку`],
  [/^Try at least (\d+) — say each sentence out loud\.$/, (m, n) => `Попробуй хотя бы ${n} — говори каждое предложение вслух.`],
  [/^(.+) · practice$/, (m, s) => `${STAGE_RU[s] || s} · практика`],
  [/^(.+) · (Warm-up|Stage \d)$/, (m, a, s) => `${a} · ${STAGE_SHORT[s]}`],
  [/^(\d+)(m|h|d|mo|y)$/, (m, n, u) => `${n} ${{ m: 'мин', h: 'ч', d: 'дн', mo: 'мес', y: 'г' }[u]}`],
  [/^Offline · (\d+) to send$/, (m, n) => `Офлайн · ${n} к отправке`],
  [/^Sync error: (.+)$/, (m, e) => `Ошибка синхронизации: ${e}`],
  [/^Using (.+)$/, (m, v) => `Голос: ${v}`],
];
/* exact unit titles (short ones only match whole text) + long titles anywhere */
Object.keys(UNIT_RU).forEach(t => { if (!RU[t]) RU[t] = UNIT_RU[t]; });
const SUBS = Object.keys(UNIT_RU).filter(t => t.length >= 8).concat(Object.keys(STAGE_RU)).sort((a, b) => b.length - a.length)
  .map(t => [t, UNIT_RU[t] || STAGE_RU[t]]);

function tr(core) {
  if (RU[core] != null) return RU[core];
  for (const [re, fn] of P) { const m = core.match(re); if (m) { const r = fn(...m); if (r != null) return r; } }
  let out = core, hit = false;
  for (const [en, ru] of SUBS) if (out.includes(en)) { out = out.split(en).join(ru); hit = true; }
  return hit ? out : null;
}
const lang = () => local.prefs.lang || (local.role === 'jenny' ? 'ru' : 'en');
function translateText(s) {
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s); const core = m[2];
  if (!core || !/[A-Za-z]/.test(core)) return null;
  const r = tr(core); return r == null ? null : m[1] + r + m[3];
}
const done = new WeakMap();
function trNode(n) {
  if (lang() !== 'ru') return;
  const p = n.parentNode; if (!p || /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName) || (p.closest && p.closest('[data-notr]'))) return;
  if (done.get(n) === n.nodeValue) return;
  const r = translateText(n.nodeValue);
  if (r != null && r !== n.nodeValue) { n.nodeValue = r; }
  done.set(n, n.nodeValue);
}
function trEl(el) {
  if (lang() !== 'ru' || el.nodeType !== 1) return;
  if (el.closest && el.closest('[data-notr]')) return;
  const attrs = el => ['placeholder', 'title', 'aria-label'].forEach(a => { const v = el.getAttribute && el.getAttribute(a); if (v) { const r = translateText(v); if (r) el.setAttribute(a, r); } });
  attrs(el); el.querySelectorAll && el.querySelectorAll('[placeholder],[title],[aria-label]').forEach(attrs);
  const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; const list = [];
  while ((n = tw.nextNode())) list.push(n);
  list.forEach(trNode);
}
/* translate a string for someone else's language (used for notifications) */
App.trFor = function (text, toLang) { if (toLang !== 'ru' || !text) return text; const r = translateText(text); return r == null ? text : r; };
App.lang = lang;
App.setLang = function (l) {
  local.prefs.lang = l; App.persist(true);
  App.write(`settings/lang/${local.role}`, l);   // so notifications reach this person in their language
  location.reload();
};
function start() {
  document.documentElement.lang = lang();
  // tell the other phone which language this person reads (so notifications arrive in it)
  setTimeout(() => { try { if (local.role && local.space && (((App.S.settings || {}).lang) || {})[local.role] !== lang()) App.write(`settings/lang/${local.role}`, lang()); } catch (e) {} }, 4000);
  if (lang() !== 'ru') return;
  document.title = 'Русский с Женей';
  trEl(document.body);
  new MutationObserver(muts => {
    for (const m of muts) {
      if (m.type === 'characterData') trNode(m.target);
      else m.addedNodes.forEach(n => n.nodeType === 3 ? trNode(n) : trEl(n));
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
App._tr = tr;   // for tests
})();
