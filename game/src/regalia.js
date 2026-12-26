'use strict'
const ctx=hud.getContext('2d')
const ink='#0a0a14',goldLeaf='#ecc47b',umber='#86522a',ivory='#fff0c7',teal='#59efff'
const serif='Georgia, "Times New Roman", serif',sans='"Trebuchet MS", Arial, sans-serif'
function layer(x,y,scale=1,angle=0){
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.rotate(angle)
}
function end(){ctx.restore()}
function grad(x,y,x2,y2,...colors){
  let a=ctx.createLinearGradient(x,y,x2,y2)
  colors.forEach((s,i)=>a.addColorStop(i/(colors.length-1),s))
  return a
}
function fillStroke(c,s,b){
  if(c){ctx.fillStyle=c;ctx.fill()}
  if(s){ctx.lineWidth=b;ctx.strokeStyle=s;ctx.stroke()}
}
function path(points,c,s,b=1,closed=true){
  ctx.beginPath();ctx.moveTo(points[0],points[1])
  for(let i=2;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1])
  if(closed)ctx.closePath()
  fillStroke(c,s,b)
}
function line(x,y,X,Y,c,w=1){path([x,y,X,Y],null,c,w,false)}
function dot(x,y,r,c,s,b=1){
  ctx.beginPath();ctx.arc(x,y,r,0,TAU);fillStroke(c,s,b)
}
function diamond(x,y,r,c,s,b=1){
  path([x-r,y,x,y-r,x+r,y,x,y+r],c,s,b)
}
function oct(x,y,w,h,k,c,s,b=1){
  path([x+k,y,x+w-k,y,x+w,y+k,x+w,y+h-k,x+w-k,y+h,x+k,y+h,x,y+h-k,x,y+k],c,s,b)
}
function word(str,x,y,sz,c=ivory,font=serif,bold=true,edge=3,space=0){
  ctx.save()
  ctx.font=(bold?'bold ':'')+sz+'px '+font
  ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.letterSpacing=space+'px';ctx.lineJoin='round'
  if(edge){ctx.strokeStyle='#080713dc';ctx.lineWidth=edge;ctx.strokeText(str,x,y)}
  ctx.fillStyle=c;ctx.fillText(str,x,y);end()
}
function halo(x,y,r,c){
  let g=ctx.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,g)
}
function goldTrim(y,h){return grad(0,y,0,y+h,'#fff8bc','#ce8936','#79411d','#ffe092')}
function knightsVisage(){
  let steel=grad(-18,-24,13,22,'#f8fbff','#8191aa','#3c4d70','#101423')
  path([-17,10,-20,0,-19,-14,-11,-23,0,-26,12,-23,19,-14,20,0,15,16,0,25],steel,ink,2)
  path([-18,-7,0,-1,18,-7,16,1,0,12,-16,1],ink,goldLeaf,1)
  for(let s of [-1,1]){
    layer(0,0);ctx.scale(s,1)
    path([2,2,16,-3,8,4,3,5],teal)
    path([2,8,17,1,16,14,3,24],steel,'#bbcce0',1)
    path([18,4,27,-2,22,-2,32,-10,25,-8,32,-23,17,-11],goldTrim(-21,25),umber)
    path([18,4,28,-16,17,-5],ivory)
    for(let j=0;j<3;j++)line(5+4*j,11-j*2,5+4*j,18-j*3,ink,2)
    path([0,34,0,24,14,16,28,12,37,27,24,39],wineGradient(),goldLeaf,1)
    end()
  }
  path([-4,-25,3,-37,14,-42,31,-35,37,-22,26,-29,8,-26,3,-19],wineGradient(),ink,1)
  path([0,-32,5,-18,2,3,0,23,-3,3,-5,-18],goldTrim(-27,45),umber)
  diamond(0,-12,4,teal,ink)
}
function wineGradient(){return grad(0,-34,10,34,'#ff4e35','#720e25','#c41229')}
function vitalityBar(y,w,value,total,health){
  layer(0,y)
  let h=health?23:18,k=8
  const shape=[0,-h/2,w,-h/2,w-k,h/2,0,h/2]
  path(shape,ink,ink,7)
  path(shape,'#211721',goldTrim(-h/2,h),3)
  let v=43+(w-48)*clamp(value/total)
  ctx.save();ctx.beginPath();ctx.rect(0,-h/2,v,h);ctx.clip()
  path([1,2-h/2,w-4,2-h/2,w-k-1,h/2-2,1,h/2-2],
    health?grad(0,-9,0,11,'#ff7456','#eb273b','#a80924','#f03227'):grad(0,-7,0,8,'#83ebff','#1a9aea','#2043ae','#1daded'))
  line(0,3-h/2,w-6,3-h/2,'#fff8d77a',1);end()
  word(Math.ceil(value)+' / '+total,w/2+16,1,health?15:13,'#fff9e2',sans,true,2)
  end()
}
function skullIcon(){
  path([-8,1,-10,-4,-7,-10,0,-12,7,-10,10,-4,8,2,5,4,5,9,-5,9,-5,4],ivory,ink,2)
  for(let s of [-1,1]){
    dot(4*s,-1.5,2.86,ink)
    line(2*s,5,2*s,9,ink,1.5)
  }
  diamond(0,3,1.9,ink)
}
function statusCluster(){
  const p=hero
  layer(64,64)
  vitalityBar(-12,264,p.hp,p.max,true)
  vitalityBar(14,226,p.mp,p.maxMp,false)
  dot(0,0,47,ink,ink,2)
  dot(0,0,44,goldTrim(-43,86),'#ffd283',1.4)
  dot(0,0,40,ink,umber,2)
  ctx.save();ctx.beginPath();ctx.arc(0,0,37,0,TAU);ctx.clip()
  halo(0,-3,42,'#546483');knightsVisage();end()
  dot(0,0,38,null,goldLeaf,1.5)
  for(let i=0;i<8;i++){
    layer(0,0,1,i*PI/4)
    diamond(0,43,i%2?3:5,umber,goldLeaf,1.5);end()
  }
  layer(0,39,.8);path([-13,-4,-11,-10,-5,-13,0,-9,6,-13,12,-10,13,-4,0,10],wineGradient(),goldLeaf,2);end()
  layer(60,46)
  dot(0,0,11,'#dc7b0c',ink,2)
  dot(0,0,8.5,'#ffa617','#fff09a',2)
  diamond(0,0,5,'#fff199','#c56d15')
  word(gold,37,1,19,'#ffe28a',serif,true,4)
  diamond(75,0,2,goldLeaf)
  layer(98,0);skullIcon();end()
  word(kills,128,1,19,ivory,serif,true,4)
  end();end()
}
function filigree(x,y,n){
  for(let s of [-1,1]){
    layer(x,y);ctx.scale(s,1)
    line(n,0,n+83,0,grad(n,0,n+83,0,goldLeaf,'#f8c17500'),1.5)
    path([n,0,n+17,-4,n+35,-3,n+18,-2,n+7,0,n+18,2,n+35,3,n+17,4],goldLeaf)
    diamond(n+2,0,4,ink,goldLeaf)
    end()
  }
}
function destination(){
  layer(W/2,30)
  const king=depth==3&&boss&&boss.hp>0&&(current.exit||hypot(boss.x-hero.x,boss.z-hero.z)<10)
  filigree(0,0,65)
  word('FLOOR '+['','I','II','III'][depth],1,1,15,goldLeaf,serif,true,3,3)
  word(king?'The Hollow King':theme.name,0,31,28,'#fff0c9',serif,true,4,.9)
  if(king){
    let w=370
    path([-w/2-9,59,-w/2,52,w/2,52,w/2+9,59,w/2,66,-w/2,66],ink,goldTrim(51,16),2)
    oct(-w/2,55,w*boss.hp/boss.max,8,2,grad(0,55,0,63,'#ff8862','#d61a26','#8f001b'))
    for(let i=1;i<8;i++)line(-w/2+w*i/8,54,-w/2+w*i/8,64,'#1c050aab',2)
    for(let s of [-1,1])diamond(s*(w/2+4),59,8,'#ad1224',goldLeaf,2)
  }else{
    let task=depth==3?'Hunt the Hollow King':unlocked()?'Reach the descent':'Chambers sealed   '+cleared+' / 3'
    word(task,0,59,14,ivory,sans,true,3,.6)
  }
  end()
}
function cartographersDial(){
  layer(W-112,111)
  dot(0,0,88,'#090914ec',ink,4)
  dot(0,0,87,null,goldTrim(-85,170),3)
  dot(0,0,80,null,'#bc8a48',1)
  for(let i=0;i<48;i++){
    layer(0,0,1,i*PI/24)
    line(0,-85,0,i%6?-82:-78,i%6?umber:ivory,i%6?1:2);end()
  }
  ctx.save();ctx.beginPath();ctx.arc(0,0,79,0,TAU);ctx.clip()
  let minX=0,maxX=0,minZ=0
  for(let r of rooms)if(r.seen||r.exit||r.doors.some(d=>d&&d.seen)){
    minX=min(minX,r.x);maxX=max(maxX,r.x);minZ=min(minZ,r.z)
  }
  let cx=(maxX+minX)/2,cz=minZ/2,unit=min(2.06,147/(hypot(maxX-minX,-minZ)+16))
  ctx.rotate(cameraAngle)
  for(let i=-7;i<=7;i++){
    line(12*i,-82,12*i,82,'#bf916619')
    line(-82,12*i,82,12*i,'#bf916619')
  }
  ctx.translate(-cx*unit,-cz*unit);ctx.scale(unit,unit)
  for(let a of passages)if(a.a.seen||a.b.seen){
    line(a.a.x,a.a.z,a.b.x,a.b.z,'#9d8056',4.2)
    line(a.a.x,a.a.z,a.b.x,a.b.z,'#50443c',2.6)
  }
  for(let r of rooms){
    let near=r.doors.some(d=>d&&d.seen)
    if(!r.seen&&!near&&!r.exit)continue
    let active=r===current
    oct(r.x-r.w,r.z-r.h,2*r.w,2*r.h,2,active?'#856e4f':r.seen?'#554b43':'#201f2c',active?'#ffda84':r.seen?'#c5a878':'#695439',active?1.5:1)
    if(r.clear&&!active)diamond(r.x,r.z,2,teal)
    if(r.exit){
      for(let i=0;i<3;i++)line(r.x-4+i*2,r.z+3-i*3,r.x+4,r.z+3-i*3,goldLeaf,1.65)
    }
    if(!r.seen&&!r.exit)diamond(r.x,r.z,1.4,'#907753')
  }
  for(let e of enemies)if(e.r.seen&&e.hp>0)dot(e.x,e.z,e.type==3?2.6:1.36,'#ff402c','#470713',.5)
  layer(hero.x,hero.z,1/unit,-hero.yaw)
  path([0,9,6,-5,0,-3,-6,-5],'#66faff',ink,1.5)
  end();end()
  for(let j of [1,2,3]){
    layer(0,0,1,PI*.5*j)
    diamond(0,-86,5,umber,goldLeaf,1.4);end()
  }
  word('N',0,-88,17,goldLeaf,serif,true,4)
  end()
}
function swordIcon(){
  ctx.rotate(.71)
  path([0,-28,6,-15,4,9,-4,9,-6,-15],'#c1fbff','#06101e',2)
  path([0,-26,4,-14,3,8,0,9],'#31caf7')
  line(-3,-14,-2,6,'#fff',1.8)
  line(0,9,0,24,umber,6)
  path([-15,5,-7,7,0,5,7,7,15,5,10,12,0,11,-10,12],goldTrim(5,8),ink,1.4)
  diamond(0,10,4,teal,umber);diamond(0,23,4,goldLeaf,ink)
}
function flaskIcon(){
  ctx.rotate(.31)
  oct(-6,-23,12,10,2,'#c58145',ink,2)
  path([-7,-16,-7,-9,-15,-1,-17,11,-9,20,9,20,17,11,15,-1,7,-9,7,-16],'#88294d','#ffdaab',2)
  path([-13,0,12,-2,15,9,8,18,-7,18,-15,10],grad(0,0,0,19,'#ff6d55','#ef0324','#b4002b'))
  oct(-10,-17,20,6,2,goldTrim(-17,6),ink)
  dot(-8,3,3,'#fff');dot(-9,10,1,'#ffcbc3')
}
function aegisIcon(){
  path([0,-23,19,-14,16,7,0,24,-16,7,-19,-14],goldTrim(-23,47),ink,2)
  path([0,-18,14,-11,11,6,0,18,-11,6,-14,-11],grad(-13,-12,13,12,'#9267ff','#392578','#190f47'),ink)
  path([0,-15,7,0,0,13,-7,0],'#c587ff','#fff2b8',2)
  path([0,-11,0,10,-5,0],'#f8cfff')
}
function windIcon(){
  ctx.rotate(-.23)
  for(let i=0;i<4;i++){
    layer(i*3,i*7)
    path([11,-18,-5,-16,-21,-23,-10,-10,5,-7,13,-10],grad(-14,0,8,0,'#e4faff','#69ffb7','#17997c'),ink,1.4)
    end()
  }
  path([21,-18,4,3,14,3,8,22,26,-4,16,-4],ivory,umber)
}
function burstIcon(){
  for(let i=0;i<8;i++){
    layer(0,0,1,i*PI/4)
    path([0,-26,4,-9,0,-3,-4,-9],grad(0,-21,0,-4,'#ffffff','#3efbff','#3672ff'),'#296ed5');end()
  }
  dot(0,0,9,'#fff',teal,3);halo(0,0,25,'#3ddcffab')
}
function itemSlot(x,icon,label,qty,col,cooldown=0){
  layer(x,0)
  oct(-32,-32,64,64,8,ink,'#06050c',4)
  oct(-31,-31,62,62,7,'#171526',goldTrim(-30,60),2)
  oct(-27,-27,54,54,5,grad(0,-28,0,28,'#090815',col+'68','#11111d'),'#72583d')
  halo(0,0,30,col+'6e')
  layer(0,-2,.94);icon();end()
  if(cooldown>0){
    oct(-27,-27,54,54,5,'#080418c2')
    word(cooldown.toFixed(1),0,0,21)
  }
  if(qty)word(qty,19,16,16,ivory,sans,true,3)
  if(label){
    let w=max(25,label.length*8+8)
    oct(-w/2,23,w,18,3,ink,'#ab8454',1)
    word(label,0,33,12,ivory,sans,true,0,.3)
  }
  end()
}
function inventory(){
  layer(W/2,H-65)
  const p=hero
  let back=grad(-320,0,320,0,'#05041200','#080818ed','#070613f9','#080818ed','#05041200')
  oct(-330,-35,660,70,35,back)
  for(let s of [-1,1]){
    layer(0,0);ctx.scale(s,1)
    path([174,-19,264,0,174,19],ink,goldLeaf,1.4)
    path([180,-12,292,-9,228,1,250,4,180,10],goldTrim(-11,23),ink)
    diamond(224,0,8,ink,goldLeaf,1.6);diamond(224,0,4,teal)
    end()
  }
  itemSlot(-151,swordIcon,'LMB',p.weapon>1?'+'+(p.weapon-1):'', '#299cff',p.attackCD>.35?p.attackCD:0)
  itemSlot(-80,burstIcon,'Q','', '#1292ff',p.waveCD)
  itemSlot(-9,windIcon,'SPACE','', '#2ac88e',p.dashCD)
  diamond(35,0,4,goldLeaf)
  itemSlot(80,flaskIcon,'F',String(p.flasks),'#f4223e')
  itemSlot(151,aegisIcon,'ARMOR',p.guard>1?'+'+(p.guard-1):'','#9c54ff')
  end()
}
function battleLabels(){
  for(let e of enemies){
    if(!e.hp||e.type==3||hypot(hero.x-e.x,hero.z-e.z)>11.6)continue
    let [x,y,d]=project(e.x,e.height+.09,e.z)
    if(d<1||y<104&&abs(x-W/2)<200)continue
    let w=clamp(641/d,45,80)
    layer(x,y)
    oct(-w/2-2,-4,w+4,8,3,'#1a0b16',ink,2)
    oct(-w/2,-2.5,w*e.hp/e.max,5,1,grad(0,-2,0,3,'#ff7651','#dc1929','#ad0019'))
    diamond(-w/2-2,0,3,'#f8b858',ink)
    end()
  }
  for(let b of numbers){
    let [x,y]=project(b.x,b.y,b.z)
    layer(x,y);ctx.globalAlpha=clamp(b.life*3)
    word(b.label,0,0,b.large?32:18,'#'+b.c.toString(16).padStart(6,'0'),serif,true,4)
    end()
  }
}
function intermission(){
  let start=mode=='title',paused=mode=='pause',win=mode=='won'
  ctx.fillStyle='#05061487';ctx.fillRect(0,0,W,H)
  layer(W/2,H*.5)
  let backdrop=grad(-465,0,465,0,'#06081200','#090a18eb','#090918fc','#090a18eb','#06081200')
  oct(-480,-257,960,510,89,backdrop)
  filigree(0,-201,80)
  word(start?'THE HOLLOW CROWN':theme.name.toUpperCase(),0,-200,15,goldLeaf,serif,true,2,2)
  let title=start?'CINDERVOW':paused?'PAUSED':win?'CROWN SUNDERED':'VOW BROKEN'
  word(title,1,-128,start?78:62,goldTrim(-160,53),serif,true,7,5)
  word(start||paused?'Seal three chambers on each descent. Slay the Hollow King.':
    'Floor '+depth+'     ·     '+kills+' slain     ·     '+gold+' gold     ·     '+floor(elapsed/60)+'m '+floor(elapsed%60)+'s',
    0,-61,19,ivory,serif,false,3)
  if(start||paused){
    let instructions=[['WASD','Move'],['MOUSE','Aim'],['LMB','Slash'],['SPACE','Dodge'],
      ['Q / RMB','Sunburst'],['F','Heal'],['B','Fortify · 50 gold'],['E','Descend']]
    for(let i=0;i<8;i++){
      let x=(i%4-1.5)*154,y=floor(i/4)*62-10
      word(instructions[i][0],x,y,15,goldLeaf,sans,true,2,1)
      word(instructions[i][1],x,y+22,16,ivory,sans,false)
    }
  }else{
    word(win?'The last ember lives.':'The king keeps his crown.',0,22,28,ivory,serif,false)
  }
  oct(-172,126,344,58,13,grad(0,126,0,183,'#ae3d20','#69131c','#420c17'),goldTrim(126,57),2)
  oct(-167,131,334,48,10,null,'#dd9e58')
  word(start?'ENTER THE VAULT':paused?'RESUME':'RISE AGAIN',0,156,21,ivory,serif,true,2,2)
  word('CLICK  /  ENTER      ·      ESC  PAUSE      ·      M  SOUND '+(muted?'OFF':'ON'),0,215,12,goldLeaf,sans,true,2,1)
  end()
}
function drawInterface(){
  ctx.setTransform(hud.width/W,0,0,hud.height/H,0,0)
  ctx.clearRect(0,0,W,H)
  ctx.fillStyle=grad(0,0,0,185,'#050513e9','#07061470','#08071500');ctx.fillRect(0,0,W,185)
  ctx.fillStyle=grad(0,H,0,H-127,'#040311c9','#05051400');ctx.fillRect(0,H-127,W,127)
  if(mode!='title'){
    if(hero.flash>0){
      let g=ctx.createRadialGradient(W/2,H/2,160,W/2,H/2,W*.59)
      g.addColorStop(0,'#ed000000');g.addColorStop(1,'#ed0000bb')
      ctx.fillStyle=g;ctx.fillRect(0,0,W,H)
    }
    battleLabels();statusCluster();destination();cartographersDial();inventory()
    if(gateHint||noticeTime>0)word(gateHint||notice,W/2,H-144,20,ivory,serif,true,5)
    if(muted)word('MUTED',60,H-28,12,goldLeaf,sans)
  }
  if(mode!='play')intermission()
}
