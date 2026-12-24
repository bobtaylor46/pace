/* SPEAKPACE // BOOK 5: grammar and words of lessons 1–20 of 實用視聽華語 5 (Practical Audio-Visual Chinese 5), two lessons a level.
 * Only the words and the structures come from the book. The sentences are the lab's own: don't copy the book's here.
 * The format is described at the top of content-book3.js.
 */
(function () {
  const LEVELS = [
    ['BARGAINS & NEW YEAR', 'CHEAP WATCHES, RED PAPER', '1–2', '“Merely”, “not only … the others too”, “let alone”, “as for”, and “every single one that …”.', [
      ['zhibuguo', '只不過…而已', 'merely, only … that’s all', 'It plays something down: it’s no more than that. 而已 closes the sentence.', '只不過.*而已', `
        It's merely a small flaw. | 這只不過是小瑕疵而已。 | Zhè zhǐbúguò shì xiǎo xiácī éryǐ.
        I'm only ten minutes late! | 我只不過遲到十分鐘而已！ | Wǒ zhǐbúguò chídào shí fēnzhōng éryǐ!
        It's only a legend. | 這/只不過/是/傳說/而已。 | Zhè/zhǐbúguò/shì/chuánshuō/éryǐ.
        I'm only joking. | 我/只不過/開玩笑/而已。 | Wǒ/zhǐbúguò/kāi wánxiào/éryǐ. | 我只不過是開玩笑而已
        We're merely friends. | 我們/只不過/是朋友/而已。 | Wǒmen/zhǐbúguò/shì péngyou/éryǐ.
        She only bought one album. | 她/只不過/買了/一張專輯/而已。 | Tā/zhǐbúguò/mǎi le/yì zhāng zhuānjí/éryǐ.
        I only wanted to ask the price. | 我只不過想問價錢而已。 | Wǒ zhǐbúguò xiǎng wèn jiàqián éryǐ. | 我只不過想問多少錢而已
        The difference is merely fifty dollars. | 差別只不過是五十塊而已。 | Chābié zhǐbúguò shì wǔshí kuài éryǐ.
        At first I thought it was only a cold. | 起初我以為只不過是感冒而已。 | Qǐchū wǒ yǐwéi zhǐbúguò shì gǎnmào éryǐ. | 我起初以為只不過是感冒而已
        I only stayed up late two days in a row. | 我只不過連續熬夜兩天而已。 | Wǒ zhǐbúguò liánxù áoyè liǎng tiān éryǐ.`],
      ['buguang', '不光是…，其他…也…', 'not only …, the others … too', 'Start with one case, then widen it to all the rest.', '不光是.*其他.*也', `
        Not only this watch: the others are counterfeits too. | 不光是這隻手錶，其他的也是仿冒品。 | Bùguāng shì zhè zhī shǒubiǎo, qítā de yě shì fǎngmàopǐn.
        Not only me: other people find it expensive too. | 不光是我，其他人也覺得貴。 | Bùguāng shì wǒ, qítā rén yě juéde guì.
        Not only the elevator: other machines often break down too. | 不光是電梯，/其他機器/也/常常/故障。 | Bùguāng shì diàntī,/qítā jīqì/yě/chángcháng/gùzhàng.
        Not only Taipei: other cities have traffic jams too. | 不光是台北，/其他城市/也/會塞車。 | Bùguāng shì Táiběi,/qítā chéngshì/yě/huì sāichē. | 不光是台北其他城市也塞車;不光是台北其他的城市也會塞車
        Not only students: other people can apply too. | 不光是學生，/其他人/也/可以申請。 | Bùguāng shì xuéshēng,/qítā rén/yě/kěyǐ shēnqǐng. | 不光是學生其他人也能申請
        Not only this album: her other songs are good too. | 不光是這張專輯，她其他的歌也很好聽。 | Bùguāng shì zhè zhāng zhuānjí, tā qítā de gē yě hěn hǎotīng.
        Not only the rice balls: the other snacks are tasty too. | 不光是湯圓，其他點心也很好吃。 | Bùguāng shì tāngyuán, qítā diǎnxīn yě hěn hǎochī. | 不光是湯圓其他的點心也很好吃
        Not only department stores: other shops give receipts too. | 不光是百貨公司，其他商店也會給統一發票。 | Bùguāng shì bǎihuò gōngsī, qítā shāngdiàn yě huì gěi tǒngyī fāpiào. | 不光是百貨公司其他商店也給統一發票
        Not only here: other residential areas are noisy too. | 不光是這裡，其他住宅區也很吵。 | Bùguāng shì zhèlǐ, qítā zhùzháiqū yě hěn chǎo.
        Not only the Lantern Festival: other holidays are lively too. | 不光是元宵節，其他節日也很熱鬧。 | Bùguāng shì Yuánxiāojié, qítā jiérì yě hěn rènào.`],
      ['hekuang', '…，何況…', 'let alone; and besides', 'After 都 it means “let alone”. After a reason it adds an even better one: “and besides”.', '何況', `
        Even adults can't do it, let alone children. | 大人都不會，何況是小孩。 | Dàrén dōu bú huì, hékuàng shì xiǎohái. | 大人都不會何況小孩
        Don't buy it. It's expensive, and besides, it has a flaw. | 別買了，很貴，何況還有瑕疵。 | Bié mǎi le, hěn guì, hékuàng hái yǒu xiácī.
        Even teachers make mistakes, let alone students. | 老師/都/會錯，/何況/是學生。 | Lǎoshī/dōu/huì cuò,/hékuàng/shì xuéshēng. | 老師都會錯何況學生
        Let's take a taxi. It's late, and besides, it's raining. | 坐計程車吧，/很晚了，/何況/又下雨。 | Zuò jìchéngchē ba,/hěn wǎn le,/hékuàng/yòu xiàyǔ. | 坐計程車吧很晚了何況下雨了;坐計程車吧很晚了何況還下雨
        He can't even run two kilometers, let alone ten. | 他/兩公里/都跑不完，/何況/是十公里。 | Tā/liǎng gōnglǐ/dōu pǎo bu wán,/hékuàng/shì shí gōnglǐ. | 他兩公里都跑不完何況十公里
        Even Taiwanese people get lost, let alone foreigners. | 台灣人都會迷路，何況是外國人。 | Táiwān rén dōu huì mílù, hékuàng shì wàiguó rén. | 台灣人都會迷路何況外國人
        This phone is cheap, and besides, it has a warranty. | 這支手機很便宜，何況還有保證書。 | Zhè zhī shǒujī hěn piányi, hékuàng hái yǒu bǎozhèngshū.
        Even I don't understand (by listening), let alone him. | 我都聽不懂，何況是他。 | Wǒ dōu tīng bu dǒng, hékuàng shì tā. | 我都聽不懂何況他
        I don't want to go out. I'm tired, and besides, it's cold. | 我不想出門，我很累，何況又很冷。 | Wǒ bù xiǎng chūmén, wǒ hěn lèi, hékuàng yòu hěn lěng. | 我不想出門我很累何況很冷
        Use a courier: the efficiency is high, and besides, it isn't expensive. | 用快遞吧，效率高，何況也不貴。 | Yòng kuàidì ba, xiàolǜ gāo, hékuàng yě bú guì. | 用快遞吧效率很高何況也不貴`],
      ['zhiyu', '至於…，…', 'as for …', 'It turns to a new topic, related to the last one.', '至於', `
        As for the price, we can discuss it again. | 至於價錢，我們可以再討論。 | Zhìyú jiàqián, wǒmen kěyǐ zài tǎolùn.
        As for the lunar calendar, I still can't read it. | 至於陰曆，我還看不懂。 | Zhìyú yīnlì, wǒ hái kàn bu dǒng.
        As for the time, I'll tell you tomorrow. | 至於時間，/我/明天/再告訴你。 | Zhìyú shíjiān,/wǒ/míngtiān/zài gàosu nǐ. | 至於時間我明天告訴你 | 至於時間明天我再告訴你
        As for him, I don't know. | 至於他，/我/就/不知道了。 | Zhìyú tā,/wǒ/jiù/bù zhīdào le. | 至於他我不知道;至於他我就不知道
        I'll buy the cake. As for drinks, you decide. | 我買蛋糕，/至於飲料，/你/決定。 | Wǒ mǎi dàngāo,/zhìyú yǐnliào,/nǐ/juédìng. | 我買蛋糕至於飲料你來決定
        As for the New Year's money, save it first. | 至於壓歲錢，先存起來吧。 | Zhìyú yāsuìqián, xiān cún qǐlái ba. | 至於壓歲錢先存起來
        The shop can repair it. As for the cost, you have to ask first. | 店裡可以修理，至於費用，要先問。 | Diàn lǐ kěyǐ xiūlǐ, zhìyú fèiyòng, yào xiān wèn.
        As for the spring couplets, Grandpa writes them himself. | 至於春聯，爺爺會自己寫。 | Zhìyú chūnlián, yéye huì zìjǐ xiě. | 至於春聯爺爺自己寫
        Today we go home for the family reunion. As for tomorrow, there's no plan yet. | 今天回家團圓，至於明天，還沒有計畫。 | Jīntiān huí jiā tuányuán, zhìyú míngtiān, hái méiyǒu jìhuà.
        As for lantern riddles, they're too hard for me. | 至於燈謎，對我來說太難了。 | Zhìyú dēngmí, duì wǒ lái shuō tài nán le.`],
      ['fanshi', '凡是…都…', 'every … that, whoever', 'A rule without exceptions: everything of this kind. 都 is needed.', '凡是.*都', `
        No counterfeit may be sold. (every counterfeit) | 凡是仿冒品都不能賣。 | Fánshì fǎngmàopǐn dōu bù néng mài.
        Everyone who comes to pay a New Year visit gets candy. | 凡是來拜年的人都有糖果。 | Fánshì lái bàinián de rén dōu yǒu tángguǒ.
        She likes everything sweet. | 凡是/甜的，/她/都/喜歡。 | Fánshì/tián de,/tā/dōu/xǐhuan.
        It's free for every student. | 凡是/學生/都/免費。 | Fánshì/xuéshēng/dōu/miǎnfèi.
        Everyone who knows him likes him. | 凡是/認識他的人/都/喜歡他。 | Fánshì/rènshì tā de rén/dōu/xǐhuan tā.
        Every product here has a warranty. | 凡是這裡的產品都有保證書。 | Fánshì zhèlǐ de chǎnpǐn dōu yǒu bǎozhèngshū.
        Grandma buys everything that's auspicious. | 凡是吉利的東西，外婆都買。 | Fánshì jílì de dōngxi, wàipó dōu mǎi. | 凡是吉利的東西外婆都會買
        Everyone who wins the lottery has to pay taxes. | 凡是中獎的人都要繳稅。 | Fánshì zhòngjiǎng de rén dōu yào jiǎoshuì.
        I eat every dish he cooks. | 凡是他做的菜，我都吃。 | Fánshì tā zuò de cài, wǒ dōu chī. | 凡是他煮的菜我都吃
        Everyone greedy for bargains gets tricked. | 凡是貪便宜的人都會被騙。 | Fánshì tān piányi de rén dōu huì bèi piàn. | 凡是貪便宜的人都被騙`]
    ]],
    ['LEARNING & JOURNEYS', 'LIFELONG STUDENT, LOST WALLET', '3–4', '“How can one …”, “tends to”, “thought … but actually”, “all at once”, and telling steps in order.', [
      ['ruhe-caineng', '如何…才能…？', 'how … in order to …', 'The formal 怎麼. 才能 says what you want to reach.', '如何.*才能', `
        How can I absorb so many new words? | 我如何才能吸收這麼多生詞？ | Wǒ rúhé cái néng xīshōu zhème duō shēngcí?
        What must we do to protect historic sites? | 我們要如何做才能保護古蹟？ | Wǒmen yào rúhé zuò cái néng bǎohù gǔjī? | 我們如何做才能保護古蹟
        How can students make progress? | 學生/如何/才能/進步？ | Xuéshēng/rúhé/cái néng/jìnbù?
        How can I cope with the pressure? | 我/如何/才能/應付/壓力？ | Wǒ/rúhé/cái néng/yìngfù/yālì?
        How must one prepare in order to pass? | 要/如何/準備/才能/及格？ | Yào/rúhé/zhǔnbèi/cái néng/jígé? | 如何準備才能及格
        How can the company raise its efficiency? | 公司如何才能提升效率？ | Gōngsī rúhé cái néng tíshēng xiàolǜ?
        How can parents be good role models? | 父母如何才能當好榜樣？ | Fùmǔ rúhé cái néng dāng hǎo bǎngyàng? | 父母如何才能當好的榜樣
        How must I search in order to find him? | 我要如何尋找才能找到他？ | Wǒ yào rúhé xúnzhǎo cái néng zhǎodào tā? | 我如何尋找才能找到他
        How can lifelong learning succeed? | 終身學習如何才能成功？ | Zhōngshēn xuéxí rúhé cái néng chénggōng?
        How must one practice in order to speak fluently? | 如何練習才能說得流利？ | Rúhé liànxí cái néng shuō de liúlì? | 要如何練習才能說得流利;如何練習才能說得很流利`],
      ['wangwang', '往往…', 'tends to, more often than not', 'What usually happens in a certain situation. For a plain “often”, without a situation, use 常常.', '往往', `
        People who are too busy tend to forget to eat. | 太忙的人往往忘記吃飯。 | Tài máng de rén wǎngwǎng wàngjì chīfàn.
        In peak season, hotels tend to be full. | 旺季的時候，飯店往往客滿。 | Wàngjì de shíhou, fàndiàn wǎngwǎng kèmǎn.
        Children tend to copy their parents' behavior. | 孩子/往往/會學/父母的行為。 | Háizi/wǎngwǎng/huì xué/fùmǔ de xíngwéi. | 孩子往往學父母的行為;小孩往往會學父母的行為
        Achievement tends to come from hard work. | 成就/往往/來自/努力。 | Chéngjiù/wǎngwǎng/láizì/nǔlì.
        Good teaching materials tend to be expensive. | 好的教材/往往/很貴。 | Hǎo de jiàocái/wǎngwǎng/hěn guì.
        He tends to work alone until very late. | 他往往獨自工作到很晚。 | Tā wǎngwǎng dúzì gōngzuò dào hěn wǎn.
        The first stage tends to be the hardest. | 第一個階段往往最難。 | Dì yī ge jiēduàn wǎngwǎng zuì nán. | 第一個階段往往是最難的
        Negative news tends to spread fast. | 負面的消息往往傳得很快。 | Fùmiàn de xiāoxí wǎngwǎng chuán de hěn kuài.
        A journey alone tends to be the most unforgettable. | 一個人的旅程往往最難忘。 | Yí ge rén de lǚchéng wǎngwǎng zuì nánwàng.
        People who rely on translation tend not to make progress. | 依賴翻譯的人往往不會進步。 | Yīlài fānyì de rén wǎngwǎng bú huì jìnbù.`],
      ['yiwei-qishi', '…以為…，其實…', '… think(s) …, but actually …', '以為 is a mistaken belief; 其實 brings the truth.', '以為.*其實', `
        I thought it was easy, but actually it's hard. | 我以為很簡單，其實很難。 | Wǒ yǐwéi hěn jiǎndān, qíshí hěn nán.
        Everyone thinks he's rich, but actually he's poor. | 大家都以為他很有錢，其實他很窮。 | Dàjiā dōu yǐwéi tā hěn yǒuqián, qíshí tā hěn qióng.
        He thought it was a thief, but actually it was a cat. | 他/以為/是竊賊，/其實/是貓。 | Tā/yǐwéi/shì qièzéi,/qíshí/shì māo. | 他以為是竊賊其實是一隻貓
        Mom thinks I'm asleep, but actually I'm reading. | 媽媽/以為/我睡了，/其實/我在看書。 | Māma/yǐwéi/wǒ shuì le,/qíshí/wǒ zài kàn shū. | 媽媽以為我睡著了其實我在看書
        I thought it was far, but actually it's five minutes on foot. | 我/以為/很遠，/其實/走路五分鐘。 | Wǒ/yǐwéi/hěn yuǎn,/qíshí/zǒulù wǔ fēnzhōng. | 我以為很遠其實走路只要五分鐘
        He thinks he has no choice, but actually he has many. | 他以為沒有選擇，其實有很多。 | Tā yǐwéi méiyǒu xuǎnzé, qíshí yǒu hěn duō. | 他以為他沒有選擇其實他有很多
        We thought she was angry, but actually she was just tired. | 我們以為她生氣了，其實她只是累了。 | Wǒmen yǐwéi tā shēngqì le, qíshí tā zhǐ shì lèi le.
        I thought his answer was positive, but actually he disagreed. | 我以為他的回答很正面，其實他不同意。 | Wǒ yǐwéi tā de huídá hěn zhèngmiàn, qíshí tā bù tóngyì.
        Visitors think this is just an old house, but actually it's a historic site. | 客人以為這只是老房子，其實是古蹟。 | Kèrén yǐwéi zhè zhǐ shì lǎo fángzi, qíshí shì gǔjī.
        I thought you knew, but actually nobody told you. | 我以為你知道，其實沒有人告訴你。 | Wǒ yǐwéi nǐ zhīdào, qíshí méiyǒu rén gàosu nǐ.`],
      ['dunshi', '頓時…', 'all at once, instantly', 'Something happens and the mood or the scene changes on the spot. Only for things that already happened.', '頓時', `
        Hearing this news, he was instantly happy. | 聽到這個消息，他頓時很開心。 | Tīngdào zhège xiāoxí, tā dùnshí hěn kāixīn.
        The power went out, and all at once the room went dark. | 停電了，房間頓時變暗。 | Tíngdiàn le, fángjiān dùnshí biàn àn.
        Seeing his wallet was gone, he was instantly anxious. | 看到/錢包不見了，/他/頓時/很焦急。 | Kàndào/qiánbāo bú jiàn le,/tā/dùnshí/hěn jiāojí.
        She began to perform, and all at once everyone went quiet. | 她/開始/演奏，/大家/頓時/安靜下來。 | Tā/kāishǐ/yǎnzòu,/dàjiā/dùnshí/ānjìng xiàlái. | 她開始演奏大家頓時安靜了
        The teacher came in, and all at once the classroom was quiet. | 老師/進來，/教室/頓時/安靜了。 | Lǎoshī/jìnlái,/jiàoshì/dùnshí/ānjìng le. | 老師進來了教室頓時安靜了
        Hearing this melody, I was instantly homesick. | 聽到這個旋律，我頓時想家了。 | Tīngdào zhège xuánlǜ, wǒ dùnshí xiǎngjiā le.
        He won, and all at once everyone got excited. | 他贏了，大家頓時興奮起來。 | Tā yíng le, dàjiā dùnshí xīngfèn qǐlái. | 他贏了大家頓時很興奮
        It started raining, and all at once there was nobody in the street. | 下雨了，街上頓時沒有人。 | Xiàyǔ le, jiē shàng dùnshí méiyǒu rén. | 下雨了街上頓時沒有人了
        After the coffee, I was instantly not tired any more. | 喝了咖啡，我頓時不累了。 | Hē le kāfēi, wǒ dùnshí bú lèi le.
        The police asked, and he instantly got nervous. | 警察一問，他頓時緊張起來。 | Jǐngchá yí wèn, tā dùnshí jǐnzhāng qǐlái. | 警察一問他頓時很緊張`],
      ['shouxian', '首先…，再…，然後…', 'first …, next …, and then …', 'For instructions and plans in three steps.', '首先.*再.*然後', `
        First call the bank, next go to the police, and then get a replacement card. | 首先打電話給銀行，再去報案，然後補辦卡片。 | Shǒuxiān dǎ diànhuà gěi yínháng, zài qù bào'àn, ránhòu bǔbàn kǎpiàn.
        First wash the rice, next add water, and then cook it. | 首先洗米，再加水，然後煮飯。 | Shǒuxiān xǐ mǐ, zài jiā shuǐ, ránhòu zhǔ fàn.
        First book tickets online, next book a hotel, and then set off. | 首先/上網訂票，/再/訂飯店，/然後/出發。 | Shǒuxiān/shàngwǎng dìng piào,/zài/dìng fàndiàn,/ránhòu/chūfā.
        First listen once, next repeat it, and then say it yourself. | 首先/聽一次，/再/跟著說，/然後/自己說。 | Shǒuxiān/tīng yí cì,/zài/gēnzhe shuō,/ránhòu/zìjǐ shuō.
        First turn on the computer, next download the file, and then send it to me. | 首先/打開電腦，/再/下載檔案，/然後/傳給我。 | Shǒuxiān/dǎkāi diànnǎo,/zài/xiàzài dǎng'àn,/ránhòu/chuán gěi wǒ.
        First look at the menu, next order, and then pay. | 首先看菜單，再點菜，然後付錢。 | Shǒuxiān kàn càidān, zài diǎn cài, ránhòu fù qián.
        First we discuss, next we decide, and then we tell the boss. | 我們首先討論，再決定，然後告訴老闆。 | Wǒmen shǒuxiān tǎolùn, zài juédìng, ránhòu gàosu lǎobǎn. | 首先我們討論再決定然後告訴老闆
        First look at the map, next ask the way, and then search slowly. | 首先看地圖，再問路，然後慢慢尋找。 | Shǒuxiān kàn dìtú, zài wèn lù, ránhòu mànmàn xúnzhǎo.
        First we visit the historic site, next we have dinner, and then we go back to the hotel. | 我們首先參觀古蹟，再吃晚飯，然後回飯店。 | Wǒmen shǒuxiān cānguān gǔjī, zài chī wǎnfàn, ránhòu huí fàndiàn. | 首先我們參觀古蹟再吃晚飯然後回飯店
        First learn to respect, next make friends, and then work together. | 首先學會尊重，再交朋友，然後一起合作。 | Shǒuxiān xuéhuì zūnzhòng, zài jiāo péngyou, ránhòu yìqǐ hézuò.`]
    ]],
    ['GAMES & GIVING', 'GOLD MEDALS, FREE TIME', '5–6', '“Without exception”, using one thing to do another, “after a good deal of …”, “whether”, and “provided that”.', [
      ['wubu', '…無不…', 'all … without exception', 'Two negatives make a strong “all”. Formal, often in writing and speeches.', '無不', `
        The athletes all, without exception, hope to get a gold medal. | 選手無不希望得到金牌。 | Xuǎnshǒu wúbù xīwàng dédào jīnpái.
        Everyone who heard this story was moved, without exception. | 聽到這個故事的人無不感動。 | Tīngdào zhège gùshì de rén wúbù gǎndòng.
        The audience was excited, without exception. | 觀眾/無不/興奮。 | Guānzhòng/wúbù/xīngfèn. | 觀眾無不很興奮
        Everyone feels honored, without exception. | 大家/無不/覺得/光榮。 | Dàjiā/wúbù/juéde/guāngróng. | 大家無不覺得很光榮
        Scientists all hope, without exception, to make a contribution. | 科學家/無不/希望/有貢獻。 | Kēxuéjiā/wúbù/xīwàng/yǒu gòngxiàn.
        The guests praise her cooking, without exception. | 客人無不誇獎她的菜。 | Kèrén wúbù kuājiǎng tā de cài.
        Everyone who took part was satisfied, without exception. | 參與的人無不滿意。 | Cānyù de rén wúbù mǎnyì.
        Parents care about their children, without exception. | 父母無不關心孩子。 | Fùmǔ wúbù guānxīn háizi. | 父母無不關心自己的孩子
        Young people of this century all use mobile phones, without exception. | 這個世紀的年輕人無不用手機。 | Zhège shìjì de niánqīng rén wúbù yòng shǒujī.
        In that game, the players all tried hard, without exception. | 那場比賽，球員無不努力。 | Nà chǎng bǐsài, qiúyuán wúbù nǔlì. | 那場比賽球員無不很努力`],
      ['yi-lai', '以…來…', 'to use … to …', 'The means stands after 以, the purpose after 來. More formal than 用.', '以.*來', `
        He uses music to relax. | 他以音樂來放鬆。 | Tā yǐ yīnyuè lái fàngsōng. | 他以音樂來放鬆自己
        People use red to symbolize good luck. | 人們以紅色來象徵幸運。 | Rénmen yǐ hóngsè lái xiàngzhēng xìngyùn.
        She uses exercise to get rid of fatigue. | 她/以運動/來/消除/疲勞。 | Tā/yǐ yùndòng/lái/xiāochú/píláo.
        They use a vote to decide. | 他們/以投票/來/決定。 | Tāmen/yǐ tóupiào/lái/juédìng.
        The teacher uses games to teach Chinese. | 老師/以遊戲/來/教/中文。 | Lǎoshī/yǐ yóuxì/lái/jiāo/Zhōngwén.
        She used a song to wish them happiness forever. | 她以一首歌來祝他們永遠快樂。 | Tā yǐ yì shǒu gē lái zhù tāmen yǒngyuǎn kuàilè.
        Many people use fishing as a pastime. | 很多人以釣魚來當消遣。 | Hěn duō rén yǐ diàoyú lái dāng xiāoqiǎn.
        They used a ceremony to open the sports meeting. | 他們以典禮來開始運動會。 | Tāmen yǐ diǎnlǐ lái kāishǐ yùndònghuì.
        This organization uses card sales to aid the poor. | 這個組織以賣卡片來援助窮人。 | Zhège zǔzhī yǐ mài kǎpiàn lái yuánzhù qióngrén.
        He uses patience to keep a harmonious atmosphere. | 他以耐心來維護和諧的氣氛。 | Tā yǐ nàixīn lái wéihù héxié de qìfēn.`],
      ['yifan', '經過一番…，終於…', 'after a good deal of …, finally …', '一番 stands before an effort that took time: 努力, 討論, 考慮 ….', '經過一番.*終於', `
        After a good deal of effort, he finally succeeded. | 經過一番努力，他終於成功了。 | Jīngguò yì fān nǔlì, tā zhōngyú chénggōng le.
        After a good deal of discussion, they finally decided. | 經過一番討論，他們終於決定了。 | Jīngguò yì fān tǎolùn, tāmen zhōngyú juédìng le.
        After a good deal of consideration, I finally said yes. | 經過一番/考慮，/我/終於/答應了。 | Jīngguò yì fān/kǎolǜ,/wǒ/zhōngyú/dāyìng le.
        After a good deal of practice, she finally learned it. | 經過一番/練習，/她/終於/學會了。 | Jīngguò yì fān/liànxí,/tā/zhōngyú/xuéhuì le.
        After a good deal of competition, he was finally admitted. | 經過一番/競爭，/他/終於/錄取了。 | Jīngguò yì fān/jìngzhēng,/tā/zhōngyú/lùqǔ le. | 經過一番競爭他終於被錄取了
        After a good deal of communication, his interpersonal relationships are finally much better. | 經過一番溝通，他的人際關係終於好多了。 | Jīngguò yì fān gōutōng, tā de rénjì guānxi zhōngyú hǎo duō le.
        After a good deal of chaos, everyone finally calmed down. | 經過一番混亂，大家終於安靜下來。 | Jīngguò yì fān hùnluàn, dàjiā zhōngyú ānjìng xiàlái. | 經過一番混亂大家終於安靜下來了
        After a good deal of checking, he finally knows what is lacking. | 經過一番檢查，他終於知道缺少什麼。 | Jīngguò yì fān jiǎnchá, tā zhōngyú zhīdào quēshǎo shénme. | 經過一番檢查他終於知道缺少什麼了
        After a good deal of searching, I finally found the key. | 經過一番尋找，我終於找到鑰匙了。 | Jīngguò yì fān xúnzhǎo, wǒ zhōngyú zhǎodào yàoshi le.
        After a good deal of effort, his grades are finally improving gradually. | 經過一番努力，他的成績終於逐漸進步了。 | Jīngguò yì fān nǔlì, tā de chéngjī zhōngyú zhújiàn jìnbù le.`],
      ['shifou', '是否…', 'whether or not', 'The formal 是不是. It stands before the verb, in a question or inside a sentence.', '是否', `
        I don't know whether he'll come. | 我不知道他是否會來。 | Wǒ bù zhīdào tā shìfǒu huì lái.
        Please check whether this method is effective. | 請檢查這個方法是否有效。 | Qǐng jiǎnchá zhège fāngfǎ shìfǒu yǒuxiào.
        Are you willing to take part? | 你/是否/願意/參與？ | Nǐ/shìfǒu/yuànyì/cānyù?
        Excuse me, do you have a reservation? | 請問/您/是否/有訂位？ | Qǐngwèn/nín/shìfǒu/yǒu dìngwèi? | 請問你是否有訂位
        I'd like to know whether he's single. | 我/想知道/他/是否/單身。 | Wǒ/xiǎng zhīdào/tā/shìfǒu/dānshēn. | 我想知道他是否是單身
        She asked me whether I needed help. | 她問我是否需要幫忙。 | Tā wèn wǒ shìfǒu xūyào bāngmáng.
        They asked me whether I have Taiwanese nationality. | 他們問我是否有台灣國籍。 | Tāmen wèn wǒ shìfǒu yǒu Táiwān guójí.
        Will this trend continue? | 這個趨勢是否會繼續？ | Zhège qūshì shìfǒu huì jìxù?
        We have to consider whether to invest. | 我們要考慮是否投資。 | Wǒmen yào kǎolǜ shìfǒu tóuzī. | 我們要考慮是否要投資
        Have you experienced life here? | 你是否體驗過這裡的生活？ | Nǐ shìfǒu tǐyàn guo zhèlǐ de shēnghuó?`],
      ['qianti', '在…的前提下', 'provided that, on condition that', 'First the condition that must hold, then what is possible.', '在.*的前提下', `
        Provided it's safe, you can go swimming. | 在安全的前提下，你們可以去游泳。 | Zài ānquán de qiántí xià, nǐmen kěyǐ qù yóuyǒng.
        He does charity work, provided it doesn't affect his job. | 他在不影響工作的前提下做公益。 | Tā zài bù yǐngxiǎng gōngzuò de qiántí xià zuò gōngyì.
        Provided it's free, I'm willing to take part. | 在/免費/的前提下，/我/願意/參與。 | Zài/miǎnfèi/de qiántí xià,/wǒ/yuànyì/cānyù. | 在免費的前提下我願意參加
        Provided everyone agrees, we can change the plan. | 在/大家同意/的前提下，/我們/可以/改變計畫。 | Zài/dàjiā tóngyì/de qiántí xià,/wǒmen/kěyǐ/gǎibiàn jìhuà.
        Only provided there's mutual respect can we work together. | 在/互相尊重/的前提下，/我們/才能/合作。 | Zài/hùxiāng zūnzhòng/de qiántí xià,/wǒmen/cái néng/hézuò.
        Provided the environment is protected, the city can develop. | 在維護環境的前提下，城市可以發展。 | Zài wéihù huánjìng de qiántí xià, chéngshì kěyǐ fāzhǎn. | 在保護環境的前提下城市可以發展
        Only provided people cooperate can everyone bring their abilities into play. | 在合作的前提下，每個人才能發揮能力。 | Zài hézuò de qiántí xià, měi ge rén cái néng fāhuī nénglì.
        Provided it's fair, competition is a good thing. | 在公平的前提下，競爭是好事。 | Zài gōngpíng de qiántí xià, jìngzhēng shì hǎo shì.
        Provided we're united, we'll win for sure. | 在團結的前提下，我們一定會贏。 | Zài tuánjié de qiántí xià, wǒmen yídìng huì yíng.
        Provided there's no overtime, countless people would accept this job. | 在不加班的前提下，無數人會接受這個工作。 | Zài bù jiābān de qiántí xià, wúshù rén huì jiēshòu zhège gōngzuò.`]
    ]],
    ['SMOKE & FAMILY', 'NO SMOKING, SINGLE PARENTS', '7–8', '“Be forced to”, formal “if there is”, explaining a term, “can still”, and “you’d better first …”.', [
      ['beipo', '被迫…', 'be forced to', 'You had no choice. A verb follows directly.', '被迫', `
        Faced with a problem, the factory was forced to cut workers. | 工廠面臨問題，被迫減少工人。 | Gōngchǎng miànlín wèntí, bèipò jiǎnshǎo gōngrén.
        Because of the fire, everyone was forced to leave home. | 因為火災，大家被迫離開家。 | Yīnwèi huǒzāi, dàjiā bèipò líkāi jiā.
        He was forced to sell his house. | 他/被迫/賣掉/房子。 | Tā/bèipò/màidiào/fángzi.
        We were forced to cancel the trip. | 我們/被迫/取消/旅行。 | Wǒmen/bèipò/qǔxiāo/lǚxíng.
        Children are forced to breathe secondhand smoke. | 小孩/被迫/吸/二手菸。 | Xiǎohái/bèipò/xī/èrshǒuyān. | 孩子被迫吸二手菸
        The plane was forced to land. | 飛機被迫降落。 | Fēijī bèipò jiàngluò.
        She was forced to bring up the child alone. | 她被迫獨自撫養孩子。 | Tā bèipò dúzì fǔyǎng háizi. | 她被迫一個人撫養孩子
        Mom was forced to look for a job all over again. | 媽媽被迫重新找工作。 | Māma bèipò chóngxīn zhǎo gōngzuò.
        The mayor was forced to call on everyone to save water. | 市長被迫呼籲大家省水。 | Shìzhǎng bèipò hūyù dàjiā shěng shuǐ.
        The boss was forced to leave. Everyone was shocked. | 老闆被迫離開，大家都很震驚。 | Lǎobǎn bèipò líkāi, dàjiā dōu hěn zhènjīng. | 老闆被迫離開大家很震驚`],
      ['ruoyou', '若有…，應該…', 'if there is …, one should …', '若 is the formal 如果: on signs, in rules and advice.', '若有.*應該', `
        If there's a problem, you should ask the teacher right away. | 若有問題，應該馬上問老師。 | Ruò yǒu wèntí, yīnggāi mǎshàng wèn lǎoshī. | 若有問題你應該馬上問老師
        If there's someone smoking, you should stop them. | 若有人抽菸，應該制止他。 | Ruò yǒu rén chōuyān, yīnggāi zhìzhǐ tā. | 若有人抽菸你應該制止他
        If there's a fire, you should leave right away. | 若有/火災，/應該/馬上/離開。 | Ruò yǒu/huǒzāi,/yīnggāi/mǎshàng/líkāi. | 若有火災你應該馬上離開
        If there's time, you should exercise more. | 若有/時間，/你/應該/多運動。 | Ruò yǒu/shíjiān,/nǐ/yīnggāi/duō yùndòng. | 若有時間應該多運動
        If there's a bad habit, one should change it early. | 若有/壞習慣，/應該/早點/改變。 | Ruò yǒu/huài xíguàn,/yīnggāi/zǎodiǎn/gǎibiàn.
        If anyone breaks the rules, you should tell me. | 若有人違規，你們應該告訴我。 | Ruò yǒu rén wéiguī, nǐmen yīnggāi gàosu wǒ. | 若有人違規你應該告訴我;若有人違規應該告訴我
        If there's a misunderstanding, you two should talk it over properly. | 若有誤會，你們應該好好溝通。 | Ruò yǒu wùhuì, nǐmen yīnggāi hǎohǎo gōutōng.
        If there are difficulties, we should share the load. | 若有困難，我們應該一起分擔。 | Ruò yǒu kùnnán, wǒmen yīnggāi yìqǐ fēndān.
        If there's excessive pressure, you should rest for a few days. | 若有過度的壓力，應該休息幾天。 | Ruò yǒu guòdù de yālì, yīnggāi xiūxi jǐ tiān. | 若有過度的壓力你應該休息幾天
        If there are strong emotions, you should let them out in words. | 若有情緒，應該說出來。 | Ruò yǒu qíngxù, yīnggāi shuō chūlái. | 若有情緒你應該說出來`],
      ['suowei', '所謂…，是指…', 'what is called … means …', 'To explain a term. 是指 brings the definition.', '所謂.*是指', `
        What is called secondhand smoke means the smoke of other people's cigarettes. | 所謂二手菸，是指別人抽菸的煙。 | Suǒwèi èrshǒuyān, shì zhǐ biérén chōuyān de yān.
        What is called mature means being able to control your own emotions. | 所謂成熟，是指能控制自己的情緒。 | Suǒwèi chéngshóu, shì zhǐ néng kòngzhì zìjǐ de qíngxù.
        What is called a single-parent family means one with only a father or a mother. | 所謂/單親家庭，/是指/只有/爸爸或媽媽的家庭。 | Suǒwèi/dānqīn jiātíng,/shì zhǐ/zhǐ yǒu/bàba huò māma de jiātíng.
        What is called a friend means a person who helps and is helped. | 所謂/朋友，/是指/互相幫忙/的人。 | Suǒwèi/péngyou,/shì zhǐ/hùxiāng bāngmáng/de rén.
        What is called staying up late means not sleeping in the middle of the night. | 所謂/熬夜，/是指/半夜/不睡覺。 | Suǒwèi/áoyè,/shì zhǐ/bànyè/bú shuìjiào.
        What is called entertainment means activities that let people relax. | 所謂娛樂，是指讓人放鬆的活動。 | Suǒwèi yúlè, shì zhǐ ràng rén fàngsōng de huódòng. | 所謂娛樂是指能讓人放鬆的活動
        What is called an excuse means a reason that isn't true. | 所謂藉口，是指不是真的理由。 | Suǒwèi jièkǒu, shì zhǐ bú shì zhēn de lǐyóu.
        What is called an office worker means someone who works in a company. | 所謂上班族，是指在公司上班的人。 | Suǒwèi shàngbānzú, shì zhǐ zài gōngsī shàngbān de rén. | 所謂上班族是指在公司工作的人
        What is called spoiling means giving a child whatever they want. | 所謂寵愛，是指孩子要什麼就給什麼。 | Suǒwèi chǒng'ài, shì zhǐ háizi yào shénme jiù gěi shénme.
        What is called the joy of it means being happy while you do it. | 所謂樂趣，是指做的時候很開心。 | Suǒwèi lèqù, shì zhǐ zuò de shíhou hěn kāixīn.`],
      ['rengneng', '只要…，仍（然）能…', 'as long as …, can still …', '仍 is the formal 還: in spite of everything, it’s still possible.', '只要.*仍(然)?能', `
        As long as he works hard, he can still pass. | 只要努力，他仍能及格。 | Zhǐyào nǔlì, tā réng néng jígé. | 只要他努力仍能及格;只要努力他仍然能及格
        As long as we don't give up, we can still overcome difficulties. | 只要不放棄，我們仍能克服困難。 | Zhǐyào bú fàngqì, wǒmen réng néng kèfú kùnnán. | 只要不放棄我們仍然能克服困難
        As long as there's internet, I can still work. | 只要/有網路，/我/仍能/工作。 | Zhǐyào/yǒu wǎnglù,/wǒ/réng néng/gōngzuò. | 只要有網路我仍然能工作
        As long as the family shares the load, she can still go on studying. | 只要/家人分擔，/她/仍能/繼續念書。 | Zhǐyào/jiārén fēndān,/tā/réng néng/jìxù niànshū. | 只要家人分擔她仍然能繼續念書
        As long as you apologize, you can still make up for it. | 只要/道歉，/你/仍能/彌補。 | Zhǐyào/dàoqiàn,/nǐ/réng néng/míbǔ. | 只要道歉你仍然能彌補;只要你道歉仍能彌補
        As long as his mood is stable, he can still compete. | 只要情緒穩定，他仍能比賽。 | Zhǐyào qíngxù wěndìng, tā réng néng bǐsài. | 只要情緒穩定他仍然能比賽
        As long as he has friends, he can still bear this blow. | 只要有朋友，他仍能承受這個打擊。 | Zhǐyào yǒu péngyou, tā réng néng chéngshòu zhège dǎjí. | 只要有朋友他仍然能承受這個打擊
        As long as he has inspiration, he can still write songs. | 只要有靈感，他仍能寫歌。 | Zhǐyào yǒu línggǎn, tā réng néng xiě gē. | 只要有靈感他仍然能寫歌
        As long as prices are low, this city can still have its appeal. | 只要物價便宜，這個城市仍能有吸引力。 | Zhǐyào wùjià piányi, zhège chéngshì réng néng yǒu xīyǐnlì. | 只要物價便宜這個城市仍然能有吸引力
        As long as it's fixed, this computer can still be used. | 只要修理好，這台電腦仍能用。 | Zhǐyào xiūlǐ hǎo, zhè tái diànnǎo réng néng yòng. | 只要修理好這台電腦仍然能用`],
      ['zuihaoxian', '要是…，最好先…', 'if …, (you’d) better first …', 'Advice about what to do before anything else.', '要是.*最好先', `
        If you want to get married, you'd better save money first. | 要是你想結婚，最好先存錢。 | Yàoshi nǐ xiǎng jiéhūn, zuì hǎo xiān cúnqián. | 要是想結婚你最好先存錢;要是你想結婚你最好先存錢
        If it rains, better cancel first. | 要是下雨，最好先取消。 | Yàoshi xiàyǔ, zuì hǎo xiān qǔxiāo.
        If you feel unwell, you'd better see a doctor first. | 要是/不舒服，/你/最好先/看醫生。 | Yàoshi/bù shūfu,/nǐ/zuì hǎo xiān/kàn yīshēng. | 要是你不舒服最好先看醫生;要是不舒服最好先看醫生
        If you're too tired, you'd better rest first. | 要是/太累，/你/最好先/休息。 | Yàoshi/tài lèi,/nǐ/zuì hǎo xiān/xiūxi. | 要是你太累最好先休息;要是太累最好先休息
        If you're going to be late, better call first. | 要是/會遲到，/最好先/打電話。 | Yàoshi/huì chídào,/zuì hǎo xiān/dǎ diànhuà. | 要是你會遲到最好先打電話;要是會遲到你最好先打電話
        If you wronged him, you'd better apologize first. | 要是你冤枉他了，最好先道歉。 | Yàoshi nǐ yuānwǎng tā le, zuì hǎo xiān dàoqiàn. | 要是你冤枉他最好先道歉;要是你冤枉他了你最好先道歉
        If you want to prevent a fire, better check the kitchen first. | 要是想防止火災，最好先檢查廚房。 | Yàoshi xiǎng fángzhǐ huǒzāi, zuì hǎo xiān jiǎnchá chúfáng. | 要是你想防止火災最好先檢查廚房
        If you want to form good habits, better get up early first. | 要是想養成好習慣，最好先早起。 | Yàoshi xiǎng yǎngchéng hǎo xíguàn, zuì hǎo xiān zǎoqǐ. | 要是你想養成好習慣最好先早起
        If he's angry, you'd better not speak at first. | 要是他在生氣，你最好先別說話。 | Yàoshi tā zài shēngqì, nǐ zuì hǎo xiān bié shuōhuà. | 要是他生氣你最好先別說話
        If you want to raise a dog, better consider your time first. | 要是想養狗，最好先考慮時間。 | Yàoshi xiǎng yǎng gǒu, zuì hǎo xiān kǎolǜ shíjiān. | 要是你想養狗最好先考慮時間`]
    ]],
    ['CAREERS & CLEAN AIR', 'BIG PLANS, HOT PLANET', '9–10', '“Helps with”, “suffer badly from”, how one thing changed another, “how can one not be …”, and “whether … or …, all”.', [
      ['youzhuyu', '…有助於…', 'helps with, is good for', 'The formal 對…有幫助. A noun or a verb follows.', '有助於', `
        You might as well listen to more music. It helps you relax. | 你不妨多聽音樂，這有助於放鬆。 | Nǐ bùfáng duō tīng yīnyuè, zhè yǒuzhùyú fàngsōng.
        Regular savings help you buy a house. | 固定儲蓄有助於買房子。 | Gùdìng chúxù yǒuzhùyú mǎi fángzi.
        Drinking water helps your health. | 喝水/有助於/健康。 | Hē shuǐ/yǒuzhùyú/jiànkāng.
        Watching movies helps with learning Chinese. | 看電影/有助於/學中文。 | Kàn diànyǐng/yǒuzhùyú/xué Zhōngwén. | 看電影有助於學習中文
        Planting trees helps protect the environment. | 種樹/有助於/保護/環境。 | Zhòng shù/yǒuzhùyú/bǎohù/huánjìng.
        Complaining less helps your interpersonal relationships. | 少抱怨有助於人際關係。 | Shǎo bàoyuàn yǒuzhùyú rénjì guānxi.
        Switching jobs sometimes helps you get a raise. | 跳槽有時候有助於加薪。 | Tiàocáo yǒu shíhou yǒuzhùyú jiāxīn. | 有時候跳槽有助於加薪
        Coffee helps you stay awake. | 咖啡有助於保持清醒。 | Kāfēi yǒuzhùyú bǎochí qīngxǐng. | 喝咖啡有助於保持清醒
        Sincerity helps cooperation. | 誠意有助於合作。 | Chéngyì yǒuzhùyú hézuò.
        Having this trait helps you succeed. | 擁有這種特質有助於成功。 | Yōngyǒu zhè zhǒng tèzhí yǒuzhùyú chénggōng. | 有這種特質有助於成功`],
      ['baoshou', '飽受…之苦', 'to suffer badly from', 'For something painful that goes on and on. The cause stands in the middle.', '飽受.*之苦', `
        He suffers badly from his cough. | 他飽受咳嗽之苦。 | Tā bǎoshòu késòu zhī kǔ.
        People living near the factory suffer badly from thick smoke. | 住在工廠附近的人飽受濃煙之苦。 | Zhù zài gōngchǎng fùjìn de rén bǎoshòu nóngyān zhī kǔ.
        She suffers badly from staying up late. | 她/飽受/熬夜/之苦。 | Tā/bǎoshòu/áoyè/zhī kǔ.
        This city suffers badly from traffic jams. | 這個城市/飽受/塞車/之苦。 | Zhège chéngshì/bǎoshòu/sāichē/zhī kǔ.
        Many countries suffer badly from war. | 很多國家/飽受/戰爭/之苦。 | Hěn duō guójiā/bǎoshòu/zhànzhēng/zhī kǔ.
        The workers suffer badly from unemployment. | 工人飽受失業之苦。 | Gōngrén bǎoshòu shīyè zhī kǔ.
        People by the sea suffer badly from typhoons. | 海邊的人飽受颱風之苦。 | Hǎibiān de rén bǎoshòu táifēng zhī kǔ. | 住在海邊的人飽受颱風之苦
        My skin suffers badly from ultraviolet rays. | 我的皮膚飽受紫外線之苦。 | Wǒ de pífū bǎoshòu zǐwàixiàn zhī kǔ.
        Students abroad often suffer badly from homesickness. | 留學生常常飽受想家之苦。 | Liúxuéshēng chángcháng bǎoshòu xiǎngjiā zhī kǔ.
        In the economic crisis, everyone suffered badly from rising prices. | 經濟危機的時候，大家飽受漲價之苦。 | Jīngjì wéijī de shíhou, dàjiā bǎoshòu zhǎngjià zhī kǔ.`],
      ['yin-biande', '…因…變得…', 'became … because of …', 'One sentence for the cause and the change. An adjective follows 變得.', '因.*變得', `
        The weather is getting hotter and hotter because of pollution. | 天氣因污染變得越來越熱。 | Tiānqì yīn wūrǎn biànde yuè lái yuè rè.
        He became very thin because of illness. | 他因生病變得很瘦。 | Tā yīn shēngbìng biànde hěn shòu.
        She became picky because of stress. | 她/因/壓力/變得/很挑剔。 | Tā/yīn/yālì/biànde/hěn tiāotì.
        The stream became very dirty because of the factory. | 溪流/因/工廠/變得/很髒。 | Xīliú/yīn/gōngchǎng/biànde/hěn zāng.
        The streets became lively because of the holiday. | 街上/因/過節/變得/很熱鬧。 | Jiē shàng/yīn/guòjié/biànde/hěn rènào.
        Their marriage became happier because of the children. | 他們的婚姻因孩子變得更美滿。 | Tāmen de hūnyīn yīn háizi biànde gèng měimǎn.
        The landscape became different because of the tall buildings. | 景觀因高樓變得不一樣。 | Jǐngguān yīn gāolóu biànde bù yíyàng.
        The forest became denser because of the rain. | 森林因下雨變得更茂密。 | Sēnlín yīn xiàyǔ biànde gèng màomì.
        I became more confident because of this job. | 我因這個工作變得更有自信。 | Wǒ yīn zhège gōngzuò biànde gèng yǒu zìxìn.
        The currency lost value, and life became hard because of it. | 錢貶值了，生活因此變得很辛苦。 | Qián biǎnzhí le, shēnghuó yīncǐ biànde hěn xīnkǔ.`],
      ['zenbu', '…，怎不令人…？', 'how could one not be …?', 'A question that needs no answer: anyone would feel that way.', '怎不令人', `
        How could one not be happy at this news? | 這個消息怎不令人高興？ | Zhège xiāoxí zěn bú lìng rén gāoxìng? | 這個消息怎不令人開心
        The Earth is getting hotter and hotter. How could one not be worried? | 地球越來越熱，怎不令人擔心？ | Dìqiú yuè lái yuè rè, zěn bú lìng rén dānxīn?
        He's late again. How could one not be angry? | 他/又/遲到了，/怎不令人/生氣？ | Tā/yòu/chídào le,/zěn bú lìng rén/shēngqì?
        So much garbage! How could one not be disappointed? | 這麼多/垃圾，/怎不令人/失望？ | Zhème duō/lèsè,/zěn bú lìng rén/shīwàng?
        She's traveling alone. How could one not be envious? | 她/獨自/旅行，/怎不令人/羨慕？ | Tā/dúzì/lǚxíng,/zěn bú lìng rén/xiànmù? | 她一個人旅行怎不令人羨慕
        The stream is so clear! How could one not be happy? | 溪流這麼清澈，怎不令人開心？ | Xīliú zhème qīngchè, zěn bú lìng rén kāixīn? | 溪流這麼清澈怎不令人高興
        They broke up. How could one not be sad? | 他們分手了，怎不令人傷心？ | Tāmen fēnshǒu le, zěn bú lìng rén shāngxīn? | 他們分手了怎不令人難過
        A job without a sense of achievement: how could one not want to switch? | 沒有成就感的工作，怎不令人想跳槽？ | Méiyǒu chéngjiùgǎn de gōngzuò, zěn bú lìng rén xiǎng tiàocáo?
        Expenses are getting bigger and bigger. How could one not be nervous? | 開支越來越大，怎不令人緊張？ | Kāizhī yuè lái yuè dà, zěn bú lìng rén jǐnzhāng?
        He's only ten and can speak five languages. How could one not be surprised? | 他才十歲就會說五種語言，怎不令人驚訝？ | Tā cái shí suì jiù huì shuō wǔ zhǒng yǔyán, zěn bú lìng rén jīngyà? | 他才十歲就會五種語言怎不令人驚訝`],
      ['yehao', '不論…也好，…也好，都…', 'whether … or …, all the same', 'Name two examples; 都 says it’s true for every case.', '不論.*也好.*也好.*都', `
        Whether it's coffee or tea, I drink both. | 不論咖啡也好，茶也好，我都喝。 | Búlùn kāfēi yě hǎo, chá yě hǎo, wǒ dōu hē.
        Whether it's sunny or rainy, he goes running. | 不論晴天也好，雨天也好，他都去跑步。 | Búlùn qíngtiān yě hǎo, yǔtiān yě hǎo, tā dōu qù pǎobù. | 不論晴天也好下雨也好他都去跑步
        Whether adults or children, all should be eco-friendly. | 不論/大人也好，/小孩也好，/都/要環保。 | Búlùn/dàrén yě hǎo,/xiǎohái yě hǎo,/dōu/yào huánbǎo. | 不論大人也好小孩也好都應該環保 | 不論小孩也好大人也好都要環保
        Whether teachers or students, all have their own mission. | 不論/老師也好，/學生也好，/都/有/自己的使命。 | Búlùn/lǎoshī yě hǎo,/xuéshēng yě hǎo,/dōu/yǒu/zìjǐ de shǐmìng. || 不論學生也好老師也好都有自己的使命
        Whether in the city or in the country, there's pollution everywhere. | 不論/城市也好，/鄉下也好，/都/有污染。 | Búlùn/chéngshì yě hǎo,/xiāngxià yě hǎo,/dōu/yǒu wūrǎn. || 不論鄉下也好城市也好都有污染
        Whether factories or cars, all emit greenhouse gases. | 不論工廠也好，汽車也好，都會排放溫室氣體。 | Búlùn gōngchǎng yě hǎo, qìchē yě hǎo, dōu huì páifàng wēnshì qìtǐ. | 不論工廠也好汽車也好都排放溫室氣體
        Whether medicine or law, every field is hard. | 不論醫學也好，法律也好，每個領域都很難。 | Búlùn yīxué yě hǎo, fǎlǜ yě hǎo, měi ge lǐngyù dōu hěn nán.
        Whether bosses or employees, all should avoid waste. | 不論老闆也好，員工也好，都應該避免浪費。 | Búlùn lǎobǎn yě hǎo, yuángōng yě hǎo, dōu yīnggāi bìmiǎn làngfèi.
        Whether cities or companies, all must carry out recycling. | 不論城市也好，公司也好，都要推行回收。 | Búlùn chéngshì yě hǎo, gōngsī yě hǎo, dōu yào tuīxíng huíshōu. | 不論城市也好公司也好都必須推行回收
        Whether it's a regular job or a part-time one, you can accumulate experience. | 不論固定的工作也好，打工也好，都能累積經驗。 | Búlùn gùdìng de gōngzuò yě hǎo, dǎgōng yě hǎo, dōu néng lěijī jīngyàn. | 不論固定的工作也好打工也好都可以累積經驗`]
    ]],
    ['BODY & PLATE', 'STRONG STOMACH, GREEN DINNER', '11–12', '“In between”, “as … changes, so …”, “mostly”, “for the sake of”, and “granted …, but”.', [
      ['jieyu', '介於…之間', 'to be between … and …', 'For numbers, ages and tastes that lie in between.', '介於.*之間', `
        The price is between 300 and 500 dollars. | 價錢介於三百塊和五百塊之間。 | Jiàqián jièyú sānbǎi kuài hàn wǔbǎi kuài zhī jiān.
        His age is between twenty and thirty. | 他的年紀介於二十歲和三十歲之間。 | Tā de niánjì jièyú èrshí suì hàn sānshí suì zhī jiān.
        The temperature is between ten and fifteen degrees. | 氣溫/介於/十度和十五度/之間。 | Qìwēn/jièyú/shí dù hàn shíwǔ dù/zhī jiān.
        The taste of this seasoning is between sweet and salty. | 這種調味料的味道/介於/甜和鹹/之間。 | Zhè zhǒng tiáowèiliào de wèidào/jièyú/tián hàn xián/zhī jiān. | 這個調味料的味道介於甜和鹹之間
        The time is between seven and eight o'clock. | 時間/介於/七點和八點/之間。 | Shíjiān/jièyú/qī diǎn hàn bā diǎn/zhī jiān.
        His attitude is between agreeing and disagreeing. | 他的態度介於同意和不同意之間。 | Tā de tàidù jièyú tóngyì hàn bù tóngyì zhī jiān.
        The texture of this tofu is between water and cake. | 這個豆腐的口感介於水和蛋糕之間。 | Zhège dòufu de kǒugǎn jièyú shuǐ hàn dàngāo zhī jiān.
        His grades are between seventy and eighty. | 他的成績介於七十分和八十分之間。 | Tā de chéngjī jièyú qīshí fēn hàn bāshí fēn zhī jiān.
        Their relationship is between friends and lovers. | 他們的關係介於朋友和情人之間。 | Tāmen de guānxi jièyú péngyou hàn qíngrén zhī jiān.
        The price of pizza is between a hamburger and a steak. | 披薩的價錢介於漢堡和牛排之間。 | Pīsà de jiàqián jièyú hànbǎo hàn niúpái zhī jiān.`],
      ['suizhe', '隨著…，…', 'along with …, as … changes', 'One change follows another. In one clause: A 隨著 B 而改變.', '隨著', `
        As the weather gets colder, more and more people catch a cold. | 隨著天氣變冷，感冒的人越來越多。 | Suízhe tiānqì biàn lěng, gǎnmào de rén yuè lái yuè duō.
        Your constitution changes along with your age. | 體質會隨著年紀而改變。 | Tǐzhì huì suízhe niánjì ér gǎibiàn. | 體質隨著年紀而改變
        My mood often changes along with the weather. | 我的心情/常常/隨著/天氣/而改變。 | Wǒ de xīnqíng/chángcháng/suízhe/tiānqì/ér gǎibiàn. | 我的心情常常隨著天氣改變
        As the economy develops, prices get higher and higher. | 隨著/經濟發展，/物價/越來越高。 | Suízhe/jīngjì fāzhǎn,/wùjià/yuè lái yuè gāo.
        As time went by, he gradually forgot her. | 隨著/時間過去，/他/逐漸/忘了她。 | Suízhe/shíjiān guòqù,/tā/zhújiàn/wàng le tā. | 隨著時間過去他逐漸忘記她了
        As technology advances, life gets more and more convenient. | 隨著科技進步，生活越來越方便。 | Suízhe kējì jìnbù, shēnghuó yuè lái yuè fāngbiàn.
        As people care about health, vegetarian food gets more and more popular. | 隨著大家注意健康，素食越來越熱門。 | Suízhe dàjiā zhùyì jiànkāng, sùshí yuè lái yuè rèmén.
        Your mindset matures along with experience. | 心態會隨著經驗而成熟。 | Xīntài huì suízhe jīngyàn ér chéngshóu. | 心態隨著經驗而成熟
        As she got older, she began to take care of her skin. | 隨著年紀變大，她開始保養皮膚。 | Suízhe niánjì biàn dà, tā kāishǐ bǎoyǎng pífū.
        As the city developed, the noise got louder and louder. | 隨著城市發展，噪音越來越大。 | Suízhe chéngshì fāzhǎn, zàoyīn yuè lái yuè dà.`],
      ['juduo', '以…居多', 'mostly, … are in the majority', 'Which kind there is most of in a group.', '以.*居多', `
        Our class is mostly girls. | 我們班以女生居多。 | Wǒmen bān yǐ nǚshēng jūduō.
        The guests here are mostly students. | 這裡的客人以學生居多。 | Zhèlǐ de kèrén yǐ xuéshēng jūduō.
        The restaurants there are mostly vegetarian. | 那裡的餐廳/以/素食/居多。 | Nàlǐ de cāntīng/yǐ/sùshí/jūduō. | 那裡的餐廳以素食餐廳居多
        His friends are mostly foreigners. | 他的朋友/以/外國人/居多。 | Tā de péngyou/yǐ/wàiguó rén/jūduō.
        The weekend audience is mostly young people. | 週末的觀眾/以/年輕人/居多。 | Zhōumò de guānzhòng/yǐ/niánqīng rén/jūduō.
        The dishes on this menu are mostly vegetables. | 這個菜單的菜以蔬菜居多。 | Zhège càidān de cài yǐ shūcài jūduō.
        Picky eaters are mostly children. | 偏食的人以小孩居多。 | Piānshí de rén yǐ xiǎohái jūduō. | 偏食的人以孩子居多
        Foods that contain coloring are mostly candy. | 含有色素的食物以糖果居多。 | Hányǒu sèsù de shíwù yǐ tángguǒ jūduō.
        The shop signs in this street are mostly in Chinese. | 這條街的招牌以中文居多。 | Zhè tiáo jiē de zhāopái yǐ Zhōngwén jūduō.
        The questions in the exam are mostly grammar. | 考試的題目以文法居多。 | Kǎoshì de tímù yǐ wénfǎ jūduō.`],
      ['zhuoxiang', '為（了）…著想', 'for the sake of, thinking of', 'You act out of care for someone or something.', '為了?.*著想', `
        For the sake of your health, you should drink less alcohol. | 為了健康著想，你應該少喝酒。 | Wèile jiànkāng zhuóxiǎng, nǐ yīnggāi shǎo hē jiǔ. | 為健康著想你應該少喝酒
        For the sake of the children, they decided not to divorce. | 為了孩子著想，他們決定不離婚。 | Wèile háizi zhuóxiǎng, tāmen juédìng bù líhūn. | 為孩子著想他們決定不離婚
        For the sake of safety, please drive slowly. | 為了/安全著想，/請/慢慢開車。 | Wèile/ānquán zhuóxiǎng,/qǐng/mànmàn kāichē. | 為了安全著想請開慢一點
        For the sake of the environment, we use fewer plastic bags. | 為了/環境著想，/我們/少用/塑膠袋。 | Wèile/huánjìng zhuóxiǎng,/wǒmen/shǎo yòng/sùjiāo dài.
        He's always thinking of others. | 他/總是/為別人/著想。 | Tā/zǒngshì/wèi biérén/zhuóxiǎng. | 他總是為了別人著想
        For the sake of your immunity, eat more fruit that contains vitamins. | 為了抵抗力著想，要多吃含有維生素的水果。 | Wèile dǐkànglì zhuóxiǎng, yào duō chī hányǒu wéishēngsù de shuǐguǒ. | 為了抵抗力著想你要多吃含有維生素的水果
        For the sake of balanced nutrition, you should eat more vegetables. | 為了營養均衡著想，你應該多吃蔬菜。 | Wèile yíngyǎng jūnhéng zhuóxiǎng, nǐ yīnggāi duō chī shūcài. | 為了營養均衡著想應該多吃蔬菜;為了營養均衡著想要多吃蔬菜
        Thinking of their child, the parents sacrificed their own time. | 父母為了孩子著想，犧牲了自己的時間。 | Fùmǔ wèile háizi zhuóxiǎng, xīshēng le zìjǐ de shíjiān. | 為了孩子著想父母犧牲了自己的時間
        For the sake of your circulation, you should walk more. | 為了血液循環著想，你應該多走路。 | Wèile xiěyì xúnhuán zhuóxiǎng, nǐ yīnggāi duō zǒulù. | 為了血液循環著想應該多走路
        Thinking of the company, the boss considers the pros and cons first. | 為了公司著想，老闆會先考慮利弊。 | Wèile gōngsī zhuóxiǎng, lǎobǎn huì xiān kǎolǜ lìbì. | 為了公司著想老闆先考慮利弊`],
      ['guran', '…固然…，可是…', 'granted …, but …', 'You admit the first point, then bring the one that counts more.', '固然.*(可是|但是|不過)', `
        Granted, pizza is tasty, but it isn't healthy. | 披薩固然好吃，可是不健康。 | Pīsà gùrán hǎochī, kěshì bú jiànkāng. | 披薩固然好吃但是不健康
        Granted, money is important, but health is more important. | 錢固然重要，可是健康更重要。 | Qián gùrán zhòngyào, kěshì jiànkāng gèng zhòngyào. | 錢固然重要但是健康更重要
        Granted, this method is effective, but it's expensive. | 這個方法/固然/有效，/可是/很貴。 | Zhège fāngfǎ/gùrán/yǒuxiào,/kěshì/hěn guì. | 這個方法固然有效但是很貴
        Granted, he's clever, but he doesn't work hard. | 他/固然/聰明，/可是/不努力。 | Tā/gùrán/cōngmíng,/kěshì/bù nǔlì. | 他固然聰明但是不努力
        Granted, it's cheap, but the quality is bad. | 這個/固然/便宜，/可是/品質/不好。 | Zhège/gùrán/piányi,/kěshì/pǐnzhí/bù hǎo. | 這個固然便宜但是品質不好
        Granted, these vegetables are costly, but they have no pesticides. | 這些菜固然昂貴，可是沒有農藥。 | Zhèxiē cài gùrán ángguì, kěshì méiyǒu nóngyào. | 這些菜固然昂貴但是沒有農藥;這些蔬菜固然昂貴可是沒有農藥
        Granted, heredity is a factor, but habits are important too. | 遺傳固然是因素，可是習慣也很重要。 | Yíchuán gùrán shì yīnsù, kěshì xíguàn yě hěn zhòngyào. | 遺傳固然是因素但是習慣也很重要
        Granted, coffee tastes good, but it's bad for your digestion. | 咖啡固然好喝，可是對腸胃不好。 | Kāfēi gùrán hǎohē, kěshì duì chángwèi bù hǎo. | 咖啡固然好喝但是對腸胃不好
        Granted, the process of learning is hard, but it's interesting. | 學習的過程固然辛苦，可是很有趣。 | Xuéxí de guòchéng gùrán xīnkǔ, kěshì hěn yǒuqù. | 學習的過程固然辛苦但是很有趣
        Granted, meat contains protein, but beans have it too. | 肉固然含有蛋白質，可是豆子也有。 | Ròu gùrán hányǒu dànbáizhí, kěshì dòuzi yě yǒu. | 肉固然含有蛋白質但是豆子也有`]
    ]],
    ['GADGETS & SHOPPERS', 'SMALL SCREENS, FULL BAGS', '13–14', '“Whether it can … still depends”, “no exception”, “not only … also”, “mainly”, and “no need to be too …”.', [
      ['nengfou', '能否…，仍需…', 'whether … can … still depends on, still needs', '能否 is the formal 能不能; 仍需 says what is still needed to know.', '能否.*仍需', `
        Whether this plan can succeed still depends on everyone's effort. | 這個計畫能否成功，仍需大家努力。 | Zhège jìhuà néngfǒu chénggōng, réng xū dàjiā nǔlì.
        Whether you can be admitted still depends on the interview. | 能否錄取，仍需看面試。 | Néngfǒu lùqǔ, réng xū kàn miànshì. | 你能否錄取仍需看面試
        Whether he can pass still depends on tomorrow's exam. | 他/能否/及格，/仍需/看明天的考試。 | Tā/néngfǒu/jígé,/réng xū/kàn míngtiān de kǎoshì.
        Whether you can compete, you still need to ask the coach. | 能否/比賽，/仍需/問教練。 | Néngfǒu/bǐsài,/réng xū/wèn jiàoliàn. | 你能否比賽仍需問教練
        Whether we can work together still needs discussion. | 我們/能否/合作，/仍需/討論。 | Wǒmen/néngfǒu/hézuò,/réng xū/tǎolùn.
        Whether the new book can be a best-seller still depends on readers. | 新書能否暢銷，仍需看讀者。 | Xīn shū néngfǒu chàngxiāo, réng xū kàn dúzhě.
        Whether they can keep a seat, you still need to ask the clerk. | 能否保留位子，仍需問店員。 | Néngfǒu bǎoliú wèizi, réng xū wèn diànyuán.
        Whether we can solve the problem still depends on adopting a new method. | 能否解決問題，仍需採取新方法。 | Néngfǒu jiějué wèntí, réng xū cǎiqǔ xīn fāngfǎ. | 我們能否解決問題仍需採取新方法
        Whether this program can be used still needs a test. | 這個程式能否使用，仍需測試。 | Zhège chéngshì néngfǒu shǐyòng, réng xū cèshì.
        Whether this company can develop still depends on its potential. | 這家公司能否發展，仍需看潛力。 | Zhè jiā gōngsī néngfǒu fāzhǎn, réng xū kàn qiánlì. | 這家公司能否發展仍需看它的潛力`],
      ['liwai', '…，…也不例外', '… is no exception', 'First what is true for all, then the case that fits in too.', '也不例外', `
        Everyone makes mistakes, and teachers are no exception. | 每個人都會錯，老師也不例外。 | Měi ge rén dōu huì cuò, lǎoshī yě bú lìwài. | 每個人都會犯錯老師也不例外
        Everyone is using mobile phones, and Grandma is no exception. | 大家都在用手機，奶奶也不例外。 | Dàjiā dōu zài yòng shǒujī, nǎinai yě bú lìwài. | 大家都用手機奶奶也不例外
        Houses in Taipei are expensive, and here is no exception. | 台北/的房子/很貴，/這裡/也不例外。 | Táiběi/de fángzi/hěn guì,/zhèlǐ/yě bú lìwài.
        Every shop is giving discounts, and this counter is no exception. | 每家店/都在打折，/這個專櫃/也不例外。 | Měi jiā diàn/dōu zài dǎzhé,/zhège zhuānguì/yě bú lìwài. | 每家店都打折這個專櫃也不例外
        Here almost everyone rides a scooter, and I'm no exception. | 這裡/幾乎/每個人/都騎機車，/我/也不例外。 | Zhèlǐ/jīhū/měi ge rén/dōu qí jīchē,/wǒ/yě bú lìwài. | 這裡幾乎每個人都騎車我也不例外
        Every machine has shortcomings, and this one is no exception. | 每個機器都有缺點，這個也不例外。 | Měi ge jīqì dōu yǒu quēdiǎn, zhège yě bú lìwài. | 機器都有缺點這個也不例外
        Everyone gets tired. Doctors are no exception. After all, they're human too. | 每個人都會累，醫生也不例外，畢竟也是人。 | Měi ge rén dōu huì lèi, yīshēng yě bú lìwài, bìjìng yě shì rén. | 每個人都會累醫生也不例外畢竟他們也是人
        The impact of the internet is big, and weekly magazines are no exception. | 網路的衝擊很大，週刊也不例外。 | Wǎnglù de chōngjí hěn dà, zhōukān yě bú lìwài.
        This craze is affecting every country, and Taiwan is no exception. | 這個熱潮影響每個國家，台灣也不例外。 | Zhège rècháo yǐngxiǎng měi ge guójiā, Táiwān yě bú lìwài.
        Young people like clothing and accessories, and he's no exception. | 年輕人喜歡服飾，他也不例外。 | Niánqīng rén xǐhuan fúshì, tā yě bú lìwài. | 年輕人都喜歡服飾他也不例外`],
      ['bujin', '不僅…，也…', 'not only …, also …', 'More formal than 不但. The subject is the same in both halves.', '不僅.*也', `
        This dictionary is not only useful, it's also easy to carry. | 這本字典不僅好用，也容易攜帶。 | Zhè běn zìdiǎn bùjǐn hǎoyòng, yě róngyì xīdài. | 這本字典不僅好用也很容易攜帶
        He not only speaks Chinese, he also speaks Japanese. | 他不僅會說中文，也會說日文。 | Tā bùjǐn huì shuō Zhōngwén, yě huì shuō Rìwén.
        A phone can not only take photos, it can also store files. | 手機/不僅/能拍照，/也/能儲存/檔案。 | Shǒujī/bùjǐn/néng pāizhào,/yě/néng chúcún/dǎng'àn. | 手機不僅可以拍照也可以儲存檔案
        She's not only clever, she also works hard. | 她/不僅/聰明，/也/很努力。 | Tā/bùjǐn/cōngmíng,/yě/hěn nǔlì. | 她不僅很聰明也很努力
        Overtime is not only tiring, it also affects your health. | 加班/不僅/很累，/也/會影響/健康。 | Jiābān/bùjǐn/hěn lèi,/yě/huì yǐngxiǎng/jiànkāng. | 加班不僅累也影響健康
        This app can not only display the time difference, it can also convert currency. | 這個程式不僅能顯示時差，也能換算貨幣。 | Zhège chéngshì bùjǐn néng xiǎnshì shíchā, yě néng huànsuàn huòbì.
        The school not only provides computers, it also provides lunch. | 學校不僅提供電腦，也提供午餐。 | Xuéxiào bùjǐn tígōng diànnǎo, yě tígōng wǔcān.
        This job is not only interesting, it also earns me extra income. | 這個工作不僅有趣，也能賺外快。 | Zhège gōngzuò bùjǐn yǒuqù, yě néng zhuàn wàikuài. | 這個工作不僅有趣也可以賺外快
        Pollution not only leads to illness, it also threatens the Earth. | 污染不僅導致生病，也威脅地球。 | Wūrǎn bùjǐn dǎozhì shēngbìng, yě wēixié dìqiú. | 污染不僅會導致生病也會威脅地球
        He neglects not only his health but also his family. | 他不僅忽視健康，也忽視家人。 | Tā bùjǐn hūshì jiànkāng, yě hūshì jiārén.`],
      ['weizhu', '以…為主', 'mainly, with … as the main thing', 'What comes first; other things may be there too.', '以.*為主', `
        Our guests are mainly students. | 我們的客人以學生為主。 | Wǒmen de kèrén yǐ xuéshēng wéi zhǔ.
        Her breakfast is mainly fruit. | 她的早餐以水果為主。 | Tā de zǎocān yǐ shuǐguǒ wéi zhǔ.
        This shop mainly has clothing and accessories. | 這家店/以/服飾/為主。 | Zhè jiā diàn/yǐ/fúshì/wéi zhǔ.
        This class is mainly about cultivating ability. | 這門課/以/培養能力/為主。 | Zhè mén kè/yǐ/péiyǎng nénglì/wéi zhǔ.
        His stories are mainly about travel. | 他的故事/以/旅行/為主。 | Tā de gùshì/yǐ/lǚxíng/wéi zhǔ.
        This school mainly has diverse activities. | 這個學校以多元化的活動為主。 | Zhège xuéxiào yǐ duōyuánhuà de huódòng wéi zhǔ.
        My life is mainly work. Once in a while I travel. | 我的生活以工作為主，偶爾旅行。 | Wǒ de shēnghuó yǐ gōngzuò wéi zhǔ, ǒu'ěr lǚxíng. | 我的生活以工作為主偶爾去旅行
        That country mainly lives on agriculture. | 那個國家以農業為主。 | Nàge guójiā yǐ nóngyè wéi zhǔ.
        This exam is mainly listening. | 這次考試以聽力為主。 | Zhè cì kǎoshì yǐ tīnglì wéi zhǔ. | 這個考試以聽力為主
        Our test is mainly about capacity. | 我們的測試以容量為主。 | Wǒmen de cèshì yǐ róngliàng wéi zhǔ.`],
      ['bubitai', '不必太…，就…', 'no need to be too … and it will …', 'Less is enough. 就 brings the good result.', '不必太.*就', `
        You don't need to try too hard to pass. | 你不必太努力，就能及格。 | Nǐ búbì tài nǔlì, jiù néng jígé. | 你不必太努力就會及格
        Clothes don't need to be too expensive to look good. | 衣服不必太貴，就能很好看。 | Yīfú búbì tài guì, jiù néng hěn hǎokàn. | 衣服不必太貴就很好看
        You don't need to get up too early to make it in time. | 你/不必太早/起床，/就/來得及。 | Nǐ/búbì tài zǎo/qǐchuáng,/jiù/láidejí. | 不必太早起床就來得及
        No need to worry too much, and the problem will be solved. | 不必太/擔心，/問題/就會/解決。 | Búbì tài/dānxīn,/wèntí/jiù huì/jiějué. | 你不必太擔心問題就會解決;不必太擔心問題就會解決的
        There don't need to be too many dishes to be enough. | 菜/不必太多，/就/夠了。 | Cài/búbì tài duō,/jiù/gòu le.
        A house doesn't need to be too big to be comfortable. | 房子不必太大，就很舒服。 | Fángzi búbì tài dà, jiù hěn shūfu.
        You don't need to arrive too early to get a seat. | 你不必太早到，就有位子。 | Nǐ búbì tài zǎo dào, jiù yǒu wèizi. | 不必太早到就有位子
        The microphone is sensitive. No need to be too loud, and it hears you. | 麥克風很靈敏，不必太大聲，就聽得到。 | Màikèfēng hěn língmǐn, búbì tài dà shēng, jiù tīng de dào.
        You don't need to practice too long to make progress. | 練習不必太久，就會進步。 | Liànxí búbì tài jiǔ, jiù huì jìnbù. | 不必太久就會進步
        You don't need too many friends to be happy. | 朋友不必太多，就很快樂。 | Péngyou búbì tài duō, jiù hěn kuàilè. | 朋友不必太多就會快樂`]
    ]],
    ['OLD & NEW', 'MANSIONS, PUPPETS, TEA', '15–16', '“Bring to”, “not as … but still”, “besides …, you also have to”, “there’s no …, only …”, and talking big.', [
      ['daigei', 'A 帶給 B…', 'A brings B …', 'What something gives a person: joy, pressure, memories. The person stands right after 給.', '帶給', `
        Sharing brings people joy. | 分享帶給人快樂。 | Fēnxiǎng dài gěi rén kuàilè. | 分享帶給人們快樂
        This song brings me many memories. | 這首歌帶給我很多記憶。 | Zhè shǒu gē dài gěi wǒ hěn duō jìyì.
        The puppets bring the children a lot of joy. | 木偶/帶給/孩子/很多樂趣。 | Mù'ǒu/dài gěi/háizi/hěn duō lèqù. | 木偶帶給小孩很多樂趣
        His story brings me inspiration. | 他的故事/帶給/我/靈感。 | Tā de gùshì/dài gěi/wǒ/línggǎn. | 他的故事帶給我很多靈感
        Technology brings us a convenient life. | 科技/帶給/我們/方便的生活。 | Kējì/dài gěi/wǒmen/fāngbiàn de shēnghuó.
        Applause brings actors confidence. | 掌聲帶給演員自信。 | Zhǎngshēng dài gěi yǎnyuán zìxìn. | 掌聲帶給演員信心
        The promotion brought him more pressure. | 升遷帶給他更多壓力。 | Shēngqiān dài gěi tā gèng duō yālì.
        This adventure brought us many friends. | 這次冒險帶給我們很多朋友。 | Zhè cì màoxiǎn dài gěi wǒmen hěn duō péngyou.
        Elimination brought the athlete a heavy blow. | 淘汰帶給選手很大的打擊。 | Táotài dài gěi xuǎnshǒu hěn dà de dǎjí.
        The teacher brought us a strong interest. | 老師帶給我們濃厚的興趣。 | Lǎoshī dài gěi wǒmen nónghòu de xìngqù.`],
      ['suibuji', '…雖不及…，卻…', 'not as … as …, but still …', 'A loses the comparison with B, then wins on another point.', '雖不及.*卻', `
        An apartment isn't as big as a villa, but it's comfortable. | 公寓雖不及別墅大，卻很舒服。 | Gōngyù suī bùjí biéshù dà, què hěn shūfu.
        My Chinese isn't as good as his, but it's improving fast. | 我的中文雖不及他，卻進步得很快。 | Wǒ de Zhōngwén suī bùjí tā, què jìnbù de hěn kuài. | 我的中文雖不及他的卻進步得很快
        This place isn't as cheap as the night market, but it's clean. | 這裡/雖不及/夜市便宜，/卻/很乾淨。 | Zhèlǐ/suī bùjí/yèshì piányi,/què/hěn gānjìng.
        He isn't as clever as his brother, but he works hard. | 他/雖不及/哥哥聰明，/卻/很努力。 | Tā/suī bùjí/gēge cōngmíng,/què/hěn nǔlì. | 他雖不及他哥哥聰明卻很努力
        The train isn't as fast as the plane, but it's convenient. | 火車/雖不及/飛機快，/卻/很方便。 | Huǒchē/suī bùjí/fēijī kuài,/què/hěn fāngbiàn.
        My home is no mansion, but it's warm. (it doesn't match one) | 我家雖不及豪宅，卻很溫暖。 | Wǒ jiā suī bùjí háozhái, què hěn wēnnuǎn. | 我的家雖不及豪宅卻很溫暖
        My old phone isn't as fashionable as a new one, but it can still be used. | 舊手機雖不及新的時髦，卻還能用。 | Jiù shǒujī suī bùjí xīn de shímáo, què hái néng yòng. | 我的舊手機雖不及新的時髦卻還能用
        The average grade isn't as good as last time, but it's still not bad. | 平均成績雖不及上次，卻還不錯。 | Píngjūn chéngjī suī bùjí shàng cì, què hái búcuò.
        This mode isn't as good as the new one, but it's effective. | 這個模式雖不及新的，卻很有效。 | Zhège móshì suī bùjí xīn de, què hěn yǒuxiào.
        I'm not as persistent as he is, but I haven't given up. | 我雖不及他執著，卻沒有放棄。 | Wǒ suī bùjí tā zhízhuó, què méiyǒu fàngqì. | 我雖不及他執著卻沒放棄`],
      ['haidei', '除了…，還得…', 'besides …, also have to …', '得 is read děi here: must. One duty comes on top of another.', '除了.*還得', `
        For the tea ceremony, besides making tea, you also have to know the etiquette. | 學茶藝除了泡茶，還得懂禮數。 | Xué cháyì chúle pàochá, hái děi dǒng lǐshù.
        Besides working, I also have to look after the children. | 我除了上班，還得照顧孩子。 | Wǒ chúle shàngbān, hái děi zhàogù háizi. | 除了上班我還得照顧孩子
        Besides studying with all your might, you also have to rest. | 你/除了/拼命念書，/還得/休息。 | Nǐ/chúle/pīnmìng niànshū,/hái děi/xiūxi.
        Besides paying the rent, he also has to pay tuition. | 他/除了/付房租，/還得/付學費。 | Tā/chúle/fù fángzū,/hái děi/fù xuéfèi. | 他除了付房租還得繳學費 | 他除了付學費還得付房租
        Tomorrow, besides a meeting, I also have to see a client. | 明天/除了/開會，/還得/見客戶。 | Míngtiān/chúle/kāihuì,/hái děi/jiàn kèhù. | 明天除了開會我還得見客戶
        An actor, besides singing, also has to be able to dance. | 演員除了唱歌，還得會跳舞。 | Yǎnyuán chúle chànggē, hái děi huì tiàowǔ. | 演員除了會唱歌還得會跳舞
        To invest, besides having money, you also have to be cautious. | 投資除了有錢，還得謹慎。 | Tóuzī chúle yǒuqián, hái děi jǐnshèn. | 投資除了要有錢還得謹慎;投資除了有錢還得很謹慎
        Besides the scope of the exam, you also have to review grammar. | 除了考試的範圍，你還得複習文法。 | Chúle kǎoshì de fànwéi, nǐ hái děi fùxí wénfǎ. | 你除了考試的範圍還得複習文法
        A good design, besides combining cultures, also has to be useful. | 好的設計除了結合文化，還得好用。 | Hǎo de shèjì chúle jiéhé wénhuà, hái děi hǎoyòng. | 好的設計除了結合文化還得很好用
        A boss, besides having ambition, also has to be rational. | 老闆除了有野心，還得理性。 | Lǎobǎn chúle yǒu yěxīn, hái děi lǐxìng. | 老闆除了要有野心還得理性`],
      ['youdezhishi', '沒有…，有的只是…', 'there’s no …, only …', 'What you’d expect is missing; this is all there is.', '沒有.*有的只是', `
        There are no tall buildings here, only forest. | 這裡沒有高樓，有的只是森林。 | Zhèlǐ méiyǒu gāolóu, yǒu de zhǐ shì sēnlín.
        He has no money, only time. | 他沒有錢，有的只是時間。 | Tā méiyǒu qián, yǒu de zhǐ shì shíjiān.
        There's no love between them, only infatuation. | 他們/沒有/愛情，/有的只是/迷戀。 | Tāmen/méiyǒu/àiqíng,/yǒu de zhǐ shì/míliàn. | 他們沒有愛有的只是迷戀
        There's no cake on the table, only coffee. | 桌上/沒有/蛋糕，/有的只是/咖啡。 | Zhuō shàng/méiyǒu/dàngāo,/yǒu de zhǐ shì/kāfēi. | 桌子上沒有蛋糕有的只是咖啡 | 桌上沒有咖啡有的只是蛋糕
        There's no air conditioning in this room, only a window. | 這個房間/沒有/冷氣，/有的只是/窗戶。 | Zhège fángjiān/méiyǒu/lěngqì,/yǒu de zhǐ shì/chuānghù. | 這個房間沒有冷氣有的只是一個窗戶
        She has no friends, only a cat. | 她沒有朋友，有的只是一隻貓。 | Tā méiyǒu péngyou, yǒu de zhǐ shì yì zhī māo. | 她沒有朋友有的只是貓
        He has no inspiration, only pressure. | 他沒有靈感，有的只是壓力。 | Tā méiyǒu línggǎn, yǒu de zhǐ shì yālì.
        There's no answer, only more questions. | 沒有答案，有的只是更多問題。 | Méiyǒu dá'àn, yǒu de zhǐ shì gèng duō wèntí. | 沒有答案有的只是更多的問題
        There are no mansions there, only old houses. | 那裡沒有豪宅，有的只是老房子。 | Nàlǐ méiyǒu háozhái, yǒu de zhǐ shì lǎo fángzi.
        There's no food in the refrigerator, only beer. | 冰箱裡沒有菜，有的只是啤酒。 | Bīngxiāng lǐ méiyǒu cài, yǒu de zhǐ shì píjiǔ. | 冰箱裡沒有吃的有的只是啤酒`],
      ['zhidao', '大談…之道', 'to go on and on about the art of …', '之道 is “the way of”. 大談 makes gentle fun of someone who thinks they know it all.', '大談.*之道', `
        He went on and on about the art of success at the party. | 他在晚會上大談成功之道。 | Tā zài wǎnhuì shàng dà tán chénggōng zhī dào.
        She likes to go on and on about the art of losing weight. | 她喜歡大談減肥之道。 | Tā xǐhuan dà tán jiǎnféi zhī dào.
        The boss often goes on and on about the art of making money. | 老闆/常常/大談/賺錢/之道。 | Lǎobǎn/chángcháng/dà tán/zhuàn qián/zhī dào.
        The professor goes on and on about the art of learning. | 教授/大談/學習/之道。 | Jiàoshòu/dà tán/xuéxí/zhī dào. | 教授大談學習中文之道
        Grandpa goes on and on about the art of making tea. | 爺爺/大談/泡茶/之道。 | Yéye/dà tán/pàochá/zhī dào.
        The trendy designer goes on and on about the art of dressing up. | 新潮的設計師大談打扮之道。 | Xīncháo de shèjìshī dà tán dǎbàn zhī dào.
        A man in debt goes on and on about the art of saving money. | 負債的人大談省錢之道。 | Fùzhài de rén dà tán shěng qián zhī dào. | 一個負債的人大談省錢之道
        The conservative father goes on and on about the art of marriage. | 保守的父親大談婚姻之道。 | Bǎoshǒu de fùqīn dà tán hūnyīn zhī dào. | 保守的爸爸大談婚姻之道
        He's only worked for a year, and he goes on and on about the art of promotion. | 他才工作一年，就大談升遷之道。 | Tā cái gōngzuò yì nián, jiù dà tán shēngqiān zhī dào.
        The typical rich man goes on and on about the art of investing. | 典型的有錢人大談投資之道。 | Diǎnxíng de yǒuqián rén dà tán tóuzī zhī dào.`]
    ]],
    ['SIGNS & SCRIPTS', 'TWELVE ANIMALS, OLD CHARACTERS', '17–18', '“Believe it or not”, “not just …, also …”, how something is seen, “once …, then”, and “that way”.', [
      ['xinbuxin', '信不信由你，…', 'believe it or not, …', 'Said before (or after) something hard to believe.', '信不信由你', `
        Believe it or not, he's only twenty. | 信不信由你，他才二十歲。 | Xìn bu xìn yóu nǐ, tā cái èrshí suì.
        I saw a snake, believe it or not. | 我看到蛇了，信不信由你。 | Wǒ kàndào shé le, xìn bu xìn yóu nǐ. | 信不信由你我看到蛇了;信不信由你我看到了一條蛇
        Believe it or not, people born in the year of the tiger are brave. | 信不信由你，/屬虎的人/都/很勇敢。 | Xìn bu xìn yóu nǐ,/shǔ hǔ de rén/dōu/hěn yǒnggǎn. | 信不信由你屬虎的人很勇敢
        Believe it or not, she can speak eight languages. | 信不信由你，/她/會說/八種語言。 | Xìn bu xìn yóu nǐ,/tā/huì shuō/bā zhǒng yǔyán.
        Believe it or not, I haven't slept for three days. | 信不信由你，/我/已經/三天/沒睡了。 | Xìn bu xìn yóu nǐ,/wǒ/yǐjīng/sān tiān/méi shuì le. | 信不信由你我三天沒睡了
        Believe it or not, this picture uses only ink. | 信不信由你，這張畫只用墨。 | Xìn bu xìn yóu nǐ, zhè zhāng huà zhǐ yòng mò. | 信不信由你這幅畫只用墨
        Believe it or not, everyone of this star sign is stubborn. | 信不信由你，這個星座的人都很固執。 | Xìn bu xìn yóu nǐ, zhège xīngzuò de rén dōu hěn gùzhí.
        Believe it or not, my grandpa used to be illiterate. | 信不信由你，我爺爺以前是文盲。 | Xìn bu xìn yóu nǐ, wǒ yéye yǐqián shì wénmáng.
        Believe it or not, he's good at making friends. | 信不信由你，他善於交朋友。 | Xìn bu xìn yóu nǐ, tā shànyú jiāo péngyou. | 信不信由你他很善於交朋友
        Believe it or not, this cup of coffee costs a thousand dollars. | 信不信由你，這杯咖啡要一千塊。 | Xìn bu xìn yóu nǐ, zhè bēi kāfēi yào yìqiān kuài. | 信不信由你這杯咖啡一千塊`],
      ['bingbuzhi', '…並不只是…，也是…', 'not just …, but also …', '並 corrects what the listener may think.', '並不只是.*也是', `
        The zodiac animals are not just animals, but also culture. | 生肖並不只是動物，也是文化。 | Shēngxiào bìng bù zhǐ shì dòngwù, yě shì wénhuà.
        Travel is not just rest, but also learning. | 旅行並不只是休息，也是學習。 | Lǚxíng bìng bù zhǐ shì xiūxi, yě shì xuéxí.
        He's not just my teacher, but also my friend. | 他/並不只是/我的老師，/也是/我的朋友。 | Tā/bìng bù zhǐ shì/wǒ de lǎoshī,/yě shì/wǒ de péngyou. || 他並不只是我的朋友也是我的老師
        A mobile phone is not just a telephone, but also a camera. | 手機/並不只是/電話，/也是/照相機。 | Shǒujī/bìng bù zhǐ shì/diànhuà,/yě shì/zhàoxiàngjī. | 手機並不只是電話也是相機
        Coffee is not just a drink, but also a habit. | 咖啡/並不只是/飲料，/也是/習慣。 | Kāfēi/bìng bù zhǐ shì/yǐnliào,/yě shì/xíguàn. | 咖啡並不只是飲料也是一種習慣
        The way characters evolve is not just history, but also a story. | 文字的演變並不只是歷史，也是故事。 | Wénzì de yǎnbiàn bìng bù zhǐ shì lìshǐ, yě shì gùshì.
        Star signs are not just a game, but also a faith for many people. | 星座並不只是遊戲，也是很多人的信仰。 | Xīngzuò bìng bù zhǐ shì yóuxì, yě shì hěn duō rén de xìnyǎng.
        This classic is not just a novel, but also history. | 這本經典並不只是小說，也是歷史。 | Zhè běn jīngdiǎn bìng bù zhǐ shì xiǎoshuō, yě shì lìshǐ.
        This photo is not just a photo, but also the passing years. | 這張照片並不只是照片，也是歲月。 | Zhè zhāng zhàopiàn bìng bù zhǐ shì zhàopiàn, yě shì suìyuè.
        Failure is not just a blow, but also a chance. | 失敗並不只是打擊，也是機會。 | Shībài bìng bù zhǐ shì dǎjí, yě shì jīhuì.`],
      ['shiwei', '被（…）視為…', 'to be seen as …', 'How people look at someone or something. The people may stand after 被.', '被.*視為', `
        The dragon is seen as a symbol of good luck. | 龍被視為幸運的象徵。 | Lóng bèi shìwéi xìngyùn de xiàngzhēng.
        He is seen as the best athlete. | 他被視為最好的選手。 | Tā bèi shìwéi zuì hǎo de xuǎnshǒu.
        The number four is seen as unlucky by many people. | 數字四/被/很多人/視為/不吉利。 | Shùzì sì/bèi/hěn duō rén/shìwéi/bù jílì. | 四被很多人視為不吉利
        She is seen as a role model by her colleagues. | 她/被/同事/視為/榜樣。 | Tā/bèi/tóngshì/shìwéi/bǎngyàng.
        This movie is seen as a classic. | 這部電影/被/視為/經典。 | Zhè bù diànyǐng/bèi/shìwéi/jīngdiǎn. | 這個電影被視為經典;這部電影被視為經典電影
        He is seen by the boss as someone with potential. | 他被老闆視為有潛力的人。 | Tā bèi lǎobǎn shìwéi yǒu qiánlì de rén.
        Dogs are seen as alert animals. | 狗被視為機警的動物。 | Gǒu bèi shìwéi jījǐng de dòngwù.
        At present this is seen as the best method. | 目前這被視為最好的方法。 | Mùqián zhè bèi shìwéi zuì hǎo de fāngfǎ. | 這目前被視為最好的方法
        Being late is seen as impolite. | 遲到被視為沒有禮貌。 | Chídào bèi shìwéi méiyǒu lǐmào. | 遲到被視為沒禮貌
        His image is seen as conservative. | 他的形象被視為保守。 | Tā de xíngxiàng bèi shìwéi bǎoshǒu. | 他的形象被視為很保守`],
      ['yidan', '一旦…，就…', 'once …, then …', 'After this one step there’s a result you can’t avoid.', '一旦.*就', `
        Once you start, you can't stop. | 一旦開始，就不能停。 | Yídàn kāishǐ, jiù bù néng tíng. | 一旦開始就停不下來;一旦開始你就不能停
        Once you sign the contract, you can't change your mind. | 一旦簽了契約，就不能後悔。 | Yídàn qiān le qìyuē, jiù bù néng hòuhuǐ. | 一旦簽了契約你就不能後悔
        Once it rains, there are traffic jams here. | 一旦/下雨，/這裡/就/塞車。 | Yídàn/xiàyǔ,/zhèlǐ/jiù/sāichē. | 一旦下雨這裡就會塞車
        Once it's deleted, the file can't be found again. | 一旦/刪除，/檔案/就/找不到了。 | Yídàn/shānchú,/dǎng'àn/jiù/zhǎo bu dào le. | 一旦刪除檔案就找不到了;一旦刪除檔案就找不回來了
        Once you're used to it, you'll like it. | 一旦/習慣了，/你/就會/喜歡。 | Yídàn/xíguàn le,/nǐ/jiù huì/xǐhuan. | 一旦你習慣了就會喜歡;一旦習慣了就會喜歡
        Once he leaves land, he gets scared. | 一旦離開陸地，他就會害怕。 | Yídàn líkāi lùdì, tā jiù huì hàipà. | 一旦離開陸地他就害怕;他一旦離開陸地就會害怕
        Once you come into contact with Chinese culture, you'll love it. | 一旦接觸中國文化，你就會喜歡。 | Yídàn jiēchù Zhōngguó wénhuà, nǐ jiù huì xǐhuan. | 一旦接觸中國文化你就會愛上它;一旦你接觸中國文化就會喜歡
        Once the order is wrong, the meaning is different. | 一旦順序錯了，意思就不一樣。 | Yídàn shùnxù cuò le, yìsi jiù bù yíyàng. | 一旦順序錯了意思就不一樣了;一旦順序不對意思就不一樣
        Once they graduate, many people feel at a loss. | 一旦畢業，很多人就會覺得茫然。 | Yídàn bìyè, hěn duō rén jiù huì juéde mángrán. | 一旦畢業很多人就覺得茫然;一旦畢業了很多人就覺得很茫然
        Once you have children, life isn't so leisurely any more. | 一旦有了孩子，生活就不悠閒了。 | Yídàn yǒu le háizi, shēnghuó jiù bù yōuxián le. | 一旦有了孩子生活就沒那麼悠閒了`],
      ['zheyangyilai', '…，這樣一來，…', 'that way, then', 'First what you do, then what it leads to.', '這樣一來', `
        Let's take the metro. That way we won't be stuck in traffic. | 我們坐捷運吧，這樣一來就不會塞車。 | Wǒmen zuò jiéyùn ba, zhèyàng yì lái jiù bú huì sāichē. | 我們坐捷運吧這樣一來就不會塞車了
        Draw the outline first. That way it's easy. | 先把輪廓畫好，這樣一來就容易了。 | Xiān bǎ lúnkuò huà hǎo, zhèyàng yì lái jiù róngyì le. | 先畫輪廓這樣一來就容易了
        Set off a bit earlier. That way you won't be late. | 早點出發，/這樣一來/就/不會遲到。 | Zǎodiǎn chūfā,/zhèyàng yì lái/jiù/bú huì chídào. | 早點出發這樣一來你就不會遲到;早一點出發這樣一來就不會遲到
        Write the characters bigger. That way Grandma can read them. | 把字/寫大一點，/這樣一來/奶奶/就/看得懂。 | Bǎ zì/xiě dà yìdiǎn,/zhèyàng yì lái/nǎinai/jiù/kàn de dǒng. | 把字寫大一點這樣一來奶奶就看得懂了
        I live near the company. That way I don't need to drive. | 我/住在公司附近，/這樣一來/就/不用開車。 | Wǒ/zhù zài gōngsī fùjìn,/zhèyàng yì lái/jiù/búyòng kāichē. | 我住在公司附近這樣一來我就不用開車
        Please arrange them in order. That way we can find them fast. | 請按照順序排列，這樣一來很快就能找到。 | Qǐng ànzhào shùnxù páiliè, zhèyàng yì lái hěn kuài jiù néng zhǎodào. | 請按照順序排列這樣一來就能很快找到
        He learned Chinese. That way he can chat with Grandma. | 他學會了中文，這樣一來就能跟外婆聊天了。 | Tā xuéhuì le Zhōngwén, zhèyàng yì lái jiù néng gēn wàipó liáotiān le. | 他學會了中文這樣一來就可以跟外婆聊天
        Check it carefully once more. That way there won't be mistakes. | 再仔細檢查一次，這樣一來就不會錯了。 | Zài zǐxì jiǎnchá yí cì, zhèyàng yì lái jiù bú huì cuò le. | 再仔細檢查一次這樣一來就不會錯
        Ask more questions. That way you won't be puzzled. | 多問問題，這樣一來就不會困惑。 | Duō wèn wèntí, zhèyàng yì lái jiù bú huì kùnhuò. | 多問問題這樣一來你就不會困惑了
        Polish the wording once more. That way the sentence will be better. | 再推敲一次，這樣一來句子會更好。 | Zài tuīqiāo yí cì, zhèyàng yì lái jùzi huì gèng hǎo. | 再推敲一次這樣一來句子就會更好`]
    ]],
    ['PEOPLE & PLANET', 'BILLIONS OF US, HELPING HANDS', '19–20', '“Such a small … and yet”, “as far as … goes”, “must … in order to”, “no longer …, but …”, and “then how could …”.', [
      ['xiaojing', '小小…竟…', 'such a small …, and yet …', '竟 is the formal 居然: you’d never expect it of something this small.', '小小.*竟', `
        Such a small mistake, and yet it brought a big problem. | 小小的錯竟帶來大問題。 | Xiǎoxiǎo de cuò jìng dàilái dà wèntí.
        Such a small cup of tea, and yet it costs 500 dollars! | 小小一杯茶竟要五百塊！ | Xiǎoxiǎo yì bēi chá jìng yào wǔbǎi kuài! | 小小的一杯茶竟要五百塊
        Such a small shop, and yet it has 500 customers. | 小小的店/竟/有/五百個客人。 | Xiǎoxiǎo de diàn/jìng/yǒu/wǔbǎi ge kèrén.
        Such a small child, and yet he can drive! | 小小的孩子/竟/會/開車！ | Xiǎoxiǎo de háizi/jìng/huì/kāichē! | 小小的小孩竟會開車
        Such a small gift, and yet it made her cry. | 小小的禮物/竟/讓她/哭了。 | Xiǎoxiǎo de lǐwù/jìng/ràng tā/kū le. | 小小的禮物竟讓她哭
        Such a small planet, and yet so many people live on it. | 小小的星球竟住了這麼多人。 | Xiǎoxiǎo de xīngqiú jìng zhù le zhème duō rén. | 小小的星球竟住了那麼多人
        Such a small city, and yet it has three universities. | 小小的城市竟有三所大學。 | Xiǎoxiǎo de chéngshì jìng yǒu sān suǒ dàxué. | 小小的城市竟有三個大學
        Such a small cold, and yet it has aftereffects. | 小小的感冒竟有後遺症。 | Xiǎoxiǎo de gǎnmào jìng yǒu hòuyízhèng.
        Such a small baby, and yet so loud! | 小小的嬰兒竟這麼大聲！ | Xiǎoxiǎo de yīng'ér jìng zhème dà shēng!
        Such a small strategy, and yet it lowered the cost. | 小小的策略竟降低了成本。 | Xiǎoxiǎo de cèlüè jìng jiàngdī le chéngběn.`],
      ['eryan', '就…而言', 'as far as … goes, in terms of', 'It limits what you say to one side of things. More formal than 對…來說.', '就.*而言', `
        In terms of price, this one is the best. | 就價錢而言，這個最好。 | Jiù jiàqián ér yán, zhège zuì hǎo. | 就價錢而言這個是最好的
        As far as developed countries go, this isn't a problem. | 就發達國家而言，這不是問題。 | Jiù fādá guójiā ér yán, zhè bú shì wèntí.
        In terms of safety, taking the train is better. | 就/安全/而言，/坐火車/比較好。 | Jiù/ānquán/ér yán,/zuò huǒchē/bǐjiào hǎo. | 就安全而言搭火車比較好
        In terms of lifespan, women live longer than men. | 就/壽命/而言，/女人/比/男人長。 | Jiù/shòumìng/ér yán,/nǚrén/bǐ/nánrén cháng.
        In terms of experience, he's the most suitable. | 就/經驗/而言，/他/最適合。 | Jiù/jīngyàn/ér yán,/tā/zuì shìhé. | 就經驗而言他是最適合的
        In terms of environment, the country is better than the city. | 就環境而言，鄉下比城市好。 | Jiù huánjìng ér yán, xiāngxià bǐ chéngshì hǎo.
        As far as developing countries go, education is an important issue. | 就開發中國家而言，教育是重要的課題。 | Jiù kāifāzhōng guójiā ér yán, jiàoyù shì zhòngyào de kètí. | 就開發中國家而言教育是一個重要的課題
        In terms of population, this country is the biggest. | 就人口而言，這個國家最大。 | Jiù rénkǒu ér yán, zhège guójiā zuì dà. | 就人口而言這個國家是最大的
        As far as babies go, sleep is the most important. | 就嬰兒而言，睡覺最重要。 | Jiù yīng'ér ér yán, shuìjiào zuì zhòngyào. | 就嬰兒而言睡覺是最重要的
        As far as the universe goes, people are tiny. | 就宇宙而言，人很小。 | Jiù yǔzhòu ér yán, rén hěn xiǎo. | 就宇宙而言人非常小`],
      ['bixu', '必須…，才能…', 'must … in order to …', 'The condition can’t be skipped; 才能 says what it opens up.', '必須.*才能', `
        We must cooperate in order to survive. | 我們必須合作，才能生存。 | Wǒmen bìxū hézuò, cái néng shēngcún.
        You must work hard in order to succeed. | 你必須努力，才能成功。 | Nǐ bìxū nǔlì, cái néng chénggōng. | 必須努力才能成功
        You must apply first in order to go in. | 你/必須/先申請，/才能/進去。 | Nǐ/bìxū/xiān shēnqǐng,/cái néng/jìnqù. | 必須先申請才能進去
        A person must be self-reliant in order to have dignity. | 人/必須/自立，/才能/有尊嚴。 | Rén/bìxū/zìlì,/cái néng/yǒu zūnyán.
        The plan must be approved by the boss in order to start. | 計畫/必須/老闆核准，/才能/開始。 | Jìhuà/bìxū/lǎobǎn hézhǔn,/cái néng/kāishǐ. | 計畫必須先老闆核准才能開始;這個計畫必須老闆核准才能開始
        We must lower pollution in order to protect the Earth. | 我們必須降低污染，才能保護地球。 | Wǒmen bìxū jiàngdī wūrǎn, cái néng bǎohù dìqiú. | 必須降低污染才能保護地球;我們必須減少污染才能保護地球
        You must change your habits in order to extend your lifespan. | 你必須改變習慣，才能延長壽命。 | Nǐ bìxū gǎibiàn xíguàn, cái néng yáncháng shòumìng. | 必須改變習慣才能延長壽命
        They must have an education in order to break away from poverty. | 他們必須有教育，才能脫離貧窮。 | Tāmen bìxū yǒu jiàoyù, cái néng tuōlí pínqióng. | 必須有教育才能脫離貧窮
        You must have ideals in order to be a good teacher. | 你必須有理念，才能當好老師。 | Nǐ bìxū yǒu lǐniàn, cái néng dāng hǎo lǎoshī. | 必須有理念才能當好老師;你必須有理念才能當一個好老師
        They must fight for it in order to get a chance. | 他們必須爭取，才能得到機會。 | Tāmen bìxū zhēngqǔ, cái néng dédào jīhuì. | 他們必須爭取才能有機會`],
      ['buzai', '不再…，而是…', 'no longer …, but …', 'The old way is over; 而是 brings the new one.', '不再.*而是', `
        He no longer complains, but works hard. | 他不再抱怨，而是努力工作。 | Tā bú zài bàoyuàn, ér shì nǔlì gōngzuò.
        The mobile phone is no longer just a telephone, but a small computer. | 手機不再只是電話，而是小電腦。 | Shǒujī bú zài zhǐ shì diànhuà, ér shì xiǎo diànnǎo. | 手機不再只是電話而是一台小電腦
        She no longer waits for a chance, but fights for it herself. | 她/不再/等機會，/而是/自己爭取。 | Tā/bú zài/děng jīhuì,/ér shì/zìjǐ zhēngqǔ. | 她不再等機會而是自己去爭取
        We no longer argue, but communicate properly. | 我們/不再/吵架，/而是/好好溝通。 | Wǒmen/bú zài/chǎojià,/ér shì/hǎohǎo gōutōng.
        He no longer stays up late, but goes to bed early. | 他/不再/熬夜，/而是/早點/睡覺。 | Tā/bú zài/áoyè,/ér shì/zǎodiǎn/shuìjiào. | 他不再熬夜而是早睡
        Relief is no longer giving money, but teaching people to be self-reliant. | 救濟不再是給錢，而是教人自立。 | Jiùjì bú zài shì gěi qián, ér shì jiāo rén zìlì. | 救濟不再是給錢而是教別人自立
        The poverty line is no longer a number, but real people. | 貧窮線不再是數字，而是真的人。 | Pínqióngxiàn bú zài shì shùzì, ér shì zhēn de rén.
        The problem is no longer famine, but waste. | 問題不再是饑荒，而是浪費。 | Wèntí bú zài shì jīhuāng, ér shì làngfèi.
        Old people no longer stay at home, but travel everywhere. | 老人不再待在家裡，而是到處旅行。 | Lǎorén bú zài dāi zài jiālǐ, ér shì dàochù lǚxíng. | 老人不再待在家而是到處去旅行
        She no longer looks forward to help, but believes in herself. | 她不再期待幫忙，而是相信自己。 | Tā bú zài qídài bāngmáng, ér shì xiāngxìn zìjǐ. | 她不再期待別人幫忙而是相信自己`],
      ['zenneng', '…，又怎能…？', 'then how could …?', 'If the first part is missing, the second is impossible. No answer expected.', '又怎能', `
        You don't work hard. Then how could you succeed? | 你不努力，又怎能成功？ | Nǐ bù nǔlì, yòu zěn néng chénggōng? | 不努力你又怎能成功
        What exactly do you want? You don't say it, so how could I know? | 你究竟要什麼？你不說，我又怎能知道？ | Nǐ jiùjìng yào shénme? Nǐ bù shuō, wǒ yòu zěn néng zhīdào? | 你究竟想要什麼你不說我又怎能知道
        Without water, how could we survive? | 沒有水，/我們/又怎能/生存？ | Méiyǒu shuǐ,/wǒmen/yòu zěn néng/shēngcún?
        You don't believe in yourself. Then how could others believe you? | 你/不相信自己，/別人/又怎能/相信你？ | Nǐ/bù xiāngxìn zìjǐ,/biérén/yòu zěn néng/xiāngxìn nǐ?
        Without money, how could he go abroad? | 沒有錢，/他/又怎能/出國？ | Méiyǒu qián,/tā/yòu zěn néng/chūguó? | 他沒有錢又怎能出國
        You don't know him. Then how could you say he's bad? | 你不認識他，又怎能說他不好？ | Nǐ bú rènshì tā, yòu zěn néng shuō tā bù hǎo? | 你不認識他你又怎能說他不好
        Without a channel to communicate, how could we solve the controversy? | 沒有溝通的途徑，又怎能解決爭議？ | Méiyǒu gōutōng de tújìng, yòu zěn néng jiějué zhēngyì? | 沒有溝通的途徑我們又怎能解決爭議
        Without exploring the reasons, how could you find the answer? | 不探討原因，又怎能找到答案？ | Bú tàntǎo yuányīn, yòu zěn néng zhǎodào dá'àn? | 不探討原因你又怎能找到答案
        Without friends, how could he be happy? | 沒有朋友，他又怎能快樂？ | Méiyǒu péngyou, tā yòu zěn néng kuàilè? | 他沒有朋友又怎能快樂
        If fairness doesn't exist, how could we cooperate? | 公平不存在，我們又怎能合作？ | Gōngpíng bù cúnzài, wǒmen yòu zěn néng hézuò? | 如果公平不存在我們又怎能合作`]
    ]]
  ];

  const WORDS = [
    ['BARGAINS & LANTERNS', `效率 xiàolǜ efficiency; 故障 gùzhàng to_break_down_(a_machine); 快遞 kuàidì courier express_delivery; 住宅區 zhùzháiqū residential_area; 保證書 bǎozhèngshū warranty; 仿冒品 fǎngmàopǐn counterfeit; 瑕疵 xiácī flaw; 起初 qǐchū at_first; 連續 liánxù in_a_row; 差別 chābié difference; 統一發票 tǒngyī_fāpiào receipt_(from_a_shop); 中獎 zhòngjiǎng to_win_the_lottery; 專輯 zhuānjí album_(music); 貪 tān greedy; 團圓 tuányuán family_reunion; 拜年 bàinián to_pay_a_New_Year_visit; 壓歲錢 yāsuìqián New_Year's_money; 春聯 chūnlián spring_couplets; 元宵節 Yuánxiāojié Lantern_Festival; 燈謎 dēngmí lantern_riddle; 湯圓 tāngyuán sweet_rice_balls; 傳說 chuánshuō legend; 吉利 jílì auspicious; 陰曆 yīnlì lunar_calendar`],
    ['GROWTH & ROADS', `階段 jiēduàn stage_(of_a_process) phase; 終身 zhōngshēn lifelong; 榜樣 bǎngyàng role_model; 正面 zhèngmiàn positive; 負面 fùmiàn negative; 教材 jiàocái teaching_materials; 依賴 yīlài to_rely_on; 選擇 xuǎnzé choice; 成就 chéngjiù achievement; 行為 xíngwéi behavior; 尊重 zūnzhòng to_respect; 吸收 xīshōu to_absorb; 提升 tíshēng to_raise_(a_level); 應付 yìngfù to_cope_with; 古蹟 gǔjī historic_site; 旅程 lǚchéng journey; 旋律 xuánlǜ melody; 演奏 yǎnzòu to_perform_(music); 焦急 jiāojí anxious; 竊賊 qièzéi thief; 尋找 xúnzhǎo to_search_for; 獨自 dúzì alone; 報案 bào'àn to_report_to_the_police; 補辦 bǔbàn to_get_a_replacement; 旺季 wàngjì peak_season`],
    ['MEDALS & HANDS', `選手 xuǎnshǒu athlete; 金牌 jīnpái gold_medal; 光榮 guāngróng honored glorious; 典禮 diǎnlǐ ceremony; 組織 zǔzhī organization; 世紀 shìjì century; 貢獻 gòngxiàn contribution; 象徵 xiàngzhēng symbol to_symbolize; 團結 tuánjié united; 國籍 guójí nationality; 永遠 yǒngyuǎn forever; 和諧 héxié harmonious; 趨勢 qūshì trend; 疲勞 píláo fatigue; 消遣 xiāoqiǎn pastime; 混亂 hùnluàn chaos chaotic; 缺少 quēshǎo to_lack; 逐漸 zhújiàn gradually; 維護 wéihù to_safeguard; 參與 cānyù to_take_part_in; 有效 yǒuxiào effective; 公益 gōngyì charity_work; 發揮 fāhuī to_bring_into_play; 人際關係 rénjì_guānxi interpersonal_relationships; 體驗 tǐyàn to_experience; 無數 wúshù countless; 援助 yuánzhù to_aid`],
    ['HABITS & HEALING', `二手菸 èrshǒuyān secondhand_smoke; 靈感 línggǎn inspiration; 娛樂 yúlè entertainment; 樂趣 lèqù enjoyment; 藉口 jièkǒu excuse; 火災 huǒzāi fire_(a_disaster); 震驚 zhènjīng shocked; 冤枉 yuānwǎng to_accuse_wrongly to_wrong_someone; 吸引力 xīyǐnlì appeal attraction; 養成 yǎngchéng to_form_a_habit; 呼籲 hūyù to_call_on_people; 違規 wéiguī to_break_the_rules; 制止 zhìzhǐ to_put_a_stop_to; 防止 fángzhǐ to_prevent; 重新 chóngxīn all_over_again anew; 撫養 fǔyǎng to_bring_up_(a_child); 面臨 miànlín to_be_faced_with; 承受 chéngshòu to_bear; 克服 kèfú to_overcome; 分擔 fēndān to_carry_part_of_the_load; 成熟 chéngshóu mature; 穩定 wěndìng stable; 情緒 qíngxù emotions; 打擊 dǎjí blow_(a_shock) setback; 過度 guòdù excessive; 彌補 míbǔ to_make_up_for; 寵愛 chǒng'ài to_spoil_(a_child)`],
    ['PLANS & STREAMS', `擁有 yōngyǒu to_possess; 特質 tèzhí trait; 危機 wéijī crisis; 挑剔 tiāotì picky; 不妨 bùfáng might_as_well; 美滿 měimǎn blissful; 成就感 chéngjiùgǎn sense_of_achievement; 跳槽 tiàocáo to_switch_jobs; 累積 lěijī to_accumulate; 領域 lǐngyù field_(of_work_or_study); 誠意 chéngyì sincerity; 固定 gùdìng fixed regular; 開支 kāizhī expenses; 貶值 biǎnzhí to_lose_value; 儲蓄 chúxù savings; 清醒 qīngxǐng awake clear-headed; 清澈 qīngchè crystal_clear_(water); 茂密 màomì dense_(plants); 溪流 xīliú stream; 濃煙 nóngyān thick_smoke; 紫外線 zǐwàixiàn ultraviolet_rays; 避免 bìmiǎn to_avoid; 溫室氣體 wēnshì_qìtǐ greenhouse_gas; 排放 páifàng to_emit; 推行 tuīxíng to_put_into_practice; 景觀 jǐngguān landscape; 使命 shǐmìng mission`],
    ['TASTE & HEALTH', `體質 tǐzhì constitution_(of_the_body); 抵抗力 dǐkànglì immunity; 過程 guòchéng process; 遺傳 yíchuán heredity hereditary; 因素 yīnsù factor; 腸胃 chángwèi digestion stomach_and_intestines; 保養 bǎoyǎng to_care_for_(skin,_a_car); 循環 xúnhuán circulation cycle; 農藥 nóngyào pesticide; 含有 hányǒu to_contain; 色素 sèsù food_coloring; 調味料 tiáowèiliào seasoning; 營養 yíngyǎng nutrition; 均衡 jūnhéng balanced; 昂貴 ángguì high-priced; 偏食 piānshí to_eat_only_what_you_like; 心態 xīntài mindset; 素食 sùshí vegetarian_food; 招牌 zhāopái shop_sign signboard; 漢堡 hànbǎo hamburger; 披薩 pīsà pizza; 蔬菜 shūcài vegetables; 維生素 wéishēngsù vitamin; 犧牲 xīshēng to_sacrifice; 蛋白質 dànbáizhí protein; 利弊 lìbì pros_and_cons; 口感 kǒugǎn texture_(in_the_mouth)`],
    ['SCREENS & BAGS', `攜帶 xīdài to_carry_with_you; 採取 cǎiqǔ to_adopt_(a_method); 保留 bǎoliú to_hold_(a_seat) to_reserve; 顯示 xiǎnshì to_display; 時差 shíchā time_difference jet_lag; 貨幣 huòbì currency; 換算 huànsuàn to_convert_(units); 靈敏 língmǐn sensitive_(quick_to_react); 熱潮 rècháo craze; 威脅 wēixié to_threaten threat; 儲存 chúcún to_store; 容量 róngliàng capacity; 提供 tígōng to_provide; 多元化 duōyuánhuà diverse; 缺點 quēdiǎn shortcoming; 畢竟 bìjìng after_all; 測試 cèshì trial_run; 潛力 qiánlì potential; 衝擊 chōngjí impact; 暢銷 chàngxiāo best-selling; 週刊 zhōukān weekly_magazine; 導致 dǎozhì to_lead_to; 培養 péiyǎng to_cultivate; 外快 wàikuài extra_income; 忽視 hūshì to_neglect; 服飾 fúshì clothing_and_accessories; 專櫃 zhuānguì counter_(in_a_store); 幾乎 jīhū almost; 偶爾 ǒu'ěr once_in_a_while`],
    ['LOFTS & TEACUPS', `保守 bǎoshǒu conservative; 新潮 xīncháo trendy; 拼命 pīnmìng with_all_one's_might; 模式 móshì mode; 豪宅 háozhái mansion; 典型 diǎnxíng typical; 濃厚 nónghòu strong_(interest); 別墅 biéshù villa; 淘汰 táotài to_eliminate elimination; 謹慎 jǐnshèn cautious; 範圍 fànwéi scope; 理性 lǐxìng rational; 負債 fùzhài in_debt; 冒險 màoxiǎn adventure to_take_a_risk; 升遷 shēngqiān promotion_(at_work); 野心 yěxīn ambition; 茶藝 cháyì tea_ceremony; 執著 zhízhuó persistent; 掌聲 zhǎngshēng applause; 時髦 shímáo fashionable; 禮數 lǐshù etiquette; 平均 píngjūn average; 分享 fēnxiǎng to_share; 木偶 mù'ǒu puppet; 記憶 jìyì memory; 結合 jiéhé to_combine; 迷戀 míliàn infatuation`],
    ['STARS & INK', `生肖 shēngxiào Chinese_zodiac_animal; 屬 shǔ to_be_born_in_the_year_of; 順序 shùnxù order_(sequence) sequence; 排列 páiliè to_arrange_in_order; 陸地 lùdì dry_land; 形象 xíngxiàng image_(public); 善於 shànyú to_be_good_at; 機警 jījǐng alert; 悠閒 yōuxián leisurely; 固執 gùzhí stubborn; 仔細 zǐxì careful_(thorough); 星座 xīngzuò star_sign; 歲月 suìyuè passing_years; 演變 yǎnbiàn evolution_(of_a_thing); 信仰 xìnyǎng faith; 文盲 wénmáng illiterate; 接觸 jiēchù to_come_into_contact_with; 經典 jīngdiǎn classic; 茫然 mángrán at_a_loss; 契約 qìyuē contract; 困惑 kùnhuò puzzled; 刪除 shānchú to_delete; 輪廓 lúnkuò outline; 目前 mùqián at_present; 推敲 tuīqiāo to_polish_the_wording; 墨 mò ink`],
    ['CRADLE & COSMOS', `宇宙 yǔzhòu universe; 星球 xīngqiú planet; 生存 shēngcún to_survive; 探討 tàntǎo to_explore_(a_question); 嬰兒 yīng'ér baby infant; 降低 jiàngdī to_lower; 饑荒 jīhuāng famine; 發達 fādá developed_(country); 開發中 kāifāzhōng developing_(country); 壽命 shòumìng lifespan; 延長 yáncháng to_extend; 救濟 jiùjì relief_(for_the_poor); 自立 zìlì self-reliant; 存在 cúnzài to_exist; 貧窮線 pínqióngxiàn poverty_line; 核准 hézhǔn to_approve; 爭取 zhēngqǔ to_fight_for; 期待 qídài to_look_forward_to; 脫離 tuōlí to_break_away_from; 後遺症 hòuyízhèng aftereffect; 理念 lǐniàn guiding_beliefs; 尊嚴 zūnyán dignity; 途徑 tújìng channel_(way_to_do_something); 爭議 zhēngyì controversy; 策略 cèlüè strategy; 課題 kètí issue; 究竟 jiùjìng exactly_(in_questions)`]
  ];

  // Characters that two of these words share, as in content-book3.js.
  const LINES = {
    效: ['effect'], 快: ['fast', '外快'], 宅: ['residence'], 保: ['to protect, to keep'], 冒: ['to risk; to pass off as'], 差: ['to differ'],
    別: ['to tell apart; other'], 發: ['to send out, to develop'], 中: ['to hit the mark', '開發中'], 團: ['group, round'], 圓: ['round'], 歲: ['year'],
    元: ['first; unit'], 傳: ['to pass on'], 利: ['benefit, luck'], 面: ['face, side'], 負: ['to carry; minus'], 選: ['to choose'],
    成: ['to become, to accomplish'], 就: ['to achieve'], 行: ['to do, to carry out'], 尊: ['to honor'], 重: ['to give weight to', '重新'], 吸: ['to suck in, to draw in'],
    提: ['to lift, to hold out'], 升: ['to rise'], 演: ['to perform', '演變'], 自: ['self'], 補: ['to fill a gap'], 牌: ['sign, plate'],
    典: ['standard work, ceremony'], 禮: ['ceremony, manners'], 象: ['shape, sign'], 結: ['to tie together'], 缺: ['to lack'], 維: ['to hold together'],
    有: ['to have'], 體: ['body, form'], 數: ['number', '禮數'], 靈: ['spirit, quick'], 感: ['to feel'], 樂: ['joy'],
    口: ['mouth'], 養: ['to raise, to nourish'], 止: ['to stop'], 新: ['new'], 服: ['clothes', '克服'], 分: ['to divide, to share out'],
    定: ['fixed, settled'], 擊: ['to strike'], 過: ['to pass through', '過度'], 質: ['nature, substance'], 固: ['firm, solid'], 儲: ['to store'],
    清: ['clear'], 濃: ['thick, strong'], 外: ['outside'], 線: ['line'], 排: ['to line up', '排放'], 推: ['to push'],
    命: ['life', '使命'], 遺: ['to leave behind'], 素: ['basic element; plain'], 均: ['even'], 食: ['to eat, food'], 取: ['to take, to get'],
    時: ['time'], 潮: ['tide, trend'], 存: ['to keep, to be there'], 竟: ['in the end'], 偶: ['by chance; figure', '木偶'], 理: ['reason'],
    執: ['to hold on to'], 星: ['star'], 爭: ['to compete for, to argue']
  };

  window.SP_ADD_BOOK(5, LEVELS, WORDS, LINES, [9, 9, 9, 9, 9, 9, 9, 9, 9, 9]);
})();
