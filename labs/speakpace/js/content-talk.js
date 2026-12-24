/* SPEAKPACE // CONVERSATIONS: places on the word map with someone to talk to (talk.js).
 * place: { id (its picture is SCENES[id] in talk.js), name, district (its button sits on that district of the map),
 *          who: [zh, py, who they are], voice (for make-audio.py; none = 曉臻), confused: [lines], talks }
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
  }
];
