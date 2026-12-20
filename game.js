'use strict';
const W=960,H=640,T=80, canvas=document.getElementById('map'), c=canvas.getContext('2d');
const grovePath=[[0,120],[200,120],[280,200],[280,440],[360,520],[600,520],[680,440],[680,280],[760,200],[890,200]], grovePads=[[200,280],[360,280],[440,440],[600,440],[760,360],[600,200]];
const shorePath=[[0,145],[221,145],[294,210],[294,434],[364,508],[531,508],[622,423],[622,228],[696,151],[788,151],[862,226],[880,338]];
const shorePads=[[154,254],[398,255],[482,389],[733,329],[732,240],[807,429]];
const astralPath=[[0,116],[207,116],[286,184],[452,184],[590,320],[891,320]];
const astralRight=[[0,524],[207,524],[286,456],[452,456],[590,320],[891,320]];
const astralPads=[[232,225],[232,415],[441,320],[580,414],[673,225],[785,417]];
let path=grovePath,branch=null,pads=grovePads,chapter=0,core=[885,198],startShards=150;
const meridianPath=[[0,155],[190,155],[274,234],[425,234],[526,329],[526,441],[628,503],[753,503],[803,414],[803,307],[898,307]];
const meridianBranch=[[0,504],[162,504],[246,412],[380,412],[485,354],[526,329],[526,441],[628,503],[753,503],[803,414],[803,307],[898,307]];
const meridianPads=[[151,270],[322,326],[433,510],[621,382],[718,313],[855,501]];
const frostPath=[[0,102],[237,102],[315,172],[315,257],[240,315],[97,315],[97,405],[172,476],[480,476],[569,408],[569,210],[641,137],[800,137],[892,220],[892,320]];
const frostShortcut=[[960,74],[870,74],[800,137],[892,220],[892,320]];
const frostPads=[[151,214],[380,119],[227,404],[465,330],[687,243],[741,432]];
const clockPath=[[0,508],[190,508],[273,444],[273,253],[336,182],[493,182],[570,249],[570,330],[654,400],[882,400]];
const clockBranch=[[960,98],[804,98],[732,173],[732,270],[654,327],[555,342],[521,406],[591,461],[693,461],[772,400],[882,400]];
const clockPads=[[168,356],[376,309],[488,487],[645,209],[783,519],[792,314]];
const chapterNames=['Clairière des Lucioles','Rives des Phares','Croisement Astral','Sanctuaire du Méridien','Galeries du Givre','Horloge des Failles'];

const regionOf=i=>i%6, isRempart=i=>i>=6, region=()=>regionOf(chapter);
const romans=['I','II','III','IV','V','VI'];
function missionName(i){return isRempart(i)?remparts[regionOf(i)].name:chapterNames[i];}
const d=(a,b,x,y)=>Math.hypot(a-x,b-y);
let seed=1912, portrait=false, sprite=null, astralTexture=null, terrainStamp=0;
function rng(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
function trace(g){g.beginPath();for(const line of branch?[path,branch.slice(0,-1)]:[path])line.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))}
function near(x,y){let s=9999;for(let i=1;i<path.length;i++){let [a,b]=path[i-1],[u,v]=path[i],h=Math.max(0,Math.min(1,((x-a)*(u-a)+(y-b)*(v-b))/((u-a)**2+(v-b)**2)));s=Math.min(s,d(x,y,a+h*(u-a),b+h*(v-b)))}return s}
function halo(g,x,y,r,col){const p=g.createRadialGradient(x,y,0,x,y,r);p.addColorStop(0,col);p.addColorStop(1,'transparent');g.fillStyle=p;g.fillRect(x-r,y-r,2*r,2*r)}
function oval(g,x,y,a,b,col){g.fillStyle=col;g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);g.fill()}
function gem(g,x,y,r,a,b){g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r*.68,y-r*.05);g.lineTo(x,y+r);g.lineTo(x-r*.68,y-r*.05);g.closePath();g.fillStyle=b;g.fill();g.beginPath();g.moveTo(x,y-r);g.lineTo(x,y+r);g.lineTo(x-r*.68,y-r*.05);g.closePath();g.fillStyle=a;g.fill()}
const land=document.createElement('canvas');land.width=W;land.height=H;const g=land.getContext('2d');
function shoreline(){
 const water=g.createLinearGradient(0,0,W,H);
 water.addColorStop(0,'#1b3d4d');water.addColorStop(.54,'#164054');water.addColorStop(1,'#0a1a31');
 g.fillStyle=water;g.fillRect(0,0,W,H);
 for(let i=0;i<42;i++)halo(g,rng()*W,rng()*H,70+rng()*135,i%3?'#3f90944a':'#76bca834');
 g.lineCap='round';g.lineJoin='round';
 for(let i=0;i<2200;i++){
   const x=rng()*W,y=rng()*H,w=2+rng()*20;
   g.strokeStyle=i%3?'#abd0d628':'#081e3270';g.lineWidth=.6+rng();
   g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+w*.6,y-rng()*3,x+w,y-.6);g.stroke();
 }
 const reefs=[[30,113,84,108],[107,160,103,84],[214,185,69,69],[297,406,53,85],
 [455,510,118,48],[621,420,59,68],[738,148,84,54],[866,286,72,81],
 [940,354,56,113],[859,519,72,53],[88,548,70,43],[540,101,41,33],[430,77,51,39]];
 const islands=[...reefs,...pads.map(([x,y],i)=>[x,y,i===1||i===2?54:42,i===1||i===2?42:36])];
 for(const [x,y,rx,ry] of islands){
   const outline=Array.from({length:13},(_,i)=>{const a=i/13*2*Math.PI, q=.79+rng()*.33;return [x+Math.cos(a)*rx*q,y+Math.sin(a)*ry*q]});
   g.beginPath();outline.forEach(([u,v],i)=>i?g.lineTo(u,v):g.moveTo(u,v));g.closePath();
   g.strokeStyle='#7ed6d239';g.lineWidth=15;g.stroke();g.strokeStyle='#172c3c';g.lineWidth=7;g.stroke();g.strokeStyle='#92c2b264';g.lineWidth=2;g.stroke();
   const rock=g.createLinearGradient(x-rx,y-ry,x+rx,y+ry);rock.addColorStop(0,'#7b8985');rock.addColorStop(.47,'#455955');rock.addColorStop(1,'#22393e');g.fillStyle=rock;g.fill();
   g.save();g.clip();
   for(let j=0;j<68;j++){const u=x+(rng()*2-1)*rx,v=y+(rng()*2-1)*ry,r=1+rng()*10;oval(g,u+2,v+2,r,.45*r,'#1a333d87');oval(g,u,v,r*.88,.36*r,j%4?'#6a848278':'#aab598a0')}
   g.restore();
 }
 for(const [w,col] of [[74,'#17313c'],[65,'#bfdbca42'],[59,'#263843'],[51,'#829391'],[43,'#4e6361'],[31,'#b4b79527']]){
   trace(g);g.strokeStyle=col;g.lineWidth=w;g.stroke();
 }
 for(let i=0;i<1800;i++){
   const x=rng()*W,y=rng()*H;if(near(x,y)>21)continue;
   oval(g,x,y,1+rng()*3,.45+rng()*.8,i%2?'#152b3770':'#bfc4a553');
 }
 g.setLineDash([2,10]);trace(g);g.strokeStyle='#d9bb829a';g.lineWidth=2;g.stroke();g.setLineDash([]);
 for(const [x,y] of [[128,107],[344,433],[561,541],[586,273],[790,116],[895,238]]){
   g.save();g.translate(x,y);if(portrait)g.rotate(-Math.PI/2);
   oval(g,3,3,10,5,'#081822a0');g.fillStyle='#817b64';g.fillRect(-3,-13,6,14);g.fillStyle='#273841';g.fillRect(-5,-16,10,7);
   halo(g,0,-13,43,'#ffd89164');oval(g,0,-13,2.4,2.2,'#ffe7b0');g.restore();
 }
 const v=g.createRadialGradient(W/2,H*.49,205,W/2,H*.49,568);v.addColorStop(0,'#0a142100');v.addColorStop(1,'#070d1cc9');
 g.fillStyle=v;g.fillRect(0,0,W,H);
}
const astralArt=Object.create(null);
const astralArtNames=['vigie1','vigie2','vigie3','astrolabe1','astrolabe2','astrolabe3','carapace','matriarche','givre-arc','tisseur','horloge','faille-arc','lanterne1','lanterne2','lanterne3','prisme1','prisme2','prisme3','obelisque1','obelisque2','obelisque3','miroir1','miroir2','miroir3','murmure','follet','colosse','spectre','boss','core','arc','falaise','arbre','portail','ruine','flore','bois-arbre','bois-arc','bois-flore','bois-portail','bois-coeur','bois-sapin','rive-falaise','rive-ruine','rive-arbre','rive-portail','rive-coeur','rive-flore','orage1','orage2','orage3','sceau1','sceau2','sceau3','eclaireur','meridien','meridien-portail','meridien-coeur','meridien-falaise','meridien-ruine'];
function astralSprite(g,id,x,y,height,widthCap=Infinity,shadowW=0,alpha=1,flip=false){
 const img=astralArt[id];if(!img)return false;
 const w0=img.naturalWidth||img.width,h0=img.naturalHeight||img.height;
 if(!w0||!h0)return false;const k=Math.min(height/h0,widthCap/w0),w=w0*k,h=h0*k;
 g.save();g.translate(x,y);if(flip)g.scale(-1,1);
 if(shadowW){g.save();g.globalAlpha*=alpha;oval(g,3,3,shadowW,shadowW*.32,'#100d206e');oval(g,1,1,shadowW*.72,shadowW*.24,'#0e122366');g.restore();}
 g.globalAlpha*=alpha;
 g.drawImage(img,-w/2,-h,w,h);g.restore();return true;
}
// Dimensions de rendu uniquement, jamais utilisées pour les portées.
const astralTowerH=[65,81,98],astralTowerW=[89,99,110];
const astralEnemyH=[38,31,57,48,107,35,111,45,113,51,115],astralEnemyW=[42,47,64,55,96,60,106,65,108,58,112];
function astralCore(x,y,n){
 const key=region()===0?'bois-coeur':region()===1?'rive-coeur':region()>=3?'meridien-coeur':'core';
 if(!astralArt[key])return false;
 const a=reduceMotion?0:n*.72;
 oval(c,x+3,y+12,49,18,'#0b0925a8');
 oval(c,x,y+7,41,16,'#3b304a');
 c.strokeStyle='#e2bc738f';c.lineWidth=1.5;c.beginPath();c.ellipse(x,y+7,44,17,0,0,7);c.stroke();
 halo(c,x,y-42,89,region()===1?'#73d3ed4a':'#ffb65c53');
 halo(c,x,y-48,48,region()===1?'#beebfa42':'#ffe6b049');
 c.strokeStyle='#f9c87894';c.lineWidth=1.7;c.beginPath();c.ellipse(x,y-48,42,18,-.21,a,a+3.4);c.stroke();
 astralSprite(c,key,x,y+12,region()>=2?114:96,104,30);
 if(!reduceMotion){
  for(let i=0;i<5;i++){
   const k=a+i*1.257,rx=36*Math.cos(k),ry=15*Math.sin(k)-rx*.15;
   oval(c,x+rx,y-50+ry,1.5+i%2*.5,1.45,'#ffe2a9');
  }
 }
 return true;
}
function astralFacility(x,y,p,n){
 const key=p.key,second=p.lv===1&&!astralArt[key+'2'];
 const id=key+(second?1:p.lv+1);
 if(!astralArt[id])return false;
 const glow={lanterne:'#ebad474c',prisme:'#7a90f34b',obelisque:'#aa6af34f',miroir:'#9ddcf54a',orage:'#87baf658',sceau:'#ee749d48',vigie:'#a7e8f74f',astrolabe:'#9be49e47'}[key];
 halo(c,x,y-19,38+p.lv*7,glow);
 if(second&&astralArt[id]){
  // Niveau médian : deux fragments du même matériau au pied du modèle.
  c.save();c.globalAlpha=.74;
  astralSprite(c,id,x-18,y+3,17,15,0);
  astralSprite(c,id,x+18,y+3,17,15,0);c.restore();
 }
 return astralSprite(c,id,x,y+7,astralTowerH[p.lv],astralTowerW[p.lv],29+p.lv*2);
}
function astralEnemy(e,x,y,n){
 const id=['murmure','follet','colosse','spectre','boss','eclaireur','meridien','carapace','matriarche','tisseur','horloge'][e.k];
 const hidden=e.k===3&&!e.seen;
 const floats=e.k===1||e.k===3;
 const bob=reduceMotion?0:Math.sin(e.s*.105+(floats?n*4:0))*(floats?2.4:1.15);
 const h=astralEnemyH[e.k],w=astralEnemyW[e.k];
 if(!astralArt[id])return false;
 if(e.k===4)halo(c,x,y-43,63,'#9260cd34');
 if(e.k===6)halo(c,x,y-45,e.armorTime>0?69:59,e.armorTime>0?'#ff9b4777':'#aa7b5350');
 if(e.k===8||e.k===10)halo(c,x,y-46,64,e.k===8?'#63bcff52':e.phaseArc?'#a878fa63':'#ffb66c56');
 if(e.markTime>0){c.strokeStyle='#c9ffba';c.lineWidth=1.5;c.beginPath();c.ellipse(x,y+3,17,5,0,0,7);c.stroke();}
 if(e.k===5&&e.burst>0&&!reduceMotion)oval(c,x-5,y-7,22,4,'#c183ff54');
 oval(c,x+2,y+4,w*.36,w*.13,hidden?'#24213a63':'#100f2375');
 return astralSprite(c,id,x,y+5+(floats?-5:0)+bob,h,w,0,hidden?.46:1,e.lane===1&&e.k!==4);
}

function illustratedTerrain(){
 const forestScene=region()===0,shoreScene=region()===1,astralScene=region()>=2,meridianScene=region()>=3,frostScene=region()===4,clockScene=region()===5;
 const palette=frostScene?['#172733','#354b61','#233544','#131c2c']:clockScene?['#20162e','#3f2d50','#242741','#151321']:meridianScene?['#201828','#44343b','#352939','#16131c']:forestScene?['#102d30','#304838','#223b38','#101d22']:shoreScene?['#10263d','#384a55','#253e4a','#121a33']:['#111e37','#303d3c','#252842','#100d23'];

 const localPalette=regionFX[region()];
 const bg=g.createLinearGradient(0,0,W,H);
 palette.map((col,i)=>i===0?localPalette.low:i===1?localPalette.mid:col).forEach((col,i)=>bg.addColorStop(i/3,col));
 g.fillStyle=bg;g.fillRect(0,0,W,H);
 if(astralTexture){
   g.save();g.globalAlpha=astralScene?.86:.52;g.globalCompositeOperation='source-over';
   g.drawImage(astralTexture,0,0,W,H);g.restore();
 }
 if(!astralScene){
   g.save();g.globalCompositeOperation='overlay';
   g.fillStyle=forestScene?'#66834288':'#6aaac777';g.fillRect(0,0,W,H);g.restore();
 }
 // Les deux lisières tombent dans un vide bleuté, derrière les corniches.
 // Deux plans de lisière et des éclats de lumière au sol, mis en cache.
 const regionLight=localPalette.light;
 g.save();g.globalCompositeOperation='screen';
 const lig=g.createLinearGradient(0,0,W,H*.84);
 lig.addColorStop(0,regionLight+'32');lig.addColorStop(.31,regionLight+'0e');lig.addColorStop(.84,'#00000000');
 for(let i=0;i<3;i++){
    const u=155+i*65;g.fillStyle=lig;g.beginPath();g.moveTo(u,0);g.lineTo(u+14+i*10,0);
    g.lineTo(u+422,405);g.lineTo(u+365,390);g.closePath();g.fill();
 }
 g.restore();
 const edge=g.createLinearGradient(0,0,0,H);
 for(const [t,hue] of [[0,'#080e23ce'],[.065,'#10183180'],[.20,'#16213c00'],[.80,'#14213900'],[.932,'#12183196'],[1,'#080c20e2']])edge.addColorStop(t,hue);
 g.fillStyle=edge;g.fillRect(0,0,W,H);
 const lines=branch?[path,branch]:[path];
 function distance(x,y){
  let a=Infinity;
  for(const line of lines)for(let i=1;i<line.length;i++){
   const [u,v]=line[i-1],[qx,qy]=line[i],dx=qx-u,dy=qy-v;
   const k=Math.max(0,Math.min(1,((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy)));
   a=Math.min(a,d(x,y,u+k*dx,v+k*dy));
  }
  return a;
 }
 const safe=(x,y,r)=>distance(x,y)>36+r&&pads.every(([a,b])=>d(a,b,x,y)>32+r)&&d(core[0],core[1],x,y)>45+r;
 function poly(pts,color,edge){
  g.beginPath();pts.forEach(([x,y],j)=>j?g.lineTo(x,y):g.moveTo(x,y));g.closePath();
  g.fillStyle=color;g.fill();if(edge){g.strokeStyle=edge;g.lineWidth=.85;g.stroke();}
 }
 // Sol peint et végétation, mis en cache par orientation avec le terrain.
 for(const [x,y,r,c0] of [[212,312,236,'#3d665e55'],[521,90,183,'#8861a044'],[670,510,200,'#683f8952'],[780,330,180,'#81926b38']])halo(g,x,y,r,c0);
 for(let i=0;i<5600;i++){
  const x=rng()*W,y=rng()*H,q=rng();
  oval(g,x,y,.6+q*3,q*.95+.25,['#97a58436','#11182b55','#82708550','#34365080','#9d8db02a'][i%5]);
 }
 // Faces des escarpements et strates en retrait des zones jouables.
 if(!astralArt.falaise)for(const [side,list] of [[1,[[20,33,27],[171,34,32],[280,40,25],[405,40,27],[540,33,29],[678,45,32],[829,42,38],[936,36,32]]],[-1,[[45,613,28],[197,609,33],[341,608,32],[480,605,27],[622,606,38],[758,594,35],[899,588,40]]]]){
   for(const [x,y,r] of list){
    const pts=[[x-r*1.6,y],[x-r*.65,y+side*7],[x+r*.25,y+side*27],[x+r*1.48,y+side*5],[x+r*2,y]];
    for(let k=0;k<3;k++){
      const l=pts.map(([a,b])=>[a,b-side*k*11]);
      poly([...l,...l.slice().reverse().map(([a,b])=>[a-6,b-side*16])],['#30334b','#282936','#1d1c30'][k],'#222037');
    }
    g.strokeStyle='#9194a05f';g.lineWidth=1.5;g.beginPath();pts.forEach(([a,b],j)=>j?g.lineTo(a,b):g.moveTo(a,b));g.stroke();
   }
 }
 // Les zones basses sont découpées en terrasses indépendantes des chemins.
 const depth=frostScene?[[465,92,104,75],[114,553,105,66],[447,569,118,57],[722,345,104,104],[165,211,91,55]]:clockScene?[[96,166,108,94],[433,83,106,70],[850,240,78,97],[368,547,115,93],[643,552,94,58]]:forestScene?[
  [95,384,100,100],[468,366,76,76],[844,481,115,89],[446,95,98,67],[112,554,105,73]
 ]:shoreScene?[
  [73,383,101,110],[506,267,95,107],[858,493,103,116],[405,89,87,72],[120,575,116,76]
 ]:[[101,360,104,121],[371,85,112,62],[555,562,104,65],[808,516,126,87],[784,106,108,71]];
 function basin(x,y,w,h,angle,water){
   g.save();g.translate(x,y);
   if(portrait)g.rotate(-Math.PI/2);
   const sh=water?(shoreScene?'#12374d':'#133d3e'):(forestScene?'#17232b':'#101424');
   // La lèvre haute accroche la lune, la face opposée s’assombrit vers le fond.
   const count=34, profile=Array.from({length:count},(_,i)=>{const a=i/count*Math.PI*2,k=.89+Math.sin(a*3+angle)*.071+Math.cos(a*5)*.041+rng()*.065;return [a,Math.cos(a)*w*k,Math.sin(a)*h*k]});
   g.rotate(angle);
   for(const [z,y0,col] of [[1.13,0,'#1c1c25b8'],[1.04,-6,water?'#405b64':'#615d61'],[.98,-3,water?'#304759':'#45404b'],[.91,8,water?'#18374f':'#272536'],[.82,13,sh]]){
      poly(profile.map(([_,u,v])=>[u*z,v*z+y0]),col);
   }
   const gl=g.createLinearGradient(-w*.8,-h*.5,w*.9,h);
   gl.addColorStop(0,water?'#8dcabc64':forestScene?'#80936e4d':'#859bae38');gl.addColorStop(.58,water?'#39799c36':'#37385643');gl.addColorStop(1,'#0b112b00');
   poly(profile.map(([_,u,v])=>[u*.81,v*.81+13]),gl);
   if(astralTexture){
     g.save();g.clip();g.globalCompositeOperation='soft-light';g.globalAlpha=water?.43:.71;
     g.drawImage(astralTexture,-w,-h,2*w,2*h);g.restore();
   }
   for(let i=0;i<(water?44:23);i++){
     const rx=(rng()-.5)*w*1.35,ry=(rng()-.5)*h*1.35;
     if((rx/w)**2+(ry/h)**2>.49)continue;
     const l=2+rng()*12;
     g.beginPath();g.moveTo(rx,ry+12);g.quadraticCurveTo(rx+l*.44,ry+10,rx+l,ry+12);
     g.strokeStyle=i%3?(water?'#98f2ee38':'#a5a6bf32'):(water?'#d5e9f15d':'#4c488954');
     g.lineWidth=i%4?.65:1.55;g.stroke();
   }
   g.restore();
 }
 for(const [x,y,w,h] of depth){
   // Le socle garde un anneau lisible et les voies repassent au-dessus du relief.
   if(safe(x,y,25))basin(x,y,w,h,(rng()-.5)*.8,shoreScene||frostScene||forestScene&&x===468);
 }
 // Terrasses de profil : mise en cache une fois, les lignes de jeu restent par-dessus.
 const relief=regionFX[region()], zones=[
  [[87,190],[327,485],[563,313],[796,530]],
  [[68,379],[360,137],[536,526],[821,253]],
  [[126,353],[348,85],[462,544],[825,500]],
  [[101,434],[346,107],[661,107],[895,474]],
  [[161,555],[461,84],[479,288],[707,512]],
  [[110,205],[338,545],[585,74],[884,525]]
 ][region()];
 for(const [x,y] of zones){
  if(!safe(x,y,11))continue;
  const w=region()===3?112:92,h=region()===1?52:43;
  g.save();g.translate(x,y);if(portrait)g.rotate(-Math.PI/2);
  const pts=Array.from({length:15},(_,j)=>{const a=j*Math.PI*2/15, k=.8+rng()*.22;return [Math.cos(a)*w*k,Math.sin(a)*h*k]});
  oval(g,11,18,w*1.07,h*.98,'#0709179f');
  for(let k=3;k>=0;k--){
   const arc=pts.map(([u,v])=>[u*(1+k*.018),v+k*6]);
   poly(arc,k===0?relief.mid:k===1?relief.dark:k===2?'#202337':'#151827',k===0?relief.light+'52':'#0e132853');
  }
  g.save();g.clip();const hl=g.createLinearGradient(-w,0,w,h);hl.addColorStop(0,relief.light+'48');hl.addColorStop(1,'#00000028');
  g.fillStyle=hl;g.fillRect(-w,-h,2*w,2*h);
  for(let j=0;j<100;j++){
   const u=(rng()-.5)*w*1.96,v=(rng()-.5)*h*1.95,q=rng();
   if(relief.shape==='leaf'){
      oval(g,u,v,1.4+q*4,.75+q*1.85,j%11===0?'#d5bb6e9a':j%3===0?'#b8be7475':'#1c322575');
      if(j%4===0){g.strokeStyle='#809d6289';g.lineWidth=.85;g.beginPath();g.moveTo(u,v);g.quadraticCurveTo(u+1,v-5,u+4,v-6);g.stroke();}
   }else if(relief.shape==='foam'||relief.shape==='snow'){
      const l=q*(relief.shape==='foam'?19:9)+3;
      g.strokeStyle=j%4?relief.light+'53':relief.light+'a0';g.lineWidth=j%4?.68:1.55;g.beginPath();g.moveTo(u,v);
      if(relief.shape==='foam')g.quadraticCurveTo(u+l*.45,v-1.6,u+l,v);else g.lineTo(u+l,v-l*.44);
      g.stroke();
      if(relief.shape==='snow'&&j%13===0)gem(g,u,v,3,'#e5ffffa1','#79c8df8c');
   }else{
      g.strokeStyle=j%7===0?relief.light+'7d':'#1515296d';g.lineWidth=j%7===0?.95:1.2;
      g.beginPath();g.moveTo(u,v);g.lineTo(u+5+q*9,v-1);g.lineTo(u+7+q*9,v+3);g.stroke();
      if(j%15===0&&relief.shape==='rift')gem(g,u,v,q*4+1,'#e6c6ffad','#9470cabd');
   }
  }
  g.restore();
  // La tranche accroche l'eau, le givre ou les strates de pierre en fonction du lieu.
  for(let j=0;j<pts.length;j++){
    const [u,v]=pts[j];if(v<h*.13)continue;
    g.strokeStyle=j%2?relief.light+'45':'#0a0c1a8a';g.lineWidth=relief.shape==='snow'?2.8:1.3;
    g.beginPath();g.moveTo(u,v);g.lineTo(u*.98+2,v+6);g.lineTo(u*1.02+2,v+13);g.stroke();
  }
  g.restore();
 }
 // Les voies gardent leur centre exact. Seul leur contour peint est irrégulier.
 function roughLane(line,factor,shift){
   const sides=[[],[]];
   for(let j=1;j<line.length;j++){
    const [x,y]=line[j-1],[u,v]=line[j],dx=u-x,dy=v-y,len=Math.hypot(dx,dy),steps=Math.ceil(len/9);
    for(let i=0;i<=steps;i++){
     if(j>1&&i===0)continue;
     const t=i/steps,u0=x+t*dx,v0=y+t*dy;
     for(let q=0;q<2;q++){
      const sign=q?1:-1,k=(22+2.7*Math.sin(u0*.102+v0*.17+q*7)+1.4*Math.cos(v0*.15+u0*.29))*factor;
      sides[q].push([u0-sign*dy/len*k, v0+sign*dx/len*k+shift]);
     }
    }
   }
   const [x,y]=line.at(-1),ext=line.at(-2),a=Math.atan2(y-ext[1],x-ext[0]),r=22*factor;
   const tip=Array.from({length:9},(_,j)=>{const t=a-Math.PI/2+j*Math.PI/8;return[x+Math.cos(t)*r,y+Math.sin(t)*r+shift]});
   return [...sides[1],...tip.slice().reverse(),...sides[0].slice().reverse()];
 }
 const join=branch?branch.findIndex(([x,y])=>path.some(([a,b])=>x===a&&y===b)):-1;
 const painted=branch?[path,branch.slice(0,join>0?join+1:-1)]:[path];
 for(const [fac,off,col] of [[1.63,6,'#12101bc0'],[1.46,2,forestScene?'#3e3224':'#30303c'],[1.29,0,forestScene?'#777258':shoreScene?'#616875':'#61615d'],[1.16,0,forestScene?'#868367':shoreScene?'#778289':'#817c68'],[1.03,0,forestScene?'#a29a80':shoreScene?'#8e9ba1':'#989584']]){
   for(const line of painted)poly(roughLane(line,fac,off),col);
 }
 const stoneColors=[
    ['#9b9679','#bbb091','#827b66','#a2967b','#b0aa84','#969178'],
    ['#9bacb0','#b2c2bf','#7a9098','#9da7a3','#bac4b6','#89999d'],
    ['#9f97ad','#c1b6c4','#857e98','#9e98af','#b0a7c7','#948da5'],
    ['#ad9687','#c5ab95','#917969','#a3917c','#b6a191','#a59386'],
    ['#a8c3d3','#cbdee6','#8da4ba','#b1c9d6','#c1d9e3','#98b4c6'],
    ['#a096b4','#bfb2cd','#827793','#9e8fab','#bdacca','#9082aa']
   ];
 // Un léger liant de poussière et des pierres de tailles variables.
 for(let y=5,row=0;y<H;row++,y+=9){
  for(let x=3+(row%2?7:0);x<W;){
   const width=8+rng()*10, q=rng(), dx=rng()*4-2,sx=x+dx+width*.5,x0=width*.44;
   x+=width+1;
   if(distance(sx,y)>19+Math.sin(sx*.11+y*.17)*1.5)continue;
   const dy=rng()*2.2-1;
   const stone=[[sx-x0,y-3+dy],[sx-x0*.32,y-4+dy*.3],[sx+x0*.74,y-3.4+q],[sx+x0,y-1+dy],[sx+x0*.83,y+3],[sx-x0*.61,y+3.8-q],[sx-x0,y+1+dy]];
   poly(stone.map(([u,v])=>[u+1,v+1.6]),'#3738439c');
   poly(stone,stoneColors[region()][Math.floor(q*6)],'#514c608f');
   g.strokeStyle=q>.91?'#6c686c9c':'#d7cdb078';g.lineWidth=.85;g.beginPath();g.moveTo(sx-x0*.8,y-2.7+dy);g.lineTo(sx+q*x0*.8,y-2+q);if(q>.91)g.lineTo(sx-1,y+2);g.stroke();
  }
 }
 for(let i=0;i<700;i++){
   const x=rng()*W,y=rng()*H,q=rng(),f=distance(x,y);
   if(f<21||f>37||pads.some(([u,v])=>d(u,v,x,y)<34))continue;
   const k=.8+q*2.7;
   oval(g,x+1,y+1,k*1.3,k*.62,'#1f2026ae');
   poly([[x-k,y],[x-k*.2,y-k*.77],[x+k*.63,y-k*.42],[x+k,y+k*.34],[x-k*.47,y+k*.47]],q>.54?'#a29b7a':q>.21?'#73736b':'#6d7955');
 }
 // Pierres de bordure et végétation basse : aucune ne recouvre les socles.
 for(let i=0;i<430;i++){
   const x=rng()*W,y=rng()*H,r=2+rng()*6;
   if(!safe(x,y,r))continue;
   if(i%4===0){
    oval(g,x+3,y+3,r+2,r*.46,'#12182688');
    poly([[x-r,y],[x-r*.62,y-r*.64],[x+r*.46,y-r*.78],[x+r,y-.4],[x+r*.52,y+r*.37]],i%3?'#5c596f':'#656b76','#9e9baa65');
   }else{
    for(let k=-1;k<=1;k++){
     g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+k*r*.5,y-r*.48,x+k*r,y-r);
     g.strokeStyle=i%3?'#7771a0b0':'#a191bdab';g.lineWidth=1+k*.1;g.stroke();
    }
    if(i%7===0)oval(g,x,y-r,1.8,1.3,'#c7a6df');
   }
 }
 function ruin(x,y,s,arch){
  g.save();g.translate(x,y);if(portrait)g.rotate(-Math.PI/2);g.scale(s,s);
  oval(g,7,9,38,12,'#121424ba');
  const pillar=(cx,h)=>{
    poly([[cx-12,7],[cx-11,-h],[cx+6,-h-3],[cx+14,-h+3],[cx+13,5]],'#54576e','#23283b');
    poly([[cx-10,4],[cx-10,-h],[cx+4,-h-2],[cx+4,3]],'#79798b');
    poly([[cx-10,-h],[cx-4,-h-6],[cx+6,-h-7],[cx+14,-h+1],[cx+4,-h+3]],'#a59fb0');
    g.strokeStyle='#3b3f53';g.lineWidth=1.4;
    for(let k=9;k<h;k+=9){g.beginPath();g.moveTo(cx-10,-k);g.lineTo(cx+4,-k-1);g.lineTo(cx+12,-k+1);g.stroke();}
    for(let k=0;k<11;k++)oval(g,cx-7+rng()*11,-rng()*h,2.4,1.65,k%2?'#627653':'#7b8162');
  };
  pillar(-18,arch?25:16);pillar(17,arch?25:35);
  if(arch)for(let i=0;i<9;i++){
    const a=Math.PI+i*Math.PI/9+.025,b=Math.PI+(i+1)*Math.PI/9-.025;
    const p=(u,r)=>[Math.cos(u)*r,-25+Math.sin(u)*r];
    poly([p(a,25),p(b,25),p(b,13),p(a,13)],i%3===0?'#aaa6ac':'#858298','#484c65');
  }
  g.restore();
 }
 if(!astralArt.arc)for(const [x,y,s,a] of [[88,218,.95,true],[162,352,.9,false],[383,69,1.03,true],[512,106,.86,false],[647,116,1,true],[740,153,.78,false],[801,516,.9,true],[514,567,.94,true],[300,566,.78,false],[923,479,.75,true],[927,220,.92,false]])if(safe(x,y,28*s))ruin(x,y,s,a);
 // Bosquets tordus et racines, volontairement cantonnés aux grandes clairières.
 function groveTree(x,y,scale,flip){
   g.save();g.translate(x,y);if(portrait)g.rotate(-Math.PI/2);g.scale(flip*scale,scale);
   oval(g,11,8,35,13,'#0b112395');
   const root=[[-31,8],[-14,-3],[-8,-19],[-6,-38],[5,-67],[16,-80],[12,-60],[4,-34],[10,-5],[25,7],[9,5],[-3,0],[-13,4]];
   poly(root,'#463c4f','#1b1b2b');
   poly([[-31,8],[-12,-5],[-8,-19],[-6,-38],[5,-67],[16,-80],[6,-55],[0,-25],[-7,-1]],'#816675');
   for(const [u,v,w,h] of [[-25,-52,-12,-59],[22,-59,8,-70],[-30,-39,-9,-41],[32,-43,4,-42],[12,-77,9,-60]]){
     g.strokeStyle='#59465d';g.lineWidth=4;g.beginPath();g.moveTo(u,v);g.quadraticCurveTo(u*.52,v+10,w,h);g.stroke();
     for(let k=0;k<33;k++){
      const a=rng()*6.28,r=Math.sqrt(rng()),xx=u+Math.cos(a)*r*20,yy=v+Math.sin(a)*r*12,ry=1+rng()*2;
      oval(g,xx,yy,ry*1.6,ry,['#605579','#74658e','#8572a0','#a88ab2','#4d486b'][k%5]);
     }
   }
   for(let j=0;j<13;j++){const u=(rng()-.5)*53,v=rng()*7;oval(g,u,v,3,1.3,j%2?'#736656':'#89769b');}
   g.restore();
 }
 if(!astralArt.arbre)for(const [x,y,z,flip] of [[70,326,.91,1],[212,333,.67,-1],[466,289,.64,1],[535,550,.81,-1],[802,128,.87,1],[866,537,.89,-1],[301,72,.72,1],[704,527,.74,1]])if(safe(x,y,32*z))groveTree(x,y,z,flip);
 // Relief peint à partir de sprites détourés, mis en cache avec le dallage.
 const decor=[
   ['falaise',82,74,93,145],['falaise',379,81,104,181],['falaise',649,80,95,167],['falaise',830,115,91,157],
   ['falaise',65,638,101,172],['falaise',285,640,102,187],['falaise',506,644,95,173],['falaise',735,640,100,172],['falaise',931,625,94,152],
   ['arc',128,217,72,76],['arc',511,128,64,69],['arc',878,479,85,82],['arc',435,601,63,70],
   ['ruine',170,361,67,89],['ruine',345,287,54,78],['ruine',588,565,67,84],['ruine',877,160,63,82],['ruine',780,525,55,78],
   ['arbre',82,329,106,108],['arbre',346,83,91,100],['arbre',556,108,76,80],['arbre',763,141,96,98],
   ['arbre',307,570,91,91],['arbre',819,611,105,110],['arbre',920,567,81,90],
   ['flore',87,266,23,48],['flore',123,410,27,51],['flore',370,270,24,51],['flore',530,242,22,45],['flore',741,356,23,49],['flore',720,498,25,48],
   ['flore',392,553,22,47],['flore',953,434,25,72],['flore',906,230,25,52]
 ];
 const screen=(x,y)=>portrait?[H-y,x]:[x,y];
 decor.sort((a,b)=>{if((a[0]==='falaise')!==(b[0]==='falaise'))return a[0]==='falaise'?-1:1;
 return screen(a[1],a[2])[1]-screen(b[1],b[2])[1];});
 const firstChapterArt=forestScene?{arc:'bois-arc',falaise:'bois-sapin',arbre:'bois-arbre',ruine:'bois-arc',flore:'bois-flore'}:{arc:'rive-ruine',falaise:'rive-falaise',arbre:'rive-arbre',ruine:'rive-ruine',flore:'rive-flore'};
 for(const [name,x,y,h,w] of decor){
  const asset=frostScene?({falaise:'rive-falaise',arc:'givre-arc',ruine:'givre-arc',arbre:'rive-arbre',flore:'rive-flore'}[name]||name):clockScene?({falaise:'faille-arc',arc:'faille-arc',ruine:'meridien-ruine'}[name]||name):meridianScene?({falaise:'meridien-falaise',arc:'meridien-ruine',ruine:'meridien-ruine'}[name]||name):astralScene?name:firstChapterArt[name];
  const limit=name==='falaise'&&forestScene?60:name==='falaise'&&shoreScene?15:0;
  if((name!=='falaise'||!astralScene)&&!safe(x,y,Math.min(w,h)*.18+limit*.1))continue;
  const [u,v]=screen(x,y);
  // Évite qu’une silhouette haute empiète visuellement sur une voie après rotation.
  if(name!=='falaise'&&[.25,.55,.88].some(k=>{
    const yy=v-h*k,xx=u;
    return portrait?distance(yy,H-xx)<30:distance(xx,yy)<30;
  }))continue;
  let px=x,py=y,bh=h,bw=w;
  if(name==='falaise'&&portrait){
     // Les corniches latérales sont tirées vers l’extérieur du terrain portrait.
     py=y<320?Math.min(y,57):Math.max(y,602);px=Math.min(945,Math.max(28,x));bh=h*.83;bw=w*.73;
  }
  g.save();g.translate(px,py);if(portrait)g.rotate(-Math.PI/2);
  if(name!=='falaise'){
   g.save();g.translate(bw*.18,bh*.087);g.rotate(.26);
   oval(g,0,0,bw*.39,bw*.13,'#08081883');oval(g,1,1,bw*.30,bw*.097,'#14102595');
   g.restore();
  }else halo(g,12,6,bw*.66,'#060a17ae');
  astralSprite(g,asset,0,0,bh,bw,name==='falaise'?0:bw*.34,1,(Math.round(x/10)%3)===0);
  g.restore();
 }
 // Assises des portails ; les anneaux animés sont dessinés à part.
 for(const line of branch?[path,branch]:[path]){
   const [[a,b],[u,v]]=line,off=portrait?45:28,len=d(a,b,u,v),x=a+(u-a)*off/len,y=b+(v-b)*off/len;
   g.save();g.translate(x,y);if(portrait)g.rotate(-Math.PI/2);
   oval(g,0,9,34,23,'#222741');oval(g,0,6,30,18,'#747681');
   g.strokeStyle=relief.light;g.lineWidth=1.5;g.beginPath();g.ellipse(0,2,27,16,0,0,7);g.stroke();
   g.restore();
 }
}
function drawAstralPortal(x,y,n){
 c.save();c.translate(x,y);if(portrait)c.rotate(-Math.PI/2);
 const t=reduceMotion?0:n;
 if(astralSprite(c,region()===0?'bois-portail':region()===1?'rive-portail':region()===3?'meridien-portail':region()===4?'rive-portail':'portail',0,18,56,52,21)){
   c.save();c.globalCompositeOperation='screen';
   c.strokeStyle=regionFX[region()].light+'bc';c.lineWidth=1.5;c.beginPath();c.ellipse(0,-8,11,15,0,t*2,t*2+2.55);c.stroke();
   if(!reduceMotion)for(let k=0;k<3;k++){const a=t*1.35+k*2.09;oval(c,Math.cos(a)*12,-8+Math.sin(a)*16,1.35,1,'#c7fdff');}
   c.restore();c.restore();return;
 }
 c.fillStyle='#192940';c.beginPath();c.ellipse(0,-11,22,32,0,0,7);c.fill();
 c.strokeStyle='#969aae';c.lineWidth=8;c.stroke();
 c.lineWidth=1.7;c.strokeStyle='#d9bf92';c.beginPath();c.ellipse(0,-11,23,33,0,0,7);c.stroke();
 c.strokeStyle='#77dcecc7';c.lineWidth=2.6;c.beginPath();c.ellipse(0,-11,16,25,0,0,7);c.stroke();
 c.strokeStyle='#b8f5f8';c.lineWidth=1.4;c.beginPath();c.ellipse(0,-11,13,22,0,t*1.8,t*1.8+1.6);c.stroke();
 c.strokeStyle='#8c90e6';c.beginPath();c.ellipse(0,-11,20,13,.4,-t,t*-1+2.55);c.stroke();
 if(!reduceMotion)for(let i=0;i<4;i++){const a=i*1.57+t*.78;oval(c,Math.cos(a)*15,-11+Math.sin(a)*24,1.45,1.3,'#defafa');}
 c.restore();
}
function forest(){
 terrainStamp++;
 seed=1912;
 if(chapter>=2||chapter===0&&astralArt['bois-arc']||chapter===1&&astralArt['rive-ruine']){illustratedTerrain();return;}
 if(chapter===1){shoreline();return;}
 const base=g.createLinearGradient(0,0,900,640);['#142f35','#1a3938','#101e2b'].forEach((v,i)=>base.addColorStop(i*.5,v));g.fillStyle=base;g.fillRect(0,0,W,H);
 for(let i=0;i<35;i++)halo(g,rng()*W,rng()*H,70+rng()*160,i%2?'#689b6034':'#3e6e9a43');
 // Mousse, aiguilles et pierres : texture fixe, sans coût par image.
 for(let i=0;i<12600;i++){const x=rng()*W,y=rng()*H,s=rng();oval(g,x,y,.3+s*3,.32+s*1.1,['#96b6883a','#0d20287a','#4267597a','#b0c1a027'][i%4])}
 g.lineJoin='round';g.lineCap='round';
 for(const [w,k] of [[81,'#142228a0'],[69,'#344e47'],[56,'#607666'],[48,'#465b50'],[35,'#6e786148']]){trace(g);g.lineWidth=w;g.strokeStyle=k;g.stroke()}
 for(let i=0;i<4600;i++){const x=rng()*W,y=rng()*H,dd=near(x,y);if(dd<29)oval(g,x,y,.5+rng()*3,.45+rng()*.9,i%2?'#c5b88a30':'#202f2b77')}
 trace(g);g.strokeStyle='#c9ac67a3';g.lineWidth=2;g.setLineDash([2,10]);g.stroke();g.setLineDash([]);
 for(let i=0;i<470;i++){
   const x=rng()*W,y=rng()*H;if(near(x,y)<43||pads.some(([a,b])=>d(a,b,x,y)<51)||d(884,194,x,y)<66)continue;
   if(i%5===0){const s=3+rng()*9;oval(g,x+3,y+3,s*1.2,s*.47,'#10222b');oval(g,x,y,s,s*.57,i%2?'#668175':'#5b746b');oval(g,x-2,y-2,s*.57,s*.22,'#adc0aa52');}
   else{const len=1+rng()*6;g.strokeStyle=i%4?'#84b58180':'#c3d89e95';for(let j=-1;j<2;j++){g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+j*2,y-len*.6,x+j*4,y-len);g.lineWidth=.9;g.stroke()}if(i%7===0){oval(g,x-4,y-len,1.3,1.3,'#b4d7a8');oval(g,x+4,y-len,1.1,1.1,'#a5cbb2')}}
 }
 // Petite mare dans le creux du sentier : reflets dessinés en couches.
 const pool=[[386,156],[414,133],[468,145],[506,135],[548,153],[566,186],[539,220],[499,224],[463,242],[421,225],[393,211]];
 function bank(dx=0,dy=0){g.beginPath();pool.forEach(([x,y],i)=>{const [u,v]=pool[(i+1)%pool.length];if(!i)g.moveTo(x+dx,y+dy);g.quadraticCurveTo(x+dx,y+dy,(x+u)/2+dx,(y+v)/2+dy)});g.closePath()}
 bank(0,5);g.lineWidth=17;g.strokeStyle='#152e31';g.stroke();g.lineWidth=9;g.strokeStyle='#668574';g.stroke();
 bank();g.lineWidth=3;g.strokeStyle='#a8b48a';g.stroke();
 const water=g.createLinearGradient(380,140,569,228);water.addColorStop(0,'#2c6570');water.addColorStop(.6,'#204854');water.addColorStop(1,'#153146');g.fillStyle=water;g.fill();
 g.save();g.clip();halo(g,460,164,63,'#8abfba79');halo(g,494,209,71,'#657cbd57');
 for(let i=0;i<60;i++){let x=380+rng()*188,y=139+rng()*99;g.strokeStyle=i%4?'#96d0c347':'#d7e4c487';g.lineWidth=i%4?1:1.6;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+9,y-.75,x+5+rng()*22,y+.4);g.stroke()}
 for(const [x,y,r] of [[420,197,7],[432,203,5],[443,211,4],[525,172,6],[541,188,5]]){oval(g,x,y,r,r*.44,'#497d62');oval(g,x-1,y-1,r*.6,r*.2,'#90ab72');if(r>5){oval(g,x+1,y-2,2,2,'#eed0a6');}}
 g.restore();
 const trees=[];
 for(let i=0;i<255;i++){const x=rng()*W,y=rng()*H;if(d(x,y,476,184)>102&&near(x,y)>55&&pads.every(([a,b])=>d(a,b,x,y)>57)&&d(884,194,x,y)>92)trees.push([x,y,13+rng()*27]);}
 trees.sort((a,b)=>a[1]-b[1]);
 for(const [x,y,r] of trees){
   g.save();
   if(portrait){g.translate(x,y);g.rotate(-Math.PI/2);g.translate(-x,-y);}
   if(sprite){
      oval(g,x+8,y+5,r*.95,r*.35,'#08182090');
      const scale=r*(1.9+(r%3)*.10), h=scale*sprite.height/sprite.width;
      const flip=(Math.floor(x+y)%2)?1:-1;g.translate(x,y);g.scale(flip,1);
      const old=g.filter;g.filter='brightness('+(.66+(r%13)*.019)+') saturate('+(0.80+(r%5)*.069)+')';
      g.drawImage(sprite,-scale/2,-h*.91,scale,h);g.filter=old;g.restore();continue;
   }
   oval(g,x+8,y+5,r*.95,r*.35,'#07182083');
   g.strokeStyle='#342e26';g.lineWidth=5;g.beginPath();g.moveTo(x,y+5);g.lineTo(x,y-r*.9);g.stroke();
   for(let j=0;j<4;j++){const h=r*(1-j*.16),y0=y-r*.36-j*r*.39;g.beginPath();g.moveTo(x-1,y0-h*1.04);g.quadraticCurveTo(x+h*.24,y0-h*.2,x+h*.72,y0+h*.21);g.quadraticCurveTo(x+h*.33,y0+h*.28,x,y0+h*.11);g.quadraticCurveTo(x-h*.28,y0+h*.36,x-h*.62,y0+h*.23);g.quadraticCurveTo(x-h*.18,y0-h*.15,x-1,y0-h*1.04);g.closePath();const k=g.createLinearGradient(x-h*.6,y0,x+h*.72,y0);k.addColorStop(0,'#416c5b');k.addColorStop(.45,'#264e49');k.addColorStop(1,'#122c36');g.fillStyle=k;g.fill();g.strokeStyle='#121f2b65';g.lineWidth=.85;g.stroke();}
   g.restore();
 }
 // Fins rayons et vignette picturale.
 const beam=g.createLinearGradient(0,0,550,270);beam.addColorStop(0,'#9ccab63f');beam.addColorStop(1,'#66938b00');g.fillStyle=beam;g.beginPath();g.moveTo(170,0);g.lineTo(226,0);g.lineTo(602,430);g.lineTo(496,372);g.fill();
 const v=g.createRadialGradient(W/2,H*.49,235,W/2,H*.49,565);v.addColorStop(0,'#0a142100');v.addColorStop(1,'#070d1cc9');g.fillStyle=v;g.fillRect(0,0,W,H);
}
forest();
const fog=document.createElement('canvas');fog.width=480;fog.height=320;const f=fog.getContext('2d');
// Recalcul uniquement à la pose, à l'amélioration, à la vente ou à la rotation.
const litLand=document.createElement('canvas');litLand.width=W;litLand.height=H;
const lit=litLand.getContext('2d');
let litKey='';
function refreshLighting(){
 const key=terrainStamp+'|'+pads.map((_,i)=>towers[i]?towers[i].key+towers[i].lv:'-').join('|');
 if(key===litKey)return;
 litKey=key;
 f.globalCompositeOperation='source-over';f.clearRect(0,0,480,320);
 f.fillStyle=['#071b2580','#06172776','#160f284e','#21132369','#091a2a5a','#16102b62'][region()];
 f.fillRect(0,0,480,320);f.globalCompositeOperation='destination-out';
 halo(f,(core[0]+1)/2,(core[1]-10)/2,83,'#ffffffff');
 const lamps=[];
 pads.forEach(([x,y],i)=>{
   const p=towers[i];if(!p)return;
   const a=p.key==='lanterne', moon=p.key==='obelisque', r=(moon?231:a?188:173)+p.lv*18;
   // Une source un peu au-dessus du socle, y compris dans le plan portrait.
   const u=portrait?x-17:x,v=portrait?y:y-17;
   lamps.push([u,v,r,a,moon]);
   const cut=f.createRadialGradient(u/2,v/2,0,u/2,v/2,r/2);
   cut.addColorStop(0,'#ffffff');cut.addColorStop(.30,'#ffffffdf');
   cut.addColorStop(.66,'#ffffff75');cut.addColorStop(1,'#ffffff00');
   f.fillStyle=cut;f.fillRect((u-r)/2,(v-r)/2,r,r);
 });
 lit.globalCompositeOperation='source-over';lit.drawImage(land,0,0);lit.drawImage(fog,0,0,W,H);
 // Éclairage du décor sous les objets, pas un cercle plat par-dessus les sprites.
 lit.globalCompositeOperation='screen';
 for(const [x,y,r,a,moon] of lamps){
   const wash=lit.createRadialGradient(x,y,0,x,y,r);
   wash.addColorStop(0,moon?'#9695ee76':a?'#d18a3970':'#3aaea85e');
   wash.addColorStop(.32,moon?'#777aca53':a?'#c378334f':'#2e968e45');
   wash.addColorStop(.66,moon?'#7484bc28':a?'#a56d2922':'#277f8223');
   wash.addColorStop(1,moon?'#7484bc00':a?'#a56d2900':'#277f8200');
   lit.fillStyle=wash;lit.fillRect(x-r,y-r,2*r,2*r);
 }
 lit.globalCompositeOperation='source-over';
}
const sparks=Array.from({length:47},()=>[rng()*W,rng()*H,rng()*7,rng()]);
const astralSparks=sparks.slice(0,12);
const towerTint={
 lanterne:['#693d27','#d0a166','#ffba62','#fff2c4'],
 prisme:['#25616a','#82bdba','#71e2ce','#eafff6'],
 obelisque:['#454876','#a4a8d1','#b0a7ff','#f0e9ff'],
 miroir:['#34525f','#96bcca','#9fe8ff','#ecffff']
};
function plateShape(points,fill,line){
 c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
 c.fillStyle=fill;c.fill();
 if(line){c.lineWidth=1.5;c.strokeStyle=line;c.stroke();}
}
function upgradesBack(x,y,p,n){
 if(!p.lv)return;
 const [shade,metal,glow,pale]=towerTint[p.key], royal=p.lv===2;
 c.save();c.translate(x,y);
 if(royal){oval(c,0,1,29,13,shade);oval(c,0,-3,26,11,metal);oval(c,0,-5,22,10,shade);}
 const spire=p.key==='obelisque', dish=p.key==='miroir';
 for(const side of [-1,1]){
   c.save();c.scale(side,1);
   const tip=royal?(spire?-50:dish?-40:-44):(spire?-33:dish?-29:-24);
   plateShape([[7,-4],[23,-6],[royal?28:23,tip+7],[royal?23:19,tip],[15,tip+11],[13,-11]],shade,metal);
   const gemY=tip+6;
   halo(c,21,gemY,royal?24:16,glow+'85');
   gem(c,21,gemY,royal?8:5,pale,glow);
   c.restore();
 }
 if(royal){
   c.strokeStyle=glow+'a4';c.lineWidth=1.2;c.beginPath();c.ellipse(0,-26,31,9,-.15,0,Math.PI*2);c.stroke();
   if(!reduceMotion){const q=n*1.7;oval(c,Math.cos(q)*30,-25+Math.sin(q)*9,1.8,1.8,pale);}
 }
 c.restore();
}
function upgradesCrown(x,y,p){
 if(p.lv!==2)return;
 const [shade,metal,glow,pale]=towerTint[p.key], top=p.key==='obelisque'?57:p.key==='miroir'?46:p.key==='lanterne'?57:49;
 c.save();c.translate(x,y-top);
 plateShape([[-13,11],[-10,1],[-5,7],[0,-3],[5,7],[10,1],[13,11]],shade,metal);
 halo(c,0,1,27,glow+'85');gem(c,0,2,7,pale,glow);c.restore();
}
function paintPad(x,y,p,sel,n) {
 oval(c,x+3,y+7,27,17,'#081016a6');oval(c,x,y,26,17,sel?'#af8f5e':'#64776b');oval(c,x,y-2,23,14,'#253b40');oval(c,x,y-2,18,11,'#172a30');c.strokeStyle=sel?'#ffdc8d':'#7ba395';c.lineWidth=1.6;c.beginPath();c.ellipse(x,y-2,20,12,0,0,7);c.stroke();
 if(!p){c.strokeStyle='#c4dcc0';c.beginPath();c.moveTo(x-6,y-2);c.lineTo(x+6,y-2);c.moveTo(x,y-8);c.lineTo(x,y+4);c.stroke();return}
 if(astralFacility(x,y,p,n)){
  if(p.frost>0){c.strokeStyle='#94ccffda';c.lineWidth=2;c.beginPath();c.ellipse(x,y-20,24,18,0,0,7);c.stroke();}
  return;
 }
 upgradesBack(x,y,p,n);
 if(p.key==='miroir'){
   halo(c,x,y-19,68,'#b3eaf290');oval(c,x,y,17,8,'#718f9e');
   c.strokeStyle='#bed2df';c.lineWidth=3;c.beginPath();c.moveTo(x-11,y-4);c.quadraticCurveTo(x-19,y-22,x-7,y-31);c.moveTo(x+11,y-4);c.quadraticCurveTo(x+19,y-22,x+7,y-31);c.stroke();
   gem(c,x,y-20,13+p.lv*2,'#e5ffff','#8ed8eb');upgradesCrown(x,y,p);
   for(let i=0;i<=p.lv;i++)oval(c,x+(i-p.lv/2)*6,y+3,1.5,1.2,'#effcff');
   return;
 }
 if(p.key==='obelisque'){
   const h=35+p.lv*4;
   oval(c,x,y,20,10,'#161c30');halo(c,x,y-h+5,66,'#aaadff87');
   c.beginPath();c.moveTo(x-16,y-3);c.lineTo(x-7,y-h+8);c.lineTo(x+2,y-h-5);
   c.lineTo(x+11,y-h+9);c.lineTo(x+16,y-3);c.closePath();c.fillStyle='#4a536b';c.fill();
   c.strokeStyle='#b8c2f59b';c.lineWidth=1.5;c.stroke();
   c.beginPath();c.moveTo(x+2,y-h-5);c.lineTo(x+5,y-3);c.lineTo(x-16,y-3);c.closePath();c.fillStyle='#7f88a8';c.fill();
   gem(c,x+1,y-h+7,7+p.lv*2,'#f1ecff','#a2a3ff');upgradesCrown(x,y,p);
   for(let i=0;i<=p.lv;i++)oval(c,x+(i-p.lv/2)*6,y+3,1.5,1.2,'#e1ddff');
   return;
 }
 const a=p.key==='lanterne', height=23+p.lv*2;
 halo(c,x,y-height,66,a?'#ffc169b0':'#64f8db9c');
 oval(c,x,y-4,19,8,a?'#a27a4d':'#4d7380');
 oval(c,x,y-7,17,7,a?'#493324':'#29444f');
 // Deux silhouettes distinctes : cage en bronze, prisme entre deux bras.
 const metal=c.createLinearGradient(x-16,y-10,x+16,y-10);
 [a?'#392a25':'#24354a',a?'#dabb86':'#a2d0ba',a?'#755437':'#496c7f'].forEach((col,i)=>metal.addColorStop(i*.5,col));
 c.fillStyle=metal;c.beginPath();c.moveTo(x-15,y-4);c.lineTo(x-11,y-13);c.lineTo(x-7,y-14);c.lineTo(x+7,y-14);c.lineTo(x+11,y-13);c.lineTo(x+15,y-4);c.closePath();c.fill();
 gem(c,x,y-height,11+p.lv*2+(reduceMotion?0:Math.sin(n*2)*.7),a?'#fff5bf':'#e3ffec',a?'#edb75d':'#58dec6');
 c.lineWidth=2.7;c.strokeStyle=metal;c.beginPath();
 if(a){c.moveTo(x-10,y-11);c.lineTo(x-11,y-height+2);c.lineTo(x-8,y-height-9);c.lineTo(x,y-height-14);c.lineTo(x+8,y-height-9);c.lineTo(x+11,y-height+2);c.lineTo(x+10,y-11);c.moveTo(x-9,y-height-8);c.lineTo(x+9,y-height-8);c.moveTo(x-10,y-15);c.lineTo(x+10,y-15);}
 else {c.moveTo(x-8,y-9);c.bezierCurveTo(x-16,y-17,x-15,y-height-6,x-13,y-height-10);c.moveTo(x+8,y-9);c.bezierCurveTo(x+16,y-17,x+15,y-height-6,x+13,y-height-10);}
 c.stroke();oval(c,x,y-height+(a?-14:0),2,2,a?'#ffd998':'#f0ffee');upgradesCrown(x,y,p);
 
 for(let i=0;i<=p.lv;i++)oval(c,x+(i-p.lv/2)*6,y+3,1.5,1.2,'#fbedd0');
}
function basalt(g,e,x,y,n){
 const open=e.slow>0, step=reduceMotion?0:Math.sin(e.s*.09)*2.1;
 oval(g,x,y+10,23,8,'#080d15cb');
 g.save();g.translate(x,y);
 const light=open?'#92ffe0':'#ffb16b';
 halo(g,0,-6,32,open?'#49dcca42':'#b9622d39');
 const plate=g.createLinearGradient(-18,-29,19,19);
 plate.addColorStop(0,'#817876');plate.addColorStop(.4,'#544b51');plate.addColorStop(1,'#231d29');
 function rock(points,fill=plate){
   g.beginPath();points.forEach(([u,v],i)=>i?g.lineTo(u,v):g.moveTo(u,v));
   g.closePath();g.fillStyle=fill;g.fill();g.strokeStyle='#241d24';g.lineWidth=1.1;g.stroke();
 }
 rock([[-16,3],[-4,3],[-4,12+step],[-9,16+step],[-18,14+step]]);
 rock([[4,3],[16,2],[18,14-step],[9,16-step],[4,12-step]]);
 rock([[-14,-18],[8,-21],[18,-13],[17,0],[10,10],[-11,10],[-19,0]]);
 rock([[-24,-10],[-20,-20],[-13,-18],[-10,-9],[-14,4],[-23,3]]);
 rock([[14,-16],[23,-16],[26,-4],[21,5],[14,2],[11,-8]]);
 rock([[-10,-20],[-7,-28],[7,-29],[12,-22],[9,-14],[-7,-13]]);
 g.beginPath();g.moveTo(-17,-10);g.lineTo(-11,-15);g.lineTo(-7,-12);
 g.moveTo(13,-9);g.lineTo(19,-13);g.lineTo(21,-10);
 g.strokeStyle='#c1a39780';g.lineWidth=1.2;g.stroke();
 g.beginPath();g.moveTo(-6,-21);g.lineTo(6,-21);g.moveTo(-9,-5);g.lineTo(-3,-8);g.lineTo(2,-2);g.lineTo(9,-5);
 g.strokeStyle=light;g.lineWidth=1.5;g.stroke();
 gem(g,0,1,open?5:3.2,open?'#e4ffeb':'#ffe6b1',light);
 g.restore();
}
function shadow(g,e,u,v,n){
 const fast=e.k===1, reduced=typeof reduceMotion!=='undefined'&&reduceMotion;
 const p0=position(Math.max(0,e.s-5),e.lane),p1=position(Math.min(routeEnd(e.lane),e.s+5),e.lane);
 const heading=Math.atan2(p1[1]-p0[1],p1[0]-p0[0])+(portrait?Math.PI/2:0);
 const phase=n*(fast?12:5)+e.s*.014,t=reduced?0:Math.sin(phase),fade=reduced?.52:.55+t*.16;
 function ink(stops,y1=-18,y2=11){const z=g.createLinearGradient(0,y1,0,y2);stops.forEach(([p,c])=>z.addColorStop(p,c));return z}
 oval(g,u,v+7,fast?12:16,6,'#090d18bd');
 g.save();g.translate(u,v+(fast?-5:0)+t*(fast?1.8:1));g.lineJoin='round';g.lineCap='round';
 if(!fast){
  halo(g,0,-6,25,'#9b69b838');
  const squash=1+t*.055;g.scale(1/squash,squash);
  // Poches de suie et silhouette effilochée, rehaussée seulement côté lune.
  oval(g,-10,5,11,5,'#20192d78');oval(g,11,4,10,5,'#281d3980');
  g.beginPath();g.moveTo(-17,5);g.quadraticCurveTo(-20,1,-15,-5);
  g.quadraticCurveTo(-18,-10,-14,-13);g.quadraticCurveTo(-12,-16,-9,-11);
  g.bezierCurveTo(-6,-18,-1,-20,3,-14);g.quadraticCurveTo(8,-18,12,-10);
  g.quadraticCurveTo(17,-13,15,-5);g.bezierCurveTo(24,0,18,8,11,9);
  g.quadraticCurveTo(5,11,2,8);g.quadraticCurveTo(-4,12,-8,8);
  g.quadraticCurveTo(-14,10,-17,5);g.closePath();
  g.fillStyle=ink([[0,'#786686'],[.44,'#4e3a65'],[.70,'#322340'],[1,'#1b1529']]);g.fill();
  g.beginPath();g.moveTo(-15,-5);g.quadraticCurveTo(-16,-13,-13,-13);
  g.quadraticCurveTo(-10,-13,-9,-11);g.bezierCurveTo(-5,-19,0,-19,3,-14);
  g.quadraticCurveTo(9,-17,13,-8);g.strokeStyle='#c2a8d1a0';g.lineWidth=1.35;g.stroke();
  g.beginPath();g.moveTo(-14,1);g.bezierCurveTo(-7,-8,4,-12,12,-6);
  g.bezierCurveTo(3,-9,-6,-2,-11,5);g.closePath();g.fillStyle='#b297c62d';g.fill();
  halo(g,0,-3,14,'#e1a85d38');
  g.beginPath();g.moveTo(-10,-5);g.quadraticCurveTo(-6,-1,-2,-3);
  g.moveTo(3,-3);g.quadraticCurveTo(6,-1,10,-5);g.strokeStyle='#ffe0a6';g.lineWidth=2;g.stroke();
  if(!reduced){for(let j=0;j<4;j++){g.globalAlpha=fade*(1-j*.12);oval(g,-12+j*8+t*4,-16-j%2*5,1.3,1.1,'#b495c8');}g.globalAlpha=1;}
 }else{
  halo(g,0,-5,32,'#ec93736a');
  g.rotate(heading);
  g.beginPath();g.moveTo(15,-1);g.quadraticCurveTo(9,-11,0,-8);
  g.quadraticCurveTo(-9,-12,-23,-10-t*4);g.quadraticCurveTo(-20,-2,-11,-1);
  g.quadraticCurveTo(-18,1,-29,6+t*3);g.quadraticCurveTo(-15,9,-7,4);
  g.quadraticCurveTo(1,11,8,7);g.closePath();
  const grad=g.createLinearGradient(-24,0,15,0);grad.addColorStop(0,'#6e3763af');grad.addColorStop(.55,'#ac5472');grad.addColorStop(1,'#ffc386');
  g.fillStyle=grad;g.fill();g.strokeStyle='#ffc294';g.lineWidth=1.55;g.stroke();
  g.beginPath();g.moveTo(9,0);g.quadraticCurveTo(3,-7,-5,-3);g.lineTo(-9,2);g.quadraticCurveTo(3,8,9,0);g.fillStyle='#472843';g.fill();
  oval(g,4,-1,2.4,1.8,'#fff1c8');
  if(!reduced){g.globalAlpha=fade;for(let j=0;j<3;j++)oval(g,-26-j*6+t*2,j*2-2,1.6-j*.35,1,'#ffb684');g.globalAlpha=1;}
 }
 g.restore();
}
function celestial(g,e,u,v,n){
 g.save();g.translate(u,v);
 if(e.k===3){
   g.globalAlpha=e.seen?1:.40;
   const bob=reduceMotion?0:Math.sin(n*3+e.s*.018)*2;
   g.translate(0,bob);halo(g,0,-7,31,e.seen?'#ac96ff70':'#7875ba3b');
   const veil=g.createLinearGradient(0,-27,0,14);veil.addColorStop(0,e.seen?'#e4d7ff':'#8c83a5');veil.addColorStop(.46,'#9b8cbf');veil.addColorStop(1,'#614f8914');
   g.beginPath();g.moveTo(-17,11);g.bezierCurveTo(-11,1,-17,-20,-2,-25);g.bezierCurveTo(13,-28,12,-7,17,8);g.quadraticCurveTo(4,4,1,13);g.quadraticCurveTo(-6,4,-17,11);g.fillStyle=veil;g.fill();
   oval(g,-4,-11,2,1.5,'#fff0bb');oval(g,4,-11,2,1.5,'#fff0bb');
 }else{
   const pulse=reduceMotion?0:Math.sin(n*3)*2;
   halo(g,0,-7,61,'#b975735f');oval(g,0,4,30,11,'#090d1aad');
   oval(g,0,-10,28+pulse,29+pulse,'#cc9594');oval(g,0,-11,24,25,'#4a3651');oval(g,6,-14,21,24,'#17192e');
   g.beginPath();g.ellipse(0,-10,35,13,-.32,0,Math.PI*2);g.strokeStyle='#f3bf83b5';g.lineWidth=1.8;g.stroke();
   gem(g,-9,-8,6,'#ffeab4','#ce788a');
 }
 g.restore();
}
function prismRange(stats,l){return Math.max(0,stats.range[l]+(stats===defs.prisme?(runKit.prisme.reach||0):0))*T}
function coveredPath(x,y,r){
 c.save();c.lineWidth=5;c.lineCap='round';c.strokeStyle='#ffedb9';c.globalAlpha=.88;
 c.beginPath();
 for(const line of branch?[path,branch.slice(0,-1)]:[path])for(let i=1;i<line.length;i++){
   const [ax,ay]=line[i-1],[bx,by]=line[i];
   const dx=bx-ax,dy=by-ay,ox=ax-x,oy=ay-y;
   const aa=dx*dx+dy*dy,bb=2*(dx*ox+dy*oy),cc=ox*ox+oy*oy-r*r;
   const disc=bb*bb-4*aa*cc;if(disc<=0)continue;
   const root=Math.sqrt(disc),a=Math.max(0,(-bb-root)/(2*aa)),b=Math.min(1,(-bb+root)/(2*aa));
   if(a>=b)continue;
   c.moveTo(ax+a*dx,ay+a*dy);c.lineTo(ax+b*dx,ay+b*dy);
 }
 c.stroke();c.restore();
}
function sceneMotion(n){
 if(reduceMotion)return;
 const f=regionFX[region()];c.save();c.lineWidth=1.1;c.lineCap='round';
 for(let i=0;i<18;i++){
  const side=i%2,x=((i*141+n*(f.shape==='snow'?15:6))%(W+16))-8;
  const y=(side?575:64)+Math.sin(n*.65+i*2.7)*(f.shape==='foam'?15:29);
  c.globalAlpha=.18+.25*(.5+.5*Math.sin(n+i*1.4));c.strokeStyle=f.light;c.fillStyle=f.light;
  if(f.shape==='leaf')oval(c,x,y,1.7+(i%3)*.65,.83,f.light);
  else if(f.shape==='snow')oval(c,x,y,.85+i%3,.85+i%3,f.light);
  else{c.beginPath();c.moveTo(x-3,y);
    if(f.shape==='foam')c.quadraticCurveTo(x,y-1,x+8,y);
    else if(f.shape==='rift')c.lineTo(x+2,y-5);
    else if(f.shape==='ash')c.lineTo(x+1.5,y-3.5);
    else {c.lineTo(x+3,y);c.moveTo(x,y-3);c.lineTo(x,y+3);}
    c.stroke();
  }
 }
 c.restore();
}
function draw(n){
 c.save();if(portrait)c.transform(0,1,-1,0,H,0);
 refreshLighting();c.drawImage(litLand,0,0);sceneMotion(n);
 // Des reflets suivent l'eau sans détourner le regard du sentier.
 if(!isRempart(chapter)&&chapter===0)for(let i=0;i<15;i++){const u=433+(i*19)%106,v=157+(i*13)%56,t=.5+.5*Math.sin(n*.8+i*1.6);c.strokeStyle='rgba(166,230,217,'+(t*.37)+')';c.lineWidth=.85;c.beginPath();c.moveTo(u-4,v);c.quadraticCurveTo(u+5,v-1,u+13+t*3,v);c.stroke()}
 // Nappes légères dans les lisières, jamais opaques.
 if(!astralArt.portail&&chapter!==2)for(let i=0;i<5;i++){const x=((n*(5+i)+i*227)%(W+150))-75,y=i%2?583:77;halo(c,x,y,95+i*15,'#88bdc527')}
 
 const dust=astralArt.portail?astralSparks:sparks;
 if(!reduceMotion){
   const mood=regionFX[region()].light, gap=enemies.length>=17?3:2;
   c.save();
   for(let j=0;j<dust.length;j+=gap){
     const [x,y,phase,s]=dust[j],a=Math.max(0,Math.sin(n*(.7+s)+phase));
     if(a<.14)continue;
     const u=x+Math.sin(n*.46+phase)*18,v=y+Math.cos(n*.74+phase)*10;
     c.globalAlpha=a*.78;
     if(j%6===0&&enemies.length<17)halo(c,u,v,9+a*7,mood+'60');
     oval(c,u,v,.7+s*.90,.75+s*.82,mood);
   }
   c.restore();
 }

 if(selected!==null){const p=towers[selected]|| (choice?{key:choice,lv:0}:null);if(p){const [x,y]=pads[selected],r=p.key==='miroir'?mirrorStats(p.lv).range:towerStats(p.key,p.lv,selected).range;c.fillStyle=p.key==='lanterne'?'#ffc16b11':'#68f3d71b';c.strokeStyle=p.key==='lanterne'?'#ffd79078':'#84f6da9a';c.lineWidth=1.4;c.setLineDash([5,6]);c.beginPath();c.arc(x,y,r,0,7);c.fill();c.stroke();c.setLineDash([]);if(chapter>0)coveredPath(x,y,r)}}
 if(!active&&wave===0&&!ended){c.save();c.globalAlpha=.65+.22*Math.sin(n*3);c.lineDashOffset=-n*25;c.setLineDash([6,14]);trace(c);c.lineWidth=2.2;c.strokeStyle='#f6d692';c.stroke();c.restore();}
 if(chapter>=2){
   c.save();c.lineWidth=1.5;
   pads.forEach(([x,y],i)=>{const p=towers[i];if(p?.key!=='miroir')return;
     const r=mirrorStats(p.lv).range;
     if(i===selected){c.strokeStyle='#a1dcf0a3';c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();}
     else{c.strokeStyle='#a1dcf052';c.setLineDash([2,10]);c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();c.setLineDash([]);}
   });c.restore();
 }

 if(chapter>=2||astralArt[region()===0?'bois-portail':'rive-portail'])for(const line of branch?[path,branch]:[path]){
   const [[a,b],[u,v]]=line, entrance=portrait?45:28, len=d(a,b,u,v);
   drawAstralPortal(a+(u-a)*entrance/len,b+(v-b)*entrance/len,n);
 }
 pads.forEach(([x,y],i)=>{c.save();if(portrait){c.translate(x,y);c.rotate(-Math.PI/2);c.translate(-x,-y)}
 if(blockedPad(i)){
   oval(c,x,y,27,16,'#4e7896');oval(c,x,y-2,23,11,'#232e50');
   c.strokeStyle='#c8eaff';c.lineWidth=1.5;c.beginPath();c.moveTo(x-7,y+3);c.lineTo(x+7,y-7);c.moveTo(x-7,y-7);c.lineTo(x+7,y+3);c.stroke();
 }else paintPad(x,y,towers[i],i===selected,n);c.restore()});
 const [x,y]=core;c.save();if(portrait){c.translate(x,y);c.rotate(-Math.PI/2);c.translate(-x,-y)}if(!(astralCore(x,y,n))){oval(c,x,y+12,42,23,'#0a1e2d');halo(c,x,y-11,105,'#52d4c695');oval(c,x,y+10,31,17,'#598176');oval(c,x,y+6,25,14,'#283e48');
 c.strokeStyle='#a1ead2';c.lineWidth=2;c.beginPath();c.ellipse(x,y+7,23,10,0,0,7);c.stroke();
 const fy=y-17+Math.sin(n*2.7)*3;gem(c,x,fy,23,'#d7ffec','#73ceb9');gem(c,x-21,fy+8,8,'#ceffed','#4ba3a0');gem(c,x+22,fy+9,8,'#ceffed','#4ba3a0');}
 c.restore();
 if(enemies.some(e=>e.k===4)){
   c.save();c.lineWidth=2;c.strokeStyle='#e6aefeba';
   for(const e of enemies)if(e.k===4){
     const guards=shieldGuards(e);if(!guards.length)continue;
     const [x,y]=position(e.s,e.lane);c.beginPath();
     for(const g of guards){const [u,v]=position(g.s,g.lane);c.moveTo(x,y);c.lineTo(u,v);}
     c.stroke();halo(c,x,y,54,'#a479ef43');
     c.beginPath();c.arc(x,y,36,0,Math.PI*2);c.strokeStyle='#dfbaf3b0';c.stroke();
   }c.restore();
 }

 for(const e of enemies){
  const [u,v]=position(e.s,e.lane), fast=e.k===1,t=e.hp/e.max;
  c.save();if(portrait){c.translate(u,v);c.rotate(-Math.PI/2);c.translate(-u,-v)}
  const paintedArt=astralEnemy(e,u,v,n);
  if(e.k===10||e.k===8){
   // La couleur et le motif rendent lisibles les phases même sans le son.
   const arc=e.k===10&&e.phaseArc;
   c.strokeStyle=e.k===8?'#96deffc2':arc?'#cb9bf5dd':'#f9d496dc';
   c.lineWidth=arc?2.8:1.75;c.setLineDash(e.k===8?[3,4]:arc?[5,4]:[]);
   c.beginPath();c.ellipse(u,v+5,28,12,0,0,Math.PI*2);c.stroke();c.setLineDash([]);
  }
  if(!paintedArt){if(e.k>=3)celestial(c,e,u,v,n);else if(e.k===2)basalt(c,e,u,v,n);else shadow(c,e,u,v,n);}
  if(e.guardOf){c.fillStyle='#ffddff';c.beginPath();c.arc(u,v-27,2.4,0,Math.PI*2);c.fill();}
  if(e.slow>0){c.strokeStyle='#8effdf';c.lineWidth=1.4;c.beginPath();c.ellipse(u,v+3,15,7,0,0,7);c.stroke()}
  if((t<1||e.k===2||e.k===4||e.k===6||e.k===8||e.k===10)&&(e.k!==3||e.seen)){
   const bossArt=e.k===4||e.k===6||e.k===8||e.k===10,big=e.k===2||bossArt, w=bossArt?62:big?34:22, lift=paintedArt?[42,38,61,57,110,45,115,49,116,54,118][e.k]:e.k===4?52:big?37:24;
   const frameY=portrait?u:v,y=v-(paintedArt?Math.min(lift,Math.max(3,frameY-8)):lift);
   c.fillStyle='#050b15';c.fillRect(u-w/2-1,y-1,w+2,5);
   c.fillStyle=e.k===6&&e.armorTime>0?'#ffd18c':e.k===4&&shieldGuards(e).length?'#d8a6ff':big?(e.slow>0?'#84efd0':'#e0ad72'):'#f5adb0';c.fillRect(u-w/2,y,w*t,3);
  }
  c.restore();
 }
 c.save();c.globalCompositeOperation='lighter';
 const crowded=enemies.length>=17||bolts.length>=32;let accents=0;

 for(const b of bolts){const t=1-b.life/b.max;c.globalAlpha=Math.min(1,b.life*9)*(crowded?.67:1);
 if(b.arc){
   const mx=(b.x+b.u)/2+4,my=(b.y+b.v)/2-7;c.beginPath();c.moveTo(b.x,b.y);c.lineTo(mx,my);c.lineTo(b.u,b.v);
   if(!crowded&&!reduceMotion){c.strokeStyle='#7cacff72';c.lineWidth=6;c.stroke();}
   c.strokeStyle='#d3ecff';c.lineWidth=2.15;c.stroke();
 }
 else if(b.beam){c.strokeStyle='#b2bbff';c.lineWidth=5;c.beginPath();c.moveTo(b.x,b.y);c.lineTo(b.u,b.v);c.stroke();c.strokeStyle='#fff4ff';c.lineWidth=1.6;c.stroke();if(!crowded&&!reduceMotion)halo(c,b.u,b.v,28,'#b2b5ff90');}
 else if(b.r){
   const wide=b.form==='wide',deep=b.form==='deep',rr=b.r*(.1+.9*t);
   c.strokeStyle=b.form==='sceau'?'#ff94a0':b.form==='fissure'?'#ffd094':b.form==='givre'?'#98d7ff':wide?'#8cc6ff':deep?'#f7a5ed':'#72ffdd';c.lineWidth=deep?5.3:wide?3.5:2.5;
   c.beginPath();c.arc(b.x,b.y,rr,0,7);c.stroke();
   if((wide||deep)&&!reduceMotion){
     c.globalAlpha*=deep?.66:.43;c.lineWidth=deep?2.4:1.6;c.beginPath();c.arc(b.x,b.y,rr*(deep?.73:.89),0,7);c.stroke();
     if(deep&&t<.65)halo(c,b.x,b.y,b.r*.48,'#d94ff05b');
   }
 }
 else {
  const x=b.x+(b.u-b.x)*t,y=b.y+(b.v-b.y)*t,tiny=b.cadence;
  if(!crowded||b.critical)halo(c,x,y,b.critical?37:tiny?9:18,b.critical?'#ff8b67a0':'#ffb65c88');
  c.strokeStyle=b.critical?'#ffd789':'#ffeead';c.lineWidth=b.critical?5.4:tiny?1.6:2;
  c.beginPath();c.moveTo(x,y);c.lineTo(x-(b.u-b.x)*(b.critical?.22:tiny?.085:.13),y-(b.v-b.y)*(b.critical?.22:tiny?.085:.13));c.stroke();
  if(b.critical)gem(c,x,y,8,'#fff5b7','#ff966f');else oval(c,x,y,tiny?2:3,tiny?2:3,'#fff0c1');
  if(b.critical&&!reduceMotion&&t>.49){
   const growth=(t-.49)/.51;
   c.strokeStyle='#ffae82';c.lineWidth=2.4;c.beginPath();c.arc(b.u,b.v,5+growth*30,0,Math.PI*2);c.stroke();
   halo(c,b.u,b.v,29,'#ffb95c70');
  }
  if(!reduceMotion&&!tiny&&t>.68&&accents++<(crowded?4:12)){
   const f=(t-.68)/.32,rr=3+f*(b.critical?24:11);
   c.strokeStyle=b.critical?'#ffe6b4':'#ffc971';c.lineWidth=b.critical?1.8:1.15;
   c.beginPath();
   for(let j=0;j<(b.critical?6:3);j++){const a=j*Math.PI*.666+(b.critical?j*.4:0);c.moveTo(b.u+rr*.63*Math.cos(a),b.v+rr*.63*Math.sin(a));c.lineTo(b.u+rr*Math.cos(a),b.v+rr*Math.sin(a));}
   c.stroke();
  }
 }}
 c.restore();drawDamage();c.restore();
}

'use strict';
const by=id=>document.getElementById(id);
const defs={
 lanterne:{name:'Lanterne',cost:50,up:[65,110],damage:[12,22,38],rate:[1.5,1.8,2.2],range:[2.5,2.8,3.2]},
 prisme:{name:'Prisme',cost:75,up:[85,135],damage:[5,10,18],rate:[1,1.1,1.25],range:[2,2.3,2.6],slow:[.30,.40,.50],duration:[2,2.5,3]},
 obelisque:{name:'Obélisque',cost:110,up:[120,180],damage:[65,115,200],rate:[.45,.52,.6],range:[4.5,5,5.5]},
 miroir:{name:'Phare Miroir',cost:90,up:[100,150],range:[2.2,2.6,3],reach:[.1,.15,.2],cadence:[.15,.22,.3]},
 orage:{name:'Relais d’Orage',cost:100,up:[95,135],damage:[23,39,62],rate:[1.1,1.26,1.4],range:[2.25,2.44,2.65],chain:[2,3,4]},
 sceau:{name:'Sceau du Guet',cost:85,up:[80,115],damage:[35,59,90],rate:[.51,.59,.65],range:[1.67,1.86,2.05],charge:[1.8,2,2.1],burst:[.75,.82,.9]},
 vigie:{name:'Vigie d’Argent',cost:105,up:[95,135],damage:[47,83,130],rate:[.84,.93,1.04],range:[3.03,3.38,3.75],priority:[1.45,1.52,1.60]},
 astrolabe:{name:'Astrolabe Voilé',cost:75,up:[69,106],damage:[10,17,25],rate:[.71,.85,1.04],range:[2.28,2.49,2.70],mark:[.28,.35,.42],markLife:[2.25,2.55,2.75]}
};
const types=[
 {name:'Murmure',plural:'Murmures',hp:45,speed:1.3,reward:8,impact:1},
 {name:'Feu follet',plural:'Feux follets',hp:32,speed:2.5,reward:10,impact:1},
 {name:'Colosse',plural:'Colosses',hp:190,speed:1.03,reward:24,impact:3},
 {name:'Spectre',plural:'Spectres',hp:64,speed:1.55,reward:13,impact:2},
 {name:'Éclipse Mineure',plural:'Éclipses Mineures',hp:570,speed:.65,reward:68,impact:8},
 {name:'Éclaireur runique',plural:'Éclaireurs runiques',hp:61,speed:1.55,reward:14,impact:1},
 {name:'Géant du Méridien',plural:'Géants du Méridien',hp:1050,speed:.63,reward:95,impact:10},
 {name:'Carapace polaire',plural:'Carapaces polaires',hp:120,speed:1.04,reward:18,impact:2},
 {name:'Matriarche du Givre',plural:'Matriarches du Givre',hp:810,speed:.61,reward:100,impact:9},
 {name:'Tisseur des Failles',plural:'Tisseurs des Failles',hp:84,speed:1.32,reward:20,impact:2},
 {name:'Horloge du Vide',plural:'Horloges du Vide',hp:900,speed:.62,reward:110,impact:10}
];
const groveWaves=[
 [[0,6,1.4,0]],[[0,9,1.2,0]],[[0,5,1.3,0],[1,4,1.1,4]],
 [[0,5,1,0],[2,1,1,2.4],[1,6,.86,5.1]],
 [[0,9,.83,0],[2,2,6.6,2.7],[1,7,.78,4.2]]
];
const shoreWaves=[
 [[0,8,1.2,0]],[[1,6,.83,0],[0,6,1.1,2.4]],
 [[2,1,1,0],[0,6,1.2,2.5]],
 [[2,1,1,0],[1,10,.27,4.35]],
 [[2,2,3.8,0],[1,12,.23,5.2]],
 [[0,13,.44,0],[1,12,.22,4.25],[0,7,.6,9]],
 [[2,3,2.6,0],[1,14,.2,4.6]],
 [[2,4,2.65,0],[0,12,.52,1.8],[1,15,.20,5.25],[1,8,.29,11]]
];
const astralWaves=[
 [[0,10,1,0,0],[0,6,1.2,2,1]],
 [[1,7,.9,0,0],[1,7,.9,1.5,1]],
 [[3,4,1.5,0,0],[0,8,1.2,0,1]],
 [[2,2,3,0,1],[1,8,.85,2,0]],
 [[3,5,1.3,0,0],[3,5,1.3,2,1]],
 [[2,3,2.8,0,0],[0,12,.8,1.5,1]],
 [[1,10,.75,0,1],[3,6,1.2,4,0]],
 [[2,2,3,0,0],[2,2,3,1.5,1],[3,6,1.1,4,0]],
 [[3,8,1,0,0],[1,10,.7,2,1],[2,3,2.5,5,0]],
 [[4,1,1,0,0],[3,6,1.2,3,1],[1,8,.8,6,1]]
];
const meridianWaves=[
 [[0,9,.85,0,0],[5,2,1.5,2,1]],
 [[5,5,.65,0,1],[1,6,.47,2.1,0]],
 [[2,2,3.2,0,0],[3,4,1.15,2,1],[0,6,.65,5,1]],
 [[5,6,.50,0,0],[5,6,.55,1.3,1],[2,2,3,2.5,0]],
 [[3,6,.82,0,0],[2,3,2.6,1,1],[1,9,.34,4,1]],
 [[6,1,1,0,0],[5,8,.53,1.9,1],[3,5,1.1,4,1],[2,2,3.8,7,0]]
];
const frostWaves=[
 [[0,9,.72,0],[7,2,3.6,2.5]],
 [[1,9,.43,0],[7,3,2.7,1.9]],
 [[5,7,.6,0],[7,3,2.2,2.1],[1,7,.5,5.1]],
 [[7,6,1.22,0],[0,9,.45,2.4]],
 [[2,3,3,0],[7,5,1.3,1],[1,8,.35,4]],
 [[8,1,1,0],[7,5,1.16,2],[5,7,.56,4.2]]
];
const clockWaves=[
 [[0,8,.63,0,0],[9,2,4,0,1],[1,6,.64,1.8,1]],
 [[9,3,2.2,0,0],[5,7,.51,1.2,0],[1,8,.5,0,1]],
 [[3,5,.88,0,1],[9,3,1.9,0,0],[7,3,2.3,2,0]],
 [[7,4,1.5,0,1],[9,4,1.38,0,0],[1,9,.36,1.6,0]],
 [[3,5,.79,0,0],[9,4,1.5,0,1],[5,9,.52,1.9,1],[7,3,2.4,4,0]],
 [[10,1,1,0,1],[9,4,1.75,1,0],[3,6,.94,2.2,0],[7,4,1.78,4,1]]
];
const frostExpert=[
 [[7,2,2.4,0],[1,6,.45,1],[1,4,.52,3.8,1]],[[7,3,1.8,0],[5,4,.65,1.8],[5,4,.53,3.7,1]],[[7,3,2.0,0],[2,2,3.2,1.3],[1,7,.40,3.3,1],[7,2,2.1,3.1,1]],
 [[5,8,.52,0],[7,4,1.4,.8],[5,4,.53,4.0,1]],[[7,5,1.30,0],[2,2,3,1.8],[1,8,.42,3.1,1],[7,2,2.0,4.4,1]],[[8,1,1,0],[7,4,1.25,2.9],[5,5,.62,3.5],[1,5,.52,5.1,1]]
];
const clockExpert=[
 [[9,2,3.1,0,0],[1,6,.56,1,0],[7,1,2.2,0,1]],[[9,2,2.1,0,1],[5,5,.61,1.1,1],[1,5,.52,0,0]],
 [[3,5,.80,0,1],[7,3,1.85,0,0],[9,3,1.8,0,0]],[[7,4,1.4,0,1],[9,4,1.36,0,0],[1,10,.37,1.1,0]],
 [[3,6,.72,0,0],[9,4,1.32,0,1],[5,9,.49,1,1],[7,4,1.7,3,0]],
 [[10,1,1,0,1],[9,5,1.53,.85,0],[3,7,.78,1.1,0],[7,5,1.62,2,1],[1,8,.42,4,1]]
];
const frostAdvice=['Le chemin repasse près du centre : couvre deux tronçons.','Les impacts glissent sur la carapace. Les ondes et pièges passent.','Les Éclaireurs punissent une défense qui tire trop tard.','Les groupes lents occupent les positions courtes.','Associe impacts pour les Colosses et ondes pour le givre.','La Matriarche gèle brièvement les tours proches : espace-les.'];
const clockAdvice=['Deux portails opposés : concentre la dernière ligne.','La Vigie vise en priorité les Tisseurs.','Le Phare rend les Spectres attaquables.','Les Tisseurs protègent leurs voisins.','Un Astrolabe facilite le tir concentré.','Regarde la phase de l’Horloge : alterne impacts et arcanes.'];
const meridianAdvice=['Les voies se rejoignent : un relais couvre mieux un groupe serré.','Les Éclaireurs accélèrent à mi-vie.','Le Phare reste nécessaire face aux Spectres.','Un Sceau chargé est utile près d’un virage.','Prépare les deux voies avant le Géant.','La cuirasse s’ouvre après chaque surcharge.'];
const astralAdvice=['Deux chemins convergent devant le Cœur.','Les rapides arrivent des deux côtés.','Le Phare révèle les Spectres.','Colosses et rapides arrivent par des voies opposées.','Place un Phare à la jonction.','','Les Spectres profitent de la cohue.','','Prépare la défense du dernier passage.','L’Éclipse se protège à mi-vie.'];
const shoreAdvice=['Les îlots couvrent plusieurs passages.','Un Prisme freine les rapides.','L’Obélisque perce la carapace.','Les follets rattrapent le Colosse.','Puissance ou défense au dernier virage ?','Le Prisme touche tout un groupe.','Les colosses couvrent les follets.','Deux groupes rapides : garde une défense en aval.'];
const groveAdvice=['', '', 'Le Prisme ralentit les rapides.', 'Le Prisme ouvre la carapace.', 'Croise Prismes et Lanternes.'];
let waves=groveWaves,advice=groveAdvice;
const forecastText=wave=>{const counts=new Map();for(const [k,num] of waves[wave])counts.set(k,(counts.get(k)||0)+num);return [...counts].map(([k,num])=>num+' '+(num===1?types[k].name:types[k].plural)).join(' · ')};
function shieldGuards(e){
 return e.k===4&&e.split?enemies.filter(g=>g.guardOf===e&&g.hp>0&&!g.gone):[];
}
const damageLife=.58;
let damageFloats=[];
function trackDamage(e,amount,critical){
 if(!damageOn||amount<=1e-8)return;
 const entry=e.damageFloat;
 if(entry&&entry.live&&entry.life>damageLife-.14){
   entry.amount+=amount;entry.critical||=critical;return;
 }
 const cap=enemies.length>=17?10:24;
 if(enemies.length>=17&&!critical&&e.k!==4&&e.k!==6&&e.k!==8&&e.k!==10&&damageFloats.length>=cap)return;
 while(damageFloats.length>=cap)damageFloats.shift().live=false;
 const [x,y]=position(e.s,e.lane);
 const item={x,y,amount,critical,life:damageLife,live:true,lift:astralArt.murmure?[51,47,69,66,122,56,124,57,125,62,126][e.k]:e.k===4?66:e.k>=2?46:33};
 e.damageFloat=item;damageFloats.push(item);
}
function tickDamage(dt){
 for(let i=damageFloats.length-1;i>=0;i--){
   const f=damageFloats[i];f.life-=dt;if(f.life<=0){f.live=false;damageFloats.splice(i,1);}
 }
}
function drawDamage(){
 if(!damageOn||!damageFloats.length)return;
 c.save();c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
 for(const f of damageFloats){
   const fade=Math.min(1,f.life*6), y=astralArt.murmure?Math.min(f.lift+(reduceMotion?0:(1-f.life/damageLife)*22),Math.max(0,(portrait?f.x:f.y)-15)):f.lift+(reduceMotion?0:(1-f.life/damageLife)*22);
   c.save();c.translate(f.x,f.y);if(portrait)c.rotate(-Math.PI/2);
   c.globalAlpha=fade;c.font=f.critical?'bold 25px system-ui':'bold 21px system-ui';
   c.strokeStyle='#141120';c.lineWidth=4;c.fillStyle=f.critical?'#ffd57c':'#f5fff0';
   const label=(f.critical?'✦ ':'')+fmt(f.amount,1);
   c.strokeText(label,0,-y);c.fillText(label,0,-y);c.restore();
 }
 c.restore();
}
function hit(e,amount,pierce=false,critical=false,kind='impact'){
 if(e.k===4&&(e.phasePending||shieldGuards(e).length))return 0;
 const before=e.hp;
 if(e.k===7&&kind==='impact')amount*=.53;
 if(e.k===10&&(kind==='mark'?'arc':kind)===(e.phaseArc?'arc':'impact'))amount*=.46;
 if(e.warded)amount*=.67;
 if(e.markTime>0&&kind!=='mark')amount*=1+e.markBoost;

 e.hp=Math.max(0,e.hp-amount*(e.k===2&&e.slow<=0&&!pierce?(chapter===1?.14:.45):e.k===4&&!pierce?.70:e.k===6&&e.armorTime>0?(pierce?.64:.32):e.k===6&&e.exposed>0?1.25:1));
 if(e.k===4&&!e.split&&e.hp<=e.max/2){e.hp=e.max/2;e.phasePending=true;}
 if(e.k===5&&!e.sprinted&&e.hp>0&&e.hp<=e.max/2){e.sprinted=true;e.burst=1.55;}
 if(e.k===6&&e.hp>0){
   const f=e.hp/e.max,next=e.phase||0,th=[.70,.35][next];
   if(!(e.armorTime>0)&&th!=null&&f<=th){e.phase=next+1;e.armorTime=2.5;e.exposed=0;
     const [x,y]=position(e.s,e.lane);bolts.push({x,y,r:80,max:.64,life:.64,form:'fissure'});battleSfx('boss');
   }
 }
 const actual=Math.max(0,before-e.hp);trackDamage(e,actual,critical);return actual;
}

function chill(e,duration,power){
 if(e.k===7){duration*=.68;power*=.78;}
 if(e.k===8)duration*=.55;
 if(e.slow<=0||power>=e.slowBy){
   e.slow=power===e.slowBy?Math.max(e.slow,duration):duration;
   e.slowBy=power;
 }
}
let routes=[];
function route(){routes=(branch?[path,branch]:[path]).map(line=>{const lengths=line.slice(1).map(([x,y],i)=>d(x,y,...line[i]));return {line,lengths,total:lengths.reduce((a,b)=>a+b,0)}})}
function routeEnd(lane=0){return routes[lane]?.total??routes[0].total}
route();
function position(dist,lane=0){
 const {line,lengths}=routes[lane]||routes[0];
 for(let i=0;i<lengths.length;i++){if(dist<=lengths[i]){const k=Math.max(0,dist)/lengths[i], [x,y]=line[i],[u,v]=line[i+1];return [x+(u-x)*k,y+(v-y)*k]}dist-=lengths[i]}
 return line[line.length-1];
}
function mirrorStats(lv){
 const m=defs.miroir,k=runKit?.miroir||{};
 return {range:(m.range[lv]+(k.reveal||0))*T,aura:(m.range[lv]+(k.aura||0))*T,shareRange:Math.max(0,m.reach[lv]+(k.boostRange||0)),shareRate:Math.max(0,m.cadence[lv]+(k.boostRate||0))};
}
function mirrorBonus(i,field){
 if(chapter<2)return 0;
 let bonus=0;
 for(let j=0;j<towers.length;j++){const p=towers[j];if(j===i||p?.key!=='miroir'||p.frost>0)continue;
 const m=mirrorStats(p.lv);if(d(...pads[i],...pads[j])<=m.aura)bonus=Math.max(bonus,field==='reach'?m.shareRange:m.shareRate);}
 return bonus;
}

const specs={
 cadence:{type:'lanterne',name:'Cadence',cost:[1,1,2],levels:[{rate:.15,damage:-.15},{rate:.25,damage:-.22},{rate:.36,damage:-.29}]},
 crit:{type:'lanterne',name:'Critique',cost:[1,1,2],levels:[{rate:-.11,crit:.60},{rate:-.16,crit:.86},{rate:-.21,crit:1.15}]},
 wide:{type:'prisme',name:'Onde large',cost:[2,2,3],levels:[{reach:.38,slow:-.08},{reach:.52,slow:-.11},{reach:.67,slow:-.14}]},
 deep:{type:'prisme',name:'Onde profonde',cost:[3,2,3],levels:[{reach:-.32,slow:.16},{reach:-.43,slow:.21},{reach:-.54,slow:.26}]},
 perfo:{type:'obelisque',name:'Perforation',cost:[1,1,1],levels:[{damage:-.15,splash:.48,follow:80},{damage:-.19,splash:.60,follow:93},{damage:-.22,splash:.73,follow:108}]},
 puissance:{type:'obelisque',name:'Puissance',cost:[1,1,1],levels:[{damage:.25,rate:-.20},{damage:.41,rate:-.25},{damage:.57,rate:-.30}]},
 revelation:{type:'miroir',name:'Révélation',cost:[1,1,1],levels:[{reveal:.44,boostRate:-.05,boostRange:-.035},{reveal:.63,boostRate:-.063,boostRange:-.05},{reveal:.82,boostRate:-.08,boostRange:-.065}]},
 soutien:{type:'miroir',name:'Soutien',cost:[1,1,1],levels:[{reveal:-.35,aura:-.10,boostRate:.07,boostRange:.035},{reveal:-.49,aura:-.16,boostRate:.10,boostRange:.054},{reveal:-.62,aura:-.22,boostRate:.13,boostRange:.072}]},
 longuevue:{type:'vigie',name:'Longue-vue',cost:[1,1,1],levels:[{reach:.43,damage:-.10},{reach:.62,damage:-.16},{reach:.84,damage:-.22}]},
 brisevoile:{type:'vigie',name:'Brise-voile',cost:[1,1,1],levels:[{priority:.38,rate:-.12},{priority:.56,rate:-.16},{priority:.76,rate:-.20}]},
 persist:{type:'astrolabe',name:'Trace persistante',cost:[1,1,1],levels:[{markLife:.65,mark:-.045},{markLife:.91,mark:-.060},{markLife:1.17,mark:-.075}]},
 tonnerre:{type:'orage',name:'Arc lointain',cost:[1,2,2],levels:[{jump:15,damage:-.08},{jump:22,damage:-.12},{jump:30,damage:-.16}]},
 surtension:{type:'orage',name:'Surtension',cost:[1,2,2],levels:[{jump:-12,damage:.14},{jump:-17,damage:.21},{jump:-22,damage:.28}]},
 embuscade:{type:'sceau',name:'Embuscade',cost:[1,2,2],levels:[{burst:.18,rate:-.10},{burst:.26,rate:-.15},{burst:.34,rate:-.21}]},
 reprise:{type:'sceau',name:'Déclenchement rapide',cost:[1,2,2],levels:[{rate:.20,burst:-.13},{rate:.28,burst:-.18},{rate:.37,burst:-.24}]},
 apogee:{type:'astrolabe',name:'Apogée',cost:[1,1,1],levels:[{mark:.09,markLife:-.34},{mark:.13,markLife:-.49},{mark:.17,markLife:-.65}]}
};
const specKeys=Object.keys(specs),specFamilies=['lanterne','prisme','obelisque','miroir','vigie','astrolabe','orage','sceau'];
const workshopKey='veilleurs-atelier-v2',newWorkshopKey='veilleurs-meridien-atelier-v1',tacticsWorkshopKey='veilleurs-failles-atelier-v1',legacyKey='veilleurs-atelier-v1';
function readLocal(key){
 try{const raw=window.localStorage.getItem(key);try{return JSON.parse(raw||'null');}catch{return null;}}
 catch{workshopWritable=false;return null;}
}
let workshopWritable=true,workshop,runKit=null,leaks=[0,0,0],earned=0;
function stock(){return records.reduce((sum,r)=>sum+r.best,0)+bonusMarks();}
function spent(ranks){return specKeys.reduce((n,k)=>n+specs[k].cost.slice(0,ranks[k]).reduce((a,b)=>a+b,0),0)}
const familyPool=type=>type==='lanterne'||type==='prisme'?0:type==='obelisque'||type==='miroir'?1:type==='orage'||type==='sceau'?3:2;
function oldMarks(){return records.slice(0,3).reduce((sum,r)=>sum+r.best,0);}
function newMarks(){return records[3].best+bonusMarks();}
function tacticsMarks(){return records[4].best+records[5].best;}
const rempartWorkshopKey='veilleurs-remparts-atelier-v1';
function rempartMarks(){return records.slice(6).reduce((sum,r)=>sum+r.best,0);}
function availableFor(type){
 const pool=familyPool(type),spentPool=specKeys.filter(k=>familyPool(specs[k].type)===pool).reduce((n,k)=>n+specs[k].cost.slice(0,workshop.ranks[k]).reduce((a,b)=>a+b,0),0);
 return [oldMarks(),newMarks(),tacticsMarks(),rempartMarks()][pool]-spentPool;
}
function cleanWorkshop(raw,legacy,fresh,tactics){
 const ranks=Object.fromEntries(specKeys.map(k=>[k,0])),safeInt=n=>Number.isInteger(n)?Math.max(0,Math.min(3,n)):0;
 const remaining=[oldMarks(),newMarks(),tacticsMarks(),rempartMarks()],source=[raw,fresh,tactics,readLocal(rempartWorkshopKey)];
 for(const k of ['wide','deep'])if(Array.isArray(legacy?.unlocked)&&legacy.unlocked.includes(k)&&remaining[0]>=specs[k].cost[0]){ranks[k]=1;remaining[0]-=specs[k].cost[0]}
 for(const k of specKeys){
   const pool=familyPool(specs[k].type),record=source[pool];
   for(let j=ranks[k];j<safeInt(record?.ranks?.[k])&&remaining[pool]>=specs[k].cost[j];j++){ranks[k]++;remaining[pool]-=specs[k].cost[j];}
 }
 const equipped={};
 for(const type of specFamilies){
   const key=source[familyPool(type)]?.equipped?.[type]??(type==='prisme'?legacy?.form:'classic');
   equipped[type]=specKeys.includes(key)&&specs[key].type===type&&ranks[key]>0?key:'classic';
 }
 return {ranks,equipped};
}
function kit(){
 const result={};
 for(const type of specFamilies){
   const key=workshop.equipped[type], rank=workshop.ranks[key]||0;
   result[type]={key,rank,...(specs[key]?.levels[rank-1]??{})};
 }
 return result;
}
function storeWorkshop(type){
 const pool=familyPool(type);
 const ranks=Object.fromEntries(specKeys.filter(k=>familyPool(specs[k].type)===pool).map(k=>[k,workshop.ranks[k]]));
 const equipped=Object.fromEntries(specFamilies.filter(k=>familyPool(k)===pool).map(k=>[k,workshop.equipped[k]]));
 try{window.localStorage.setItem([workshopKey,newWorkshopKey,tacticsWorkshopKey,rempartWorkshopKey][pool],JSON.stringify({ranks,equipped}));workshopWritable=true;}catch{workshopWritable=false;}
}
function magnitude(n){return Math.round(Math.abs(n)*100)}
function specDescription(key,rank){
 const a=specs[key].levels[rank-1];
 if(key==='tonnerre'||key==='surtension')return 'Distance de rebond '+(a.jump>0?'+':'−')+fmt(Math.abs(a.jump)/T)+' case · dégâts '+(a.damage>0?'+':'−')+magnitude(a.damage)+' %';
 if(key==='embuscade'||key==='reprise')return 'Zone du piège '+(a.burst>0?'+':'−')+fmt(Math.abs(a.burst))+' case · cadence '+(a.rate>0?'+':'−')+magnitude(a.rate)+' %';
 if(key==='cadence')return 'Cadence +'+magnitude(a.rate)+' % · dégâts par tir −'+magnitude(a.damage)+' %';
 if(key==='longuevue')return 'Portée +'+fmt(a.reach)+' case · dégâts −'+magnitude(a.damage)+' %';
 if(key==='brisevoile')return 'Bonus contre les Tisseurs +'+magnitude(a.priority)+' pts · cadence −'+magnitude(a.rate)+' %';
 if(key==='persist')return 'Marque +'+fmt(a.markLife)+' s · amplification −'+fmt(Math.abs(a.mark)*100,1)+' pts';
 if(key==='apogee')return 'Amplification +'+magnitude(a.mark)+' pts · durée −'+fmt(-a.markLife)+' s';
 if(key==='perfo')return 'Une deuxième cible alignée prend '+magnitude(a.splash)+' % du tir · cible principale −'+magnitude(a.damage)+' %';
 if(key==='puissance')return 'Dégâts +'+magnitude(a.damage)+' % · cadence −'+magnitude(a.rate)+' %';
 if(key==='revelation')return 'Révélation +'+fmt(a.reveal)+' case · bonus de cadence −'+magnitude(a.boostRate)+' pts, portée alliée −'+fmt(Math.abs(a.boostRange)*100,1)+' pts';
 if(key==='soutien')return 'Cadence alliée +'+magnitude(a.boostRate)+' pts · portée alliée +'+fmt(a.boostRange*100,1)+' pts · révélation −'+fmt(-a.reveal)+' case';
 if(key==='crit')return '1 tir sur 4 : +'+magnitude(a.crit)+' % de dégâts · cadence −'+magnitude(a.rate)+' %';
 const reach=Math.abs(a.reach).toFixed(2).replace('.',',');
 return key==='wide'?'Portée +'+reach+' case · ralentissement −'+magnitude(a.slow)+' pts':'Ralentissement +'+magnitude(a.slow)+' pts · portée −'+reach+' case';
}
function workshopUI(){
 by('workshop-balance').textContent=availableFor('lanterne')+' marques de campagne · '+availableFor('miroir')+' du Méridien · '+availableFor('vigie')+' des Failles · '+availableFor('orage')+' des Remparts';
 for(const key of specKeys){
   const def=specs[key],rank=workshop.ranks[key],next=def.cost[rank],on=workshop.equipped[def.type]===key;
   by('rank-'+key).textContent=rank+'/3';
   by('desc-'+key).textContent=(rank?'Actuel : '+specDescription(key,rank):'Palier 1 : '+specDescription(key,1));
   by('next-'+key).textContent=rank>0&&rank<3?'Suivant : '+specDescription(key,rank+1):'';
   by('next-'+key).hidden=rank===0||rank>=3;
   const use=by('equip-'+key),buy=by('buy-'+key);
   use.disabled=!rank||on;use.textContent=on?'Équipé':'Équiper';use.setAttribute('aria-pressed',String(on));
   buy.disabled=rank>=3||availableFor(def.type)<next;buy.textContent=rank===3?'Palier maximal':(rank?'Palier '+(rank+1):'Débloquer')+' · '+next+' ✦';
 }
 for(const type of specFamilies){
   const b=by('classic-'+type),on=workshop.equipped[type]==='classic';b.disabled=on;b.setAttribute('aria-pressed',String(on));
   b.textContent=on?'Classique équipé':'Équiper le classique';
 }
 by('workshop-storage').hidden=workshopWritable;workshopInspectUI();
}
function equip(type,key){
 if(!specFamilies.includes(type))return;
 if(key!=='classic'&&(!specKeys.includes(key)||specs[key].type!==type||!workshop.ranks[key]))return;
 if(workshop.equipped[type]===key)return;
 workshop.equipped[type]=key;storeWorkshop(type);workshopUI();
}
function buyRank(key){
 if(!specKeys.includes(key))return;
 const def=specs[key],r=workshop.ranks[key];
 if(r>=3||availableFor(def.type)<def.cost[r])return;
 workshop.ranks[key]++;storeWorkshop(def.type);workshopUI();
}
for(const key of specKeys){
 by('equip-'+key).addEventListener('click',()=>equip(specs[key].type,key));
 by('buy-'+key).addEventListener('click',()=>buyRank(key));
}
for(const type of specFamilies)by('classic-'+type).addEventListener('click',()=>equip(type,'classic'));


let towers, enemies, bolts, pending, selected, choice, wave, active, ended, hp, shards, paused, speed, elapsed;
const preferenceKey='veilleurs-options-v1';
let prefs={};
try{prefs=JSON.parse(window.localStorage.getItem(preferenceKey)||'{}')||{};}catch{}
let damageOn=prefs.damage!==false;
let menuOpen=true, soundOn=prefs.sound!==false, reduceMotion=typeof prefs.motion==='boolean'?prefs.motion:!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
let menuOpener=null, panelType=null;
function storeOptions(){try{window.localStorage.setItem(preferenceKey,JSON.stringify({sound:soundOn,motion:reduceMotion,damage:damageOn}));}catch{}}
function settingsUI(){
 by('splash').classList.toggle('calme',reduceMotion);by('front').classList.toggle('calme',reduceMotion);
 by('damage').setAttribute('aria-pressed',String(damageOn));by('damage').querySelector('b').textContent=damageOn?'Oui':'Non';
 by('sound').setAttribute('aria-pressed',String(soundOn));by('sound').querySelector('b').textContent=soundOn?'Activé':'Coupé';
 by('motion').setAttribute('aria-pressed',String(reduceMotion));by('motion').querySelector('b').textContent=reduceMotion?'Oui':'Non';
}
const chapterWaves=[groveWaves,shoreWaves,astralWaves,meridianWaves,frostWaves,clockWaves,...remparts.map(m=>m.w)];
const expertWaves={4:frostExpert,5:clockExpert,...Object.fromEntries(remparts.map((m,i)=>[i+6,hardRempart(m)]))};
const chapterShards=[150,180,220,340,350,380,...remparts.map(m=>m.gold)];
const enemyNames=['Murmure','Feu follet noir','Colosse de Basalte','Spectre Voilé','Éclipse Mineure','Éclaireur runique','Géant du Méridien','Carapace polaire','Matriarche du Givre','Tisseur des Failles','Horloge du Vide'];
const enemyIcons=['◈','✦','⬢','◌','◐','♢','☉','❄','✧','⌘','◴'];
let briefChapter=0,briefMode='normal',runMode='normal',orderMode='normal';
const expertAllowed=i=>!!expertWaves[i]&&records[i].hearts>0;
const startFor=(i,mode='normal')=>chapterShards[i]-(isRempart(i)&&mode==='expert'?[0,35,0,45,0,20][regionOf(i)]:0);
function blockedPad(i){return runMode==='expert'&&(chapter===4&&(i===0||i===2)||isRempart(chapter)&&remparts[region()].lock.includes(i));}
function underway(i,mode='normal'){
 const r=i===chapter&&mode===runMode?{ended,wave,towers,shards}:(mode==='expert'?expertRuns:runs)[i];
 return !!r&&!r.ended&&(r.wave>0||r.towers.some(Boolean)||r.shards!==startFor(i,mode));
}
const recordsKey='veilleurs-campagne-v1',newRecordsKey='veilleurs-meridien-campagne-v1',faillesRecordsKey='veilleurs-failles-campagne-v1',expertRecordsKey='veilleurs-failles-expert-v1';
const rempartKey='veilleurs-remparts-normal-v1', rempartExpertKey='veilleurs-remparts-expert-v1', rempartDeckKey='veilleurs-remparts-decks-v1';
function cleanRecords(raw){
 return chapterWaves.map((w,i)=>{
  const x=Array.isArray(raw)?raw[i]:null;
  const best=Number.isInteger(x?.best)?Math.max(0,Math.min(w.length,x.best)):0;
  const hearts=best===w.length&&Number.isInteger(x?.hearts)?Math.max(0,Math.min(20,x.hearts)):0;
  return {best,hearts};
 });
}
const extraKey='veilleurs-meridien-defis-v1';
const challengeRules=[
 {id:'pass',title:'Vaincre le Géant',hint:'Termine les six vagues du Méridien.',marks:1,ready:()=>records[3].hearts>0},
 {id:'ten',title:'Garde renforcée',hint:'Termine avec au moins 10 cœurs.',marks:2,ready:()=>records[3].hearts>=10},
 {id:'perfect',title:'Cœur intact',hint:'Termine avec 20 cœurs.',marks:2,ready:()=>records[3].hearts===20},
 {id:'dual',title:'Orage et Guet',hint:'Gagne après avoir construit les deux nouvelles tours pendant un même essai.',marks:3,ready:()=>challengeSave.mixed}
];
const rawChallenge=readLocal(extraKey);
let challengeSave={mixed:rawChallenge?.mixed===true,claimed:challengeRules.map(x=>x.id).filter(k=>Array.isArray(rawChallenge?.claimed)&&rawChallenge.claimed.includes(k))};
let builtNew={orage:false,sceau:false};
function bonusMarks(){return challengeRules.reduce((sum,c)=>sum+(challengeSave.claimed.includes(c.id)?c.marks:0),0);}
function commitChallenges(next){
 try{window.localStorage.setItem(extraKey,JSON.stringify(next));challengeSave=next;return true;}catch{return false;}
}
function markMixedWin(){if(!challengeSave.mixed)commitChallenges({...challengeSave,mixed:true});}
function claimBonus(id){
 const q=challengeRules.find(c=>c.id===id);
 if(!q||!q.ready()||challengeSave.claimed.includes(id))return false;
 return commitChallenges({...challengeSave,claimed:[...challengeSave.claimed,id]});
}
function challengesUI(message=''){
 const list=by('challenge-list');list.textContent='';
 challengeRules.forEach(q=>{
   const row=document.createElement('article'),title=document.createElement('b'),hint=document.createElement('p'),btn=document.createElement('button');
   row.className='challenge-row';title.textContent=q.title;hint.textContent=q.hint;
   const claimed=challengeSave.claimed.includes(q.id);
   btn.disabled=claimed||!q.ready();btn.textContent=claimed?'Récupéré':q.ready()?'Récupérer +'+q.marks+' marque'+(q.marks>1?'s':''):'Objectif à faire · '+q.marks+' ✦';
   btn.addEventListener('click',()=>{challengesUI(claimBonus(q.id)?'Récompense ajoutée aux marques de l’Atelier.':'Récompense non enregistrée.');by('front-close').focus();});
   row.append(title);row.append(hint);row.append(btn);list.append(row);
 });
 by('challenge-message').textContent=message;
 const rem=by('rempart-challenges');rem.textContent='';
 for(const q of rempartGoals){
  const row=document.createElement('article'),title=document.createElement('b'),hint=document.createElement('p'),btn=document.createElement('button');
  row.className='challenge-row';title.textContent=q.name;hint.textContent=q.goal;
  btn.type='button';btn.disabled=rempartClaims.includes(q.id)||!q.done();btn.textContent=rempartClaims.includes(q.id)?'Titre obtenu':q.done()?'Réclamer le titre':'Défi à relever';
  btn.addEventListener('click',()=>{challengesUI(claimRempart(q.id)?'Titre ajouté au registre.':'Titre non enregistré.');by('front-close').focus();});
  row.append(title,hint,btn);rem.append(row);
 }
 const badges=by('expert-badges');badges.textContent='';
 for(const [label,won,goal] of [['Sang-froid',records[4].hearts>=10,'Givre : ≥ 10 cœurs en Normal'],['Gardien des Failles',records[5].hearts>=15,'Failles : ≥ 15 cœurs en Normal'],['Veille d’hiver',expertRecords[4].hearts>0,'Gagner au Givre en Expert'],['Maître de l’Horloge',expertRecords[5].hearts>0,'Gagner aux Failles en Expert']]){
   const b=document.createElement('p');b.className='expert-badge';
   b.textContent=(won?'✓ ':'◇ ')+label+' · '+(won?'Obtenu':goal);badges.append(b);
 }

}
function toggleChapterPicker(open){
 const b=by('order-chapter');by('order-choices').hidden=!open;b.setAttribute('aria-expanded',String(open));
 if(open)by('pick-'+orderChapter).focus();
}

let records=cleanRecords(null),recordSaved=true;
try{const raw=window.localStorage.getItem(recordsKey);try{records=cleanRecords(JSON.parse(raw||'null'));}catch{}}catch{recordSaved=false;}
records[3]=cleanRecords([null,null,null,readLocal(newRecordsKey)])[3];
const later=readLocal(faillesRecordsKey)||[];
[records[4],records[5]]=cleanRecords([null,null,null,null,later[0],later[1]]).slice(4);
const existingExpert=readLocal(expertRecordsKey)||[];
const extendRecords=(base,key)=>{const src=readLocal(key);if(!Array.isArray(src))return;
 cleanRecords([...Array(6).fill(null),...src.slice(0,6)]).slice(6).forEach((value,i)=>base[i+6]=value);
};
extendRecords(records,rempartKey);
const expertRecords=cleanRecords([null,null,null,null,existingExpert[0],existingExpert[1]]);
extendRecords(expertRecords,rempartExpertKey);

const rempartTitleKey='veilleurs-remparts-titres-v1';
const rempartGoals=[
 {id:'root',name:'Sentinelle des Racines',goal:'Gagne au Sentier des Racines avec au moins 15 cœurs.',done:()=>records[6].hearts>=15},
 {id:'shore',name:'Gardien des Digues',goal:'Gagne le Passage des Marées et les Ponts du Voile.',done:()=>records[7].hearts>0&&records[8].hearts>0},
 {id:'roads',name:'Veilleur des Six Routes',goal:'Gagne les six nouveaux parcours en Normal.',done:()=>records.slice(6).every(r=>r.hearts>0)},
 {id:'brave',name:'Brise-Glace',goal:'Gagne le Balcon des Avalanches en Expert.',done:()=>expertRecords[10].hearts>0},
 {id:'master',name:'Maître des Remparts',goal:'Gagne les six nouveaux parcours en Expert.',done:()=>expertRecords.slice(6).every(r=>r.hearts>0)}
];
const readTitles=readLocal(rempartTitleKey);
let rempartClaims=rempartGoals.map(x=>x.id).filter(k=>Array.isArray(readTitles)&&readTitles.includes(k));
function claimRempart(id){
 const q=rempartGoals.find(x=>x.id===id);if(!q||!q.done()||rempartClaims.includes(id))return false;
 const next=[...rempartClaims,id];
 try{window.localStorage.setItem(rempartTitleKey,JSON.stringify(next));rempartClaims=next;return true;}catch{return false;}
}
function currentRecords(){return runMode==='expert'?expertRecords:records;}
const legacy=readLocal(legacyKey);
if(Number.isInteger(legacy?.best))records[1].best=Math.max(records[1].best,Math.min(shoreWaves.length,Math.max(0,legacy.best)));
workshop=cleanWorkshop(readLocal(workshopKey),legacy,readLocal(newWorkshopKey),readLocal(tacticsWorkshopKey));
function chronicle(){
 const list=currentRecords(),record=list[chapter], best=Math.max(record.best,wave),hearts=wave===waves.length?Math.max(record.hearts,hp):record.hearts;
 if(best===record.best&&hearts===record.hearts)return;
 if(runMode!=='expert')earned+=best-record.best;
 list[chapter]={best,hearts};
 const key=isRempart(chapter)?(runMode==='expert'?rempartExpertKey:rempartKey):runMode==='expert'?expertRecordsKey:chapter>=4?faillesRecordsKey:chapter===3?newRecordsKey:recordsKey;
 const value=isRempart(chapter)?list.slice(6):runMode==='expert'?expertRecords.slice(4,6):chapter>=4?records.slice(4,6):chapter===3?records[3]:records.slice(0,3);
 try{window.localStorage.setItem(key,JSON.stringify(value));recordSaved=true;}catch{recordSaved=false;}
}
const orderKeys=['lanterne','prisme','obelisque','miroir','orage','sceau','vigie','astrolabe'];
const orderDescriptions={
 lanterne:'Tir rapide sur une cible',prisme:'Onde et ralentissement',
 obelisque:'Perce l’armure · longue portée',miroir:'Révèle les Spectres et soutient les tours',orage:'Éclair en chaîne sur des ennemis groupés',sceau:'Se charge puis déclenche un piège de proximité',vigie:'Priorité aux Tisseurs, portée longue',astrolabe:'Marque une cible : les alliés la blessent davantage'
};
const allowedDeck=[orderKeys.slice(0,2),orderKeys.slice(0,3),orderKeys.slice(0,4),orderKeys.slice(0,6),orderKeys.slice(0,7).filter(k=>k!=='miroir'),orderKeys.slice(),...remparts.map((m,i)=>orderKeys.filter(k=>k!=='miroir'||[2,3,5].includes(i)))];
const maxDeck=[2,3,4,4,4,4,3,3,4,4,4,4],requiresMirror=i=>[2,3,5].includes(regionOf(i));
const rempartDefaults=[
 ['lanterne','prisme','orage'],['prisme','obelisque','sceau'],
 ['miroir','lanterne','prisme','obelisque'],['miroir','obelisque','prisme','orage'],
 ['lanterne','prisme','obelisque','orage'],['miroir','prisme','vigie','astrolabe']
];
const baseDeck=i=>isRempart(i)?rempartDefaults[regionOf(i)].slice():i===4?['lanterne','prisme','sceau','vigie']:i===5?['prisme','miroir','vigie','astrolabe']:allowedDeck[i].slice(0,maxDeck[i]);
const orderKey='veilleurs-ordre-v1',newOrderKey='veilleurs-meridien-deck-v1',faillesDeckKey='veilleurs-failles-decks-v1';
function cleanDeck(raw,i){
 const allowed=allowedDeck[i],values=Array.isArray(raw)?[...new Set(raw.filter(k=>allowed.includes(k)))]:[];
 return values.length>=2&&values.length<=maxDeck[i]&&(!requiresMirror(i)||values.includes('miroir'))?values:baseDeck(i);
}
const rawDecks=readLocal(orderKey),faillesDecks=readLocal(faillesDeckKey);
const rempartDecks=readLocal(rempartDeckKey);
let decks=allowedDeck.map((_,i)=>cleanDeck(i>=6?rempartDecks?.[i-6]:i>=4?faillesDecks?.[i-4]:i===3?readLocal(newOrderKey):rawDecks?.[i],i)),runDeck=[],orderChapter=0,mapChapter=0,inspectTower='lanterne';
function canBuild(key){return (runDeck.length?runDeck:allowedDeck[chapter]).includes(key);}
const countStars=h=>h>=20?3:h>=10?2:h>0?1:0;
function starsFor(i,mode='normal'){
 return countStars((mode==='expert'?expertRecords:records)[i].hearts);
}
const starText=n=>'★'.repeat(n)+'☆'.repeat(3-n);
function showStars(id,count){
 const el=by(id);el.textContent=starText(count);
 el.setAttribute('aria-label',count+' étoile'+(count===1?'':'s')+' sur 3');
 el.setAttribute('data-earned',String(count>0));
}
function mapResult(x,total){
 return x.hearts?'Record : '+x.hearts+' / 20 cœurs':x.best?'Record : '+x.best+' / '+total+' vagues':'Aucun résultat';
}
function cardImage(id,alt=''){
 const im=document.createElement('img');im.src='art/'+id+'.webp';im.alt=alt;im.decoding='async';return im;
}
function updateMap(i){
 mapChapter=i;
 ['one','two','three','four','five','six'].forEach((w,index)=>{
   const normal=starsFor(index)+starsFor(index+6), expert=starsFor(index,'expert')+starsFor(index+6,'expert'),pin=by('chapter-'+w);
   pin.setAttribute('aria-pressed',String(regionOf(i)===index));
   pin.setAttribute('aria-label',chapterNames[index]+' · '+normal+' étoiles Normal, '+expert+' étoiles Expert');
   by('chapter-stars-'+index).textContent=normal+' ★';
   const badge=by('chapter-expert-'+index);badge.hidden=expert===0;badge.textContent='E '+expert+' ★';
 });
 const entry=records[i],total=chapterWaves[i].length, r=regionOf(i);
 by('map-mission-1').setAttribute('aria-pressed',String(i===r));
 by('map-mission-2').setAttribute('aria-pressed',String(i!==r));
 by('map-mission-1').textContent='1 · Mission originale '+('★'.repeat(starsFor(r)));
 by('map-mission-2').textContent='2 · Nouveau parcours '+('★'.repeat(starsFor(r+6)));
 by('map-eyebrow').textContent='CHAPITRE '+romans[r]+' · MISSION '+(isRempart(i)?'2':'1')+' · '+total+' VAGUES';
 by('map-title').textContent=missionName(i);
 showStars('map-normal-stars',starsFor(i));
 by('map-record').textContent=mapResult(entry,total);
 const separateExpert=!!expertWaves[i],expertUnlocked=expertAllowed(i);
 by('map-expert-card').hidden=!separateExpert;
 showStars('map-expert-stars',starsFor(i,'expert'));
 by('expert-status').textContent=expertUnlocked?mapResult(expertRecords[i],total):'Gagne en Normal pour débloquer';
 by('map-challenge').textContent=isRempart(i)?remparts[r].boss:'Étoiles : gagner · garder 10 cœurs · garder les 20.';
 by('map-rewards').textContent=(isRempart(i)?'Atelier des Remparts · ':'')+(total-entry.best)+' marque'+(total-entry.best===1?'':'s')+' à découvrir · 1 par nouvelle vague terminée.';
 by('map-go').textContent=underway(i)?'Reprendre en Normal':'Jouer en Normal';
 const expert=by('map-expert');expert.hidden=!separateExpert;expert.disabled=!expertUnlocked;
 expert.textContent=underway(i,'expert')?'Reprendre en Expert':'Jouer en Expert';
}
function saveDeck(i,values){
 decks[i]=cleanDeck(values,i);
 try{window.localStorage.setItem(i>=6?rempartDeckKey:i>=4?faillesDeckKey:i===3?newOrderKey:orderKey,JSON.stringify(i>=6?decks.slice(6):i>=4?decks.slice(4,6):i===3?decks[3]:decks.slice(0,3)));return true;}catch{return false;}
}
function orderUI(message=''){
 const i=orderChapter,activeDeck=decks[i],slots=by('order-slots'),grid=by('order-cards');
 by('order-current').textContent=romans[regionOf(i)]+' · '+(isRempart(i)?'2':'1')+' · '+missionName(i);
 slots.textContent='';grid.textContent='';
 for(let j=0;j<maxDeck[i];j++){
  const key=activeDeck[j],node=document.createElement('span');node.className='order-slot';
  if(key){node.append(cardImage(key+'1',defs[key].name));}
  else {node.textContent='◇';node.setAttribute('aria-label','Emplacement libre');}
  slots.append(node);
 }
 for(const key of orderKeys){
   const b=document.createElement('button'),pic=cardImage(key+'1'),title=document.createElement('b'),small=document.createElement('small');
   const allowed=allowedDeck[i].includes(key),on=activeDeck.includes(key);
   b.type='button';b.className='order-card';b.disabled=!allowed;title.textContent=defs[key].name;
   b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',defs[key].name+' · '+(!allowed?'indisponible':on?'dans le deck, retirer':'ajouter au deck'));
   small.textContent=allowed?orderDescriptions[key]:'Disponible au chapitre '+(key==='miroir'?'III':key==='obelisque'?'II':key==='vigie'?'V':key==='astrolabe'?'VI':'IV');
   b.append(pic);b.append(title);b.append(small);
   b.addEventListener('click',()=>{
     const now=decks[i],has=now.includes(key);
     if(has&&requiresMirror(i)&&key==='miroir'){by('order-status').textContent='Garde le Phare Miroir : il révèle les Spectres de ce chapitre.';return;}
     if(!has&&now.length>=maxDeck[i]){by('order-status').textContent='Deck plein : retire d’abord une carte.';return;}
     if(has&&now.length<=2){by('order-status').textContent='Il faut garder au moins deux tours.';return;}
     const ok=saveDeck(i,has?now.filter(k=>k!==key):[...now,key]);
     orderUI(ok?'Deck mémorisé pour la prochaine tentative.':'Stockage indisponible : deck conservé dans cet onglet.');
     grid.children[orderKeys.indexOf(key)]?.focus();
   });
   grid.append(b);
 }
 by('order-status').textContent=message||(underway(i)?'Une mission est en cours : le nouveau deck sera utilisé à la prochaine tentative.':'Mission '+romans[regionOf(i)]+(isRempart(i)?'.2':'.1')+' · '+activeDeck.length+' tour'+(activeDeck.length===1?'':'s')+' sélectionnée'+(activeDeck.length===1?'':'s')+'.');
}
function orderOpen(i,opener,mode='normal'){orderChapter=i;orderMode=mode;frontModal('order',opener);}
function workshopInspectUI(){
 const grid=by('tower-inspect'),key=inspectTower;
 for(const family of specFamilies)by('workshop-'+family).hidden=key!==family;
 by('new-tower-note').hidden=specFamilies.includes(key);
 for(const k of orderKeys)by('inspect-'+k).setAttribute('aria-pressed',String(k===key));
 grid.textContent='';
 for(let lv=0;lv<3;lv++){
  const entry=document.createElement('article'),title=document.createElement('b'),stat=document.createElement('span');
  const data=defs[key];entry.className='inspect-level';title.textContent='Niveau '+(lv+1);
  stat.textContent=(data.damage?data.damage[lv]+' dégâts · ':Math.round(data.cadence[lv]*100)+' % cadence alliée · ')+fmt(data.range[lv])+' cases';
  entry.append(cardImage(key+(lv+1)));entry.append(title);entry.append(stat);grid.append(entry);
 }
}

function recordsUI(){updateMap(mapChapter);}
function briefing(i,opener,force=false,mode='normal'){
 if(mode==='expert'&&!expertAllowed(i))return;
 if(!force&&underway(i,mode)){selectChapter(i,mode);return}
 briefChapter=i;briefMode=mode;
 by('brief-chapter').textContent=missionName(i)+(mode==='expert'?' · Expert':'');
 by('brief-expert').hidden=mode!=='expert';
 if(mode==='expert')by('brief-expert').textContent=isRempart(i)?'Expert : un socle fermé, moins de revenus et des ennemis groupés. La réserve de départ peut être réduite. Leurs points de vie ne changent pas.':i===4?'Expert : un portail latéral ouvre un raccourci et deux socles sont gelés. Les ennemis gardent les mêmes points de vie.':'Expert : les deux voies sont plus sollicitées et le revenu passif baisse. Les points de vie des ennemis restent identiques.';
 const list=by('brief-enemies');list.textContent='';
 const kinds=new Set((mode==='expert'?expertWaves[i]:chapterWaves[i]).flatMap(w=>w.map(g=>g[0])));
 for(const k of [...kinds].sort((a,b)=>a-b)){
   const row=document.createElement('li'),icon=document.createElement('span');
   icon.setAttribute('aria-hidden','true');icon.className='brief-icon kind-'+k;icon.textContent=enemyIcons[k];
   const name=document.createElement('span');name.textContent=enemyNames[k];row.append(icon);row.append(name);list.append(row);
 }
 const info=by('brief-deck');info.textContent='';
 for(const key of decks[i]){const card=document.createElement('span');card.append(cardImage(key+'1',defs[key].name));info.append(card);}
 frontModal('brief',opener);
}
function frontModal(name,opener){
 if(menuOpener)menuOpener.setAttribute('aria-expanded','false');
 panelType=name; menuOpener=opener||null; by('front-overlay').hidden=!name;
 const collection=name==='order'||name==='workshop',journal=name==='challenges'||name==='lexicon';
 by('collection-tabs').hidden=!collection;by('journal-tabs').hidden=!journal;
 for(const sub of ['order','workshop','challenges','lexicon'])by(sub+'-button').setAttribute('aria-pressed',String(name===sub));
 const content=by('front').querySelector('.front-content');if(content)content.inert=!!name;
 by('order').hidden=name!=='order';toggleChapterPicker(false);if(name==='order')orderUI();
 by('challenges').hidden=name!=='challenges';if(name==='challenges')challengesUI();
 by('chapters').hidden=name!=='chapters';by('options').hidden=name!=='options';by('workshop').hidden=name!=='workshop';by('brief').hidden=name!=='brief';by('lexicon').hidden=name!=='lexicon';if(name==='workshop')workshopUI();if(name==='chapters')recordsUI();
 if(name){opener?.setAttribute('aria-expanded','true');by('front-card-title').textContent=name==='chapters'?'Carte de campagne':collection?'Collection':journal?'Journal':name==='brief'?'Briefing':'Options';by('front-close').focus();}
}
function closeFrontModal(){const opener=menuOpener;frontModal(null);if(opener)opener.focus()}
function play(){
 const wasOpen=menuOpen;frontModal(null);
 if(ended)reset();
 else if(wave===0&&!towers.some(Boolean)&&shards===startShards){runKit=kit();runDeck=decks[chapter].slice();ui();}
 menuOpen=false;by('front').hidden=true;by('stage').hidden=false;
 by('stage').classList.toggle('astral-theme',true);
 if(wasOpen){unlockAudio();layout(true);draw(n);(active?by('pause'):by('launch')).focus();}
}
function home(){
 if(menuOpen)return;
 deselect();menuOpen=true;by('stage').hidden=true;by('front').hidden=false;
 by('play').querySelector('b').textContent=(!ended&&(wave>0||towers.some(Boolean)||shards!==startShards))?'Reprendre':'Jouer';
 by('play').focus();
}
const runs=chapterWaves.map(()=>null),expertRuns=chapterWaves.map(()=>null);
function selectChapter(i,mode='normal'){
 if(mode==='expert'&&!expertAllowed(i))return;
 if(i===chapter&&mode===runMode){play();return}
 (runMode==='expert'?expertRuns:runs)[chapter]={towers,enemies,bolts,pending,wave,active,ended,hp,shards,paused,speed,elapsed,runKit,runDeck,leaks,earned,builtNew};
 chapter=i;runMode=mode;
 if(isRempart(i)){
  const mission=remparts[regionOf(i)];path=mission.path;branch=mission.branch||null;pads=mission.pads;core=path.at(-1);
 }else{
 path=[grovePath,shorePath,astralPath,meridianPath,frostPath,clockPath][i];branch=i===2?astralRight:i===3?meridianBranch:i===4&&mode==='expert'?frostShortcut:i===5?clockBranch:null;pads=[grovePads,shorePads,astralPads,meridianPads,frostPads,clockPads][i];core=[[885,198],[876,337],[885,320],[892,307],[888,315],[877,399]][i];
 }
 waves=mode==='expert'?expertWaves[i]:chapterWaves[i];advice=isRempart(i)?waves.map(()=> ''):[groveAdvice,shoreAdvice,astralAdvice,meridianAdvice,frostAdvice,clockAdvice][i];startShards=startFor(i,mode);route();forest();
 const save=(mode==='expert'?expertRuns:runs)[i];reset();
 if(save&&!save.ended){
   ({towers,enemies,bolts,pending,wave,active,ended,hp,shards,paused,speed,elapsed,runKit,runDeck,leaks,earned,builtNew}=save);
   ui();
 }
 play();
}
by('play').addEventListener('click',()=>briefing(chapter,by('play'),false,runMode));
['one','two','three','four','five','six'].forEach((key,i)=>by('chapter-'+key).addEventListener('click',()=>updateMap(i)));
by('map-mission-1').addEventListener('click',()=>updateMap(regionOf(mapChapter)));
by('map-mission-2').addEventListener('click',()=>updateMap(regionOf(mapChapter)+6));
by('map-go').addEventListener('click',()=>briefing(mapChapter,by('chapters-button')));
by('map-expert').addEventListener('click',()=>briefing(mapChapter,by('chapters-button'),false,'expert'));
by('map-order').addEventListener('click',()=>orderOpen(mapChapter,by('chapters-button')));
by('brief-order').addEventListener('click',()=>orderOpen(briefChapter,menuOpener||by('play'),briefMode));
by('collection-button').addEventListener('click',()=>orderOpen(chapter,by('collection-button'),runMode));
by('journal-button').addEventListener('click',()=>frontModal('challenges',by('journal-button')));
by('order-button').addEventListener('click',()=>orderOpen(orderChapter,menuOpener||by('collection-button'),orderMode));
by('order-chapter').addEventListener('click',()=>toggleChapterPicker(by('order-choices').hidden));
for(let i=0;i<chapterWaves.length;i++)by('pick-'+i).addEventListener('click',()=>{orderChapter=i;orderMode='normal';orderUI();toggleChapterPicker(false);by('order-chapter').focus();});
by('challenges-button').addEventListener('click',()=>frontModal('challenges',by('journal-button')));
by('order-reset').addEventListener('click',()=>{const ok=saveDeck(orderChapter,baseDeck(orderChapter));orderUI(ok?'Deck d’origine rétabli.':'Deck d’origine rétabli pour cet onglet.');});
by('order-go').addEventListener('click',()=>briefing(orderChapter,menuOpener||by('collection-button'),false,orderMode));
for(const key of orderKeys)by('inspect-'+key).addEventListener('click',()=>{inspectTower=key;workshopUI();});

 by('chapters-button').addEventListener('click',()=>frontModal('chapters',by('chapters-button')));
 by('options-button').addEventListener('click',()=>frontModal('options',by('options-button')));
 by('workshop-button').addEventListener('click',()=>frontModal('workshop',menuOpener||by('collection-button')));
 by('end-workshop').addEventListener('click',()=>{home();orderChapter=chapter;orderMode=runMode;frontModal('workshop',by('collection-button'));});
 by('end-map').addEventListener('click',()=>{home();mapChapter=chapter;frontModal('chapters',by('chapters-button'));});
 by('lexicon-button').addEventListener('click',()=>frontModal('lexicon',by('journal-button')));
 by('brief-go').addEventListener('click',()=>{if(panelType==='brief')selectChapter(briefChapter,briefMode)});
 by('front-close').addEventListener('click',closeFrontModal);
 by('front-overlay').addEventListener('click',e=>{if(e.target===by('front-overlay'))closeFrontModal()});
 by('home').addEventListener('click',home);by('end-home').addEventListener('click',home);
 by('sound').addEventListener('click',()=>{soundOn=!soundOn;storeOptions();settingsUI()});
 by('damage').addEventListener('click',()=>{damageOn=!damageOn;if(!damageOn){for(const f of damageFloats)f.live=false;damageFloats=[];}storeOptions();settingsUI()});
 by('motion').addEventListener('click',()=>{reduceMotion=!reduceMotion;storeOptions();settingsUI()});
 by('splash-enter').addEventListener('click',enterFront);
 settingsUI();
let audio=null,lastTone=0;
function enterFront(){
 if(by('splash').hidden)return;
 by('splash').hidden=true;by('front').hidden=false;by('play').focus();
 musicalSign('opening');
}
function musicalSign(which){
 if(!soundOn||document.hidden)return;
 try{
  unlockAudio();if(!audio||audio.state==='closed')return;const start=audio.currentTime;
  const notes=which==='opening'?[147,220,294,370,440]:which==='win'?[294,370,440,587]:[294,220,147];
  for(let i=0;i<notes.length;i++){
   const at=start+i*.095, o=audio.createOscillator(),v=audio.createGain();o.type=i%2?'triangle':'sine';o.frequency.value=notes[i];
   v.gain.setValueAtTime(.0001,at);v.gain.exponentialRampToValueAtTime(.035,at+.08);
   v.gain.exponentialRampToValueAtTime(.0001,at+1.04);o.connect(v);v.connect(audio.destination);o.start(at);o.stop(at+1.05);
  }
 }catch{}
}
function unlockAudio(){
 if(!soundOn)return;
 try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{});}catch{}
}
function chime(){
 if(!soundOn)return;
 try{unlockAudio();if(!audio)return;const at=audio.currentTime;if(at-lastTone<.04&&lastTone)return;lastTone=at;[440,660].forEach((freq,i)=>{const o=audio.createOscillator(),v=audio.createGain();o.type='sine';o.frequency.value=freq;v.gain.setValueAtTime(.0001,at);v.gain.exponentialRampToValueAtTime(.027,at+.025+i*.025);v.gain.exponentialRampToValueAtTime(.0001,at+.34+i*.046);o.connect(v);v.connect(audio.destination);o.start(at);o.stop(at+.51);});}catch{}
}
const lastSfx=Object.create(null);
let sfxNoise=null,sfxBus=null;
function battleSfx(kind,flavor='classic'){
 if(!soundOn||!audio||audio.state!=='running'||paused||menuOpen||document.hidden)return;
 try{
  const at=audio.currentTime, gap={lanterne:.12,critical:.20,prisme:.23,obelisque:.24,orage:.22,sceau:.32,core:.35,boss:.55}[kind];
  if(gap==null||at-(lastSfx[kind]??-Infinity)<gap)return;lastSfx[kind]=at;
  if(!sfxBus){
    sfxBus=audio.createDynamicsCompressor();sfxBus.threshold.value=-19;sfxBus.ratio.value=7;sfxBus.connect(audio.destination);
  }
  function tone(type,from,to,secs,volume,offset=0){
    const t=at+offset,o=audio.createOscillator(),v=audio.createGain();o.type=type;
    o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+secs);
    v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(volume,t+.008);v.gain.exponentialRampToValueAtTime(.0001,t+secs);
    o.connect(v);v.connect(sfxBus);o.start(t);o.stop(t+secs+.012);
  }
  function grit(from,to,secs,volume){
    if(!sfxNoise){
      sfxNoise=audio.createBuffer(1,Math.ceil(audio.sampleRate*.70),audio.sampleRate);
      const data=sfxNoise.getChannelData(0);let q=9127;
      for(let j=0;j<data.length;j++){q=(1664525*q+1013904223)>>>0;data[j]=(q/4294967296)*2-1}
    }
    const source=audio.createBufferSource(),f=audio.createBiquadFilter(),v=audio.createGain();
    source.buffer=sfxNoise;f.type='lowpass';f.frequency.setValueAtTime(from,at);f.frequency.exponentialRampToValueAtTime(to,at+secs);
    v.gain.setValueAtTime(.0001,at);v.gain.exponentialRampToValueAtTime(volume,at+.008);v.gain.exponentialRampToValueAtTime(.0001,at+secs);
    source.connect(f);f.connect(v);v.connect(sfxBus);source.start(at);source.stop(at+secs+.012);
  }
  if(kind==='lanterne'){tone('triangle',1080,535,.075,.042);tone('sine',1550,840,.102,.016);}
  else if(kind==='critical'){tone('triangle',730,140,.18,.11);tone('sine',128,52,.28,.13);grit(4600,550,.26,.12);}
  else if(kind==='prisme'){const f=flavor==='deep'?200:flavor==='wide'?410:298;tone('sine',f,f*.63,.29,.061);tone('triangle',f*2.03,f*1.05,.17,.028,.018);}
  else if(kind==='obelisque'){tone('triangle',410,118,.19,.076);tone('sine',146,73,.22,.061);grit(2100,480,.15,.048);}
  else if(kind==='orage'){tone('triangle',920,388,.14,.060);tone('sine',510,290,.10,.018,.024);grit(5700,1600,.11,.041);}
  else if(kind==='sceau'){tone('sine',180,66,.26,.083);tone('triangle',490,205,.14,.019,.016);grit(1700,320,.16,.046);}
  else if(kind==='core'){tone('sine',205,72,.25,.107);grit(730,170,.15,.035);}
  else {tone('sine',124,37,.55,.18);tone('triangle',260,58,.38,.07);grit(3900,170,.54,.15);}
 }catch{/* Le jeu reste jouable si le lecteur ne fournit pas Web Audio. */}
}
const clickable=pads.map(([x,y],i)=>{
 const b=document.createElement('button');b.type='button';b.className='spot';b.style.left=(x/W*100)+'%';b.style.top=(y/H*100)+'%';b.addEventListener('click',()=>{if(blockedPad(i))return;selected=i;choice=null;ui()});by('spots').append(b);return b;
});
function layout(force){
 const el=by('spots');
 if(!el.getBoundingClientRect)return;
 const r=el.getBoundingClientRect(),isTall=innerHeight>innerWidth;
 if(force||isTall!==portrait){portrait=isTall;canvas.width=portrait?H:W;canvas.height=portrait?W:H;forest();}
 const scale=Math.min(r.width/canvas.width,r.height/canvas.height);
 const dx=(r.width-canvas.width*scale)*.5,dy=(r.height-canvas.height*scale)*.5;
 pads.forEach(([x,y],i)=>{
  clickable[i].style.left=(dx+(portrait?H-y:x)*scale)+'px';
  clickable[i].style.top=(dy+(portrait?x:y)*scale)+'px';
 });
}
function deselect(){selected=null;choice=null;ui()}
by('close').addEventListener('click',deselect);
if(typeof window.addEventListener==='function'){
 window.addEventListener('resize',()=>layout(false),{passive:true});
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){if(panelType){closeFrontModal();return}if(!menuOpen){if(selected!==null)deselect();else home()}}
  if(e.key==='Tab'&&panelType){
    const section=by(panelType);
    const tabs=panelType==='order'||panelType==='workshop'?by('collection-tabs'):panelType==='challenges'||panelType==='lexicon'?by('journal-tabs'):null;
    const c=[by('front-close'),...Array.from(tabs?.querySelectorAll('button')??[]),...Array.from(section?.querySelectorAll('button:not(:disabled),summary,[href]')??[]).filter(el=>el.getClientRects().length>0)];
    const i=c.indexOf(document.activeElement);
    if(i<0){e.preventDefault();c[0].focus()}
    else if((e.shiftKey&&i===0)||(!e.shiftKey&&i===c.length-1)){e.preventDefault();c[e.shiftKey?c.length-1:0].focus()}
  }
 });
 by('stage').addEventListener('click',e=>{if(e.target===canvas)deselect()});
}
function reset(){
 for(const f of damageFloats)f.live=false;damageFloats=[];
 towers=Array(pads.length).fill(null);enemies=[];bolts=[];pending=[];selected=null;choice=null;wave=0;active=false;ended=false;paused=false;speed=1;elapsed=0;hp=20;shards=startShards;runKit=kit();runDeck=decks[chapter].slice();builtNew={orage:false,sceau:false};leaks=types.map(()=>0);earned=0;
 by('curtain').hidden=true;ui();draw(0);
}
function fmt(n,decimals=2){return String(Number(n.toFixed(decimals))).replace('.',',')}
function towerStats(key,lv,i){
 const def=defs[key], load=(!isRempart(chapter)&&(key==='orage'||key==='sceau'))?{}:(runKit[key]||{});
 if(key==='miroir')return mirrorStats(lv);
 return {range:(prismRange(def,lv)+(key==='vigie'?(load.reach||0)*T:0))*(1+mirrorBonus(i,'reach')),chain:def.chain?.[lv],jump:key==='orage'?76+(load.jump||0):0,burst:key==='sceau'?(def.burst[lv]+(load.burst||0))*T:0,charge:def.charge?.[lv],priority:def.priority?def.priority[lv]+(load.priority||0):0,mark:def.mark?def.mark[lv]+(load.mark||0):0,markLife:def.markLife?def.markLife[lv]+(load.markLife||0):0,
   rate:def.rate[lv]*(1+(load.rate||0))*(1+mirrorBonus(i,'cadence')),
   damage:def.damage[lv]*(1+(load.damage||0)),
   crit:load.crit?1+load.crit:key==='obelisque'&&lv===2?1.75:1,
   slow:def.slow?def.slow[lv]+(load.slow||0):0,
   duration:def.duration?def.duration[lv]:0
 };
}
function statRows(key,lv,i){
 const a=towerStats(key,lv,i), b=lv<2?towerStats(key,lv+1,i):null;
 const rows=[], add=(title,k,format)=>{const prev=format(a[k]??0),next=b?format(b[k]??0):'';
   rows.push([title,prev,next]);};
 add(key==='miroir'?'Rayon du halo':'Portée','range',v=>fmt(v/T)+' cases');
 if(key==='miroir'){
   add('Rayon du soutien','aura',v=>fmt(v/T)+' cases');
   add('Portée des alliées','shareRange',v=>'+'+fmt(v*100,1)+' %');
   add('Cadence des alliées','shareRate',v=>'+'+fmt(v*100,1)+' %');
 }else{
   add('Dégâts de base','damage',v=>fmt(v,1));
   add('Cadence','rate',v=>fmt(v)+' / s');
   if(a.chain){add('Cibles en chaîne','chain',v=>fmt(v));add('Distance de rebond','jump',v=>fmt(v/T)+' case');}
   if(a.burst)add('Zone du piège','burst',v=>fmt(v/T)+' case');
   if(a.charge)add('Recharge maximale','charge',v=>'×'+fmt(v));
   if(a.priority)add('Tir contre Tisseur','priority',v=>'×'+fmt(v));
   if(a.mark){add('Dégâts alliés','mark',v=>'+'+fmt(100*v)+' %');add('Durée de marque','markLife',v=>fmt(v)+' s');}
   if(a.crit>1||b?.crit>1){
     const critical=v=>v.crit>1?fmt(v.damage*v.crit,1):'—';
     rows.push(['Critique (1 tir sur 4)',critical(a),b?critical(b):'']);
   }
   if(a.slow){add('Ralentissement','slow',v=>fmt(v*100,1)+' %');add('Durée','duration',v=>fmt(v,1)+' s');}
 }
 return rows;
}
let lastStatSignature='';
function showStats(p){
 const panel=by('tower-stats');
 panel.hidden=!p;
 if(!p){lastStatSignature='';return;}
 const rows=statRows(p.key,p.lv,selected),signature=JSON.stringify(rows);
 if(signature===lastStatSignature)return;lastStatSignature=signature;
 by('stat-heading').textContent=p.lv<2?'Niveau '+(p.lv+1)+' → '+(p.lv+2):'Niveau 3 · maximal';
 const list=by('stat-rows');list.textContent='';
 for(const [label,a,b] of rows){
   const row=document.createElement('div'), term=document.createElement('dt'),data=document.createElement('dd');
   term.textContent=label;data.textContent=b&&a!==b?a+' → '+b:a;row.append(term);row.append(data);list.append(row);
 }
}
function ui(){
 by('stage-title').textContent=missionName(chapter)+(runMode==='expert'?' · Expert':'');by('end-chapter').textContent=by('stage-title').textContent;
 const count=runDeck.length;by('builds').classList.toggle('four',count===4);
 by('prism-style').textContent=runKit.prisme.key==='classic'?'Ralentit · 75 ✦':specs[runKit.prisme.key].name+' '+runKit.prisme.rank+' · 75 ✦';
 by('lantern-style').textContent=runKit.lanterne.key==='classic'?'Tir rapide · 50 ✦':specs[runKit.lanterne.key].name+' '+runKit.lanterne.rank+' · 50 ✦';
 by('shards').textContent=Math.floor(shards);by('hp').textContent=hp;by('count').textContent=wave+' / '+waves.length;
 const p=selected===null?null:towers[selected];
 by('panel').hidden=selected===null||ended;by('guide').hidden=selected!==null||active||wave>0||ended;
 clickable.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===selected));b.setAttribute('aria-label','Socle '+(i+1)+(towers[i]?' : '+defs[towers[i].key].name:' : vide'));b.disabled=ended||blockedPad(i);if(blockedPad(i))b.setAttribute('aria-label','Socle '+(i+1)+' : gelé en Expert');});
 by('builds').hidden=!!p;by('actions').hidden=!p;showStats(p);
 if(p){by('hint').textContent=defs[p.key].name+' · Niveau '+(p.lv+1);
   const more=defs[p.key].up[p.lv];by('upgrade').disabled=ended||!more||shards<more;by('upgrade').textContent=more?'Améliorer · '+more+' ✦':'Niveau maximal';
   by('sell').textContent='Revendre · '+Math.floor(p.spent*.7)+' ✦';}
 else by('hint').textContent=selected===null?'Choisis un socle marqué + sur la carte.':choice?(chapter===1?'Le tracé clair indique ce que la tour couvre. Touche à nouveau pour poser.':'Vérifie la portée, puis touche à nouveau la tour pour poser.'):'Socle '+(selected+1)+' : choisis ta tour.';
 for(const key of Object.keys(defs)){
  const b=by(key),name=defs[key].name, bName=b.querySelector('b');
  b.hidden=!canBuild(key); b.disabled=selected===null||!!p||ended||shards<defs[key].cost||!canBuild(key);b.setAttribute('aria-pressed',String(choice===key));bName.textContent=choice===key?'Poser '+name.toLowerCase():name;
 }
 by('forecast').textContent=active?(paused?'PARTIE EN PAUSE':'VAGUE EN COURS'):'PROCHAINE VAGUE';
 by('next').textContent=ended?'Fin de partie.':active?((pending.length+enemies.length)+' ombre(s) restantes'):forecastText(wave);
 const boss=active&&chapter>=2?enemies.find(e=>[4,6,8,10].includes(e.k)):null,links=boss?shieldGuards(boss).length:0;
 const note=boss?.k===8?'Gel de proximité : '+Math.max(0,Math.ceil(boss.pulseTimer??2.3))+' s':boss?.k===10?'Horloge résistante aux '+(boss.phaseArc?'arcanes':'impacts')+' · '+Math.max(1,Math.ceil(3.2-(boss.clockAge||0)%3.2))+' s':boss?.k===6&&boss.armorTime>0?'Cuirasse active · '+Math.ceil(boss.armorTime)+' s':boss?.k===6&&boss.exposed>0?'Cuirasse ouverte · dégâts amplifiés':links?'Bouclier · '+links+' lien'+(links===1?'':'s')+' à briser':!active&&!ended?advice[wave]:'';by('wave-note').textContent=note;by('wave-note').hidden=!note;
 by('launch').disabled=ended||active;by('launch').textContent=ended?'Partie terminée':active?'Vague '+wave+' en cours':'Lancer la vague '+(wave+1);
 by('pause').disabled=!active||ended;by('pause').textContent=paused?'▶':'Ⅱ';by('pause').setAttribute('aria-label',paused?'Reprendre':'Mettre en pause');
 by('speed').textContent='×'+speed;by('speed').setAttribute('aria-pressed',String(speed===2));by('speed').disabled=ended;
}
for(const key of Object.keys(defs))by(key).addEventListener('click',()=>{
 const def=defs[key];if(!canBuild(key)||selected===null||towers[selected]||ended||shards<def.cost)return;
 if(choice!==key){choice=key;ui();return}
 shards-=def.cost;if(chapter===3&&Object.hasOwn(builtNew,key))builtNew[key]=true;towers[selected]={key,lv:0,spent:def.cost,cd:0};deselect();chime();
});
by('upgrade').addEventListener('click',()=>{const p=towers[selected];if(!p||ended)return;const cost=defs[p.key].up[p.lv];if(!cost||shards<cost)return;p.lv++;p.spent+=cost;shards-=cost;chime();ui()});
by('sell').addEventListener('click',()=>{const p=towers[selected];if(!p||ended)return;shards+=Math.floor(.7*p.spent);towers[selected]=null;deselect()});
by('launch').addEventListener('click',()=>{
 if(active||ended)return;
 pending=waves[wave].flatMap(([k,num,interval,delay,lane=0])=>Array.from({length:num},(_,i)=>({k,lane,at:delay+interval*i}))).sort((a,b)=>a.at-b.at);elapsed=0;wave++;active=true;paused=false;selected=null;choice=null;chime();ui();
});
by('pause').addEventListener('click',()=>{if(active&&!ended){paused=!paused;ui()}});
by('speed').addEventListener('click',()=>{speed=speed===1?2:1;ui()});
by('restart').addEventListener('click',()=>{home();briefing(chapter,by('play'),true,runMode)});
let immersive=false;
function refreshFullscreen(){
 const full=!!(document.fullscreenElement||document.webkitFullscreenElement);
 by('stage').classList.toggle('immersive',immersive||full);
 by('full').setAttribute('aria-pressed',String(immersive||full));
 by('full').setAttribute('aria-label',immersive||full?'Quitter le plein écran':'Plein écran');
 if(!menuOpen){layout(false);draw(n);}
}
by('full').addEventListener('click',async()=>{
 const root=document.documentElement;
 const full=document.fullscreenElement||document.webkitFullscreenElement;
 if(full){
   try{const leave=document.exitFullscreen||document.webkitExitFullscreen;if(leave)await leave.call(document);}catch{}
   immersive=false;
 }else if(immersive){immersive=false;}
 else{
   const enter=root&&(root.requestFullscreen||root.webkitRequestFullscreen);
   if(enter)try{await enter.call(root);immersive=!(document.fullscreenElement||document.webkitFullscreenElement);}catch{immersive=true;}
   else immersive=true;
 }
 refreshFullscreen();
});
document.addEventListener('fullscreenchange',()=>{if(document.fullscreenElement)immersive=false;refreshFullscreen()});
document.addEventListener('webkitfullscreenchange',()=>{if(document.webkitFullscreenElement)immersive=false;refreshFullscreen()});

function finish(win){
 ended=true;active=false;paused=false;
 const expert=runMode==='expert',attempt=win?countStars(hp):0;
 by('verdict').textContent=win?'L’aube est à vous':'La clairière s’éteint';
 by('end-score').classList.toggle('expert',expert);by('end-mode').textContent=expert?'Résultat Expert':'Résultat Normal';
 showStars('end-stars',attempt);by('end-stars-label').textContent=attempt+' / 3 étoiles pour cet essai';
 if(!menuOpen)musicalSign(win?'win':'loss');
 by('endnote').textContent=win?waves.length+' vagues dissipées · '+hp+' / 20 cœurs.':'Le Cœur astral est tombé après '+Math.max(0,wave-1)+' / '+waves.length+' vagues terminées.';
 const lost=leaks.map((n,k)=>n?n+' '+(n===1?types[k].name:types[k].plural):'').filter(Boolean);
 by('end-passage').textContent=lost.length?'Ombres passées : '+lost.join(' · '):'Aucune ombre n’a franchi la défense.';
 const main=leaks.map((n,k)=>n*types[k].impact);
 const largest=main.indexOf(Math.max(...main));
 by('end-tip').textContent=win?'':[
  'Essaie de couvrir un virage pour toucher les Murmures plus longtemps.',
  'Un Prisme près de la sortie peut retenir les Feux follets qui dépassent tes tours.',
  chapter===1?'Mets l’Obélisque à portée de plusieurs tronçons, ou ralentis les Colosses pour ouvrir leur carapace.':'Fais se croiser la portée d’un Prisme et d’une Lanterne contre les Colosses.',
  'Couvre la jonction avec un Phare Miroir : sans lui, les Spectres esquivent les tirs.',
  'Un Obélisque sous le halo d’un Phare peut entamer l’Éclipse plus tôt.',
  'Ralentis les Éclaireurs avant leur accélération à mi-vie.',
  'Le Géant est vulnérable juste après sa cuirasse. Concentre les attaques près du croisement.',
  'Les ondes traversent la Carapace polaire.',
  'Éloigne les tours principales du gel de la Matriarche.',
  'Une Vigie peut arrêter les Tisseurs qui protègent la vague.',
  'Varie tes dégâts : l’Horloge résiste par alternance aux impacts et aux arcanes.'
 ][largest];
 by('end-tip').hidden=win;
 by('end-earn').textContent=runMode==='expert'?'Expert : record et insigne séparés.':earned?'Atelier : +'+earned+' marque'+(earned===1?'':'s')+' pour tes nouvelles vagues franchies.':'Atelier : aucune nouvelle marque sur cet essai.';
 by('end-earn').hidden=false;by('end-workshop').hidden=false;
 const r=currentRecords()[chapter],savedStars=starsFor(chapter,runMode);
 by('end-record').textContent='Meilleur en '+(expert?'Expert':'Normal')+' : '+savedStars+' / 3 étoiles · '+(r.hearts?r.hearts+' / 20 cœurs':r.best+' / '+waves.length+' vagues')+'.';
 if(!recordSaved)by('end-record').textContent+=' Stockage indisponible : la progression reste dans cet onglet.';
 by('curtain').hidden=false;ui();by('restart').focus();
}
function update(dt){
 tickDamage(dt);
 bolts.forEach(b=>b.life-=dt);bolts=bolts.filter(b=>b.life>0);
 if(!active||ended)return;
 shards+=dt*(isRempart(chapter)?remparts[region()].income*(runMode==='expert'?.52:1):runMode==='expert'?(chapter===4?2.25:2.55):chapter===1?.7:chapter===3?2.8:chapter>=4?3.05:2);elapsed+=dt;
 while(pending.length&&pending[0].at<=elapsed){const {k,lane}=pending.shift();enemies.push({k,lane,s:0,hp:types[k].hp,max:types[k].hp,slow:0,slowBy:0})}
 for(const e of enemies){
  if(e.k===5&&e.burst>0)e.burst=Math.max(0,e.burst-dt);
  if(e.k===6){
   if(e.armorTime>0){e.armorTime=Math.max(0,e.armorTime-dt);if(e.armorTime===0)e.exposed=2.8;}
   else if(e.exposed>0)e.exposed=Math.max(0,e.exposed-dt);
  }
  if(e.markTime>0)e.markTime=Math.max(0,e.markTime-dt);
  if(e.k===8){
   e.pulseTimer=(e.pulseTimer??2.4)-dt;
   if(e.pulseTimer<=0){e.pulseTimer=5.1;const [px,py]=position(e.s,e.lane);
    towers.forEach((p,i)=>{if(p&&d(px,py,...pads[i])<=125)p.frost=1.4;});
    if(bolts.length<100)bolts.push({x:px,y:py,r:125,max:.5,life:.5,form:'givre'});battleSfx('prisme','wide');
   }
  }
  if(e.k===10){e.clockAge=(e.clockAge||0)+dt;e.phaseArc=Math.floor(e.clockAge/3.2)%2===1;}
  e.s+=types[e.k].speed*T*dt*(e.k===5&&e.burst>0?1.66:e.k===6&&e.armorTime>0?.44:1)*(e.slow>0?1-e.slowBy:1);e.slow=Math.max(0,e.slow-dt);if(e.s>=routeEnd(e.lane)){e.gone=true;battleSfx('core');leaks[e.k]++;hp=Math.max(0,hp-types[e.k].impact)}}
 enemies=enemies.filter(e=>!e.gone);if(!hp){finish(false);return}
 if(region()===5){
   const supports=enemies.filter(e=>e.k===9&&e.hp>0).map(e=>position(e.s,e.lane));
   for(const e of enemies){const u=position(e.s,e.lane);e.warded=e.k!==9&&e.k!==10&&e.k!==3&&supports.some(p=>d(...p,...u)<=87);}
 }
 for(const p of towers)if(p?.frost>0)p.frost=Math.max(0,p.frost-dt);
 const mirrors=chapter>=2?towers.flatMap((p,i)=>p?.key==='miroir'&&!(p.frost>0)?[[...pads[i],mirrorStats(p.lv).range]]:[]):[];
 for(const e of enemies)if(e.k===3){const [x,y]=position(e.s,e.lane);e.seen=mirrors.some(([u,v,r])=>d(u,v,x,y)<=r)}
 for(const key of ['astrolabe','prisme','lanterne','obelisque','orage','sceau','vigie'])for(let i=0;i<towers.length;i++){
  const p=towers[i];if(!p||p.key!==key||p.frost>0)continue;
  p.cd=Math.max(0,p.cd-dt);if(p.key==='sceau')p.powerTime=Math.min(3,(p.powerTime||0)+dt);if(p.cd>0)continue;
  const [x,y]=pads[i], m=towerStats(p.key,p.lv,i),r=m.range;
  let targets=enemies.filter(e=>e.hp>0&&(e.k!==3||e.seen)&&(e.k!==4||(!e.phasePending&&!shieldGuards(e).length))&&d(x,y,...position(e.s,e.lane))<=r).sort((a,b)=>(routeEnd(a.lane)-a.s)-(routeEnd(b.lane)-b.s));
  if(!targets.length)continue;
  let fx=p.key;
  if(p.key==='vigie'){
   const e=targets.find(a=>a.k===9)||targets[0], [u,v]=position(e.s,e.lane);
   hit(e,m.damage*(e.k===9?m.priority:1),false);
   if(bolts.length<100)bolts.push({x:portrait?x-39:x,y:portrait?y:y-39,u,v,max:.26,life:.26,beam:true});
   fx='obelisque';
  } else if(p.key==='astrolabe'){
   const e=targets.find(a=>(a.markTime||0)<.37)||targets[0], [u,v]=position(e.s,e.lane);
   if(!(e.markTime>0)||m.mark>e.markBoost){e.markTime=m.markLife;e.markBoost=m.mark;}
   else if(m.mark===e.markBoost)e.markTime=Math.max(e.markTime,m.markLife);
   hit(e,m.damage,false,false,'mark');
   if(bolts.length<100)bolts.push({x,y,u,v,max:.21,life:.21,arc:true});fx='prisme';
  } else if(p.key==='lanterne'){
   const e=targets[0], [u,v]=position(e.s,e.lane), special=runKit.lanterne;
   p.lanternShots=(p.lanternShots||0)+1;
   const critical=special.key==='crit'&&p.lanternShots%4===0;
   hit(e,m.damage*(critical?m.crit:1),false,critical);
   const quick=special.key==='cadence', flight=critical?.32:quick?.13:.22;if(critical)fx='critical';
   bolts.push({x:portrait?x-24:x,y:portrait?y:y-24,u,v:v-4,max:flight,life:flight,critical,cadence:quick})
  }
  else if(p.key==='obelisque'){
   const e=targets.find(e=>e.k===2||e.k===4||e.k===6||e.k===8||e.k===10)||targets[0], [u,v]=position(e.s,e.lane);
   p.shots=(p.shots||0)+1;const crit=m.crit>1&&p.shots%4===0;hit(e,m.damage*(crit?m.crit:1),true,crit);
   bolts.push({x:portrait?x-39:x,y:portrait?y:y-39,u,v,max:.30,life:.30,beam:true});
   const spec=runKit.obelisque, d1=d(x,y,u,v);
   if(spec?.splash){const next=targets.find(a=>{if(a===e)return false;
     const [a0,b0]=position(a.s,a.lane),d2=d(x,y,a0,b0);
     return d2>d1&&d2-d1<=spec.follow&&Math.abs((u-x)*(b0-y)-(v-y)*(a0-x))/Math.max(1,d1)<=27;
   });if(next){const [a0,b0]=position(next.s,next.lane);hit(next,m.damage*spec.splash,true);bolts.push({x:u,y:v,u:a0,v:b0,max:.22,life:.22,beam:true});}}

  }
  else if(p.key==='orage'){
   let target=targets[0],rx=x,ry=y;
   const hitSet=new Set();
   for(let j=0;target&&j<m.chain;j++){
     hitSet.add(target);const [u,v]=position(target.s,target.lane);
     hit(target,m.damage*(.73**j),false,false,'arc');
     if(bolts.length<100)bolts.push({x:rx,y:ry,u,v,max:.23,life:.23,arc:true});
     rx=u;ry=v;
     const links=isRempart(chapter)?enemies:targets;
     target=null;let jump=m.jump;
     for(const other of links){
       if(hitSet.has(other)||other.hp<=0||(other.k===3&&!other.seen)||(other.k===4&&(other.phasePending||shieldGuards(other).length)))continue;
       const gap=d(u,v,...position(other.s,other.lane));
       if(gap<=jump){target=other;if(!isRempart(chapter))break;jump=gap;}
     }
   }
  } else if(p.key==='sceau'){
   const [u,v]=position(targets[0].s,targets[0].lane),power=1+(m.charge-1)*(p.powerTime/3),blast=m.burst;
   p.powerTime=0;
   for(const e of (isRempart(chapter)?enemies:targets))if(e.hp>0&&(e.k!==3||e.seen)&&(e.k!==4||(!e.phasePending&&!shieldGuards(e).length))&&d(u,v,...position(e.s,e.lane))<=blast)hit(e,m.damage*power,false,false,'arc');
   if(bolts.length<100)bolts.push({x:u,y:v,r:blast,max:.42,life:.42,form:'sceau'});
  }
  else {for(const e of targets){chill(e,m.duration,m.slow);hit(e,m.damage,false,false,'arc')}bolts.push({x,y,r,max:.6,life:.6,form:runKit.prisme.key})}
  battleSfx(fx,runKit.prisme.key);p.cd=1/m.rate;
 }
 if(enemies.some(e=>e.k===4)){
   for(const e of [...enemies])if(e.k===4&&!e.split&&(e.phasePending||e.hp<=e.max/2)){
     e.split=true;e.phasePending=false;battleSfx('boss');
     for(let i=0;i<3;i++){const vitality=56;enemies.push({k:0,guardOf:e,lane:e.lane,s:Math.max(0,e.s-(i+1)*29),hp:vitality,max:vitality,slow:0,slowBy:0});}
   }
   for(const e of enemies)if(e.k===4&&e.split&&!e.shieldBroken&&!shieldGuards(e).length){
     e.shieldBroken=true;battleSfx('obelisque');const [x,y]=position(e.s,e.lane);bolts.push({x,y,r:68,max:.62,life:.62,form:'wide'});
   }
 }

 enemies=enemies.filter(e=>{if(e.hp>0)return true;shards+=chapter===1?[5,6,15][e.k]:types[e.k].reward;return false});
 if(!pending.length&&!enemies.length){active=false;paused=false;chronicle();if(wave===waves.length){if(chapter===3&&builtNew.orage&&builtNew.sceau)markMixedWin();finish(true);}else ui()}
}
let last=0,n=0,painted=0,lastUi=0;
function frame(at){const dt=last?Math.min(.055,(at-last)/1000):0;last=at;if(!menuOpen&&!paused){update(dt*speed);n+=dt*(reduceMotion?.14:1)}
 if(!menuOpen&&at-painted>=29){draw(n);painted=at}
 if(!menuOpen&&active&&at-lastUi>180){ui();lastUi=at}
 requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!menuOpen&&active&&!paused){paused=true;ui()}});
reset();requestAnimationFrame(frame);
if(typeof Image==='function'){const tree=new Image();tree.onload=()=>{sprite=tree;forest();};tree.src='sapin.webp';}



if(typeof Image==='function'){const tex=new Image();tex.onload=()=>{astralTexture=tex;forest();};tex.src='astral-sol.webp';}

// Décode en arrière-plan et ne rafraîchit le décor qu'une fois le lot chargé.
if(typeof Image==='function'){
 Promise.all(astralArtNames.map(id=>new Promise(resolve=>{
   const img=new Image();
   img.onload=()=>{astralArt[id]=img;resolve();};
   img.onerror=()=>resolve();
   img.src='art/'+id+'.webp';
 }))).then(()=>{forest();});
}
