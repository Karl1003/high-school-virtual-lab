(function(){
  'use strict';
  if(!document.getElementById('view-phy') && !document.getElementById('view-chem') && !document.getElementById('view-bio')) return;
  if(document.getElementById('coachDock')) return;

  var catalog=(window.LAB_CATALOG&&window.LAB_CATALOG.labs)||[];
  function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
  function q(sel,root){return (root||document).querySelector(sel)}
  function qa(sel,root){return Array.prototype.slice.call((root||document).querySelectorAll(sel))}
  function click(sel){var el=q(sel); if(el && !el.disabled){el.click(); return true} return false}

  /* ================= 实验定义：热区、名称、速查映射 ================= */
  var LABS={
    'phy:incline':{
      name:'斜面小车 · 探究加速度与力、质量的关系', catalog:'WL-07', host:'#phy-incline .canvas-wrap',
      hots:[
        {x:58,y:48,title:'长木板（斜面）',text:'倾角 θ 决定重力沿斜面的分力 mg·sinθ；垫高木板即可改变倾角。考点：必须平衡摩擦力（垫木块）或按 μ 计算摩擦，tanθ ≤ μ 时小车静止。',tags:['斜面','受力分解']},
        {x:17,y:71,side:'right',title:'小车（质量 m）',text:'质量 m 在 a = g(sinθ − μcosθ) 中被约去：同一斜面上质量不同的车加速度相同（忽略阻力变化）。考点：m 只影响拉力/摩擦的绝对值，不改变加速度表达式。',tags:['控制变量','牛顿第二定律']},
        {x:40,y:36,side:'right',title:'打点计时器 · 纸带',text:'使用 4～6 V 低压交流电源，先接通电源再释放小车；纸带每 0.02 s 打一点，每 5 个间隔取一个计数点（T = 0.1 s）。用逐差法或 v-t 图像求加速度。',tags:['打点计时器','逐差法']},
        {x:80,y:82,side:'left',title:'终点与位移',text:'画布把 3.2 m 斜面按比例映射。真实实验需用刻度尺测位移、用纸带求速度；v-t 图线斜率即加速度，图线与纵轴交点对应初速度。',tags:['图像拟合','匀变速直线运动']}
      ]
    },
    'phy:spring':{
      name:'探究弹簧弹力与形变量的关系', catalog:'WL-04', host:'#phy-spring .canvas-wrap',
      hots:[
        {x:27,y:45,side:'right',title:'铁架台 · 悬挂',text:'弹簧应竖直悬挂、静止后再读数，避免指针与刻度尺摩擦。弹簧自重会使原长测量略有偏差，可用“挂重后减原长”或图像法减小误差。',tags:['竖直悬挂','静置读数']},
        {x:38,y:38,side:'right',title:'弹簧与弹性限度',text:'在弹性限度内 F = kx，超过限度弹簧发生塑性形变不再满足胡克定律。本实验最多挂 4 个 50 g 钩码（200 g）。',tags:['胡克定律','弹性限度']},
        {x:55,y:55,side:'left',title:'指针 · 刻度尺',text:'x 是伸长量 Δl = l − l₀，不是弹簧总长。读数时视线与指针齐平；刻度尺要与弹簧平行。',tags:['伸长量','读数误差']},
        {x:39,y:78,side:'right',title:'钩码（弹力 F = mg）',text:'每个钩码 50 g，取 g = 9.8 m/s² 时 F ≈ 0.49 N。F-x 图线是过原点的直线，斜率即劲度系数 k，单位 N/m。',tags:['F-x 图像','劲度系数']}
      ]
    },
    'phy:projectile':{
      name:'探究平抛运动的特点', catalog:'WL-09', host:'#phy-projectile .canvas-wrap',
      hots:[
        {x:12,y:74,side:'right',title:'斜槽末端 · 钢球',text:'斜槽末端切线必须水平，保证初速度沿水平方向；每次从斜槽同一位置由静止释放，保证 v₀ 相同。',tags:['初速度水平','同一位置释放']},
        {x:55,y:36,side:'left',title:'平抛轨迹',text:'水平方向不受力：x = v₀t（匀速）；竖直方向只受重力：y = ½gt²（自由落体）。消去 t 得轨迹 y = gx²/(2v₀²)，是一条抛物线。',tags:['运动的合成与分解','抛物线']},
        {x:70,y:58,side:'left',title:'频闪点（每 0.1 s）',text:'相邻频闪点水平间距相等 → 水平匀速；竖直间距差 Δy = gT² 恒定 → 竖直匀加速。用 Δy = gT² 可求 g 或判断时间间隔。',tags:['频闪照片','Δy = gT²']},
        {x:86,y:78,side:'left',title:'速度分解',text:'任意点 vx = v₀ 不变，vy = gt；合速度 v = √(v₀² + vy²)，方向与水平夹角 tanα = vy/v₀。',tags:['末速度','速度分解']}
      ]
    },
    'phy:circuit':{
      name:'电路 · 欧姆定律（串联 / 并联）', custom:'circuit', host:'#circArt',
      hots:[
        {x:13,y:53,side:'right',title:'电源（电压源）',text:'电源提供电压，是使自由电荷定向移动形成电流的原因。本台忽略内阻；串联时电源电压等于各电阻两端电压之和，并联时各支路两端电压都等于电源电压。',tags:['电压','电源']},
        {x:26,y:23,side:'right',title:'开关 S · 控制电路',text:'连接电路、改接电路时必须断开开关；闭合开关形成通路才有电流。开关断开时电路断路，电流表示数为 0，电压表也无示数。',tags:['通路','断路']},
        {x:60,y:25,side:'left',title:'定值电阻 R₁ / R₂',text:'串联：R总 = R₁ + R₂，电流处处相等，电压按电阻正比分配；并联：1/R总 = 1/R₁ + 1/R₂，各支路电压相等，干路电流等于支路电流之和。',tags:['串联电路','并联电路']},
        {x:41,y:82,side:'right',title:'电流表 A / 电压表 V',text:'电流表串联在干路测总电流，电压表并联在被测电阻两端。本台电表为理想电表：电流表内阻为 0，电压表内阻无穷大；欧姆定律 I = U / R。',tags:['电流表','电压表','欧姆定律']}
      ]
    },
    'chem:bench':{
      name:'溶液台 · 混合与现象', custom:'bench', host:'#benchArt',
      hots:[
        {x:47,y:54,title:'烧杯与溶液',text:'烧杯用于配制、加热、混合液体，加热时需垫陶土网。加入液体后观察颜色、沉淀、气泡、温度变化——现象是推断反应的证据。',tags:['烧杯','现象证据']},
        {x:38,y:64,side:'right',title:'液面与体积',text:'本台为定性演示：体积只用于计算浓度趋势，不计算限量与产率。真实实验中量取液体用量筒，读数视线与凹液面最低处相平。',tags:['量筒读数','定性实验']},
        {x:67,y:44,side:'left',title:'反应现象',text:'气泡：生成气体（如 CO₂）；蓝色絮状沉淀：Cu(OH)₂；白色沉淀：CaCO₃；温度升高：中和反应放热。写方程式时注意配平与沉淀/气体符号。',tags:['离子反应','方程式书写']}
      ]
    },
    'chem:co2':{
      name:'实验室制取 CO₂', custom:'co2', host:'#chemArt',
      hots:[
        {x:49,y:31,side:'right',title:'长颈漏斗（液封）',text:'长颈漏斗下端必须伸入液面以下形成液封，防止生成的 CO₂ 从漏斗口逸出。若用分液漏斗可控制滴加速度，但本实验常考长颈漏斗的液封。',tags:['液封','固液不加热型']},
        {x:49,y:72,side:'right',title:'锥形瓶 · 反应试剂',text:'大理石（CaCO₃）+ 稀盐酸：速率适中、便于控制；不用稀硫酸（生成微溶 CaSO₄ 覆盖表面阻止反应），不用碳酸钠粉末（反应过快）。',tags:['CaCO₃ + HCl','试剂选择']},
        {x:72,y:36,side:'left',title:'导管 · 收集装置',text:'CO₂ 密度比空气大、能溶于水且与水反应，只能用向上排空气法；导管伸到集气瓶底部，把空气从上方排尽。',tags:['向上排空气法','导管伸到底部']},
        {x:74,y:62,side:'left',title:'验满与检验',text:'验满：燃着木条放在瓶口，熄灭即满；检验：通入澄清石灰水，变浑浊。两者不可混淆。',tags:['验满','检验']}
      ]
    },
    'chem:prep':{
      name:'配制一定物质的量浓度溶液', catalog:'HX-LAB-2.10', host:'#prepArt',
      hots:[
        {x:22,y:70,side:'right',title:'电子天平 · 称量',text:'称量固体 NaCl 用电子天平（或托盘天平，精确到 0.1 g）。计算 n = cV，m = nM；误差分析：称量时物码放反、药品潮解都会影响 m。',tags:['n = cV','m = nM']},
        {x:33,y:60,side:'right',title:'烧杯 · 溶解',text:'在烧杯中加适量蒸馏水溶解，玻璃棒搅拌加速溶解；不可在容量瓶中直接溶解固体（放热、体积不准）。',tags:['溶解','玻璃棒']},
        {x:47,y:48,side:'left',title:'容量瓶 · 刻度线',text:'容量瓶只有一条刻度线，选择规格应“大而近”（配 100 mL 选 100 mL，不能选 250 mL）。使用前需检漏；定容时视线与凹液面最低处相平。',tags:['容量瓶','定容','检漏']},
        {x:47,y:64,side:'left',title:'转移与洗涤',text:'转移时用玻璃棒引流，玻璃棒下端靠在容量瓶刻度线以下；烧杯和玻璃棒用蒸馏水洗涤 2～3 次并把洗涤液全部转入容量瓶。',tags:['引流','洗涤']}
      ]
    },
    'chem:titration':{
      name:'强酸与强碱的中和滴定', catalog:'HX-LAB-11', host:'#titArt',
      hots:[
        {x:42,y:25,side:'right',title:'酸式滴定管',text:'酸式滴定管下端是玻璃活塞，盛放酸性、氧化性溶液（如 HCl、KMnO₄）；碱溶液用碱式滴定管（橡皮管+玻璃球）。使用前用待装液润洗 2～3 次。',tags:['酸式滴定管','润洗']},
        {x:42,y:41,side:'right',title:'活塞 · 控滴',text:'左手控制活塞，右手摇动锥形瓶，眼睛注视锥形瓶内颜色变化。读数精确到 0.01 mL，视线与凹液面最低处相平；初读数记 0.00 mL 而不是 0。',tags:['左手控活塞','读数 0.01 mL']},
        {x:34,y:72,side:'right',title:'锥形瓶 · 待测 NaOH',text:'锥形瓶只用水洗净，不能用待测液润洗（否则待测液溶质增多，消耗标准液体积偏大）。待测液取 20.00 mL，加 2 滴酚酞。',tags:['锥形瓶不润洗','酚酞']},
        {x:32,y:78,side:'right',title:'终点判断',text:'当滴入最后半滴标准液，红色恰好褪去且 30 s（半分钟）内不恢复原色，即达到滴定终点。半滴操作：使液滴悬而未落，用锥形瓶内壁靠下。',tags:['半滴','终点判断']}
      ]
    },
    'chem:balance':{
      name:'配平天平 · 化学方程式的配平', custom:'balance', host:'#balArt',
      hots:[
        {x:50,y:14,side:'right',title:'横梁与指针',text:'天平平衡代表左右两边总质量相等，即反应前后各元素原子种类、数目不变（质量守恒定律的微观解释）。指针偏向哪边，哪边原子总质量更大。',tags:['质量守恒定律','天平平衡']},
        {x:18,y:56,side:'right',title:'左盘 · 反应物',text:'配系数先找原子种类多、原子个数复杂的化学式入手。例如 Fe₂O₃ + CO → Fe + CO₂，先由 Fe₂O₃ 的 3 个 O 确定需要 3 个 CO。',tags:['配平顺序','反应物']},
        {x:82,y:56,side:'left',title:'右盘 · 生成物',text:'只能改化学式前面的系数，绝不能改右下角的角标。改完角标等于换了一种物质，方程式就错了。',tags:['系数与角标','生成物']},
        {x:50,y:88,side:'left',title:'原子计数卡 · 自检',text:'检查顺序：每种元素左右原子数逐一相等 → 系数化为最简整数比（互质） → 补沉淀↓、气体↑和反应条件。',tags:['原子守恒','最简整数比']}
      ]
    },
    'chem:limit':{
      name:'限量反应台 · 过量与剩余计算', custom:'limit', host:'#limitArt',
      hots:[
        {x:16,y:52,side:'right',title:'电子天平 · 投料称量',text:'投料总质量 = Σ n·M（m = n × 摩尔质量）。反应前后元素种类、原子个数不变，总质量守恒；但生成物质量要用限量反应物来算，不能拿过量物的量直接算。',tags:['摩尔质量','质量守恒']},
        {x:32,y:56,side:'left',title:'烧杯 · 反应容器与现象',text:'溶液中的置换/复分解反应：看气泡、沉淀、颜色变化。铁与 CuSO₄ 溶液反应，蓝色变浅绿并析出红色 Cu；Na₂CO₃ 与盐酸产生 CO₂ 气泡；Al 与盐酸产生 H₂。',tags:['实验现象','限量反应物']},
        {x:82,y:47,side:'left',title:'试剂瓶 A / B · 投料比',text:'投料比不等于系数比时，先算 n(A)/ν(A) 与 n(B)/ν(B)：比值小的先耗尽，是限量反应物；比值大的过量。若两比值相等，恰好完全反应。',tags:['过量反应物','化学计量数']},
        {x:68,y:72,side:'right',title:'状态与剩余物',text:'反应完成后，剩余物只有过量反应物（限量物完全消耗）。生成气体时标准状况下 V = n × 22.4 L/mol；生成物为液体/固体时用 m = n × M。',tags:['气体摩尔体积','剩余物']}
      ]
    },
    'bio:microscope':{
      name:'高倍显微镜观察 · 洋葱表皮细胞', custom:'microscope', host:'#microArt',
      hots:[
        {x:22,y:24,side:'right',title:'目镜 10×',text:'目镜没有螺纹，越长放大倍数越小。放大倍数 = 目镜 × 物镜；本台 10× 目镜配 10× 物镜为 100×，换 40× 物镜为 400×。',tags:['目镜','放大倍数']},
        {x:22,y:54,side:'right',title:'物镜与转换器',text:'物镜有螺纹，越长放大倍数越大；转动转换器听到“咔”声表示镜头到位。换高倍镜前必须先在低倍镜下把目标移到视野中央。',tags:['物镜','转换器']},
        {x:22,y:76,side:'right',title:'反光镜与光圈',text:'对光：低倍物镜对准通光孔，遮光器选较大光圈，左眼注视目镜并转动反光镜看到明亮圆形视野。高倍镜视野较暗，可换大光圈或凹面镜。',tags:['对光','光圈']},
        {x:89,y:30,side:'left',title:'视野与倒像',text:'显微镜成倒像（上下左右均颠倒）：物像偏哪，装片向哪移。高倍镜下细胞大、数目少、视野暗；单行细胞数目 ÷ 倍数，充满视野 ÷ 倍数²。',tags:['倒像','高倍镜']}
      ]
    }
  };

  var CUSTOM={
    bench:{
      title:'溶液台：混合与现象', book:'化学 · 必修第一册', ch:'离子反应与典型反应', type:'交互实验', rtype:'复分解反应 / 中和反应',
      purpose:['通过混合不同试剂，观察复分解反应与中和反应的现象。','学会根据现象书写离子方程式、判断反应类型。'],
      essence:'溶液中离子结合生成沉淀、气体或水使离子浓度减小，复分解反应得以发生；中和反应本质是 H⁺ + OH⁻ = H₂O 并放热。',
      points:['离子方程式书写：强电解质拆成离子，沉淀/气体/水保留化学式','常见现象与离子对应：气泡→CO₂；蓝色絮状沉淀→Cu(OH)₂；白色沉淀→CaCO₃','中和反应放热：温度升高，HCl + NaOH → NaCl + H₂O','CuSO₄ 溶液稀释：蓝色变浅，属于物理变化'],
      traps:['把 CuSO₄ 稀释误判为化学反应','写离子方程式时把 Cu(OH)₂、CaCO₃ 拆成离子','忽略“溶液颜色变浅”不等于发生反应'],
      why:'复分解反应的本质是溶液中离子结合生成沉淀、气体或水，使离子浓度减小；中和反应的本质是 H⁺ + OH⁻ = H₂O 并放热。',
      steps:['选择试剂（点击右侧试剂架）','设定量取体积（1–20 mL）','加入烧杯，观察现象与颜色变化','记录方程式与主要微粒','清洗烧杯，进行下一组实验'],
      equip:['250 mL 烧杯','量筒','胶头滴管','玻璃棒','试管','酒精灯'],
      materials:['稀盐酸 HCl','NaOH 溶液','Na₂CO₃ 溶液','CuSO₄ 溶液','CaCl₂ 溶液','NaCl 溶液','蒸馏水'],
      see:'加入试剂后出现气泡、沉淀、颜色变化或温度变化。'
    },
    co2:{
      title:'实验室制取 CO₂', book:'化学 · 必修第一册', ch:'常见气体的实验室制法', type:'交互实验', rtype:'复分解反应',
      purpose:['实验室制取并检验 CO₂，掌握固液不加热型发生装置与向上排空气法。','学会根据气体密度、溶解性选择收集方法与验满、检验操作。'],
      essence:'CaCO₃ 与稀盐酸反应生成 CO₂，CO₂ 密度比空气大且能溶于水并与水反应，故用向上排空气法收集；燃着木条验满，澄清石灰水检验。',
      points:['反应原理：CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂↑','发生装置：固液不加热型，长颈漏斗下端液封','收集方法：向上排空气法，导管伸到集气瓶底部','验满：燃着木条放瓶口；检验：通入澄清石灰水','不用稀硫酸、不用碳酸钠粉末的原因'],
      traps:['长颈漏斗下端未伸入液面下，气体从漏斗口逸出','用向下排空气法或排水法收集 CO₂','把燃着木条伸入瓶内验满','用稀硫酸代替稀盐酸'],
      why:'CaCO₃ 与稀盐酸反应速率适中、便于控制；CO₂ 密度比空气大（M=44 > 29）且能溶于水并与水反应，故用向上排空气法。',
      steps:['选择大理石 + 稀盐酸','组装锥形瓶 + 长颈漏斗 + 双孔塞（液封）','选择向上排空气法收集','导管伸到集气瓶底部','瓶口放燃着木条验满'],
      equip:['锥形瓶','长颈漏斗','双孔橡皮塞','导管','集气瓶','燃着木条'],
      materials:['大理石（CaCO₃）','稀盐酸','澄清石灰水'],
      see:'大理石表面产生大量无色气泡，集气瓶内气体逐渐收集满。'
    },
    balance:{
      title:'化学方程式的配平 · 天平法', book:'化学 · 全高中', ch:'质量守恒定律与化学方程式', type:'交互工具', rtype:'化学方程式配平（质量守恒）',
      purpose:['用天平模型理解质量守恒定律，练习化学方程式配平。','掌握最小公倍数法、奇数配偶法、观察法与化合价升降法。'],
      essence:'化学反应实质是原子重新组合，反应前后原子种类、数目、质量都不变；配平就是让左右两边各元素原子个数相等，系数化为最简整数比。',
      points:['配平依据：质量守恒定律——反应前后元素种类不变、各元素原子个数相等','方法：最小公倍数法（O、H）、奇数配偶法（CH₄ 燃烧）、观察法（Fe₂O₃ + CO）、化合价升降法（氧化还原）','只能改化学式前的系数，不能改右下角角标；系数要化为最简整数比','检查：元素种类 → 各原子个数 → 系数互质 → 沉淀↓/气体↑/条件'],
      traps:['H₂ + O₂ → H₂O 漏配 H₂O 前的 2（或写成 H₂ + O₂ → H₂O₂）','Fe + O₂ → Fe₃O₄ 把 Fe 配成 2、O₂ 配成 2','系数写成 4、2、4 未约成最简整数比 2、1、2','把 CH₄ 燃烧的 O₂ 系数算成 3（应为 2，O 原子总数 4）'],
      why:'化学反应的实质是原子重新组合：反应前后原子的种类、数目、质量都不变。配平就是让左右两边每种元素的原子个数相等，天平平衡正是这一守恒的直观模型。',
      steps:['从题库选择一个方程式，观察左右两边原子种类','先从含原子种类多、个数复杂的物质入手调整系数','边改边看原子计数卡与天平倾斜方向','点击“检查配平”，确认系数为最简整数比','记录结果并查看提示，再换一题练习'],
      equip:['托盘天平','砝码盒','分子模型','原子计数卡','方程式卡片','记录表'],
      materials:['H₂','O₂','Fe','Al','N₂','CH₄','Fe₂O₃','CO'],
      see:'系数配平后，天平横梁回到水平，左右盘相对总质量相等，原子计数卡各元素左右数字一致。'
    },
    microscope:{
      title:'用高倍显微镜观察多种细胞', book:'生物 · 必修1 分子与细胞', ch:'细胞是生命活动的基本单位 · 显微观察', type:'探究·实践', rtype:'显微观察（生物实验）',
      purpose:['练习使用高倍显微镜，学会低倍镜到高倍镜的规范操作。','观察多种细胞，说明细胞是生物体结构和功能的基本单位。'],
      essence:'显微镜成倒立放大的虚像；放大倍数越大，视野越小、越暗、细胞越大越少；换高倍镜前必须先在低倍镜下把目标移到视野中央。',
      points:['放大倍数 = 目镜 × 物镜；目镜越长倍数越小，物镜越长倍数越大','显微镜成倒像：物像偏哪，装片向哪移；换高倍镜前先低倍镜把目标移到视野中央','低倍镜用粗准焦+细准焦；高倍镜只能用细准焦螺旋','高倍镜下细胞大、数目少、视野变暗；可换大光圈/凹面镜','细胞单行数目 ÷ 倍数；充满视野数目 ÷ 倍数²'],
      traps:['高倍镜下使用粗准焦螺旋（易压碎装片/损坏镜头）','未在低倍镜下把目标移到视野中央就换高倍镜，导致找不到物像','把“放大倍数”理解成面积或体积（实际指长度/宽度）','把“物像偏左”误判成装片向右移（应为偏哪移哪）','单行细胞除倍数，充满视野也除倍数（应除倍数平方）'],
      why:'显微镜的物镜成倒立放大的实像，经目镜再放大成倒立放大的虚像，最终看到的是上下左右均颠倒的倒像。放大倍数越大，视野范围越小，看到的细胞数目越少、视野越暗。',
      steps:['转动转换器使低倍物镜对准通光孔，调光圈与反光镜对光','把洋葱鳞片叶表皮装片放到载物台，目标正对通光孔中心','低倍镜下先用粗准焦螺旋再用细准焦螺旋找到清晰物像','移动装片，把要观察的目标细胞移到视野中央','转动转换器换成高倍镜（40×）','只用细准焦螺旋调焦清晰，必要时换大光圈/凹面镜','记录观察结果并整理显微镜'],
      equip:['光学显微镜','目镜 10×','物镜 10×/40×','截玻片与盖玻片','滴管','吸水纸','擦镜纸','纱布'],
      materials:['洋葱鳞片叶表皮','碘液（或甲紫溶液）','清水'],
      see:'低倍镜下细胞小、数目多、视野亮；换高倍镜后目标细胞变大、数目变少、视野变暗；调亮光圈后清晰可见细胞壁、细胞质与细胞核。'
    },
    circuit:{
      title:'探究电流与电压、电阻的关系（欧姆定律）', book:'物理 · 必修第三册', ch:'电路及其应用 · 欧姆定律', type:'学生实验', rtype:'电路规律探究（物理实验）',
      purpose:['探究电流与电压、电阻的关系（欧姆定律），掌握串并联电路规律与电表使用。','学会连接电路、读取电表示数并用控制变量法归纳规律。'],
      essence:'电压是形成电流的原因；电阻一定时 I 与 U 成正比，电压一定时 I 与 R 成反比，即 I=U/R；串联分压、并联分流。',
      points:['欧姆定律：I = U / R（纯电阻电路）；I 与 U 成正比，与 R 成反比','串联电路：I 处处相等，U = U₁ + U₂，R总 = R₁ + R₂，电压比等于电阻比','并联电路：U 处处相等，I = I₁ + I₂，1/R总 = 1/R₁ + 1/R₂，电流比等于电阻反比','电流表串联、电压表并联，不能把电流表直接接到电源两极','连接电路时开关必须断开；滑动变阻器在正式实验中用于改变/保护电路'],
      traps:['把电流表并联在待测电阻两端（会短路）','把电压表串联在电路中（电路几乎断路，电压表测电源电压）','计算并联总电阻直接 R₁ + R₂（并联总电阻小于任一支路电阻）','忘记开关断开导致短路或电表反接','认为并联支路电阻越大，该支路电流越大（应为越小）'],
      why:'电压是形成电流的原因；在电阻一定时，电流与电压成正比；在电压一定时，电流与电阻成反比。串联电路只有一条电流路径，电压按电阻正比分担；并联电路各支路两端电压相同，电流按电阻反比分配，因此 I₁R₁ = I₂R₂。',
      steps:['按电路图连接器材，开关断开，电流表串联、电压表并联','检查量程与正负接线柱后闭合开关','读取电流表 A 与电压表 V 的示数','改变电源电压（或电阻）多次测量，记录数据','分别观察串联与并联规律，归纳 I = U / R'],
      equip:['直流电源','开关','定值电阻 R₁、R₂','电流表','电压表','导线若干'],
      materials:['直流电源（1.5–6 V）','定值电阻（5–30 Ω）'],
      see:'闭合开关后电流表有示数，电压表显示被测电阻两端电压；改变电源电压时 I 随之成正比变化；串联时 U₁:U₂ = R₁:R₂，并联时 I₁:I₂ = R₂:R₁。'
    },
    limit:{
      title:'探究限量反应物与过量计算', book:'化学 · 必修第一册', ch:'物质的量 · 化学方程式计算', type:'定量探究实验', rtype:'复分解 / 置换 / 化合反应（定量）',
      purpose:['通过限量反应物实验理解化学方程式计算的计量关系。','学会判断限量反应物、过量反应物并计算生成物与剩余量。'],
      essence:'化学反应按化学方程式的系数比消耗反应物；n/系数 较小者先耗尽（限量反应物），生成物与剩余量由限量反应物决定。',
      points:['判断限量反应物：比较 n(A)/ν(A) 与 n(B)/ν(B)，比值较小者先耗尽，是限量反应物；另一为过量反应物','生成物物质的量 = 最小比值 × 生成物化学计量数；质量 m = n·M；标况气体 V = n × 22.4 L/mol','剩余量 = 投料量 − 消耗量；只有过量反应物会剩余，限量反应物完全反应','化学计量数之比 = 物质的量之比 = 微粒个数之比（同温同压下气体体积比）','质量守恒校验：反应前投料总质量 = 生成物总质量 + 剩余物总质量'],
      traps:['直接比较两种反应物的物质的量大小，不除以各自化学计量数','用过量反应物的量计算生成物（应按限量反应物计算）','对液体水误用 22.4 L/mol（气体摩尔体积只适用于标准状况下的气体）','忽略剩余物判断：反应后剩余的是过量反应物，不是限量反应物','把质量与物质的量混用，忘记 m = n·M 换算'],
      why:'化学反应按化学方程式的系数比消耗反应物：系数比就是物质的量之比。当投料比与系数比不一致时，先按 n/系数 判断谁先耗尽（限量反应物），反应进度由限量反应物决定，另一种反应物必然有剩余；生成物与剩余量都据此计算。',
      steps:['看清化学方程式，写出各物质的化学计量数之比','读取/称量反应物 A、B 的投料量（n 或换算成 n）','计算 n(A)/ν(A) 与 n(B)/ν(B)，判断限量反应物与过量反应物','点击“开始反应”，观察溶液颜色、气泡、固体等实验现象','用最小比值计算生成物物质的量、质量或标准状况气体体积','记录数据、导出 CSV，并进行质量守恒校验'],
      equip:['电子天平','烧杯','量筒','胶头滴管','试剂瓶 A / B','粒子模型','数据记录卡'],
      materials:['铁 Fe 与 CuSO₄ 溶液','Na₂CO₃ 与稀盐酸','H₂ 与 O₂','铝 Al 与稀盐酸'],
      see:'点击“开始反应”后：铁表面析出红色铜，蓝色溶液变浅绿（若 CuSO₄ 过量则蓝色变浅）；Na₂CO₃ 与盐酸产生大量气泡（CO₂）；H₂ 与 O₂ 被电火花引燃并在瓶壁出现水珠；Al 与盐酸产生大量气泡（H₂）。反应完成后粒子示意显示剩余反应物与生成物。'
    }
  };

  /* ================= 术语词典 ================= */
  var TERMS={
    '润洗':{tip:'用待装液少量多次冲洗仪器内壁，防止残留水稀释溶液。',detail:'滴定管、移液管使用前必须用待装液润洗 2～3 次；锥形瓶只用水洗净，绝不能润洗。考点：酸式滴定管未润洗 → 标准液被稀释 → 消耗体积偏大 → 待测浓度偏大。',tags:['滴定','误差分析']},
    '半滴':{tip:'使液滴悬而未落，用锥形瓶内壁靠下，再用少量蒸馏水冲下。',detail:'接近终点时改用半滴（约 0.02 mL）加入并摇匀。终点判断：红色恰好褪去且 30 s 内不恢复。考点：半滴操作是减小滴定误差的关键操作。',tags:['滴定终点','操作规范']},
    '终点':{tip:'指示剂颜色发生明显变化且半分钟内不恢复的点。',detail:'滴定终点不是化学计量点（恰好完全反应的点），但二者非常接近。强酸滴定强碱用酚酞，终点由红色变为无色；强碱滴定强酸用酚酞由无色变浅红色，或用甲基橙由红色变橙色。',tags:['滴定终点','指示剂']},
    '酚酞':{tip:'酸碱指示剂，pH < 8.2 无色，pH > 10 红色。',detail:'强酸滴定强碱时，锥形瓶中 NaOH 加酚酞呈红色，滴定到终点红色恰好褪去。不能用石蕊，因为颜色变化不明显、变色范围宽。',tags:['指示剂','变色范围']},
    '指示剂':{tip:'通过颜色变化指示溶液 pH 范围的物质。',detail:'强酸强碱滴定常用酚酞（变色范围 8.2～10）或甲基橙（3.1～4.4）；强酸滴定强碱用酚酞，终点无色；强碱滴定强酸用甲基橙，终点橙色。',tags:['酸碱滴定','酚酞','甲基橙']},
    '容量瓶':{tip:'配制准确物质的量浓度溶液的定量仪器，只有一条刻度线。',detail:'容量瓶只有一条刻度线，规格有 50/100/250/500/1000 mL；选用“大而近”规格。使用前必须检漏；不能在容量瓶中溶解固体或长期存放溶液；不能加热。',tags:['配制溶液','检漏']},
    '定容':{tip:'加水至溶液凹液面最低处与刻度线相切。',detail:'定容：向容量瓶加蒸馏水至刻度线以下 1～2 cm 处，改用胶头滴管滴加至凹液面最低处与刻度线水平相切。仰视读数→体积偏大→浓度偏小；俯视→体积偏小→浓度偏大。',tags:['配制溶液','误差分析']},
    '检漏':{tip:'容量瓶使用前检查瓶塞是否漏水。',detail:'检漏：加水至刻度线附近，塞紧瓶塞，倒立 2 min 观察是否漏水；正立，将瓶塞旋转 180° 后再倒立 2 min 观察。不漏水才能使用。',tags:['容量瓶','操作规范']},
    '液封':{tip:'长颈漏斗下端伸入液面以下，防止气体从漏斗口逸出。',detail:'实验室制取 CO₂ 时，长颈漏斗下端必须伸入反应液面以下形成液封；若未液封，气体从漏斗口逸出，收集不到。考点：液封是固液不加热型装置的关键细节。',tags:['制取 CO₂','长颈漏斗']},
    '向上排空气法':{tip:'适用于密度比空气大且不与空气反应的气体，导管伸到瓶底。',detail:'CO₂、O₂、Cl₂ 等密度比空气大的气体用向上排空气法；H₂、NH₃ 等密度比空气小的用向下排空气法。CO₂ 能溶于水并与水反应，不能用排水法。',tags:['收集方法','CO₂']},
    '验满':{tip:'检验气体是否已收集满的操作。',detail:'CO₂ 验满：把燃着的木条放在集气瓶口，木条熄灭即已满；不能伸入瓶内，否则即使未满木条也会熄灭。检验 CO₂ 用品红？不——用澄清石灰水，变浑浊。',tags:['CO₂','操作规范']},
    '打点计时器':{tip:'使用 4～6 V 低压交流电，每 0.02 s 打一个点。',detail:'电磁打点计时器工作电压 4～6 V 交流电，电火花计时器 220 V 交流电。实验时先接通电源，再释放纸带；每 5 个间隔取一个计数点，T = 0.1 s。',tags:['力学实验','纸带处理']},
    '匀变速直线运动':{tip:'加速度恒定的直线运动，v-t 图线是倾斜直线。',detail:'匀变速直线运动：任意相等时间内速度变化量相等；v = v₀ + at，x = v₀t + ½at²，v² − v₀² = 2ax。v-t 图线斜率表示加速度，图线与 t 轴围成面积表示位移。',tags:['运动学','v-t 图像']},
    '频闪':{tip:'每隔相等时间拍一次照片，相邻点时间间隔相等。',detail:'频闪照片：相邻两点时间间隔相等，水平间距相等说明水平方向匀速；竖直方向相邻位移差 Δy = gT²，可由 Δy 求重力加速度 g = Δy/T²。',tags:['平抛运动','Δy = gT²']},
    '平抛运动':{tip:'初速度水平、只受重力的匀变速曲线运动。',detail:'平抛运动可分解为水平方向匀速直线运动（x = v₀t，vx = v₀）和竖直方向自由落体运动（y = ½gt²，vy = gt）。轨迹 y = gx²/(2v₀²)。',tags:['曲线运动','运动的合成与分解']},
    '弹性限度':{tip:'弹簧能恢复原长的最大形变量，超过即发生塑性形变。',detail:'在弹性限度内，弹簧弹力 F 与伸长量 x 成正比：F = kx（胡克定律）。超过弹性限度后弹簧不能恢复原长，F-x 图线不再是过原点的直线。',tags:['胡克定律','弹簧实验']},
    '劲度系数':{tip:'弹簧的软硬程度，单位 N/m，等于 F-x 图线斜率。',detail:'劲度系数 k 由弹簧本身决定（材料、匝数、粗细），与所挂钩码多少无关。F-x 图线斜率 k = ΔF/Δx；横轴是伸长量 x 而不是弹簧总长。',tags:['胡克定律','图像斜率']},
    '凹液面':{tip:'量筒、滴定管内液面呈凹形，读数以最低处为准。',detail:'量筒、滴定管读数时视线与凹液面最低处水平相切。仰视读数偏大，俯视读数偏小（滴定管刻度从上往下增大，误差方向与量筒相反，需具体分析）。',tags:['读数','量筒','滴定管']},
    '物质的量浓度':{tip:'单位体积溶液中所含溶质的物质的量，c = n/V。',detail:'c = n/V，单位 mol/L。配制溶液：计算 n = cV → 称量 m = nM → 溶解 → 转移 → 洗涤 → 定容 → 摇匀。误差分析依据 c = n/V 判断 n 和 V 的偏大偏小。',tags:['配制溶液','c = n/V']},
    '中和反应':{tip:'酸与碱反应生成盐和水，本质是 H⁺ + OH⁻ = H₂O。',detail:'中和反应放热，属于复分解反应。酸碱中和滴定：c(待测) = c(标准)·V(标准)/V(待测)（按化学计量数比）。',tags:['离子反应','滴定']},
    '静摩擦':{tip:'物体未相对滑动时受到的摩擦力，大小随外力变化。',detail:'斜面问题：当 tanθ ≤ μ 时，重力沿斜面的分力不足以克服最大静摩擦，小车保持静止；当 tanθ > μ 时开始下滑，加速度 a = g(sinθ − μcosθ)。',tags:['斜面','摩擦力']},
    '配平':{tip:'调整化学式前的系数，使反应前后各元素原子个数相等。',detail:'配平依据是质量守恒定律。只能改系数不能改角标；一般顺序：先配原子种类多、个数复杂的物质，再配单质，最后检查 H、O；系数必须化为最简整数比。常见方法：最小公倍数法、奇数配偶法、观察法、化合价升降法。',tags:['化学方程式','质量守恒']},
    '质量守恒定律':{tip:'反应前后元素的种类、质量不变，原子的种类、数目、质量都不变。',detail:'质量守恒的微观解释：化学变化只是原子重新组合，原子本身不变。所以方程式左右两边每种元素原子数必须相等；溶液中的离子方程式还要满足电荷守恒。',tags:['守恒','微观本质']},
    '奇数配偶法':{tip:'先给含奇数个原子的元素前面配系数，使其变为偶数，再依次配平。',detail:'如 CH₄ + O₂ → CO₂ + H₂O：H₂O 中 H 为奇数个，先配 2H₂O 使 H 成为 4；再根据 H 配 CH₄ 为 1，由 O 总数 4 配 2O₂。',tags:['配平方法','CH₄ 燃烧']},
    '最小公倍数法':{tip:'找两边出现次数少且原子数不同的元素，用最小公倍数确定系数。',detail:'如 Al + O₂ → Al₂O₃：O 在左边 2 个、右边 3 个，最小公倍数 6，故 3O₂ 与 2Al₂O₃，再配 4Al。适用于两种元素原子数不同的反应。',tags:['配平方法','Al₂O₃']},
    '目镜':{tip:'显微镜上端靠近眼睛的镜头，没有螺纹，越长放大倍数越小。',detail:'目镜越长，放大倍数越小（与物镜相反）。总放大倍数 = 目镜放大倍数 × 物镜放大倍数；放大倍数指长度或宽度的放大倍数，不是面积。',tags:['显微镜','放大倍数']},
    '物镜':{tip:'显微镜下端靠近装片的镜头，有螺纹，越长放大倍数越大。',detail:'物镜有螺纹，长度越长放大倍数越大；低倍物镜短、视野大、细胞小且数目多；高倍物镜长、视野小、细胞大且数目少、视野暗。换物镜要转动转换器，不能掰物镜。',tags:['显微镜','高倍镜']},
    '转换器':{tip:'显微镜上用来调换物镜的圆盘结构。',detail:'转动转换器时听到“咔”一声表示物镜到位。换高倍镜前必须先在低倍镜下把目标移到视野中央，换高倍镜后只能用细准焦螺旋调焦。',tags:['显微镜','高倍镜操作']},
    '细准焦螺旋':{tip:'显微镜上使镜筒微小升降、用于精细调焦的螺旋。',detail:'低倍镜：先用粗准焦螺旋找到物像，再用细准焦螺旋调清晰；高倍镜：只能用细准焦螺旋，严禁用粗准焦螺旋，防止压碎装片或碰坏镜头。',tags:['显微镜','调焦']},
    '倒像':{tip:'显微镜所成的像上下、左右均颠倒。',detail:'显微镜成倒像：物像偏哪，装片就向哪移（偏左向左移、偏上向上移）。例如物像在视野左上方，应将装片向左上方移动，物像才能移到中央。',tags:['显微镜','移像口诀']},
    '放大倍数':{tip:'目镜放大倍数与物镜放大倍数的乘积，指长度或宽度的放大倍数。',detail:'放大倍数 = 目镜 × 物镜。若目镜 10×、物镜由 10× 换 40×，放大倍数由 100× 变为 400×（增大 4 倍）：单行细胞数目除以 4，充满视野的细胞数目除以 4²=16。',tags:['显微镜','细胞计数']},
    '串联电路':{tip:'用电器逐个顺次连接，电流只有一条路径。',detail:'串联电路：电流处处相等 I=I₁=I₂；总电压等于各用电器两端电压之和 U=U₁+U₂；总电阻 R总=R₁+R₂；电压按电阻正比分配 U₁:U₂=R₁:R₂；一个用电器断路则整个电路断路。',tags:['电路','串联']},
    '并联电路':{tip:'用电器并列连接在电路两点之间，电流有多条路径。',detail:'并联电路：各支路两端电压相等 U=U₁=U₂；干路电流等于各支路电流之和 I=I₁+I₂；总电阻 1/R总=1/R₁+1/R₂（小于任一支路电阻）；电流按电阻反比分配 I₁:I₂=R₂:R₁。',tags:['电路','并联']},
    '欧姆定律':{tip:'导体中的电流跟导体两端电压成正比，跟导体电阻成反比：I = U / R。',detail:'欧姆定律 I = U / R，适用于纯电阻电路（金属、电解液等，电能全部转化为内能）。变形得 U = IR（可测电压）、R = U / I（可测电阻，但 R 由导体本身性质决定，与 U、I 无关）。串联分压、并联分流是欧姆定律的典型应用。',tags:['I=U/R','纯电阻电路']},
    '电流表':{tip:'测量电流的仪表，必须串联在被测电路中。',detail:'电流表使用规则：必须串联；电流从“+”接线柱流入、“−”接线柱流出；被测电流不能超过量程；绝对不允许不经过用电器直接接到电源两极（内阻很小，会造成短路）。读数时先看量程，再算分度值。理想电流表内阻视为 0。',tags:['电表','串联']},
    '电压表':{tip:'测量电压的仪表，必须并联在被测用电器两端。',detail:'电压表使用规则：必须并联；电流从“+”接线柱流入、“−”接线柱流出；被测电压不能超过量程；可以直接并联在电源两极测电源电压。理想电压表内阻无穷大，视为断路；若电压表串联在电路中，电路几乎无电流，电压表测电源电压。',tags:['电表','并联']},
    '限量反应物':{tip:'按化学计量数之比先完全耗尽的那种反应物，决定生成物的量。',detail:'判断：比较 n(A)/ν(A) 与 n(B)/ν(B)，比值较小者为限量反应物。生成物 n(产物) = ν(产物) × 最小比值；剩余物只有过量反应物。典型题：Fe 与 CuSO₄、Na₂CO₃ 与 HCl、H₂ 与 O₂ 按系数比反应。',tags:['化学计量','限量物']},
    '过量反应物':{tip:'反应结束后有剩余的反应物，其投料量大于按系数比所需的量。',detail:'过量反应物不决定生成物量，只能用限量反应物算产物。剩余量 = 投料量 − 限量反应物消耗的比例量。若两者 n/系数 相等，则恰好完全反应，无过量物。',tags:['化学计量','剩余物']},
    '化学计量数':{tip:'化学方程式中各化学式前面的系数，之比等于物质的量之比。',detail:'如 2H₂ + O₂ → 2H₂O 中，ν(H₂):ν(O₂):ν(H₂O)=2:1:2；同温同压下气体体积比、分子个数比都等于化学计量数之比。计算前先把系数比化到最简。',tags:['化学方程式','系数比']},
    '摩尔质量':{tip:'单位物质的量的物质所具有的质量，M = m/n，单位 g/mol。',detail:'M 在数值上等于相对分子（原子）质量，如 M(H₂O)=18 g/mol、M(Fe)=56 g/mol。质量与物质的量换算：m = n·M，n = m/M。注意摩尔质量有单位，相对分子质量无单位。',tags:['物质的量','m=n·M']},
    '气体摩尔体积':{tip:'单位物质的量的气体所占的体积，标准状况（0 ℃、101 kPa）下 Vm ≈ 22.4 L/mol。',detail:'V = n·Vm，仅适用于气体且必须在标准状况。标况下 H₂、O₂、CO₂ 等可用 22.4 L/mol；水在标况下是液体，不能用；非标况需用 pV=nRT 或题给条件换算。',tags:['标准状况','22.4 L/mol']}
  };
  var TERM_KEYS=Object.keys(TERMS).sort(function(a,b){return b.length-a.length});

  /* ================= 底部教练栏 ================= */
  var dock=document.createElement('div');
  dock.className='coach-dock'; dock.id='coachDock'; dock.setAttribute('aria-label','实验教练栏');
  dock.innerHTML='<i class="cd-dot"></i><span class="cd-name" id="coachName"></span>'+
    '<button class="cd-btn primary pulse" id="coachDemo" title="按标准流程自动演示当前实验">▶ 自动演示</button>'+
    '<button class="cd-btn" id="coachExam" title="打开考点速查（E）">📘 实验速查</button>'+
    '<button class="cd-btn" id="coachReset" title="重置当前实验（R）">↺ 重置</button>'+
    '<span class="cd-sep"></span>'+
    '<button class="cd-btn" id="coachHelp" title="快捷键（?）">⌨ 快捷键</button>';
  document.body.appendChild(dock);

  var toastEl=document.createElement('div'); toastEl.className='coach-toast'; toastEl.id='coachToast'; document.body.appendChild(toastEl);
  var toastTimer=null;
  function toast(msg){ toastEl.textContent=msg; toastEl.classList.add('show'); clearTimeout(toastTimer); toastTimer=setTimeout(function(){toastEl.classList.remove('show')},2600); }

  var help=document.createElement('div'); help.className='coach-help'; help.id='coachHelpBox';
  help.innerHTML='<h3>快捷键与操作提示</h3>'+
    '<div><span>自动演示当前实验</span><kbd>D</kbd></div>'+
    '<div><span>打开实验速查（考点/易错/本质）</span><kbd>E</kbd></div>'+
    '<div><span>重置当前实验</span><kbd>R</kbd></div>'+
    '<div><span>关闭抽屉 / 弹层</span><kbd>Esc</kbd></div>'+
    '<div><span>器材热区</span><span>点击画面上的 <b>i</b> 圆点看细节</span></div>'+
    '<div><span>术语解释</span><span>悬停看注，点击/右键深读</span></div>';
  document.body.appendChild(help);

  /* ================= 实验速查抽屉 ================= */
  var drawer=document.createElement('aside'); drawer.className='exam-drawer'; drawer.id='examDrawer'; drawer.setAttribute('aria-label','实验速查');
  drawer.innerHTML='<div class="exam-head"><div><div class="kicker">实验速查 · 考场口径</div><h2 id="examTitle"></h2><small id="examSub"></small></div><button class="exam-close" id="examClose">关闭 Esc</button></div>'+
    '<div class="exam-tabs" id="examTabs"></div><div class="exam-body" id="examBody"></div>';
  document.body.appendChild(drawer);

  var modal=document.createElement('div'); modal.className='coach-modal'; modal.id='coachModal';
  modal.innerHTML='<div class="cm-card" role="dialog" aria-modal="true"><div class="cm-kicker" id="cmKicker">细节本质</div><h2 id="cmTitle"></h2><div id="cmBody"></div><div class="cm-foot"><button class="btn small" id="cmClose">关闭 Esc</button></div></div>';
  document.body.appendChild(modal);

  var tipEl=document.createElement('div'); tipEl.className='term-tip'; tipEl.id='termTip'; document.body.appendChild(tipEl);

  function openDeep(title,text,tags,kicker){
    q('#cmKicker').textContent=kicker||'细节本质';
    q('#cmTitle').textContent=title;
    var html='<p>'+esc(text)+'</p>';
    if(tags&&tags.length){ html+='<div>'+(tags.map(function(t){return '<span class="cm-tag">'+esc(t)+'</span>'}).join(''))+'</div>'; }
    q('#cmBody').innerHTML=html;
    modal.classList.add('open');
  }
  function closeDeep(){ modal.classList.remove('open'); }
  q('#cmClose').addEventListener('click',closeDeep);
  modal.addEventListener('click',function(e){if(e.target===modal) closeDeep();});

  function examData(key){
    var def=LABS[key]; if(!def) return null;
    if(def.custom){ var c=CUSTOM[def.custom]; return c; }
    var l=catalog.filter(function(x){return x.id===def.catalog})[0];
    if(!l) return null;
    return {
      title:l.title, book:l.book, ch:l.ch, type:l.type,
      rtype:l.rtype||'', purpose:l.purpose||[], essence:l.essence||'', rx:l.rx||'',
      points:l.points||[], traps:l.traps||[], why:l.why||'', see:l.see||'',
      steps:l.steps||[], equip:l.equip||[], materials:l.materials||[], safety:l.safety||''
    };
  }
  var examTab='points';
  function renderExam(){
    var key=activeKey(); var def=LABS[key]; var data=examData(key);
    if(!def||!data){ q('#examTitle').textContent='未找到实验信息'; q('#examBody').innerHTML=''; return; }
    q('#examTitle').textContent=data.title||def.name;
    q('#examSub').textContent=[data.book,data.ch,data.type,data.rtype].filter(Boolean).join(' · ');
    var tabs=[['purpose','实验目的'],['points','考点落点'],['traps','易错提醒'],['why','原理本质'],['steps','标准流程'],['equip','器材药品']];
    q('#examTabs').innerHTML=tabs.map(function(t){return '<button class="exam-tab '+(examTab===t[0]?'on':'')+'" data-et="'+t[0]+'">'+t[1]+'</button>'}).join('');
    qa('#examTabs .exam-tab').forEach(function(b){b.addEventListener('click',function(){examTab=b.dataset.et; renderExam();})});
    var body='';
    function ul(arr){return '<ul>'+arr.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>'}
    if(examTab==='purpose'){ body='<div class="exam-block"><h3>实验目的 · 要达成什么</h3>'+(data.purpose&&data.purpose.length?ul(data.purpose):'<p>暂无</p>')+'</div><div class="exam-block"><h3>实验本质 · 核心原理</h3><p>'+esc(data.essence||data.why||'—')+'</p></div>'+(data.rtype?'<div class="exam-block"><h3>反应类型 / 实验属性</h3><p>'+esc(data.rtype)+'</p></div>':'')+(data.rx?'<div class="exam-block"><a class="btn small" href="模型工具.html#reaction-'+data.rx+'">看反应微观演示 →</a></div>':''); }
    else if(examTab==='points'){ body='<div class="exam-block"><h3>高频考点 · 逐条对应操作</h3>'+(data.points.length?ul(data.points):'<p>暂无</p>')+'</div>'; if(data.see) body+='<div class="exam-block"><h3>应看到的现象</h3><p>'+esc(data.see)+'</p></div>'; }
    else if(examTab==='traps'){ body='<div class="exam-block"><h3>易错点 · 扣分高发</h3>'+(data.traps.length?ul(data.traps):'<p>暂无</p>')+'</div>'; }
    else if(examTab==='why'){ body='<div class="exam-block"><h3>实验本质</h3><p>'+esc(data.essence||'—')+'</p></div><div class="exam-block"><h3>原理展开</h3><p>'+esc(data.why||'—')+'</p></div>'+(data.rtype?'<div class="exam-block"><h3>反应类型 / 实验属性</h3><p>'+esc(data.rtype)+'</p></div>':'')+(data.rx?'<div class="exam-block"><a class="btn small" href="模型工具.html#reaction-'+data.rx+'">看反应微观演示 →</a></div>':'')+(data.safety?'<div class="exam-block"><h3>安全提示</h3><p>'+esc(data.safety)+'</p></div>':''); }
    else if(examTab==='steps'){ body='<div class="exam-block"><h3>标准操作流程</h3><ol>'+(data.steps.length?data.steps.map(function(x){return '<li>'+esc(x)+'</li>'}).join(''):'<li>暂无</li>')+'</ol></div>'; }
    else { body='<div class="exam-block"><h3>仪器设备（'+(data.equip||[]).length+'）</h3><div class="exam-chips">'+(data.equip||[]).map(function(x){return '<span>'+esc(x)+'</span>'}).join('')+'</div></div><div class="exam-block"><h3>药品 / 材料（'+(data.materials||[]).length+'）</h3><div class="exam-chips">'+(data.materials||[]).map(function(x){return '<span>'+esc(x)+'</span>'}).join('')+'</div></div>'; }
    q('#examBody').innerHTML=body;
  }
  function openExam(){ renderExam(); drawer.classList.add('open'); }
  function closeExam(){ drawer.classList.remove('open'); }
  q('#examClose').addEventListener('click',closeExam);
  q('#coachExam').addEventListener('click',function(){drawer.classList.contains('open')?closeExam():openExam()});
  q('#coachHelp').addEventListener('click',function(){help.classList.toggle('open')});
  q('#coachReset').addEventListener('click',resetActive);
  q('#coachDemo').addEventListener('click',demoActive);

  /* ================= 热区与倾倒动画 ================= */
  function ensurePour(host){
    if(!host || q(':scope > .pour-stream',host)) return;
    var s=document.createElement('span'); s.className='pour-stream'; s.setAttribute('aria-hidden','true'); host.appendChild(s);
  }
  function ensureHots(){
    var key=activeKey(); var def=LABS[key]; if(!def) return;
    var host=q(def.host); if(!host) return;
    if(host.classList.contains('apparatus')) ensurePour(host);
    if(host.querySelector(':scope > .hot-layer')) return;
    var layer=document.createElement('div'); layer.className='hot-layer';
    (def.hots||[]).forEach(function(h){
      var b=document.createElement('button'); b.type='button'; b.className='hot '+(h.side||'');
      b.style.left=h.x+'%'; b.style.top=h.y+'%'; b.setAttribute('aria-label',h.title);
      b.innerHTML='i<span class="hot-tip"><b>'+esc(h.title)+'</b>'+esc(h.text)+'</span>';
      b.addEventListener('click',function(e){e.stopPropagation(); openDeep(h.title,h.text,h.tags,'器材细节 · 本质');});
      layer.appendChild(b);
    });
    host.appendChild(layer);
  }
  function observeApparatus(){
    qa('.apparatus').forEach(function(host){
      ensurePour(host);
      var mo=new MutationObserver(function(){ if(!host.querySelector(':scope > .pour-stream')) ensurePour(host); ensureHots(); });
      mo.observe(host,{childList:true});
    });
  }
  function pulsePour(){
    var key=activeKey(); var def=LABS[key]; if(!def) return;
    var host=q(def.host); if(!host) return;
    host.classList.remove('pouring'); void host.offsetWidth; host.classList.add('pouring');
    clearTimeout(host._pourT); host._pourT=setTimeout(function(){host.classList.remove('pouring')},900);
  }

  /* ================= 术语括号注与深读 ================= */
  function decorateTerms(){
    var roots=qa('#view-phy .note, #view-phy .formula, #view-phy .footer-note, #view-chem .note, #view-chem .formula, #view-chem .footer-note, #view-chem .m-sec p, #view-bio .note, #view-bio .footer-note, #view-bio .card.soft li');
    roots.forEach(function(root){
      if(root.dataset.termDone) return; root.dataset.termDone='1';
      var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:function(n){
        if(!n.nodeValue || !n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        var p=n.parentElement; if(!p) return NodeFilter.FILTER_REJECT;
        if(p.closest('.term,button,script,style,svg,a')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }});
      var nodes=[]; while(walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(function(node){
        var text=node.nodeValue, out='', idx=0, guard=0;
        while(guard++<30){
          var best=null,bi=-1;
          for(var i=0;i<TERM_KEYS.length;i++){ var k=TERM_KEYS[i]; var p=text.indexOf(k,idx); if(p>=0 && (bi<0||p<bi)){bi=p;best=k;} }
          if(bi<0) break;
          out+=esc(text.slice(idx,bi));
          out+='<span class="term" data-term="'+esc(best)+'" tabindex="0" role="button">'+esc(best)+'</span>';
          idx=bi+best.length;
        }
        if(out){ out+=esc(text.slice(idx)); var wrap=document.createElement('span'); wrap.innerHTML=out; node.parentNode.replaceChild(wrap,node); }
      });
    });
  }
  function showTermTip(el){
    var t=TERMS[el.dataset.term]; if(!t){tipEl.classList.remove('show');return;}
    tipEl.innerHTML='<b>'+esc(el.dataset.term)+'</b>'+esc(t.tip)+'<small>点击 / 右键查看完整解析</small>';
    var r=el.getBoundingClientRect(); tipEl.classList.add('show');
    var tw=tipEl.offsetWidth, th=tipEl.offsetHeight;
    var left=Math.max(10,Math.min(window.innerWidth-tw-10,r.left+r.width/2-tw/2));
    var top=r.top-th-10; if(top<10) top=r.bottom+10;
    tipEl.style.left=left+'px'; tipEl.style.top=top+'px';
  }
  function hideTermTip(){ tipEl.classList.remove('show'); }
  function openTerm(name){
    var t=TERMS[name]; if(!t) return;
    openDeep(name,t.detail,t.tags,'学术术语 · 深读');
  }
  document.addEventListener('mouseover',function(e){var el=e.target.closest && e.target.closest('.term'); if(el) showTermTip(el);});
  document.addEventListener('mouseout',function(e){if(e.target.closest && e.target.closest('.term')) hideTermTip();});
  document.addEventListener('focusin',function(e){if(e.target.classList && e.target.classList.contains('term')) showTermTip(e.target);});
  document.addEventListener('focusout',function(e){if(e.target.classList && e.target.classList.contains('term')) hideTermTip();});
  document.addEventListener('click',function(e){
    var el=e.target.closest && e.target.closest('.term'); if(el){e.preventDefault(); hideTermTip(); openTerm(el.dataset.term);}
  });
  document.addEventListener('contextmenu',function(e){
    var el=e.target.closest && e.target.closest('.term'); if(el){e.preventDefault(); hideTermTip(); openTerm(el.dataset.term);}
  });

  /* ================= 当前实验识别 ================= */
  function activeKey(){
    if(document.getElementById('view-phy')){
      var b=q('.subtab[data-phy].on'); if(b) return 'phy:'+b.dataset.phy;
    }
    if(document.getElementById('view-chem')){
      var c=q('.subtab[data-chem].on'); if(c) return 'chem:'+c.dataset.chem;
    }
    if(document.getElementById('view-bio')) return 'bio:microscope';
    return null;
  }
  function refresh(){
    var key=activeKey(); var def=LABS[key];
    q('#coachName').textContent=def?def.name:'';
    ensureHots();
  }

  /* ================= 自动演示 / 重置 ================= */
  var demoTimers=[];
  function later(fn,ms){demoTimers.push(setTimeout(fn,ms))}
  function clearDemo(){demoTimers.forEach(clearTimeout); demoTimers=[];}
  function resetActive(){
    clearDemo();
    var key=activeKey();
    if(key==='phy:incline') click('#phyReset');
    else if(key==='phy:spring') click('#spRemove');
    else if(key==='phy:projectile') click('#projReset');
    else if(key==='chem:bench') click('#benchReset');
    else if(key==='chem:co2') click('#chemReset');
    else if(key==='chem:prep') click('#prepReset');
    else if(key==='chem:titration') click('#titReset');
    else if(key==='chem:balance') click('#balReset');
    else if(key==='chem:limit'){ if(window.ChemLimit) window.ChemLimit.reset(); else click('#limitReset'); }
    else if(key==='bio:microscope') click('#microReset');
    else if(key==='phy:circuit'){ if(window.PhyCircuit) window.PhyCircuit.reset(); else click('#circReset'); }
    toast('已重置当前实验');
  }
  function demoActive(){
    clearDemo();
    var key=activeKey();
    if(key==='phy:incline'){
      click('#phyReset');
      later(function(){click('#phyStart'); toast('自动演示：释放小车，采集纸带并拟合 v-t 图像');},160);
    }else if(key==='phy:spring'){
      click('#spZero'); var i=0;
      var iv=setInterval(function(){ click('#spAdd'); click('#spRecord'); i++; if(i>=4){clearInterval(iv); toast('已自动完成：校零 → 加挂 4 个钩码 → 记录 4 组数据');} },320);
    }else if(key==='phy:projectile'){
      click('#projLaunch'); toast('自动演示：释放钢球，观察频闪点与速度分解');
    }else if(key==='chem:bench'){
      click('#benchReset');
      later(function(){ click('.reagent[data-r="hcl"]'); click('#benchAdd'); },160);
      later(function(){ click('.reagent[data-r="na2co3"]'); click('#benchAdd'); toast('自动演示：HCl + Na₂CO₃ → 产生大量无色气泡（CO₂）'); },760);
    }else if(key==='chem:co2'){
      click('#chemReset'); var s=0;
      later(function step(){ var btn=q('.step.on .choice[data-j="0"]'); if(btn){btn.click(); s++; if(s<5) later(step,280); else toast('自动演示：完成 CO₂ 制取 5 步决策');} },240);
    }else if(key==='chem:prep'){
      click('#prepReset'); var n=0;
      var iv2=setInterval(function(){ click('#prepNext'); n++; if(n>=6){clearInterval(iv2); toast('自动演示：计算 → 称量 → 溶解 → 转移 → 定容 → 摇匀');} },240);
    }else if(key==='chem:titration'){
      click('#titReset');
      later(function(){
        click('#titStart'); var k=0;
        var iv3=setInterval(function(){
          if(k<4){click('#titDrop5'); k++;}
          else {click('#titDropHalf'); k++; if(k>=44){clearInterval(iv3); later(function(){click('#titFinish'); toast('自动演示：V(HCl)=20.80 mL，c(NaOH)=0.1040 mol/L（终点：红色恰好褪去）');},180);} }
        },60);
      },160);
    }else if(key==='chem:balance'){
      click('#balReset');
      later(function(){ if(window.ChemBalance) window.ChemBalance.demo(); else click('#balAuto'); toast('自动演示：按系数逐步配平，天平回到水平（原子守恒）'); },200);
    }else if(key==='chem:limit'){
      if(window.ChemLimit){ window.ChemLimit.demo(); toast('自动演示：开始反应 → 记录 → 切换 A 过量 → 开始反应 → 记录'); }
      else { click('#limitReset'); }
    }else if(key==='bio:microscope'){
      if(window.BioMicroscope){ window.BioMicroscope.demo(); toast('自动演示：对光 → 放片 → 低倍调焦 → 移像居中 → 高倍镜 → 细准焦 → 清晰观察'); }
      else { click('#microReset'); }
    }else if(key==='phy:circuit'){
      if(window.PhyCircuit){ window.PhyCircuit.demo(); toast('自动演示：闭合开关 → 串联读数 → 改变电源电压 → 并联对比'); }
      else { click('#circReset'); }
    }else{ toast('当前页面暂无可演示的实验'); }
  }

  /* ================= 快捷键 ================= */
  document.addEventListener('keydown',function(e){
    if(e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if(e.key==='Escape'){ closeExam(); closeDeep(); help.classList.remove('open'); hideTermTip(); return; }
    var k=e.key.toLowerCase();
    if(k==='e'){ e.preventDefault(); drawer.classList.contains('open')?closeExam():openExam(); }
    else if(k==='d'){ e.preventDefault(); demoActive(); }
    else if(k==='r'){ e.preventDefault(); resetActive(); }
    else if(k==='?' || k==='h'){ e.preventDefault(); help.classList.toggle('open'); }
  });

  /* 子页切换时刷新教练栏与热区 */
  document.addEventListener('click',function(e){
    if(e.target.closest('.subtab')) setTimeout(refresh,30);
    if(e.target.closest('#benchAdd,#titDrop5,#titDrop1,#titDropHalf,#prepNext')) setTimeout(pulsePour,0);
  },true);
  window.addEventListener('hashchange',function(){setTimeout(refresh,60)});

  /* ================= 初始化 ================= */
  observeApparatus();
  decorateTerms();
  refresh();
  setTimeout(refresh,120);
})();