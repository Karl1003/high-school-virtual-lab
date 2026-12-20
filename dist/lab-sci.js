(function(){
'use strict';
var paper={
  bg:'#f7f8f6',
  surface:'#ffffff',
  panel:'#eef2f5',
  panel2:'#e2e8ee',
  line:'#20303d',
  soft:'#d5dde5',
  text:'#15212b',
  muted:'#536476',
  axis:'#33475b',
  grid:'#dfe5eb',
  acc:'#0072b2',
  acc2:'#56b4e9',
  amber:'#e69f00',
  red:'#d55e00',
  green:'#009e73',
  violet:'#cc79a7',
  yellow:'#f0e442'
};
var okabeIto={
  black:'#000000',
  orange:'#e69f00',
  sky:'#56b4e9',
  green:'#009e73',
  yellow:'#f0e442',
  blue:'#0072b2',
  vermilion:'#d55e00',
  purple:'#cc79a7'
};
var cpk={
  H:{fill:'#f4f6f8',ink:'#15212b',radius:0.34},
  C:{fill:'#2f343a',ink:'#ffffff',radius:0.42},
  N:{fill:'#3050f8',ink:'#ffffff',radius:0.44},
  O:{fill:'#e03131',ink:'#ffffff',radius:0.44},
  F:{fill:'#67c95c',ink:'#10200d',radius:0.42},
  Na:{fill:'#9b59d0',ink:'#ffffff',radius:0.40},
  Cl:{fill:'#2f9e44',ink:'#06170f',radius:0.44},
  Br:{fill:'#a64b2a',ink:'#ffffff',radius:0.46},
  I:{fill:'#7b3fa0',ink:'#ffffff',radius:0.48},
  S:{fill:'#e0b400',ink:'#1b1600',radius:0.46},
  P:{fill:'#f08c00',ink:'#1b1100',radius:0.46},
  B:{fill:'#f2a6a6',ink:'#2a1111',radius:0.42},
  Si:{fill:'#c9a27e',ink:'#22150b',radius:0.46},
  Fe:{fill:'#d97706',ink:'#1d1000',radius:0.44},
  Cu:{fill:'#b45309',ink:'#ffffff',radius:0.44},
  Zn:{fill:'#7c8a99',ink:'#10151a',radius:0.44}
};
var physics={
  velocity:'#0072b2',
  force:'#d55e00',
  acceleration:'#cc79a7',
  gravity:'#8c6d46',
  field:'#009e73',
  potential:'#64748b',
  energy:'#e69f00',
  chargePositive:'#d55e00',
  chargeNegative:'#0072b2',
  neutral:'#7a8794'
};
var chem={
  glass:'#dbe8f0',
  glassLine:'#40596b',
  water:'#7fb8d9',
  acid:'#e58f86',
  base:'#8fb7e6',
  indicator:'#d95f9a',
  flame:'#f08a24',
  gas:'#cfd8df',
  precipitate:'#f4f1e8'
};
var bio={
  onion:'#8e5bb5',
  vacuole:'#7b3fa0',
  chlorophyll:'#2e9b5f',
  chlorophyllB:'#6fa94a',
  methylene:'#2b6cb0',
  gram:'#6b3fa0',
  iodine:'#a86a2a',
  plasma:'#d9c7ec',
  mitochondria:'#c97a3a',
  membrane:'#3f7fa6',
  tem:'#2a2f33'
};
function palette(){ return {
  bg:paper.bg, panel:paper.surface, panel2:paper.panel, line:paper.line, soft:paper.soft,
  text:paper.text, muted:paper.muted, acc:paper.acc, acc2:paper.acc2, amber:paper.amber,
  red:paper.red, green:paper.green, violet:paper.violet, yellow:paper.yellow,
  axis:paper.axis, grid:paper.grid, surface:paper.surface
}; }
function atom(el){ return cpk[el]||{fill:paper.soft,ink:paper.text,radius:0.42}; }
window.LabSci={version:'1.0.0',paper:paper,okabeIto:okabeIto,cpk:cpk,physics:physics,chem:chem,bio:bio,palette:palette,atom:atom};
})();