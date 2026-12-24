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
  }
];
