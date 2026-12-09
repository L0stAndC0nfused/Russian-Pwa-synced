/* ════════════════════════════════════════════════════════════════
   RUSSIAN FOR JENNY — CURRICULUM (v6)
   Method: sentence frames + swap words ("chunks"), spaced repetition,
   say it out loud, then use it with Jenny.

   Authoring notes
   - An apostrophe after a vowel marks stress:  "понима'ю" → понима́ю
     (ё is always stressed, so it never gets a mark; one-syllable words
     don't either). It's stripped for speech + matching.
   - Frames use ___ for the gap. Each slot is [russian, english] or
     [russian, english-insert, full-english-sentence] when the plain
     insert would read badly.
   - Ari is male, so "я" forms are masculine; anything said TO Jenny
     uses feminine forms.
   ════════════════════════════════════════════════════════════════ */

const STAGES = [
  { id: 0, name: 'Warm-up · Lifelines',       short: 'Warm-up',  color: '#d4a843' },
  { id: 1, name: 'Stage 1 · Power frames',     short: 'Stage 1',  color: '#60a5fa' },
  { id: 2, name: 'Stage 2 · Sounding grown-up',short: 'Stage 2',  color: '#4ade80' },
  { id: 3, name: 'Stage 3 · Real conversation',short: 'Stage 3',  color: '#a78bfa' },
];

const UNITS = [

/* ───────────────────────── WARM-UP · LIFELINES ───────────────────────── */
{ id: 'w1', stage: 0, title: 'I understand', ru: 'Я понимаю',
  phrases: [
    ["Я понима'ю.", "I understand."],
    ["Я не понима'ю.", "I don't understand."],
    ["Ты понима'ешь?", "Do you understand?"],
    ["Я теб'я не понима'ю.", "I don't understand you."],
    ["Я п'онял!", "I got it! (said by a guy)"],
  ],
  jenny: [["П'онял?", "Got it? (Jenny asking you)"], ["Поняла'.", "Got it. (Jenny about herself)"]],
  tip: "«Не» always goes straight in front of the word it makes negative: я НЕ понимаю. And notice «я тебя не понимаю» — Russian is happy to put «тебя» (you) before the verb.",
  mission: "Next time Jenny says something you don't catch, say «Я не понимаю» instead of English. Do it at least twice today.",
},
{ id: 'w2', stage: 0, title: 'I speak a little Russian', ru: 'Я немного говорю по-русски',
  phrases: [
    ["Я уч'у р'усский.", "I'm learning Russian."],
    ["Я уч'у р'усский для теб'я.", "I'm learning Russian for you."],
    ["Говор'и по-р'усски!", "Speak Russian!"],
  ],
  frames: [
    { ru: "Я ___ говор'ю по-р'усски.", en: "I speak Russian ___.", slots: [
      ["немн'ого", "a little"],
      ["пл'охо", "badly"],
      ["не", "not", "I don't speak Russian."],
      ["уж'е немн'ого", "a little already"],
      ["хорош'о", "well"],
    ]},
    { ru: "Ты говор'ишь ___?", en: "Do you speak ___?", slots: [
      ["по-англ'ийски", "English"],
      ["по-р'усски", "Russian"],
      ["по-украи'нски", "Ukrainian"],
    ]},
  ],
  jenny: [["Ты молод'ец!", "Well done! / Good job!"]],
  tip: "«По-русски» means 'in Russian' — the same pattern works for any language: по-английски, по-украински.",
  mission: "Tell Jenny «Я учу русский для тебя» today. Then ask her «Ты говоришь по-украински?»",
},
{ id: 'w3', stage: 0, title: 'Say that again', ru: 'Повтори, пожалуйста',
  phrases: [
    ["Повтор'и, пож'алуйста.", "Say it again, please."],
    ["Медл'еннее, пож'алуйста.", "Slower, please."],
    ["Что ты сказ'ала?", "What did you say? (to Jenny)"],
    ["Ещё раз.", "One more time."],
    ["Подожд'и.", "Wait."],
    ["Секу'ндочку.", "One sec."],
  ],
  tip: "Nobody says the й in «пожалуйста» — it comes out like «пожалуста». And «сказала» ends in -а because Jenny is a girl; to a guy it'd be «сказал».",
  mission: "Ask Jenny to speak only Russian for 2 minutes. Use «Повтори», «Медленнее» and «Что ты сказала?» to survive.",
},
{ id: 'w4', stage: 0, title: 'How do you say…?', ru: 'Как сказать…?',
  phrases: [
    ["Что э'то зн'ачит?", "What does that mean?"],
    ["Как э'то по-р'усски?", "What's this in Russian? (pointing)"],
    ["Я забы'л сл'ово.", "I forgot the word."],
  ],
  frames: [
    { ru: "Как сказ'ать ___ по-р'усски?", en: "How do you say ___ in Russian?", slots: [
      ["«hello»", "'hello'"],
      ["«tired»", "'tired'"],
      ["«I miss you»", "'I miss you'"],
      ["«homework»", "'homework'"],
    ]},
  ],
  tip: "This is your most powerful phrase: every time you use it, Jenny hands you a new word. Add the words she gives you in the Phrasebook so they turn into flashcards.",
  mission: "Use «Как сказать … по-русски?» 3 times with Jenny today and add the 3 words to your Phrasebook.",
},
{ id: 'w5', stage: 0, title: 'What is this?', ru: 'Что это?',
  phrases: [
    ["Что э'то?", "What is this?"],
    ["Кто э'то?", "Who is this?"],
  ],
  frames: [
    { ru: "Э'то ___", en: "This is ___", slots: [
      ["мой телеф'он", "my phone"],
      ["моя' м'ама", "my mum"],
      ["мой брат", "my brother"],
      ["вк'усно", "tasty", "It's tasty."],
      ["смешн'о", "funny", "It's funny."],
      ["сл'ожно", "difficult", "It's difficult."],
      ["хорош'о", "good", "That's good."],
    ]},
  ],
  tip: "Russian has no 'is' in the present: «Это мой телефон» is literally 'This my phone'. Мой is for 'he' words, моя for 'she' words (мама).",
  mission: "Point at 5 things around Jenny's house or yours and ask «Что это?». Answer one of her questions with «Это…».",
},
{ id: 'w6', stage: 0, title: "I know · maybe · of course", ru: 'Я знаю',
  phrases: [
    ["Я зн'аю.", "I know."],
    ["Я не зн'аю.", "I don't know."],
    ["Ты зн'аешь?", "Do you know?"],
    ["М'ожет быть.", "Maybe."],
    ["Кон'ечно!", "Of course!"],
    ["Да, кон'ечно.", "Yes, of course."],
    ["Нет, спас'ибо.", "No, thank you."],
    ["Не зн'аю, м'ожет быть.", "I don't know, maybe."],
  ],
  tip: "«Конечно» is said «конешно». These little words make up a huge part of real conversations — use them instead of 'yeah' and 'maybe'.",
  mission: "Answer every yes/no question Jenny asks you today with да / нет / конечно / может быть / не знаю.",
},

/* ───────────────────────── STAGE 1 · POWER FRAMES ───────────────────────── */
{ id: 's1', stage: 1, title: 'I want…', ru: 'Я хочу…',
  frames: [
    { ru: "Я хоч'у ___", en: "I want ___", slots: [
      ["есть", "to eat", "I'm hungry. (I want to eat.)"],
      ["пить", "a drink", "I'm thirsty. (I want to drink.)"],
      ["спать", "to sleep", "I'm sleepy. (I want to sleep.)"],
      ["дом'ой", "to go home"],
      ["к'офе", "coffee"],
      ["чай", "tea"],
      ["посмотр'еть фильм", "to watch a film"],
      ["погул'ять", "to go for a walk"],
    ]},
    { ru: "Я не хоч'у ___", en: "I don't want ___", slots: [
      ["есть", "to eat"],
      ["пить", "a drink"],
      ["спать", "to sleep"],
      ["дом'ой", "to go home"],
      ["к'офе", "coffee"],
      ["смотр'еть фильм", "to watch a film"],
      ["гул'ять", "to go for a walk"],
    ]},
    { ru: "Ты х'очешь ___?", en: "Do you want ___?", slotsFrom: 0 },
  ],
  jenny: [["Чег'о ты х'очешь?", "What do you want?"]],
  tip: "Stress jumps around: хоч'у (I want) but х'очешь (you want). «Я хочу есть» is how Russians say 'I'm hungry'.",
  mission: "Ask Jenny «Ты хочешь…?» three times today (tea, a film, a walk) and answer her in Russian.",
},
{ id: 's2', stage: 1, title: 'I can / I can\'t', ru: 'Я могу…',
  frames: [
    { ru: "Я мог'у ___", en: "I can ___", slots: [
      ["помо'чь", "help"],
      ["подожд'ать", "wait"],
      ["прийт'и з'автра", "come tomorrow"],
      ["позвон'ить", "call"],
      ["говор'ить", "talk"],
    ]},
    { ru: "Я не мог'у ___", en: "I can't ___", slotsFrom: 0 },
    { ru: "Ты м'ожешь ___?", en: "Can you ___?", slotsFrom: 0 },
  ],
  phrases: [["Я не мог'у сейч'ас.", "I can't right now."]],
  tip: "Same stress jump as хочу: мог'у → м'ожешь. «Ты можешь…?» is the easy polite way to ask Jenny for anything.",
  mission: "Ask Jenny for help with something using «Ты можешь помочь?». When she asks you something, answer «Я могу» or «Я не могу сейчас».",
},
{ id: 's3', stage: 1, title: 'I need to…', ru: 'Мне нужно…',
  frames: [
    { ru: "Мне н'ужно ___", en: "I need ___", slots: [
      ["идт'и", "to go"],
      ["уч'иться", "to study"],
      ["раб'отать", "to work"],
      ["сд'елать дом'ашку", "to do homework"],
      ["позвон'ить м'аме", "to call mum"],
      ["в туал'ет", "the toilet", "I need the toilet."],
    ]},
    { ru: "Теб'е н'ужно ___?", en: "Do you need ___?", slotsFrom: 0 },
  ],
  phrases: [["Мне пор'а.", "I've got to go. (It's time for me.)"]],
  tip: "There's no 'I' here — «мне» means 'to me', so it's literally 'to me it's necessary to go'. Swap мне → тебе to ask Jenny.",
  mission: "When you leave Jenny's or end a call, say «Мне пора» or «Мне нужно идти».",
},
{ id: 's4', stage: 1, title: "Let's…", ru: 'Давай…',
  frames: [
    { ru: "Дав'ай ___", en: "Let's ___", slots: [
      ["поед'им", "eat"],
      ["посм'отрим фильм", "watch a film"],
      ["погул'яем", "go for a walk"],
      ["поигр'аем", "play (a game)"],
      ["закаж'ем пи'ццу", "order pizza"],
      ["встр'етимся з'автра", "meet tomorrow"],
    ]},
  ],
  phrases: [["Дав'ай!", "Let's! / OK!"], ["Дав'ай не б'удем.", "Let's not."]],
  tip: "«Давай» is everywhere: 'let's', 'OK', 'come on', even 'bye' at the end of a call.",
  mission: "Suggest two plans to Jenny with «Давай…». End a call with «Давай, пока!»",
},
{ id: 's5', stage: 1, title: 'Can I…? / Is it OK…?', ru: 'Можно…?',
  frames: [
    { ru: "М'ожно ___?", en: "Can I ___?", slots: [
      ["войт'и", "come in"],
      ["вопр'ос", "a question", "Can I ask a question?"],
      ["воды'", "have some water"],
      ["ещё", "have some more"],
      ["посмотр'еть", "have a look"],
      ["теб'е позвон'ить", "call you"],
    ]},
  ],
  phrases: [["М'ожно?", "May I?"], ["М'ожно, кон'ечно.", "Of course you can."], ["Нельз'я.", "You can't. / Not allowed."]],
  tip: "«Можно» = it's allowed/possible; «нельзя» = it's not. Super useful with Jenny's parents.",
  mission: "Use «Можно…?» at least 3 times today — water, a look at something, a question.",
},
{ id: 's6', stage: 1, title: 'I like / I love', ru: 'Мне нравится…',
  frames: [
    { ru: "Мне нр'авится ___", en: "I like ___", slots: [
      ["э'тот фильм", "this film"],
      ["э'та п'есня", "this song"],
      ["твой св'итер", "your jumper"],
      ["твоя' ул'ыбка", "your smile"],
      ["гот'овить", "cooking"],
    ]},
    { ru: "Теб'е нр'авится ___?", en: "Do you like ___?", slots: [
      ["э'тот фильм", "this film"],
      ["э'та п'есня", "this song"],
      ["мой св'итер", "my jumper"],
      ["э'та игр'а", "this game"],
      ["гот'овить", "cooking"],
    ]},
    { ru: "Я любл'ю ___", en: "I love ___", slots: [
      ["теб'я", "you"],
      ["пи'ццу", "pizza"],
      ["м'узыку", "music"],
      ["спать", "sleeping"],
    ]},
  ],
  tip: "«Мне нравится» is literally 'it pleases me' — the thing you like is the subject. Use «люблю» for things you really love.",
  mission: "Compliment Jenny with «Мне нравится…» and ask her opinion of a song with «Тебе нравится эта песня?»",
},
{ id: 's7', stage: 1, title: 'I have / I don\'t have', ru: 'У меня есть…',
  frames: [
    { ru: "У мен'я есть ___", en: "I have ___", slots: [
      ["брат", "a brother"],
      ["вопр'ос", "a question"],
      ["иде'я", "an idea"],
      ["план", "a plan"],
      ["вр'емя", "time"],
      ["дом'ашка", "homework"],
    ]},
    { ru: "У теб'я есть ___?", en: "Do you have ___?", slotsFrom: 0 },
    { ru: "У мен'я нет ___", en: "I don't have ___", slots: [
      ["вр'емени", "time"],
      ["ден'ег", "money"],
      ["сил", "the energy"],
      ["пл'ана", "a plan"],
      ["иде'й", "any ideas"],
    ]},
  ],
  tip: "Russian says 'by me there is' instead of 'I have'. After «нет» the word changes its ending (время → времени) — just learn these as chunks for now.",
  mission: "Tell Jenny «У меня есть идея!» before suggesting something. Use «У меня нет сил» when you're shattered.",
},
{ id: 's8', stage: 1, title: 'I think that…', ru: 'Я думаю, что…',
  frames: [
    { ru: "Я д'умаю, что ___", en: "I think (that) ___", slots: [
      ["ты права'", "you're right (to Jenny)"],
      ["э'то хорош'о", "it's good"],
      ["э'то смешн'о", "it's funny"],
      ["б'удет дождь", "it's going to rain"],
      ["ты уст'ала", "you're tired (to Jenny)"],
    ]},
    { ru: "Я зн'аю, что ___", en: "I know (that) ___", slotsFrom: 0 },
  ],
  phrases: [["Я т'оже так д'умаю.", "I think so too."], ["Я так не д'умаю.", "I don't think so."]],
  tip: "Always put a comma before «что». «Ты права» is for Jenny; for a guy it's «ты прав».",
  mission: "Agree with Jenny once today using «Я тоже так думаю» and once with «Я думаю, что ты права».",
},
{ id: 's9', stage: 1, title: "How I feel: мне + word", ru: 'Мне холодно',
  frames: [
    { ru: "Мне ___", en: "I'm ___", slots: [
      ["х'олодно", "cold"],
      ["ж'арко", "hot"],
      ["ск'учно", "bored"],
      ["в'есело", "having fun"],
      ["гр'устно", "sad"],
      ["стр'ашно", "scared"],
      ["хорош'о", "OK", "I feel good."],
      ["пл'охо", "unwell", "I feel awful / unwell."],
    ]},
    { ru: "Теб'е ___?", en: "Are you ___?", slotsFrom: 0 },
  ],
  phrases: [["Мне лу'чше.", "I feel better."], ["Мне всё равн'о.", "I don't mind. (careful — can sound like 'I don't care')"]],
  tip: "Russians say 'to me it's cold', not 'I am cold'. «Я холодный» would mean you're a cold person!",
  mission: "Check in on Jenny with «Тебе холодно?» or «Тебе скучно?» and tell her how you feel with «Мне…».",
},
{ id: 's10', stage: 1, title: 'Tired · hungry · ready', ru: 'Я устал',
  frames: [
    { ru: "Я ___", en: "I'm ___", slots: [
      ["уст'ал", "tired"],
      ["гол'одный", "hungry"],
      ["гот'ов", "ready"],
      ["з'анят", "busy"],
      ["рад", "glad"],
      ["д'ома", "at home"],
    ]},
    { ru: "Ты ___?", en: "Are you ___? (to Jenny)", slots: [
      ["уст'ала", "tired"],
      ["гол'одная", "hungry"],
      ["гот'ова", "ready"],
      ["занят'а", "busy"],
      ["р'ада", "glad"],
      ["д'ома", "at home"],
    ]},
  ],
  phrases: [["Я так уст'ал.", "I'm so tired."]],
  tip: "These words change with gender: you say уст'ал, Jenny says уст'ала. When you ask HER, always use the -а form.",
  mission: "Ask Jenny «Ты устала?» and «Ты голодная?» today, and say «Я готов!» when you're ready to go.",
},
{ id: 's11', stage: 1, title: 'Going places', ru: 'Я иду домой',
  frames: [
    { ru: "Я иду' ___", en: "I'm going ___", slots: [
      ["дом'ой", "home"],
      ["в магаз'ин", "to the shop"],
      ["в колл'едж", "to college"],
      ["к теб'е", "to yours"],
      ["спать", "to bed", "I'm off to bed."],
      ["гул'ять", "for a walk"],
    ]},
    { ru: "Я 'еду ___", en: "I'm going ___ (by bus or car)", slots: [
      ["дом'ой", "home"],
      ["в колл'едж", "to college"],
      ["в г'ород", "into town"],
      ["к теб'е", "to yours"],
    ]},
  ],
  phrases: [["Ты где?", "Where are you?"], ["Ты куда'?", "Where are you going?"]],
  tip: "Иду = going on foot, еду = going by transport. «Домой» already means 'homewards', so no «в» in front.",
  mission: "Text Jenny in Russian when you leave somewhere: «Я еду домой» or «Я иду к тебе».",
},
{ id: 's12', stage: 1, title: 'Where · when · why', ru: 'Где? Когда? Почему?',
  frames: [
    { ru: "Где ___?", en: "Where's ___?", slots: [
      ["мой телеф'он", "my phone"],
      ["туал'ет", "the toilet"],
      ["ключи'", "the keys", "Where are the keys?"],
      ["пульт", "the remote"],
    ]},
    { ru: "Когд'а ___?", en: "When ___?", slots: [
      ["ты придёшь", "will you come"],
      ["фильм", "is the film"],
      ["у теб'я экз'амен", "is your exam"],
      ["мы встр'етимся", "will we meet"],
    ]},
  ],
  phrases: [["Почем'у?", "Why?"], ["Потом'у что…", "Because…"], ["Как дел'а?", "How are you?"]],
  tip: "Questions in Russian often keep normal word order — your voice does the work by rising on the important word.",
  mission: "Ask Jenny 3 real questions today starting with где, когда or почему.",
},
{ id: 's13', stage: 1, title: 'I was / you were', ru: 'Я был дома',
  frames: [
    { ru: "Я был ___", en: "I was ___", slots: [
      ["д'ома", "at home"],
      ["в колл'едже", "at college"],
      ["на раб'оте", "at work"],
      ["у др'уга", "at a friend's"],
      ["в г'ороде", "in town"],
      ["з'анят", "busy"],
    ]},
    { ru: "Ты был'а ___?", en: "Were you ___? (to Jenny)", slots: [
      ["д'ома", "at home"],
      ["в колл'едже", "at college"],
      ["на раб'оте", "at work"],
      ["у подр'уги", "at a friend's"],
      ["в г'ороде", "in town"],
      ["занят'а", "busy"],
    ]},
  ],
  phrases: [["Где ты был'а?", "Where were you? (to Jenny)"]],
  tip: "Past tense of 'to be': он был, она был'а (stress on the end!), они были.",
  mission: "At the end of the day ask Jenny «Где ты была сегодня?» and tell her one place you were.",
},
{ id: 's14', stage: 1, title: 'What I did', ru: 'Я спал',
  frames: [
    { ru: "Я ___", en: "I ___", slots: [
      ["спал", "slept"],
      ["ел", "ate"],
      ["смотр'ел фильм", "watched a film"],
      ["игр'ал", "played (games)"],
      ["уч'ился", "studied"],
      ["раб'отал", "worked"],
      ["забы'л", "forgot"],
    ]},
    { ru: "Ты ___?", en: "Did you ___? (to Jenny)", slots: [
      ["спал'а", "sleep"],
      ["'ела", "eat"],
      ["смотр'ела фильм", "watch a film"],
      ["игр'ала", "play"],
      ["уч'илась", "study"],
      ["раб'отала", "work"],
      ["забы'ла", "forget"],
    ]},
  ],
  phrases: [["Что ты д'елала сег'одня?", "What did you do today? (to Jenny)"], ["Я ничег'о не д'елал.", "I did nothing."]],
  tip: "Past tense is easy: take the verb, end it in -л for you, -ла for Jenny. Watch the stress: спал → спал'а.",
  mission: "Tell Jenny 3 things you did today with past-tense verbs. Ask her «Что ты делала сегодня?»",
},
{ id: 's15', stage: 1, title: 'I will…', ru: 'Я буду…',
  frames: [
    { ru: "Я б'уду ___", en: "I'll be ___", slots: [
      ["д'ома", "at home"],
      ["уч'иться", "studying"],
      ["раб'отать", "working"],
      ["ждать", "waiting"],
      ["смотр'еть фильм", "watching a film"],
      ["там", "there"],
    ]},
    { ru: "Ты б'удешь ___?", en: "Will you be ___?", slotsFrom: 0 },
  ],
  phrases: [["Я б'уду ск'учать.", "I'll miss you."], ["Что ты б'удешь?", "What will you have? (food/drink)"]],
  tip: "Future = буду + the basic verb. One frame, hundreds of sentences.",
  mission: "Tell Jenny your plan for tonight with «Я буду…». Ask her «Ты будешь дома?»",
},
{ id: 's16', stage: 1, title: 'And · but · because', ru: 'Но, потому что',
  frames: [
    { ru: "Я хоч'у, но ___", en: "I want to, but ___", slots: [
      ["не мог'у", "I can't"],
      ["у мен'я нет вр'емени", "I don't have time"],
      ["мне н'ужно уч'иться", "I need to study"],
      ["я уст'ал", "I'm tired"],
    ]},
    { ru: "Я иду' дом'ой, потом'у что ___", en: "I'm going home because ___", slots: [
      ["я уст'ал", "I'm tired"],
      ["уж'е п'оздно", "it's late already"],
      ["мне н'ужно спать", "I need to sleep"],
      ["мне ск'учно", "I'm bored"],
    ]},
  ],
  phrases: [["Чай 'или к'офе?", "Tea or coffee?"], ["И ты т'оже.", "You too."]],
  tip: "Joining words let you chain everything you already know into longer sentences. Always a comma before «но» and «потому что».",
  mission: "Give Jenny a reason for something today using «потому что…».",
},
{ id: 's17', stage: 1, title: 'Time', ru: 'Во сколько?',
  frames: [
    { ru: "Во ск'олько ___?", en: "What time ___?", slots: [
      ["ты придёшь", "will you come"],
      ["фильм", "is the film"],
      ["у теб'я колл'едж", "is your college", "What time is college for you?"],
      ["мы встр'етимся", "shall we meet"],
    ]},
    { ru: "В ___", en: "At ___ o'clock", slots: [
      ["час", "one"],
      ["два", "two"],
      ["три", "three"],
      ["пять", "five"],
      ["семь", "seven"],
    ]},
  ],
  phrases: [["Ск'олько вр'емени?", "What time is it?"], ["Сейч'ас пять.", "It's five now."]],
  tip: "Casual Russian drops 'o'clock' — «в пять» is enough. «Во сколько» gets the extra -о to make it easier to say.",
  mission: "Arrange your next meet-up with Jenny in Russian: «Во сколько мы встретимся?» — «В…».",
},
{ id: 's18', stage: 1, title: 'Days & plans', ru: 'Завтра я занят',
  frames: [
    { ru: "___ я з'анят.", en: "I'm busy ___.", slots: [
      ["сег'одня", "today"],
      ["з'автра", "tomorrow"],
      ["в субб'оту", "on Saturday"],
      ["в воскресе'нье", "on Sunday"],
      ["в понед'ельник", "on Monday"],
      ["в п'ятницу", "on Friday"],
    ]},
    { ru: "Что ты д'елаешь ___?", en: "What are you doing ___?", slotsFrom: 0 },
  ],
  phrases: [["Ты своб'одна з'автра?", "Are you free tomorrow? (to Jenny)"]],
  tip: "Days take «в» and some change ending: суббота → в субботу. Learn them as chunks.",
  mission: "Ask Jenny «Что ты делаешь в субботу?» and plan something with «Давай…».",
},
{ id: 's19', stage: 1, title: 'You & we', ru: 'Ты знаешь? Мы можем',
  frames: [
    { ru: "Ты ___?", en: "Do you ___?", slots: [
      ["зн'аешь", "know"],
      ["п'омнишь", "remember"],
      ["сл'ышишь", "hear me", "Can you hear me?"],
      ["спишь", "sleep", "Are you asleep?"],
      ["ш'утишь", "joke", "Are you joking?"],
    ]},
    { ru: "Мы ___", en: "We ___", slots: [
      ["м'ожем", "can"],
      ["идём", "are going"],
      ["смо'трим фильм", "are watching a film"],
      ["опа'здываем", "are late"],
    ]},
  ],
  phrases: [["Ты ш'утишь?", "Are you joking?"]],
  tip: "Pattern spotting: the 'you' form almost always ends in -шь, the 'we' form in -м.",
  mission: "Use «Ты помнишь…?» to bring up a memory with Jenny. Use «Мы опаздываем!» if you're ever late together.",
},
{ id: 's20', stage: 1, title: 'Sweet things to say', ru: 'Я тебя люблю',
  phrases: [
    ["Я теб'я любл'ю.", "I love you."],
    ["Я по теб'е ск'учаю.", "I miss you."],
    ["Спок'ойной н'очи.", "Good night."],
    ["Сл'адких снов.", "Sweet dreams."],
    ["Ты моё с'олнышко.", "You're my sunshine."],
    ["Обним'аю.", "Hugs."],
    ["Целу'ю.", "Kisses."],
  ],
  frames: [
    { ru: "Ты так'ая ___", en: "You're so ___ (to Jenny)", slots: [
      ["крас'ивая", "beautiful"],
      ["у'мная", "clever"],
      ["смешн'ая", "funny"],
      ["м'илая", "sweet"],
      ["д'обрая", "kind"],
    ]},
  ],
  tip: "«Такая» is the 'she' form of 'so'. «Солнышко» (little sun) is one of the most common Russian pet names.",
  mission: "Send Jenny a good-night message completely in Russian tonight.",
},
{ id: 's21', stage: 1, title: 'Food together', ru: 'Давай закажем…',
  frames: [
    { ru: "Дав'ай закаж'ем ___", en: "Let's order ___", slots: [
      ["пи'ццу", "pizza"],
      ["с'уши", "sushi"],
      ["шаурм'у", "shawarma"],
      ["бу'ргеры", "burgers"],
    ]},
    { ru: "Э'то ___", en: "It's ___", slots: [
      ["вк'усно", "tasty"],
      ["невк'усно", "not nice"],
      ["'остро", "spicy"],
      ["сл'адко", "sweet"],
    ]},
  ],
  phrases: [["Прия'тного аппет'ита!", "Enjoy your meal!"], ["Я сыт.", "I'm full."], ["Оч'ень вк'усно, спас'ибо!", "Really tasty, thank you!"]],
  tip: "Say «Приятного аппетита!» before anyone eats — Jenny's family will notice.",
  mission: "Next time you eat with Jenny, say «Приятного аппетита!» and comment on the food with «Это…».",
},
{ id: 's22', stage: 1, title: 'Asking about her day', ru: 'Как прошёл день?',
  frames: [
    { ru: "Как ___?", en: "How ___?", slots: [
      ["прошёл день", "was your day"],
      ["прошл'а нед'еля", "was your week"],
      ["прошёл экз'амен", "did the exam go"],
      ["твоя' м'ама", "is your mum"],
      ["теб'е фильм", "did you find the film", "What did you think of the film?"],
    ]},
  ],
  phrases: [["Что н'ового?", "What's new?"], ["Расскаж'и!", "Tell me!"], ["Серьёзно?", "Seriously?"], ["Пр'авда?", "Really?"], ["Кл'ассно!", "Cool!"], ["Быв'ает.", "It happens."]],
  tip: "Half of conversation is reacting. Серьёзно? Правда? Классно! keep Jenny talking even when you only catch half.",
  mission: "Ask Jenny «Как прошёл день?» and react only in Russian while she tells you.",
},
{ id: 's23', stage: 1, title: 'Opinions', ru: 'Как тебе?',
  frames: [
    { ru: "Как теб'е ___?", en: "What do you think of ___?", slots: [
      ["э'тот фильм", "this film"],
      ["э'та п'есня", "this song"],
      ["мой св'итер", "my jumper"],
      ["э'та иде'я", "this idea"],
      ["мой р'усский", "my Russian"],
    ]},
    { ru: "По-м'оему, ___", en: "In my opinion, ___", slots: [
      ["э'то кл'ассно", "it's great"],
      ["э'то ск'учно", "it's boring"],
      ["ты права'", "you're right"],
      ["э'то сл'ожно", "it's difficult"],
    ]},
  ],
  phrases: [["Я согл'асен.", "I agree."], ["Ты согл'асна?", "Do you agree? (to Jenny)"]],
  tip: "«Как тебе…?» is the quickest way to ask an opinion — no verb needed.",
  mission: "Ask Jenny «Как тебе мой русский?» — and be brave about the answer!",
},
{ id: 's24', stage: 1, title: 'Put it all together', ru: 'Разговор',
  phrases: [
    ["Прив'ет! Как дел'а?", "Hi! How are you?"],
    ["Норм'ально. А у теб'я?", "Fine. And you?"],
    ["Что ты д'елала сег'одня?", "What did you do today?"],
    ["Я был в колл'едже. Я так уст'ал.", "I was at college. I'm so tired."],
    ["Дав'ай посм'отрим фильм?", "Shall we watch a film?"],
    ["Дав'ай! Во ск'олько?", "Let's! What time?"],
  ],
  tip: "This is a whole conversation made only from Stage 1 frames. You can already do this.",
  mission: "Have a 5-minute Russian-only conversation with Jenny. Only allowed English word: none. Use «Как сказать…?» for gaps.",
},
{ id: 'ny', stage: 1, title: 'New Year special', ru: 'С Новым годом!', bonus: true, from: '12-24', to: '01-08',
  phrases: [
    ["С Н'овым г'одом!", "Happy New Year!"],
    ["С Рождеств'ом!", "Merry Christmas!"],
    ["Жел'аю теб'е сч'астья!", "I wish you happiness!"],
    ["Сч'астья, здор'овья!", "Happiness and health! (classic toast)"],
    ["Что ты х'очешь на Н'овый год?", "What do you want for New Year?"],
    ["Ёлка", "New Year tree"],
  ],
  tip: "New Year is the big holiday for Russian and Ukrainian speakers — bigger than Christmas. Wishing people «счастья, здоровья» is what everyone says.",
  mission: "Say «С Новым годом!» to Jenny (and her family!) at midnight, and wish her «счастья, здоровья».",
},

/* ───────────────────────── STAGE 2 · SOUNDING GROWN-UP ───────────────────────── */
{ id: 't1', stage: 2, title: 'Where I am: в / на', ru: 'Я в колледже',
  frames: [
    { ru: "Я в ___", en: "I'm at ___", slots: [
      ["колл'едже", "college"],
      ["магаз'ине", "the shop"],
      ["маш'ине", "the car", "I'm in the car."],
      ["авт'обусе", "the bus", "I'm on the bus."],
      ["к'омнате", "my room", "I'm in my room."],
      ["г'ороде", "town", "I'm in town."],
    ]},
    { ru: "Я на ___", en: "I'm at ___", slots: [
      ["раб'оте", "work"],
      ["ул'ице", "outside", "I'm outside."],
      ["к'ухне", "the kitchen", "I'm in the kitchen."],
      ["вечер'инке", "a party"],
    ]},
  ],
  tip: "Being somewhere = в/на + an ending, usually -е. Колледж → в колледже. Some places use на (на работе, на кухне) — learn them in pairs.",
  mission: "Text Jenny where you are three times today: «Я в…» / «Я на…».",
},
{ id: 't2', stage: 2, title: 'Going TO: в + -у', ru: 'Я иду в школу',
  frames: [
    { ru: "Я иду' в ___", en: "I'm going to ___", slots: [
      ["колл'едж", "college"],
      ["шк'олу", "school"],
      ["библиот'еку", "the library"],
      ["спортз'ал", "the gym"],
      ["кин'о", "the cinema"],
      ["больн'ицу", "the hospital"],
    ]},
  ],
  phrases: [["Я в шк'оле.", "I'm at school."], ["Я иду' в шк'олу.", "I'm going to school."]],
  tip: "Going somewhere changes the ending differently from being there: в школу (going) vs в школе (there). 'He' words like колледж don't change when going.",
  mission: "Say where you're going AND where you are today — notice the different endings.",
},
{ id: 't3', stage: 2, title: 'With: с + -ой / -ом', ru: 'С тобой',
  frames: [
    { ru: "Я хоч'у быть с ___", en: "I want to be with ___", slots: [
      ["тоб'ой", "you"],
      ["тоб'ой всегд'а", "you always"],
    ]},
    { ru: "Я был с ___", en: "I was with ___", slots: [
      ["м'амой", "mum"],
      ["п'апой", "dad"],
      ["бр'атом", "my brother"],
      ["друзь'ями", "friends"],
      ["Дж'енни", "Jenny"],
    ]},
  ],
  phrases: [["С удов'ольствием!", "With pleasure!"], ["Пойдём со мной.", "Come with me."]],
  tip: "«С» (with) changes endings: мама → с мамой, брат → с братом. Names from other languages like Дженни don't change at all.",
  mission: "Invite Jenny somewhere with «Пойдём со мной» and answer one of her invitations with «С удовольствием!»",
},
{ id: 't4', stage: 2, title: 'For / without', ru: 'Для тебя',
  frames: [
    { ru: "Э'то для ___", en: "This is for ___", slots: [
      ["теб'я", "you"],
      ["м'амы", "mum"],
      ["п'апы", "dad"],
      ["колл'еджа", "college"],
    ]},
    { ru: "Я не мог'у без ___", en: "I can't (do) without ___", slots: [
      ["теб'я", "you"],
      ["к'офе", "coffee"],
      ["м'узыки", "music"],
      ["телеф'она", "my phone"],
    ]},
  ],
  phrases: [["Чай без с'ахара, пож'алуйста.", "Tea without sugar, please."]],
  tip: "для (for) and без (without) use the same ending as «у меня нет» (genitive): мама → для мамы.",
  mission: "Give Jenny something (even a snack) with «Это для тебя».",
},
{ id: 't5', stage: 2, title: 'About: о + -е', ru: 'Я думаю о тебе',
  frames: [
    { ru: "Я д'умаю о ___", en: "I'm thinking about ___", slots: [
      ["теб'е", "you"],
      ["раб'оте", "work"],
      ["колл'едже", "college"],
      ["б'удущем", "the future"],
    ]},
    { ru: "Дав'ай поговор'им о ___", en: "Let's talk about ___", slots: [
      ["нас", "us"],
      ["ф'ильме", "the film"],
      ["пл'анах", "plans"],
      ["выходн'ых", "the weekend"],
    ]},
  ],
  phrases: [["Об э'том.", "About this."]],
  tip: "«О» (about) uses the 'location' ending -е: работа → о работе. Before a vowel it becomes «об».",
  mission: "Send Jenny «Я думаю о тебе» during the day.",
},
{ id: 't6', stage: 2, title: 'Me / you: мне, меня, мной', ru: 'Позвони мне',
  frames: [
    { ru: "___ мне, пож'алуйста.", en: "___ me, please.", slots: [
      ["позвон'и", "call"],
      ["напиш'и", "text"],
      ["пом'оги", "help"],
      ["скаж'и", "tell"],
      ["покаж'и", "show"],
    ]},
    { ru: "Я ___ теб'я.", en: "I ___ you.", slots: [
      ["жду", "am waiting for"],
      ["в'ижу", "see"],
      ["сл'ышу", "hear"],
      ["понима'ю", "understand"],
    ]},
  ],
  tip: "'Me' and 'you' change shape: мне/тебе (to me/you), меня/тебя (me/you as the object), мной/тобой (with me/you).",
  mission: "Use «Напиши мне» or «Позвони мне» and «Я жду тебя» today.",
},
{ id: 't7', stage: 2, title: 'Looking for / I see', ru: 'Я ищу…',
  frames: [
    { ru: "Я ищу' ___", en: "I'm looking for ___", slots: [
      ["телеф'он", "my phone"],
      ["ключи'", "the keys"],
      ["м'аму", "mum"],
      ["с'умку", "the bag"],
      ["з'арядку", "the charger"],
    ]},
    { ru: "Ты в'идишь ___?", en: "Can you see ___?", slotsFrom: 0 },
  ],
  tip: "The thing you look for/see takes the 'object' ending: 'she' words switch -а → -у (сумка → сумку). 'He' words like телефон don't change.",
  mission: "Lose something on purpose and ask Jenny «Ты видишь мой телефон?»",
},
{ id: 't8', stage: 2, title: 'Plurals & нравятся', ru: 'Мне нравятся…',
  frames: [
    { ru: "Мне нр'авятся ___", en: "I like ___ (plural)", slots: [
      ["твои' глаза'", "your eyes"],
      ["э'ти п'есни", "these songs"],
      ["к'ошки", "cats"],
      ["соб'аки", "dogs"],
      ["твои' бр'аслеты", "your bracelets"],
    ]},
  ],
  phrases: [["Каки'е крас'ивые!", "How pretty! (about several things)"]],
  tip: "When you like more than one thing, нравится becomes нравятся. Most plurals end in -ы or -и.",
  mission: "Compliment something of Jenny's in the plural — her bracelets, her eyes, her songs.",
},
{ id: 't9', stage: 2, title: 'Describing: he/she/it words', ru: 'Интересный фильм',
  frames: [
    { ru: "Э'то оч'ень ___ фильм.", en: "It's a very ___ film.", slots: [
      ["интер'есный", "interesting"],
      ["ск'учный", "boring"],
      ["смешн'ой", "funny"],
      ["стр'ашный", "scary"],
    ]},
    { ru: "Э'то оч'ень ___ п'есня.", en: "It's a very ___ song.", slots: [
      ["интер'есная", "interesting"],
      ["ск'учная", "boring"],
      ["смешн'ая", "funny"],
      ["гр'устная", "sad"],
    ]},
  ],
  tip: "Describing words match the noun: -ый/-ой for 'he' words (фильм), -ая for 'she' words (песня), -ое for 'it' words (кафе).",
  mission: "Describe the next film or song you share with Jenny in Russian.",
},
{ id: 't10', stage: 2, title: 'Telling people to do things', ru: 'Подожди!',
  frames: [
    { ru: "___, пож'алуйста.", en: "___, please.", slots: [
      ["подожд'и", "wait"],
      ["скаж'и", "say it"],
      ["покаж'и", "show me"],
      ["ид'и сюд'а", "come here"],
      ["не уход'и", "don't go"],
    ]},
  ],
  phrases: [["Подожд'ите, пож'алуйста.", "Wait, please. (polite — to her parents)"], ["Скаж'ите, пож'алуйста…", "Excuse me, could you tell me… (polite)"]],
  tip: "Commands to Jenny end in -и; to adults you should be polite to (her parents, teachers) add -те: подожди → подождите.",
  mission: "Use one -и command with Jenny and one polite -ите form with an adult this week.",
},
{ id: 't11', stage: 2, title: 'Done vs doing', ru: 'Я сделал',
  frames: [
    { ru: "Я уж'е ___", en: "I've already ___", slots: [
      ["сд'елал дом'ашку", "done my homework"],
      ["посмотр'ел э'тот фильм", "seen this film"],
      ["пое'л", "eaten"],
      ["напис'ал теб'е", "texted you"],
      ["куп'ил", "bought it"],
    ]},
  ],
  phrases: [["Я д'елал дом'ашку весь в'ечер.", "I was doing homework all evening."], ["Я сд'елал дом'ашку.", "I've done my homework."]],
  tip: "Russian verbs come in pairs: делать (doing, in progress) vs сделать (done, finished). Finished results usually get a prefix like с-, по-, на-.",
  mission: "Tell Jenny one thing you were doing (делал) and one thing you finished (сделал) today.",
},
{ id: 't12', stage: 2, title: "I'll do it", ru: 'Я сделаю',
  frames: [
    { ru: "Я ___ з'автра.", en: "I'll ___ tomorrow.", slots: [
      ["сд'елаю", "do it"],
      ["позвон'ю", "call"],
      ["напиш'у", "write / text"],
      ["прид'у", "come"],
      ["куплю'", "buy it"],
    ]},
  ],
  phrases: [["Обещ'аю.", "I promise."], ["Я теб'е напиш'у.", "I'll text you."]],
  tip: "The 'finished' verbs make a one-off future on their own: сделаю = I'll get it done. No буду needed.",
  mission: "Make Jenny a small promise in Russian and keep it: «Я сделаю… Обещаю».",
},
{ id: 't13', stage: 2, title: 'If…', ru: 'Если будет время',
  frames: [
    { ru: "'Если б'удет вр'емя, ___", en: "If there's time, ___", slots: [
      ["я прид'у", "I'll come"],
      ["мы посм'отрим фильм", "we'll watch a film"],
      ["я позвон'ю", "I'll call"],
      ["дав'ай погул'яем", "let's go for a walk"],
    ]},
    { ru: "'Если ты х'очешь, ___", en: "If you want, ___", slotsFrom: 0 },
  ],
  tip: "«Если» works just like 'if'. Pop a comma after the if-part.",
  mission: "Make a plan with Jenny using «Если ты хочешь, …».",
},
{ id: 't14', stage: 2, title: 'I have to / I should', ru: 'Я должен',
  frames: [
    { ru: "Я д'олжен ___", en: "I have to ___", slots: [
      ["уч'иться", "study"],
      ["идт'и", "go"],
      ["раб'отать", "work"],
      ["позвон'ить м'аме", "call mum"],
    ]},
    { ru: "Ты не должна' ___", en: "You don't have to ___ (to Jenny)", slots: [
      ["извин'яться", "apologise"],
      ["волнов'аться", "worry"],
      ["ждать", "wait"],
    ]},
  ],
  phrases: [["Не волн'уйся.", "Don't worry."]],
  tip: "должен (you) / должна (Jenny) = must/have to. Stronger than «мне нужно».",
  mission: "Reassure Jenny once this week with «Не волнуйся» or «Ты не должна…».",
},
{ id: 't15', stage: 2, title: 'Better · more · faster', ru: 'Лучше',
  frames: [
    { ru: "Э'то ___, чем вчер'а.", en: "It's ___ than yesterday.", slots: [
      ["л'учше", "better"],
      ["х'уже", "worse"],
      ["б'ольше", "more / bigger"],
      ["л'егче", "easier"],
      ["тепл'ее", "warmer"],
    ]},
  ],
  phrases: [["Мой р'усский стал л'учше!", "My Russian has got better!"], ["Говор'и медл'еннее.", "Speak slower."]],
  tip: "Comparisons often end in -ее (тепл'ее, медл'еннее). A few are irregular: лучше, хуже, больше.",
  mission: "Tell Jenny «Мой русский стал лучше!» — and ask if she agrees: «Ты согласна?»",
},
{ id: 't16', stage: 2, title: 'Telling a story', ru: 'Сначала… потом…',
  phrases: [
    ["Снач'ала я пошёл в колл'едж.", "First I went to college."],
    ["Пот'ом я пошёл дом'ой.", "Then I went home."],
    ["А пот'ом…", "And then…"],
    ["В ит'оге…", "In the end…"],
    ["Вдруг…", "Suddenly…"],
    ["Коро'че…", "Long story short…"],
  ],
  tip: "Сначала, потом, вдруг, в итоге are the glue of any story. «Короче» is what everyone says before getting to the point.",
  mission: "Tell Jenny about your day as a story: сначала… потом… в итоге… (30 seconds is enough).",
},
{ id: 't17', stage: 2, title: 'Family', ru: 'Мою маму зовут…',
  frames: [
    { ru: "Как зов'ут ___?", en: "What's ___ name?", slots: [
      ["твою' м'аму", "your mum's"],
      ["твоег'о п'апу", "your dad's"],
      ["твоег'о бр'ата", "your brother's"],
      ["твою' подр'угу", "your friend's"],
    ]},
  ],
  phrases: [["Мен'я зов'ут Ари.", "My name is Ari."], ["У мен'я есть мл'адший брат.", "I've got a younger brother."], ["Моя' семь'я", "My family"]],
  tip: "Russian says 'they call me…' (меня зовут). Bonus: all the -у/-его endings here are the 'object' endings you already know.",
  mission: "Ask Jenny about someone in her family in Russian and listen to the answer without the glasses.",
},
{ id: 't18', stage: 2, title: "Meeting Jenny's parents", ru: 'Очень приятно',
  phrases: [
    ["Здр'авствуйте!", "Hello! (polite)"],
    ["'Очень прия'тно.", "Nice to meet you."],
    ["Как у вас дел'а?", "How are you? (polite)"],
    ["Спас'ибо, всё оч'ень вк'усно.", "Thank you, everything is delicious."],
    ["М'ожно вам пом'очь?", "Can I help you? (polite)"],
    ["До св'идания!", "Goodbye! (polite)"],
  ],
  tip: "With her parents use «вы» (polite you) and «здравствуйте», never «привет». It shows respect and they will notice.",
  mission: "Use three of these with Jenny's parents next time you see them. Practise the pronunciation of «здравствуйте» first (the first в is silent).",
},
{ id: 't19', stage: 2, title: 'Texting like a native', ru: 'Спс, норм, щас',
  phrases: [
    ["спс", "thanks (спасибо)"],
    ["пж / плз", "please"],
    ["норм", "OK / fine (нормально)"],
    ["щас", "now / in a sec (сейчас)"],
    ["л'адно", "alright"],
    ["ну да", "well, yeah"],
    ["ахах", "haha"],
  ],
  tip: "This is how people actually text. Using a couple will make Jenny laugh (in a good way).",
  mission: "Have a full text conversation with Jenny in Russian today, slang allowed.",
},
{ id: 't20', stage: 2, title: 'Stage 2 conversation', ru: 'Разговор 2',
  phrases: [
    ["Что ты б'удешь д'елать на выходн'ых?", "What will you do at the weekend?"],
    ["'Если б'удет вр'емя, я прид'у к теб'е.", "If there's time, I'll come to yours."],
    ["Я д'умаю о теб'е.", "I'm thinking about you."],
    ["Я уж'е сд'елал дом'ашку!", "I've already done my homework!"],
    ["Снач'ала поед'им, а пот'ом погул'яем.", "First let's eat, and then go for a walk."],
  ],
  tip: "Everything here is built from Stage 2 frames. Compare it to the Stage 1 conversation — that's how far you've come.",
  mission: "10-minute Russian-only conversation with Jenny. Record 1 minute of it (with her OK) to listen back to later.",
},

/* ───────────────────────── STAGE 3 · REAL CONVERSATION ───────────────────────── */
{ id: 'c1', stage: 3, title: 'My day, properly', ru: 'Мой день',
  phrases: [
    ["Я просн'улся в семь.", "I woke up at seven."],
    ["Я поз'автракал.", "I had breakfast."],
    ["У мен'я бы'ло три ур'ока.", "I had three lessons."],
    ["В'ечером я отдых'ал.", "In the evening I relaxed."],
  ],
  listen: "Easy Russian: any street interview about daily routine. Russian subtitles on.",
  write: "Write 5 sentences about your day and send them to Jenny to check.",
  tip: "Time words: утром (in the morning), днём (in the afternoon), вечером (in the evening), ночью (at night).",
  mission: "Send Jenny a 1-minute voice note about your day in Russian.",
},
{ id: 'c2', stage: 3, title: 'College & the future', ru: 'Учёба и планы',
  phrases: [
    ["Я уч'усь в колл'едже.", "I study at college."],
    ["Я хоч'у поступ'ить в университ'ет.", "I want to get into university."],
    ["Я хоч'у стать программ'истом.", "I want to become a programmer."],
    ["У мен'я ск'оро экз'амены.", "I have exams soon."],
  ],
  listen: "Easy Russian: students talking about university.",
  write: "Write 5 sentences about your plans for next year.",
  tip: "«Стать» (to become) takes the 'with' ending: программист → программистом.",
  mission: "Explain your uni plans to Jenny in Russian.",
},
{ id: 'c3', stage: 3, title: 'Films, games & music', ru: 'Фильмы и игры',
  phrases: [
    ["Мой люб'имый фильм…", "My favourite film is…"],
    ["Я игр'аю в 'игры к'аждый день.", "I play games every day."],
    ["Э'та игр'а про г'онки.", "This game is about racing."],
    ["Ты уж'е смотр'ела…?", "Have you already watched…? (to Jenny)"],
  ],
  listen: "Watch an episode of «Смешарики» with Russian subtitles.",
  write: "Describe your favourite game in 5 sentences.",
  tip: "«Играть в» + game: играть в игры, играть в футбол.",
  mission: "Watch something together in Russian with Russian subtitles for 15 minutes.",
},
{ id: 'c4', stage: 3, title: 'Food & cooking', ru: 'Готовим вместе',
  phrases: [
    ["Что приготов'им?", "What shall we cook?"],
    ["Нам н'ужно куп'ить молок'о.", "We need to buy milk."],
    ["Ты ум'еешь гот'овить борщ?", "Can you cook borscht?"],
    ["Науч'и мен'я!", "Teach me!"],
  ],
  listen: "Find a short Russian recipe video and follow along.",
  write: "Write a shopping list and 3 sentences about your favourite food.",
  tip: "«Уметь» = to know how to (a skill). «Мочь» = to be able to right now.",
  mission: "Cook something simple with Jenny, speaking Russian the whole time.",
},
{ id: 'c5', stage: 3, title: 'When things go wrong', ru: 'Прости',
  phrases: [
    ["Прост'и.", "Sorry."],
    ["Я не хот'ел теб'я об'идеть.", "I didn't mean to upset you."],
    ["Ты оби'делась?", "Are you upset with me?"],
    ["Дав'ай помир'имся.", "Let's make up."],
    ["Я был непр'ав.", "I was wrong."],
  ],
  listen: "Easy Russian: people talking about relationships.",
  write: "Write 3 sentences you could use to make up after an argument.",
  tip: "Прости (informal) / простите (polite). «Извини» is a lighter 'excuse me / sorry'.",
  mission: "Learn these by heart so you have them ready — you'll be glad one day.",
},
{ id: 'c6', stage: 3, title: 'Feeling ill', ru: 'У меня болит голова',
  frames: [
    { ru: "У мен'я бол'ит ___", en: "My ___ hurts", slots: [
      ["голов'а", "head"],
      ["жив'от", "stomach"],
      ["г'орло", "throat"],
      ["спин'а", "back"],
    ]},
  ],
  phrases: [["Я заболе'л.", "I'm ill. (I've caught something.)"], ["Выздор'авливай!", "Get well soon!"]],
  listen: "RussianPod101 or Easy Russian episode about going to the doctor.",
  write: "Write a message to Jenny saying you're ill and can't come.",
  tip: "Russian says 'by me hurts the head' — same 'у меня' pattern as having things.",
  mission: "Next time Jenny is unwell, text her «Выздоравливай!»",
},
{ id: 'c7', stage: 3, title: 'Travel & trips', ru: 'Поездка',
  phrases: [
    ["Куда' ты х'очешь пое'хать?", "Where do you want to go?"],
    ["Дав'ай пое'дем на м'оре.", "Let's go to the seaside."],
    ["Ск'олько ст'оит бил'ет?", "How much is a ticket?"],
    ["Я никогд'а не был в…", "I've never been to…"],
  ],
  listen: "Easy Russian travel episode.",
  write: "Plan an imaginary trip with Jenny in 6 sentences.",
  tip: "Поехать = to set off somewhere by transport. Пойти = on foot.",
  mission: "Plan a day out with Jenny entirely in Russian.",
},
{ id: 'c8', stage: 3, title: 'Childhood memories', ru: 'Когда я был маленьким',
  phrases: [
    ["Когд'а я был м'аленьким…", "When I was little…"],
    ["Я ч'асто игр'ал…", "I often played…"],
    ["Я жил в…", "I lived in…"],
    ["Расскаж'и про своё д'етство.", "Tell me about your childhood."],
  ],
  listen: "A Masha and the Bear (Маша и Медведь) episode in Russian.",
  write: "Write 5 sentences about when you were little.",
  tip: "Past tense of ongoing habits uses the 'in progress' verb: я часто играл.",
  mission: "Ask Jenny to tell you about her childhood in Russian. Listen without glasses, ask questions.",
},
{ id: 'c9', stage: 3, title: 'Feelings, properly', ru: 'Я чувствую…',
  phrases: [
    ["Я ч'увствую себ'я…", "I feel…"],
    ["Я горж'усь тоб'ой.", "I'm proud of you."],
    ["Я волн'уюсь.", "I'm nervous / worried."],
    ["Я так сч'астлив с тоб'ой.", "I'm so happy with you."],
  ],
  listen: "A Russian song Jenny likes — read the lyrics while listening.",
  write: "Write Jenny a short letter (5–8 sentences) in Russian.",
  tip: "«Чувствую себя» + how: хорошо, плохо, лучше.",
  mission: "Give Jenny the letter you wrote.",
},
{ id: 'c10', stage: 3, title: 'Shopping & money', ru: 'Сколько стоит?',
  phrases: [
    ["Ск'олько ст'оит?", "How much is it?"],
    ["Э'то д'орого.", "It's expensive."],
    ["Э'то деш'ево.", "It's cheap."],
    ["Я возьм'у э'то.", "I'll take this."],
  ],
  listen: "Easy Russian: prices / shopping episode.",
  write: "Write a dialogue between you and a shop assistant.",
  tip: "Numbers above 10 are worth learning now: 20 двадцать, 50 пятьдесят, 100 сто.",
  mission: "Go shopping with Jenny and comment on prices only in Russian.",
},
{ id: 'c11', stage: 3, title: 'Culture & traditions', ru: 'Традиции',
  phrases: [
    ["Как вы отмеч'аете…?", "How do you celebrate…?"],
    ["Расскаж'и про Украи'ну.", "Tell me about Ukraine."],
    ["По чем'у ты ск'учаешь б'ольше всег'о?", "What do you miss most?"],
    ["Мне интер'есно.", "I'm interested."],
  ],
  listen: "Watch a short Russian-language video about a tradition Jenny picks.",
  write: "Write 5 questions you want to ask Jenny about her home.",
  tip: "Listening to her answers properly is the whole point of learning this.",
  mission: "Ask Jenny your 5 questions and talk for 15 minutes in Russian.",
},
{ id: 'c12', stage: 3, title: 'Two-year milestone', ru: 'Два года',
  phrases: [
    ["Мы вм'есте уж'е два г'ода.", "We've been together two years already."],
    ["Спас'ибо, что помог'ала мне.", "Thank you for helping me."],
    ["Я теб'я оч'ень любл'ю.", "I love you very much."],
  ],
  listen: "Rewatch an episode you watched in Stage 1 — notice how much more you get.",
  write: "Write Jenny an anniversary message in Russian.",
  tip: "You made it. Keep going: films without subtitles, books, and as much talking as possible.",
  mission: "Have a 30-minute Russian-only evening with Jenny.",
},
];

/* Weekend + review task templates by stage */
const LISTENING = {
  0: "Watch 5–10 min of «Маша и Медведь» or «Смешарики». Don't translate — just enjoy the sounds.",
  1: "Watch one Easy Russian video with Russian + English subtitles, then again with Russian only. Note 3 words.",
  2: "Watch 15 min of «Смешарики» or Easy Russian with Russian subtitles only. Pause when lost.",
  3: "Watch 20–30 min of a Russian show (e.g. «Кухня») with Russian subtitles. Tell Jenny what happened.",
};
const CHAT_MINUTES = { 0: 5, 1: 10, 2: 20, 3: 30 };

/* ─── helpers ─── */
const STRESS = '́';
const VOW = 'аеиоуыэюяёАЕИОУЫЭЮЯЁ';
/* A ' after a vowel stresses that vowel ("понима'ю"); a ' after a consonant,
   space or the start stresses the next vowel ("теб'я", "'Если"). */
function stressify(s) {
  s = s || '';
  let out = '', pendingNext = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === "'") {
      const prev = s[i - 1], nxt = s[i + 1] || '';
      if (prev && VOW.includes(prev)) { if (prev !== 'ё' && prev !== 'Ё') out += STRESS; continue; }
      if (/[\u0400-\u04FF]/.test(nxt)) { pendingNext = true; continue; }
      out += c; continue;                       // a normal English apostrophe (don't, it's)
    }
    out += c;
    if (pendingNext && VOW.includes(c)) { if (c !== 'ё' && c !== 'Ё') out += STRESS; pendingNext = false; }
  }
  return out;
}
function plain(s) { return (s || '').replace(/'/g, '').replace(new RegExp(STRESS, 'g'), ''); }
function capFirst(s) {
  // capitalise first letter, skipping leading punctuation like «
  return s.replace(/^([«"(]?)(\p{L})/u, (m, p, c) => p + c.toUpperCase());
}

/* Expand a unit into concrete items: phrases + frame sentences. */
function expandUnit(u) {
  const items = [];
  (u.phrases || []).forEach((p, i) => items.push({ id: `${u.id}_p${i}`, kind: 'phrase', ru: p[0], en: p[1] }));
  (u.jenny || []).forEach((p, i) => items.push({ id: `${u.id}_j${i}`, kind: 'jenny', ru: p[0], en: p[1] }));
  (u.frames || []).forEach((f, fi) => {
    const slots = f.slots || (u.frames[f.slotsFrom] || {}).slots || [];
    f._slots = slots;
    const sentences = slots.map((s, si) => {
      let ru = f.ru.replace('___', s[0]).replace(/\s+/g, ' ').trim();
      if (ru.startsWith(' ')) ru = ru.trim();
      ru = capFirst(ru);
      const derived = f.slotsFrom !== undefined;           // full-sentence overrides belong to the original frame only
      let en = (!derived && s[2]) || f.en.replace('___', s[1]);
      en = en.charAt(0).toUpperCase() + en.slice(1);
      return { id: `${u.id}_f${fi}s${si}`, kind: 'sentence', ru, en, frame: fi, slot: si };
    });
    items.push({ id: `${u.id}_f${fi}`, kind: 'frame', ru: f.ru, en: f.en, examples: sentences.slice(0, 3), sentences });
    sentences.forEach(s => items.push(s));
  });
  return items;
}

/* Cards a finished unit adds to the flashcard deck */
function unitCards(u) {
  const cards = [];
  expandUnit(u).forEach(it => {
    if (it.kind === 'phrase' || it.kind === 'frame') {
      cards.push({ id: it.id + '-r', item: it.id, dir: 'r' });   // Russian → English
      cards.push({ id: it.id + '-p', item: it.id, dir: 'p' });   // English → say it
    } else if (it.kind === 'jenny') {
      cards.push({ id: it.id + '-r', item: it.id, dir: 'r' });
    } else if (it.kind === 'sentence' && it.slot < 3 && !(u.frames[it.frame] || {}).hasOwnProperty('slotsFrom')) {
      cards.push({ id: it.id + '-r', item: it.id, dir: 'r' });
    }
  });
  return cards;
}

const UNIT_BY_ID = Object.fromEntries(UNITS.map(u => [u.id, u]));
const ITEM_BY_ID = {};
UNITS.forEach(u => expandUnit(u).forEach(it => { it.unit = u.id; ITEM_BY_ID[it.id] = it; }));
const CORE_ORDER = UNITS.filter(u => !u.bonus).map(u => u.id);

if (typeof module !== 'undefined') module.exports = { STAGES, UNITS, LISTENING, CHAT_MINUTES, stressify, plain, expandUnit, unitCards, UNIT_BY_ID, ITEM_BY_ID, CORE_ORDER };
