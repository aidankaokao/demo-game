# CLAUDE.md

此檔案提供 Claude Code 在此專案中操作時的參考指引。

## 重要前提

**所有工具、套件、模型的選擇，必須以開源免費為原則。** 避免引入需要付費授權、或商業使用有爭議的工具（包含 npm 套件、二進位工具、AI 模型等）。優先選擇 Apache 2.0、MIT、GPL 等明確開源授權的方案。

## 專案結構

```
game/
├── CLAUDE.md
├── demo/                  ← 主要開發資料夾（獨立 Vite 專案）
│   ├── package.json
│   ├── vite.config.ts
│   ├── index.html
│   ├── reference/         ← 風格參考檔案（唯讀，勿修改）
│   │   ├── Home.tsx
│   │   └── Home.css
│   └── src/
│       ├── main.tsx
│       ├── App.tsx           ← 路由主控（BrowserRouter）
│       ├── index.css         ← 全域 reset
│       ├── QingfengRPG.tsx   ← 青峰遺蹤：遊戲狀態機主控（useReducer）
│       ├── QingfengRPG.css   ← 青峰遺蹤：遊戲頁面全域樣式
│       ├── Jianghu.tsx       ← 江湖浮沉錄：純選擇式文字冒險（自包含）
│       ├── Jianghu.css       ← 江湖浮沉錄：頁面樣式
│       ├── Trivia.tsx        ← 博學問答：知識問答遊戲（自包含，含題庫）
│       ├── Trivia.css        ← 博學問答：頁面樣式
│       ├── MingScholar.tsx   ← 青雲路：明朝科舉模擬（自包含，回合制）
│       ├── MingScholar.css   ← 青雲路：頁面樣式（ms-* 前綴）
│       ├── types/
│       │   └── game.ts       ← 所有 TypeScript 型別定義（青峰遺蹤用）
│       ├── data/
│       │   ├── story.ts      ← 開場劇情文本（打字機用，4 段）
│       │   ├── scenes.ts     ← 場景定義（描述、選項、旗標條件）
│       │   ├── enemies.ts    ← 敵人定義
│       │   ├── items.ts      ← 道具定義
│       │   └── skills.ts     ← 技能定義
│       ├── engine/
│       │   └── combat.ts     ← 戰鬥計算純函式
│       └── components/
│           ├── Home.tsx      ← 導覽首頁
│           ├── Home.css      ← 導覽首頁樣式
│           ├── TitleScreen.tsx
│           ├── StoryIntro.tsx
│           ├── SceneView.tsx
│           ├── CombatUI.tsx
│           ├── StatusBar.tsx
│           └── GameOver.tsx
```

## 常用指令

```bash
cd demo
npm run dev        # 啟動開發伺服器（Vite HMR，localhost:5173）
npm run build      # tsc 型別檢查 + Vite 生產環境建置
npm run preview    # 本地預覽生產環境建置結果
npx tsc --noEmit   # 僅執行型別檢查，不產生輸出
```

## 架構說明

**路由** — `App.tsx` 使用 `react-router-dom` v6 的 `BrowserRouter`，定義五條路由：

| 路徑 | 元件 | 說明 |
|------|------|------|
| `/` | `Home` | 卡片式導覽首頁 |
| `/game` | `QingfengRPG` | 青峰遺蹤：武俠文字 RPG（含戰鬥） |
| `/jianghu` | `Jianghu` | 江湖浮沉錄：純選擇式文字冒險 |
| `/trivia` | `Trivia` | 博學問答：知識問答遊戲 |
| `/mingscholar` | `MingScholar` | 青雲路：明朝科舉模擬回合制遊戲 |

**導覽首頁（`components/Home.tsx`）** — 卡片格線（`auto-fit minmax(230px,270px)`），`NAV_ITEMS` 陣列驅動。目前有四張卡片（青峰遺蹤、江湖浮沉錄、博學問答、青雲路）。右上角 light/dark 切換按鈕，預設 dark mode（`isDark = true`）。風格完全對應 `reference/Home.tsx` + `reference/Home.css`，但移除所有 auth/登入功能。**新增遊戲頁面**時，在 `NAV_ITEMS` 加入項目（`page` 屬性填路由路徑），並在 `App.tsx` 新增對應 `<Route>`。

**遊戲狀態機（`QingfengRPG.tsx`）** — 使用 `useReducer`，phase 為字串聯合型別，狀態流轉如下：

```
title → naming → intro → scene ↔ combat → ending
                                        ↘ gameover
```

| Phase | 顯示元件 |
|-------|---------|
| `title` | `TitleScreen`（含返回首頁按鈕） |
| `naming` | inline 命名表單 |
| `intro` | `StoryIntro`（打字機動畫） |
| `scene` | `StatusBar` + `SceneView` |
| `combat` | `StatusBar` + `CombatUI` |
| `ending` | `StatusBar` + `GameOver`（`isEnding=true`） |
| `gameover` | `GameOver`（`isEnding=false`） |

**場景系統（`data/scenes.ts`）** — 每個場景含 `description`、`choices[]`。選項支援 `requireFlag` / `requireNoFlag` 條件，依玩家 `flags` 動態顯示。`SceneAction` 聯合型別涵蓋：`go-to`、`combat`、`random-combat`（機率觸發）、`set-flag`、`gain-item`、`gain-gold`。`SCENE_FLAVOR` 物件提供旗標觸發後的額外敘述文字。

**戰鬥系統（`engine/combat.ts`）** — 純函式，不持有 state。核心函式：

| 函式 | 說明 |
|------|------|
| `createCombatState` | 建立初始戰鬥狀態 |
| `processPlayerAction` | 處理玩家行動（攻擊/防禦/治療），回傳新的 combat + player state |
| `processEnemyAction` | 處理敵人回合，含 Boss 毒霧特效 |
| `resolveVictoryRewards` | 計算勝利獎勵（金幣 + 隨機道具掉落） |

**各頁說明**

| 檔案 | 功能 |
|------|------|
| `components/Home.tsx` | 導覽首頁。卡片格線 + light/dark 切換，無 auth。`NAV_ITEMS` 陣列驅動，`page` 屬性對應路由路徑。CSS 前綴 `.home-root`，`.light` 覆寫亮色。 |
| `QingfengRPG.tsx` | 青峰遺蹤：遊戲狀態機。`useReducer` + `gameReducer`，管理所有遊戲邏輯、場景跳轉、戰鬥觸發。`handleSceneChoice` 解析 `SceneAction` 並 dispatch 對應 action。 |
| `Jianghu.tsx` | 江湖浮沉錄：純選擇式文字冒險，自包含（故事資料直接嵌入）。`useState` 管理 phase / sect / nodeId / displayedText。打字機效果（28ms/字），「略過」跳至全文。節點地圖（`NODE_MAP`）驅動，選項 `choices[]` 為空陣列時代表結局節點。 |
| `Trivia.tsx` | 博學問答：知識問答遊戲，自包含（40 題題庫直接嵌入）。`useState` 管理 phase / mode / theme / questions / index / locked 等。限時模式用 `useRef` 持有 interval ID，答題鎖定後 1.5s 自動推進。結果畫面：分數滾動（setInterval + functional update）、正確率 bar（setTimeout + CSS transition）、彩帶（純 CSS + useMemo 固定 30 個 confetti item）。 |
| `MingScholar.tsx` | 青雲路：明朝科舉模擬，自包含（所有資料直接嵌入）。回合制（每旬10天，每月3旬），`useState` 管理 GameState。4種出身、5大屬性（學識/體力/銀兩/聲望/心神）、11種行動、20個月末隨機事件。科舉流程：童試→鄉試→會試→殿試（每年一輪）。通過殿試進入結局。CSS 前綴 `ms-*`，根元素 `.mingscholar-root`。 |
| `components/TitleScreen.tsx` | 青峰遺蹤標題畫面。左上角「← 首頁」按鈕（`useNavigate` 返回 `/`）。 |
| `components/StoryIntro.tsx` | 打字機開場敘事。逐字顯示 `storySegments[segIdx]`，點「繼續」推進，最後一段完成後呼叫 `onFinish`。支援「略過」（直接顯示全文）。 |
| `components/SceneView.tsx` | 場景敘述 + 選項列表。依玩家 `flags` 過濾可見選項（`requireFlag` / `requireNoFlag`）。顯示 `flavourText`（旗標觸發後的一次性描述文字）。 |
| `components/CombatUI.tsx` | 戰鬥介面。HP/MP 進度條、戰鬥日誌、技能按鈕格線。敵方回合自動延遲 800ms 觸發 `onEnemyAction`。勝利/失敗時顯示結算卡片。 |
| `components/StatusBar.tsx` | 固定於頂部的角色狀態列（氣血、內力、金幣、背包道具）。 |
| `components/GameOver.tsx` | 死亡/通關畫面。`isEnding=true` 時顯示結局文本（from `data/story.ts`）；`false` 時顯示死亡畫面。均有「重新開始」按鈕。 |

**遊戲內容**

| 場景 ID | 名稱 | 特色 |
|---------|------|------|
| `stone-room` | 青峰山石室（起點） | 拾起斷劍、搜查石室（旗標觸發道具） |
| `mountain-path` | 青峰山林 | 70% 機率隨機遭遇山間強盜 |
| `qingxi-town` | 青溪鎮 | 補給（付費購買丹藥）、前往客棧 |
| `inn` | 青溪客棧 | 遇謝青鸞（旗標 `met-qingluan`）、休息恢復 |
| `north-road` | 北方山路 | 必戰鬼影門探子，勝利後解鎖前往廢址 |
| `ruins` | 玄虛宮廢址 | Boss 戰鬼影門隊長，勝利進入結局 |

| 敵人 | HP | 攻擊 | 掉落 |
|------|----|------|------|
| 山間強盜 | 60 | 8 | 5~12 金，30% 丹藥 |
| 鬼影門探子 | 100 | 14 | 12~22 金，50% 內力丹，設 `defeated-spy` 旗標 |
| 鬼影門隊長（Boss） | 200 | 20 | 30~50 金，100% 強化符紙，設 `defeated-boss` 旗標；特效：毒霧 |

| 技能 ID | 名稱 | 消耗 | 效果 |
|---------|------|------|------|
| `basic-attack` | 普通攻擊 | 0 MP | `attack × 0.9~1.1` |
| `sword-qi` | 劍氣縱橫 | 10 MP | `attack × 2.0~2.5` |
| `defend` | 防禦蓄力 | 0 MP | 本回合減傷 50%，下回合攻擊蓄力 +20% |
| `use-pill` | 服用丹藥 | 1 顆紅色丹藥 | 恢復 50 HP |

### 江湖浮沉錄（`Jianghu.tsx`）

純文字選擇冒險，無戰鬥系統。故事、節點、選項全部內嵌於 `Jianghu.tsx`。

**門派選擇（影響各節點 flavor 文字）：**

| 門派 | 風格 | 特色 |
|------|------|------|
| 清玄派 | 道家劍術，以靜制動 | 氣勢懾人，靜觀其變 |
| 飛羽門 | 輕功暗器，身法迅捷 | 藏行匿跡，掌握先機 |
| 赤焰堂 | 剛猛掌法，正氣凜然 | 行俠仗義，一腔熱血 |

**故事節點樹（`NODE_MAP`）：**

```
qinghe-gate（青河鎮口）
  ├─ helped-elder（義退地痞）
  │    ├─ elder-tea（劉老說舊事）
  │    │    ├─ conspiracy ──→ ending-hero / ending-wisdom
  │    │    └─ ending-wanderer
  │    └─ market（集市見聞）
  │         ├─ conspiracy ──→ ending-hero / ending-wisdom
  │         └─ ending-civic
  └─ inn-arrival（雁鳴客棧）
       ├─ yun-xue-talk（雲雪的困境）
       │    ├─ ending-romance
       │    └─ ending-wanderer
       └─ yun-xue-observe（刀疤男）
            ├─ yun-xue-talk
            └─ conspiracy ──→ ending-hero / ending-wisdom
```

**五種結局：**

| 結局 ID | 名稱 | 觸發條件 |
|---------|------|---------|
| `ending-hero` | 鋤強扶弱，快意江湖 | 潛入明河山莊取鐵證 |
| `ending-wisdom` | 謀定後動，名揚四海 | 廣收情報再行動 |
| `ending-civic` | 依法而行，功德圓滿 | 向官府舉報 |
| `ending-romance` | 緣定天涯，攜手同行 | 護送雲雪北上雁門 |
| `ending-wanderer` | 江湖路遠，隨心所欲 | 不介入、自在離去 |

### 青雲路（`MingScholar.tsx`）

明朝科舉模擬回合制遊戲，所有資料自包含於 `MingScholar.tsx`。CSS 前綴 `ms-*`，根元素 `.mingscholar-root`。

**Phase 狀態機：**

```
title → bg-select（選出身+輸名字）→ intro（打字機開場）→ main（主循環）
  ├─ exam-invite（考試邀請彈窗）→ exam-result → main
  ├─ event（月末突發事件卡片）→ main
  └─ ending（結局畫面）
```

**4種出身（`Background`）：**

| 出身 | 學識 | 體力 | 銀兩 | 聲望 | 心神 | 特性 |
|------|------|------|------|------|------|------|
| 農家子弟 (farmer) | 18 | 85 | 25 | 20 | 70 | 農耕收入佳；體力上限高 |
| 商賈子弟 (merchant) | 22 | 60 | 90 | 28 | 65 | 銀兩多；考試有偏見(-5%) |
| 書香門第 (scholar) | 40 | 55 | 38 | 48 | 72 | 讀書效率+30%；初始聲望高 |
| 工匠之家 (artisan) | 18 | 72 | 42 | 22 | 65 | 打零工收入+50% |

**11種行動（`ActionId`）：** `study-self` / `study-sishu` / `study-guanxue` / `study-travel` / `work-farm` / `work-odd` / `work-copy` / `work-trade` / `rest` / `exercise` / `socialize`

**行動數由體力決定：** 80~100→4次，50~79→3次，20~49→2次，1~19→1次，0→強制休養

**科舉流程（每年一輪）：**

| 月份 | 考試 | 資格 | 通過後身份 |
|------|------|------|-----------|
| 3月 | 童試 | 童生 | 秀才（廩生/增生/附生） |
| 8月 | 鄉試 | 秀才 | 舉人（解元） |
| 9月 | 會試 | 舉人 | 貢士（會元） |
| 9月中 | 殿試 | 貢士 | 進士（自動參加） |

**通過率公式：**
- 童試：`(knowledge-20)×1.6`%，上限 90%
- 鄉試：`(knowledge-42)×1.2`%，上限 82%
- 會試：`(knowledge-60)×1.5`%，上限 78%
- 殿試：`(knowledge-76)×2.0`%，上限 95%
- 心神>70：×1.1；心神<30：×0.8；書香門第：×1.05；商賈：×0.95

**月末事件：** 20個（10好10壞），壞事件有解除條件（達到屬性門檻）。生活費15銀/月，廩生廩祿+12銀/月。

**結局系統：**

| 結局 | 觸發條件 | 官銜 |
|------|---------|------|
| 狀元及第 | 殿試一甲第一 | 翰林院修撰（從六品） |
| 榜眼/探花 | 殿試一甲二三 | 翰林院編修（正七品） |
| 進士出身 | 殿試二甲 | 推官/知縣（正七品） |
| 同進士出身 | 殿試三甲 | 知縣（偏遠，正七品） |
| 三元及第 | 解元+會元+狀元 | 翰林院修撰（特殊動畫） |
| 貧困結局 | 銀兩耗盡 | — |

### 博學問答（`Trivia.tsx`）

知識問答遊戲，40 題題庫（每主題 10 題），每局抽 10 題。

**模式：**

| 模式 | 說明 | 加分 |
|------|------|------|
| 限時模式 | 每題 15 秒倒數 | 速度加分最高 +50 |
| 悠閒模式 | 無時間限制 | 無速度加分 |

**主題（`Theme`）：** `history` / `science` / `geography` / `literature` / `mixed`（全隨機抽 10 題）

**計分：** 基礎 100 分 + 速度加分（限時）+ 連答加成（≥3 連答每題 +10）

**Rank（依答對數）：**

| 答對數 | 稱號 | 特效 |
|--------|------|------|
| 0–3 | 初學者 | — |
| 4–5 | 秀才 | — |
| 6–7 | 舉人 | 銀色光暈 |
| 8–9 | 進士 | 金色光暈 |
| 10 | 狀元 | 金色光暈 + 彩帶 |
| 10全對（限時） | 曠世奇才 | 彩虹文字 + 彩帶 |

**結果畫面動畫：** 彩帶（≥8 題正確，30 個純 CSS confetti）、Rank 徽章彈入、⭐ 逐顆彈出、分數滾動計數器、正確率進度條動畫。

## 介面風格基準

**新增頁面或遊戲時請遵循以下規範。**

### 色彩系統

根元素（`.{page}-root`）定義 CSS 變數，深色為預設，`.light` 類別覆寫亮色：

| 變數 | 深色 | 亮色 | 用途 |
|------|------|------|------|
| `--bg` | `#050d1a` | `#eef3fb` | 頁面背景 |
| `--surface` | `rgba(255,255,255,0.13)` | `#ffffff` | 卡片／面板底色 |
| `--border` | `rgba(255,255,255,0.18)` | `#c8d8f0` | 邊框 |
| `--text` | `#e8e4dc` | `#0e1f3d` | 主要文字 |
| `--muted` | `#6b7a90` | `#6e82a4` | 次要文字 |
| `--gold` | `#c8a96e` | `#9a6f30` | 強調色 |
| `--gold-dim` | `#8a7249` | `#b8924a` | 淡化強調色 |

**遊戲頁面**（`QingfengRPG.css` 的 `.game-root`、`Jianghu.css` 的 `.jianghu-root`）使用較深的水墨背景：

```css
background:
  radial-gradient(ellipse 70% 50% at 15% 10%, rgba(40, 60, 120, 0.25) 0%, transparent 60%),
  radial-gradient(ellipse 55% 45% at 85% 88%, rgba(20, 40, 100, 0.2) 0%, transparent 55%),
  linear-gradient(160deg, #0d1520 0%, #0a0e14 50%, #0c1422 100%);
```

**導覽首頁**（`Home.css` 的 `.home-root`）使用標準背景：

```css
/* 深色 */
background:
  radial-gradient(ellipse 70% 50% at 15% 10%, rgba(40,100,200,0.18) 0%, transparent 60%),
  radial-gradient(ellipse 55% 45% at 85% 88%, rgba(20,60,150,0.15) 0%, transparent 55%),
  linear-gradient(160deg, #0b1f40 0%, #050d1c 50%, #091528 100%);

/* 亮色 */
background:
  radial-gradient(ellipse 70% 50% at 15% 10%, rgba(100,160,255,0.18) 0%, transparent 60%),
  radial-gradient(ellipse 55% 45% at 85% 88%, rgba(60,120,220,0.10) 0%, transparent 55%),
  linear-gradient(160deg, #ddeaff 0%, #eef3fb 50%, #d8e8ff 100%);
```

### 字型

| 字型 | 用途 |
|------|------|
| `Noto Sans TC`, `Microsoft JhengHei` | 主要內文、中文 |
| `DM Mono` | 標籤、數字、代碼 |
| `Cormorant Garamond` | 裝飾性大標（遊戲標題） |

透過 Google Fonts 載入，定義於 `index.html`。

### SVG 圖示

所有圖示使用 inline SVG，`viewBox="0 0 24 24"`、`fill="none"`、`stroke="currentColor"`、`strokeWidth="1.8"`、`strokeLinecap="round"`、`strokeLinejoin="round"`。**不引入外部 icon library。**

### 動畫

```css
@keyframes fadeUp {
  from { opacity: 0; transform: translateY(24px); }
  to   { opacity: 1; transform: translateY(0); }
}
animation: fadeUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) both;

/* 通用 transition easing */
transition: ... 0.3s cubic-bezier(0.16, 1, 0.3, 1);
```

## 新增遊戲頁面

1. 建立 `src/YourGame.tsx` 與 `src/YourGame.css`
2. 在 `src/App.tsx` 的 `<Routes>` 新增 `<Route path="/your-game" element={<YourGame />} />`
3. 在 `src/components/Home.tsx` 的 `NAV_ITEMS` 新增卡片（`page: 'your-game'`）

`NAV_ITEMS` 項目格式：

```ts
{
  en: 'English Label',  // card-index 顯示
  name: '中文名稱',
  description: '一行說明文字',
  page: 'route-path',   // 對應 /<route-path>
  // 或 href: 'https://...' 開外部連結
  // 或 disabled: true   顯示 Coming Soon
}
```
