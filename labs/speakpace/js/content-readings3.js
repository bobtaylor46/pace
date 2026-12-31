/* SPEAKPACE // READINGS FOR BOOK 3: one short story for each lesson of 實用視聽華語 3, shown on the TEXTS page.
 * The stories are the lab's own: they use the book's words and structures, but don't copy the book's texts here.
 *
 * STORIES: [lesson, title, structures (pattern ids of content-book3.js), text]. The text is cut into words with spaces; a line is a paragraph.
 * GLOSS: the words that content-words.js and the book files don't have: zh | pinyin | meaning; other meaning
 * A word has one pinyin in a story (texts.js looks it up by its characters), so don't use 還 hái and 還 huán in the same one.
 * tools/verify.js checks all of it.
 */
(function () {
  const STORIES = [
    [1, 'The New Roommate', 'zongshi qilai', `
今天 是 我 搬進 宿舍 的 第一 天 。 我 的 行李 很 多 ， 可是 電梯 壞 了 ， 我 只能 走 樓梯 。
這時候 ， 一 個 穿 夾克 的 男生 說 ： 「 你 也 是 新生 吧 ？ 我 幫 你 。 」 他 叫 志明 ， 就是 我 的 室友 。 他 的 口音 聽起來 很 有趣 ， 因為 他 是 在 南部 長大 的 。
志明 看起來 很 安靜 ， 其實 很 喜歡 聊天 ， 也 很 會 照顧 人 。 他 總是 問 我 ： 「 你 吃飽 了 嗎 ？ 」 我 以為 他 要 請 我 吃飯 ， 後來 才 知道 這 是 台灣 文化 ， 是 關心 別人 的 意思 。
不過 ， 他 也 有 一 個 問題 ： 他 總是 半夜 看 雜誌 ， 還 大聲 地 笑 ， 真 讓 我 受不了 ！
可是 每次 我 說錯 中文 ， 他 都 鼓勵 我 ： 「 沒關係 ， 再 說 一次 。 」 有 這樣 的 室友 ， 我 覺得 很 幸運 。`],
    [2, 'Order Whatever You Like', 'haishi-ba qw-jiu lai-qu', `
星期六 晚上 ， 我 跟 兩 個 朋友 去 一 家 新 餐廳 吃飯 。 客人 很 多 ， 我們 等 了 半 個 小時 才 有 位子 。
服務生 拿 菜單 來 ， 我 看來看去 ， 都 不 知道 要 點 什麼 。 心怡 說 ： 「 今天 我 請客 ， 你們 想 吃 什麼 就 吃 什麼 。 」
大衛 剛 來 台灣 留學 ， 還 不 習慣 吃 辣 。 他 指著 一 碗 紅色 的 湯 問 ： 「 這個 辣 不 辣 ？ 」 服務生 笑著 說 ： 「 有一點 。 」 心怡 馬上 說 ： 「 你 還是 點 水餃 吧 。 」
可是 大衛 想 試試看 。 他 喝 了 一 口 湯 ， 臉 就 紅 了 ， 一直 喝 水 。 我們 都 笑 了 。
吃完 以後 ， 帳單 來 了 。 心怡 在 包包 裡 找來找去 ， 找不到 錢包 。 她 不好意思 地 說 ： 「 下次 我 再 請 ， 好 嗎 ？ 」`],
    [3, 'A Room Near School', 'deng-zai yaokan dehua', `
我 現在 住 的 地方 離 學校 很 遠 ， 所以 我 想 搬家 。 上個 星期 ， 我 在 網站 上 看到 一 個 房間 ， 就 跟 房東 約 時間 去 看 。
房間 不 大 ， 可是 環境 很 好 ， 又 安靜 又 乾淨 ， 交通 也 很 方便 。 房東 說 ： 「 房租 一 個 月 八千 塊 。 你 一個人 住 的話 ， 有點 貴 ； 跟 朋友 合租 的話 ， 就 便宜 多 了 。 」
我 回家 以後 想 了 很久 。 這 個 學期 學費 很 貴 ， 物價 也 越來越 高 。 我 申請 了 獎學金 ， 可是 能不能 拿到 ， 要看 我 的 成績 。
我 打 電話 給 媽媽 。 她 說 ： 「 別 急 ， 等 你 拿到 獎學金 再 搬 吧 。 」 我 覺得 她 說 得 對 。 生活 不 一定 要 很 舒服 ， 最 重要 的 是 把 書 念好 。`],
    [4, 'East by Train', 'youshihou bi-qilai', `
我們 教授 計畫 帶 全班 去 東部 參觀 一 個 博物館 。 出發 以前 ， 他 在 教室 裡 打開 一 張 大 地圖 。
「 跟 西部 比起來 ， 東部 的 人口 少 多 了 ， 」 教授 說 ， 「 因為 那裡 山 多 ， 適合 發展 農業 的 地方 很 少 。 」
我 問 ： 「 那 我們 怎麼 去 ？ 走 高速公路 嗎 ？ 」 教授 說 ： 「 我們 坐 火車 。 以前 蓋 這 條 鐵路 很 辛苦 ， 工人 常常 碰到 地震 ， 有時候 還 有 颱風 。 」
星期五 早上 ， 我們 出發 了 。 火車 的 一邊 是 高 山 ， 另 一邊 是 大海 ， 風景 非常 漂亮 。 大衛 說 ： 「 我 的 家鄉 都 是 沙漠 ， 從來 沒 看過 這樣 的 地方 ！ 」
到 了 博物館 ， 一 位 老先生 告訴 我們 ， 現在 很多 年輕人 都 去 台北 工作 了 。 他 希望 我們 以後 常常 回來 看看 。`],
    [5, 'My First Winter Here', 'bingbu yiwei yiban', `
來 台灣 以前 ， 我 以為 這裡 的 冬天 很 暖和 ， 沒想到 會 這麼 冷 。 其實 台北 的 氣溫 並不 低 ， 可是 氣候 很 濕 ， 又 常常 颳風 、 下雨 ， 所以 讓 人 覺得 很 冷 。
上個 星期 ， 我 出門 沒 帶 雨傘 ， 第二天 就 開始 咳嗽 ， 晚上 還 發燒 。 我 一個人 躺 在 床上 ， 特別 想家 。
房東 太太 知道 了 ， 送來 一 碗 熱 湯 和 一些 新鮮 的 水果 。 她 說 ： 「 一般來說 ， 新 來 的 學生 第一 年 都 容易 感冒 。 慢慢 就 適應 了 。 」
喝 了 湯 ， 我 覺得 舒服 多 了 。 我 問 她 夏天 怎麼樣 。 她 笑著 說 ： 「 夏天 啊 ， 沒有 冷氣 ， 你 會 受不了 的 ！ 」`],
    [6, 'The Night Before the Test', 'ningke feibuke', `
明天 要 考 文法 ， 我 非 及格 不可 。 上次 的 考卷 發 回來 ， 我 只 考 了 五十 分 。 真 倒楣 ， 會 的 題目 都 沒 考 。
今天 晚上 ， 志明 找 我 去 看 電影 。 我 說 ： 「 我 寧可 在家 複習 ， 也 不 去 看 電影 。 」 他 說 ： 「 一個人 看 書 多 無聊 啊 ！ 我 陪 你 吧 。 」
我們 去 咖啡店 ， 一邊 喝 咖啡 ， 一邊 討論 。 志明 說 ： 「 其實 文法 不 難 。 你 不要 只 看 書 ， 要 用 新 的 句子 說 自己 的 事 ， 這樣 就 記住 了 。 」
我 試 了 一下 ， 真的 比較 輕鬆 。 後來 助教 也 來 買 咖啡 ， 還 教 了 我們 兩 個 問題 。
第二天 ， 我 看到 考卷 就 笑 了 ： 題目 都 是 我們 討論 過 的 ！ 下個 星期 還 有 一 個 報告 ， 我 決定 再 請 志明 喝 咖啡 。`],
    [7, 'Five Places, a Hundred People', 'bushi-jiushi xingkui zhihao hui-de', `
表哥 今年 大學 畢業 ， 壓力 很 大 。 他 的 理想 是 當 教授 ， 所以 想 先 念 研究所 ， 再 念 博士 。 可是 公立 學校 的 競爭 很 激烈 ， 一百 個 人 申請 ， 只 錄取 五 個 。 私立 學校 比較 容易 進去 ， 但是 學費 很 貴 。
這 幾 個 月 ， 他 不是 在 圖書館 寫 論文 ， 就是 在家 準備 考試 。 阿姨 叫 他 注意 身體 ， 他 總是 說 ： 「 我 會 早點 睡 的 。 」
放榜 那 天 ， 網站 上 沒有 他 的 名字 。 他 很 難過 ， 說 ： 「 真 不 公平 ， 我 那麼 努力 ！ 」 沒有 別的 辦法 ， 他 只好 先 去 當兵 。
沒想到 ， 兩 天 以後 學校 打 電話 來 ， 說 有 一 個 學生 不 去 了 ， 他們 可以 錄取 他 。 阿姨 高興 得 哭 了 。 表哥 說 ： 「 幸虧 我 在家 ， 要不然 就 接不到 這 通 電話 了 ！ 」`],
    [8, 'The Alarm That Didn’t Ring', 'zhihao hui-de daodi', `
心怡 一邊 念 大學 ， 一邊 當 家教 。 家教 是 很 熱門 的 工作 ， 因為 賺 的 錢 比較 多 。 可是 她 想 存錢 去 旅行 ， 所以 星期天 還 在 咖啡店 當 店員 。
心怡 的 弟弟 常常 說 ： 「 姐姐 真 小氣 ， 從來 不 請客 。 」 心怡 說 ： 「 你 的 零用錢 是 爸爸 給 的 ， 我 的 錢 是 自己 賺 的 ！ 」
上個 星期天 ， 心怡 的 鬧鐘 沒 響 。 弟弟 叫醒 她 的 時候 ， 已經 十 點 了 。 她 怕 老闆 罵 她 ， 只好 打 電話 問 同事 ： 「 你 可以 幫 我 代班 嗎 ？ 我 下次 一定 會 幫 你 的 。 」
下午 她 到 了 店 裡 ， 老闆 問 ： 「 你 到底 幾 點 睡覺 ？ 」 心怡 不好意思 地 說 ： 「 兩 點 。 」 老闆 沒 罵 她 ， 還 給 她 一 杯 咖啡 ， 說 ： 「 年輕人 剛 進 社會 都 很 辛苦 ， 可是 身體 比 錢 重要 。 」
那 天 ， 有 一 位 客人 給 了 她 一百 塊 小費 。 她 用 這 一百 塊 請 弟弟 吃 蛋糕 。`],
    [9, 'David Gets a Haircut', 'jiran sheijiao zaozhidao sile', `
大衛 最近 很 會 打扮 ， 頭髮 也 剪 了 ， 看起來 很 帥 。 志明 問 他 ： 「 你 是不是 有 喜歡 的 人 了 ？ 」 大衛 的 臉 一下子 就 紅 了 。
原來 ， 大衛 喜歡 社團 裡 的 一 個 女生 。 志明 說 ： 「 她 一定 長 得 像 明星 吧 ？ 」 大衛 說 ： 「 外表 不是 最 重要 的 。 她 的 個性 很 溫柔 ， 對 每 個 人 的 態度 都 很 好 。 」
「 既然 你 這麼 喜歡 她 ， 就 直接 告訴 她 啊 ！ 」 志明 說 。
大衛 想 了 三 天 ， 終於 約 她 去 喝 咖啡 。 可是 那 天 他 緊張 死了 ， 把 咖啡 倒 在 她 的 裙子 上 。 他 一直 道歉 ， 她 卻 笑 了 ： 「 誰叫 你 點 這麼 大 杯 的 咖啡 ？ 」
回家 以後 ， 志明 說 ： 「 真 羨慕 你 ！ 早知道 社團 這麼 好玩 ， 我 就 跟 你 一起 去 了 。 」`],
    [10, 'Three Votes', 'sheijiao zaozhidao sile you-lai', `
學校 裡 最近 很 熱鬧 ， 因為 學生會 要 選舉 了 。 候選人 有 兩 個 ， 每天 都 在 門口 發 傳單 。
一 號 候選人 說話 很 直接 ： 「 宿舍 的 網路 慢 死了 ！ 請 支持 我 ， 我 會 改變 這 件 事 的 。 」 二 號 候選人 說 得 很 好聽 ， 可是 沒有 人 知道 他 到底 想 做 什麼 。
心怡 本來 對 政治 沒有 興趣 。 她 說 ： 「 市長 、 總統 的 選舉 才 重要 ， 學生會 的 跟 我 有 什麼 關係 ？ 」 志明 說 ： 「 宿舍 的 事 都 是 由 學生會 來 安排 的 ， 怎麼 會 沒有 關係 ？ 」
投票 那 天 下 大雨 ， 心怡 沒 去 。 結果 二 號 當選 了 ， 只 多 了 三 票 。
一 個 月 以後 ， 網路 還是 那麼 慢 。 心怡 說 ： 「 早知道 會 這樣 ， 我 就 去 投票 了 。 」 志明 說 ： 「 誰叫 你 那 天 在家 睡覺 ？ 」`],
    [11, 'Grandpa’s New Rule', 'ge-ge yi-bi-yi cong-qi', `
爺爺 今年 八十五 歲 了 。 他 常常 說 ， 他 小時候 的 生活 跟 現在 完全 不 一樣 。
那時候 戰爭 剛 結束 ， 經濟 不 好 ， 大家 都 很 窮 。 他 家 有 六 個 孩子 ， 衣服 一 件 比 一 件 舊 。 他 十二 歲 就 放棄 念書 ， 去 工廠 工作 。
後來 ， 政府 開始 改革 ， 農業 和 工業 都 發展 得 很 快 。 生活 一 天 比 一 天 好 ， 社會 也 越來越 民主 。
「 可是 ， 」 爺爺 說 ， 「 以前 全家 一起 吃飯 ， 一起 聊天 。 現在 你們 各 看 各 的 手機 ， 沒有 人 說話 。 這個 問題 很 嚴重 ！ 」
我們 聽 了 都 很 不好意思 。 爸爸 馬上 宣布 ： 「 從 今天 起 ， 吃飯 的 時候 不可以 看 手機 。 這 是 禮貌 。 」
那 天 晚上 ， 爺爺 說 了 很多 以前 的 事 。 我 想 ， 將來 我 也 要 把 這些 故事 告訴 我 的 孩子 。`],
    [12, 'The Last Ten Seconds', 'ge-ge yi-bi-yi yaobushi dongbudong', `
昨天 下午 ， 我們 學校 的 籃球 球隊 有 一 場 很 重要 的 比賽 。 志明 本來 是 打 棒球 的 ， 今年 才 開始 打 籃球 。 全班 都 去 加油 ， 大家 都 很 興奮 。
對方 很 厲害 ， 一 個 比 一 個 高 。 比賽 一 開始 ， 我們 就 輸 了 六 分 。 有 一 個 球員 動不動 就 生氣 ， 還 罵 裁判 ： 「 他 犯規 ， 你 沒 看到 嗎 ？ 」
教練 叫 他 過來 ， 說 ： 「 籃球 不是 一個人 的 運動 。 你們 各 打 各 的 ， 怎麼 會 贏 ？ 要 合作 ！ 」
下半場 ， 大家 真的 開始 合作 了 ， 比賽 也 越來越 精彩 。 最後 十 秒 ， 志明 假裝 要 投籃 ， 卻 把 球 傳給 那 個 球員 。 球 進 了 ！ 我們 贏 了 一 分 ！
那 個 球員 說 ： 「 要不是 你 把 球 傳給 我 ， 我們 就 輸 了 。 」 志明 笑著 說 ： 「 那 今天 晚上 你 請客 吧 ！ 」`],
    [13, 'A Red Envelope for David', 'chenzhe zhiyou-cai nandao', `
除夕 那 天 ， 心怡 請 大衛 到 她 家 過節 。 她 說 ： 「 只有 全家 都 到 了 ， 才 可以 開始 吃 年夜飯 。 」
大衛 的 國家 沒有 過年 這個 節日 ， 最 重要 的 是 聖誕節 。 可是 他 覺得 聖誕節 的 廣告 太 多 了 ， 大家 只 想 用 信用卡 買 禮物 。 他 問 心怡 ： 「 難道 過年 也 是 這樣 嗎 ？ 」
心怡 說 ： 「 買 東西 的 人 也 很 多 。 不過 ， 趁 過年 跟 家人 說說話 ， 感情 才 會 越來越 好 。 」
吃飯 的 時候 ， 氣氛 很 熱鬧 。 奶奶 一直 給 大衛 夾菜 ， 還 給 了 他 一 個 紅包 。 大衛 不 敢 相信 ： 「 我 也 有 嗎 ？ 」 奶奶 說 ： 「 當然 ！ 來 我們 家 ， 就是 一家人 。 」
那 天 晚上 ， 大衛 傳 了 一 個 訊息 給 媽媽 ： 「 我 很 想 你 ， 可是 我 不 覺得 孤單 。 」`],
    [14, 'The Sleeping Panda', 'zaibu shuobuding shunbian', `
放 暑假 以前 ， 我 跟 志明 想 去 日本 玩 。 志明 說 ： 「 再不 買 機票 ， 就 來不及 了 ！ 」 那 天 晚上 我們 就 上網 買 了 票 。
我 的 護照 快 過期 了 ， 所以 我 請假 去 辦 新 的 。 志明 說 ： 「 你 順便 問 一下 要不要 簽證 。 」
志明 的 媽媽 不 放心 ， 說 ： 「 你們 還是 參加 旅行團 吧 ， 有 導遊 比較 安全 。 」 志明 說 ： 「 媽 ， 我 保證 每天 打 電話 給 你 。 」 她 才 答應 。
第一 天 ， 我們 去 動物園 看 熊貓 ， 排隊 排 了 兩 個 小時 。 太陽 很 大 ， 我們 又 熱 又 累 。 我 說 ： 「 等 那麼 久 ， 說不定 熊貓 在 睡覺 。 」 結果 ， 牠 真的 在 睡覺 ！
可是 我們 也 很 幸運 。 那 天 晚上 在 海邊 ， 月亮 又 大 又 圓 。 志明 說 ： 「 旅行 就是 這樣 ， 想 看 的 沒 看到 ， 沒想到 的 卻 最 漂亮 。 」 我 覺得 ， 這樣 的 知識 ， 書 裡 都 沒有 。`]
  ];

  const GLOSS = `
是 | shì | to be
我 | wǒ | I; me
宿舍 | sùshè | dormitory
的 | de | (links a description or owner to a noun)
第一 | dì yī | first
天 | tiān | day
很 | hěn | very
多 | duō | many; much
壞 | huài | broken; bad
了 | le | (done, or a new situation)
只能 | zhǐ néng | can only
走 | zǒu | to walk; to go by
這時候 | zhè shíhòu | at this moment
一 | yī | one
個 | ge | (general measure word)
穿 | chuān | to wear
男生 | nánshēng | boy; young man
說 | shuō | to say
你 | nǐ | you
也 | yě | also
吧 | ba | (suggestion or guess)
幫 | bāng | to help
他 | tā | he; him
叫 | jiào | to be called; to tell someone to
志明 | Zhìmíng | Zhiming (name)
就是 | jiùshì | is exactly
聽起來 | tīng qǐlái | to sound (seem by ear)
在 | zài | at; in; in the middle of doing
南部 | nánbù | the south
長大 | zhǎngdà | to grow up
看起來 | kàn qǐlái | to look (seem)
會 | huì | will; can (know how to)
人 | rén | person; people
總是 | zǒngshì | always
問 | wèn | to ask
吃飽 | chībǎo | to have eaten enough
嗎 | ma | (yes/no question)
以為 | yǐwéi | to think (wrongly)
要 | yào | to want to; to be going to; must
請 | qǐng | to invite; to treat; please
吃飯 | chīfàn | to eat a meal
才 | cái | only then; not until
這 | zhè | this
台灣 | Táiwān | Taiwan
別人 | biérén | other people
意思 | yìsi | meaning
不過 | búguò | however
有 | yǒu | to have; there is
半夜 | bànyè | the middle of the night
看 | kàn | to look at; to read; to watch
還 | hái | also; still
大聲 | dàshēng | loud
地 | de | (-ly: turns a word into an adverb)
笑 | xiào | to laugh; to smile
真 | zhēn | really
讓 | ràng | to make (someone feel); to let
每次 | měi cì | every time
說錯 | shuōcuò | to say wrongly
都 | dōu | all; both
沒關係 | méi guānxi | it doesn't matter
再 | zài | again; then
一次 | yí cì | once
這樣 | zhèyàng | like this
覺得 | juéde | to feel; to think (opinion)
搬進 | bānjìn | to move into
星期六 | xīngqíliù | Saturday
跟 | gēn | with; and (between people)
兩 | liǎng | two (of something)
去 | qù | to go
家 | jiā | home; family; (measure word for businesses)
新 | xīn | new
我們 | wǒmen | we; us
半 | bàn | half
小時 | xiǎoshí | hour
位子 | wèizi | seat
拿 | ná | to take; to hold
來 | lái | to come
看來看去 | kàn lái kàn qù | to look again and again
不 | bù | not
點 | diǎn | to order (food); o'clock
什麼 | shénme | what
心怡 | Xīnyí | Xinyi (name)
你們 | nǐmen | you (plural)
想 | xiǎng | to want to; to think; to miss
吃 | chī | to eat
就 | jiù | then; right away
大衛 | Dàwèi | David (name)
剛 | gāng | just now; only just
指著 | zhǐzhe | pointing at
碗 | wǎn | bowl
紅色 | hóngsè | red (the color)
這個 | zhège | this one
笑著 | xiàozhe | with a smile
有一點 | yǒu yìdiǎn | a little bit
馬上 | mǎshàng | immediately
還是 | háishì | had better; still (as before)
試試看 | shìshi kàn | to give it a try
口 | kǒu | mouthful
臉 | liǎn | face
紅 | hóng | red
一直 | yìzhí | the whole time; continuously
吃完 | chīwán | to finish eating
以後 | yǐhòu | after; later
包包 | bāobao | bag
裡 | lǐ | inside
找來找去 | zhǎo lái zhǎo qù | to search everywhere
找不到 | zhǎo bú dào | can't find
錢包 | qiánbāo | wallet
她 | tā | she; her
不好意思 | bù hǎoyìsi | embarrassed; sorry
下次 | xià cì | next time
好 | hǎo | good; OK
住 | zhù | to live (somewhere)
地方 | dìfāng | place
離 | lí | (distance) from
搬家 | bānjiā | to move house
上個 | shàng ge | last (week, month)
星期 | xīngqí | week
上 | shàng | on; above
看到 | kàndào | to see
約 | yuē | to arrange to meet; to ask out
又 | yòu | both … and …; again
乾淨 | gānjìng | clean
月 | yuè | month
八千 | bāqiān | eight thousand
塊 | kuài | dollar; (measure word for money)
一個人 | yí ge rén | alone; by oneself
的話 | dehuà | if
有點 | yǒudiǎn | somewhat
回家 | huí jiā | to go home
很久 | hěn jiǔ | for a long time
學期 | xuéqí | semester
越來越 | yuèláiyuè | more and more
能不能 | néng bù néng | whether one can
拿到 | nádào | to get; to receive
要看 | yào kàn | to depend on
打 | dǎ | to play (a ball game); to make (a call)
電話 | diànhuà | telephone; phone call
給 | gěi | to give; to, for (someone)
別 | bié | don't
急 | jí | anxious; in a hurry
搬 | bān | to move (house)
得 | de | (links a verb to how it is done)
對 | duì | right, correct; towards
一定 | yídìng | surely; necessarily
舒服 | shūfu | comfortable; well
最 | zuì | most
把 | bǎ | (puts the object before the verb)
念好 | niànhǎo | to study well
帶 | dài | to take along; to bring
全班 | quán bān | the whole class
東部 | dōngbù | the east
出發 | chūfā | to set off
以前 | yǐqián | before; in the past
打開 | dǎkāi | to open
張 | zhāng | (measure word for flat things)
西部 | xībù | the west
比起來 | bǐ qǐlái | compared
少 | shǎo | few; little (not much)
那裡 | nàlǐ | there
山 | shān | mountain
那 | nà | that; in that case
怎麼 | zěnme | how; how come
坐 | zuò | to sit; to go by (vehicle)
蓋 | gài | to build
條 | tiáo | (measure word for long things)
碰到 | pèngdào | to run into
有時候 | yǒu shíhòu | sometimes
星期五 | xīngqíwǔ | Friday
一邊 | yìbiān | one side; at the same time
另 | lìng | the other
大海 | dàhǎi | the ocean
風景 | fēngjǐng | scenery
非常 | fēicháng | extremely
家鄉 | jiāxiāng | hometown
從來 | cónglái | ever; (with 不 or 沒) never
沒 | méi | did not; have not
看過 | kànguo | to have seen before
到 | dào | to arrive; to (a place)
位 | wèi | (polite measure word for people)
老先生 | lǎo xiānshēng | old gentleman
告訴 | gàosù | to tell
很多 | hěn duō | a lot of
台北 | Táiběi | Taipei
希望 | xīwàng | to hope
回來 | huílái | to come back
看看 | kànkan | to have a look
這裡 | zhèlǐ | here
冬天 | dōngtiān | winter
沒想到 | méi xiǎngdào | unexpectedly; didn't expect
這麼 | zhème | so (like this)
並不 | bìng bù | not at all (whatever you may think)
低 | dī | low
出門 | chūmén | to go out
第二天 | dì èr tiān | the next day
躺 | tǎng | to lie (down)
床上 | chuáng shàng | in bed
特別 | tèbié | especially
太太 | tàitai | Mrs.; wife
送來 | sònglái | to bring over (as a gift)
和 | hé | and
一些 | yìxiē | some
一般來說 | yìbān lái shuō | generally speaking
年 | nián | year
容易 | róngyì | easy; easily
感冒 | gǎnmào | to catch a cold
慢慢 | mànmàn | slowly, bit by bit
怎麼樣 | zěnmeyàng | how is it
啊 | a | (softens or adds feeling)
沒有 | méiyǒu | to not have; there isn't
考 | kǎo | to take a test; to be tested on
非 | fēi | (with 不可) must
不可 | bùkě | (after 非) absolutely must
上次 | shàng cì | last time
發 | fā | to hand out
只 | zhǐ | only
五十 | wǔshí | fifty
分 | fēn | point (score)
找 | zhǎo | to look for; to ask someone along
寧可 | níngkě | would rather
在家 | zài jiā | to be at home
咖啡店 | kāfēidiàn | coffee shop
不要 | búyào | don't (do that); to not want
用 | yòng | to use
句子 | jùzi | sentence
自己 | zìjǐ | oneself; own
事 | shì | matter; thing (that happens)
試 | shì | to try
一下 | yíxià | for a moment; briefly
真的 | zhēn de | truly; for real
比較 | bǐjiào | relatively; rather
教 | jiāo | to teach
過 | guo | (have done before)
下個 | xià ge | next (week, month)
表哥 | biǎogē | older male cousin
今年 | jīnnián | this year
大學 | dàxué | university
當 | dāng | to work as; to be
先 | xiān | first of all
念 | niàn | to study (a subject, at a school)
研究所 | yánjiùsuǒ | graduate school
一百 | yìbǎi | one hundred
五 | wǔ | five
進去 | jìnqù | to go in
但是 | dànshì | but (then again)
幾 | jǐ | how many; a few
不是 | bú shì | is not; (with 就是) either
圖書館 | túshūguǎn | library
寫 | xiě | to write
準備 | zhǔnbèi | to prepare
阿姨 | āyí | aunt
身體 | shēntǐ | body; health
早點 | zǎodiǎn | a bit earlier
睡 | shuì | to sleep
放榜 | fàngbǎng | to publish exam results
難過 | nánguò | sad
那麼 | nàme | so (like that)
別的 | biéde | other; else
辦法 | bànfǎ | way (to do something)
只好 | zhǐhǎo | to have no choice but to
他們 | tāmen | they; them
可以 | kěyǐ | may; can (be allowed to)
高興 | gāoxìng | glad
哭 | kū | to cry
幸虧 | xìngkuī | fortunately
要不然 | yàobùrán | otherwise
接不到 | jiē bú dào | can't receive (a call)
通 | tōng | (measure word for phone calls)
旅行 | lǚxíng | to travel; trip
星期天 | xīngqítiān | Sunday
姐姐 | jiějie | older sister
爸爸 | bàba | dad
響 | xiǎng | to ring
時候 | shíhòu | time when
十 | shí | ten
怕 | pà | to be afraid
同事 | tóngshì | colleague
下午 | xiàwǔ | afternoon
店 | diàn | shop
到底 | dàodǐ | … on earth; tell me the truth
杯 | bēi | cup
進 | jìn | to enter
比 | bǐ | than; compared to
最近 | zuìjìn | recently
頭髮 | tóufǎ | hair
剪 | jiǎn | to cut (with scissors)
是不是 | shì bú shì | is it true that
一下子 | yíxiàzi | all at once
原來 | yuánlái | as it turns out
社團 | shètuán | student club
女生 | nǚshēng | girl; young woman
長 | zhǎng | to grow; (with 得) to look
像 | xiàng | to resemble
每 | měi | each
既然 | jìrán | since (that is so)
三 | sān | three
死了 | sǐ le | to death (extremely)
倒 | dào | to pour
裙子 | qúnzi | skirt
卻 | què | yet; however (surprise)
誰叫 | shéi jiào | who told you to (your own fault)
早知道 | zǎo zhīdào | if only I had known
好玩 | hǎowán | fun
一起 | yìqǐ | together
學生會 | xuéshēnghuì | student union
門口 | ménkǒu | entrance
號 | hào | number (in a list)
說話 | shuōhuà | to speak
網路 | wǎnglù | internet
件 | jiàn | (measure word for clothes and matters)
二 | èr | two (the number)
好聽 | hǎotīng | pleasant to hear
做 | zuò | to do; to make
本來 | běnlái | originally
關係 | guānxi | connection; relationship
由 | yóu | by (whoever does it)
下 | xià | to fall (rain)
大雨 | dàyǔ | heavy rain
結果 | jiéguǒ | in the end; result
票 | piào | ticket; vote
爺爺 | yéye | grandpa (father's father)
八十五 | bāshíwǔ | eighty-five
歲 | suì | years old
小時候 | xiǎoshíhòu | as a child
完全 | wánquán | completely
一樣 | yíyàng | the same
那時候 | nà shíhòu | at that time
大家 | dàjiā | everyone
六 | liù | six
孩子 | háizi | child
舊 | jiù | old (not new)
十二 | shí'èr | twelve
念書 | niànshū | to study; to go to school
工業 | gōngyè | industry
全家 | quán jiā | the whole family
各 | gè | each (separately)
聽 | tīng | to listen
從 | cóng | from
起 | qǐ | (with 從) starting from
不可以 | bù kěyǐ | must not
這些 | zhèxiē | these
場 | chǎng | (measure word for games and shows)
加油 | jiāyóu | to cheer someone on
對方 | duìfāng | the other side
厲害 | lìhài | impressive; very good at something
動不動 | dòngbúdòng | at the slightest thing
生氣 | shēngqì | to get angry
過來 | guòlái | to come over here
下半場 | xià bànchǎng | second half (of a game)
最後 | zuìhòu | last; finally
秒 | miǎo | second (of time)
投籃 | tóulán | to shoot (a basket)
球 | qiú | ball
傳給 | chuán gěi | to pass to
要不是 | yàobúshì | if it weren't for
只有 | zhǐyǒu | only if
國家 | guójiā | country
過年 | guònián | to celebrate Lunar New Year
節日 | jiérì | festival
太 | tài | too (much)
禮物 | lǐwù | gift
難道 | nándào | don't tell me …; could it be
東西 | dōngxi | things (objects)
趁 | chèn | while (the chance is there)
家人 | jiārén | family members
說說話 | shuōshuo huà | to have a chat
奶奶 | nǎinai | grandma (father's mother)
夾菜 | jiácài | to put food on someone's plate
敢 | gǎn | to dare
當然 | dāngrán | of course
一家人 | yì jiā rén | one family
傳 | chuán | to send (a message)
孤單 | gūdān | lonely
放 | fàng | to start (a holiday); to put
暑假 | shǔjià | summer vacation
日本 | Rìběn | Japan
玩 | wán | to have fun; to play
再不 | zài bù | if … doesn't happen soon
機票 | jīpiào | plane ticket
來不及 | lái bù jí | too late (to do something)
上網 | shàngwǎng | to go online
過期 | guòqí | to expire
辦 | bàn | to get done (paperwork)
順便 | shùnbiàn | while you're at it
要不要 | yào bú yào | whether it is needed; do you want
放心 | fàngxīn | to stop worrying
參加 | cānjiā | to join
媽 | mā | mom (calling her)
熊貓 | xióngmāo | panda
排 | pái | to line up
久 | jiǔ | long (time)
說不定 | shuōbúdìng | perhaps, you never know
牠 | tā | it (an animal)
圓 | yuán | round`;

  const PUNCT = /^[，。？！、；：「」]$/;
  const known = new Map((window.SP_WORDS || []).map(([, zh, py, en, also]) => [zh, [zh, py, en, [en].concat(also ? also.split('|') : [])]]));
  const own = new Map(GLOSS.trim().split('\n').map((l) => {
    const [zh, py, en] = l.split('|').map((x) => x.trim()), means = en.split(';').map((x) => x.trim());
    return [zh, [zh, py, means.slice(0, 2).join(' / '), means]];
  }));
  window.SP_READINGS = STORIES.map(([lesson, title, uses, text]) => {
    const cut = text.trim().split('\n').map((l) => l.trim().split(/\s+/));
    const body = cut.map((l) => l.join('')).join('\n'), words = Array.from(new Set(cut.flat().filter((w) => !PUNCT.test(w))));
    const sentences = body.match(/[^。！？\n]+[。！？]?」?/g);
    return {
      id: `b3-${lesson}`, book: 3, lesson, title, body, cut,
      words: words.map((w) => known.get(w) || own.get(w) || [w, '', '', []]),
      grammar: uses.split(' ').map((id) => {
        const p = window.SP_LEVELS.flatMap((lv) => lv.patterns).find((x) => x.id === id);
        return { ref: id, from: (p && sentences.find((s) => new RegExp(p.re).test(s))) || '' };
      })
    };
  });
  window.SP_READINGS.own = own;
})();
