/* SPEAKPACE // BOOK 4: grammar and words of lessons 1–14 of 實用視聽華語 4 (Practical Audio-Visual Chinese 4), two lessons a level.
 * Only the words and the structures come from the book. The sentences are the lab's own: don't copy the book's here.
 * The format is described at the top of content-book3.js.
 */
(function () {
  const LEVELS = [
    ['PARTIES & PASTIMES', 'SHOW NIGHT, DAYS OFF', '1–2', '“At last”, “one moment … the next”, something that won’t stop, “no choice but to”, and a surprise.', [
      ['zongsuan', '總算…', 'at last, after all', 'Relief: it took long or was uncertain, but now it is done. It stands before the verb.', '總算', `
        The work is done at last. I can relax. | 工作總算做完了，可以放鬆了。 | Gōngzuò zǒngsuàn zuò wán le, kěyǐ fàngsōng le.
        You're here at last! | 你總算來了！ | Nǐ zǒngsuàn lái le!
        The computer is fixed at last. | 電腦/總算/修理/好了。 | Diànnǎo/zǒngsuàn/xiūlǐ/hǎo le.
        I've found my glasses at last. | 我/總算/找到/眼鏡/了。 | Wǒ/zǒngsuàn/zhǎodào/yǎnjìng/le. | 我總算找到我的眼鏡了
        The rain has stopped at last. | 雨/總算/停/了。 | Yǔ/zǒngsuàn/tíng/le.
        The party went smoothly after all. | 晚會總算很順利。 | Wǎnhuì zǒngsuàn hěn shùnlì.
        He dares to go on stage at last. | 他總算敢上台了。 | Tā zǒngsuàn gǎn shàngtái le.
        The poster is finished at last. | 海報/總算/做好/了。 | Hǎibào/zǒngsuàn/zuò hǎo/le. | 海報總算做完了
        We have time to go shopping at last. | 我們總算有時間逛街了。 | Wǒmen zǒngsuàn yǒu shíjiān guàngjiē le. | 我們總算有時間去逛街了
        She did her makeup for an hour. At last she's ready. | 她化妝化了一個小時，總算好了。 | Tā huàzhuāng huà le yí ge xiǎoshí, zǒngsuàn hǎo le.`],
      ['yihuir', '一會兒…，一會兒…', 'one moment …, the next …', 'Two things that keep taking turns. Each 一會兒 stands before its verb or adjective.', '一會兒.*一會兒', `
        He sings one moment and dances the next. | 他一會兒唱歌，一會兒跳舞。 | Tā yíhuǐr chànggē, yíhuǐr tiàowǔ.
        The weather is cold one moment and hot the next. | 天氣一會兒冷，一會兒熱。 | Tiānqì yíhuǐr lěng, yíhuǐr rè.
        The child cries one moment and laughs the next. | 小孩/一會兒哭，/一會兒笑。 | Xiǎohái/yíhuǐr kū,/yíhuǐr xiào. | 小孩一會兒笑一會兒哭 | 小孩一會兒笑一會兒哭
        The lights are bright one moment and dark the next. | 燈光/一會兒亮，/一會兒暗。 | Dēngguāng/yíhuǐr liàng,/yíhuǐr àn. | 燈光一會兒暗一會兒亮 | 燈光一會兒暗一會兒亮
        You want tea one moment and coffee the next. | 你/一會兒要喝茶，/一會兒要喝咖啡。 | Nǐ/yíhuǐr yào hē chá,/yíhuǐr yào hē kāfēi. | 你一會兒要喝咖啡一會兒要喝茶 | 你一會兒要喝咖啡一會兒要喝茶
        One moment she wants to go camping, the next to a hot spring. | 她一會兒想去露營，一會兒想去溫泉。 | Tā yíhuǐr xiǎng qù lùyíng, yíhuǐr xiǎng qù wēnquán.
        It rains one moment and the sun comes out the next. | 一會兒下雨，一會兒出太陽。 | Yíhuǐr xiàyǔ, yíhuǐr chū tàiyáng.
        He looks in the mirror one moment and at his phone the next. | 他一會兒看鏡子，一會兒看手機。 | Tā yíhuǐr kàn jìngzi, yíhuǐr kàn shǒujī.
        The boss says yes one moment and no the next. | 老闆一會兒說好，一會兒說不好。 | Lǎobǎn yíhuǐr shuō hǎo, yíhuǐr shuō bù hǎo. | 老闆一會兒說可以一會兒說不可以
        On Sundays I read for a bit, then play games for a bit. | 星期天我一會兒看書，一會兒玩遊戲。 | Xīngqítiān wǒ yíhuǐr kàn shū, yíhuǐr wán yóuxì. | 我星期天一會兒看書一會兒玩遊戲`],
      ['ge-buting', 'V個不停', 'to keep on …, non-stop', 'The action goes on and on, often to someone’s annoyance. With an object, say the verb again: 玩遊戲玩個不停.', '個不停', `
        It won't stop raining. | 雨下個不停。 | Yǔ xià ge bù tíng.
        He won't stop talking. | 他說個不停。 | Tā shuō ge bù tíng.
        The child won't stop crying. | 小孩/哭個/不停。 | Xiǎohái/kū ge/bù tíng.
        The phone won't stop ringing. | 電話/響個/不停。 | Diànhuà/xiǎng ge/bù tíng.
        Everyone kept laughing. | 大家/都/笑個/不停。 | Dàjiā/dōu/xiào ge/bù tíng. | 大家笑個不停
        Mom is busy without a break. | 媽媽忙個不停。 | Māma máng ge bù tíng. | 我媽媽忙個不停
        On stage he was so nervous that he kept sweating. | 他上台很緊張，流汗流個不停。 | Tā shàngtái hěn jǐnzhāng, liúhàn liú ge bù tíng.
        My little brother can't stop eating hot pot. | 弟弟吃火鍋吃個不停。 | Dìdi chī huǒguō chī ge bù tíng. | 我弟弟吃火鍋吃個不停
        They danced on and on at the party. | 他們在晚會上跳個不停。 | Tāmen zài wǎnhuì shàng tiào ge bù tíng. | 他們在晚會上跳舞跳個不停
        My roommate plays games non-stop. | 我的室友/玩遊戲/玩個/不停。 | Wǒ de shìyǒu/wán yóuxì/wán ge/bù tíng. | 我室友玩遊戲玩個不停`],
      ['budebu', '不得不…', 'to have no choice but to', 'You don’t want to, but the situation makes you. A verb follows.', '不得不', `
        It was too late, so I had to take a taxi. | 太晚了，我不得不坐計程車。 | Tài wǎn le, wǒ bùdébù zuò jìchéngchē.
        She's ill, so she has to ask for leave. | 她生病了，不得不請假。 | Tā shēngbìng le, bùdébù qǐngjià.
        I have no choice but to work overtime. | 我/不得不/加班。 | Wǒ/bùdébù/jiābān.
        He had no choice but to agree. | 他/不得不/答應。 | Tā/bùdébù/dāyìng. | 他不得不同意
        I have to get up very early. | 我/不得不/很早/起床。 | Wǒ/bùdébù/hěn zǎo/qǐchuáng. | 我不得不早起
        He had to sell his car. | 他/不得不/賣掉/他的車。 | Tā/bùdébù/màidiào/tā de chē. | 他不得不把車賣掉;他不得不把他的車賣掉;他不得不賣掉車子
        It rained, so we had to end the party early. | 下雨了，我們不得不提早結束晚會。 | Xiàyǔ le, wǒmen bùdébù tízǎo jiéshù wǎnhuì.
        The show was boring, but I had to keep my boss company. | 節目很無聊，可是我不得不陪老闆看。 | Jiémù hěn wúliáo, kěshì wǒ bùdébù péi lǎobǎn kàn.
        The wind is too strong. We have no choice but to stop fishing. | 風太大，我們不得不停止釣魚。 | Fēng tài dà, wǒmen bùdébù tíngzhǐ diàoyú.
        My glasses broke, so I have to buy new ones. | 眼鏡壞了，我不得不買新的。 | Yǎnjìng huài le, wǒ bùdébù mǎi xīn de.`],
      ['juran', '居然…', 'actually (to my surprise)', 'You didn’t expect it at all. It stands after the subject, before the verb or 不.', '居然', `
        He actually forgot my birthday! | 他居然忘了我的生日！ | Tā jūrán wàng le wǒ de shēngrì!
        It's so cold, and he actually went surfing! | 這麼冷，他居然去衝浪！ | Zhème lěng, tā jūrán qù chōnglàng!
        He actually won! | 他/居然/贏/了！ | Tā/jūrán/yíng/le!
        Grandpa can actually surf! | 爺爺/居然/會/衝浪！ | Yéye/jūrán/huì/chōnglàng! | 我爺爺居然會衝浪
        You actually don't know? | 你/居然/不知道？ | Nǐ/jūrán/bù zhīdào?
        He actually went for a walk in the middle of the night! | 他/居然/半夜/去散步！ | Tā/jūrán/bànyè/qù sànbù! | 他半夜居然去散步 | 他半夜居然去散步
        She actually got a red envelope from the boss! | 她居然收到老闆的紅包！ | Tā jūrán shōudào lǎobǎn de hóngbāo!
        The teacher actually designed this dance! | 這個舞蹈居然是老師設計的！ | Zhège wǔdào jūrán shì lǎoshī shèjì de!
        Such a stingy person actually got rich! | 那麼小氣的人居然發財了！ | Nàme xiǎoqì de rén jūrán fācái le! | 這麼小氣的人居然發財了
        They're roommates, but they actually don't help each other. | 他們是室友，居然不互相幫忙。 | Tāmen shì shìyǒu, jūrán bú hùxiāng bāngmáng.`]
    ]],
    ['SCREENS & STORIES', 'WHAT TO WATCH', '3–4', '“So as not to”, “otherwise”, “sure enough”, “why bother”, and going on with something.', [
      ['miande', '…，免得…', 'so as not to, to avoid', 'First what to do, then the bad thing it prevents. No 不 after 免得: it already says “not”.', '免得', `
        Go to bed early so you won't be late tomorrow. | 早點睡，免得明天遲到。 | Zǎodiǎn shuì, miǎnde míngtiān chídào.
        Take an umbrella so you don't catch a cold. | 帶雨傘吧，免得感冒。 | Dài yǔsǎn ba, miǎnde gǎnmào.
        Write it down so you don't forget. | 寫下來，/免得/忘記。 | Xiě xiàlái,/miǎnde/wàngjì. | 寫下來免得忘了;寫下來免得你忘記
        Look at the map first so you don't get lost. | 先/看地圖，/免得/迷路。 | Xiān/kàn dìtú,/miǎnde/mílù.
        Take the MRT so you don't get stuck in traffic. | 坐捷運/吧，/免得/塞車。 | Zuò jiéyùn/ba,/miǎnde/sāichē. | 坐捷運免得塞車
        Call her so she doesn't worry. | 打電話/給她，/免得/她擔心。 | Dǎ diànhuà/gěi tā,/miǎnde/tā dānxīn.
        Sign up early, so you don't end up without a seat. | 早點報名，免得沒有位子。 | Zǎodiǎn bàomíng, miǎnde méiyǒu wèizi.
        Be quiet so you don't wake the child up. | 小聲一點，免得吵醒小孩。 | Xiǎoshēng yìdiǎn, miǎnde chǎoxǐng xiǎohái.
        Don't tell me the ending, or the movie will be boring. | 別告訴我結局，免得電影變無聊。 | Bié gàosu wǒ jiéjú, miǎnde diànyǐng biàn wúliáo.
        Don't let the child watch horror movies, or he won't be able to sleep. | 別讓小孩看恐怖片，免得他睡不著。 | Bié ràng xiǎohái kàn kǒngbùpiàn, miǎnde tā shuì bu zháo.`],
      ['fouze', '…，否則…', 'otherwise, or else', 'First what is needed, then what happens without it.', '否則', `
        Hurry, or we won't make it. | 快走，否則來不及了。 | Kuài zǒu, fǒuzé lái bu jí le.
        You have to practice more, otherwise you won't improve. | 你要多練習，否則不會進步。 | Nǐ yào duō liànxí, fǒuzé bú huì jìnbù.
        You should get up, otherwise you'll be late. | 你/該起床了，/否則/會遲到。 | Nǐ/gāi qǐchuáng le,/fǒuzé/huì chídào. | 該起床了否則會遲到
        Wear more, or you'll catch a cold. | 多穿/一點，/否則/會感冒。 | Duō chuān/yìdiǎn,/fǒuzé/huì gǎnmào. | 多穿一點否則你會感冒
        The price has to be reasonable, otherwise nobody will buy it. | 價錢/要合理，/否則/沒人買。 | Jiàqián/yào hélǐ,/fǒuzé/méi rén mǎi. | 價錢要合理否則沒有人買;價錢要合理否則沒有人會買
        Be more serious about it, or you'll fail the exam. | 認真/一點，/否則/會不及格。 | Rènzhēn/yìdiǎn,/fǒuzé/huì bù jígé.
        The washing machine has to be fixed, or we'll have nothing to wear. | 洗衣機要修理，否則沒有衣服穿。 | Xǐyījī yào xiūlǐ, fǒuzé méiyǒu yīfú chuān.
        You have to practice your pronunciation, or people won't understand you. | 你要練習發音，否則別人聽不懂。 | Nǐ yào liànxí fāyīn, fǒuzé biérén tīng bu dǒng.
        The host has to be fun, otherwise the audience will leave. | 主持人要有趣，否則觀眾會走。 | Zhǔchírén yào yǒuqù, fǒuzé guānzhòng huì zǒu.
        Reporters have to ask clearly, otherwise the news will be wrong. | 記者要問清楚，否則新聞會錯。 | Jìzhě yào wèn qīngchu, fǒuzé xīnwén huì cuò.`],
      ['guoran', '果然…', 'sure enough, as expected', 'It turned out the way you thought or were told. The opposite of 居然.', '果然', `
        He said it would rain, and sure enough it did. | 他說會下雨，果然下雨了。 | Tā shuō huì xiàyǔ, guǒrán xiàyǔ le.
        This movie really is good, as people said. | 這部電影果然很好看。 | Zhè bù diànyǐng guǒrán hěn hǎokàn.
        Sure enough, he was late. | 他/果然/遲到/了。 | Tā/guǒrán/chídào/le. | 果然他遲到了 | 果然他遲到了
        Sure enough, she won an award. | 她/果然/得獎/了。 | Tā/guǒrán/déjiǎng/le. | 果然她得獎了 | 果然她得獎了
        Sure enough, he forgot again. | 他/果然/又/忘了。 | Tā/guǒrán/yòu/wàng le. | 果然他又忘了;他果然又忘記了 | 果然他又忘了
        Sure enough, the cinema was full. | 電影院/果然/客滿/了。 | Diànyǐngyuàn/guǒrán/kèmǎn/le.
        The ending really was moving, as I'd heard. | 結局果然讓人感動。 | Jiéjú guǒrán ràng rén gǎndòng.
        This channel's shows really are varied, as I'd heard. | 這個頻道的節目果然很豐富。 | Zhège píndào de jiémù guǒrán hěn fēngfù.
        This director really does have imagination, as they say. | 這個導演果然很有想像力。 | Zhège dǎoyǎn guǒrán hěn yǒu xiǎngxiànglì.
        Sure enough, the audience's reaction was good. | 觀眾的反應果然很好。 | Guānzhòng de fǎnyìng guǒrán hěn hǎo.`],
      ['hebi', '何必…？', 'why bother …?', 'A question that says: there is no need. 呢 at the end softens it.', '何必', `
        The bus is fine. Why take a taxi? | 坐公車就好，何必坐計程車？ | Zuò gōngchē jiù hǎo, hébì zuò jìchéngchē?
        It's only a small thing. Why get angry? | 只是小事，何必生氣？ | Zhǐshì xiǎoshì, hébì shēngqì?
        Why be so nervous? | 你/何必/這麼/緊張？ | Nǐ/hébì/zhème/jǐnzhāng? | 何必這麼緊張;你何必那麼緊張;何必那麼緊張
        It's only a story. Why cry? | 只是/故事，/何必/哭呢？ | Zhǐshì/gùshì,/hébì/kū ne? | 只是故事何必哭;這只是故事何必哭呢
        You can borrow it. Why buy it? | 可以/借，/何必/買呢？ | Kěyǐ/jiè,/hébì/mǎi ne? | 可以借何必買;你可以借何必買呢
        You're friends. Why argue? | 你們/是朋友，/何必/吵架呢？ | Nǐmen/shì péngyou,/hébì/chǎojià ne? | 你們是朋友何必吵架
        He doesn't like musical instruments. Why make him learn? | 他不喜歡樂器，何必讓他學？ | Tā bù xǐhuan yuèqì, hébì ràng tā xué?
        It's only a comedy. Why be so serious about it? | 只是喜劇，何必這麼認真？ | Zhǐshì xǐjù, hébì zhème rènzhēn?
        Why watch TV dramas every day? | 何必每天看連續劇？ | Hébì měi tiān kàn liánxùjù? | 你何必每天看連續劇
        We can just watch it at home. Why go to the cinema? | 在家看就好，何必去電影院？ | Zài jiā kàn jiù hǎo, hébì qù diànyǐngyuàn? | 在家看就好了何必去電影院`],
      ['xiaqu', 'V下去', 'to go on doing', 'To keep doing what has started. 不 in the middle says you can’t go on: 看不下去.', '下去', `
        Please go on talking. | 請說下去。 | Qǐng shuō xiàqù.
        It's so thrilling that I don't dare to go on watching. | 太刺激了，我不敢看下去。 | Tài cìjī le, wǒ bù gǎn kàn xiàqù.
        I want to go on listening. | 我/想/聽/下去。 | Wǒ/xiǎng/tīng/xiàqù. | 我想繼續聽下去
        You have to go on learning. | 你/要/學/下去。 | Nǐ/yào/xué/xiàqù. | 你要繼續學下去;你得學下去
        It can't go on like this. | 這樣/下去/不行。 | Zhèyàng/xiàqù/bùxíng.
        It's terrible, I can't go on watching. | 太糟糕了，我看不下去。 | Tài zāogāo le, wǒ kàn bu xiàqù. | 太糟糕了我看不下去了
        The actor was in tears and couldn't go on talking. | 演員掉眼淚，說不下去了。 | Yǎnyuán diào yǎnlèi, shuō bu xiàqù le.
        It's a big challenge, but I'm going on with it. | 挑戰很大，可是我要做下去。 | Tiǎozhàn hěn dà, kěshì wǒ yào zuò xiàqù.
        That person is so pitiful, they can hardly get by. | 那個人很可憐，生活過不下去。 | Nàge rén hěn kělián, shēnghuó guò bu xiàqù.
        They decided to go on making the animation. | 他們決定把動畫做下去。 | Tāmen juédìng bǎ dònghuà zuò xiàqù. | 他們決定繼續把動畫做下去`]
    ]],
    ['STAGE & HABITS', 'ART, RULES, BAD HABITS', '5–6', '“Once”, “take … for example”, doing something for nothing, “according to”, and doing it for a reason.', [
      ['cengjing', '曾經…（過）', 'once, at one time', 'Something that was true in the past. 過 often follows the verb.', '曾經', `
        I once lived in Kaohsiung. | 我曾經住過高雄。 | Wǒ céngjīng zhù guo Gāoxióng.
        He once learned the guitar. | 他曾經學過吉他。 | Tā céngjīng xué guo jítā.
        She was once a lawyer. | 她/曾經/是/律師。 | Tā/céngjīng/shì/lǜshī. | 她曾經當過律師
        I was once very afraid of dogs. | 我/曾經/很/害怕/狗。 | Wǒ/céngjīng/hěn/hàipà/gǒu. | 我曾經很怕狗
        He once smoked every day. | 他/曾經/每天/抽菸。 | Tā/céngjīng/měi tiān/chōuyān. | | 他每天曾經抽菸
        We once worked at the same company. | 我們曾經在同一個公司工作。 | Wǒmen céngjīng zài tóng yí ge gōngsī gōngzuò. | 我們曾經在同一家公司工作
        I once went to a concert of his. | 我曾經去過他的演唱會。 | Wǒ céngjīng qù guo tā de yǎnchànghuì.
        My dad once met this idol. | 爸爸曾經見過這個偶像。 | Bàba céngjīng jiàn guo zhège ǒuxiàng. | 我爸爸曾經見過這個偶像
        He once missed a good opportunity. | 他曾經錯過一個好機會。 | Tā céngjīng cuòguò yí ge hǎo jīhuì.
        I was once very curious about computers. | 我曾經對電腦很好奇。 | Wǒ céngjīng duì diànnǎo hěn hàoqí.`],
      ['na-laishuo', '拿…來說，…', 'take … for example', 'Picks one example to prove your point. The rest of the sentence says what is true of it.', '拿.*來說', `
        Take Taipei: getting around is very convenient. | 拿台北來說，交通很方便。 | Ná Táiběi láishuō, jiāotōng hěn fāngbiàn.
        Take me: I drink coffee every day. | 拿我來說，我每天都喝咖啡。 | Ná wǒ láishuō, wǒ měi tiān dōu hē kāfēi.
        Take Chinese: the tones are the hardest. | 拿中文/來說，/聲調/最難。 | Ná Zhōngwén/láishuō,/shēngdiào/zuì nán.
        Take me: I always go to bed late. | 拿我/來說，/我/總是/很晚睡。 | Ná wǒ/láishuō,/wǒ/zǒngshì/hěn wǎn shuì. | 拿我來說我總是很晚睡覺
        Take this year: there were a lot of typhoons. | 拿今年/來說，/颱風/很多。 | Ná jīnnián/láishuō,/táifēng/hěn duō. | 拿今年來說有很多颱風
        Take Tainan: I have a very good impression of it. | 拿台南來說，我的印象很好。 | Ná Táinán láishuō, wǒ de yìnxiàng hěn hǎo.
        Take jeans: they're not formal enough. | 拿牛仔褲來說，就不夠正式。 | Ná niúzǎikù láishuō, jiù bú gòu zhèngshì. | 拿牛仔褲來說不夠正式
        Take teenagers: they all have their own idol. | 拿青少年來說，他們都有自己的偶像。 | Ná qīngshàonián láishuō, tāmen dōu yǒu zìjǐ de ǒuxiàng.
        Take this concert: the standard was very high. | 拿這場演唱會來說，水準很高。 | Ná zhè chǎng yǎnchànghuì láishuō, shuǐzhǔn hěn gāo.
        Take my big brother: he often forgets to brush his teeth. | 拿我哥哥來說，他常常忘記刷牙。 | Ná wǒ gēge láishuō, tā chángcháng wàngjì shuāyá.`],
      ['bai-v', '白V（了）', 'to do for nothing, in vain', '白 before the verb: you did it, but it was no use.', '白(跑|等|來|念|花|說|洗|吃|去|做|忙)', `
        The shop was closed. I went for nothing. | 店沒開，我白跑了一趟。 | Diàn méi kāi, wǒ bái pǎo le yí tàng.
        He didn't come. I waited an hour for nothing. | 他沒來，我白等了一個小時。 | Tā méi lái, wǒ bái děng le yí ge xiǎoshí.
        I came for nothing. | 我/又/白來/了。 | Wǒ/yòu/bái lái/le. | 我白來了
        We waited for nothing. | 我們/都/白等/了。 | Wǒmen/dōu/bái děng/le. | 我們白等了
        The money was spent for nothing. | 錢/都/白花/了。 | Qián/dōu/bái huā/le. | 錢白花了
        The exam was called off. I studied for nothing. | 不考試了，我白念了。 | Bù kǎoshì le, wǒ bái niàn le. | 不考試了我白念書了
        He won't accept it. I talked for nothing. | 他不接受，我白說了。 | Tā bù jiēshòu, wǒ bái shuō le.
        He told his joke for nothing. Nobody laughed. | 他的笑話白說了，沒有人笑。 | Tā de xiàohuà bái shuō le, méiyǒu rén xiào. | 他的笑話白說了沒人笑
        I took a shower, and now I'm sweating again. I washed for nothing. | 剛洗澡又流汗，我白洗了。 | Gāng xǐzǎo yòu liúhàn, wǒ bái xǐ le.
        My tooth still hurts. I took the medicine for nothing. | 我的牙齒還在痛，藥白吃了。 | Wǒ de yáchǐ hái zài tòng, yào bái chī le. | 我的牙齒還很痛藥白吃了`],
      ['anzhao', '按照…', 'according to', 'Follow a rule, a plan or a way. It comes first, or before the verb.', '按照', `
        Please line up by number. | 請按照號碼排隊。 | Qǐng ànzhào hàomǎ páiduì.
        According to the rules, you can't park here. | 按照規定，這裡不能停車。 | Ànzhào guīdìng, zhèlǐ bù néng tíngchē.
        Please do it according to the instructions. | 請/按照/說明/做。 | Qǐng/ànzhào/shuōmíng/zuò.
        Let's do it my way. | 按照/我的方法/做/吧。 | Ànzhào/wǒ de fāngfǎ/zuò/ba. | 我們按照我的方法做吧
        According to the plan, we leave tomorrow. | 按照計畫，/我們/明天/出發。 | Ànzhào jìhuà,/wǒmen/míngtiān/chūfā. | 我們按照計畫明天出發;按照計畫明天我們出發 | 我們按照計畫明天出發;按照計畫明天我們出發;明天我們按照計畫出發;我們明天按照計畫出發
        According to the law, you can't smoke here. | 按照法律，這裡不能抽菸。 | Ànzhào fǎlǜ, zhèlǐ bù néng chōuyān.
        According to tradition, you give red envelopes at New Year. | 按照傳統，過年要給紅包。 | Ànzhào chuántǒng, guònián yào gěi hóngbāo.
        Please write the report according to the reference material. | 請按照參考資料寫報告。 | Qǐng ànzhào cānkǎo zīliào xiě bàogào.
        According to the rules, you have to wear formal clothes. | 按照規定，要穿正式的衣服。 | Ànzhào guīdìng, yào chuān zhèngshì de yīfú.
        He sorts his socks by color. | 他按照顏色整理襪子。 | Tā ànzhào yánsè zhěnglǐ wàzi.`],
      ['weile-er', '為了…而…', '(to do) for the sake of', 'The reason after 為了, the action after 而. A little formal.', '為了.*而', `
        He exercises for his health. | 他為了健康而運動。 | Tā wèile jiànkāng ér yùndòng.
        Don't work just for money. | 不要為了錢而工作。 | Búyào wèile qián ér gōngzuò.
        She's learning Chinese for her job. | 她/為了工作/而/學中文。 | Tā/wèile gōngzuò/ér/xué Zhōngwén.
        She stayed up late for the exam. | 她/為了考試/而/熬夜。 | Tā/wèile kǎoshì/ér/áoyè.
        He gave up the opportunity for his family. | 他/為了家人/而/放棄/機會。 | Tā/wèile jiārén/ér/fàngqì/jīhuì. | 他為了家人而放棄這個機會
        They complain over small things. | 他們為了小事而抱怨。 | Tāmen wèile xiǎoshì ér bàoyuàn.
        Many people study abroad for art. | 很多人為了藝術而留學。 | Hěn duō rén wèile yìshù ér liúxué.
        Don't regret everything over one mistake. | 別為了一個錯而後悔。 | Bié wèile yí ge cuò ér hòuhuǐ. | 不要為了一個錯而後悔
        For safety, we cut down on dangerous activities. | 我們為了安全而減少危險的活動。 | Wǒmen wèile ānquán ér jiǎnshǎo wéixiǎn de huódòng.
        We're having a meeting to solve the problem. | 我們為了解決問題而開會。 | Wǒmen wèile jiějué wèntí ér kāihuì.`]
    ]],
    ['LOVE & WORK', 'COUPLES, HOMES, JOBS', '7–8', '“Even if”, “rather than”, “never again”, the opposite of what you expect, and wishing you could.', [
      ['jishi-ye', '即使…也…', 'even if … still', 'Whatever comes after 即使, the second part stays true. 也 stands after the subject.', '即使.*也', `
        Even if it rains, I'm still going. | 即使下雨，我也要去。 | Jíshǐ xiàyǔ, wǒ yě yào qù.
        Even if he's tired, he still exercises. | 即使很累，他也會運動。 | Jíshǐ hěn lèi, tā yě huì yùndòng.
        Even if you're busy, you still have to eat. | 即使/很忙，/也/要/吃飯。 | Jíshǐ/hěn máng,/yě/yào/chīfàn. | 即使你很忙也要吃飯;即使很忙你也要吃飯
        Even if it's expensive, I still want to buy it. | 即使/很貴，/我/也/要買。 | Jíshǐ/hěn guì,/wǒ/yě/yào mǎi. | 即使很貴我也想買
        Even if you fail, don't be sad. | 即使/失敗，/也/別/傷心。 | Jíshǐ/shībài,/yě/bié/shāngxīn. | 即使失敗也不要傷心
        Even if he apologizes, I won't forgive him. | 即使他道歉，我也不會原諒他。 | Jíshǐ tā dàoqiàn, wǒ yě bú huì yuánliàng tā.
        Even if they argue, they won't get divorced. | 即使吵架，他們也不會離婚。 | Jíshǐ chǎojià, tāmen yě bú huì líhūn. | 即使他們吵架也不會離婚
        Even without a raise, I'll keep doing it. | 即使不加薪，我也會繼續做。 | Jíshǐ bù jiāxīn, wǒ yě huì jìxù zuò. | 即使沒有加薪我也會繼續做
        Even pregnant, she still goes to work every day. | 即使懷孕了，她也每天上班。 | Jíshǐ huáiyùn le, tā yě měi tiān shàngbān.
        Even when married, two people have to be equal. | 即使結婚了，兩個人也要平等。 | Jíshǐ jiéhūn le, liǎng ge rén yě yào píngděng.`],
      ['yuqi-buru', '與其…，不如…', 'rather than …, better …', 'The worse choice comes first, the better one after 不如.', '與其.*不如', `
        Rather than take the bus, let's walk. | 與其坐公車，不如走路。 | Yǔqí zuò gōngchē, bùrú zǒulù.
        Rather than complain, think of a way. | 與其抱怨，不如想辦法。 | Yǔqí bàoyuàn, bùrú xiǎng bànfǎ.
        Rather than wait for him, let's leave first. | 與其/等他，/不如/先走。 | Yǔqí/děng tā,/bùrú/xiān zǒu. | 與其等他不如我們先走
        Rather than eat out, cook yourself. | 與其/出去吃，/不如/自己做。 | Yǔqí/chūqù chī,/bùrú/zìjǐ zuò. | 與其出去吃不如自己煮
        Rather than worry, ask him. | 與其/擔心，/不如/問他。 | Yǔqí/dānxīn,/bùrú/wèn tā. | 與其擔心不如去問他
        Rather than argue every day, better break up. | 與其天天吵架，不如分手。 | Yǔqí tiāntiān chǎojià, bùrú fēnshǒu. | 與其每天吵架不如分手
        Better single than married to the wrong person. | 與其跟不適合的人結婚，不如單身。 | Yǔqí gēn bú shìhé de rén jiéhūn, bùrú dānshēn.
        Rather than buy a new sweater, tidy your clothes first. | 與其買新毛衣，不如先整理衣服。 | Yǔqí mǎi xīn máoyī, bùrú xiān zhěnglǐ yīfú.
        Rather than be an office worker, open your own shop. | 與其當上班族，不如自己開店。 | Yǔqí dāng shàngbānzú, bùrú zìjǐ kāi diàn.
        Rather than watch TV, let's make tea in the yard. | 與其看電視，不如在院子裡泡茶。 | Yǔqí kàn diànshì, bùrú zài yuànzi lǐ pàochá. | 與其看電視不如去院子裡泡茶`],
      ['zaiyebu', '再也不…了', 'never again', 'From now on, not even once more. For the past use 再也沒.', '再也(不|沒).*了', `
        I'll never drink alcohol again. | 我再也不喝酒了。 | Wǒ zài yě bù hējiǔ le.
        After he moved, I never saw him again. | 他搬家以後，我再也沒見過他了。 | Tā bānjiā yǐhòu, wǒ zài yě méi jiàn guo tā le.
        I'll never lie to you again. | 我/再也不/騙你/了。 | Wǒ/zài yě bù/piàn nǐ/le. | 我再也不會騙你了
        I'll never believe him again. | 我/再也不/相信/他/了。 | Wǒ/zài yě bù/xiāngxìn/tā/le. | 我再也不會相信他了
        I'm never going there again. | 我/再也不/去/那裡/了。 | Wǒ/zài yě bù/qù/nàlǐ/le. | 我再也不會去那裡了
        After they broke up, they were never in touch again. | 分手以後，他們再也沒聯絡了。 | Fēnshǒu yǐhòu, tāmen zài yě méi liánluò le. | 他們分手以後再也沒聯絡了
        He'll never dare to propose again. | 他再也不敢求婚了。 | Tā zài yě bù gǎn qiúhūn le.
        I'll never keep a cat again. | 我再也不養貓了。 | Wǒ zài yě bù yǎng māo le. | 我再也不會養貓了
        I'll never lose my gloves again. | 我再也不會弄丟手套了。 | Wǒ zài yě bú huì nòngdiū shǒutào le. | 我再也不會弄丟我的手套了
        She'll never be sad over him again. | 她再也不為他傷心了。 | Tā zài yě bú wèi tā shāngxīn le. | 她再也不會為他傷心了`],
      ['faner', '不但不/沒…，反而…', 'not only not …, but instead …', 'The opposite of what you’d expect. 不但不 for habits and feelings, 不但沒 for what happened.', '不但(不|沒).*反而', `
        He wasn't angry. Instead, he laughed. | 他不但不生氣，反而笑了。 | Tā búdàn bù shēngqì, fǎn'ér xiào le. | 
        The rain didn't stop. Instead, it got heavier. | 雨不但沒停，反而更大了。 | Yǔ búdàn méi tíng, fǎn'ér gèng dà le.
        The price didn't fall. Instead, it went up. | 價錢/不但沒/降，/反而/漲了。 | Jiàqián/búdàn méi/jiàng,/fǎn'ér/zhǎng le.
        He didn't help. Instead, he got angry. | 他/不但不/幫忙，/反而/生氣了。 | Tā/búdàn bù/bāngmáng,/fǎn'ér/shēngqì le. | 他不但沒幫忙反而生氣了
        She isn't tired. Instead, she's full of energy. | 她/不但不/累，/反而/很有精神。 | Tā/búdàn bú/lèi,/fǎn'ér/hěn yǒu jīngshén.
        The salary didn't go up. Instead, it went down. | 薪水不但沒增加，反而減少了。 | Xīnshuǐ búdàn méi zēngjiā, fǎn'ér jiǎnshǎo le.
        He didn't rest. Instead, he went on working. | 他不但不休息，反而繼續工作。 | Tā búdàn bù xiūxí, fǎn'ér jìxù gōngzuò. | 他不但沒休息反而繼續工作
        After the divorce she wasn't sad. Instead, she was happier. | 離婚以後，她不但不傷心，反而更開心。 | Líhūn yǐhòu, tā búdàn bù shāngxīn, fǎn'ér gèng kāixīn.
        He didn't clean up. Instead, he made the room messy. | 他不但沒打掃，反而把房間弄亂了。 | Tā búdàn méi dǎsǎo, fǎn'ér bǎ fángjiān nòng luàn le. | 他不但不打掃反而把房間弄亂了
        The misunderstanding wasn't solved. Instead, it got worse. | 誤會不但沒解決，反而更嚴重了。 | Wùhuì búdàn méi jiějué, fǎn'ér gèng yánzhòng le.`],
      ['henbude', '恨不得…', 'to be dying to, to wish one could', 'You want it badly, but it usually isn’t possible. 馬上 or 現在就 often follows.', '恨不得', `
        I'm dying to go home right now. | 我恨不得馬上回家。 | Wǒ hènbude mǎshàng huí jiā.
        I wish I could have every day off. | 我恨不得天天放假。 | Wǒ hènbude tiāntiān fàngjià. | 
        I wish I could sleep all day. | 我/恨不得/睡/一整天。 | Wǒ/hènbude/shuì/yì zhěng tiān. | 我恨不得睡一天
        I wish I could fly there right now. | 我/恨不得/現在/就/飛過去。 | Wǒ/hènbude/xiànzài/jiù/fēi guòqù. | 我恨不得馬上飛過去;我恨不得現在飛過去
        They can't wait to get married tomorrow. | 他們/恨不得/明天/就/結婚。 | Tāmen/hènbude/míngtiān/jiù/jiéhūn. | 他們恨不得明天結婚
        It was so embarrassing, I wished I could leave at once. | 太丟臉了，我恨不得馬上離開。 | Tài diūliǎn le, wǒ hènbude mǎshàng líkāi.
        He's so disappointed, he's dying to quit his job. | 他很失望，恨不得馬上辭職。 | Tā hěn shīwàng, hènbude mǎshàng cízhí. | 他很失望他恨不得馬上辭職
        She's so capable, the boss wishes there were ten of her. | 她很能幹，老闆恨不得請十個她。 | Tā hěn nénggàn, lǎobǎn hènbude qǐng shí ge tā.
        When I'm in a bad mood, I'm dying to go traveling. | 心情不好的時候，我恨不得去旅行。 | Xīnqíng bù hǎo de shíhou, wǒ hènbude qù lǚxíng.
        The burden is too heavy. He wishes he had two salaries. | 負擔太重了，他恨不得有兩份薪水。 | Fùdān tài zhòng le, tā hènbude yǒu liǎng fèn xīnshuǐ.`]
    ]],
    ['MONEY & TRAFFIC', 'PRICES, RULES OF THE ROAD', '9–10', '“Unless”, “with great difficulty”, “both … and”, “whatever you do”, and “the reason why”.', [
      ['chufei', '除非…，（否則）…', 'unless', 'The only case that would change things. 否則 before the second part makes it clearer.', '除非', `
        Unless it rains, I walk to work. | 除非下雨，我都走路上班。 | Chúfēi xiàyǔ, wǒ dōu zǒulù shàngbān.
        Unless you apologize, I won't forgive you. | 除非你道歉，否則我不原諒你。 | Chúfēi nǐ dàoqiàn, fǒuzé wǒ bù yuánliàng nǐ.
        Unless you go, I'm not going. | 除非/你去，/否則/我不去。 | Chúfēi/nǐ qù,/fǒuzé/wǒ bú qù. | 除非你去我不去;除非你去否則我不會去
        Unless there's a parking space, I don't drive. | 除非/有停車位，/否則/我/不開車。 | Chúfēi/yǒu tíngchēwèi,/fǒuzé/wǒ/bù kāichē. | 除非有停車位我不開車
        Unless he's ill, he always comes. | 除非/生病，/他/都/會來。 | Chúfēi/shēngbìng,/tā/dōu/huì lái. | 除非生病否則他都會來
        Unless you have a driver's license, you can't ride a scooter. | 除非有駕照，否則不能騎機車。 | Chúfēi yǒu jiàzhào, fǒuzé bù néng qí jīchē. | 除非你有駕照否則不能騎機車
        Unless there's a discount, I don't buy famous brands. | 除非打折，否則我不買名牌。 | Chúfēi dǎzhé, fǒuzé wǒ bù mǎi míngpái. | 除非有打折否則我不買名牌
        Unless the quality improves, nobody will buy it. | 除非品質變好，否則沒人會買。 | Chúfēi pǐnzhí biàn hǎo, fǒuzé méi rén huì mǎi. | 除非品質變好否則沒有人會買
        Unless he finds a job, he can't take out a loan. | 除非找到工作，否則他不能貸款。 | Chúfēi zhǎodào gōngzuò, fǒuzé tā bù néng dàikuǎn. | 除非他找到工作否則不能貸款
        Unless we know the reason, the problem is hard to solve. | 除非知道原因，否則問題很難解決。 | Chúfēi zhīdào yuányīn, fǒuzé wèntí hěn nán jiějué.`],
      ['haoburongyi', '好不容易（才）…', 'finally, after a lot of trouble', 'It worked in the end, but it was hard. It looks negative, but the thing did happen.', '好不容易', `
        After a lot of trouble I got a ticket. | 我好不容易買到票。 | Wǒ hǎobùróngyì mǎidào piào.
        It took a lot, but she's finally asleep. | 她好不容易睡著了。 | Tā hǎobùróngyì shuìzháo le.
        After a lot of trouble I found a parking space. | 我/好不容易/找到/停車位。 | Wǒ/hǎobùróngyì/zhǎodào/tíngchēwèi. | 我好不容易才找到停車位;我好不容易找到停車位了
        After a lot of trouble he got his driver's license. | 他/好不容易/考到/駕照。 | Tā/hǎobùróngyì/kǎodào/jiàzhào. | 他好不容易才考到駕照
        After a lot of trouble we got home. | 我們/好不容易/才/到家。 | Wǒmen/hǎobùróngyì/cái/dào jiā. | 我們好不容易到家了
        He was out of work for half a year and finally found a job. | 他失業半年，好不容易找到工作。 | Tā shīyè bàn nián, hǎobùróngyì zhǎodào gōngzuò. | 他失業半年好不容易才找到工作
        The ambulance finally made it to the hospital. | 救護車好不容易才到醫院。 | Jiùhùchē hǎobùróngyì cái dào yīyuàn. | 救護車好不容易到醫院了
        After a long struggle, the workers got a raise. | 工人好不容易才加薪。 | Gōngrén hǎobùróngyì cái jiāxīn. | 工人好不容易加薪了
        After a lot of trouble, this factory is making money. | 這家工廠好不容易賺錢了。 | Zhè jiā gōngchǎng hǎobùróngyì zhuànqián le. | 這家工廠好不容易才賺錢
        It took a lot, but I saved enough to buy furniture. | 我好不容易存夠錢買家具。 | Wǒ hǎobùróngyì cún gòu qián mǎi jiājù. | 我好不容易才存夠錢買家具`],
      ['jiyou', '既…又…', 'both … and …', 'Two qualities of the same thing. Both good or both bad.', '既.*又', `
        This place is both cheap and tasty. | 這家店既便宜又好吃。 | Zhè jiā diàn jì piányi yòu hǎochī.
        Cycling is both convenient and cheap. | 騎車既方便又省錢。 | Qíchē jì fāngbiàn yòu shěngqián.
        The MRT is both fast and cheap. | 捷運/既快/又便宜。 | Jiéyùn/jì kuài/yòu piányi. | 捷運既便宜又快
        He's both smart and hardworking. | 他/既聰明/又努力。 | Tā/jì cōngming/yòu nǔlì. | 他既努力又聰明
        This room is both big and quiet. | 這個/房間/既大/又安靜。 | Zhège/fángjiān/jì dà/yòu ānjìng. | 這個房間既安靜又大
        This toy is both cute and safe. | 這個玩具既可愛又安全。 | Zhège wánjù jì kě'ài yòu ānquán. | 這個玩具既安全又可愛
        Running a red light is both dangerous and against the law. | 闖紅燈既危險又犯法。 | Chuǎng hóngdēng jì wéixiǎn yòu fànfǎ. | 闖紅燈既犯法又危險;闖紅燈既危險又違法
        This nurse is both gentle and patient. | 這個護士既溫柔又有耐心。 | Zhège hùshì jì wēnróu yòu yǒu nàixīn. | 這個護士既有耐心又溫柔;這位護士既溫柔又有耐心
        Investing is both complicated and dangerous. | 投資既複雜又危險。 | Tóuzī jì fùzá yòu wéixiǎn. | 投資既危險又複雜
        Doing trade is both tiring and interesting. | 做貿易既辛苦又有趣。 | Zuò màoyì jì xīnkǔ yòu yǒuqù. | 做貿易既有趣又辛苦;做貿易既累又有趣`],
      ['qianwan', '千萬…', 'whatever you do, be sure to', 'A strong warning or plea. 要, 別 or 不要 follows.', '千萬', `
        Whatever you do, don't forget. | 千萬別忘記。 | Qiānwàn bié wàngjì.
        Do be careful when you drive. | 開車千萬要小心。 | Kāichē qiānwàn yào xiǎoxīn.
        Whatever you do, don't run a red light. | 千萬/不要/闖紅燈。 | Qiānwàn/búyào/chuǎng hóngdēng. | 千萬別闖紅燈;你千萬不要闖紅燈;你千萬別闖紅燈
        Whatever you do, don't speed. | 你/千萬/別/超速。 | Nǐ/qiānwàn/bié/chāosù. | 千萬別超速;千萬不要超速;你千萬不要超速
        Whatever you do, don't tell him. | 千萬/別/告訴/他。 | Qiānwàn/bié/gàosu/tā. | 千萬不要告訴他;你千萬別告訴他;你千萬不要告訴他
        Whatever you do, don't ride on the sidewalk. | 千萬別在人行道上騎機車。 | Qiānwàn bié zài rénxíngdào shàng qí jīchē. | 千萬不要在人行道上騎機車
        Whatever you do, don't invest all your money. | 千萬別把錢都拿去投資。 | Qiānwàn bié bǎ qián dōu ná qù tóuzī. | 千萬不要把錢都拿去投資
        Be sure to remember your driver's license. | 千萬要記得帶駕照。 | Qiānwàn yào jìde dài jiàzhào. | 你千萬要記得帶駕照;千萬別忘記帶駕照
        The speed is high. Do be careful. | 速度很快，千萬要小心。 | Sùdù hěn kuài, qiānwàn yào xiǎoxīn.
        Whatever you do, don't drive after drinking. | 喝酒以後，千萬不要開車。 | Hējiǔ yǐhòu, qiānwàn búyào kāichē. | 喝酒以後千萬別開車;喝酒後千萬不要開車`],
      ['suoyi-shi', '…之所以…，是因為…', 'the reason why … is that …', 'The result first, then the reason. A bit formal, good for explaining.', '之所以.*是因為', `
        The reason I'm learning Chinese is that I need it for work. | 我之所以學中文，是因為工作需要。 | Wǒ zhīsuǒyǐ xué Zhōngwén, shì yīnwèi gōngzuò xūyào.
        The reason he was late is that there was a traffic jam. | 他之所以遲到，是因為塞車。 | Tā zhīsuǒyǐ chídào, shì yīnwèi sāichē.
        The reason I like him is that he's kind. | 我/之所以/喜歡他，/是因為/他很善良。 | Wǒ/zhīsuǒyǐ/xǐhuan tā,/shì yīnwèi/tā hěn shànliáng.
        The reason I'm tired is that I didn't sleep well. | 我/之所以/很累，/是因為/沒睡好。 | Wǒ/zhīsuǒyǐ/hěn lèi,/shì yīnwèi/méi shuì hǎo. | 我之所以很累是因為我沒睡好
        The reason she's happy is that the boss praised her. | 她/之所以/開心，/是因為/老闆誇獎她。 | Tā/zhīsuǒyǐ/kāixīn,/shì yīnwèi/lǎobǎn kuājiǎng tā.
        The reason he's in the hospital is a car accident. | 他之所以住院，是因為車禍。 | Tā zhīsuǒyǐ zhùyuàn, shì yīnwèi chēhuò. | 他之所以住院是因為出車禍
        The reason things went up in price is that the costs are higher. | 東西之所以漲價，是因為成本變高。 | Dōngxi zhīsuǒyǐ zhǎngjià, shì yīnwèi chéngběn biàn gāo. | 東西之所以漲價是因為成本變高了
        The reason he got a ticket is that he was speeding. | 他之所以收到罰單，是因為超速。 | Tā zhīsuǒyǐ shōudào fádān, shì yīnwèi chāosù. | 他之所以收到罰單是因為他超速
        The reason many people lost their jobs is the government's policy. | 很多人之所以失業，是因為政府的政策。 | Hěn duō rén zhīsuǒyǐ shīyè, shì yīnwèi zhèngfǔ de zhèngcè.
        The reason they argue is money. | 他們之所以吵架，是因為錢。 | Tāmen zhīsuǒyǐ chǎojià, shì yīnwèi qián.`]
    ]],
    ['FAMILY & EARTH', 'GOING HOME, SAVING THE PLANET', '11–12', '“Only … that’s all”, “let alone”, “ever since”, “not … but …”, and “it won’t come to that”.', [
      ['eryi', '才…而已', 'only …, that’s all', 'Plays a number or amount down. 才 before it, 而已 at the end.', '才.*而已', `
        It's only eight o'clock. Don't rush. | 才八點而已，別急。 | Cái bā diǎn éryǐ, bié jí.
        I've only been learning for three months. | 我才學了三個月而已。 | Wǒ cái xué le sān ge yuè éryǐ.
        I'm only twenty. | 我/才/二十歲/而已。 | Wǒ/cái/èrshí suì/éryǐ.
        It's only a hundred dollars. Not expensive. | 才/一百塊/而已，/不貴。 | Cái/yìbǎi kuài/éryǐ,/bú guì. | 才一百塊而已不貴啊 | 不貴才一百塊而已
        He's only been here for two days. | 他/才/來/兩天/而已。 | Tā/cái/lái/liǎng tiān/éryǐ. | 他才來了兩天而已;他才來兩天而已啊
        The plane is only ten minutes late. | 飛機才誤點十分鐘而已。 | Fēijī cái wùdiǎn shí fēnzhōng éryǐ.
        The sale only lasts one day. Go quickly! | 才打折一天而已，快去買！ | Cái dǎzhé yì tiān éryǐ, kuài qù mǎi!
        My hometown is only an hour away. | 我的老家離這裡才一個小時而已。 | Wǒ de lǎojiā lí zhèlǐ cái yí ge xiǎoshí éryǐ. | 我老家離這裡才一個小時而已
        This ring was only two hundred dollars. | 這個戒指才兩百塊而已。 | Zhège jièzhǐ cái liǎngbǎi kuài éryǐ.
        We've only met once. | 我們才見過一次面而已。 | Wǒmen cái jiàn guo yí cì miàn éryǐ. | 我們才見過一次而已`],
      ['bieshuo', '…，更別說…（了）', 'let alone, never mind', 'If the easy thing isn’t true, the harder one surely isn’t. The easy one comes first.', '更別說', `
        He has no time to eat, let alone watch movies. | 他沒時間吃飯，更別說看電影了。 | Tā méi shíjiān chīfàn, gèng biéshuō kàn diànyǐng le.
        I can't speak it, let alone write it. | 我不會說，更別說寫了。 | Wǒ bú huì shuō, gèng biéshuō xiě le.
        He can't swim, let alone surf. | 他/不會游泳，/更別說/衝浪/了。 | Tā/bú huì yóuyǒng,/gèng biéshuō/chōnglàng/le. | 他連游泳都不會更別說衝浪了
        I have no money for the bus, let alone a plane. | 我/沒錢/坐公車，/更別說/坐飛機了。 | Wǒ/méi qián/zuò gōngchē,/gèng biéshuō/zuò fēijī le.
        I can't cook rice, let alone bake a cake. | 我/不會/煮飯，/更別說/做蛋糕了。 | Wǒ/bú huì/zhǔ fàn,/gèng biéshuō/zuò dàngāo le. | 我連煮飯都不會更別說做蛋糕了
        I rarely see my relatives, let alone take photos with them. | 我很少見到親戚，更別說合照了。 | Wǒ hěn shǎo jiàndào qīnqī, gèng biéshuō hézhào le.
        He doesn't even recycle, let alone protect the forest. | 他連回收都不做，更別說保護森林了。 | Tā lián huíshōu dōu bú zuò, gèng biéshuō bǎohù sēnlín le. | 他不做回收更別說保護森林了
        Even scientists don't know, let alone us. | 連科學家都不知道，更別說我們了。 | Lián kēxuéjiā dōu bù zhīdào, gèng biéshuō wǒmen le. | 科學家都不知道更別說我們了
        He has no patience with adults, let alone children. | 他對大人都沒耐心，更別說對小孩了。 | Tā duì dàrén dōu méi nàixīn, gèng biéshuō duì xiǎohái le. | 他對大人都沒耐心更別說小孩了
        There's noise here even at midnight, let alone during the day. | 這裡半夜都有噪音，更別說白天了。 | Zhèlǐ bànyè dōu yǒu zàoyīn, gèng biéshuō báitiān le.`],
      ['zicong', '自從…（以後），…', 'ever since', 'The moment that changed things, then how it has been since. Only for the past.', '自從', `
        Ever since I moved, I've walked to work every day. | 自從搬家以後，我每天走路上班。 | Zìcóng bānjiā yǐhòu, wǒ měi tiān zǒulù shàngbān.
        I've been very happy ever since I met you. | 自從認識你，我一直很開心。 | Zìcóng rènshi nǐ, wǒ yìzhí hěn kāixīn.
        I haven't seen him since he graduated. | 自從/他畢業以後，/我/沒見過他。 | Zìcóng/tā bìyè yǐhòu,/wǒ/méi jiàn guo tā. | 自從他畢業我就沒見過他了;自從他畢業以後我就沒見過他 | 我自從他畢業以後沒見過他
        Since I started exercising, my health has improved. | 自從/開始運動，/我的身體/就/變好了。 | Zìcóng/kāishǐ yùndòng,/wǒ de shēntǐ/jiù/biàn hǎo le. | 自從我開始運動我的身體就變好了;自從開始運動以後我的身體就變好了
        Ever since he got a cell phone, he's stopped reading. | 自從/有了/手機，/他/就/不看書了。 | Zìcóng/yǒu le/shǒujī,/tā/jiù/bú kàn shū le. | 自從他有了手機就不看書了 | 自從他有了手機就不看書了;他自從有了手機就不看書了
        Ever since Grandma came, it's been lively at home. | 自從外婆來了，家裡很熱鬧。 | Zìcóng wàipó lái le, jiālǐ hěn rènào. | 自從外婆來了家裡就很熱鬧;自從我外婆來了家裡很熱鬧
        Ever since you reminded me, I haven't forgotten again. | 自從你提醒我，我就沒再忘記了。 | Zìcóng nǐ tíxǐng wǒ, wǒ jiù méi zài wàngjì le. | 自從你提醒我以後我就沒再忘記了
        Since the airline raised its prices, I don't go home often. | 自從航空公司漲價，我就不常回國了。 | Zìcóng hángkōng gōngsī zhǎngjià, wǒ jiù bù cháng huíguó le. | 自從航空公司漲價以後我就不常回國了
        Ever since the forest got smaller, there have been fewer birds. | 自從森林變小，鳥也變少了。 | Zìcóng sēnlín biàn xiǎo, niǎo yě biàn shǎo le.
        Since leaving his hometown, he rarely goes back to visit family. | 自從離開老家，他很少回去探親。 | Zìcóng líkāi lǎojiā, tā hěn shǎo huíqù tànqīn. | 自從離開老家以後他很少回去探親`],
      ['bushi-ershi', '不是…，而是…', 'not … but …', 'Corrects a wrong idea. Don’t mix it up with 不是…就是…, “either … or”.', '不是.*而是', `
        It's not that I don't want to go, I have no time. | 我不是不想去，而是沒時間。 | Wǒ bú shì bù xiǎng qù, ér shì méi shíjiān.
        It's not a question of money but of attitude. | 這不是錢的問題，而是態度的問題。 | Zhè bú shì qián de wèntí, ér shì tàidù de wèntí.
        I'm not Japanese but Korean. | 我/不是/日本人，/而是/韓國人。 | Wǒ/bú shì/Rìběnrén,/ér shì/Hánguórén.
        He's not busy but lazy. | 他/不是/忙，/而是/懶。 | Tā/bú shì/máng,/ér shì/lǎn. | 他不是很忙而是很懶
        The meeting isn't today but tomorrow. | 會議/不是/今天，/而是/明天。 | Huìyì/bú shì/jīntiān,/ér shì/míngtiān.
        This isn't plastic but paper. | 這不是塑膠，而是紙。 | Zhè bú shì sùjiāo, ér shì zhǐ.
        He's not angry but surprised. | 他不是生氣，而是驚訝。 | Tā bú shì shēngqì, ér shì jīngyà.
        The flight isn't late, it's been canceled. | 飛機不是誤點，而是取消了。 | Fēijī bú shì wùdiǎn, ér shì qǔxiāo le.
        The pollution comes not from cars but from factories. | 污染不是從車子來的，而是從工廠來的。 | Wūrǎn bú shì cóng chēzi lái de, ér shì cóng gōngchǎng lái de.
        It's not that I won't pay taxes, I have no money. | 我不是不繳稅，而是沒錢。 | Wǒ bú shì bù jiǎoshuì, ér shì méi qián. | 我不是不想繳稅而是沒錢
        Being eco-friendly isn't for others but for the Earth. | 環保不是為了別人，而是為了地球。 | Huánbǎo bú shì wèile biérén, ér shì wèile dìqiú.`],
      ['buzhiyu', '不至於…', 'not go so far as to', 'It may be bad, but not that bad. Often after 可是 or 但是.', '不至於', `
        He's busy, but not so busy that he can't eat. | 他很忙，但是不至於沒時間吃飯。 | Tā hěn máng, dànshì búzhìyú méi shíjiān chīfàn.
        The exam isn't hard. You won't go so far as to fail. | 考試不難，你不至於不及格。 | Kǎoshì bù nán, nǐ búzhìyú bù jígé.
        Surely you're not that angry? | 你/不至於/這麼/生氣/吧？ | Nǐ/búzhìyú/zhème/shēngqì/ba? | 你不至於那麼生氣吧
        He's not so poor that he has no money for food. | 他/不至於/沒錢/吃飯。 | Tā/búzhìyú/méi qián/chīfàn. | 他不至於沒有錢吃飯
        He wouldn't go so far as to lie to you. | 他/不至於/騙/你/吧。 | Tā/búzhìyú/piàn/nǐ/ba. | 他不至於騙你;他不至於會騙你
        It's not raining hard. The game won't be canceled over it. | 雨不大，比賽不至於取消。 | Yǔ bú dà, bǐsài búzhìyú qǔxiāo.
        Boarding is at three. We won't end up being late. | 三點登機，我們不至於遲到。 | Sān diǎn dēngjī, wǒmen búzhìyú chídào.
        Landing is scary, but not so scary that you cry. | 降落很可怕，但是不至於哭吧。 | Jiàngluò hěn kěpà, dànshì búzhìyú kū ba. | 降落很可怕但是不至於哭
        Checking the luggage is slow, but it won't take two hours. | 檢查行李很慢，但是不至於要兩個小時。 | Jiǎnchá xínglǐ hěn màn, dànshì búzhìyú yào liǎng ge xiǎoshí. | 檢查行李很慢可是不至於要兩個小時
        Think it over. The price won't be that high. | 你考慮一下，價錢不至於太貴。 | Nǐ kǎolǜ yíxià, jiàqián búzhìyú tài guì. | 你考慮一下價錢不至於太高`]
    ]],
    ['TALES & JOKES', 'STORIES, PARTIES, WHITE LIES', '13–14', '“Sooner or later”, “has always been”, “simply”, “clearly … and yet”, and “not necessarily”.', [
      ['chizao', '遲早…', 'sooner or later', 'It is bound to happen. 會 usually follows.', '遲早', `
        You'll find out sooner or later. | 你遲早會知道的。 | Nǐ chízǎo huì zhīdào de.
        He'll discover it sooner or later. | 他遲早會發現的。 | Tā chízǎo huì fāxiàn de.
        You'll regret it sooner or later. | 你/遲早/會/後悔/的。 | Nǐ/chízǎo/huì/hòuhuǐ/de. | 你遲早會後悔
        He'll succeed sooner or later. | 他/遲早/會/成功/的。 | Tā/chízǎo/huì/chénggōng/de. | 他遲早會成功
        They'll get married sooner or later. | 他們/遲早/會/結婚/的。 | Tāmen/chízǎo/huì/jiéhūn/de. | 他們遲早會結婚
        If you cut in line like this, you'll get scolded sooner or later. | 你這樣插隊，遲早會被罵。 | Nǐ zhèyàng chāduì, chízǎo huì bèi mà. | 你這樣插隊遲早會被罵的
        If you waste like this, you'll be poor sooner or later. | 你這麼浪費，遲早會變窮。 | Nǐ zhème làngfèi, chízǎo huì biàn qióng. | 你這麼浪費遲早會變窮的;你這樣浪費遲早會變窮
        He'll own up to it sooner or later. | 他遲早會承認的。 | Tā chízǎo huì chéngrèn de. | 他遲早會承認
        On this mountain you'll see a snake sooner or later. | 在這座山上，你遲早會看到蛇。 | Zài zhè zuò shān shàng, nǐ chízǎo huì kàndào shé. | 在這座山上遲早會看到蛇
        If you eat chocolate every day, you'll get fat sooner or later. | 天天吃巧克力，遲早會變胖。 | Tiāntiān chī qiǎokèlì, chízǎo huì biàn pàng. | 每天吃巧克力遲早會變胖;你天天吃巧克力遲早會變胖`],
      ['xianglai', '向來…', 'has always (been)', 'True from the beginning until now, about a habit or someone’s character. 向來不 is “never”.', '向來', `
        He's always been on time. | 他向來很準時。 | Tā xiànglái hěn zhǔnshí.
        I've never eaten spicy food. | 我向來不吃辣。 | Wǒ xiànglái bù chī là.
        She's always been honest. | 她/向來/很/誠實。 | Tā/xiànglái/hěn/chéngshí.
        I've never been one to drink beer. | 我/向來/不喝/啤酒。 | Wǒ/xiànglái/bù hē/píjiǔ.
        He has always walked to work. | 他/向來/走路/上班。 | Tā/xiànglái/zǒulù/shàngbān. | 他向來走路去上班
        He's always been modest. | 他向來很謙虛。 | Tā xiànglái hěn qiānxū.
        My grandma has always been superstitious. | 我奶奶向來很迷信。 | Wǒ nǎinai xiànglái hěn míxìn. | 奶奶向來很迷信
        He's always been good to his parents. | 他向來很孝順。 | Tā xiànglái hěn xiàoshùn.
        Dad has always worn a suit and tie to work. | 爸爸上班向來穿西裝打領帶。 | Bàba shàngbān xiànglái chuān xīzhuāng dǎ lǐngdài. | 爸爸向來穿西裝打領帶上班;我爸爸上班向來穿西裝打領帶
        The teacher has always been satisfied with her. | 老師對她向來很滿意。 | Lǎoshī duì tā xiànglái hěn mǎnyì. | 老師向來對她很滿意`],
      ['jianzhi', '簡直…', 'simply, practically', 'Exaggeration on purpose: “it’s practically …”. It stands before the verb or adjective.', '簡直', `
        This is simply wonderful! | 這簡直太好了！ | Zhè jiǎnzhí tài hǎo le!
        He's simply a genius. | 他簡直是個天才。 | Tā jiǎnzhí shì ge tiāncái.
        This is simply impossible! | 這/簡直/不/可能！ | Zhè/jiǎnzhí/bù/kěnéng!
        I simply can't believe it. | 我/簡直/不敢/相信。 | Wǒ/jiǎnzhí/bù gǎn/xiāngxìn. | 我簡直不能相信
        It's simply too hot today. | 今天/簡直/太/熱了。 | Jīntiān/jiǎnzhí/tài/rè le. | | 簡直今天太熱了
        That exam was simply a nightmare. | 那次考試簡直是惡夢。 | Nà cì kǎoshì jiǎnzhí shì èmèng.
        You're simply a fool! | 你簡直是個傻瓜！ | Nǐ jiǎnzhí shì ge shǎguā! | 你簡直是傻瓜
        This peach is simply too sweet. | 這個桃子簡直太甜了。 | Zhège táozi jiǎnzhí tài tián le.
        This juice is practically water. | 這杯果汁簡直是水。 | Zhè bēi guǒzhī jiǎnzhí shì shuǐ. | 這杯果汁簡直像水一樣
        She's so brave, she's practically a movie heroine. | 她這麼勇敢，簡直是電影的女主角。 | Tā zhème yǒnggǎn, jiǎnzhí shì diànyǐng de nǚzhǔjiǎo. | 她這麼勇敢簡直是電影裡的女主角`],
      ['mingming', '明明…', 'clearly, obviously (and yet)', 'The fact is plain, but someone or something says otherwise. A complaint or a question often follows.', '明明', `
        You clearly know. Why don't you say so? | 你明明知道，為什麼不說？ | Nǐ míngmíng zhīdào, wèishénme bù shuō?
        I clearly brought my key. Why is it gone? | 我明明帶了鑰匙，怎麼不見了？ | Wǒ míngmíng dài le yàoshi, zěnme bú jiàn le?
        It was clearly you who did it! | 明明/是/你/做的！ | Míngmíng/shì/nǐ/zuò de!
        He clearly did it on purpose! | 他/明明/是/故意的！ | Tā/míngmíng/shì/gùyì de!
        You clearly nodded just now. | 你/剛剛/明明/點頭/了。 | Nǐ/gānggāng/míngmíng/diǎntóu/le. | 你剛才明明點頭了 | 你明明剛剛點頭了;剛剛你明明點頭了
        He's clearly lazy, yet he says he's busy. | 他明明很懶，還說自己很忙。 | Tā míngmíng hěn lǎn, hái shuō zìjǐ hěn máng. | 他明明很懶還說他很忙
        I clearly put the sandwich here. Who ate it? | 我明明把三明治放在這裡，誰吃了？ | Wǒ míngmíng bǎ sānmíngzhì fàng zài zhèlǐ, shéi chī le?
        She keeps sneezing, and yet she says she has no cold. | 她明明一直打噴嚏，還說沒感冒。 | Tā míngmíng yìzhí dǎ pēntì, hái shuō méi gǎnmào. | 她明明一直打噴嚏還說自己沒感冒
        I clearly tidied the room. Why is it messy again? | 我明明整理了房間，怎麼又亂了？ | Wǒ míngmíng zhěnglǐ le fángjiān, zěnme yòu luàn le?
        The lid is clearly here. Didn't you see it? | 蓋子明明在這裡，你沒看到嗎？ | Gàizi míngmíng zài zhèlǐ, nǐ méi kàndào ma?`],
      ['bujiande', '不見得…', 'not necessarily', 'A polite way to doubt something. It can also stand alone as an answer: 不見得.', '不見得', `
        Expensive things aren't necessarily good. | 貴的東西不見得好。 | Guì de dōngxi bújiànde hǎo.
        Rich people aren't necessarily happy. | 有錢人不見得快樂。 | Yǒuqiánrén bújiànde kuàilè.
        He won't necessarily come. | 他/不見得/會/來。 | Tā/bújiànde/huì/lái.
        This isn't necessarily true. | 這/不見得/是/真的。 | Zhè/bújiànde/shì/zhēnde. | 那不見得是真的
        What he says isn't necessarily right. | 他/說的/不見得/都對。 | Tā/shuō de/bújiànde/dōu duì. | 他說的不見得對
        Yawning doesn't necessarily mean being bored. | 打哈欠不見得是無聊。 | Dǎ hāqiàn bújiànde shì wúliáo.
        A job with good conditions doesn't necessarily suit you. | 條件好的工作不見得適合你。 | Tiáojiàn hǎo de gōngzuò bújiànde shìhé nǐ.
        Foreigners don't necessarily understand crosstalk. | 外國人不見得聽得懂相聲。 | Wàiguórén bújiànde tīng de dǒng xiàngshēng.
        Poor people aren't necessarily unhappy. | 窮人不見得不快樂。 | Qióngrén bújiànde bú kuàilè.
        Staying up late to study isn't necessarily useful. | 熬夜念書不見得有用。 | Áoyè niànshū bújiànde yǒuyòng.`]
    ]]
  ];

  const WORDS = [
    ['STAGE & STROLLS', `晚會 wǎnhuì evening_party gala; 舞蹈 wǔdào dance; 節目 jiémù show_(on_stage_or_TV); 上台 shàngtái to_go_on_stage; 海報 hǎibào poster; 鏡子 jìngzi mirror; 眼鏡 yǎnjìng glasses eyeglasses; 化妝 huàzhuāng to_put_on_makeup makeup; 流汗 liúhàn to_sweat; 紅包 hóngbāo red_envelope; 發財 fācái to_get_rich; 修理 xiūlǐ to_repair to_fix; 順利 shùnlì smoothly without_a_hitch; 燈光 dēngguāng lights lighting; 互相 hùxiāng each_other; 火鍋 huǒguō hot_pot; 逛街 guàngjiē to_go_shopping; 釣魚 diàoyú to_go_fishing; 散步 sànbù to_take_a_stroll to_stroll; 溫泉 wēnquán hot_spring; 露營 lùyíng to_go_camping; 衝浪 chōnglàng to_surf; 遊戲 yóuxì game_(for_fun); 陪 péi to_keep_someone_company`],
    ['SCREEN & STORY', `頻道 píndào channel; 觀眾 guānzhòng audience; 記者 jìzhě reporter journalist; 主持人 zhǔchírén host_(of_a_show); 連續劇 liánxùjù TV_drama soap_opera; 洗衣機 xǐyījī washing_machine; 想像力 xiǎngxiànglì imagination; 反應 fǎnyìng reaction; 報名 bàomíng to_sign_up; 豐富 fēngfù rich_in_variety varied; 刺激 cìjī thrilling; 挑戰 tiǎozhàn challenge; 合理 hélǐ reasonable; 樂器 yuèqì musical_instrument; 發音 fāyīn pronunciation; 動畫 dònghuà animation; 導演 dǎoyǎn film_director director; 演員 yǎnyuán actor actress; 故事 gùshì story; 結局 jiéjú ending; 喜劇 xǐjù comedy; 恐怖片 kǒngbùpiàn horror_movie horror_film; 得獎 déjiǎng to_win_an_award; 眼淚 yǎnlèi tears; 可憐 kělián pitiful; 認真 rènzhēn conscientious serious_about_it; 糟糕 zāogāo terrible awful; 電影院 diànyǐngyuàn cinema movie_theater`],
    ['ARTS & HABITS', `藝術 yìshù art; 演唱會 yǎnchànghuì concert_(by_a_singer); 偶像 ǒuxiàng idol; 傳統 chuántǒng tradition; 水準 shuǐzhǔn standard; 接受 jiēshòu to_accept; 規定 guīdìng rule regulation; 後悔 hòuhuǐ to_regret; 錯過 cuòguò to_miss_(a_chance); 參考 cānkǎo to_refer_to reference; 印象 yìnxiàng impression; 洗澡 xǐzǎo to_take_a_shower to_take_a_bath; 牛仔褲 niúzǎikù jeans; 笑話 xiàohuà joke; 正式 zhèngshì formal; 抽菸 chōuyān to_smoke; 害怕 hàipà to_be_afraid; 好奇 hàoqí curious; 刷牙 shuāyá to_brush_one's_teeth; 減少 jiǎnshǎo to_reduce to_cut_down; 抱怨 bàoyuàn to_complain; 法律 fǎlǜ law; 律師 lǜshī lawyer; 危險 wéixiǎn dangerous; 襪子 wàzi socks; 青少年 qīngshàonián teenager; 解決 jiějué to_solve; 痛 tòng to_hurt painful`],
    ['HEARTS & HOMES', `結婚 jiéhūn to_get_married to_marry; 離婚 líhūn to_divorce to_get_divorced; 分手 fēnshǒu to_break_up; 求婚 qiúhūn to_propose_marriage; 失望 shīwàng disappointed; 傷心 shāngxīn sad heartbroken; 原諒 yuánliàng to_forgive; 誤會 wùhuì misunderstanding to_misunderstand; 騙 piàn to_deceive to_trick; 懷孕 huáiyùn pregnant; 養 yǎng to_raise_(a_pet_or_child); 心情 xīnqíng mood; 毛衣 máoyī sweater; 手套 shǒutào gloves; 平等 píngděng equal; 單身 dānshēn single_(unmarried) unmarried; 負擔 fùdān burden; 吵架 chǎojià to_argue to_quarrel; 打掃 dǎsǎo to_clean_up; 薪水 xīnshuǐ salary; 加薪 jiāxīn to_get_a_raise pay_raise; 丟臉 diūliǎn embarrassing to_lose_face; 能幹 nénggàn capable; 繼續 jìxù to_continue; 上班族 shàngbānzú office_worker; 院子 yuànzi yard; 泡茶 pàochá to_make_tea`],
    ['PRICES & ROADS', `失業 shīyè unemployed out_of_work; 投資 tóuzī to_invest investment; 工廠 gōngchǎng factory; 工人 gōngrén worker; 品質 pǐnzhí quality; 名牌 míngpái famous_brand; 漲價 zhǎngjià to_go_up_in_price; 貸款 dàikuǎn loan; 成本 chéngběn cost_(of_making_something) production_cost; 貿易 màoyì trade; 家具 jiājù furniture; 玩具 wánjù toy; 原因 yuányīn reason; 誇獎 kuājiǎng to_praise; 政策 zhèngcè policy; 機車 jīchē scooter motorcycle|motorbike; 駕照 jiàzhào driver's_license; 闖紅燈 chuǎng_hóngdēng to_run_a_red_light; 罰單 fádān traffic_ticket; 車禍 chēhuò car_accident; 救護車 jiùhùchē ambulance; 醫院 yīyuàn hospital; 住院 zhùyuàn to_be_hospitalized; 護士 hùshì nurse; 速度 sùdù speed; 超速 chāosù to_drive_too_fast; 停車位 tíngchēwèi parking_space; 人行道 rénxíngdào sidewalk pavement`],
    ['KIN & PLANET', `探親 tànqīn to_visit_family; 親戚 qīnqī relatives; 外婆 wàipó grandmother_(mother's_side) grandma; 航空公司 hángkōng_gōngsī airline; 登機 dēngjī to_board_(a_plane); 降落 jiàngluò to_land; 誤點 wùdiǎn delayed; 檢查 jiǎnchá to_check to_inspect; 繳稅 jiǎoshuì to_pay_taxes; 戒指 jièzhǐ ring; 驚訝 jīngyà surprised; 取消 qǔxiāo to_cancel; 合照 hézhào group_photo; 老家 lǎojiā hometown; 環保 huánbǎo eco-friendly environmentally_friendly; 回收 huíshōu to_recycle; 塑膠 sùjiāo plastic; 污染 wūrǎn pollution; 噪音 zàoyīn noise; 森林 sēnlín forest; 地球 dìqiú the_Earth; 科學家 kēxuéjiā scientist; 打折 dǎzhé to_give_a_discount discount; 保護 bǎohù to_protect; 提醒 tíxǐng to_remind; 耐心 nàixīn patience; 考慮 kǎolǜ to_consider`],
    ['TALES & TREATS', `惡夢 èmèng nightmare; 誠實 chéngshí honest; 承認 chéngrèn to_own_up to_confess; 插隊 chāduì to_cut_in_line to_jump_the_queue; 迷信 míxìn superstitious; 孝順 xiàoshùn good_to_one's_parents; 勇敢 yǒnggǎn brave; 傻瓜 shǎguā fool; 蛇 shé snake; 窮 qióng poor; 啤酒 píjiǔ beer; 桃子 táozi peach; 條件 tiáojiàn condition_(requirement); 蓋子 gàizi lid; 巧克力 qiǎokèlì chocolate; 三明治 sānmíngzhì sandwich; 果汁 guǒzhī juice; 西裝 xīzhuāng suit_(clothes); 領帶 lǐngdài necktie; 懶 lǎn lazy; 浪費 làngfèi to_waste wasteful; 故意 gùyì on_purpose; 打噴嚏 dǎ_pēntì to_sneeze; 打哈欠 dǎ_hāqiàn to_yawn; 點頭 diǎntóu to_nod; 謙虛 qiānxū modest; 滿意 mǎnyì satisfied; 整理 zhěnglǐ to_tidy_up; 相聲 xiàngshēng crosstalk_(comic_dialogue)`]
  ];

  // Characters that two of these words share, as in content-book3.js.
  const LINES = {
    會: ['to meet', '誤會'], 報: ['to announce'], 鏡: ['mirror, lens'], 子: ['a noun ending, no meaning of its own'], 眼: ['eye'], 紅: ['red'], 發: ['to send out, to come out'],
    理: ['order, reason'], 順: ['to go along with'], 燈: ['lamp'], 相: ['each other', '相聲'], 浪: ['wave', '浪費'], 道: ['way, channel'], 續: ['to go on'], 劇: ['play, drama'],
    洗: ['to wash'], 衣: ['clothes'], 像: ['image, likeness'], 力: ['strength', '巧克力'], 名: ['name'], 合: ['to fit together'], 音: ['sound'], 演: ['to perform'],
    故: ['event', '故意'], 結: ['to tie, to conclude'], 獎: ['prize, praise'], 認: ['to recognize'], 院: ['courtyard, public building'], 水: ['water'], 考: ['to examine, to think over'],
    少: ['few, less', '青少年'], 律: ['law'], 婚: ['marriage'], 失: ['to lose'], 原: ['origin', '原諒'], 誤: ['mistake, to delay'], 單: ['single', '罰單'], 打: ['to hit, and many other actions'],
    薪: ['pay'], 家: ['home', '科學家'], 具: ['tool, utensil'], 照: ['photo', '駕照'], 護: ['to protect'], 速: ['speed'], 親: ['related by blood'], 點: ['point', '點頭'], 保: ['to protect, to keep']
  };

  window.SP_ADD_BOOK(4, LEVELS, WORDS, LINES, [9, 9, 9, 8, 8, 8, 8]);
})();
