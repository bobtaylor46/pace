/* SPEAKPACE // CONTENT: Mandarin sentence patterns, Traditional characters (Taiwan usage).
 * Level shape: { id, code, title, band, limit (seconds per spoken answer), summary, patterns }
 * Pattern: { id, frame, gloss, note, re (regex source the answer must match: the pattern itself),
 *            ex: [[zh, pinyin, en], ...], drills: [[en cue, zh answer, pinyin, [accepted alternatives]], ...] }
 * Pinyin shows dictionary tones; 一 and 不 change tone in real speech (yí/yì, bú).
 * tools/verify.js checks that every answer and alternative really uses its pattern.
 */
window.SP_LEVELS = [
  {
    id: 'L1', code: 'EVERYDAY FRAMES', title: 'DAILY-LIFE PATTERNS', band: 'A2', limit: 10,
    summary: 'Past details with 是…的, experience with 過, actions in progress, comparisons, two qualities, "as soon as".',
    patterns: [
      {
        id: 'shi-de', frame: '是…的', gloss: 'stress when / where / how a past action happened',
        note: 'The action already happened; 是…的 puts the spotlight on the detail between them (time, place, manner, person).',
        re: '是.*的',
        ex: [
          ['我是坐捷運來的。', 'Wǒ shì zuò jiéyùn lái de.', 'I came by MRT.'],
          ['你是什麼時候到台灣的？', 'Nǐ shì shénme shíhou dào Táiwān de?', 'When did you arrive in Taiwan?']
        ],
        drills: [
          ['I came by bus. (stress how)', '我是坐公車來的。', 'Wǒ shì zuò gōngchē lái de.', []],
          ['She came from Japan.', '她是從日本來的。', 'Tā shì cóng Rìběn lái de.', ['她是日本來的']],
          ['We met at school.', '我們是在學校認識的。', 'Wǒmen shì zài xuéxiào rènshi de.', []],
          ['I bought it last week. (stress when)', '我是上個禮拜買的。', 'Wǒ shì shàng ge lǐbài mǎi de.', ['我是上星期買的', '我是上週買的', '我是上個星期買的']]
        ]
      },
      {
        id: 'guo', frame: 'V＋過', gloss: 'have (ever) done: experience',
        note: '過 after the verb marks something you have experienced at least once. Negate with 沒(有)…過.',
        re: '過',
        ex: [
          ['我去過台南。', 'Wǒ qù guo Táinán.', 'I have been to Tainan.'],
          ['你吃過臭豆腐嗎？', 'Nǐ chī guo chòudòufu ma?', 'Have you ever eaten stinky tofu?']
        ],
        drills: [
          ['I have been to Hualien.', '我去過花蓮。', 'Wǒ qù guo Huālián.', []],
          ['Have you seen this movie?', '你看過這部電影嗎？', 'Nǐ kàn guo zhè bù diànyǐng ma?', ['你看過這部電影沒有', '你有看過這部電影嗎']],
          ['I have never eaten durian.', '我沒吃過榴槤。', 'Wǒ méi chī guo liúlián.', ['我從來沒吃過榴槤', '我沒有吃過榴槤']],
          ['She has studied Japanese.', '她學過日文。', 'Tā xué guo Rìwén.', ['她學過日語']]
        ]
      },
      {
        id: 'zai', frame: '(正)在＋V(呢)', gloss: 'is doing right now',
        note: '正在 / 在 before the verb: the action is in progress. 呢 at the end sounds natural in speech.',
        re: '在',
        ex: [
          ['我正在吃飯呢。', 'Wǒ zhèngzài chīfàn ne.', "I'm eating right now."],
          ['他在打電話。', 'Tā zài dǎ diànhuà.', "He's on the phone."]
        ],
        drills: [
          ["I'm doing my homework.", '我正在寫作業。', 'Wǒ zhèngzài xiě zuòyè.', ['我在寫作業', '我正在做功課', '我在做功課']],
          ['What are you doing?', '你在做什麼？', 'Nǐ zài zuò shénme?', ['你正在做什麼', '你在幹嘛']],
          ["It's raining outside.", '外面正在下雨。', 'Wàimiàn zhèngzài xiàyǔ.', ['外面在下雨', '正在下雨', '在下雨']],
          ['My roommate is sleeping.', '我的室友正在睡覺。', 'Wǒ de shìyǒu zhèngzài shuìjiào.', ['我室友在睡覺', '我的室友在睡覺', '我室友正在睡覺']]
        ]
      },
      {
        id: 'bi', frame: 'A 比 B＋adj', gloss: 'A is more … than B',
        note: 'No 很 before the adjective. Add 多了 / 一點 after it for "much" / "a bit".',
        re: '比',
        ex: [
          ['今天比昨天熱。', 'Jīntiān bǐ zuótiān rè.', 'Today is hotter than yesterday.'],
          ['捷運比公車快多了。', 'Jiéyùn bǐ gōngchē kuài duō le.', 'The MRT is much faster than the bus.']
        ],
        drills: [
          ['My older brother is taller than me.', '我哥哥比我高。', 'Wǒ gēge bǐ wǒ gāo.', ['我哥比我高']],
          ['This one is cheaper than that one.', '這個比那個便宜。', 'Zhège bǐ nàge piányi.', []],
          ['Chinese is harder than English.', '中文比英文難。', 'Zhōngwén bǐ Yīngwén nán.', []],
          ['Hualien is quieter than Taipei.', '花蓮比台北安靜。', 'Huālián bǐ Táiběi ānjìng.', []]
        ]
      },
      {
        id: 'you-you', frame: '又…又…', gloss: 'both … and … (two qualities)',
        note: 'Two adjectives (or verbs) of the same "direction": both good or both bad.',
        re: '又.+又',
        ex: [
          ['這家店又便宜又好吃。', 'Zhè jiā diàn yòu piányi yòu hǎochī.', 'This place is cheap and tasty.'],
          ['她又聰明又認真。', 'Tā yòu cōngming yòu rènzhēn.', 'She is smart and hardworking.']
        ],
        drills: [
          ["I'm tired and hungry.", '我又累又餓。', 'Wǒ yòu lèi yòu è.', []],
          ['This room is big and bright.', '這個房間又大又亮。', 'Zhège fángjiān yòu dà yòu liàng.', []],
          ['The weather is hot and humid.', '天氣又熱又濕。', 'Tiānqì yòu rè yòu shī.', ['天氣又熱又悶']],
          ['That phone is expensive and heavy.', '那支手機又貴又重。', 'Nà zhī shǒujī yòu guì yòu zhòng.', ['那個手機又貴又重']]
        ]
      },
      {
        id: 'yi-jiu', frame: '一…就…', gloss: 'as soon as … (then) …',
        note: '一 before the first verb, 就 before the second: the second follows immediately or every time.',
        re: '一.*就',
        ex: [
          ['我一到家就睡覺了。', 'Wǒ yī dào jiā jiù shuìjiào le.', 'I went to sleep as soon as I got home.'],
          ['他一喝咖啡就睡不著。', 'Tā yī hē kāfēi jiù shuì bu zháo.', "Whenever he drinks coffee he can't sleep."]
        ],
        drills: [
          ['As soon as class ends, I go eat.', '我一下課就去吃飯。', 'Wǒ yī xiàkè jiù qù chīfàn.', []],
          ['As soon as I see her, I feel happy.', '我一看到她就很開心。', 'Wǒ yī kàndào tā jiù hěn kāixīn.', ['我一看到她就開心']],
          ['Call me as soon as you arrive.', '你一到就打電話給我。', 'Nǐ yī dào jiù dǎ diànhuà gěi wǒ.', ['你一到就給我打電話']],
          ['He understands as soon as he hears it.', '他一聽就懂。', 'Tā yī tīng jiù dǒng.', ['他一聽就懂了']]
        ]
      }
    ]
  },
  {
    id: 'L2', code: 'LINKING IDEAS', title: 'CONNECTING TWO CLAUSES', band: 'A2+', limit: 9,
    summary: 'Cause, contrast, condition, "not only", sequence, and change over time.',
    patterns: [
      {
        id: 'yinwei', frame: '因為…所以…', gloss: 'because …, so …',
        note: 'Chinese usually keeps both halves; the reason comes first.',
        re: '因為.*所以',
        ex: [
          ['因為下雨，所以我們不去了。', 'Yīnwèi xiàyǔ, suǒyǐ wǒmen bù qù le.', "Because it's raining, we're not going."],
          ['因為我明天有考試，所以今天要念書。', 'Yīnwèi wǒ míngtiān yǒu kǎoshì, suǒyǐ jīntiān yào niànshū.', 'I have an exam tomorrow, so I need to study today.']
        ],
        drills: [
          ["Because I was sick, I didn't go to class.", '因為我生病了，所以沒去上課。', 'Yīnwèi wǒ shēngbìng le, suǒyǐ méi qù shàngkè.', ['因為我生病，所以我沒去上課', '因為我生病了，所以我沒去上課']],
          ["Because it was too expensive, I didn't buy it.", '因為太貴了，所以我沒買。', 'Yīnwèi tài guì le, suǒyǐ wǒ méi mǎi.', ['因為很貴，所以我沒買', '因為太貴，所以我沒買']],
          ['Because I like Taiwan, I study Chinese.', '因為我喜歡台灣，所以我學中文。', 'Yīnwèi wǒ xǐhuan Táiwān, suǒyǐ wǒ xué Zhōngwén.', ['因為我喜歡台灣，所以學中文']],
          ['Because the MRT is fast, I take the MRT.', '因為捷運很快，所以我坐捷運。', 'Yīnwèi jiéyùn hěn kuài, suǒyǐ wǒ zuò jiéyùn.', []]
        ]
      },
      {
        id: 'suiran', frame: '雖然…但是／可是…', gloss: 'although …, (but) …',
        note: 'Unlike English, keep the "but" (但是 / 可是). 還是 in the second half means "still".',
        re: '雖然.*(但是|可是|但)',
        ex: [
          ['雖然中文很難，但是很有意思。', 'Suīrán Zhōngwén hěn nán, dànshì hěn yǒu yìsi.', 'Chinese is hard, but it is interesting.'],
          ['雖然他很忙，可是每天都運動。', 'Suīrán tā hěn máng, kěshì měitiān dōu yùndòng.', 'Although he is busy, he exercises every day.']
        ],
        drills: [
          ["Although it's cheap, it doesn't taste good.", '雖然很便宜，但是不好吃。', 'Suīrán hěn piányi, dànshì bù hǎochī.', ['雖然很便宜，可是不好吃']],
          ["Although I'm tired, I still want to go.", '雖然我很累，但是我還是想去。', 'Suīrán wǒ hěn lèi, dànshì wǒ háishi xiǎng qù.', ['雖然很累，但是我還是想去', '雖然我很累，可是我還是想去']],
          ["Although it's raining, we're still going out.", '雖然下雨，但是我們還是要出去。', 'Suīrán xiàyǔ, dànshì wǒmen háishi yào chūqù.', ['雖然在下雨，但是我們還是要出去', '雖然下雨，可是我們還是要出去']],
          ["Although he's young, he's very capable.", '雖然他很年輕，但是很有能力。', 'Suīrán tā hěn niánqīng, dànshì hěn yǒu nénglì.', ['雖然他很年輕，可是很有能力']]
        ]
      },
      {
        id: 'ruguo', frame: '如果…就…', gloss: 'if …, then …',
        note: '就 goes after the subject of the second half, before the verb.',
        re: '如果.*就',
        ex: [
          ['如果明天下雨，我們就不去了。', 'Rúguǒ míngtiān xiàyǔ, wǒmen jiù bù qù le.', "If it rains tomorrow, we won't go."],
          ['如果你有問題，就問我。', 'Rúguǒ nǐ yǒu wèntí, jiù wèn wǒ.', 'If you have a question, ask me.']
        ],
        drills: [
          ["If you're hungry, let's go eat.", '如果你餓了，我們就去吃飯。', 'Rúguǒ nǐ è le, wǒmen jiù qù chīfàn.', []],
          ["If I have time, I'll go.", '如果我有時間，我就去。', 'Rúguǒ wǒ yǒu shíjiān, wǒ jiù qù.', ['如果有時間，我就去']],
          ["If it's too expensive, don't buy it.", '如果太貴，就不要買。', 'Rúguǒ tài guì, jiù bù yào mǎi.', ['如果太貴了，就不要買']],
          ["If you don't understand, ask the teacher.", '如果你不懂，就問老師。', 'Rúguǒ nǐ bù dǒng, jiù wèn lǎoshī.', ['如果不懂，就問老師']]
        ]
      },
      {
        id: 'budan', frame: '不但…而且…', gloss: 'not only …, but also …',
        note: 'The second half can also use 也 or 還 instead of (or together with) 而且.',
        re: '不但.*(而且|也|還)',
        ex: [
          ['他不但會說中文，而且會說日文。', 'Tā bùdàn huì shuō Zhōngwén, érqiě huì shuō Rìwén.', 'He speaks not only Chinese but also Japanese.'],
          ['這裡不但便宜，而且很方便。', 'Zhèlǐ bùdàn piányi, érqiě hěn fāngbiàn.', 'This place is not only cheap but also convenient.']
        ],
        drills: [
          ["She's not only smart but also kind.", '她不但很聰明，而且很善良。', 'Tā bùdàn hěn cōngming, érqiě hěn shànliáng.', ['她不但聰明，而且善良']],
          ['This app is not only free but also easy to use.', '這個App不但免費，而且很好用。', 'Zhège App bùdàn miǎnfèi, érqiě hěn hǎoyòng.', ['這個應用程式不但免費，而且很好用']],
          ['I not only study, I also work.', '我不但念書，而且還工作。', 'Wǒ bùdàn niànshū, érqiě hái gōngzuò.', ['我不但讀書，而且也工作', '我不但要念書，還要工作']],
          ['The food there is not only tasty but also cheap.', '那裡的東西不但好吃，而且很便宜。', 'Nàlǐ de dōngxi bùdàn hǎochī, érqiě hěn piányi.', ['那裡的菜不但好吃，而且很便宜']]
        ]
      },
      {
        id: 'xian-zai', frame: '先…再…', gloss: 'first …, then …',
        note: '再 here means "then (afterwards)". 然後 also works for the second step.',
        re: '先.*(再|然後)',
        ex: [
          ['我們先吃飯，再去看電影。', 'Wǒmen xiān chīfàn, zài qù kàn diànyǐng.', "Let's eat first, then go see a movie."],
          ['你先洗手，再吃東西。', 'Nǐ xiān xǐshǒu, zài chī dōngxi.', 'Wash your hands first, then eat.']
        ],
        drills: [
          ['First do your homework, then play games.', '先寫作業，再玩遊戲。', 'Xiān xiě zuòyè, zài wán yóuxì.', ['你先寫作業，再玩遊戲', '先做功課，再玩遊戲']],
          ["I'll go home first, then go to the gym.", '我先回家，再去健身房。', 'Wǒ xiān huí jiā, zài qù jiànshēnfáng.', ['我先回家，然後去健身房']],
          ['Think first, then speak.', '先想，再說。', 'Xiān xiǎng, zài shuō.', ['先想一想，再說']],
          ["Let's buy tickets first, then eat.", '我們先買票，再吃東西。', 'Wǒmen xiān mǎi piào, zài chī dōngxi.', ['我們先買票，再去吃飯', '我們先買票，然後吃東西']]
        ]
      },
      {
        id: 'yuelaiyue', frame: '越來越＋adj', gloss: 'more and more …',
        note: 'Describes a change over time; 了 at the end marks the new situation.',
        re: '越來越',
        ex: [
          ['天氣越來越冷了。', 'Tiānqì yuè lái yuè lěng le.', 'The weather is getting colder and colder.'],
          ['你的中文越來越好了！', 'Nǐ de Zhōngwén yuè lái yuè hǎo le!', 'Your Chinese keeps getting better!']
        ],
        drills: [
          ['Things are getting more and more expensive.', '東西越來越貴了。', 'Dōngxi yuè lái yuè guì le.', ['東西越來越貴']],
          ["I'm getting busier and busier.", '我越來越忙了。', 'Wǒ yuè lái yuè máng le.', ['我越來越忙']],
          ['Taipei has more and more people.', '台北的人越來越多了。', 'Táiběi de rén yuè lái yuè duō le.', ['台北的人越來越多']],
          ['This class is getting more and more interesting.', '這門課越來越有意思了。', 'Zhè mén kè yuè lái yuè yǒu yìsi le.', ['這門課越來越有趣了', '這堂課越來越有意思了']]
        ]
      }
    ]
  },
  {
    id: 'L3', code: 'SHAPING MEANING', title: 'B1 STRUCTURES', band: 'B1', limit: 8,
    summary: '把 and 被, "besides", "even", "as long as", and describing how well something is done.',
    patterns: [
      {
        id: 'ba', frame: '把＋object＋V＋result', gloss: 'do something to an object (and change it)',
        note: 'Moves the object before the verb. The verb needs something after it: 完, 掉, 好, a place (在…), etc.',
        re: '把',
        ex: [
          ['我把作業寫完了。', 'Wǒ bǎ zuòyè xiě wán le.', 'I finished my homework.'],
          ['請把門關上。', 'Qǐng bǎ mén guān shàng.', 'Please close the door.']
        ],
        drills: [
          ['I lost my keys.', '我把鑰匙弄丟了。', 'Wǒ bǎ yàoshi nòng diū le.', ['我把鑰匙搞丟了']],
          ['Please put the book on the table.', '請把書放在桌子上。', 'Qǐng bǎ shū fàng zài zhuōzi shàng.', ['請你把書放在桌上', '請把書放在桌上']],
          ['He ate all the cake.', '他把蛋糕吃完了。', 'Tā bǎ dàngāo chī wán le.', ['他把蛋糕都吃完了', '他把蛋糕吃光了']],
          ['Please turn off the light.', '請把燈關掉。', 'Qǐng bǎ dēng guān diào.', ['請把燈關了', '請你把燈關掉']]
        ]
      },
      {
        id: 'bei', frame: '被 (＋doer)＋V', gloss: 'passive: something happened to the subject',
        note: 'Mostly for unwanted events. The doer after 被 is optional.',
        re: '被',
        ex: [
          ['我的手機被偷了。', 'Wǒ de shǒujī bèi tōu le.', 'My phone was stolen.'],
          ['蛋糕被弟弟吃掉了。', 'Dàngāo bèi dìdi chī diào le.', 'The cake got eaten by my little brother.']
        ],
        drills: [
          ['My bike was stolen.', '我的腳踏車被偷了。', 'Wǒ de jiǎotàchē bèi tōu le.', ['我的腳踏車被人偷了']],
          ['I got scolded by the teacher.', '我被老師罵了。', 'Wǒ bèi lǎoshī mà le.', []],
          ['The window was broken by the wind.', '窗戶被風吹壞了。', 'Chuānghu bèi fēng chuī huài le.', ['窗戶被風吹破了']],
          ['My code was deleted.', '我的程式碼被刪掉了。', 'Wǒ de chéngshìmǎ bèi shān diào le.', ['我的程式被刪掉了', '我的程式碼被刪了']]
        ]
      },
      {
        id: 'chule', frame: '除了…以外，…也／還…', gloss: 'besides …, also …',
        note: 'With 也 / 還: "in addition". With 都: "except" (除了我以外，大家都去了).',
        re: '除了.*(也|還|都)',
        ex: [
          ['除了中文以外，我也會說法文。', 'Chúle Zhōngwén yǐwài, wǒ yě huì shuō Fǎwén.', 'Besides Chinese, I also speak French.'],
          ['除了上課以外，我還要打工。', 'Chúle shàngkè yǐwài, wǒ hái yào dǎgōng.', 'Besides classes, I also have a part-time job.']
        ],
        drills: [
          ['Besides coffee, I also drink tea.', '除了咖啡以外，我也喝茶。', 'Chúle kāfēi yǐwài, wǒ yě hē chá.', ['除了咖啡，我也喝茶']],
          ['Everyone went except me.', '除了我以外，大家都去了。', 'Chúle wǒ yǐwài, dàjiā dōu qù le.', ['除了我，大家都去了']],
          ['Besides studying, I also exercise every day.', '除了念書以外，我每天也運動。', 'Chúle niànshū yǐwài, wǒ měitiān yě yùndòng.', ['除了讀書以外，我每天還運動', '除了念書以外，我每天還運動']],
          ['Besides Python, I also know Java.', '除了Python以外，我也會Java。', 'Chúle Python yǐwài, wǒ yě huì Java.', ['除了Python，我也會Java']]
        ]
      },
      {
        id: 'lian', frame: '連…都／也…', gloss: 'even …',
        note: 'Puts the surprising item between 連 and 都 / 也. Very common with negatives.',
        re: '連.*(都|也)',
        ex: [
          ['他連早餐都沒吃。', 'Tā lián zǎocān dōu méi chī.', "He didn't even eat breakfast."],
          ['這個問題連老師也不會。', 'Zhège wèntí lián lǎoshī yě bù huì.', "Even the teacher can't solve this problem."]
        ],
        drills: [
          ["I don't even have time to eat.", '我連吃飯的時間都沒有。', 'Wǒ lián chīfàn de shíjiān dōu méiyǒu.', ['我連吃飯的時間也沒有']],
          ['Even a child knows this.', '這個連小孩都知道。', 'Zhège lián xiǎohái dōu zhīdào.', ['連小孩都知道', '連小孩子都知道這個']],
          ["He didn't even say thank you.", '他連謝謝都沒說。', 'Tā lián xièxie dōu méi shuō.', ['他連謝謝也沒說']],
          ["I can't even read his name.", '我連他的名字都不會念。', 'Wǒ lián tā de míngzi dōu bù huì niàn.', ['我連他的名字都看不懂', '我連他的名字也不會念']]
        ]
      },
      {
        id: 'zhiyao', frame: '只要…就…', gloss: 'as long as …, then …',
        note: 'One sufficient condition. Compare 只有…才… ("only if").',
        re: '只要.*就',
        ex: [
          ['只要多練習，就會進步。', 'Zhǐyào duō liànxí, jiù huì jìnbù.', "As long as you practice more, you'll improve."],
          ['只要你願意，就可以來。', 'Zhǐyào nǐ yuànyì, jiù kěyǐ lái.', 'As long as you want to, you can come.']
        ],
        drills: [
          ["As long as you work hard, you'll succeed.", '只要你努力，就會成功。', 'Zhǐyào nǐ nǔlì, jiù huì chénggōng.', ['只要努力，就會成功']],
          ["As long as it doesn't rain, we'll go.", '只要不下雨，我們就去。', 'Zhǐyào bù xiàyǔ, wǒmen jiù qù.', []],
          ["As long as I have coffee, I'm happy.", '只要有咖啡，我就很開心。', 'Zhǐyào yǒu kāfēi, wǒ jiù hěn kāixīn.', ['只要有咖啡，我就開心']],
          ['As long as the code runs, there is no problem.', '只要程式能跑，就沒問題。', 'Zhǐyào chéngshì néng pǎo, jiù méi wèntí.', ['只要程式可以跑，就沒問題', '只要程式能跑，就沒有問題']]
        ]
      },
      {
        id: 'de', frame: 'V＋得＋degree', gloss: 'how well / how much an action is done',
        note: 'With an object, repeat the verb (寫字寫得…) or move the object first (字寫得…).',
        re: '得',
        ex: [
          ['他說得很快。', 'Tā shuō de hěn kuài.', 'He speaks fast.'],
          ['你中文說得很好！', 'Nǐ Zhōngwén shuō de hěn hǎo!', 'You speak Chinese very well!']
        ],
        drills: [
          ['She sings very well.', '她唱得很好。', 'Tā chàng de hěn hǎo.', ['她唱歌唱得很好']],
          ['I slept very well.', '我睡得很好。', 'Wǒ shuì de hěn hǎo.', []],
          ['He runs very fast.', '他跑得很快。', 'Tā pǎo de hěn kuài.', []],
          ['You write characters beautifully.', '你寫字寫得很漂亮。', 'Nǐ xiě zì xiě de hěn piàoliang.', ['你的字寫得很漂亮', '你字寫得很漂亮']]
        ]
      }
    ]
  },
  {
    id: 'L4', code: 'TALKING ABOUT WORK', title: 'B1+ // INTERVIEWS & PROJECTS', band: 'B1+', limit: 7,
    summary: 'Interests, responsibilities, doing two things at once, purpose, ranges, and "no matter what".',
    patterns: [
      {
        id: 'xingqu', frame: '對…有興趣', gloss: 'be interested in …',
        note: 'The topic goes between 對 and 有興趣. 很 / 非常 go before 有. Formal: 對…感興趣.',
        re: '對.*(有興趣|感興趣|沒興趣)',
        ex: [
          ['我對電腦視覺很有興趣。', 'Wǒ duì diànnǎo shìjué hěn yǒu xìngqù.', "I'm very interested in computer vision."],
          ['你對什麼有興趣？', 'Nǐ duì shénme yǒu xìngqù?', 'What are you interested in?']
        ],
        drills: [
          ["I'm interested in AI.", '我對人工智慧有興趣。', 'Wǒ duì réngōng zhìhuì yǒu xìngqù.', ['我對人工智慧很有興趣', '我對AI有興趣', '我對AI很有興趣']],
          ["She's very interested in music.", '她對音樂很有興趣。', 'Tā duì yīnyuè hěn yǒu xìngqù.', ['她對音樂非常有興趣']],
          ["I'm not interested in sports.", '我對運動沒有興趣。', 'Wǒ duì yùndòng méiyǒu xìngqù.', ['我對運動沒興趣', '我對運動不感興趣']],
          ['Why are you interested in this job?', '你為什麼對這份工作有興趣？', 'Nǐ wèishénme duì zhè fèn gōngzuò yǒu xìngqù?', ['你為什麼對這個工作有興趣']]
        ]
      },
      {
        id: 'fuze', frame: '負責…', gloss: 'be responsible for … / in charge of …',
        note: 'Your standard line for describing your part in a project.',
        re: '負責',
        ex: [
          ['我負責寫後端的程式。', 'Wǒ fùzé xiě hòuduān de chéngshì.', "I'm responsible for writing the back-end code."],
          ['這個專案是誰負責的？', "Zhège zhuān'àn shì shéi fùzé de?", 'Who is in charge of this project?']
        ],
        drills: [
          ["I'm responsible for testing.", '我負責測試。', 'Wǒ fùzé cèshì.', []],
          ['Who is responsible for this?', '這是誰負責的？', 'Zhè shì shéi fùzé de?', ['誰負責這個', '誰負責這件事']],
          ['In this project I was responsible for the data.', '在這個專案裡，我負責資料。', "Zài zhège zhuān'àn lǐ, wǒ fùzé zīliào.", ['在這個專案中，我負責資料的部分', '在這個專案裡，我負責資料的部分']],
          ['She is responsible for the design.', '她負責設計。', 'Tā fùzé shèjì.', []]
        ]
      },
      {
        id: 'yibian', frame: '一邊…一邊…', gloss: 'do … while doing …',
        note: 'Two actions by the same person at the same time. In fast speech: 邊…邊….',
        re: '(一)?邊.*邊',
        ex: [
          ['我常常一邊聽音樂一邊寫程式。', 'Wǒ chángcháng yībiān tīng yīnyuè yībiān xiě chéngshì.', 'I often code while listening to music.'],
          ['他一邊吃飯一邊看手機。', 'Tā yībiān chīfàn yībiān kàn shǒujī.', 'He looks at his phone while eating.']
        ],
        drills: [
          ['I study while working.', '我一邊工作一邊念書。', 'Wǒ yībiān gōngzuò yībiān niànshū.', ['我一邊工作一邊讀書']],
          ["Don't look at your phone while walking.", '不要一邊走路一邊看手機。', 'Bù yào yībiān zǒulù yībiān kàn shǒujī.', ['別一邊走路一邊看手機']],
          ['She sings while cooking.', '她一邊做飯一邊唱歌。', 'Tā yībiān zuòfàn yībiān chànggē.', ['她一邊煮飯一邊唱歌']],
          ['We chatted while drinking coffee.', '我們一邊喝咖啡一邊聊天。', 'Wǒmen yībiān hē kāfēi yībiān liáotiān.', []]
        ]
      },
      {
        id: 'weile', frame: '為了…', gloss: 'in order to … / for the sake of …',
        note: 'The purpose usually comes first, then a comma and what you do.',
        re: '為了',
        ex: [
          ['為了找實習，我每天練習寫程式。', 'Wèile zhǎo shíxí, wǒ měitiān liànxí xiě chéngshì.', 'To find an internship, I practice coding every day.'],
          ['他為了健康，每天早上跑步。', 'Tā wèile jiànkāng, měitiān zǎoshang pǎobù.', 'He runs every morning for his health.']
        ],
        drills: [
          ['I came to Taiwan in order to study.', '我為了念書來台灣。', 'Wǒ wèile niànshū lái Táiwān.', ['為了念書，我來台灣', '我是為了讀書來台灣的', '我為了讀書來台灣']],
          ['To save money, I cook at home.', '為了省錢，我在家煮飯。', 'Wèile shěng qián, wǒ zài jiā zhǔfàn.', ['為了省錢，我自己煮飯']],
          ['To practice Chinese, I chat with Taiwanese friends.', '為了練習中文，我跟台灣朋友聊天。', 'Wèile liànxí Zhōngwén, wǒ gēn Táiwān péngyou liáotiān.', ['為了練習中文，我常跟台灣朋友聊天']],
          ['I worked overtime to finish this project.', '為了做完這個專案，我加班了。', "Wèile zuò wán zhège zhuān'àn, wǒ jiābān le.", ['為了完成這個專案，我加班了']]
        ]
      },
      {
        id: 'cong-dao', frame: '從…到…', gloss: 'from … to …',
        note: 'Works for places, times and ranges. 從頭到尾 = from start to finish.',
        re: '從.*到',
        ex: [
          ['從台北到花蓮要多久？', 'Cóng Táiběi dào Huālián yào duōjiǔ?', 'How long does it take from Taipei to Hualien?'],
          ['我從早上工作到晚上。', 'Wǒ cóng zǎoshang gōngzuò dào wǎnshang.', 'I work from morning to night.']
        ],
        drills: [
          ['From Monday to Friday I have class.', '從星期一到星期五我都有課。', 'Cóng xīngqīyī dào xīngqīwǔ wǒ dōu yǒu kè.', ['我從星期一到星期五都有課', '從禮拜一到禮拜五我都有課']],
          ['How do I get from school to the station?', '從學校到車站怎麼走？', 'Cóng xuéxiào dào chēzhàn zěnme zǒu?', []],
          ['From start to finish, I did it myself.', '從頭到尾都是我自己做的。', 'Cóng tóu dào wěi dōu shì wǒ zìjǐ zuò de.', ['從開始到結束都是我自己做的']],
          ['From here to there is very far.', '從這裡到那裡很遠。', 'Cóng zhèlǐ dào nàlǐ hěn yuǎn.', []]
        ]
      },
      {
        id: 'buguan', frame: '不管…都…', gloss: 'no matter …, still / always …',
        note: 'The first half holds a question word (多, 什麼, 哪裡, 怎麼樣) or an A-not-A choice.',
        re: '不管.*都',
        ex: [
          ['不管多忙，我都會運動。', 'Bùguǎn duō máng, wǒ dōu huì yùndòng.', 'No matter how busy I am, I exercise.'],
          ['不管你去不去，我都要去。', 'Bùguǎn nǐ qù bù qù, wǒ dōu yào qù.', "Whether or not you go, I'm going."]
        ],
        drills: [
          ['No matter how tired I am, I practice every day.', '不管多累，我每天都練習。', 'Bùguǎn duō lèi, wǒ měitiān dōu liànxí.', ['不管我多累，我每天都會練習', '不管多累，我每天都會練習']],
          ["No matter what you say, I won't change my mind.", '不管你說什麼，我都不會改變主意。', 'Bùguǎn nǐ shuō shénme, wǒ dōu bù huì gǎibiàn zhǔyì.', []],
          ['No matter where you go, call me.', '不管你去哪裡，都要打電話給我。', 'Bùguǎn nǐ qù nǎlǐ, dōu yào dǎ diànhuà gěi wǒ.', ['不管你去哪裡，都打電話給我']],
          ['No matter the result, I learned a lot.', '不管結果怎麼樣，我都學到很多。', 'Bùguǎn jiéguǒ zěnmeyàng, wǒ dōu xué dào hěn duō.', ['不管結果如何，我都學到了很多', '不管結果怎麼樣，我都學到了很多']]
        ]
      }
    ]
  }
];
