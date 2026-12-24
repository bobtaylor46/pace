/* SPEAKPACE // CONVERSATIONS: places on the word map with someone to talk to (talk.js).
 * place: { id (its picture is SCENES[id] in talk.js), name, district (its button sits on that district of the map),
 *          who: [zh, py, who they are, 'he' (none = 'she')], confused: [lines], talks,
 *          voice (for make-audio.py; none = 曉臻): name, and pitch and speed to tell apart people who share one }
 * talk:  { id, title, about, turns }
 * turn:  say    what they say: [zh, pinyin, English]
 *        goal   what you want to say back: the situation, never the sentence
 *        tiles  the words to choose from, 'zh/zh/…', and pins, their pinyin. Some don't belong.
 *        ways   the good answers: { zh, py, p: pattern id, alts: other correct ways, reply: what they say to it }
 *        near   understood too: { 'sentence': [which way (0, 1 …), a note] }
 *        slips  mistakes that say something else: { 'sentence': their reaction [zh, pinyin, English] }
 * Sentences in alts, near and slips are written without punctuation. tools/verify.js checks that the tiles can build them all.
 */
window.SP_TALK = [
  {
    id: 'station', name: 'MRT STATION', district: 'GETTING AROUND', who: ['怡君', 'Yíjūn', 'your roommate'],
    confused: [
      ['蛤？我沒聽懂。', 'Há? Wǒ méi tīngdǒng.', 'Huh? I didn’t get that.'],
      ['不好意思，你再說一次？', 'Bù hǎoyìsi, nǐ zài shuō yí cì?', 'Sorry, say that again?'],
      ['嗯？什麼意思？', 'Ńg? Shénme yìsi?', 'Hm? What do you mean?']
    ],
    talks: [
      {
        id: 'morning', title: 'ON THE WAY IN', about: 'You bump into her on the platform.',
        turns: [
          {
            say: ['早安！你今天怎麼來的？', 'Zǎo’ān! Nǐ jīntiān zěnme lái de?', 'Morning! How did you get here today?'],
            goal: 'Tell her how you came: by MRT or by bus.',
            tiles: '我/是/坐/捷運/公車/來/的/比', pins: 'wǒ/shì/zuò/jiéyùn/gōngchē/lái/de/bǐ',
            ways: [
              { zh: '我是坐捷運來的。', py: 'Wǒ shì zuò jiéyùn lái de.', p: 'shi-de', alts: ['是坐捷運來的'], reply: ['難怪你這麼早！', 'Nánguài nǐ zhème zǎo!', 'No wonder you’re so early!'] },
              { zh: '我是坐公車來的。', py: 'Wǒ shì zuò gōngchē lái de.', p: 'shi-de', alts: ['是坐公車來的'], reply: ['坐公車？難怪你遲到了！', 'Zuò gōngchē? Nánguài nǐ chídào le!', 'By bus? No wonder you’re late!'] }
            ],
            near: {
              '我坐捷運來的': [0, 'People say it without 是 too. 是 puts the weight on how you came.'], '坐捷運來的': [0, 'Short and natural. The full frame is 是…的.'],
              '我坐公車來的': [1, 'People say it without 是 too. 是 puts the weight on how you came.'], '坐公車來的': [1, 'Short and natural. The full frame is 是…的.']
            },
            slips: {}
          },
          {
            say: ['你覺得捷運比公車快嗎？', 'Nǐ juéde jiéyùn bǐ gōngchē kuài ma?', 'Do you think the MRT is faster than the bus?'],
            goal: 'You think the MRT is much faster.',
            tiles: '捷運/比/公車/快/多了/很', pins: 'jiéyùn/bǐ/gōngchē/kuài/duō le/hěn',
            ways: [{ zh: '捷運比公車快多了。', py: 'Jiéyùn bǐ gōngchē kuài duō le.', p: 'bi', alts: ['比公車快多了'], reply: ['對啊，而且不會塞車。', 'Duì a, érqiě bú huì sāichē.', 'Right, and there’s no traffic.'] }],
            near: { '捷運比公車快': [0, 'That says faster. 多了 makes it much faster.'], '捷運比公車快很多了': [0, 'Clear. Say 快多了 or 快很多.'], '捷運很快': [0, 'True. To compare the two: A 比 B 快多了.'], '捷運快多了': [0, 'She knows what you compare it with. In full: 捷運比公車快多了.'] },
            slips: {
              '公車比捷運快多了': ['真的嗎？公車比較快？', 'Zhēnde ma? Gōngchē bǐjiào kuài?', 'Really? The bus is faster?'], '公車比捷運快': ['真的嗎？公車比較快？', 'Zhēnde ma? Gōngchē bǐjiào kuài?', 'Really? The bus is faster?'],
              '公車快多了': ['真的嗎？公車比較快？', 'Zhēnde ma? Gōngchē bǐjiào kuài?', 'Really? The bus is faster?']
            }
          },
          {
            say: ['你喝過這家店的咖啡嗎？', 'Nǐ hēguo zhè jiā diàn de kāfēi ma?', 'Have you ever had this shop’s coffee?'],
            goal: 'Tell her: you have, or you haven’t.',
            tiles: '我/喝/過/沒/不', pins: 'wǒ/hē/guo/méi/bù',
            ways: [
              { zh: '我喝過。', py: 'Wǒ hēguo.', p: 'guo', alts: ['喝過'], reply: ['很好喝吧？', 'Hěn hǎohē ba?', 'It’s good, isn’t it?'] },
              { zh: '我沒喝過。', py: 'Wǒ méi hēguo.', p: 'guo', alts: ['沒喝過'], reply: ['那我們去買一杯吧！', 'Nà wǒmen qù mǎi yì bēi ba!', 'Then let’s go buy one!'] }
            ],
            near: {},
            slips: { '我不喝': ['你不想喝嗎？我是問你喝過嗎？', 'Nǐ bù xiǎng hē ma? Wǒ shì wèn nǐ hēguo ma?', 'You don’t want any? I’m asking if you’ve ever had it.'], '不喝': ['你不想喝嗎？我是問你喝過嗎？', 'Nǐ bù xiǎng hē ma? Wǒ shì wèn nǐ hēguo ma?', 'You don’t want any? I’m asking if you’ve ever had it.'] }
          },
          {
            say: ['車快來了！我們走吧。', 'Chē kuài lái le! Wǒmen zǒu ba.', 'The train’s almost here! Let’s go.'],
            goal: 'You’re not ready. Ask her to wait a moment.',
            tiles: '等/我/一下/過', pins: 'děng/wǒ/yíxià/guo',
            ways: [{ zh: '等我一下。', py: 'Děng wǒ yíxià.', p: 'yixia', alts: ['等一下'], reply: ['好，我等你。快一點！', 'Hǎo, wǒ děng nǐ. Kuài yìdiǎn!', 'OK, I’ll wait. Hurry up!'] }],
            near: { '等我': [0, 'She gets it. 一下 makes it softer: just a moment.'] },
            slips: { '我等一下': ['你要等？車要走了！', 'Nǐ yào děng? Chē yào zǒu le!', 'You want to wait? The train is leaving!'] }
          }
        ]
      },
      {
        id: 'rain', title: 'CAUGHT IN THE RAIN', about: 'It’s evening and you’re both going home.',
        turns: [
          {
            say: ['外面在下雨。你會冷嗎？', 'Wàimiàn zài xiàyǔ. Nǐ huì lěng ma?', 'It’s raining outside. Are you cold?'],
            goal: 'You’re a little cold.',
            tiles: '我/有點/冷/太/了', pins: 'wǒ/yǒudiǎn/lěng/tài/le',
            ways: [{ zh: '我有點冷。', py: 'Wǒ yǒudiǎn lěng.', p: 'youdian', alts: ['有點冷'], reply: ['來，我的外套給你。', 'Lái, wǒ de wàitào gěi nǐ.', 'Here, take my jacket.'] }],
            near: { '我冷了': [0, 'Clear. 有點 makes it a little.'], '冷了': [0, 'Clear. 有點 makes it a little.'], '我有點冷了': [0, 'Fine too: 了 says you’re starting to feel it.'], '有點冷了': [0, 'Fine too: 了 says you’re starting to feel it.'] },
            slips: { '太冷了': ['那麼冷嗎？你生病了嗎？', 'Nàme lěng ma? Nǐ shēngbìng le ma?', 'That cold? Are you sick?'], '我太冷了': ['那麼冷嗎？你生病了嗎？', 'Nàme lěng ma? Nǐ shēngbìng le ma?', 'That cold? Are you sick?'] }
          },
          {
            say: ['一下雨就塞車。我們怎麼回家？', 'Yí xiàyǔ jiù sāichē. Wǒmen zěnme huí jiā?', 'As soon as it rains, traffic jams. How do we get home?'],
            goal: 'Suggest taking the MRT.',
            tiles: '我們/坐/捷運/公車/吧/過', pins: 'wǒmen/zuò/jiéyùn/gōngchē/ba/guo',
            ways: [{ zh: '我們坐捷運吧。', py: 'Wǒmen zuò jiéyùn ba.', p: 'ba-suggest', alts: ['坐捷運吧'], reply: ['好主意！', 'Hǎo zhǔyì!', 'Good idea!'] }],
            near: { '我們坐捷運': [0, 'That sounds decided. 吧 makes it a suggestion.'], '坐捷運': [0, 'That’s short but clear. 吧 makes it a suggestion.'] },
            slips: { '我們坐公車': ['公車？可是現在在塞車！', 'Gōngchē? Kěshì xiànzài zài sāichē!', 'The bus? But there’s a traffic jam right now!'], '坐公車': ['公車？可是現在在塞車！', 'Gōngchē? Kěshì xiànzài zài sāichē!', 'The bus? But there’s a traffic jam right now!'], '我們坐公車吧': ['公車？可是現在在塞車！', 'Gōngchē? Kěshì xiànzài zài sāichē!', 'The bus? But there’s a traffic jam right now!'], '坐公車吧': ['公車？可是現在在塞車！', 'Gōngchē? Kěshì xiànzài zài sāichē!', 'The bus? But there’s a traffic jam right now!'] }
          },
          {
            say: ['這班車人太多了。要等下一班嗎？', 'Zhè bān chē rén tài duō le. Yào děng xià yì bān ma?', 'This train is too crowded. Should we wait for the next one?'],
            goal: 'You decide: wait a bit, or no need to wait.',
            tiles: '我們/不用/等/一下/吧', pins: 'wǒmen/búyòng/děng/yíxià/ba',
            ways: [
              { zh: '我們等一下吧。', py: 'Wǒmen děng yíxià ba.', p: 'yixia', alts: ['等一下吧', '我們等一下', '等一下'], reply: ['好，下一班人比較少。', 'Hǎo, xià yì bān rén bǐjiào shǎo.', 'OK, the next one is less crowded.'] },
              { zh: '不用等。', py: 'Búyòng děng.', p: 'buyong', alts: ['我們不用等'], reply: ['好，那我們上車吧！', 'Hǎo, nà wǒmen shàng chē ba!', 'OK, then let’s get on!'] }
            ],
            near: { '等吧': [0, 'Clear. 一下 adds “a bit”.'], '我們等吧': [0, 'Clear. 一下 adds “a bit”.'], '不用等吧': [1, 'With 吧 it sounds less sure: probably no need.'], '我們不用等吧': [1, 'With 吧 it sounds less sure: probably no need.'], '我們不用': [1, 'Clear. 不用等 says what there’s no need to do.'], '不用吧': [1, 'Short, and a little unsure because of 吧.'], '不用': [1, 'A natural short answer.'] },
            slips: {}
          },
          {
            say: ['今天好累喔。你回家以後要做什麼？', 'Jīntiān hǎo lèi o. Nǐ huí jiā yǐhòu yào zuò shénme?', 'I’m so tired today. What are you doing when you get home?'],
            goal: 'You’ll go to sleep as soon as you get home.',
            tiles: '我/一/回家/就/睡覺/才', pins: 'wǒ/yì/huí jiā/jiù/shuìjiào/cái',
            ways: [{ zh: '我一回家就睡覺。', py: 'Wǒ yì huí jiā jiù shuìjiào.', p: 'yi-jiu', alts: ['一回家就睡覺', '一回家我就睡覺'], reply: ['我也是！明天見。', 'Wǒ yě shì! Míngtiān jiàn.', 'Me too! See you tomorrow.'] }],
            near: { '我回家就睡覺': [0, 'Natural. With 一 it means the very moment you get home.'], '回家就睡覺': [0, 'Natural. With 一 it means the very moment you get home.'], '我回家睡覺': [0, 'Clear. 一…就… adds “as soon as”.'], '回家睡覺': [0, 'Clear. 一…就… adds “as soon as”.'], '我睡覺': [0, 'Clear, but short. 一回家就… says when.'], '睡覺': [0, 'Clear, but short. 一回家就… says when.'], '我就回家睡覺': [0, 'Understood. The frame 一…就… links the two: as soon as.'] },
            slips: { '我一睡覺就回家': ['你睡覺的時候回家？', 'Nǐ shuìjiào de shíhou huí jiā?', 'You go home while you’re asleep?'] }
          }
        ]
      },
      {
        id: 'late', title: 'YOU’RE LATE', about: 'You were going to meet at nine. It’s nine thirty.',
        turns: [
          {
            say: ['你終於來了！怎麼這麼晚？', 'Nǐ zhōngyú lái le! Zěnme zhème wǎn?', 'You’re finally here! Why so late?'],
            goal: 'Explain: it rained, and that caused a traffic jam.',
            tiles: '因為/下雨/所以/塞車/了/可是', pins: 'yīnwèi/xiàyǔ/suǒyǐ/sāichē/le/kěshì',
            ways: [{ zh: '因為下雨，所以塞車了。', py: 'Yīnwèi xiàyǔ, suǒyǐ sāichē le.', p: 'yinwei', alts: ['因為下雨所以塞車', '因為下雨了所以塞車'], reply: ['下次坐捷運吧。', 'Xià cì zuò jiéyùn ba.', 'Take the MRT next time.'] }],
            near: { '下雨所以塞車了': [0, 'Fine when you talk. The full pair is 因為…所以….'], '下雨所以塞車': [0, 'Fine when you talk. The full pair is 因為…所以….'], '下雨了所以塞車': [0, 'Fine when you talk. The full pair is 因為…所以….'], '塞車了': [0, 'Enough of an excuse. 因為…所以… lets you explain why.'], '塞車': [0, 'Enough of an excuse. 因為…所以… lets you explain why.'], '因為下雨': [0, 'She gets it. Add what it caused with 所以….'], '因為下雨了': [0, 'She gets it. Add what it caused with 所以….'], '因為塞車了': [0, 'A good short reason. Add the rain with 因為…所以….'], '因為塞車': [0, 'A good short reason. Add the rain with 因為…所以….'] },
            slips: { '因為塞車所以下雨了': ['塞車，所以下雨？你在說什麼！', 'Sāichē, suǒyǐ xiàyǔ? Nǐ zài shuō shénme!', 'Traffic, so it rained? What are you saying!'], '因為塞車所以下雨': ['塞車，所以下雨？你在說什麼！', 'Sāichē, suǒyǐ xiàyǔ? Nǐ zài shuō shénme!', 'Traffic, so it rained? What are you saying!'] }
          },
          {
            say: ['你怎麼沒回我的訊息？', 'Nǐ zěnme méi huí wǒ de xùnxí?', 'Why didn’t you answer my message?'],
            goal: 'Your phone is about to run out of battery.',
            tiles: '我的/手機/快/沒電/了/已經', pins: 'wǒ de/shǒujī/kuài/méi diàn/le/yǐjīng',
            ways: [{ zh: '我的手機快沒電了。', py: 'Wǒ de shǒujī kuài méi diàn le.', p: 'kuaiyao', alts: ['手機快沒電了'], reply: ['好吧，沒關係。', 'Hǎo ba, méi guānxi.', 'All right, never mind.'] }],
            near: { '我的手機已經沒電了': [0, 'That works even better as an excuse: it’s already dead. 快…了 means about to.'], '手機已經沒電了': [0, 'That works even better as an excuse: it’s already dead. 快…了 means about to.'], '我的手機已經快沒電了': [0, 'Fine: already nearly dead.'], '手機已經快沒電了': [0, 'Fine: already nearly dead.'], '我的手機快沒電': [0, 'Clear. The frame ends in 了: 快…了.'], '手機快沒電': [0, 'Clear. The frame ends in 了: 快…了.'], '快沒電了': [0, 'Clear if she knows you mean the phone.'], '沒電了': [0, 'Short and natural: it’s dead. 快…了 means about to.'], '已經沒電了': [0, 'Natural: it’s already dead. 快…了 means about to.'], '我的手機沒電了': [0, 'That says it’s dead. 快…了 means about to.'], '手機沒電了': [0, 'That says it’s dead. 快…了 means about to.'] },
            slips: {}
          },
          {
            say: ['你吃早餐了嗎？', 'Nǐ chī zǎocān le ma?', 'Have you had breakfast?'],
            goal: 'Tell her: you already ate, or not yet.',
            tiles: '我/已經/還沒/吃/了', pins: 'wǒ/yǐjīng/hái méi/chī/le',
            ways: [
              { zh: '我還沒吃。', py: 'Wǒ hái méi chī.', p: 'haimei', alts: ['還沒吃', '還沒', '我還沒'], reply: ['我也還沒！我好餓。', 'Wǒ yě hái méi! Wǒ hǎo è.', 'Me neither! I’m so hungry.'] },
              { zh: '我已經吃了。', py: 'Wǒ yǐjīng chī le.', p: 'yijing', alts: ['已經吃了'], reply: ['可是我還沒吃！', 'Kěshì wǒ hái méi chī!', 'But I haven’t eaten!'] }
            ],
            near: { '我吃了': [1, 'A natural answer. 已經 adds “already”.'], '吃了': [1, 'A natural answer. 已經 adds “already”.'] },
            slips: {}
          },
          {
            say: ['我們先吃早餐，還是先去學校？', 'Wǒmen xiān chī zǎocān, háishì xiān qù xuéxiào?', 'Do we have breakfast first, or go to school first?'],
            goal: 'You decide what comes first and what comes after.',
            tiles: '我們/先/吃早餐/再/去學校/才', pins: 'wǒmen/xiān/chī zǎocān/zài/qù xuéxiào/cái',
            ways: [
              { zh: '我們先吃早餐，再去學校。', py: 'Wǒmen xiān chī zǎocān, zài qù xuéxiào.', p: 'xian-zai', alts: ['先吃早餐再去學校'], reply: ['太好了！我知道一家好吃的店。', 'Tài hǎo le! Wǒ zhīdào yì jiā hǎochī de diàn.', 'Great! I know a good place.'] },
              { zh: '我們先去學校，再吃早餐。', py: 'Wǒmen xiān qù xuéxiào, zài chī zǎocān.', p: 'xian-zai', alts: ['先去學校再吃早餐'], reply: ['好吧，可是我真的很餓。', 'Hǎo ba, kěshì wǒ zhēnde hěn è.', 'All right, but I’m really hungry.'] }
            ],
            near: { '我們先吃早餐': [0, 'Clear. 再 adds what comes after.'], '先吃早餐': [0, 'Clear. 再 adds what comes after.'], '我們吃早餐': [0, 'Clear. 先…再… puts the two in order.'], '吃早餐': [0, 'Clear. 先…再… puts the two in order.'], '我們吃早餐再去學校': [0, 'Natural. 先 makes the order clearer.'], '吃早餐再去學校': [0, 'Natural. 先 makes the order clearer.'], '我們去學校': [1, 'Clear. 先…再… puts the two in order.'], '去學校': [1, 'Clear. 先…再… puts the two in order.'], '我們先去學校吃早餐': [1, 'This says you have breakfast at school. 再 makes it a second step.'], '先去學校吃早餐': [1, 'This says you have breakfast at school. 再 makes it a second step.'], '我們先去學校': [1, 'Clear. 再 adds what comes after.'], '先去學校': [1, 'Clear. 再 adds what comes after.'] },
            slips: {}
          }
        ]
      }
    ]
  },
  {
    id: 'breakfast', name: 'BREAKFAST SHOP', district: 'FOOD & MONEY', who: ['老闆娘', 'lǎobǎnniáng', 'the owner'], voice: 'zh-TW-HsiaoYuNeural',
    confused: [
      ['不好意思，我沒聽清楚。', 'Bù hǎoyìsi, wǒ méi tīng qīngchǔ.', 'Sorry, I didn’t catch that.'],
      ['啊？你要什麼？', 'Á? Nǐ yào shénme?', 'Huh? What would you like?'],
      ['這裡好吵，你再說一次？', 'Zhèlǐ hǎo chǎo, nǐ zài shuō yí cì?', 'It’s so loud here. Say that again?']
    ],
    talks: [
      {
        id: 'order', title: 'YOUR FIRST ORDER', about: 'You’re hungry. You want an egg pancake and a milk tea.',
        turns: [
          {
            say: ['早安！要吃什麼？', 'Zǎo’ān! Yào chī shénme?', 'Morning! What would you like to eat?'],
            goal: 'You don’t know yet. Say you’ll have a quick look at the menu.',
            tiles: '我/看/一下/菜單/過', pins: 'wǒ/kàn/yíxià/càidān/guo',
            ways: [{ zh: '我看一下菜單。', py: 'Wǒ kàn yíxià càidān.', p: 'yixia', alts: ['看一下菜單', '菜單我看一下'], reply: ['好，慢慢看。', 'Hǎo, mànmàn kàn.', 'Sure, take your time.'] }],
            near: { '我看一下': [0, 'She gets it. 菜單 says what you’re looking at.'], '看一下': [0, 'She gets it. 菜單 says what you’re looking at.'], '我看菜單': [0, 'Clear. 一下 makes it a quick look, and softer.'], '看菜單': [0, 'Clear. 一下 makes it a quick look, and softer.'], '我看菜單一下': [0, 'Understood. 一下 goes right after the verb: 看一下菜單.'], '看菜單一下': [0, 'Understood. 一下 goes right after the verb: 看一下菜單.'] },
            slips: { '我看過菜單': ['看過了？那你要吃什麼？', 'Kànguo le? Nà nǐ yào chī shénme?', 'You’ve seen it already? So what will you have?'], '看過菜單': ['看過了？那你要吃什麼？', 'Kànguo le? Nà nǐ yào chī shénme?', 'You’ve seen it already? So what will you have?'], '我看過': ['看過了？那你要吃什麼？', 'Kànguo le? Nà nǐ yào chī shénme?', 'You’ve seen it already? So what will you have?'] }
          },
          {
            say: ['我們的蛋餅很好吃喔！要一個嗎？', 'Wǒmen de dànbǐng hěn hǎochī o! Yào yí ge ma?', 'Our egg pancakes are really good! Want one?'],
            goal: 'You want one. Ask if you can have it without chili.',
            tiles: '可以/不要/加/辣/嗎/太', pins: 'kěyǐ/búyào/jiā/là/ma/tài',
            ways: [{ zh: '可以不要加辣嗎？', py: 'Kěyǐ búyào jiā là ma?', p: 'keyi-ma', alts: ['不要加辣可以嗎'], reply: ['可以啊，沒問題！', 'Kěyǐ a, méi wèntí!', 'Of course, no problem!'] }],
            near: { '可以不要辣嗎': [0, 'Natural too. 加辣 is “add chili”.'], '不要加辣': [0, 'Clear, but it’s an order. 可以…嗎 asks politely.'], '不要辣': [0, 'Clear, but it’s an order. 可以…嗎 asks politely.'], '可以不要加辣': [0, 'Without 嗎 it isn’t a question yet. She guesses what you mean.'], '不要太辣': [0, 'That’s “not too spicy”. She leaves the chili out, to be safe.'], '可以不要太辣嗎': [0, 'That’s “not too spicy”. She leaves the chili out, to be safe.'] },
            slips: { '可以加辣嗎': ['你要加辣？我們的很辣喔！', 'Nǐ yào jiā là? Wǒmen de hěn là o!', 'You want chili? Ours is really hot!'], '加辣可以嗎': ['你要加辣？我們的很辣喔！', 'Nǐ yào jiā là? Wǒmen de hěn là o!', 'You want chili? Ours is really hot!'], '加辣': ['你要加辣？我們的很辣喔！', 'Nǐ yào jiā là? Wǒmen de hěn là o!', 'You want chili? Ours is really hot!'], '可以加辣': ['你要加辣？我們的很辣喔！', 'Nǐ yào jiā là? Wǒmen de hěn là o!', 'You want chili? Ours is really hot!'], '太辣': ['太辣？你還沒吃呢！', 'Tài là? Nǐ hái méi chī ne!', 'Too spicy? You haven’t even eaten it!'] }
          },
          {
            say: ['奶茶要冰的還是熱的？', 'Nǎichá yào bīng de háishì rè de?', 'Iced or hot milk tea?'],
            goal: 'Say it’s a little cold today, so you want a hot one.',
            tiles: '今天/有點/冷/我/要/熱的/冰的', pins: 'jīntiān/yǒudiǎn/lěng/wǒ/yào/rè de/bīng de',
            ways: [{ zh: '今天有點冷，我要熱的。', py: 'Jīntiān yǒudiǎn lěng, wǒ yào rè de.', p: 'youdian', alts: ['有點冷我要熱的', '今天有點冷要熱的'], reply: ['好，喝熱的比較舒服。', 'Hǎo, hē rè de bǐjiào shūfú.', 'OK, a hot one feels better.'] }],
            near: { '我要熱的': [0, 'All she needs. 有點冷 gives the reason.'], '要熱的': [0, 'All she needs. 有點冷 gives the reason.'], '熱的': [0, 'All she needs. 有點冷 gives the reason.'], '我今天要熱的': [0, 'All she needs. 有點冷 gives the reason.'], '今天我要熱的': [0, 'All she needs. 有點冷 gives the reason.'], '今天有點冷': [0, 'She guesses: hot, then. Add 我要熱的 to be sure.'], '有點冷': [0, 'She guesses: hot, then. Add 我要熱的 to be sure.'], '我有點冷': [0, 'She guesses: hot, then. Add 要熱的 to be sure.'], '我今天有點冷要熱的': [0, 'Fine: here you are cold, not the weather.'], '我有點冷要熱的': [0, 'Fine: here you are cold, not the weather.'], '今天我有點冷要熱的': [0, 'Fine: here you are cold, not the weather.'], '我要熱的今天有點冷': [0, 'Fine when you talk. The reason usually comes first.'], '今天冷我要熱的': [0, 'Clear. 有點 makes it “a little”.'] },
            slips: { '今天有點冷我要冰的': ['這麼冷，你要喝冰的？', 'Zhème lěng, nǐ yào hē bīng de?', 'It’s this cold and you want an iced one?'], '有點冷我要冰的': ['這麼冷，你要喝冰的？', 'Zhème lěng, nǐ yào hē bīng de?', 'It’s this cold and you want an iced one?'], '我要冰的': ['這麼冷，你要喝冰的？', 'Zhème lěng, nǐ yào hē bīng de?', 'It’s this cold and you want an iced one?'], '要冰的': ['這麼冷，你要喝冰的？', 'Zhème lěng, nǐ yào hē bīng de?', 'It’s this cold and you want an iced one?'], '冰的': ['這麼冷，你要喝冰的？', 'Zhème lěng, nǐ yào hē bīng de?', 'It’s this cold and you want an iced one?'] }
          },
          {
            say: ['這裡吃還是外帶？', 'Zhèlǐ chī háishì wàidài?', 'For here or to go?'],
            goal: 'You’ll eat here first, and go to school after that.',
            tiles: '我/先/在這裡/吃/再/去學校/才', pins: 'wǒ/xiān/zài zhèlǐ/chī/zài/qù xuéxiào/cái',
            ways: [{ zh: '我先在這裡吃，再去學校。', py: 'Wǒ xiān zài zhèlǐ chī, zài qù xuéxiào.', p: 'xian-zai', alts: ['先在這裡吃再去學校'], reply: ['好，你先找位子坐。', 'Hǎo, nǐ xiān zhǎo wèizi zuò.', 'OK, find a seat first.'] }],
            near: { '在這裡吃': [0, 'All she needs. 先…再… adds what you do after.'], '我在這裡吃': [0, 'All she needs. 先…再… adds what you do after.'], '我先在這裡吃': [0, 'Clear. 再 adds what comes after.'], '先在這裡吃': [0, 'Clear. 再 adds what comes after.'], '我在這裡吃再去學校': [0, 'Natural. 先 makes the order clearer.'], '在這裡吃再去學校': [0, 'Natural. 先 makes the order clearer.'], '我先吃再去學校': [0, 'Clear. 在這裡 answers her question: here.'], '先吃再去學校': [0, 'Clear. 在這裡 answers her question: here.'], '我先吃在這裡再去學校': [0, 'Understood. The place comes before the verb: 在這裡吃.'], '先吃在這裡再去學校': [0, 'Understood. The place comes before the verb: 在這裡吃.'], '我吃在這裡': [0, 'Understood. The place comes before the verb: 在這裡吃.'], '吃在這裡': [0, 'Understood. The place comes before the verb: 在這裡吃.'] },
            slips: { '我先去學校再在這裡吃': ['先去學校？那要外帶嗎？', 'Xiān qù xuéxiào? Nà yào wàidài ma?', 'School first? So it’s to go?'], '我先去學校再吃': ['先去學校？那要外帶嗎？', 'Xiān qù xuéxiào? Nà yào wàidài ma?', 'School first? So it’s to go?'], '先去學校再吃': ['先去學校？那要外帶嗎？', 'Xiān qù xuéxiào? Nà yào wàidài ma?', 'School first? So it’s to go?'], '我去學校吃': ['先去學校？那要外帶嗎？', 'Xiān qù xuéxiào? Nà yào wàidài ma?', 'School first? So it’s to go?'], '去學校吃': ['先去學校？那要外帶嗎？', 'Xiān qù xuéxiào? Nà yào wàidài ma?', 'School first? So it’s to go?'] }
          }
        ]
      },
      {
        id: 'pay', title: 'NO CASH', about: 'You come here often now. You’ve finished eating, and you go to pay.',
        turns: [
          {
            say: ['吃飽了嗎？今天的蛋餅怎麼樣？', 'Chībǎo le ma? Jīntiān de dànbǐng zěnmeyàng?', 'Are you full? How was the egg pancake today?'],
            goal: 'Praise it: the egg pancakes are getting tastier and tastier.',
            tiles: '蛋餅/越來越/好吃/了/很/便宜', pins: 'dànbǐng/yuèláiyuè/hǎochī/le/hěn/piányi',
            ways: [{ zh: '蛋餅越來越好吃了。', py: 'Dànbǐng yuèláiyuè hǎochī le.', p: 'yuelaiyue', alts: ['蛋餅越來越好吃', '越來越好吃了', '越來越好吃'], reply: ['謝謝！你的中文也越來越好了。', 'Xièxie! Nǐ de Zhōngwén yě yuèláiyuè hǎo le.', 'Thank you! Your Chinese is getting better and better too.'] }],
            near: { '蛋餅很好吃': [0, 'Kind. 越來越 says it keeps getting better.'], '很好吃': [0, 'Kind. 越來越 says it keeps getting better.'], '好吃': [0, 'Kind. 越來越 says it keeps getting better.'], '蛋餅好吃': [0, 'Clear, but it needs 很: 蛋餅很好吃.'], '蛋餅越來越很好吃': [0, 'Understood. 越來越 takes the place of 很.'], '越來越很好吃': [0, 'Understood. 越來越 takes the place of 很.'] },
            slips: { '蛋餅越來越便宜了': ['便宜？沒有喔，價錢都一樣。', 'Piányi? Méiyǒu o, jiàqián dōu yíyàng.', 'Cheaper? No, the price is the same.'], '蛋餅越來越便宜': ['便宜？沒有喔，價錢都一樣。', 'Piányi? Méiyǒu o, jiàqián dōu yíyàng.', 'Cheaper? No, the price is the same.'], '越來越便宜了': ['便宜？沒有喔，價錢都一樣。', 'Piányi? Méiyǒu o, jiàqián dōu yíyàng.', 'Cheaper? No, the price is the same.'], '越來越便宜': ['便宜？沒有喔，價錢都一樣。', 'Piányi? Méiyǒu o, jiàqián dōu yíyàng.', 'Cheaper? No, the price is the same.'], '蛋餅很便宜': ['對啊，可是好吃嗎？', 'Duì a, kěshì hǎochī ma?', 'Right, but was it good?'], '很便宜': ['對啊，可是好吃嗎？', 'Duì a, kěshì hǎochī ma?', 'Right, but was it good?'] }
          },
          {
            say: ['一個蛋餅，一杯奶茶，一共六百塊。', 'Yí ge dànbǐng, yì bēi nǎichá, yígòng liùbǎi kuài.', 'One egg pancake, one milk tea, that’s 600 dollars.'],
            goal: 'That can’t be right! Say it’s too expensive.',
            tiles: '太/貴/了/有點/便宜', pins: 'tài/guì/le/yǒudiǎn/piányi',
            ways: [{ zh: '太貴了！', py: 'Tài guì le!', p: 'tai-le', alts: [], reply: ['啊，我算錯了！是六十塊。', 'Ā, wǒ suàncuò le! Shì liùshí kuài.', 'Oh, I added it up wrong! It’s 60.'] }],
            near: { '太貴': [0, 'Clear. The frame ends in 了: 太…了.'], '貴': [0, 'Clear. 太…了 says it’s too much.'], '有點貴': [0, 'Very polite, for that price! 太…了 is stronger.'], '有點貴了': [0, 'Very polite, for that price! 太…了 is stronger.'], '有點太貴了': [0, 'Natural when you talk: a bit too expensive.'] },
            slips: { '太便宜了': ['便宜？那我算你七百塊！', 'Piányi? Nà wǒ suàn nǐ qībǎi kuài!', 'Cheap? Then I’ll make it 700!'], '太便宜': ['便宜？那我算你七百塊！', 'Piányi? Nà wǒ suàn nǐ qībǎi kuài!', 'Cheap? Then I’ll make it 700!'], '便宜': ['便宜？那我算你七百塊！', 'Piányi? Nà wǒ suàn nǐ qībǎi kuài!', 'Cheap? Then I’ll make it 700!'], '有點便宜': ['便宜？那我算你七百塊！', 'Piányi? Nà wǒ suàn nǐ qībǎi kuài!', 'Cheap? Then I’ll make it 700!'] }
          },
          {
            say: ['不好意思！六十塊，謝謝。', 'Bù hǎoyìsi! Liùshí kuài, xièxie.', 'Sorry about that! 60, please.'],
            goal: 'You have no cash with you. Ask if you can pay by card.',
            tiles: '我/可以/刷卡/嗎/過', pins: 'wǒ/kěyǐ/shuākǎ/ma/guo',
            ways: [{ zh: '可以刷卡嗎？', py: 'Kěyǐ shuākǎ ma?', p: 'keyi-ma', alts: ['我可以刷卡嗎', '刷卡可以嗎', '我刷卡可以嗎'], reply: ['不好意思，我們只收現金。', 'Bù hǎoyìsi, wǒmen zhǐ shōu xiànjīn.', 'Sorry, we only take cash.'] }],
            near: { '刷卡': [0, 'Clear. 可以…嗎 makes it a polite question.'], '我刷卡': [0, 'Clear. 可以…嗎 makes it a polite question.'], '可以刷卡': [0, 'Without 嗎 you’re telling her, not asking. She gets it.'], '我可以刷卡': [0, 'Without 嗎 you’re telling her, not asking. She gets it.'], '刷卡嗎': [0, 'She gets it. 可以 asks if it’s possible.'] },
            slips: {}
          },
          {
            say: ['沒關係，你什麼時候可以拿來？', 'Méi guānxi, nǐ shénme shíhou kěyǐ ná lái?', 'That’s all right. When can you bring it?'],
            goal: 'Promise to bring the money as soon as class is over.',
            tiles: '我/一/下課/就/拿錢來/才', pins: 'wǒ/yí/xiàkè/jiù/ná qián lái/cái',
            ways: [{ zh: '我一下課就拿錢來。', py: 'Wǒ yí xiàkè jiù ná qián lái.', p: 'yi-jiu', alts: ['一下課就拿錢來', '一下課我就拿錢來'], reply: ['好，我相信你。上課不要遲到！', 'Hǎo, wǒ xiāngxìn nǐ. Shàngkè búyào chídào!', 'OK, I trust you. Don’t be late for class!'] }],
            near: { '我下課就拿錢來': [0, 'Natural. With 一 it means the very moment class ends.'], '下課就拿錢來': [0, 'Natural. With 一 it means the very moment class ends.'], '下課我就拿錢來': [0, 'Natural. With 一 it means the very moment class ends.'], '我下課拿錢來': [0, 'Clear. 一…就… adds “as soon as”.'], '下課拿錢來': [0, 'Clear. 一…就… adds “as soon as”.'], '下課我拿錢來': [0, 'Clear. 一…就… adds “as soon as”.'], '下課': [0, 'That answers when. 一…就… makes it a promise.'], '一下課': [0, 'That answers when. Finish it with 就….'], '我拿錢來': [0, 'She trusts you, but she asked when.'], '我就拿錢來': [0, 'She trusts you, but she asked when.'] },
            slips: { '拿錢來': ['什麼？是你要給我錢！', 'Shénme? Shì nǐ yào gěi wǒ qián!', 'What? You’re the one who owes me!'], '我下課才拿錢來': ['才？不能早一點嗎？', 'Cái? Bù néng zǎo yìdiǎn ma?', 'Not until then? Can’t it be sooner?'], '下課才拿錢來': ['才？不能早一點嗎？', 'Cái? Bù néng zǎo yìdiǎn ma?', 'Not until then? Can’t it be sooner?'], '下課我才拿錢來': ['才？不能早一點嗎？', 'Cái? Bù néng zǎo yìdiǎn ma?', 'Not until then? Can’t it be sooner?'], '我一拿錢來就下課': ['你拿錢來，就下課了？', 'Nǐ ná qián lái, jiù xiàkè le?', 'You bring the money, and then class ends?'] }
          }
        ]
      },
      {
        id: 'usual', title: 'THE USUAL', about: 'It’s a hot morning and the shop is full. She knows you by now.',
        turns: [
          {
            say: ['不好意思，今天人好多，要等一下喔！', 'Bù hǎoyìsi, jīntiān rén hǎo duō, yào děng yíxià o!', 'Sorry, it’s so busy today, you’ll have to wait a bit!'],
            goal: 'You have time. Tell her there’s no need to hurry.',
            tiles: '你/不用/急/很/吧', pins: 'nǐ/búyòng/jí/hěn/ba',
            ways: [{ zh: '不用急。', py: 'Búyòng jí.', p: 'buyong', alts: ['你不用急'], reply: ['謝謝，你人真好！', 'Xièxie, nǐ rén zhēn hǎo!', 'Thanks, you’re so kind!'] }],
            near: { '不用': [0, 'Too short here. 不用急 says what there’s no need to do.'], '你不用': [0, 'Too short here. 不用急 says what there’s no need to do.'], '不用急吧': [0, 'With 吧 it sounds less sure: probably no need.'], '你不用急吧': [0, 'With 吧 it sounds less sure: probably no need.'], '不用很急': [0, 'Understood. After 不用, leave 很 out.'], '你不用很急': [0, 'Understood. After 不用, leave 很 out.'] },
            slips: { '很急': ['你很急嗎？好，我快一點！', 'Nǐ hěn jí ma? Hǎo, wǒ kuài yìdiǎn!', 'You’re in a hurry? OK, I’ll be quick!'], '急': ['你很急嗎？好，我快一點！', 'Nǐ hěn jí ma? Hǎo, wǒ kuài yìdiǎn!', 'You’re in a hurry? OK, I’ll be quick!'], '你很急': ['對啊，我很急！人太多了！', 'Duì a, wǒ hěn jí! Rén tài duō le!', 'Yes, I’m in a rush! Too many people!'], '你很急吧': ['對啊，我很急！人太多了！', 'Duì a, wǒ hěn jí! Rén tài duō le!', 'Yes, I’m in a rush! Too many people!'] }
          },
          {
            say: ['好了，換你了！今天要吃什麼？', 'Hǎo le, huàn nǐ le! Jīntiān yào chī shénme?', 'OK, your turn! What’ll it be today?'],
            goal: 'You want the same as yesterday.',
            tiles: '我/要/跟/昨天/一樣/的/比', pins: 'wǒ/yào/gēn/zuótiān/yíyàng/de/bǐ',
            ways: [{ zh: '我要跟昨天一樣的。', py: 'Wǒ yào gēn zuótiān yíyàng de.', p: 'yiyang', alts: ['要跟昨天一樣的', '跟昨天一樣的', '跟昨天一樣', '我要跟昨天一樣'], reply: ['好，一個蛋餅，一杯奶茶！', 'Hǎo, yí ge dànbǐng, yì bēi nǎichá!', 'OK, one egg pancake, one milk tea!'] }],
            near: { '一樣': [0, 'Regulars say just that. 跟昨天 says the same as what.'], '一樣的': [0, 'Regulars say just that. 跟昨天 says the same as what.'], '我要一樣的': [0, 'Regulars say just that. 跟昨天 says the same as what.'], '我要昨天的': [0, 'She gets it, though it could mean yesterday’s leftovers! 跟…一樣 is safer.'], '昨天的': [0, 'She gets it, though it could mean yesterday’s leftovers! 跟…一樣 is safer.'], '我要比昨天一樣的': [0, 'Understood. 比 is for a difference; for “the same” use 跟.'], '比昨天一樣': [0, 'Understood. 比 is for a difference; for “the same” use 跟.'], '我要比昨天一樣': [0, 'Understood. 比 is for a difference; for “the same” use 跟.'] },
            slips: { '我跟昨天一樣': ['你跟昨天一樣？一樣餓嗎？', 'Nǐ gēn zuótiān yíyàng? Yíyàng è ma?', 'You’re the same as yesterday? Just as hungry?'] }
          },
          {
            say: ['今天很熱，奶茶要加冰塊嗎？', 'Jīntiān hěn rè, nǎichá yào jiā bīngkuài ma?', 'It’s hot today. Ice in your milk tea?'],
            goal: 'You decide: suggest a little ice, or say there’s no need.',
            tiles: '不用/加/一點/冰塊/吧', pins: 'búyòng/jiā/yìdiǎn/bīngkuài/ba',
            ways: [
              { zh: '加一點冰塊吧。', py: 'Jiā yìdiǎn bīngkuài ba.', p: 'ba-suggest', alts: ['加一點吧'], reply: ['好，這樣比較涼。', 'Hǎo, zhèyàng bǐjiào liáng.', 'OK, that’s cooler.'] },
              { zh: '不用加冰塊。', py: 'Búyòng jiā bīngkuài.', p: 'buyong', alts: ['不用加'], reply: ['好，那我給你多一點奶茶。', 'Hǎo, nà wǒ gěi nǐ duō yìdiǎn nǎichá.', 'OK, then you get a little more milk tea.'] }
            ],
            near: { '加一點冰塊': [0, 'Clear. 吧 makes it softer.'], '加一點': [0, 'Clear. 吧 makes it softer.'], '加冰塊': [0, 'Clear. 一點 makes it a little.'], '加冰塊吧': [0, 'Clear. 一點 makes it a little.'], '加': [0, 'Short but clear. 加一點 says how much.'], '加吧': [0, 'Short but clear. 加一點 says how much.'], '一點冰塊': [0, 'Clear. Start with the verb: 加一點冰塊.'], '一點': [0, 'Clear. Start with the verb: 加一點.'], '一點吧': [0, 'Clear. Start with the verb: 加一點.'], '不用': [1, 'A natural short answer.'], '不用吧': [1, 'Short, and a little unsure because of 吧.'], '不用加吧': [1, 'With 吧 it sounds less sure: probably no need.'], '不用加冰塊吧': [1, 'With 吧 it sounds less sure: probably no need.'], '不用冰塊': [1, 'Clear. After 不用 put the verb: 不用加冰塊.'] },
            slips: {}
          },
          {
            say: ['給你！明天也會來嗎？', 'Gěi nǐ! Míngtiān yě huì lái ma?', 'Here you go! Coming tomorrow too?'],
            goal: 'You’ll come if it doesn’t rain.',
            tiles: '如果/不下雨/下雨/我/就/來/才', pins: 'rúguǒ/bú xiàyǔ/xiàyǔ/wǒ/jiù/lái/cái',
            ways: [{ zh: '如果不下雨，我就來。', py: 'Rúguǒ bú xiàyǔ, wǒ jiù lái.', p: 'ruguo', alts: ['如果不下雨就來', '我如果不下雨就來'], reply: ['好，希望明天天氣很好！', 'Hǎo, xīwàng míngtiān tiānqì hěn hǎo!', 'OK, let’s hope the weather is good tomorrow!'] }],
            near: { '不下雨我就來': [0, 'Natural when you talk. The full pair is 如果…就….'], '不下雨就來': [0, 'Natural when you talk. The full pair is 如果…就….'], '我不下雨就來': [0, 'Understood. The rain part comes first: 不下雨，我就來.'], '如果不下雨我來': [0, 'Clear. 如果 likes a 就 in the second half.'], '如果不下雨我才來': [0, 'Stronger: 才 says only then. The usual pair is 如果…就….'], '不下雨我才來': [0, 'Stronger: 才 says only then. The usual pair is 如果…就….'], '我就來如果不下雨': [0, 'Understood. In Chinese the 如果 part comes first.'], '我來如果不下雨': [0, 'Understood. In Chinese the 如果 part comes first.'], '來': [0, 'She’s happy. 如果…就… adds the condition.'], '我來': [0, 'She’s happy. 如果…就… adds the condition.'] },
            slips: { '如果下雨我就來': ['下雨才來？你喜歡下雨嗎？', 'Xiàyǔ cái lái? Nǐ xǐhuan xiàyǔ ma?', 'Only when it rains? Do you like rain?'], '如果下雨就來': ['下雨才來？你喜歡下雨嗎？', 'Xiàyǔ cái lái? Nǐ xǐhuan xiàyǔ ma?', 'Only when it rains? Do you like rain?'], '下雨我就來': ['下雨才來？你喜歡下雨嗎？', 'Xiàyǔ cái lái? Nǐ xǐhuan xiàyǔ ma?', 'Only when it rains? Do you like rain?'], '下雨就來': ['下雨才來？你喜歡下雨嗎？', 'Xiàyǔ cái lái? Nǐ xǐhuan xiàyǔ ma?', 'Only when it rains? Do you like rain?'], '下雨我才來': ['下雨才來？你喜歡下雨嗎？', 'Xiàyǔ cái lái? Nǐ xǐhuan xiàyǔ ma?', 'Only when it rains? Do you like rain?'] }
          }
        ]
      }
    ]
  },
  {
    id: 'classroom', name: 'CLASSROOM', district: 'LEARNING', who: ['陳老師', 'Chén lǎoshī', 'your Chinese teacher', 'she'], voice: 'zh-TW-HsiaoChenNeural -12Hz -6%',
    confused: [
      ['嗯，你想說什麼？', 'Ń, nǐ xiǎng shuō shénme?', 'Hm, what are you trying to say?'],
      ['慢慢來，再說一次。', 'Mànmàn lái, zài shuō yí cì.', 'Take your time, say it again.'],
      ['這句話我聽不懂。', 'Zhè jù huà wǒ tīng bu dǒng.', 'I don’t understand that sentence.']
    ],
    talks: [
      {
        id: 'homework', title: 'AFTER CLASS', about: 'Class is over. Your teacher asks you to stay a moment.',
        turns: [
          {
            say: ['你的作業呢？大家都交了。', 'Nǐ de zuòyè ne? Dàjiā dōu jiāo le.', 'Where’s your homework? Everyone has handed it in.'],
            goal: 'Tell her: you’ve already finished it, or not yet.',
            tiles: '我/已經/還沒/寫完/了', pins: 'wǒ/yǐjīng/hái méi/xiěwán/le',
            ways: [
              { zh: '我已經寫完了。', py: 'Wǒ yǐjīng xiěwán le.', p: 'yijing', alts: ['已經寫完了'], reply: ['很好，放在桌子上吧。', 'Hěn hǎo, fàng zài zhuōzi shàng ba.', 'Good, put it on the desk.'] },
              { zh: '我還沒寫完。', py: 'Wǒ hái méi xiěwán.', p: 'haimei', alts: ['還沒寫完'], reply: ['沒關係，明天給我。', 'Méi guānxi, míngtiān gěi wǒ.', 'That’s all right, give it to me tomorrow.'] }
            ],
            near: { '我已經寫完': [0, 'She gets it. End with 了: 已經寫完了.'], '已經寫完': [0, 'She gets it. End with 了: 已經寫完了.'], '我寫完了': [0, 'A natural answer. 已經 adds “already”.'], '寫完了': [0, 'A natural answer. 已經 adds “already”.'], '還沒': [1, 'A natural short answer.'], '我還沒': [1, 'A natural short answer.'], '我還沒寫完了': [1, 'Understood. With 還沒, leave 了 out.'], '還沒寫完了': [1, 'Understood. With 還沒, leave 了 out.'] },
            slips: {}
          },
          {
            say: ['你的中文進步很多！你怎麼練習的？', 'Nǐ de Zhōngwén jìnbù hěn duō! Nǐ zěnme liànxí de?', 'Your Chinese has improved a lot! How do you practise?'],
            goal: 'You practise every day, from morning to evening.',
            tiles: '我/每天/從/早上/練習/到/晚上', pins: 'wǒ/měi tiān/cóng/zǎoshàng/liànxí/dào/wǎnshàng',
            ways: [
              { zh: '我每天從早上練習到晚上。', py: 'Wǒ měi tiān cóng zǎoshàng liànxí dào wǎnshàng.', p: 'cong-dao', alts: ['每天從早上練習到晚上', '我從早上練習到晚上', '從早上練習到晚上', '每天我從早上練習到晚上', '我每天從早上到晚上練習', '每天從早上到晚上練習', '每天我從早上到晚上練習'], reply: ['你真努力！也要休息喔。', 'Nǐ zhēn nǔlì! Yě yào xiūxí o.', 'You work so hard! Remember to rest too.'] }
            ],
            near: { '我每天練習': [0, 'Clear. 從…到… says from when to when.'], '每天練習': [0, 'Clear. 從…到… says from when to when.'], '每天我練習': [0, 'Clear. 從…到… says from when to when.'], '我每天早上練習': [0, 'Good. 從早上…到晚上 covers the whole day.'], '每天早上練習': [0, 'Good. 從早上…到晚上 covers the whole day.'], '我每天晚上練習': [0, 'Good. 從早上…到晚上 covers the whole day.'], '每天晚上練習': [0, 'Good. 從早上…到晚上 covers the whole day.'], '我每天練習從早上到晚上': [0, 'Understood. The time usually comes before the verb, or around it: 從早上練習到晚上.'], '每天練習從早上到晚上': [0, 'Understood. The time usually comes before the verb, or around it: 從早上練習到晚上.'], '我練習從早上到晚上': [0, 'Understood. The time usually comes before the verb, or around it: 從早上練習到晚上.'], '我每天早上練習到晚上': [0, 'Clear. 從 marks where it starts.'], '每天早上練習到晚上': [0, 'Clear. 從 marks where it starts.'] },
            slips: { '我每天從晚上練習到早上': ['從晚上到早上？你不睡覺嗎？', 'Cóng wǎnshàng dào zǎoshàng? Nǐ bú shuìjiào ma?', 'From evening to morning? Don’t you sleep?'], '每天從晚上練習到早上': ['從晚上到早上？你不睡覺嗎？', 'Cóng wǎnshàng dào zǎoshàng? Nǐ bú shuìjiào ma?', 'From evening to morning? Don’t you sleep?'], '我從晚上練習到早上': ['從晚上到早上？你不睡覺嗎？', 'Cóng wǎnshàng dào zǎoshàng? Nǐ bú shuìjiào ma?', 'From evening to morning? Don’t you sleep?'], '從晚上練習到早上': ['從晚上到早上？你不睡覺嗎？', 'Cóng wǎnshàng dào zǎoshàng? Nǐ bú shuìjiào ma?', 'From evening to morning? Don’t you sleep?'], '我每天從晚上到早上練習': ['從晚上到早上？你不睡覺嗎？', 'Cóng wǎnshàng dào zǎoshàng? Nǐ bú shuìjiào ma?', 'From evening to morning? Don’t you sleep?'] }
          },
          {
            say: ['你覺得學中文，什麼最難？', 'Nǐ juéde xué Zhōngwén, shénme zuì nán?', 'What do you find hardest about learning Chinese?'],
            goal: 'For you, the tones are the hardest.',
            tiles: '對/我/來說/聲調/最難/很', pins: 'duì/wǒ/lái shuō/shēngdiào/zuì nán/hěn',
            ways: [
              { zh: '對我來說，聲調最難。', py: 'Duì wǒ lái shuō, shēngdiào zuì nán.', p: 'duilaishuo', alts: ['聲調對我來說最難'], reply: ['很多學生都這樣說。', 'Hěn duō xuéshēng dōu zhèyàng shuō.', 'Many students say so.'] }
            ],
            near: { '聲調最難': [0, 'Clear. 對我來說 makes it your own view.'], '聲調': [0, 'All she needs. 對我來說 makes it your own view.'], '對我聲調最難': [0, 'Understood. The full frame is 對我來說，聲調最難.'], '對我來說聲調': [0, 'Understood. The full frame is 對我來說，聲調最難.'], '對我來說聲調很最難': [0, 'Understood. 最 takes the place of 很.'], '聲調很最難': [0, 'Understood. 最 takes the place of 很.'], '我來說聲調最難': [0, 'Understood. The frame starts with 對.'] },
            slips: { '對聲調來說我最難': ['你最難？你一點都不難！', 'Nǐ zuì nán? Nǐ yìdiǎn dōu bù nán!', 'You’re the hardest? You’re not difficult at all!'], '我最難': ['你最難？你一點都不難！', 'Nǐ zuì nán? Nǐ yìdiǎn dōu bù nán!', 'You’re the hardest? You’re not difficult at all!'], '我對聲調來說最難': ['你最難？你一點都不難！', 'Nǐ zuì nán? Nǐ yìdiǎn dōu bù nán!', 'You’re the hardest? You’re not difficult at all!'] }
          },
          {
            say: ['別擔心，多練習就好了。', 'Bié dānxīn, duō liànxí jiù hǎo le.', 'Don’t worry, just practise more.'],
            goal: 'Agree: the more you practise, the more fluent you get.',
            tiles: '我/越練習/越流利/越緊張', pins: 'wǒ/yuè liànxí/yuè liúlì/yuè jǐnzhāng',
            ways: [
              { zh: '越練習越流利。', py: 'Yuè liànxí yuè liúlì.', p: 'yue-yue', alts: ['我越練習越流利'], reply: ['沒錯！下次見。', 'Méi cuò! Xià cì jiàn.', 'Exactly! See you next time.'] }
            ],
            near: { '越流利越練習': [0, 'Possible, but turned around: the more fluent, the more you practise.'], '我越流利越練習': [0, 'Possible, but turned around: the more fluent, the more you practise.'] },
            slips: { '越練習越緊張': ['越緊張？那先休息一下吧。', 'Yuè jǐnzhāng? Nà xiān xiūxí yíxià ba.', 'More nervous? Then take a break first.'], '我越練習越緊張': ['越緊張？那先休息一下吧。', 'Yuè jǐnzhāng? Nà xiān xiūxí yíxià ba.', 'More nervous? Then take a break first.'], '越緊張越流利': ['緊張會比較流利？真有趣！', 'Jǐnzhāng huì bǐjiào liúlì? Zhēn yǒuqù!', 'You’re more fluent when nervous? How interesting!'], '我越緊張越流利': ['緊張會比較流利？真有趣！', 'Jǐnzhāng huì bǐjiào liúlì? Zhēn yǒuqù!', 'You’re more fluent when nervous? How interesting!'] }
          }
        ]
      }
    ]
  },
  {
    id: 'market', name: 'NIGHT MARKET', district: 'PLACES', who: ['阿豪', 'Āháo', 'a friend from school', 'he'], voice: 'zh-TW-YunJheNeural +22Hz +6%',
    confused: [
      ['什麼？這裡太吵了！', 'Shénme? Zhèlǐ tài chǎo le!', 'What? It’s too loud here!'],
      ['等等，你說什麼？', 'Děngděng, nǐ shuō shénme?', 'Wait, what did you say?'],
      ['我聽不懂，再說一次！', 'Wǒ tīng bu dǒng, zài shuō yí cì!', 'I don’t get it, say it again!']
    ],
    talks: [
      {
        id: 'friday', title: 'FRIDAY NIGHT', about: 'You’re both hungry, and every stall smells good.',
        turns: [
          {
            say: ['夜市好熱鬧！你覺得這裡怎麼樣？', 'Yèshì hǎo rènào! Nǐ juéde zhèlǐ zěnmeyàng?', 'The night market is so lively! What do you think of it?'],
            goal: 'You like it: cheap and tasty at the same time.',
            tiles: '這裡/又便宜/又好吃/又貴', pins: 'zhèlǐ/yòu piányi/yòu hǎochī/yòu guì',
            ways: [
              { zh: '這裡又便宜又好吃。', py: 'Zhèlǐ yòu piányi yòu hǎochī.', p: 'you-you', alts: ['又便宜又好吃', '這裡又好吃又便宜', '又好吃又便宜'], reply: ['沒錯！我每個週末都來。', 'Méi cuò! Wǒ měi ge zhōumò dōu lái.', 'Exactly! I come every weekend.'] }
            ],
            near: {},
            slips: { '這裡又貴又好吃': ['貴？這裡最便宜了！', 'Guì? Zhèlǐ zuì piányi le!', 'Expensive? This is the cheapest place!'], '又貴又好吃': ['貴？這裡最便宜了！', 'Guì? Zhèlǐ zuì piányi le!', 'Expensive? This is the cheapest place!'], '這裡又好吃又貴': ['貴？這裡最便宜了！', 'Guì? Zhèlǐ zuì piányi le!', 'Expensive? This is the cheapest place!'], '又好吃又貴': ['貴？這裡最便宜了！', 'Guì? Zhèlǐ zuì piányi le!', 'Expensive? This is the cheapest place!'], '這裡又便宜又貴': ['又便宜又貴？到底是哪個？', 'Yòu piányi yòu guì? Dàodǐ shì nǎge?', 'Cheap and expensive? Which is it?'], '又便宜又貴': ['又便宜又貴？到底是哪個？', 'Yòu piányi yòu guì? Dàodǐ shì nǎge?', 'Cheap and expensive? Which is it?'], '這裡又貴又便宜': ['又便宜又貴？到底是哪個？', 'Yòu piányi yòu guì? Dàodǐ shì nǎge?', 'Cheap and expensive? Which is it?'], '又貴又便宜': ['又便宜又貴？到底是哪個？', 'Yòu piányi yòu guì? Dàodǐ shì nǎge?', 'Cheap and expensive? Which is it?'] }
          },
          {
            say: ['你的國家也有夜市嗎？', 'Nǐ de guójiā yě yǒu yèshì ma?', 'Are there night markets in your country too?'],
            goal: 'Yes, but they’re not as lively as here.',
            tiles: '有/可是/沒有/這裡/那麼/熱鬧/比', pins: 'yǒu/kěshì/méiyǒu/zhèlǐ/nàme/rènào/bǐ',
            ways: [
              { zh: '有，可是沒有這裡那麼熱鬧。', py: 'Yǒu, kěshì méiyǒu zhèlǐ nàme rènào.', p: 'meiyou-name', alts: ['可是沒有這裡那麼熱鬧', '沒有這裡那麼熱鬧'], reply: ['台灣的夜市最熱鬧了！', 'Táiwān de yèshì zuì rènào le!', 'Taiwan’s night markets are the liveliest!'] }
            ],
            near: { '有可是沒有這裡熱鬧': [0, 'Natural too. 那麼 is often left out when you talk.'], '可是沒有這裡熱鬧': [0, 'Natural too. 那麼 is often left out when you talk.'], '沒有這裡熱鬧': [0, 'Natural too. 那麼 is often left out when you talk.'], '有': [0, 'True, and short. A 沒有 B 那麼… compares them.'], '有可是沒有那麼熱鬧': [0, 'Clear: not that lively. 沒有這裡那麼熱鬧 says compared with what.'], '可是沒有那麼熱鬧': [0, 'Clear: not that lively. 沒有這裡那麼熱鬧 says compared with what.'], '沒有那麼熱鬧': [0, 'Clear: not that lively. 沒有這裡那麼熱鬧 says compared with what.'] },
            slips: { '有可是這裡沒有那麼熱鬧': ['這裡還不熱鬧？人這麼多！', 'Zhèlǐ hái bú rènào? Rén zhème duō!', 'This isn’t lively? With all these people!'], '可是這裡沒有那麼熱鬧': ['這裡還不熱鬧？人這麼多！', 'Zhèlǐ hái bú rènào? Rén zhème duō!', 'This isn’t lively? With all these people!'], '這裡沒有那麼熱鬧': ['這裡還不熱鬧？人這麼多！', 'Zhèlǐ hái bú rènào? Rén zhème duō!', 'This isn’t lively? With all these people!'], '有可是比這裡熱鬧': ['比這裡熱鬧？真的假的？', 'Bǐ zhèlǐ rènào? Zhēn de jiǎ de?', 'Livelier than here? Seriously?'], '有比這裡熱鬧': ['比這裡熱鬧？真的假的？', 'Bǐ zhèlǐ rènào? Zhēn de jiǎ de?', 'Livelier than here? Seriously?'], '比這裡熱鬧': ['比這裡熱鬧？真的假的？', 'Bǐ zhèlǐ rènào? Zhēn de jiǎ de?', 'Livelier than here? Seriously?'], '可是比這裡熱鬧': ['比這裡熱鬧？真的假的？', 'Bǐ zhèlǐ rènào? Zhēn de jiǎ de?', 'Livelier than here? Seriously?'], '沒有': ['沒有夜市？那晚上吃什麼？', 'Méiyǒu yèshì? Nà wǎnshàng chī shénme?', 'No night markets? What do you eat at night, then?'] }
          },
          {
            say: ['那是臭豆腐。你喜歡嗎？', 'Nà shì chòudòufu. Nǐ xǐhuan ma?', 'That’s stinky tofu. Do you like it?'],
            goal: 'At first you didn’t like it. Later you did.',
            tiles: '我/本來/不喜歡/後來/喜歡/了', pins: 'wǒ/běnlái/bù xǐhuan/hòulái/xǐhuan/le',
            ways: [
              { zh: '我本來不喜歡，後來喜歡了。', py: 'Wǒ běnlái bù xǐhuan, hòulái xǐhuan le.', p: 'houlai', alts: ['本來不喜歡後來喜歡了', '我本來不喜歡後來喜歡', '本來不喜歡後來喜歡', '本來我不喜歡後來喜歡了', '本來不喜歡後來我喜歡了', '本來我不喜歡後來喜歡', '本來不喜歡後來我喜歡'], reply: ['太好了，我們買一份吧！', 'Tài hǎo le, wǒmen mǎi yí fèn ba!', 'Great, let’s buy one!'] }
            ],
            near: { '喜歡': [0, 'All he needs. 本來…後來… tells how it changed.'], '我喜歡': [0, 'All he needs. 本來…後來… tells how it changed.'], '後來喜歡了': [0, 'Clear: now you do. 本來不喜歡 tells how it was before.'], '我後來喜歡了': [0, 'Clear: now you do. 本來不喜歡 tells how it was before.'], '後來我喜歡了': [0, 'Clear: now you do. 本來不喜歡 tells how it was before.'], '我喜歡了': [0, 'Clear: now you do. 本來不喜歡 tells how it was before.'], '喜歡了': [0, 'Clear: now you do. 本來不喜歡 tells how it was before.'], '我不喜歡後來喜歡了': [0, 'Clear. 本來 marks how it was at first.'], '不喜歡後來喜歡了': [0, 'Clear. 本來 marks how it was at first.'], '我不喜歡後來喜歡': [0, 'Clear. 本來 marks how it was at first.'], '不喜歡後來喜歡': [0, 'Clear. 本來 marks how it was at first.'], '不喜歡後來我喜歡了': [0, 'Clear. 本來 marks how it was at first.'] },
            slips: { '我本來喜歡後來不喜歡了': ['不喜歡？那我自己吃囉！', 'Bù xǐhuan? Nà wǒ zìjǐ chī luo!', 'You don’t? Then I’ll eat it all myself!'], '本來喜歡後來不喜歡了': ['不喜歡？那我自己吃囉！', 'Bù xǐhuan? Nà wǒ zìjǐ chī luo!', 'You don’t? Then I’ll eat it all myself!'], '我本來喜歡後來不喜歡': ['不喜歡？那我自己吃囉！', 'Bù xǐhuan? Nà wǒ zìjǐ chī luo!', 'You don’t? Then I’ll eat it all myself!'], '本來喜歡後來不喜歡': ['不喜歡？那我自己吃囉！', 'Bù xǐhuan? Nà wǒ zìjǐ chī luo!', 'You don’t? Then I’ll eat it all myself!'], '我不喜歡': ['不喜歡？那我自己吃囉！', 'Bù xǐhuan? Nà wǒ zìjǐ chī luo!', 'You don’t? Then I’ll eat it all myself!'], '不喜歡': ['不喜歡？那我自己吃囉！', 'Bù xǐhuan? Nà wǒ zìjǐ chī luo!', 'You don’t? Then I’ll eat it all myself!'], '我不喜歡了': ['不喜歡？那我自己吃囉！', 'Bù xǐhuan? Nà wǒ zìjǐ chī luo!', 'You don’t? Then I’ll eat it all myself!'], '不喜歡了': ['不喜歡？那我自己吃囉！', 'Bù xǐhuan? Nà wǒ zìjǐ chī luo!', 'You don’t? Then I’ll eat it all myself!'], '後來不喜歡了': ['不喜歡？那我自己吃囉！', 'Bù xǐhuan? Nà wǒ zìjǐ chī luo!', 'You don’t? Then I’ll eat it all myself!'], '我後來不喜歡了': ['不喜歡？那我自己吃囉！', 'Bù xǐhuan? Nà wǒ zìjǐ chī luo!', 'You don’t? Then I’ll eat it all myself!'], '後來我不喜歡了': ['不喜歡？那我自己吃囉！', 'Bù xǐhuan? Nà wǒ zìjǐ chī luo!', 'You don’t? Then I’ll eat it all myself!'], '本來我喜歡後來不喜歡了': ['不喜歡？那我自己吃囉！', 'Bù xǐhuan? Nà wǒ zìjǐ chī luo!', 'You don’t? Then I’ll eat it all myself!'], '本來喜歡後來我不喜歡了': ['不喜歡？那我自己吃囉！', 'Bù xǐhuan? Nà wǒ zìjǐ chī luo!', 'You don’t? Then I’ll eat it all myself!'], '我本來不喜歡': ['本來？那現在呢？', 'Běnlái? Nà xiànzài ne?', 'At first? And now?'], '本來不喜歡': ['本來？那現在呢？', 'Běnlái? Nà xiànzài ne?', 'At first? And now?'], '本來我不喜歡': ['本來？那現在呢？', 'Běnlái? Nà xiànzài ne?', 'At first? And now?'] }
          },
          {
            say: ['哇，你吃完了！真的那麼好吃嗎？', 'Wā, nǐ chīwán le! Zhēnde nàme hǎochī ma?', 'Wow, you’ve finished! Is it really that good?'],
            goal: 'Praise the stall owner: he makes it really tasty.',
            tiles: '老闆/做/得/很/好吃/的', pins: 'lǎobǎn/zuò/de/hěn/hǎochī/de',
            ways: [
              { zh: '老闆做得很好吃。', py: 'Lǎobǎn zuò de hěn hǎochī.', p: 'de', alts: ['做得很好吃'], reply: ['老闆聽到一定很開心！', 'Lǎobǎn tīngdào yídìng hěn kāixīn!', 'The owner will be so happy to hear that!'] }
            ],
            near: { '老闆做的很好吃': [0, 'It sounds the same. After a verb, write 得: 做得很好吃.'], '做的很好吃': [0, 'It sounds the same. After a verb, write 得: 做得很好吃.'], '很好吃': [0, 'All he needs. 做得… says how well it’s made.'], '好吃': [0, 'All he needs. 做得… says how well it’s made.'], '老闆做得好吃': [0, 'Clear, but it needs 很: 做得很好吃.'], '做得好吃': [0, 'Clear, but it needs 很: 做得很好吃.'], '老闆做的好吃': [0, 'Clear, but it needs 很: 做得很好吃.'], '做的好吃': [0, 'Clear, but it needs 很: 做得很好吃.'] },
            slips: { '老闆很好吃': ['老闆很好吃？你不可以吃老闆！', 'Lǎobǎn hěn hǎochī? Nǐ bù kěyǐ chī lǎobǎn!', 'The owner is tasty? You can’t eat the owner!'], '老闆好吃': ['老闆很好吃？你不可以吃老闆！', 'Lǎobǎn hěn hǎochī? Nǐ bù kěyǐ chī lǎobǎn!', 'The owner is tasty? You can’t eat the owner!'] }
          }
        ]
      }
    ]
  },
  {
    id: 'office', name: 'OFFICE', district: 'WORK', who: ['林組長', 'Lín zǔzhǎng', 'your team leader', 'he'], voice: 'zh-TW-YunJheNeural -16Hz -4%',
    confused: [
      ['抱歉，你的意思是？', 'Bàoqiàn, nǐ de yìsi shì?', 'Sorry, what do you mean?'],
      ['嗯，我不太懂。', 'Ń, wǒ bú tài dǒng.', 'Hm, I don’t quite follow.'],
      ['可以換一個說法嗎？', 'Kěyǐ huàn yí ge shuōfǎ ma?', 'Can you put it another way?']
    ],
    talks: [
      {
        id: 'project', title: 'A BUSY MORNING', about: 'You’re an intern. A client wants to see your project tomorrow.',
        turns: [
          {
            say: ['早安！你在忙什麼？', 'Zǎo’ān! Nǐ zài máng shénme?', 'Good morning! What are you busy with?'],
            goal: 'You’re writing code right now.',
            tiles: '我/正在/寫/程式/過', pins: 'wǒ/zhèngzài/xiě/chéngshì/guo',
            ways: [
              { zh: '我正在寫程式。', py: 'Wǒ zhèngzài xiě chéngshì.', p: 'zai', alts: ['正在寫程式'], reply: ['辛苦了！', 'Xīnkǔ le!', 'Thanks for your hard work!'] }
            ],
            near: { '寫程式': [0, 'He gets it. 正在 says you’re in the middle of it.'], '我寫程式': [0, 'He gets it. 正在 says you’re in the middle of it.'], '我正在寫': [0, 'Writing what? 程式 says it.'], '正在寫': [0, 'Writing what? 程式 says it.'] },
            slips: { '我寫過程式': ['寫過？我是問你現在在做什麼。', 'Xiěguo? Wǒ shì wèn nǐ xiànzài zài zuò shénme.', 'You have before? I’m asking what you’re doing now.'], '寫過程式': ['寫過？我是問你現在在做什麼。', 'Xiěguo? Wǒ shì wèn nǐ xiànzài zài zuò shénme.', 'You have before? I’m asking what you’re doing now.'] }
          },
          {
            say: ['這個專案，你負責什麼？', 'Zhège zhuān’àn, nǐ fùzé shénme?', 'What are you in charge of in this project?'],
            goal: 'You’re in charge of the back end, not the design.',
            tiles: '我/負責/後端/設計/不', pins: 'wǒ/fùzé/hòuduān/shèjì/bù',
            ways: [
              { zh: '我負責後端。', py: 'Wǒ fùzé hòuduān.', p: 'fuze', alts: ['負責後端', '後端我負責'], reply: ['很好，後端很重要。', 'Hěn hǎo, hòuduān hěn zhòngyào.', 'Good, the back end is important.'] }
            ],
            near: { '後端': [0, 'All he needs. 我負責 makes a full sentence.'], '我不負責設計': [0, 'He guesses the rest: the back end. 我負責後端 says it directly.'], '不負責設計': [0, 'He guesses the rest: the back end. 我負責後端 says it directly.'] },
            slips: { '我負責設計': ['設計？設計是小美負責的吧？', 'Shèjì? Shèjì shì Xiǎoměi fùzé de ba?', 'Design? Isn’t Xiaomei in charge of that?'], '負責設計': ['設計？設計是小美負責的吧？', 'Shèjì? Shèjì shì Xiǎoměi fùzé de ba?', 'Design? Isn’t Xiaomei in charge of that?'], '設計我負責': ['設計？設計是小美負責的吧？', 'Shèjì? Shèjì shì Xiǎoměi fùzé de ba?', 'Design? Isn’t Xiaomei in charge of that?'], '設計': ['設計？設計是小美負責的吧？', 'Shèjì? Shèjì shì Xiǎoměi fùzé de ba?', 'Design? Isn’t Xiaomei in charge of that?'], '我不負責後端': ['不是你？那是誰負責的？', 'Bú shì nǐ? Nà shì shéi fùzé de?', 'Not you? Then who is?'], '不負責後端': ['不是你？那是誰負責的？', 'Bú shì nǐ? Nà shì shéi fùzé de?', 'Not you? Then who is?'], '後端我不負責': ['不是你？那是誰負責的？', 'Bú shì nǐ? Nà shì shéi fùzé de?', 'Not you? Then who is?'] }
          },
          {
            say: ['客戶明天就要看，做得完嗎？', 'Kèhù míngtiān jiù yào kàn, zuò de wán ma?', 'The client wants to see it tomorrow. Can you finish?'],
            goal: 'As long as you work overtime, you can finish.',
            tiles: '我/只要/加班/就/做得完/做不完', pins: 'wǒ/zhǐyào/jiābān/jiù/zuò de wán/zuò bu wán',
            ways: [
              { zh: '只要加班，就做得完。', py: 'Zhǐyào jiābān, jiù zuò de wán.', p: 'zhiyao', alts: ['我只要加班就做得完', '只要我加班就做得完', '只要加班我就做得完'], reply: ['太好了！可是不要太晚回家。', 'Tài hǎo le! Kěshì búyào tài wǎn huí jiā.', 'Great! But don’t go home too late.'] }
            ],
            near: { '做得完': [0, 'All he needs. 只要…就… adds what it takes.'], '我做得完': [0, 'All he needs. 只要…就… adds what it takes.'], '加班就做得完': [0, 'Natural when you talk. The full pair is 只要…就….'], '我加班就做得完': [0, 'Natural when you talk. The full pair is 只要…就….'], '加班我就做得完': [0, 'Natural when you talk. The full pair is 只要…就….'], '加班做得完': [0, 'Natural when you talk. The full pair is 只要…就….'], '我加班做得完': [0, 'Natural when you talk. The full pair is 只要…就….'], '只要加班做得完': [0, 'Clear. 只要 likes a 就 in the second half.'], '我只要加班做得完': [0, 'Clear. 只要 likes a 就 in the second half.'], '只要我加班做得完': [0, 'Clear. 只要 likes a 就 in the second half.'], '只要加班我做得完': [0, 'Clear. 只要 likes a 就 in the second half.'] },
            slips: { '只要加班就做不完': ['加班就做不完？那不要加班！', 'Jiābān jiù zuò bu wán? Nà búyào jiābān!', 'If you work overtime you can’t finish? Then don’t!'], '我只要加班就做不完': ['加班就做不完？那不要加班！', 'Jiābān jiù zuò bu wán? Nà búyào jiābān!', 'If you work overtime you can’t finish? Then don’t!'], '只要我加班就做不完': ['加班就做不完？那不要加班！', 'Jiābān jiù zuò bu wán? Nà búyào jiābān!', 'If you work overtime you can’t finish? Then don’t!'], '加班就做不完': ['加班就做不完？那不要加班！', 'Jiābān jiù zuò bu wán? Nà búyào jiābān!', 'If you work overtime you can’t finish? Then don’t!'], '我加班就做不完': ['加班就做不完？那不要加班！', 'Jiābān jiù zuò bu wán? Nà búyào jiābān!', 'If you work overtime you can’t finish? Then don’t!'], '做不完': ['做不完？那我們怎麼辦？', 'Zuò bu wán? Nà wǒmen zěnme bàn?', 'You can’t? Then what do we do?'], '我做不完': ['做不完？那我們怎麼辦？', 'Zuò bu wán? Nà wǒmen zěnme bàn?', 'You can’t? Then what do we do?'] }
          },
          {
            say: ['謝謝你！你為什麼這麼努力？', 'Xièxie nǐ! Nǐ wèishénme zhème nǔlì?', 'Thank you! Why do you work so hard?'],
            goal: 'To find a job, you want to learn a bit more.',
            tiles: '為了/找工作/我/想/多學一點/因為', pins: 'wèile/zhǎo gōngzuò/wǒ/xiǎng/duō xué yìdiǎn/yīnwèi',
            ways: [
              { zh: '為了找工作，我想多學一點。', py: 'Wèile zhǎo gōngzuò, wǒ xiǎng duō xué yìdiǎn.', p: 'weile', alts: ['我為了找工作想多學一點', '為了找工作想多學一點'], reply: ['你以後一定會成功！', 'Nǐ yǐhòu yídìng huì chénggōng!', 'You’ll definitely succeed one day!'] }
            ],
            near: { '為了找工作我多學一點': [0, 'Clear. 想 says it’s what you want to do.'], '我為了找工作多學一點': [0, 'Clear. 想 says it’s what you want to do.'], '為了找工作多學一點': [0, 'Clear. 想 says it’s what you want to do.'], '為了找工作': [0, 'All he needs. Add what you do for it: 我想多學一點.'], '我為了找工作': [0, 'All he needs. Add what you do for it: 我想多學一點.'], '我想多學一點': [0, 'A good reason. 為了 names the goal behind it.'], '想多學一點': [0, 'A good reason. 為了 names the goal behind it.'], '因為我想多學一點': [0, 'A good reason. 為了 names the goal behind it.'], '因為想多學一點': [0, 'A good reason. 為了 names the goal behind it.'], '因為我想找工作': [0, 'Clear. 因為 gives a reason, 為了 names a goal.'], '因為想找工作': [0, 'Clear. 因為 gives a reason, 為了 names a goal.'], '我想找工作': [0, 'Clear. 因為 gives a reason, 為了 names a goal.'], '想找工作': [0, 'Clear. 因為 gives a reason, 為了 names a goal.'], '我想多學一點為了找工作': [0, 'Understood. In Chinese the goal usually comes first.'], '想多學一點為了找工作': [0, 'Understood. In Chinese the goal usually comes first.'] },
            slips: { '為了多學一點我想找工作': ['找工作？你要離開我們嗎？', 'Zhǎo gōngzuò? Nǐ yào líkāi wǒmen ma?', 'Find a job? Are you leaving us?'], '我為了多學一點想找工作': ['找工作？你要離開我們嗎？', 'Zhǎo gōngzuò? Nǐ yào líkāi wǒmen ma?', 'Find a job? Are you leaving us?'], '為了多學一點想找工作': ['找工作？你要離開我們嗎？', 'Zhǎo gōngzuò? Nǐ yào líkāi wǒmen ma?', 'Find a job? Are you leaving us?'] }
          }
        ]
      }
    ]
  },
  {
    id: 'gym', name: 'GYM', district: 'BODY & FEELINGS', who: ['王教練', 'Wáng jiàoliàn', 'your coach', 'he'], voice: 'zh-TW-YunJheNeural -22Hz +14%',
    confused: [
      ['蛤？什麼？', 'Há? Shénme?', 'Huh? What?'],
      ['音樂太大聲了，你說什麼？', 'Yīnyuè tài dà shēng le, nǐ shuō shénme?', 'The music’s too loud. What did you say?'],
      ['先呼吸，再說一次！', 'Xiān hūxī, zài shuō yí cì!', 'Breathe first, then say it again!']
    ],
    talks: [
      {
        id: 'back', title: 'BACK AT THE GYM', about: 'You haven’t been here for two weeks, and your coach noticed.',
        turns: [
          {
            say: ['好久不見！你上個星期怎麼沒來？', 'Hǎo jiǔ bú jiàn! Nǐ shàng ge xīngqí zěnme méi lái?', 'Long time no see! Why didn’t you come last week?'],
            goal: 'You were going to come, but you got sick.',
            tiles: '我/本來/想來/可是/生病/了/後來', pins: 'wǒ/běnlái/xiǎng lái/kěshì/shēngbìng/le/hòulái',
            ways: [
              { zh: '我本來想來，可是生病了。', py: 'Wǒ běnlái xiǎng lái, kěshì shēngbìng le.', p: 'benlai', alts: ['本來想來可是生病了', '本來我想來可是生病了', '本來想來可是我生病了', '我本來想來可是後來生病了', '本來想來可是後來生病了', '我本來想來後來生病了', '本來想來後來生病了', '本來我想來可是後來生病了', '本來想來可是我後來生病了', '本來想來可是後來我生病了', '本來我想來後來生病了', '本來想來後來我生病了'], reply: ['原來是這樣。今天慢慢來。', 'Yuánlái shì zhèyàng. Jīntiān mànmàn lái.', 'So that’s why. Take it slowly today.'] }
            ],
            near: { '我生病了': [0, 'A good reason. 本來想來 says you had planned to come.'], '生病了': [0, 'A good reason. 本來想來 says you had planned to come.'], '可是我生病了': [0, 'A good reason. 本來想來 says you had planned to come.'], '可是生病了': [0, 'A good reason. 本來想來 says you had planned to come.'], '後來生病了': [0, 'A good reason. 本來想來 says you had planned to come.'], '我後來生病了': [0, 'A good reason. 本來想來 says you had planned to come.'], '後來我生病了': [0, 'A good reason. 本來想來 says you had planned to come.'], '我想來可是生病了': [0, 'Clear. 本來 says that was the plan before.'], '想來可是生病了': [0, 'Clear. 本來 says that was the plan before.'], '想來可是我生病了': [0, 'Clear. 本來 says that was the plan before.'] },
            slips: { '我本來想來': ['想來？那怎麼沒來？', 'Xiǎng lái? Nà zěnme méi lái?', 'You wanted to? So why didn’t you?'], '本來想來': ['想來？那怎麼沒來？', 'Xiǎng lái? Nà zěnme méi lái?', 'You wanted to? So why didn’t you?'], '我想來': ['想來？那怎麼沒來？', 'Xiǎng lái? Nà zěnme méi lái?', 'You wanted to? So why didn’t you?'], '想來': ['想來？那怎麼沒來？', 'Xiǎng lái? Nà zěnme méi lái?', 'You wanted to? So why didn’t you?'], '本來我想來': ['想來？那怎麼沒來？', 'Xiǎng lái? Nà zěnme méi lái?', 'You wanted to? So why didn’t you?'], '我本來生病可是想來了': ['生病了還想來？不行喔！', 'Shēngbìng le hái xiǎng lái? Bùxíng o!', 'You wanted to come while sick? No way!'], '本來生病可是想來了': ['生病了還想來？不行喔！', 'Shēngbìng le hái xiǎng lái? Bùxíng o!', 'You wanted to come while sick? No way!'] }
          },
          {
            say: ['你今天吃東西了嗎？', 'Nǐ jīntiān chī dōngxi le ma?', 'Have you eaten anything today?'],
            goal: 'No. You haven’t even drunk water!',
            tiles: '我/連/水/都/沒喝/喝了', pins: 'wǒ/lián/shuǐ/dōu/méi hē/hē le',
            ways: [
              { zh: '我連水都沒喝。', py: 'Wǒ lián shuǐ dōu méi hē.', p: 'lian', alts: ['連水都沒喝', '連水我都沒喝'], reply: ['那不行！先喝一點水。', 'Nà bùxíng! Xiān hē yìdiǎn shuǐ.', 'That’s no good! Drink some water first.'] }
            ],
            near: { '我水都沒喝': [0, 'Natural when you talk. 連 makes “even” clearer.'], '水都沒喝': [0, 'Natural when you talk. 連 makes “even” clearer.'], '我沒喝水': [0, 'Clear. 連…都 adds “not even”.'], '沒喝水': [0, 'Clear. 連…都 adds “not even”.'], '水我沒喝': [0, 'Clear. 連…都 adds “not even”.'], '我都沒喝水': [0, 'Natural. 連水都 puts the “even” on the water.'], '都沒喝水': [0, 'Natural. 連水都 puts the “even” on the water.'], '我連水沒喝': [0, 'Understood. 連 needs 都 after it: 連水都沒喝.'], '連水沒喝': [0, 'Understood. 連 needs 都 after it: 連水都沒喝.'] },
            slips: { '連我都沒喝水': ['連你都沒喝？那誰喝了？', 'Lián nǐ dōu méi hē? Nà shéi hē le?', 'Not even you? Then who did?'], '連我都沒喝': ['連你都沒喝？那誰喝了？', 'Lián nǐ dōu méi hē? Nà shéi hē le?', 'Not even you? Then who did?'], '我水都喝了': ['喝了水？那有吃東西嗎？', 'Hē le shuǐ? Nà yǒu chī dōngxi ma?', 'You drank water? But did you eat?'], '水都喝了': ['喝了水？那有吃東西嗎？', 'Hē le shuǐ? Nà yǒu chī dōngxi ma?', 'You drank water? But did you eat?'], '我連水都喝了': ['喝了水？那有吃東西嗎？', 'Hē le shuǐ? Nà yǒu chī dōngxi ma?', 'You drank water? But did you eat?'], '連水都喝了': ['喝了水？那有吃東西嗎？', 'Hē le shuǐ? Nà yǒu chī dōngxi ma?', 'You drank water? But did you eat?'], '我喝了水': ['喝了水？那有吃東西嗎？', 'Hē le shuǐ? Nà yǒu chī dōngxi ma?', 'You drank water? But did you eat?'], '喝了水': ['喝了水？那有吃東西嗎？', 'Hē le shuǐ? Nà yǒu chī dōngxi ma?', 'You drank water? But did you eat?'] }
          },
          {
            say: ['你對什麼運動有興趣？', 'Nǐ duì shénme yùndòng yǒu xìngqù?', 'What sport are you interested in?'],
            goal: 'Tell him: swimming, or basketball.',
            tiles: '我/對/游泳/籃球/很/有興趣/喜歡', pins: 'wǒ/duì/yóuyǒng/lánqiú/hěn/yǒu xìngqù/xǐhuan',
            ways: [
              { zh: '我對游泳有興趣。', py: 'Wǒ duì yóuyǒng yǒu xìngqù.', p: 'xingqu', alts: ['我對游泳很有興趣', '對游泳有興趣', '對游泳很有興趣', '對游泳我很有興趣', '對游泳我有興趣'], reply: ['好，夏天游泳最舒服了！', 'Hǎo, xiàtiān yóuyǒng zuì shūfú le!', 'Good, nothing beats swimming in summer!'] },
              { zh: '我對籃球有興趣。', py: 'Wǒ duì lánqiú yǒu xìngqù.', p: 'xingqu', alts: ['我對籃球很有興趣', '對籃球有興趣', '對籃球很有興趣', '對籃球我很有興趣', '對籃球我有興趣'], reply: ['太好了，我們缺一個人！', 'Tài hǎo le, wǒmen quē yí ge rén!', 'Great, we’re one player short!'] }
            ],
            near: { '我喜歡游泳': [0, 'Clear. 對…有興趣 is “interested in”.'], '我很喜歡游泳': [0, 'Clear. 對…有興趣 is “interested in”.'], '喜歡游泳': [0, 'Clear. 對…有興趣 is “interested in”.'], '很喜歡游泳': [0, 'Clear. 對…有興趣 is “interested in”.'], '我喜歡籃球': [1, 'Clear. 對…有興趣 is “interested in”.'], '我很喜歡籃球': [1, 'Clear. 對…有興趣 is “interested in”.'], '喜歡籃球': [1, 'Clear. 對…有興趣 is “interested in”.'], '很喜歡籃球': [1, 'Clear. 對…有興趣 is “interested in”.'], '游泳': [0, 'A natural short answer.'], '籃球': [1, 'A natural short answer.'], '我有興趣游泳': [0, 'Understood. The thing comes first, after 對: 對游泳有興趣.'], '我很有興趣游泳': [0, 'Understood. The thing comes first, after 對: 對游泳有興趣.'], '我有興趣籃球': [1, 'Understood. The thing comes first, after 對: 對籃球有興趣.'], '我很有興趣籃球': [1, 'Understood. The thing comes first, after 對: 對籃球有興趣.'] },
            slips: { '游泳對我有興趣': ['是你對它有興趣吧！', 'Shì nǐ duì tā yǒu xìngqù ba!', 'You mean you’re interested in it!'], '游泳對我很有興趣': ['是你對它有興趣吧！', 'Shì nǐ duì tā yǒu xìngqù ba!', 'You mean you’re interested in it!'], '籃球對我有興趣': ['是你對它有興趣吧！', 'Shì nǐ duì tā yǒu xìngqù ba!', 'You mean you’re interested in it!'], '籃球對我很有興趣': ['是你對它有興趣吧！', 'Shì nǐ duì tā yǒu xìngqù ba!', 'You mean you’re interested in it!'] }
          },
          {
            say: ['今天練得很好！等一下要做什麼？', 'Jīntiān liàn de hěn hǎo! Děng yíxià yào zuò shénme?', 'Good training today! What are you doing next?'],
            goal: 'After exercising, you want to eat cake.',
            tiles: '運動/以後/以前/我/想/吃蛋糕', pins: 'yùndòng/yǐhòu/yǐqián/wǒ/xiǎng/chī dàngāo',
            ways: [
              { zh: '運動以後，我想吃蛋糕。', py: 'Yùndòng yǐhòu, wǒ xiǎng chī dàngāo.', p: 'yihou', alts: ['我運動以後想吃蛋糕', '運動以後想吃蛋糕'], reply: ['哈哈，那你要多跑十分鐘！', 'Hāhā, nà nǐ yào duō pǎo shí fēnzhōng!', 'Haha, then run ten more minutes!'] }
            ],
            near: { '我想吃蛋糕': [0, 'All he needs. …以後 says after what.'], '想吃蛋糕': [0, 'All he needs. …以後 says after what.'], '吃蛋糕': [0, 'All he needs. …以後 says after what.'], '我想運動以後吃蛋糕': [0, 'Natural too.'], '運動以後吃蛋糕': [0, 'Natural too.'], '我運動以後吃蛋糕': [0, 'Natural too.'], '運動以後我吃蛋糕': [0, 'Natural too.'], '以後我想吃蛋糕': [0, 'Careful: 以後 on its own means “in the future”. 運動以後 is “after exercising”.'], '我以後想吃蛋糕': [0, 'Careful: 以後 on its own means “in the future”. 運動以後 is “after exercising”.'], '以後想吃蛋糕': [0, 'Careful: 以後 on its own means “in the future”. 運動以後 is “after exercising”.'], '我想吃蛋糕運動以後': [0, 'Understood. In Chinese the time comes first: 運動以後，我想….'] },
            slips: { '運動以前我想吃蛋糕': ['以前？你已經運動完了！', 'Yǐqián? Nǐ yǐjīng yùndòng wán le!', 'Before? You’ve already finished exercising!'], '我運動以前想吃蛋糕': ['以前？你已經運動完了！', 'Yǐqián? Nǐ yǐjīng yùndòng wán le!', 'Before? You’ve already finished exercising!'], '運動以前想吃蛋糕': ['以前？你已經運動完了！', 'Yǐqián? Nǐ yǐjīng yùndòng wán le!', 'Before? You’ve already finished exercising!'], '運動以前吃蛋糕': ['以前？你已經運動完了！', 'Yǐqián? Nǐ yǐjīng yùndòng wán le!', 'Before? You’ve already finished exercising!'], '我運動以前吃蛋糕': ['以前？你已經運動完了！', 'Yǐqián? Nǐ yǐjīng yùndòng wán le!', 'Before? You’ve already finished exercising!'], '吃蛋糕以後我想運動': ['還要運動？你不累嗎？', 'Hái yào yùndòng? Nǐ bú lèi ma?', 'More exercise? Aren’t you tired?'], '我吃蛋糕以後想運動': ['還要運動？你不累嗎？', 'Hái yào yùndòng? Nǐ bú lèi ma?', 'More exercise? Aren’t you tired?'], '吃蛋糕以後想運動': ['還要運動？你不累嗎？', 'Hái yào yùndòng? Nǐ bú lèi ma?', 'More exercise? Aren’t you tired?'] }
          }
        ]
      }
    ]
  },
  {
    id: 'seaside', name: 'SEASIDE', district: 'WEATHER & SIZE', who: ['小美', 'Xiǎoměi', 'a friend from work', 'she'], voice: 'zh-TW-HsiaoYuNeural +14Hz +4%',
    confused: [
      ['風太大了，我聽不到！', 'Fēng tài dà le, wǒ tīng bu dào!', 'It’s too windy, I can’t hear you!'],
      ['咦？你說什麼？', 'Yí? Nǐ shuō shénme?', 'Huh? What did you say?'],
      ['再說一次好不好？', 'Zài shuō yí cì hǎo bu hǎo?', 'Say it again, will you?']
    ],
    talks: [
      {
        id: 'dayout', title: 'A DAY OUT', about: 'It’s Sunday, and you’ve taken the bus to the sea together.',
        turns: [
          {
            say: ['海邊好漂亮！你以前來過嗎？', 'Hǎibiān hǎo piàoliang! Nǐ yǐqián láiguo ma?', 'The seaside is so beautiful! Have you been here before?'],
            goal: 'When you were little, you came here often.',
            tiles: '我/小/的時候/常常/來/沒', pins: 'wǒ/xiǎo/de shíhou/chángcháng/lái/méi',
            ways: [
              { zh: '我小的時候常常來。', py: 'Wǒ xiǎo de shíhou chángcháng lái.', p: 'deshihou', alts: ['小的時候我常常來', '小的時候常常來'], reply: ['真好！我是第一次來。', 'Zhēn hǎo! Wǒ shì dì yī cì lái.', 'How nice! It’s my first time.'] }
            ],
            near: { '我常常來': [0, 'She thinks you still do. 小的時候 says when that was.'], '常常來': [0, 'She thinks you still do. 小的時候 says when that was.'], '我常常小的時候來': [0, 'Understood. 常常 goes right before the verb: 常常來.'], '常常小的時候來': [0, 'Understood. 常常 goes right before the verb: 常常來.'], '小的時候': [0, 'She gets it: back then. Add 常常來.'], '我小的時候': [0, 'She gets it: back then. Add 常常來.'] },
            slips: { '沒來': ['沒來過？可是你認識路！', 'Méi láiguo? Kěshì nǐ rènshi lù!', 'Never? But you know the way!'], '我沒來': ['沒來過？可是你認識路！', 'Méi láiguo? Kěshì nǐ rènshi lù!', 'Never? But you know the way!'], '我小的時候沒來': ['沒來過？可是你認識路！', 'Méi láiguo? Kěshì nǐ rènshi lù!', 'Never? But you know the way!'], '小的時候沒來': ['沒來過？可是你認識路！', 'Méi láiguo? Kěshì nǐ rènshi lù!', 'Never? But you know the way!'], '小的時候我沒來': ['沒來過？可是你認識路！', 'Méi láiguo? Kěshì nǐ rènshi lù!', 'Never? But you know the way!'] }
          },
          {
            say: ['你看，天空好黑！', 'Nǐ kàn, tiānkōng hǎo hēi!', 'Look, the sky is so dark!'],
            goal: 'It looks like it’s going to rain.',
            tiles: '好像/要/不會/下雨/了', pins: 'hǎoxiàng/yào/bú huì/xiàyǔ/le',
            ways: [
              { zh: '好像要下雨了。', py: 'Hǎoxiàng yào xiàyǔ le.', p: 'haoxiang', alts: ['好像要下雨'], reply: ['真的！我們快走吧！', 'Zhēnde! Wǒmen kuài zǒu ba!', 'You’re right! Let’s hurry!'] }
            ],
            near: { '要下雨了': [0, 'That sounds sure. 好像 says it looks like it.'], '要下雨': [0, 'That sounds sure. 好像 says it looks like it.'], '好像下雨': [0, 'She gets it. 要 says it hasn’t started yet.'], '好像下雨了': [0, 'Careful: 下雨了 says it’s raining already. 要下雨了 is “about to”.'], '下雨了': [0, 'Careful: 下雨了 says it’s raining already. 要下雨了 is “about to”.'] },
            slips: { '好像不會下雨': ['不會嗎？你看那片雲！', 'Bú huì ma? Nǐ kàn nà piàn yún!', 'It won’t? Look at that cloud!'], '不會下雨': ['不會嗎？你看那片雲！', 'Bú huì ma? Nǐ kàn nà piàn yún!', 'It won’t? Look at that cloud!'], '好像不會下雨了': ['不會嗎？你看那片雲！', 'Bú huì ma? Nǐ kàn nà piàn yún!', 'It won’t? Look at that cloud!'], '不會下雨了': ['不會嗎？你看那片雲！', 'Bú huì ma? Nǐ kàn nà piàn yún!', 'It won’t? Look at that cloud!'], '好像不會': ['不會嗎？你看那片雲！', 'Bú huì ma? Nǐ kàn nà piàn yún!', 'It won’t? Look at that cloud!'] }
          },
          {
            say: ['啊，下大雨了！你的雨傘呢？', 'Ā, xià dà yǔ le! Nǐ de yǔsǎn ne?', 'Ah, it’s pouring! Where’s your umbrella?'],
            goal: 'Your umbrella was taken by your little brother.',
            tiles: '我的/雨傘/被/弟弟/拿走/了/把', pins: 'wǒ de/yǔsǎn/bèi/dìdi/názǒu/le/bǎ',
            ways: [
              { zh: '我的雨傘被弟弟拿走了。', py: 'Wǒ de yǔsǎn bèi dìdi názǒu le.', p: 'bei', alts: ['雨傘被弟弟拿走了', '我的雨傘被拿走了', '雨傘被拿走了', '雨傘被我的弟弟拿走了', '被弟弟拿走了'], reply: ['那我們一起用我的吧！', 'Nà wǒmen yìqǐ yòng wǒ de ba!', 'Then let’s share mine!'] }
            ],
            near: { '弟弟把我的雨傘拿走了': [0, 'Right too. 把 puts your brother first; 被 puts the umbrella first.'], '弟弟把雨傘拿走了': [0, 'Right too. 把 puts your brother first; 被 puts the umbrella first.'], '我的弟弟把雨傘拿走了': [0, 'Right too. 把 puts your brother first; 被 puts the umbrella first.'], '弟弟拿走了': [0, 'Clear. 被 starts from the umbrella, which she asked about.'], '弟弟拿走我的雨傘了': [0, 'Clear. 被 starts from the umbrella, which she asked about.'], '弟弟拿走了我的雨傘': [0, 'Clear. 被 starts from the umbrella, which she asked about.'], '弟弟拿走雨傘了': [0, 'Clear. 被 starts from the umbrella, which she asked about.'], '弟弟拿走了雨傘': [0, 'Clear. 被 starts from the umbrella, which she asked about.'], '我的弟弟拿走了': [0, 'Clear. 被 starts from the umbrella, which she asked about.'], '我的雨傘弟弟拿走了': [0, 'Natural when you talk. 被 shows who did it.'], '雨傘弟弟拿走了': [0, 'Natural when you talk. 被 shows who did it.'], '我的雨傘被弟弟拿走': [0, 'Understood. It happened, so end with 了.'], '雨傘被弟弟拿走': [0, 'Understood. It happened, so end with 了.'], '我的雨傘拿走了': [0, 'She gets it. 被 shows that someone else took it.'], '雨傘拿走了': [0, 'She gets it. 被 shows that someone else took it.'] },
            slips: { '弟弟被雨傘拿走了': ['弟弟被拿走了？風有那麼大嗎？', 'Dìdi bèi názǒu le? Fēng yǒu nàme dà ma?', 'Your brother was taken? Is the wind that strong?'], '弟弟被我的雨傘拿走了': ['弟弟被拿走了？風有那麼大嗎？', 'Dìdi bèi názǒu le? Fēng yǒu nàme dà ma?', 'Your brother was taken? Is the wind that strong?'], '我的弟弟被雨傘拿走了': ['弟弟被拿走了？風有那麼大嗎？', 'Dìdi bèi názǒu le? Fēng yǒu nàme dà ma?', 'Your brother was taken? Is the wind that strong?'], '我的雨傘把弟弟拿走了': ['弟弟被拿走了？風有那麼大嗎？', 'Dìdi bèi názǒu le? Fēng yǒu nàme dà ma?', 'Your brother was taken? Is the wind that strong?'], '雨傘把弟弟拿走了': ['弟弟被拿走了？風有那麼大嗎？', 'Dìdi bèi názǒu le? Fēng yǒu nàme dà ma?', 'Your brother was taken? Is the wind that strong?'], '雨傘把我的弟弟拿走了': ['弟弟被拿走了？風有那麼大嗎？', 'Dìdi bèi názǒu le? Fēng yǒu nàme dà ma?', 'Your brother was taken? Is the wind that strong?'], '弟弟被拿走了': ['弟弟被拿走了？風有那麼大嗎？', 'Dìdi bèi názǒu le? Fēng yǒu nàme dà ma?', 'Your brother was taken? Is the wind that strong?'], '我的弟弟被拿走了': ['弟弟被拿走了？風有那麼大嗎？', 'Dìdi bèi názǒu le? Fēng yǒu nàme dà ma?', 'Your brother was taken? Is the wind that strong?'] }
          },
          {
            say: ['雨停了！對不起，今天天氣不好。', 'Yǔ tíng le! Duìbuqǐ, jīntiān tiānqì bù hǎo.', 'The rain has stopped! Sorry the weather was bad today.'],
            goal: 'Even though it rained, you’re happy.',
            tiles: '雖然/下雨/可是/我/很開心/所以', pins: 'suīrán/xiàyǔ/kěshì/wǒ/hěn kāixīn/suǒyǐ',
            ways: [
              { zh: '雖然下雨，可是我很開心。', py: 'Suīrán xiàyǔ, kěshì wǒ hěn kāixīn.', p: 'suiran', alts: ['雖然下雨可是很開心'], reply: ['我也是！下次再一起來。', 'Wǒ yě shì! Xià cì zài yìqǐ lái.', 'Me too! Let’s come again.'] }
            ],
            near: { '我很開心': [0, 'Kind. 雖然下雨 says in spite of what.'], '很開心': [0, 'Kind. 雖然下雨 says in spite of what.'], '可是我很開心': [0, 'Kind. 雖然下雨 says in spite of what.'], '可是很開心': [0, 'Kind. 雖然下雨 says in spite of what.'], '下雨可是我很開心': [0, 'Natural when you talk. The full pair is 雖然…可是….'], '下雨可是很開心': [0, 'Natural when you talk. The full pair is 雖然…可是….'], '雖然下雨我很開心': [0, 'Clear. 雖然 likes a 可是 in the second half.'], '雖然下雨很開心': [0, 'Clear. 雖然 likes a 可是 in the second half.'], '雖然下雨所以我很開心': [0, 'Understood. 雖然 goes with 可是, not 所以.'], '雖然下雨所以很開心': [0, 'Understood. 雖然 goes with 可是, not 所以.'] },
            slips: { '下雨所以我很開心': ['下雨所以開心？你真特別！', 'Xiàyǔ suǒyǐ kāixīn? Nǐ zhēn tèbié!', 'Happy because it rained? You’re one of a kind!'], '下雨所以很開心': ['下雨所以開心？你真特別！', 'Xiàyǔ suǒyǐ kāixīn? Nǐ zhēn tèbié!', 'Happy because it rained? You’re one of a kind!'], '雖然我很開心可是下雨': ['對啊，下雨真可惜。', 'Duì a, xiàyǔ zhēn kěxí.', 'Yeah, the rain was a pity.'], '雖然很開心可是下雨': ['對啊，下雨真可惜。', 'Duì a, xiàyǔ zhēn kěxí.', 'Yeah, the rain was a pity.'], '我很開心可是下雨': ['對啊，下雨真可惜。', 'Duì a, xiàyǔ zhēn kěxí.', 'Yeah, the rain was a pity.'] }
          }
        ]
      }
    ]
  },
  {
    id: 'repair', name: 'REPAIR SHOP', district: 'TECH', who: ['張先生', 'Zhāng xiānshēng', 'the repairman', 'he'], voice: 'zh-TW-YunJheNeural -30Hz -10%',
    confused: [
      ['嗯？哪裡有問題？', 'Ńg? Nǎlǐ yǒu wèntí?', 'Hm? Where’s the problem?'],
      ['我沒聽懂，你慢慢說。', 'Wǒ méi tīngdǒng, nǐ mànmàn shuō.', 'I didn’t get that. Say it slowly.'],
      ['你說手機怎麼樣？', 'Nǐ shuō shǒujī zěnmeyàng?', 'What about the phone?']
    ],
    talks: [
      {
        id: 'broken', title: 'IT WON’T TURN ON', about: 'Your phone screen has gone black. You take it to the repair shop.',
        turns: [
          {
            say: ['你好！有什麼問題？', 'Nǐ hǎo! Yǒu shénme wèntí?', 'Hello! What’s the problem?'],
            goal: 'Your phone suddenly broke.',
            tiles: '我的/手機/突然/壞了/已經/不', pins: 'wǒ de/shǒujī/túrán/huài le/yǐjīng/bù',
            ways: [
              { zh: '我的手機突然壞了。', py: 'Wǒ de shǒujī túrán huài le.', p: 'turan', alts: ['手機突然壞了', '突然壞了', '突然手機壞了', '突然我的手機壞了'], reply: ['我看一下。嗯，真的不亮了。', 'Wǒ kàn yíxià. Ń, zhēnde bú liàng le.', 'Let me see. Hm, it really won’t light up.'] }
            ],
            near: { '我的手機壞了': [0, 'All he needs. 突然 adds that it was sudden.'], '手機壞了': [0, 'All he needs. 突然 adds that it was sudden.'], '壞了': [0, 'All he needs. 突然 adds that it was sudden.'], '我的手機已經壞了': [0, 'Clear: it’s already broken. 突然 is “suddenly”.'], '手機已經壞了': [0, 'Clear: it’s already broken. 突然 is “suddenly”.'], '已經壞了': [0, 'Clear: it’s already broken. 突然 is “suddenly”.'] },
            slips: {}
          },
          {
            say: ['手機怎麼濕濕的？', 'Shǒujī zěnme shīshī de?', 'Why is the phone wet?'],
            goal: 'Admit it: you knocked over your coffee.',
            tiles: '我/把/咖啡/弄倒/了/被', pins: 'wǒ/bǎ/kāfēi/nòngdǎo/le/bèi',
            ways: [
              { zh: '我把咖啡弄倒了。', py: 'Wǒ bǎ kāfēi nòngdǎo le.', p: 'ba', alts: ['把咖啡弄倒了'], reply: ['難怪！裡面都是咖啡。', 'Nánguài! Lǐmiàn dōu shì kāfēi.', 'No wonder! It’s full of coffee.'] }
            ],
            near: { '咖啡被我弄倒了': [0, 'Right too. 被 starts from the coffee, 把 from you.'], '咖啡被弄倒了': [0, 'Right too. 被 starts from the coffee, 把 from you.'], '我弄倒咖啡了': [0, 'Clear. 把 puts the coffee before what happened to it.'], '我弄倒了咖啡': [0, 'Clear. 把 puts the coffee before what happened to it.'], '弄倒咖啡了': [0, 'Clear. 把 puts the coffee before what happened to it.'], '弄倒了咖啡': [0, 'Clear. 把 puts the coffee before what happened to it.'], '我弄倒了': [0, 'Knocked over what? 把咖啡 says it.'], '弄倒了': [0, 'Knocked over what? 把咖啡 says it.'], '咖啡弄倒了': [0, 'He gets it. 我把… says you did it.'], '咖啡我弄倒了': [0, 'He gets it. 我把… says you did it.'], '我把咖啡弄倒': [0, 'Understood. It happened, so end with 了.'], '把咖啡弄倒': [0, 'Understood. It happened, so end with 了.'], '咖啡': [0, 'He can smell it. 我把…弄倒了 says what happened.'] },
            slips: { '咖啡把我弄倒了': ['咖啡把你弄倒了？你還好嗎？', 'Kāfēi bǎ nǐ nòngdǎo le? Nǐ hái hǎo ma?', 'The coffee knocked you over? Are you OK?'], '我被咖啡弄倒了': ['咖啡把你弄倒了？你還好嗎？', 'Kāfēi bǎ nǐ nòngdǎo le? Nǐ hái hǎo ma?', 'The coffee knocked you over? Are you OK?'], '咖啡把我弄倒': ['咖啡把你弄倒了？你還好嗎？', 'Kāfēi bǎ nǐ nòngdǎo le? Nǐ hái hǎo ma?', 'The coffee knocked you over? Are you OK?'], '我被咖啡弄倒': ['咖啡把你弄倒了？你還好嗎？', 'Kāfēi bǎ nǐ nòngdǎo le? Nǐ hái hǎo ma?', 'The coffee knocked you over? Are you OK?'] }
          },
          {
            say: ['要修三天喔。', 'Yào xiū sān tiān o.', 'It’ll take three days to fix.'],
            goal: 'That’s long! Ask: not until three days from now can you pick it up?',
            tiles: '三天/以後/才/就/可以拿/嗎', pins: 'sān tiān/yǐhòu/cái/jiù/kěyǐ ná/ma',
            ways: [
              { zh: '三天以後才可以拿嗎？', py: 'Sān tiān yǐhòu cái kěyǐ ná ma?', p: 'cai', alts: ['三天才可以拿嗎'], reply: ['對，因為最近客人很多。', 'Duì, yīnwèi zuìjìn kèrén hěn duō.', 'Yes, because there are a lot of customers these days.'] }
            ],
            near: { '三天以後才可以拿': [0, 'He hears the complaint. 嗎 makes it a question.'], '三天才可以拿': [0, 'He hears the complaint. 嗎 makes it a question.'], '三天以後可以拿嗎': [0, 'Clear. 才 adds that you find it late.'], '三天可以拿嗎': [0, 'Clear. 才 adds that you find it late.'], '三天以後就可以拿嗎': [0, 'Careful: 就 says that’s soon. 才 says that’s late.'], '三天就可以拿嗎': [0, 'Careful: 就 says that’s soon. 才 says that’s late.'], '三天以後就可以拿': [0, 'Careful: 就 says that’s soon. 才 says that’s late.'], '三天以後可以拿': [0, 'Clear. 才 says it’s late, and 嗎 makes it a question.'], '三天可以拿': [0, 'Clear. 才 says it’s late, and 嗎 makes it a question.'], '三天嗎': [0, 'He gets it. 才 shows that you find it long.'] },
            slips: { '可以拿嗎': ['現在還不可以，要三天喔！', 'Xiànzài hái bù kěyǐ, yào sān tiān o!', 'Not now, it takes three days!'] }
          },
          {
            say: ['沒有手機，沒問題嗎？', 'Méiyǒu shǒujī, méi wèntí ma?', 'Will you be all right without a phone?'],
            goal: 'No problem: besides the phone, you also have a computer.',
            tiles: '除了/手機/以外/我/還有/電腦/沒有', pins: 'chúle/shǒujī/yǐwài/wǒ/hái yǒu/diànnǎo/méiyǒu',
            ways: [
              { zh: '除了手機以外，我還有電腦。', py: 'Chúle shǒujī yǐwài, wǒ hái yǒu diànnǎo.', p: 'chule', alts: ['我除了手機以外還有電腦', '除了手機我還有電腦', '除了手機以外還有電腦', '我除了手機還有電腦', '除了手機還有電腦'], reply: ['那就好。三天以後見！', 'Nà jiù hǎo. Sān tiān yǐhòu jiàn!', 'That’s fine, then. See you in three days!'] }
            ],
            near: { '我還有電腦': [0, 'All he needs. 除了…以外 is “besides”.'], '還有電腦': [0, 'All he needs. 除了…以外 is “besides”.'], '手機以外我還有電腦': [0, 'Understood. The frame starts with 除了.'], '手機以外還有電腦': [0, 'Understood. The frame starts with 除了.'] },
            slips: { '我沒有電腦': ['沒有電腦？那我借你一支手機。', 'Méiyǒu diànnǎo? Nà wǒ jiè nǐ yì zhī shǒujī.', 'No computer? Then I’ll lend you a phone.'], '沒有電腦': ['沒有電腦？那我借你一支手機。', 'Méiyǒu diànnǎo? Nà wǒ jiè nǐ yì zhī shǒujī.', 'No computer? Then I’ll lend you a phone.'], '除了手機以外我沒有電腦': ['沒有電腦？那我借你一支手機。', 'Méiyǒu diànnǎo? Nà wǒ jiè nǐ yì zhī shǒujī.', 'No computer? Then I’ll lend you a phone.'], '除了手機我沒有電腦': ['沒有電腦？那我借你一支手機。', 'Méiyǒu diànnǎo? Nà wǒ jiè nǐ yì zhī shǒujī.', 'No computer? Then I’ll lend you a phone.'], '除了電腦以外我還有手機': ['手機？手機在我這裡啊！', 'Shǒujī? Shǒujī zài wǒ zhèlǐ a!', 'A phone? It’s right here with me!'], '我除了電腦以外還有手機': ['手機？手機在我這裡啊！', 'Shǒujī? Shǒujī zài wǒ zhèlǐ a!', 'A phone? It’s right here with me!'], '除了電腦我還有手機': ['手機？手機在我這裡啊！', 'Shǒujī? Shǒujī zài wǒ zhèlǐ a!', 'A phone? It’s right here with me!'], '除了電腦以外還有手機': ['手機？手機在我這裡啊！', 'Shǒujī? Shǒujī zài wǒ zhèlǐ a!', 'A phone? It’s right here with me!'] }
          }
        ]
      }
    ]
  },
  {
    id: 'party', name: 'HOUSE PARTY', district: 'PEOPLE', who: ['佳玲', 'Jiālíng', 'someone new', 'she'], voice: 'zh-TW-HsiaoYuNeural -10Hz +0%',
    confused: [
      ['不好意思，我聽不太懂。', 'Bù hǎoyìsi, wǒ tīng bú tài dǒng.', 'Sorry, I don’t quite understand.'],
      ['嗯？你是說……？', 'Ńg? Nǐ shì shuō……?', 'Hm? You mean…?'],
      ['音樂好大聲，再說一次？', 'Yīnyuè hǎo dà shēng, zài shuō yí cì?', 'The music is loud. Once more?']
    ],
    talks: [
      {
        id: 'newfriend', title: 'A NEW FRIEND', about: 'Your roommate is having a party. You don’t know many people yet.',
        turns: [
          {
            say: ['你好，我是佳玲！你在台灣做什麼？', 'Nǐ hǎo, wǒ shì Jiālíng! Nǐ zài Táiwān zuò shénme?', 'Hi, I’m Jialing! What do you do in Taiwan?'],
            goal: 'You study and work at the same time.',
            tiles: '我/一邊念書/一邊工作/一邊睡覺', pins: 'wǒ/yìbiān niànshū/yìbiān gōngzuò/yìbiān shuìjiào',
            ways: [
              { zh: '我一邊念書一邊工作。', py: 'Wǒ yìbiān niànshū yìbiān gōngzuò.', p: 'yibian', alts: ['我一邊工作一邊念書', '一邊念書一邊工作', '一邊工作一邊念書'], reply: ['哇，那你一定很忙！', 'Wā, nà nǐ yídìng hěn máng!', 'Wow, you must be very busy!'] }
            ],
            near: {},
            slips: { '我一邊工作一邊睡覺': ['一邊睡覺？老闆知道嗎？', 'Yìbiān shuìjiào? Lǎobǎn zhīdào ma?', 'While sleeping? Does your boss know?'], '一邊工作一邊睡覺': ['一邊睡覺？老闆知道嗎？', 'Yìbiān shuìjiào? Lǎobǎn zhīdào ma?', 'While sleeping? Does your boss know?'], '我一邊睡覺一邊工作': ['一邊睡覺？老闆知道嗎？', 'Yìbiān shuìjiào? Lǎobǎn zhīdào ma?', 'While sleeping? Does your boss know?'], '一邊睡覺一邊工作': ['一邊睡覺？老闆知道嗎？', 'Yìbiān shuìjiào? Lǎobǎn zhīdào ma?', 'While sleeping? Does your boss know?'], '我一邊念書一邊睡覺': ['一邊睡覺？我也想這樣念書！', 'Yìbiān shuìjiào? Wǒ yě xiǎng zhèyàng niànshū!', 'While sleeping? I want to study like that too!'], '一邊念書一邊睡覺': ['一邊睡覺？我也想這樣念書！', 'Yìbiān shuìjiào? Wǒ yě xiǎng zhèyàng niànshū!', 'While sleeping? I want to study like that too!'], '我一邊睡覺一邊念書': ['一邊睡覺？我也想這樣念書！', 'Yìbiān shuìjiào? Wǒ yě xiǎng zhèyàng niànshū!', 'While sleeping? I want to study like that too!'], '一邊睡覺一邊念書': ['一邊睡覺？我也想這樣念書！', 'Yìbiān shuìjiào? Wǒ yě xiǎng zhèyàng niànshū!', 'While sleeping? I want to study like that too!'] }
          },
          {
            say: ['怡君是你的室友吧？她人怎麼樣？', 'Yíjūn shì nǐ de shìyǒu ba? Tā rén zěnmeyàng?', 'Yijun is your roommate, right? What’s she like?'],
            goal: 'Praise her: she’s not only smart, but also friendly.',
            tiles: '她/不但/聰明/而且/很/親切/可是', pins: 'tā/búdàn/cōngmíng/érqiě/hěn/qīnqiè/kěshì',
            ways: [
              { zh: '她不但聰明，而且很親切。', py: 'Tā búdàn cōngmíng, érqiě hěn qīnqiè.', p: 'budan', alts: ['不但聰明而且很親切', '她不但聰明而且親切', '不但聰明而且親切', '她不但很聰明而且親切', '她不但親切而且很聰明', '不但親切而且很聰明', '她不但親切而且聰明', '她不但很親切而且聰明', '不但很聰明而且親切', '不但很親切而且聰明', '不但親切而且聰明'], reply: ['真好！我也想要這樣的室友。', 'Zhēn hǎo! Wǒ yě xiǎng yào zhèyàng de shìyǒu.', 'Lucky you! I’d like a roommate like that too.'] }
            ],
            near: { '她很聰明': [0, 'Kind. 不但…而且… lets you say two good things.'], '很聰明': [0, 'Kind. 不但…而且… lets you say two good things.'], '她很親切': [0, 'Kind. 不但…而且… lets you say two good things.'], '很親切': [0, 'Kind. 不但…而且… lets you say two good things.'], '她很聰明而且親切': [0, 'Natural. 不但 makes the pair stronger: not only….'], '她聰明而且很親切': [0, 'Natural. 不但 makes the pair stronger: not only….'], '她很親切而且聰明': [0, 'Natural. 不但 makes the pair stronger: not only….'], '她親切而且很聰明': [0, 'Natural. 不但 makes the pair stronger: not only….'], '她聰明而且親切': [0, 'Natural. 不但 makes the pair stronger: not only….'], '很聰明而且親切': [0, 'Natural. 不但 makes the pair stronger: not only….'], '她親切而且聰明': [0, 'Natural. 不但 makes the pair stronger: not only….'], '她不但聰明可是很親切': [0, 'Understood. 不但 goes with 而且, not 可是.'], '不但聰明可是很親切': [0, 'Understood. 不但 goes with 而且, not 可是.'] },
            slips: { '她很聰明可是親切': ['可是？親切不好嗎？', 'Kěshì? Qīnqiè bù hǎo ma?', 'But? Isn’t being friendly a good thing?'], '她聰明可是很親切': ['可是？親切不好嗎？', 'Kěshì? Qīnqiè bù hǎo ma?', 'But? Isn’t being friendly a good thing?'], '聰明可是很親切': ['可是？親切不好嗎？', 'Kěshì? Qīnqiè bù hǎo ma?', 'But? Isn’t being friendly a good thing?'] }
          },
          {
            say: ['你的中文很好！你學了很久嗎？', 'Nǐ de Zhōngwén hěn hǎo! Nǐ xué le hěn jiǔ ma?', 'Your Chinese is good! Have you studied for long?'],
            goal: 'Say you’ve been practising all along.',
            tiles: '我/一直/在/練習/過', pins: 'wǒ/yìzhí/zài/liànxí/guo',
            ways: [
              { zh: '我一直在練習。', py: 'Wǒ yìzhí zài liànxí.', p: 'yizhi', alts: ['一直在練習', '我一直練習', '一直練習'], reply: ['難怪你說得這麼好！', 'Nánguài nǐ shuō de zhème hǎo!', 'No wonder you speak so well!'] }
            ],
            near: { '我在練習': [0, 'Clear: you’re practising. 一直 says you never stopped.'], '在練習': [0, 'Clear: you’re practising. 一直 says you never stopped.'], '我練習過': [0, 'That’s “I have practised”. 一直在 says you still do.'], '練習過': [0, 'That’s “I have practised”. 一直在 says you still do.'], '我在一直練習': [0, 'Understood. 一直 comes before 在: 一直在練習.'] },
            slips: {}
          },
          {
            say: ['我們星期天要去爬山，你也來吧！', 'Wǒmen xīngqítiān yào qù páshān, nǐ yě lái ba!', 'We’re going hiking on Sunday. Come along!'],
            goal: 'You’ll go, no matter how busy you are.',
            tiles: '不管/多忙/我/都/會去/不會去', pins: 'bùguǎn/duō máng/wǒ/dōu/huì qù/bú huì qù',
            ways: [
              { zh: '不管多忙，我都會去。', py: 'Bùguǎn duō máng, wǒ dōu huì qù.', p: 'buguan', alts: ['我不管多忙都會去', '不管多忙都會去', '不管我多忙都會去'], reply: ['太好了！那星期天見！', 'Tài hǎo le! Nà xīngqítiān jiàn!', 'Great! See you on Sunday, then!'] }
            ],
            near: { '我會去': [0, 'All she needs. 不管…都… makes it a promise.'], '會去': [0, 'All she needs. 不管…都… makes it a promise.'], '多忙我都會去': [0, 'Natural when you talk. The full pair is 不管…都….'], '多忙都會去': [0, 'Natural when you talk. The full pair is 不管…都….'], '我多忙都會去': [0, 'Natural when you talk. The full pair is 不管…都….'], '我都會去': [0, 'She gets it. 不管多忙 says no matter what.'], '都會去': [0, 'She gets it. 不管多忙 says no matter what.'], '不管多忙我會去': [0, 'Clear. 不管 needs 都 in the second half.'], '我不管多忙會去': [0, 'Clear. 不管 needs 都 in the second half.'] },
            slips: { '不管多忙我都不會去': ['不會去？你不喜歡爬山嗎？', 'Bú huì qù? Nǐ bù xǐhuan páshān ma?', 'You won’t? Don’t you like hiking?'], '我不管多忙都不會去': ['不會去？你不喜歡爬山嗎？', 'Bú huì qù? Nǐ bù xǐhuan páshān ma?', 'You won’t? Don’t you like hiking?'], '不管多忙都不會去': ['不會去？你不喜歡爬山嗎？', 'Bú huì qù? Nǐ bù xǐhuan páshān ma?', 'You won’t? Don’t you like hiking?'], '不管我多忙都不會去': ['不會去？你不喜歡爬山嗎？', 'Bú huì qù? Nǐ bù xǐhuan páshān ma?', 'You won’t? Don’t you like hiking?'], '不管多忙我不會去': ['不會去？你不喜歡爬山嗎？', 'Bú huì qù? Nǐ bù xǐhuan páshān ma?', 'You won’t? Don’t you like hiking?'], '多忙我都不會去': ['不會去？你不喜歡爬山嗎？', 'Bú huì qù? Nǐ bù xǐhuan páshān ma?', 'You won’t? Don’t you like hiking?'], '多忙都不會去': ['不會去？你不喜歡爬山嗎？', 'Bú huì qù? Nǐ bù xǐhuan páshān ma?', 'You won’t? Don’t you like hiking?'], '我不會去': ['不會去？你不喜歡爬山嗎？', 'Bú huì qù? Nǐ bù xǐhuan páshān ma?', 'You won’t? Don’t you like hiking?'], '不會去': ['不會去？你不喜歡爬山嗎？', 'Bú huì qù? Nǐ bù xǐhuan páshān ma?', 'You won’t? Don’t you like hiking?'], '我都不會去': ['不會去？你不喜歡爬山嗎？', 'Bú huì qù? Nǐ bù xǐhuan páshān ma?', 'You won’t? Don’t you like hiking?'], '都不會去': ['不會去？你不喜歡爬山嗎？', 'Bú huì qù? Nǐ bù xǐhuan páshān ma?', 'You won’t? Don’t you like hiking?'] }
          }
        ]
      }
    ]
  },
  {
    id: 'dorm', name: 'DORM ROOM', district: 'DORM & DINNER', who: ['小玲', 'Xiǎolíng', 'your new roommate', 'she'], voice: 'zh-TW-HsiaoYuNeural +10Hz +4%',
    confused: [
      ['咦？我沒聽懂。', 'Yí? Wǒ méi tīngdǒng.', 'Huh? I didn’t get that.'],
      ['你說什麼？再說一次。', 'Nǐ shuō shénme? Zài shuō yí cì.', 'What did you say? Say it again.'],
      ['等一下，什麼意思？', 'Děng yíxià, shénme yìsi?', 'Wait, what do you mean?']
    ],
    talks: [
      {
        id: 'dinner', title: 'FIRST EVENING', about: 'You moved in today. Your roommate is hungry and wants to know you better.',
        turns: [
          {
            say: ['我餓了！樓下那家餐廳怎麼樣？', 'Wǒ è le! Lóuxià nà jiā cāntīng zěnmeyàng?', 'I’m hungry! What about the restaurant downstairs?'],
            goal: 'Say how it looks: quite good, or very expensive.',
            tiles: '那家餐廳/看起來/很/不錯/貴', pins: 'nà jiā cāntīng/kàn qǐlái/hěn/búcuò/guì',
            ways: [
              { zh: '那家餐廳看起來很不錯。', py: 'Nà jiā cāntīng kàn qǐlái hěn búcuò.', p: 'qilai', alts: ['看起來很不錯', '那家餐廳看起來不錯', '看起來不錯'], reply: ['對啊，而且每天都很多人。', 'Duì a, érqiě měi tiān dōu hěn duō rén.', 'Yes, and it’s full every day.'] },
              { zh: '那家餐廳看起來很貴。', py: 'Nà jiā cāntīng kàn qǐlái hěn guì.', p: 'qilai', alts: ['看起來很貴'], reply: ['沒關係，今天我請客！', 'Méi guānxi, jīntiān wǒ qǐngkè!', 'Never mind, it’s my treat today!'] }
            ],
            near: { '不錯': [0, 'Clear. 看起來 says it is only how it looks.'], '很不錯': [0, 'Clear. 看起來 says it is only how it looks.'], '那家餐廳很不錯': [0, 'Clear. 看起來 says it is only how it looks.'], '那家餐廳不錯': [0, 'Clear. 看起來 says it is only how it looks.'], '貴': [1, 'Clear. 看起來 says it is only how it looks.'], '很貴': [1, 'Clear. 看起來 says it is only how it looks.'], '那家餐廳很貴': [1, 'Clear. 看起來 says it is only how it looks.'], '那家餐廳貴': [1, 'Clear. 看起來 says it is only how it looks.'], '看起來貴': [1, 'She gets it, but it needs 很: 看起來很貴.'], '那家餐廳看起來貴': [1, 'She gets it, but it needs 很: 看起來很貴.'] },
            slips: {}
          },
          {
            say: ['太好了！你想吃什麼？', 'Tài hǎo le! Nǐ xiǎng chī shénme?', 'Great! What would you like to eat?'],
            goal: 'Let her choose: you’ll eat whatever she wants to eat.',
            tiles: '你/我/想吃什麼/就吃什麼/想去哪裡/就去哪裡', pins: 'nǐ/wǒ/xiǎng chī shénme/jiù chī shénme/xiǎng qù nǎlǐ/jiù qù nǎlǐ',
            ways: [
              { zh: '你想吃什麼，我就吃什麼。', py: 'Nǐ xiǎng chī shénme, wǒ jiù chī shénme.', p: 'qw-jiu', alts: ['你想吃什麼就吃什麼', '想吃什麼就吃什麼'], reply: ['真的嗎？那我們吃水餃吧！', 'Zhēnde ma? Nà wǒmen chī shuǐjiǎo ba!', 'Really? Then let’s have dumplings!'] }
            ],
            near: {},
            slips: { '我想吃什麼就吃什麼': ['那我呢？我也想選啊！', 'Nà wǒ ne? Wǒ yě xiǎng xuǎn a!', 'And me? I want to choose too!'], '我想吃什麼你就吃什麼': ['那我呢？我也想選啊！', 'Nà wǒ ne? Wǒ yě xiǎng xuǎn a!', 'And me? I want to choose too!'], '你想吃什麼': ['是我先問你的！', 'Shì wǒ xiān wèn nǐ de!', 'I asked you first!'], '想吃什麼': ['是我先問你的！', 'Shì wǒ xiān wèn nǐ de!', 'I asked you first!'], '你想去哪裡就去哪裡': ['去哪裡？我是問你想吃什麼。', 'Qù nǎlǐ? Wǒ shì wèn nǐ xiǎng chī shénme.', 'Go where? I asked what you’d like to eat.'], '想去哪裡就去哪裡': ['去哪裡？我是問你想吃什麼。', 'Qù nǎlǐ? Wǒ shì wèn nǐ xiǎng chī shénme.', 'Go where? I asked what you’d like to eat.'], '你想去哪裡我就去哪裡': ['去哪裡？我是問你想吃什麼。', 'Qù nǎlǐ? Wǒ shì wèn nǐ xiǎng chī shénme.', 'Go where? I asked what you’d like to eat.'], '我想去哪裡就去哪裡': ['去哪裡？我是問你想吃什麼。', 'Qù nǎlǐ? Wǒ shì wèn nǐ xiǎng chī shénme.', 'Go where? I asked what you’d like to eat.'], '我想去哪裡你就去哪裡': ['去哪裡？我是問你想吃什麼。', 'Qù nǎlǐ? Wǒ shì wèn nǐ xiǎng chī shénme.', 'Go where? I asked what you’d like to eat.'], '你想去哪裡': ['去哪裡？我是問你想吃什麼。', 'Qù nǎlǐ? Wǒ shì wèn nǐ xiǎng chī shénme.', 'Go where? I asked what you’d like to eat.'], '想去哪裡': ['去哪裡？我是問你想吃什麼。', 'Qù nǎlǐ? Wǒ shì wèn nǐ xiǎng chī shénme.', 'Go where? I asked what you’d like to eat.'] }
          },
          {
            say: ['糟糕，外面下雨了！怎麼辦？', 'Zāogāo, wàimiàn xiàyǔ le! Zěnme bàn?', 'Oh no, it’s raining outside! What do we do?'],
            goal: 'Settle it: better eat at home, or go out after all.',
            tiles: '我們/還是/在家/出去/吃/吧', pins: 'wǒmen/háishì/zài jiā/chūqù/chī/ba',
            ways: [
              { zh: '我們還是在家吃吧。', py: 'Wǒmen háishì zài jiā chī ba.', p: 'haishi-ba', alts: ['還是在家吃吧', '我們還是在家吧', '還是在家吧', '還是我們在家吃吧'], reply: ['好，我來煮湯。', 'Hǎo, wǒ lái zhǔ tāng.', 'OK, I’ll make some soup.'] },
              { zh: '我們還是出去吃吧。', py: 'Wǒmen háishì chūqù chī ba.', p: 'haishi-ba', alts: ['還是出去吃吧', '我們還是出去吧', '還是出去吧', '還是我們出去吃吧'], reply: ['好吧，我去拿雨傘。', 'Hǎo ba, wǒ qù ná yǔsǎn.', 'All right, I’ll get an umbrella.'] }
            ],
            near: { '在家吃吧': [0, 'Clear. 還是 shows you thought it over first.'], '我們在家吃吧': [0, 'Clear. 還是 shows you thought it over first.'], '我們在家吧': [0, 'Clear. 還是 shows you thought it over first.'], '在家吧': [0, 'Clear. 還是 shows you thought it over first.'], '在家吃': [0, 'Clear. 還是 shows you thought it over first.'], '我們在家吃': [0, 'Clear. 還是 shows you thought it over first.'], '出去吃吧': [1, 'Clear. 還是 shows you thought it over first.'], '我們出去吃吧': [1, 'Clear. 還是 shows you thought it over first.'], '我們出去吧': [1, 'Clear. 還是 shows you thought it over first.'], '出去吧': [1, 'Clear. 還是 shows you thought it over first.'], '出去吃': [1, 'Clear. 還是 shows you thought it over first.'], '我們出去吃': [1, 'Clear. 還是 shows you thought it over first.'], '我們還是在家吃': [0, 'Clear. 吧 makes it a suggestion.'], '還是在家吃': [0, 'Clear. 吧 makes it a suggestion.'], '我們還是在家': [0, 'Clear. 吧 makes it a suggestion.'], '還是在家': [0, 'Clear. 吧 makes it a suggestion.'], '還是我們在家吃': [0, 'Clear. 吧 makes it a suggestion.'], '我們還是出去吃': [1, 'Clear. 吧 makes it a suggestion.'], '還是出去吃': [1, 'Clear. 吧 makes it a suggestion.'], '我們還是出去': [1, 'Clear. 吧 makes it a suggestion.'], '還是出去': [1, 'Clear. 吧 makes it a suggestion.'], '還是我們出去吃': [1, 'Clear. 吧 makes it a suggestion.'] },
            slips: {}
          },
          {
            say: ['對了，你以前的室友怎麼樣？', 'Duì le, nǐ yǐqián de shìyǒu zěnmeyàng?', 'By the way, what was your last roommate like?'],
            goal: 'Complain a little: he always went to sleep very late.',
            tiles: '他/總是/很晚/睡覺/起床', pins: 'tā/zǒngshì/hěn wǎn/shuìjiào/qǐchuáng',
            ways: [
              { zh: '他總是很晚睡覺。', py: 'Tā zǒngshì hěn wǎn shuìjiào.', p: 'zongshi', alts: ['總是很晚睡覺', '他睡覺總是很晚', '睡覺總是很晚'], reply: ['別擔心，我十點就睡覺了！', 'Bié dānxīn, wǒ shí diǎn jiù shuìjiào le!', 'Don’t worry, I’m asleep by ten!'] }
            ],
            near: { '他很晚睡覺': [0, 'Clear. 總是 says it was like that every time.'], '很晚睡覺': [0, 'Clear. 總是 says it was like that every time.'], '他很晚總是睡覺': [0, 'She gets it. The order is 總是 + 很晚 + 睡覺.'], '他總是睡覺很晚': [0, 'She gets it. The order is 總是 + 很晚 + 睡覺.'], '總是睡覺很晚': [0, 'She gets it. The order is 總是 + 很晚 + 睡覺.'] },
            slips: { '他總是很晚起床': ['很晚起床？那早上很安靜啊！', 'Hěn wǎn qǐchuáng? Nà zǎoshàng hěn ānjìng a!', 'Got up late? Then the mornings were quiet!'], '總是很晚起床': ['很晚起床？那早上很安靜啊！', 'Hěn wǎn qǐchuáng? Nà zǎoshàng hěn ānjìng a!', 'Got up late? Then the mornings were quiet!'], '他很晚起床': ['很晚起床？那早上很安靜啊！', 'Hěn wǎn qǐchuáng? Nà zǎoshàng hěn ānjìng a!', 'Got up late? Then the mornings were quiet!'], '很晚起床': ['很晚起床？那早上很安靜啊！', 'Hěn wǎn qǐchuáng? Nà zǎoshàng hěn ānjìng a!', 'Got up late? Then the mornings were quiet!'], '他起床總是很晚': ['很晚起床？那早上很安靜啊！', 'Hěn wǎn qǐchuáng? Nà zǎoshàng hěn ānjìng a!', 'Got up late? Then the mornings were quiet!'], '起床總是很晚': ['很晚起床？那早上很安靜啊！', 'Hěn wǎn qǐchuáng? Nà zǎoshàng hěn ānjìng a!', 'Got up late? Then the mornings were quiet!'], '他總是睡覺': ['每天都在睡覺？真的嗎？', 'Měi tiān dōu zài shuìjiào? Zhēnde ma?', 'He slept all the time? Really?'], '總是睡覺': ['每天都在睡覺？真的嗎？', 'Měi tiān dōu zài shuìjiào? Zhēnde ma?', 'He slept all the time? Really?'] }
          }
        ]
      }
    ]
  },
  {
    id: 'flat', name: 'ROOM TO RENT', district: 'ROOM & ROAD', who: ['王太太', 'Wáng tàitai', 'a landlady', 'she'], voice: 'zh-TW-HsiaoChenNeural -14Hz -4%',
    confused: [
      ['不好意思，我沒聽懂。', 'Bù hǎoyìsi, wǒ méi tīngdǒng.', 'Sorry, I didn’t catch that.'],
      ['嗯？你再說一次。', 'Ń? Nǐ zài shuō yí cì.', 'Hm? Say that again.'],
      ['年輕人，慢慢說。', 'Niánqīngrén, mànmàn shuō.', 'Take your time, young friend.']
    ],
    talks: [
      {
        id: 'viewing', title: 'THE VIEWING', about: 'You’re looking at a room near the school. The landlady shows you around.',
        turns: [
          {
            say: ['房租一個月八千塊，你覺得怎麼樣？', 'Fángzū yí ge yuè bāqiān kuài, nǐ juéde zěnmeyàng?', 'The rent is 8,000 a month. What do you think?'],
            goal: 'Compare it with the dorm: a bit expensive, or cheaper.',
            tiles: '跟/宿舍/比起來/有點/比較/貴/便宜', pins: 'gēn/sùshè/bǐ qǐlái/yǒudiǎn/bǐjiào/guì/piányi',
            ways: [
              { zh: '跟宿舍比起來，有點貴。', py: 'Gēn sùshè bǐ qǐlái, yǒudiǎn guì.', p: 'bi-qilai', alts: ['跟宿舍比起來比較貴', '跟宿舍比起來貴'], reply: ['可是這裡很安靜，環境也很好。', 'Kěshì zhèlǐ hěn ānjìng, huánjìng yě hěn hǎo.', 'But it’s quiet here, and the surroundings are nice.'] },
              { zh: '跟宿舍比起來，比較便宜。', py: 'Gēn sùshè bǐ qǐlái, bǐjiào piányi.', p: 'bi-qilai', alts: ['跟宿舍比起來便宜'], reply: ['對啊，而且還有冷氣！', 'Duì a, érqiě hái yǒu lěngqì!', 'Yes, and there’s even air conditioning!'] }
            ],
            near: { '有點貴': [0, 'Clear. 跟宿舍比起來 says what you compare it with.'], '比較貴': [0, 'Clear. 跟宿舍比起來 says what you compare it with.'], '貴': [0, 'Clear. 跟宿舍比起來 says what you compare it with.'], '比較便宜': [1, 'Clear. 跟宿舍比起來 says what you compare it with.'], '便宜': [1, 'Clear. 跟宿舍比起來 says what you compare it with.'], '跟宿舍比起來有點便宜': [1, 'She gets it. 有點 goes with things you don’t like: say 比較便宜.'], '有點便宜': [1, 'She gets it. 有點 goes with things you don’t like: say 比較便宜.'], '宿舍比起來有點貴': [0, 'She gets it. The frame starts with 跟.'], '宿舍比起來比較貴': [0, 'She gets it. The frame starts with 跟.'], '宿舍比起來貴': [0, 'She gets it. The frame starts with 跟.'], '宿舍比起來比較便宜': [1, 'She gets it. The frame starts with 跟.'], '宿舍比起來便宜': [1, 'She gets it. The frame starts with 跟.'], '宿舍比起來有點便宜': [1, 'She gets it. The frame starts with 跟.'] },
            slips: { '宿舍比較貴': ['宿舍貴？那你要租這裡囉！', 'Sùshè guì? Nà nǐ yào zū zhèlǐ luo!', 'The dorm is expensive? So you’ll take this one!'], '宿舍貴': ['宿舍貴？那你要租這裡囉！', 'Sùshè guì? Nà nǐ yào zū zhèlǐ luo!', 'The dorm is expensive? So you’ll take this one!'], '宿舍有點貴': ['宿舍貴？那你要租這裡囉！', 'Sùshè guì? Nà nǐ yào zū zhèlǐ luo!', 'The dorm is expensive? So you’ll take this one!'], '宿舍比較便宜': ['宿舍便宜，可是沒有廚房啊！', 'Sùshè piányi, kěshì méiyǒu chúfáng a!', 'The dorm is cheap, but it has no kitchen!'], '宿舍便宜': ['宿舍便宜，可是沒有廚房啊！', 'Sùshè piányi, kěshì méiyǒu chúfáng a!', 'The dorm is cheap, but it has no kitchen!'], '宿舍有點便宜': ['宿舍便宜，可是沒有廚房啊！', 'Sùshè piányi, kěshì méiyǒu chúfáng a!', 'The dorm is cheap, but it has no kitchen!'] }
          },
          {
            say: ['你打算住多久？', 'Nǐ dǎsuàn zhù duō jiǔ?', 'How long are you planning to stay?'],
            goal: 'It depends on when you graduate.',
            tiles: '要看/我/什麼時候/畢業/搬家', pins: 'yào kàn/wǒ/shénme shíhou/bìyè/bānjiā',
            ways: [
              { zh: '要看我什麼時候畢業。', py: 'Yào kàn wǒ shénme shíhou bìyè.', p: 'yaokan', alts: ['要看什麼時候畢業'], reply: ['沒關係，住半年也可以。', 'Méi guānxi, zhù bàn nián yě kěyǐ.', 'No problem, half a year is fine too.'] }
            ],
            near: { '要看我畢業': [0, 'She gets it. A question follows 要看: 什麼時候畢業.'], '我要看什麼時候畢業': [0, 'Clear. 要看 usually opens the sentence.'] },
            slips: { '我什麼時候畢業': ['你問我？我怎麼知道！', 'Nǐ wèn wǒ? Wǒ zěnme zhīdào!', 'You’re asking me? How would I know!'], '什麼時候畢業': ['你問我？我怎麼知道！', 'Nǐ wèn wǒ? Wǒ zěnme zhīdào!', 'You’re asking me? How would I know!'], '要看我什麼時候搬家': ['你還沒住進來，就想搬家了？', 'Nǐ hái méi zhù jìnlái, jiù xiǎng bānjiā le?', 'You haven’t moved in, and you’re already thinking of moving out?'], '要看什麼時候搬家': ['你還沒住進來，就想搬家了？', 'Nǐ hái méi zhù jìnlái, jiù xiǎng bānjiā le?', 'You haven’t moved in, and you’re already thinking of moving out?'], '要看我搬家': ['你還沒住進來，就想搬家了？', 'Nǐ hái méi zhù jìnlái, jiù xiǎng bānjiā le?', 'You haven’t moved in, and you’re already thinking of moving out?'], '我什麼時候搬家': ['你還沒住進來，就想搬家了？', 'Nǐ hái méi zhù jìnlái, jiù xiǎng bānjiā le?', 'You haven’t moved in, and you’re already thinking of moving out?'], '什麼時候搬家': ['你還沒住進來，就想搬家了？', 'Nǐ hái méi zhù jìnlái, jiù xiǎng bānjiā le?', 'You haven’t moved in, and you’re already thinking of moving out?'] }
          },
          {
            say: ['還有別的問題嗎？', 'Hái yǒu bié de wèntí ma?', 'Any other questions?'],
            goal: 'Ask: what if the air conditioner, or the elevator, breaks?',
            tiles: '冷氣/電梯/壞了/的話/怎麼辦', pins: 'lěngqì/diàntī/huài le/dehuà/zěnme bàn',
            ways: [
              { zh: '冷氣壞了的話，怎麼辦？', py: 'Lěngqì huài le dehuà, zěnme bàn?', p: 'dehua', alts: [], reply: ['打電話給我，我請人來修。', 'Dǎ diànhuà gěi wǒ, wǒ qǐng rén lái xiū.', 'Call me, and I’ll have someone fix it.'] },
              { zh: '電梯壞了的話，怎麼辦？', py: 'Diàntī huài le dehuà, zěnme bàn?', p: 'dehua', alts: [], reply: ['走樓梯啊，才三樓而已！', 'Zǒu lóutī a, cái sān lóu éryǐ!', 'Take the stairs, it’s only the third floor!'] }
            ],
            near: { '冷氣壞了怎麼辦': [0, 'Natural too. 的話 makes the “if” clear.'], '電梯壞了怎麼辦': [1, 'Natural too. 的話 makes the “if” clear.'], '冷氣壞了的話': [0, 'She can guess. Finish it with 怎麼辦.'], '冷氣怎麼辦': [0, 'She can guess. Say what happens first: 壞了的話.'], '電梯怎麼辦': [1, 'She can guess. Say what happens first: 壞了的話.'], '電梯壞了的話': [1, 'She can guess. Finish it with 怎麼辦.'] },
            slips: { '冷氣壞了': ['壞了？我剛剛才開的！', 'Huài le? Wǒ gānggāng cái kāi de!', 'Broken? I only just turned it on!'], '電梯壞了': ['壞了？我們剛剛才坐上來的！', 'Huài le? Wǒmen gānggāng cái zuò shànglái de!', 'Broken? We only just came up in it!'] }
          },
          {
            say: ['那你什麼時候可以決定？', 'Nà nǐ shénme shíhou kěyǐ juédìng?', 'So when can you decide?'],
            goal: 'You’ll tell her once you’ve asked your parents.',
            tiles: '等/我/問過/爸媽/再/才/告訴/你', pins: 'děng/wǒ/wèn guo/bàmā/zài/cái/gàosu/nǐ',
            ways: [
              { zh: '等我問過爸媽，再告訴你。', py: 'Děng wǒ wèn guo bàmā, zài gàosu nǐ.', p: 'deng-zai', alts: ['等問過爸媽再告訴你', '我等問過爸媽再告訴你', '等問過爸媽我再告訴你'], reply: ['好，不過要快一點，很多人想租！', 'Hǎo, búguò yào kuài yìdiǎn, hěn duō rén xiǎng zū!', 'All right, but be quick, a lot of people want it!'] }
            ],
            near: { '我問過爸媽再告訴你': [0, 'Natural too. 等 says you wait for that first.'], '問過爸媽再告訴你': [0, 'Natural too. 等 says you wait for that first.'], '問過爸媽我再告訴你': [0, 'Natural too. 等 says you wait for that first.'], '等我問過爸媽': [0, 'Clear. Add what comes after: 再告訴你.'], '等問過爸媽': [0, 'Clear. Add what comes after: 再告訴你.'], '我再告訴你': [0, 'Clear. 等我問過爸媽 tells her when.'], '再告訴你': [0, 'Clear. 等我問過爸媽 tells her when.'], '等我問過爸媽才告訴你': [0, 'She gets it. For a plan use 再; 才 sounds like “not before”.'], '等問過爸媽才告訴你': [0, 'She gets it. For a plan use 再; 才 sounds like “not before”.'], '我問過爸媽才告訴你': [0, 'She gets it. For a plan use 再; 才 sounds like “not before”.'], '問過爸媽才告訴你': [0, 'She gets it. For a plan use 再; 才 sounds like “not before”.'], '等問過爸媽我才告訴你': [0, 'She gets it. For a plan use 再; 才 sounds like “not before”.'] },
            slips: { '等你問過爸媽再告訴我': ['我爸媽？他們不住這裡啊！', 'Wǒ bàmā? Tāmen bú zhù zhèlǐ a!', 'My parents? They don’t live here!'], '你問過爸媽再告訴我': ['我爸媽？他們不住這裡啊！', 'Wǒ bàmā? Tāmen bú zhù zhèlǐ a!', 'My parents? They don’t live here!'], '等你問過爸媽我再告訴': ['我爸媽？他們不住這裡啊！', 'Wǒ bàmā? Tāmen bú zhù zhèlǐ a!', 'My parents? They don’t live here!'], '我問過爸媽': ['問過了？他們怎麼說？', 'Wèn guo le? Tāmen zěnme shuō?', 'You’ve asked them? What did they say?'], '問過爸媽': ['問過了？他們怎麼說？', 'Wèn guo le? Tāmen zěnme shuō?', 'You’ve asked them? What did they say?'] }
          }
        ]
      }
    ]
  },
  {
    id: 'studyroom', name: 'STUDY ROOM', district: 'SKY & SCORES', who: ['心怡', 'Xīnyí', 'a classmate', 'she'], voice: 'zh-TW-HsiaoChenNeural +14Hz +2%',
    confused: [
      ['什麼？小聲一點，再說一次。', 'Shénme? Xiǎoshēng yìdiǎn, zài shuō yí cì.', 'What? A bit quieter, say it again.'],
      ['我沒聽懂，你想說什麼？', 'Wǒ méi tīngdǒng, nǐ xiǎng shuō shénme?', 'I didn’t get it. What do you want to say?'],
      ['嗯……什麼意思？', 'Ń… shénme yìsi?', 'Um … meaning what?']
    ],
    talks: [
      {
        id: 'exam', title: 'THE NIGHT BEFORE', about: 'The exam is tomorrow. You run into a classmate in the study room.',
        turns: [
          {
            say: ['明天就要考試了，你複習了嗎？', 'Míngtiān jiùyào kǎoshì le, nǐ fùxí le ma?', 'The exam is tomorrow. Have you reviewed?'],
            goal: 'Say that tonight you absolutely must review.',
            tiles: '我/今天晚上/非/複習/不可/沒', pins: 'wǒ/jīntiān wǎnshàng/fēi/fùxí/bùkě/méi',
            ways: [
              { zh: '我今天晚上非複習不可。', py: 'Wǒ jīntiān wǎnshàng fēi fùxí bùkě.', p: 'feibuke', alts: ['今天晚上非複習不可', '今天晚上我非複習不可', '我非複習不可', '非複習不可', '我非今天晚上複習不可', '非今天晚上複習不可'], reply: ['我也是！我們一起看書吧。', 'Wǒ yě shì! Wǒmen yìqǐ kàn shū ba.', 'Me too! Let’s study together.'] }
            ],
            near: { '我今天晚上複習': [0, 'Clear. 非…不可 says there is no way around it.'], '今天晚上複習': [0, 'Clear. 非…不可 says there is no way around it.'], '今天晚上我複習': [0, 'Clear. 非…不可 says there is no way around it.'], '我今天晚上非複習': [0, 'She can guess. 非 needs 不可 at the end.'], '今天晚上非複習': [0, 'She can guess. 非 needs 不可 at the end.'], '我非複習': [0, 'She can guess. 非 needs 不可 at the end.'] },
            slips: { '我沒複習': ['還沒？明天就要考了！', 'Hái méi? Míngtiān jiùyào kǎo le!', 'Not yet? It’s tomorrow!'], '沒複習': ['還沒？明天就要考了！', 'Hái méi? Míngtiān jiùyào kǎo le!', 'Not yet? It’s tomorrow!'], '我今天晚上沒複習': ['不複習？你不怕考不好嗎？', 'Bú fùxí? Nǐ bú pà kǎo bu hǎo ma?', 'No review? Aren’t you afraid of doing badly?'], '今天晚上沒複習': ['不複習？你不怕考不好嗎？', 'Bú fùxí? Nǐ bú pà kǎo bu hǎo ma?', 'No review? Aren’t you afraid of doing badly?'], '今天晚上我沒複習': ['不複習？你不怕考不好嗎？', 'Bú fùxí? Nǐ bú pà kǎo bu hǎo ma?', 'No review? Aren’t you afraid of doing badly?'], '我今天晚上不可複習': ['不複習？你不怕考不好嗎？', 'Bú fùxí? Nǐ bú pà kǎo bu hǎo ma?', 'No review? Aren’t you afraid of doing badly?'], '今天晚上不可複習': ['不複習？你不怕考不好嗎？', 'Bú fùxí? Nǐ bú pà kǎo bu hǎo ma?', 'No review? Aren’t you afraid of doing badly?'] }
          },
          {
            say: ['聽說這次考試很難，怎麼辦？', 'Tīngshuō zhè cì kǎoshì hěn nán, zěnme bàn?', 'I hear this exam is hard. What shall we do?'],
            goal: 'Calm her: it isn’t hard, whatever people say.',
            tiles: '這次/考試/並/不/難/很', pins: 'zhè cì/kǎoshì/bìng/bù/nán/hěn',
            ways: [
              { zh: '這次考試並不難。', py: 'Zhè cì kǎoshì bìng bù nán.', p: 'bingbu', alts: ['考試並不難', '並不難', '這次並不難'], reply: ['真的嗎？那我放心了。', 'Zhēnde ma? Nà wǒ fàngxīn le.', 'Really? That’s a relief.'] }
            ],
            near: { '這次考試不難': [0, 'Clear. 並不 answers what she heard: it’s not so.'], '考試不難': [0, 'Clear. 並不 answers what she heard: it’s not so.'], '不難': [0, 'Clear. 並不 answers what she heard: it’s not so.'], '這次不難': [0, 'Clear. 並不 answers what she heard: it’s not so.'], '這次考試不很難': [0, 'Clear. 並不 answers what she heard: it’s not so.'], '考試不很難': [0, 'Clear. 並不 answers what she heard: it’s not so.'], '不很難': [0, 'Clear. 並不 answers what she heard: it’s not so.'], '這次考試並不很難': [0, 'Clear: not very hard. 並不難 is stronger.'], '考試並不很難': [0, 'Clear: not very hard. 並不難 is stronger.'], '並不很難': [0, 'Clear: not very hard. 並不難 is stronger.'] },
            slips: { '這次考試很難': ['真的很難？我更緊張了！', 'Zhēnde hěn nán? Wǒ gèng jǐnzhāng le!', 'It really is? Now I’m even more nervous!'], '考試很難': ['真的很難？我更緊張了！', 'Zhēnde hěn nán? Wǒ gèng jǐnzhāng le!', 'It really is? Now I’m even more nervous!'], '很難': ['真的很難？我更緊張了！', 'Zhēnde hěn nán? Wǒ gèng jǐnzhāng le!', 'It really is? Now I’m even more nervous!'], '這次很難': ['真的很難？我更緊張了！', 'Zhēnde hěn nán? Wǒ gèng jǐnzhāng le!', 'It really is? Now I’m even more nervous!'], '難': ['真的很難？我更緊張了！', 'Zhēnde hěn nán? Wǒ gèng jǐnzhāng le!', 'It really is? Now I’m even more nervous!'], '考試難': ['真的很難？我更緊張了！', 'Zhēnde hěn nán? Wǒ gèng jǐnzhāng le!', 'It really is? Now I’m even more nervous!'], '這次考試難': ['真的很難？我更緊張了！', 'Zhēnde hěn nán? Wǒ gèng jǐnzhāng le!', 'It really is? Now I’m even more nervous!'] }
          },
          {
            say: ['好累喔！要不要去看電影？', 'Hǎo lèi o! Yào bu yào qù kàn diànyǐng?', 'So tired! Shall we go and see a movie?'],
            goal: 'You’d rather stay up late than fail the exam.',
            tiles: '我/寧可/熬夜/也/不要/不及格/看電影', pins: 'wǒ/níngkě/áoyè/yě/búyào/bù jígé/kàn diànyǐng',
            ways: [
              { zh: '我寧可熬夜，也不要不及格。', py: 'Wǒ níngkě áoyè, yě búyào bù jígé.', p: 'ningke', alts: ['寧可熬夜也不要不及格', '寧可熬夜我也不要不及格'], reply: ['你好努力！好，我們繼續吧。', 'Nǐ hǎo nǔlì! Hǎo, wǒmen jìxù ba.', 'You work so hard! OK, let’s go on.'] }
            ],
            near: { '我寧可熬夜不要不及格': [0, 'Clear. 寧可 usually has 也 in the second half.'], '寧可熬夜不要不及格': [0, 'Clear. 寧可 usually has 也 in the second half.'], '我寧可熬夜也不要看電影': [0, 'Clear: no movie. 也不要不及格 gives the reason.'], '寧可熬夜也不要看電影': [0, 'Clear: no movie. 也不要不及格 gives the reason.'], '寧可熬夜我也不要看電影': [0, 'Clear: no movie. 也不要不及格 gives the reason.'], '我寧可熬夜不要看電影': [0, 'Clear: no movie. 也不要不及格 gives the reason.'], '寧可熬夜不要看電影': [0, 'Clear: no movie. 也不要不及格 gives the reason.'], '我不要不及格': [0, 'Clear. 寧可熬夜 says what you would accept instead.'], '不要不及格': [0, 'Clear. 寧可熬夜 says what you would accept instead.'], '我也不要不及格': [0, 'Clear. 寧可熬夜 says what you would accept instead.'], '也不要不及格': [0, 'Clear. 寧可熬夜 says what you would accept instead.'], '我寧可熬夜': [0, 'Clear. Add what you want to avoid: 也不要不及格.'], '寧可熬夜': [0, 'Clear. Add what you want to avoid: 也不要不及格.'], '我不要看電影': [0, 'Clear. 寧可…也不要… tells her why.'], '不要看電影': [0, 'Clear. 寧可…也不要… tells her why.'] },
            slips: { '我寧可看電影也不要熬夜': ['看電影？那明天的考試呢？', 'Kàn diànyǐng? Nà míngtiān de kǎoshì ne?', 'A movie? And tomorrow’s exam?'], '寧可看電影也不要熬夜': ['看電影？那明天的考試呢？', 'Kàn diànyǐng? Nà míngtiān de kǎoshì ne?', 'A movie? And tomorrow’s exam?'], '我寧可看電影': ['看電影？那明天的考試呢？', 'Kàn diànyǐng? Nà míngtiān de kǎoshì ne?', 'A movie? And tomorrow’s exam?'], '寧可看電影': ['看電影？那明天的考試呢？', 'Kàn diànyǐng? Nà míngtiān de kǎoshì ne?', 'A movie? And tomorrow’s exam?'], '看電影': ['看電影？那明天的考試呢？', 'Kàn diànyǐng? Nà míngtiān de kǎoshì ne?', 'A movie? And tomorrow’s exam?'], '我看電影': ['看電影？那明天的考試呢？', 'Kàn diànyǐng? Nà míngtiān de kǎoshì ne?', 'A movie? And tomorrow’s exam?'], '我寧可看電影也不要不及格': ['看電影？那明天的考試呢？', 'Kàn diànyǐng? Nà míngtiān de kǎoshì ne?', 'A movie? And tomorrow’s exam?'], '寧可看電影也不要不及格': ['看電影？那明天的考試呢？', 'Kàn diànyǐng? Nà míngtiān de kǎoshì ne?', 'A movie? And tomorrow’s exam?'], '我寧可不及格也不要熬夜': ['不及格也沒關係？你別開玩笑！', 'Bù jígé yě méi guānxi? Nǐ bié kāi wánxiào!', 'You don’t mind failing? Don’t joke!'], '寧可不及格也不要熬夜': ['不及格也沒關係？你別開玩笑！', 'Bù jígé yě méi guānxi? Nǐ bié kāi wánxiào!', 'You don’t mind failing? Don’t joke!'], '我寧可不及格': ['不及格也沒關係？你別開玩笑！', 'Bù jígé yě méi guānxi? Nǐ bié kāi wánxiào!', 'You don’t mind failing? Don’t joke!'], '寧可不及格': ['不及格也沒關係？你別開玩笑！', 'Bù jígé yě méi guānxi? Nǐ bié kāi wánxiào!', 'You don’t mind failing? Don’t joke!'], '我不要熬夜': ['不及格也沒關係？你別開玩笑！', 'Bù jígé yě méi guānxi? Nǐ bié kāi wánxiào!', 'You don’t mind failing? Don’t joke!'], '不要熬夜': ['不及格也沒關係？你別開玩笑！', 'Bù jígé yě méi guānxi? Nǐ bié kāi wánxiào!', 'You don’t mind failing? Don’t joke!'], '我寧可不及格也不要看電影': ['不及格也沒關係？你別開玩笑！', 'Bù jígé yě méi guānxi? Nǐ bié kāi wánxiào!', 'You don’t mind failing? Don’t joke!'], '寧可不及格也不要看電影': ['不及格也沒關係？你別開玩笑！', 'Bù jígé yě méi guānxi? Nǐ bié kāi wánxiào!', 'You don’t mind failing? Don’t joke!'] }
          },
          {
            say: ['你怎麼穿那麼少？不冷嗎？', 'Nǐ zěnme chuān nàme shǎo? Bù lěng ma?', 'Why are you wearing so little? Aren’t you cold?'],
            goal: 'You thought it was warm today, but then it got windy.',
            tiles: '我/以為/覺得/今天很暖和/沒想到/颳風了', pins: 'wǒ/yǐwéi/juéde/jīntiān hěn nuǎnhuo/méi xiǎngdào/guāfēng le',
            ways: [
              { zh: '我以為今天很暖和，沒想到颳風了。', py: 'Wǒ yǐwéi jīntiān hěn nuǎnhuo, méi xiǎngdào guāfēng le.', p: 'yiwei', alts: ['以為今天很暖和沒想到颳風了'], reply: ['快喝一點熱水，別感冒了。', 'Kuài hē yìdiǎn rè shuǐ, bié gǎnmào le.', 'Quick, drink some hot water. Don’t catch a cold.'] }
            ],
            near: { '我覺得今天很暖和沒想到颳風了': [0, 'She gets it. 以為 says you thought so and were wrong.'], '覺得今天很暖和沒想到颳風了': [0, 'She gets it. 以為 says you thought so and were wrong.'], '今天很暖和沒想到颳風了': [0, 'She gets it. 以為 says you thought so and were wrong.'], '沒想到颳風了': [0, 'Clear. 我以為今天很暖和 says what you expected.'], '我沒想到颳風了': [0, 'Clear. 我以為今天很暖和 says what you expected.'], '我以為今天很暖和': [0, 'Clear: 以為 already says you were wrong.'], '以為今天很暖和': [0, 'Clear: 以為 already says you were wrong.'] },
            slips: { '今天很暖和': ['暖和？你的手好冰！', 'Nuǎnhuo? Nǐ de shǒu hǎo bīng!', 'Warm? Your hands are freezing!'], '我覺得今天很暖和': ['暖和？你的手好冰！', 'Nuǎnhuo? Nǐ de shǒu hǎo bīng!', 'Warm? Your hands are freezing!'], '覺得今天很暖和': ['暖和？你的手好冰！', 'Nuǎnhuo? Nǐ de shǒu hǎo bīng!', 'Warm? Your hands are freezing!'] }
          }
        ]
      }
    ]
  },
  {
    id: 'teashop', name: 'TEA SHOP', district: 'STUDY & SALARY', who: ['陳店長', 'Chén diànzhǎng', 'the shop’s manager', 'she'], voice: 'zh-TW-HsiaoYuNeural -18Hz -2%',
    confused: [
      ['抱歉，我不懂你的意思。', 'Bàoqiàn, wǒ bù dǒng nǐ de yìsi.', 'Sorry, I don’t understand what you mean.'],
      ['別緊張，再說一次。', 'Bié jǐnzhāng, zài shuō yí cì.', 'Don’t be nervous, say it again.'],
      ['嗯，可以說清楚一點嗎？', 'Ń, kěyǐ shuō qīngchu yìdiǎn ma?', 'Hm, can you say that a bit more clearly?']
    ],
    talks: [
      {
        id: 'interview', title: 'THE INTERVIEW', about: 'You want a part-time job in a tea shop. The manager has a few questions.',
        turns: [
          {
            say: ['你來得真早！路上塞車嗎？', 'Nǐ lái de zhēn zǎo! Lùshàng sāichē ma?', 'You’re early! Was there traffic on the way?'],
            goal: 'Luckily you took the MRT, or you’d have been late.',
            tiles: '幸虧/我/坐捷運/坐公車/要不然/就/遲到了', pins: 'xìngkuī/wǒ/zuò jiéyùn/zuò gōngchē/yàobùrán/jiù/chídào le',
            ways: [
              { zh: '幸虧我坐捷運，要不然就遲到了。', py: 'Xìngkuī wǒ zuò jiéyùn, yàobùrán jiù chídào le.', p: 'xingkui', alts: ['我幸虧坐捷運要不然就遲到了', '幸虧坐捷運要不然就遲到了', '幸虧坐捷運要不然我就遲到了', '幸虧我坐捷運要不然遲到了', '我幸虧坐捷運要不然遲到了', '幸虧坐捷運要不然我遲到了', '幸虧坐捷運要不然遲到了'], reply: ['你很聰明！請坐。', 'Nǐ hěn cōngming! Qǐng zuò.', 'Smart! Please sit down.'] }
            ],
            near: { '我坐捷運': [0, 'Clear. 幸虧…要不然… says what you avoided.'], '坐捷運': [0, 'Clear. 幸虧…要不然… says what you avoided.'], '幸虧我坐捷運': [0, 'Clear. 要不然 adds what would have happened.'], '幸虧坐捷運': [0, 'Clear. 要不然 adds what would have happened.'], '我幸虧坐捷運': [0, 'Clear. 要不然 adds what would have happened.'], '我坐捷運要不然就遲到了': [0, 'Clear. 幸虧 says it was lucky.'], '坐捷運要不然就遲到了': [0, 'Clear. 幸虧 says it was lucky.'], '坐捷運要不然我就遲到了': [0, 'Clear. 幸虧 says it was lucky.'], '我坐捷運要不然遲到了': [0, 'Clear. 幸虧 says it was lucky.'], '坐捷運要不然遲到了': [0, 'Clear. 幸虧 says it was lucky.'] },
            slips: { '我遲到了': ['沒有啊，你早到了十分鐘！', 'Méiyǒu a, nǐ zǎodào le shí fēnzhōng!', 'No, you’re ten minutes early!'], '遲到了': ['沒有啊，你早到了十分鐘！', 'Méiyǒu a, nǐ zǎodào le shí fēnzhōng!', 'No, you’re ten minutes early!'], '我就遲到了': ['沒有啊，你早到了十分鐘！', 'Méiyǒu a, nǐ zǎodào le shí fēnzhōng!', 'No, you’re ten minutes early!'], '幸虧我坐公車要不然就遲到了': ['公車？今天公車最慢了！', 'Gōngchē? Jīntiān gōngchē zuì màn le!', 'The bus? Buses are the slowest today!'], '我幸虧坐公車要不然就遲到了': ['公車？今天公車最慢了！', 'Gōngchē? Jīntiān gōngchē zuì màn le!', 'The bus? Buses are the slowest today!'], '幸虧坐公車要不然就遲到了': ['公車？今天公車最慢了！', 'Gōngchē? Jīntiān gōngchē zuì màn le!', 'The bus? Buses are the slowest today!'], '幸虧坐公車要不然我就遲到了': ['公車？今天公車最慢了！', 'Gōngchē? Jīntiān gōngchē zuì màn le!', 'The bus? Buses are the slowest today!'], '幸虧我坐公車要不然遲到了': ['公車？今天公車最慢了！', 'Gōngchē? Jīntiān gōngchē zuì màn le!', 'The bus? Buses are the slowest today!'], '我坐公車': ['公車？今天公車最慢了！', 'Gōngchē? Jīntiān gōngchē zuì màn le!', 'The bus? Buses are the slowest today!'], '坐公車': ['公車？今天公車最慢了！', 'Gōngchē? Jīntiān gōngchē zuì màn le!', 'The bus? Buses are the slowest today!'], '幸虧我坐公車': ['公車？今天公車最慢了！', 'Gōngchē? Jīntiān gōngchē zuì màn le!', 'The bus? Buses are the slowest today!'], '幸虧坐公車': ['公車？今天公車最慢了！', 'Gōngchē? Jīntiān gōngchē zuì màn le!', 'The bus? Buses are the slowest today!'] }
          },
          {
            say: ['你為什麼想來這裡打工？', 'Nǐ wèishénme xiǎng lái zhèlǐ dǎgōng?', 'Why do you want to work here?'],
            goal: 'Tuition is too expensive, so you have no choice but to work.',
            tiles: '學費/太貴/我/只好/才/打工', pins: 'xuéfèi/tài guì/wǒ/zhǐhǎo/cái/dǎgōng',
            ways: [
              { zh: '學費太貴，我只好打工。', py: 'Xuéfèi tài guì, wǒ zhǐhǎo dǎgōng.', p: 'zhihao', alts: ['學費太貴只好打工', '我學費太貴只好打工'], reply: ['我懂，我以前也是這樣。', 'Wǒ dǒng, wǒ yǐqián yě shì zhèyàng.', 'I understand, it was the same for me.'] }
            ],
            near: { '學費太貴': [0, 'She can guess. 只好打工 says what you have to do.'], '我只好打工': [0, 'Clear. 學費太貴 gives the reason.'], '只好打工': [0, 'Clear. 學費太貴 gives the reason.'], '學費太貴我打工': [0, 'She gets it. 只好 says there is no better way.'], '學費太貴打工': [0, 'She gets it. 只好 says there is no better way.'], '學費太貴我才打工': [0, 'Good too: that is the only reason. 只好 says you have no choice.'], '學費太貴才打工': [0, 'Good too: that is the only reason. 只好 says you have no choice.'] },
            slips: { '打工太貴': ['打工太貴？是我給你錢啊！', 'Dǎgōng tài guì? Shì wǒ gěi nǐ qián a!', 'Working is too expensive? I’m the one paying you!'], '我打工太貴': ['打工太貴？是我給你錢啊！', 'Dǎgōng tài guì? Shì wǒ gěi nǐ qián a!', 'Working is too expensive? I’m the one paying you!'] }
          },
          {
            say: ['你週末都在做什麼？', 'Nǐ zhōumò dōu zài zuò shénme?', 'What do you do on weekends?'],
            goal: 'You’re always either studying or sleeping.',
            tiles: '我/不是/念書/就是/睡覺/不', pins: 'wǒ/bú shì/niànshū/jiùshì/shuìjiào/bù',
            ways: [
              { zh: '我不是念書，就是睡覺。', py: 'Wǒ bú shì niànshū, jiùshì shuìjiào.', p: 'bushi-jiushi', alts: ['不是念書就是睡覺', '我不是睡覺就是念書', '不是睡覺就是念書'], reply: ['那週末可以來上班吧？', 'Nà zhōumò kěyǐ lái shàngbān ba?', 'So you could work on weekends?'] }
            ],
            near: { '念書': [0, 'She gets it. 不是…就是… says it is always one of the two.'], '我念書': [0, 'She gets it. 不是…就是… says it is always one of the two.'], '睡覺念書': [0, 'She gets it. 不是…就是… says it is always one of the two.'], '念書睡覺': [0, 'She gets it. 不是…就是… says it is always one of the two.'], '我念書睡覺': [0, 'She gets it. 不是…就是… says it is always one of the two.'], '我睡覺念書': [0, 'She gets it. 不是…就是… says it is always one of the two.'] },
            slips: { '睡覺': ['一直睡覺？那你一定有空！', 'Yìzhí shuìjiào? Nà nǐ yídìng yǒu kòng!', 'Sleeping all the time? Then you must be free!'], '我睡覺': ['一直睡覺？那你一定有空！', 'Yìzhí shuìjiào? Nà nǐ yídìng yǒu kòng!', 'Sleeping all the time? Then you must be free!'], '我就是睡覺': ['一直睡覺？那你一定有空！', 'Yìzhí shuìjiào? Nà nǐ yídìng yǒu kòng!', 'Sleeping all the time? Then you must be free!'], '就是睡覺': ['一直睡覺？那你一定有空！', 'Yìzhí shuìjiào? Nà nǐ yídìng yǒu kòng!', 'Sleeping all the time? Then you must be free!'], '我不睡覺': ['不睡覺？這樣身體會不好！', 'Bú shuìjiào? Zhèyàng shēntǐ huì bù hǎo!', 'You don’t sleep? That’s bad for you!'], '不睡覺': ['不睡覺？這樣身體會不好！', 'Bú shuìjiào? Zhèyàng shēntǐ huì bù hǎo!', 'You don’t sleep? That’s bad for you!'], '我不是睡覺': ['不睡覺？這樣身體會不好！', 'Bú shuìjiào? Zhèyàng shēntǐ huì bù hǎo!', 'You don’t sleep? That’s bad for you!'], '不是睡覺': ['不睡覺？這樣身體會不好！', 'Bú shuìjiào? Zhèyàng shēntǐ huì bù hǎo!', 'You don’t sleep? That’s bad for you!'], '我不念書': ['不念書？你不是學生嗎？', 'Bú niànshū? Nǐ bú shì xuéshēng ma?', 'You don’t study? Aren’t you a student?'], '不念書': ['不念書？你不是學生嗎？', 'Bú niànshū? Nǐ bú shì xuéshēng ma?', 'You don’t study? Aren’t you a student?'], '我不是念書': ['不念書？你不是學生嗎？', 'Bú niànshū? Nǐ bú shì xuéshēng ma?', 'You don’t study? Aren’t you a student?'], '不是念書': ['不念書？你不是學生嗎？', 'Bú niànshū? Nǐ bú shì xuéshēng ma?', 'You don’t study? Aren’t you a student?'] }
          },
          {
            say: ['這裡客人很多，你可以嗎？', 'Zhèlǐ kèrén hěn duō, nǐ kěyǐ ma?', 'We get a lot of customers here. Can you manage?'],
            goal: 'Promise her: you’ll work hard, or you won’t be nervous.',
            tiles: '我/會/不會/努力/緊張/的', pins: 'wǒ/huì/bú huì/nǔlì/jǐnzhāng/de',
            ways: [
              { zh: '我會努力的。', py: 'Wǒ huì nǔlì de.', p: 'hui-de', alts: ['會努力的'], reply: ['很好！明天開始上班吧。', 'Hěn hǎo! Míngtiān kāishǐ shàngbān ba.', 'Very good! Start tomorrow.'] },
              { zh: '我不會緊張的。', py: 'Wǒ bú huì jǐnzhāng de.', p: 'hui-de', alts: ['不會緊張的'], reply: ['太好了，那明天見！', 'Tài hǎo le, nà míngtiān jiàn!', 'Great, see you tomorrow then!'] }
            ],
            near: { '我會努力': [0, 'Clear. 的 at the end turns it into a promise.'], '會努力': [0, 'Clear. 的 at the end turns it into a promise.'], '我努力': [0, 'Clear. 的 at the end turns it into a promise.'], '努力': [0, 'Clear. 的 at the end turns it into a promise.'], '我不會緊張': [1, 'Clear. 的 at the end turns it into a promise.'], '不會緊張': [1, 'Clear. 的 at the end turns it into a promise.'], '我會': [0, 'Short and natural. 會努力的 is the promise.'], '會': [0, 'Short and natural. 會努力的 is the promise.'] },
            slips: { '我會緊張': ['別緊張，我會教你的！', 'Bié jǐnzhāng, wǒ huì jiāo nǐ de!', 'Don’t be nervous, I’ll teach you!'], '會緊張': ['別緊張，我會教你的！', 'Bié jǐnzhāng, wǒ huì jiāo nǐ de!', 'Don’t be nervous, I’ll teach you!'], '我會緊張的': ['別緊張，我會教你的！', 'Bié jǐnzhāng, wǒ huì jiāo nǐ de!', 'Don’t be nervous, I’ll teach you!'], '會緊張的': ['別緊張，我會教你的！', 'Bié jǐnzhāng, wǒ huì jiāo nǐ de!', 'Don’t be nervous, I’ll teach you!'], '我緊張': ['別緊張，我會教你的！', 'Bié jǐnzhāng, wǒ huì jiāo nǐ de!', 'Don’t be nervous, I’ll teach you!'], '緊張': ['別緊張，我會教你的！', 'Bié jǐnzhāng, wǒ huì jiāo nǐ de!', 'Don’t be nervous, I’ll teach you!'], '我不會努力': ['不努力？那我請別人囉！', 'Bù nǔlì? Nà wǒ qǐng biérén luo!', 'You won’t? Then I’ll hire someone else!'], '不會努力': ['不努力？那我請別人囉！', 'Bù nǔlì? Nà wǒ qǐng biérén luo!', 'You won’t? Then I’ll hire someone else!'], '我不會努力的': ['不努力？那我請別人囉！', 'Bù nǔlì? Nà wǒ qǐng biérén luo!', 'You won’t? Then I’ll hire someone else!'], '不會努力的': ['不努力？那我請別人囉！', 'Bù nǔlì? Nà wǒ qǐng biérén luo!', 'You won’t? Then I’ll hire someone else!'], '我不會': ['不會沒關係，可以學。', 'Bú huì méi guānxi, kěyǐ xué.', 'It’s fine if you can’t, you can learn.'], '不會': ['不會沒關係，可以學。', 'Bú huì méi guānxi, kěyǐ xué.', 'It’s fine if you can’t, you can learn.'] }
          }
        ]
      }
    ]
  },
  {
    id: 'campaign', name: 'CAMPUS VOTE', district: 'LOOKS & VOTES', who: ['雅婷', 'Yǎtíng', 'a candidate for the student council', 'she'], voice: 'zh-TW-HsiaoChenNeural +6Hz +8%',
    confused: [
      ['什麼？我沒聽清楚！', 'Shénme? Wǒ méi tīng qīngchu!', 'What? I didn’t hear clearly!'],
      ['嗯？你的意思是……？', 'Ń? Nǐ de yìsi shì…?', 'Hm? You mean …?'],
      ['再說一次，好嗎？', 'Zài shuō yí cì, hǎo ma?', 'Say it once more, OK?']
    ],
    talks: [
      {
        id: 'election', title: 'ONE DAY TO GO', about: 'Your friend is running for the student council. The vote is tomorrow.',
        turns: [
          {
            say: ['明天就要選舉了！你會支持我嗎？', 'Míngtiān jiùyào xuǎnjǔ le! Nǐ huì zhīchí wǒ ma?', 'The election is tomorrow! Will you support me?'],
            goal: 'Of course: since she’s your friend, you’ll support her.',
            tiles: '既然/你是/我的朋友/我/就/支持你/不', pins: 'jìrán/nǐ shì/wǒ de péngyou/wǒ/jiù/zhīchí nǐ/bù',
            ways: [
              { zh: '既然你是我的朋友，我就支持你。', py: 'Jìrán nǐ shì wǒ de péngyou, wǒ jiù zhīchí nǐ.', p: 'jiran', alts: [], reply: ['太好了！謝謝你！', 'Tài hǎo le! Xièxie nǐ!', 'Wonderful! Thank you!'] }
            ],
            near: { '我支持你': [0, 'Clear. 既然…就… gives your reason as well.'], '支持你': [0, 'Clear. 既然…就… gives your reason as well.'], '我就支持你': [0, 'Clear. 既然…就… gives your reason as well.'], '你是我的朋友我就支持你': [0, 'Clear. 既然 says you both know it already.'], '你是我的朋友我支持你': [0, 'Clear. 既然 says you both know it already.'], '既然你是我的朋友就支持你': [0, 'She gets it. Say who supports her: 我就支持你.'], '你是我的朋友就支持你': [0, 'She gets it. Say who supports her: 我就支持你.'], '既然你是我的朋友我支持你': [0, 'Clear. 既然 usually has 就 in the second half.'] },
            slips: { '我不支持你': ['不支持我？我們不是朋友嗎？', 'Bù zhīchí wǒ? Wǒmen bú shì péngyou ma?', 'You don’t? Aren’t we friends?'], '不支持你': ['不支持我？我們不是朋友嗎？', 'Bù zhīchí wǒ? Wǒmen bú shì péngyou ma?', 'You don’t? Aren’t we friends?'], '我就不支持你': ['不支持我？我們不是朋友嗎？', 'Bù zhīchí wǒ? Wǒmen bú shì péngyou ma?', 'You don’t? Aren’t we friends?'], '既然你是我的朋友我就不支持你': ['不支持我？我們不是朋友嗎？', 'Bù zhīchí wǒ? Wǒmen bú shì péngyou ma?', 'You don’t? Aren’t we friends?'], '既然你是我的朋友我不支持你': ['不支持我？我們不是朋友嗎？', 'Bù zhīchí wǒ? Wǒmen bú shì péngyou ma?', 'You don’t? Aren’t we friends?'], '你是我的朋友我不支持你': ['不支持我？我們不是朋友嗎？', 'Bù zhīchí wǒ? Wǒmen bú shì péngyou ma?', 'You don’t? Aren’t we friends?'], '你是我的朋友我就不支持你': ['不支持我？我們不是朋友嗎？', 'Bù zhīchí wǒ? Wǒmen bú shì péngyou ma?', 'You don’t? Aren’t we friends?'], '你是我的朋友': ['對啊，所以你會投給我吧？', 'Duì a, suǒyǐ nǐ huì tóu gěi wǒ ba?', 'Right, so you’ll vote for me?'] }
          },
          {
            say: ['我們發傳單發了一整天！你累不累？', 'Wǒmen fā chuándān fā le yì zhěng tiān! Nǐ lèi bu lèi?', 'We’ve handed out leaflets all day! Are you tired?'],
            goal: 'Exaggerate: you’re dead tired, or starving.',
            tiles: '我/很/累/餓/死了', pins: 'wǒ/hěn/lèi/è/sǐ le',
            ways: [
              { zh: '我累死了。', py: 'Wǒ lèi sǐ le.', p: 'sile', alts: ['累死了'], reply: ['休息一下吧，我去買咖啡。', 'Xiūxí yíxià ba, wǒ qù mǎi kāfēi.', 'Take a break, I’ll get coffee.'] },
              { zh: '我餓死了。', py: 'Wǒ è sǐ le.', p: 'sile', alts: ['餓死了'], reply: ['我也是！等一下一起去吃飯。', 'Wǒ yě shì! Děng yíxià yìqǐ qù chīfàn.', 'Me too! Let’s go and eat in a bit.'] }
            ],
            near: { '我很累': [0, 'Clear. 累死了 is the strong, casual way.'], '很累': [0, 'Clear. 累死了 is the strong, casual way.'], '累': [0, 'Clear. 累死了 is the strong, casual way.'], '我累': [0, 'Clear. 累死了 is the strong, casual way.'], '我很餓': [1, 'Clear. 餓死了 is the strong, casual way.'], '很餓': [1, 'Clear. 餓死了 is the strong, casual way.'], '餓': [1, 'Clear. 餓死了 is the strong, casual way.'], '我餓': [1, 'Clear. 餓死了 is the strong, casual way.'], '我很累死了': [0, 'She gets it. 死了 is already strong: leave 很 out.'], '很累死了': [0, 'She gets it. 死了 is already strong: leave 很 out.'], '我很餓死了': [1, 'She gets it. 死了 is already strong: leave 很 out.'], '很餓死了': [1, 'She gets it. 死了 is already strong: leave 很 out.'] },
            slips: { '我死了': ['死了？可是你還在說話啊！', 'Sǐ le? Kěshì nǐ hái zài shuōhuà a!', 'Dead? But you’re still talking!'], '死了': ['死了？可是你還在說話啊！', 'Sǐ le? Kěshì nǐ hái zài shuōhuà a!', 'Dead? But you’re still talking!'] }
          },
          {
            say: ['我們還要一張海報，誰來做？', 'Wǒmen hái yào yì zhāng hǎibào, shéi lái zuò?', 'We still need a poster. Who’ll make it?'],
            goal: 'Say whose job it is: yours, or hers.',
            tiles: '由/我/你/來/做/吧', pins: 'yóu/wǒ/nǐ/lái/zuò/ba',
            ways: [
              { zh: '由我來做。', py: 'Yóu wǒ lái zuò.', p: 'you-lai', alts: ['由我來做吧', '由我來', '由我來吧'], reply: ['謝謝！你做的一定很好看。', 'Xièxie! Nǐ zuò de yídìng hěn hǎokàn.', 'Thanks! Yours will surely look great.'] },
              { zh: '由你來做。', py: 'Yóu nǐ lái zuò.', p: 'you-lai', alts: ['由你來做吧', '由你來', '由你來吧'], reply: ['我？可是我畫得很醜！', 'Wǒ? Kěshì wǒ huà de hěn chǒu!', 'Me? But my drawing is ugly!'] }
            ],
            near: { '我來做': [0, 'Natural. 由 makes it sound like a decision.'], '我來': [0, 'Natural. 由 makes it sound like a decision.'], '我做': [0, 'Natural. 由 makes it sound like a decision.'], '我來做吧': [0, 'Natural. 由 makes it sound like a decision.'], '我來吧': [0, 'Natural. 由 makes it sound like a decision.'], '我做吧': [0, 'Natural. 由 makes it sound like a decision.'], '我': [0, 'Natural. 由 makes it sound like a decision.'], '你來做': [1, 'Natural. 由 makes it sound like a decision.'], '你來': [1, 'Natural. 由 makes it sound like a decision.'], '你做': [1, 'Natural. 由 makes it sound like a decision.'], '你來做吧': [1, 'Natural. 由 makes it sound like a decision.'], '你來吧': [1, 'Natural. 由 makes it sound like a decision.'], '你做吧': [1, 'Natural. 由 makes it sound like a decision.'], '你': [1, 'Natural. 由 makes it sound like a decision.'], '由我': [0, 'Short and clear. 由我來做 says it in full.'], '由我吧': [0, 'Short and clear. 由我來做 says it in full.'], '由你': [1, 'Short and clear. 由你來做 says it in full.'], '由你吧': [1, 'Short and clear. 由你來做 says it in full.'], '由我做': [0, 'Clear. 由…來… is the usual pair.'], '由我做吧': [0, 'Clear. 由…來… is the usual pair.'], '由你做': [1, 'Clear. 由…來… is the usual pair.'], '由你做吧': [1, 'Clear. 由…來… is the usual pair.'] },
            slips: {}
          },
          {
            say: ['糟糕，下雨了！你有帶傘嗎？', 'Zāogāo, xiàyǔ le! Nǐ yǒu dài sǎn ma?', 'Oh no, it’s raining! Did you bring an umbrella?'],
            goal: 'If only you’d known it would rain, you’d have brought one.',
            tiles: '早知道/會/不會/下雨/我/就/帶傘了', pins: 'zǎo zhīdào/huì/bú huì/xiàyǔ/wǒ/jiù/dài sǎn le',
            ways: [
              { zh: '早知道會下雨，我就帶傘了。', py: 'Zǎo zhīdào huì xiàyǔ, wǒ jiù dài sǎn le.', p: 'zaozhidao', alts: ['早知道會下雨就帶傘了', '我早知道會下雨就帶傘了', '早知道下雨我就帶傘了', '早知道下雨就帶傘了', '早知道我就帶傘了', '早知道就帶傘了', '我早知道就帶傘了', '早知道下雨我就會帶傘了', '早知道下雨就會帶傘了', '早知道我就會帶傘了', '早知道就會帶傘了'], reply: ['沒關係，我們用跑的吧！', 'Méi guānxi, wǒmen yòng pǎo de ba!', 'Never mind, let’s run for it!'] }
            ],
            near: { '早知道會下雨我帶傘了': [0, 'She gets it. 早知道 needs 就 in the second half.'], '早知道會下雨帶傘了': [0, 'She gets it. 早知道 needs 就 in the second half.'], '早知道下雨我帶傘了': [0, 'She gets it. 早知道 needs 就 in the second half.'], '早知道下雨帶傘了': [0, 'She gets it. 早知道 needs 就 in the second half.'] },
            slips: { '我帶傘了': ['太好了！傘在哪裡？', 'Tài hǎo le! Sǎn zài nǎlǐ?', 'Great! Where is it?'], '帶傘了': ['太好了！傘在哪裡？', 'Tài hǎo le! Sǎn zài nǎlǐ?', 'Great! Where is it?'], '我就帶傘了': ['太好了！傘在哪裡？', 'Tài hǎo le! Sǎn zài nǎlǐ?', 'Great! Where is it?'], '早知道不會下雨我就帶傘了': ['不會下雨？你看外面！', 'Bú huì xiàyǔ? Nǐ kàn wàimiàn!', 'It won’t rain? Look outside!'], '早知道不會下雨就帶傘了': ['不會下雨？你看外面！', 'Bú huì xiàyǔ? Nǐ kàn wàimiàn!', 'It won’t rain? Look outside!'], '我早知道不會下雨就帶傘了': ['不會下雨？你看外面！', 'Bú huì xiàyǔ? Nǐ kàn wàimiàn!', 'It won’t rain? Look outside!'], '我早知道會下雨': ['早就知道了？怎麼不告訴我！', 'Zǎo jiù zhīdào le? Zěnme bú gàosu wǒ!', 'You knew? Why didn’t you tell me!'], '早知道會下雨': ['早就知道了？怎麼不告訴我！', 'Zǎo jiù zhīdào le? Zěnme bú gàosu wǒ!', 'You knew? Why didn’t you tell me!'] }
          }
        ]
      }
    ]
  },
  {
    id: 'stadium', name: 'BALL GAME', district: 'NATIONS & GAMES', who: ['佳佳', 'Jiājiā', 'a friend and a big fan', 'she'], voice: 'zh-TW-HsiaoYuNeural +22Hz +8%',
    confused: [
      ['什麼？太吵了，聽不到！', 'Shénme? Tài chǎo le, tīng bu dào!', 'What? It’s too loud, I can’t hear!'],
      ['啊？你說什麼？', 'Á? Nǐ shuō shénme?', 'Huh? What did you say?'],
      ['大聲一點，再說一次！', 'Dàshēng yìdiǎn, zài shuō yí cì!', 'Louder, say it again!']
    ],
    talks: [
      {
        id: 'game', title: 'LAST INNING', about: 'Your friend has taken you to a baseball game. Her team is just ahead.',
        turns: [
          {
            say: ['今天的比賽好看吧？', 'Jīntiān de bǐsài hǎokàn ba?', 'Today’s game is good, isn’t it?'],
            goal: 'Agree: each game is more exciting than the last.',
            tiles: '比賽/真的/一場比一場/精彩/無聊', pins: 'bǐsài/zhēnde/yì chǎng bǐ yì chǎng/jīngcǎi/wúliáo',
            ways: [
              { zh: '比賽一場比一場精彩。', py: 'Bǐsài yì chǎng bǐ yì chǎng jīngcǎi.', p: 'yi-bi-yi', alts: ['一場比一場精彩', '比賽真的一場比一場精彩', '真的一場比一場精彩'], reply: ['對啊！我每個星期都來看。', 'Duì a! Wǒ měi ge xīngqí dōu lái kàn.', 'Yes! I come every week.'] }
            ],
            near: { '精彩': [0, 'Clear. 一場比一場 says it keeps getting better.'], '真的精彩': [0, 'Clear. 一場比一場 says it keeps getting better.'], '比賽精彩': [0, 'Clear. 一場比一場 says it keeps getting better.'], '比賽真的精彩': [0, 'Clear. 一場比一場 says it keeps getting better.'], '真的比賽精彩': [0, 'Clear. 一場比一場 says it keeps getting better.'], '比賽一場比一場真的精彩': [0, 'She gets it. 真的 goes before 一場比一場.'], '一場比一場真的精彩': [0, 'She gets it. 真的 goes before 一場比一場.'] },
            slips: { '無聊': ['無聊？你在看哪裡啊？', 'Wúliáo? Nǐ zài kàn nǎlǐ a?', 'Boring? Where are you looking?'], '真的無聊': ['無聊？你在看哪裡啊？', 'Wúliáo? Nǐ zài kàn nǎlǐ a?', 'Boring? Where are you looking?'], '比賽無聊': ['無聊？你在看哪裡啊？', 'Wúliáo? Nǐ zài kàn nǎlǐ a?', 'Boring? Where are you looking?'], '比賽真的無聊': ['無聊？你在看哪裡啊？', 'Wúliáo? Nǐ zài kàn nǎlǐ a?', 'Boring? Where are you looking?'], '比賽一場比一場無聊': ['無聊？你在看哪裡啊？', 'Wúliáo? Nǐ zài kàn nǎlǐ a?', 'Boring? Where are you looking?'], '一場比一場無聊': ['無聊？你在看哪裡啊？', 'Wúliáo? Nǐ zài kàn nǎlǐ a?', 'Boring? Where are you looking?'], '比賽真的一場比一場無聊': ['無聊？你在看哪裡啊？', 'Wúliáo? Nǐ zài kàn nǎlǐ a?', 'Boring? Where are you looking?'], '真的一場比一場無聊': ['無聊？你在看哪裡啊？', 'Wúliáo? Nǐ zài kàn nǎlǐ a?', 'Boring? Where are you looking?'] }
          },
          {
            say: ['啊！那個六號又來了！', 'Á! Nàge liù hào yòu lái le!', 'Ah! That number six again!'],
            goal: 'Complain: he fouls, or gets angry, at the slightest thing.',
            tiles: '他/動不動/就/犯規/生氣/了', pins: 'tā/dòng bu dòng/jiù/fànguī/shēngqì/le',
            ways: [
              { zh: '他動不動就犯規。', py: 'Tā dòng bu dòng jiù fànguī.', p: 'dongbudong', alts: ['動不動就犯規'], reply: ['對啊，教練應該換人！', 'Duì a, jiàoliàn yīnggāi huàn rén!', 'Right, the coach should replace him!'] },
              { zh: '他動不動就生氣。', py: 'Tā dòng bu dòng jiù shēngqì.', p: 'dongbudong', alts: ['動不動就生氣'], reply: ['真的！大家都怕他。', 'Zhēnde! Dàjiā dōu pà tā.', 'True! Everyone’s afraid of him.'] }
            ],
            near: { '他犯規': [0, 'Clear. 動不動就 says it happens far too easily.'], '他犯規了': [0, 'Clear. 動不動就 says it happens far too easily.'], '犯規': [0, 'Clear. 動不動就 says it happens far too easily.'], '犯規了': [0, 'Clear. 動不動就 says it happens far too easily.'], '他就犯規': [0, 'Clear. 動不動就 says it happens far too easily.'], '他生氣': [1, 'Clear. 動不動就 says it happens far too easily.'], '他生氣了': [1, 'Clear. 動不動就 says it happens far too easily.'], '生氣': [1, 'Clear. 動不動就 says it happens far too easily.'], '生氣了': [1, 'Clear. 動不動就 says it happens far too easily.'], '他就生氣': [1, 'Clear. 動不動就 says it happens far too easily.'], '動不動他就犯規': [0, 'She gets it. The order is 他 + 動不動就 + 犯規.'], '他就動不動犯規': [0, 'She gets it. The order is 他 + 動不動就 + 犯規.'], '動不動他就生氣': [1, 'She gets it. The order is 他 + 動不動就 + 生氣.'], '他就動不動生氣': [1, 'She gets it. The order is 他 + 動不動就 + 生氣.'], '他動不動犯規': [0, 'She gets it. 動不動 needs 就.'], '動不動犯規': [0, 'She gets it. 動不動 needs 就.'], '他動不動生氣': [1, 'She gets it. 動不動 needs 就.'], '動不動生氣': [1, 'She gets it. 動不動 needs 就.'], '他動不動就犯規了': [0, 'She gets it. It’s a habit, so leave 了 out.'], '動不動就犯規了': [0, 'She gets it. It’s a habit, so leave 了 out.'], '他動不動就生氣了': [1, 'She gets it. It’s a habit, so leave 了 out.'], '動不動就生氣了': [1, 'She gets it. It’s a habit, so leave 了 out.'] },
            slips: {}
          },
          {
            say: ['贏了！七號最後那一球太棒了！', 'Yíng le! Qī hào zuìhòu nà yì qiú tài bàng le!', 'We won! Number seven’s last hit was amazing!'],
            goal: 'If it weren’t for number seven, you’d have lost.',
            tiles: '要不是/七號/我們/就/輸了/贏了', pins: 'yàobúshì/qī hào/wǒmen/jiù/shū le/yíng le',
            ways: [
              { zh: '要不是七號，我們就輸了。', py: 'Yàobúshì qī hào, wǒmen jiù shū le.', p: 'yaobushi', alts: ['要不是七號就輸了', '我們要不是七號就輸了'], reply: ['沒錯！七號是我最喜歡的球員！', 'Méi cuò! Qī hào shì wǒ zuì xǐhuan de qiúyuán!', 'Exactly! Seven is my favourite player!'] }
            ],
            near: { '我們贏了': [0, 'True! 要不是七號 says who made the difference.'], '贏了': [0, 'True! 要不是七號 says who made the difference.'], '我們就贏了': [0, 'True! 要不是七號 says who made the difference.'], '要不是七號我們輸了': [0, 'She gets it. 要不是 needs 就 in the second half.'] },
            slips: { '我們輸了': ['沒有，我們贏了！', 'Méiyǒu, wǒmen yíng le!', 'No, we won!'], '輸了': ['沒有，我們贏了！', 'Méiyǒu, wǒmen yíng le!', 'No, we won!'], '我們就輸了': ['沒有，我們贏了！', 'Méiyǒu, wǒmen yíng le!', 'No, we won!'], '七號輸了': ['沒有，我們贏了！', 'Méiyǒu, wǒmen yíng le!', 'No, we won!'], '七號我們輸了': ['沒有，我們贏了！', 'Méiyǒu, wǒmen yíng le!', 'No, we won!'], '要不是七號我們就贏了': ['可是我們真的贏了啊！', 'Kěshì wǒmen zhēnde yíng le a!', 'But we did win!'], '要不是七號就贏了': ['可是我們真的贏了啊！', 'Kěshì wǒmen zhēnde yíng le a!', 'But we did win!'], '我們要不是七號就贏了': ['可是我們真的贏了啊！', 'Kěshì wǒmen zhēnde yíng le a!', 'But we did win!'], '要不是七號我們贏了': ['可是我們真的贏了啊！', 'Kěshì wǒmen zhēnde yíng le a!', 'But we did win!'] }
          },
          {
            say: ['我好餓！去吃火鍋，誰付錢？', 'Wǒ hǎo è! Qù chī huǒguō, shéi fù qián?', 'I’m so hungry! Let’s get hot pot. Who’s paying?'],
            goal: 'Suggest that each of you pays for yourself.',
            tiles: '我們/各付各的/吧/你/付錢', pins: 'wǒmen/gè fù gè de/ba/nǐ/fù qián',
            ways: [
              { zh: '我們各付各的吧。', py: 'Wǒmen gè fù gè de ba.', p: 'ge-ge', alts: ['各付各的吧', '我們各付各的', '各付各的'], reply: ['好，這樣最公平。走吧！', 'Hǎo, zhèyàng zuì gōngpíng. Zǒu ba!', 'OK, that’s the fairest. Let’s go!'] }
            ],
            near: {},
            slips: { '你付錢': ['我？上次也是我付的！', 'Wǒ? Shàng cì yě shì wǒ fù de!', 'Me? I paid last time too!'], '你付錢吧': ['我？上次也是我付的！', 'Wǒ? Shàng cì yě shì wǒ fù de!', 'Me? I paid last time too!'], '你': ['我？上次也是我付的！', 'Wǒ? Shàng cì yě shì wǒ fù de!', 'Me? I paid last time too!'], '我們付錢': ['當然是我們，可是誰先付？', 'Dāngrán shì wǒmen, kěshì shéi xiān fù?', 'Us, of course, but who pays first?'], '我們付錢吧': ['當然是我們，可是誰先付？', 'Dāngrán shì wǒmen, kěshì shéi xiān fù?', 'Us, of course, but who pays first?'] }
          }
        ]
      }
    ]
  },
  {
    id: 'airport', name: 'AIRPORT', district: 'FEASTS & TRIPS', who: ['小雲', 'Xiǎoyún', 'a friend you travel with', 'she'], voice: 'zh-TW-HsiaoYuNeural +4Hz +2%',
    confused: [
      ['你說什麼？我在聽廣播。', 'Nǐ shuō shénme? Wǒ zài tīng guǎngbò.', 'What did you say? I was listening to the announcement.'],
      ['咦？我不懂。', 'Yí? Wǒ bù dǒng.', 'Huh? I don’t understand.'],
      ['慢一點，再說一次。', 'Màn yìdiǎn, zài shuō yí cì.', 'Slower, say it again.']
    ],
    talks: [
      {
        id: 'gate', title: 'OFF TO THE ISLAND', about: 'You’re flying out for the holiday. Your friend is still in the shops.',
        turns: [
          {
            say: ['等等，我還想買一點東西。', 'Děngděng, wǒ hái xiǎng mǎi yìdiǎn dōngxi.', 'Wait, I still want to buy a few things.'],
            goal: 'Warn her: if you don’t go now, it’ll be too late.',
            tiles: '我們/再不走/再不買/就/來不及了', pins: 'wǒmen/zài bù zǒu/zài bù mǎi/jiù/lái bu jí le',
            ways: [
              { zh: '再不走就來不及了。', py: 'Zài bù zǒu jiù lái bu jí le.', p: 'zaibu', alts: ['我們再不走就來不及了', '再不走我們就來不及了'], reply: ['好啦好啦，走吧！', 'Hǎo la hǎo la, zǒu ba!', 'All right, all right, let’s go!'] }
            ],
            near: { '來不及了': [0, 'Clear, but it sounds as if it’s already too late. 再不走就… is a warning.'], '我們來不及了': [0, 'Clear, but it sounds as if it’s already too late. 再不走就… is a warning.'], '就來不及了': [0, 'Clear, but it sounds as if it’s already too late. 再不走就… is a warning.'], '我們就來不及了': [0, 'Clear, but it sounds as if it’s already too late. 再不走就… is a warning.'], '再不走來不及了': [0, 'She gets it. 再不 needs 就 in the second half.'], '我們再不走來不及了': [0, 'She gets it. 再不 needs 就 in the second half.'], '再不走我們來不及了': [0, 'She gets it. 再不 needs 就 in the second half.'] },
            slips: { '再不買就來不及了': ['對啊，所以我要快點買！', 'Duì a, suǒyǐ wǒ yào kuài diǎn mǎi!', 'Right, so I have to buy quickly!'], '我們再不買就來不及了': ['對啊，所以我要快點買！', 'Duì a, suǒyǐ wǒ yào kuài diǎn mǎi!', 'Right, so I have to buy quickly!'], '再不買我們就來不及了': ['對啊，所以我要快點買！', 'Duì a, suǒyǐ wǒ yào kuài diǎn mǎi!', 'Right, so I have to buy quickly!'], '再不買來不及了': ['對啊，所以我要快點買！', 'Duì a, suǒyǐ wǒ yào kuài diǎn mǎi!', 'Right, so I have to buy quickly!'], '我們再不買來不及了': ['對啊，所以我要快點買！', 'Duì a, suǒyǐ wǒ yào kuài diǎn mǎi!', 'Right, so I have to buy quickly!'] }
          },
          {
            say: ['我的護照在這裡。你的呢？', 'Wǒ de hùzhào zài zhèlǐ. Nǐ de ne?', 'I have my passport here. And yours?'],
            goal: 'You can’t find it! Could it be at home, or lost?',
            tiles: '難道/我的/護照/在家裡/丟了/嗎', pins: 'nándào/wǒ de/hùzhào/zài jiālǐ/diū le/ma',
            ways: [
              { zh: '難道我的護照在家裡嗎？', py: 'Nándào wǒ de hùzhào zài jiālǐ ma?', p: 'nandao', alts: ['我的護照難道在家裡嗎', '難道護照在家裡嗎', '難道在家裡嗎', '難道我的護照在家裡', '難道在家裡', '難道護照在家裡', '難道我的在家裡嗎', '護照難道在家裡嗎', '我的難道在家裡嗎', '我的護照難道在家裡', '護照難道在家裡', '我的難道在家裡', '難道我的在家裡'], reply: ['別緊張，先看看你的包包。', 'Bié jǐnzhāng, xiān kànkan nǐ de bāobao.', 'Don’t panic, look in your bag first.'] },
              { zh: '難道我的護照丟了嗎？', py: 'Nándào wǒ de hùzhào diū le ma?', p: 'nandao', alts: ['我的護照難道丟了嗎', '難道護照丟了嗎', '難道丟了嗎', '難道我的護照丟了', '難道丟了', '難道護照丟了', '難道我的丟了嗎', '護照難道丟了嗎', '我的難道丟了嗎', '我的護照難道丟了', '護照難道丟了', '我的難道丟了', '難道我的丟了'], reply: ['沒丟！在你的手上啊！', 'Méi diū! Zài nǐ de shǒu shàng a!', 'It’s not lost! It’s in your hand!'] }
            ],
            near: { '我的護照在家裡嗎': [0, 'She gets it. 難道 says you can’t believe it.'], '我的護照在家裡': [0, 'She gets it. 難道 says you can’t believe it.'], '護照在家裡': [0, 'She gets it. 難道 says you can’t believe it.'], '在家裡': [0, 'She gets it. 難道 says you can’t believe it.'], '我的在家裡': [0, 'She gets it. 難道 says you can’t believe it.'], '護照在家裡嗎': [0, 'She gets it. 難道 says you can’t believe it.'], '在家裡嗎': [0, 'She gets it. 難道 says you can’t believe it.'], '我的在家裡嗎': [0, 'She gets it. 難道 says you can’t believe it.'], '我的護照丟了': [1, 'She gets it. 難道 says you can’t believe it.'], '護照丟了': [1, 'She gets it. 難道 says you can’t believe it.'], '丟了': [1, 'She gets it. 難道 says you can’t believe it.'], '我的丟了': [1, 'She gets it. 難道 says you can’t believe it.'], '我的護照丟了嗎': [1, 'She gets it. 難道 says you can’t believe it.'], '護照丟了嗎': [1, 'She gets it. 難道 says you can’t believe it.'], '丟了嗎': [1, 'She gets it. 難道 says you can’t believe it.'], '我的丟了嗎': [1, 'She gets it. 難道 says you can’t believe it.'] },
            slips: {}
          },
          {
            say: ['到了以後，我們先做什麼？', 'Dào le yǐhòu, wǒmen xiān zuò shénme?', 'What shall we do first when we get there?'],
            goal: 'While the weather’s good, go to the beach, or take photos.',
            tiles: '趁/天氣好/我們/先/去海邊/去拍照', pins: 'chèn/tiānqì hǎo/wǒmen/xiān/qù hǎibiān/qù pāizhào',
            ways: [
              { zh: '趁天氣好，我們先去海邊。', py: 'Chèn tiānqì hǎo, wǒmen xiān qù hǎibiān.', p: 'chenzhe', alts: ['趁天氣好先去海邊', '趁天氣好去海邊', '趁天氣好我們去海邊', '我們趁天氣好先去海邊', '我們趁天氣好去海邊', '我們先趁天氣好去海邊', '先趁天氣好去海邊', '趁天氣好我們先去海邊去拍照', '趁天氣好先去海邊去拍照', '趁天氣好去海邊去拍照', '趁天氣好我們去海邊去拍照'], reply: ['好主意！我帶了游泳衣。', 'Hǎo zhǔyi! Wǒ dài le yóuyǒngyī.', 'Good idea! I’ve brought my swimsuit.'] },
              { zh: '趁天氣好，我們先去拍照。', py: 'Chèn tiānqì hǎo, wǒmen xiān qù pāizhào.', p: 'chenzhe', alts: ['趁天氣好先去拍照', '趁天氣好去拍照', '趁天氣好我們去拍照', '我們趁天氣好先去拍照', '我們趁天氣好去拍照', '我們先趁天氣好去拍照', '先趁天氣好去拍照'], reply: ['好啊，你幫我拍，我幫你拍！', 'Hǎo a, nǐ bāng wǒ pāi, wǒ bāng nǐ pāi!', 'Sure, you take mine and I take yours!'] }
            ],
            near: { '我們先去海邊': [0, 'Clear. 趁天氣好 says why now.'], '先去海邊': [0, 'Clear. 趁天氣好 says why now.'], '去海邊': [0, 'Clear. 趁天氣好 says why now.'], '我們去海邊': [0, 'Clear. 趁天氣好 says why now.'], '我們先去拍照': [1, 'Clear. 趁天氣好 says why now.'], '先去拍照': [1, 'Clear. 趁天氣好 says why now.'], '去拍照': [1, 'Clear. 趁天氣好 says why now.'], '我們去拍照': [1, 'Clear. 趁天氣好 says why now.'], '天氣好我們先去海邊': [0, 'She gets it. 趁 says: use it before it changes.'], '天氣好先去海邊': [0, 'She gets it. 趁 says: use it before it changes.'], '天氣好我們去海邊': [0, 'She gets it. 趁 says: use it before it changes.'], '天氣好去海邊': [0, 'She gets it. 趁 says: use it before it changes.'], '天氣好我們先去拍照': [1, 'She gets it. 趁 says: use it before it changes.'], '天氣好先去拍照': [1, 'She gets it. 趁 says: use it before it changes.'], '天氣好我們去拍照': [1, 'She gets it. 趁 says: use it before it changes.'], '天氣好去拍照': [1, 'She gets it. 趁 says: use it before it changes.'] },
            slips: {}
          },
          {
            say: ['我去洗手間，你在這裡等我。', 'Wǒ qù xǐshǒujiān, nǐ zài zhèlǐ děng wǒ.', 'I’m going to the restroom. Wait for me here.'],
            goal: 'Ask her to buy you some water while she’s at it.',
            tiles: '你/順便/幫我/買水/換錢/好嗎', pins: 'nǐ/shùnbiàn/bāng wǒ/mǎi shuǐ/huàn qián/hǎo ma',
            ways: [
              { zh: '你順便幫我買水，好嗎？', py: 'Nǐ shùnbiàn bāng wǒ mǎi shuǐ, hǎo ma?', p: 'shunbian', alts: ['順便幫我買水好嗎', '順便幫我買水', '你順便幫我買水'], reply: ['沒問題，你要冰的嗎？', 'Méi wèntí, nǐ yào bīng de ma?', 'No problem. Do you want it cold?'] }
            ],
            near: { '幫我買水': [0, 'Clear. 順便 says it’s on her way.'], '你幫我買水': [0, 'Clear. 順便 says it’s on her way.'], '幫我買水好嗎': [0, 'Clear. 順便 says it’s on her way.'], '你幫我買水好嗎': [0, 'Clear. 順便 says it’s on her way.'], '幫我順便買水': [0, 'Clear. 順便 usually comes before 幫我.'], '你幫我順便買水': [0, 'Clear. 順便 usually comes before 幫我.'], '幫我順便買水好嗎': [0, 'Clear. 順便 usually comes before 幫我.'], '你幫我順便買水好嗎': [0, 'Clear. 順便 usually comes before 幫我.'] },
            slips: { '順便幫我換錢': ['換錢？銀行在另一邊啊！', 'Huàn qián? Yínháng zài lìng yì biān a!', 'Change money? The bank is on the other side!'], '你順便幫我換錢': ['換錢？銀行在另一邊啊！', 'Huàn qián? Yínháng zài lìng yì biān a!', 'Change money? The bank is on the other side!'], '順便幫我換錢好嗎': ['換錢？銀行在另一邊啊！', 'Huàn qián? Yínháng zài lìng yì biān a!', 'Change money? The bank is on the other side!'], '你順便幫我換錢好嗎': ['換錢？銀行在另一邊啊！', 'Huàn qián? Yínháng zài lìng yì biān a!', 'Change money? The bank is on the other side!'], '幫我換錢': ['換錢？銀行在另一邊啊！', 'Huàn qián? Yínháng zài lìng yì biān a!', 'Change money? The bank is on the other side!'], '你幫我換錢': ['換錢？銀行在另一邊啊！', 'Huàn qián? Yínháng zài lìng yì biān a!', 'Change money? The bank is on the other side!'], '幫我換錢好嗎': ['換錢？銀行在另一邊啊！', 'Huàn qián? Yínháng zài lìng yì biān a!', 'Change money? The bank is on the other side!'], '你幫我換錢好嗎': ['換錢？銀行在另一邊啊！', 'Huàn qián? Yínháng zài lìng yì biān a!', 'Change money? The bank is on the other side!'], '你順便買水': ['我不渴。還是你要喝？', 'Wǒ bù kě. Háishì nǐ yào hē?', 'I’m not thirsty. Or do you want some?'], '順便買水': ['我不渴。還是你要喝？', 'Wǒ bù kě. Háishì nǐ yào hē?', 'I’m not thirsty. Or do you want some?'], '你買水': ['我不渴。還是你要喝？', 'Wǒ bù kě. Háishì nǐ yào hē?', 'I’m not thirsty. Or do you want some?'], '買水': ['我不渴。還是你要喝？', 'Wǒ bù kě. Háishì nǐ yào hē?', 'I’m not thirsty. Or do you want some?'], '你順便買水好嗎': ['我不渴。還是你要喝？', 'Wǒ bù kě. Háishì nǐ yào hē?', 'I’m not thirsty. Or do you want some?'], '順便買水好嗎': ['我不渴。還是你要喝？', 'Wǒ bù kě. Háishì nǐ yào hē?', 'I’m not thirsty. Or do you want some?'], '你買水好嗎': ['我不渴。還是你要喝？', 'Wǒ bù kě. Háishì nǐ yào hē?', 'I’m not thirsty. Or do you want some?'], '買水好嗎': ['我不渴。還是你要喝？', 'Wǒ bù kě. Háishì nǐ yào hē?', 'I’m not thirsty. Or do you want some?'] }
          }
        ]
      }
    ]
  },
  {
    id: 'backstage', name: 'BACKSTAGE', district: 'STAGE & STROLLS', who: ['麗麗', 'Lìlì', 'she runs the student show', 'she'], voice: 'zh-TW-HsiaoYuNeural +16Hz +6%',
    confused: [
      ['什麼？音樂太大聲了！', 'Shénme? Yīnyuè tài dàshēng le!', 'What? The music is too loud!'],
      ['我沒聽懂，再說一次！', 'Wǒ méi tīngdǒng, zài shuō yí cì!', 'I didn’t get that, say it again!'],
      ['咦？你是說……？', 'Yí? Nǐ shì shuō…?', 'Huh? You mean …?']
    ],
    talks: [
      {
        id: 'show', title: 'FIVE MINUTES TO GO', about: 'The New Year show starts in five minutes, and you’re dancing in it.',
        turns: [
          {
            say: ['你怎麼現在才來？', 'Nǐ zěnme xiànzài cái lái?', 'Why are you only here now?'],
            goal: 'Explain: there was no bus, so you had to take a taxi, or walk.',
            tiles: '沒有公車/我/不得不/坐計程車/走路/來', pins: 'méiyǒu gōngchē/wǒ/bùdébù/zuò jìchéngchē/zǒulù/lái',
            ways: [
              { zh: '沒有公車，我不得不坐計程車來。', py: 'Méiyǒu gōngchē, wǒ bùdébù zuò jìchéngchē lái.', p: 'budebu', alts: ['沒有公車我不得不坐計程車', '我不得不坐計程車來', '我不得不坐計程車', '沒有公車不得不坐計程車來', '沒有公車不得不坐計程車'], reply: ['還好你到了，快去換衣服！', 'Hái hǎo nǐ dào le, kuài qù huàn yīfú!', 'Good thing you’re here. Quick, go and change!'] },
              { zh: '沒有公車，我不得不走路來。', py: 'Méiyǒu gōngchē, wǒ bùdébù zǒulù lái.', p: 'budebu', alts: ['沒有公車我不得不走路', '我不得不走路來', '我不得不走路', '沒有公車不得不走路來', '沒有公車不得不走路'], reply: ['走路？那你先喝一點水！', 'Zǒulù? Nà nǐ xiān hē yìdiǎn shuǐ!', 'You walked? Drink some water first!'] }
            ],
            near: { '沒有公車': [0, 'Clear. 不得不 tells her what you had to do.'], '我坐計程車來': [0, 'Clear. 不得不 says you had no choice.'], '坐計程車來': [0, 'Clear. 不得不 says you had no choice.'], '沒有公車我坐計程車來': [0, 'Clear. 不得不 says you had no choice.'], '沒有公車我坐計程車': [0, 'Clear. 不得不 says you had no choice.'], '我坐計程車': [0, 'Clear. 不得不 says you had no choice.'], '坐計程車': [0, 'Clear. 不得不 says you had no choice.'], '我走路來': [1, 'Clear. 不得不 says you had no choice.'], '走路來': [1, 'Clear. 不得不 says you had no choice.'], '沒有公車我走路來': [1, 'Clear. 不得不 says you had no choice.'], '沒有公車我走路': [1, 'Clear. 不得不 says you had no choice.'], '我走路': [1, 'Clear. 不得不 says you had no choice.'], '走路': [1, 'Clear. 不得不 says you had no choice.'] },
            slips: {}
          },
          {
            say: ['你化妝化好了嗎？', 'Nǐ huàzhuāng huà hǎo le ma?', 'Have you finished your makeup?'],
            goal: 'Say with relief that it’s done at last.',
            tiles: '總算/化/好/了/還沒', pins: 'zǒngsuàn/huà/hǎo/le/hái méi',
            ways: [
              { zh: '總算化好了！', py: 'Zǒngsuàn huà hǎo le!', p: 'zongsuan', alts: ['總算好了'], reply: ['真漂亮！鏡子在那裡。', 'Zhēn piàoliang! Jìngzi zài nàlǐ.', 'Beautiful! The mirror is over there.'] }
            ],
            near: { '化好了': [0, 'Clear. 總算 adds the relief: at last!'], '好了': [0, 'Clear. 總算 adds the relief: at last!'] },
            slips: { '還沒': ['還沒？只有五分鐘了！', 'Hái méi? Zhǐ yǒu wǔ fēnzhōng le!', 'Not yet? There are only five minutes left!'], '還沒化': ['還沒？只有五分鐘了！', 'Hái méi? Zhǐ yǒu wǔ fēnzhōng le!', 'Not yet? There are only five minutes left!'], '還沒好': ['還沒？只有五分鐘了！', 'Hái méi? Zhǐ yǒu wǔ fēnzhōng le!', 'Not yet? There are only five minutes left!'], '還沒化好': ['還沒？只有五分鐘了！', 'Hái méi? Zhǐ yǒu wǔ fēnzhōng le!', 'Not yet? There are only five minutes left!'] }
          },
          {
            say: ['觀眾很多，你緊張嗎？', 'Guānzhòng hěn duō, nǐ jǐnzhāng ma?', 'It’s a big audience. Are you nervous?'],
            goal: 'Admit it: you can’t stop sweating.',
            tiles: '我/流汗/流/個不停/說/笑', pins: 'wǒ/liúhàn/liú/ge bù tíng/shuō/xiào',
            ways: [
              { zh: '我流汗流個不停。', py: 'Wǒ liúhàn liú ge bù tíng.', p: 'ge-buting', alts: ['流汗流個不停'], reply: ['別怕，你跳得很好！', 'Bié pà, nǐ tiào de hěn hǎo!', 'Don’t be afraid, you dance well!'] }
            ],
            near: { '我流汗': [0, 'Clear. 流個不停 says it won’t stop.'], '流汗': [0, 'Clear. 流個不停 says it won’t stop.'], '我流個不停': [0, 'She can guess. Say what: 流汗流個不停.'], '流個不停': [0, 'She can guess. Say what: 流汗流個不停.'], '我流汗個不停': [0, 'She gets it. Say the verb again: 流汗流個不停.'], '流汗個不停': [0, 'She gets it. Say the verb again: 流汗流個不停.'] },
            slips: { '我笑個不停': ['緊張還笑？你真有趣！', 'Jǐnzhāng hái xiào? Nǐ zhēn yǒuqù!', 'Laughing when you’re nervous? You’re funny!'], '笑個不停': ['緊張還笑？你真有趣！', 'Jǐnzhāng hái xiào? Nǐ zhēn yǒuqù!', 'Laughing when you’re nervous? You’re funny!'], '我說個不停': ['那上台別說話，跳舞就好！', 'Nà shàngtái bié shuōhuà, tiàowǔ jiù hǎo!', 'Then don’t talk on stage, just dance!'], '說個不停': ['那上台別說話，跳舞就好！', 'Nà shàngtái bié shuōhuà, tiàowǔ jiù hǎo!', 'Then don’t talk on stage, just dance!'], '我笑': ['笑一笑很好，觀眾喜歡！', 'Xiào yi xiào hěn hǎo, guānzhòng xǐhuan!', 'A smile is good, the audience likes it!'], '笑': ['笑一笑很好，觀眾喜歡！', 'Xiào yi xiào hěn hǎo, guānzhòng xǐhuan!', 'A smile is good, the audience likes it!'] }
          },
          {
            say: ['你看，校長來了！', 'Nǐ kàn, xiàozhǎng lái le!', 'Look, the head of the school is here!'],
            goal: 'You’re amazed: he actually came, or he can actually dance.',
            tiles: '他/居然/來了/會/不會/跳舞', pins: 'tā/jūrán/lái le/huì/bú huì/tiàowǔ',
            ways: [
              { zh: '他居然來了！', py: 'Tā jūrán lái le!', p: 'juran', alts: ['居然來了'], reply: ['對啊！他說要跟我們一起上台。', 'Duì a! Tā shuō yào gēn wǒmen yìqǐ shàngtái.', 'Yes! He says he’ll go on stage with us.'] },
              { zh: '他居然會跳舞！', py: 'Tā jūrán huì tiàowǔ!', p: 'juran', alts: ['居然會跳舞', '他居然跳舞', '居然跳舞'], reply: ['他年輕的時候常常跳！', 'Tā niánqīng de shíhou chángcháng tiào!', 'He danced a lot when he was young!'] }
            ],
            near: { '他來了': [0, 'True. 居然 shows you didn’t expect it.'], '來了': [0, 'True. 居然 shows you didn’t expect it.'], '他會跳舞': [1, 'True. 居然 shows you didn’t expect it.'], '會跳舞': [1, 'True. 居然 shows you didn’t expect it.'], '他跳舞': [1, 'True. 居然 shows you didn’t expect it.'], '跳舞': [1, 'True. 居然 shows you didn’t expect it.'] },
            slips: { '他不會跳舞': ['誰說的？你看，他在跳！', 'Shéi shuō de? Nǐ kàn, tā zài tiào!', 'Who says so? Look, he’s dancing!'], '不會跳舞': ['誰說的？你看，他在跳！', 'Shéi shuō de? Nǐ kàn, tā zài tiào!', 'Who says so? Look, he’s dancing!'], '他居然不會跳舞': ['誰說的？你看，他在跳！', 'Shéi shuō de? Nǐ kàn, tā zài tiào!', 'Who says so? Look, he’s dancing!'], '居然不會跳舞': ['誰說的？你看，他在跳！', 'Shéi shuō de? Nǐ kàn, tā zài tiào!', 'Who says so? Look, he’s dancing!'] }
          }
        ]
      }
    ]
  },
  {
    id: 'cinema', name: 'CINEMA', district: 'SCREEN & STORY', who: ['小芳', 'Xiǎofāng', 'a friend who loves films', 'she'], voice: 'zh-TW-HsiaoChenNeural +10Hz +4%',
    confused: [
      ['噓，小聲一點。你說什麼？', 'Xū, xiǎoshēng yìdiǎn. Nǐ shuō shénme?', 'Shh, a bit quieter. What did you say?'],
      ['嗯？我聽不懂。', 'Ń? Wǒ tīng bu dǒng.', 'Hm? I don’t understand.'],
      ['再說一次，好嗎？', 'Zài shuō yí cì, hǎo ma?', 'Say it once more, OK?']
    ],
    talks: [
      {
        id: 'film', title: 'FRIDAY NIGHT', about: 'You and a friend are choosing a film. The evening has some surprises.',
        turns: [
          {
            say: ['我們看恐怖片，好不好？', 'Wǒmen kàn kǒngbùpiàn, hǎo bu hǎo?', 'Let’s watch a horror film, OK?'],
            goal: 'Better a comedy, so you can sleep tonight.',
            tiles: '看喜劇/看恐怖片/吧/免得/我/睡不著', pins: 'kàn xǐjù/kàn kǒngbùpiàn/ba/miǎnde/wǒ/shuì bu zháo',
            ways: [
              { zh: '看喜劇吧，免得我睡不著。', py: 'Kàn xǐjù ba, miǎnde wǒ shuì bu zháo.', p: 'miande', alts: ['看喜劇吧免得睡不著', '看喜劇免得我睡不著', '看喜劇免得睡不著', '我看喜劇吧免得睡不著', '我看喜劇免得睡不著'], reply: ['哈哈，你很怕鬼嗎？好吧！', 'Hāha, nǐ hěn pà guǐ ma? Hǎo ba!', 'Haha, are you afraid of ghosts? All right!'] }
            ],
            near: { '看喜劇吧': [0, 'Clear. 免得我睡不著 says why.'], '看喜劇': [0, 'Clear. 免得我睡不著 says why.'], '我看喜劇': [0, 'Clear. 免得我睡不著 says why.'], '我看喜劇吧': [0, 'Clear. 免得我睡不著 says why.'], '我睡不著': [0, 'She can guess. Start with your idea: 看喜劇吧.'], '睡不著': [0, 'She can guess. Start with your idea: 看喜劇吧.'], '免得我睡不著': [0, 'She can guess. First say what to do: 看喜劇吧.'], '免得睡不著': [0, 'She can guess. First say what to do: 看喜劇吧.'] },
            slips: { '看恐怖片吧免得我睡不著': ['看恐怖片可以睡覺？你好奇怪！', 'Kàn kǒngbùpiàn kěyǐ shuìjiào? Nǐ hǎo qíguài!', 'Horror films help you sleep? How strange!'], '看恐怖片吧免得睡不著': ['看恐怖片可以睡覺？你好奇怪！', 'Kàn kǒngbùpiàn kěyǐ shuìjiào? Nǐ hǎo qíguài!', 'Horror films help you sleep? How strange!'], '看恐怖片免得我睡不著': ['看恐怖片可以睡覺？你好奇怪！', 'Kàn kǒngbùpiàn kěyǐ shuìjiào? Nǐ hǎo qíguài!', 'Horror films help you sleep? How strange!'], '看恐怖片免得睡不著': ['看恐怖片可以睡覺？你好奇怪！', 'Kàn kǒngbùpiàn kěyǐ shuìjiào? Nǐ hǎo qíguài!', 'Horror films help you sleep? How strange!'], '我看恐怖片吧免得睡不著': ['看恐怖片可以睡覺？你好奇怪！', 'Kàn kǒngbùpiàn kěyǐ shuìjiào? Nǐ hǎo qíguài!', 'Horror films help you sleep? How strange!'], '我看恐怖片免得睡不著': ['看恐怖片可以睡覺？你好奇怪！', 'Kàn kǒngbùpiàn kěyǐ shuìjiào? Nǐ hǎo qíguài!', 'Horror films help you sleep? How strange!'], '看恐怖片吧': ['真的嗎？你上次怕得一直叫！', 'Zhēnde ma? Nǐ shàng cì pà de yìzhí jiào!', 'Really? Last time you kept screaming!'], '看恐怖片': ['真的嗎？你上次怕得一直叫！', 'Zhēnde ma? Nǐ shàng cì pà de yìzhí jiào!', 'Really? Last time you kept screaming!'], '我看恐怖片': ['真的嗎？你上次怕得一直叫！', 'Zhēnde ma? Nǐ shàng cì pà de yìzhí jiào!', 'Really? Last time you kept screaming!'], '我看恐怖片吧': ['真的嗎？你上次怕得一直叫！', 'Zhēnde ma? Nǐ shàng cì pà de yìzhí jiào!', 'Really? Last time you kept screaming!'] }
          },
          {
            say: ['人好多！要不要買最貴的位子？', 'Rén hǎo duō! Yào bu yào mǎi zuì guì de wèizi?', 'It’s crowded! Shall we get the most expensive seats?'],
            goal: 'No need: these are fine, why spend so much?',
            tiles: '這裡/就好/何必/花/那麼多錢/時間', pins: 'zhèlǐ/jiù hǎo/hébì/huā/nàme duō qián/shíjiān',
            ways: [
              { zh: '這裡就好，何必花那麼多錢？', py: 'Zhèlǐ jiù hǎo, hébì huā nàme duō qián?', p: 'hebi', alts: ['何必花那麼多錢'], reply: ['也對，省錢可以買爆米花！', 'Yě duì, shěngqián kěyǐ mǎi bàomǐhuā!', 'True, then we can buy popcorn!'] }
            ],
            near: { '這裡就好': [0, 'Clear. 何必花那麼多錢 adds the reason.'] },
            slips: { '何必花時間': ['時間？電影就要開始了！', 'Shíjiān? Diànyǐng jiùyào kāishǐ le!', 'Time? The film is about to start!'], '這裡就好何必花時間': ['時間？電影就要開始了！', 'Shíjiān? Diànyǐng jiùyào kāishǐ le!', 'Time? The film is about to start!'], '花那麼多錢': ['很貴，對不對？那你想坐哪裡？', 'Hěn guì, duì bu duì? Nà nǐ xiǎng zuò nǎlǐ?', 'Expensive, right? So where do you want to sit?'], '這裡花那麼多錢': ['很貴，對不對？那你想坐哪裡？', 'Hěn guì, duì bu duì? Nà nǐ xiǎng zuò nǎlǐ?', 'Expensive, right? So where do you want to sit?'] }
          },
          {
            say: ['大家都說這部電影好看。你覺得呢？', 'Dàjiā dōu shuō zhè bù diànyǐng hǎokàn. Nǐ juéde ne?', 'Everyone says this film is good. What do you think?'],
            goal: 'They were right: it really is good, or funny.',
            tiles: '果然/很/不/好看/好笑', pins: 'guǒrán/hěn/bù/hǎokàn/hǎoxiào',
            ways: [
              { zh: '果然很好看！', py: 'Guǒrán hěn hǎokàn!', p: 'guoran', alts: ['果然好看'], reply: ['對啊，難怪得獎了。', 'Duì a, nánguài déjiǎng le.', 'Yes, no wonder it won an award.'] },
              { zh: '果然很好笑！', py: 'Guǒrán hěn hǎoxiào!', p: 'guoran', alts: ['果然好笑'], reply: ['我也笑個不停！', 'Wǒ yě xiào ge bù tíng!', 'I couldn’t stop laughing either!'] }
            ],
            near: { '很好看': [0, 'Clear. 果然 says it’s as good as you’d heard.'], '好看': [0, 'Clear. 果然 says it’s as good as you’d heard.'], '很好笑': [1, 'Clear. 果然 says it’s as funny as you’d heard.'], '好笑': [1, 'Clear. 果然 says it’s as funny as you’d heard.'] },
            slips: { '果然不好看': ['不會吧？你剛剛都哭了！', 'Bú huì ba? Nǐ gānggāng dōu kū le!', 'No way! You were crying just now!'], '不好看': ['不會吧？你剛剛都哭了！', 'Bú huì ba? Nǐ gānggāng dōu kū le!', 'No way! You were crying just now!'], '果然很不好看': ['不會吧？你剛剛都哭了！', 'Bú huì ba? Nǐ gānggāng dōu kū le!', 'No way! You were crying just now!'], '很不好看': ['不會吧？你剛剛都哭了！', 'Bú huì ba? Nǐ gānggāng dōu kū le!', 'No way! You were crying just now!'], '果然不好笑': ['可是你一直在笑啊！', 'Kěshì nǐ yìzhí zài xiào a!', 'But you were laughing the whole time!'], '不好笑': ['可是你一直在笑啊！', 'Kěshì nǐ yìzhí zài xiào a!', 'But you were laughing the whole time!'], '果然很不好笑': ['可是你一直在笑啊！', 'Kěshì nǐ yìzhí zài xiào a!', 'But you were laughing the whole time!'], '很不好笑': ['可是你一直在笑啊！', 'Kěshì nǐ yìzhí zài xiào a!', 'But you were laughing the whole time!'] }
          },
          {
            say: ['啊，有人一直講電話！', 'Á, yǒurén yìzhí jiǎng diànhuà!', 'Ugh, someone keeps talking on the phone!'],
            goal: 'It’s too loud: you can’t go on watching.',
            tiles: '太吵了/我/看/不/得/下去', pins: 'tài chǎo le/wǒ/kàn/bu/de/xiàqù',
            ways: [
              { zh: '太吵了，我看不下去。', py: 'Tài chǎo le, wǒ kàn bu xiàqù.', p: 'xiaqu', alts: ['我看不下去', '看不下去', '太吵了看不下去'], reply: ['我去請他小聲一點。', 'Wǒ qù qǐng tā xiǎoshēng yìdiǎn.', 'I’ll go and ask him to be quieter.'] }
            ],
            near: { '太吵了': [0, 'Clear. 看不下去 says you can’t go on.'], '我太吵了': [0, 'Clear. 看不下去 says you can’t go on.'], '太吵了我不看': [0, 'She gets it. 看不下去 says you can’t go on, not that you won’t.'], '太吵了不看': [0, 'She gets it. 看不下去 says you can’t go on, not that you won’t.'], '我不看': [0, 'She gets it. 看不下去 says you can’t go on, not that you won’t.'], '不看': [0, 'She gets it. 看不下去 says you can’t go on, not that you won’t.'], '太吵了我不看下去': [0, 'She gets it. 不 goes in the middle: 看不下去.'], '太吵了不看下去': [0, 'She gets it. 不 goes in the middle: 看不下去.'], '我不看下去': [0, 'She gets it. 不 goes in the middle: 看不下去.'], '不看下去': [0, 'She gets it. 不 goes in the middle: 看不下去.'] },
            slips: { '我看得下去': ['你還看得下去？你真厲害！', 'Nǐ hái kàn de xiàqù? Nǐ zhēn lìhài!', 'You can go on watching? Impressive!'], '看得下去': ['你還看得下去？你真厲害！', 'Nǐ hái kàn de xiàqù? Nǐ zhēn lìhài!', 'You can go on watching? Impressive!'], '太吵了我看得下去': ['你還看得下去？你真厲害！', 'Nǐ hái kàn de xiàqù? Nǐ zhēn lìhài!', 'You can go on watching? Impressive!'], '太吵了看得下去': ['你還看得下去？你真厲害！', 'Nǐ hái kàn de xiàqù? Nǐ zhēn lìhài!', 'You can go on watching? Impressive!'], '我看下去': ['你還看得下去？你真厲害！', 'Nǐ hái kàn de xiàqù? Nǐ zhēn lìhài!', 'You can go on watching? Impressive!'], '看下去': ['你還看得下去？你真厲害！', 'Nǐ hái kàn de xiàqù? Nǐ zhēn lìhài!', 'You can go on watching? Impressive!'], '太吵了我看下去': ['你還看得下去？你真厲害！', 'Nǐ hái kàn de xiàqù? Nǐ zhēn lìhài!', 'You can go on watching? Impressive!'], '太吵了看下去': ['你還看得下去？你真厲害！', 'Nǐ hái kàn de xiàqù? Nǐ zhēn lìhài!', 'You can go on watching? Impressive!'] }
          }
        ]
      }
    ]
  },
  {
    id: 'gallery', name: 'ART MUSEUM', district: 'ARTS & HABITS', who: ['林小姐', 'Lín xiǎojiě', 'a guide at the museum', 'she'], voice: 'zh-TW-HsiaoChenNeural -6Hz -2%',
    confused: [
      ['不好意思，請再說一次。', 'Bù hǎoyìsi, qǐng zài shuō yí cì.', 'Excuse me, please say that again.'],
      ['嗯？我不太懂。', 'Ń? Wǒ bú tài dǒng.', 'Hm? I don’t quite understand.'],
      ['您的意思是……？', 'Nín de yìsi shì…?', 'You mean …?']
    ],
    talks: [
      {
        id: 'tour', title: 'THE QUIET ROOMS', about: 'You’re visiting an art museum with a friend. The guide comes over.',
        turns: [
          {
            say: ['不好意思，請問您是記者嗎？', 'Bù hǎoyìsi, qǐngwèn nín shì jìzhě ma?', 'Excuse me, are you a reporter?'],
            goal: 'You once were a reporter, or once studied art.',
            tiles: '我/曾經/是/記者/學過/藝術', pins: 'wǒ/céngjīng/shì/jìzhě/xué guo/yìshù',
            ways: [
              { zh: '我曾經是記者。', py: 'Wǒ céngjīng shì jìzhě.', p: 'cengjing', alts: ['曾經是記者'], reply: ['難怪您問了這麼多問題！', 'Nánguài nín wèn le zhème duō wèntí!', 'No wonder you’ve asked so many questions!'] },
              { zh: '我曾經學過藝術。', py: 'Wǒ céngjīng xué guo yìshù.', p: 'cengjing', alts: ['曾經學過藝術'], reply: ['真的？那您一定會喜歡這裡。', 'Zhēnde? Nà nín yídìng huì xǐhuan zhèlǐ.', 'Really? Then you’ll surely like it here.'] }
            ],
            near: { '我是記者': [0, 'That says you are one now. 曾經 puts it in the past.'], '是記者': [0, 'That says you are one now. 曾經 puts it in the past.'], '記者': [0, 'That says you are one now. 曾經 puts it in the past.'], '我學過藝術': [1, 'Clear. 曾經 underlines that it was once.'], '學過藝術': [1, 'Clear. 曾經 underlines that it was once.'] },
            slips: { '我是藝術': ['您是藝術？哈哈，您真有趣！', 'Nín shì yìshù? Hāha, nín zhēn yǒuqù!', 'You are art? Haha, you’re funny!'], '是藝術': ['您是藝術？哈哈，您真有趣！', 'Nín shì yìshù? Hāha, nín zhēn yǒuqù!', 'You are art? Haha, you’re funny!'], '藝術': ['您是藝術？哈哈，您真有趣！', 'Nín shì yìshù? Hāha, nín zhēn yǒuqù!', 'You are art? Haha, you’re funny!'], '我曾經是藝術': ['您是藝術？哈哈，您真有趣！', 'Nín shì yìshù? Hāha, nín zhēn yǒuqù!', 'You are art? Haha, you’re funny!'], '曾經是藝術': ['您是藝術？哈哈，您真有趣！', 'Nín shì yìshù? Hāha, nín zhēn yǒuqù!', 'You are art? Haha, you’re funny!'] }
          },
          {
            say: ['您的朋友在拍照。這樣可以嗎？', 'Nín de péngyou zài pāizhào. Zhèyàng kěyǐ ma?', 'Your friend is taking photos. Is that all right?'],
            goal: 'You’ve read the sign: by the rules, no photos here.',
            tiles: '按照規定/按照計畫/這裡/不能/要/拍照', pins: 'ànzhào guīdìng/ànzhào jìhuà/zhèlǐ/bù néng/yào/pāizhào',
            ways: [
              { zh: '按照規定，這裡不能拍照。', py: 'Ànzhào guīdìng, zhèlǐ bù néng pāizhào.', p: 'anzhao', alts: ['按照規定不能拍照', '這裡按照規定不能拍照'], reply: ['對，謝謝您！請告訴您的朋友。', 'Duì, xièxie nín! Qǐng gàosu nín de péngyou.', 'Right, thank you! Please tell your friend.'] }
            ],
            near: { '這裡不能拍照': [0, 'Clear. 按照規定 says who decided that.'], '不能拍照': [0, 'Clear. 按照規定 says who decided that.'] },
            slips: { '按照計畫這裡要拍照': ['計畫？誰的計畫？', 'Jìhuà? Shéi de jìhuà?', 'A plan? Whose plan?'], '按照計畫要拍照': ['計畫？誰的計畫？', 'Jìhuà? Shéi de jìhuà?', 'A plan? Whose plan?'], '這裡按照計畫要拍照': ['計畫？誰的計畫？', 'Jìhuà? Shéi de jìhuà?', 'A plan? Whose plan?'], '按照計畫這裡不能拍照': ['不是計畫，是規定。', 'Bú shì jìhuà, shì guīdìng.', 'It’s not a plan, it’s a rule.'], '按照計畫不能拍照': ['不是計畫，是規定。', 'Bú shì jìhuà, shì guīdìng.', 'It’s not a plan, it’s a rule.'], '這裡按照計畫不能拍照': ['不是計畫，是規定。', 'Bú shì jìhuà, shì guīdìng.', 'It’s not a plan, it’s a rule.'], '按照規定這裡要拍照': ['不是要拍，是不能拍！', 'Bú shì yào pāi, shì bù néng pāi!', 'Not “must”, “must not”!'], '按照規定要拍照': ['不是要拍，是不能拍！', 'Bú shì yào pāi, shì bù néng pāi!', 'Not “must”, “must not”!'], '這裡按照規定要拍照': ['不是要拍，是不能拍！', 'Bú shì yào pāi, shì bù néng pāi!', 'Not “must”, “must not”!'], '這裡要拍照': ['不是要拍，是不能拍！', 'Bú shì yào pāi, shì bù néng pāi!', 'Not “must”, “must not”!'], '要拍照': ['不是要拍，是不能拍！', 'Bú shì yào pāi, shì bù néng pāi!', 'Not “must”, “must not”!'] }
          },
          {
            say: ['您覺得傳統藝術無聊嗎？', 'Nín juéde chuántǒng yìshù wúliáo ma?', 'Do you find traditional art boring?'],
            goal: 'Give an example: take this picture, it’s very interesting.',
            tiles: '拿/這張畫/來說/就/很/有趣/無聊', pins: 'ná/zhè zhāng huà/láishuō/jiù/hěn/yǒuqù/wúliáo',
            ways: [
              { zh: '拿這張畫來說，就很有趣。', py: 'Ná zhè zhāng huà láishuō, jiù hěn yǒuqù.', p: 'na-laishuo', alts: ['拿這張畫來說很有趣'], reply: ['您的眼光真好！它三百歲了。', 'Nín de yǎnguāng zhēn hǎo! Tā sānbǎi suì le.', 'You have a good eye! It’s three hundred years old.'] }
            ],
            near: { '這張畫很有趣': [0, 'Clear. 拿…來說 makes it an example.'], '這張畫就很有趣': [0, 'Clear. 拿…來說 makes it an example.'], '很有趣': [0, 'Clear. Give an example: 拿這張畫來說.'], '有趣': [0, 'Clear. Give an example: 拿這張畫來說.'], '拿這張畫來說有趣': [0, 'She gets it. An adjective needs 很: 很有趣.'], '拿這張畫來說就有趣': [0, 'She gets it. An adjective needs 很: 很有趣.'], '這張畫來說很有趣': [0, 'She gets it. The frame starts with 拿.'], '這張畫來說就很有趣': [0, 'She gets it. The frame starts with 拿.'] },
            slips: { '拿這張畫來說很無聊': ['啊……這是我最喜歡的畫。', 'Á… zhè shì wǒ zuì xǐhuan de huà.', 'Oh … this is my favourite picture.'], '拿這張畫來說就很無聊': ['啊……這是我最喜歡的畫。', 'Á… zhè shì wǒ zuì xǐhuan de huà.', 'Oh … this is my favourite picture.'], '這張畫很無聊': ['啊……這是我最喜歡的畫。', 'Á… zhè shì wǒ zuì xǐhuan de huà.', 'Oh … this is my favourite picture.'], '這張畫就很無聊': ['啊……這是我最喜歡的畫。', 'Á… zhè shì wǒ zuì xǐhuan de huà.', 'Oh … this is my favourite picture.'], '很無聊': ['啊……這是我最喜歡的畫。', 'Á… zhè shì wǒ zuì xǐhuan de huà.', 'Oh … this is my favourite picture.'], '無聊': ['啊……這是我最喜歡的畫。', 'Á… zhè shì wǒ zuì xǐhuan de huà.', 'Oh … this is my favourite picture.'], '拿這張畫': ['不行！畫不能拿走！', 'Bùxíng! Huà bù néng ná zǒu!', 'No! You can’t take the picture away!'], '就拿這張畫': ['不行！畫不能拿走！', 'Bùxíng! Huà bù néng ná zǒu!', 'No! You can’t take the picture away!'] }
          },
          {
            say: ['對不起，三樓今天沒開。', 'Duìbuqǐ, sān lóu jīntiān méi kāi.', 'I’m sorry, the third floor is closed today.'],
            goal: 'Sigh: so you came, or waited, for nothing.',
            tiles: '我/白/來/等/了/又', pins: 'wǒ/bái/lái/děng/le/yòu',
            ways: [
              { zh: '我白來了。', py: 'Wǒ bái lái le.', p: 'bai-v', alts: ['白來了', '我又白來了', '又白來了'], reply: ['真對不起，這張票送給您。', 'Zhēn duìbuqǐ, zhè zhāng piào sòng gěi nín.', 'I’m very sorry. Here’s a free ticket.'] },
              { zh: '我白等了。', py: 'Wǒ bái děng le.', p: 'bai-v', alts: ['白等了', '我又白等了', '又白等了'], reply: ['二樓也很好看，我帶您去！', 'Èr lóu yě hěn hǎokàn, wǒ dài nín qù!', 'The second floor is lovely too, I’ll take you!'] }
            ],
            near: { '我來了': [0, 'Add 白 to say it was for nothing: 我白來了.'], '來了': [0, 'Add 白 to say it was for nothing: 我白來了.'], '我等了': [1, 'Add 白 to say it was for nothing: 我白等了.'], '等了': [1, 'Add 白 to say it was for nothing: 我白等了.'], '我白來': [0, 'She gets it. 了 at the end: it has happened.'], '白來': [0, 'She gets it. 了 at the end: it has happened.'], '我白等': [1, 'She gets it. 了 at the end: it has happened.'], '白等': [1, 'She gets it. 了 at the end: it has happened.'] },
            slips: { '我又來了': ['歡迎您再來！', 'Huānyíng nín zài lái!', 'You’re welcome to come again!'], '又來了': ['歡迎您再來！', 'Huānyíng nín zài lái!', 'You’re welcome to come again!'] }
          }
        ]
      }
    ]
  },
  {
    id: 'cafe', name: 'CAFÉ', district: 'HEARTS & HOMES', who: ['曉雯', 'Xiǎowén', 'an old friend', 'she'], voice: 'zh-TW-HsiaoYuNeural -6Hz -4%',
    confused: [
      ['嗯？什麼意思？', 'Ń? Shénme yìsi?', 'Hm? What do you mean?'],
      ['我沒聽懂，你再說一次。', 'Wǒ méi tīngdǒng, nǐ zài shuō yí cì.', 'I didn’t get it, say it again.'],
      ['唉，我現在腦子很亂。你說什麼？', 'Ài, wǒ xiànzài nǎozi hěn luàn. Nǐ shuō shénme?', 'Oh, my head’s a mess right now. What did you say?']
    ],
    talks: [
      {
        id: 'breakup', title: 'A LONG COFFEE', about: 'Your friend has just broken up with her boyfriend. She needs to talk.',
        turns: [
          {
            say: ['我們天天吵架，怎麼辦？', 'Wǒmen tiāntiān chǎojià, zěnme bàn?', 'We argue every day. What should I do?'],
            goal: 'Rather than argue every day, better break up, or talk it over.',
            tiles: '與其/天天吵架/不如/分手/好好談一談/結婚', pins: 'yǔqí/tiāntiān chǎojià/bùrú/fēnshǒu/hǎohǎo tán yi tán/jiéhūn',
            ways: [
              { zh: '與其天天吵架，不如分手。', py: 'Yǔqí tiāntiān chǎojià, bùrú fēnshǒu.', p: 'yuqi-buru', alts: [], reply: ['其實，我們昨天分手了。', 'Qíshí, wǒmen zuótiān fēnshǒu le.', 'Actually, we broke up yesterday.'] },
              { zh: '與其天天吵架，不如好好談一談。', py: 'Yǔqí tiāntiān chǎojià, bùrú hǎohǎo tán yi tán.', p: 'yuqi-buru', alts: [], reply: ['我們談過了，也沒有用。', 'Wǒmen tán guo le, yě méiyǒu yòng.', 'We did talk. It didn’t help.'] }
            ],
            near: { '分手': [0, 'Clear. 與其… names what you’d give up.'], '不如分手': [0, 'Clear. 與其… names what you’d give up.'], '好好談一談': [1, 'Clear. 與其… names what you’d give up.'], '不如好好談一談': [1, 'Clear. 與其… names what you’d give up.'], '天天吵架不如分手': [0, 'Clear. 與其 opens the comparison.'], '天天吵架不如好好談一談': [1, 'Clear. 與其 opens the comparison.'] },
            slips: { '與其天天吵架不如結婚': ['結婚？那會吵得更厲害！', 'Jiéhūn? Nà huì chǎo de gèng lìhài!', 'Get married? Then we’d argue even more!'], '不如結婚': ['結婚？那會吵得更厲害！', 'Jiéhūn? Nà huì chǎo de gèng lìhài!', 'Get married? Then we’d argue even more!'], '結婚': ['結婚？那會吵得更厲害！', 'Jiéhūn? Nà huì chǎo de gèng lìhài!', 'Get married? Then we’d argue even more!'], '天天吵架不如結婚': ['結婚？那會吵得更厲害！', 'Jiéhūn? Nà huì chǎo de gèng lìhài!', 'Get married? Then we’d argue even more!'], '與其分手不如天天吵架': ['還要吵？我累死了！', 'Hái yào chǎo? Wǒ lèi sǐ le!', 'Go on arguing? I’m exhausted!'], '分手不如天天吵架': ['還要吵？我累死了！', 'Hái yào chǎo? Wǒ lèi sǐ le!', 'Go on arguing? I’m exhausted!'], '天天吵架': ['還要吵？我累死了！', 'Hái yào chǎo? Wǒ lèi sǐ le!', 'Go on arguing? I’m exhausted!'], '與其分手不如結婚': ['跟他結婚？你在開玩笑吧！', 'Gēn tā jiéhūn? Nǐ zài kāi wánxiào ba!', 'Marry him? You must be joking!'], '分手不如結婚': ['跟他結婚？你在開玩笑吧！', 'Gēn tā jiéhūn? Nǐ zài kāi wánxiào ba!', 'Marry him? You must be joking!'], '與其分手不如好好談一談': ['太晚了，我們已經分手了。', 'Tài wǎn le, wǒmen yǐjīng fēnshǒu le.', 'Too late, we’ve already broken up.'], '分手不如好好談一談': ['太晚了，我們已經分手了。', 'Tài wǎn le, wǒmen yǐjīng fēnshǒu le.', 'Too late, we’ve already broken up.'] }
          },
          {
            say: ['他騙了我三次！你會原諒他嗎？', 'Tā piàn le wǒ sān cì! Nǐ huì yuánliàng tā ma?', 'He lied to me three times! Would you forgive him?'],
            goal: 'No: even if he apologizes, you wouldn’t forgive him.',
            tiles: '即使/他道歉/我/也/會/不會/原諒他', pins: 'jíshǐ/tā dàoqiàn/wǒ/yě/huì/bú huì/yuánliàng tā',
            ways: [
              { zh: '即使他道歉，我也不會原諒他。', py: 'Jíshǐ tā dàoqiàn, wǒ yě bú huì yuánliàng tā.', p: 'jishi-ye', alts: [], reply: ['你說得對，他太過分了！', 'Nǐ shuō de duì, tā tài guòfèn le!', 'You’re right, he went too far!'] }
            ],
            near: { '我不會原諒他': [0, 'Clear. 即使…也… makes it stronger.'], '不會原諒他': [0, 'Clear. 即使…也… makes it stronger.'], '不會': [0, 'Clear. 即使…也… makes it stronger.'], '我不會': [0, 'Clear. 即使…也… makes it stronger.'], '即使他道歉我不會原諒他': [0, 'She gets it. The full pair is 即使…，我也….'], '即使他道歉也不會原諒他': [0, 'She gets it. The full pair is 即使…，我也….'], '他道歉我也不會原諒他': [0, 'Clear. 即使 says “even if”: he hasn’t yet.'] },
            slips: { '我會原諒他': ['你人太好了，我做不到。', 'Nǐ rén tài hǎo le, wǒ zuò bu dào.', 'You’re too kind. I couldn’t.'], '會原諒他': ['你人太好了，我做不到。', 'Nǐ rén tài hǎo le, wǒ zuò bu dào.', 'You’re too kind. I couldn’t.'], '會': ['你人太好了，我做不到。', 'Nǐ rén tài hǎo le, wǒ zuò bu dào.', 'You’re too kind. I couldn’t.'], '我會': ['你人太好了，我做不到。', 'Nǐ rén tài hǎo le, wǒ zuò bu dào.', 'You’re too kind. I couldn’t.'], '我也會原諒他': ['你人太好了，我做不到。', 'Nǐ rén tài hǎo le, wǒ zuò bu dào.', 'You’re too kind. I couldn’t.'], '也會原諒他': ['你人太好了，我做不到。', 'Nǐ rén tài hǎo le, wǒ zuò bu dào.', 'You’re too kind. I couldn’t.'], '即使他道歉我也會原諒他': ['等一下，你會還是不會？', 'Děng yíxià, nǐ huì háishì bú huì?', 'Wait, would you or wouldn’t you?'], '他道歉我也會原諒他': ['等一下，你會還是不會？', 'Děng yíxià, nǐ huì háishì bú huì?', 'Wait, would you or wouldn’t you?'], '即使他道歉我會原諒他': ['等一下，你會還是不會？', 'Děng yíxià, nǐ huì háishì bú huì?', 'Wait, would you or wouldn’t you?'], '即使他道歉也會原諒他': ['等一下，你會還是不會？', 'Děng yíxià, nǐ huì háishì bú huì?', 'Wait, would you or wouldn’t you?'], '他道歉我會原諒他': ['等一下，你會還是不會？', 'Děng yíxià, nǐ huì háishì bú huì?', 'Wait, would you or wouldn’t you?'] }
          },
          {
            say: ['他剛剛又打電話來了！', 'Tā gānggāng yòu dǎ diànhuà lái le!', 'He just called again!'],
            goal: 'Tell her what to say: “I never want to see you again!”',
            tiles: '我/再也不/想/看到/你/他/了', pins: 'wǒ/zài yě bù/xiǎng/kàndào/nǐ/tā/le',
            ways: [
              { zh: '我再也不想看到你了！', py: 'Wǒ zài yě bù xiǎng kàndào nǐ le!', p: 'zaiyebu', alts: ['再也不想看到你了'], reply: ['好！我就這樣告訴他！', 'Hǎo! Wǒ jiù zhèyàng gàosu tā!', 'Good! That’s what I’ll tell him!'] }
            ],
            near: { '我再也不想看到他了': [0, 'That’s about him. To say it to him, use 你.'], '再也不想看到他了': [0, 'That’s about him. To say it to him, use 你.'], '我再也不想看到他': [0, 'That’s about him. To say it to him: 你, and 了 at the end.'], '再也不想看到他': [0, 'That’s about him. To say it to him: 你, and 了 at the end.'], '我再也不想看到你': [0, 'Clear. 再也不 usually ends with 了.'], '再也不想看到你': [0, 'Clear. 再也不 usually ends with 了.'] },
            slips: { '我想看到你': ['跟他這樣說？他馬上就會來！', 'Gēn tā zhèyàng shuō? Tā mǎshàng jiù huì lái!', 'Say that to him? He’d come right away!'], '想看到你': ['跟他這樣說？他馬上就會來！', 'Gēn tā zhèyàng shuō? Tā mǎshàng jiù huì lái!', 'Say that to him? He’d come right away!'], '我想看到他': ['你想他？我可不想！', 'Nǐ xiǎng tā? Wǒ kě bù xiǎng!', 'You miss him? I certainly don’t!'], '想看到他': ['你想他？我可不想！', 'Nǐ xiǎng tā? Wǒ kě bù xiǎng!', 'You miss him? I certainly don’t!'], '我想他了': ['你想他？我可不想！', 'Nǐ xiǎng tā? Wǒ kě bù xiǎng!', 'You miss him? I certainly don’t!'], '想他了': ['你想他？我可不想！', 'Nǐ xiǎng tā? Wǒ kě bù xiǎng!', 'You miss him? I certainly don’t!'], '我想他': ['你想他？我可不想！', 'Nǐ xiǎng tā? Wǒ kě bù xiǎng!', 'You miss him? I certainly don’t!'], '想他': ['你想他？我可不想！', 'Nǐ xiǎng tā? Wǒ kě bù xiǎng!', 'You miss him? I certainly don’t!'], '我想你了': ['不行，他會以為我還愛他！', 'Bùxíng, tā huì yǐwéi wǒ hái ài tā!', 'No, he’d think I still love him!'], '想你了': ['不行，他會以為我還愛他！', 'Bùxíng, tā huì yǐwéi wǒ hái ài tā!', 'No, he’d think I still love him!'], '我想你': ['不行，他會以為我還愛他！', 'Bùxíng, tā huì yǐwéi wǒ hái ài tā!', 'No, he’d think I still love him!'], '想你': ['不行，他會以為我還愛他！', 'Bùxíng, tā huì yǐwéi wǒ hái ài tā!', 'No, he’d think I still love him!'] }
          },
          {
            say: ['我想去海邊走走。你呢？', 'Wǒ xiǎng qù hǎibiān zǒu zǒu. Nǐ ne?', 'I’d like to go for a walk by the sea. How about you?'],
            goal: 'You’re dying to go too: right now.',
            tiles: '我/恨不得/現在/明天/就/去/回家', pins: 'wǒ/hènbude/xiànzài/míngtiān/jiù/qù/huí jiā',
            ways: [
              { zh: '我恨不得現在就去！', py: 'Wǒ hènbude xiànzài jiù qù!', p: 'henbude', alts: ['恨不得現在就去', '我恨不得現在去', '恨不得現在去'], reply: ['那我們走吧！謝謝你陪我。', 'Nà wǒmen zǒu ba! Xièxie nǐ péi wǒ.', 'Then let’s go! Thank you for being here.'] }
            ],
            near: { '我現在就去': [0, 'Clear. 恨不得 shows how much you want it.'], '現在就去': [0, 'Clear. 恨不得 shows how much you want it.'], '我現在去': [0, 'Clear. 恨不得 shows how much you want it.'], '現在去': [0, 'Clear. 恨不得 shows how much you want it.'], '我去': [0, 'Clear. 恨不得 shows how much you want it.'], '去': [0, 'Clear. 恨不得 shows how much you want it.'], '我恨不得去': [0, 'Clear. 現在就 makes it urgent.'], '恨不得去': [0, 'Clear. 現在就 makes it urgent.'], '我恨不得明天就去': [0, 'Clear, but that is tomorrow. Right now is 現在就去.'], '恨不得明天就去': [0, 'Clear, but that is tomorrow. Right now is 現在就去.'], '我明天去': [0, 'Clear, but that is tomorrow. Right now is 現在就去.'], '明天去': [0, 'Clear, but that is tomorrow. Right now is 現在就去.'], '我明天就去': [0, 'Clear, but that is tomorrow. Right now is 現在就去.'], '明天就去': [0, 'Clear, but that is tomorrow. Right now is 現在就去.'], '我恨不得明天去': [0, 'Clear, but that is tomorrow. Right now is 現在就去.'], '恨不得明天去': [0, 'Clear, but that is tomorrow. Right now is 現在就去.'] },
            slips: { '我恨不得現在就回家': ['回家？你不想陪我嗎？', 'Huí jiā? Nǐ bù xiǎng péi wǒ ma?', 'Go home? Don’t you want to keep me company?'], '恨不得現在就回家': ['回家？你不想陪我嗎？', 'Huí jiā? Nǐ bù xiǎng péi wǒ ma?', 'Go home? Don’t you want to keep me company?'], '我現在就回家': ['回家？你不想陪我嗎？', 'Huí jiā? Nǐ bù xiǎng péi wǒ ma?', 'Go home? Don’t you want to keep me company?'], '現在就回家': ['回家？你不想陪我嗎？', 'Huí jiā? Nǐ bù xiǎng péi wǒ ma?', 'Go home? Don’t you want to keep me company?'], '我恨不得回家': ['回家？你不想陪我嗎？', 'Huí jiā? Nǐ bù xiǎng péi wǒ ma?', 'Go home? Don’t you want to keep me company?'], '恨不得回家': ['回家？你不想陪我嗎？', 'Huí jiā? Nǐ bù xiǎng péi wǒ ma?', 'Go home? Don’t you want to keep me company?'], '我回家': ['回家？你不想陪我嗎？', 'Huí jiā? Nǐ bù xiǎng péi wǒ ma?', 'Go home? Don’t you want to keep me company?'], '回家': ['回家？你不想陪我嗎？', 'Huí jiā? Nǐ bù xiǎng péi wǒ ma?', 'Go home? Don’t you want to keep me company?'], '我現在回家': ['回家？你不想陪我嗎？', 'Huí jiā? Nǐ bù xiǎng péi wǒ ma?', 'Go home? Don’t you want to keep me company?'], '現在回家': ['回家？你不想陪我嗎？', 'Huí jiā? Nǐ bù xiǎng péi wǒ ma?', 'Go home? Don’t you want to keep me company?'], '我恨不得現在回家': ['回家？你不想陪我嗎？', 'Huí jiā? Nǐ bù xiǎng péi wǒ ma?', 'Go home? Don’t you want to keep me company?'], '恨不得現在回家': ['回家？你不想陪我嗎？', 'Huí jiā? Nǐ bù xiǎng péi wǒ ma?', 'Go home? Don’t you want to keep me company?'] }
          }
        ]
      }
    ]
  },
  {
    id: 'roadside', name: 'ROADSIDE', district: 'PRICES & ROADS', who: ['李警官', 'Lǐ jǐngguān', 'a traffic police officer', 'she'], voice: 'zh-TW-HsiaoChenNeural -10Hz +2%',
    confused: [
      ['請說清楚一點。', 'Qǐng shuō qīngchu yìdiǎn.', 'Please speak more clearly.'],
      ['什麼？我聽不懂。', 'Shénme? Wǒ tīng bu dǒng.', 'What? I don’t understand.'],
      ['不要緊張，再說一次。', 'Búyào jǐnzhāng, zài shuō yí cì.', 'Don’t be nervous. Say it again.']
    ],
    talks: [
      {
        id: 'ticket', title: 'PULLED OVER', about: 'You’re on your scooter and a police officer waves you to the side.',
        turns: [
          {
            say: ['你好，你知道你騎得多快嗎？', 'Nǐ hǎo, nǐ zhīdào nǐ qí de duō kuài ma?', 'Hello. Do you know how fast you were riding?'],
            goal: 'Explain why you rode fast: a friend is ill, or you’re late.',
            tiles: '我/之所以/騎得很快/是因為/朋友生病了/遲到了', pins: 'wǒ/zhīsuǒyǐ/qí de hěn kuài/shì yīnwèi/péngyou shēngbìng le/chídào le',
            ways: [
              { zh: '我之所以騎得很快，是因為朋友生病了。', py: 'Wǒ zhīsuǒyǐ qí de hěn kuài, shì yīnwèi péngyou shēngbìng le.', p: 'suoyi-shi', alts: ['之所以騎得很快是因為朋友生病了'], reply: ['我懂，可是超速很危險。', 'Wǒ dǒng, kěshì chāosù hěn wéixiǎn.', 'I understand, but speeding is dangerous.'] },
              { zh: '我之所以騎得很快，是因為遲到了。', py: 'Wǒ zhīsuǒyǐ qí de hěn kuài, shì yīnwèi chídào le.', p: 'suoyi-shi', alts: ['之所以騎得很快是因為我遲到了', '之所以騎得很快是因為遲到了'], reply: ['慢一點，總比出車禍好。', 'Màn yìdiǎn, zǒng bǐ chū chēhuò hǎo.', 'Better slow than in an accident.'] }
            ],
            near: { '是因為朋友生病了': [0, 'Clear. 之所以… names what you’re explaining.'], '朋友生病了': [0, 'Clear. 之所以… names what you’re explaining.'], '是因為我遲到了': [1, 'Clear. 之所以… names what you’re explaining.'], '是因為遲到了': [1, 'Clear. 之所以… names what you’re explaining.'], '我遲到了': [1, 'Clear. 之所以… names what you’re explaining.'], '遲到了': [1, 'Clear. 之所以… names what you’re explaining.'], '我騎得很快是因為朋友生病了': [0, 'Clear. 之所以 makes it more formal.'], '騎得很快是因為朋友生病了': [0, 'Clear. 之所以 makes it more formal.'], '我騎得很快是因為遲到了': [1, 'Clear. 之所以 makes it more formal.'], '騎得很快是因為我遲到了': [1, 'Clear. 之所以 makes it more formal.'], '騎得很快是因為遲到了': [1, 'Clear. 之所以 makes it more formal.'] },
            slips: { '我騎得很快': ['我知道，我看到了！為什麼？', 'Wǒ zhīdào, wǒ kàndào le! Wèishénme?', 'I know, I saw it! Why?'], '騎得很快': ['我知道，我看到了！為什麼？', 'Wǒ zhīdào, wǒ kàndào le! Wèishénme?', 'I know, I saw it! Why?'], '我之所以遲到了是因為騎得很快': ['騎得快，所以遲到？你說反了吧？', 'Qí de kuài, suǒyǐ chídào? Nǐ shuō fǎn le ba?', 'Fast, and so late? Isn’t that the wrong way round?'], '我遲到了是因為騎得很快': ['騎得快，所以遲到？你說反了吧？', 'Qí de kuài, suǒyǐ chídào? Nǐ shuō fǎn le ba?', 'Fast, and so late? Isn’t that the wrong way round?'] }
          },
          {
            say: ['你的駕照呢？', 'Nǐ de jiàzhào ne?', 'And your license?'],
            goal: 'You’ve looked everywhere: with a lot of trouble, you found it.',
            tiles: '我/好不容易/才/找到/沒/了', pins: 'wǒ/hǎobùróngyì/cái/zhǎodào/méi/le',
            ways: [
              { zh: '我好不容易才找到。', py: 'Wǒ hǎobùróngyì cái zhǎodào.', p: 'haoburongyi', alts: ['好不容易才找到', '我好不容易找到了', '好不容易找到了', '我好不容易找到', '好不容易找到'], reply: ['謝謝。下次放在容易找的地方。', 'Xièxie. Xià cì fàng zài róngyì zhǎo de dìfāng.', 'Thank you. Next time, put it somewhere easy to find.'] }
            ],
            near: { '我找到了': [0, 'Clear. 好不容易 says how hard it was.'], '找到了': [0, 'Clear. 好不容易 says how hard it was.'], '我好不容易才找到了': [0, 'She gets it. With 才, leave 了 out.'], '好不容易才找到了': [0, 'She gets it. With 才, leave 了 out.'] },
            slips: { '我沒找到': ['沒找到？你有駕照吧？', 'Méi zhǎodào? Nǐ yǒu jiàzhào ba?', 'You didn’t find it? You do have one, don’t you?'], '沒找到': ['沒找到？你有駕照吧？', 'Méi zhǎodào? Nǐ yǒu jiàzhào ba?', 'You didn’t find it? You do have one, don’t you?'] }
          },
          {
            say: ['停車也要小心。這裡可以停嗎？', 'Tíngchē yě yào xiǎoxīn. Zhèlǐ kěyǐ tíng ma?', 'Mind where you park, too. Can you park here?'],
            goal: 'You know the rule: unless there’s a parking space, you can’t.',
            tiles: '除非/有停車位/沒有停車位/否則/不能停/可以停', pins: 'chúfēi/yǒu tíngchēwèi/méiyǒu tíngchēwèi/fǒuzé/bù néng tíng/kěyǐ tíng',
            ways: [
              { zh: '除非有停車位，否則不能停。', py: 'Chúfēi yǒu tíngchēwèi, fǒuzé bù néng tíng.', p: 'chufei', alts: ['除非有停車位不能停'], reply: ['沒錯。人行道上也不行。', 'Méi cuò. Rénxíngdào shàng yě bùxíng.', 'Correct. Not on the sidewalk either.'] }
            ],
            near: { '不能停': [0, 'Right. 除非… names the one exception.'], '有停車位可以停': [0, 'Right. 除非…否則… says it as a rule.'], '沒有停車位不能停': [0, 'Right. 除非有停車位 says the same with “unless”.'] },
            slips: { '可以停': ['你再看一次，那是人行道！', 'Nǐ zài kàn yí cì, nà shì rénxíngdào!', 'Look again, that’s a sidewalk!'], '除非沒有停車位否則不能停': ['有停車位，反而不能停？', 'Yǒu tíngchēwèi, fǎn’ér bù néng tíng?', 'There’s a space, and yet you can’t park?'], '除非有停車位否則可以停': ['有停車位，反而不能停？', 'Yǒu tíngchēwèi, fǎn’ér bù néng tíng?', 'There’s a space, and yet you can’t park?'], '除非沒有停車位不能停': ['有停車位，反而不能停？', 'Yǒu tíngchēwèi, fǎn’ér bù néng tíng?', 'There’s a space, and yet you can’t park?'], '除非有停車位可以停': ['有停車位，反而不能停？', 'Yǒu tíngchēwèi, fǎn’ér bù néng tíng?', 'There’s a space, and yet you can’t park?'], '有停車位不能停': ['有停車位，反而不能停？', 'Yǒu tíngchēwèi, fǎn’ér bù néng tíng?', 'There’s a space, and yet you can’t park?'], '沒有停車位可以停': ['沒有停車位，你要停在哪裡？', 'Méiyǒu tíngchēwèi, nǐ yào tíng zài nǎlǐ?', 'No space? Then where would you park?'], '除非沒有停車位否則可以停': ['沒有停車位，你要停在哪裡？', 'Méiyǒu tíngchēwèi, nǐ yào tíng zài nǎlǐ?', 'No space? Then where would you park?'], '除非沒有停車位可以停': ['沒有停車位，你要停在哪裡？', 'Méiyǒu tíngchēwèi, nǐ yào tíng zài nǎlǐ?', 'No space? Then where would you park?'] }
          },
          {
            say: ['今天不開罰單。我朋友也常常騎很快。', 'Jīntiān bù kāi fádān. Wǒ péngyou yě chángcháng qí hěn kuài.', 'No ticket today. A friend of mine often rides fast too.'],
            goal: 'Send her friend a warning: whatever you do, don’t speed.',
            tiles: '千萬/別/要/超速/小心/闖紅燈', pins: 'qiānwàn/bié/yào/chāosù/xiǎoxīn/chuǎng hóngdēng',
            ways: [
              { zh: '千萬別超速！', py: 'Qiānwàn bié chāosù!', p: 'qianwan', alts: [], reply: ['好，我會這樣告訴我朋友。路上小心！', 'Hǎo, wǒ huì zhèyàng gàosu wǒ péngyou. Lùshàng xiǎoxīn!', 'Good, that’s what I’ll say. Take care on the road!'] },
              { zh: '千萬要小心！', py: 'Qiānwàn yào xiǎoxīn!', p: 'qianwan', alts: ['千萬小心'], reply: ['謝謝，你也是！', 'Xièxie, nǐ yě shì!', 'Thank you, you too!'] }
            ],
            near: { '別超速': [0, 'Clear. 千萬 makes it urgent.'], '小心': [1, 'Clear. 千萬 makes it urgent.'], '要小心': [1, 'Clear. 千萬 makes it urgent.'], '千萬別闖紅燈': [0, 'Good advice too! For speed, say 超速.'], '別闖紅燈': [0, 'Good advice too! For speed, say 超速.'] },
            slips: { '千萬要超速': ['要超速？那我還是開罰單吧！', 'Yào chāosù? Nà wǒ háishì kāi fádān ba!', 'Do speed? Then I’d better write that ticket!'], '要超速': ['要超速？那我還是開罰單吧！', 'Yào chāosù? Nà wǒ háishì kāi fádān ba!', 'Do speed? Then I’d better write that ticket!'], '超速': ['要超速？那我還是開罰單吧！', 'Yào chāosù? Nà wǒ háishì kāi fádān ba!', 'Do speed? Then I’d better write that ticket!'], '千萬超速': ['要超速？那我還是開罰單吧！', 'Yào chāosù? Nà wǒ háishì kāi fádān ba!', 'Do speed? Then I’d better write that ticket!'], '千萬要闖紅燈': ['闖紅燈？你在開玩笑嗎？', 'Chuǎng hóngdēng? Nǐ zài kāi wánxiào ma?', 'Run a red light? Are you joking?'], '要闖紅燈': ['闖紅燈？你在開玩笑嗎？', 'Chuǎng hóngdēng? Nǐ zài kāi wánxiào ma?', 'Run a red light? Are you joking?'], '闖紅燈': ['闖紅燈？你在開玩笑嗎？', 'Chuǎng hóngdēng? Nǐ zài kāi wánxiào ma?', 'Run a red light? Are you joking?'], '千萬闖紅燈': ['闖紅燈？你在開玩笑嗎？', 'Chuǎng hóngdēng? Nǐ zài kāi wánxiào ma?', 'Run a red light? Are you joking?'], '別小心': ['別小心？你說錯了吧！', 'Bié xiǎoxīn? Nǐ shuō cuò le ba!', 'Don’t be careful? You got that wrong!'], '千萬別小心': ['別小心？你說錯了吧！', 'Bié xiǎoxīn? Nǐ shuō cuò le ba!', 'Don’t be careful? You got that wrong!'] }
          }
        ]
      }
    ]
  },
  {
    id: 'homeland', name: 'GRANDMA’S', district: 'KIN & PLANET', who: ['外婆', 'wàipó', 'your grandmother', 'she'], voice: 'zh-TW-HsiaoChenNeural -24Hz -10%',
    confused: [
      ['啊？外婆聽不清楚。', 'Á? Wàipó tīng bu qīngchu.', 'Eh? Grandma can’t hear you well.'],
      ['你說什麼？慢慢說。', 'Nǐ shuō shénme? Mànmàn shuō.', 'What did you say? Take your time.'],
      ['嗯？再說一次給我聽。', 'Ń? Zài shuō yí cì gěi wǒ tīng.', 'Hm? Tell me once more.']
    ],
    talks: [
      {
        id: 'visit', title: 'BACK HOME', about: 'You’re visiting your grandmother in the country. She has cooked for ten.',
        turns: [
          {
            say: ['你總算到了！坐車坐了很久吧？', 'Nǐ zǒngsuàn dào le! Zuòchē zuò le hěn jiǔ ba?', 'You’re here at last! It was a long ride, wasn’t it?'],
            goal: 'Play it down: only two hours, that’s all.',
            tiles: '才/坐了/兩個小時/兩天/而已', pins: 'cái/zuò le/liǎng ge xiǎoshí/liǎng tiān/éryǐ',
            ways: [
              { zh: '才坐了兩個小時而已。', py: 'Cái zuò le liǎng ge xiǎoshí éryǐ.', p: 'eryi', alts: ['才兩個小時而已'], reply: ['兩個小時？那你一定餓了！', 'Liǎng ge xiǎoshí? Nà nǐ yídìng è le!', 'Two hours? Then you must be hungry!'] }
            ],
            near: { '兩個小時': [0, 'Clear. 才…而已 says it’s nothing.'], '坐了兩個小時': [0, 'Clear. 才…而已 says it’s nothing.'], '兩個小時而已': [0, 'Natural too. 才 at the front makes it stronger.'], '坐了兩個小時而已': [0, 'Natural too. 才 at the front makes it stronger.'], '才兩個小時': [0, 'Clear. 而已 at the end softens it.'], '才坐了兩個小時': [0, 'Clear. 而已 at the end softens it.'] },
            slips: { '才坐了兩天而已': ['兩天？你是從哪裡來的啊？', 'Liǎng tiān? Nǐ shì cóng nǎlǐ lái de a?', 'Two days? Where on earth did you come from?'], '才兩天而已': ['兩天？你是從哪裡來的啊？', 'Liǎng tiān? Nǐ shì cóng nǎlǐ lái de a?', 'Two days? Where on earth did you come from?'], '坐了兩天': ['兩天？你是從哪裡來的啊？', 'Liǎng tiān? Nǐ shì cóng nǎlǐ lái de a?', 'Two days? Where on earth did you come from?'], '兩天': ['兩天？你是從哪裡來的啊？', 'Liǎng tiān? Nǐ shì cóng nǎlǐ lái de a?', 'Two days? Where on earth did you come from?'], '兩天而已': ['兩天？你是從哪裡來的啊？', 'Liǎng tiān? Nǐ shì cóng nǎlǐ lái de a?', 'Two days? Where on earth did you come from?'], '坐了兩天而已': ['兩天？你是從哪裡來的啊？', 'Liǎng tiān? Nǐ shì cóng nǎlǐ lái de a?', 'Two days? Where on earth did you come from?'], '才坐了兩天': ['兩天？你是從哪裡來的啊？', 'Liǎng tiān? Nǐ shì cóng nǎlǐ lái de a?', 'Two days? Where on earth did you come from?'], '才兩天': ['兩天？你是從哪裡來的啊？', 'Liǎng tiān? Nǐ shì cóng nǎlǐ lái de a?', 'Two days? Where on earth did you come from?'] }
          },
          {
            say: ['你怎麼吃這麼少？不好吃嗎？', 'Nǐ zěnme chī zhème shǎo? Bù hǎochī ma?', 'Why are you eating so little? Isn’t it good?'],
            goal: 'Quick: it’s not that it isn’t good, you’re full.',
            tiles: '不是/不好吃/而是/我/吃飽了/太貴了', pins: 'bú shì/bù hǎochī/ér shì/wǒ/chī bǎo le/tài guì le',
            ways: [
              { zh: '不是不好吃，而是我吃飽了。', py: 'Bú shì bù hǎochī, ér shì wǒ chī bǎo le.', p: 'bushi-ershi', alts: ['不是不好吃而是吃飽了', '我不是不好吃而是吃飽了'], reply: ['才吃三碗就飽了？再吃一碗！', 'Cái chī sān wǎn jiù bǎo le? Zài chī yì wǎn!', 'Full after three bowls? Have another!'] }
            ],
            near: { '我吃飽了': [0, 'Clear. 不是…而是… answers her worry first.'], '吃飽了': [0, 'Clear. 不是…而是… answers her worry first.'], '不是': [0, 'Clear. Tell her the reason: 而是我吃飽了.'], '不是不好吃': [0, 'Clear. Tell her the reason: 而是我吃飽了.'], '不是不好吃我吃飽了': [0, 'She gets it. 而是 brings in the real reason.'], '不是我吃飽了': [0, 'She gets it. 而是 brings in the real reason.'] },
            slips: { '不好吃': ['不好吃？我煮了一整天啊！', 'Bù hǎochī? Wǒ zhǔ le yì zhěng tiān a!', 'Not good? I cooked all day!'], '不好吃而是我吃飽了': ['不好吃？我煮了一整天啊！', 'Bù hǎochī? Wǒ zhǔ le yì zhěng tiān a!', 'Not good? I cooked all day!'], '不好吃我吃飽了': ['不好吃？我煮了一整天啊！', 'Bù hǎochī? Wǒ zhǔ le yì zhěng tiān a!', 'Not good? I cooked all day!'], '不好吃而是吃飽了': ['不好吃？我煮了一整天啊！', 'Bù hǎochī? Wǒ zhǔ le yì zhěng tiān a!', 'Not good? I cooked all day!'], '不是不好吃而是太貴了': ['太貴？外婆又不收你錢！', 'Tài guì? Wàipó yòu bù shōu nǐ qián!', 'Too expensive? Grandma isn’t charging you!'], '太貴了': ['太貴？外婆又不收你錢！', 'Tài guì? Wàipó yòu bù shōu nǐ qián!', 'Too expensive? Grandma isn’t charging you!'], '不是吃飽了而是不好吃': ['唉，那我下次少放一點鹽。', 'Ài, nà wǒ xià cì shǎo fàng yìdiǎn yán.', 'Oh dear. Next time I’ll use less salt.'], '不是我吃飽了而是不好吃': ['唉，那我下次少放一點鹽。', 'Ài, nà wǒ xià cì shǎo fàng yìdiǎn yán.', 'Oh dear. Next time I’ll use less salt.'], '我不是吃飽了而是不好吃': ['唉，那我下次少放一點鹽。', 'Ài, nà wǒ xià cì shǎo fàng yìdiǎn yán.', 'Oh dear. Next time I’ll use less salt.'] }
          },
          {
            say: ['家裡變熱鬧了，對不對？', 'Jiālǐ biàn rènào le, duì bu duì?', 'The house has become lively, hasn’t it?'],
            goal: 'Say since when: since she got a dog, or cats.',
            tiles: '自從/有了/小狗/貓/以後/家裡/就/很熱鬧/很安靜', pins: 'zìcóng/yǒu le/xiǎogǒu/māo/yǐhòu/jiālǐ/jiù/hěn rènào/hěn ānjìng',
            ways: [
              { zh: '自從有了小狗，家裡就很熱鬧。', py: 'Zìcóng yǒu le xiǎogǒu, jiālǐ jiù hěn rènào.', p: 'zicong', alts: ['自從有了小狗以後家裡就很熱鬧', '自從有了小狗家裡很熱鬧', '自從有了小狗以後家裡很熱鬧', '家裡自從有了小狗就很熱鬧', '家裡自從有了小狗以後就很熱鬧', '自從家裡有了小狗就很熱鬧', '自從家裡有了小狗以後就很熱鬧'], reply: ['牠是我的好朋友！', 'Tā shì wǒ de hǎo péngyou!', 'He’s my good friend!'] },
              { zh: '自從有了貓，家裡就很熱鬧。', py: 'Zìcóng yǒu le māo, jiālǐ jiù hěn rènào.', p: 'zicong', alts: ['自從有了貓以後家裡就很熱鬧', '自從有了貓家裡很熱鬧', '自從有了貓以後家裡很熱鬧', '家裡自從有了貓就很熱鬧', '家裡自從有了貓以後就很熱鬧', '自從家裡有了貓就很熱鬧', '自從家裡有了貓以後就很熱鬧'], reply: ['對啊，牠們晚上一直跑來跑去！', 'Duì a, tāmen wǎnshàng yìzhí pǎo lái pǎo qù!', 'Yes, they run around all night!'] }
            ],
            near: { '家裡很熱鬧': [0, 'Clear. 自從… says since when.'], '很熱鬧': [0, 'Clear. 自從… says since when.'], '家裡就很熱鬧': [0, 'Clear. 自從… says since when.'], '有了小狗家裡就很熱鬧': [0, 'Clear. 自從 marks the starting point.'], '有了小狗以後家裡就很熱鬧': [0, 'Clear. 自從 marks the starting point.'], '有了小狗家裡很熱鬧': [0, 'Clear. 自從 marks the starting point.'], '有了小狗以後家裡很熱鬧': [0, 'Clear. 自從 marks the starting point.'], '有了貓家裡就很熱鬧': [1, 'Clear. 自從 marks the starting point.'], '有了貓以後家裡就很熱鬧': [1, 'Clear. 自從 marks the starting point.'], '有了貓家裡很熱鬧': [1, 'Clear. 自從 marks the starting point.'], '有了貓以後家裡很熱鬧': [1, 'Clear. 自從 marks the starting point.'] },
            slips: { '自從有了小狗家裡就很安靜': ['安靜？你聽，外面那麼吵！', 'Ānjìng? Nǐ tīng, wàimiàn nàme chǎo!', 'Quiet? Listen to that noise outside!'], '自從有了貓家裡就很安靜': ['安靜？你聽，外面那麼吵！', 'Ānjìng? Nǐ tīng, wàimiàn nàme chǎo!', 'Quiet? Listen to that noise outside!'], '家裡很安靜': ['安靜？你聽，外面那麼吵！', 'Ānjìng? Nǐ tīng, wàimiàn nàme chǎo!', 'Quiet? Listen to that noise outside!'], '很安靜': ['安靜？你聽，外面那麼吵！', 'Ānjìng? Nǐ tīng, wàimiàn nàme chǎo!', 'Quiet? Listen to that noise outside!'], '自從有了小狗以後家裡就很安靜': ['安靜？你聽，外面那麼吵！', 'Ānjìng? Nǐ tīng, wàimiàn nàme chǎo!', 'Quiet? Listen to that noise outside!'], '自從有了貓以後家裡就很安靜': ['安靜？你聽，外面那麼吵！', 'Ānjìng? Nǐ tīng, wàimiàn nàme chǎo!', 'Quiet? Listen to that noise outside!'], '自從有了小狗家裡很安靜': ['安靜？你聽，外面那麼吵！', 'Ānjìng? Nǐ tīng, wàimiàn nàme chǎo!', 'Quiet? Listen to that noise outside!'], '自從有了貓家裡很安靜': ['安靜？你聽，外面那麼吵！', 'Ānjìng? Nǐ tīng, wàimiàn nàme chǎo!', 'Quiet? Listen to that noise outside!'] }
          },
          {
            say: ['聽說颱風要來了，火車會不會停？', 'Tīngshuō táifēng yào lái le, huǒchē huì bu huì tíng?', 'I hear a typhoon is coming. Will the trains stop?'],
            goal: 'Calm her: the wind isn’t strong, it won’t come to that.',
            tiles: '風/雨/不大/很大/火車/不至於/停', pins: 'fēng/yǔ/bú dà/hěn dà/huǒchē/búzhìyú/tíng',
            ways: [
              { zh: '風不大，火車不至於停。', py: 'Fēng bú dà, huǒchē búzhìyú tíng.', p: 'buzhiyu', alts: ['火車不至於停', '不至於停', '不至於', '風不大不至於停', '雨不大火車不至於停', '風雨不大火車不至於停', '雨不大不至於停', '風雨不大不至於停', '風不大火車不至於', '雨不大火車不至於', '風雨不大火車不至於', '火車不至於'], reply: ['停了也好，你可以多住幾天！', 'Tíng le yě hǎo, nǐ kěyǐ duō zhù jǐ tiān!', 'I wouldn’t mind, you could stay a few days longer!'] }
            ],
            near: { '風不大': [0, 'Clear. 不至於停 says what won’t happen.'], '雨不大': [0, 'Clear. 不至於停 says what won’t happen.'], '風雨不大': [0, 'Clear. 不至於停 says what won’t happen.'] },
            slips: { '風很大火車不至於停': ['風雨那麼大，還說不至於！', 'Fēngyǔ nàme dà, hái shuō búzhìyú!', 'In weather like that, and you say it won’t!'], '雨很大火車不至於停': ['風雨那麼大，還說不至於！', 'Fēngyǔ nàme dà, hái shuō búzhìyú!', 'In weather like that, and you say it won’t!'], '風雨很大火車不至於停': ['風雨那麼大，還說不至於！', 'Fēngyǔ nàme dà, hái shuō búzhìyú!', 'In weather like that, and you say it won’t!'], '風很大不至於停': ['風雨那麼大，還說不至於！', 'Fēngyǔ nàme dà, hái shuō búzhìyú!', 'In weather like that, and you say it won’t!'], '雨很大不至於停': ['風雨那麼大，還說不至於！', 'Fēngyǔ nàme dà, hái shuō búzhìyú!', 'In weather like that, and you say it won’t!'], '風雨很大不至於停': ['風雨那麼大，還說不至於！', 'Fēngyǔ nàme dà, hái shuō búzhìyú!', 'In weather like that, and you say it won’t!'], '火車停': ['會停嗎？那你今天別走了！', 'Huì tíng ma? Nà nǐ jīntiān bié zǒu le!', 'They’ll stop? Then don’t leave today!'], '風很大火車停': ['會停嗎？那你今天別走了！', 'Huì tíng ma? Nà nǐ jīntiān bié zǒu le!', 'They’ll stop? Then don’t leave today!'], '雨很大火車停': ['會停嗎？那你今天別走了！', 'Huì tíng ma? Nà nǐ jīntiān bié zǒu le!', 'They’ll stop? Then don’t leave today!'], '風雨很大火車停': ['會停嗎？那你今天別走了！', 'Huì tíng ma? Nà nǐ jīntiān bié zǒu le!', 'They’ll stop? Then don’t leave today!'], '風很大': ['對啊，所以我很擔心你。', 'Duì a, suǒyǐ wǒ hěn dānxīn nǐ.', 'Yes, that’s why I worry about you.'], '雨很大': ['對啊，所以我很擔心你。', 'Duì a, suǒyǐ wǒ hěn dānxīn nǐ.', 'Yes, that’s why I worry about you.'], '風雨很大': ['對啊，所以我很擔心你。', 'Duì a, suǒyǐ wǒ hěn dānxīn nǐ.', 'Yes, that’s why I worry about you.'] }
          }
        ]
      }
    ]
  },
  {
    id: 'picnic', name: 'PICNIC', district: 'TALES & TREATS', who: ['小慧', 'Xiǎohuì', 'a friend who loves to joke', 'she'], voice: 'zh-TW-HsiaoYuNeural +26Hz +6%',
    confused: [
      ['蛤？你說什麼？', 'Há? Nǐ shuō shénme?', 'Huh? What did you say?'],
      ['哈哈，我聽不懂啦！', 'Hāha, wǒ tīng bu dǒng la!', 'Haha, I don’t get it!'],
      ['什麼意思？再說一次！', 'Shénme yìsi? Zài shuō yí cì!', 'What do you mean? Say it again!']
    ],
    talks: [
      {
        id: 'sandwich', title: 'WHO ATE IT?', about: 'You’re having a picnic in the park. One sandwich has disappeared.',
        turns: [
          {
            say: ['咦？三明治不見了！不是我吃的！', 'Yí? Sānmíngzhì bú jiàn le! Bú shì wǒ chī de!', 'Huh? The sandwich is gone! It wasn’t me!'],
            goal: 'You saw it: it was clearly her, or the dog, who ate it.',
            tiles: '明明/是/你/小狗/我/吃的', pins: 'míngmíng/shì/nǐ/xiǎogǒu/wǒ/chī de',
            ways: [
              { zh: '明明是你吃的！', py: 'Míngmíng shì nǐ chī de!', p: 'mingming', alts: ['明明是你'], reply: ['哈哈，好啦，是我。太好吃了！', 'Hāha, hǎo la, shì wǒ. Tài hǎochī le!', 'Haha, OK, it was me. It was so good!'] },
              { zh: '明明是小狗吃的！', py: 'Míngmíng shì xiǎogǒu chī de!', p: 'mingming', alts: ['明明是小狗'], reply: ['對對對！就是那隻狗！', 'Duì duì duì! Jiù shì nà zhī gǒu!', 'Yes, yes! It was that dog!'] }
            ],
            near: { '是你吃的': [0, 'Clear. 明明 says: it’s obvious, don’t deny it.'], '是你': [0, 'Clear. 明明 says: it’s obvious, don’t deny it.'], '你吃的': [0, 'Clear. 明明 says: it’s obvious, don’t deny it.'], '你': [0, 'Clear. 明明 says: it’s obvious, don’t deny it.'], '是小狗吃的': [1, 'Clear. 明明 says: it’s obvious.'], '是小狗': [1, 'Clear. 明明 says: it’s obvious.'], '小狗吃的': [1, 'Clear. 明明 says: it’s obvious.'], '小狗': [1, 'Clear. 明明 says: it’s obvious.'] },
            slips: { '明明是我吃的': ['是你？我還以為是我呢！', 'Shì nǐ? Wǒ hái yǐwéi shì wǒ ne!', 'You? And I thought it was me!'], '是我吃的': ['是你？我還以為是我呢！', 'Shì nǐ? Wǒ hái yǐwéi shì wǒ ne!', 'You? And I thought it was me!'], '是我': ['是你？我還以為是我呢！', 'Shì nǐ? Wǒ hái yǐwéi shì wǒ ne!', 'You? And I thought it was me!'], '我吃的': ['是你？我還以為是我呢！', 'Shì nǐ? Wǒ hái yǐwéi shì wǒ ne!', 'You? And I thought it was me!'], '我': ['是你？我還以為是我呢！', 'Shì nǐ? Wǒ hái yǐwéi shì wǒ ne!', 'You? And I thought it was me!'], '明明是我': ['是你？我還以為是我呢！', 'Shì nǐ? Wǒ hái yǐwéi shì wǒ ne!', 'You? And I thought it was me!'] }
          },
          {
            say: ['來，喝啤酒吧！', 'Lái, hē píjiǔ ba!', 'Here, have a beer!'],
            goal: 'Decline: you’ve never been one to drink alcohol.',
            tiles: '我/向來/不/喝/酒/果汁', pins: 'wǒ/xiànglái/bù/hē/jiǔ/guǒzhī',
            ways: [
              { zh: '我向來不喝酒。', py: 'Wǒ xiànglái bù hē jiǔ.', p: 'xianglai', alts: ['向來不喝酒'], reply: ['那喝果汁吧，我也有！', 'Nà hē guǒzhī ba, wǒ yě yǒu!', 'Have some juice, then. I’ve got that too!'] }
            ],
            near: { '我不喝酒': [0, 'Clear. 向來 says it has always been so.'], '不喝酒': [0, 'Clear. 向來 says it has always been so.'], '我不喝': [0, 'Clear. 向來 says it has always been so.'], '不喝': [0, 'Clear. 向來 says it has always been so.'], '我向來喝果汁': [0, 'She gets it. 我向來不喝酒 says no to the beer.'], '向來喝果汁': [0, 'She gets it. 我向來不喝酒 says no to the beer.'], '我喝果汁': [0, 'She gets it. 我向來不喝酒 says no to the beer.'], '喝果汁': [0, 'She gets it. 我向來不喝酒 says no to the beer.'], '果汁': [0, 'She gets it. 我向來不喝酒 says no to the beer.'], '我向來不喝': [0, 'Clear. Say what: 酒.'], '向來不喝': [0, 'Clear. Say what: 酒.'] },
            slips: { '我向來喝酒': ['好啊，乾杯！可是等一下別騎車！', 'Hǎo a, gānbēi! Kěshì děng yíxià bié qíchē!', 'Great, cheers! But don’t ride home afterwards!'], '向來喝酒': ['好啊，乾杯！可是等一下別騎車！', 'Hǎo a, gānbēi! Kěshì děng yíxià bié qíchē!', 'Great, cheers! But don’t ride home afterwards!'], '我喝酒': ['好啊，乾杯！可是等一下別騎車！', 'Hǎo a, gānbēi! Kěshì děng yíxià bié qíchē!', 'Great, cheers! But don’t ride home afterwards!'], '喝酒': ['好啊，乾杯！可是等一下別騎車！', 'Hǎo a, gānbēi! Kěshì děng yíxià bié qíchē!', 'Great, cheers! But don’t ride home afterwards!'], '我向來不喝果汁': ['這不是果汁，是啤酒啊！', 'Zhè bú shì guǒzhī, shì píjiǔ a!', 'This isn’t juice, it’s beer!'], '向來不喝果汁': ['這不是果汁，是啤酒啊！', 'Zhè bú shì guǒzhī, shì píjiǔ a!', 'This isn’t juice, it’s beer!'], '我不喝果汁': ['這不是果汁，是啤酒啊！', 'Zhè bú shì guǒzhī, shì píjiǔ a!', 'This isn’t juice, it’s beer!'], '不喝果汁': ['這不是果汁，是啤酒啊！', 'Zhè bú shì guǒzhī, shì píjiǔ a!', 'This isn’t juice, it’s beer!'] }
          },
          {
            say: ['你吃吃看，這個桃子怎麼樣？', 'Nǐ chī chī kàn, zhège táozi zěnmeyàng?', 'Try it. How’s this peach?'],
            goal: 'Rave about it: it’s simply too tasty, or too sweet.',
            tiles: '簡直/太/不/好吃了/甜了', pins: 'jiǎnzhí/tài/bù/hǎochī le/tián le',
            ways: [
              { zh: '簡直太好吃了！', py: 'Jiǎnzhí tài hǎochī le!', p: 'jianzhi', alts: [], reply: ['對吧？是我外婆種的！', 'Duì ba? Shì wǒ wàipó zhòng de!', 'Right? My grandma grew them!'] },
              { zh: '簡直太甜了！', py: 'Jiǎnzhí tài tián le!', p: 'jianzhi', alts: [], reply: ['像巧克力一樣，對不對？', 'Xiàng qiǎokèlì yíyàng, duì bu duì?', 'Like chocolate, isn’t it?'] }
            ],
            near: { '太好吃了': [0, 'Clear. 簡直 exaggerates it: simply!'], '太甜了': [1, 'Clear. 簡直 exaggerates it: simply!'], '好吃了': [0, 'She gets it. It needs 太: 太好吃了.'], '簡直好吃了': [0, 'She gets it. It needs 太: 太好吃了.'], '甜了': [1, 'She gets it. It needs 太: 太甜了.'], '簡直甜了': [1, 'She gets it. It needs 太: 太甜了.'] },
            slips: { '不好吃了': ['不好吃？那都給我！', 'Bù hǎochī? Nà dōu gěi wǒ!', 'Not good? Then they’re all mine!'], '簡直不好吃了': ['不好吃？那都給我！', 'Bù hǎochī? Nà dōu gěi wǒ!', 'Not good? Then they’re all mine!'], '簡直太不好吃了': ['不好吃？那都給我！', 'Bù hǎochī? Nà dōu gěi wǒ!', 'Not good? Then they’re all mine!'], '太不好吃了': ['不好吃？那都給我！', 'Bù hǎochī? Nà dōu gěi wǒ!', 'Not good? Then they’re all mine!'], '不甜了': ['不甜？你剛剛吃了巧克力吧！', 'Bù tián? Nǐ gānggāng chī le qiǎokèlì ba!', 'Not sweet? You’ve just had chocolate, haven’t you!'], '簡直不甜了': ['不甜？你剛剛吃了巧克力吧！', 'Bù tián? Nǐ gānggāng chī le qiǎokèlì ba!', 'Not sweet? You’ve just had chocolate, haven’t you!'], '簡直太不甜了': ['不甜？你剛剛吃了巧克力吧！', 'Bù tián? Nǐ gānggāng chī le qiǎokèlì ba!', 'Not sweet? You’ve just had chocolate, haven’t you!'], '太不甜了': ['不甜？你剛剛吃了巧克力吧！', 'Bù tián? Nǐ gānggāng chī le qiǎokèlì ba!', 'Not sweet? You’ve just had chocolate, haven’t you!'] }
          },
          {
            say: ['我一直打噴嚏。是不是有人在想我？', 'Wǒ yìzhí dǎ pēntì. Shì bu shì yǒurén zài xiǎng wǒ?', 'I keep sneezing. Is someone thinking of me?'],
            goal: 'Doubt it: not necessarily, maybe she has a cold.',
            tiles: '不見得/你/可能/感冒了/發財了', pins: 'bújiànde/nǐ/kěnéng/gǎnmào le/fācái le',
            ways: [
              { zh: '不見得，你可能感冒了。', py: 'Bújiànde, nǐ kěnéng gǎnmào le.', p: 'bujiande', alts: ['不見得可能感冒了', '不見得你感冒了', '不見得'], reply: ['你真不浪漫！不過，我好像真的感冒了。', 'Nǐ zhēn bú làngmàn! Búguò, wǒ hǎoxiàng zhēnde gǎnmào le.', 'How unromantic! But I do seem to have a cold.'] }
            ],
            near: { '你可能感冒了': [0, 'Clear. 不見得 politely doubts what she said.'], '可能感冒了': [0, 'Clear. 不見得 politely doubts what she said.'], '你感冒了': [0, 'Clear. 不見得 politely doubts what she said.'], '感冒了': [0, 'Clear. 不見得 politely doubts what she said.'] },
            slips: { '不見得你可能發財了': ['打噴嚏會發財？那我再打幾次！', 'Dǎ pēntì huì fācái? Nà wǒ zài dǎ jǐ cì!', 'Sneezing makes you rich? Then I’ll sneeze some more!'], '你可能發財了': ['打噴嚏會發財？那我再打幾次！', 'Dǎ pēntì huì fācái? Nà wǒ zài dǎ jǐ cì!', 'Sneezing makes you rich? Then I’ll sneeze some more!'], '可能發財了': ['打噴嚏會發財？那我再打幾次！', 'Dǎ pēntì huì fācái? Nà wǒ zài dǎ jǐ cì!', 'Sneezing makes you rich? Then I’ll sneeze some more!'], '你發財了': ['打噴嚏會發財？那我再打幾次！', 'Dǎ pēntì huì fācái? Nà wǒ zài dǎ jǐ cì!', 'Sneezing makes you rich? Then I’ll sneeze some more!'], '發財了': ['打噴嚏會發財？那我再打幾次！', 'Dǎ pēntì huì fācái? Nà wǒ zài dǎ jǐ cì!', 'Sneezing makes you rich? Then I’ll sneeze some more!'], '不見得可能發財了': ['打噴嚏會發財？那我再打幾次！', 'Dǎ pēntì huì fācái? Nà wǒ zài dǎ jǐ cì!', 'Sneezing makes you rich? Then I’ll sneeze some more!'], '不見得你發財了': ['打噴嚏會發財？那我再打幾次！', 'Dǎ pēntì huì fācái? Nà wǒ zài dǎ jǐ cì!', 'Sneezing makes you rich? Then I’ll sneeze some more!'] }
          }
        ]
      }
    ]
  },
  {
    id: 'lanterns', name: 'LANTERN FAIR', district: 'BARGAINS & LANTERNS', who: ['賴小姐', 'Lài xiǎojiě', 'a stall owner at the Lantern Festival', 'she'], voice: 'zh-TW-HsiaoYuNeural +8Hz +0%',
    confused: [
      ['什麼？人太多了，我聽不到！', 'Shénme? Rén tài duō le, wǒ tīng bu dào!', 'What? It’s too crowded, I can’t hear!'],
      ['咦？你要買什麼？', 'Yí? Nǐ yào mǎi shénme?', 'Huh? What do you want to buy?'],
      ['不好意思，請再說一次。', 'Bù hǎoyìsi, qǐng zài shuō yí cì.', 'Sorry, please say it again.']
    ],
    talks: [
      {
        id: 'watch', title: 'TOO CHEAP TO BE TRUE', about: 'It’s the Lantern Festival. One stall sells sweet rice balls, and watches.',
        turns: [
          {
            say: ['來看看！這隻手錶很漂亮！', 'Lái kànkan! Zhè zhī shǒubiǎo hěn piàoliang!', 'Come and look! This watch is beautiful!'],
            goal: 'You’re not impressed: it’s merely a counterfeit.',
            tiles: '這/只不過/是/仿冒品/名牌/而已', pins: 'zhè/zhǐbúguò/shì/fǎngmàopǐn/míngpái/éryǐ',
            ways: [
              { zh: '這只不過是仿冒品而已。', py: 'Zhè zhǐbúguò shì fǎngmàopǐn éryǐ.', p: 'zhibuguo', alts: ['只不過是仿冒品而已'], reply: ['噓！小聲一點！', 'Xū! Xiǎo shēng yìdiǎn!', 'Shh! Not so loud!'] }
            ],
            near: { '這是仿冒品': [0, 'Clear. 只不過…而已 plays it down: merely.'], '是仿冒品': [0, 'Clear. 只不過…而已 plays it down: merely.'], '這只不過是仿冒品': [0, 'Clear. 而已 closes the sentence.'], '只不過是仿冒品': [0, 'Clear. 而已 closes the sentence.'], '這只不過仿冒品而已': [0, 'Clear. 而已 closes the sentence.'], '只不過仿冒品而已': [0, 'Clear. 而已 closes the sentence.'], '這是仿冒品而已': [0, 'Clear. 只不過 goes with 而已.'], '是仿冒品而已': [0, 'Clear. 只不過 goes with 而已.'] },
            slips: { '這是名牌': ['對！是名牌，只要三百塊！', 'Duì! Shì míngpái, zhǐ yào sānbǎi kuài!', 'Yes! It’s a famous brand, only 300 dollars!'], '是名牌': ['對！是名牌，只要三百塊！', 'Duì! Shì míngpái, zhǐ yào sānbǎi kuài!', 'Yes! It’s a famous brand, only 300 dollars!'], '這只不過是名牌而已': ['對！是名牌，只要三百塊！', 'Duì! Shì míngpái, zhǐ yào sānbǎi kuài!', 'Yes! It’s a famous brand, only 300 dollars!'], '只不過是名牌而已': ['對！是名牌，只要三百塊！', 'Duì! Shì míngpái, zhǐ yào sānbǎi kuài!', 'Yes! It’s a famous brand, only 300 dollars!'], '這只不過是名牌': ['對！是名牌，只要三百塊！', 'Duì! Shì míngpái, zhǐ yào sānbǎi kuài!', 'Yes! It’s a famous brand, only 300 dollars!'], '只不過是名牌': ['對！是名牌，只要三百塊！', 'Duì! Shì míngpái, zhǐ yào sānbǎi kuài!', 'Yes! It’s a famous brand, only 300 dollars!'] }
          },
          {
            say: ['好吧，我算你五百塊，怎麼樣？', 'Hǎo ba, wǒ suàn nǐ wǔbǎi kuài, zěnmeyàng?', 'All right, 500 dollars for you. How about it?'],
            goal: 'Turn her down: too expensive, and besides, there’s no warranty.',
            tiles: '太貴了/何況/沒有/保證書/很便宜', pins: 'tài guì le/hékuàng/méiyǒu/bǎozhèngshū/hěn piányi',
            ways: [
              { zh: '太貴了，何況沒有保證書。', py: 'Tài guì le, hékuàng méiyǒu bǎozhèngshū.', p: 'hekuang', alts: ['沒有保證書何況太貴了'], reply: ['保證書？我就是保證書！', 'Bǎozhèngshū? Wǒ jiù shì bǎozhèngshū!', 'A warranty? I’m the warranty!'] }
            ],
            near: { '太貴了': [0, 'Clear. 何況 adds the second reason: and besides.'], '何況沒有保證書': [0, 'Clear. 何況 adds the second reason: and besides.'], '沒有保證書': [0, 'Clear. 何況 adds the second reason: and besides.'], '太貴了沒有保證書': [0, 'Clear. 何況 adds the second reason: and besides.'], '沒有保證書太貴了': [0, 'Clear. 何況 adds the second reason: and besides.'] },
            slips: { '很便宜': ['對啊！那你買兩隻吧！', 'Duì a! Nà nǐ mǎi liǎng zhī ba!', 'Right! Then buy two!'], '很便宜何況沒有保證書': ['便宜就好，不需要保證書！', 'Piányi jiù hǎo, bù xūyào bǎozhèngshū!', 'Cheap is good enough, you don’t need a warranty!'] }
          },
          {
            say: ['那湯圓呢？你喜歡吃甜的嗎？', 'Nà tāngyuán ne? Nǐ xǐhuan chī tián de ma?', 'And sweet rice balls? Do you like sweet things?'],
            goal: 'You like everything sweet. Or everything tasty.',
            tiles: '凡是/甜的/好吃的/我/都/喜歡', pins: 'fánshì/tián de/hǎochī de/wǒ/dōu/xǐhuan',
            ways: [
              { zh: '凡是甜的，我都喜歡。', py: 'Fánshì tián de, wǒ dōu xǐhuan.', p: 'fanshi', alts: ['凡是甜的都喜歡'], reply: ['那你一定要吃我的芝麻湯圓！', 'Nà nǐ yídìng yào chī wǒ de zhīmá tāngyuán!', 'Then you have to try my sesame rice balls!'] },
              { zh: '凡是好吃的，我都喜歡。', py: 'Fánshì hǎochī de, wǒ dōu xǐhuan.', p: 'fanshi', alts: ['凡是好吃的都喜歡'], reply: ['我的湯圓是這裡最好吃的！', 'Wǒ de tāngyuán shì zhèlǐ zuì hǎochī de!', 'My rice balls are the tastiest here!'] }
            ],
            near: { '我喜歡甜的': [0, 'Clear. 凡是…都 makes it a rule: everything sweet.'], '喜歡甜的': [0, 'Clear. 凡是…都 makes it a rule: everything sweet.'], '甜的我喜歡': [0, 'Clear. 凡是…都 makes it a rule: everything sweet.'], '甜的我都喜歡': [0, 'Clear. 凡是…都 makes it a rule: everything sweet.'], '我都喜歡甜的': [0, 'Clear. 凡是…都 makes it a rule: everything sweet.'], '甜的都喜歡': [0, 'Clear. 凡是…都 makes it a rule: everything sweet.'], '我喜歡好吃的': [1, 'Clear. 凡是…都 makes it a rule: everything tasty.'], '喜歡好吃的': [1, 'Clear. 凡是…都 makes it a rule: everything tasty.'], '好吃的我喜歡': [1, 'Clear. 凡是…都 makes it a rule: everything tasty.'], '好吃的我都喜歡': [1, 'Clear. 凡是…都 makes it a rule: everything tasty.'], '我都喜歡好吃的': [1, 'Clear. 凡是…都 makes it a rule: everything tasty.'], '好吃的都喜歡': [1, 'Clear. 凡是…都 makes it a rule: everything tasty.'], '凡是甜的我喜歡': [0, 'She gets it. The order is 凡是…，我都….'], '我凡是甜的都喜歡': [0, 'She gets it. The order is 凡是…，我都….'], '凡是好吃的我喜歡': [1, 'She gets it. The order is 凡是…，我都….'], '我凡是好吃的都喜歡': [1, 'She gets it. The order is 凡是…，我都….'], '我喜歡': [0, 'Clear. 凡是甜的 says what you like.'], '我都喜歡': [0, 'Clear. 凡是甜的 says what you like.'], '喜歡': [0, 'Clear. 凡是甜的 says what you like.'], '都喜歡': [0, 'Clear. 凡是甜的 says what you like.'] },
            slips: {}
          },
          {
            say: ['來，你的湯圓！手錶你還要嗎？', 'Lái, nǐ de tāngyuán! Shǒubiǎo nǐ hái yào ma?', 'Here, your rice balls! Do you still want the watch?'],
            goal: 'As for the watch: you don’t want it, or you’ll think about it.',
            tiles: '至於/手錶/我/不要了/再考慮', pins: 'zhìyú/shǒubiǎo/wǒ/bú yào le/zài kǎolǜ',
            ways: [
              { zh: '至於手錶，我不要了。', py: 'Zhìyú shǒubiǎo, wǒ bú yào le.', p: 'zhiyu', alts: ['至於手錶不要了'], reply: ['哈哈，好吧！元宵節快樂！', 'Hāhā, hǎo ba! Yuánxiāojié kuàilè!', 'Haha, all right! Happy Lantern Festival!'] },
              { zh: '至於手錶，我再考慮。', py: 'Zhìyú shǒubiǎo, wǒ zài kǎolǜ.', p: 'zhiyu', alts: ['至於手錶再考慮'], reply: ['明天就沒有了喔！元宵節快樂！', 'Míngtiān jiù méiyǒu le o! Yuánxiāojié kuàilè!', 'It’ll be gone tomorrow! Happy Lantern Festival!'] }
            ],
            near: { '手錶我不要了': [0, 'Clear. 至於 turns to the watch: as for.'], '我不要了': [0, 'Clear. 至於 turns to the watch: as for.'], '我手錶不要了': [0, 'Clear. 至於 turns to the watch: as for.'], '手錶不要了': [0, 'Clear. 至於 turns to the watch: as for.'], '不要了': [0, 'Clear. 至於 turns to the watch: as for.'], '手錶我再考慮': [1, 'Clear. 至於 turns to the watch: as for.'], '我再考慮': [1, 'Clear. 至於 turns to the watch: as for.'], '再考慮': [1, 'Clear. 至於 turns to the watch: as for.'], '手錶再考慮': [1, 'Clear. 至於 turns to the watch: as for.'], '我手錶再考慮': [1, 'Clear. 至於 turns to the watch: as for.'] },
            slips: {}
          }
        ]
      }
    ]
  },
  {
    id: 'police', name: 'POLICE DESK', district: 'GROWTH & ROADS', who: ['黃小姐', 'Huáng xiǎojiě', 'she takes the reports', 'she'], voice: 'zh-TW-HsiaoChenNeural +20Hz +4%',
    confused: [
      ['對不起，我沒寫下來，請再說一次。', 'Duìbuqǐ, wǒ méi xiě xiàlái, qǐng zài shuō yí cì.', 'Sorry, I didn’t get that down. Please say it again.'],
      ['別急，慢慢說。', 'Bié jí, mànmàn shuō.', 'No hurry, take your time.'],
      ['嗯？您是說……？', 'Ń? Nín shì shuō…?', 'Hm? You mean …?']
    ],
    talks: [
      {
        id: 'wallet', title: 'WHERE’S MY WALLET?', about: 'You’re traveling, and your wallet is gone. You report it.',
        turns: [
          {
            say: ['您好，怎麼了？', 'Nín hǎo, zěnme le?', 'Hello, what’s the matter?'],
            goal: 'You thought your wallet was in your backpack, but actually it’s gone.',
            tiles: '我/以為/錢包/在背包裡/其實/不見了', pins: 'wǒ/yǐwéi/qiánbāo/zài bēibāo lǐ/qíshí/bú jiàn le',
            ways: [
              { zh: '我以為錢包在背包裡，其實不見了。', py: 'Wǒ yǐwéi qiánbāo zài bēibāo lǐ, qíshí bú jiàn le.', p: 'yiwei-qishi', alts: ['以為錢包在背包裡其實不見了', '以為在背包裡其實不見了', '以為在背包裡其實錢包不見了', '我以為在背包裡其實錢包不見了', '我以為在背包裡其實不見了'], reply: ['好，請坐。是什麼樣的錢包？', 'Hǎo, qǐng zuò. Shì shénme yàng de qiánbāo?', 'All right, please sit down. What does the wallet look like?'] }
            ],
            near: { '我錢包不見了': [0, 'Clear. 以為…其實 tells her what you believed at first.'], '錢包不見了': [0, 'Clear. 以為…其實 tells her what you believed at first.'], '不見了': [0, 'Clear. 以為…其實 tells her what you believed at first.'], '我以為錢包在背包裡不見了': [0, 'She gets it. 其實 brings the truth.'], '其實錢包不見了': [0, 'Clear. Start with what you believed: 我以為….'], '錢包其實不見了': [0, 'Clear. Start with what you believed: 我以為….'], '其實我錢包不見了': [0, 'Clear. Start with what you believed: 我以為….'], '我錢包其實不見了': [0, 'Clear. Start with what you believed: 我以為….'], '其實不見了': [0, 'Clear. Start with what you believed: 我以為….'] },
            slips: { '錢包在背包裡': ['在背包裡？那太好了！沒有丟啊？', 'Zài bēibāo lǐ? Nà tài hǎo le! Méiyǒu diū a?', 'In your backpack? That’s great! So it isn’t lost?'], '我錢包在背包裡': ['在背包裡？那太好了！沒有丟啊？', 'Zài bēibāo lǐ? Nà tài hǎo le! Méiyǒu diū a?', 'In your backpack? That’s great! So it isn’t lost?'], '在背包裡': ['在背包裡？那太好了！沒有丟啊？', 'Zài bēibāo lǐ? Nà tài hǎo le! Méiyǒu diū a?', 'In your backpack? That’s great! So it isn’t lost?'], '其實錢包在背包裡': ['在背包裡？那太好了！沒有丟啊？', 'Zài bēibāo lǐ? Nà tài hǎo le! Méiyǒu diū a?', 'In your backpack? That’s great! So it isn’t lost?'], '錢包其實在背包裡': ['在背包裡？那太好了！沒有丟啊？', 'Zài bēibāo lǐ? Nà tài hǎo le! Méiyǒu diū a?', 'In your backpack? That’s great! So it isn’t lost?'], '我以為不見了其實錢包在背包裡': ['在背包裡？那太好了！沒有丟啊？', 'Zài bēibāo lǐ? Nà tài hǎo le! Méiyǒu diū a?', 'In your backpack? That’s great! So it isn’t lost?'], '我以為錢包不見了其實在背包裡': ['在背包裡？那太好了！沒有丟啊？', 'Zài bēibāo lǐ? Nà tài hǎo le! Méiyǒu diū a?', 'In your backpack? That’s great! So it isn’t lost?'], '我以為不見了其實在背包裡': ['在背包裡？那太好了！沒有丟啊？', 'Zài bēibāo lǐ? Nà tài hǎo le! Méiyǒu diū a?', 'In your backpack? That’s great! So it isn’t lost?'], '以為錢包不見了其實在背包裡': ['在背包裡？那太好了！沒有丟啊？', 'Zài bēibāo lǐ? Nà tài hǎo le! Méiyǒu diū a?', 'In your backpack? That’s great! So it isn’t lost?'] }
          },
          {
            say: ['您那時候一定很緊張吧？', 'Nín nà shíhou yídìng hěn jǐnzhāng ba?', 'You must have been nervous then?'],
            goal: 'Yes: when you saw the backpack was open, you were instantly anxious.',
            tiles: '看到/背包/開了/我/頓時/很焦急/不緊張', pins: 'kàndào/bēibāo/kāi le/wǒ/dùnshí/hěn jiāojí/bù jǐnzhāng',
            ways: [
              { zh: '看到背包開了，我頓時很焦急。', py: 'Kàndào bēibāo kāi le, wǒ dùnshí hěn jiāojí.', p: 'dunshi', alts: ['我看到背包開了頓時很焦急', '看到背包開了頓時很焦急', '看到背包開了頓時我很焦急'], reply: ['我懂。在人多的地方，往往有竊賊。', 'Wǒ dǒng. Zài rén duō de dìfang, wǎngwǎng yǒu qièzéi.', 'I understand. There tend to be thieves in crowded places.'] }
            ],
            near: { '看到背包開了我很焦急': [0, 'Clear. With 看到背包開了 and 頓時, it happens in an instant.'], '我看到背包開了很焦急': [0, 'Clear. With 看到背包開了 and 頓時, it happens in an instant.'], '看到背包開了很焦急': [0, 'Clear. With 看到背包開了 and 頓時, it happens in an instant.'], '我很焦急': [0, 'Clear. With 看到背包開了 and 頓時, it happens in an instant.'], '很焦急': [0, 'Clear. With 看到背包開了 and 頓時, it happens in an instant.'], '我頓時很焦急': [0, 'Clear. With 看到背包開了 and 頓時, it happens in an instant.'], '頓時很焦急': [0, 'Clear. With 看到背包開了 and 頓時, it happens in an instant.'], '背包開了我頓時很焦急': [0, 'Clear. 看到 says how you noticed.'], '背包開了我很焦急': [0, 'Clear. 看到 says how you noticed.'], '背包開了頓時很焦急': [0, 'Clear. 看到 says how you noticed.'], '背包開了很焦急': [0, 'Clear. 看到 says how you noticed.'] },
            slips: { '我不緊張': ['不緊張？您真冷靜！', 'Bù jǐnzhāng? Nín zhēn lěngjìng!', 'Not nervous? You’re so calm!'], '不緊張': ['不緊張？您真冷靜！', 'Bù jǐnzhāng? Nín zhēn lěngjìng!', 'Not nervous? You’re so calm!'], '看到背包開了我不緊張': ['不緊張？您真冷靜！', 'Bù jǐnzhāng? Nín zhēn lěngjìng!', 'Not nervous? You’re so calm!'], '我看到背包開了不緊張': ['不緊張？您真冷靜！', 'Bù jǐnzhāng? Nín zhēn lěngjìng!', 'Not nervous? You’re so calm!'], '看到背包開了不緊張': ['不緊張？您真冷靜！', 'Bù jǐnzhāng? Nín zhēn lěngjìng!', 'Not nervous? You’re so calm!'] }
          },
          {
            say: ['我們會尋找。您還有問題嗎？', 'Wǒmen huì xúnzhǎo. Nín hái yǒu wèntí ma?', 'We’ll search for it. Do you have any other questions?'],
            goal: 'Ask how you can find the wallet, or get your ID replaced.',
            tiles: '我/要如何/才能/找到錢包/補辦證件', pins: 'wǒ/yào rúhé/cái néng/zhǎodào qiánbāo/bǔbàn zhèngjiàn',
            ways: [
              { zh: '我要如何才能找到錢包？', py: 'Wǒ yào rúhé cái néng zhǎodào qiánbāo?', p: 'ruhe-caineng', alts: ['要如何才能找到錢包', '要如何我才能找到錢包'], reply: ['先問捷運站，常常有人會送去那裡。', 'Xiān wèn jiéyùn zhàn, chángcháng yǒu rén huì sòng qù nàlǐ.', 'Ask at the metro station first. People often hand things in there.'] },
              { zh: '我要如何才能補辦證件？', py: 'Wǒ yào rúhé cái néng bǔbàn zhèngjiàn?', p: 'ruhe-caineng', alts: ['要如何才能補辦證件', '要如何我才能補辦證件'], reply: ['拿這張紙去市政府就可以了。', 'Ná zhè zhāng zhǐ qù shìzhèngfǔ jiù kěyǐ le.', 'Take this paper to the city hall, that’s all.'] }
            ],
            near: { '我要如何找到錢包': [0, 'Clear. 才能 says it’s what you want to reach.'], '要如何找到錢包': [0, 'Clear. 才能 says it’s what you want to reach.'], '我要如何補辦證件': [1, 'Clear. 才能 says it’s what you want to reach.'], '要如何補辦證件': [1, 'Clear. 才能 says it’s what you want to reach.'] },
            slips: {}
          },
          {
            say: ['好了。您記得接下來要做什麼嗎？', 'Hǎo le. Nín jìde jiē xiàlái yào zuò shénme ma?', 'Done. Do you remember what to do next?'],
            goal: 'List the steps: first call the bank, next replace the ID, and then go to the hotel.',
            tiles: '首先/打電話給銀行/再/補辦證件/然後/回飯店', pins: 'shǒuxiān/dǎ diànhuà gěi yínháng/zài/bǔbàn zhèngjiàn/ránhòu/huí fàndiàn',
            ways: [
              { zh: '首先打電話給銀行，再補辦證件，然後回飯店。', py: 'Shǒuxiān dǎ diànhuà gěi yínháng, zài bǔbàn zhèngjiàn, ránhòu huí fàndiàn.', p: 'shouxian', alts: [], reply: ['對！祝您接下來的旅程順利！', 'Duì! Zhù nín jiē xiàlái de lǚchéng shùnlì!', 'Right! I hope the rest of your journey goes well!'] }
            ],
            near: { '首先補辦證件再打電話給銀行然後回飯店': [0, 'Clear. But call the bank first, so nobody can use your cards.'], '首先打電話給銀行然後補辦證件再回飯店': [0, 'Clear. The usual order is 首先…，再…，然後….'], '首先打電話給銀行然後補辦證件': [0, 'Clear. The usual order is 首先…，再…，然後….'], '首先打電話給銀行再補辦證件': [0, 'Clear. 首先…，再…，然後… keeps the three steps apart.'], '首先打電話給銀行補辦證件然後回飯店': [0, 'Clear. 首先…，再…，然後… keeps the three steps apart.'], '打電話給銀行再補辦證件': [0, 'Clear. 首先…，再…，然後… keeps the three steps apart.'], '打電話給銀行然後補辦證件': [0, 'Clear. 首先…，再…，然後… keeps the three steps apart.'], '打電話給銀行再補辦證件然後回飯店': [0, 'Clear. 首先…，再…，然後… keeps the three steps apart.'], '打電話給銀行然後補辦證件再回飯店': [0, 'Clear. 首先…，再…，然後… keeps the three steps apart.'], '首先打電話給銀行': [0, 'Right, that’s the first step. There are two more.'], '打電話給銀行': [0, 'Right, that’s the first step. There are two more.'] },
            slips: { '回飯店': ['先別回去！銀行要早點知道！', 'Xiān bié huíqù! Yínháng yào zǎodiǎn zhīdào!', 'Don’t go back yet! The bank has to know soon!'], '首先回飯店': ['先別回去！銀行要早點知道！', 'Xiān bié huíqù! Yínháng yào zǎodiǎn zhīdào!', 'Don’t go back yet! The bank has to know soon!'], '首先回飯店再打電話給銀行然後補辦證件': ['先別回去！銀行要早點知道！', 'Xiān bié huíqù! Yínháng yào zǎodiǎn zhīdào!', 'Don’t go back yet! The bank has to know soon!'], '首先回飯店再補辦證件然後打電話給銀行': ['先別回去！銀行要早點知道！', 'Xiān bié huíqù! Yínháng yào zǎodiǎn zhīdào!', 'Don’t go back yet! The bank has to know soon!'] }
          }
        ]
      }
    ]
  },
  {
    id: 'finish', name: 'CHARITY RUN', district: 'MEDALS & HANDS', who: ['小梅', 'Xiǎoméi', 'a volunteer at the finish line', 'she'], voice: 'zh-TW-HsiaoYuNeural -14Hz +2%',
    confused: [
      ['什麼？我沒聽清楚！', 'Shénme? Wǒ méi tīng qīngchǔ!', 'What? I didn’t hear that clearly!'],
      ['加油聲太大了，再說一次！', 'Jiāyóu shēng tài dà le, zài shuō yí cì!', 'The cheering is too loud, say it again!'],
      ['嗯？你的意思是……？', 'Ń? Nǐ de yìsi shì…?', 'Hm? You mean …?']
    ],
    talks: [
      {
        id: 'run', title: 'FIVE KILOMETERS FOR GOOD', about: 'It’s a run for charity in the park. You came without signing up.',
        turns: [
          {
            say: ['早安！歡迎來參加公益活動！', 'Zǎo’ān! Huānyíng lái cānjiā gōngyì huódòng!', 'Good morning! Welcome to our charity event!'],
            goal: 'Ask politely whether you can still join, or whether you have to pay.',
            tiles: '請問/我/是否/還能參加/要付錢', pins: 'qǐngwèn/wǒ/shìfǒu/hái néng cānjiā/yào fù qián',
            ways: [
              { zh: '請問我是否還能參加？', py: 'Qǐngwèn wǒ shìfǒu hái néng cānjiā?', p: 'shifou', alts: ['我是否還能參加', '請問是否還能參加', '是否還能參加', '請問是否我還能參加', '是否我還能參加'], reply: ['當然可以！這是你的號碼。', 'Dāngrán kěyǐ! Zhè shì nǐ de hàomǎ.', 'Of course! Here’s your number.'] },
              { zh: '請問我是否要付錢？', py: 'Qǐngwèn wǒ shìfǒu yào fù qián?', p: 'shifou', alts: ['我是否要付錢', '請問是否要付錢', '是否要付錢', '請問是否我要付錢', '是否我要付錢'], reply: ['一百塊就好，都會給需要的人。', 'Yìbǎi kuài jiù hǎo, dōu huì gěi xūyào de rén.', 'Just a hundred. It all goes to people who need it.'] }
            ],
            near: { '我還能參加': [0, 'She takes it as a question. 是否 makes it one: whether.'], '請問我還能參加': [0, 'She takes it as a question. 是否 makes it one: whether.'], '還能參加': [0, 'She takes it as a question. 是否 makes it one: whether.'], '請問還能參加': [0, 'She takes it as a question. 是否 makes it one: whether.'], '我要付錢': [1, 'She takes it as a question. 是否 makes it one: whether.'], '請問我要付錢': [1, 'She takes it as a question. 是否 makes it one: whether.'], '要付錢': [1, 'She takes it as a question. 是否 makes it one: whether.'], '請問要付錢': [1, 'She takes it as a question. 是否 makes it one: whether.'] },
            slips: {}
          },
          {
            say: ['你平常也跑步嗎？', 'Nǐ píngcháng yě pǎobù ma?', 'Do you usually run too?'],
            goal: 'You use running to relax, or to get rid of fatigue.',
            tiles: '我/以/跑步/來/放鬆/消除疲勞', pins: 'wǒ/yǐ/pǎobù/lái/fàngsōng/xiāochú píláo',
            ways: [
              { zh: '我以跑步來放鬆。', py: 'Wǒ yǐ pǎobù lái fàngsōng.', p: 'yi-lai', alts: ['以跑步來放鬆'], reply: ['真好！我都在家睡覺放鬆。', 'Zhēn hǎo! Wǒ dōu zài jiā shuìjiào fàngsōng.', 'Nice! I relax by sleeping at home.'] },
              { zh: '我以跑步來消除疲勞。', py: 'Wǒ yǐ pǎobù lái xiāochú píláo.', p: 'yi-lai', alts: ['以跑步來消除疲勞'], reply: ['跑步不會更累嗎？你真厲害！', 'Pǎobù bú huì gèng lèi ma? Nǐ zhēn lìhài!', 'Doesn’t running make you more tired? You’re amazing!'] }
            ],
            near: { '我跑步放鬆': [0, 'Clear. 以…來 is the formal way to say what you use.'], '跑步放鬆': [0, 'Clear. 以…來 is the formal way to say what you use.'], '我跑步來放鬆': [0, 'Clear. 以…來 is the formal way to say what you use.'], '跑步來放鬆': [0, 'Clear. 以…來 is the formal way to say what you use.'], '我跑步消除疲勞': [1, 'Clear. 以…來 is the formal way to say what you use.'], '跑步消除疲勞': [1, 'Clear. 以…來 is the formal way to say what you use.'], '我跑步來消除疲勞': [1, 'Clear. 以…來 is the formal way to say what you use.'], '跑步來消除疲勞': [1, 'Clear. 以…來 is the formal way to say what you use.'], '我跑步': [0, 'Clear. 以跑步來… says what it does for you.'], '跑步': [0, 'Clear. 以跑步來… says what it does for you.'], '我以跑步放鬆': [0, 'She gets it. 來 comes before the purpose.'], '以跑步放鬆': [0, 'She gets it. 來 comes before the purpose.'], '我以跑步消除疲勞': [1, 'She gets it. 來 comes before the purpose.'], '以跑步消除疲勞': [1, 'She gets it. 來 comes before the purpose.'] },
            slips: {}
          },
          {
            say: ['哇，你到了！累不累？', 'Wa, nǐ dào le! Lèi bu lèi?', 'Wow, you made it! Are you tired?'],
            goal: 'After a good deal of effort, you finally finished the run.',
            tiles: '經過一番/努力/我/終於/跑完/了', pins: 'jīngguò yì fān/nǔlì/wǒ/zhōngyú/pǎowán/le',
            ways: [
              { zh: '經過一番努力，我終於跑完了！', py: 'Jīngguò yì fān nǔlì, wǒ zhōngyú pǎowán le!', p: 'yifan', alts: ['我經過一番努力終於跑完了', '經過一番努力終於跑完了'], reply: ['恭喜！這是你的金牌，跑完的人都有！', 'Gōngxǐ! Zhè shì nǐ de jīnpái, pǎowán de rén dōu yǒu!', 'Congratulations! Here’s your gold medal. Everyone who finishes gets one!'] }
            ],
            near: { '我跑完了': [0, 'Clear. 經過一番努力 tells her it took something.'], '跑完了': [0, 'Clear. 經過一番努力 tells her it took something.'], '我終於跑完了': [0, 'Clear. 經過一番努力 tells her it took something.'], '終於跑完了': [0, 'Clear. 經過一番努力 tells her it took something.'], '經過一番努力我跑完了': [0, 'Clear. 終於 is the relief: finally.'], '我經過一番努力跑完了': [0, 'Clear. 終於 is the relief: finally.'], '經過一番努力跑完了': [0, 'Clear. 終於 is the relief: finally.'], '經過一番努力我終於跑完': [0, 'She gets it. It’s done, so end with 了.'], '我經過一番努力終於跑完': [0, 'She gets it. It’s done, so end with 了.'], '經過一番努力終於跑完': [0, 'She gets it. It’s done, so end with 了.'], '我跑完': [0, 'She gets it. It’s done, so end with 了.'], '我終於跑完': [0, 'She gets it. It’s done, so end with 了.'], '終於跑完': [0, 'She gets it. It’s done, so end with 了.'] },
            slips: {}
          },
          {
            say: ['明年你還會來跑嗎？', 'Míngnián nǐ hái huì lái pǎo ma?', 'Will you come and run again next year?'],
            goal: 'Yes, provided it doesn’t rain, or provided you have time.',
            tiles: '在/不下雨/有時間/的前提下/我/會來', pins: 'zài/bú xiàyǔ/yǒu shíjiān/de qiántí xià/wǒ/huì lái',
            ways: [
              { zh: '在不下雨的前提下，我會來。', py: 'Zài bú xiàyǔ de qiántí xià, wǒ huì lái.', p: 'qianti', alts: ['我在不下雨的前提下會來', '我會來在不下雨的前提下', '在不下雨的前提下會來'], reply: ['哈哈，我們會跟天氣說！', 'Hāhā, wǒmen huì gēn tiānqì shuō!', 'Haha, we’ll have a word with the weather!'] },
              { zh: '在有時間的前提下，我會來。', py: 'Zài yǒu shíjiān de qiántí xià, wǒ huì lái.', p: 'qianti', alts: ['我在有時間的前提下會來', '我會來在有時間的前提下', '在有時間的前提下會來'], reply: ['太好了，明年見！', 'Tài hǎo le, míngnián jiàn!', 'Great, see you next year!'] }
            ],
            near: { '我會來': [0, 'Clear. 在…的前提下 adds your condition.'], '會來': [0, 'Clear. 在…的前提下 adds your condition.'], '不下雨我會來': [0, 'Clear. 在…的前提下 is the formal frame for a condition.'], '不下雨會來': [0, 'Clear. 在…的前提下 is the formal frame for a condition.'], '有時間我會來': [1, 'Clear. 在…的前提下 is the formal frame for a condition.'], '有時間會來': [1, 'Clear. 在…的前提下 is the formal frame for a condition.'], '我有時間會來': [1, 'Clear. 在…的前提下 is the formal frame for a condition.'], '不下雨的前提下我會來': [0, 'She gets it. The frame opens with 在.'], '不下雨的前提下會來': [0, 'She gets it. The frame opens with 在.'], '我不下雨會來': [0, 'She gets it. The frame opens with 在.'], '有時間的前提下我會來': [1, 'She gets it. The frame opens with 在.'], '有時間的前提下會來': [1, 'She gets it. The frame opens with 在.'] },
            slips: {}
          }
        ]
      }
    ]
  },
  {
    id: 'clinic', name: 'CLINIC', district: 'HABITS & HEALING', who: ['許醫師', 'Xǔ yīshī', 'a doctor', 'she'], voice: 'zh-TW-HsiaoChenNeural -18Hz -4%',
    confused: [
      ['對不起，請再說一次。', 'Duìbuqǐ, qǐng zài shuō yí cì.', 'Sorry, please say it again.'],
      ['嗯？我不太懂。', 'Ń? Wǒ bú tài dǒng.', 'Hm? I don’t quite understand.'],
      ['慢慢說，哪裡不舒服？', 'Mànmàn shuō, nǎlǐ bù shūfu?', 'Take your time. Where does it hurt?']
    ],
    talks: [
      {
        id: 'cough', title: 'THAT COUGH', about: 'You’ve had a cough for two weeks. The doctor has questions.',
        turns: [
          {
            say: ['你咳嗽兩個星期了？你抽菸嗎？', 'Nǐ késòu liǎng ge xīngqí le? Nǐ chōuyān ma?', 'You’ve been coughing for two weeks? Do you smoke?'],
            goal: 'You don’t smoke, but you’re forced to breathe secondhand smoke.',
            tiles: '我/不抽菸/可是/被迫/吸二手菸', pins: 'wǒ/bù chōuyān/kěshì/bèipò/xī èrshǒuyān',
            ways: [
              { zh: '我不抽菸，可是被迫吸二手菸。', py: 'Wǒ bù chōuyān, kěshì bèipò xī èrshǒuyān.', p: 'beipo', alts: ['不抽菸可是被迫吸二手菸', '不抽菸可是我被迫吸二手菸', '我被迫吸二手菸', '被迫吸二手菸'], reply: ['難怪你咳嗽！二手菸也很不好。', 'Nánguài nǐ késòu! Èrshǒuyān yě hěn bù hǎo.', 'No wonder you’re coughing! Secondhand smoke is bad too.'] }
            ],
            near: { '我不抽菸': [0, 'Clear. Now tell her about the smoke around you.'], '不抽菸': [0, 'Clear. Now tell her about the smoke around you.'], '我不抽菸可是吸二手菸': [0, 'Clear. 被迫 says you have no choice.'], '不抽菸可是吸二手菸': [0, 'Clear. 被迫 says you have no choice.'], '我吸二手菸': [0, 'Clear. 被迫 says you have no choice.'], '不抽菸可是我吸二手菸': [0, 'Clear. 被迫 says you have no choice.'], '吸二手菸': [0, 'Clear. 被迫 says you have no choice.'] },
            slips: {}
          },
          {
            say: ['有人在你的公司裡抽菸嗎？', 'Yǒu rén zài nǐ de gōngsī lǐ chōuyān ma?', 'Do people smoke in your office?'],
            goal: 'Yes. If anyone smokes, you should stop them, or tell the boss.',
            tiles: '若有/人抽菸/我/應該/制止他/告訴老闆', pins: 'ruò yǒu/rén chōuyān/wǒ/yīnggāi/zhìzhǐ tā/gàosu lǎobǎn',
            ways: [
              { zh: '若有人抽菸，我應該制止他。', py: 'Ruò yǒu rén chōuyān, wǒ yīnggāi zhìzhǐ tā.', p: 'ruoyou', alts: ['若有人抽菸應該制止他'], reply: ['很好！說的時候客氣一點。', 'Hěn hǎo! Shuō de shíhou kèqì yìdiǎn.', 'Very good! Be polite when you say it.'] },
              { zh: '若有人抽菸，我應該告訴老闆。', py: 'Ruò yǒu rén chōuyān, wǒ yīnggāi gàosu lǎobǎn.', p: 'ruoyou', alts: ['若有人抽菸應該告訴老闆'], reply: ['對，在公司裡抽菸是違規的。', 'Duì, zài gōngsī lǐ chōuyān shì wéiguī de.', 'Right, smoking in the office breaks the rules.'] }
            ],
            near: { '我應該制止他': [0, 'Clear. 若有人抽菸 says when.'], '應該制止他': [0, 'Clear. 若有人抽菸 says when.'], '我應該告訴老闆': [1, 'Clear. 若有人抽菸 says when.'], '應該告訴老闆': [1, 'Clear. 若有人抽菸 says when.'], '若有人抽菸我制止他': [0, 'Clear. 應該 says it’s the right thing to do.'], '若有人抽菸制止他': [0, 'Clear. 應該 says it’s the right thing to do.'], '我制止他': [0, 'Clear. 應該 says it’s the right thing to do.'], '若有人抽菸我告訴老闆': [1, 'Clear. 應該 says it’s the right thing to do.'], '若有人抽菸告訴老闆': [1, 'Clear. 應該 says it’s the right thing to do.'], '我告訴老闆': [1, 'Clear. 應該 says it’s the right thing to do.'] },
            slips: {}
          },
          {
            say: ['你看起來很累，明天請假吧。', 'Nǐ kàn qǐlái hěn lèi, míngtiān qǐngjià ba.', 'You look tired. Take tomorrow off.'],
            goal: 'No need: as long as you sleep a bit, or take medicine, you can still work.',
            tiles: '只要/睡一下/吃藥/我/仍能/上班', pins: 'zhǐyào/shuì yíxià/chī yào/wǒ/réng néng/shàngbān',
            ways: [
              { zh: '只要睡一下，我仍能上班。', py: 'Zhǐyào shuì yíxià, wǒ réng néng shàngbān.', p: 'rengneng', alts: ['我只要睡一下仍能上班', '只要我睡一下仍能上班', '只要睡一下仍能上班'], reply: ['一下不夠，至少要睡八個小時！', 'Yíxià bú gòu, zhìshǎo yào shuì bā ge xiǎoshí!', 'A bit isn’t enough. At least eight hours!'] },
              { zh: '只要吃藥，我仍能上班。', py: 'Zhǐyào chī yào, wǒ réng néng shàngbān.', p: 'rengneng', alts: ['我只要吃藥仍能上班', '只要我吃藥仍能上班', '只要吃藥仍能上班'], reply: ['藥固然有用，可是你也要休息！', 'Yào gùrán yǒuyòng, kěshì nǐ yě yào xiūxi!', 'Granted, medicine helps, but you have to rest too!'] }
            ],
            near: { '我仍能上班': [0, 'Clear. 只要… says what it takes.'], '仍能上班': [0, 'Clear. 只要… says what it takes.'], '只要睡一下我上班': [0, 'She gets it. The frame is 只要…，我仍能….'], '我睡一下仍能上班': [0, 'She gets it. The frame is 只要…，我仍能….'], '睡一下我仍能上班': [0, 'She gets it. The frame is 只要…，我仍能….'], '睡一下仍能上班': [0, 'She gets it. The frame is 只要…，我仍能….'], '只要睡一下上班': [0, 'She gets it. The frame is 只要…，我仍能….'], '我吃藥仍能上班': [1, 'She gets it. The frame is 只要…，我仍能….'], '吃藥我仍能上班': [1, 'She gets it. The frame is 只要…，我仍能….'], '吃藥仍能上班': [1, 'She gets it. The frame is 只要…，我仍能….'] },
            slips: {}
          },
          {
            say: ['其實我最近也很累，常常睡不著。', 'Qíshí wǒ zuìjìn yě hěn lèi, chángcháng shuì bu zháo.', 'Actually I’m tired these days too. I often can’t sleep.'],
            goal: 'Advise the doctor: she’d better turn off her phone first, or drink some hot milk.',
            tiles: '要是/睡不著/你/最好先/關手機/喝熱牛奶', pins: 'yàoshi/shuì bu zháo/nǐ/zuì hǎo xiān/guān shǒujī/hē rè niúnǎi',
            ways: [
              { zh: '要是睡不著，你最好先關手機。', py: 'Yàoshi shuì bu zháo, nǐ zuì hǎo xiān guān shǒujī.', p: 'zuihaoxian', alts: ['要是你睡不著最好先關手機', '要是睡不著最好先關手機', '你要是睡不著最好先關手機'], reply: ['你說得對，我每天看手機看到半夜！', 'Nǐ shuō de duì, wǒ měitiān kàn shǒujī kàn dào bànyè!', 'You’re right, I look at my phone until midnight every day!'] },
              { zh: '要是睡不著，你最好先喝熱牛奶。', py: 'Yàoshi shuì bu zháo, nǐ zuì hǎo xiān hē rè niúnǎi.', p: 'zuihaoxian', alts: ['要是你睡不著最好先喝熱牛奶', '要是睡不著最好先喝熱牛奶', '你要是睡不著最好先喝熱牛奶'], reply: ['好主意！你比我更像醫生！', 'Hǎo zhúyì! Nǐ bǐ wǒ gèng xiàng yīshēng!', 'Good idea! You’re more of a doctor than I am!'] }
            ],
            near: { '你最好先關手機': [0, 'Clear. 要是睡不著 says when to do it.'], '最好先關手機': [0, 'Clear. 要是睡不著 says when to do it.'], '你最好先喝熱牛奶': [1, 'Clear. 要是睡不著 says when to do it.'], '最好先喝熱牛奶': [1, 'Clear. 要是睡不著 says when to do it.'], '睡不著你最好先關手機': [0, 'Clear. 要是 opens the condition: if.'], '睡不著最好先關手機': [0, 'Clear. 要是 opens the condition: if.'], '你睡不著最好先關手機': [0, 'Clear. 要是 opens the condition: if.'], '睡不著你最好先喝熱牛奶': [1, 'Clear. 要是 opens the condition: if.'], '睡不著最好先喝熱牛奶': [1, 'Clear. 要是 opens the condition: if.'], '你睡不著最好先喝熱牛奶': [1, 'Clear. 要是 opens the condition: if.'] },
            slips: {}
          }
        ]
      }
    ]
  },
  {
    id: 'stream', name: 'STREAM WALK', district: 'PLANS & STREAMS', who: ['小晴', 'Xiǎoqíng', 'a friend you hike with', 'she'], voice: 'zh-TW-HsiaoYuNeural +12Hz -4%',
    confused: [
      ['咦？你說什麼？', 'Yí? Nǐ shuō shénme?', 'Huh? What did you say?'],
      ['水聲太大了，我聽不到。', 'Shuǐ shēng tài dà le, wǒ tīng bu dào.', 'The water is too loud, I can’t hear.'],
      ['我不懂，再說一次吧。', 'Wǒ bù dǒng, zài shuō yí cì ba.', 'I don’t get it. Say it again.']
    ],
    talks: [
      {
        id: 'cleanup', title: 'IT USED TO BE CLEAR', about: 'You’re back at a stream you both swam in years ago.',
        turns: [
          {
            say: ['你看，溪流怎麼變成這樣？', 'Nǐ kàn, xīliú zěnme biànchéng zhèyàng?', 'Look, how did the stream get like this?'],
            goal: 'Explain: it became dirty because of the factory.',
            tiles: '溪流/因/工廠/變得/很髒/很清澈', pins: 'xīliú/yīn/gōngchǎng/biànde/hěn zāng/hěn qīngchè',
            ways: [
              { zh: '溪流因工廠變得很髒。', py: 'Xīliú yīn gōngchǎng biànde hěn zāng.', p: 'yin-biande', alts: ['因工廠變得很髒', '因工廠溪流變得很髒'], reply: ['真可惜！以前我們可以在這裡游泳。', 'Zhēn kěxí! Yǐqián wǒmen kěyǐ zài zhèlǐ yóuyǒng.', 'What a pity! We used to be able to swim here.'] }
            ],
            near: { '溪流很髒': [0, 'Clear. 因工廠 gives the cause.'], '溪流變得很髒': [0, 'Clear. 因工廠 gives the cause.'], '變得很髒': [0, 'Clear. 因工廠 gives the cause.'], '很髒': [0, 'Clear. 因工廠 gives the cause.'] },
            slips: { '溪流很清澈': ['清澈？你看，水是黑色的！', 'Qīngchè? Nǐ kàn, shuǐ shì hēisè de!', 'Clear? Look, the water is black!'], '溪流變得很清澈': ['清澈？你看，水是黑色的！', 'Qīngchè? Nǐ kàn, shuǐ shì hēisè de!', 'Clear? Look, the water is black!'], '很清澈': ['清澈？你看，水是黑色的！', 'Qīngchè? Nǐ kàn, shuǐ shì hēisè de!', 'Clear? Look, the water is black!'], '變得很清澈': ['清澈？你看，水是黑色的！', 'Qīngchè? Nǐ kàn, shuǐ shì hēisè de!', 'Clear? Look, the water is black!'], '溪流因工廠變得很清澈': ['清澈？你看，水是黑色的！', 'Qīngchè? Nǐ kàn, shuǐ shì hēisè de!', 'Clear? Look, the water is black!'], '因工廠變得很清澈': ['清澈？你看，水是黑色的！', 'Qīngchè? Nǐ kàn, shuǐ shì hēisè de!', 'Clear? Look, the water is black!'], '因工廠溪流變得很清澈': ['清澈？你看，水是黑色的！', 'Qīngchè? Nǐ kàn, shuǐ shì hēisè de!', 'Clear? Look, the water is black!'] }
          },
          {
            say: ['還有這麼多垃圾！', 'Hái yǒu zhème duō lèsè!', 'And so much garbage!'],
            goal: 'You feel it too: how could one not be angry, or disappointed?',
            tiles: '這/怎/不令人/生氣/失望/高興', pins: 'zhè/zěn/bú lìng rén/shēngqì/shīwàng/gāoxìng',
            ways: [
              { zh: '這怎不令人生氣？', py: 'Zhè zěn bú lìng rén shēngqì?', p: 'zenbu', alts: ['怎不令人生氣'], reply: ['對啊，是誰丟在這裡的？', 'Duì a, shì shéi diū zài zhèlǐ de?', 'Right, who threw it here?'] },
              { zh: '這怎不令人失望？', py: 'Zhè zěn bú lìng rén shīwàng?', p: 'zenbu', alts: ['怎不令人失望'], reply: ['唉，我們去年才撿過垃圾。', 'Ài, wǒmen qùnián cái jiǎn guo lèsè.', 'Sigh, we picked up garbage only last year.'] }
            ],
            near: { '生氣': [0, 'She gets it. 這怎不令人… makes it stronger.'], '失望': [1, 'She gets it. 這怎不令人… makes it stronger.'] },
            slips: { '這怎不令人高興': ['高興？你在開玩笑吧！', 'Gāoxìng? Nǐ zài kāi wánxiào ba!', 'Happy? You must be joking!'], '怎不令人高興': ['高興？你在開玩笑吧！', 'Gāoxìng? Nǐ zài kāi wánxiào ba!', 'Happy? You must be joking!'], '高興': ['高興？你在開玩笑吧！', 'Gāoxìng? Nǐ zài kāi wánxiào ba!', 'Happy? You must be joking!'] }
          },
          {
            say: ['那我們能做什麼呢？', 'Nà wǒmen néng zuò shénme ne?', 'So what can we do?'],
            goal: 'Suggest something: picking up garbage, or planting trees, helps protect the environment.',
            tiles: '撿垃圾/種樹/有助於/保護/環境', pins: 'jiǎn lèsè/zhòng shù/yǒuzhùyú/bǎohù/huánjìng',
            ways: [
              { zh: '撿垃圾有助於保護環境。', py: 'Jiǎn lèsè yǒuzhùyú bǎohù huánjìng.', p: 'youzhuyu', alts: ['撿垃圾有助於環境', '撿垃圾種樹有助於保護環境', '種樹撿垃圾有助於保護環境', '撿垃圾種樹有助於環境', '種樹撿垃圾有助於環境'], reply: ['好！我的背包裡有袋子。', 'Hǎo! Wǒ de bēibāo lǐ yǒu dàizi.', 'Good! There are bags in my backpack.'] },
              { zh: '種樹有助於保護環境。', py: 'Zhòng shù yǒuzhùyú bǎohù huánjìng.', p: 'youzhuyu', alts: ['種樹有助於環境'], reply: ['好主意！春天我們一起種吧。', 'Hǎo zhúyì! Chūntiān wǒmen yìqǐ zhòng ba.', 'Good idea! Let’s plant some together in spring.'] }
            ],
            near: { '撿垃圾': [0, 'Clear. 有助於 says it helps.'], '撿垃圾保護環境': [0, 'Clear. 有助於 says it helps.'], '種樹': [1, 'Clear. 有助於 says it helps.'], '種樹保護環境': [1, 'Clear. 有助於 says it helps.'], '保護環境': [0, 'Yes, but how? Say what helps: 撿垃圾有助於….'], '有助於保護環境': [0, 'Yes, but how? Say what helps: 撿垃圾有助於….'] },
            slips: {}
          },
          {
            say: ['下個星期六再來吧！我們找誰？', 'Xià ge xīngqíliù zài lái ba! Wǒmen zhǎo shéi?', 'Let’s come again next Saturday! Who shall we ask?'],
            goal: 'Everyone: whether adults or children, all can come.',
            tiles: '不論/大人也好/小孩也好/都/可以/來', pins: 'búlùn/dàrén yě hǎo/xiǎohái yě hǎo/dōu/kěyǐ/lái',
            ways: [
              { zh: '不論大人也好，小孩也好，都可以來。', py: 'Búlùn dàrén yě hǎo, xiǎohái yě hǎo, dōu kěyǐ lái.', p: 'yehao', alts: ['不論小孩也好大人也好都可以來'], reply: ['太好了，人多力量大！', 'Tài hǎo le, rén duō lìliàng dà!', 'Great, many hands make light work!'] }
            ],
            near: { '都可以來': [0, 'Clear. 不論…也好，…也好 names who you mean.'], '可以來': [0, 'Clear. 不論…也好，…也好 names who you mean.'], '大人也好小孩也好都可以來': [0, 'Clear. 不論 opens the frame: no matter whether.'], '小孩也好大人也好都可以來': [0, 'Clear. 不論 opens the frame: no matter whether.'], '不論大人也好小孩也好可以來': [0, 'She gets it. The frame needs 都: all of them.'], '不論小孩也好大人也好可以來': [0, 'She gets it. The frame needs 都: all of them.'], '大人也好小孩也好可以來': [0, 'She gets it. The frame needs 都: all of them.'], '小孩也好大人也好可以來': [0, 'She gets it. The frame needs 都: all of them.'], '不論大人也好小孩也好都來': [0, 'Clear. 都可以來 makes it a full invitation.'], '不論小孩也好大人也好都來': [0, 'Clear. 都可以來 makes it a full invitation.'], '大人也好小孩也好都來': [0, 'Clear. 都可以來 makes it a full invitation.'], '小孩也好大人也好都來': [0, 'Clear. 都可以來 makes it a full invitation.'], '都來': [0, 'Clear. 都可以來 makes it a full invitation.'], '不論大人也好小孩也好都可以': [0, 'Clear. 都可以來 makes it a full invitation.'], '不論小孩也好大人也好都可以': [0, 'Clear. 都可以來 makes it a full invitation.'], '大人也好小孩也好都可以': [0, 'Clear. 都可以來 makes it a full invitation.'], '小孩也好大人也好都可以': [0, 'Clear. 都可以來 makes it a full invitation.'] },
            slips: {}
          }
        ]
      }
    ]
  },
  {
    id: 'salad', name: 'SALAD BAR', district: 'TASTE & HEALTH', who: ['小琪', 'Xiǎoqí', 'a friend who just went vegetarian', 'she'], voice: 'zh-TW-HsiaoChenNeural +18Hz +10%',
    confused: [
      ['什麼？再說一次！', 'Shénme? Zài shuō yí cì!', 'What? Say it again!'],
      ['咦？你是說菜單嗎？', 'Yí? Nǐ shì shuō càidān ma?', 'Huh? Do you mean the menu?'],
      ['我聽不懂，你餓了嗎？', 'Wǒ tīng bu dǒng, nǐ è le ma?', 'I don’t understand. Are you hungry?']
    ],
    talks: [
      {
        id: 'green', title: 'NO MEAT TODAY', about: 'Your friend picked a vegetarian restaurant. You were hoping for a steak.',
        turns: [
          {
            say: ['你看，這裡有什麼菜？', 'Nǐ kàn, zhèlǐ yǒu shénme cài?', 'Look, what dishes do they have here?'],
            goal: 'You look: it’s mostly vegetables, or mostly tofu.',
            tiles: '這裡的菜/以/蔬菜/豆腐/牛肉/居多', pins: 'zhèlǐ de cài/yǐ/shūcài/dòufu/niúròu/jūduō',
            ways: [
              { zh: '這裡的菜以蔬菜居多。', py: 'Zhèlǐ de cài yǐ shūcài jūduō.', p: 'juduo', alts: ['以蔬菜居多'], reply: ['對啊，這是素食餐廳！', 'Duì a, zhè shì sùshí cāntīng!', 'Yes, it’s a vegetarian restaurant!'] },
              { zh: '這裡的菜以豆腐居多。', py: 'Zhèlǐ de cài yǐ dòufu jūduō.', p: 'juduo', alts: ['以豆腐居多'], reply: ['豆腐有很多蛋白質喔！', 'Dòufu yǒu hěn duō dànbáizhí o!', 'Tofu has a lot of protein!'] }
            ],
            near: { '蔬菜': [0, 'Clear. The frame is 以…居多.'], '這裡的菜蔬菜居多': [0, 'Clear. The frame is 以…居多.'], '蔬菜居多': [0, 'Clear. The frame is 以…居多.'], '豆腐': [1, 'Clear. The frame is 以…居多.'], '這裡的菜豆腐居多': [1, 'Clear. The frame is 以…居多.'], '豆腐居多': [1, 'Clear. The frame is 以…居多.'] },
            slips: { '這裡的菜以牛肉居多': ['牛肉？這裡沒有肉啊！', 'Niúròu? Zhèlǐ méiyǒu ròu a!', 'Beef? There’s no meat here!'], '以牛肉居多': ['牛肉？這裡沒有肉啊！', 'Niúròu? Zhèlǐ méiyǒu ròu a!', 'Beef? There’s no meat here!'], '牛肉': ['牛肉？這裡沒有肉啊！', 'Niúròu? Zhèlǐ méiyǒu ròu a!', 'Beef? There’s no meat here!'], '牛肉居多': ['牛肉？這裡沒有肉啊！', 'Niúròu? Zhèlǐ méiyǒu ròu a!', 'Beef? There’s no meat here!'], '這裡的菜牛肉居多': ['牛肉？這裡沒有肉啊！', 'Niúròu? Zhèlǐ méiyǒu ròu a!', 'Beef? There’s no meat here!'] }
          },
          {
            say: ['我不吃肉了。你覺得素食怎麼樣？', 'Wǒ bù chī ròu le. Nǐ juéde sùshí zěnmeyàng?', 'I don’t eat meat any more. What do you think of vegetarian food?'],
            goal: 'Granted, it’s healthy, but meat is tasty.',
            tiles: '素食/固然/很健康/可是/肉/很好吃', pins: 'sùshí/gùrán/hěn jiànkāng/kěshì/ròu/hěn hǎochī',
            ways: [
              { zh: '素食固然很健康，可是肉很好吃。', py: 'Sùshí gùrán hěn jiànkāng, kěshì ròu hěn hǎochī.', p: 'guran', alts: [], reply: ['哈哈，你先吃吃看再說！', 'Hāhā, nǐ xiān chīchi kàn zài shuō!', 'Haha, try it first!'] }
            ],
            near: { '素食很健康可是肉很好吃': [0, 'Clear. 固然 admits her point first.'], '素食很健康肉很好吃': [0, 'Clear. 固然 admits her point first.'], '素食固然很健康肉很好吃': [0, 'Clear. 固然 admits her point first.'], '素食固然很健康': [0, 'Clear. Now the other side: 可是….'], '素食很健康': [0, 'Clear. Now the other side: 可是….'], '素食很健康可是很好吃': [0, 'She smiles: healthy and tasty? Say what’s tasty: 肉.'], '素食固然很健康可是很好吃': [0, 'She smiles: healthy and tasty? Say what’s tasty: 肉.'], '素食很好吃': [0, 'She’s happy to hear it. You wanted to say it’s healthy, but ….'], '素食固然很好吃': [0, 'She’s happy to hear it. You wanted to say it’s healthy, but ….'], '肉很好吃': [0, 'Clear, but admit her point first: 素食固然….'], '肉固然很好吃': [0, 'Clear, but admit her point first: 素食固然….'], '肉固然很好吃可是素食很健康': [0, 'Good Chinese, but now you’re on her side. What comes after 可是 counts more.'], '肉很好吃可是素食很健康': [0, 'Good Chinese, but now you’re on her side. What comes after 可是 counts more.'] },
            slips: { '肉很健康': ['肉很健康？醫生不是這樣說的！', 'Ròu hěn jiànkāng? Yīshēng bú shì zhèyàng shuō de!', 'Meat is healthy? That’s not what doctors say!'], '肉固然很健康': ['肉很健康？醫生不是這樣說的！', 'Ròu hěn jiànkāng? Yīshēng bú shì zhèyàng shuō de!', 'Meat is healthy? That’s not what doctors say!'], '素食固然很好吃可是肉很健康': ['肉很健康？醫生不是這樣說的！', 'Ròu hěn jiànkāng? Yīshēng bú shì zhèyàng shuō de!', 'Meat is healthy? That’s not what doctors say!'], '素食很好吃可是肉很健康': ['肉很健康？醫生不是這樣說的！', 'Ròu hěn jiànkāng? Yīshēng bú shì zhèyàng shuō de!', 'Meat is healthy? That’s not what doctors say!'], '肉很健康可是素食很好吃': ['肉很健康？醫生不是這樣說的！', 'Ròu hěn jiànkāng? Yīshēng bú shì zhèyàng shuō de!', 'Meat is healthy? That’s not what doctors say!'], '肉固然很健康可是素食很好吃': ['肉很健康？醫生不是這樣說的！', 'Ròu hěn jiànkāng? Yīshēng bú shì zhèyàng shuō de!', 'Meat is healthy? That’s not what doctors say!'] }
          },
          {
            say: ['這裡也有素漢堡，你想點嗎？', 'Zhèlǐ yě yǒu sù hànbǎo, nǐ xiǎng diǎn ma?', 'They have veggie burgers too. Do you want one?'],
            goal: 'For the sake of your health, you’ll have salad, or drink tea.',
            tiles: '為了/健康/著想/我/吃沙拉/喝茶', pins: 'wèile/jiànkāng/zhuóxiǎng/wǒ/chī shālā/hē chá',
            ways: [
              { zh: '為了健康著想，我吃沙拉。', py: 'Wèile jiànkāng zhuóxiǎng, wǒ chī shālā.', p: 'zhuoxiang', alts: ['我為了健康著想吃沙拉', '為了健康著想吃沙拉'], reply: ['哇，你也開始吃素了！', 'Wa, nǐ yě kāishǐ chī sù le!', 'Wow, you’re going vegetarian too!'] },
              { zh: '為了健康著想，我喝茶。', py: 'Wèile jiànkāng zhuóxiǎng, wǒ hē chá.', p: 'zhuoxiang', alts: ['我為了健康著想喝茶', '為了健康著想喝茶'], reply: ['只喝茶？那你會餓喔！', 'Zhǐ hē chá? Nà nǐ huì è o!', 'Just tea? Then you’ll be hungry!'] }
            ],
            near: { '我吃沙拉': [0, 'Clear. 為了健康著想 says why.'], '吃沙拉': [0, 'Clear. 為了健康著想 says why.'], '我喝茶': [1, 'Clear. 為了健康著想 says why.'], '喝茶': [1, 'Clear. 為了健康著想 says why.'], '為了健康我吃沙拉': [0, 'Clear. 著想 adds care: thinking of.'], '我為了健康吃沙拉': [0, 'Clear. 著想 adds care: thinking of.'], '為了健康吃沙拉': [0, 'Clear. 著想 adds care: thinking of.'], '為了健康我喝茶': [1, 'Clear. 著想 adds care: thinking of.'], '我為了健康喝茶': [1, 'Clear. 著想 adds care: thinking of.'], '為了健康喝茶': [1, 'Clear. 著想 adds care: thinking of.'] },
            slips: {}
          },
          {
            say: ['你喝喝看這個湯！味道怎麼樣？', 'Nǐ hēhe kàn zhège tāng! Wèidào zěnmeyàng?', 'Try this soup! How does it taste?'],
            goal: 'Hard to say: between sweet and sour, or between sweet and hot.',
            tiles: '味道/介於/甜和酸/甜和辣/之間', pins: 'wèidào/jièyú/tián hàn suān/tián hàn là/zhī jiān',
            ways: [
              { zh: '味道介於甜和酸之間。', py: 'Wèidào jièyú tián hàn suān zhī jiān.', p: 'jieyu', alts: ['介於甜和酸之間'], reply: ['那是番茄的味道，很好喝吧？', 'Nà shì fānqié de wèidào, hěn hǎohē ba?', 'That’s the tomato. It’s good, isn’t it?'] },
              { zh: '味道介於甜和辣之間。', py: 'Wèidào jièyú tián hàn là zhī jiān.', p: 'jieyu', alts: ['介於甜和辣之間'], reply: ['你要不要再喝一碗？', 'Nǐ yào bu yào zài hē yì wǎn?', 'Do you want another bowl?'] }
            ],
            near: { '甜和酸': [0, 'She gets it. The frame is 介於…之間.'], '味道甜和酸': [0, 'She gets it. The frame is 介於…之間.'], '甜和辣': [1, 'She gets it. The frame is 介於…之間.'], '味道甜和辣': [1, 'She gets it. The frame is 介於…之間.'], '味道介於甜和酸': [0, 'She gets it. The frame has two halves: 介於…之間.'], '介於甜和酸': [0, 'She gets it. The frame has two halves: 介於…之間.'], '味道甜和酸之間': [0, 'She gets it. The frame has two halves: 介於…之間.'], '甜和酸之間': [0, 'She gets it. The frame has two halves: 介於…之間.'], '味道介於甜和辣': [1, 'She gets it. The frame has two halves: 介於…之間.'], '介於甜和辣': [1, 'She gets it. The frame has two halves: 介於…之間.'], '味道甜和辣之間': [1, 'She gets it. The frame has two halves: 介於…之間.'], '甜和辣之間': [1, 'She gets it. The frame has two halves: 介於…之間.'] },
            slips: {}
          }
        ]
      }
    ]
  },
  {
    id: 'counter', name: 'PHONE COUNTER', district: 'SCREENS & BAGS', who: ['高小姐', 'Gāo xiǎojiě', 'she sells phones', 'she'], voice: 'zh-TW-HsiaoChenNeural -2Hz +6%',
    confused: [
      ['不好意思，您是說……？', 'Bù hǎoyìsi, nín shì shuō…?', 'Sorry, you mean …?'],
      ['對不起，我沒聽懂。', 'Duìbuqǐ, wǒ méi tīngdǒng.', 'I’m sorry, I didn’t understand.'],
      ['可以請您再說一次嗎？', 'Kěyǐ qǐng nín zài shuō yí cì ma?', 'Could you say that again, please?']
    ],
    talks: [
      {
        id: 'phone', title: 'THE NEWEST ONE', about: 'Your old phone has died. The clerk would love to sell you the biggest one.',
        turns: [
          {
            say: ['歡迎光臨！您平常用手機做什麼？', 'Huānyíng guānglín! Nín píngcháng yòng shǒujī zuò shénme?', 'Welcome! What do you usually do on your phone?'],
            goal: 'Tell her what comes first: mainly taking photos, or listening to music.',
            tiles: '我/以/拍照/聽音樂/為主', pins: 'wǒ/yǐ/pāizhào/tīng yīnyuè/wéi zhǔ',
            ways: [
              { zh: '我以拍照為主。', py: 'Wǒ yǐ pāizhào wéi zhǔ.', p: 'weizhu', alts: ['以拍照為主'], reply: ['那這支很適合您，晚上也能拍！', 'Nà zhè zhī hěn shìhé nín, wǎnshàng yě néng pāi!', 'Then this one suits you. It takes photos at night too!'] },
              { zh: '我以聽音樂為主。', py: 'Wǒ yǐ tīng yīnyuè wéi zhǔ.', p: 'weizhu', alts: ['以聽音樂為主'], reply: ['那您聽聽看，這支的聲音很好！', 'Nà nín tīngting kàn, zhè zhī de shēngyīn hěn hǎo!', 'Then have a listen. This one sounds great!'] }
            ],
            near: { '拍照': [0, 'Clear. 以…為主 says it’s the main thing.'], '我拍照': [0, 'Clear. 以…為主 says it’s the main thing.'], '聽音樂': [1, 'Clear. 以…為主 says it’s the main thing.'], '我聽音樂': [1, 'Clear. 以…為主 says it’s the main thing.'], '我拍照為主': [0, 'She gets it. The frame starts with 以.'], '拍照為主': [0, 'She gets it. The frame starts with 以.'], '我聽音樂為主': [1, 'She gets it. The frame starts with 以.'], '聽音樂為主': [1, 'She gets it. The frame starts with 以.'] },
            slips: { '我拍照聽音樂': ['都要？那先看這支吧。哪一個比較重要？', 'Dōu yào? Nà xiān kàn zhè zhī ba. Nǎ yí ge bǐjiào zhòngyào?', 'Both? Then look at this one first. Which matters more?'], '拍照聽音樂': ['都要？那先看這支吧。哪一個比較重要？', 'Dōu yào? Nà xiān kàn zhè zhī ba. Nǎ yí ge bǐjiào zhòngyào?', 'Both? Then look at this one first. Which matters more?'], '我聽音樂拍照': ['都要？那先看這支吧。哪一個比較重要？', 'Dōu yào? Nà xiān kàn zhè zhī ba. Nǎ yí ge bǐjiào zhòngyào?', 'Both? Then look at this one first. Which matters more?'], '聽音樂拍照': ['都要？那先看這支吧。哪一個比較重要？', 'Dōu yào? Nà xiān kàn zhè zhī ba. Nǎ yí ge bǐjiào zhòngyào?', 'Both? Then look at this one first. Which matters more?'] }
          },
          {
            say: ['您拿拿看，喜歡嗎？', 'Nín nána kàn, xǐhuan ma?', 'Hold it for a moment. Do you like it?'],
            goal: 'You do: it’s not only good-looking, it’s also light.',
            tiles: '這支手機/不僅/很好看/也/很輕/很重', pins: 'zhè zhī shǒujī/bùjǐn/hěn hǎokàn/yě/hěn qīng/hěn zhòng',
            ways: [
              { zh: '這支手機不僅很好看，也很輕。', py: 'Zhè zhī shǒujī bùjǐn hěn hǎokàn, yě hěn qīng.', p: 'bujin', alts: ['不僅很好看也很輕', '這支手機不僅很輕也很好看', '不僅很輕也很好看'], reply: ['對，攜帶很方便！', 'Duì, xīdài hěn fāngbiàn!', 'Yes, it’s easy to carry!'] }
            ],
            near: { '很好看': [0, 'Clear. 不僅…也 lets you say both.'], '這支手機很好看': [0, 'Clear. 不僅…也 lets you say both.'], '很輕': [0, 'Clear. 不僅…也 lets you say both.'], '這支手機很輕': [0, 'Clear. 不僅…也 lets you say both.'], '這支手機很輕很好看': [0, 'Clear. 不僅 makes the second point count more.'], '這支手機不僅很好看很輕': [0, 'Clear. 不僅 makes the second point count more.'], '這支手機不僅很輕很好看': [0, 'Clear. 不僅 makes the second point count more.'], '不僅很好看很輕': [0, 'Clear. 不僅 makes the second point count more.'], '不僅很輕很好看': [0, 'Clear. 不僅 makes the second point count more.'], '這支手機很好看也很輕': [0, 'Clear. 不僅 makes the second point count more.'], '很好看也很輕': [0, 'Clear. 不僅 makes the second point count more.'], '這支手機很輕也很好看': [0, 'Clear. 不僅 makes the second point count more.'], '很輕也很好看': [0, 'Clear. 不僅 makes the second point count more.'], '這支手機很好看很輕': [0, 'Clear. 不僅 makes the second point count more.'], '很好看很輕': [0, 'Clear. 不僅 makes the second point count more.'] },
            slips: { '很重': ['很重嗎？它只有一百五十公克！', 'Hěn zhòng ma? Tā zhǐ yǒu yìbǎi wǔshí gōngkè!', 'Heavy? It’s only 150 grams!'], '這支手機很重': ['很重嗎？它只有一百五十公克！', 'Hěn zhòng ma? Tā zhǐ yǒu yìbǎi wǔshí gōngkè!', 'Heavy? It’s only 150 grams!'], '這支手機不僅很好看也很重': ['很重嗎？它只有一百五十公克！', 'Hěn zhòng ma? Tā zhǐ yǒu yìbǎi wǔshí gōngkè!', 'Heavy? It’s only 150 grams!'], '不僅很好看也很重': ['很重嗎？它只有一百五十公克！', 'Hěn zhòng ma? Tā zhǐ yǒu yìbǎi wǔshí gōngkè!', 'Heavy? It’s only 150 grams!'], '這支手機不僅很重也很好看': ['很重嗎？它只有一百五十公克！', 'Hěn zhòng ma? Tā zhǐ yǒu yìbǎi wǔshí gōngkè!', 'Heavy? It’s only 150 grams!'], '不僅很重也很好看': ['很重嗎？它只有一百五十公克！', 'Hěn zhòng ma? Tā zhǐ yǒu yìbǎi wǔshí gōngkè!', 'Heavy? It’s only 150 grams!'], '這支手機很好看也很重': ['很重嗎？它只有一百五十公克！', 'Hěn zhòng ma? Tā zhǐ yǒu yìbǎi wǔshí gōngkè!', 'Heavy? It’s only 150 grams!'] }
          },
          {
            say: ['這支很熱門，現在大家都想買！', 'Zhè zhī hěn rèmén, xiànzài dàjiā dōu xiǎng mǎi!', 'It’s very popular. Everyone wants one now!'],
            goal: 'Admit that you’re no exception, or that your mom is no exception.',
            tiles: '我/媽媽/也/不/例外', pins: 'wǒ/māma/yě/bú/lìwài',
            ways: [
              { zh: '我也不例外。', py: 'Wǒ yě bú lìwài.', p: 'liwai', alts: [], reply: ['我也想要，可惜太貴了！', 'Wǒ yě xiǎng yào, kěxí tài guì le!', 'I want one too. Too bad it’s so expensive!'] },
              { zh: '我媽媽也不例外。', py: 'Wǒ māma yě bú lìwài.', p: 'liwai', alts: ['媽媽也不例外'], reply: ['那買兩支吧，第二支打八折！', 'Nà mǎi liǎng zhī ba, dì èr zhī dǎ bā zhé!', 'Then buy two. The second one is 20% off!'] }
            ],
            near: { '我不例外': [0, 'She gets it. 也 puts you with the others: 我也不例外.'], '不例外': [0, 'She gets it. 也 puts you with the others: 我也不例外.'], '也不例外': [0, 'She gets it. 也 puts you with the others: 我也不例外.'], '我媽媽不例外': [1, 'She gets it. 也 puts her with the others.'], '媽媽不例外': [1, 'She gets it. 也 puts her with the others.'] },
            slips: { '我例外': ['啊？不喜歡嗎？那看看別的吧！', 'Á? Bù xǐhuan ma? Nà kànkan bié de ba!', 'Oh? You don’t like it? Then look at another one!'], '我也例外': ['啊？不喜歡嗎？那看看別的吧！', 'Á? Bù xǐhuan ma? Nà kànkan bié de ba!', 'Oh? You don’t like it? Then look at another one!'], '例外': ['啊？不喜歡嗎？那看看別的吧！', 'Á? Bù xǐhuan ma? Nà kànkan bié de ba!', 'Oh? You don’t like it? Then look at another one!'], '我媽媽例外': ['啊？不喜歡嗎？那看看別的吧！', 'Á? Bù xǐhuan ma? Nà kànkan bié de ba!', 'Oh? You don’t like it? Then look at another one!'], '媽媽例外': ['啊？不喜歡嗎？那看看別的吧！', 'Á? Bù xǐhuan ma? Nà kànkan bié de ba!', 'Oh? You don’t like it? Then look at another one!'], '我媽媽也例外': ['啊？不喜歡嗎？那看看別的吧！', 'Á? Bù xǐhuan ma? Nà kànkan bié de ba!', 'Oh? You don’t like it? Then look at another one!'], '媽媽也例外': ['啊？不喜歡嗎？那看看別的吧！', 'Á? Bù xǐhuan ma? Nà kànkan bié de ba!', 'Oh? You don’t like it? Then look at another one!'] }
          },
          {
            say: ['容量呢？要不要最大的？', 'Róngliàng ne? Yào bu yào zuì dà de?', 'And the capacity? Would you like the biggest?'],
            goal: 'No: the capacity doesn’t need to be too big to be enough.',
            tiles: '容量/不必太大/就/夠了/不夠', pins: 'róngliàng/búbì tài dà/jiù/gòu le/bú gòu',
            ways: [
              { zh: '容量不必太大，就夠了。', py: 'Róngliàng búbì tài dà, jiù gòu le.', p: 'bubitai', alts: ['不必太大就夠了'], reply: ['好的，那這支便宜三千塊。', 'Hǎo de, nà zhè zhī piányi sānqiān kuài.', 'All right, then this one is 3,000 cheaper.'] }
            ],
            near: { '夠了': [0, 'Clear. 不必太大，就… says how little it takes.'], '容量夠了': [0, 'Clear. 不必太大，就… says how little it takes.'], '就夠了': [0, 'Clear. 不必太大，就… says how little it takes.'], '容量就夠了': [0, 'Clear. 不必太大，就… says how little it takes.'], '不必太大': [0, 'Clear. 就夠了 finishes the thought: it’s enough.'], '容量不必太大': [0, 'Clear. 就夠了 finishes the thought: it’s enough.'], '容量不必太大夠了': [0, 'She gets it. 就 links the two halves.'], '不必太大夠了': [0, 'She gets it. 就 links the two halves.'] },
            slips: { '不夠': ['不夠？那您需要最大的！', 'Bú gòu? Nà nín xūyào zuì dà de!', 'Not enough? Then you need the biggest!'], '容量不夠': ['不夠？那您需要最大的！', 'Bú gòu? Nà nín xūyào zuì dà de!', 'Not enough? Then you need the biggest!'], '就不夠': ['不夠？那您需要最大的！', 'Bú gòu? Nà nín xūyào zuì dà de!', 'Not enough? Then you need the biggest!'], '容量就不夠': ['不夠？那您需要最大的！', 'Bú gòu? Nà nín xūyào zuì dà de!', 'Not enough? Then you need the biggest!'], '容量不必太大就不夠': ['不夠？那您需要最大的！', 'Bú gòu? Nà nín xūyào zuì dà de!', 'Not enough? Then you need the biggest!'], '不必太大就不夠': ['不夠？那您需要最大的！', 'Bú gòu? Nà nín xūyào zuì dà de!', 'Not enough? Then you need the biggest!'], '容量不必太大不夠': ['不夠？那您需要最大的！', 'Bú gòu? Nà nín xūyào zuì dà de!', 'Not enough? Then you need the biggest!'] }
          }
        ]
      }
    ]
  },
  {
    id: 'teahouse', name: 'TEAHOUSE', district: 'LOFTS & TEACUPS', who: ['蘇老師', 'Sū lǎoshī', 'a tea master', 'she'], voice: 'zh-TW-HsiaoYuNeural -14Hz -8%',
    confused: [
      ['嗯？請慢慢說。', 'Ń? Qǐng mànmàn shuō.', 'Hm? Please take your time.'],
      ['我沒聽懂，先喝一口茶吧。', 'Wǒ méi tīngdǒng, xiān hē yì kǒu chá ba.', 'I didn’t follow. Have a sip of tea first.'],
      ['您的意思是……？', 'Nín de yìsi shì…?', 'You mean …?']
    ],
    talks: [
      {
        id: 'firstcup', title: 'THE FIRST CUP', about: 'It’s your first tea ceremony. The tea master watches you drink.',
        turns: [
          {
            say: ['請喝茶。你覺得怎麼樣？', 'Qǐng hē chá. Nǐ juéde zěnmeyàng?', 'Please have some tea. What do you think?'],
            goal: 'Be honest and kind: it’s not as sweet as milk tea, but it’s fragrant.',
            tiles: '這杯茶/雖不及/奶茶/甜/卻/很香', pins: 'zhè bēi chá/suī bùjí/nǎichá/tián/què/hěn xiāng',
            ways: [
              { zh: '這杯茶雖不及奶茶甜，卻很香。', py: 'Zhè bēi chá suī bùjí nǎichá tián, què hěn xiāng.', p: 'suibuji', alts: ['雖不及奶茶甜卻很香', '雖不及奶茶卻很香', '這杯茶雖不及奶茶卻很香'], reply: ['說得好！好茶要慢慢喝。', 'Shuō de hǎo! Hǎo chá yào mànmàn hē.', 'Well said! Good tea takes time.'] }
            ],
            near: { '很香': [0, 'Clear, and polite. 雖不及…卻 lets you compare.'], '這杯茶很香': [0, 'Clear, and polite. 雖不及…卻 lets you compare.'], '這杯茶雖不及奶茶甜很香': [0, 'She gets it. 卻 brings the turn: but still.'], '雖不及奶茶甜很香': [0, 'She gets it. 卻 brings the turn: but still.'], '這杯茶雖不及奶茶很香': [0, 'She gets it. 卻 brings the turn: but still.'], '雖不及奶茶很香': [0, 'She gets it. 卻 brings the turn: but still.'] },
            slips: { '這杯茶雖不及奶茶甜': ['奶茶？那是小孩子喝的！', 'Nǎichá? Nà shì xiǎo háizi hē de!', 'Milk tea? That’s for children!'], '這杯茶雖不及奶茶': ['奶茶？那是小孩子喝的！', 'Nǎichá? Nà shì xiǎo háizi hē de!', 'Milk tea? That’s for children!'], '雖不及奶茶甜': ['奶茶？那是小孩子喝的！', 'Nǎichá? Nà shì xiǎo háizi hē de!', 'Milk tea? That’s for children!'], '雖不及奶茶': ['奶茶？那是小孩子喝的！', 'Nǎichá? Nà shì xiǎo háizi hē de!', 'Milk tea? That’s for children!'], '這杯茶甜': ['甜？我沒有加糖啊。', 'Tián? Wǒ méiyǒu jiā táng a.', 'Sweet? I didn’t add any sugar.'], '甜': ['甜？我沒有加糖啊。', 'Tián? Wǒ méiyǒu jiā táng a.', 'Sweet? I didn’t add any sugar.'], '奶茶很香': ['這裡沒有奶茶喔。', 'Zhèlǐ méiyǒu nǎichá o.', 'There’s no milk tea here.'], '奶茶甜': ['這裡沒有奶茶喔。', 'Zhèlǐ méiyǒu nǎichá o.', 'There’s no milk tea here.'] }
          },
          {
            say: ['你也想學茶藝嗎？學茶藝不簡單喔。', 'Nǐ yě xiǎng xué cháyì ma? Xué cháyì bù jiǎndān o.', 'Would you like to learn the tea ceremony too? It isn’t easy.'],
            goal: 'You know: besides making tea, you also have to know the etiquette, or have patience.',
            tiles: '除了/泡茶/還得/懂禮數/有耐心', pins: 'chúle/pàochá/hái děi/dǒng lǐshù/yǒu nàixīn',
            ways: [
              { zh: '除了泡茶，還得懂禮數。', py: 'Chúle pàochá, hái děi dǒng lǐshù.', p: 'haidei', alts: [], reply: ['沒錯！給客人茶要用兩隻手。', 'Méi cuò! Gěi kèrén chá yào yòng liǎng zhī shǒu.', 'Exactly! You offer tea to a guest with both hands.'] },
              { zh: '除了泡茶，還得有耐心。', py: 'Chúle pàochá, hái děi yǒu nàixīn.', p: 'haidei', alts: [], reply: ['對，我學了十年才會！', 'Duì, wǒ xué le shí nián cái huì!', 'Yes, it took me ten years to learn!'] }
            ],
            near: { '還得懂禮數': [0, 'Clear. 除了泡茶 says it comes on top of that.'], '懂禮數': [0, 'Clear. 除了泡茶 says it comes on top of that.'], '還得有耐心': [1, 'Clear. 除了泡茶 says it comes on top of that.'], '有耐心': [1, 'Clear. 除了泡茶 says it comes on top of that.'], '除了懂禮數還得泡茶': [0, 'Good Chinese, but the tea comes first: 除了泡茶….'], '除了有耐心還得泡茶': [1, 'Good Chinese, but the tea comes first: 除了泡茶….'], '除了泡茶懂禮數': [0, 'She gets it. 還得 is the “also have to”.'], '泡茶還得懂禮數': [0, 'She gets it. 還得 is the “also have to”.'], '除了泡茶有耐心': [1, 'She gets it. 還得 is the “also have to”.'], '泡茶還得有耐心': [1, 'She gets it. 還得 is the “also have to”.'] },
            slips: { '泡茶': ['對，泡茶。可是只會泡茶還不夠。', 'Duì, pàochá. Kěshì zhǐ huì pàochá hái bú gòu.', 'Yes, making tea. But that alone isn’t enough.'] }
          },
          {
            say: ['我這裡沒有電視，年輕人會覺得無聊吧？', 'Wǒ zhèlǐ méiyǒu diànshì, niánqīng rén huì juéde wúliáo ba?', 'I have no TV here. Young people must find it boring?'],
            goal: 'You like it: there’s no noise here, only the scent of tea, or only birdsong.',
            tiles: '這裡/沒有/噪音/有的只是/茶香/鳥聲', pins: 'zhèlǐ/méiyǒu/zàoyīn/yǒu de zhǐ shì/chá xiāng/niǎo shēng',
            ways: [
              { zh: '這裡沒有噪音，有的只是茶香。', py: 'Zhèlǐ méiyǒu zàoyīn, yǒu de zhǐ shì chá xiāng.', p: 'youdezhishi', alts: ['沒有噪音有的只是茶香'], reply: ['你真會說話！再喝一杯吧。', 'Nǐ zhēn huì shuōhuà! Zài hē yì bēi ba.', 'You have a way with words! Have another cup.'] },
              { zh: '這裡沒有噪音，有的只是鳥聲。', py: 'Zhèlǐ méiyǒu zàoyīn, yǒu de zhǐ shì niǎo shēng.', p: 'youdezhishi', alts: ['沒有噪音有的只是鳥聲'], reply: ['對，早上的鳥聲最好聽。', 'Duì, zǎoshàng de niǎo shēng zuì hǎotīng.', 'Yes, the birds sound best in the morning.'] }
            ],
            near: { '這裡沒有噪音': [0, 'Clear. 有的只是… says what there is instead.'], '沒有噪音': [0, 'Clear. 有的只是… says what there is instead.'], '有的只是茶香': [0, 'Clear. Say first what’s missing: 沒有噪音.'], '這裡有的只是茶香': [0, 'Clear. Say first what’s missing: 沒有噪音.'], '有的只是鳥聲': [1, 'Clear. Say first what’s missing: 沒有噪音.'], '這裡有的只是鳥聲': [1, 'Clear. Say first what’s missing: 沒有噪音.'] },
            slips: { '這裡沒有茶香有的只是噪音': ['噪音？是我說話太大聲了嗎？', 'Zàoyīn? Shì wǒ shuōhuà tài dàshēng le ma?', 'Noise? Am I talking too loudly?'], '沒有茶香有的只是噪音': ['噪音？是我說話太大聲了嗎？', 'Zàoyīn? Shì wǒ shuōhuà tài dàshēng le ma?', 'Noise? Am I talking too loudly?'], '這裡沒有鳥聲有的只是噪音': ['噪音？是我說話太大聲了嗎？', 'Zàoyīn? Shì wǒ shuōhuà tài dàshēng le ma?', 'Noise? Am I talking too loudly?'], '沒有鳥聲有的只是噪音': ['噪音？是我說話太大聲了嗎？', 'Zàoyīn? Shì wǒ shuōhuà tài dàshēng le ma?', 'Noise? Am I talking too loudly?'], '有的只是噪音': ['噪音？是我說話太大聲了嗎？', 'Zàoyīn? Shì wǒ shuōhuà tài dàshēng le ma?', 'Noise? Am I talking too loudly?'], '這裡有的只是噪音': ['噪音？是我說話太大聲了嗎？', 'Zàoyīn? Shì wǒ shuōhuà tài dàshēng le ma?', 'Noise? Am I talking too loudly?'] }
          },
          {
            say: ['對我來說，茶是朋友。對你呢？', 'Duì wǒ lái shuō, chá shì péngyou. Duì nǐ ne?', 'For me, tea is a friend. And for you?'],
            goal: 'Tea brings you joy, or inspiration.',
            tiles: '茶/帶給/我/快樂/靈感', pins: 'chá/dài gěi/wǒ/kuàilè/línggǎn',
            ways: [
              { zh: '茶帶給我快樂。', py: 'Chá dài gěi wǒ kuàilè.', p: 'daigei', alts: [], reply: ['那我也很快樂。歡迎再來！', 'Nà wǒ yě hěn kuàilè. Huānyíng zài lái!', 'Then I’m happy too. You’re welcome back any time!'] },
              { zh: '茶帶給我靈感。', py: 'Chá dài gěi wǒ línggǎn.', p: 'daigei', alts: [], reply: ['那下次帶筆來，在這裡寫故事吧！', 'Nà xià cì dài bǐ lái, zài zhèlǐ xiě gùshì ba!', 'Then bring a pen next time and write your story here!'] }
            ],
            near: { '快樂': [0, 'Clear. Name what gives it: 茶帶給我….'], '我快樂': [0, 'Clear. Name what gives it: 茶帶給我….'], '帶給我快樂': [0, 'Clear. Name what gives it: 茶帶給我….'], '靈感': [1, 'Clear. Name what gives it: 茶帶給我….'], '帶給我靈感': [1, 'Clear. Name what gives it: 茶帶給我….'] },
            slips: { '我帶給茶快樂': ['你帶給茶？哈哈，茶一定很高興！', 'Nǐ dài gěi chá? Hāhā, chá yídìng hěn gāoxìng!', 'You bring it to the tea? Haha, the tea must be pleased!'], '我帶給茶靈感': ['你帶給茶？哈哈，茶一定很高興！', 'Nǐ dài gěi chá? Hāhā, chá yídìng hěn gāoxìng!', 'You bring it to the tea? Haha, the tea must be pleased!'] }
          }
        ]
      }
    ]
  },
  {
    id: 'fortune', name: 'FORTUNE STALL', district: 'STARS & INK', who: ['白阿姨', 'Bái āyí', 'a fortune teller', 'she'], voice: 'zh-TW-HsiaoChenNeural -30Hz -4%',
    confused: [
      ['嗯……我看不到，你再說一次。', 'Ń… Wǒ kàn bu dào, nǐ zài shuō yí cì.', 'Hmm … I can’t see it. Say it again.'],
      ['奇怪，我聽不懂。', 'Qíguài, wǒ tīng bu dǒng.', 'Strange, I don’t understand.'],
      ['慢慢說，星星不急。', 'Mànmàn shuō, xīngxing bù jí.', 'Take your time. The stars are in no hurry.']
    ],
    talks: [
      {
        id: 'signs', title: 'WHAT THE STARS SAY', about: 'A fortune teller waves you over behind the temple.',
        turns: [
          {
            say: ['來，坐！讓我看看……你屬狗，對嗎？', 'Lái, zuò! Ràng wǒ kànkan… Nǐ shǔ gǒu, duì ma?', 'Come, sit! Let me see … You were born in the year of the dog, right?'],
            goal: 'No. Believe it or not, you were born in the year of the dragon, or the tiger.',
            tiles: '信不信由你/我/屬/龍/虎/狗', pins: 'xìn bu xìn yóu nǐ/wǒ/shǔ/lóng/hǔ/gǒu',
            ways: [
              { zh: '信不信由你，我屬龍。', py: 'Xìn bu xìn yóu nǐ, wǒ shǔ lóng.', p: 'xinbuxin', alts: ['我屬龍信不信由你', '信不信由你屬龍'], reply: ['龍！那是最幸運的生肖！', 'Lóng! Nà shì zuì xìngyùn de shēngxiào!', 'The dragon! That’s the luckiest animal!'] },
              { zh: '信不信由你，我屬虎。', py: 'Xìn bu xìn yóu nǐ, wǒ shǔ hǔ.', p: 'xinbuxin', alts: ['我屬虎信不信由你', '信不信由你屬虎'], reply: ['虎！難怪你看起來很勇敢！', 'Hǔ! Nánguài nǐ kàn qǐlái hěn yǒnggǎn!', 'The tiger! No wonder you look brave!'] }
            ],
            near: { '我屬龍': [0, 'Clear. 信不信由你 teases her a little.'], '屬龍': [0, 'Clear. 信不信由你 teases her a little.'], '我屬虎': [1, 'Clear. 信不信由你 teases her a little.'], '屬虎': [1, 'Clear. 信不信由你 teases her a little.'] },
            slips: { '我屬狗': ['我就知道！我從來不會錯！', 'Wǒ jiù zhīdào! Wǒ cónglái bú huì cuò!', 'I knew it! I’m never wrong!'], '屬狗': ['我就知道！我從來不會錯！', 'Wǒ jiù zhīdào! Wǒ cónglái bú huì cuò!', 'I knew it! I’m never wrong!'], '信不信由你我屬狗': ['我就知道！我從來不會錯！', 'Wǒ jiù zhīdào! Wǒ cónglái bú huì cuò!', 'I knew it! I’m never wrong!'], '我屬狗信不信由你': ['我就知道！我從來不會錯！', 'Wǒ jiù zhīdào! Wǒ cónglái bú huì cuò!', 'I knew it! I’m never wrong!'], '信不信由你屬狗': ['我就知道！我從來不會錯！', 'Wǒ jiù zhīdào! Wǒ cónglái bú huì cuò!', 'I knew it! I’m never wrong!'] }
          },
          {
            say: ['現在的人都說，生肖只是動物。你覺得呢？', 'Xiànzài de rén dōu shuō, shēngxiào zhǐ shì dòngwù. Nǐ juéde ne?', 'People today say the zodiac is only animals. What do you think?'],
            goal: 'You disagree: it’s not just animals, but also culture, or history.',
            tiles: '生肖/並不只是/動物/也是/文化/歷史', pins: 'shēngxiào/bìng bù zhǐ shì/dòngwù/yě shì/wénhuà/lìshǐ',
            ways: [
              { zh: '生肖並不只是動物，也是文化。', py: 'Shēngxiào bìng bù zhǐ shì dòngwù, yě shì wénhuà.', p: 'bingbuzhi', alts: ['並不只是動物也是文化'], reply: ['說得好！我算你便宜一點。', 'Shuō de hǎo! Wǒ suàn nǐ piányi yìdiǎn.', 'Well said! I’ll give you a discount.'] },
              { zh: '生肖並不只是動物，也是歷史。', py: 'Shēngxiào bìng bù zhǐ shì dòngwù, yě shì lìshǐ.', p: 'bingbuzhi', alts: ['並不只是動物也是歷史'], reply: ['對，已經兩千年了！', 'Duì, yǐjīng liǎng qiān nián le!', 'Yes, two thousand years already!'] }
            ],
            near: { '生肖並不只是動物': [0, 'Clear. 也是… says what else they are.'], '並不只是動物': [0, 'Clear. 也是… says what else they are.'], '生肖也是文化': [0, 'Clear. 並不只是動物 corrects those people first.'], '也是文化': [0, 'Clear. 並不只是動物 corrects those people first.'], '文化': [0, 'Clear. 並不只是動物 corrects those people first.'], '生肖也是歷史': [1, 'Clear. 並不只是動物 corrects those people first.'], '也是歷史': [1, 'Clear. 並不只是動物 corrects those people first.'], '歷史': [1, 'Clear. 並不只是動物 corrects those people first.'] },
            slips: {}
          },
          {
            say: ['我看到了……你最近太忙了，對不對？', 'Wǒ kàndào le… Nǐ zuìjìn tài máng le, duì bu duì?', 'I see it now … You’ve been too busy lately, right?'],
            goal: 'She’s right: once you get busy, you forget to eat, or can’t sleep.',
            tiles: '我/一旦/忙起來/就/忘記吃飯/睡不著', pins: 'wǒ/yídàn/máng qǐlái/jiù/wàngjì chīfàn/shuì bu zháo',
            ways: [
              { zh: '我一旦忙起來，就忘記吃飯。', py: 'Wǒ yídàn máng qǐlái, jiù wàngjì chīfàn.', p: 'yidan', alts: ['一旦忙起來我就忘記吃飯', '一旦忙起來就忘記吃飯', '一旦我忙起來就忘記吃飯'], reply: ['不行！屬什麼都要吃飯！', 'Bù xíng! Shǔ shénme dōu yào chīfàn!', 'That won’t do! Whatever your sign, you have to eat!'] },
              { zh: '我一旦忙起來，就睡不著。', py: 'Wǒ yídàn máng qǐlái, jiù shuì bu zháo.', p: 'yidan', alts: ['一旦忙起來我就睡不著', '一旦忙起來就睡不著', '一旦我忙起來就睡不著'], reply: ['晚上別看手機，看看星星吧。', 'Wǎnshàng bié kàn shǒujī, kànkan xīngxing ba.', 'Don’t look at your phone at night. Look at the stars.'] }
            ],
            near: { '我忘記吃飯': [0, 'Clear. 一旦忙起來 says when it starts.'], '忘記吃飯': [0, 'Clear. 一旦忙起來 says when it starts.'], '我就忘記吃飯': [0, 'Clear. 一旦忙起來 says when it starts.'], '我睡不著': [1, 'Clear. 一旦忙起來 says when it starts.'], '睡不著': [1, 'Clear. 一旦忙起來 says when it starts.'], '我就睡不著': [1, 'Clear. 一旦忙起來 says when it starts.'], '我忙起來就忘記吃飯': [0, 'Clear. 一旦 makes it stronger: once it happens.'], '忙起來就忘記吃飯': [0, 'Clear. 一旦 makes it stronger: once it happens.'], '忙起來我就忘記吃飯': [0, 'Clear. 一旦 makes it stronger: once it happens.'], '我忙起來就睡不著': [1, 'Clear. 一旦 makes it stronger: once it happens.'], '忙起來就睡不著': [1, 'Clear. 一旦 makes it stronger: once it happens.'], '忙起來我就睡不著': [1, 'Clear. 一旦 makes it stronger: once it happens.'], '我一旦忙起來忘記吃飯': [0, 'She gets it. 一旦 goes with 就.'], '一旦忙起來忘記吃飯': [0, 'She gets it. 一旦 goes with 就.'], '一旦忙起來我忘記吃飯': [0, 'She gets it. 一旦 goes with 就.'], '我一旦忙起來睡不著': [1, 'She gets it. 一旦 goes with 就.'], '一旦忙起來睡不著': [1, 'She gets it. 一旦 goes with 就.'], '一旦忙起來我睡不著': [1, 'She gets it. 一旦 goes with 就.'] },
            slips: {}
          },
          {
            say: ['這張紙放在錢包裡，會有好運！', 'Zhè zhāng zhǐ fàng zài qiánbāo lǐ, huì yǒu hǎo yùn!', 'Put this paper in your wallet and you’ll have good luck!'],
            goal: 'Great: that way you won’t be nervous any more, or won’t get sick.',
            tiles: '太好了/這樣一來/我/就/不緊張了/不會生病', pins: 'tài hǎo le/zhèyàng yì lái/wǒ/jiù/bù jǐnzhāng le/bú huì shēngbìng',
            ways: [
              { zh: '太好了，這樣一來我就不緊張了。', py: 'Tài hǎo le, zhèyàng yì lái wǒ jiù bù jǐnzhāng le.', p: 'zheyangyilai', alts: ['這樣一來我就不緊張了', '太好了我這樣一來就不緊張了', '太好了這樣一來就不緊張了', '這樣一來就不緊張了'], reply: ['對！一百塊，謝謝！', 'Duì! Yìbǎi kuài, xièxie!', 'Right! A hundred dollars, thank you!'] },
              { zh: '太好了，這樣一來我就不會生病。', py: 'Tài hǎo le, zhèyàng yì lái wǒ jiù bú huì shēngbìng.', p: 'zheyangyilai', alts: ['這樣一來我就不會生病', '太好了我這樣一來就不會生病', '太好了這樣一來就不會生病', '這樣一來就不會生病'], reply: ['嗯……還是要多運動喔！', 'Ń… Háishì yào duō yùndòng o!', 'Hmm … you should still exercise more!'] }
            ],
            near: { '太好了': [0, 'Clear, and she’s pleased. 這樣一來 says what it leads to.'], '太好了我不緊張了': [0, 'Clear. 這樣一來 links it to her paper: that way.'], '我不緊張了': [0, 'Clear. 這樣一來 links it to her paper: that way.'], '不緊張了': [0, 'Clear. 這樣一來 links it to her paper: that way.'], '太好了我就不緊張了': [0, 'Clear. 這樣一來 links it to her paper: that way.'], '我就不緊張了': [0, 'Clear. 這樣一來 links it to her paper: that way.'], '太好了不緊張了': [0, 'Clear. 這樣一來 links it to her paper: that way.'], '太好了就不緊張了': [0, 'Clear. 這樣一來 links it to her paper: that way.'], '太好了我不會生病': [1, 'Clear. 這樣一來 links it to her paper: that way.'], '我不會生病': [1, 'Clear. 這樣一來 links it to her paper: that way.'], '不會生病': [1, 'Clear. 這樣一來 links it to her paper: that way.'], '太好了我就不會生病': [1, 'Clear. 這樣一來 links it to her paper: that way.'], '我就不會生病': [1, 'Clear. 這樣一來 links it to her paper: that way.'], '太好了不會生病': [1, 'Clear. 這樣一來 links it to her paper: that way.'], '太好了就不會生病': [1, 'Clear. 這樣一來 links it to her paper: that way.'], '太好了這樣一來我不緊張了': [0, 'Clear. 就 smooths it: 我就不緊張了.'], '這樣一來我不緊張了': [0, 'Clear. 就 smooths it: 我就不緊張了.'], '太好了這樣一來不緊張了': [0, 'Clear. 就 smooths it: 我就不緊張了.'], '這樣一來不緊張了': [0, 'Clear. 就 smooths it: 我就不緊張了.'], '太好了這樣一來我不會生病': [1, 'Clear. 就 smooths it: 我就不會生病.'], '這樣一來我不會生病': [1, 'Clear. 就 smooths it: 我就不會生病.'], '太好了這樣一來不會生病': [1, 'Clear. 就 smooths it: 我就不會生病.'], '這樣一來不會生病': [1, 'Clear. 就 smooths it: 我就不會生病.'] },
            slips: {}
          }
        ]
      }
    ]
  },
  {
    id: 'observatory', name: 'OBSERVATORY', district: 'CRADLE & COSMOS', who: ['周老師', 'Zhōu lǎoshī', 'an astronomer', 'she'], voice: 'zh-TW-HsiaoYuNeural -2Hz +6%',
    confused: [
      ['什麼？請你再說一次。', 'Shénme? Qǐng nǐ zài shuō yí cì.', 'What? Please say it again.'],
      ['咦？你在看哪裡？', 'Yí? Nǐ zài kàn nǎlǐ?', 'Huh? Where are you looking?'],
      ['我不太懂你的意思。', 'Wǒ bú tài dǒng nǐ de yìsi.', 'I don’t quite get what you mean.']
    ],
    talks: [
      {
        id: 'dot', title: 'A SMALL BLUE DOT', about: 'It’s open night at the observatory. On the screen is a photo of the Earth from far away.',
        turns: [
          {
            say: ['你看，那個藍色的小點就是地球。', 'Nǐ kàn, nàge lánsè de xiǎo diǎn jiù shì dìqiú.', 'Look, that little blue dot is the Earth.'],
            goal: 'You’re amazed: such a small planet, and yet so many people, or 8 billion people, live on it.',
            tiles: '小小的/星球/竟/住了/這麼多人/八十億人', pins: 'xiǎoxiǎo de/xīngqiú/jìng/zhù le/zhème duō rén/bāshí yì rén',
            ways: [
              { zh: '小小的星球竟住了這麼多人！', py: 'Xiǎoxiǎo de xīngqiú jìng zhù le zhème duō rén!', p: 'xiaojing', alts: [], reply: ['對，你、我，還有所有的朋友！', 'Duì, nǐ, wǒ, hái yǒu suǒyǒu de péngyou!', 'Yes: you, me, and all our friends!'] },
              { zh: '小小的星球竟住了八十億人！', py: 'Xiǎoxiǎo de xīngqiú jìng zhù le bāshí yì rén!', p: 'xiaojing', alts: [], reply: ['你記得真清楚！人口還在增加。', 'Nǐ jìde zhēn qīngchǔ! Rénkǒu hái zài zēngjiā.', 'You remember it well! And the population is still growing.'] }
            ],
            near: { '小小的星球住了這麼多人': [0, 'Clear. 小小的…竟 brings out the surprise.'], '星球住了這麼多人': [0, 'Clear. 小小的…竟 brings out the surprise.'], '星球竟住了這麼多人': [0, 'Clear. 小小的…竟 brings out the surprise.'], '住了這麼多人': [0, 'Clear. 小小的…竟 brings out the surprise.'], '竟住了這麼多人': [0, 'Clear. 小小的…竟 brings out the surprise.'], '小小的星球住了八十億人': [1, 'Clear. 小小的…竟 brings out the surprise.'], '星球住了八十億人': [1, 'Clear. 小小的…竟 brings out the surprise.'], '星球竟住了八十億人': [1, 'Clear. 小小的…竟 brings out the surprise.'], '住了八十億人': [1, 'Clear. 小小的…竟 brings out the surprise.'], '竟住了八十億人': [1, 'Clear. 小小的…竟 brings out the surprise.'], '小小的星球竟這麼多人': [0, 'She gets it. The verb is 住了.'], '小小的星球竟八十億人': [1, 'She gets it. The verb is 住了.'], '小小的星球': [0, 'Yes, it’s tiny. Now the surprise: 竟….'] },
            slips: {}
          },
          {
            say: ['地球現在有很多問題。你最擔心什麼？', 'Dìqiú xiànzài yǒu hěn duō wèntí. Nǐ zuì dānxīn shénme?', 'The Earth has many problems now. What worries you most?'],
            goal: 'As far as the environment goes, pollution is the worst, or garbage is.',
            tiles: '就/環境/而言/污染/垃圾/最嚴重', pins: 'jiù/huánjìng/ér yán/wūrǎn/lèsè/zuì yánzhòng',
            ways: [
              { zh: '就環境而言，污染最嚴重。', py: 'Jiù huánjìng ér yán, wūrǎn zuì yánzhòng.', p: 'eryan', alts: [], reply: ['沒錯，現在晚上看不到很多星星了。', 'Méi cuò, xiànzài wǎnshàng kàn bu dào hěn duō xīngxing le.', 'That’s right. You can’t see many stars at night any more.'] },
              { zh: '就環境而言，垃圾最嚴重。', py: 'Jiù huánjìng ér yán, lèsè zuì yánzhòng.', p: 'eryan', alts: [], reply: ['對，連太空裡也有垃圾！', 'Duì, lián tàikōng lǐ yě yǒu lèsè!', 'Yes, there’s even garbage in space!'] }
            ],
            near: { '污染最嚴重': [0, 'Clear. 就環境而言 says which side you’re looking at.'], '污染': [0, 'Clear. 就環境而言 says which side you’re looking at.'], '垃圾最嚴重': [1, 'Clear. 就環境而言 says which side you’re looking at.'], '垃圾': [1, 'Clear. 就環境而言 says which side you’re looking at.'], '環境污染最嚴重': [0, 'Clear. 就環境而言 sets the frame first.'], '環境污染': [0, 'Clear. 就環境而言 sets the frame first.'], '環境而言污染最嚴重': [0, 'She gets it. The frame is 就…而言.'], '就環境污染最嚴重': [0, 'She gets it. The frame is 就…而言.'], '環境而言垃圾最嚴重': [1, 'She gets it. The frame is 就…而言.'], '就環境垃圾最嚴重': [1, 'She gets it. The frame is 就…而言.'] },
            slips: {}
          },
          {
            say: ['那你覺得，我們應該怎麼做？', 'Nà nǐ juéde, wǒmen yīnggāi zěnme zuò?', 'So what do you think we should do?'],
            goal: 'People must cooperate, or save water, in order to survive.',
            tiles: '人/必須/合作/省水/才能/生存', pins: 'rén/bìxū/hézuò/shěng shuǐ/cái néng/shēngcún',
            ways: [
              { zh: '人必須合作，才能生存。', py: 'Rén bìxū hézuò, cái néng shēngcún.', p: 'bixu', alts: ['必須合作才能生存', '必須合作人才能生存'], reply: ['對，沒有一個國家能自己解決。', 'Duì, méiyǒu yí ge guójiā néng zìjǐ jiějué.', 'Yes, no country can solve it alone.'] },
              { zh: '人必須省水，才能生存。', py: 'Rén bìxū shěng shuǐ, cái néng shēngcún.', p: 'bixu', alts: ['必須省水才能生存', '必須省水人才能生存'], reply: ['對，沒有水的星球，我看過很多！', 'Duì, méiyǒu shuǐ de xīngqiú, wǒ kàn guo hěn duō!', 'Yes. Planets without water, I’ve seen plenty!'] }
            ],
            near: { '人必須合作': [0, 'Clear. 才能… says what it’s for.'], '必須合作': [0, 'Clear. 才能… says what it’s for.'], '合作': [0, 'Clear. 才能… says what it’s for.'], '人必須省水': [1, 'Clear. 才能… says what it’s for.'], '必須省水': [1, 'Clear. 才能… says what it’s for.'], '省水': [1, 'Clear. 才能… says what it’s for.'], '人合作才能生存': [0, 'Clear. 必須 says there’s no other way.'], '合作才能生存': [0, 'Clear. 必須 says there’s no other way.'], '合作人才能生存': [0, 'Clear. 必須 says there’s no other way.'], '人省水才能生存': [1, 'Clear. 必須 says there’s no other way.'], '省水才能生存': [1, 'Clear. 必須 says there’s no other way.'], '省水人才能生存': [1, 'Clear. 必須 says there’s no other way.'] },
            slips: {}
          },
          {
            say: ['可是很多人說：「我一個人做不了什麼。」', 'Kěshì hěn duō rén shuō: “Wǒ yí ge rén zuò bu liǎo shénme.”', 'But many people say: “I can’t do anything on my own.”'],
            goal: 'Answer them: if we don’t start, or don’t try hard, how could it change?',
            tiles: '我們/不開始/不努力/又怎能/改變', pins: 'wǒmen/bù kāishǐ/bù nǔlì/yòu zěn néng/gǎibiàn',
            ways: [
              { zh: '我們不開始，又怎能改變？', py: 'Wǒmen bù kāishǐ, yòu zěn néng gǎibiàn?', p: 'zenneng', alts: ['不開始我們又怎能改變', '不開始又怎能改變'], reply: ['說得真好！我要把這句話寫在牆上！', 'Shuō de zhēn hǎo! Wǒ yào bǎ zhè jù huà xiě zài qiáng shàng!', 'Well said! I’ll write that sentence on the wall!'] },
              { zh: '我們不努力，又怎能改變？', py: 'Wǒmen bù nǔlì, yòu zěn néng gǎibiàn?', p: 'zenneng', alts: ['不努力我們又怎能改變', '不努力又怎能改變'], reply: ['對，每個人都很重要。謝謝你今天來！', 'Duì, měi ge rén dōu hěn zhòngyào. Xièxie nǐ jīntiān lái!', 'Yes, everyone matters. Thank you for coming today!'] }
            ],
            near: { '又怎能改變': [0, 'She gets it. Say first what’s missing: 我們不開始….'], '我們又怎能改變': [0, 'She gets it. Say first what’s missing: 我們不開始….'], '我們不開始不努力又怎能改變': [0, 'Clear, and strong. One of the two is enough.'], '不開始不努力我們又怎能改變': [0, 'Clear, and strong. One of the two is enough.'], '不開始不努力又怎能改變': [0, 'Clear, and strong. One of the two is enough.'], '我們不努力不開始又怎能改變': [0, 'Clear, and strong. One of the two is enough.'] },
            slips: {}
          }
        ]
      }
    ]
  }
];
