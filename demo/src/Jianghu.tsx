import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import './Jianghu.css'

type Sect = '清玄派' | '飛羽門' | '赤焰堂'
type Phase = 'title' | 'sect-select' | 'playing' | 'ending'

interface Choice {
  label: string
  next: string
}

interface StoryNode {
  id: string
  location: string
  title: string
  text: (sect: Sect) => string
  flavor?: (sect: Sect) => string
  choices?: Choice[]
  endingTitle?: string
  endingSubtitle?: string
}

const NODES: StoryNode[] = [
  {
    id: 'qinghe-gate',
    location: 'CHAPTER · I',
    title: '青河鎮口',
    text: (sect) => `「青河鎮」，黃河支流旁的小鎮，因水而興，因商而盛。你背劍踏入鎮口，迎面而來的是熙攘的人聲與炊煙的氣息。${
      sect === '清玄派' ? '\n\n師父說過，出行在外，心須如止水。你深吸一口氣，按下心中的雀躍。' :
      sect === '飛羽門' ? '\n\n師父說過，眼觀四路，耳聽八方。你習慣性地掃了一圈四周的屋頂與暗處。' :
      '\n\n師父說過，行俠仗義是門規首條。你挺了挺背脊，踏入這陌生的鎮子。'
    }

然而，剛行至鎮口牌坊下，便見一名鬚髮皆白的老者被三名地痞圍堵。為首的漢子一掌拍在老者攤位上，瓷器碎落一地。「老頭，爺說的話你沒聽見？保護費不交，就別想在這兒做生意！」

老者氣得渾身發抖，卻無力反抗。路人皆匆匆低頭而過，無人敢多看一眼。

你在人群邊緣停下，手指輕觸劍柄，心中做了個權衡。`,
    choices: [
      { label: '大步上前，喝退地痞，為老人解圍', next: 'helped-elder' },
      { label: '繞路而行，徑直前往客棧歇腳', next: 'inn-arrival' },
    ],
  },
  {
    id: 'helped-elder',
    location: 'CHAPTER · I',
    title: '義退地痞',
    text: (sect) => `你上前一步，沉聲道：「光天化日之下，欺凌老人，你們可知羞恥？」

為首的地痞轉過頭，正要發作，卻見你背後長劍，眼神淡定。${
      sect === '清玄派' ? '你不言不動，只是輕輕運氣，一股無形的氣勢從周身散開，令人不敢逼視。' :
      sect === '飛羽門' ? '你隨手從袖中捻出一枚暗器，在指間轉了一圈，漫不經心地收回，語氣卻平靜如常。' :
      '你右掌微微外翻，擺出赤焰堂慣用的候敵姿勢，不著痕跡，卻自有一股凜然的殺氣。'
    }三人對視一眼，悻悻然地離去。

老者連連道謝，自報家門——他叫劉德遠，當年曾任青河縣的捕頭，近年告老還鄉，擺個瓷器攤聊以度日。「年輕人，感謝之情無以言表，請到老朽家中喝杯茶，可否賞臉？」`,
    choices: [
      { label: '欣然應邀，隨老人前往敘話', next: 'elder-tea' },
      { label: '婉言謝絕，獨自在鎮上四處走走', next: 'market' },
    ],
  },
  {
    id: 'inn-arrival',
    location: 'CHAPTER · I',
    title: '雁鳴客棧',
    text: () => `你繞過熱鬧的集市，走進「雁鳴客棧」。大堂不算寬敞，卻已有七八桌客人，角落裡有人在低聲說話，煙火氣混著茶香，倒也溫暖。

靠窗的位置坐著一名身著素色羅裙的女子，正望著窗外出神。你在鄰桌落座，店小二端來茶水，那女子的餘光掃過你，又移回窗外。她面容白皙，眉宇間帶著幾分憂色，桌上一盞清茶已涼，似乎在這裡等了許久。

你端起茶杯，打量著這間客棧，也打量著她。`,
    choices: [
      { label: '輕聲問候，與她搭話', next: 'yun-xue-talk' },
      { label: '端起茶杯，靜靜觀察', next: 'yun-xue-observe' },
    ],
  },
  {
    id: 'elder-tea',
    location: 'CHAPTER · II',
    title: '劉老說舊事',
    text: (sect) => `劉德遠的小院收拾得乾淨，茶是今年的新茶，味道清冽。老人問了你的來歷，聽說你是${sect}的弟子，點頭道：「好門派，好門派。」

待到第二杯茶，他的神情變得凝重。「老朽告訴你一件事，你切莫聲張。」

他壓低聲音，說起近日青河鎮的異狀——常有外地人深夜出入城北的「明河山莊」。坊間傳言，那裡藏著一枚前朝玉璽。前朝玉璽若落入野心之人手中，可為號令之資，是一顆隨時會引爆的火石。

「那山莊的主人，是本縣縣丞竇若泉，平日看似老實，這幾年卻漸漸與城外一些來歷不明的人往來。」老人嘆了口氣，「老朽年邁，無力過問江湖事。你是習武之人，此事如何，全憑你自己決斷。」

茶水漸涼，院中風靜。你看著老人佈滿風霜的臉，沉默片刻。`,
    choices: [
      { label: '此事關係重大，決定暗中追查', next: 'conspiracy' },
      { label: '江湖紛爭，非我門之事，辭別老人離鎮', next: 'ending-wanderer' },
    ],
  },
  {
    id: 'market',
    location: 'CHAPTER · II',
    title: '集市見聞',
    text: () => `你在鎮上的集市走了一圈，賣藥材的、賣布匹的、賣吃食的攤位一字排開。走到集市盡頭，你在一口茶攤停下，要了一碗熱茶。

無意中，你注意到對面布莊門口，兩名穿著尋常的男子正在低聲交談，其中一人悄悄遞過去一個小布包，另一人接過，藏入懷中，隨即分頭離去。

你習慣性地多看了一眼——接包的男子，領口露出了一個暗記，是城北明河山莊的徽記。那徽記你恰好在鎮口的告示牌上見過：近日官府張貼，要百姓留意形跡可疑之人，與此暗記有關。

茶還燙著，那男子已漸漸走遠。`,
    choices: [
      { label: '放下茶碗，悄悄跟蹤接包的男子', next: 'conspiracy' },
      { label: '去縣衙，將所見如實告知官府', next: 'ending-civic' },
    ],
  },
  {
    id: 'yun-xue-talk',
    location: 'CHAPTER · II',
    title: '雲雪的困境',
    text: (sect) => `你輕咳一聲，問道：「姑娘，是在等什麼人嗎？茶都涼了。」

那女子回過神，打量你片刻，似乎在權衡什麼，最終輕輕搖頭：「我叫雲雪，是長安人。此行是為了逃命。」

她的聲音很平靜，卻藏著一絲疲憊。她說，她的叔父貪圖她父親留下的家業，勾結了一名手握暗衛的惡官，派殺手一路追來。她要趕往雁門關外投奔一位舊友，但中途盤纏已盡，殺手又不知何時會追至。

「我知道這話說出來，不過是給自己徒添麻煩。江湖上萍水相逢……」她說到這裡，停下來，看著你。${
      sect === '清玄派' ? '\n\n你靜靜聽完，心中已有計較。師門從不袖手旁觀，此刻亦然。' :
      sect === '飛羽門' ? '\n\n你不動聲色地掃了一眼客棧各角落，心中已大致判斷了危險所在。' :
      '\n\n赤焰堂的門規說得明白：見人有難，能出手時，豈可退縮？'
    }`,
    choices: [
      { label: '「在下願護送姑娘北上，出了雁門再說。」', next: 'ending-romance' },
      { label: '「姑娘小心行事，在下還有要事在身。」', next: 'ending-wanderer' },
    ],
  },
  {
    id: 'yun-xue-observe',
    location: 'CHAPTER · II',
    title: '刀疤男',
    text: () => `你端著茶，從茶杯沿上打量那女子。她表面上是在看窗外，眼神卻專注地落在某個方向——你順著她的視線望去，是一名坐在角落的男人，右臉頰上一道刀疤從眼角延至下顎，喝酒的姿勢漫不經心，卻始終沒有背對過大門。

那女子的手，悄悄按住了袖口的某處。

片刻後，刀疤男放下酒碗，起身走向後門。你心中一動——此人的舉止，不像是尋常旅客。`,
    choices: [
      { label: '悄悄靠近那女子，低聲提醒她所見', next: 'yun-xue-talk' },
      { label: '起身，繞至側門，悄悄跟蹤刀疤男', next: 'conspiracy' },
    ],
  },
  {
    id: 'conspiracy',
    location: 'CHAPTER · III',
    title: '明河山莊',
    text: (sect) => `蒐集到的線索，指向城北五里的「明河山莊」。你趁暮色漸沉，沿小路繞至山莊附近，借夜色觀察——山莊外圍有巡邏的家丁，燈火通明的正廳裡，人影幢幢。

根據你一路追蹤所得的情報，你已大致摸清局面：那枚前朝玉璽，被青河縣的縣丞竇若泉秘密藏在此地，他打算借玉璽之名，與北方某個蠢蠢欲動的勢力私下交易，以換取日後的榮華富貴。

${
  sect === '清玄派' ? '你盤膝坐在林間，以清玄派的吐納之術平息心跳，讓自己化入黑暗之中，靜靜等候最佳時機。' :
  sect === '飛羽門' ? '你在附近的樹梢輕輕落腳，居高臨下，默數家丁的巡邏節奏與換班規律，已在心中繪出山莊的防禦弱點。' :
  '你按住胸口的赤焰堂令牌，深吸一口氣，感覺到掌心的熱意在血脈中流動——這一仗，有的打。'
}

月上三竿，山莊內的巡邏稍有鬆懈。你握緊劍柄，心中盤算著下一步。`,
    choices: [
      { label: '趁巡邏換班之際，潛入山莊，取得鐵證', next: 'ending-hero' },
      { label: '先返鎮上多方打探，伺機而動，謀定後動', next: 'ending-wisdom' },
    ],
  },
  {
    id: 'ending-hero',
    location: 'ENDING',
    title: '鋤強扶弱，快意江湖',
    text: (sect) => `你縱身越過院牆，${
      sect === '清玄派' ? '以清玄派的「浮雲步」悄然落地，腳步輕得連積水都未曾漣漪。' :
      sect === '飛羽門' ? '飛羽門的輕功在這一刻發揮得淋漓盡致，你如同一片葉子，無聲地飄落在陰影中。' :
      '赤焰堂雖以剛猛見長，你卻記得師父說過：真正的強者，能剛能柔。此刻你如貓般輕盈。'
    }

避開數名家丁，你悄然摸進書房。玉璽就放在一隻鑲銅木匣裡，旁邊還有一疊往來書信，字字句句皆是縣丞竇若泉與北方叛黨勾連的鐵證。你取走書信，在牆上留字：「正道在此，惡無遁形。」

你在雁鳴客棧找到了一名走鏢的信使，連夜將書信遞往府城。三日後，府城的欽差趕到，竇若泉當場被拿下，明河山莊的勾當一夕之間曝光於天下。

你獨行一夜，未曾與任何人說起。待到鎮民竊竊議論那神秘俠客時，你已背劍上路，踏向更遠的山河。`,
    endingTitle: '鋤強扶弱，快意江湖',
    endingSubtitle: '你憑一己之力，揭開了掩藏於太平表象下的陰謀，卻不求任何名聲。師門的教導，在這一夜得到了最好的印證。',
    choices: [],
  },
  {
    id: 'ending-wisdom',
    location: 'ENDING',
    title: '謀定後動，名揚四海',
    text: () => `你沒有貿然行動。回到鎮上，你分別拜訪了幾名知情的老商戶，又悄悄與一名在山莊做雜役的少年搭上了話。三日之內，你拼湊出比書信更完整的全貌：竇若泉背後還有一名在朝廷中任職的靠山，若只拿玉璽和書信，此人必定出手相救。

你修書一封，同時寄往府城欽差衙門與京中一名耿直御史。書信中，你列明了竇若泉與其靠山的往來脈絡，並附上從雜役少年處得知的行事規律。

半月後，兩路人馬同時發動，竇若泉與其靠山一併落網，此案成為本年最大的查處要案，朝野震動。

你離開青河鎮時，無人知曉你的名字，卻有人在悄悄打聽那位「曾在鎮上住過幾日的年輕劍客」。`,
    endingTitle: '謀定後動，名揚四海',
    endingSubtitle: '你以耐心換來了比武力更大的勝利。師門的智慧，在你的江湖初行裡，已悄悄生根。',
    choices: [],
  },
  {
    id: 'ending-civic',
    location: 'ENDING',
    title: '依法而行，功德圓滿',
    text: () => `縣衙的主簿起初半信半疑，待你說出暗記與明河山莊的關聯，他的神情變了。他請你等候片刻，退進後堂，出來時已換上公服。

縣令是位剛直的中年人，聽完你的陳述，沉默片刻，提筆寫了一封加急文書，同時派人秘密監視明河山莊。「年輕人，此事若屬實，青河鎮百姓都要謝你。若查無實據，你也可以走得坦蕩。」

五日後，府城的官差趕至，在鐵證面前，竇若泉無從狡辯。

你在案子了結的當日離開了青河鎮，縣令親自在鎮口為你送行，拱手道：「年輕人，這份心意，老夫替青河鎮百姓謝過。」你拱手還禮，轉身上路。`,
    endingTitle: '依法而行，功德圓滿',
    endingSubtitle: '你選擇相信了正式的力量，也讓這份信任有了回報。江湖固然有江湖的規矩，廟堂亦有廟堂的道義。',
    choices: [],
  },
  {
    id: 'ending-romance',
    location: 'ENDING',
    title: '緣定天涯，攜手同行',
    text: (sect) => `你點頭道：「在下${sect}弟子，此去無甚要事，護送姑娘出雁門，順道也是遊歷。」雲雪怔了片刻，眼眶微紅，卻強自鎮定地點頭：「多謝。」

一路向北，你們穿過幾個小鎮，躲過兩撥追兵，也在山道上迷過路，靠雲雪認出的星辰重新辨了方向。她不是你想像中的弱質，幾次危急關頭，她總能想到你沒想到的辦法。

到了雁門關，風已帶了北方的寒意。她的舊友是名女醫，高高興興地把她接進門，回頭看見你，揮手道：「這位俠士，若不趕路，進來喝碗熱湯吧。」

你在雁門住了三日，臨別時，雲雪站在關口，遞給你一支她自己製的小笛：「江湖路遠，帶著它——權當個念想。」

你沒有說再見，因為江湖很小，有緣的人，總會再遇。`,
    endingTitle: '緣定天涯，攜手同行',
    endingSubtitle: '江湖上最難得的，不是武功高強，也不是聲名赫赫，而是在對的時候，遇見了對的人。',
    choices: [],
  },
  {
    id: 'ending-wanderer',
    location: 'ENDING',
    title: '江湖路遠，隨心所欲',
    text: () => `你婉謝了老人的挽留，或是向雲雪道了一聲珍重，背起行囊，走向鎮口的官道。

青河鎮的炊煙漸漸遠去，你沿著河岸一路走，也不辨方向，走到哪裡算哪裡。師父說過：「江湖不是目的地，是你走過的每一步路。」那時候你不懂，現在也還是半懂。但腳下的路是真實的，頭頂的天是真實的，偶爾從林間吹過來的風，帶著某種無名的自在。

也許那枚玉璽自有它的命運，也許雲雪自有她的去路。你只是一個剛剛踏入江湖的年輕人，還有大把的時間，去看更多的山，見更多的人。

你折了一根路邊的野草，叼在嘴角，腳步輕快地走遠了。`,
    endingTitle: '江湖路遠，隨心所欲',
    endingSubtitle: '不是每次出行都需要一個使命。有時候，只是走著，就已經夠了。',
    choices: [],
  },
]

const NODE_MAP = new Map(NODES.map(n => [n.id, n]))

const SECTS = [
  {
    name: '清玄派' as Sect,
    en: 'QINGXUAN SECT',
    desc: '道家劍術，以靜制動，心法以「虛極靜篤」為要。弟子外出，講究觀察入微，以柔克剛，以氣勢懾人而非莽撞衝殺。',
    tag: '劍術 · 氣勢 · 靜觀',
  },
  {
    name: '飛羽門' as Sect,
    en: 'FEIYU GATE',
    desc: '輕功見長，身法迅捷如風，暗器輕巧精準。弟子行走江湖，善於藏行匿跡，於不動聲色中掌握先機。',
    tag: '輕功 · 暗器 · 隱匿',
  },
  {
    name: '赤焰堂' as Sect,
    en: 'CHIYAN HALL',
    desc: '剛猛掌法，正氣凜然，行俠仗義為門規首條。弟子出行，重義輕財，路見不平絕不旁觀，以一腔熱血立足江湖。',
    tag: '掌法 · 義氣 · 剛猛',
  },
]

const TYPEWRITER_SPEED = 28

export default function Jianghu() {
  const navigate = useNavigate()
  const [phase, setPhase] = useState<Phase>('title')
  const [sect, setSect] = useState<Sect | null>(null)
  const [nodeId, setNodeId] = useState('qinghe-gate')
  const [displayedText, setDisplayedText] = useState('')
  const [isTyping, setIsTyping] = useState(false)

  const currentNode = NODE_MAP.get(nodeId)
  const fullText = currentNode && sect ? currentNode.text(sect) : ''
  const isEnding = currentNode?.choices?.length === 0

  const startNode = useCallback((id: string) => {
    setNodeId(id)
    setDisplayedText('')
    setIsTyping(true)
  }, [])

  useEffect(() => {
    if (phase !== 'playing' && phase !== 'ending') return
    if (!isTyping) return
    if (displayedText.length >= fullText.length) {
      setIsTyping(false)
      return
    }
    const timer = setTimeout(() => {
      setDisplayedText(fullText.slice(0, displayedText.length + 1))
    }, TYPEWRITER_SPEED)
    return () => clearTimeout(timer)
  }, [phase, isTyping, displayedText, fullText])

  const handleSkip = () => {
    setDisplayedText(fullText)
    setIsTyping(false)
  }

  const handleChoice = (next: string) => {
    const isEndNode = next.startsWith('ending-')
    if (isEndNode) {
      setPhase('ending')
    }
    startNode(next)
  }

  const handleSectSelect = (s: Sect) => {
    setSect(s)
    setPhase('playing')
    startNode('qinghe-gate')
  }

  const handleRestart = () => {
    setSect(null)
    setNodeId('qinghe-gate')
    setDisplayedText('')
    setIsTyping(false)
    setPhase('title')
  }

  const showChoices = !isTyping && currentNode?.choices && currentNode.choices.length > 0
  const flavorText = currentNode?.flavor && sect ? currentNode.flavor(sect) : null

  return (
    <div className="jianghu-root">
      <button className="jh-back-btn" onClick={() => navigate('/')}>← 首頁</button>

      {/* Title Screen */}
      {phase === 'title' && (
        <div className="jh-title-screen">
          <div className="jh-title-deco">Wuxia Visual Novel</div>
          <div className="jh-title-main">江湖浮沉錄</div>
          <div className="jh-title-sub">一入江湖歲月催</div>
          <div className="jh-title-divider" />
          <p className="jh-title-desc">
            選擇你的門派，踏入江湖。每一個抉擇，都將通往不同的命運。沒有戰鬥，只有選擇——而選擇，比刀劍更鋒利。
          </p>
          <button className="jh-btn-primary" onClick={() => setPhase('sect-select')}>
            踏入江湖
          </button>
          <div className="jh-title-version">v1.0 · 江湖浮沉錄</div>
        </div>
      )}

      {/* Sect Selection */}
      {phase === 'sect-select' && (
        <div className="jh-sect-screen">
          <div className="jh-sect-title">Chapter Zero</div>
          <div className="jh-sect-heading">選擇你的門派</div>
          <p className="jh-sect-desc">你是哪個門派外出遊歷的弟子？門派不同，江湖的感受也各異。</p>
          <div className="jh-sect-grid">
            {SECTS.map(s => (
              <button key={s.name} className="jh-sect-card" onClick={() => handleSectSelect(s.name)}>
                <div className="jh-sect-card-en">{s.en}</div>
                <div className="jh-sect-card-name">{s.name}</div>
                <p className="jh-sect-card-desc">{s.desc}</p>
                <span className="jh-sect-card-tag">{s.tag}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Playing / Story Scene */}
      {phase === 'playing' && currentNode && sect && (
        <div className="jh-scene">
          <div className="jh-scene-container">
            <div className="jh-scene-location">{currentNode.location} · {sect}</div>
            <div className="jh-scene-title">{currentNode.title}</div>

            <div className="jh-text-box">
              {displayedText}
              {isTyping && <span className="jh-cursor" />}
            </div>

            {isTyping && (
              <button className="jh-skip-btn" onClick={handleSkip}>略過 ▸</button>
            )}

            {flavorText && !isTyping && (
              <div className="jh-flavor-box">{flavorText}</div>
            )}

            {showChoices && (
              <>
                <div className="jh-choices-label">— 你的選擇 —</div>
                <div className="jh-choices">
                  {currentNode.choices!.map((c, i) => (
                    <button key={i} className="jh-choice-btn" onClick={() => handleChoice(c.next)}>
                      <span className="jh-choice-arrow">›</span>
                      <span className="jh-choice-label">{c.label}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Ending Screen */}
      {phase === 'ending' && currentNode && sect && (
        <div className="jh-ending">
          <div className="jh-ending-eyebrow">結局 · {sect}</div>
          <div className="jh-ending-title">{currentNode.endingTitle}</div>
          <div className="jh-ending-subtitle">{currentNode.endingSubtitle}</div>

          <div className="jh-ending-text">
            {displayedText}
            {isTyping && <span className="jh-cursor" />}
          </div>

          {isTyping && (
            <button className="jh-skip-btn" onClick={handleSkip} style={{ marginBottom: 24 }}>略過 ▸</button>
          )}

          {!isTyping && (
            <div className="jh-ending-actions">
              <button className="jh-btn-primary" onClick={handleRestart}>重新開始</button>
              <button className="jh-btn-secondary" onClick={() => navigate('/')}>返回首頁</button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
