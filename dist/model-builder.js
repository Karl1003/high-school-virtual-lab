(function(){
  'use strict';
  if(!document.getElementById('view-model')) return;
  var T=window.LabTools, $=T.$, $$=T.$, cv=$('#buildCanvas'), ctx=cv?cv.getContext('2d'):null;
  if(!cv) return;
  var COLORS={H:{c:'#f2f5f8',t:'#0d1117',n:'氢'},C:{c:'#6b7380',t:'#ffffff',n:'碳'},O:{c:'#ef5b5b',t:'#ffffff',n:'氧'},N:{c:'#5b8ef0',t:'#ffffff',n:'氮'},S:{c:'#e0b84f',t:'#1a1408',n:'硫'},F:{c:'#7ee787',t:'#08160d',n:'氟'},B:{c:'#f08a6c',t:'#160b07',n:'硼'},Na:{c:'#a78bfa',t:'#120c22',n:'钠'},Cl:{c:'#4ecb8f',t:'#06170f',n:'氯'}};
  var ORDER=['Na','B','C','N','H','S','O','F','Cl'];
  var SUBS={'0':'₀','1':'₁','2':'₂','3':'₃','4':'₄','5':'₅','6':'₆','7':'₇','8':'₈','9':'₉'};
  function fmtNum(n){ return n===1?'':String(n).replace(/\d/g,function(d){return SUBS[d]}); }
  var TARGETS=[
    {key:'h2o',name:'水',formula:'H₂O',atoms:{H:2,O:1},hint:'O 与 2 个 H 形成 V 形结构，键角约 104.5°。'},
    {key:'co2',name:'二氧化碳',formula:'CO₂',atoms:{C:1,O:2},hint:'直线形，C 与两个 O 形成双键，键角 180°。'},
    {key:'ch4',name:'甲烷',formula:'CH₄',atoms:{C:1,H:4},hint:'正四面体形，键角 109.5°。'},
    {key:'nh3',name:'氨',formula:'NH₃',atoms:{N:1,H:3},hint:'三角锥形，N 上有一对孤对电子，键角约 107°。'},
    {key:'c2h4',name:'乙烯',formula:'C₂H₄',atoms:{C:2,H:4},hint:'平面形，C=C 双键，键角约 120°。'},
    {key:'c2h2',name:'乙炔',formula:'C₂H₂',atoms:{C:2,H:2},hint:'直线形，C≡C 三键，键角 180°。'},
    {key:'c6h6',name:'苯',formula:'C₆H₆',atoms:{C:6,H:6},hint:'平面正六边形，键角 120°；碳碳键完全相同。'},
    {key:'so2',name:'二氧化硫',formula:'SO₂',atoms:{S:1,O:2},hint:'V 形，S 上有 1 对孤对电子，键角约 119°。'},
    {key:'bf3',name:'三氟化硼',formula:'BF₃',atoms:{B:1,F:3},hint:'平面三角形，B 为中心原子，键角 120°。'},
    {key:'nacl',name:'氯化钠（离子晶体）',formula:'NaCl',atoms:{Na:1,Cl:1},hint:'由 Na⁺ 与 Cl⁻ 按 1:1 通过离子键结合。'}
  ];
  var st={target:0,counts:{},tokens:[],matched:false,picked:null};

  function currentTarget(){ return TARGETS[st.target]; }
  function totalAtoms(){ return st.tokens.length; }
  function formulaOf(counts){
    var s='';
    ORDER.forEach(function(el){ var n=counts[el]||0; if(n>0) s+=el+fmtNum(n); });
    return s||'—';
  }
  function renderTargets(){
    $('#buildTargets').innerHTML=TARGETS.map(function(t,i){
      return '<button class="model-chip '+(i===st.target?'on':'')+'" data-t="'+i+'">'+t.name+'</button>';
    }).join('');
  }
  function renderPalette(){
    $('#atomPalette').innerHTML=ORDER.map(function(el){
      var c=COLORS[el];
      return '<button class="atom-btn '+(st.picked===el?'picked':'')+'" data-el="'+el+'" aria-label="加入'+c.n+'原子 '+el+'"><i style="background:'+c.c+';color:'+c.t+'">'+el+'</i><b>'+c.n+' '+el+'</b><small>'+(st.counts[el]||0)+' 个</small></button>';
    }).join('');
  }
  function evaluate(){
    var t=currentTarget(), ok=true;
    Object.keys(t.atoms).forEach(function(k){ if((st.counts[k]||0)!==t.atoms[k]) ok=false; });
    Object.keys(st.counts).forEach(function(k){ if((st.counts[k]||0)>0 && !(k in t.atoms)) ok=false; });
    return ok;
  }
  function setStatus(){
    var t=currentTarget(), pill=$('#buildStatus');
    st.matched=evaluate() && totalAtoms()>0;
    if(st.matched){
      pill.textContent='匹配成功 · '+t.formula; pill.className='pill ok';
      $('#buildHint').textContent='拼装成功！当前组成正好是'+t.name+'（'+t.formula+'），共 '+totalAtoms()+' 个原子。点击“查看三维模型”观察它的空间构型。';
      $('#buildView3D').disabled=false;
      $('#buildSave').disabled=false;
      T.setFlow('buildFlow',3,3);
    }else{
      var over=false;
      Object.keys(st.counts).forEach(function(k){ if((st.counts[k]||0)>(t.atoms[k]||0)) over=true; });
      pill.textContent=over?'原子偏多':'拼装中'; pill.className='pill'+(over?' bad':'');
      var tip=totalAtoms()===0?'从右侧托盘点击原子加入：目标 '+t.name+'（'+t.formula+'）。':(over?'有元素加多了：撤销多出的原子再继续。':'当前组成 '+formulaOf(st.counts)+'，继续按目标 '+t.formula+' 调整原子种类和个数。');
      $('#buildHint').textContent=tip;
      $('#buildView3D').disabled=true;
      $('#buildSave').disabled=!st.matched;
      T.setFlow('buildFlow',1,totalAtoms()>0?1:0);
    }
    $('#buildFormula').textContent=formulaOf(st.counts);
    $('#buildTotal').textContent=String(totalAtoms());
    if($('#buildTargetShort')) $('#buildTargetShort').textContent=t.name+' '+t.formula;
    $('#buildTarget').innerHTML='目标：<strong>'+t.name+'</strong>（'+t.formula+'）<br><span class="note">'+t.hint+'</span>';
  }
  function draw(ts){
    if(!$('#modelBuild') || getComputedStyle($('#modelBuild')).display==='none') return;
    var size=T.fitCanvas(cv), w=size.w, h=size.h;
    ctx.clearRect(0,0,w,h);
    /* 拼装台背景：圆底烧瓶轮廓 */
    ctx.save();
    ctx.strokeStyle='rgba(120,150,180,.28)'; ctx.lineWidth=2;
    ctx.beginPath();
    ctx.moveTo(w/2-26,h*0.12); ctx.lineTo(w/2-26,h*0.3);
    ctx.bezierCurveTo(w/2-110,h*0.42,w/2-105,h*0.84,w/2,h*0.88);
    ctx.bezierCurveTo(w/2+105,h*0.84,w/2+110,h*0.42,w/2+26,h*0.3);
    ctx.lineTo(w/2+26,h*0.12); ctx.stroke();
    ctx.fillStyle='rgba(63,182,168,.04)'; ctx.fill();
    ctx.restore();
    /* 目标与成功状态 */
    var t=currentTarget();
    ctx.textAlign='center';
    ctx.font='12px "Microsoft YaHei"'; ctx.fillStyle='rgba(139,155,176,.9)';
    ctx.fillText('目标：'+t.name+' · '+t.formula,w/2,24);
    if(st.matched){
      var pulse=0.5+0.5*Math.sin((ts||0)/350);
      ctx.strokeStyle='rgba(78,203,143,'+(0.35+0.45*pulse)+')'; ctx.lineWidth=3;
      ctx.beginPath(); ctx.arc(w/2,h*0.55,Math.min(w,h)*0.36,0,Math.PI*2); ctx.stroke();
      ctx.fillStyle='#bff3df'; ctx.font='bold 15px "Microsoft YaHei"';
      ctx.fillText('✓ 匹配成功 · 点击右侧“查看三维模型”',w/2,h-16);
    }else if(!st.tokens.length){
      ctx.fillStyle='rgba(139,155,176,.75)'; ctx.font='13px "Microsoft YaHei"';
      ctx.fillText('点击右侧原子，把原子放进拼装瓶',w/2,h*0.54);
    }
    /* 原子绘制：网格排布 */
    var tokens=st.tokens, n=tokens.length;
    if(n){
      var cols=Math.min(6,Math.max(1,Math.ceil(Math.sqrt(n*1.8))));
      var rows=Math.ceil(n/cols);
      var rad=n>9?16:21, gap=rad*2.55;
      var startX=w/2-(cols-1)*gap/2, startY=h*0.55-(rows-1)*gap/2;
      tokens.forEach(function(el,i){
        var r=Math.floor(i/cols), c=i%cols;
        var countInRow=Math.min(cols,n-r*cols);
        var rowStartX=w/2-(countInRow-1)*gap/2;
        var x=rowStartX+c*gap, y=startY+r*gap;
        var col=COLORS[el];
        var g=ctx.createRadialGradient(x-rad*.35,y-rad*.4,rad*.1,x,y,rad);
        g.addColorStop(0,'#ffffff'); g.addColorStop(.3,col.c); g.addColorStop(1,shade(col.c,-40));
        ctx.beginPath(); ctx.arc(x,y,rad,0,Math.PI*2); ctx.fillStyle=g; ctx.fill();
        ctx.strokeStyle='rgba(0,0,0,.35)'; ctx.lineWidth=1; ctx.stroke();
        ctx.fillStyle=col.t; ctx.font='bold '+(rad>18?12:10)+'px Consolas,monospace'; ctx.textAlign='center'; ctx.textBaseline='middle';
        ctx.fillText(el,x,y+0.5);
        ctx.textAlign='left'; ctx.textBaseline='alphabetic';
      });
    }
    ctx.textAlign='left';
  }
  function shade(hex,p){
    var n=parseInt(hex.slice(1),16), r=(n>>16)+p, g=((n>>8)&255)+p, b=(n&255)+p;
    r=Math.max(0,Math.min(255,r)); g=Math.max(0,Math.min(255,g)); b=Math.max(0,Math.min(255,b));
    return '#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1);
  }
  function loop(ts){ draw(ts); if($('#modelBuild').style.display!=='none' && st.matched) requestAnimationFrame(loop); }
  function refresh(){
    renderPalette(); renderTargets(); setStatus(); draw(performance.now());
    if(st.matched) requestAnimationFrame(loop);
  }
  function addAtom(el){
    st.tokens.push(el); st.counts[el]=(st.counts[el]||0)+1; st.picked=el;
    refresh();
    if(st.matched && $('#buildStatus')) $('#buildStatus').classList.add('ok');
  }
  function clearTray(){
    st.tokens=[]; st.counts={}; st.matched=false;
    refresh();
  }
  function selectTarget(i){
    st.target=i; st.tokens=[]; st.counts={}; st.matched=false;
    refresh();
  }
  function setMode(mode){
    var build=mode==='build';
    $('#modelBuild').style.display=build?'':'none';
    $('#modelView').style.display=build?'none':'';
    $('#modelTabBuild').classList.toggle('on',build);
    $('#modelTabView').classList.toggle('on',!build);
    $('#modelTabBuild').setAttribute('aria-selected',build?'true':'false');
    $('#modelTabView').setAttribute('aria-selected',!build?'true':'false');
    if($('#modelHeadActions')) $('#modelHeadActions').style.display=build?'none':'';
    if(build){ refresh(); }
    else{ var on=$('#modelChips .model-chip.on'); if(on) setTimeout(function(){ on.click(); },0); }
  }
  $('#modelTabView').addEventListener('click',function(){ setMode('view'); });
  $('#modelTabBuild').addEventListener('click',function(){ setMode('build'); });
  $('#atomPalette').addEventListener('click',function(e){
    var b=e.target.closest('.atom-btn'); if(b) addAtom(b.dataset.el);
  });
  $('#buildTargets').addEventListener('click',function(e){
    var b=e.target.closest('.model-chip'); if(b) selectTarget(Number(b.dataset.t));
  });
  $('#buildUndo').addEventListener('click',function(){
    var el=st.tokens.pop(); if(el){ st.counts[el]--; if(st.counts[el]<=0) delete st.counts[el]; }
    refresh();
  });
  $('#buildClear').addEventListener('click',clearTray);
  $('#buildView3D').addEventListener('click',function(){
    var t=currentTarget();
    T.setFlow('buildFlow',-1,4);
    setMode('view');
    var chip=document.querySelector('#modelChips .model-chip[data-key="'+t.key+'"]');
    if(chip) chip.click();
    window.scrollTo({top:0,behavior:'smooth'});
  });
  $('#buildSave').addEventListener('click',function(){
    var t=currentTarget();
    window.LabNotebook.add({lab:'模型工具',experiment:'拼分子 · '+t.name,summary:'成功拼出 '+t.formula+'（'+totalAtoms()+' 个原子）；'+t.hint});
  });
  window.addEventListener('resize',function(){ if($('#modelBuild').style.display!=='none') draw(performance.now()); });
  function fromHash(){
    var h=(location.hash||'').replace(/^#/,'');
    if(h==='build' || h.indexOf('build-')===0){
      setMode('build');
      var key=h.indexOf('build-')===0?h.slice(6):'';
      for(var i=0;i<TARGETS.length;i++) if(TARGETS[i].key===key){ selectTarget(i); break; }
      window.scrollTo(0,0);
    }else if(h && !document.querySelector('#modelChips .model-chip[data-key="'+h+'"]')){
      /* 保留默认模型 */
    }else if(h){ setMode('view'); }
  }
  window.addEventListener('hashchange',fromHash);
  refresh();
  fromHash();
  window.ModelBuilder={addAtom:addAtom, clear:clearTray, setMode:setMode};
})();