/* SPEAKPACE // CONTENT, PART 3 (loaded after content-more.js)
 * Two more levels: ASKING & SUGGESTING (A2) and TELLING A STORY (A2+), then renumbers L1…L8 by difficulty.
 */
(function () {
  const ASK = {
    id: 'ASK', code: 'ASKING & SUGGESTING', title: 'GETTING THINGS DONE', band: 'A2', limit: 10,
    summary: 'Soft requests, asking permission, "let\'s", "a bit", "too …!", and "no need".',
    patterns: [
      {
        id: 'yixia', frame: 'V＋一下', gloss: 'do … for a moment / quickly',
        note: 'Softens a request or makes an action short and casual. Extremely common.',
        re: '一下',
        ex: [
          ['請等一下。', 'Qǐng děng yīxià.', 'Please wait a moment.'],
          ['我看一下。', 'Wǒ kàn yīxià.', 'Let me take a look.']
        ],
        drills: [
          ['Let me briefly introduce myself.', '我介紹一下自己。', 'Wǒ jièshào yīxià zìjǐ.', ['我先介紹一下我自己', '我自我介紹一下']],
          ['Can you help me for a moment?', '你可以幫我一下嗎？', 'Nǐ kěyǐ bāng wǒ yīxià ma?', ['你能幫我一下嗎', '可以幫我一下嗎']],
          ['Let me think for a moment.', '我想一下。', 'Wǒ xiǎng yīxià.', ['讓我想一下']],
          ['Please try this one.', '請試一下這個。', 'Qǐng shì yīxià zhège.', ['你試一下這個']],
          ['Take a short rest.', '休息一下吧。', 'Xiūxi yīxià ba.', ['你休息一下']],
          ['Let me check.', '我查一下。', 'Wǒ chá yīxià.', ['我確認一下']],
          ['Please explain this a bit.', '請你解釋一下這個。', 'Qǐng nǐ jiěshì yīxià zhège.', ['請解釋一下這個']],
          ['Could you say it once more?', '你可以再說一下嗎？', 'Nǐ kěyǐ zài shuō yīxià ma?', ['請再說一下']]
        ]
      },
      {
        id: 'keyi-ma', frame: '可以…嗎？／可不可以…', gloss: 'can I … ? / could you … ?',
        note: 'Asks permission or makes a polite request. 可不可以 is the yes-no form, with no 嗎.',
        re: '(可以.*嗎|可不可以)',
        ex: [
          ['我可以坐這裡嗎？', 'Wǒ kěyǐ zuò zhèlǐ ma?', 'Can I sit here?'],
          ['你可不可以說慢一點？', 'Nǐ kě bù kěyǐ shuō màn yīdiǎn?', 'Could you speak a bit slower?']
        ],
        drills: [
          ['Can I use the bathroom?', '我可以用洗手間嗎？', 'Wǒ kěyǐ yòng xǐshǒujiān ma?', ['我可不可以用洗手間', '可以借用洗手間嗎']],
          ['Can I pay by card?', '可以刷卡嗎？', 'Kěyǐ shuākǎ ma?', ['可不可以刷卡', '我可以刷卡嗎']],
          ['Could you speak a little slower?', '你可以說慢一點嗎？', 'Nǐ kěyǐ shuō màn yīdiǎn ma?', ['你可不可以說慢一點']],
          ['Can I ask you a question?', '我可以問你一個問題嗎？', 'Wǒ kěyǐ wèn nǐ yī ge wèntí ma?', ['我可不可以問你一個問題', '可以問你一個問題嗎']],
          ['Can I take photos here?', '這裡可以拍照嗎？', 'Zhèlǐ kěyǐ pāizhào ma?', ['這裡可不可以拍照', '我可以在這裡拍照嗎']],
          ['Could you send me the file?', '你可不可以把檔案傳給我？', "Nǐ kě bù kěyǐ bǎ dàng'àn chuán gěi wǒ?", ['你可以把檔案傳給我嗎']],
          ['Can I hand it in next week?', '我可以下個星期交嗎？', 'Wǒ kěyǐ xià ge xīngqī jiāo ma?', ['我可不可以下禮拜交']],
          ['Can we change the time?', '我們可以改時間嗎？', 'Wǒmen kěyǐ gǎi shíjiān ma?', ['可不可以改時間', '可以換時間嗎']]
        ]
      },
      {
        id: 'ba-suggest', frame: '…吧', gloss: "let's … / … right? (suggestion or guess)",
        note: 'At the end of a sentence: a suggestion (我們走吧) or a guess you want confirmed (你是學生吧?).',
        re: '吧',
        ex: [
          ['我們走吧。', 'Wǒmen zǒu ba.', "Let's go."],
          ['你是學生吧？', 'Nǐ shì xuéshēng ba?', "You're a student, right?"]
        ],
        drills: [
          ["Let's eat.", '我們吃飯吧。', 'Wǒmen chīfàn ba.', ['吃飯吧', '我們去吃飯吧']],
          ["Let's take the MRT.", '我們坐捷運吧。', 'Wǒmen zuò jiéyùn ba.', ['坐捷運吧']],
          ["You're tired, right?", '你累了吧？', 'Nǐ lèi le ba?', ['你很累吧']],
          ["Let's start.", '我們開始吧。', 'Wǒmen kāishǐ ba.', ['開始吧']],
          ['Go to bed early.', '早點睡吧。', 'Zǎo diǎn shuì ba.', ['你早點睡吧']],
          ["That should be enough, right?", '應該夠了吧。', 'Yīnggāi gòu le ba.', ['夠了吧']],
          ["Let's meet tomorrow.", '我們明天見面吧。', 'Wǒmen míngtiān jiànmiàn ba.', ['明天見吧', '我們明天見吧']],
          ["It won't rain today, right?", '今天不會下雨吧？', 'Jīntiān bù huì xiàyǔ ba?', []]
        ]
      },
      {
        id: 'youdian', frame: '有(一)點＋adj', gloss: 'a bit … (usually unwelcome)',
        note: 'Before adjectives, mostly negative ones: 有點貴, 有點累. Compare adj＋一點, used to compare or ask for more: 便宜一點.',
        re: '有一?點',
        ex: [
          ['這件衣服有點貴。', 'Zhè jiàn yīfu yǒudiǎn guì.', 'This shirt is a bit expensive.'],
          ['我今天有一點累。', 'Wǒ jīntiān yǒu yīdiǎn lèi.', "I'm a bit tired today."]
        ],
        drills: [
          ["I'm a little nervous.", '我有點緊張。', 'Wǒ yǒudiǎn jǐnzhāng.', ['我有一點緊張']],
          ['This question is a bit hard.', '這個問題有點難。', 'Zhège wèntí yǒudiǎn nán.', ['這個問題有一點難', '這題有點難']],
          ["It's a bit cold today.", '今天有點冷。', 'Jīntiān yǒudiǎn lěng.', ['今天有一點冷']],
          ["I'm a little hungry.", '我有點餓了。', 'Wǒ yǒudiǎn è le.', ['我有點餓', '我有一點餓']],
          ['The room is a bit small.', '房間有點小。', 'Fángjiān yǒudiǎn xiǎo.', ['這個房間有點小']],
          ['He seems a bit unhappy.', '他好像有點不高興。', 'Tā hǎoxiàng yǒudiǎn bù gāoxìng.', ['他有點不高興']],
          ['That place is a bit far.', '那裡有點遠。', 'Nàlǐ yǒudiǎn yuǎn.', ['那邊有點遠']],
          ["I'm a bit worried.", '我有點擔心。', 'Wǒ yǒudiǎn dānxīn.', ['我有一點擔心']]
        ]
      },
      {
        id: 'tai-le', frame: '太＋adj＋了', gloss: 'too … / so …!',
        note: 'Too much (太貴了) or an exclamation (太好了!). The negative 不太 means "not very" and takes no 了.',
        re: '太.+了',
        ex: [
          ['太貴了！', 'Tài guì le!', "It's too expensive!"],
          ['太好了！', 'Tài hǎo le!', 'Great!']
        ],
        drills: [
          ["It's too hot.", '太熱了。', 'Tài rè le.', ['天氣太熱了', '今天太熱了']],
          ['You speak too fast.', '你說得太快了。', 'Nǐ shuō de tài kuài le.', ['你說太快了']],
          ['This is so delicious!', '這個太好吃了！', 'Zhège tài hǎochī le!', ['太好吃了']],
          ['There is too much homework.', '作業太多了。', 'Zuòyè tài duō le.', ['功課太多了']],
          ["It's too late.", '太晚了。', 'Tài wǎn le.', ['已經太晚了']],
          ['Thank you so much!', '太謝謝你了！', 'Tài xièxie nǐ le!', ['真是太謝謝你了']],
          ['This bag is too heavy.', '這個包包太重了。', 'Zhège bāobao tài zhòng le.', ['這個包太重了']],
          ["That's awesome!", '太棒了！', 'Tài bàng le!', ['太酷了']]
        ]
      },
      {
        id: 'buyong', frame: '不用＋V', gloss: "no need to / don't have to",
        note: 'Says something is unnecessary. 不用謝 = you\'re welcome; 不用了 = no thanks.',
        re: '不用',
        ex: [
          ['不用謝。', 'Bùyòng xiè.', "You're welcome."],
          ['你不用來。', 'Nǐ bùyòng lái.', "You don't need to come."]
        ],
        drills: [
          ["You don't need to worry.", '你不用擔心。', 'Nǐ bùyòng dānxīn.', ['不用擔心']],
          ["No need to pay, it's free.", '不用付錢，是免費的。', 'Bùyòng fù qián, shì miǎnfèi de.', ['不用錢，免費的']],
          ["You don't need to bring anything.", '你不用帶東西。', 'Nǐ bùyòng dài dōngxi.', ['什麼都不用帶']],
          ["We don't have to hurry.", '我們不用急。', 'Wǒmen bùyòng jí.', ['不用急', '不用趕']],
          ['No need, thanks.', '不用了，謝謝。', 'Bùyòng le, xièxie.', ['不用，謝謝']],
          ["You don't need a reservation.", '不用訂位。', 'Bùyòng dìngwèi.', ['不用先訂位']],
          ["You don't have to wait for me.", '你不用等我。', 'Nǐ bùyòng děng wǒ.', ['不用等我']],
          ["I don't have to work tomorrow.", '我明天不用上班。', 'Wǒ míngtiān bùyòng shàngbān.', ['明天不用上班']]
        ]
      }
    ]
  };

  const STORY = {
    id: 'STORY', code: 'TELLING A STORY', title: 'WHAT HAPPENED', band: 'A2+', limit: 9,
    summary: 'Originally, later, suddenly, finally, in the end, and before / after.',
    patterns: [
      {
        id: 'benlai', frame: '本來…(可是)…', gloss: 'originally / at first (but then)',
        note: 'What was planned or true before things changed. Often followed by 可是 or 後來.',
        re: '本來',
        ex: [
          ['我本來想去，可是下雨了。', 'Wǒ běnlái xiǎng qù, kěshì xiàyǔ le.', 'I meant to go, but it rained.'],
          ['他本來是老師。', 'Tā běnlái shì lǎoshī.', 'He was originally a teacher.']
        ],
        drills: [
          ['I originally wanted to study medicine.', '我本來想念醫學。', 'Wǒ běnlái xiǎng niàn yīxué.', ['我本來想讀醫學']],
          ['I was going to call you, but I forgot.', '我本來要打給你，可是忘了。', 'Wǒ běnlái yào dǎ gěi nǐ, kěshì wàng le.', ['我本來要打電話給你，可是忘了']],
          ['The meeting was originally at three.', '會議本來是三點。', 'Huìyì běnlái shì sān diǎn.', ['會議本來三點開始']],
          ["I didn't like coffee at first.", '我本來不喜歡咖啡。', 'Wǒ běnlái bù xǐhuan kāfēi.', ['我本來不喜歡喝咖啡']],
          ['We planned to go to the beach, but it was too cold.', '我們本來要去海邊，可是太冷了。', 'Wǒmen běnlái yào qù hǎibiān, kěshì tài lěng le.', ['我們本來想去海邊，可是太冷了']],
          ['This shop used to be a bookstore.', '這家店本來是書店。', 'Zhè jiā diàn běnlái shì shūdiàn.', []],
          ['I was supposed to graduate this year.', '我本來今年要畢業。', 'Wǒ běnlái jīnnián yào bìyè.', ['我本來今年應該畢業']],
          ['He was coming, but he got sick.', '他本來要來，可是生病了。', 'Tā běnlái yào lái, kěshì shēngbìng le.', ['他本來會來，可是他生病了']]
        ]
      },
      {
        id: 'houlai', frame: '後來…', gloss: 'later / afterwards (in a past story)',
        note: 'Moves a past story forward. Only for the past; for the future, use 以後.',
        re: '後來',
        ex: [
          ['後來我們成了好朋友。', 'Hòulái wǒmen chéng le hǎo péngyou.', 'Later we became good friends.'],
          ['後來呢？', 'Hòulái ne?', 'And then what happened?']
        ],
        drills: [
          ['And then what happened?', '後來怎麼了？', 'Hòulái zěnme le?', ['後來呢', '後來發生什麼事']],
          ['Later he moved to Taichung.', '後來他搬到台中了。', 'Hòulái tā bān dào Táizhōng le.', ['他後來搬去台中了']],
          ['I got lost, and later someone helped me.', '我迷路了，後來有人幫我。', 'Wǒ mílù le, hòulái yǒu rén bāng wǒ.', ['我迷路了，後來一個陌生人幫了我']],
          ['Later I found out he was right.', '後來我才知道他是對的。', 'Hòulái wǒ cái zhīdào tā shì duì de.', ['後來我發現他是對的']],
          ['At first it was hard; later it got easier.', '一開始很難，後來就簡單了。', 'Yī kāishǐ hěn nán, hòulái jiù jiǎndān le.', ['剛開始很難，後來比較簡單了']],
          ['Later we went to a night market.', '後來我們去了夜市。', 'Hòulái wǒmen qù le yèshì.', ['後來我們去夜市']],
          ['Later she became an engineer.', '她後來當了工程師。', 'Tā hòulái dāng le gōngchéngshī.', ['後來她成為工程師']],
          ["Later I didn't contact him again.", '後來我就沒再跟他聯絡了。', 'Hòulái wǒ jiù méi zài gēn tā liánluò le.', ['後來我沒有再跟他聯絡']]
        ]
      },
      {
        id: 'turan', frame: '突然…', gloss: 'suddenly',
        note: 'Something unexpected happens. Goes before the verb, or at the start of the sentence.',
        re: '突然',
        ex: [
          ['突然下雨了。', 'Tūrán xiàyǔ le.', 'It suddenly started raining.'],
          ['他突然哭了。', 'Tā tūrán kū le.', 'He suddenly started crying.']
        ],
        drills: [
          ['The power suddenly went out.', '突然停電了。', 'Tūrán tíngdiàn le.', ['燈突然滅了', '燈突然關了']],
          ['I suddenly remembered.', '我突然想起來了。', 'Wǒ tūrán xiǎng qǐlái le.', ['我突然想到了']],
          ['My phone suddenly broke.', '我的手機突然壞了。', 'Wǒ de shǒujī tūrán huài le.', ['手機突然壞了']],
          ['Someone suddenly called my name.', '突然有人叫我的名字。', 'Tūrán yǒu rén jiào wǒ de míngzi.', ['突然有人叫我']],
          ['He suddenly stood up.', '他突然站起來了。', 'Tā tūrán zhàn qǐlái le.', ['他突然站了起來']],
          ['The weather suddenly got cold.', '天氣突然變冷了。', 'Tiānqì tūrán biàn lěng le.', ['突然變冷了']],
          ['Why are you suddenly asking this?', '你為什麼突然問這個？', 'Nǐ wèishénme tūrán wèn zhège?', ['你怎麼突然問這個']],
          ['The car in front suddenly stopped.', '前面的車突然停了。', 'Qiánmiàn de chē tūrán tíng le.', ['前面的車突然停下來']]
        ]
      },
      {
        id: 'zhongyu', frame: '終於…了', gloss: 'finally (after waiting or effort)',
        note: 'Relief after a long wait or effort. Usually ends with 了.',
        re: '終於',
        ex: [
          ['你終於來了！', 'Nǐ zhōngyú lái le!', "You're finally here!"],
          ['我終於考過了。', 'Wǒ zhōngyú kǎo guò le.', 'I finally passed the exam.']
        ],
        drills: [
          ["I've finally finished.", '我終於做完了。', 'Wǒ zhōngyú zuò wán le.', ['終於做完了', '我終於完成了']],
          ['The rain finally stopped.', '雨終於停了。', 'Yǔ zhōngyú tíng le.', ['終於不下雨了']],
          ['I finally found a job.', '我終於找到工作了。', 'Wǒ zhōngyú zhǎo dào gōngzuò le.', ['我終於找到工作']],
          ["It's finally the weekend.", '終於週末了。', 'Zhōngyú zhōumò le.', ['終於到週末了']],
          ['The program finally runs.', '程式終於可以跑了。', 'Chéngshì zhōngyú kěyǐ pǎo le.', ['程式終於能跑了']],
          ['I finally understand.', '我終於懂了。', 'Wǒ zhōngyú dǒng le.', ['我終於明白了']],
          ['The bus finally came.', '公車終於來了。', 'Gōngchē zhōngyú lái le.', []],
          ['He finally agreed.', '他終於答應了。', 'Tā zhōngyú dāying le.', ['他終於同意了']]
        ]
      },
      {
        id: 'jieguo', frame: '…，結果…', gloss: 'in the end / it turned out (often not as planned)',
        note: 'Introduces how things turned out, often unexpectedly. 結果 alone is also the noun "result".',
        re: '結果',
        ex: [
          ['我等了很久，結果他沒來。', 'Wǒ děng le hěn jiǔ, jiéguǒ tā méi lái.', "I waited a long time, and in the end he didn't come."],
          ['結果怎麼樣？', 'Jiéguǒ zěnmeyàng?', 'How did it turn out?']
        ],
        drills: [
          ['How did it turn out?', '結果怎麼樣？', 'Jiéguǒ zěnmeyàng?', ['結果呢', '結果如何']],
          ["I didn't bring an umbrella, and then it rained.", '我沒帶傘，結果下雨了。', 'Wǒ méi dài sǎn, jiéguǒ xiàyǔ le.', ['我沒帶雨傘，結果下雨了']],
          ['I studied all night and ended up oversleeping.', '我念了一整晚的書，結果睡過頭了。', 'Wǒ niàn le yī zhěng wǎn de shū, jiéguǒ shuì guò tóu le.', ['我念書念到很晚，結果睡過頭了']],
          ['We hurried over, and it turned out to be closed.', '我們趕過去，結果關門了。', 'Wǒmen gǎn guòqù, jiéguǒ guānmén le.', ['我們趕過去，結果店關了']],
          ['He practiced a lot, and in the end he won.', '他練習了很多，結果贏了。', 'Tā liànxí le hěn duō, jiéguǒ yíng le.', ['他練了很多，結果贏了']],
          ['I thought it was easy, but it turned out hard.', '我以為很簡單，結果很難。', 'Wǒ yǐwéi hěn jiǎndān, jiéguǒ hěn nán.', ['我以為很容易，結果很難']],
          ['The exam results are out.', '考試結果出來了。', 'Kǎoshì jiéguǒ chūlái le.', ['結果出來了']],
          ['I asked three people, and none of them knew.', '我問了三個人，結果都不知道。', 'Wǒ wèn le sān ge rén, jiéguǒ dōu bù zhīdào.', ['我問了三個人，結果沒有人知道']]
        ]
      },
      {
        id: 'yihou', frame: '…以後／…以前', gloss: 'after … / before …',
        note: 'Like 的時候, the event comes first and 以後 / 以前 close it: 下課以後 = after class. 之後 / 之前 work the same way.',
        re: '(以後|以前|之後|之前)',
        ex: [
          ['下課以後，我們去吃飯。', 'Xiàkè yǐhòu, wǒmen qù chīfàn.', "After class, let's go eat."],
          ['睡覺以前不要喝咖啡。', 'Shuìjiào yǐqián bù yào hē kāfēi.', "Don't drink coffee before bed."]
        ],
        drills: [
          ['After graduating, I want to work in Taiwan.', '畢業以後，我想在台灣工作。', 'Bìyè yǐhòu, wǒ xiǎng zài Táiwān gōngzuò.', ['畢業之後我想在台灣工作']],
          ['Wash your hands before eating.', '吃飯以前要洗手。', 'Chīfàn yǐqián yào xǐshǒu.', ['吃飯之前要洗手']],
          ['Call me after you get home.', '你回家以後打給我。', 'Nǐ huí jiā yǐhòu dǎ gěi wǒ.', ['回家以後打電話給我']],
          ['Before coming to Taiwan, I had never eaten stinky tofu.', '來台灣以前，我沒吃過臭豆腐。', 'Lái Táiwān yǐqián, wǒ méi chī guo chòudòufu.', ['來台灣之前，我沒吃過臭豆腐']],
          ['After the interview, I felt relaxed.', '面試以後，我覺得很輕鬆。', 'Miànshì yǐhòu, wǒ juéde hěn qīngsōng.', ['面試完以後，我覺得很放鬆']],
          ['Before you start, read the instructions.', '開始以前，先看說明。', 'Kāishǐ yǐqián, xiān kàn shuōmíng.', ['開始之前先看說明']],
          ["I'll reply to you after the meeting.", '開完會以後我再回覆你。', 'Kāi wán huì yǐhòu wǒ zài huífù nǐ.', ['開會以後我再回你', '開完會之後我再回你']],
          ['Three years ago, I came to Hualien.', '三年以前，我來到花蓮。', 'Sān nián yǐqián, wǒ lái dào Huālián.', ['我三年以前來花蓮']]
        ]
      }
    ]
  };

  // Difficulty order: everyday, asking, time (A2) → linking, story (A2+) → compare & opinion, shaping (B1) → work (B1+)
  const L = window.SP_LEVELS;
  const by = (code) => L.find((lv) => lv.code === code);
  const ordered = [
    by('EVERYDAY FRAMES'), ASK, by('TIME & TIMING'),
    by('LINKING IDEAS'), STORY,
    by('COMPARE & OPINION'), by('SHAPING MEANING'), by('TALKING ABOUT WORK')
  ].filter(Boolean);
  const limits = [10, 10, 10, 9, 9, 9, 8, 7];
  L.length = 0;
  ordered.forEach((lv, i) => { lv.id = 'L' + (i + 1); lv.limit = limits[i]; L.push(lv); });
})();
