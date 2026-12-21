---
name: lab-interactive-builder
description: 把高中物理/化学/生物实验做成可交互的虚拟演示：先逆向专业模拟软件提炼交互模式，再按“真实场景 + 器材热区 + 术语括号注 + 考点速查 + 自动演示 + 全量分步演示 + 闭环测试”落地。用于新增/改造演示页面、交互实验台、模型或将其打包为开源插件时。
---

# 虚拟实验台构建 Skill（lab-interactive-builder）

## 何时使用

- 要给 `学业工作台` 新增一个可交互实验台（物理/化学/生物）或改造现有实验台的观感、易用性、信息呈现。
- 要把实验台从“数据面板”升级为“有实验台感、可演示、可查考点、可记录”的页面。
- 要把实验室原型打包成可开源插件/技能包。

## 硬约束

1. **离线优先**：单页静态资源，本地 `file://` 可直接打开；不依赖外网 CDN、不自动线上部署。
2. **不碰主线文件**：分线只改 `收件箱\<日期-主题>\` 与 `E:\Projects\rea\`；`应用/`、`content/`、`本地AGENTS/` 由主线接入。
3. **第三方只学不改**：逆向参考源码放 `E:\Projects\rea\references\`，不进产品包、不复制图片/音频/题库；开源库如引入必须保留许可声明。
4. **信息密度**：主屏只留结论与操作；解释放三层——热区悬停（一句）→ 术语括号注（悬停）→ 深读弹层（点击/右键）；考点放抽屉，不堆在页面。
5. **可验证**：改完必须跑 Playwright（Edge 无头）全链路脚本，`errors=[]` 才可交付；同时截图留证。
6. **UI 契约**：统一使用 `lab-shell.css` 设计令牌；内容可视化与界面外壳分层，界面走冷光核 / 苏维埃波双基底，内容走 `lab-sci.js` / `lab-sci.css` 固定科学色板；同心圆角必须按 `内圆角 = 外圆角 − 内层到外层边缘距离（含 padding/border/gap）` 换算，改外圆角时同步换算内圆角，不得目测凑数。

## 五步流程

### 第 1 步：逆向参考（10–20 分钟）

- 选 2–4 个同类专业模拟器/开源库（PhET 单文件 HTML、3Dmol.js、ChemCollective、Kekule.js 等）。
- 用 `Invoke-WebRequest` 下载到 `E:\Projects\rea\references\`；用字符串计数/检索确认关键控件与结构（如 `MeasuringTape`、`pHProbe`、`VSEPR`）。
- 写 `逆向拆解-*.md`：每个来源记录“文件规模 / 结构证据 / 可借鉴交互 / 已落地 / 待落地”。
- 新参考源先登记 `references/open-source-registry.md`：来源、URL、本地证据、许可核验状态、可复用能力、落点与状态；公开仓库 `docs/open-source-registry.md` 同步索引，大快照不进 `dist/`。

### 第 2 步：定义实验（数据先行）

- 实验卡进统一目录（`experiments-data.js` 的 `LAB_CATALOG`，字段：`id,s,book,ch,title,type,equip,materials,steps,see,why,points,traps,visual,dims`）。
- 可交互实验加 `visual:{type:'bench'|'model',key,label}`；页面通过 hash（`#titration`、`#prep`、`#projectile`）直达。
- 一个实验台必须齐：**5 步左右流程条、5–6 项器材栏、3–4 个器材热区、实时数值/图像、结论与易错、CSV/记录本**。

### 第 3 步：场景与交互实现

- 场景层：`lab-scene.css` 给 `.apparatus` 加“墙面 + 木台面 + 玻璃投影”；物理画布加底部台面渐变。
- 结构：在对应实验室 HTML 加 `<section class="view" id="...">` 子页 + 子页按钮 `data-phy/data-chem`，`lab-app.js` 的 subtab 切换显示并调用脚本 `draw()`。
- 脚本：每个实验独立 `*.js`（如 `phy-projectile.js`、`chem-titration.js`、`chem-balance.js`、`model-builder.js`），导出 `window.Xxx.draw/reset/onShow` 供切换钩子调用；不要塞进 `lab-app.js`。
- 细节：`lab-coach.js` 统一提供底部教练栏、器材热区、术语括号注、深读弹层、实验速查抽屉、自动演示、快捷键。
- 先预测：每个交互实验在 `lab-coach.js` 的 `PREDICT` 中配 1 道本质判断题（`q/options/answer/explain`）；选择写入 `localStorage` 的 `labPredict:<实验键>`，便签顶部显示「我的预测」；完成全部标准流程步骤自动揭晓，也可手动揭晓/重新预测；快捷键 `P`。新增实验台必须同步补一条预测，测试要求 4 选项且答案下标正确。
- 倾倒动效：`.apparatus.pouring .pour-stream`，按钮点击时加类 900 ms。
- 工具型实验台（非教材实验，如配平天平、拼分子）：不改 100 条实验卡口径，在页面内新增 subtab/模式切换 + 独立 CSS/JS；在 `实验目录` 顶部加“交互实验台直达”按钮，并在 `plugin.json` 的 `hashRoutes/capabilities` 登记。

### 第 3.5 步：UI 呈现契约

- 布局、按钮、卡片、指标块、输入框、抽屉、弹层优先复用 `lab-shell.css` 令牌：`--r-card/--r-soft/--r-control/--r-chip/--r-canvas`、`--gap`、`--shadow-sm/--shadow`、`--focus`。
- 外层圆角变化时，内层圆角必须同步换算；嵌套面板、按钮、图标与卡片之间保留统一边距，不出现大小相近但半径不一致的圆角。
- 所有可聚焦控件必须有 `:focus-visible` 焦点环；输入框/下拉框统一背景、边框、内边距与聚焦态；快捷键触发前过滤 `INPUT/TEXTAREA/SELECT`。
- 场景层保持“墙面 + 木台面 + 器材投影/玻璃高光”；Canvas 必须 `position:relative;z-index:1`，避免被 `.apparatus::after` 台面遮罩。
- 内容层与界面层正交：概念原理图走浅色科学图版（`LabSci.palette()`），活动模型 / 实验台视窗走固定石墨色视口；内容规则不得读取 `--stage-*` 或随 `data-base` 变色，界面外壳、放大镜与便签仍按双基底皮肤。
- 响应式与降级：窄屏允许流程条、器材栏、卡片换行；保留 `prefers-reduced-motion` 降级；隐藏子页中的热区/术语不取词。

### 第 4 步：信息呈现三层法

| 层 | 载体 | 内容 | 触发 |
| --- | --- | --- | --- |
| L1 速览 | 器材热区 `i` | 一句话结论 + 2–3 个标签 | 悬停 |
| L2 术语 | `.term` 黄虚线 | 定义 + 括号注 | 悬停 / 聚焦 |
| L3 深读 | `#coachModal` | 定义、本质、考点、易错、数据 | 点击 / 右键 |
| 速查 | `#examDrawer` | 考点 / 易错 / 原理 / 流程 / 器材药品 | 底栏或 `E` |

### 第 5 步：验证与打包

- 跑 `node --check` 所有 JS；跑既有回归 + 新功能脚本（如 `test-coach.mjs`）。
- 验证清单：底栏出现、当前实验名正确、热区数量 3–4、术语数 > 0、悬停 tooltip 出现、点击弹层、速查 5 个标签、自动演示达到理论终点（滴定 20.80 mL / 0.1040 mol/L；配制 6/6；CO₂ 5/5；弹簧 4 组；平抛 12 点；斜面 5+ 行；配平天平 2,1,2 且左右 36.0 g；显微镜低倍 0.48 清晰→移像居中→高倍 400× 细调 0.49 完成；电路：串联 0.10 A / 1.00 V / 2.00 V / 30.00 Ω，并联 6.67 Ω / 0.68 A（4.5 V），断路读数为 0 且禁止记录；限量反应：Fe 0.25+CuSO₄ 0.15 → CuSO₄ 限量、Cu 0.15 mol/9.60 g、剩 Fe 0.10 mol，Na₂CO₃+HCl 默认 HCl 限量 CO₂ 3.36 L，H₂+O₂ 默认 O₂ 限量 H₂O 0.20 mol，Al+HCl 默认 Al 限量 H₂ 3.36 L）、无 JS 报错、截图留证。
- 交互小工具验收：卷尺需验证“移动读数 + 点击锁定”，轨迹对照需验证改变参数再次释放后出现上次虚线；拼分子需验证“错误组成不通过 → 匹配组成成功 → 联动三维模型”；配平需验证“未配平提示元素 → 一键配平 → 最简整数比/约分提示”；显微镜需验证“高倍镜粗准焦被阻止、未居中换高倍进入找不到物像并可换回低倍恢复、单行/充满视野换算正确、操作日志与记录本/CSV 可用”。
- 更新 `plugin.json` 版本、`进度锚点.md`、`说明.md`、`开发方案`、`专题技能留存.md`；参考资产同步到 `docs/open-source-registry.md`。
- 开源交付：`实验室开源包/scripts/pack.mjs` 复制运行时到 `dist/`，只做一次 `dist` 页面冒烟测试；不生成 zip 压缩包；再把 `dist/`、`docs/`、`plugin.json`、`README.md` 与本 Skill 同步到开源仓库。
- REA 只承担证据采集、静态分析与逆向参考；它本身不内置聊天模型客户端。模型端点只用于 AgentEnv 截图评审/任务求解，评审模型按 `[model.roles] judge` → `[model] default` → 默认模型选择；本地嵌入模型不能担任评审。接入前必须核验 `LITELLM_BASE_URL/LITELLM_API_KEY` 或 `.agentenv/config.toml`，未接通不得在汇报中声称“可调用本机/其他模型”。

## 现成代码地图

| 文件 | 职责 |
| --- | --- |
| `实验室原型/lab-shell.css` | 基础布局/组件样式 |
| `实验室原型/lab-scene.css` | 实验室场景、热区、术语注、教练栏、速查抽屉、弹层 |
| `实验室原型/lab-app.js` | LabTools / LabNotebook / 物理斜面与弹簧、化学溶液台与 CO₂、模型工具 |
| `实验室原型/lab-coach.js` | 教练栏、热区、术语、速查、自动演示、快捷键、先预测（`PREDICT`）、倾倒动效 |
| `实验室原型/phy-projectile.js` | 平抛运动多维实验台（卷尺 + 上次轨迹对照） |
| `实验室原型/phy-circuit.js` + `phy-circuit.css` | 电路 · 欧姆定律（串联/并联、A/V 表、开关断路、电流光点、数据表/CSV/记录本） |
| `实验室原型/chem-prep.js` | 配制一定物质的量浓度溶液（6 步） |
| `实验室原型/chem-titration.js` | 中和滴定（pH 曲线、终点、误差） |
| `实验室原型/chem-balance.js` + `chem-balance.css` | 配平天平（天平倾斜/原子计数/6 方程式/练习记录） |
| `实验室原型/chem-limit.js` + `chem-limit.css` | 限量反应台（4 组反应、n/系数 判限量、反应前后粒子、质量守恒校验、数据表/CSV/记录本） |
| `实验室原型/model-builder.js` + `model-builder.css` | 拼分子工坊（原子托盘/10 目标/联动三维模型） |
| `实验室原型/lab-scope.js` | 细胞显微视野独立模块：`window.LabScope`（三细胞 × `schema/light/tem` 信息、绘制、命中与缩放平移），零依赖、无注释 |
| `实验室原型/bio-microscope.js` + `bio-microscope.css` + `生物演示.html` | 高倍显微镜实验台（对光/放片/低倍调焦/移像/高倍镜/细调/记录、细胞计数换算） |
| `实验室原型/bio-plasmolysis.js` + `bio-plasmolysis.css` | 质壁分离与复原独立模块：`window.BioPlasmolysis`（多细胞组织场、连续渗透动画、0.3/0.5 g·mL⁻¹ 蔗糖对照、`draw/reset/demo/onShow/state`），零依赖、无注释 |
| `实验室原型/bio-respiration.js` + `bio-respiration.css` | 探究酵母菌细胞呼吸的方式独立模块：`window.BioRespiration`（有氧/无氧双装置、连续浑浊度、酸性重铬酸钾橙色→灰绿色、暂停/日志/CSV、`draw/reset/demo/onShow/state`），零依赖、无注释 |
| `实验室原型/bio-pigments.js` + `bio-pigments.css` | 绿叶中色素的提取和分离独立模块：`window.BioPigments`（试剂选择、研磨/过滤/画线/纸层析连续分离、四条色素带、缺 SiO₂/CaCO₃ 异常对照、`draw/reset/demo/onShow/state`），零依赖、无注释 |
| `实验室原型/bio-tabs.js` | 生物四页签协调模块：`window.BioTabs`（`set/active/ids`、显示与 aria、页头实验卡链接、`hashchange`、派发 `bio-tab-change`），零依赖、无注释 |
| `E:\Projects\rea\test-v240.mjs` | 呼吸/色素两个实验台全链路验证（连续动画、暂停冻结、异常对照、教练、深链、目录、390px） |
| `实验室原型/lab-sci.js` + `lab-sci.css` | 独立科学内容层：`window.LabSci` 2.0.0（paper / okabeIto / cpk / physics / chem / bio / palette / atom / viewport / units / unit / scaleBar），`--sci-*` 令牌、固定石墨视窗网格、图例与图注规则；零注释 |
| `实验室原型/分步演示.html` + `demo-stage.js` + `demo-player.js` + `demo-player.css` | 全量分步演示：100 实验映射 55 个参数化 Canvas 场景，55 条场景细节（动态焦点 / 读数 / 提醒），176px 放大镜与操作便签（冷光核 / 苏维埃波双皮肤），播放器连续动画、步骤同步、记录本、深链与双基底；`window.DemoStage` / `window.DemoPlayer`，零注释 |
| `E:\Projects\rea\test-v250.mjs` | 分步演示与全量改名回归（100 场景绘制、100 实验相位动态、连续帧变化、深链、筛选、390px、零注释） |
| `E:\Projects\rea\test-v270.mjs` | 科学内容层回归（色板与对比度、七页接入、六类场景双基底像素一致、内容视窗跨基底一致、390px、零注释） |
| `E:\Projects\rea\test-v280.mjs` | 专业规范层回归（LabSci 2.0 / 单位规范 / 视窗网格与图例 / 三处图表与图注 / 面板令牌对比度 / 390px / 零注释） |
| `实验室原型/experiments-data.js` | 100 个全高中实验卡数据（`window.LAB_CATALOG`） |
| `实验室原型/实验目录.html` + `catalog.js` | 目录、筛选、实验卡抽屉、器材药品库 |
| `E:\Projects\rea\build-catalog.mjs` | 教材实验 + 旧 43 卡 → 生成 `experiments-data.js` |
| `E:\Projects\rea\test-coach.mjs` | 教练层全链路验证 |
| `E:\Projects\rea\test-round2.mjs` | 配平天平 / 平抛卷尺与轨迹 / 拼分子全链路验证 |
| `E:\Projects\rea\test-bio.mjs` | 生物显微镜全链路验证（正确路径、错误路径、换算、目录、记录本） |
| `E:\Projects\rea\test-circuit.mjs` | 电路欧姆定律全链路验证（串/并联读数、断路拦截、记录本、自动演示、速查） |
| `E:\Projects\rea\test-limit.mjs` | 限量反应台全链路验证（4 组反应、恰好/过量预设、粒子前后、CSV/记录本、自动演示） |
| `E:\Projects\rea\test-highschool.mjs` | 目录、模型、hash 回归验证 |
| `E:\Projects\rea\references\open-source-registry.md` | 开源项目/专业软件/许可边界/候选落点注册表 |
| `E:\Projects\rea\REA模型链路核验.md` | REA 安装状态、本机模型扫描、AgentEnv 模型端点与未接通项 |

## 常见坑

- `pathToFileURL` 会把 `#hash` 转义成 `%23`：先拼 `pathToFileURL(file).href + '#' + hash`。
- **`.apparatus` 旧伪元素（v2.8.0 起已隔离）**：`lab-sci.css` 用 `html[data-base]` 级规则隐藏 `.apparatus::before/::after`（旧墙面网格与木台面渐变），固定石墨视窗不再透出旧墙纸；新增自绘 Canvas 仍建议 `position:relative;z-index:1` 以防其他层叠覆盖 Canvas。
- **Canvas 变量命名不要用 `T`**：脚本顶部通常有 `var T=window.LabTools`，若绘图函数再用 `T` 作局部坐标会触发 `T.fitCanvas is not a function`；用 `topY/botY` 命名。
- **粒子/单位换算**：化学计量类粒子示意按固定步长（如 `1 粒 = 0.05 mol`）取整，投料范围要能被步长整除，避免半粒；限量判断用 `n/系数` 最小比值，显示结果前必须让用户先点“开始反应/检查”，避免直接泄露答案。
- `lab-coach.js` 依赖 `experiments-data.js`：物理/化学页面必须在 `lab-coach.js` 之前引入 `experiments-data.js`。
- `.apparatus` 的 `innerHTML` 会被渲染函数整体替换：热区层用 `MutationObserver` 重新注入，不要只插一次。
- 隐藏子页里的 `.term` 不可见：Playwright 取词应限定在当前激活面板内（如 `#chem-titration .term`）。
- 菜单/抽屉打开时 `Esc` 要能关闭；输入框聚焦时不要触发快捷键（`INPUT/TEXTAREA/SELECT` 过滤）。
- **价键与结构单一源**：拼分子价键表 `VALENCE` 只写一处（H 1 · C 4 · N 3 · O 2 · B 3 · F/Cl 1 · S 4）；拒绝提示必须给“哪个原子 / 为什么 / 怎么改”；NaCl 走离子键 1:1 分支，不套共价价键数。
- **结构直达不猜测**：模型结构查询只匹配本地 `MODEL_ALIASES` 别名表，命中显示来源与结构编码，未命中明确“未收录，不猜测”，不伪装成解析器；分组筛选下切换模型需同步重置分组并渲染 chips。

- **全局命令面板（Ctrl+K）**：由 `lab-app.js` 的 `LabPalette` 统一注入，所有页面共用顶栏按钮与覆盖层；快捷键用捕获阶段监听 `Ctrl/⌘+K`，输入框中仍可打开；`↑↓` 选择、`Enter` 执行、`Esc` 关闭并恢复 `prevFocus`，`Tab` 不逃出对话框；数据在每次打开时延迟构建（兼容 `experiments-data.js` / `periodic-data.js` / `reaction-data.js` 在 `lab-app.js` 之后加载）；模型跳转走 `ModelSelect`（跨分组），实验卡跳转走 `实验目录.html#exp-<id>`，`catalog.js` 用 `openFromHash()` 打开并在 `closeDetail()` 清理 hash；空查询展示最近访问（localStorage，最多 5 项）；搜索排序对 key / 元素符号 / 别名精确命中加权。

- **模型多表征（v1.5.0）**：`lab-app.js` 的 `REP_INFO` 作为四种三维表示法的单源口径（`ball` 球棍 / `space` 比例 / `stick` 棍状 / `overlay` 叠层）；`overlay` 先按 z 序画半透明范德华球再画球棍；`stick` 用两端元素渐变粗棍、双/三键画 2/3 根平行棍并保留小端点元素符号；元素标签墨色按亮度自适应。切换控件 `#modelRepSwitch` 使用 `aria-pressed` 与 `#repExplainCard` 讲堂同步（标题含英文术语、“看什么 / 局限 / 易错”、四行对照表、二维表示提示）；`setModel` 保留 `model.mode`，生物/电场 `custom` 模型隐藏切换与讲堂；键盘 `1–4` 切换。讲解口径不得把球棍半径说成真实原子半径、不得把比例球说成电子云边界。

- **二维电子式 / 结构式（v1.6.0）**：`mode='lewis'` 走 `drawLewis()` 独立 2D 分支，不套 3D 投影；`LEWIS` 数据为本地人工核对单源（`atoms[{e,x,y}]` / `bonds[[i,j,order]]` / `lone[{a,ang}]` / `ionic`），禁止自动推断 Lewis 结果直接上屏；`#modelRepSwitch` 共 5 按钮，`#lewisStyleSwitch` 仅非离子二维可显示；二维模式禁用键角/孤对/电荷偏移/自动旋转并隐藏 `#modelLegend`，提示切回 3D 看构型；讲堂口径不得把结构式与电子式混写、不得把 2D 布局角度当真实键角；新增表示法/对象须同步 `REP_INFO`、`#repCompare` 与 `test-usability-v16x.mjs`。

- **晶体解析（v1.7.0）**：NaCl 的晶胞框、八面体配位与点击均摊法全部依赖 `models.nacl` 的显式 `site`（corner/edge/face/body）、`step` 与 `octaCenter/octaNeighbors`，不得用“界面看起来像”代替坐标核对；均摊法算式必须与模型排布一致（顶点+面心=4，棱心+体心=4）；八面体中心选体心离子（6 个邻居都在本晶胞内），避免顶点/棱心邻居被截断；点击命中只在 `pointerup` 且位移 <6px 时触发，不与拖拽/捏合冲突；点击选中与八面体焦点两套高亮可叠加（金色环 + 青/紫环），非参与者淡化但选中项保持不透明；2D 电子式模式隐藏晶体工具条；术语与算式必须同步 `#crystalCard` 与 `test-usability-v17x.mjs`。

- **晶体解析（v1.8.0）**：NaCl 与金刚石共用 `#crystalBar` / `#crystalCard` / `CRYSTAL_INFO` / `crystalKind()`，按钮文案、四格读数、均摊算式、默认提示必须由当前 `model.key` 动态生成；金刚石常规晶胞固定 18 个位点（顶点 8 + 面心 6 + 内部 4，净含 8 个 C），C—C 键由 `|dist - √3/4·a| < 0.02` 生成（16 条），四面体中心取内部 C（4 个近邻 = 1 顶点 + 3 面心）；晶胞多面体渲染统一为 `polyNeighbors/polyCenter/polyFaces/polyEdges`（NaCl 6 顶点 8 面 12 棱，金刚石 4 顶点 4 面 6 棱）；点击命中用 `dd / s.r` 归一化最近者，避免密集晶格中被前方大半径原子抢点；金刚石保留 `modelPolarInfo`（C—C 非极性键说明）但禁用 `#modelAngle` / `#modelPolar`；信息栏用“化学式 / 式量”“晶胞模型 · 无 SMILES”；新增用例同步 `test-usability-v180.mjs`（含点击内部/顶点/面心 C 与 390px 读数）。

- **双基底与连续动画（v1.9.0）**：全站风格只走 `html[data-base="coldlight"|"soviet"]` 两套令牌（`lab-bases.css`），页面 `<head>` 首屏脚本从 `localStorage[wb-lab-base-v1]` 同步 `data-base` 防闪烁，顶栏 `#labBaseBtn` 切换并派发 `lab-base-change`；soviet 主题不得使用未定义令牌（按钮必须显式 `background:var(--panel);color:var(--text)`），画布保持深色实验场保证科学绘图可读。反应组合动画按 `rxState.t∈[0,1]` 连续驱动：`rxNodePos` 平滑插值 + 爆发位移，旧键/新键与电荷标签用互补或错峰过渡并避免同键重复绘制（keepBonds 颜色插值），电子转移弧线按进程移动；`#rxProgress` 0–100、`#rxSpeed` 0.5–2×、`#rxDemo` 播完即停；旧 `#rxStep` 0–3 关键节点保留兼容。生物自定义模型用 `model.t` + `bioLoop` rAF 驱动，离开视图自动停；新增 `cell` 模型须符合 `models` 字段约定（custom/group/en/kind/geometry/polarity/bondType/note/watch/legend/terms），模型总数与 `test-model-v08(.js|dist)` 的 21/7 断言同步。

- **实验信息模块化（v1.10.0）**：8 个信息块的数据与渲染集中在 `lab-info.js`（`BLOCKS` + `INFO` + `LabInfo.get/renderBlock/blockText/mount/open`），禁止把正文重新堆回 `lab-coach.js` 或 `lab-app.js`；`lab-coach.js` 的抽屉标签由 `LabInfo.blocks` 动态生成并追加 `steps`，`examTab` 默认 `points`、`S` 仍开 `steps`；`examData()` 只合并目录/CUSTOM 元数据与 `LabInfo.get(key)`，`CUSTOM` 不保留重复正文；新增组合深链统一用 `#<lab>@info-<block>`（由 `lab-app.js` 的 hash 激活函数与 `lab-coach.js` 的 `openInfoFromHash` 共同解析），单开模块用 `#info-<block>`；`catalog.js` 的交互实验卡模块直达链接由 `visualHref` 衍生成 `页面#实验键@info-模块`，新增实验必须同步 `INFO`、`LABS`、目录 `VIS` 与 `test-v1100.mjs`；每块卡片必须非空并可单独挂载/复制，不写裸色值，390px 无横向溢出。

- **V2 内核与视觉层（v2.0.0）**：全部 6 页按 `lab-manifest.js → lab-v2.js → 业务脚本 → lab-app.js` 顺序加载；版本与计数只读 `window.LAB_MANIFEST`，禁止在 HTML/JS 里另写一套数字；`lab-v2.css` 零裸 hex、圆角按同心公式；模块通过 `LabV2.registerModule` 登记并用 `getModule/listModules` 查询；读写本地数据只走 `LabV2.store`（记录本/基底/最近/预测/访问足迹），快照 schema 为 `lab-v2-store`；新增页面必须暴露稳定全局对象让内核自动发现，并在 `test-v200.mjs` 的模块发现断言中体现；运行时源码禁止新增注释与临时补丁。

- **生物细胞模型扩充（v2.1.0）**：模型表新增 `animalcell`（动物细胞）与 `prokcell`（原核细胞/细菌），均走 `custom + group:'bio'` 接入 `bioLoop`，不新建独立动画循环；每个模型必须配齐 6 条 `{zh,en,note}` 双语术语、`note/watch/legend` 与中英标签；Canvas 绘制须避开左下角 `.legend` 覆盖带，把标题与动态说明放在顶部两行；`w < 560` 时缩小细胞器并改用短中文标签；清单计数只由 `build-manifest.mjs` 重生成，模型总数与分组断言以 23 / 9 / 11 / 3 为准；新增 `LabV2.catalogModules()` 返回全站 18 个模块目录。
- **细胞显微视野与亚显微结构（v2.2.0）**：三细胞（`cell` / `animalcell` / `prokcell`）的 `schema / light / tem` 两档镜检绘制全部收在独立 `lab-scope.js`（`window.LabScope`：`keys / modes / has / info / hit / draw`），不得把显微绘制塞进 `lab-app.js` 或 `lab-v2.js`；`lab-app.js` 的 `model.scope` 初始为 `schema`，`drawModel()` 在自定义模型分支之前按 `model.scope !== 'schema' && LabScope.has(model.key)` 转交绘制（注意参数来自 `model.scope`，模型定义对象没有 `scope` 字段）；`syncModelInfo()` 必须调用 `syncScopeUI()` 同步按钮 `aria-pressed`、缩放值、提示与点选说明，切回 `schema` 时恢复原图例/旋转提示并重置视野缩放与平移；`#modelScopeBar` 仅对有视野的细胞显示，`h2o` 等非细胞模型不得出现控件。点选只在 `pointerup` 位移 <6px 时触发，拖动/双指不误触；滚轮仅在视野模式改 `scopeZoom`（0.8–1.8），`V` 循环视野、方向键平移、`+`/`-` 缩放、`R` 复位、`Esc` 清点选；所有光镜/电镜图必须按“标本 + 染色”配色与灰度，不能把电镜画成彩色，点选说明写明可见/不可见依据；窄屏 `small` 重新排布高尔基体/线粒体/比例尺，390px 六组无横向溢出；`lab-scope.js` 必须加入 `pack.mjs` 运行时白名单，`build-manifest.mjs` 重生成清单后跑 `test-v220.mjs` 源码 + dist 双跑，并回归 `test-v210` / `test-v200` / `test-model-v08(.js|-dist)` / `test-v190` / `test-v1100` / `test-dist`。

- **质壁分离与复原（v2.3.0）**：生物实验台新增子页签 `#bio-plasmolysis`（与 `#bio-microscope` 并列，`.subtabs[data-bio]`，hash `#plasmolysis`），组织场、连续动画、指标与记录本/CSV 全部收在独立 `bio-plasmolysis.js`（`window.BioPlasmolysis`：`draw / reset / demo / onShow / state`）与 `bio-plasmolysis.css`，不得把绘制塞进 `lab-coach.js` 或 `lab-app.js`；规范实验名为“探究植物细胞的吸水和失水”，材料固定紫色洋葱鳞片叶外表皮，不得写成“洋葱上表皮细胞”或内表皮；标准 0.3 g/mL 蔗糖失水（5.0 s）→ 清水复原（4.6 s），0.5 g/mL 高浓度对照（3.4 s）致细胞死亡且清水不能复原（3.2 s 仅记录）；动画必须由 rAF 连续推进 `p`（液泡相对体积 `round((1-0.42p)(1-0.46p)*100)`，p=1 时 31%），不能逐帧换图；原生质层 = 细胞膜 + 液泡膜 + 两层膜之间的细胞质，细胞壁全透性且基本不变，分离间隙充满蔗糖溶液；暂停需冻结进度与画布；页签切换时 `activeKey()` / `resetActive()` / `demoActive()` 与 `LENS_DEF` 需支持新键；接入时同步 `LABS['bio:plasmolysis']` 4 热区、`PROCEDURES` 6 步、`PREDICT` 4 选项、`TERMS` 7 条、`LabInfo` 第 12 键、`MODULE_DEFS`（18→19）、`catalog.js` visualHref/infoKey、SW-08 实验卡、`pack.mjs` 白名单、`build-manifest.mjs`、`plugin.json`（2.3.0、capabilities 134、hashRoutes `#plasmolysis`）；测试以 `test-v230.mjs` 源码 + dist 各 20 项为准，并同步 `test-v210`（19 模块 / 12 交互台）、`test-v1100`（12 实验）、`test-usability-v110`（12 预测）。
- **呼吸与色素提取实验台（v2.4.0）**：生物页四个子页签由 `bio-tabs.js` 统一协调，禁止各实验脚本各自绑定 subtab 点击或 hash；`BioTabs.set()` 切换面板与 `aria-selected`、调用 `onShow()`、同步 `#bioCardLink`、派发 `bio-tab-change`（`lab-v2.js` 用它同步 `#v2InfoTitle`，`lab-coach.js` 用 `refresh()`）。`bio-respiration.js` 必须 rAF 连续推进（有氧 5.0 s、无氧 6.2 s、酒精检测 1.6 s），有氧最终浑浊度 100%、无氧 56%，不得用逐帧换图；无氧酒精检测由橙色连续渐变到灰绿色；`demo()` 中无氧检测计时必须晚于无氧反应完成（`testN` 6920 ms，反应在 ~6660 ms 完成），否则测试会提前返回而永不检测。`bio-pigments.js` 必须 rAF 连续推进研磨 1.6 s / 过滤 1.5 s / 层析 6.0 s，四条色素带按 Rf 0.88 / 0.62 / 0.45 / 0.32 从细线连续分开，层析液不能没过滤液细线；缺 SiO₂ 质量 62%、缺 CaCO₃ 质量 60% 且叶绿素带明显变浅；无水乙醇为研磨前置，滤液细线至少 2 次才能层析。两个实验台接入时须同步 `LABS` 热区/`PROCEDURES` 6 步/`PREDICT` 4 选项/`TERMS`/`LENS_DEF`/`resetActive`/`demoActive`、`LabInfo` 两个键（全站 14）、`MODULE_DEFS`（19→22）、`catalog.js`、SW-10/SW-11 实验卡、`pack.mjs` 白名单、`build-manifest.mjs`、`plugin.json`（2.4.0、capabilities 145、hashRoutes `#respiration` `#pigments`）；测试以 `test-v240.mjs` 源码 + dist 各 41 项为准，并同步 `test-v210`（22 模块 / 14 交互台）、`test-v1100`（14 实验）、`test-usability-v110`（14 预测）、`test-catalog-v095`（考点 352）。

- **全量分步演示与“演示”口径（v2.5.0）**：全站对外统一称“演示”，页面统一为 `演示总台 / 分步演示 / 实验目录 / 物理演示 / 化学演示 / 生物演示 / 模型演示`，旧命名文件与运行态旧文案退场；`demo-stage.js` 只负责 `SCENES`（54 个参数化 Canvas 场景）+ `MAP`（100 实验映射）+ `window.DemoStage.draw/sceneOf/mapping/palette`，不得把播放器状态塞进场景；`demo-player.js` 负责列表、状态机、步骤自动推进、深链、记录本、双基底重绘与 `window.DemoPlayer`，每次绘制必须同时向 `DemoStage.draw` 传入 `phase` 与 `p`（场景用 `ease(e.p)` / `e.time` 驱动位移、生长、高亮、粒子等连续变化，禁止逐帧换图）；所有 100 个实验在相位 8%→92% 之间必须产生可见像素变化且 `DemoStage.lastError` 为空；场景内不得出现未定义全局（strict 模式），新增映射必须同步补 `test-v250.mjs` 场景计数与映射断言；新增演示页面/文件必须进 `pack.mjs` 白名单并由 `build-manifest.mjs` 从 `demo-stage.js` 派生 `counts.demo`（labs/scenes/exclusive）；`plugin.json` 同步版本、`pages`、`hashRoutes`、`labDemo` 元数据与能力计数；验收以 `test-v250.mjs` 源码 + dist 各 35 项为准，并复跑 `test-v240/v230/v220/v210/v200/v190/v1100`。
- **细节放大镜与操作便签（v2.6.0）**：`demo-stage.js` 的 `DETAILS` 必须与 `SCENES` 一一对应（55 场景 × 55 条，字段 `focus/label/read/tip`；动态焦点用函数接收 `env` 返回 `[x,y]`，坐标以 960×520 逻辑画布为准），导出 `detail/details/detailCount`；`HX-LAB-11` 必须映射 `titration` 而不是 `solution`；`demo-player.js` 放大镜 `LENS=176`，状态 `lens/lensZoom(1.5–4.0 默认 2.4)/lensX/lensY/lensAuto`，`placeLens()` 以 `canvas.offsetLeft/Top + getBoundingClientRect()` 钳制（含边框要减偏移，修复窄屏 1px 溢出），`drawLens()` 从主画布 `drawImage` 局部并叠十字，`pointermove` 跟随、`pointerleave` 复位、`wheel` 开镜或 `shiftKey` 调倍率（步进 0.2）否则切步，键盘 `Z/+/-/0`；`renderStep()` 同步 `#demoSticky` 的四行（易错取 `traps[step % traps.length]`）；`build-manifest.mjs` 派生 `counts.demo.details`；`plugin.json` 同步 `loupe` 元数据与能力；验收以 `test-v260.mjs` 源码 + dist 各 21 项为准，并复跑 `test-v250`（源码 + dist）与旧回归。运行时零注释、`demo-player.css` 零裸色值，不生成 zip、不自动部署。

- **双基底皮肤与舞台令牌（v2.6.1，内容配色已由 v2.7.0 科学内容层接管）**：画布与放大镜/便签的配色只走 `lab-bases.css` 的 `--stage-bg / panel / panel2 / line / soft / text / muted / acc / acc2 / amber / red / green / violet` 舞台令牌（冷光核、苏维埃波各一套），`demo-stage.js` 的 `readPalette()` 不得再直接读页面 `--text/--line/--panel`，顶部标题条用 `pal.bg` 加透明度铺底而非写死 `rgba`；`demo-player.css` 默认冷光核皮肤（1px 青色细环 + 重复刻度环 + 3px 外晕 + 深底青字倍率牌 + 3px 青色便签左栏），`html[data-base="soviet"][data-v2]` 覆盖为苏维埃波皮肤（4px 粗红环 + 米白/深底细环 + 红底直角倍率牌 + 2px 黑边米白便签 + 红表头带 + 4px 红色硬阴影），只许用主题令牌与 `color-mix`，零裸色值、零注释；`demo-player.js` 的 `drawLens()` 按 `data-base` 切两套准星（冷光核：细十字 + 中心圆 + `acc2` 四角括弧；苏维埃波：红粗十字 + 米白方框 + 斜刻度 + 红方点）；`plugin.json` 升 2.6.1、capabilities 158（`demo-dual-base-skin`）、`labDemo.baseSkins / stageTokens`；基底切换后主画布、放大镜与便签必须同步重绘，390px 双基底无横向溢出；验收以 `test-v261.mjs` 源码 + dist 各 12 项为准，并复跑 `test-v260`（源码 + dist 各 21 项）、`test-v250`（源码 + dist 各 35 项）与旧回归；不生成 zip、不自动部署。

- **科学内容层（v2.7.0）**：新增独立模块 `lab-sci.js` / `lab-sci.css`，`LabSci` 为科学配色的唯一来源（Okabe-Ito 八色、16 种高频元素 CPK、物理 / 化学 / 生物语义色）；分步演示 `DemoStage.readPalette()` 只读 `LabSci.palette()` 并缓存，`backdrop()` 为浅色纸版 40px 网格与标准图框，`vessel()` 统一玻璃高光、刻度线、凹液面与深色描边气泡，顶部标题条与底部注记固定；`demo-stage.js` 不得再引用 `--stage-*` 或 `data-base`。模型页、化学 / 生物 / 物理实验台的内容视窗在 `lab-sci.css` 用 `html[data-base]` 级规则固定为石墨色视口，不被双基底覆盖；`lab-app.js` 的 `ATOM` 与 `model-builder.js` 的 `COLORS` 必须从 `LabSci.cpk` 派生，禁止另写原子色表。七个 HTML 在 `lab-v2.js` 后、`lab-app.js` 前引入 `lab-sci.js`，在 `</head>` 前引入 `lab-sci.css`；`pack.mjs` 白名单加入两文件；`plugin.json` 升 2.7.0、capabilities 162（四个 `sci-*` 能力）并新增 `contentLayer` 元数据。验收以 `test-v270.mjs` 源码 + dist 各 12 项为准（六类场景离屏绘制在双基底下逐像素一致，界面皮肤仍变化，内容视窗计算样式一致），并复跑 `test-v261`（12）、`test-v260`（21）、`test-v250`（35）与旧回归；不生成 zip、不自动部署。

- **专业规范层（v2.8.0）**：`LabSci` 升 2.0.0，新增 `viewport`（固定石墨视口色板）、`units` / `unit(key)`（SI/GB 单位表）、`scaleBar(ctx, opts)`（双段交替比例尺；`lab-scope.js` 委托调用）。运行态 JS/HTML 禁止旧单位写法 `mol/L / g/mol / g/mL / m/s² / °C`，统一为 `mol·L⁻¹ / g·mol⁻¹ / g·mL⁻¹ / m·s⁻² / ℃` 等；图表轴标注统一“物理量 / 单位”（`pH`、`V(HCl) / mL`、`x / m`、`y / m`），刻度只标数字，图表配色走 `LabSci.viewport / okabeIto`，三处图表须有 `.sci-figcaption` 图注；视窗内 `.legend` 固定石墨底与 `#e6edf3` 文字、0 圆角，禁止随双基底变浅色牌签；界面面板背景只走 `var(--panel3)`，不得硬编码 `#101720`（避免苏维埃波浅底深字）。`plugin.json` 升 2.8.0、capabilities 166（新增 `sci-units-standard / sci-viewport-grid / sci-figure-caption / sci-chart-palette`），`contentLayer.version` 2.0.0 并新增 `standards`；验收以 `test-v280.mjs` 源码 + dist 各 15 项为准，并复跑 `test-v270`、`test-v261`、`test-v260`、`test-v250`、`test-v230`、`test-v200`；不生成 zip、不自动部署。

- **全高中覆盖层（v2.9.0）**：新增数学演示独立模块 `数学演示.html` / `math-lab.js` / `math-lab.css`（`window.MathLab` 1.0.0，`keys=['func','trig','vector','ellipse']`，`setModule/setParams/getParams/draw/demo/reset/exportCsv/save/state`）；数学参数先经 `setParams` 做范围与步长校验（`func.a/h/k`、`trig.theta`、`vector` 半单位、`ellipse.c < a`），绘制只读 `LabSci.math` 与 `LabSci.notation`，禁止另写色表与记数拼接；`LabSci` 升 2.1.0，新增 `math` 色板与 `notation` 工具（真减号 `−`、`fmt/deg/rad/coord`），数学视窗固定 `--sci-paper` 浅色纸版与 0 圆角，不随双基底变色；`lab-v2.js` 的 `MODULE_DEFS` 增 `math-lab`（全站 24 模块），`build-manifest.mjs` 从 `MathLab.keys` 派生 `counts.mathModules`；`pack.mjs` 白名单加入三文件；新增页面必须同步 7 个既有页面导航、`演示总台.html` 七大分区卡片与 KPI、`实验目录.html` 直达、`lab-app.js` 命令面板、`plugin.json`（`pages.math`、`hashRoutes`、`labMath`、capabilities）、README / 工作流 / docs / 状态文档与测试断言；验收以 `test-v290.mjs` 源码 + dist 各 15 项为准，并复跑 `test-v280`、`test-v270`、`test-v261`、`test-v260`、`test-v250`、`test-v230`、`test-v200`；不生成 zip、不自动部署。

- **数学扩容层（v2.10.0）**：`MathLab` 升 2.0.0，`KEYS=['func','trig','vector','ellipse','seq','deriv']`；新增 `seq`（`mode:'arith'|'geom'`、`a1/d/q/n`，等差 / 等比切换、通项 / Sₙ / 递推公式、离散点列 + 带茎点 + 趋势虚线、点击画布切 n、自动演示、q=1 时 Sₙ=na₁）与 `deriv`（`a/b/c/x0`，a≠0 且 |a|≥0.2 夹取；f′(x) 虚线、切点拖动、切线方程、极值可疑点与单调区间 / 极值判定、自动演示）；`LabSci` 升 2.2.0，`math` 色板新增 `sequence/derivative/tangent/critical`；`drawAxes` 支持 `yStep`、`tickText` 支持非整数、新增 `niceStep`（1/2/2.5/5/10 最近候选）；单调区间用“和”连接不得用 ∪；`summaryCurrent()` 直接按公式计算 6 模块摘要，禁止再读隐藏节点；`数学演示.html` 扩 6 标签 / 6 模块，图 5 / 图 6 配图注图例指标公式卡信息卡双语术语；同步 `lab-v2.js` 数学 strip（`LabSci 2.2`）、总台 KPI 与命令面板关键词、`实验目录.html` `#seq` / `#deriv` 直达、`plugin.json` 2.10.0 / 178 能力 / 6 条 hashRoutes / `labMath` 2.0.0 / `contentLayer` 2.2.0、`mathModules=6`；数学三文件继续零注释、零裸 hex、画布固定纸版不随双基底变色；验收以 `test-v2100.mjs` 源码 + dist 各 18 项为准，并复跑按新口径同步的 `test-v290/v280/v270/v261/v250/v210/v200`；不生成 zip、不自动部署。
- **数学概率与立体几何层（v2.11.0）**：`MathLab` 升 2.2.0，`KEYS=['func','trig','vector','ellipse','seq','deriv','prob','solid']`；新增 `prob`（`n/p/k`，n 1–20、p 0.05–0.95 步长 .05、k 0–n，越界夹取；分布列柱状图选中柱橙红 / 其余蓝柱 alpha 0.78，E(X)=np 金色竖虚线；点击柱切 k；自动演示 p≤0.5→0.85 否则→0.15 可暂停；公式卡、最可能取值含双峰值判定、E/D/σ 与判定说明）与 `solid`（`a/theta/phi`，a 1–6、θ 0–360、φ 5–70；正方体 ABCD–A₁B₁C₁D₁ 2.5D 正交投影，可见棱蓝实线 / 3 条被遮挡棱浅蓝虚线 / 底面浅绿半透明 / 底面对角线 AC 绿虚线 / 体对角线 AC₁ 橙红箭头 / CC₁ 橙线，线面角用真实三维方向向量生成空间弧线再投影；画布左右拖动 θ、上下拖动 φ，自动演示连续旋转可暂停；AC₁=√3a、sinθ=1/√3≈35.26°、AC=√2a、V=a³、S=6a²）；`LabSci` 升 2.3.0，`math` 色板新增 `probability/probabilityHi/solid/solidBack/solidPlane/solidAngle`，`math-lab.css` 增 `.c-sky`；`niceStep` 改通用候选步长使概率 y 轴出现 0.05 / 0.10 刻度，概率 x 范围 `-0.45..n+0.45`、留白 44、移动端选中标签下限 72；`数学演示.html` 扩 8 标签 / 8 模块（图 7 / 图 8 全套内容卡），`lab-v2.js` strip 8 模块并动态读 `LabSci.version`，总台 KPI 与命令面板关键词、`实验目录.html` `#prob` / `#solid` 直达同步；`plugin.json` 2.11.0 / 186 能力 / 8 条 hashRoutes / `labMath` 2.2.0 / `contentLayer` 2.3.0、`mathModules=8`；数学三文件继续零注释、零裸 hex、画布固定纸版不随双基底变色；验收以 `test-v2110.mjs` 源码 + dist 各 18 项为准，并复跑按新口径同步的 `test-v2100/v290/v280/v270/v261/v250/v240/v230/v210/v200`；不生成 zip、不自动部署。
- **数学统计与双曲线层（v2.12.0）**：`MathLab` 升 2.3.0，`KEYS=['func','trig','vector','ellipse','seq','deriv','prob','solid','stats','hyper']`；新增 `stats`（固定 40 样本 `STATS_SCORES`，组距 10/5 切换，`statsPercentile` 严格按教材定义：n×q% 为整数取两项平均、非整数取下一项；`statsInfo` 输出均值 / 中位数 / 方差 / 标准差 / 百分位数 / 频率·组距 / 直方图估计众数与均值；`drawStats` 固定纸版直方图、橙红当前组、均值 / 中位数 / 百分位三条竖虚线、`xLabelEnd` 横轴标题置右端下方不压柱；点击画布选组；自动演示 q=62↔88，暂停回整）与 `hyper`（a 2–6、b 1–6、t −1.2–1.2；等比例坐标、特征矩形、橙色虚线渐近线 ±b/a、蓝右支 / 浅蓝左支、焦点 / 顶点 / 动点 P、绿紫焦半径与差 = 2a；画布右半区拖动映射 `t=±acosh(clamp(|x|/a,1,cosh1.2))`；自动演示往复，暂停回 0.05 步长；预设标准 / 等轴 / 扁平）；`LabSci` 升 2.4.0，`math` 色板新增 `hist/histHi/statMean/statMedian/statPct/hyperbola/hyperbolaRef/asymptote`（共 38 色）；`drawAxes` 增 `xTickStep/yTickStep/xLabelEnd`，双曲线 390px 窄屏保留 2.5 网格而标签步进 5；`数学演示.html` 扩 10 标签 / 10 模块（图 9 / 图 10 全套内容卡），`lab-v2.js` strip 10 模块，总台 KPI 与命令面板关键词、`实验目录.html` `#stats` / `#hyper` 直达同步；`plugin.json` 2.12.0 / 194 能力 / 10 条 hashRoutes / `labMath` 2.3.0 / `contentLayer` 2.4.0、`mathModules=10`；数学三文件继续零注释、零裸 hex、画布固定纸版不随双基底变色；验收以 `test-v2120.mjs` 源码 + dist 各 18 项为准，旧脚本已同步 2.12.0 口径（`test-v2110` 18/18 PASS）；不生成 zip、不自动部署。
- **数学抛物线与正态分布层（v2.13.0）**：`MathLab` 升 2.4.0，`KEYS=['func','trig','vector','ellipse','seq','deriv','prob','solid','stats','hyper','parabola','normal']`；新增 `parabola`（p 1–6 步长 .5、t −1.8–1.8 步长 .05；`parabolaInfo` 输出 pt²/2、pt、F(p/2,0)、准线 −p/2、R≥max(4.4,p/2+3.2,|py|1.25+.6,px1.3+.8,1.5p)、r=p(t²+1)/2；`drawParabola` 等比例坐标、蓝曲线、橙虚线准线、红焦点 / P、绿 PF、紫 PH、焦半径与通径；画布任意处拖动映射 `t=sign(wy)·sqrt(max(0,2wx/p))`；自动演示 t 往复暂停回 .05；窄屏把准线标注移到准线左侧并分区排布 H / PH / PF 避让点 P）与 `normal`（μ −3–3 步长 .5、σ 0.5–2 步长 .1、k 0.5–3 步长 .25；`normalPdf` 与 A&S erf 近似 `normalCdf`，`normalInfo` 输出峰值 1/(σ√2π)、区间 μ±kσ、概率 2Φ(k)−1、三档 σ 概率；`drawNormal` 固定纸版、蓝色密度曲线、浅蓝区间阴影 alpha .32、橙红边界与端点、金色均值虚线、σ 单位横轴、窄屏短标题；画布点击 / 拖动按 x 换算 k 并吸 .25；自动演示 k 1↔3 暂停回 .25）；`LabSci` 升 2.5.0，`math` 色板新增 `parabola/directrix/normalCurve/normalFill/normalBound/normalMean`（共 44 色）；`数学演示.html` 扩 12 标签 / 12 模块（图 11 / 图 12 全套内容卡），`lab-v2.js` strip 12 模块，`lab-app.js` 命令面板关键词补抛物线 / 准线 / 通径 / 正态分布 / 3σ，`演示总台.html` 与 `实验目录.html` `#parabola` / `#normal` 直达同步；`plugin.json` 2.13.0 / 202 能力 / 12 条 hashRoutes / `labMath` 2.4.0 / `contentLayer` 2.5.0、`mathModules=12`；数学三文件继续零注释、零裸 hex、画布固定纸版不随双基底变色；验收以 `test-v2130.mjs` 源码 + dist 各 18 项为准，旧脚本同步 2.13.0 口径；不生成 zip、不自动部署。
- **数学回归与独立性检验层（v2.14.0）**：`MathLab` 升 2.5.0，`KEYS` 扩为 14，新增 `regression` 与 `indep`。`regression` 固定 10 个观测点 `REG_X=[-4..5]` 与 `REG_PATTERN` 噪声序列，`y = intercept + slope*x + noise*pattern + (i===9 ? pull : 0)`；默认 `slope 1.2 / intercept 0.5 / noise 1 / pull 0`，最小二乘以 `x̄=0.50、ȳ=1.10、Σ(xᵢ−x̄)²=82.5、Σ(xᵢ−x̄)(yᵢ−ȳ)=96.8` 得 `b=1.1733、a=0.5133、r=0.9833、R²=0.9668、Q=3.9013`，默认 noise 不得低于 1.0（否则残差被散点外圈遮挡）；残差必须画成 2.8px 橙色实线（`lineCap='butt'`），不得改回虚线 / 细线；斜率 ±2 步 .1、截距 ±3 步 .1、noise 0–2 步 .1、pull ±6 步 .1；画布上下拖动仅改 `pull` 并量化 0.1；自动演示 pull 0→5（3600ms）；预设保留 `{1.2,.5,.4,0}` 强正相关等 5 组。`indep` 四格频数 a / b / c / d 各 1–60 整数，默认 `{28,22,16,34}`：n=100、行和 50/50、列和 44/56、E=22/28/22/28、`χ²=5.8441558`、df=1、`P≈0.0156`、临界 3.841 / 6.635 / 10.828；`χ² = n(ad−bc)²/[(a+b)(c+d)(a+c)(b+d)]`，结论阈值 `>10.828 α=0.001 / >6.635 α=0.01 / >3.841 α=0.05 / else 证据不足`；画布布局必须 `scaleTop = h − 84`、`zoneTop=30`、`zoneBot=scaleTop−18`、`rowH=clamp((zoneBot−zoneTop−18)/2, 38, narrow?58:118)` 并在可用区垂直居中，不得恢复旧 `max 80` 固定行高留白；表格单元格横向拖动 `round(dx/5)` 改 a；自动演示 a 28→40（`χ²=11.706`，3200ms）。`LabSci` 升 2.6.0，`math` 色板新增 `scatter/regLine/residual/meanPoint/tableA/tableB/chiHit/chiCrit`（共 52 色）；`数学演示.html` 扩 14 标签 / 14 模块（图 13 / 图 14 全套内容卡），`lab-v2.js` strip 14 模块并回退版本 `'2.6'`，`lab-app.js` 命令面板关键词补线性回归 / 最小二乘 / 相关系数 / 决定系数 / 独立性检验 / 列联表 / 卡方 / 期望频数，`演示总台.html` 与 `实验目录.html` `#regression` / `#indep` 直达同步；`plugin.json` 2.14.0 / capabilities 210 / 14 条 hashRoutes / `labMath` 2.5.0 / `contentLayer` 2.6.0、`mathModules=14`；数学三文件继续零注释、零裸 hex、画布固定纸版不随双基底变色；验收以 `test-v2140.mjs` 源码 + dist 各 19 项为准，旧脚本同步 2.14.0 口径；不生成 zip、不自动部署。

- **数学解三角形与计数原理层（v2.15.0）**：`MathLab` 升 2.6.0，`KEYS` 扩为 16，新增 `triangle` 与 `binomial`。`triangle` 为 SAS 已知两边 `a`、`b`（2–10 步 .5）与夹角 `C`（20–160 整数），`c = √(a²+b²−2ab·cos C)`、`A = atan2(a·sin C, b−a·cos C)`、`B = 180−A−C`、`S = ½ab·sin C`、`R = c/(2 sin C)`；类型阈值按最大角 `>90.6 钝角 / >=89.4 直角 / 其余锐角`，等腰容差 0.26；默认 `(6,5,60)` 得 `c=5.5678、A≈68.95°、B≈51.05°、S=12.9904、R=3.2146、2R=6.4291`；画布拖动顶点 B 必须用 `trbase` 冻结按下时几何再映射，禁止每帧读最新 `triangleGeom`（会形成正反馈 runaway）；极扁三角形（成图高度 `<70`）走 `flat` 标注：边标签沿边中点向远离对顶点法线偏移 15 px，顶点外移、隐藏内部角标；自动演示 `C<90 → 120` 否则 `→ 45`（3200ms）；4 预设。`binomial` 为 `n` 1–10、`k` 0–`n`，左侧杨辉三角 + 右侧系数柱状图；默认 `(6,2)` 得 `C(6,2)=15、T₃=15a⁴b²、2⁶=64、C(6,4)=15、占比 23.44%、最大 C(6,3)=20`；选中高亮必须按文字宽度自适应为朱红矩形底块 `fillRect(px−selW/2, cy−selH/2, selW, selH)`，禁止用小圆点（三位数 252 会溢出）；点击柱形改 k，点击杨辉三角格子改 n=行、k=列；自动演示 k 到 n 或回 0（3600ms）；5 预设。`LabSci` 升 2.7.0，`math` 色板新增 `triangleSide/triangleSideAlt/triangleAngle/triangleArea/chooseCoef/chooseHi/pascalHi/pascalDim`（共 60 色）；`数学演示.html` 扩 16 标签 / 16 模块（图 15 / 图 16 全套内容卡），`lab-v2.js` strip 16 模块并回退版本 `'2.7'`，`lab-app.js` 命令面板关键词补解三角形 / 正弦 / 余弦 / 外接圆 / 面积 / 二项式 / 杨辉三角 / 通项 / 组合数 / 展开式，`演示总台.html` 与 `实验目录.html` `#triangle` / `#binomial` 直达同步；`plugin.json` 2.15.0 / capabilities 218 / 16 条 hashRoutes / `labMath` 2.6.0 / `contentLayer` 2.7.0、`mathModules=16`；数学三文件继续零注释、零裸 hex、画布固定纸版不随双基底变色；验收以 `test-v2150.mjs` 源码与 dist 各 19 项为准，旧脚本同步 2.15.0 口径；不生成 zip、不自动部署。

- **数学排列组合与超几何分布层（v2.16.0）**：`MathLab` 升 2.7.0，`KEYS` 扩为 18，新增 `perm` 与 `hypergeo`。`perm` 为 `n` 2–10、`m` 1–`n`（修改 `n` 时 `m` 夹取到 `1…n`），`A(n, m) = n(n−1)…(n−m+1) = n!/(n−m)!`、`C(n, m) = n!/[m!(n−m)!]`、`A = C × m!`、`C(n, m) = C(n, n−m)`（`0! = 1`）；默认 `(6, 2, comb)` 得 `C(6, 2) = 15、A(6, 2) = 30、30 = 15 × 2、C(6, 4) = 15`；画布上方 `1…n` 圆形元素（已选实心蓝 `permSlot`、未选空心天蓝 `permRest`，排列模式已选元素右上角橙色顺序角标 `permOrder`），下方「排列数 A 与组合数 C 对比」双柱（当前模式朱红 `permPick`、另一柱灰底），两柱底部标 `排列 A` / `组合 C`；点击双柱切换模式并同步 `.math-perm-mode` 的 `on`；自动演示 `m → n`（3200ms）；5 预设 `{6,2,comb} / {6,2,perm} / {5,5,perm} / {8,3,comb} / {7,1,perm}`。`hypergeo` 为 `N` 5–20、`M` 0–`N`、`n` 1–`min(N,8)`，可行域 `lo = max(0, n − (N − M))`、`hi = min(n, M)`，`k` 自动夹取到 `lo…hi`（`M` 改小后 `k` 必须重新夹取）；`P(X = k) = C(M,k)·C(N−M,n−k)/C(N,n)`、`E(X) = n·M/N`、`D(X) = n·(M/N)·(1 − M/N)·(N − n)/(N − 1)`、`σ = √D`，最可能值并列时同时列出（`k = 1 或 k = 2`）；默认 `(10, 4, 4, 1)` 得 `P(X = 1) = 0.3810、E(X) = 1.6000、D(X) = 0.6400、σ ≈ 0.8000、最可能 k = 2（0.4286）`；左侧总体网格（目标橙 `hyperGood`、其余天蓝 `hyperBad`、样本朱红双环 `hyperHit`），右侧分布列柱状图（当前 `k` 朱红、其余天蓝、绿色虚线 `hyperMean` 标期望），点击或拖动柱区改 `k`；自动演示 `k → hi`（3200ms）；5 预设 `{10,4,4,1} / {12,3,5,1} / {10,5,4,2} / {8,4,3,2} / {12,4,5,2}`。**命名坑**：`MathLab` 顶层 `N` 是 `LabSci.notation` 数学记号对象，`hypergeoInfo / syncHypergeoUI` 等函数内局部变量不得命名为 `N`（用 `tot`），否则 `N.fmt(...)` 抛 `TypeError`。`LabSci` 升 2.8.0，`math` 色板新增 `permSlot/permRest/permOrder/permPick/hyperGood/hyperBad/hyperHit/hyperMean`（共 68 色）；`数学演示.html` 扩 18 标签 / 18 模块（图 17 / 图 18 全套内容卡），`lab-v2.js` strip 18 模块并回退版本 `'2.8'`，`lab-app.js` 命令面板关键词补排列组合 / 排列数 / 组合数 / 阶乘 / 全排列 / 超几何分布 / 不放回抽样 / 分布列 / 最可能值 / 摸球 / 次品 / 总体 / 样本，`演示总台.html` 与 `实验目录.html` `#perm` / `#hypergeo` 直达同步；`plugin.json` 2.16.0 / capabilities 226 / 18 条 hashRoutes / `labMath` 2.7.0 / `contentLayer` 2.8.0、`mathModules=18`；数学三文件继续零注释、零裸 hex、画布固定纸版不随双基底变色；验收以 `test-v2160.mjs` 源码与 dist 各 19 项为准，旧脚本同步 2.16.0 口径；不生成 zip、不自动部署。
- **数学条件概率与贝叶斯层（v2.17.0）**：`MathLab` 升 2.8.0，`KEYS` 扩为 20，新增 `condprob` 与 `bayes`。`condprob` 为 `pA` / `pB` ∈ [0.05, 0.95] 步长 .05、`pAB` 自动夹取到 `[max(0, pA+pB−1), min(pA, pB)]` 步长 .05，`dir` 支持字符串 `'BA'|'AB'`；`setParams` 数值循环必须跳过 `dir` / `focus` 字符串字段；`P(B|A) = P(A∩B)/P(A)`、`P(A|B) = P(A∩B)/P(B)`、`P(A∪B) = P(A)+P(B)−P(A∩B)`，`P(A∩B) = P(A)P(B)` 判相互独立，否则按 `P(A∩B) − P(A)P(B)` 判正相关 / 负相关；Venn 图圆面积 ∝ `P(A)` / `P(B)`、交叠面积 ∝ `P(A∩B)`，圆心距用 44 次二分求交叠面积精确匹配；天蓝 `condOnly` 仅 A、橙 `condB` 仅 B、朱红 `condAB` 交叠、绿 `condHit` 粗边标当前条件事件，右侧双条件条当前行朱红、未选行 alpha 0.55；点击 Venn 左半区 / 右半区按 `splitX` 切 `dir`；默认 `(0.50, 0.40, 0.20)` 得 `P(B|A)=0.4000、P(A|B)=0.5000、P(A∪B)=0.7000、相互独立`；5 预设独立 / 正相关 / 负相关 / 互斥 / A⊆B；自动演示 `pAB → min(pA, pB)` 并自动停下；`condprobCsvLines` 含表头 13 行。`bayes` 为 `prior` ∈ [0.01, 0.60]、`sens` ∈ [0.50, 0.99]、`fpr` ∈ [0.01, 0.50]，`focus` 字符串 `'tp'|'fp'`；`P(B) = P(B|A)P(A) + P(B|Aᶜ)P(Aᶜ)`、`P(A|B) = P(B|A)P(A)/P(B)`、`P(Aᶜ|B) = P(B|Aᶜ)P(Aᶜ)/P(B)`、`LR⁺ = P(B|A)/P(B|Aᶜ)`；左侧 10×10 每 100 人四格（朱红 TP、琥珀 FP、天蓝 FN、空心灰格 TN，整数人数 `Math.round` 后校正合计 100），右侧先验 / 全概率 / 后验三条横条，当前后验焦点段绿粗边；点击真阳性 / 假阳性图例或后验横条左右段切 `focus`；默认 `(0.20, 0.90, 0.10)` 得 `P(B)=26.00%、P(A|B)=69.23%、P(Aᶜ|B)=30.77%、LR⁺=9.00、每 100 人 18 真阳 / 8 假阳 / 2 假阴 / 72 真阴`；5 预设典型筛查 / 低患病率 / 高患病率 / 高特异度 / 高误报；自动演示 `prior 0.20 → 0.50`；`bayesCsvLines` 含表头 15 行。**记数坑**：百分比统一用 `N.fmt(v*100, 2)+'%'`，`notation` 无 `pct` 方法；`condprob` 关系文案用 `N.fmt(PAB − pA*pB, 2)`，不得额外插入空格（源码 `'；当前'+info.rel`）；静态 HTML 贝叶斯典型筛查公式卡 `LR⁺` 必须写 `9.00`。`LabSci` 升 2.9.0，`math` 色板新增 `condA/condB/condAB/condOnly/condHit/bayesPrior/bayesPost/bayesFalse/bayesNeg`（共 77 色）；`math-lab.css` 选中态选择器追加 `.math-cond-dir.on,.math-bayes-focus.on`；`数学演示.html` 扩 20 标签 / 20 模块（图 19 / 图 20 全套内容卡），`lab-v2.js` strip 20 模块并回退版本 `'2.9'`，`lab-app.js` 命令面板关键词补条件概率 / 条件 / 独立性 / 独立事件 / 全概率 / 贝叶斯 / 先验 / 后验 / 假阳性 / 真阳性 / 假阴性 / 真阴性 / 灵敏度 / 似然比 / 筛查 / 患病率，`演示总台.html` 与 `实验目录.html` `#condprob` / `#bayes` 直达同步；`plugin.json` 2.17.0 / capabilities 230 / 20 条 hashRoutes / `labMath` 2.8.0 / `contentLayer` 2.9.0、`mathModules=20`；数学三文件继续零注释、零裸 hex、画布固定纸版不随双基底变色；验收以 `test-v2170.mjs` 源码与 dist 各 19 项为准，旧脚本同步 2.17.0 口径（2.17.0 / 230 / 20 模块 / 20 深链 / MathLab 2.8.0 / LabSci 2.9.0 / contentLayer 2.9.0 / `/数学模块\s*20/` / `.tabs === 20`）；不生成 zip、不自动部署。