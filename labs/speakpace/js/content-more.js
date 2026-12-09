/* SPEAKPACE // CONTENT, PART 2 (loaded after content.js)
 * 1. EXTRA_DRILLS: 4 more cues for every pattern in content.js (8 per pattern in total).
 * 2. NEW_LEVELS: TIME & TIMING and COMPARE & OPINION, slotted in by difficulty.
 * Then levels are renumbered L1…L6 in difficulty order. Same shapes as content.js.
 */
(function () {
  const EXTRA_DRILLS = {
    'shi-de': [
      ['Where did you buy this? (stress where)', '你是在哪裡買的？', 'Nǐ shì zài nǎlǐ mǎi de?', ['你是在哪買的', '這是在哪裡買的']],
      ['I came to Taiwan last year. (stress when)', '我是去年來台灣的。', 'Wǒ shì qùnián lái Táiwān de.', []],
      ['Who made this? (stress who)', '這是誰做的？', 'Zhè shì shéi zuò de?', []],
      ['How did you get here? (stress how)', '你是怎麼來的？', 'Nǐ shì zěnme lái de?', []]
    ],
    guo: [
      ['I have used Python before.', '我用過Python。', 'Wǒ yòng guo Python.', ['我以前用過Python']],
      ['Have you been to Japan?', '你去過日本嗎？', 'Nǐ qù guo Rìběn ma?', ['你有去過日本嗎', '你去過日本沒有']],
      ["I've heard this song before.", '我聽過這首歌。', 'Wǒ tīng guo zhè shǒu gē.', []],
      ['He has never been late.', '他從來沒遲到過。', 'Tā cónglái méi chídào guo.', ['他從來沒有遲到過']]
    ],
    zai: [
      ["I'm looking for a job.", '我正在找工作。', 'Wǒ zhèngzài zhǎo gōngzuò.', ['我在找工作']],
      ['She is cooking.', '她正在做飯。', 'Tā zhèngzài zuòfàn.', ['她在做飯', '她在煮飯', '她正在煮飯']],
      ["We're in a meeting.", '我們正在開會。', 'Wǒmen zhèngzài kāihuì.', ['我們在開會']],
      ["I'm learning Chinese.", '我正在學中文。', 'Wǒ zhèngzài xué Zhōngwén.', ['我在學中文']]
    ],
    bi: [
      ['Today is colder than yesterday.', '今天比昨天冷。', 'Jīntiān bǐ zuótiān lěng.', []],
      ['My phone is newer than yours.', '我的手機比你的新。', 'Wǒ de shǒujī bǐ nǐ de xīn.', []],
      ['He talks faster than me.', '他說話比我快。', 'Tā shuōhuà bǐ wǒ kuài.', ['他說得比我快']],
      ['Taking the train is much cheaper than flying.', '坐火車比坐飛機便宜多了。', 'Zuò huǒchē bǐ zuò fēijī piányi duō le.', ['坐火車比坐飛機便宜很多']]
    ],
    'you-you': [
      ['This bubble tea is sweet and icy.', '這杯珍珠奶茶又甜又冰。', 'Zhè bēi zhēnzhū nǎichá yòu tián yòu bīng.', ['這杯珍奶又甜又冰']],
      ['My teacher is kind and funny.', '我的老師又親切又有趣。', 'Wǒ de lǎoshī yòu qīnqiè yòu yǒuqù.', ['我的老師又親切又好笑']],
      ['This road is long and narrow.', '這條路又長又窄。', 'Zhè tiáo lù yòu cháng yòu zhǎi.', []],
      ['He is tall and handsome.', '他又高又帥。', 'Tā yòu gāo yòu shuài.', []]
    ],
    'yi-jiu': [
      ['As soon as it rains, traffic jams up.', '一下雨就塞車。', 'Yī xiàyǔ jiù sāichē.', ['一下雨就會塞車']],
      ['As soon as I get up, I drink coffee.', '我一起床就喝咖啡。', 'Wǒ yī qǐchuáng jiù hē kāfēi.', []],
      ['She picks things up instantly. (as soon as she learns, she can)', '她一學就會。', 'Tā yī xué jiù huì.', []],
      ['As soon as summer comes, it gets very hot.', '一到夏天就很熱。', 'Yī dào xiàtiān jiù hěn rè.', ['夏天一到就很熱']]
    ],
    yinwei: [
      ['Because I overslept, I was late.', '因為我睡過頭了，所以遲到了。', 'Yīnwèi wǒ shuì guò tóu le, suǒyǐ chídào le.', ['因為我睡過頭，所以遲到了', '因為我睡過頭了，所以我遲到了']],
      ['Because the weather was nice, we went to the beach.', '因為天氣很好，所以我們去海邊了。', 'Yīnwèi tiānqì hěn hǎo, suǒyǐ wǒmen qù hǎibiān le.', ['因為天氣很好，所以我們去了海邊']],
      ["Because I have an interview tomorrow, I'm nervous.", '因為明天有面試，所以我很緊張。', 'Yīnwèi míngtiān yǒu miànshì, suǒyǐ wǒ hěn jǐnzhāng.', ['因為我明天有面試，所以很緊張', '因為我明天有面試，所以我很緊張']],
      ["Because there's no time left, let's take a taxi.", '因為沒有時間了，所以我們坐計程車吧。', 'Yīnwèi méiyǒu shíjiān le, suǒyǐ wǒmen zuò jìchéngchē ba.', ['因為沒時間了，所以我們坐計程車吧']]
    ],
    suiran: [
      ['Although the job is tiring, I like it.', '雖然這份工作很累，但是我很喜歡。', 'Suīrán zhè fèn gōngzuò hěn lèi, dànshì wǒ hěn xǐhuan.', ['雖然工作很累，但是我很喜歡', '雖然這個工作很累，可是我很喜歡']],
      ["Although I studied, I still didn't pass.", '雖然我念書了，但是還是沒有通過。', 'Suīrán wǒ niànshū le, dànshì háishi méiyǒu tōngguò.', ['雖然我有念書，但是還是沒通過', '雖然我念了書，可是還是沒有通過']],
      ["Although it's far, it's worth going.", '雖然很遠，但是很值得去。', 'Suīrán hěn yuǎn, dànshì hěn zhídé qù.', ['雖然很遠，可是很值得去']],
      ["Although I understand it, I can't say it.", '雖然我聽得懂，但是說不出來。', 'Suīrán wǒ tīng de dǒng, dànshì shuō bu chūlái.', ['雖然我聽得懂，可是說不出來', '雖然我懂，但是我說不出來']]
    ],
    ruguo: [
      ['If you are free tomorrow, come to my place.', '如果你明天有空，就來我家。', 'Rúguǒ nǐ míngtiān yǒu kòng, jiù lái wǒ jiā.', ['如果你明天有空，就來我家吧', '如果你明天有時間，就來我家吧']],
      ["If it's cheap, I'll buy two.", '如果很便宜，我就買兩個。', 'Rúguǒ hěn piányi, wǒ jiù mǎi liǎng ge.', ['如果便宜，我就買兩個']],
      ["If I get the internship, I'll stay in Taiwan.", '如果我拿到實習，我就留在台灣。', 'Rúguǒ wǒ ná dào shíxí, wǒ jiù liú zài Táiwān.', ['如果我找到實習，我就留在台灣']],
      ["If you're tired, rest for a bit.", '如果你累了，就休息一下。', 'Rúguǒ nǐ lèi le, jiù xiūxi yīxià.', ['如果累了，就休息一下']]
    ],
    budan: [
      ['He can not only play basketball but also swim.', '他不但會打籃球，而且會游泳。', 'Tā bùdàn huì dǎ lánqiú, érqiě huì yóuyǒng.', ['他不但會打籃球，還會游泳']],
      ['This apartment is not only big but also cheap.', '這間公寓不但很大，而且很便宜。', 'Zhè jiān gōngyù bùdàn hěn dà, érqiě hěn piányi.', ['這間公寓不但大，而且便宜']],
      ['She not only finished, she finished early.', '她不但做完了，而且提早做完了。', 'Tā bùdàn zuò wán le, érqiě tízǎo zuò wán le.', ['她不但做完了，而且還提早做完']],
      ['Taiwanese people are not only friendly but also helpful.', '台灣人不但很友善，而且很熱心。', 'Táiwān rén bùdàn hěn yǒushàn, érqiě hěn rèxīn.', ['台灣人不但友善，而且熱心']]
    ],
    'xian-zai': [
      ['First read the question, then answer.', '先看問題，再回答。', 'Xiān kàn wèntí, zài huídá.', ['先讀問題，再回答', '先看題目，再回答']],
      ["I'll finish this first, then call you.", '我先做完這個，再打給你。', 'Wǒ xiān zuò wán zhège, zài dǎ gěi nǐ.', ['我先做完這個，再打電話給你']],
      ["Let's go to the bank first, then the post office.", '我們先去銀行，再去郵局。', 'Wǒmen xiān qù yínháng, zài qù yóujú.', ['我們先去銀行，然後去郵局']],
      ['Test it first, then upload it.', '先測試，再上傳。', 'Xiān cèshì, zài shàngchuán.', ['先測試一下，再上傳']]
    ],
    yuelaiyue: [
      ['My Chinese is getting better and better.', '我的中文越來越好了。', 'Wǒ de Zhōngwén yuè lái yuè hǎo le.', ['我的中文越來越好']],
      ["It's getting later and later.", '時間越來越晚了。', 'Shíjiān yuè lái yuè wǎn le.', ['越來越晚了']],
      ['He is getting more and more confident.', '他越來越有自信了。', 'Tā yuè lái yuè yǒu zìxìn le.', ['他越來越有自信']],
      ['This problem is getting more and more complicated.', '這個問題越來越複雜了。', 'Zhège wèntí yuè lái yuè fùzá le.', ['這個問題越來越複雜']]
    ],
    ba: [
      ['I put the money in the bank.', '我把錢存在銀行了。', 'Wǒ bǎ qián cún zài yínháng le.', ['我把錢存到銀行了']],
      ['Please translate this sentence into Chinese.', '請把這句話翻譯成中文。', 'Qǐng bǎ zhè jù huà fānyì chéng Zhōngwén.', ['請把這句話翻成中文', '請把這個句子翻成中文']],
      ['I sent you the file.', '我把檔案傳給你了。', "Wǒ bǎ dàng'àn chuán gěi nǐ le.", ['我把檔案寄給你了']],
      ["Don't forget your umbrella.", '別把雨傘忘了。', 'Bié bǎ yǔsǎn wàng le.', ['不要把雨傘忘了', '別把傘忘了']]
    ],
    bei: [
      ['I got bitten by a mosquito.', '我被蚊子咬了。', 'Wǒ bèi wénzi yǎo le.', []],
      ['The cake was eaten by my roommate.', '蛋糕被我室友吃掉了。', 'Dàngāo bèi wǒ shìyǒu chī diào le.', ['蛋糕被我的室友吃了', '蛋糕被室友吃掉了']],
      ['He was chosen as team leader.', '他被選為組長。', 'Tā bèi xuǎn wéi zǔzhǎng.', ['他被選為組長了', '他被選成組長了']],
      ['My umbrella was taken by someone.', '我的雨傘被人拿走了。', 'Wǒ de yǔsǎn bèi rén ná zǒu le.', ['我的傘被人拿走了']]
    ],
    chule: [
      ['Besides Taipei, I have also been to Tainan.', '除了台北以外，我也去過台南。', 'Chúle Táiběi yǐwài, wǒ yě qù guo Táinán.', ['除了台北，我也去過台南']],
      ['Besides rice, she also eats noodles.', '除了飯以外，她也吃麵。', 'Chúle fàn yǐwài, tā yě chī miàn.', ['除了飯，她也吃麵']],
      ['I work every day except Sunday.', '除了星期天以外，我每天都工作。', 'Chúle xīngqītiān yǐwài, wǒ měitiān dōu gōngzuò.', ['除了星期天，我每天都上班', '除了禮拜天以外，我每天都工作']],
      ['Besides speaking, I also need to practice writing.', '除了說以外，我還要練習寫。', 'Chúle shuō yǐwài, wǒ hái yào liànxí xiě.', ['除了說，我也要練習寫']]
    ],
    lian: [
      ['He was so busy he even forgot to eat.', '他忙得連飯都忘了吃。', 'Tā máng de lián fàn dōu wàng le chī.', ['他忙到連飯都忘了吃']],
      ['Even my mom likes this game.', '連我媽媽都喜歡這個遊戲。', 'Lián wǒ māma dōu xǐhuan zhège yóuxì.', ['連我媽都喜歡這個遊戲']],
      ["I don't even have one dollar.", '我連一塊錢都沒有。', 'Wǒ lián yī kuài qián dōu méiyǒu.', ['我連一塊錢也沒有']],
      ["She didn't even look at me.", '她連看都沒看我。', 'Tā lián kàn dōu méi kàn wǒ.', ['她連看都沒看我一眼']]
    ],
    zhiyao: [
      ["As long as you're happy, that's fine.", '只要你開心就好。', 'Zhǐyào nǐ kāixīn jiù hǎo.', []],
      ["As long as you have a student ID, it's free.", '只要有學生證，就免費。', 'Zhǐyào yǒu xuéshēngzhèng, jiù miǎnfèi.', ['只要你有學生證，就可以免費']],
      ['As long as you ask, he will help you.', '只要你問，他就會幫你。', 'Zhǐyào nǐ wèn, tā jiù huì bāng nǐ.', ['只要你開口，他就會幫你']],
      ['As long as I sleep enough, I can focus.', '只要睡得夠，我就能專心。', 'Zhǐyào shuì de gòu, wǒ jiù néng zhuānxīn.', ['只要睡飽，我就能專心', '只要睡得夠，我就可以專心']]
    ],
    de: [
      ['She speaks Chinese very fluently.', '她中文說得很流利。', 'Tā Zhōngwén shuō de hěn liúlì.', ['她說中文說得很流利', '她的中文說得很流利']],
      ['I got up very early today.', '我今天起得很早。', 'Wǒ jīntiān qǐ de hěn zǎo.', []],
      ['You did a great job.', '你做得很好。', 'Nǐ zuò de hěn hǎo.', ['你做得非常好']],
      ["He doesn't eat much.", '他吃得很少。', 'Tā chī de hěn shǎo.', ['他吃得不多']]
    ],
    xingqu: [
      ["I'm very interested in machine learning.", '我對機器學習很有興趣。', 'Wǒ duì jīqì xuéxí hěn yǒu xìngqù.', ['我對機器學習非常有興趣', '我對機器學習很感興趣']],
      ['Are you interested in Taiwanese history?', '你對台灣歷史有興趣嗎？', 'Nǐ duì Táiwān lìshǐ yǒu xìngqù ma?', ['你對台灣的歷史有興趣嗎']],
      ['He has always been interested in robots.', '他一直對機器人很有興趣。', 'Tā yīzhí duì jīqìrén hěn yǒu xìngqù.', ['他一直對機器人有興趣']],
      ["I've been interested in computers since I was little.", '我從小就對電腦有興趣。', 'Wǒ cóngxiǎo jiù duì diànnǎo yǒu xìngqù.', ['我從小就對電腦很有興趣']]
    ],
    fuze: [
      ['Who is in charge of this meeting?', '誰負責這個會議？', 'Shéi fùzé zhège huìyì?', ['這個會議是誰負責的']],
      ['I was responsible for training the model.', '我負責訓練模型。', 'Wǒ fùzé xùnliàn móxíng.', []],
      ['She is responsible for communicating with clients.', '她負責跟客戶溝通。', 'Tā fùzé gēn kèhù gōutōng.', ['她負責和客戶溝通']],
      ['You have to take responsibility for your own work.', '你要對自己的工作負責。', 'Nǐ yào duì zìjǐ de gōngzuò fùzé.', ['你要為自己的工作負責']]
    ],
    yibian: [
      ['He drives while talking on the phone.', '他一邊開車一邊講電話。', 'Tā yībiān kāichē yībiān jiǎng diànhuà.', ['他一邊開車一邊打電話']],
      ['I take notes while listening.', '我一邊聽一邊做筆記。', 'Wǒ yībiān tīng yībiān zuò bǐjì.', ['我一邊聽一邊寫筆記']],
      ['We chatted while walking.', '我們一邊走一邊聊。', 'Wǒmen yībiān zǒu yībiān liáo.', ['我們一邊走路一邊聊天']],
      ['She studies while listening to music.', '她一邊聽音樂一邊念書。', 'Tā yībiān tīng yīnyuè yībiān niànshū.', ['她一邊聽音樂一邊讀書']]
    ],
    weile: [
      ['To catch the train, I got up very early.', '為了趕火車，我很早起床。', 'Wèile gǎn huǒchē, wǒ hěn zǎo qǐchuáng.', ['為了趕火車，我很早就起床了']],
      ['To pass the exam, he studied every day.', '為了通過考試，他每天念書。', 'Wèile tōngguò kǎoshì, tā měitiān niànshū.', ['為了通過考試，他每天都念書']],
      ['I study Chinese for my career.', '我為了工作學中文。', 'Wǒ wèile gōngzuò xué Zhōngwén.', ['為了工作，我學中文', '我是為了工作學中文的']],
      ['To stay healthy, I exercise often.', '為了保持健康，我常常運動。', 'Wèile bǎochí jiànkāng, wǒ chángcháng yùndòng.', ['為了健康，我常常運動']]
    ],
    'cong-dao': [
      ['From my home to school takes twenty minutes.', '從我家到學校要二十分鐘。', 'Cóng wǒ jiā dào xuéxiào yào èrshí fēnzhōng.', []],
      ['This shop is open from morning to night.', '這家店從早上開到晚上。', 'Zhè jiā diàn cóng zǎoshang kāi dào wǎnshang.', []],
      ["From last year until now, I've been learning Chinese.", '從去年到現在，我一直在學中文。', 'Cóng qùnián dào xiànzài, wǒ yīzhí zài xué Zhōngwén.', ['從去年到現在我都在學中文']],
      ["From beginning to end, he didn't say a word.", '他從頭到尾都沒說話。', 'Tā cóng tóu dào wěi dōu méi shuōhuà.', ['從頭到尾他都沒說話']]
    ],
    buguan: [
      ['No matter how expensive, I want to buy it.', '不管多貴，我都要買。', 'Bùguǎn duō guì, wǒ dōu yào mǎi.', ['不管多貴，我都想買']],
      ["No matter who calls, say I'm not here.", '不管誰打來，都說我不在。', 'Bùguǎn shéi dǎ lái, dōu shuō wǒ bù zài.', ['不管是誰打來，都說我不在']],
      ['No matter what happens, I will help you.', '不管發生什麼事，我都會幫你。', 'Bùguǎn fāshēng shénme shì, wǒ dōu huì bāng nǐ.', []],
      ['No matter the weather, he runs every day.', '不管天氣怎麼樣，他每天都跑步。', 'Bùguǎn tiānqì zěnmeyàng, tā měitiān dōu pǎobù.', ['不管天氣如何，他每天都跑步']]
    ]
  };

  const TIME = {
    id: 'TIME', code: 'TIME & TIMING', title: 'WHEN THINGS HAPPEN', band: 'A2', limit: 10,
    summary: 'Already, about to, "only then", when-clauses, not yet, and "all along".',
    patterns: [
      {
        id: 'yijing', frame: '已經…了', gloss: 'already',
        note: '已經 before the verb, 了 at the end. With a time span: 我來台灣已經兩年了.',
        re: '已經',
        ex: [
          ['我已經吃飯了。', 'Wǒ yǐjīng chīfàn le.', "I've already eaten."],
          ['他已經畢業三年了。', 'Tā yǐjīng bìyè sān nián le.', 'He graduated three years ago.']
        ],
        drills: [
          ["I've already finished my homework.", '我已經寫完作業了。', 'Wǒ yǐjīng xiě wán zuòyè le.', ['我已經做完功課了', '我作業已經寫完了']],
          ["It's already eleven o'clock.", '已經十一點了。', 'Yǐjīng shíyī diǎn le.', ['現在已經十一點了']],
          ['She has already left.', '她已經走了。', 'Tā yǐjīng zǒu le.', ['她已經離開了']],
          ["I've already been in Taiwan for two years.", '我來台灣已經兩年了。', 'Wǒ lái Táiwān yǐjīng liǎng nián le.', ['我已經來台灣兩年了', '我在台灣已經兩年了']],
          ['The movie has already started.', '電影已經開始了。', 'Diànyǐng yǐjīng kāishǐ le.', []],
          ['I already know.', '我已經知道了。', 'Wǒ yǐjīng zhīdào le.', []],
          ['He is already thirty.', '他已經三十歲了。', 'Tā yǐjīng sānshí suì le.', []],
          ['The tickets are already sold out.', '票已經賣完了。', 'Piào yǐjīng mài wán le.', ['票已經賣光了']]
        ]
      },
      {
        id: 'kuaiyao', frame: '快(要)…了', gloss: 'about to … / almost …',
        note: 'Something will happen very soon. 了 at the end is required.',
        re: '(快要|就要|快).+了',
        ex: [
          ['快要下雨了。', 'Kuài yào xiàyǔ le.', "It's about to rain."],
          ['火車快到了。', 'Huǒchē kuài dào le.', 'The train is almost here.']
        ],
        drills: [
          ["It's almost time for class.", '快要上課了。', 'Kuài yào shàngkè le.', ['快上課了']],
          ["I'm almost done.", '我快做完了。', 'Wǒ kuài zuò wán le.', ['我快要做完了']],
          ["It's almost Lunar New Year.", '快要過年了。', 'Kuài yào guònián le.', ['快過年了']],
          ['My phone is almost out of battery.', '我的手機快沒電了。', 'Wǒ de shǒujī kuài méi diàn le.', ['我手機快沒電了', '我的手機快要沒電了']],
          ['The semester is almost over.', '這學期快要結束了。', 'Zhè xuéqī kuài yào jiéshù le.', ['這學期快結束了', '學期快結束了']],
          ["He's about to graduate.", '他快要畢業了。', 'Tā kuài yào bìyè le.', ['他快畢業了']],
          ["We're almost there.", '我們快到了。', 'Wǒmen kuài dào le.', ['我們快要到了']],
          ['The shop is about to close.', '店快要關門了。', 'Diàn kuài yào guānmén le.', ['店快關門了']]
        ]
      },
      {
        id: 'cai', frame: '…才…', gloss: 'not until … / only then (later than expected)',
        note: 'Time word, then 才, then the verb, usually with no 了. Compare 就 (earlier / sooner than expected).',
        re: '才',
        ex: [
          ['我昨天十二點才睡覺。', 'Wǒ zuótiān shí\'èr diǎn cái shuìjiào.', "I didn't go to bed until twelve last night."],
          ['他九點才起床。', 'Tā jiǔ diǎn cái qǐchuáng.', "He didn't get up until nine."]
        ],
        drills: [
          ['I only got home at ten.', '我十點才回家。', 'Wǒ shí diǎn cái huí jiā.', []],
          ["The bus didn't come until thirty minutes later.", '公車三十分鐘以後才來。', 'Gōngchē sānshí fēnzhōng yǐhòu cái lái.', ['公車等了三十分鐘才來']],
          ['I only found out today.', '我今天才知道。', 'Wǒ jīntiān cái zhīdào.', []],
          ["He didn't start until the last day.", '他最後一天才開始。', 'Tā zuìhòu yī tiān cái kāishǐ.', ['他到最後一天才開始']],
          ['I only understood after reading it three times.', '我看了三次才懂。', 'Wǒ kàn le sān cì cái dǒng.', []],
          ['She only learned to swim last year.', '她去年才學會游泳。', 'Tā qùnián cái xué huì yóuyǒng.', []],
          ["You're only telling me now?", '你現在才告訴我？', 'Nǐ xiànzài cái gàosu wǒ?', ['你現在才跟我說']],
          ["The meeting didn't end until seven.", '會議七點才結束。', 'Huìyì qī diǎn cái jiéshù.', ['會議到七點才結束']]
        ]
      },
      {
        id: 'deshihou', frame: '…的時候', gloss: 'when … / while …',
        note: 'The whole "when" clause comes first, ending in 的時候. English puts "when" in front; Chinese puts it at the end.',
        re: '的時候',
        ex: [
          ['我小的時候很喜歡畫畫。', 'Wǒ xiǎo de shíhou hěn xǐhuan huàhuà.', 'When I was little I loved drawing.'],
          ['吃飯的時候不要看手機。', 'Chīfàn de shíhou bù yào kàn shǒujī.', "Don't look at your phone while eating."]
        ],
        drills: [
          ["When I'm free, I read.", '我有空的時候看書。', 'Wǒ yǒu kòng de shíhou kàn shū.', ['有空的時候我看書', '我有空的時候會看書']],
          ['When I was in high school, I played basketball.', '我念高中的時候打籃球。', 'Wǒ niàn gāozhōng de shíhou dǎ lánqiú.', ['我高中的時候打籃球', '我念高中的時候常常打籃球']],
          ['Call me when you arrive.', '你到的時候打給我。', 'Nǐ dào de shíhou dǎ gěi wǒ.', ['你到的時候打電話給我']],
          ["When it's hot, I drink a lot of water.", '天氣熱的時候，我喝很多水。', 'Tiānqì rè de shíhou, wǒ hē hěn duō shuǐ.', ['熱的時候我喝很多水']],
          ["When I'm nervous, I talk fast.", '我緊張的時候說話很快。', 'Wǒ jǐnzhāng de shíhou shuōhuà hěn kuài.', ['我緊張的時候說得很快']],
          ['When you have a question, you can ask me.', '你有問題的時候，可以問我。', 'Nǐ yǒu wèntí de shíhou, kěyǐ wèn wǒ.', ['有問題的時候問我']],
          ["When I first came to Taiwan, I couldn't speak Chinese.", '我剛來台灣的時候不會說中文。', 'Wǒ gāng lái Táiwān de shíhou bù huì shuō Zhōngwén.', ['我來台灣的時候不會說中文']],
          ["Don't talk while the teacher is talking.", '老師說話的時候不要說話。', 'Lǎoshī shuōhuà de shíhou bù yào shuōhuà.', ['老師在說話的時候不要講話']]
        ]
      },
      {
        id: 'haimei', frame: '還沒…(呢)', gloss: 'not … yet',
        note: 'Negates something expected to happen. No 了 after the verb. 呢 softens it.',
        re: '還沒',
        ex: [
          ['我還沒吃飯呢。', 'Wǒ hái méi chīfàn ne.', "I haven't eaten yet."],
          ['他還沒回來。', 'Tā hái méi huílái.', "He isn't back yet."]
        ],
        drills: [
          ["I haven't finished yet.", '我還沒做完。', 'Wǒ hái méi zuò wán.', ['我還沒做完呢', '我還沒有做完']],
          ["The package hasn't arrived yet.", '包裹還沒到。', 'Bāoguǒ hái méi dào.', ['包裹還沒有到']],
          ["I haven't decided yet.", '我還沒決定。', 'Wǒ hái méi juédìng.', ['我還沒有決定']],
          ['Have you eaten? (answer) Not yet.', '還沒，我還沒吃。', 'Hái méi, wǒ hái méi chī.', ['我還沒吃']],
          ["She hasn't replied to my message yet.", '她還沒回我的訊息。', 'Tā hái méi huí wǒ de xùnxí.', ['她還沒回我訊息', '她還沒有回我訊息']],
          ["Class hasn't started yet.", '還沒上課。', 'Hái méi shàngkè.', ['還沒開始上課']],
          ["I haven't been to Kenting yet.", '我還沒去過墾丁。', 'Wǒ hái méi qù guo Kěndīng.', ['我還沒有去過墾丁']],
          ["He hasn't gotten up yet.", '他還沒起床。', 'Tā hái méi qǐchuáng.', ['他還沒醒']]
        ]
      },
      {
        id: 'yizhi', frame: '一直…', gloss: 'keep … / all along / straight',
        note: 'An action that continues without stopping, or a state that has always been true. 一直走 = go straight.',
        re: '一直',
        ex: [
          ['雨一直下。', 'Yǔ yīzhí xià.', 'It keeps raining.'],
          ['我一直想去日本。', 'Wǒ yīzhí xiǎng qù Rìběn.', "I've always wanted to go to Japan."]
        ],
        drills: [
          ['He keeps looking at his phone.', '他一直看手機。', 'Tā yīzhí kàn shǒujī.', ['他一直在看手機']],
          ["I've always wanted to learn to cook.", '我一直想學做菜。', 'Wǒ yīzhí xiǎng xué zuòcài.', []],
          ['The baby keeps crying.', '寶寶一直哭。', 'Bǎobao yīzhí kū.', ['寶寶一直在哭', '小孩一直哭']],
          ['Go straight ahead.', '一直往前走。', 'Yīzhí wǎng qián zǒu.', ['一直走']],
          ["I've been waiting for you the whole time.", '我一直在等你。', 'Wǒ yīzhí zài děng nǐ.', ['我一直等你']],
          ['She has always been very good to me.', '她一直對我很好。', 'Tā yīzhí duì wǒ hěn hǎo.', []],
          ["It's been raining non-stop since morning.", '從早上到現在一直在下雨。', 'Cóng zǎoshang dào xiànzài yīzhí zài xiàyǔ.', ['從早上開始一直下雨']],
          ['Why do you keep asking me?', '你為什麼一直問我？', 'Nǐ wèishénme yīzhí wèn wǒ?', []]
        ]
      }
    ]
  };

  const OPINION = {
    id: 'OPINION', code: 'COMPARE & OPINION', title: 'SAYING WHAT YOU THINK', band: 'B1', limit: 9,
    summary: 'Same as, not as … as, the more … the more, seems, make / let, and "for me".',
    patterns: [
      {
        id: 'yiyang', frame: '跟…一樣(＋adj)', gloss: 'the same as … / as … as …',
        note: 'Add an adjective after 一樣 for "as tall as". Negative: 跟…不一樣.',
        re: '(跟|和).*一樣',
        ex: [
          ['我的手機跟你的一樣。', 'Wǒ de shǒujī gēn nǐ de yīyàng.', 'My phone is the same as yours.'],
          ['他跟他爸爸一樣高。', 'Tā gēn tā bàba yīyàng gāo.', 'He is as tall as his dad.']
        ],
        drills: [
          ['My view is the same as yours.', '我的看法跟你一樣。', 'Wǒ de kànfǎ gēn nǐ yīyàng.', ['我的想法跟你一樣', '我的看法跟你的一樣']],
          ['She is as tall as me.', '她跟我一樣高。', 'Tā gēn wǒ yīyàng gāo.', []],
          ['Today Taipei is as hot as Kaohsiung.', '今天台北跟高雄一樣熱。', 'Jīntiān Táiběi gēn Gāoxióng yīyàng rè.', []],
          ['This one is the same as that one.', '這個跟那個一樣。', 'Zhège gēn nàge yīyàng.', ['這個和那個一樣']],
          ['I want the same one as him.', '我要跟他一樣的。', 'Wǒ yào gēn tā yīyàng de.', []],
          ['Learning Chinese is like learning music.', '學中文跟學音樂一樣。', 'Xué Zhōngwén gēn xué yīnyuè yīyàng.', []],
          ['Your answer is the same as mine.', '你的答案跟我的一樣。', "Nǐ de dá'àn gēn wǒ de yīyàng.", []],
          ['He is as busy as before.', '他跟以前一樣忙。', 'Tā gēn yǐqián yīyàng máng.', []]
        ]
      },
      {
        id: 'meiyou-name', frame: 'A 沒有 B 那麼＋adj', gloss: 'A is not as … as B',
        note: 'The negative of 比. 那麼 (or 這麼) before the adjective.',
        re: '沒有.*(那麼|這麼)',
        ex: [
          ['花蓮沒有台北那麼熱鬧。', 'Huālián méiyǒu Táiběi nàme rènao.', "Hualien isn't as busy as Taipei."],
          ['我的中文沒有你那麼好。', 'Wǒ de Zhōngwén méiyǒu nǐ nàme hǎo.', "My Chinese isn't as good as yours."]
        ],
        drills: [
          ["Today isn't as cold as yesterday.", '今天沒有昨天那麼冷。', 'Jīntiān méiyǒu zuótiān nàme lěng.', []],
          ["The bus isn't as fast as the MRT.", '公車沒有捷運那麼快。', 'Gōngchē méiyǒu jiéyùn nàme kuài.', []],
          ["I'm not as tall as my older brother.", '我沒有我哥哥那麼高。', 'Wǒ méiyǒu wǒ gēge nàme gāo.', ['我沒有我哥那麼高']],
          ["This exam wasn't as hard as I thought.", '這次考試沒有我想的那麼難。', 'Zhè cì kǎoshì méiyǒu wǒ xiǎng de nàme nán.', ['這個考試沒有我想像的那麼難']],
          ["Java isn't as simple as Python.", 'Java沒有Python那麼簡單。', 'Java méiyǒu Python nàme jiǎndān.', []],
          ["My room isn't as big as yours.", '我的房間沒有你的那麼大。', 'Wǒ de fángjiān méiyǒu nǐ de nàme dà.', []],
          ["It isn't as expensive as it used to be.", '沒有以前那麼貴了。', 'Méiyǒu yǐqián nàme guì le.', ['沒有以前那麼貴']],
          ["He doesn't talk as fast as you.", '他說話沒有你那麼快。', 'Tā shuōhuà méiyǒu nǐ nàme kuài.', []]
        ]
      },
      {
        id: 'yue-yue', frame: '越 A 越 B', gloss: 'the more A, the more B',
        note: 'Two parts that grow together. Compare 越來越 (more and more over time).',
        re: '越.+越',
        ex: [
          ['越練習越流利。', 'Yuè liànxí yuè liúlì.', 'The more you practice, the more fluent you get.'],
          ['雨越下越大。', 'Yǔ yuè xià yuè dà.', 'The rain keeps getting heavier.']
        ],
        drills: [
          ['The more I think, the more nervous I get.', '我越想越緊張。', 'Wǒ yuè xiǎng yuè jǐnzhāng.', []],
          ['The more you eat, the fatter you get.', '越吃越胖。', 'Yuè chī yuè pàng.', ['吃得越多越胖']],
          ['The more I learn, the more interested I get.', '我越學越有興趣。', 'Wǒ yuè xué yuè yǒu xìngqù.', ['我越學越有意思', '越學越有意思']],
          ['The faster the better.', '越快越好。', 'Yuè kuài yuè hǎo.', []],
          ['He walks faster and faster.', '他越走越快。', 'Tā yuè zǒu yuè kuài.', []],
          ['The more I listen to this song, the more I like it.', '這首歌我越聽越喜歡。', 'Zhè shǒu gē wǒ yuè tīng yuè xǐhuan.', ['我越聽越喜歡這首歌']],
          ['The cheaper the better.', '越便宜越好。', 'Yuè piányi yuè hǎo.', []],
          ['The more people, the more fun.', '人越多越好玩。', 'Rén yuè duō yuè hǎowán.', ['人越多越熱鬧']]
        ]
      },
      {
        id: 'haoxiang', frame: '好像…', gloss: 'seems / looks like / I think …',
        note: 'Softens a statement when you are not sure. Very common in Taiwan.',
        re: '好像',
        ex: [
          ['他好像生病了。', 'Tā hǎoxiàng shēngbìng le.', 'He seems to be sick.'],
          ['今天好像會下雨。', 'Jīntiān hǎoxiàng huì xiàyǔ.', 'It looks like it will rain today.']
        ],
        drills: [
          ["It seems she isn't home.", '她好像不在家。', 'Tā hǎoxiàng bù zài jiā.', []],
          ['I think I have met him before.', '我好像見過他。', 'Wǒ hǎoxiàng jiàn guo tā.', ['我好像看過他']],
          ['This seems wrong.', '這個好像不對。', 'Zhège hǎoxiàng bù duì.', ['這好像不對']],
          ['It looks like that shop is closed.', '那家店好像關門了。', 'Nà jiā diàn hǎoxiàng guānmén le.', ['店好像關門了']],
          ['You seem very tired.', '你好像很累。', 'Nǐ hǎoxiàng hěn lèi.', []],
          ['I think I forgot my wallet.', '我好像忘了帶錢包。', 'Wǒ hǎoxiàng wàng le dài qiánbāo.', ['我好像忘記帶錢包了']],
          ['He seems to understand now.', '他好像懂了。', 'Tā hǎoxiàng dǒng le.', []],
          ['It looks like it will be hot today.', '今天好像會很熱。', 'Jīntiān hǎoxiàng huì hěn rè.', []]
        ]
      },
      {
        id: 'rang', frame: 'A 讓 B＋V／adj', gloss: 'make / let someone …',
        note: 'Causes a feeling (讓我很開心) or allows an action (讓我想一想).',
        re: '讓',
        ex: [
          ['這部電影讓我很感動。', 'Zhè bù diànyǐng ràng wǒ hěn gǎndòng.', 'This movie really moved me.'],
          ['老師讓我們早點回家。', 'Lǎoshī ràng wǒmen zǎo diǎn huí jiā.', 'The teacher let us go home early.']
        ],
        drills: [
          ['This news made me very happy.', '這個消息讓我很開心。', 'Zhège xiāoxi ràng wǒ hěn kāixīn.', ['這個消息讓我很高興']],
          ['Let me think about it.', '讓我想一想。', 'Ràng wǒ xiǎng yī xiǎng.', ['讓我想想']],
          ["My parents don't let me stay up late.", '我爸媽不讓我熬夜。', 'Wǒ bàmā bù ràng wǒ áoyè.', ['我父母不讓我熬夜']],
          ['Sorry to keep you waiting.', '不好意思，讓你久等了。', 'Bù hǎoyìsi, ràng nǐ jiǔ děng le.', ['抱歉讓你久等了']],
          ['This project taught me a lot.', '這個專案讓我學到很多。', "Zhège zhuān'àn ràng wǒ xué dào hěn duō.", ['這個專案讓我學到了很多']],
          ['My boss lets me work from home.', '老闆讓我在家工作。', 'Lǎobǎn ràng wǒ zài jiā gōngzuò.', []],
          ['Exercise makes me feel relaxed.', '運動讓我覺得很放鬆。', 'Yùndòng ràng wǒ juéde hěn fàngsōng.', ['運動讓我很放鬆']],
          ['Let me introduce myself.', '讓我介紹一下我自己。', 'Ràng wǒ jièshào yīxià wǒ zìjǐ.', ['讓我自我介紹一下']]
        ]
      },
      {
        id: 'duilaishuo', frame: '對…來說', gloss: 'for … / from …\'s point of view',
        note: 'Frames an opinion: whose perspective it is. Usually at the start, followed by a comma.',
        re: '對.*來說',
        ex: [
          ['對我來說，中文的聲調最難。', 'Duì wǒ lái shuō, Zhōngwén de shēngdiào zuì nán.', 'For me, tones are the hardest part of Chinese.'],
          ['對學生來說，這個價錢有點貴。', 'Duì xuéshēng lái shuō, zhège jiàqián yǒudiǎn guì.', 'For students, this price is a bit high.']
        ],
        drills: [
          ['For me, this is very important.', '對我來說，這個很重要。', 'Duì wǒ lái shuō, zhège hěn zhòngyào.', ['對我來說這很重要']],
          ['For beginners, this book is too hard.', '對初學者來說，這本書太難了。', 'Duì chūxuézhě lái shuō, zhè běn shū tài nán le.', []],
          ["For him, money isn't the most important thing.", '對他來說，錢不是最重要的。', 'Duì tā lái shuō, qián bù shì zuì zhòngyào de.', []],
          ['For international students, finding housing is hard.', '對外國學生來說，找房子很難。', 'Duì wàiguó xuéshēng lái shuō, zhǎo fángzi hěn nán.', ['對國際學生來說，找房子很難']],
          ['For me, speaking is harder than listening.', '對我來說，說比聽難。', 'Duì wǒ lái shuō, shuō bǐ tīng nán.', ['對我來說，說比聽還難']],
          ['For a company, experience matters a lot.', '對公司來說，經驗很重要。', 'Duì gōngsī lái shuō, jīngyàn hěn zhòngyào.', []],
          ['For me, this job is a good opportunity.', '對我來說，這份工作是個好機會。', 'Duì wǒ lái shuō, zhè fèn gōngzuò shì ge hǎo jīhuì.', ['對我來說，這個工作是一個好機會']],
          ['For Taiwanese people, this is normal.', '對台灣人來說，這很正常。', 'Duì Táiwān rén lái shuō, zhè hěn zhèngcháng.', []]
        ]
      }
    ]
  };

  const L = window.SP_LEVELS;
  L.forEach((lv) => lv.patterns.forEach((p) => { if (EXTRA_DRILLS[p.id]) p.drills = p.drills.concat(EXTRA_DRILLS[p.id]); }));

  // Difficulty order: everyday (A2) → time (A2) → linking (A2+) → compare & opinion (B1) → shaping (B1) → work (B1+)
  const [everyday, linking, shaping, work] = L;
  const ordered = [everyday, TIME, linking, OPINION, shaping, work];
  const limits = [10, 10, 9, 9, 8, 7];
  L.length = 0;
  ordered.forEach((lv, i) => { lv.id = 'L' + (i + 1); lv.limit = limits[i]; L.push(lv); });
})();
