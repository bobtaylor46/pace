/* SPEAKPACE // WORD MAP: where each word of content-words.js sits, and what the characters they share mean.
 * District: [name, rows of 4 seats] ('-' is an empty seat). Related words were seated close together, so the lines stay short.
 * A new word goes into any empty seat; a word that is missing here shows up in the last district (tools/verify.js reports it).
 * Line: character → [its meaning, words where it doesn't carry that meaning (drawn dashed)]
 */
window.SP_MAP = {
 districts: [
  ['GETTING AROUND', [
    '遠 - 迷路 快',
    '等 火車 走路 腳踏車',
    '慢 塞車 車站 計程車',
    '- 公車 飛機 捷運'
  ]],
  ['TIME', [
    '- 夏天 遲到 後來',
    '週末 每天 - -',
    '終於 昨天 晚上 -',
    '結束 今天 早上 現在',
    '突然 已經 提早 去年',
    '時間 明天 常常 開始'
  ]],
  ['TECH', [
    '後端 回覆 - 模型',
    '上傳 人工智慧 資料 -',
    '程式 機器人 訊息 電腦',
    '手機 機器學習 檔案 停電'
  ]],
  ['PLACES', [
    '海邊 公寓 房間 洗手間',
    '- 銀行 健身房 學校',
    '郵局 安靜 鑰匙 書店',
    '- 熱鬧 窗戶 夜市'
  ]],
  ['PEOPLE', [
    '年輕 聰明 - 名字',
    '- 學生 媽媽 善良',
    '老師 弟弟 親切 友善',
    '熱心 自信 哥哥 朋友',
    '從小 漂亮 - 室友'
  ]],
  ['WORK', [
    '設計 經驗 機會 工程師',
    '客戶 公司 會議 老闆',
    '成功 - 負責 打工',
    '加班 聯絡 實習 -',
    '- 介紹 組長 工作',
    '溝通 能力 面試 專案'
  ]],
  ['FOOD & MONEY', [
    '買 貴 蛋糕 早餐',
    '茶 免費 刷卡 訂位',
    '省錢 - 咖啡 水',
    '價錢 好吃 衣服 喝',
    '錢 包裹 餓 便宜'
  ]],
  ['BODY & FEELINGS', [
    '健康 運動 熬夜 電影',
    '開心 感動 游泳 忙',
    '起床 籃球 - 興趣',
    '擔心 生病 緊張 放鬆',
    '睡覺 累 喜歡 音樂'
  ]],
  ['LEARNING', [
    '通過 說明 考試 專心',
    '書 努力 練習 作業',
    '初學者 進步 訓練 畢業',
    '醫學 聲調 中文 流利',
    '歷史 問題 英文 翻譯',
    '- - 解釋 筆記',
    '知道 - - 答案'
  ]],
  ['WEATHER & SIZE', [
    '- 熱 大 小',
    '下雨 高 - 蚊子',
    '雨傘 天氣 - 冷'
  ]],
  ['DESCRIBING', [
    '正常 發生 - 改變',
    '方便 保持 難 重要',
    '複雜 值得 - 簡單'
  ]],
  ['IDEAS & LINKING', [
    '如果 聊天 雖然 消息',
    '- - 決定 答應',
    '願意 因為 看法 可是',
    '主意 - - 所以'
  ]]
 ],
 lines: {
  天: ['sky, day', '聊天'], 車: ['vehicle'], 機: ['machine', '機會'], 學: ['to learn'], 心: ['heart, mind'], 工: ['work'],
  公: ['public'], 生: ['to come to life, to arise', '學生'], 友: ['friend'], 明: ['bright, clear', '明天'], 早: ['early'], 上: ['up', '早上 晚上'],
  電: ['electricity'], 間: ['a space between: a room, a stretch of time'], 錢: ['money'], 熱: ['hot, warm'], 習: ['to practise'],
  程: ['a course with steps'], 案: ['a case, a record'], 運: ['to move, to carry'], 老: ['old, senior'], 師: ['master, expert'],
  文: ['writing, language'], 年: ['year, age'], 書: ['book'], 手: ['hand'], 房: ['room, house'], 便: ['convenient', '便宜'], 小: ['small, young'],
  開: ['to open'], 路: ['road'], 雨: ['rain'], 試: ['to test, to try'], 作: ['to do, to make'], 業: ['work, studies'], 會: ['to meet'],
  夜: ['night'], 計: ['to count, to plan'], 動: ['to move'], 經: ['to go through'], 然: ['“in that way”: common in linking words'],
  後: ['after, behind'], 常: ['regular'], 練: ['to train'], 健: ['healthy, strong'], 專: ['focused, special'], 人: ['person'],
  戶: ['door, household'], 通: ['to get through'], 力: ['strength'], 善: ['good, kind'], 答: ['to answer'], 息: ['news'], 意: ['wish, idea']
 },
 // Longer words that only look like they contain a listed one
 inside: ['奶茶', '錢包', '大家', '小孩', '高興', '高中', '高雄', '快要', '大人', '小時', '小聲', '小心', '快樂', '難道', '圖書館']
};
