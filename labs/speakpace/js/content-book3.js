/* SPEAKPACE // BOOK 3: grammar and words of lessons 1–14 of 實用視聽華語 3 (Practical Audio-Visual Chinese 3), two lessons a level.
 * Only the words and the structures come from the book. The sentences are the lab's own: don't copy the book's here.
 *
 * LEVELS: [code, title, lessons, summary, patterns]
 * Pattern: [id, frame, gloss, note, re, sentences]; one sentence a line: English | Chinese | pinyin | other accepted answers (;)
 *   | other correct word orders (;). The first two sentences are the examples, the rest the drills. A sentence cut with / is one
 *   to arrange as well: Chinese and pinyin are cut at the same places.
 * WORDS: per level, [zh, pinyin, meaning, other meanings ('a|b'), other Chinese ('甲|乙')], as in content-words.js.
 * tools/verify.js checks all of it. js/content-book.js adds it to the lists of the other content files.
 */
(function () {
  const LEVELS = [
    ['ROOMMATES & FOOD', 'MOVING IN, EATING OUT', '1–2', '“Always”, how things look and sound, “had better”, “whatever you like”, doing something back and forth.', [
      ['zongshi', '總是…', 'always', 'A habit you notice in someone, often one that bothers you. It stands before the verb or the adjective.', '總是', `
        My roommate always goes to bed late. | 我的室友總是很晚睡覺。 | Wǒ de shìyǒu zǒngshì hěn wǎn shuìjiào.
        He always forgets his key. | 他總是忘記帶鑰匙。 | Tā zǒngshì wàngjì dài yàoshi.
        He is always late. | 他/總是/遲到。 | Tā/zǒngshì/chídào.
        She always looks after me. | 她/總是/照顧/我。 | Tā/zǒngshì/zhàogù/wǒ.
        Why are you always so busy? | 你/怎麼/總是/這麼/忙？ | Nǐ/zěnme/zǒngshì/zhème/máng? | 你為什麼總是這麼忙
        My teacher always encourages us. | 老師/總是/鼓勵/我們。 | Lǎoshī/zǒngshì/gǔlì/wǒmen. | 我的老師總是鼓勵我們
        My mom always cares about my health. | 我媽媽總是關心我的健康。 | Wǒ māma zǒngshì guānxīn wǒ de jiànkāng. | 媽媽總是關心我的健康
        The elevator is always full of people. | 電梯裡總是很多人。 | Diàntī lǐ zǒngshì hěn duō rén. | 電梯總是很多人;電梯裡總是有很多人
        The freshmen always get lost. | 新生總是迷路。 | Xīnshēng zǒngshì mílù.
        He always reads magazines in bed. | 他總是在床上看雜誌。 | Tā zǒngshì zài chuáng shàng kàn zázhì.`],
      ['qilai', 'V＋起來', 'how it looks, sounds, tastes …', '起來 after 看, 聽, 吃, 寫 … gives an impression: “when you look at it, …”. An adjective follows.', '起來', `
        This menu looks interesting. | 這個菜單看起來很有趣。 | Zhège càidān kàn qǐlái hěn yǒuqù.
        That sounds good. | 聽起來不錯。 | Tīng qǐlái búcuò.
        You look a little tired. | 你/看起來/有點/累。 | Nǐ/kàn qǐlái/yǒudiǎn/lèi. | 你看起來有一點累
        This soup looks spicy. | 這個/湯/看起來/很/辣。 | Zhège/tāng/kàn qǐlái/hěn/là.
        The dumplings taste very fresh. | 水餃/吃起來/很/新鮮。 | Shuǐjiǎo/chī qǐlái/hěn/xīnxiān. | 這些水餃吃起來很新鮮
        Your jacket looks warm. | 你的夾克看起來很暖和。 | Nǐ de jiákè kàn qǐlái hěn nuǎnhuo.
        His accent sounds cute. | 他的口音聽起來很可愛。 | Tā de kǒuyīn tīng qǐlái hěn kě'ài.
        Chinese characters are hard to write. (when you write them) | 中文字寫起來很難。 | Zhōngwén zì xiě qǐlái hěn nán.
        This restaurant looks very expensive. | 這家餐廳看起來很貴。 | Zhè jiā cāntīng kàn qǐlái hěn guì.
        The luggage looks heavy. | 行李看起來很重。 | Xínglǐ kàn qǐlái hěn zhòng. | 這個行李看起來很重`],
      ['haishi-ba', '還是…吧', 'had better … (after thinking it over)', 'You compare the choices and settle on the better one. Softer than 應該.', '還是.*吧', `
        It's raining. We'd better take a taxi. | 下雨了，我們還是坐計程車吧。 | Xiàyǔ le, wǒmen háishì zuò jìchéngchē ba.
        It's too spicy. Let's order something else. | 太辣了，還是點別的吧。 | Tài là le, háishì diǎn biéde ba.
        We'd better go home. | 我們/還是/回家/吧。 | Wǒmen/háishì/huí jiā/ba.
        You'd better take the stairs. | 你/還是/走/樓梯/吧。 | Nǐ/háishì/zǒu/lóutī/ba. | 你還是走樓梯比較好吧
        Let's eat at home after all. | 我們/還是/在家/吃/吧。 | Wǒmen/háishì/zài jiā/chī/ba. | 我們還是在家吃飯吧
        I'd better ask the waiter. | 我還是問服務生吧。 | Wǒ háishì wèn fúwùshēng ba. | 我還是問一下服務生吧
        You'd better not drink coffee. | 你還是不要喝咖啡吧。 | Nǐ háishì búyào hē kāfēi ba. | 你還是別喝咖啡吧
        We'd better make a reservation first. | 我們還是先訂位吧。 | Wǒmen háishì xiān dìngwèi ba.
        You'd better take a map. | 你還是帶地圖吧。 | Nǐ háishì dài dìtú ba. | 你還是帶一張地圖吧
        I'd better pay the bill. | 還是我付帳單吧。 | Háishì wǒ fù zhàngdān ba. | 我還是付帳單吧`],
      ['qw-jiu', '什麼…就…什麼', 'whatever, wherever, however you like', 'The same question word twice: the first asks, 就 answers with the same thing. It works with 什麼, 誰, 哪裡, 怎麼, 幾, 多少.', '(什麼|誰|哪|怎麼|幾|多少).*就.*(什麼|誰|哪|怎麼|幾|多少)', `
        Eat whatever you want. | 你想吃什麼就吃什麼。 | Nǐ xiǎng chī shénme jiù chī shénme.
        Go wherever you want. | 你想去哪裡就去哪裡。 | Nǐ xiǎng qù nǎlǐ jiù qù nǎlǐ. | 你想去哪兒就去哪兒
        Say whatever you want to say. | 你/想/說什麼/就/說什麼。 | Nǐ/xiǎng/shuō shénme/jiù/shuō shénme.
        Let's go wherever it's cheap. | 哪裡/便宜/就/去/哪裡。 | Nǎlǐ/piányi/jiù/qù/nǎlǐ. | 哪裡便宜我們就去哪裡
        Do it the way the teacher says. | 老師/怎麼說，/你/就/怎麼做。 | Lǎoshī/zěnme shuō,/nǐ/jiù/zěnme zuò. | 老師怎麼說就怎麼做
        Buy whatever you like. | 你喜歡什麼就買什麼。 | Nǐ xǐhuan shénme jiù mǎi shénme. | 喜歡什麼就買什麼
        Invite whoever you want. | 你想請誰就請誰。 | Nǐ xiǎng qǐng shéi jiù qǐng shéi.
        Take as many as you want. | 你要幾個就拿幾個。 | Nǐ yào jǐ ge jiù ná jǐ ge. | 你想要幾個就拿幾個
        I'll wear whatever I'm used to. | 我習慣穿什麼就穿什麼。 | Wǒ xíguàn chuān shénme jiù chuān shénme.
        We eat whatever the guest wants to eat. | 客人想吃什麼，我們就吃什麼。 | Kèrén xiǎng chī shénme, wǒmen jiù chī shénme.`],
      ['lai-qu', 'V來V去', 'keep doing, back and forth', 'The same verb before 來 and 去: over and over, here and there. With 想, 說, 看 the result usually follows.', '(.)來\\1去', `
        I thought and thought, and still don't know what to order. | 我想來想去，還是不知道點什麼。 | Wǒ xiǎng lái xiǎng qù, háishì bù zhīdào diǎn shénme.
        The children are running around in the restaurant. | 小孩在餐廳裡跑來跑去。 | Xiǎohái zài cāntīng lǐ pǎo lái pǎo qù.
        Don't walk back and forth. | 你/不要/走來走去。 | Nǐ/búyào/zǒu lái zǒu qù. | 不要走來走去;別走來走去
        He looked everywhere and can't find his key. | 他/找來找去，/找不到/鑰匙。 | Tā/zhǎo lái zhǎo qù,/zhǎo bu dào/yàoshi. | 他找來找去都找不到鑰匙
        After trying everything, Mom's cooking is still the best. | 吃來吃去，/還是/媽媽/做的/最/好吃。 | Chī lái chī qù,/háishì/māma/zuò de/zuì/hǎochī.
        I thought it over, and decided to study abroad. | 我想來想去，決定去留學。 | Wǒ xiǎng lái xiǎng qù, juédìng qù liúxué.
        We talked and talked, and there's still no answer. | 我們說來說去，還是沒有答案。 | Wǒmen shuō lái shuō qù, háishì méiyǒu dá'àn.
        My roommate walks back and forth at night. I can't stand it. | 我的室友晚上走來走去，我受不了。 | Wǒ de shìyǒu wǎnshàng zǒu lái zǒu qù, wǒ shòu bu liǎo.
        He flies back and forth every month. | 他每個月飛來飛去。 | Tā měi ge yuè fēi lái fēi qù.
        We talked about it for a long time: culture is very interesting. | 我們談來談去，覺得文化很有趣。 | Wǒmen tán lái tán qù, juéde wénhuà hěn yǒuqù.`]
    ]],
    ['RENTING & GEOGRAPHY', 'A ROOM, A MAP', '3–4', '“Once … then”, “it depends”, “if …”, “sometimes … and even”, comparing two places.', [
      ['deng-zai', '等…再…', 'wait until …, and then', 'The second thing happens only after the first one is done. 等 opens, 再 follows with the later action.', '等.*再', `
        Let's talk once the professor is here. | 等教授來了再說。 | Děng jiàoshòu lái le zài shuō.
        I'll buy a car once I have money. | 等我有錢再買車。 | Děng wǒ yǒu qián zài mǎi chē.
        Let's go once the rain stops. | 等/雨停了/再/走/吧。 | Děng/yǔ tíng le/zài/zǒu/ba. | 等雨停了我們再走吧
        I'll tell you when I get home. | 等/我/回家/再/告訴/你。 | Děng/wǒ/huí jiā/zài/gàosu/nǐ. | 等我回家以後再告訴你
        Let's go to the beach once the typhoon is over. | 等颱風走了再去沙灘。 | Děng táifēng zǒu le zài qù shātān. | 等颱風走了我們再去沙灘
        Let's eat when everyone is here. | 等/大家/都到了/再/吃。 | Děng/dàjiā/dōu dào le/zài/chī. | 等大家都來了再吃
        I'll pay the rent once I get the scholarship. | 等我拿到獎學金再付房租。 | Děng wǒ ná dào jiǎngxuéjīn zài fù fángzū.
        Wait for me to finish this, then ask me. | 等我做完再問我。 | Děng wǒ zuò wán zài wèn wǒ.
        Download it when you're in the classroom. | 等你到教室再下載。 | Děng nǐ dào jiàoshì zài xiàzài.
        Decide when you've seen your grades. | 等你看到成績再決定。 | Děng nǐ kàn dào chéngjī zài juédìng.`],
      ['yaokan', '要看…', 'it depends on …', 'What follows is what decides. Often a question: 要看多少錢, 要看你有沒有空.', '(要|得)看', `
        It depends on how much the rent is. | 要看房租多少錢。 | Yào kàn fángzū duōshǎo qián.
        Whether we go depends on the weather. | 去不去要看天氣。 | Qù bu qù yào kàn tiānqì.
        It depends on you. | 要/看/你。 | Yào/kàn/nǐ. | 這要看你
        It depends on whether you have time. | 要看/你/有沒有/時間。 | Yào kàn/nǐ/yǒu méiyǒu/shíjiān. | 要看你有沒有空
        It depends on the traffic. | 這/要看/交通/怎麼樣。 | Zhè/yào kàn/jiāotōng/zěnmeyàng. | 要看交通怎麼樣
        How much money you need depends on prices. | 需要多少錢，要看物價。 | Xūyào duōshǎo qián, yào kàn wùjià.
        Whether you get a scholarship depends on your grades. | 有沒有獎學金，要看成績。 | Yǒu méiyǒu jiǎngxuéjīn, yào kàn chéngjī.
        It depends on whether the landlord agrees. | 要看房東答不答應。 | Yào kàn fángdōng dā bu dāying.
        It depends on whether the environment is good. | 要看環境好不好。 | Yào kàn huánjìng hǎo bu hǎo.
        That depends on your plan. | 那要看你的計畫。 | Nà yào kàn nǐ de jìhuà.`],
      ['dehua', '(要是)…的話', 'if …', 'Goes at the end of the condition. 要是 or 如果 can open it, but 的話 alone is enough when you talk.', '的話', `
        If you're busy, I'll come tomorrow. | 你忙的話，我明天再來。 | Nǐ máng dehuà, wǒ míngtiān zài lái.
        If the rent is too expensive, let's share a flat. | 要是房租太貴的話，我們就合租吧。 | Yàoshì fángzū tài guì dehuà, wǒmen jiù hézū ba.
        If you have a problem, ask me. | 有/問題/的話，/就/問我。 | Yǒu/wèntí/dehuà,/jiù/wèn wǒ. | 你有問題的話就問我
        If it rains, we won't go. | 下雨/的話，/我們/就/不去了。 | Xiàyǔ/dehuà,/wǒmen/jiù/bú qù le. | 要是下雨的話我們就不去了
        If you like it, buy it. | 喜歡/的話，/就/買/吧。 | Xǐhuan/dehuà,/jiù/mǎi/ba. | 你喜歡的話就買吧
        If you want to apply, go to this website. | 想申請的話，可以去這個網站。 | Xiǎng shēnqǐng dehuà, kěyǐ qù zhège wǎngzhàn. | 要是你想申請的話可以去這個網站
        If there's an earthquake, don't take the elevator. | 有地震的話，不要坐電梯。 | Yǒu dìzhèn dehuà, búyào zuò diàntī.
        If you have a date, I'll go first. | 你有約會的話，我就先走了。 | Nǐ yǒu yuēhuì dehuà, wǒ jiù xiān zǒu le.
        If you're interested, let's visit the museum. | 有興趣的話，我們去參觀博物館。 | Yǒu xìngqù dehuà, wǒmen qù cānguān bówùguǎn.
        If you have difficulties, tell me. | 有困難的話，就告訴我。 | Yǒu kùnnán dehuà, jiù gàosu wǒ. | 要是有困難的話就告訴我`],
      ['youshihou', '…，有時候還…', '… and sometimes even …', 'Adds something that goes further than the first part: not only that, sometimes more.', '有時候.*還', `
        Young people are busy, and sometimes even work on weekends. | 年輕人很忙，有時候還要週末工作。 | Niánqīngrén hěn máng, yǒu shíhou hái yào zhōumò gōngzuò.
        The landlord is kind and sometimes even cooks for me. | 房東很親切，有時候還給我做飯。 | Fángdōng hěn qīnqiè, yǒu shíhou hái gěi wǒ zuò fàn.
        He gets up late, and is sometimes even late. | 他/起床/很晚，/有時候/還/遲到。 | Tā/qǐchuáng/hěn wǎn,/yǒu shíhou/hái/chídào. | 他很晚起床有時候還遲到
        She helps me study and sometimes even treats me to coffee. | 她/教我/功課，/有時候/還/請我/喝咖啡。 | Tā/jiāo wǒ/gōngkè,/yǒu shíhou/hái/qǐng wǒ/hē kāfēi.
        It's hot in summer, and sometimes there's even a typhoon. | 夏天/很熱，/有時候/還/有颱風。 | Xiàtiān/hěn rè,/yǒu shíhou/hái/yǒu táifēng.
        Farming is hard: sometimes you even get up at four. | 農業很辛苦，有時候還要四點起床。 | Nóngyè hěn xīnkǔ, yǒu shíhou hái yào sì diǎn qǐchuáng.
        My roommate sings, and sometimes even dances. | 我的室友會唱歌，有時候還會跳舞。 | Wǒ de shìyǒu huì chànggē, yǒu shíhou hái huì tiàowǔ.
        The highway is slow and sometimes even jammed. | 高速公路很慢，有時候還塞車。 | Gāosù gōnglù hěn màn, yǒu shíhou hái sāichē. | 高速公路很慢有時候還會塞車
        The professor teaches well and sometimes even tells stories. | 教授教得很好，有時候還講故事。 | Jiàoshòu jiāo de hěn hǎo, yǒu shíhou hái jiǎng gùshi.
        Tuition is expensive, and sometimes there are other fees. | 學費很貴，有時候還要付別的錢。 | Xuéfèi hěn guì, yǒu shíhou hái yào fù biéde qián.`],
      ['bi-qilai', '跟…比起來', 'compared with …', 'Name what you compare with first, then say what stands out. 跟 and 和 both work.', '(跟|和).*比起來', `
        Compared with Taipei, Hualien is quiet. | 跟台北比起來，花蓮很安靜。 | Gēn Táiběi bǐ qǐlái, Huālián hěn ānjìng.
        Compared with last year, prices are higher. | 跟去年比起來，物價高多了。 | Gēn qùnián bǐ qǐlái, wùjià gāo duō le.
        Compared with him, I'm lucky. | 跟/他/比起來，/我/很/幸運。 | Gēn/tā/bǐ qǐlái,/wǒ/hěn/xìngyùn. | 跟他比起來我算很幸運
        Compared with English, Chinese is harder. | 跟/英文/比起來，/中文/比較/難。 | Gēn/Yīngwén/bǐ qǐlái,/Zhōngwén/bǐjiào/nán.
        Compared with the bus, the train is faster. | 跟/公車/比起來，/火車/比較/快。 | Gēn/gōngchē/bǐ qǐlái,/huǒchē/bǐjiào/kuài.
        Compared with my country, Taiwan has a large population. | 跟我的國家比起來，台灣的人口很多。 | Gēn wǒ de guójiā bǐ qǐlái, Táiwān de rénkǒu hěn duō.
        Compared with the city, life here is simple. | 跟大城市比起來，這裡的生活很簡單。 | Gēn dà chéngshì bǐ qǐlái, zhèlǐ de shēnghuó hěn jiǎndān.
        Compared with the desert, the beach suits me. | 跟沙漠比起來，沙灘比較適合我。 | Gēn shāmò bǐ qǐlái, shātān bǐjiào shìhé wǒ.
        Compared with the highway, the railway is more convenient. | 跟高速公路比起來，鐵路比較方便。 | Gēn gāosù gōnglù bǐ qǐlái, tiělù bǐjiào fāngbiàn.
        Compared with before, the city has developed a lot. | 跟以前比起來，這個城市發展得很快。 | Gēn yǐqián bǐ qǐlái, zhège chéngshì fāzhǎn de hěn kuài.`]
    ]],
    ['WEATHER & EXAMS', 'CLIMATE, TESTS', '5–6', '“Not at all, in fact”, “I thought … but”, “generally”, “would rather”, “absolutely must”.', [
      ['bingbu', '並不／並沒(有)', 'not … (whatever you may think)', 'Corrects what someone expects. 並 only goes before a negative word: 並不, 並沒有.', '並(不|沒)', `
        The exam wasn't hard, actually. | 考試並不難。 | Kǎoshì bìng bù nán.
        I didn't catch a cold, actually. | 我並沒有感冒。 | Wǒ bìng méiyǒu gǎnmào.
        This isn't expensive, actually. | 這個/並不/貴。 | Zhège/bìng bù/guì.
        I don't dislike him, actually. | 我/並不/討厭/他。 | Wǒ/bìng bù/tǎoyàn/tā.
        He didn't tell me, actually. | 他/並沒有/告訴/我。 | Tā/bìng méiyǒu/gàosu/wǒ. | 他並沒告訴我
        Winter here isn't cold, actually. | 這裡的冬天並不冷。 | Zhèlǐ de dōngtiān bìng bù lěng.
        I'm not homesick, actually. | 我並不想家。 | Wǒ bìng bù xiǎngjiā.
        This grammar isn't complicated, actually. | 這個文法並不複雜。 | Zhège wénfǎ bìng bù fùzá.
        The teaching assistant isn't strict, actually. | 助教並不嚴格。 | Zhùjiào bìng bù yángé.
        I didn't fail, actually. | 我並沒有不及格。 | Wǒ bìng méiyǒu bù jígé.`],
      ['yiwei', '以為…，沒想到…', 'thought …, but it turned out', '以為 is a wrong belief: you thought so, and it wasn’t true. 沒想到 brings the surprise.', '以為.*沒想到', `
        I thought it was warm today. I didn't expect wind. | 我以為今天很暖和，沒想到颳風了。 | Wǒ yǐwéi jīntiān hěn nuǎnhuo, méi xiǎngdào guāfēng le.
        I thought I'd pass, but no. | 我以為會及格，沒想到沒有。 | Wǒ yǐwéi huì jígé, méi xiǎngdào méiyǒu.
        I thought you wouldn't come! | 我/以為/你/不來，/沒想到/你/來了。 | Wǒ/yǐwéi/nǐ/bù lái,/méi xiǎngdào/nǐ/lái le.
        I thought it was free, but it's expensive. | 我/以為/免費，/沒想到/很/貴。 | Wǒ/yǐwéi/miǎnfèi,/méi xiǎngdào/hěn/guì. | 我以為是免費的沒想到很貴
        I thought he was a student, but he's a professor. | 我/以為/他是/學生，/沒想到/是/教授。 | Wǒ/yǐwéi/tā shì/xuéshēng,/méi xiǎngdào/shì/jiàoshòu. | 我以為他是學生沒想到他是教授
        I thought the test paper was easy, but it was hard. | 我以為考卷很簡單，沒想到很難。 | Wǒ yǐwéi kǎojuàn hěn jiǎndān, méi xiǎngdào hěn nán.
        I thought it was only a cough, but I had a fever. | 我以為只是咳嗽，沒想到發燒了。 | Wǒ yǐwéi zhǐshì késòu, méi xiǎngdào fāshāo le.
        I thought the report was due tomorrow, but it was today. | 我以為報告明天交，沒想到是今天。 | Wǒ yǐwéi bàogào míngtiān jiāo, méi xiǎngdào shì jīntiān.
        I thought Taiwan's climate was dry, but it's humid. | 我以為台灣的氣候很乾，沒想到很濕。 | Wǒ yǐwéi Táiwān de qìhòu hěn gān, méi xiǎngdào hěn shī.
        I thought class was boring, but it's fun. | 我以為上課很無聊，沒想到很有趣。 | Wǒ yǐwéi shàngkè hěn wúliáo, méi xiǎngdào hěn yǒuqù.`],
      ['yiban', '一般來說，…', 'generally speaking', 'Opens a sentence about what is usually true. 一般說來 and 一般而論 mean the same.', '一般(來說|說來|而論)', `
        Generally, summers in Taiwan are hot and humid. | 一般來說，台灣的夏天又濕又熱。 | Yībān lái shuō, Táiwān de xiàtiān yòu shī yòu rè.
        Generally, shops open at ten. | 一般來說，店十點開門。 | Yībān lái shuō, diàn shí diǎn kāimén.
        Generally, students are busy. | 一般來說，/學生/都/很/忙。 | Yībān lái shuō,/xuéshēng/dōu/hěn/máng. | 一般來說學生很忙
        Generally, fruit here is cheap. | 一般來說，/這裡的/水果/很/便宜。 | Yībān lái shuō,/zhèlǐ de/shuǐguǒ/hěn/piányi.
        Generally, the MRT is faster. | 一般來說，/捷運/比較/快。 | Yībān lái shuō,/jiéyùn/bǐjiào/kuài.
        Generally, there are two kinds of exams. | 一般來說，考試有兩種。 | Yībān lái shuō, kǎoshì yǒu liǎng zhǒng. | 一般來說有兩種考試
        Generally, the temperature in winter isn't low. | 一般來說，冬天的氣溫不低。 | Yībān lái shuō, dōngtiān de qìwēn bù dī.
        Generally, one week is enough to adapt. | 一般來說，一個星期就能適應。 | Yībān lái shuō, yí ge xīngqí jiù néng shìyìng. | 一般來說一個禮拜就能適應
        Generally, you only turn on the air conditioning in summer. | 一般來說，夏天才開冷氣。 | Yībān lái shuō, xiàtiān cái kāi lěngqì.
        Generally, discussing in a group is more relaxed. | 一般來說，大家一起討論比較輕鬆。 | Yībān lái shuō, dàjiā yìqǐ tǎolùn bǐjiào qīngsōng.`],
      ['ningke', '寧可…，也…', 'would rather … than …', 'You accept the first, which isn’t pleasant either, to avoid or reach the second: 寧可 A，也不 B. 寧願 works the same way.', '寧(可|願).*也', `
        I'd rather walk than take a taxi. | 我寧可走路，也不坐計程車。 | Wǒ níngkě zǒulù, yě bú zuò jìchéngchē.
        I'd rather stay up late than fail. | 我寧可熬夜，也不要不及格。 | Wǒ níngkě áoyè, yě búyào bù jígé.
        I'd rather be hungry than eat this. | 我/寧可/餓，/也/不吃/這個。 | Wǒ/níngkě/è,/yě/bù chī/zhège. | 我寧願餓也不吃這個
        She'd rather stay home than go out. | 她/寧可/在家，/也/不/出去。 | Tā/níngkě/zài jiā,/yě/bù/chūqù. | 她寧願在家也不出去
        I'd rather wait than go alone. | 我/寧可/等，/也/不要/一個人/去。 | Wǒ/níngkě/děng,/yě/búyào/yí ge rén/qù. | 我寧願等也不要一個人去
        He'd rather review than watch a movie. | 他寧可複習，也不看電影。 | Tā níngkě fùxí, yě bú kàn diànyǐng. | 他寧願複習也不看電影
        I'd rather be hot than turn on the AC. | 我寧可熱，也不開冷氣。 | Wǒ níngkě rè, yě bù kāi lěngqì. | 我寧願熱也不開冷氣
        I'd rather spend more and eat fresh food. | 我寧可多花錢，也要吃新鮮的。 | Wǒ níngkě duō huā qián, yě yào chī xīnxiān de.
        I'd rather sleep less and finish the report. | 我寧可少睡，也要寫完報告。 | Wǒ níngkě shǎo shuì, yě yào xiě wán bàogào.
        I'd rather live far away than pay high rent. | 我寧可住得遠，也不付那麼貴的房租。 | Wǒ níngkě zhù de yuǎn, yě bú fù nàme guì de fángzū.`],
      ['feibuke', '非…不可', 'absolutely must', 'Two negatives make a strong yes: “it won’t do not to”. The action stands between 非 and 不可.', '非.*不可', `
        I absolutely have to review tonight. | 我今天晚上非複習不可。 | Wǒ jīntiān wǎnshàng fēi fùxí bùkě.
        You must see a doctor about this fever. | 你發燒了，非看醫生不可。 | Nǐ fāshāo le, fēi kàn yīshēng bùkě.
        I absolutely have to go. | 我/非/去/不可。 | Wǒ/fēi/qù/bùkě.
        You absolutely must tell him. | 你/非/告訴/他/不可。 | Nǐ/fēi/gàosu/tā/bùkě.
        He absolutely has to pass this time. | 他/這次/非/及格/不可。 | Tā/zhè cì/fēi/jígé/bùkě. | 這次他非及格不可 | 這次他非及格不可
        We must discuss this topic. | 我們非討論這個題目不可。 | Wǒmen fēi tǎolùn zhège tímù bùkě.
        You have to remember these words. | 這些字你非記住不可。 | Zhèxiē zì nǐ fēi jìzhù bùkě. | 你非記住這些字不可
        We must turn on the air conditioner. | 太熱了，非開冷氣不可。 | Tài rè le, fēi kāi lěngqì bùkě.
        I'm so unlucky: I have to take the exam again. | 我真倒楣，非再考一次不可。 | Wǒ zhēn dǎoméi, fēi zài kǎo yí cì bùkě.
        Actually, you don't have to go today. (not absolutely) | 其實你不是非今天去不可。 | Qíshí nǐ bú shì fēi jīntiān qù bùkě.`]
    ]],
    ['COLLEGE & JOBS', 'GETTING IN, EARNING', '7–8', '“If not … then”, “luckily … or else”, “no choice but to”, a promise with 會…的, “on earth”.', [
      ['bushi-jiushi', '不是…，就是…', 'either … or …', 'One of the two, always. Good for describing a routine that never changes.', '不是.*就是', `
        On weekends he's either studying or working. | 他週末不是念書，就是打工。 | Tā zhōumò bú shì niànshū, jiùshì dǎgōng.
        It's either too expensive or too small. | 不是太貴，就是太小。 | Bú shì tài guì, jiùshì tài xiǎo.
        He's either eating or sleeping. | 他/不是/吃，/就是/睡。 | Tā/bú shì/chī,/jiùshì/shuì. | 他不是在吃就是在睡 | 他不是睡就是吃
        He's either in class or at the library. | 他/不是/在上課，/就是/在圖書館。 | Tā/bú shì/zài shàngkè,/jiùshì/zài túshūguǎn. | | 他不是在圖書館就是在上課
        It's either today or tomorrow. | 不是/今天，/就是/明天。 | Bú shì/jīntiān,/jiùshì/míngtiān. | | 不是明天就是今天
        Public or private: it's one of the two. | 不是公立的，就是私立的。 | Bú shì gōnglì de, jiùshì sīlì de.
        She's either writing her thesis or tutoring. | 她不是寫論文，就是當家教。 | Tā bú shì xiě lùnwén, jiùshì dāng jiājiào.
        The boss is either scolding people or on the phone. | 老闆不是罵人，就是打電話。 | Lǎobǎn bú shì mà rén, jiùshì dǎ diànhuà.
        My allowance goes either on food or on books. | 我的零用錢不是買吃的，就是買書。 | Wǒ de língyòngqián bú shì mǎi chī de, jiùshì mǎi shū.
        He's either stingy or he has no money. | 他不是小氣，就是沒錢。 | Tā bú shì xiǎoqì, jiùshì méi qián.`],
      ['xingkui', '幸虧…，要不然…', 'luckily …, or else', 'First what saved you, then what would have happened. 還好 is the everyday word for 幸虧.', '(幸虧|幸好|還好|好在).*(要不然|不然)', `
        Luckily I set an alarm, or I'd have been late. | 幸虧我有鬧鐘，要不然就遲到了。 | Xìngkuī wǒ yǒu nàozhōng, yàobùrán jiù chídào le.
        Luckily you reminded me, or I'd have forgotten. | 幸虧你告訴我，要不然我就忘了。 | Xìngkuī nǐ gàosu wǒ, yàobùrán wǒ jiù wàng le.
        Luckily you're here, or I'd be lost. | 幸虧/有你，/要不然/我/就/迷路了。 | Xìngkuī/yǒu nǐ,/yàobùrán/wǒ/jiù/mílù le. | 還好有你要不然我就迷路了
        Luckily I brought an umbrella, or I'd be wet. | 幸虧/我/帶傘，/要不然/就/濕了。 | Xìngkuī/wǒ/dài sǎn,/yàobùrán/jiù/shī le. | 幸虧我帶了傘要不然就濕了 | 我幸虧帶傘要不然就濕了
        Luckily I have savings, or I couldn't pay. | 幸虧/我/有存錢，/要不然/付不起。 | Xìngkuī/wǒ/yǒu cúnqián,/yàobùrán/fù bu qǐ. | | 我幸虧有存錢要不然付不起
        Luckily my roommate woke me up, or I'd have missed the exam. | 幸虧室友叫醒我，要不然我就沒去考試。 | Xìngkuī shìyǒu jiàoxǐng wǒ, yàobùrán wǒ jiù méi qù kǎoshì.
        Luckily a colleague covered my shift, or the boss would be angry. | 幸虧同事代班，要不然老闆會生氣。 | Xìngkuī tóngshì dàibān, yàobùrán lǎobǎn huì shēngqì.
        Luckily I was admitted, or my parents would worry. | 幸虧我錄取了，要不然爸媽會擔心。 | Xìngkuī wǒ lùqǔ le, yàobùrán bàmā huì dānxīn.
        Luckily I paid attention, or I'd have been cheated. | 幸虧我很注意，要不然就被騙了。 | Xìngkuī wǒ hěn zhùyì, yàobùrán jiù bèi piàn le.
        Luckily there are tips, or I'd earn too little. | 幸虧有小費，要不然賺太少了。 | Xìngkuī yǒu xiǎofèi, yàobùrán zhuàn tài shǎo le.`],
      ['zhihao', '只好…', 'have no choice but to', 'Nothing better is left. The reason usually comes first.', '只好', `
        There's no bus, so I have to walk. | 沒有公車，我只好走路。 | Méiyǒu gōngchē, wǒ zhǐhǎo zǒulù.
        He didn't come, so we had to go first. | 他沒來，我們只好先走。 | Tā méi lái, wǒmen zhǐhǎo xiān zǒu.
        I have no money, so I have to work. | 我/沒錢，/只好/去/打工。 | Wǒ/méi qián,/zhǐhǎo/qù/dǎgōng. | 我沒有錢只好打工
        It's raining, so I have to stay home. | 下雨了，/我/只好/在家。 | Xiàyǔ le,/wǒ/zhǐhǎo/zài jiā. | 下雨了我只好待在家
        The restaurant is closed, so I have to cook. | 餐廳/關門了，/我/只好/自己/做飯。 | Cāntīng/guānmén le,/wǒ/zhǐhǎo/zìjǐ/zuò fàn. | 餐廳關了我只好自己做飯
        I wasn't admitted, so I have to take the exam again. | 我沒錄取，只好再考一次。 | Wǒ méi lùqǔ, zhǐhǎo zài kǎo yí cì.
        The clerk is off, so the boss has to work himself. | 店員請假，老闆只好自己來。 | Diànyuán qǐngjià, lǎobǎn zhǐhǎo zìjǐ lái.
        The pressure was too great, so he had to rest. | 壓力太大，他只好休息。 | Yālì tài dà, tā zhǐhǎo xiūxí.
        He forgot his wallet, so I had to treat him. | 他忘了帶錢，我只好請客。 | Tā wàng le dài qián, wǒ zhǐhǎo qǐngkè.
        I have to do military service, so I have to wait two years. | 我要當兵，只好等兩年。 | Wǒ yào dāngbīng, zhǐhǎo děng liǎng nián.`],
      ['hui-de', '會…的', 'will …, I promise you', '的 at the end makes a prediction sound sure and comforting.', '會.*的', `
        Don't worry, you'll get in. | 別擔心，你會考上的。 | Bié dānxīn, nǐ huì kǎoshàng de.
        Everything will be fine. | 一切都會好的。 | Yíqiè dōu huì hǎo de.
        He will come. (I'm sure) | 他/會/來/的。 | Tā/huì/lái/de. | 他一定會來的
        I'll help you. (I promise) | 我/會/幫/你/的。 | Wǒ/huì/bāng/nǐ/de. | 我一定會幫你的
        You'll get used to it. (I'm sure) | 你/會/習慣/的。 | Nǐ/huì/xíguàn/de. | 你一定會習慣的
        Your dream will come true. (I'm sure) | 你的理想會成功的。 | Nǐ de lǐxiǎng huì chénggōng de.
        The boss will scold you. (I'm sure) | 老闆會罵你的。 | Lǎobǎn huì mà nǐ de. | 老闆一定會罵你的
        I'll wake you up tomorrow. (I promise) | 我明天會叫醒你的。 | Wǒ míngtiān huì jiàoxǐng nǐ de. | 明天我會叫醒你的
        Society will change. (I'm sure) | 社會會改變的。 | Shèhuì huì gǎibiàn de.
        You'll become a PhD one day. (I'm sure) | 你以後會當博士的。 | Nǐ yǐhòu huì dāng bóshì de.`],
      ['daodi', '到底…？', '… on earth? (tell me the truth)', 'Presses for the real answer, so a question follows. Not with 嗎: use a question word or A不A.', '到底', `
        What on earth do you want? | 你到底要什麼？ | Nǐ dàodǐ yào shénme?
        Are you coming or not? | 你到底來不來？ | Nǐ dàodǐ lái bu lái?
        Who on earth is he? | 他/到底/是/誰？ | Tā/dàodǐ/shì/shéi?
        Where on earth are you? | 你/到底/在/哪裡？ | Nǐ/dàodǐ/zài/nǎlǐ? | 你到底在哪兒
        What on earth happened? | 到底/發生了/什麼/事？ | Dàodǐ/fāshēng le/shénme/shì?
        How much do you actually earn? | 你到底賺多少錢？ | Nǐ dàodǐ zhuàn duōshǎo qián? | 你到底可以賺多少錢
        Is it fair or not? | 這樣到底公不公平？ | Zhèyàng dàodǐ gōng bu gōngpíng? | 這到底公不公平;到底公不公平
        Why is this department so popular? | 這個系到底為什麼這麼熱門？ | Zhège xì dàodǐ wèishénme zhème rèmén? | 到底為什麼這個系這麼熱門
        Why is competition so fierce? | 競爭到底為什麼這麼激烈？ | Jìngzhēng dàodǐ wèishénme zhème jīliè? | 到底為什麼競爭這麼激烈
        Who on earth turned off my alarm clock? | 到底是誰關了我的鬧鐘？ | Dàodǐ shì shéi guān le wǒ de nàozhōng?`]
    ]],
    ['LOOKS & ELECTIONS', 'WHO DO YOU PICK?', '9–10', '“Since”, “who told you to”, “if only I’d known”, “… to death”, “it’s up to …”.', [
      ['jiran', '既然…，就…', 'since …, then', 'The reason is already a fact both of you know; 就 brings what follows from it.', '既然.*就', `
        Since you don't like him, tell him directly. | 既然你不喜歡他，就直接告訴他。 | Jìrán nǐ bù xǐhuan tā, jiù zhíjiē gàosu tā.
        Since we're here, let's go in and look. | 既然來了，就進去看看吧。 | Jìrán lái le, jiù jìnqù kànkan ba.
        Since you're tired, rest. | 既然/你/累了，/就/休息/吧。 | Jìrán/nǐ/lèi le,/jiù/xiūxí/ba. | 你既然累了就休息吧 | 你既然累了就休息吧
        Since it's raining, let's not go. | 既然/下雨，/我們/就/不要/去了。 | Jìrán/xiàyǔ,/wǒmen/jiù/búyào/qù le. | 既然下雨了我們就不去了 | 我們既然下雨就不要去了
        Since you know, I won't say it. | 既然/你/知道，/我/就/不說了。 | Jìrán/nǐ/zhīdào,/wǒ/jiù/bù shuō le. | 你既然知道我就不說了 | 你既然知道我就不說了
        Since you support him, go and vote. | 既然你支持他，就去投票吧。 | Jìrán nǐ zhīchí tā, jiù qù tóupiào ba. | 你既然支持他就去投票吧
        Since you were wrong, apologise. | 既然你錯了，就道歉吧。 | Jìrán nǐ cuò le, jiù dàoqiàn ba. | 你既然錯了就道歉吧
        Since he was elected, he has to work hard. | 既然他當選了，就要努力工作。 | Jìrán tā dāngxuǎn le, jiù yào nǔlì gōngzuò. | 他既然當選了就要努力工作
        Since you've arranged everything, I'll go. | 既然你都安排好了，我就去。 | Jìrán nǐ dōu ānpái hǎo le, wǒ jiù qù.
        Since you dislike politics, let's talk about something else. | 既然你討厭政治，我們就聊別的。 | Jìrán nǐ tǎoyàn zhèngzhì, wǒmen jiù liáo biéde.`],
      ['sheijiao', '誰叫…？', 'who told you to …? (your own fault)', 'Not a real question: the reason someone has only themselves to blame.', '誰叫', `
        You're cold? Who told you to wear so little? | 你冷？誰叫你穿那麼少！ | Nǐ lěng? Shéi jiào nǐ chuān nàme shǎo!
        Who told him not to vote? | 誰叫他不去投票？ | Shéi jiào tā bú qù tóupiào?
        Who told you to get up so late? | 誰/叫你/這麼晚/起床？ | Shéi/jiào nǐ/zhème wǎn/qǐchuáng? | 誰叫你那麼晚起床
        Who told you not to listen to me? | 誰/叫你/不聽/我的話？ | Shéi/jiào nǐ/bù tīng/wǒ de huà?
        Who told you to eat so much? | 誰/叫你/吃/那麼多？ | Shéi/jiào nǐ/chī/nàme duō? | 誰叫你吃這麼多
        Who told you to only look at appearances? | 誰叫你只看外表？ | Shéi jiào nǐ zhǐ kàn wàibiǎo?
        Everyone likes him: who told him to be so handsome? | 大家都喜歡他，誰叫他那麼帥！ | Dàjiā dōu xǐhuan tā, shéi jiào tā nàme shuài!
        Who told you to have such a bad attitude? | 誰叫你態度那麼差？ | Shéi jiào nǐ tàidù nàme chà? | 誰叫你的態度那麼差
        Who told you to promise her? | 誰叫你答應她？ | Shéi jiào nǐ dāying tā?
        Who told you not to dress up? | 誰叫你不打扮？ | Shéi jiào nǐ bù dǎbàn?`],
      ['zaozhidao', '早知道…，就…', 'if only I had known …', 'A regret: you know now, and it is too late. 就 brings what you would have done.', '早知道.*就', `
        If I'd known it would rain, I'd have brought an umbrella. | 早知道會下雨，我就帶傘了。 | Zǎo zhīdào huì xiàyǔ, wǒ jiù dài sǎn le.
        If I'd known she'd be here, I'd have dressed up. | 早知道她會來，我就打扮一下。 | Zǎo zhīdào tā huì lái, wǒ jiù dǎbàn yíxià.
        If I'd known, I wouldn't have come. | 早知道/，我/就/不來了。 | Zǎo zhīdào/wǒ/jiù/bù lái le. | 早知道就不來了 | 我早知道就不來了
        If I'd known it was so expensive, I wouldn't have bought it. | 早知道/這麼貴，/我/就/不買了。 | Zǎo zhīdào/zhème guì,/wǒ/jiù/bù mǎi le. | 早知道這麼貴就不買了 | 我早知道這麼貴就不買了
        If I'd known you were busy, I'd have gone alone. | 早知道/你/很忙，/我就/自己去了。 | Zǎo zhīdào/nǐ/hěn máng,/wǒ jiù/zìjǐ qù le. | 早知道你這麼忙我就自己去了
        If I'd known his character, I wouldn't have agreed. | 早知道他的個性，我就不答應了。 | Zǎo zhīdào tā de gèxìng, wǒ jiù bù dāying le.
        If I'd known he was a candidate, I'd have listened. | 早知道他是候選人，我就聽他說了。 | Zǎo zhīdào tā shì hòuxuǎnrén, wǒ jiù tīng tā shuō le.
        If I'd known he was so gentle, I'd have met him earlier. | 早知道他這麼溫柔，我就早點認識他。 | Zǎo zhīdào tā zhème wēnróu, wǒ jiù zǎo diǎn rènshi tā.
        If I'd known she was a star, I'd have taken a photo. | 早知道她是明星，我就拍照了。 | Zǎo zhīdào tā shì míngxīng, wǒ jiù pāizhào le.
        If I'd known the election was today, I'd have got up early. | 早知道今天選舉，我就早一點起床。 | Zǎo zhīdào jīntiān xuǎnjǔ, wǒ jiù zǎo yìdiǎn qǐchuáng.`],
      ['sile', '…死了', '… to death, extremely', 'Strong and casual, after a feeling or an adjective: 累死了, 餓死了, 高興死了.', '死了', `
        I'm dead tired. | 我累死了。 | Wǒ lèi sǐ le.
        It's terribly hot today. | 今天熱死了。 | Jīntiān rè sǐ le.
        I'm starving! | 我/快要/餓/死了！ | Wǒ/kuàiyào/è/sǐ le! | 我餓死了;我快餓死了
        The homework is a pain: there's so much of it. | 功課/多/死了。 | Gōngkè/duō/sǐ le. | 作業多死了
        It's terribly noisy here. | 這裡/吵/死了。 | Zhèlǐ/chǎo/sǐ le.
        She has such a good figure, I'm green with envy. | 她的身材真好，我羨慕死了。 | Tā de shēncái zhēn hǎo, wǒ xiànmù sǐ le.
        I'm terribly nervous. | 我緊張死了。 | Wǒ jǐnzhāng sǐ le.
        He was happy to death when he was elected mayor. | 他當選市長，高興死了。 | Tā dāngxuǎn shìzhǎng, gāoxìng sǐ le.
        This leaflet is ugly as sin. | 這張傳單醜死了。 | Zhè zhāng chuándān chǒu sǐ le.
        Traffic is terrible and I'm furious. | 又塞車，我氣死了。 | Yòu sāichē, wǒ qì sǐ le.`],
      ['you-lai', '由…來…', 'it’s … who does it', '由 names the one responsible, 來 the task. A little formal: meetings, elections, plans.', '由.*來', `
        Let me do the introduction. | 由我來介紹。 | Yóu wǒ lái jièshào.
        The president is chosen by the people. | 總統由人民來選。 | Zǒngtǒng yóu rénmín lái xuǎn.
        Let the teacher decide. | 由/老師/來/決定。 | Yóu/lǎoshī/lái/juédìng. | 由老師來決定吧
        This matter is for him to handle. | 這件/事/由/他/來/做。 | Zhè jiàn/shì/yóu/tā/lái/zuò. | 這件事由他來處理 | 由他來做這件事
        The boss will explain. | 由/老闆/來/說明。 | Yóu/lǎobǎn/lái/shuōmíng.
        You arrange the time. | 時間由你來安排。 | Shíjiān yóu nǐ lái ānpái. | 由你來安排時間
        The mayor will answer. | 由市長來回答。 | Yóu shìzhǎng lái huídá.
        Who will support the candidate? Let us do it. | 由我們來支持這個候選人。 | Yóu wǒmen lái zhīchí zhège hòuxuǎnrén.
        I'll hand out the leaflets. | 傳單由我來發。 | Chuándān yóu wǒ lái fā. | 由我來發傳單
        You choose the restaurant. | 餐廳由你來選。 | Cāntīng yóu nǐ lái xuǎn. | 由你來選餐廳`]
    ]],
    ['HISTORY & BALL GAMES', 'THEN AND NOW, WIN AND LOSE', '11–12', '“Each their own”, “one after another”, “starting from”, “if it weren’t for”, “at the drop of a hat”.', [
      ['ge-ge', '各V各的', 'each does their own', 'Two or more people, each separately. The same verb stands after both 各: 各吃各的, 各走各的.', '各(.)各的', `
        We each paid for ourselves. | 我們各付各的。 | Wǒmen gè fù gè de.
        They don't talk: each reads their own thing. | 他們不說話，各看各的。 | Tāmen bù shuō huà, gè kàn gè de.
        Let's each go our own way. | 我們/各走各的/吧。 | Wǒmen/gè zǒu gè de/ba.
        The students each write their own. | 學生/都/各寫各的。 | Xuéshēng/dōu/gè xiě gè de. | 學生各寫各的
        Today we each eat our own food. | 我們/今天/各吃各的。 | Wǒmen/jīntiān/gè chī gè de. | 今天我們各吃各的 | 今天我們各吃各的
        They don't cooperate: each plays their own game. | 他們不合作，各打各的。 | Tāmen bù hézuò, gè dǎ gè de.
        The two teams each practise on their own. | 兩個球隊各練各的。 | Liǎng ge qiúduì gè liàn gè de.
        The two governments each talk without listening. | 兩個政府各說各的。 | Liǎng ge zhèngfǔ gè shuō gè de.
        We'll each buy our own tickets. | 票我們各買各的。 | Piào wǒmen gè mǎi gè de. | 我們的票各買各的
        They live in the same flat, but each lives their own life. | 他們住在一起，可是各過各的。 | Tāmen zhù zài yìqǐ, kěshì gè guò gè de.`],
      ['yi-bi-yi', '一M比一M…', 'more and more, one after the other', 'Each one beats the one before: 一天比一天, 一個比一個. The measure word is the same both times.', '一(.)比一\\1', `
        It gets colder day by day. | 天氣一天比一天冷。 | Tiānqì yì tiān bǐ yì tiān lěng.
        Each game is more exciting than the last. | 比賽一場比一場精彩。 | Bǐsài yì chǎng bǐ yì chǎng jīngcǎi.
        He's getting better day by day. | 他/一天/比/一天/健康。 | Tā/yì tiān/bǐ/yì tiān/jiànkāng.
        The questions get harder one after another. | 問題/一個/比/一個/難。 | Wèntí/yí ge/bǐ/yí ge/nán.
        My Chinese is getting better year by year. | 我的/中文/一年/比/一年/好。 | Wǒ de/Zhōngwén/yì nián/bǐ/yì nián/hǎo.
        The players are each taller than the last. | 球員一個比一個高。 | Qiúyuán yí ge bǐ yí ge gāo.
        The economy is getting better year by year. | 經濟一年比一年好。 | Jīngjì yì nián bǐ yì nián hǎo.
        The war is getting more serious day by day. | 戰爭一天比一天嚴重。 | Zhànzhēng yì tiān bǐ yì tiān yánzhòng.
        The students are each more polite than the last. | 學生一個比一個有禮貌。 | Xuéshēng yí ge bǐ yí ge yǒu lǐmào.
        Baseball tickets get more expensive year by year. | 棒球票一年比一年貴。 | Bàngqiú piào yì nián bǐ yì nián guì.`],
      ['cong-qi', '從…起', 'starting from …', 'The point where something begins, and it goes on from there. 從…開始 is the everyday version.', '從.*起', `
        From today on, I'll get up early. | 從今天起，我要早起床。 | Cóng jīntiān qǐ, wǒ yào zǎo qǐchuáng.
        From next week on, there's no class. | 從下個星期起，我們不上課。 | Cóng xià ge xīngqí qǐ, wǒmen bú shàngkè.
        From tomorrow on, I won't drink coffee. | 從/明天/起，/我/不喝/咖啡。 | Cóng/míngtiān/qǐ,/wǒ/bù hē/kāfēi. | 從明天起我不喝咖啡了 | 我從明天起不喝咖啡
        From now on, I'll save money. | 從/現在/起，/我/要/存錢。 | Cóng/xiànzài/qǐ,/wǒ/yào/cúnqián. | | 我從現在起要存錢
        From this month on, things will get more expensive. | 從/這個月/起，/東西/會/變貴。 | Cóng/zhège yuè/qǐ,/dōngxi/huì/biàn guì. | | 東西從這個月起會變貴
        From that year on, there was a democratic government. | 從那年起，就有了民主政府。 | Cóng nà nián qǐ, jiù yǒu le mínzhǔ zhèngfǔ.
        The team has had a new coach since last year. | 從去年起，球隊有新教練。 | Cóng qùnián qǐ, qiúduì yǒu xīn jiàoliàn. | 球隊從去年起有新教練
        From this year on, the government will reform. | 從今年起，政府要改革。 | Cóng jīnnián qǐ, zhèngfǔ yào gǎigé. | 政府從今年起要改革
        The government announced that, from May, it's free. | 政府宣布，從五月起免費。 | Zhèngfǔ xuānbù, cóng wǔ yuè qǐ miǎnfèi.
        From today on, I won't give up. | 從今天起，我不會放棄。 | Cóng jīntiān qǐ, wǒ bú huì fàngqì.`],
      ['yaobushi', '要不是…，就…', 'if it weren’t for …', 'Something did happen; without it things would have gone differently.', '要不是', `
        If it weren't for you, we'd have lost. | 要不是你，我們就輸了。 | Yàobúshì nǐ, wǒmen jiù shū le.
        If it weren't for the rain, we'd have gone to the game. | 要不是下雨，我們就去看比賽了。 | Yàobúshì xiàyǔ, wǒmen jiù qù kàn bǐsài le.
        If it weren't for him, I'd have given up. | 要不是/他，/我/就/放棄了。 | Yàobúshì/tā,/wǒ/jiù/fàngqì le. | 要不是他我早就放棄了
        If it weren't for the traffic, I wouldn't be late. | 要不是/塞車，/我/就/不會/遲到。 | Yàobúshì/sāichē,/wǒ/jiù/bú huì/chídào. | 要不是塞車我不會遲到
        If I weren't sick, I'd go. | 要不是/生病，/我/就/去了。 | Yàobúshì/shēngbìng,/wǒ/jiù/qù le. | 要不是我生病我就去了
        If it weren't for the referee, we'd have won. | 要不是裁判，我們就贏了。 | Yàobúshì cáipàn, wǒmen jiù yíng le.
        If it weren't for the war, he wouldn't have left. | 要不是戰爭，他就不會離開。 | Yàobúshì zhànzhēng, tā jiù bú huì líkāi.
        If the coach hadn't agreed, I couldn't have played. | 要不是教練同意，我就不能參加。 | Yàobúshì jiàoliàn tóngyì, wǒ jiù bù néng cānjiā.
        If he hadn't committed a foul, his team would have won. | 要不是他犯規，他們就贏了。 | Yàobúshì tā fànguī, tāmen jiù yíng le.
        If it weren't for my parents, I wouldn't have a future. | 要不是爸媽，我就沒有將來。 | Yàobúshì bàmā, wǒ jiù méiyǒu jiānglái.`],
      ['dongbudong', '動不動就…', 'at the slightest thing', 'Someone does it far too easily and too often; the speaker isn’t happy about it.', '動不動就', `
        He gets angry at the slightest thing. | 他動不動就生氣。 | Tā dòng bu dòng jiù shēngqì.
        It rains here at any moment. | 這裡動不動就下雨。 | Zhèlǐ dòng bu dòng jiù xiàyǔ.
        She cries at the slightest thing. | 她/動不動/就/哭。 | Tā/dòng bu dòng/jiù/kū.
        He's late at every opportunity. | 他/動不動/就/遲到。 | Tā/dòng bu dòng/jiù/chídào.
        My computer breaks at the slightest thing. | 我的/電腦/動不動/就/壞掉。 | Wǒ de/diànnǎo/dòng bu dòng/jiù/huài diào. | 我的電腦動不動就壞了
        The coach scolds people at the slightest thing. | 教練動不動就罵人。 | Jiàoliàn dòng bu dòng jiù mà rén.
        He wants to give up at the slightest thing. | 他動不動就想放棄。 | Tā dòng bu dòng jiù xiǎng fàngqì.
        That player fouls at every opportunity. | 那個球員動不動就犯規。 | Nàge qiúyuán dòng bu dòng jiù fànguī.
        He pretends to be sick at every opportunity. | 他動不動就假裝生病。 | Tā dòng bu dòng jiù jiǎzhuāng shēngbìng.
        The fans get excited at the slightest thing. | 球迷動不動就很興奮。 | Qiúmí dòng bu dòng jiù hěn xīngfèn.`]
    ]],
    ['HOLIDAYS & TRAVEL', 'FESTIVALS, FAR AWAY', '13–14', '“While you can”, “only if”, “if … any longer”, “don’t tell me”, “perhaps”, “on the way”.', [
      ['chenzhe', '趁(著)…', 'while (the chance is there)', 'Use a good moment before it passes: 趁年輕, 趁熱, 趁現在.', '趁', `
        Eat it while it's hot. | 趁熱吃。 | Chèn rè chī.
        Travel more while you're young. | 趁年輕多去旅行。 | Chèn niánqīng duō qù lǚxíng.
        Let's go now, while the weather is good. | 趁/天氣/好，/我們/走/吧。 | Chèn/tiānqì/hǎo,/wǒmen/zǒu/ba. | 趁天氣好我們出去吧 | 我們趁天氣好走吧
        Rest while you can. (now) | 趁/現在/休息/一下。 | Chèn/xiànzài/xiūxí/yíxià. | 你趁現在休息一下
        Ask him while he's here. | 趁/他/在，/快/問他。 | Chèn/tā/zài,/kuài/wèn tā. | 趁他在這裡快問他 |
        I'll go home over the holiday. (use the chance) | 我趁過節回家。 | Wǒ chèn guòjié huí jiā. | 趁過節我要回家
        I'll apply for a passport while I have time. | 趁有時間，我去辦護照。 | Chèn yǒu shíjiān, wǒ qù bàn hùzhào. | 我趁有時間去辦護照
        Buy it while it's cheap. | 趁現在便宜，快去買。 | Chèn xiànzài piányi, kuài qù mǎi. | 趁便宜快去買
        Enjoy it while the sun is out. | 趁有太陽，出去享受一下。 | Chèn yǒu tàiyáng, chūqù xiǎngshòu yíxià.
        Queue now while there are few people. | 趁人少，我們去排隊。 | Chèn rén shǎo, wǒmen qù páiduì. | 我們趁人少去排隊`],
      ['zhiyou-cai', '只有…才…', 'only if … (nothing else will do)', 'The one condition that works. Compare 只要…就…: that is enough, but other ways may work too.', '只有.*才', `
        Only at New Year does the whole family eat together. | 只有過年，全家才一起吃飯。 | Zhǐyǒu guònián, quánjiā cái yìqǐ chīfàn.
        You can only enter with a visa. | 只有拿到簽證，才可以去。 | Zhǐyǒu ná dào qiānzhèng, cái kěyǐ qù.
        Only you can help me. | 只有/你/才能/幫/我。 | Zhǐyǒu/nǐ/cái néng/bāng/wǒ. | 只有你才可以幫我
        I only have time on weekends. | 只有/週末，/我/才/有空。 | Zhǐyǒu/zhōumò,/wǒ/cái/yǒu kòng. | 只有週末我才有時間 | 我只有週末才有空
        Only hard work leads to success. | 只有/努力，/才/會/成功。 | Zhǐyǒu/nǔlì,/cái/huì/chénggōng. | 只有努力才能成功
        I only send her flowers on Valentine's Day. | 只有情人節，我才送她花。 | Zhǐyǒu Qíngrénjié, wǒ cái sòng tā huā. | 我只有情人節才送她花
        You can only see pandas at the zoo. | 只有在動物園才看得到熊貓。 | Zhǐyǒu zài dòngwùyuán cái kàn de dào xióngmāo.
        Only with a credit card can you book a room. | 只有用信用卡才能訂房間。 | Zhǐyǒu yòng xìnyòngkǎ cái néng dìng fángjiān.
        You only learn this from travelling. | 只有去旅行，才有這種知識。 | Zhǐyǒu qù lǚxíng, cái yǒu zhè zhǒng zhīshì.
        It's only safe with a guide. | 只有跟著導遊才安全。 | Zhǐyǒu gēnzhe dǎoyóu cái ānquán.`],
      ['zaibu', '再不…，就…', 'if … doesn’t happen soon', 'A warning: it hasn’t happened yet, and time is running out.', '再不.*就', `
        If you don't get up now, you'll be late. | 再不起床，就要遲到了。 | Zài bù qǐchuáng, jiù yào chídào le.
        If we don't leave now, we won't catch the plane. | 再不走，就趕不上飛機了。 | Zài bù zǒu, jiù gǎn bu shàng fēijī le.
        If you don't eat, it'll get cold. | 你/再不/吃，/就/冷了。 | Nǐ/zài bù/chī,/jiù/lěng le. | 再不吃就冷了
        If he doesn't come, I'm leaving. | 他/再不來，/我/就/走了。 | Tā/zài bù lái,/wǒ/jiù/zǒu le. | 他再不來我就要走了
        If you don't say it, I'll get angry. | 你/再不說，/我/就要/生氣了。 | Nǐ/zài bù shuō,/wǒ/jiùyào/shēngqì le. | 你再不說我就生氣了
        If you don't apply for a visa soon, it'll be too late. | 你再不辦簽證，就來不及了。 | Nǐ zài bú bàn qiānzhèng, jiù lái bu jí le. | 再不辦簽證就來不及了
        If we don't book now, the tour will be full. | 再不訂，旅行團就滿了。 | Zài bú dìng, lǚxíngtuán jiù mǎn le.
        If you don't ask for leave, the boss won't agree. | 你再不請假，老闆就不答應了。 | Nǐ zài bù qǐngjià, lǎobǎn jiù bù dāying le.
        If you don't contact her, the feeling will be gone. | 你再不跟她聯絡，感情就沒了。 | Nǐ zài bù gēn tā liánluò, gǎnqíng jiù méi le.
        If we don't queue now, there'll be no tickets. | 再不去排隊，就沒有票了。 | Zài bú qù páiduì, jiù méiyǒu piào le.`],
      ['nandao', '難道…嗎？', 'don’t tell me … / could it be …?', 'You can’t believe it. The answer you expect is no.', '難道', `
        Don't tell me you forgot today is Christmas! | 難道你忘了今天是聖誕節嗎？ | Nándào nǐ wàng le jīntiān shì Shèngdànjié ma?
        Don't you believe me? | 難道你不相信我嗎？ | Nándào nǐ bù xiāngxìn wǒ ma?
        Don't tell me you don't know! | 難道/你/不知道/嗎？ | Nándào/nǐ/bù zhīdào/ma? | 你難道不知道嗎 | 你難道不知道嗎
        Don't tell me he isn't coming! | 難道/他/不來/了/嗎？ | Nándào/tā/bù lái/le/ma? | 他難道不來了嗎 | 他難道不來了嗎
        Aren't you afraid? | 難道/你/不怕/嗎？ | Nándào/nǐ/bú pà/ma? | 你難道不怕嗎 | 你難道不怕嗎
        Don't tell me you lost your passport! | 難道你的護照丟了嗎？ | Nándào nǐ de hùzhào diū le ma? | 你的護照難道丟了嗎;難道你把護照弄丟了嗎
        Don't tell me you've never eaten a New Year's Eve dinner! | 難道你沒吃過年夜飯嗎？ | Nándào nǐ méi chī guo niányèfàn ma?
        Can the guide guarantee it's safe? (I doubt it) | 難道導遊能保證安全嗎？ | Nándào dǎoyóu néng bǎozhèng ānquán ma?
        Don't tell me you believe the ads! | 難道你相信廣告嗎？ | Nándào nǐ xiāngxìn guǎnggào ma?
        Don't you have a religion? | 難道你沒有宗教嗎？ | Nándào nǐ méiyǒu zōngjiào ma?`],
      ['shuobuding', '說不定…', 'perhaps, you never know', 'A guess that may well be right. It can open the sentence or follow the subject.', '說不定', `
        Perhaps he's queuing. | 說不定他在排隊。 | Shuōbúdìng tā zài páiduì.
        Perhaps we'll be lucky. | 說不定我們會很幸運。 | Shuōbúdìng wǒmen huì hěn xìngyùn.
        Perhaps it'll rain tomorrow. | 明天/說不定/會/下雨。 | Míngtiān/shuōbúdìng/huì/xiàyǔ. | 說不定明天會下雨 | 說不定明天會下雨
        Perhaps he's at home. | 他/說不定/在/家裡。 | Tā/shuōbúdìng/zài/jiālǐ. | 說不定他在家裡;他說不定在家 | 說不定他在家裡
        Perhaps she has already left. | 她/說不定/已經/走了。 | Tā/shuōbúdìng/yǐjīng/zǒu le. | 說不定她已經走了 | 說不定她已經走了
        Perhaps you'll see the moon tonight. | 今天晚上說不定看得到月亮。 | Jīntiān wǎnshàng shuōbúdìng kàn de dào yuèliàng. | 說不定今天晚上看得到月亮
        Perhaps the tour group is cheaper. | 旅行團說不定比較便宜。 | Lǚxíngtuán shuōbúdìng bǐjiào piányi. | 說不定旅行團比較便宜
        Perhaps you don't need a visa. | 說不定你不用辦簽證。 | Shuōbúdìng nǐ búyòng bàn qiānzhèng. | 你說不定不用辦簽證
        Perhaps the atmosphere is better on New Year's Eve. | 說不定除夕的氣氛比較好。 | Shuōbúdìng Chúxì de qìfēn bǐjiào hǎo. | 除夕的氣氛說不定比較好
        Perhaps the boss will let you take leave. | 老闆說不定會讓你請假。 | Lǎobǎn shuōbúdìng huì ràng nǐ qǐngjià. | 說不定老闆會讓你請假`],
      ['shunbian', '順便…', 'while you’re at it, on the way', 'A second, smaller thing done along with the main one.', '順便', `
        I'm going to the post office. I'll buy stamps on the way. | 我去郵局，順便買郵票。 | Wǒ qù yóujú, shùnbiàn mǎi yóupiào.
        When you go out, take the trash with you. | 你出去的時候，順便丟垃圾。 | Nǐ chūqù de shíhou, shùnbiàn diū lèsè.
        I'm going out for dinner, and I'll buy coffee on the way. | 我/去吃飯，/順便/買/咖啡。 | Wǒ/qù chīfàn,/shùnbiàn/mǎi/kāfēi. | 我出去吃飯順便買咖啡
        Help me buy some water while you're at it. | 你/順便/幫我/買/水。 | Nǐ/shùnbiàn/bāng wǒ/mǎi/shuǐ. | 順便幫我買水
        I'm in Taipei for work, and I'll see a friend while I'm there. | 我/去台北/工作，/順便/看朋友。 | Wǒ/qù Táiběi/gōngzuò,/shùnbiàn/kàn péngyou.
        Contact the guide while you're at it. | 你順便跟導遊聯絡一下。 | Nǐ shùnbiàn gēn dǎoyóu liánluò yíxià. | 順便跟導遊聯絡一下
        I'm going to the bank, and I'll ask about a credit card. | 我去銀行，順便問信用卡的事。 | Wǒ qù yínháng, shùnbiàn wèn xìnyòngkǎ de shì.
        I'll go to the zoo, and take photos while I'm there. | 我去動物園，順便拍照。 | Wǒ qù dòngwùyuán, shùnbiàn pāizhào.
        When you buy food for the festival, get some sweets too. | 過節買菜，順便買一點糖。 | Guòjié mǎi cài, shùnbiàn mǎi yìdiǎn táng.
        We're visiting Dad's family for New Year's Eve, and sightseeing too. | 我們除夕回老家，順便去玩。 | Wǒmen Chúxì huí lǎojiā, shùnbiàn qù wán.`]
    ]]
  ];

  const WORDS = [
    ['DORM & DINNER', `電梯 diàntī elevator lift; 樓梯 lóutī stairs staircase; 夾克 jiákè jacket; 口音 kǒuyīn accent; 照顧 zhàogù to_look_after to_take_care_of; 有趣 yǒuqù interesting fun; 行李 xínglǐ luggage baggage; 雜誌 zázhì magazine; 鼓勵 gǔlì to_encourage; 關心 guānxīn to_care_about; 文化 wénhuà culture; 受不了 shòu_bu_liǎo can't_stand_it can't_bear_it; 新生 xīnshēng freshman new_student; 地圖 dìtú map; 菜單 càidān menu; 客人 kèrén guest visitor; 餐廳 cāntīng restaurant; 辣 là spicy; 水餃 shuǐjiǎo dumplings boiled_dumplings; 習慣 xíguàn to_be_used_to habit; 留學 liúxué to_study_abroad; 帳單 zhàngdān bill; 服務生 fúwùshēng waiter waitress; 湯 tāng soup`],
    ['ROOM & ROAD', `房東 fángdōng landlord landlady; 房租 fángzū rent; 物價 wùjià prices_(cost_of_living) cost_of_living; 交通 jiāotōng transportation transport; 環境 huánjìng environment surroundings; 生活 shēnghuó life daily_life; 獎學金 jiǎngxuéjīn scholarship; 成績 chéngjī grades marks; 學費 xuéfèi tuition tuition_fees; 申請 shēnqǐng to_apply_for; 網站 wǎngzhàn website; 下載 xiàzài to_download; 合租 hézū to_share_a_flat to_rent_together; 約會 yuēhuì date_(meeting) appointment; 教室 jiàoshì classroom; 教授 jiàoshòu professor; 計畫 jìhuà plan; 颱風 táifēng typhoon; 地震 dìzhèn earthquake; 高速公路 gāosù_gōnglù highway freeway|motorway; 鐵路 tiělù railway railroad; 沙漠 shāmò desert; 人口 rénkǒu population; 農業 nóngyè farming agriculture; 發展 fāzhǎn to_develop; 參觀 cānguān to_visit_(a_place) to_tour; 博物館 bówùguǎn museum; 適合 shìhé to_suit to_be_suitable; 辛苦 xīnkǔ hard_(work) exhausting; 年輕人 niánqīngrén young_people`],
    ['SKY & SCORES', `氣候 qìhòu climate; 氣溫 qìwēn air_temperature temperature; 濕 shī humid wet; 颳風 guāfēng windy to_blow; 暖和 nuǎnhuo warm; 適應 shìyìng to_adapt to_adjust; 咳嗽 késòu cough; 發燒 fāshāo fever; 新鮮 xīnxiān fresh; 水果 shuǐguǒ fruit; 想家 xiǎngjiā homesick; 冷氣 lěngqì air_conditioning air_conditioner; 及格 jígé to_get_a_passing_grade to_score_60_or_more; 考卷 kǎojuàn test_paper exam_paper; 複習 fùxí to_review_(lessons) to_revise; 無聊 wúliáo boring bored; 輕鬆 qīngsōng relaxed; 其實 qíshí actually; 討論 tǎolùn to_discuss; 題目 tímù topic; 報告 bàogào report; 倒楣 dǎoméi unlucky; 助教 zhùjiào teaching_assistant; 文法 wénfǎ grammar; 記住 jìzhù to_remember to_memorize`],
    ['STUDY & SALARY', `壓力 yālì pressure stress; 競爭 jìngzhēng competition to_compete; 激烈 jīliè fierce intense; 私立 sīlì private_(school); 公立 gōnglì public_(school); 博士 bóshì PhD doctor_of_philosophy; 注意 zhùyì to_pay_attention; 理想 lǐxiǎng dream_(goal) ideal; 論文 lùnwén thesis dissertation; 錄取 lùqǔ to_admit_(a_student); 當兵 dāngbīng to_do_military_service; 公平 gōngpíng fair; 熱門 rèmén popular; 家教 jiājiào private_tutor tutor; 賺 zhuàn to_earn; 存錢 cúnqián to_save_up; 零用錢 língyòngqián pocket_money allowance; 小費 xiǎofèi tip_(money); 店員 diànyuán shop_clerk clerk; 小氣 xiǎoqì stingy; 請客 qǐngkè to_treat_someone; 鬧鐘 nàozhōng alarm_clock; 罵 mà to_scold; 社會 shèhuì society; 代班 dàibān to_cover_a_shift; 叫醒 jiàoxǐng to_wake_someone_up`],
    ['LOOKS & VOTES', `打扮 dǎbàn to_dress_up; 身材 shēncái figure_(body) build; 個性 gèxìng personality character; 態度 tàidù attitude; 羨慕 xiànmù to_envy; 討厭 tǎoyàn to_dislike to_hate; 帥 shuài handsome; 醜 chǒu ugly; 外表 wàibiǎo appearance looks; 溫柔 wēnróu gentle tender; 明星 míngxīng star_(celebrity) celebrity; 選舉 xuǎnjǔ election; 投票 tóupiào to_vote; 支持 zhīchí to_support; 總統 zǒngtǒng president; 候選人 hòuxuǎnrén candidate; 政治 zhèngzhì politics; 當選 dāngxuǎn to_be_elected; 道歉 dàoqiàn to_apologize to_apologise; 安排 ānpái to_arrange; 傳單 chuándān leaflet flyer; 市長 shìzhǎng mayor; 直接 zhíjiē directly direct`],
    ['NATIONS & GAMES', `戰爭 zhànzhēng war; 政府 zhèngfǔ government; 民主 mínzhǔ democratic democracy; 經濟 jīngjì economy; 改革 gǎigé reform to_reform; 放棄 fàngqì to_give_up; 將來 jiānglái future; 宣布 xuānbù to_announce; 嚴重 yánzhòng serious_(bad) severe; 禮貌 lǐmào manners politeness; 比賽 bǐsài match_(game) contest; 球隊 qiúduì team_(sports); 球員 qiúyuán player_(ball_games); 贏 yíng to_win; 輸 shū to_lose_(a_game); 教練 jiàoliàn coach; 裁判 cáipàn referee umpire; 精彩 jīngcǎi exciting_to_watch brilliant; 興奮 xīngfèn excited; 合作 hézuò to_cooperate to_work_together; 犯規 fànguī to_commit_a_foul foul; 假裝 jiǎzhuāng to_pretend; 棒球 bàngqiú baseball`],
    ['FEASTS & TRIPS', `過節 guòjié to_celebrate_a_festival; 除夕 Chúxì Lunar_New_Year's_Eve Chinese_New_Year's_Eve; 年夜飯 niányèfàn New_Year's_Eve_dinner; 情人節 Qíngrénjié Valentine's_Day; 聖誕節 Shèngdànjié Christmas; 廣告 guǎnggào advertisement ad|commercial; 信用卡 xìnyòngkǎ credit_card; 宗教 zōngjiào religion; 氣氛 qìfēn atmosphere; 感情 gǎnqíng feelings affection; 享受 xiǎngshòu to_enjoy; 相信 xiāngxìn to_believe; 護照 hùzhào passport; 簽證 qiānzhèng visa; 導遊 dǎoyóu tour_guide guide; 旅行團 lǚxíngtuán tour_group; 請假 qǐngjià to_ask_for_leave to_take_leave; 保證 bǎozhèng to_guarantee; 安全 ānquán safe safety; 動物園 dòngwùyuán zoo; 幸運 xìngyùn lucky; 排隊 páiduì to_queue to_line_up; 月亮 yuèliàng moon; 太陽 tàiyáng sun; 知識 zhīshì knowledge`]
  ];

  // Characters that two of these words share: [meaning, words where it means something else], as in content-map.js, whose lines count here too.
  const LINES = {
    梯: ['steps'], 口: ['mouth'], 照: ['to shine on, to look after', '護照'], 行: ['to travel, to go'], 文: ['writing, culture'], 受: ['to receive, to bear'],
    新: ['new'], 生: ['to live, to be born; a person who studies or serves'], 地: ['land, ground'], 單: ['a list, a sheet'], 客: ['guest'], 水: ['water'],
    租: ['to rent'], 物: ['thing'], 費: ['a fee'], 請: ['to ask, to invite'], 合: ['to fit together'], 教: ['to teach, a teaching'], 風: ['wind'],
    發: ['to send out, to come out'], 博: ['wide, plentiful'], 適: ['to suit'], 輕: ['light, not heavy'], 氣: ['air, weather', '小氣'], 候: ['season, weather', '候選人'],
    溫: ['warm, temperature'], 想: ['to think, to long for'], 家: ['home'], 討: ['to look into', '討厭'], 論: ['to discuss'], 告: ['to announce'], 爭: ['to fight over'],
    立: ['to set up'], 當: ['to serve as'], 用: ['to use'], 小: ['small'], 員: ['member of a staff or team'], 選: ['to choose'], 政: ['public affairs'], 安: ['settled, safe'],
    排: ['to put in order'], 球: ['ball'], 隊: ['a line of people, a team'], 假: ['not real', '請假'], 節: ['festival'], 情: ['feelings'], 信: ['to trust'], 證: ['proof'], 公: ['public'], 會: ['to meet']
  };

  window.SP_ADD_BOOK(3, LEVELS, WORDS, LINES, [9, 9, 9, 8, 8, 8, 8]);
})();
