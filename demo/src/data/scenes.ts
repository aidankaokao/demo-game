import type { Scene } from '../types/game'

export const SCENES: Record<string, Scene> = {
  'stone-room': {
    id: 'stone-room',
    name: '青峰山石室',
    bgMood: 'mountain',
    description: `石室內一片寂靜，師父的茶碗尚有餘溫，卻不見人影。石桌上橫著一截斷劍，旁邊是那張血書。山風從窗欞吹入，帶著松木與晨露的氣息。`,
    choices: [
      {
        id: 'take-sword',
        label: '拾起斷劍，帶在身上',
        requireNoFlag: 'took-sword',
        action: { type: 'set-flag', flag: 'took-sword', thenScene: 'stone-room' },
      },
      {
        id: 'go-down',
        label: '下山，前往青溪鎮',
        description: '打聽師父的消息',
        action: { type: 'go-to', sceneId: 'mountain-path' },
      },
      {
        id: 'search-room',
        label: '仔細搜查石室',
        requireNoFlag: 'searched-room',
        action: { type: 'set-flag', flag: 'searched-room', thenScene: 'stone-room' },
      },
    ],
  },
  'mountain-path': {
    id: 'mountain-path',
    name: '青峰山林',
    bgMood: 'mountain',
    description: `青石小徑蜿蜒而下，兩旁古松遮天蔽日，林間光影斑駁。山霧尚未全散，視線所及之處，一切都瀰漫著淡淡的白色。走了約半柱香的時間，前方傳來窸窣聲響。`,
    choices: [
      {
        id: 'fight-bandit',
        label: '深入山林，繼續下山',
        description: '危險指數 ★★☆',
        danger: 2,
        action: { type: 'random-combat', enemyId: 'bandit', chance: 0.7, thenScene: 'qingxi-town', loseScene: 'gameover' },
      },
      {
        id: 'sneak-down',
        label: '謹慎繞行小路',
        description: '較為安全，但費時',
        danger: 1,
        action: { type: 'go-to', sceneId: 'qingxi-town' },
      },
    ],
  },
  'qingxi-town': {
    id: 'qingxi-town',
    name: '青溪鎮',
    bgMood: 'town',
    description: `青溪鎮在清晨已有些許人聲。小販剛剛擺出攤位，炊煙從各家屋頂嫋嫋升起。鎮上的人見到林逸風，紛紛投以關切的眼神——顯然師父失蹤的消息已傳開了。`,
    choices: [
      {
        id: 'go-inn',
        label: '前往客棧，打聽消息',
        action: { type: 'go-to', sceneId: 'inn' },
      },
      {
        id: 'buy-pill',
        label: '去藥舖購買丹藥（需 15 金）',
        action: { type: 'gain-item', itemId: 'red-pill', count: 2, thenScene: 'qingxi-town' },
      },
      {
        id: 'go-north',
        label: '前往北方山路',
        description: '危險指數 ★★★',
        danger: 3,
        requireFlag: 'met-qingluan',
        action: { type: 'go-to', sceneId: 'north-road' },
      },
    ],
  },
  'inn': {
    id: 'inn',
    name: '青溪客棧',
    bgMood: 'inn',
    description: `客棧內酒香瀰漫，幾名旅人散坐各處。掌柜老吳見到林逸風便招手示意，壓低聲音說起昨夜黑衣人詢問師父的事。話音未落，門口出現一個青衣少女——謝青鸞，手持折扇，眼神銳利。`,
    choices: [
      {
        id: 'talk-qingluan',
        label: '與謝青鸞交談，聽取情報',
        requireNoFlag: 'met-qingluan',
        action: { type: 'set-flag', flag: 'met-qingluan', thenScene: 'inn' },
      },
      {
        id: 'rest',
        label: '在客棧休息，恢復體力',
        requireFlag: 'met-qingluan',
        action: { type: 'gain-item', itemId: 'red-pill', count: 1, thenScene: 'inn' },
      },
      {
        id: 'return-town',
        label: '返回青溪鎮',
        action: { type: 'go-to', sceneId: 'qingxi-town' },
      },
    ],
  },
  'north-road': {
    id: 'north-road',
    name: '北方山路',
    bgMood: 'mountain',
    description: `北方山路崎嶇陡峭，人跡罕至，兩旁荊棘叢生。謝青鸞與你並肩而行，手按劍柄，神情警覺。走了不多時，前方林中突然閃出幾個黑影，為首一人翻身而出，攔住去路：「白晨道人的徒弟？正好，省得我們去找了。」`,
    choices: [
      {
        id: 'fight-spy',
        label: '迎戰鬼影門探子',
        requireNoFlag: 'defeated-spy',
        action: { type: 'combat', enemyId: 'shadow-spy', thenScene: 'north-road', loseScene: 'gameover' },
      },
      {
        id: 'go-ruins',
        label: '繼續前往玄虛宮廢址',
        description: '危險指數 ★★★',
        danger: 3,
        requireFlag: 'defeated-spy',
        action: { type: 'go-to', sceneId: 'ruins' },
      },
      {
        id: 'return-town2',
        label: '返回青溪鎮補給',
        action: { type: 'go-to', sceneId: 'qingxi-town' },
      },
    ],
  },
  'ruins': {
    id: 'ruins',
    name: '玄虛宮廢址',
    bgMood: 'ruins',
    description: `廢址中石柱傾頹，野草叢生，昔日宮殿的輪廓隱約可見。廢墟深處，一個高大的黑衣人背對著你，緩緩轉過身來。那是鬼影門的隊長，江湖稱號「夜刃」——從未失手的殺手。「來得好。」他的聲音低沉，「白晨道人的事，今日就在此了結。」`,
    choices: [
      {
        id: 'fight-boss',
        label: '與鬼影門隊長決一死戰',
        requireNoFlag: 'defeated-boss',
        action: { type: 'combat', enemyId: 'shadow-captain', thenScene: 'ending', loseScene: 'gameover' },
      },
    ],
  },
}

export const getScene = (id: string): Scene | undefined => SCENES[id]

export const SCENE_FLAVOR: Record<string, Record<string, string>> = {
  'stone-room': {
    'took-sword': '你將半截斷劍收入懷中。劍身冰涼，卻讓你感到一股莫名的踏實。',
    'searched-room': '你仔細搜查了整個石室，在床板下發現了師父藏著的一個布囊，內有三顆紅色丹藥和少許碎銀。你將它們一併帶上。',
  },
  'inn': {
    'met-qingluan': '謝青鸞告訴你鬼影門的事——那封被劫的密信，以及北方山路上的黑衣人蹤跡。「玄虛宮廢址，那是他們的落腳點。」她收起折扇，「我與你同去。」',
    'rest': '你在客棧的角落小睡片刻，醒來時老吳悄悄遞給你一顆丹藥：「拿去，路上保重。」',
  },
}
