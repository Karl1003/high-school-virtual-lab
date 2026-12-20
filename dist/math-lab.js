(function(){
'use strict';
var S=window.LabSci||{};
var T=window.LabTools||{};
var N=S.notation||{fmt:function(v,d){return Number(v).toFixed(d==null?2:d);},deg:function(v,d){return Number(v).toFixed(d==null?1:d)+'°';},rad:function(v,d){return Number(v).toFixed(d==null?3:d)+' rad';},coord:function(x,y,d){return '('+Number(x).toFixed(d==null?2:d)+', '+Number(y).toFixed(d==null?2:d)+')';}};
var C=S.math||{};
var KEYS=['func','trig','vector','ellipse'];
var META={
  func:{title:'函数图像与变换',en:'Quadratic function and transformations',route:'#func'},
  trig:{title:'单位圆与三角函数',en:'Unit circle and trigonometric functions',route:'#trig'},
  vector:{title:'平面向量与数量积',en:'Plane vectors and dot product',route:'#vector'},
  ellipse:{title:'椭圆定义与离心率',en:'Ellipse definition and eccentricity',route:'#ellipse'}
};
var DEFAULTS={
  func:{a:1,h:0,k:0},
  trig:{theta:30},
  vector:{ax:3,ay:1,bx:1,by:3},
  ellipse:{a:5,c:3,phi:60}
};
var P=JSON.parse(JSON.stringify(DEFAULTS));
var state={key:'func',anim:null,trigGeom:null,vecGeom:null,ellGeom:null};
function $(id){ return document.getElementById(id); }
function $$(sel,root){ return Array.prototype.slice.call((root||document).querySelectorAll(sel)); }
function clamp(v,a,b){ return Math.max(a,Math.min(b,v)); }
function fit(cv){
  if(T.fitCanvas) return T.fitCanvas(cv);
  var r=cv.getBoundingClientRect(), dpr=Math.min(2,window.devicePixelRatio||1);
  cv.width=Math.max(1,Math.round(r.width*dpr)); cv.height=Math.max(1,Math.round(r.height*dpr));
  var ctx=cv.getContext('2d'); ctx.setTransform(dpr,0,0,dpr,0,0);
  return {w:r.width,h:r.height};
}
function clearPaper(ctx,w,h){ ctx.clearRect(0,0,w,h); ctx.fillStyle=C.paper; ctx.fillRect(0,0,w,h); }
function mapEqual(w,h,xmin,xmax,ymin,ymax,pad){
  var sx=(w-2*pad)/(xmax-xmin), sy=(h-2*pad)/(ymax-ymin), s=Math.min(sx,sy);
  var cx=(xmin+xmax)/2, cy=(ymin+ymax)/2;
  var xr=[cx-(w/2-pad)/s,cx+(w/2-pad)/s], yr=[cy-(h/2-pad)/s,cy+(h/2-pad)/s];
  return {x:function(x){return w/2+(x-cx)*s;},y:function(y){return h/2-(y-cy)*s;},s:s,xr:xr,yr:yr,pad:pad};
}
function mapRect(w,h,xmin,xmax,ymin,ymax,pad){
  var sx=(w-2*pad)/(xmax-xmin), sy=(h-2*pad)/(ymax-ymin), cx=(xmin+xmax)/2, cy=(ymin+ymax)/2;
  var xr=[cx-(w/2-pad)/sx,cx+(w/2-pad)/sx], yr=[cy-(h/2-pad)/sy,cy+(h/2-pad)/sy];
  return {x:function(x){return w/2+(x-cx)*sx;},y:function(y){return h/2-(y-cy)*sy;},sx:sx,sy:sy,xr:xr,yr:yr,pad:pad};
}
function tickText(v,step){
  if(step<1) return N.fmt(v,step<0.25?2:1);
  return N.trim(v,0);
}
function drawAxes(ctx,w,h,map,opt){
  opt=opt||{};
  var step=opt.step||1, pad=map.pad, xr=map.xr, yr=map.yr;
  clearPaper(ctx,w,h);
  ctx.save();
  ctx.lineWidth=1;
  ctx.strokeStyle=C.grid;
  var x0=Math.ceil(xr[0]/step)*step, y0=Math.ceil(yr[0]/step)*step;
  for(var x=x0;x<=xr[1]+1e-6;x+=step){
    var px=Math.round(map.x(x))+0.5;
    ctx.beginPath(); ctx.moveTo(px,pad); ctx.lineTo(px,h-pad); ctx.stroke();
  }
  for(var y=y0;y<=yr[1]+1e-6;y+=step){
    var py=Math.round(map.y(y))+0.5;
    ctx.beginPath(); ctx.moveTo(pad,py); ctx.lineTo(w-pad,py); ctx.stroke();
  }
  var hasX=yr[0]<=0&&yr[1]>=0, hasY=xr[0]<=0&&xr[1]>=0;
  var axisY=hasX?map.y(0):h-pad, axisX=hasY?map.x(0):pad;
  ctx.strokeStyle=C.axis; ctx.fillStyle=C.axis; ctx.lineWidth=1.4;
  ctx.beginPath(); ctx.moveTo(pad,axisY); ctx.lineTo(w-pad,axisY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(w-pad,axisY); ctx.lineTo(w-pad-9,axisY-4.5); ctx.lineTo(w-pad-9,axisY+4.5); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(axisX,h-pad); ctx.lineTo(axisX,pad); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(axisX,pad); ctx.lineTo(axisX-4.5,pad+9); ctx.lineTo(axisX+4.5,pad+9); ctx.closePath(); ctx.fill();
  ctx.font='10.5px Consolas,"Microsoft YaHei",monospace';
  ctx.fillStyle=C.muted;
  ctx.textAlign='center'; ctx.textBaseline='top';
  for(var tx=x0;tx<=xr[1]+1e-6;tx+=step){
    if(Math.abs(tx)<step*0.01&&hasY) continue;
    var tpx=map.x(tx);
    if(tpx<pad+2||tpx>w-pad-2) continue;
    ctx.strokeStyle=C.axis; ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(tpx,axisY-3); ctx.lineTo(tpx,axisY+3); ctx.stroke();
    if(opt.xTicks!==false) ctx.fillText(tickText(tx,step),tpx,axisY+7);
  }
  ctx.textAlign='right'; ctx.textBaseline='middle';
  for(var ty=y0;ty<=yr[1]+1e-6;ty+=step){
    if(Math.abs(ty)<step*0.01) continue;
    var tpy=map.y(ty);
    if(tpy<pad+2||tpy>h-pad-2) continue;
    ctx.strokeStyle=C.axis; ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(axisX-3,tpy); ctx.lineTo(axisX+3,tpy); ctx.stroke();
    if(opt.yTicks!==false) ctx.fillText(tickText(ty,step),axisX-7,tpy);
  }
  if(hasX&&hasY){
    ctx.font='600 11px Consolas,"Microsoft YaHei",monospace';
    ctx.fillStyle=C.ink; ctx.textAlign='right'; ctx.textBaseline='top';
    ctx.fillText(opt.origin||'O',map.x(0)-6,map.y(0)+5);
  }
  ctx.font='600 12.5px "Microsoft YaHei",sans-serif';
  ctx.fillStyle=C.ink;
  ctx.textAlign='right'; ctx.textBaseline='bottom';
  ctx.fillText(opt.xLabel||'x',w-pad-3,axisY-7);
  ctx.textAlign='left'; ctx.textBaseline='top';
  ctx.fillText(opt.yLabel||'y',axisX+8,pad+1);
  ctx.restore();
}
function clipPlot(ctx,w,h,pad,fn){
  ctx.save();
  ctx.beginPath(); ctx.rect(pad-1,pad-1,w-2*pad+2,h-2*pad+2); ctx.clip();
  fn();
  ctx.restore();
}
function arrow(ctx,x1,y1,x2,y2,color,width,dash){
  var dx=x2-x1, dy=y2-y1, len=Math.sqrt(dx*dx+dy*dy);
  if(len<1) return;
  var ang=Math.atan2(dy,dx);
  ctx.save();
  ctx.strokeStyle=color; ctx.fillStyle=color; ctx.lineWidth=width||2.2; ctx.lineCap='round';
  if(dash) ctx.setLineDash(dash);
  ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
  ctx.setLineDash([]);
  var head=clamp(len*0.22,6,11);
  ctx.beginPath(); ctx.moveTo(x2,y2);
  ctx.lineTo(x2-head*Math.cos(ang-0.4),y2-head*Math.sin(ang-0.4));
  ctx.lineTo(x2-head*Math.cos(ang+0.4),y2-head*Math.sin(ang+0.4));
  ctx.closePath(); ctx.fill();
  ctx.restore();
}
function softLabel(ctx,text,x,y,color,align){
  ctx.save();
  ctx.font='600 11.5px "Microsoft YaHei",sans-serif';
  ctx.textAlign=align||'left'; ctx.textBaseline='middle';
  var tw=ctx.measureText(text).width;
  var bx=align==='center'?x-tw/2-4:align==='right'?x-tw-8:x-4;
  ctx.fillStyle=C.paper; ctx.globalAlpha=0.86; ctx.fillRect(bx,y-9,tw+8,18); ctx.globalAlpha=1;
  ctx.fillStyle=color; ctx.fillText(text,x,y);
  ctx.restore();
}
function shiftTerm(h){
  if(Math.abs(h)<1e-9) return 'x²';
  return h>0?'(x − '+N.fmt(h,1)+')²':'(x + '+N.fmt(-h,1)+')²';
}
function signedTerm(v,unit,d){
  if(Math.abs(v)<1e-9) return '';
  return (v>0?' + ':' − ')+N.fmt(Math.abs(v),d)+(unit||'');
}
function quadRoots(a,h,k){
  var disc=-4*a*k;
  if(disc<0) return {disc:disc,roots:null,text:'无实数根（Δ < 0）'};
  if(Math.abs(disc)<1e-9) return {disc:0,roots:[h],text:'x₁ = x₂ = '+N.fmt(h,2)};
  var r=Math.sqrt(disc/(4*a*a));
  var xs=[h-r,h+r].sort(function(x,y){return x-y;});
  return {disc:disc,roots:xs,text:'x₁ = '+N.fmt(xs[0],2)+'，x₂ = '+N.fmt(xs[1],2)};
}
function drawFunc(){
  var cv=$('mathFuncCanvas'); if(!cv||!cv.getClientRects().length) return;
  var size=fit(cv), ctx=cv.getContext('2d'), w=size.w, h=size.h;
  var p=P.func, map=mapRect(w,h,-8,8,-5,5,34);
  drawAxes(ctx,w,h,map,{step:1,xLabel:'x',yLabel:'y'});
  clipPlot(ctx,w,h,34,function(){
    var px, xw, yw, py, started;
    ctx.save();
    ctx.setLineDash([5,4]); ctx.strokeStyle=C.fnRef; ctx.lineWidth=1.8;
    ctx.beginPath(); started=false;
    for(px=34;px<=w-34;px+=2){
      xw=map.xr[0]+(px-34)/(w-68)*(map.xr[1]-map.xr[0]);
      yw=xw*xw;
      py=map.y(yw);
      if(!started){ ctx.moveTo(px,py); started=true; } else ctx.lineTo(px,py);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle=C.fn; ctx.lineWidth=2.6;
    ctx.beginPath(); started=false;
    for(px=34;px<=w-34;px+=2){
      xw=map.xr[0]+(px-34)/(w-68)*(map.xr[1]-map.xr[0]);
      yw=p.a*(xw-p.h)*(xw-p.h)+p.k;
      py=map.y(yw);
      if(!started){ ctx.moveTo(px,py); started=true; } else ctx.lineTo(px,py);
    }
    ctx.stroke();
    ctx.setLineDash([6,5]); ctx.strokeStyle=C.feature2; ctx.lineWidth=1.4;
    ctx.beginPath(); ctx.moveTo(map.x(p.h),map.y(map.yr[0])); ctx.lineTo(map.x(p.h),map.y(map.yr[1])); ctx.stroke();
    ctx.setLineDash([]);
    var q=quadRoots(p.a,p.h,p.k);
    if(q.roots){
      ctx.fillStyle=C.feature;
      q.roots.forEach(function(rx){ ctx.beginPath(); ctx.arc(map.x(rx),map.y(0),4,0,Math.PI*2); ctx.fill(); });
    }
    var vx=map.x(p.h), vy=map.y(p.k);
    ctx.fillStyle=C.paper; ctx.beginPath(); ctx.arc(vx,vy,7.5,0,Math.PI*2); ctx.fill();
    ctx.fillStyle=C.feature; ctx.beginPath(); ctx.arc(vx,vy,4.8,0,Math.PI*2); ctx.fill();
    softLabel(ctx,'V'+N.coord(p.h,p.k,2),vx+10,vy-12,C.feature,'left');
    ctx.restore();
  });
  syncFuncUI();
}
function syncFuncUI(){
  var p=P.func, q=quadRoots(p.a,p.h,p.k), b=-2*p.a*p.h, c=p.a*p.h*p.h+p.k;
  if($('funcA')) $('funcA').value=p.a;
  if($('funcH')) $('funcH').value=p.h;
  if($('funcK')) $('funcK').value=p.k;
  if($('funcALbl')) $('funcALbl').textContent=N.fmt(p.a,1);
  if($('funcHLbl')) $('funcHLbl').textContent=N.fmt(p.h,1);
  if($('funcKLbl')) $('funcKLbl').textContent=N.fmt(p.k,1);
  var vf='y = '+(p.a<0?'−':'')+N.fmt(Math.abs(p.a),1)+shiftTerm(p.h)+signedTerm(p.k,'',1);
  if($('funcEqVertex')) $('funcEqVertex').textContent=vf;
  if($('funcEqStd')) $('funcEqStd').textContent='y = '+N.fmt(p.a,2)+'x²'+signedTerm(b,'x',2)+signedTerm(c,'',2);
  if($('funcVertexMetric')) $('funcVertexMetric').textContent=N.coord(p.h,p.k,2);
  if($('funcAxisMetric')) $('funcAxisMetric').textContent='x = '+N.fmt(p.h,2);
  if($('funcDiscMetric')) $('funcDiscMetric').textContent=N.fmt(q.disc,2);
  if($('funcRangeMetric')) $('funcRangeMetric').textContent=p.a>0?'['+N.fmt(p.k,2)+', +∞)':'(−∞, '+N.fmt(p.k,2)+']';
  if($('funcRoots')) $('funcRoots').textContent=q.text;
  if($('funcMono')) $('funcMono').textContent=p.a>0?('在 (−∞, '+N.fmt(p.h,2)+'] 上单调递减，在 ['+N.fmt(p.h,2)+', +∞) 上单调递增；最小值 '+N.fmt(p.k,2)):('在 (−∞, '+N.fmt(p.h,2)+'] 上单调递增，在 ['+N.fmt(p.h,2)+', +∞) 上单调递减；最大值 '+N.fmt(p.k,2));
  if($('funcSummary')) $('funcSummary').textContent='顶点式 '+vf+'；对称轴 x = '+N.fmt(p.h,2)+'；Δ = '+N.fmt(q.disc,2)+'；'+q.text;
}
function cleanUnit(v){
  if(Math.abs(v)<1e-10) return 0;
  if(Math.abs(v-1)<1e-10) return 1;
  if(Math.abs(v+1)<1e-10) return -1;
  return v;
}
function trigInfo(theta){
  var rad=theta*Math.PI/180, s=cleanUnit(Math.sin(rad)), c=cleanUnit(Math.cos(rad));
  var tan=Math.abs(c)<1e-9?null:cleanUnit(s/c);
  var m=((theta%360)+360)%360;
  var quad=m===0?'x 轴正半轴':m===90?'y 轴正半轴':m===180?'x 轴负半轴':m===270?'y 轴负半轴':m<90?'第一象限':m<180?'第二象限':m<270?'第三象限':'第四象限';
  var signs=m===0||m===90||m===180||m===270?'轴上角（不属于任何象限）':((s>0?'sin + / ':'sin − / ')+(c>0?'cos + / ':'cos − / ')+(s/c>0?'tan +':'tan −'));
  return {rad:rad,sin:s,cos:c,tan:tan,quad:quad,signs:signs};
}
function drawTrig(){
  var cv=$('mathTrigCanvas'); if(!cv||!cv.getClientRects().length) return;
  var size=fit(cv), ctx=cv.getContext('2d'), w=size.w, h=size.h;
  var theta=P.trig.theta, info=trigInfo(theta), rad=info.rad;
  clearPaper(ctx,w,h);
  var leftW=w<560?w*0.48:w*0.42, cx=leftW/2, cy=h/2, R=Math.min(leftW*0.31,h*0.33);
  state.trigGeom={cx:cx,cy:cy,R:R,leftW:leftW};
  ctx.save();
  ctx.strokeStyle=C.axis; ctx.fillStyle=C.axis; ctx.lineWidth=1.2;
  ctx.beginPath(); ctx.moveTo(cx-R-28,cy); ctx.lineTo(cx+R+28,cy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx+R+28,cy); ctx.lineTo(cx+R+20,cy-4); ctx.lineTo(cx+R+20,cy+4); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx,cy+R+28); ctx.lineTo(cx,cy-R-28); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx,cy-R-28); ctx.lineTo(cx-4,cy-R-20); ctx.lineTo(cx+4,cy-R-20); ctx.closePath(); ctx.fill();
  ctx.strokeStyle=C.grid; ctx.lineWidth=1;
  for(var gx=-2;gx<=2;gx++){
    if(gx===0) continue;
    ctx.beginPath(); ctx.moveTo(cx+gx*R,cy-R-8); ctx.lineTo(cx+gx*R,cy+R+8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx-R-8,cy+gx*R); ctx.lineTo(cx+R+8,cy+gx*R); ctx.stroke();
  }
  ctx.strokeStyle=C.fn; ctx.lineWidth=1.8; ctx.beginPath(); ctx.arc(cx,cy,R,0,Math.PI*2); ctx.stroke();
  var m=((theta%360)+360)%360, swept=(-m)*Math.PI/180;
  ctx.strokeStyle=C.angle; ctx.lineWidth=3.2; ctx.beginPath(); ctx.arc(cx,cy,R*0.27,0,swept,true); ctx.stroke();
  var px=cx+info.cos*R, py=cy-info.sin*R;
  ctx.setLineDash([4,4]); ctx.strokeStyle=C.muted; ctx.lineWidth=1.2;
  ctx.beginPath(); ctx.moveTo(px,py); ctx.lineTo(px,cy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(px,py); ctx.lineTo(cx,py); ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle=C.fn; ctx.lineWidth=2.4; ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(px,py); ctx.stroke();
  ctx.strokeStyle=C.feature; ctx.lineWidth=3.2;
  ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(px,cy); ctx.stroke();
  ctx.strokeStyle=C.locus; ctx.lineWidth=3.2;
  ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(cx,py); ctx.stroke();
  ctx.strokeStyle=C.feature2; ctx.lineWidth=1.4; ctx.setLineDash([5,4]);
  ctx.beginPath(); ctx.moveTo(cx+R,cy-R*1.25); ctx.lineTo(cx+R,cy+R*1.25); ctx.stroke();
  ctx.setLineDash([]);
  if(info.tan!==null&&Math.abs(info.tan)<1.28){
    var ty=cy-info.tan*R;
    ctx.strokeStyle=C.feature2; ctx.lineWidth=3;
    ctx.beginPath(); ctx.moveTo(cx+R,cy); ctx.lineTo(cx+R,ty); ctx.stroke();
    ctx.fillStyle=C.feature2; ctx.beginPath(); ctx.arc(cx+R,ty,4,0,Math.PI*2); ctx.fill();
    softLabel(ctx,'tan θ',cx+R+6,clamp(ty,cy-R*1.2,cy+R*1.2),C.feature2,'left');
  }
  ctx.fillStyle=C.feature; ctx.beginPath(); ctx.arc(px,py,5.2,0,Math.PI*2); ctx.fill();
  ctx.fillStyle=C.ink; ctx.font='600 12px "Microsoft YaHei",sans-serif'; ctx.textAlign='left'; ctx.textBaseline='bottom';
  ctx.fillText('P(cos θ, sin θ)',clamp(px+8,4,leftW-100),clamp(py-8,16,h-4));
  ctx.fillStyle=C.muted; ctx.font='10.5px Consolas,"Microsoft YaHei",monospace'; ctx.textAlign='center'; ctx.textBaseline='top';
  ctx.fillText('1',cx+R,cy+5); ctx.fillText('−1',cx-R,cy+5); ctx.fillText('1',cx+4,cy-R); ctx.fillText('−1',cx+4,cy+R);
  ctx.restore();
  var wx0=leftW+18, wx1=w-20, wy0=36, wy1=h-34, mid=(wy0+wy1)/2, amp=(wy1-wy0)*0.34;
  ctx.save();
  ctx.strokeStyle=C.grid; ctx.lineWidth=1;
  for(var tick=0;tick<=720;tick+=90){
    var gxx=wx0+(wx1-wx0)*tick/720;
    ctx.beginPath(); ctx.moveTo(gxx,wy0-8); ctx.lineTo(gxx,wy1+8); ctx.stroke();
  }
  ctx.strokeStyle=C.axis; ctx.lineWidth=1.3;
  ctx.beginPath(); ctx.moveTo(wx0-4,mid); ctx.lineTo(wx1+4,mid); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(wx0,wy0-10); ctx.lineTo(wx0,wy1+10); ctx.stroke();
  ctx.font='10px Consolas,"Microsoft YaHei",monospace'; ctx.fillStyle=C.muted; ctx.textAlign='center'; ctx.textBaseline='top';
  [0,180,360,540,720].forEach(function(a){ ctx.fillText(a+'°',wx0+(wx1-wx0)*a/720,wy1+12); });
  ctx.textAlign='right'; ctx.textBaseline='middle';
  ctx.fillText('1',wx0-5,mid-amp); ctx.fillText('0',wx0-5,mid); ctx.fillText('−1',wx0-5,mid+amp);
  function wave(fn,color){
    ctx.strokeStyle=color; ctx.lineWidth=2.1; ctx.beginPath();
    var started=false;
    for(var a=0;a<=720;a+=2){
      var xx=wx0+(wx1-wx0)*a/720, yy=mid-fn(a*Math.PI/180)*amp;
      if(!started){ ctx.moveTo(xx,yy); started=true; } else ctx.lineTo(xx,yy);
    }
    ctx.stroke();
  }
  wave(Math.sin,C.fn); wave(Math.cos,C.feature);
  var curX=wx0+(wx1-wx0)*theta/720;
  ctx.setLineDash([4,4]); ctx.strokeStyle=C.muted; ctx.lineWidth=1.2;
  ctx.beginPath(); ctx.moveTo(curX,wy0-8); ctx.lineTo(curX,wy1+8); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle=C.fn; ctx.beginPath(); ctx.arc(curX,mid-info.sin*amp,4.2,0,Math.PI*2); ctx.fill();
  ctx.fillStyle=C.feature; ctx.beginPath(); ctx.arc(curX,mid-info.cos*amp,4.2,0,Math.PI*2); ctx.fill();
  ctx.fillStyle=C.ink; ctx.font='600 11.5px "Microsoft YaHei",sans-serif'; ctx.textAlign='left'; ctx.textBaseline='top';
  ctx.fillText('θ = '+N.fmt(theta,0)+'°',clamp(curX+6,wx0,wx1-70),wy0-24);
  ctx.restore();
  ctx.strokeStyle=C.grid; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(leftW+4,12); ctx.lineTo(leftW+4,h-12); ctx.stroke();
  syncTrigUI();
}
function syncTrigUI(){
  var theta=P.trig.theta, info=trigInfo(theta);
  if($('trigTheta')) $('trigTheta').value=theta;
  if($('trigThetaLbl')) $('trigThetaLbl').textContent=N.fmt(theta,0)+'° / '+N.fmt(info.rad,3)+' rad';
  if($('trigSin')) $('trigSin').textContent=N.fmt(info.sin,3);
  if($('trigCos')) $('trigCos').textContent=N.fmt(info.cos,3);
  if($('trigTan')) $('trigTan').textContent=info.tan===null?'不存在':N.fmt(info.tan,3);
  if($('trigRadMetric')) $('trigRadMetric').textContent=N.fmt(info.rad,3)+' rad';
  if($('trigQuadMetric')) $('trigQuadMetric').textContent=info.quad;
  if($('trigSigns')) $('trigSigns').textContent=info.signs;
  if($('trigIdentity')) $('trigIdentity').textContent='sin²θ + cos²θ = '+N.fmt(info.sin*info.sin+info.cos*info.cos,3)+' = 1.000';
  if($('trigTanFormula')) $('trigTanFormula').textContent=info.tan===null?'tan θ = sin θ / cos θ（cos θ = 0，tan θ 无意义）':'tan θ = sin θ / cos θ = '+N.fmt(info.tan,3);
  $$('.math-special').forEach(function(b){ b.classList.toggle('on',Number(b.dataset.angle)===((theta%360)+360)%360&&theta<=360); });
  if($('trigSummary')) $('trigSummary').textContent='θ = '+N.fmt(theta,0)+'° = '+N.fmt(info.rad,3)+' rad；sin θ = '+N.fmt(info.sin,3)+'，cos θ = '+N.fmt(info.cos,3)+'，tan θ = '+(info.tan===null?'不存在':N.fmt(info.tan,3))+'；'+info.quad;
}
function vectorInfo(p){
  var dot=p.ax*p.bx+p.ay*p.by, cross=p.ax*p.by-p.ay*p.bx;
  var ma=Math.sqrt(p.ax*p.ax+p.ay*p.ay), mb=Math.sqrt(p.bx*p.bx+p.by*p.by);
  var den=ma*mb, cosv=den>1e-12?clamp(dot/den,-1,1):null;
  var angle=cosv===null?null:Math.acos(cosv)*180/Math.PI;
  var proj=mb>1e-12?dot/mb:null;
  var rel=ma<1e-12||mb<1e-12?'含零向量，夹角未定义':Math.abs(dot)<1e-9?'垂直（a ⊥ b）':Math.abs(cross)<1e-9?'共线（a ∥ b）':'一般夹角';
  return {dot:dot,cross:cross,ma:ma,mb:mb,cos:cosv,angle:angle,proj:proj,rel:rel};
}
function drawVector(){
  var cv=$('mathVecCanvas'); if(!cv||!cv.getClientRects().length) return;
  var size=fit(cv), ctx=cv.getContext('2d'), w=size.w, h=size.h;
  var p=P.vector, map=mapEqual(w,h,-7.5,7.5,-4.7,4.7,28), info=vectorInfo(p);
  state.vecGeom={map:map};
  drawAxes(ctx,w,h,map,{step:1,xLabel:'x',yLabel:'y'});
  var ox=map.x(0), oy=map.y(0), ax=map.x(p.ax), ay=map.y(p.ay), bx=map.x(p.bx), by=map.y(p.by);
  var sx=map.x(p.ax+p.bx), sy=map.y(p.ay+p.by);
  ctx.save();
  ctx.globalAlpha=.13; ctx.fillStyle=C.fill;
  ctx.beginPath(); ctx.moveTo(ox,oy); ctx.lineTo(ax,ay); ctx.lineTo(sx,sy); ctx.lineTo(bx,by); ctx.closePath(); ctx.fill();
  ctx.globalAlpha=1;
  ctx.setLineDash([5,4]); ctx.strokeStyle=C.muted; ctx.lineWidth=1.2;
  ctx.beginPath(); ctx.moveTo(ax,ay); ctx.lineTo(sx,sy); ctx.lineTo(bx,by); ctx.stroke(); ctx.setLineDash([]);
  if(info.ma>1e-9&&info.mb>1e-9){
    arrow(ctx,bx,by,ax,ay,C.diff,1.8,[6,5]);
    arrow(ctx,ox,oy,sx,sy,C.sum,2.5);
  }
  arrow(ctx,ox,oy,ax,ay,C.vectorA,2.8);
  arrow(ctx,ox,oy,bx,by,C.vectorB,2.8);
  ctx.fillStyle=C.paper; ctx.beginPath(); ctx.arc(ax,ay,7,0,Math.PI*2); ctx.fill();
  ctx.fillStyle=C.vectorA; ctx.beginPath(); ctx.arc(ax,ay,4.6,0,Math.PI*2); ctx.fill();
  ctx.fillStyle=C.paper; ctx.beginPath(); ctx.arc(bx,by,7,0,Math.PI*2); ctx.fill();
  ctx.fillStyle=C.vectorB; ctx.beginPath(); ctx.arc(bx,by,4.6,0,Math.PI*2); ctx.fill();
  softLabel(ctx,'a',ax+10,ay-12,C.vectorA,'left');
  softLabel(ctx,'b',bx+10,by-12,C.vectorB,'left');
  if(info.ma>1e-9&&info.mb>1e-9) softLabel(ctx,'a+b',sx+8,sy+12,C.sum,'left');
  if(info.ma>1e-9&&info.mb<1e-9) softLabel(ctx,'a',ax+10,ay-12,C.vectorA,'left');
  ctx.restore();
  syncVectorUI();
}
function syncVectorUI(){
  var p=P.vector, info=vectorInfo(p);
  var ids={ax:'vecAx',ay:'vecAy',bx:'vecBx',by:'vecBy'};
  Object.keys(ids).forEach(function(k){
    if($(ids[k])) $(ids[k]).value=p[k];
    if($(ids[k]+'Lbl')) $(ids[k]+'Lbl').textContent=N.fmt(p[k],1);
  });
  if($('vecDot')) $('vecDot').textContent=N.fmt(info.dot,2);
  if($('vecMagA')) $('vecMagA').textContent=N.fmt(info.ma,2);
  if($('vecMagB')) $('vecMagB').textContent=N.fmt(info.mb,2);
  if($('vecAngle')) $('vecAngle').textContent=info.angle===null?'—':N.deg(info.angle,1);
  if($('vecCos')) $('vecCos').textContent=info.cos===null?'—':N.fmt(info.cos,3);
  if($('vecProj')) $('vecProj').textContent=info.proj===null?'—':N.fmt(info.proj,2);
  if($('vecRelation')) $('vecRelation').textContent=info.rel;
  if($('vecFormula')) $('vecFormula').textContent='a = ('+N.fmt(p.ax,1)+', '+N.fmt(p.ay,1)+')，b = ('+N.fmt(p.bx,1)+', '+N.fmt(p.by,1)+')；a·b = ax·bx + ay·by = '+N.fmt(info.dot,2);
  if($('vecSummary')) $('vecSummary').textContent='a·b = '+N.fmt(info.dot,2)+'，|a| = '+N.fmt(info.ma,2)+'，|b| = '+N.fmt(info.mb,2)+'，cos θ = '+(info.cos===null?'—':N.fmt(info.cos,3))+'，θ = '+(info.angle===null?'—':N.deg(info.angle,1))+'，'+info.rel;
}
function ellipseInfo(p){
  var a=p.a, c=p.c, b=Math.sqrt(Math.max(0,a*a-c*c)), phi=p.phi*Math.PI/180;
  var px=a*Math.cos(phi), py=b*Math.sin(phi);
  var r1=Math.sqrt((px+c)*(px+c)+py*py), r2=Math.sqrt((px-c)*(px-c)+py*py);
  return {a:a,b:b,c:c,e:c/a,phi:p.phi,px:px,py:py,r1:r1,r2:r2,sum:r1+r2};
}
function drawEllipse(){
  var cv=$('mathEllipseCanvas'); if(!cv||!cv.getClientRects().length) return;
  var size=fit(cv), ctx=cv.getContext('2d'), w=size.w, h=size.h;
  var p=P.ellipse, info=ellipseInfo(p), E=p.a+0.9, map=mapEqual(w,h,-E,E,-E,E,26);
  state.ellGeom={map:map,b:info.b};
  drawAxes(ctx,w,h,map,{step:1,xLabel:'x',yLabel:'y'});
  var cx=map.x(0), cy=map.y(0), rx=info.a*map.s, ry=info.b*map.s;
  var px=map.x(info.px), py=map.y(info.py), f1x=map.x(-info.c), f2x=map.x(info.c);
  ctx.save();
  ctx.beginPath(); ctx.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);
  ctx.fillStyle=C.ellipse; ctx.globalAlpha=.1; ctx.fill(); ctx.globalAlpha=1;
  ctx.strokeStyle=C.ellipse; ctx.lineWidth=2.6; ctx.stroke();
  ctx.strokeStyle=C.feature2; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(px,py); ctx.lineTo(f1x,cy); ctx.stroke();
  ctx.strokeStyle=C.locus; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(px,py); ctx.lineTo(f2x,cy); ctx.stroke();
  ctx.fillStyle=C.feature; ctx.beginPath(); ctx.arc(f1x,cy,4.8,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(f2x,cy,4.8,0,Math.PI*2); ctx.fill();
  ctx.fillStyle=C.paper; ctx.beginPath(); ctx.arc(px,py,7,0,Math.PI*2); ctx.fill();
  ctx.fillStyle=C.locus; ctx.beginPath(); ctx.arc(px,py,4.8,0,Math.PI*2); ctx.fill();
  softLabel(ctx,'F₁',f1x-8,cy+16,C.feature,'right');
  softLabel(ctx,'F₂',f2x+8,cy+16,C.feature,'left');
  softLabel(ctx,'P',px+9,py-10,C.locus,'left');
  softLabel(ctx,'r₁='+N.fmt(info.r1,2),(px+f1x)/2-6,(py+cy)/2-10,C.feature2,'center');
  softLabel(ctx,'r₂='+N.fmt(info.r2,2),(px+f2x)/2+6,(py+cy)/2-10,C.locus,'center');
  ctx.restore();
  syncEllipseUI();
}
function syncEllipseUI(){
  var p=P.ellipse, info=ellipseInfo(p);
  if($('ellA')) $('ellA').value=p.a;
  if($('ellC')) $('ellC').value=p.c;
  if($('ellPhi')) $('ellPhi').value=p.phi;
  if($('ellALbl')) $('ellALbl').textContent=N.fmt(p.a,1);
  if($('ellCLbl')) $('ellCLbl').textContent=N.fmt(p.c,1);
  if($('ellPhiLbl')) $('ellPhiLbl').textContent=N.fmt(p.phi,0)+'°';
  if($('ellB')) $('ellB').textContent=N.fmt(info.b,2);
  if($('ellE')) $('ellE').textContent=N.fmt(info.e,3);
  if($('ellSum')) $('ellSum').textContent=N.fmt(info.sum,2);
  if($('ellP')) $('ellP').textContent=N.coord(info.px,info.py,2);
  if($('ellEq')) $('ellEq').textContent='x²/'+N.fmt(info.a*info.a,2)+' + y²/'+N.fmt(info.b*info.b,2)+' = 1';
  if($('ellRel')) $('ellRel').textContent='a² = b² + c²：'+N.fmt(info.a*info.a,2)+' = '+N.fmt(info.b*info.b,2)+' + '+N.fmt(info.c*info.c,2);
  if($('ellPFs')) $('ellPFs').textContent='|PF₁| = '+N.fmt(info.r1,2)+'，|PF₂| = '+N.fmt(info.r2,2)+'，和 = '+N.fmt(info.sum,2)+' = 2a';
  if($('ellSummary')) $('ellSummary').textContent='x²/'+N.fmt(info.a*info.a,2)+' + y²/'+N.fmt(info.b*info.b,2)+' = 1；a = '+N.fmt(info.a,2)+'，b = '+N.fmt(info.b,2)+'，c = '+N.fmt(info.c,2)+'，e = '+N.fmt(info.e,3)+'；|PF₁| + |PF₂| = '+N.fmt(info.sum,2)+' = 2a';
}
function drawModule(key){
  if(key!==state.key) return;
  if(key==='func') drawFunc();
  else if(key==='trig') drawTrig();
  else if(key==='vector') drawVector();
  else if(key==='ellipse') drawEllipse();
}
function syncUI(key){
  if(key==='func'||!key) syncFuncUI();
  if(key==='trig'||!key) syncTrigUI();
  if(key==='vector'||!key) syncVectorUI();
  if(key==='ellipse'||!key) syncEllipseUI();
}
function setModule(key,opts){
  if(KEYS.indexOf(key)<0) key='func';
  stopAnim();
  state.key=key;
  $$('.subtab[data-math]').forEach(function(btn){
    var on=btn.dataset.math===key;
    btn.classList.toggle('on',on);
    btn.setAttribute('aria-selected',on?'true':'false');
  });
  $$('.math-module').forEach(function(sec){ sec.classList.toggle('on',sec.id==='math-'+key); });
  if(!opts||!opts.silentHash){ try{ history.replaceState(null,'','#'+key); }catch(e){} }
  drawModule(key);
  return key;
}
function round2(v){ return Math.round(v*100)/100; }
function setParams(key,patch){
  if(KEYS.indexOf(key)<0) return null;
  var p=P[key];
  Object.keys(patch||{}).forEach(function(k){
    if(!(k in p)) return;
    var v=Number(patch[k]); if(!isFinite(v)) return;
    if(key==='func'){
      if(k==='a'){ if(Math.abs(v)<0.2) v=v<0?-0.2:0.2; p.a=clamp(Math.round(v*10)/10,-2,2); }
      if(k==='h') p.h=clamp(Math.round(v*10)/10,-3,3);
      if(k==='k') p.k=clamp(Math.round(v*10)/10,-2,2);
    }else if(key==='trig'){
      p.theta=clamp(Math.round(v),0,720);
    }else if(key==='vector'){
      p[k]=clamp(Math.round(v*2)/2,-5,5);
    }else if(key==='ellipse'){
      if(k==='a') p.a=clamp(Math.round(v*2)/2,3,6);
      if(k==='phi') p.phi=((Math.round(v)%360)+360)%360;
      if(k==='c'){ p.c=clamp(Math.round(v*10)/10,0,5.5); if(p.c>p.a-0.3) p.c=Math.round((p.a-0.3)*10)/10; }
    }
  });
  if(key==='ellipse'&&p.c>p.a-0.3) p.c=Math.round((p.a-0.3)*10)/10;
  syncUI(key);
  drawModule(key);
  return JSON.parse(JSON.stringify(p));
}
function getParams(key){ return JSON.parse(JSON.stringify(P[key])); }
function stopAnim(){
  if(state.anim&&state.anim.raf){ cancelAnimationFrame(state.anim.raf); }
  state.anim=null;
  $$('.math-demo-btn').forEach(function(b){ b.classList.remove('on'); b.setAttribute('aria-pressed','false'); b.textContent='自动演示'; });
}
function startAnim(key,target,dur){
  if(KEYS.indexOf(key)<0) key=state.key;
  stopAnim();
  var from=JSON.parse(JSON.stringify(P[key])), to={};
  Object.keys(target).forEach(function(k){ to[k]=Number(target[k]); });
  state.anim={key:key,from:from,to:to,start:0,dur:dur||2800,raf:0};
  var btn=$('math'+key.charAt(0).toUpperCase()+key.slice(1)+'Demo');
  if(btn){ btn.classList.add('on'); btn.setAttribute('aria-pressed','true'); btn.textContent='演示中…'; }
  function frame(ts){
    var a=state.anim; if(!a||a.key!==key) return;
    if(!a.start) a.start=ts;
    var t=clamp((ts-a.start)/a.dur,0,1), e=t<0.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
    Object.keys(a.to).forEach(function(k){ P[key][k]=a.from[k]+(a.to[k]-a.from[k])*e; });
    syncUI(key); drawModule(key);
    if(t<1){ a.raf=requestAnimationFrame(frame); }
    else{
      if(key==='trig') P.trig.theta=clamp(Math.round(P.trig.theta),0,720);
      if(key==='ellipse') P.ellipse.phi=((Math.round(P.ellipse.phi)%360)+360)%360;
      if(key==='func'){ ['a','h','k'].forEach(function(k){ P.func[k]=Math.round(P.func[k]*10)/10; }); if(Math.abs(P.func.a)<0.2) P.func.a=P.func.a<0?-0.2:0.2; }
      if(key==='vector'){ ['ax','ay','bx','by'].forEach(function(k){ P.vector[k]=Math.round(P.vector[k]*2)/2; }); }
      syncUI(key); drawModule(key);
      stopAnim();
    }
  }
  state.anim.raf=requestAnimationFrame(frame);
}
function demo(key){
  key=key||state.key;
  if(state.anim&&state.anim.key===key){ stopAnim(); return false; }
  if(key==='func'){
    var cur=P.func, target=(Math.abs(cur.a-1)<0.05&&Math.abs(cur.h)<0.05&&Math.abs(cur.k)<0.05)?{a:-1.2,h:-2,k:1}:{a:1,h:0,k:0};
    startAnim('func',target,3000);
  }else if(key==='trig'){
    var t=P.trig.theta, to=t>=360?0:t+360;
    if(to===t) to=0;
    startAnim('trig',{theta:to},4600);
  }else if(key==='vector'){
    var b=Math.sqrt(P.vector.bx*P.vector.bx+P.vector.by*P.vector.by)||3;
    var a0=Math.atan2(P.vector.by,P.vector.bx);
    startAnimVector(b,a0);
  }else if(key==='ellipse'){
    startAnim('ellipse',{phi:P.ellipse.phi+360},4200);
  }
  return true;
}
function startAnimVector(radius,a0){
  stopAnim();
  var dur=4200, fromA=JSON.parse(JSON.stringify(P.vector));
  state.anim={key:'vector',from:fromA,to:{},start:0,dur:dur,raf:0,radius:radius,a0:a0};
  var btn=$('mathVectorDemo');
  if(btn){ btn.classList.add('on'); btn.setAttribute('aria-pressed','true'); btn.textContent='演示中…'; }
  function frame(ts){
    var a=state.anim; if(!a||a.key!=='vector') return;
    if(!a.start) a.start=ts;
    var t=clamp((ts-a.start)/a.dur,0,1), e=t<0.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
    var ang=a.a0+e*Math.PI*2;
    P.vector.bx=a.radius*Math.cos(ang); P.vector.by=a.radius*Math.sin(ang);
    syncUI('vector'); drawModule('vector');
    if(t<1){ a.raf=requestAnimationFrame(frame); }
    else{
      P.vector.bx=Math.round(P.vector.bx*2)/2; P.vector.by=Math.round(P.vector.by*2)/2;
      syncUI('vector'); drawModule('vector'); stopAnim();
    }
  }
  state.anim.raf=requestAnimationFrame(frame);
}
function resetCurrent(){
  var k=state.key;
  P[k]=JSON.parse(JSON.stringify(DEFAULTS[k]));
  syncUI(k); drawModule(k); stopAnim();
  setMsg('已重置：'+META[k].title);
}
function setMsg(text){ if($('mathActionMsg')) $('mathActionMsg').textContent=text||''; }
function csvCurrent(){
  var k=state.key, lines=[], name='';
  if(k==='func'){
    var p=P.func, q=quadRoots(p.a,p.h,p.k);
    name='数学演示-函数图像与变换.csv';
    lines=['项目,数值'];
    lines.push('a,'+N.fmt(p.a,1)); lines.push('h,'+N.fmt(p.h,1)); lines.push('k,'+N.fmt(p.k,1));
    lines.push('顶点,'+N.coord(p.h,p.k,2)); lines.push('对称轴,x = '+N.fmt(p.h,2)); lines.push('判别式 Δ,'+N.fmt(q.disc,2)); lines.push('实数根,'+q.text); lines.push('值域,'+$('funcRangeMetric').textContent);
  }else if(k==='trig'){
    var i=trigInfo(P.trig.theta);
    name='数学演示-单位圆与三角函数.csv';
    lines=['项目,数值']; lines.push('θ,'+N.fmt(P.trig.theta,0)+'°'); lines.push('弧度,'+N.fmt(i.rad,3)+' rad'); lines.push('sin θ,'+N.fmt(i.sin,3)); lines.push('cos θ,'+N.fmt(i.cos,3)); lines.push('tan θ,'+(i.tan===null?'不存在':N.fmt(i.tan,3))); lines.push('象限,'+i.quad);
  }else if(k==='vector'){
    var v=vectorInfo(P.vector);
    name='数学演示-平面向量与数量积.csv';
    lines=['项目,数值']; lines.push('a,('+N.fmt(P.vector.ax,1)+'，'+N.fmt(P.vector.ay,1)+')'); lines.push('b,('+N.fmt(P.vector.bx,1)+'，'+N.fmt(P.vector.by,1)+')'); lines.push('a·b,'+N.fmt(v.dot,2)); lines.push('|a|,'+N.fmt(v.ma,2)); lines.push('|b|,'+N.fmt(v.mb,2)); lines.push('cos θ,'+(v.cos===null?'—':N.fmt(v.cos,3))); lines.push('θ,'+(v.angle===null?'—':N.deg(v.angle,1))); lines.push('投影,'+(v.proj===null?'—':N.fmt(v.proj,2))); lines.push('关系,'+v.rel);
  }else{
    var el=ellipseInfo(P.ellipse);
    name='数学演示-椭圆定义与离心率.csv';
    lines=['项目,数值']; lines.push('a,'+N.fmt(el.a,2)); lines.push('b,'+N.fmt(el.b,2)); lines.push('c,'+N.fmt(el.c,2)); lines.push('离心率 e,'+N.fmt(el.e,3)); lines.push('参数角 φ,'+N.fmt(el.phi,0)+'°'); lines.push('P,'+N.coord(el.px,el.py,2)); lines.push('|PF₁|,'+N.fmt(el.r1,2)); lines.push('|PF₂|,'+N.fmt(el.r2,2)); lines.push('和,'+N.fmt(el.sum,2));
  }
  if(T.downloadCsv) T.downloadCsv(name,lines);
  setMsg('已导出 CSV：'+name);
  return lines;
}
function summaryCurrent(){
  var k=state.key;
  if(k==='func') return $('funcSummary')?$('funcSummary').textContent:'';
  if(k==='trig') return $('trigSummary')?$('trigSummary').textContent:'';
  if(k==='vector') return $('vecSummary')?$('vecSummary').textContent:'';
  return $('ellSummary')?$('ellSummary').textContent:'';
}
function saveCurrent(){
  var k=state.key;
  if(window.LabNotebook&&window.LabNotebook.add){
    window.LabNotebook.add({lab:'数学演示',experiment:META[k].title,summary:summaryCurrent()});
    setMsg('已保存到记录本：'+META[k].title);
  }else{
    setMsg('记录本未加载');
  }
}
function bindRange(id,handler){
  var el=$(id); if(!el) return;
  el.addEventListener('input',function(){ handler(Number(el.value)); });
}
function bindModuleEvents(){
  $$('.subtab[data-math]').forEach(function(btn){ btn.addEventListener('click',function(){ setModule(btn.dataset.math); setMsg(''); }); });
  ['func','trig','vector','ellipse'].forEach(function(k){
    var cap=k.charAt(0).toUpperCase()+k.slice(1);
    var demoBtn=$('math'+cap+'Demo'); if(demoBtn) demoBtn.addEventListener('click',function(){ demo(k); setMsg(state.anim?'自动演示中…':'已暂停自动演示'); });
    var resetBtn=$('math'+cap+'Reset'); if(resetBtn) resetBtn.addEventListener('click',function(){ if(state.key!==k) setModule(k,{silentHash:true}); resetCurrent(); });
    var saveBtn=$('math'+cap+'Save'); if(saveBtn) saveBtn.addEventListener('click',function(){ if(state.key!==k) setModule(k); saveCurrent(); });
    var csvBtn=$('math'+cap+'Csv'); if(csvBtn) csvBtn.addEventListener('click',function(){ if(state.key!==k) setModule(k); csvCurrent(); });
  });
  bindRange('funcA',function(v){ setParams('func',{a:v}); setMsg(''); });
  bindRange('funcH',function(v){ setParams('func',{h:v}); setMsg(''); });
  bindRange('funcK',function(v){ setParams('func',{k:v}); setMsg(''); });
  bindRange('trigTheta',function(v){ setParams('trig',{theta:v}); setMsg(''); });
  bindRange('vecAx',function(v){ setParams('vector',{ax:v}); setMsg(''); });
  bindRange('vecAy',function(v){ setParams('vector',{ay:v}); setMsg(''); });
  bindRange('vecBx',function(v){ setParams('vector',{bx:v}); setMsg(''); });
  bindRange('vecBy',function(v){ setParams('vector',{by:v}); setMsg(''); });
  bindRange('ellA',function(v){ setParams('ellipse',{a:v}); setMsg(''); });
  bindRange('ellC',function(v){ setParams('ellipse',{c:v}); setMsg(''); });
  bindRange('ellPhi',function(v){ setParams('ellipse',{phi:v}); setMsg(''); });
  $$('.math-special').forEach(function(btn){ btn.addEventListener('click',function(){ setParams('trig',{theta:Number(btn.dataset.angle)}); setMsg(''); }); });
  $$('.math-preset-func').forEach(function(btn){ btn.addEventListener('click',function(){ setParams('func',JSON.parse(btn.dataset.preset)); setMsg(''); }); });
  $$('.math-preset-vec').forEach(function(btn){ btn.addEventListener('click',function(){ setParams('vector',JSON.parse(btn.dataset.preset)); setMsg(''); }); });
  $$('.math-preset-ellipse').forEach(function(btn){ btn.addEventListener('click',function(){ setParams('ellipse',JSON.parse(btn.dataset.preset)); setMsg(''); }); });
  var tcv=$('mathTrigCanvas');
  if(tcv){
    var dragging=false;
    function setFromPointer(ev){
      var g=state.trigGeom, r=tcv.getBoundingClientRect();
      if(!g) return;
      var x=ev.clientX-r.left, y=ev.clientY-r.top;
      if(x>g.leftW) return;
      var ang=Math.atan2(-(y-g.cy),x-g.cx)*180/Math.PI;
      setParams('trig',{theta:Math.round(((ang%360)+360)%360)});
    }
    tcv.addEventListener('pointerdown',function(ev){ dragging=true; try{tcv.setPointerCapture(ev.pointerId);}catch(e){} setFromPointer(ev); });
    tcv.addEventListener('pointermove',function(ev){ if(dragging) setFromPointer(ev); });
    tcv.addEventListener('pointerup',function(){ dragging=false; });
    tcv.addEventListener('pointercancel',function(){ dragging=false; });
  }
  var vcv=$('mathVecCanvas');
  if(vcv){
    var vdrag='';
    function hitVec(ev){
      var g=state.vecGeom; if(!g) return '';
      var r=vcv.getBoundingClientRect(), x=ev.clientX-r.left, y=ev.clientY-r.top;
      var ax=g.map.x(P.vector.ax), ay=g.map.y(P.vector.ay), bx=g.map.x(P.vector.bx), by=g.map.y(P.vector.by);
      var da=Math.sqrt((x-ax)*(x-ax)+(y-ay)*(y-ay)), db=Math.sqrt((x-bx)*(x-bx)+(y-by)*(y-by));
      if(da<20&&da<=db) return 'a'; if(db<20) return 'b'; return '';
    }
    function moveVec(ev){
      var g=state.vecGeom; if(!g||!vdrag) return;
      var r=vcv.getBoundingClientRect(), x=ev.clientX-r.left, y=ev.clientY-r.top;
      var wx=(x-(vcv.clientWidth/2))/g.map.s, wy=(vcv.clientHeight/2-y)/g.map.s;
      if(vdrag==='a') setParams('vector',{ax:wx,ay:wy}); else setParams('vector',{bx:wx,by:wy});
    }
    vcv.addEventListener('pointerdown',function(ev){ vdrag=hitVec(ev); if(vdrag){ try{vcv.setPointerCapture(ev.pointerId);}catch(e){} moveVec(ev); } });
    vcv.addEventListener('pointermove',function(ev){ if(vdrag) moveVec(ev); });
    vcv.addEventListener('pointerup',function(){ vdrag=''; });
    vcv.addEventListener('pointercancel',function(){ vdrag=''; });
  }
  var ecv=$('mathEllipseCanvas');
  if(ecv){
    var edrag=false;
    function setEllipsePointer(ev){
      var g=state.ellGeom; if(!g) return;
      var r=ecv.getBoundingClientRect(), x=ev.clientX-r.left, y=ev.clientY-r.top;
      var cx=ecv.clientWidth/2, cy=ecv.clientHeight/2;
      var wx=(x-cx)/g.map.s, wy=(cy-y)/g.map.s;
      var ang=Math.atan2(wy/g.b,wx/P.ellipse.a)*180/Math.PI;
      setParams('ellipse',{phi:Math.round(ang)});
    }
    ecv.addEventListener('pointerdown',function(ev){ edrag=true; try{ecv.setPointerCapture(ev.pointerId);}catch(e){} setEllipsePointer(ev); });
    ecv.addEventListener('pointermove',function(ev){ if(edrag) setEllipsePointer(ev); });
    ecv.addEventListener('pointerup',function(){ edrag=false; });
    ecv.addEventListener('pointercancel',function(){ edrag=false; });
  }
}
function init(){
  bindModuleEvents();
  syncUI();
  var initial=(location.hash||'').replace('#','');
  setModule(KEYS.indexOf(initial)>=0?initial:'func',{silentHash:true});
  window.addEventListener('hashchange',function(){
    var k=(location.hash||'').replace('#','');
    if(KEYS.indexOf(k)>=0&&k!==state.key) setModule(k,{silentHash:true});
  });
  window.addEventListener('resize',function(){ drawModule(state.key); });
  window.addEventListener('lab-base-change',function(){ drawModule(state.key); });
}
window.MathLab={version:'1.0.0',modules:META,keys:KEYS,setModule:setModule,draw:function(k){ drawModule(k||state.key); },setParams:setParams,getParams:getParams,demo:demo,reset:resetCurrent,exportCsv:csvCurrent,save:saveCurrent,state:function(k){ return {current:state.key,animating:!!state.anim,params:getParams(k||state.key)}; }};
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init);
else setTimeout(init,0);
})();