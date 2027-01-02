# Long Game data

> Single source of truth for `/long-game/` and `/zh/long-game/`.
> Edit cells → commit + push → pages auto-update on next load.
> Empty cells: leave blank (do not write `0` or `-`).
> Bilingual columns (`*_en`, `*_zh`): each page picks its own language.

## Quest Objective

> The fixed lines of the main quest card: `past` and the current `status`. The quests are in the next table. Edit the value cells; each page (EN/zh) picks its language. The labels are fixed in the HTML.
> A `/` in a value marks where the line may break on a phone. The page does not show the `/`.

| key       | value                                           |
| --------- | ----------------------------------------------- |
| past_en   | Afflicted: Poisoned by tech isolation.          |
| past_zh   | 狀態異常：被科技孤立所毒。                      |
| status_en | Irrationally optimistic                         |
| status_zh | 非理性樂觀者                                    |

## Quests

> Each row is one quest on the main quest card: a title with an i icon. A click on it shows `detail` and `action`.
> `when`: `now` shows all the time (keep it to two). `future` shows after the button is opened. Add, delete or reorder rows freely. On wide screens the first half of the rows goes in the left column and the rest in the right.
> `detail` can hold links, `[text](url)`. `<br>` starts a new line. A line that starts with `- ` is a journal bullet: `- 2027.1.3 text` or `- 2027.3.8–4.30 text`. Put ` / ` (with spaces) between places, so a name does not break in two.
> The list of places in `souls` also stands in `/about/` and `/zh/about/` as plain HTML. Change those pages too.
> `action` is the first step: plain text or one link. Leave `detail` or `action` blank to hide it; with both blank, the i icon is hidden too.

| key | when | title_zh | detail_zh | action_zh | title_en | detail_en | action_en |
| --- | --- | --- | --- | --- | --- | --- | --- |
| souls | now | 找奇特有故事的靈魂 | 每個人都有自己的故事，而[我想聽你的火眼金睛](mailto:hello@jasonjlai.net)。<br>2027 年你可以在這些地方遇到我：<br>台北 & [TCE](https://tce-club.org/) / [部落格俱樂部同樂會](https://blogblog.club/party) / [ETHTaipei](https://ethtaipei.org/) & [TEM](https://ethtaipeixtem.substack.com/) / [Web3 for All](https://web3forall.cc/) / Acquired / Lenny's Newsletter / 讀家攻略 / 曼報社群 / [MindLegalTalk](https://www.youtube.com/@MindLegalTalk) |  | Looking for wonderfully odd people with stories | Everyone sees something others miss, and [I want to hear it from you](mailto:hello@jasonjlai.net).<br>Where you can run into me in 2027:<br>Taipei & [TCE](https://tce-club.org/) / [BlogBlog Party](https://blogblog.club/party) / [ETHTaipei](https://ethtaipei.org/) & [TEM](https://ethtaipeixtem.substack.com/) / [Web3 for All](https://web3forall.cc/en/) / Acquired / Lenny's Newsletter / Waki's community (讀家攻略) / Manny's Newsletter / [MindLegalTalk](https://www.youtube.com/@MindLegalTalk) |  |
| safety | now | 投入 AI 安全研究 | 爭取藍點的 Fellowship。<br>- 2026.12.30 課程（進行中）<br>- 2027.1.3 AGI Strategy（報名截止）<br>- 2027.1.24 Deep Field Fellowship（申請截止）<br>- 2027.3.8–4.30 Fellowship（舊金山） |  | Dive into AI safety research | Working toward a BlueDot fellowship.<br>- 2026.12.30 Course (in progress)<br>- 2027.1.3 AGI Strategy (registration deadline)<br>- 2027.1.24 Deep Field Fellowship (application deadline)<br>- 2027.3.8–4.30 Fellowship (San Francisco) |  |
| book | future | 寫書 | 自傳、專業書籍、通才通識，也想彙整寫給自己和親友的書信。 |  | Write books | An autobiography, professional books, and books for generalists. I'd also like to collect my letters to myself, family, and friends. |  |
| beauty | future | 解除美貌的魅惑 | 享受美的人事物，而不被左右。除了暴露療法，還有別的解法嗎？ |  | Break the charm of beauty | Enjoy the siren song of beauty without being steered by it. Any cure besides exposure therapy? |  |
| places | future | 2027 年想去的地方 | 舊金山 / 紐約 / 日本（福岡 / 大阪 / 東京） / 埃及（看日全食） / 西雅圖（看鮭魚洄游） / 新加坡 / 里斯本（Devcon 9） |  | Places I want to go in 2027 | San Francisco / New York / Japan (Fukuoka / Osaka / Tokyo) / Egypt (total solar eclipse) / Seattle (salmon run) / Singapore / Lisbon (Devcon 9) |  |
| hub | future | 打造半開放的多功能場域 | 容納 20 人的小空間。有很多我喜歡的書，可以閱讀寫作、彈琴演奏。一角放啞鈴、史密斯機和拳擊兼引體向上機，另一角有我喜歡的酒和咖啡。開放給朋友，以及朋友的朋友，也可以當 PIF12 的基地。我也想在這裡當佈道者、教育者。 | [佩福 12 年](/zh/PIF12/) | Build a semi-open hub | A small space for 20 people. Books I love, and room to read, write, and play the piano. Dumbbells, a Smith machine, and a boxing and pull-up rig in one corner; drinks and coffee I like in another. Open to friends and friends of friends. It could also be a home base for PIF12, for evangelists and educators. | [PIF12](/PIF12/) |
| boat | future | 開船在東亞旅行 |  | 換一等遊艇執照，練習開放海域駕駛 | Travel East Asia by boat |  | Upgrade to a first-class yacht license and practice in open water |

## Wayfarer axes

> Archived 2026-12-30: the page no longer reads this section. The Three Roles cards are frozen at the 2026-07-14 values.

> `lv` auto-derived from `value` via per-axis ceiling thresholds (see ladder block in `/long-game/`). You only edit `value`.

| axis   | value | unit | formula                                |
| ------ | ----- | ---- | -------------------------------------- |
| cardio | 110   | pts  | running + swim×10 km / year + biking/4 |
| mind   | 36    | pts  | meditation days / year                 |
| force  | 20    | pts  | approx. strength sessions / year       |
| rest   | 19    | pts  | good nights past 30d + max streak÷2    |
note: 
1. Current update: July 14
	1. cardio: 2.84+ 1.41+2.36+1.2+4.7+1.32+3.92+ (1+0.7+0.45) x 10 + (2.28 + 1.02 + 1.07 + 5.73)/4 = 41.775
	2. Rest: 16+6/2 
2. last manually check-in: May 11 = 68
## Storyteller inputs

> Archived 2026-12-30: the page no longer reads this section. The Three Roles cards are frozen at the 2026-07-14 values.

| key               | value |
|-------------------|-------|
| speakings         | 7     |
| diaryLivestream   | 124   |
| specialLivestream | 1     |
note: speakings include TEM, BLF Academy, TCE (negotiation, storytelling, lawyering, AI network), Waki (Sidechat + onsite chat = 1)
## Side Quests

> Six cards. Edit the text cells here; the icons, links and order are set in both HTML pages. An empty `note` shows nothing. `muscle`, `agent` and `music` have no link and no `action`. A `/` marks where a line may break, as in "Quest Objective".

| key | title_zh | note_zh | action_zh | title_en | note_en | action_en |
| --- | --- | --- | --- | --- | --- | --- |
| japanese | 聊日語 |  | 一起練 | Chat in Japanese |  | Practice together |
| stage | 聽我說 |  | 看合作方式 | Hear me out |  | See how it works |
| travel | 聊聊你/喜歡的城市 |  | 推薦一座城市 | Tell me about a city you love |  | Recommend a city |
| muscle | 一起拉引體向上 | 目標 60 下。 |  | Let's do pull-ups | Goal: 60 in one session. |  |
| agent | 設計開放權重的 /AI agent |  |  | Designing open-weight AI agents |  |  |
| music | 弦內之音 |  |  | Within the Strings |  |  |

## PIF12 header

| key     | value                                                                                                         |
| ------- | ------------------------------------------------------------------------------------------------------------- |
| hero_en | 12 years of commitment to a tribe of curious, grateful minds — live on Ethereum mainnet since June 21st, share your story! |
| hero_zh | 12 年的承諾，建立一個好奇博學者、樂於助人者的部落——6/21 起在以太坊主網上線，歡迎分享你的故事                                                           |

## PIF12 milestones

> `state` (`done`, `doing`, or empty) sets the colour of each dot and of the line after it.

| key         | state | label_en        | label_zh | sub_en                 | sub_zh       | tooltip_en                                            | tooltip_zh               |
| ----------- | ----- | --------------- | -------- | ---------------------- | ------------ | ----------------------------------------------------- | ------------------------ |
| sketch      | done  | Sketch          | 構想       |                        |              | High-level design + landing page (EN/zh) shipped      | 設計概念與雙語 landing page 已上線 |
| onchain     | done  | Onchain         | 上鏈       | testnet → mainnet 6/21 | 測試 → 主網 6/21 | mainnet on 6/21                                       | 智能合約 6/21 上主網            |
| find-twelve | done  | Find Twelve     | 找到核心成員   | Done                   | 完成           | Find the first 12+ core members willing to hold SBTs  | 找到願意持有 SBT 的前 12+ 位核心成員  |
| year-end    | done  | Year-End Gather | 年終聚會     | Dec 12, 2026           | 2026/12/12   | Year-end IRL gathering, held Dec 12, 2026             | 年終實體聚會，2026/12/12 舉行     |
| y2-sbt      | doing | Y2 SBT          | 第二年 SBT  | 2027                   | 2027         | Design and ship the Year-2 SBT (2027 cycle)           | 設計並推出 Y2 SBT（2027 週期）    |

## Meta

> Archived 2026-12-30: the page no longer reads this section. The Three Roles cards are frozen at the 2026-07-14 values.

> `lastUpdate`: bump to today's date (YYYY-MM-DD) whenever you hand-edit numbers here (Wayfarer axes, Storyteller inputs, YouTube). The Three Roles "Last update" label shows the most recent of this date, the newest builder seed, and the newest published essay — so auto-driven changes surface even without a manual bump.
>
> `aiEssays`: how many *published* essays are AI-written (tagged `AI-generated`, counted as bilingual pairs). Subtracted from the Storyteller essay count so AI drafts don't inflate the score. Bump +1 each time you publish another AI-written essay pair.

| key        | value      |
| ---------- | ---------- |
| lastUpdate | 2026-07-14 |
| aiEssays   | 1          |
