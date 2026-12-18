# 高中虚拟实验室 · High School Virtual Lab

面向高中物理、化学、生物的离线虚拟实验室：**100 个全高中实验卡目录**、**11 个可交互实验台**、**14 个化学/生物微观模型**、拼分子工坊与**反应组合微观视图**，共用实验记录本，并带统一的“教练层”——器材热区、术语括号注、考点速查、自动演示与快捷键。

> **纯静态、零依赖、离线可用**：下载后用浏览器直接打开 `dist/实验室总台.html` 即可，无需安装、无需联网、无需构建。

![化学 · 中和滴定](docs/screenshots/chemistry-titration.png)

## 快速开始

- 总入口：打开 `dist/实验室总台.html`
- 实验目录：打开 `dist/实验目录.html`（按学科 / 册次 / 类型 / 仅看 3D 筛选 100 个实验卡）
- 也可以直接打开某个实验台：
  - `dist/物理实验室.html` — 斜面小车 · 弹簧形变 · 平抛运动（卷尺测量 + 上次轨迹对照）· 电路欧姆定律（串/并联、A/V 表读数、电流光点）（`#incline` / `#spring` / `#projectile` / `#circuit`）
  - `dist/化学实验室.html` — 溶液台 · 制取 CO₂ · 配制溶液 · 中和滴定 · 配平天平 · 限量反应台（4 组反应、反应前后粒子、过量与剩余计算）（`#bench` / `#co2` / `#prep` / `#titration` / `#balance` / `#limit`）
  - `dist/生物实验室.html` — 高倍显微镜观察洋葱表皮细胞（`#microscope`：对光、放片、低倍调焦、移像、高倍镜、细准焦、记录）
  - `dist/模型工具.html` — 看模型 / 拼分子 / 反应组合（`#build`、`#reaction`）：化学分子与晶体，细胞膜、DNA、酶—底物复合物，以及氢气燃烧、甲烷氯代、酶促反应微观过程
- 克隆仓库：`git clone https://github.com/Karl1003/high-school-virtual-lab.git`

## 内容一览

| 页面 | 说明 |
| --- | --- |
| `dist/实验室总台.html` | 五入口总台 + 共用实验记录本（localStorage，可导出 CSV） |
| `dist/实验目录.html` | 100 个实验卡（物理 24 / 化学 40 / 生物 36）+ 器材药品库（仪器 207 种、药品 269 种）+ 交互实验台直达 |
| `dist/物理实验室.html` | 斜面小车、探究弹簧形变、探究平抛运动（测量卷尺、上次轨迹对照）、电路 · 欧姆定律（串联/并联、A 表串干路、V 表测 R₁/R₂、开关断路与数据记录） |
| `dist/化学实验室.html` | 溶液台、制取 CO₂、配制一定物质的量浓度溶液、中和滴定、配平天平、限量反应台（Fe+CuSO₄ / Na₂CO₃+HCl / H₂+O₂ / Al+HCl，按 n/系数 判限量，含粒子示意与质量守恒校验） |
| `dist/生物实验室.html` | 高倍显微镜观察多种细胞：光学显微镜与圆形视野实时绘制、倒像移像、高倍镜规则、细胞数目换算、操作记录 CSV |
| `dist/模型工具.html` | 14 个模型：化学分子/离子晶体/共价晶体 + 细胞膜磷脂双分子层、DNA 双螺旋、酶—底物复合物；球棍/比例切换、键角键长、孤对电子、电子域、中英文学术术语；含拼分子工坊与反应组合（断键—成键—生成物） |
| `plugin.json` | 离线 Web 插件清单（入口、hash 路由、能力声明） |
| `skills/lab-interactive-builder/SKILL.md` | 虚拟实验台构建 Skill：逆向 → 建模 → 场景 → 三层信息 → 验证 |
| `工作流-实验室逆向与交互开发.md` | 八阶段工作流、闸门与自动演示节奏约定 |
| `docs/逆向拆解-专业实验室软件.md` | PhET / 3Dmol.js / Kekule.js / ChemCollective 的交互范式拆解与落地映射 |
| `docs/逆向拆解-开源电路与限量反应参考.md` | PhET Circuit Construction Kit: DC / PhET Reactants Products Leftovers / CircuitJS1 的证据、映射与许可边界 |
| `docs/open-source-registry.md` / `docs/open-source-registry.json` | 开源项目、专业软件、本地证据、许可边界、可复用能力与后续候选的集中注册表（Markdown + 机器可读镜像） |
| `docs/REA模型链路核验.md` | REA 安装状态、本机模型扫描、AgentEnv 模型端点与未接通项核验记录 |

## 教练层：把“实验台、流程、考点”压进同一屏

- **真实实验台场景**：墙面瓷砖 + 木质台面 + 器材投影，物理画布同样带台面底。
- **器材热区**：装置上 3–4 个 `i` 圆点，悬停一句话结论，点击弹出“器材细节 · 本质”。
- **术语括号注**：自动识别 41 个高频术语（润洗、半滴、容量瓶、定容、液封、平抛运动、配平、质量守恒定律、目镜、物镜、细准焦螺旋、倒像、放大倍数、串联电路、并联电路、欧姆定律、电流表、电压表、限量反应物、过量反应物、化学计量数、摩尔质量、气体摩尔体积…），悬停给定义，点击 / 右键深读（定义 + 本质 + 考点 + 易错）。
- **实验速查抽屉**：按当前实验聚合「考点落点 / 易错提醒 / 原理本质 / 标准流程 / 器材药品」。
- **底部教练栏**：`▶ 自动演示`、`📘 实验速查`、`↺ 重置`、`⌨ 快捷键`；键盘 `D / E / R / ? / Esc`。
- **倾倒动效**：加液 / 滴定时实验台出现真实液流动画。

| 化学 · 配平天平 | 模型工具 · 拼分子 |
| --- | --- |
| ![配平天平](docs/screenshots/chemistry-balance.png) | ![拼分子工坊](docs/screenshots/model-builder.png) |

| 生物 · 低倍镜观察 | 生物 · 高倍镜观察 |
| --- | --- |
| ![显微镜低倍镜](docs/screenshots/biology-microscope.png) | ![显微镜高倍镜](docs/screenshots/biology-microscope-high.png) |

| 化学 · 溶液台 | 物理 · 平抛运动（卷尺 + 轨迹对照） |
| --- | --- |
| ![溶液台](docs/screenshots/chemistry-bench.png) | ![平抛运动](docs/screenshots/physics-projectile.png) |

| 物理 · 电路欧姆定律 | 化学 · 限量反应台 |
| --- | --- |
| ![电路欧姆定律](docs/screenshots/physics-circuit.png) | ![限量反应台](docs/screenshots/chemistry-limit.png) |

![实验速查抽屉](docs/screenshots/exam-quick-ref.png)

## 已验证

- Playwright（无头 Edge）六组源码回归 `errors=[]`：目录/模型/hash、教练层全交互、配平天平/平抛卷尺与轨迹/拼分子、生物显微镜、电路欧姆定律、限量反应；打包后再跑 `test-dist.mjs` 冒烟，`errors=[]`。
- v0.6.1 前端收口：统一设计令牌、圆角/焦点环/滚动条/选中态/响应式与降级动效；同心圆角按 `内圆角 = 外圆角 − 内层到外层边缘距离` 同步换算。
- v0.7.0 可用性收口：实验切换栏与目录筛选栏 sticky，首屏双栏右侧操作台/信息卡跟随保留；导航窄屏可横滑；子页标签补 `role` 与 `aria-selected`；滑杆焦点色与信息层级收口。
- v0.7.1 可达性与窄屏收口：滑杆、下拉框、数字输入与 Canvas 补齐可读屏名称；1440px / 390px 双视口无横向溢出；目录统计、标题操作区与器材条在窄屏按单列/弹性收缩重排。
- v0.8.0 模型页扩展：更名“模型”，新增生物膜、DNA、酶—底物复合物；分组筛选化学/生物微观结构；补充英文名称与双语术语；新增反应组合视图，按“反应物 → 旧键断裂 → 新键形成 → 生成物”呈现反应本质、反应类型、图像模型与考点。
- v0.8.1 信息呈现与流程联动：11 个化学模型逐条补全结构化学高频中英文学术语；反应组合阶段滑杆/演示/复位与流程条逐步高亮联动，图例补颜色点；双视口无横向溢出，模型专项回归 `errors=[]`。
- 自动演示与交互结果：
  - 滴定：`V(HCl)=20.80 mL`，`c(NaOH)=0.1040 mol/L`，自动经“粗滴 → 半滴 → 终点”判定；
  - 配平天平：H₂ + O₂ → H₂O 一键配平为 `2,1,2`，左右盘 `36.0 g` 相等；CH₄ 燃烧配为 `1,2,1,2`；
  - 配制溶液：6/6 步完成，`1.00 mol/L`；
  - CO₂ 制取：5/5 步正确；
  - 弹簧：4 组数据拟合 `k=12.0 N/m`；
  - 平抛：12 个频闪点；改变 v₀ 后再释放可显示上次轨迹虚线；打开卷尺可读出 x、y、s；
  - 斜面：5 行数据；
  - 拼分子：H₂O（2H+O）与 NH₃（N+3H）匹配成功并联动三维模型；
  - 生物显微镜：对光 → 放片 → 低倍粗调（0.12→0.48 清晰）→ 左×2 上×1 移像居中 → 转 40× 高倍镜 → 粗准焦被阻止 → 细调×3（0.49）→ 观察完成 400×；未居中换高倍镜会进入“找不到物像”，换回低倍重做可恢复；细胞计数 16 个单行→4、充满视野→1；自动演示与 CSV/记录本正常，`errors=[]`。
  - 电路欧姆定律：默认 3.0 V / 10 Ω / 20 Ω 串联，闭合开关后 `I=0.10 A`、`U₁=1.00 V`、`U₂=2.00 V`、`R总=30.00 Ω`；切并联 `R总=6.67 Ω`、干路 `I=0.68 A`（U=4.5 V）、各支路 4.50 V；开关断开时读数为 0 且禁止记录；自动演示记录 3 组，`errors=[]`。
  - 限量反应台：Fe 0.25 mol + CuSO₄ 0.15 mol → CuSO₄ 限量，生成 Cu 0.15 mol（9.60 g），剩余 Fe 0.10 mol；Na₂CO₃+HCl 默认 HCl 限量，CO₂ 0.15 mol（3.36 L 标况），恰好完全预设无剩余；H₂+O₂ 默认 O₂ 限量，H₂O 0.20 mol（3.60 g）；Al+HCl 默认 Al 限量，H₂ 0.15 mol（3.36 L）；记录/CSV/记录本/自动演示正常，`errors=[]`。

## 设计来源与致谢

只学习交互结构与信息组织，**不包含任何第三方代码、图片、音频或题库素材**：

- [PhET Interactive Simulations](https://phet.colorado.edu/)：Projectile Motion / Acid-Base Solutions / Molecule Shapes / Balancing Chemical Equations / Build a Molecule / Circuit Construction Kit: DC / Reactants, Products and Leftovers
- [CircuitJS1](https://github.com/pfalstad/circuitjs1)：元件式电路建模与读数交互（GPL-2.0，仅作结构参考，未复制源码）
- [3Dmol.js](https://3dmol.csb.pitt.edu/)：WebGL 三维查看器交互
- [Kekule.js](https://partridgejiang.github.io/Kekule.js/)：分子结构编辑交互
- [ChemCollective Virtual Lab](https://chemcollective.org/vlabs)：试剂架式虚拟实验室布局

详细拆解见 [`docs/逆向拆解-专业实验室软件.md`](docs/逆向拆解-专业实验室软件.md)、[`docs/逆向拆解-开源电路与限量反应参考.md`](docs/逆向拆解-开源电路与限量反应参考.md) 与 [`docs/open-source-registry.md`](docs/open-source-registry.md)。

## 路线图

- [x] 平抛：测量卷尺、保留上次轨迹对照
- [x] 化学：配平天平实验台（原子计数、天平倾斜、练习记录、自动配平）
- [x] 模型工具：拼分子模式（组成匹配 → 联动三维模型）
- [ ] 溶液台：多容器转移、物种列表
- [ ] 模型工具：画结构式 → 看 3D
- [x] 生物：实验卡深化与高倍显微镜可交互实验台（SW-01）
- [ ] 生物：光合作用与细胞呼吸多因素实验台
- [x] 物理：电路 · 欧姆定律实验台（串联/并联、A/V 表、电流光点、CSV）
- [x] 化学：限量反应台（4 组反应、n/系数 判限量、粒子前后对照）
- [ ] 物理：滑动变阻器 / 电池内阻 U-I 进阶台
- [ ] 豆包插件 / 工作台平台壳（`plugin-creator`）

## 许可

自有代码与文档采用 [MIT License](LICENSE)。第三方名称仅用于说明设计参考，未包含其源码或素材。