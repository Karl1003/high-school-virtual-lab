(function(){
  'use strict';
  if(!document.getElementById('view-phy') || !document.getElementById('projCanvas')) return;
  var T=window.LabTools, $=T.$, G=9.8;
  var cv=$('#projCanvas'), ctx=cv.getContext('2d');
  var st={v0:4,h:5,t:0,tf:1.01,finished:false,running:false,raf:0,rows:[]};
  function calc(){
    st.tf=Math.sqrt(2*st.h/G);
    st.rows=[];
    for(var k=0;k*0.1<=st.tf+1e-6;k++){
      var t=Math.min(k*0.1,st.tf);
      st.rows.push({t:t,x:st.v0*t,y:0.5*G*t*t,vx:st.v0,vy:G*t});
    }
    var last=st.rows[st.rows.length-1];
    if(!last || Math.abs(last.t-st.tf)>1e-4) st.rows.push({t:st.tf,x:st.v0*st.tf,y:st.h,vx:st.v0,vy:G*st.tf});
  }
  function arrow(x1,y1,x2,y2,color,label){
    ctx.save(); ctx.strokeStyle=color; ctx.fillStyle=color; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
    var a=Math.atan2(y2-y1,x2-x1);
    ctx.beginPath(); ctx.moveTo(x2,y2); ctx.lineTo(x2-9*Math.cos(a-0.42),y2-9*Math.sin(a-0.42)); ctx.lineTo(x2-9*Math.cos(a+0.42),y2-9*Math.sin(a+0.42)); ctx.closePath(); ctx.fill();
    if(label){ ctx.font='11px Consolas,monospace'; ctx.fillText(label,x2+4,y2+3); }
    ctx.restore();
  }
  function draw(){
    if(!$('#phy-projectile') || getComputedStyle($('#phy-projectile')).display==='none') return;
    var size=T.fitCanvas(cv), w=size.w, h=size.h;
    ctx.clearRect(0,0,w,h);
    var L=48, R=18, Tp=28, B=42;
    var plotW=w-L-R, plotH=h-Tp-B;
    var tf=Math.sqrt(2*st.h/G), maxX=Math.max(st.v0*tf*1.12, 2), maxY=Math.max(st.h*1.12, 2);
    var scale=Math.min(plotW/maxX, plotH/maxY);
    var groundY=h-B, startX=L+8, startY=groundY-st.h*scale;
    /* 网格 */
    ctx.save(); ctx.strokeStyle='rgba(42,54,68,.7)'; ctx.lineWidth=1;
    for(var gx=1;gx*scale<=plotW+1 && gx<=Math.ceil(maxX);gx++){
      var xx=startX+gx*scale;
      if(xx>w-R) break;
      ctx.beginPath(); ctx.moveTo(xx,Tp); ctx.lineTo(xx,groundY); ctx.stroke();
      ctx.fillStyle='#5d7189'; ctx.font='10px Consolas,monospace'; ctx.fillText(gx+' m',xx-9,groundY+15);
    }
    for(var gy=1;gy*scale<=plotH+1 && gy<=Math.ceil(maxY);gy++){
      var yy=groundY-gy*scale;
      if(yy<Tp) break;
      ctx.beginPath(); ctx.moveTo(L,yy); ctx.lineTo(w-R,yy); ctx.stroke();
      ctx.fillStyle='#5d7189'; ctx.fillText(gy+' m',4,yy+3);
    }
    ctx.restore();
    /* 地面与平台 */
    ctx.strokeStyle='#44576d'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(L,groundY); ctx.lineTo(w-R,groundY); ctx.stroke();
    ctx.strokeStyle='#6c829a'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.moveTo(startX-8,startY); ctx.lineTo(startX,startY); ctx.stroke();
    ctx.setLineDash([4,5]); ctx.strokeStyle='rgba(108,130,154,.7)'; ctx.lineWidth=1.4;
    ctx.beginPath(); ctx.moveTo(startX,startY); ctx.lineTo(startX,groundY); ctx.stroke(); ctx.setLineDash([]);
    /* 轨迹与频闪点 */
    var tNow=st.finished?tf:st.t;
    ctx.strokeStyle='rgba(63,182,168,.85)'; ctx.lineWidth=2.2;
    ctx.beginPath();
    for(var i=0;i<=40;i++){
      var tt=tNow*i/40, px=startX+st.v0*tt*scale, py=startY+0.5*G*tt*tt*scale;
      if(i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py);
    }
    ctx.stroke();
    for(var k=0;k<st.rows.length;k++){
      var r=st.rows[k]; if(r.t>tNow+1e-6) break;
      var px2=startX+r.x*scale, py2=startY+r.y*scale;
      /* 竖直自由落体对照点 */
      ctx.fillStyle='rgba(139,155,176,.55)';
      ctx.beginPath(); ctx.arc(startX,py2,3.2,0,Math.PI*2); ctx.fill();
      ctx.strokeStyle='rgba(79,156,249,.35)'; ctx.lineWidth=1;
      ctx.beginPath(); ctx.moveTo(startX,py2); ctx.lineTo(px2,py2); ctx.stroke();
      ctx.fillStyle='#3fb6a8';
      ctx.beginPath(); ctx.arc(px2,py2,4.2,0,Math.PI*2); ctx.fill();
    }
    /* 当前小球与速度分解 */
    var bx=startX+st.v0*tNow*scale, by=startY+0.5*G*tNow*tNow*scale;
    var grd=ctx.createRadialGradient(bx-3,by-4,1,bx,by,9);
    grd.addColorStop(0,'#fff'); grd.addColorStop(.35,'#ffb86b'); grd.addColorStop(1,'#a05b16');
    ctx.fillStyle=grd; ctx.beginPath(); ctx.arc(bx,by,8,0,Math.PI*2); ctx.fill();
    if(tNow>0.02){
      var vx=st.v0, vy=G*tNow, vs=Math.min(20,Math.max(8,scale*1.5));
      arrow(bx,by,bx+vx*vs,by,'#4f9cf9','vx');
      arrow(bx,by,bx,by+vy*vs,'#ef6b6b','vy');
      ctx.save(); ctx.setLineDash([3,3]); ctx.strokeStyle='rgba(230,237,243,.55)';
      ctx.beginPath(); ctx.moveTo(bx,by); ctx.lineTo(bx+vx*vs,by+vy*vs); ctx.stroke(); ctx.restore();
    }
    ctx.fillStyle='#8b9bb0'; ctx.font='11px "Microsoft YaHei",sans-serif';
    ctx.fillText('抛出点 O（斜槽末端水平）',startX+10,Math.max(14,startY-8));
    ctx.fillText('竖直分运动对照',startX+8,groundY-8);
  }
  function updateKv(){
    var t=st.finished?st.tf:st.t;
    var vx=st.v0, vy=G*t, v=Math.hypot(vx,vy), ang=Math.atan2(vy,vx)*180/Math.PI;
    $('#projKv').innerHTML='<span>时间 t</span><span>'+t.toFixed(2)+' s</span>'+
      '<span>水平速度 vx</span><span>'+vx.toFixed(2)+' m/s（恒定）</span>'+
      '<span>竖直速度 vy</span><span>'+vy.toFixed(2)+' m/s</span>'+
      '<span>合速度 v</span><span>'+v.toFixed(2)+' m/s</span>'+
      '<span>速度方向</span><span>'+ang.toFixed(1)+'°（与水平方向夹角）</span>';
  }
  function updateTable(){
    var tNow=st.finished?st.tf:st.t, html='', n=0;
    for(var i=0;i<st.rows.length;i++){
      var r=st.rows[i]; if(r.t>tNow+1e-6) break;
      n++;
      html+='<tr><td>'+r.t.toFixed(2)+'</td><td>'+r.x.toFixed(2)+'</td><td>'+r.y.toFixed(2)+'</td><td>'+r.vx.toFixed(2)+'</td><td>'+r.vy.toFixed(2)+'</td></tr>';
    }
    $('#projRows').innerHTML=html||'<tr><td colspan="5" class="note">点击“释放钢球”采集数据</td></tr>';
    $('#projCount').textContent=n+' 个点';
  }
  function setFlowDone(){
    var steps=document.querySelectorAll('#projFlow .flow-step');
    var active=st.finished?5:2, done=st.finished?5:3;
    T.setFlow('projFlow',active,done);
  }
  function updateHeader(){
    $('#projV0').textContent=st.v0.toFixed(1)+' m/s';
    $('#projH').textContent=st.h.toFixed(1)+' m';
    $('#projT').textContent=Math.sqrt(2*st.h/G).toFixed(2)+' s';
    $('#projX').textContent=(st.v0*Math.sqrt(2*st.h/G)).toFixed(2)+' m';
    $('#lblProjV0').textContent=st.v0.toFixed(1)+' m/s';
    $('#lblProjH').textContent=st.h.toFixed(1)+' m';
  }
  function reset(keepInputs){
    cancelAnimationFrame(st.raf);
    st.t=0; st.finished=false; st.running=false;
    calc(); updateHeader(); updateKv(); updateTable();
    $('#projState').textContent='待释放';
    $('#projLaunch').disabled=false;
    $('#projConclusion').textContent='点击“释放钢球”后在斜槽末端水平释放，观察水平匀速与竖直自由落体的独立性；频闪点每 0.1 s 记录一次。';
    setFlowDone(); draw();
  }
  function launch(){
    cancelAnimationFrame(st.raf);
    calc(); st.t=0; st.finished=false; st.running=true;
    $('#projLaunch').disabled=true; $('#projState').textContent='运动中…';
    setFlowDone(); updateKv(); updateTable(); draw();
    var t0=performance.now(), dur=1500;
    function frame(now){
      var p=Math.min(1,(now-t0)/dur);
      st.t=st.tf*p;
      updateKv(); updateTable(); draw();
      if(p<1){ st.raf=requestAnimationFrame(frame); return; }
      st.t=st.tf; st.finished=true; st.running=false;
      var tf=st.tf, xr=st.v0*tf;
      $('#projState').textContent='已完成';
      $('#projLaunch').disabled=false;
      $('#projConclusion').textContent='水平方向：相等时间间隔内 Δx=v₀Δt 不变 → 匀速直线运动；竖直方向：相邻相等时间位移差 Δy=gT² → 自由落体运动。飞行时间 t=√(2h/g)='+tf.toFixed(2)+' s，水平射程 x=v₀t='+xr.toFixed(2)+' m；改变 v₀ 只改变射程，不改变飞行时间（同一高度）。';
      T.setFlow('projFlow',-1,5); updateKv(); updateTable(); draw();
    }
    st.raf=requestAnimationFrame(frame);
  }
  $('#projV0Input').addEventListener('input',function(){st.v0=parseFloat(this.value);reset()});
  $('#projHInput').addEventListener('input',function(){st.h=parseFloat(this.value);reset()});
  $('#projLaunch').addEventListener('click',launch);
  $('#projReset').addEventListener('click',function(){reset()});
  $('#projCsv').addEventListener('click',function(){
    if(!st.rows.length) calc();
    var lines=['t/s,x/m,y下落/m,vx/(m·s^-1),vy/(m·s^-1)'];
    st.rows.forEach(function(r){lines.push([r.t.toFixed(2),r.x.toFixed(2),r.y.toFixed(2),r.vx.toFixed(2),r.vy.toFixed(2)].join(','))});
    T.downloadCsv('平抛运动-频闪数据.csv',lines);
  });
  $('#projSave').addEventListener('click',function(){
    window.LabNotebook.add({lab:'物理',experiment:'探究平抛运动的特点',summary:'v₀='+st.v0.toFixed(1)+' m/s，h='+st.h.toFixed(1)+' m；t='+Math.sqrt(2*st.h/G).toFixed(2)+' s，射程 x='+(st.v0*Math.sqrt(2*st.h/G)).toFixed(2)+' m；频闪点 '+st.rows.length+' 个'+(st.finished?'（已完成）':'（未完成）')});
  });
  window.addEventListener('resize',function(){draw()});
  function activateFromHash(){
    if(location.hash==='#projectile'){
      var b=document.querySelector('.subtab[data-phy="projectile"]'); if(b) b.click();
    }
  }
  window.addEventListener('hashchange',activateFromHash);
  window.PhyProjectile={draw:draw,reset:function(){reset()}};
  reset();
  activateFromHash();
})();