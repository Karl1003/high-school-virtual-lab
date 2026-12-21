# 开源项目 · 专业软件 · 逆向成果注册表（v0.9.3 · 2026-12-21）

> 用途：集中记录实验室与模型工具可复用的开源项目、专业软件、本地证据、许可边界、已落地落点和后续候选。后续新增参考源先入本表，再写逆向拆解文档。
> 机器可读镜像：`open-source-registry.json`（来源、许可状态、候选落点与边界）；产品包不收录第三方源码、图片、音频、题库或专有素材。

## 1. 字段口径

| 字段 | 含义 |
| --- | --- |
| 来源 | 项目、官网或仓库名 |
| 本地证据 | 已落盘的快照、源码片段、README、元数据或目录；无本地证据标“未留存” |
| 许可 / 证据 | 许可类型与核验状态；本地包缺许可证文本时必须补核后再引入 |
| 可复用能力 | 可借鉴的交互、架构、数据格式或渲染能力 |
| 产品落点 | 已落地到哪个实验台 / 模型层 / 测试链路 |
| 状态 | 已观察并落地 / 已观察待落地 / 候选待核验 / 仅行为参考 |

**复用分级**

- **可运行库候选**：引入前必须补齐许可证文本、依赖声明、离线打包体积与替换方案。
- **架构与交互参考**：只提炼模式，不复制代码、界面、图标、音频或题库。
- **离线数据 / 校验工具**：可在本机数据生产链使用，不进入浏览器运行时。
- **闭源或商业软件**：只观察公开工作流与呈现方式；不逆向、不复制、不采购替代。

## 2. 已留存并观察的参考源

### 2.1 PhET 教学仿真

| 来源 | 本地证据 | 许可 / 证据 | 可复用能力 | 产品落点 | 状态 |
| --- | --- | --- | --- | --- | --- |
| PhET Projectile Motion | `phet-projectile-motion.html`，4,772,153 B；`phet-source/projectile-motion__doc_model.md`、`projectile-motion__doc_implementaton-notes.md`、`projectile-motion__README.md` | PhET 仿真公开许可；单文件快照 + 官方模型/实现文档，未复制源码进产品包 | 滑块控制初速度 / 高度、测量卷尺、轨迹描点、释放 / 重置、参数改变即时重置；官方文档补充：最多保留 5 条轨迹、相同参数连续发射视为同一轨迹、矢量长度不对应单位、缩放不改物理量、高速宏观用二次阻力 | `phy-projectile.js`：平抛频闪点、卷尺读数；v1.0.0 落地多轨迹对照——最多 5 条（含当前）、`(v₀,h)` 签名去重、每条历史轨迹独立颜色虚线 + 中段参数标签、右侧轨迹列表、清空对照按钮；坚持理想无阻力边界 | 已观察并落地 |
| PhET Circuit Construction Kit: DC | `phet-circuit-construction-kit-dc.html`，3,949,778 B；`gh-phet-cck-dc-README.md`；`github-repo-meta.json` | 旧仓库归档说明；旧子仓库不再维护，开发迁入总 monorepo | 真实器材 / 示意电路双视图、电流表 / 电压表、开关闭合决定电流、电流方向动画、数值显示开关 | `phy-circuit.js`：串 / 并联、干路 A 表、可切换 V 表、断路读数归零、电流光点、CSV / 记录本 | 已观察并落地 |
| PhET Reactants, Products and Leftovers | `phet-reactants-products-leftovers.html`，2,905,635 B；`gh-phet-rpl-README.md` | 旧仓库归档说明 | 反应前 / 后对照、剩余物与生成物、分子计数、生活类比帮助理解限量反应 | `chem-limit.js`：4 组反应、`n/系数` 判限量、反应前后粒子条、过量 / 剩余 / 质量守恒校验 | 已观察并落地 |
| PhET Acid-Base Solutions | `phet-acid-base-solutions.html`，4,682,720 B | 单页面快照；行为参考 | 烧杯可视化、pH 计、浓度滑块、稀释 / 中和反馈 | `chem-titration.js`：实时 pH / 颜色 / 曲线、5 mL / 1 mL / 半滴、终点判定与误差提示 | 已观察并落地 |
| PhET Balancing Chemical Equations | `phet-balancing-chemical-equations.html`，3,141,234 B | 单页面快照；行为参考 | 天平倾斜表达配平、分子计数、最简整数比反馈 | `chem-balance.js`：天平倾斜、原子计数、一键配平、练习记录 | 已观察并落地 |
| PhET Build a Molecule | `phet-build-a-molecule.html`，8,799,212 B | 单页面快照；行为参考 | 原子架拖拽、拼分子、自动判定分子式；3D 视图 Space Filling / Ball and Stick 切换、分子名称与多表征关联 | `model-builder.js`：原子托盘、10 个目标分子、组成匹配后联动三维模型；v1.5.0 借鉴 3D 视图切换，落地四种三维表示法 + 表示法讲堂 | 已观察并落地（v1.5.0 表示法） |
| PhET Molecule Shapes | `phet-molecule-shapes.html`，4,113,954 B；`molecule-shapes/` 目录含 README 与 `doc/` | 旧仓库 `https://github.com/phetsims/molecule-shapes.git`，已归档说明；文档记录 VSEPR / 电子域 / 孤对电子交互 | 通用模型与真实分子并置、电子域决定构型、形状名称即时反馈、低图形质量降级 | 模型工具：`geometry`、`polarity`、`lonePairs`、电子域字段与孤对电子开关 | 已观察并落地 |
| PhET Molarity | `phet-molarity.html`，3,476,128 B；`phet-source/molarity__doc_model.md`、`molarity__doc_implementation-notes.md`、`molarity__README.md` | `phetsims/molarity` 公开仓库文档 + 官方单页快照；只参考不复制 | 浓度模型 `M = min(饱和浓度, n/V)`；超过饱和生成沉淀 `n(沉淀)=n/V−饱和浓度`；粒子数按 `particlesPerMole` 放大；可访问性描述器（PDOM + aria-live）与模型属性分离 | v0.9.9 登记为 `chem:bench` 后续“饱和 / 析出”定量模型候选（现为定性演示，不强行套公式）；`aria-live` 放大镜字幕候选 | 已观察待落地 |
| PhET States of Matter / Under Pressure | `phet-states-of-matter.html`，2,955,600 B；`phet-under-pressure.html`，1,664,467 B | 官方单页快照；本版仅留存，未拆解源码 | 粒子分布、物态变化、气体压强与温度 / 体积联动 | 模型工具后续“粒子分布 / 气体压强”候选 | 已留存待观察 |

### 2.2 电路开源参考

| 来源 | 本地证据 | 许可 / 证据 | 可复用能力 | 产品落点 | 状态 |
| --- | --- | --- | --- | --- | --- |
| CircuitJS1 / Falstad | `github-repo-meta.json`；`gh-circuitjs1-README.md`；`gh-circuitjs1-files.txt`；`gh-circuitjs1-ResistorElm.ts` 5,566 B；`gh-circuitjs1-AmmeterElm.ts` 10,150 B；`gh-circuitjs1-DCVoltageElm.ts` 1,008 B | `pfalstad/circuitjs1` 2,520 stars，GPL-2.0，TypeScript；`sharpie7/circuitjs1` 3,018 stars，GPL-2.0，Java。**GPL 源码未复制进产品** | 元件对象参数化、独立读数、放置元件 → 连线 → 运行 → 看读数 / 示波器；元件按 Elm 组织 | `phy-circuit.js` 采用“元件参数 + 统一 `calc()` + `sync()` 刷新读数”的自写结构；未拷贝 GPL 代码 | 已观察并落地；后续若复用须单独评估许可证兼容性 |

### 2.3 化学虚拟实验室与分子库

| 来源 | 本地证据 | 许可 / 证据 | 可复用能力 | 产品落点 | 状态 |
| --- | --- | --- | --- | --- | --- |
| ChemCollective Virtual Lab | `chemcollective-vlab.html`，34,415 B；`chemcollective-vlab-2.html`，12,102 B | 免费在线教学虚拟实验室；非可嵌入运行库；仅公开页面行为参考 | 药品库 / 试剂架、烧杯量筒、取液倒液混合、物种列表、实时现象、任务引导 | `chem-bench`：7 种试剂、1–20 mL 体积滑块、4 组反应、稀释、微粒列表、现象 / 方程式 / 记录表 | 外壳已观察；内部操作手势仍待普通浏览器复核 |
| 3Dmol.js | `3dmol-min.js`，513,481 B | 文件头提示许可证见 `3Dmol-min.js.LICENSE.txt`；本地未保留该许可证文本，引入前必须补核。文档记录为 BSD-3-Clause | WebGL 分子 / 晶体渲染：球棍、棍式、空间填充、表面、标签、hover 拾取、旋转 / 缩放 | v1.5.0 借鉴 styles 分类（sphere/stick/line/cartoon/surface）与标签思路，落地离线 Canvas 球棍/比例/棍状/叠层四表示法与表示法讲堂；WebGL 库本身未引入，后续大分子 / 晶胞模型可评估 | 已观察并部分落地（v1.5.0 多表征） |
| Kekule.js | `kekule.js`，33,250 B | 本地为 loader，未检出许可证头；许可需到官方仓库 / 包元数据补核。文档记录为 MIT | 2D 分子结构显示 / 编辑、文件读写、结构比较、芳香性判断 | 暂未引入；后续“画结构式 → 看 3D”候选 | 候选待核验 |

### 2.4 电场可视化与 2.5D 投影参考（v0.9.1）

| 来源 | 本地证据 | 许可 / 证据 | 可复用能力 | 产品落点 | 状态 |
| --- | --- | --- | --- | --- | --- |
| oPhysics「Electric Field & Potential」（em4） | `ophysics-em4.html`，13,301 B；`ophysics-index.html`，15,683 B | 免费在线教学仿真（页面为 GeoGebra iframe，仅行为参考，不复制代码） | 黄色圆形场强探测器 + 绿色电势探测器、按场强着色的矢量、nC 电荷单位、同屏对照 E 与 φ | 点电荷模型：黄色探针同时读 E 与 φ，可调 Q（nC）与试探电荷 q₀ | 已观察并落地 |
| PhET「Charges and Fields」 | 未留存（仅网页观察，`https://phet.colorado.edu/en/simulation/charges-and-fields`） | PhET 公开仿真；仅行为参考 | 等势线/等势面绘制、E 场传感器随距离变化、网格背景、正负电荷配色 | 点电荷模型：等势面（球面投影）开关、辐射电场线、红/蓝正负配色 | 已观察并落地 |
| VField（Vizit，`vizit.github.io/vfield`） | 未留存（仅网页观察） | 开源库，许可证未核；不引入运行时代码 | 场线追踪 + 沿场线布矢量、三维场 (x,y,z) 的场线绘制 | 点电荷模型：24 条沿球面均匀分布的 3D 场线（按视线深度分层透明度） | 仅行为参考 |
| mysimulator.uk「Electric Field (2D)」 | 未留存（仅网页观察） | 公开教学页；仅行为参考 | E=kq/r² 逐点计算、悬停读数、试探电荷受力沿真实场方向加速 | 点电荷模型：F=q₀E 与 Ep=q₀φ 实时读数、受力箭头 | 已观察并落地 |
| 反向延长线规律（高中教材） | 教材公式 | — | 类平抛出射速度反向延长线过板长中点，tanθ=U₂L/(2U₁d) | 偏转模型：出射方向箭头 + tanθ 读数与公式条 | 已落地 |
| Microsoft Learn「How To Create 3D Graphics Using Canvas」 | 未留存（仅网页观察） | 公开文档；仅数学方法参考 | 旋转矩阵 Rₓ/Rᵧ 作用于三维点后在 2D 画布投影 | `sceneGeom()`：yaw/pitch 旋转矩阵 + 透视除法 f=cam/(cam−z)，驱动 X/Y/Z 轴、地面网格、球体与极板 | 已观察并落地 |
| Douiri「Build a 3D Renderer from Scratch in a 2D Canvas」 | 未留存（仅网页观察） | 公开教程；仅方法参考 | 透视投影 x'=x·focal/z、视场角与焦距关系 | `sceneGeom()` 透视因子与深度排序（场线/网格按 z 分层） | 已观察并落地 |
| Lumitree「Isometric Art: 2.5D worlds」 | 未留存（仅网页观察） | 公开博客；仅方法参考 | 2.5D 等距/斜投影、以投影变形与阴影制造立体感 | 地面网格透视、物体落地阴影与投影虚线、球体径向渐变高光 | 已观察并落地 |

> 物理法则核对：点电荷 E=kQ/r²、φ=kQ/r（k=9.0×10⁹ N·m²/C²，Q 以 nC、r 以 0.1 m 为绘图单位）、F=q₀E、Ep=q₀φ；匀强电场 E=U/d、φ=U·(d−x)/d；偏转 qU₁=½mv₀²、a=eU₂/(md)、t=L/v₀、y=U₂L²/(4U₁d)、tanθ=U₂L/(2U₁d)；以上数值与卷面公式一致，绘图仅在纵向位移上做等比放大并在图例中注明。

### 2.5 读数规范来源与测量工具源码（v0.9.9）

| 来源 | 本地证据 | 许可 / 证据 | 可复用能力 | 产品落点 | 状态 |
| --- | --- | --- | --- | --- | --- |
| Open Source Physics Tracker（SwingJS 分支） | `tracker-source/TapeMeasure.java` 51,970 B；`tracker-source/Ruler.java` 11,361 B；`tracker-source/CoordAxes.java` 23,959 B | GitHub `OpenSourcePhysics/tracker`，332 stars，GPL-3.0；**未复制源码进产品包** | 卷尺“校准尺 / 拉长量取”双模式；`readOnly` 观察模式防误改；`Ruler.getFormattedValue` 按最小分度数量级自适应小数位；像素/世界坐标分开格式化 | `cylinderLens()` / `titrationLens()`：只读放大视图；按仪器分度值显示精度（量筒 0.1 mL 或 1 mL，滴定管 0.01 mL）；量筒刻度主次分度与 5 mL 标数；v1.0.0 量筒视线滑块/预设按钮（俯视 10.9 mL、仰视 9.1 mL 连续视差） | 已观察并落地（读数精度、只读视图与交互视差） |
| 陕西师范大学基础实验教学中心《分析化学实验讲义》 | `读数规范-权威来源核对.md` | 公开教学讲义，`https://jcsy.snnu.edu.cn/info/1169/1581.htm` | 滴定管平视凹液面最低点；俯视读数偏小、仰视读数偏大；读数前静置 0.5～1 min；深色溶液读液面上沿；蓝带滴定管读凹液面交点；0.01 mL | `lab-coach.js` 滴定步骤、滴定放大镜 caption、`TERMS['滴定管读数']` | 已核对并落地 |
| 河南省职业教育公共服务平台《量筒的使用要点及实验操作》 | `读数规范-权威来源核对.md` | 公开 PDF，`http://zzdsj.jyt.henan.gov.cn/upload/01/2020/12/21/befec3cb3bc942b9ab5c45f741099b0a.pdf` | 量筒平视凹液面最低处；仰视读数偏小、俯视读数偏大；一次量取选最小规格；不能加热/作反应容器/配溶液 | 修正 `chem:bench` 步骤 2 旧错误；`cylinderLens()` 三视线示意；`TERMS['量筒读数']` | 已核对并落地 |
| 台湾大学化学系教学网《量筒》 | `读数规范-权威来源核对.md` | 公开 PDF，`https://teaching.ch.ntu.edu.tw/gclab/wp-content/uploads/tech-%E9%87%8F%E7%AD%92.pdf` | 水溶液读凹液面底部、水银读凸液面最高点；量筒放水平桌面、视线与液面平齐 | `cylinderLens()` caption 与底部说明“汞读凸液面最高处” | 已核对并落地 |
| 酸碱中和滴定读数误差分析（学科网 / 江苏省化学化工学会讲义） | `读数规范-权威来源核对.md` | 公开教学资料，`https://m.zxxk.com/soft/58744183.html`、`http://www.jsccn.com/web/upload/2022/05/07/16518842184414632gf.pdf` | 量筒与滴定管刻度方向相反导致误差方向相反；初读仰视末读俯视 → 结果偏小，反向偏大 | 复核 `TERMS['凹液面']` 分仪器表述与误差分析步骤 | 已核对并落地 |

### 2.6 专项仿真实例与学习结构参考（v0.7）

| 来源 | 本地证据 | 许可 / 证据 | 可复用能力 | 产品落点 | 状态 |
| --- | --- | --- | --- | --- | --- |
| PhET Circuit Construction Kit: DC（模型 / 实现文档） | phet-source-v11/circuit-construction-kit-dc__doc_model.md；circuit-construction-kit-dc__implementation-notes.md；circuit-construction-kit-common__doc_model.md；circuit-construction-kit-common__implementation-notes.md | PhET 公开仿真；只参考模型文档，不复制源码或素材 | 改进节点分析 MNA + 基尔霍夫定律；理想电流表零电阻 / 理想电压表无穷大电阻；电池默认理想、可设内阻（最小 1e-4 Ω）；导线有电阻率（最小 1e-10 Ω·m）；生活化视图 / 原理图双视图；>15 A 短路火焰警告；暂停 / 单步分析 | phy:circuit：理想电表明示、>15 A 短路警告、内阻开关、单步快照候选；电磁学专题挂接 | 已观察待落地 |
| PhET Balancing Chemical Equations（模型文档） | phet-source-v11/balanced-chemical-equations__doc_model.md | PhET 公开仿真；只参考模型文档，不复制源码或素材 | 每项同时存最小配平系数与用户系数；用户系数 = N × 最小系数且同一 N≥1 判平衡；N=1 判已配平且最简；N>1 判未约简；N=0 视觉为空但不是反应，必须排除 | chem:balance：三档判定（未配平 / 已配平未约简 / 已配平且最简）与 N=0 提示候选；无机专题易错 | 已观察待落地 |
| PhET Build an Atom（模型 / 实现文档） | phet-source-v11/build-an-atom__doc_model.md；build-an-atom__implementation-notes.md | PhET 公开仿真；只参考模型文档，不复制源码或素材 | NumberAtom 只存粒子数 / ParticleAtom 含粒子实例；质子数决定元素；仅 10 个质子覆盖前两周期；电子先内层 2 再外层 8；可切换电子云模型；半衰期 >100 亿年判稳定，不稳定核不裂解 | 模型工具周期表 / 原子结构：点击元素呈现质子数、2/8 排布、常见化合物；后续电子云小开关；结构化学专题 | 已观察待落地 |
| PhET Molecule Shapes（模型 / 实现文档） | phet-source-v11/molecule-shapes__doc_model.md；molecule-shapes__implementation-notes.md | PhET 公开仿真；只参考模型文档，不复制源码或素材 | 空间位数 = 成键数 + 孤对电子数；孤对电子先填且排斥更大；五配位三角双锥：径向 1–3 / 轴向 1–2；Model 视图为简化弹簧 + 斥力动画；Real 视图取 PubChem 最佳键角；每帧 SVD 回归最匹配理想构型 | 模型工具 VSEPR 2D 投影：孤对电子占位、键角标签、模型/实测双视图候选；结构化学专题 | 已观察待落地 |
| PhET Gene Expression Essentials（模型 / 实现文档） | phet-source-v11/gene-expression-essentials__doc_model.md；gene-expression-essentials__implementation-notes.md | PhET 公开仿真；只参考模型文档，不复制源码或素材 | 简化边界：类原核、基因 <100 bp、核糖体预组装、不显示氨基酸/tRNA/折叠；AttachmentStateMachine：未附着 → 移向附着位 → 已附着；每个附着位单分子独占；多细胞屏用转录因子水平、聚合酶亲和力等参数产生表达差异 | 生物模型（DNA / 蛋白质 / 中心法则）：简化声明、单占位附着动画候选；遗传专题情境题 | 已观察待落地 |
| LabXchange 虚拟实验笔记本 | 无本地快照（公开网页观察；URL 与结论记录于 专题2.0/逆向拆解-开源产品与实验方法-20261219.md） | 公开教学网站；只提炼流程结构，不转载页面素材 | 七段式记录本：Context → Materials → Predictions → Protocol → Results → Reflection → Summary；先预测后实验、结果与预测对照；文本难度 1–3 级；Restart step；步骤打勾只表示完成、不代表正确；实验设计 input → technique → output 链 | 实验室 v1.1.0 先预测交互（已落地）；教练深读七段式结构（候选） | 已观察并落地（先预测） |
| OpenStax 教材章节结构 | 无本地快照（公开教材观察；Physics_-_WEB.pdf 与 biology-2e 章节结构） | 开放教材；只借鉴章节骨架，不搬运正文 | Introduction → 编号小节；每节列 Learning Objectives；Key Terms / Section Summary / Key Equations；Chapter Review / Test Prep | 专题 2.0 蓝图：核心问题（学习目标）→ 主线链 → 方法/公式 → 真题锚点 → 复盘 → 缺口 | 已观察并落地（设计） |

### 2.7 化学结构输入与面板交互参考（v0.7）

| 来源 | 本地证据 | 许可 / 证据 | 可复用能力 | 产品落点 | 状态 |
| --- | --- | --- | --- | --- | --- |
| dsh-chem（DSH 化学绘图插件） | 无本地快照（公开仓库 README、docs/UI-SPEC.md、docs/ELEMENT-UX.md 观察） | MIT；只借鉴交互与信息架构，不复制代码/词表/文档正文 | SMILES 作为确定结构输入；命名四段 + 名称回读比 InChIKey；满价原子拒绝加键并解释原因；原子卡片 → 编辑器 → 元素选择器三层交互；380px 窄栏优先、100ms 三态反馈、失败给“为什么 + 怎么办”；17 工具常驻约 3.4k token 的成本提示 | v1.2.0 模型结构卡（已落地）；v1.3.0 模型摘要条、结构/名称直达（本地别名表，未命中不猜测）、拼分子价键自检（已落地）；v1.4.0 全局 Ctrl+K 命令面板（页面/模型/反应/元素/实验卡，本地最近访问，实验卡 #exp-<id> 深链）；候选：完整 IUPAC 命名回读、模型摘要问题数、命令别名与最近排序 | 已观察并落地（v1.4.0 命令面板） |

### 2.8 分子多表征与表示法讲堂参考（v1.5.0）

| 来源 | 本地证据 | 许可 / 证据 | 可复用能力 | 产品落点 | 状态 |
| --- | --- | --- | --- | --- | --- |
| NGL Viewer | 无本地快照（公开 API Manual 与 Bioinformatics 2018 34(21):3755 论文观察） | 需核对 LICENSE；仅借鉴公开表示法分类与元素着色，不复制代码/素材 | spacefill / ball+stick / licorice / line / point；按元素着色与半径调节；电子密度 / 静电势体渲染（候选）；晶体晶胞 / 生物组装实例化（候选） | v1.5.0 落地 Canvas 2D 球棍 / 比例 / 棍状 / 半透明叠层四表示法与表示法讲堂；体渲染与晶胞暂不引入 | 已观察并部分落地（v1.5.0） |
| Mol* / MolViewSpec | 无本地快照（公开文档观察） | 需核对 LICENSE；仅借鉴公开表示法分类与多 component 信息架构，不复制代码/素材 | 多 component 独立表示（蛋白 cartoon + 配体 ball-and-stick）；cartoon/backbone/ball_and_stick/line/spacefill/surface/putty；color/focus | v1.5.0 借鉴“同一对象多表示、聚焦当前表示”的信息架构用于四表示法切换与对照讲堂；大分子分层表示候选 | 已观察待评估（大分子分层表示候选） |
| Avogadro（Display Types） | Display Types 文档与 J Cheminform 2012, 4:17 公开论文观察 | Avogadro 2 文档记录 BSD-3-Clause；旧版 GPLv2；引入前必须核许可证，只借鉴交互与表示法分类 | wireframe / stick / ball-and-stick / Van der Waals(CPK) / 透明 Van der Waals + stick 叠层；另有 dipole/label/surface/orbital/hbond/axes | v1.5.0 直接落地棍状模型、叠层模型（半透明比例球 + 内部球棍）与“占位 ↔ 骨架”对照讲解；仍只作离线建模与核对 | 已观察并部分落地（v1.5.0 表示法） |
| CineMol | 无本地快照（Journal of Cheminformatics 2024 论文观察） | 需核对论文/代码许可证；仅借鉴样式枚举与 SVG 导出思路 | SpaceFilling / BallAndStick / Tube / Wireframe 样式枚举；Cartoon / Glossy 外观分级；SVG 导出 | v1.5.0 借鉴样式枚举与外观/样式分离：表示法只改几何、不改元素配色；SVG 导出候选 | 已观察待评估 |
| Jmol / JSmol 表示法指南（Biomodel / UW-Eau Claire / CLU） | 无本地快照（公开教学页观察） | 公开教学说明；仅借鉴术语与用途/局限表述，不复制图片/代码 | wireframe / sticks / ball-and-stick / spacefill(CPK) / backbone / trace / ribbon 区分；球棍不反映真实大小与形状、比例模型难看清结构；CPK 配色 | v1.5.0 表示法讲堂的术语、看什么/局限口径按公开教学说明改写为高中口径；不复制图片 | 已观察并落地（v1.5.0 讲堂） |
| TeachEngineering「Modeling Molecules」 | 无本地快照（公开教学活动观察） | 公开教学活动说明；仅借鉴教学对照框架 | 同一分子比较 VSEPR / space-filling / ball-and-stick；每种模型的 benefits / limitations；配合 Lewis 点结构 | v1.5.0 表示法讲堂采用“突出 / 局限 / 易错”对照与“二维表示不能替代三维表示”说明 | 已观察并落地（v1.5.0 讲堂） |

### 2.9 专业科研软件行为推断与二维电子式 / 结构式（v1.6.0）

| 来源 | 本地证据 | 许可 / 证据 | 可复用能力 | 产品落点 | 状态 |
| --- | --- | --- | --- | --- | --- |
| VESTA | 无本地快照（公开手册、第 12 章属性说明、中文教学文章观察） | 免费闭源；仅观察公开资料并推断交互/数据流，不复制程序 / 图标 / 晶体文件 | 球棍/空间填充/多面体/线框/棒状显示；键样式与半透明晶面；晶胞/超胞；点击读距离/键角/配位数；配位多面体 | v1.6.0 行为推断：分数坐标 + 晶胞矩阵 + 对称操作 → 超胞；距离阈值邻居 → 键/配位；凸包 + 半透明 → 多面体；v1.7.0 落地 NaCl 晶胞框 + 八面体配位多面体（体心 Cl⁻ 中心、半透明面 + 青棱 + 顶点高亮 + 非参与者淡化）+ 配位数/距离读数 + 点击离子看均摊法（1/8·1/4·1/2·1） | 已观察并部分落地（v1.5.0 + v1.6.0 + v1.7.0） |
| ChemDraw | 无本地快照（ChemDraw 21 用户手册、J Chem Educ 2019、LibreTexts Lewis 步骤观察） | 商业软件；仅观察公开手册/论文，不复制模板/界面/代码 | Lewis 点式与键线式作为同一连接图两种渲染；价态/八隅体校验与结构警告；2D Clean Up；同一分子多写法 | v1.6.0 落地二维电子式/结构式双样式；不自动推断 Lewis，10 个高频对象人工核对本地数据；讲堂说明电子式/结构式/结构简式区别 | 已观察并落地（v1.6.0） |
| PyMOL | 无本地快照（Reference Card、Beginner’s Guide、表面/静电势文章观察） | 开源/教育许可按版本核对；仅借鉴交互与配色，不复制代码/数据 | 选择集 + 多表示并存；局部原子细节 + 全局 cartoon；透明表面与静电势（负红/中白/正蓝） | v1.5.0 叠层双通道；v1.6.0 分层绘制与元素配色继承；v1.7.0 复用“焦点集合 + 其余淡化 + 点击命中”于 NaCl 八面体与离子选中；v1.8.0 复用焦点集合 + 其余淡化于金刚石四面体配位，点击命中改为归一化最近者；候选官能团高亮、静电势表面（暂缓） | 已观察并部分落地（v1.5.0/v1.6.0/v1.7.0/v1.8.0） |
| VMD | 无本地快照（VMD User’s Guide 1.8.7 观察） | 按版本核对；仅借鉴多 representation 与材质/着色分离 | 同一结构多个 representation（lines/tube/licorice/VDW/CPK/QuickSurf）；按选择独立设绘制/着色/材质 | 表示法与元素配色解耦；v1.6.0 二维分层绘制；v1.7.0 八面体配位时非参与者离子淡化 + 点击选中离子金色高亮；v1.8.0 将配位多面体与点击选中应用到金刚石晶胞；候选选中官能团高亮 + 其余淡化 | 已观察并部分落地（v1.5.0/v1.6.0/v1.7.0/v1.8.0） |
| OVITO | 无本地快照（Python Reference 3.18、CutoffNeighborFinder、Modifiers 索引观察） | 开源（按版本核对）；仅借鉴管线/邻居搜索/多面体概念，不复制代码 | 非破坏性 modifier 管线；CutoffNeighborFinder；CreateBonds(cutoff)；配位多面体（邻居凸包，半透明 + 边高亮）；PTM/CNA | NaCl 晶格用固定距离 d=step 判定离子连接（等价固定 cutoff 邻居）；v1.6.0 延续距离判定；v1.7.0 显式化 octaNeighbors（±x/±y/±z）并输出配位数 6 : 6、最近距离 282 pm、晶胞边 564 pm 读数，八面体面按 z 排序与棱高亮 | 已观察并落地（v1.6.0 推断 + v1.7.0 配位多面体/邻居读数） |

### 2.10 细胞显微视野与多学科开源参考（v2.2.0）

| 来源 | 本地证据 | 许可 / 证据 | 可复用能力 | 产品落点 | 状态 |
| --- | --- | --- | --- | --- | --- |
| cclank/cell-architecture-studio | `cell-architecture-studio/cells.ts` 22,475 B、`CellScene.tsx` 30,041 B、`RightPanel.tsx` 5,040 B、`Stage.tsx` 4,820 B、`MiniCell.tsx` 1,146 B | GitHub 公开仓库，MIT，约 1,775 stars；只学数据与信息架构，不复制 TSX/贴图/GLB/Three.js 组件 | 每细胞自带 `microscope: [{label,tone,pattern}]` 多观察模式；7 种细胞分类；大视野 + 侧栏结构说明；参数化细胞器几何 | `lab-scope.js`：三细胞内嵌 `schema/light/tem` 三档，同一细胞身份切换；`#modelScopePick` 说明条；电镜灰阶 + 光镜明场/染色；`Model` 页仍为 Canvas 2D 零依赖 | 已观察并落地（v2.2.0） |
| Xooter/Open-Microcosm | 未留存（GitHub 公开元数据与 README 观察） | GPL-3.0，约 23 stars；不引入代码 | 微观生态/细胞结构叙事 | 后续细胞图鉴候选 | 候选待核验 |
| Memovoff/microscope | 未留存（GitHub 公开元数据与 README 观察） | MIT | 显微镜镜头切换与观察交互 | 显微视野交互候选 | 候选待核验 |
| nickstergis/sem-simulator | 未留存（公开仓库观察） | 无许可证；不引用代码与素材 | 扫描电镜表面成像模拟 | 仅方向登记（未采用） | 仅行为参考 |
| giovannilucarusso-ui/Microalgae-3D-Atlas | 未留存（公开仓库观察） | MIT | 微藻三维图鉴与标本卡片 | 2.5D 图鉴后续候选 | 候选待核验 |
| cagrimertbakirci/periodum | 未留存（公开仓库观察） | OSL-3.0，约 403 stars；不复制代码 | 周期表筛选、分类着色、元素属性面板、搜索 | 模型页周期表交互后续候选 | 候选待核验 |
| SeanWong17/Future-Style-Periodic-Table | 未留存（公开仓库观察） | MIT，约 700 stars | 元素详情卡、趋势高亮、视觉呈现 | 模型页周期表后续候选 | 候选待核验 |
| kazuhikoarase/simcirjs | 未留存（公开仓库观察） | MIT，约 305 stars | 元件符号、拖放布线、即时仿真 | 电路进阶台候选 | 候选待核验 |
| jsxgraph/jsxgraph | 未留存（公开仓库观察） | LGPL-3.0，约 1,529 stars；不链入运行时 | 拖点/滑块、对象依赖图、函数与坐标联动 | 数学/物理联动实验台候选 | 候选待核验 |
| 4mser/bn-lab-simulations | 未留存（公开仓库观察） | MIT，约 40 stars，约 40 个物理/数学实验 | 小型仿真实验卡片组织与参数面板 | 实验目录扩展候选 | 候选待核验 |
| isaac-mason/crashcat | 未留存（公开仓库观察） | MIT，约 481 stars | 2D 刚体碰撞与约束 | 力学台候选 | 候选待核验 |
| GlebShulga/molviewer | 未留存（公开仓库观察） | MIT | 分子查看与表示法切换 | 3D 成本高暂缓；已有 Canvas 四表示法 | 候选待核验 |
| alexriss/ChemfilesViewer.jl | 未留存（公开仓库观察） | GPL-3.0；只作离线思路 | 多格式分子/晶体文件浏览与分层 | 离线数据结构参考 | 仅行为参考 |
| vijaymasand/PyChem-Pro | 未留存（公开仓库观察） | 仓库标注 NOASSERTION，许可待逐项核验 | 化学计算/可视化聚合面板 | 许可不明，不引用素材 | 候选待核验 |
| Mathemagical-Community/Mathemagical.js | 未留存（公开仓库观察） | MIT | 数学可视化组件与动画解释 | 数学实验台候选 | 候选待核验 |
| d12/QuickPlotJS | 未留存（公开仓库观察） | MIT | 快速二维绘图、坐标与采样 | 函数绘图候选 | 候选待核验 |

> 专业软件行为推断：ImageJ/Fiji、CellProfiler（显微图像分析）、SerialEM、DigitalMicrograph（电镜采集）只据公开资料提炼“视野主窗 + 标本/倍率信息条 + 比例尺 + 侧栏说明”的共性界面与灰度成像口径；未复制任何软件界面、图标或代码。CellPACK/CellPAINT/CellVIEW 只学细胞剖面层次与大分子拥挤感表达，不复制资产。详见 `逆向拆解-细胞显微视野与多学科开源参考-20261220.md`。

### 2.11 科学依据与气体分子动理论来源（v2.21.0）

| 来源 | 本地证据 | 许可 / 证据 | 可复用能力 | 产品落点 | 状态 |
| --- | --- | --- | --- | --- | --- |
| OpenStax College Physics 2e · 13.4 Kinetic Theory | `E:\Projects\rea\references\v2.21.0-权威来源核对.md`；公开页面核对 | 开放教材（CC BY）；只引用概念、公式与链接，不复制正文/图片 | 平均平动动能与温度关系、方均根速率、Maxwell–Boltzmann 速率分布、器壁碰撞解释压强 | `lab-basis.js` 气体模型假设与边界；`kinetic` 模型公式与读数 | 已观察并落地（v2.21.0） |
| OpenStax Chemistry 2e · 9.5 / 9.2 / 4.2；Biology 2e · 5.2 | 同上来源核对记录 | 开放教材（CC BY）；只提炼假设、定律与边界 | KMT 五条假设、`pV = nRT`、反应分类、被动运输与扩散 | 14 个实验与 24 个模型的“模型假设 / 适用边界 / 易混点” | 已观察并落地（v2.21.0） |
| PhET Gas Properties + Teacher Guide（HTML5） | 同上；教师指南 PDF 核对“Model Simplifications” | PhET 公开仿真与教师指南；只参考行为与模型边界，不复制代码/图标/素材 | 粒子数 / 温度 / 体积控制；硬球碰撞；忽略分子间作用力；轻 4 AMU / 重 28 AMU；压强由理想气体定律推导；压力表与压力噪声边界 | `kinetic` 参数（T/V/N、速度矢量、速率分布）、`p = nRT/V`、墙碰撞“示意”边界与模型卡片 | 已观察并落地（v2.21.0） |
| PhET States of Matter / Projectile Motion / CCK: DC / Acid-Base Solutions / Under Pressure | 同上来源核对记录 | PhET 公开仿真；只参考公开行为 | 物态粒子分布、轨迹与矢量、串并联电表、酸碱粒子与 pH、流体压强 | 实验与模型依据来源；States of Matter 作为物态 / 相变后续候选 | 已观察并落地（依据来源）；其余候选 |
| PhET Research；Wieman, Adams & Perkins (2008)；Chi & Wylie (2014) ICAP | 同上来源核对记录；DOI 公开页 | 公开研究页面与论文摘要；只提炼设计原则，不复制图表或正文 | 动态可控视觉环境、主动操作、由简到繁、科学正确性校验；主动 < 建构 < 交互 | 模型“适用边界 / 常见误读”与实验“先预测”相互呼应；信息层与内容层分离 | 已观察并落地（v2.21.0 设计口径） |
| NIST Chemistry WebBook / PubChem / IUPAC CIAAW | 见来源核对记录中的官方入口 | 权威公开数据库 / 国际标准；只引用链接与口径 | 热化学 / 分子理化数据索引、化合物结构信息、标准原子量 | 化学与晶体模型边界；后续离线数据核对入口 | 已观察并登记（依据来源） |

> 复用边界：本轮仅阅读公开网页 / PDF 摘要，不下载或复制第三方代码、图片、字体、音频；`lab-basis.js` 文本为原创整理，来源链接仅作为外链与核对依据。详见 `E:\Projects\rea\references\v2.21.0-权威来源核对.md` 与 `docs/科学依据与气体分子动理论-v2.21.0.md`。

### 2.12 题图转模拟与力学直接操纵参考（v2.22.0）

| 来源 | 本地证据 | 许可 / 证据 | 可复用能力 | 产品落点 | 状态 |
| --- | --- | --- | --- | --- | --- |
| Augmented Physics（Gunturu 等，UIST 2024，`https://arxiv.org/abs/2405.18614`） | 公开论文摘要与公开页面核对 | 论文预印本；只阅读摘要与公开描述，不复制代码、图表或正文 | 静态题图作画布底图；对象提取与运动路径；双向直接操纵；参数可视化；题图与模拟叠加 | `phy-problem.js`：题图在右侧缩略预览，默认不叠底；点按后按 10%–60% 浓度叠加冷色参考线稿；不引入浏览器端分割模型，读图由对话侧输出 `lab-problem-spec/v1` JSON；同屏主场景 + FBD + 连续积分 | 已观察并落地（v2.22.0） |
| PhET Ramp: Forces and Motion（`https://phet.colorado.edu/en/simulations/ramp-forces-and-motion`） | 公开仿真页面行为观察 | PhET 公开仿真；仅行为与信息架构参考 | 同屏受力箭头与运动；直接拖动施力；倾角与摩擦即时联动；合外力显示 | 斜面 / 水平面 / 传送带 / 滑轮 / 抛体五类模型；F 箭头拖动改 F；滑块、自然语言口令与直接操纵共用同一状态 | 已观察并落地（v2.22.0–v2.23.0） |
| PhET Forces and Motion: Basics（`https://phet.colorado.edu/en/simulations/forces-and-motion-basics`） | 公开仿真页面行为观察 | PhET 公开仿真；仅行为参考 | 水平面施力与摩擦方向对照；静摩擦 / 滑动切换；平衡判定 | 水平面模型：先判 `|D| ≤ μs N`；传送带模型：摩擦方向由相对速度 v_rel = v − v带 判定，共速后 f = 0；Okabe-Ito 颜色（G 橙 / N 天蓝 / f 黄 / F 朱红） | 已观察并落地（v2.22.0–v2.23.0） |
| OpenStax College Physics 2e · 5.1 Friction（`https://openstax.org/books/college-physics-2e/pages/5-1-friction`） | 公开教材页面核对 | CC BY 4.0；只引用概念、公式与链接 | 静摩擦上限 `f_s ≤ μs N`、动摩擦 `f_k = μk N` 分阶段；正交分解；理想化边界 | `analyze()` 斜面沿面 / 垂面分解、静摩擦平衡判定、方程与模型边界 | 已观察并落地（v2.22.0） |
| Physlet Physics 3E（ComPADRE，`https://www.compadre.org/Physlets/`） | 公开页面核对 | 免费教学资源；只借鉴资源组织与一页一概念 | 一页一概念、参数化交互画布、Illustration / Exploration / Problem 三类资源 | 物理演示页第 5 个子页签 `#problem`；信息卡与教练 5 步流程 | 已观察并落地（v2.22.0） |

> 复用边界：本轮只阅读公开网页与论文摘要，不下载、不复制第三方代码、图片、字体或音频；`phy-problem.js` / `phy-problem.css` 为原创实现。详见 `docs/题图转模拟-v2.22.0.md` 与 `docs/传送带模型-v2.23.0.md`。

### 2.13 传送带模型参考（v2.23.0）

| 来源 | 本地证据 | 许可 / 证据 | 可复用能力 | 产品落点 | 状态 |
| --- | --- | --- | --- | --- | --- |
| 2.12 已登记 PhET Forces and Motion: Basics / Ramp: Forces and Motion | 公开仿真行为观察 | 仅行为参考 | 摩擦力方向随相对运动变化；共速后摩擦消失；同屏受力箭头与运动 | `analyzeConveyor / stepConveyor / drawConveyorScene`：v_rel = v − v带 判摩擦方向，a = ±μg，共速后 f = 0 随带匀速，左右端离带；共速时间 / 位置 / 相对位移读数 | 已观察并落地（v2.23.0） |
| 2.12 已登记 OpenStax College Physics 2e §5.1 Friction | 公开教材页面核对 | CC BY 4.0；只引用概念与公式 | 动摩擦 `f_k = μk N`；滑动摩擦方向与相对运动相反；理想化边界 | 传送带滑动阶段 f = μmg、N = mg；模型边界注明质点、带面水平、带速恒定、离带即结束 | 已观察并落地（v2.23.0） |

## 3. 已写逆向拆解文档

| 文档 | 覆盖来源 | 位置 |
| --- | --- | --- |
| `逆向拆解-专业实验室软件.md` | PhET 平抛 / 酸碱 / 分子形状 / 配平 / 拼分子、3Dmol.js、Kekule.js、ChemCollective | 收件箱专题化目录；开源仓库 `docs/` 同步 |
| `逆向拆解-PhET分子形状.md` | 通用模型与真实分子、电子域、孤对电子、降级提示 | 收件箱专题化目录 |
| `逆向拆解-ChemCollective溶液台.md` | 试剂架、实验台、操作流、反馈层、任务层 | 收件箱专题化目录 |
| `逆向拆解-开源电路与限量反应参考.md` | PhET CCK DC、PhET RPL、CircuitJS1；含证据计数、落地映射与许可结论 | 收件箱专题化目录；开源仓库 `docs/` 同步 |
| `逆向拆解-v0.9.9-读数放大镜与开源参考.md` | 读数规范核对（量筒/滴定管/容量瓶）；PhET Molarity 模型、PhET Projectile Motion 文档、PhET States of Matter / Under Pressure 快照；Tracker TapeMeasure/Ruler 源码模式；量筒放大镜落地 | 收件箱专题化目录 `实验室开源包/docs/`；开源仓库 `docs/` 同步 |
| `读数规范速查.md` | 学生/教师可查的量筒、滴定管、容量瓶读数规范与误差方向表 | 收件箱专题化目录 `实验室开源包/docs/`；开源仓库 `docs/` 同步 |
| `逆向拆解-v1.0.0-多轨迹对照与交互读数.md` | 平抛多轨迹对照（PhET 模型文档落地：5 条上限、参数签名去重、清空/列表）；量筒放大镜视线滑块与视差计算公式 | 收件箱专题化目录 `实验室开源包/docs/`；开源仓库 `docs/` 同步 |
| `逆向拆解-dsh-chem-化学结构输入与面板交互-20261219.md` | dsh-chem：SMILES 结构输入、命名回读、价键拒绝、三层原子交互、窄栏优先；v1.2.0 落地结构卡，v1.3.0 落地摘要条 / 结构直达 / 拼分子价键自检，v1.4.0 落地 Ctrl+K 命令面板 | 收件箱 `专题2.0/`；开源仓库 `docs/` 同步 |
| `逆向拆解-分子多表征与表示法讲堂-20261219.md` | NGL / 3Dmol.js / Mol* / Avogadro / CineMol / Jmol 指南 / PhET Build a Molecule / TeachEngineering；v1.5.0 四表示法切换与表示法讲堂 | 收件箱 `专题2.0/`；开源仓库 `docs/` 同步 |
| `逆向拆解-专业科研软件行为推断与二维电子式-20261219.md` | VESTA / ChemDraw / PyMOL / VMD / OVITO 公开资料观察与 clean-room 行为推断；v1.6.0 二维电子式/结构式双样式、NaCl 离子式与讲堂扩展；v1.7.0 续：NaCl 晶胞框、八面体配位、配位数/均摊法点击读数与验证；v1.8.0 续：金刚石型晶胞、正四面体配位、C 原子均摊点击读数与验证；候选离子式高亮/官能团高亮 | 收件箱 `专题2.0/`；开源仓库 `docs/` 同步 |
| `逆向拆解-细胞显微视野与多学科开源参考-20261220.md` | cell-architecture-studio（MIT）结构拆解；Open-Microcosm、microscope、sem-simulator、Microalgae-3D-Atlas、simcirjs、jsxgraph、periodum、Future-Style-Periodic-Table、molviewer、ChemfilesViewer.jl、PyChem-Pro、bn-lab-simulations、crashcat、Mathemagical.js、QuickPlotJS 多学科候选；ImageJ/Fiji、CellProfiler、SerialEM、DigitalMicrograph 等公开行为推断；v2.2.0 细胞显微视野落地映射 | 收件箱 `实验室开源包/docs/`；`E:\Projects\rea\references\`；开源仓库 `docs/` 同步 |
| `专注演示剧场与轻量热区-v2.20.0.md` | PhET（画布干净、常驻控件小、提示按需展开）、tldraw（小注释锚点、悬停 / 点选才显示详情）、Figma / Miro（演示 / 专注模式隐藏 chrome 但保留可呼出检查器）公开行为观察；v2.20.0 落地 14 实验专注剧场、9 板块 1–6 张便签墙、30px 热区 + 7px 静默小点 + 18px 悬停 i；未复制任何第三方代码 / 图标 / 截图 | 收件箱 `实验室开源包/docs/`；开源仓库 `docs/` 同步 |
| `题图转模拟-v2.22.0.md` | Augmented Physics（arXiv:2405.18614）、PhET Ramp / Forces and Motion: Basics、OpenStax College Physics 2e §5.1、Physlet Physics 3E；v2.22.0 协议 `lab-problem-spec/v1`、四类力学模型、题图预览与可选参考线稿、拖动 F、自然语言口令、教练与信息抽屉接入 |
| `传送带模型-v2.23.0.md` | 沿用题图转模拟参考来源（PhET Forces and Motion: Basics、OpenStax College Physics 2e §5.1）；v2.23.0 传送带相对滑动与共速、题干解析、口令与拖动、FBD 标签避让、移动端便签默认收起 | 收件箱 `实验室开源包/docs/`；开源仓库 `docs/` 同步 |

## 4. 后续候选库与软件（未全部留存源码）

### 4.1 可运行库候选

| 项目 | 方向 | 许可待核 | 落点候选 | 备注 |
| --- | --- | --- | --- | --- |
| Three.js | WebGL 三维场景、晶胞框、配位多面体、超胞、晶体标签 | 文档记录 MIT；引入前补许可证与体积 | 模型工具 3D 层、晶体实验台 | 3Dmol.js 不擅长的自定义几何可用它补足 |
| cannon-es | 2D / 3D 刚体物理、碰撞、弹簧约束 | 文档记录 MIT；待核 | 力学进阶台、弹簧 / 碰撞演示 | 当前力学台为自写运动学模型 |
| Matter.js | 轻量 2D 物理沙盒 | 文档记录 MIT；待核 | 2D 碰撞、杠杆、滑轮备选 | 只作轻量 2D 备选 |
| NGL Viewer | 大型生物大分子 / 轨迹可视化 | 文档记录 MIT；待核 | 生物大分子高级模型 | v1.5.0 已借鉴其表示法分类；运行时本身未引入 |
| Mol* | 现代 Web 大分子查看器 | 文档记录 MIT；待核 | 未来大分子查看 / 结构选择 | v1.5.0 借鉴多表示信息架构；React / 类型依赖较重，首期不引入 |
| RDKit | SMILES 解析、构象、子结构、描述符 | 文档记录 BSD；待核 | 离线分子数据生产 / 校验 | 只进离线管线，不进浏览器运行时 |
| Open Babel | 分子格式转换、结构分析 | 文档记录 GPLv2；待核 | 离线 SDF / XYZ / CIF 转 JSON | GPL 工具不链入分发产品 |
| Avogadro | 分子 / 晶体 / 生物分子建模 | Avogadro 2 文档记录 BSD-3-Clause；旧版 GPLv2；待核 | 离线搭结构、导坐标、核对键长键角 | v1.5.0 已借鉴 Display Types 的棍状/叠层表示法；仍只作离线建模与核对 |
| Jmol / JSmol | 分子 / 晶体查看、脚本、多语言 | 文档记录 LGPL；待核 | 晶体 / 材料查看备选 | v1.5.0 已借鉴其表示法术语与局限说明；体积与脚本体系偏重，不引入 |

### 4.2 专业软件 / 离线校验参考

| 软件 | 方向 | 复用边界 |
| --- | --- | --- |
| Tracker | 视频追踪、质点模型、模型叠加视频、图表拟合；`TapeMeasure.java` / `Ruler.java` / `CoordAxes.java` 已留存 | 借鉴“实测轨迹 → 数据表 → 图像 → 拟合”流程与只读量尺、自适应精度；GPL-3.0 源码不复制进产品；已落地读数精度格式 |
| VESTA | 晶胞、超胞、配位多面体、晶面、电子密度、键搜索 | 晶体交互重要参照；闭源免费，只观察公开资料并做行为/数据流推断，不复制代码 / 资源；v1.7.0 已落地 NaCl 晶胞框 + 八面体配位 + 均摊法点击读数；v1.8.0 落地金刚石型晶胞 + 正四面体配位 + C 原子均摊点击读数 |
| ChemDraw | Lewis 点式 / 键线式、价态校验、2D 布局 | 商业软件；只借鉴双表示与校验思路；v1.6.0 已落地二维电子式/结构式 |
| PyMOL | 选择集 + 多表示 + 透明表面 + 静电势 | 只借鉴信息架构与配色；v1.5.0/v1.6.0 已部分落地 |
| VMD | 多 representation、材质/着色分离 | 只借鉴信息架构；v1.5.0/v1.6.0 已部分落地 |
| OVITO | 非破坏性管线、cutoff 邻居、配位多面体 | 只借鉴概念；v1.7.0 已落地基于 cutoff 邻居的配位数读数与八面体配位多面体；v1.8.0 以 d=√3/4·a 自动生成 16 条 C—C 键并从键表取内部 C 的 4 个近邻绘制正四面体 |
| Algodoo | 2D 物理沙盒、弹簧、铰链、电机、光学 | 只借鉴直接操纵与即时图像；不嵌入、不复制资源 |
| GeoGebra | 动态几何 / 代数 / 函数 / 表格联动 | 借鉴滑块控制变量与对象联动；不引入其素材 |
| DWSIM | 稳态 / 动态化工流程模拟 | 仅化工拓展时参考单元操作—物流—参数流程 |
| LAMMPS / GROMACS / OpenMM / NAMD | 分子动力学、材料 / 粒子模拟 | 离线生成轨迹或验证粒子模型；高中用轻量 2D 粒子模型讲热运动 / 扩散 |
| Cantera | 化学动力学、热力学、平衡、输运 | 离线校验反应速率 / 平衡数据；前端用规则或简化模型 |
| Gaussian / ORCA / GAMESS / Psi4 / PySCF 等 | 量子化学几何优化、能量、轨道 | 只作少量数据离线核对；不嵌入 |
| COMSOL / ANSYS / Multisim / LabVIEW | 多物理场、有限元、电路、测控 | 只学工作流：几何 → 材料 / 参数 → 边界 → 求解 → 后处理；不引入体量与授权 |

### 4.3 交互范式 / HCI 公开行为参考

| 来源 | 方向 | 复用边界 |
| --- | --- | --- |
| PhET Interactive Simulations（https://phet.colorado.edu/） | 仿真画布保持干净；常驻控件小、可发现；提示按需展开；先操作再解释 | 只观察公开仿真与文档的界面信息架构；不复制仿真代码、图标、截图或素材；v2.20.0 落地静默热区与专注工具栏 |
| tldraw（https://github.com/tldraw/tldraw） | 画布注释用小锚点，点选 / 悬停才展开详情卡片；画布操作不被常驻面板打断 | 只借鉴小型锚点 + 渐进披露；不引入其 SDK、代码或素材；v2.20.0 落地 30px 热区 / 7px 静默点 / 18px 悬停 “i” |
| Figma / Miro 演示与专注模式（https://www.figma.com/ 、https://miro.com/） | 演示时隐藏多余 chrome，保留可随时呼出的检查器 / 参数面板 | 商业软件，仅观察公开可见交互范式；不复制界面、图标或代码；v2.20.0 落地操作台抽屉与 N / C 快捷键 |

## 5. 许可与交付底线

1. **产品运行态**优先 MIT / BSD 等宽松许可；引入前必须在本地包补齐许可证文本、版权声明与依赖清单。
2. **GPL / LGPL 项目**只作 CLI、离线数据生产或结构参考；不把 GPL 源码、派生资源复制进产品包；如需直接复用，先单独评估许可证兼容性。
3. **闭源免费 / 商业软件**只观察公开可见的工作流、信息架构和交互范式；不绕过访问控制、不抓取登录数据、不复制代码、图标、模型、音频、题库或专有文本。
4. **本地证据**留在 `E:\Projects\rea\references\`；开源仓库 `docs/` 只放逆向拆解结论与截图，不放大第三方快照包。
5. 每个模型 / 实验必须记录来源、精度等级（理想化 / 实验值 / 文献值）与近似说明；教材、权威数据库和代码输出冲突时，先登记，终判归用户。

## 6. 后续增补流程

1. 先在本表登记：来源、URL、本地证据路径、许可核验状态、候选落点。
2. 下载或观察后补：结构证据、交互模式、已落地 / 待落地、未复刻边界。
3. 已形成稳定模式的内容，再沉淀进 `skills/lab-interactive-builder/SKILL.md` 与实验室工作流。
4. 打包前核对：第三方素材未进 `dist/`；许可证声明齐全；测试 `errors=[]` 并截图留证。
