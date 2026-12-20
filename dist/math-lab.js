(function(){
'use strict';
var S=window.LabSci||{};
var T=window.LabTools||{};
var N=S.notation||{fmt:function(v,d){return Number(v).toFixed(d==null?2:d);},deg:function(v,d){return Number(v).toFixed(d==null?1:d)+'°';},rad:function(v,d){return Number(v).toFixed(d==null?3:d)+' rad';},coord:function(x,y,d){return '('+Number(x).toFixed(d==null?2:d)+', '+Number(y).toFixed(d==null?2:d)+')';}};
var C=S.math||{};
var KEYS=['func','trig','vector','ellipse','seq','deriv'];
var META={
  func:{title:'函数图像与变换',en:'Quadratic function and transformations',route:'#func'},
  trig:{title:'单位圆与三角函数',en:'Unit circle and trigonometric functions',route:'#trig'},
  vector:{title:'平面向量与数量积',en:'Plane vectors and dot product',route:'#vector'},
  ellipse:{title:'椭圆定义与离心率',en:'Ellipse definition and eccentricity',route:'#ellipse'},
  seq:{title:'数列与求和',en:'Arithmetic and geometric sequences',route:'#seq'},
  deriv:{title:'导数与单调性',en:'Derivative, tangent and monotonicity',route:'#deriv'}
};
var DEFAULTS={
  func:{a:1,h:0,k:0},
  trig:{theta:30},
  vector:{ax:3,ay:1,bx:1,by:3},
  ellipse:{a:5,c:3,phi:60},
  seq:{mode:'arith',a1:2,d:1,q:1.5,n:10},
  deriv:{a:1,b:0,c:-3,x0:1}
};
var P=JSON.parse(JSON.stringify(DEFAULTS));
var state={key:'func',anim:null,trigGeom:null,vecGeom:null,ellGeom:null,seqGeom:null,derivGeom:null};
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
  if(Math.abs(step-Math.round(step))<1e-9) return N.trim(v,0);
  return N.fmt(v,step<0.25?2:1);
}
function drawAxes(ctx,w,h,map,opt){
  opt=opt||{};
  var step=opt.step||1, ystep=opt.yStep||step, pad=map.pad, xr=map.xr, yr=map.yr;
  clearPaper(ctx,w,h);
  ctx.save();
  ctx.lineWidth=1;
  ctx.strokeStyle=C.grid;
  var x0=Math.ceil(xr[0]/step)*step, y0=Math.ceil(yr[0]/ystep)*ystep;
  for(var x=x0;x<=xr[1]+1e-6;x+=step){
    var px=Math.round(map.x(x))+0.5;
    ctx.beginPath(); ctx.moveTo(px,pad); ctx.lineTo(px,h-pad); ctx.stroke();
  }
  for(var y=y0;y<=yr[1]+1e-6;y+=ystep){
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
  for(var ty=y0;ty<=yr[1]+1e-6;ty+=ystep){
    if(Math.abs(ty)<ystep*0.01) continue;
    var tpy=map.y(ty);
    if(tpy<pad+2||tpy>h-pad-2) continue;
    ctx.strokeStyle=C.axis; ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(axisX-3,tpy); ctx.lineTo(axisX+3,tpy); ctx.stroke();
    if(opt.yTicks!==false) ctx.fillText(tickText(ty,ystep),axisX-7,tpy);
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
function niceStep(span){
  if(span<=4) return 0.5;
  var raw=span/6, mag=Math.pow(10,Math.floor(Math.log(raw)/Math.LN10)), norm=raw/mag;
  var cands=[1,2,2.5,5,10], best=cands[0], bd=Infinity;
  for(var i=0;i<cands.length;i++){ var d=Math.abs(cands[i]-norm); if(d<bd){ bd=d; best=cands[i]; } }
  return best*mag;
}
function sequenceInfo(p){
  var isA=p.mode!=='geom';
  var n=clamp(Math.round(p.n),1,12), a1=p.a1, term, sum, trend;
  if(isA){
    term=a1+(n-1)*p.d;
    sum=n*(2*a1+(n-1)*p.d)/2;
    trend=Math.abs(p.d)<1e-9?'常数列':p.d>0?'单调递增':'单调递减';
  }else{
    var q=p.q;
    term=a1*Math.pow(q,n-1);
    sum=Math.abs(q-1)<1e-9?n*a1:a1*(1-Math.pow(q,n))/(1-q);
    trend=Math.abs(a1)<1e-9?'常数列 0':Math.abs(q-1)<1e-9?'常数列':q>1?(a1>0?'单调递增':'单调递减'):(a1>0?'单调递减（趋于 0）':'单调递增（趋于 0）');
  }
  var terms=[];
  for(var k=1;k<=n;k++) terms.push(isA?a1+(k-1)*p.d:a1*Math.pow(p.q,k-1));
  return {isA:isA,n:n,a1:a1,d:p.d,q:p.q,term:term,sum:sum,trend:trend,terms:terms};
}
function drawSeq(){
  var cv=$('mathSeqCanvas'); if(!cv||!cv.getClientRects().length) return;
  var size=fit(cv), ctx=cv.getContext('2d'), w=size.w, h=size.h;
  var info=sequenceInfo(P.seq), vals=info.terms;
  var mn=Math.min.apply(null,vals), mx=Math.max.apply(null,vals), span=mx-mn;
  if(span<1e-9){ mn-=2; mx+=2; } else { var padY=Math.max(1,span*0.22); mn-=padY; mx+=padY; }
  var yStep=niceStep(mx-mn), map=mapRect(w,h,-0.9,12.9,mn,mx,32);
  state.seqGeom={map:map,pad:32};
  drawAxes(ctx,w,h,map,{step:1,yStep:yStep,xLabel:'n',yLabel:'aₙ'});
  clipPlot(ctx,w,h,32,function(){
    ctx.save();
    var i, px, py, x0, y0, last;
    ctx.setLineDash([4,4]); ctx.strokeStyle=C.feature2; ctx.lineWidth=1.5; ctx.beginPath();
    for(i=0;i<vals.length;i++){ px=map.x(i+1); py=map.y(vals[i]); if(i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py); }
    ctx.stroke(); ctx.setLineDash([]);
    var zeroY=map.yr[0]<=0&&map.yr[1]>=0?map.y(0):(map.yr[0]>0?h-32:32);
    for(i=0;i<vals.length;i++){
      x0=map.x(i+1); y0=map.y(vals[i]); last=i===vals.length-1;
      ctx.strokeStyle=last?C.feature:C.sequence; ctx.lineWidth=last?2.4:1.6; ctx.globalAlpha=last?0.95:0.55;
      ctx.beginPath(); ctx.moveTo(x0,zeroY); ctx.lineTo(x0,y0); ctx.stroke(); ctx.globalAlpha=1;
      ctx.fillStyle=C.paper; ctx.beginPath(); ctx.arc(x0,y0,last?6.2:4.6,0,Math.PI*2); ctx.fill();
      ctx.fillStyle=last?C.feature:C.sequence; ctx.beginPath(); ctx.arc(x0,y0,last?4.4:3.2,0,Math.PI*2); ctx.fill();
    }
    var nx=map.x(info.n), ny=clamp(map.y(info.term)-12,22,h-22);
    var txt='aₙ = '+N.fmt(info.term,2);
    if(nx>w-150) softLabel(ctx,txt,nx-10,ny,C.feature,'right');
    else softLabel(ctx,txt,nx+10,ny,C.feature,'left');
    ctx.restore();
  });
  syncSeqUI();
}
function syncSeqUI(){
  var p=P.seq, info=sequenceInfo(p);
  $$('.math-seq-mode').forEach(function(btn){
    var on=btn.dataset.mode===p.mode;
    btn.classList.toggle('on',on);
    btn.setAttribute('aria-pressed',on?'true':'false');
  });
  if($('seqDRow')) $('seqDRow').classList.toggle('math-ctrl-hidden',p.mode==='geom');
  if($('seqQRow')) $('seqQRow').classList.toggle('math-ctrl-hidden',p.mode!=='geom');
  if($('seqA1')) $('seqA1').value=p.a1;
  if($('seqD')) $('seqD').value=p.d;
  if($('seqQ')) $('seqQ').value=p.q;
  if($('seqN')) $('seqN').value=info.n;
  if($('seqA1Lbl')) $('seqA1Lbl').textContent=N.fmt(p.a1,1);
  if($('seqDLbl')) $('seqDLbl').textContent=N.fmt(p.d,1);
  if($('seqQLbl')) $('seqQLbl').textContent=N.fmt(p.q,1);
  if($('seqNLbl')) $('seqNLbl').textContent='n = '+info.n;
  if($('seqModePill')) $('seqModePill').textContent=info.isA?'aₙ = a₁ + (n − 1)d':'aₙ = a₁ · q^(n − 1)';
  if($('seqNth')) $('seqNth').textContent=N.fmt(info.term,2);
  if($('seqSum')) $('seqSum').textContent=N.fmt(info.sum,2);
  if($('seqParam')) $('seqParam').textContent=info.isA?'d = '+N.fmt(p.d,1):'q = '+N.fmt(p.q,1);
  if($('seqTrend')) $('seqTrend').textContent=info.trend;
  var termTxt, sumTxt, recurTxt;
  if(info.isA){
    termTxt='aₙ = a₁ + (n − 1)d = '+N.fmt(p.a1,1)+' + '+N.fmt(info.n-1,0)+' × '+N.fmt(p.d,1)+' = '+N.fmt(info.term,2);
    sumTxt='Sₙ = n(a₁ + aₙ) / 2 = '+N.fmt(info.n,0)+' × ('+N.fmt(p.a1,1)+' + '+N.fmt(info.term,2)+') / 2 = '+N.fmt(info.sum,2);
    recurTxt='递推关系：aₙ₊₁ − aₙ = d = '+N.fmt(p.d,1)+'（常数）';
  }else{
    var q=p.q;
    termTxt='aₙ = a₁ · q^(n − 1) = '+N.fmt(p.a1,1)+' × '+N.fmt(Math.pow(q,info.n-1),3)+' = '+N.fmt(info.term,2);
    sumTxt=Math.abs(q-1)<1e-9?'Sₙ = n · a₁ = '+N.fmt(info.n,0)+' × '+N.fmt(p.a1,1)+' = '+N.fmt(info.sum,2):'Sₙ = a₁(1 − qⁿ) / (1 − q) = '+N.fmt(p.a1,1)+' × (1 − '+N.fmt(Math.pow(q,info.n),3)+') / ('+N.fmt(1-q,2)+') = '+N.fmt(info.sum,2);
    recurTxt='递推关系：aₙ₊₁ / aₙ = q = '+N.fmt(q,1)+'（常数）';
  }
  if($('seqTermFormula')) $('seqTermFormula').textContent=termTxt;
  if($('seqSumFormula')) $('seqSumFormula').textContent=sumTxt;
  if($('seqRecur')) $('seqRecur').textContent=recurTxt;
}
function cubicText(p){
  var s=(p.a<0?'−':'')+N.fmt(Math.abs(p.a),1)+'x³';
  if(Math.abs(p.b)>1e-9) s+=(p.b>0?' + ':' − ')+N.fmt(Math.abs(p.b),1)+'x²';
  if(Math.abs(p.c)>1e-9) s+=(p.c>0?' + ':' − ')+N.fmt(Math.abs(p.c),1)+'x';
  return 'f(x) = '+s;
}
function derivPolyText(p){
  var a=3*p.a, b=2*p.b, c=p.c;
  var s=(a<0?'−':'')+N.fmt(Math.abs(a),2)+'x²';
  if(Math.abs(b)>1e-9) s+=(b>0?' + ':' − ')+N.fmt(Math.abs(b),2)+'x';
  if(Math.abs(c)>1e-9) s+=(c>0?' + ':' − ')+N.fmt(Math.abs(c),2);
  return 'f′(x) = '+s;
}
function derivInfo(p){
  var f=function(x){ return p.a*x*x*x+p.b*x*x+p.c*x; };
  var df=function(x){ return 3*p.a*x*x+2*p.b*x+p.c; };
  var disc=4*p.b*p.b-12*p.a*p.c, roots=[];
  if(disc>1e-9){
    var s=Math.sqrt(disc), den=6*p.a;
    roots=[(-2*p.b-s)/den,(-2*p.b+s)/den].sort(function(u,v){ return u-v; });
  }else if(Math.abs(disc)<=1e-9){
    roots=[-p.b/(3*p.a)];
  }
  var inc=[], dec=[], ext=[];
  if(roots.length===2){
    if(p.a>0){
      inc=[[-Infinity,roots[0]],[roots[1],Infinity]];
      dec=[[roots[0],roots[1]]];
      ext=[{x:roots[0],y:f(roots[0]),kind:'极大值'},{x:roots[1],y:f(roots[1]),kind:'极小值'}];
    }else{
      inc=[[roots[0],roots[1]]];
      dec=[[-Infinity,roots[0]],[roots[1],Infinity]];
      ext=[{x:roots[0],y:f(roots[0]),kind:'极小值'},{x:roots[1],y:f(roots[1]),kind:'极大值'}];
    }
  }else if(p.a>0){
    inc=[[-Infinity,Infinity]];
  }else{
    dec=[[-Infinity,Infinity]];
  }
  var x0=p.x0, fx=f(x0), k=df(x0);
  return {a:p.a,b:p.b,c:p.c,x0:x0,f:f,df:df,disc:disc,roots:roots,inc:inc,dec:dec,ext:ext,fx:fx,k:k,intercept:fx-k*x0};
}
function intervalText(iv){
  if(iv[0]===-Infinity&&iv[1]===Infinity) return 'R';
  if(iv[0]===-Infinity) return '(−∞, '+N.fmt(iv[1],2)+']';
  if(iv[1]===Infinity) return '['+N.fmt(iv[0],2)+', +∞)';
  return '['+N.fmt(iv[0],2)+', '+N.fmt(iv[1],2)+']';
}
function intervalsText(list){ return list.map(intervalText).join(' 和 '); }
function monoText(d){
  if(d.inc.length&&d.dec.length) return '单调递增区间：'+intervalsText(d.inc)+'；单调递减区间：'+intervalsText(d.dec);
  if(d.inc.length) return '在 R 上单调递增（f′(x) ≥ 0）';
  return '在 R 上单调递减（f′(x) ≤ 0）';
}
function extremaText(d){
  if(!d.ext.length) return '无极值点（f′ 不变号）';
  return d.ext.map(function(e){ return e.kind+' f('+N.fmt(e.x,2)+') = '+N.fmt(e.y,2); }).join('；');
}
function tangentText(d){
  var s='在 x₀ = '+N.fmt(d.x0,2)+' 处：y = ', k=d.k, b=d.intercept;
  if(Math.abs(k)<1e-9){ s+=N.fmt(b,2); }
  else{
    s+=(k<0?'−':'')+N.fmt(Math.abs(k),2)+'x';
    if(Math.abs(b)>1e-9) s+=(b>0?' + ':' − ')+N.fmt(Math.abs(b),2);
  }
  return s;
}
function drawDeriv(){
  var cv=$('mathDerivCanvas'); if(!cv||!cv.getClientRects().length) return;
  var size=fit(cv), ctx=cv.getContext('2d'), w=size.w, h=size.h;
  var p=P.deriv, d=derivInfo(p), map=mapRect(w,h,-4.5,4.5,-8,8,30);
  state.derivGeom={map:map,pad:30};
  drawAxes(ctx,w,h,map,{step:1,xLabel:'x',yLabel:'y'});
  clipPlot(ctx,w,h,30,function(){
    ctx.save();
    var px, xw, py, started;
    ctx.setLineDash([5,4]); ctx.strokeStyle=C.derivative; ctx.lineWidth=1.8; ctx.beginPath(); started=false;
    for(px=30;px<=w-30;px+=2){
      xw=map.xr[0]+(px-30)/(w-60)*(map.xr[1]-map.xr[0]); py=map.y(d.df(xw));
      if(!started){ ctx.moveTo(px,py); started=true; } else ctx.lineTo(px,py);
    }
    ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle=C.fn; ctx.lineWidth=2.7; ctx.beginPath(); started=false;
    for(px=30;px<=w-30;px+=2){
      xw=map.xr[0]+(px-30)/(w-60)*(map.xr[1]-map.xr[0]); py=map.y(d.f(xw));
      if(!started){ ctx.moveTo(px,py); started=true; } else ctx.lineTo(px,py);
    }
    ctx.stroke();
    d.roots.forEach(function(rx){
      if(rx<map.xr[0]||rx>map.xr[1]) return;
      var rxp=map.x(rx), ryp=map.y(d.f(rx));
      ctx.setLineDash([4,4]); ctx.strokeStyle=C.critical; ctx.lineWidth=1.3;
      ctx.beginPath(); ctx.moveTo(rxp,30); ctx.lineTo(rxp,h-30); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=C.paper; ctx.beginPath(); ctx.arc(rxp,ryp,6.2,0,Math.PI*2); ctx.fill();
      ctx.fillStyle=C.critical; ctx.beginPath(); ctx.arc(rxp,ryp,4.2,0,Math.PI*2); ctx.fill();
    });
    var xa=map.xr[0], xb=map.xr[1];
    ctx.strokeStyle=C.tangent; ctx.lineWidth=2.4;
    ctx.beginPath(); ctx.moveTo(map.x(xa),map.y(d.k*xa+d.intercept)); ctx.lineTo(map.x(xb),map.y(d.k*xb+d.intercept)); ctx.stroke();
    var x0p=map.x(d.x0), y0p=map.y(d.fx);
    ctx.setLineDash([4,4]); ctx.strokeStyle=C.muted; ctx.lineWidth=1.2;
    ctx.beginPath(); ctx.moveTo(x0p,y0p); ctx.lineTo(x0p,map.y(0)); ctx.stroke(); ctx.setLineDash([]);
    var nearRoot=d.roots.some(function(rx){ return Math.abs(rx-d.x0)<1e-6; });
    ctx.fillStyle=C.paper; ctx.beginPath(); ctx.arc(x0p,y0p,7,0,Math.PI*2); ctx.fill();
    if(nearRoot){ ctx.strokeStyle=C.critical; ctx.lineWidth=2.4; ctx.beginPath(); ctx.arc(x0p,y0p,8.6,0,Math.PI*2); ctx.stroke(); }
    ctx.fillStyle=C.tangent; ctx.beginPath(); ctx.arc(x0p,y0p,4.8,0,Math.PI*2); ctx.fill();
    var ly=clamp(y0p-12,22,h-22), label='P '+N.coord(d.x0,d.fx,2);
    if(x0p>w-160) softLabel(ctx,label,x0p-10,ly,C.tangent,'right');
    else softLabel(ctx,label,x0p+10,ly,C.tangent,'left');
    softLabel(ctx,'k = f′(x₀) = '+N.fmt(d.k,2),38,44,C.tangent,'left');
    ctx.restore();
  });
  syncDerivUI();
}
function syncDerivUI(){
  var p=P.deriv, d=derivInfo(p);
  if($('derivA')) $('derivA').value=p.a;
  if($('derivB')) $('derivB').value=p.b;
  if($('derivC')) $('derivC').value=p.c;
  if($('derivX')) $('derivX').value=p.x0;
  if($('derivALbl')) $('derivALbl').textContent=N.fmt(p.a,1);
  if($('derivBLbl')) $('derivBLbl').textContent=N.fmt(p.b,1);
  if($('derivCLbl')) $('derivCLbl').textContent=N.fmt(p.c,1);
  if($('derivXLbl')) $('derivXLbl').textContent=N.fmt(p.x0,1);
  if($('derivFX')) $('derivFX').textContent=N.fmt(d.fx,2);
  if($('derivSlope')) $('derivSlope').textContent=N.fmt(d.k,2);
  if($('derivCrit')) $('derivCrit').textContent=d.roots.length===0?'无':d.roots.length===1?'x = '+N.fmt(d.roots[0],2):'x₁ = '+N.fmt(d.roots[0],2)+'，x₂ = '+N.fmt(d.roots[1],2);
  if($('derivTrend')) $('derivTrend').textContent=d.inc.length&&d.dec.length?(p.a>0?'先增后减再增':'先减后增再减'):d.inc.length?'R 上单调递增':'R 上单调递减';
  if($('derivF')) $('derivF').textContent=cubicText(p);
  if($('derivDF')) $('derivDF').textContent=derivPolyText(p);
  if($('derivTan')) $('derivTan').textContent=tangentText(d);
  if($('derivExtText')) $('derivExtText').textContent=extremaText(d);
  if($('derivMonoText')) $('derivMonoText').textContent=monoText(d);
}
function drawModule(key){
  if(key!==state.key) return;
  if(key==='func') drawFunc();
  else if(key==='trig') drawTrig();
  else if(key==='vector') drawVector();
  else if(key==='ellipse') drawEllipse();
  else if(key==='seq') drawSeq();
  else if(key==='deriv') drawDeriv();
}
function syncUI(key){
  if(key==='func'||!key) syncFuncUI();
  if(key==='trig'||!key) syncTrigUI();
  if(key==='vector'||!key) syncVectorUI();
  if(key==='ellipse'||!key) syncEllipseUI();
  if(key==='seq'||!key) syncSeqUI();
  if(key==='deriv'||!key) syncDerivUI();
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
  var p=P[key], src=patch||{};
  if(key==='seq'&&(src.mode==='arith'||src.mode==='geom')) p.mode=src.mode;
  Object.keys(src).forEach(function(k){
    if(k==='mode'||!(k in p)) return;
    var v=Number(src[k]); if(!isFinite(v)) return;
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
    }else if(key==='seq'){
      if(k==='a1') p.a1=clamp(Math.round(v*2)/2,-10,10);
      if(k==='d') p.d=clamp(Math.round(v*2)/2,-5,5);
      if(k==='q') p.q=clamp(Math.round(v*10)/10,0.5,2);
      if(k==='n') p.n=clamp(Math.round(v),1,12);
    }else if(key==='deriv'){
      if(k==='a'){ if(Math.abs(v)<0.2) v=v<0?-0.2:0.2; p.a=clamp(Math.round(v*10)/10,-2,2); }
      if(k==='b') p.b=clamp(Math.round(v*10)/10,-3,3);
      if(k==='c') p.c=clamp(Math.round(v*10)/10,-4,4);
      if(k==='x0') p.x0=clamp(Math.round(v*10)/10,-3,3);
    }
  });
  if(key==='ellipse'&&p.c>p.a-0.3) p.c=Math.round((p.a-0.3)*10)/10;
  if(key==='deriv'&&Math.abs(p.a)<0.2) p.a=p.a<0?-0.2:0.2;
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
      if(key==='seq'){ P.seq.n=clamp(Math.round(P.seq.n),1,12); P.seq.a1=Math.round(P.seq.a1*2)/2; P.seq.d=Math.round(P.seq.d*2)/2; P.seq.q=clamp(Math.round(P.seq.q*10)/10,0.5,2); }
      if(key==='deriv'){ ['a','b','c','x0'].forEach(function(k){ P.deriv[k]=Math.round(P.deriv[k]*10)/10; }); if(Math.abs(P.deriv.a)<0.2) P.deriv.a=P.deriv.a<0?-0.2:0.2; P.deriv.x0=clamp(P.deriv.x0,-3,3); }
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
  }else if(key==='seq'){
    if(P.seq.mode==='geom') startAnim('seq',{q:P.seq.q<=1.2?0.6:1.5},3200);
    else startAnim('seq',{d:P.seq.d>=0?-1:1},2800);
  }else if(key==='deriv'){
    startAnim('deriv',{x0:P.deriv.x0<1.5?3:-3},3600);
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
  }else if(k==='ellipse'){
    var el=ellipseInfo(P.ellipse);
    name='数学演示-椭圆定义与离心率.csv';
    lines=['项目,数值']; lines.push('a,'+N.fmt(el.a,2)); lines.push('b,'+N.fmt(el.b,2)); lines.push('c,'+N.fmt(el.c,2)); lines.push('离心率 e,'+N.fmt(el.e,3)); lines.push('参数角 φ,'+N.fmt(el.phi,0)+'°'); lines.push('P,'+N.coord(el.px,el.py,2)); lines.push('|PF₁|,'+N.fmt(el.r1,2)); lines.push('|PF₂|,'+N.fmt(el.r2,2)); lines.push('和,'+N.fmt(el.sum,2));
  }else if(k==='seq'){
    var sq=sequenceInfo(P.seq);
    name='数学演示-数列与求和.csv';
    lines=['项目,数值']; lines.push('类型,'+(sq.isA?'等差数列':'等比数列')); lines.push('首项 a₁,'+N.fmt(sq.a1,1)); lines.push(sq.isA?'公差 d,'+N.fmt(sq.d,1):'公比 q,'+N.fmt(sq.q,1)); lines.push('项数 n,'+sq.n); lines.push('第 n 项 aₙ,'+N.fmt(sq.term,2)); lines.push('前 n 项和 Sₙ,'+N.fmt(sq.sum,2)); lines.push('趋势,'+sq.trend); lines.push('各项,'+sq.terms.map(function(v){ return N.fmt(v,2); }).join('，'));
  }else{
    var dv=derivInfo(P.deriv);
    name='数学演示-导数与单调性.csv';
    lines=['项目,数值']; lines.push('函数,'+cubicText(P.deriv)); lines.push('导函数,'+derivPolyText(P.deriv)); lines.push('切点 x₀,'+N.fmt(dv.x0,2)); lines.push('f(x₀),'+N.fmt(dv.fx,2)); lines.push('f′(x₀) 切线斜率,'+N.fmt(dv.k,2)); lines.push('切线方程,'+tangentText(dv).split('：')[1]); lines.push('极值点,'+extremaText(dv)); lines.push('单调性,'+monoText(dv));
  }
  if(T.downloadCsv) T.downloadCsv(name,lines);
  setMsg('已导出 CSV：'+name);
  return lines;
}
function summaryCurrent(){
  var k=state.key;
  if(k==='func'){
    var p=P.func, q=quadRoots(p.a,p.h,p.k);
    return '顶点 V'+N.coord(p.h,p.k,2)+'；对称轴 x = '+N.fmt(p.h,2)+'；Δ = '+N.fmt(q.disc,2)+'；'+q.text+'；值域 '+$('funcRangeMetric').textContent;
  }
  if(k==='trig'){
    var i=trigInfo(P.trig.theta);
    return 'θ = '+N.fmt(P.trig.theta,0)+'° = '+N.fmt(i.rad,3)+' rad；sin θ = '+N.fmt(i.sin,3)+'，cos θ = '+N.fmt(i.cos,3)+'，tan θ = '+(i.tan===null?'不存在':N.fmt(i.tan,3))+'；'+i.quad;
  }
  if(k==='vector'){
    var v=vectorInfo(P.vector);
    return 'a = ('+N.fmt(P.vector.ax,1)+', '+N.fmt(P.vector.ay,1)+')，b = ('+N.fmt(P.vector.bx,1)+', '+N.fmt(P.vector.by,1)+')；a·b = '+N.fmt(v.dot,2)+'，|a| = '+N.fmt(v.ma,2)+'，|b| = '+N.fmt(v.mb,2)+'，θ = '+(v.angle===null?'—':N.deg(v.angle,1))+'；'+v.rel;
  }
  if(k==='ellipse'){
    var el=ellipseInfo(P.ellipse);
    return 'x²/'+N.fmt(el.a*el.a,2)+' + y²/'+N.fmt(el.b*el.b,2)+' = 1；a = '+N.fmt(el.a,2)+'，b = '+N.fmt(el.b,2)+'，c = '+N.fmt(el.c,2)+'，e = '+N.fmt(el.e,3)+'；|PF₁| + |PF₂| = '+N.fmt(el.sum,2)+' = 2a';
  }
  if(k==='seq'){
    var s=sequenceInfo(P.seq);
    return (s.isA?'等差数列':'等比数列')+'：a₁ = '+N.fmt(s.a1,1)+'，'+(s.isA?'d = '+N.fmt(s.d,1):'q = '+N.fmt(s.q,1))+'，n = '+s.n+'；aₙ = '+N.fmt(s.term,2)+'，Sₙ = '+N.fmt(s.sum,2)+'；'+s.trend;
  }
  var d=derivInfo(P.deriv);
  return cubicText(P.deriv)+'；'+derivPolyText(P.deriv)+'；f(x₀) = '+N.fmt(d.fx,2)+'，f′(x₀) = '+N.fmt(d.k,2)+'；'+tangentText(d)+'；'+extremaText(d)+'；'+monoText(d);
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
  KEYS.forEach(function(k){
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
  bindRange('seqA1',function(v){ setParams('seq',{a1:v}); setMsg(''); });
  bindRange('seqD',function(v){ setParams('seq',{d:v}); setMsg(''); });
  bindRange('seqQ',function(v){ setParams('seq',{q:v}); setMsg(''); });
  bindRange('seqN',function(v){ setParams('seq',{n:v}); setMsg(''); });
  bindRange('derivA',function(v){ setParams('deriv',{a:v}); setMsg(''); });
  bindRange('derivB',function(v){ setParams('deriv',{b:v}); setMsg(''); });
  bindRange('derivC',function(v){ setParams('deriv',{c:v}); setMsg(''); });
  bindRange('derivX',function(v){ setParams('deriv',{x0:v}); setMsg(''); });
  $$('.math-special').forEach(function(btn){ btn.addEventListener('click',function(){ setParams('trig',{theta:Number(btn.dataset.angle)}); setMsg(''); }); });
  $$('.math-seq-mode').forEach(function(btn){ btn.addEventListener('click',function(){ setParams('seq',{mode:btn.dataset.mode}); setMsg(''); }); });
  $$('.math-preset-func').forEach(function(btn){ btn.addEventListener('click',function(){ setParams('func',JSON.parse(btn.dataset.preset)); setMsg(''); }); });
  $$('.math-preset-vec').forEach(function(btn){ btn.addEventListener('click',function(){ setParams('vector',JSON.parse(btn.dataset.preset)); setMsg(''); }); });
  $$('.math-preset-ellipse').forEach(function(btn){ btn.addEventListener('click',function(){ setParams('ellipse',JSON.parse(btn.dataset.preset)); setMsg(''); }); });
  $$('.math-preset-seq').forEach(function(btn){ btn.addEventListener('click',function(){ setParams('seq',JSON.parse(btn.dataset.preset)); setMsg(''); }); });
  $$('.math-preset-deriv').forEach(function(btn){ btn.addEventListener('click',function(){ setParams('deriv',JSON.parse(btn.dataset.preset)); setMsg(''); }); });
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
  var scv=$('mathSeqCanvas');
  if(scv){
    scv.addEventListener('pointerdown',function(ev){
      var g=state.seqGeom; if(!g) return;
      var r=scv.getBoundingClientRect(), x=ev.clientX-r.left;
      var wx=g.map.xr[0]+(x-g.pad)/(r.width-2*g.pad)*(g.map.xr[1]-g.map.xr[0]);
      setParams('seq',{n:clamp(Math.round(wx),1,12)});
      setMsg('');
    });
  }
  var dcv=$('mathDerivCanvas');
  if(dcv){
    var ddrag=false;
    function setDerivPointer(ev){
      var g=state.derivGeom; if(!g) return;
      var r=dcv.getBoundingClientRect(), x=ev.clientX-r.left;
      var wx=g.map.xr[0]+(x-g.pad)/(r.width-2*g.pad)*(g.map.xr[1]-g.map.xr[0]);
      setParams('deriv',{x0:clamp(wx,-3,3)});
    }
    dcv.addEventListener('pointerdown',function(ev){ ddrag=true; try{dcv.setPointerCapture(ev.pointerId);}catch(e){} setDerivPointer(ev); });
    dcv.addEventListener('pointermove',function(ev){ if(ddrag) setDerivPointer(ev); });
    dcv.addEventListener('pointerup',function(){ ddrag=false; });
    dcv.addEventListener('pointercancel',function(){ ddrag=false; });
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
window.MathLab={version:'2.0.0',modules:META,keys:KEYS,setModule:setModule,draw:function(k){ drawModule(k||state.key); },setParams:setParams,getParams:getParams,demo:demo,reset:resetCurrent,exportCsv:csvCurrent,save:saveCurrent,state:function(k){ return {current:state.key,animating:!!state.anim,params:getParams(k||state.key)}; }};
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init);
else setTimeout(init,0);
})();