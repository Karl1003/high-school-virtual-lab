# 高中虚拟实验室 · High School Virtual Lab

面向高中物理、化学、生物的离线虚拟实验室：**100 个全高中实验卡目录**、**7 个可交互实验台**、**11 个分子/晶体三维模型**，共用实验记录本，并带统一的“教练层”——器材热区、术语括号注、考点速查、自动演示与快捷键。

> **纯静态、零依赖、离线可用**：下载后用浏览器直接打开 `dist/实验室总台.html` 即可，无需安装、无需联网、无需构建。

![化学 · 中和滴定](docs/screenshots/chemistry-titration.png)

## 快速开始

- 总入口：打开 `dist/实验室总台.html`
- 实验目录：打开 `dist/实验目录.html`（按学科 / 册次 / 类型 / 仅看 3D 筛选 100 个实验卡）
- 也可以直接打开某个实验台：
  - `dist/物理实验室.html` — 斜面小车 · 弹簧形变 · 平抛运动（`#incline` / `#spring` / `#projectile`）
  - `dist/化学实验室.html` — 溶液台 · 制取 CO₂ · 配制溶液 · 中和滴定（`#bench` / `#co2` / `#prep` / `#titration`）
  - `dist/模型工具.html` — H₂O · CO₂ · CH₄ · NH₃ · C₂H₄ · C₂H₂ · C₆H₆ · SO₂ · BF₃ · 金刚石 · NaCl
- 克隆仓库：`git clone https://github.com/Karl1003/high-school-virtual-lab.git`

## 内容一览

| 页面 | 说明 |
| --- | --- |
| `dist/实验室总台.html` | 四入口总台 + 共用实验记录本（localStorage，可导出 CSV） |
| `dist/实验目录.html` | 100 个实验卡（物理 24 / 化学 40 / 生物 36）+ 器材药品库（仪器 207 种、药品 269 种） |
| `dist/物理实验室.html` | 斜面小车、探究弹簧形变、探究平抛运动 |
| `dist/化学实验室.html` | 溶液台、制取 CO₂、配制一定物质的量浓度溶液、中和滴定 |
| `dist/模型工具.html` | 11 个分子的球棍/比例模型，支持键型切换、键角键长、孤对电子与电子域、hash 直达 |
| `plugin.json` | 离线 Web 插件清单（入口、hash 路由、能力声明） |
| `skills/lab-interactive-builder/SKILL.md` | 虚拟实验台构建 Skill：逆向 → 建模 → 场景 → 三层信息 → 验证 |
| `工作流-实验室逆向与交互开发.md` | 八阶段工作流、闸门与自动演示节奏约定 |
| `docs/逆向拆解-专业实验室软件.md` | PhET / 3Dmol.js / Kekule.js / ChemCollective 的交互范式拆解与落地映射 |

## 教练层：把“实验台、流程、考点”压进同一屏

- **真实实验台场景**：墙面瓷砖 + 木质台面 + 器材投影，物理画布同样带台面底。
- **器材热区**：装置上 3–4 个 `i` 圆点，悬停一句话结论，点击弹出“器材细节 · 本质”。
- **术语括号注**：自动识别 21 个高频术语（润洗、半滴、容量瓶、定容、液封、频闪、平抛运动、弹性限度…），悬停给定义，点击 / 右键深读（定义 + 本质 + 考点 + 易错）。
- **实验速查抽屉**：按当前实验聚合「考点落点 / 易错提醒 / 原理本质 / 标准流程 / 器材药品」。
- **底部教练栏**：`▶ 自动演示`、`📘 实验速查`、`↺ 重置`、`⌨ 快捷键`；键盘 `D / E / R / ? / Esc`。
- **倾倒动效**：加液 / 滴定时实验台出现真实液流动画。

| 化学 · 溶液台 | 物理 · 平抛运动 |
| --- | --- |
| ![溶液台](docs/screenshots/chemistry-bench.png) | ![平抛运动](docs/screenshots/physics-projectile.png) |

![实验速查抽屉](docs/screenshots/exam-quick-ref.png)

## 已验证

- Playwright（无头 Edge）三套全链路测试 `errors=[]`：目录/模型/hash、教练层全交互、hash 直达。
- 自动演示理论结果：
  - 滴定：`V(HCl)=20.80 mL`，`c(NaOH)=0.1040 mol/L`，自动经“粗滴 → 半滴 → 终点”判定；
  - 配制溶液：6/6 步完成，`1.00 mol/L`；
  - CO₂ 制取：5/5 步正确；
  - 弹簧：4 组数据拟合 `k=12.0 N/m`；
  - 平抛：12 个频闪点；斜面：5 行数据。

## 设计来源与致谢

只学习交互结构与信息组织，**不包含任何第三方代码、图片、音频或题库素材**：

- [PhET Interactive Simulations](https://phet.colorado.edu/)：Projectile Motion / Acid-Base Solutions / Molecule Shapes / Balancing Chemical Equations / Build a Molecule
- [3Dmol.js](https://3dmol.csb.pitt.edu/)：WebGL 三维查看器交互
- [Kekule.js](https://partridgejiang.github.io/Kekule.js/)：分子结构编辑交互
- [ChemCollective Virtual Lab](https://chemcollective.org/vlabs)：试剂架式虚拟实验室布局

详细拆解见 [`docs/逆向拆解-专业实验室软件.md`](docs/逆向拆解-专业实验室软件.md)。

## 路线图

- [ ] 平抛：上次轨迹对比、测量卷尺图层
- [ ] 化学：配平天平实验台、方程式配平
- [ ] 模型工具：拼分子模式、画结构式 → 看 3D
- [ ] 溶液台：多容器转移、限量计算、物种列表
- [ ] 生物：实验卡深化与可交互实验台
- [ ] 豆包插件 / 工作台平台壳（`plugin-creator`）

## 许可

自有代码与文档采用 [MIT License](LICENSE)。第三方名称仅用于说明设计参考，未包含其源码或素材。