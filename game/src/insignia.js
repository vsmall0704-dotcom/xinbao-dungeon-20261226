'use strict'
const ui=hud.getContext('2d'),honey='#ffce73',cream='#fff2ca',dark='#100e1a',edge='#774422'
const roman=['','I','II','III','IV']
function at(x,y,k=1,r=0){ui.save();ui.translate(x,y);ui.scale(k,k);ui.rotate(r)}
function done(){ui.restore()}
function paintPath(fill,stroke,width=1){
  if(fill){ui.fillStyle=fill;ui.fill()}
  if(stroke){ui.strokeStyle=stroke;ui.lineWidth=width;ui.stroke()}
}
function poly(points,fill,stroke,width=1,close=true){
  ui.beginPath();ui.moveTo(points[0],points[1])
  for(let i=2;i<points.length;i+=2)ui.lineTo(points[i],points[i+1])
  if(close)ui.closePath()
  paintPath(fill,stroke,width)
}
function line(x,y,X,Y,c,w=1){poly([x,y,X,Y],null,c,w,false)}
function disc(x,y,r,c,s,b=1){ui.beginPath();ui.arc(x,y,r,0,TAU);paintPath(c,s,b)}
function jewel(x,y,w,h,c,s,b=1){poly([x-w,y,x,y-h,x+w,y,x,y+h],c,s,b)}
function plate(x,y,w,h,r,c,s,b=1){
  poly([x+r,y,x+w-r,y,x+w,y+r,x+w,y+h-r,x+w-r,y+h,x+r,y+h,x,y+h-r,x,y+r],c,s,b)
}
function glaze(a,b,...colors){
  let g=ui.createLinearGradient(0,a,0,b)
  colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c))
  return g
}
function gilt(a,b){return glaze(a,b,'#fffab5','#edaa42','#70371c','#ffc66a','#fff1ae')}
function aura(x,y,r,c){
  const g=ui.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,c);g.addColorStop(1,'transparent');disc(x,y,r,g)
}
function label(s,x,y,size,c=cream,serif=false,tracking=0,outline=3){
  ui.font='bold '+size+'px '+(serif?'Georgia,serif':'"Segoe UI",Arial,sans-serif')
  ui.textAlign='center';ui.textBaseline='middle';ui.letterSpacing=tracking+'px'
  if(outline){ui.strokeStyle='#090812';ui.lineWidth=outline;ui.strokeText(s,x,y+1)}
  ui.fillStyle=c;ui.fillText(s,x,y)
}
function portrait(){
  const g=gilt(-41,41)
  disc(0,0,45,dark,g,3)
  disc(0,0,39,glaze(-38,40,'#193651','#080b19','#590e29'),honey)
  for(let s of [-1,1]){
    ui.save();ui.scale(s,1)
    poly([0,-27,17,-20,24,-4,20,19,0,29],s<0?'#7487ab':'#cedff9',dark,1.6)
    poly([0,-25,14,-19,17,-10,0,-14],s<0?'#bbd1ed':'#fcffff')
    poly([0,-7,22,-12,18,9,0,20],dark,honey,1.3)
    poly([4,3,17,-4,14,3,5,7],'#61fbff')
    poly([5,11,20,5,17,20,6,23],s<0?'#9daac8':'#ebf7ff',dark)
    for(let i=2;i>=0;i--)poly([17,-5+i*4,30+i*6,-42+i*11,32+i*3,-21+i*9,23,3+i*4],
      i===0?g:'#e9f6ff',dark,1.45)
    disc(22,1,5,g,dark,1.6)
    poly([0,19,26,10,31,19,0,39],s<0?'#e21b38':'#ad0a32',dark,1.5)
    line(3,26,22,18,'#ff6961',2)
    ui.restore()
  }
  poly([0,-33,5,-9,2,13,0,19,-3,10,-5,-9],g,dark,1.5)
  jewel(0,-10,4,7,'#00ebff',cream)
  jewel(0,35,7,10,g,dark);jewel(0,35,3,5,'#fe243a')
}
function meter(x,y,w,h,amount,total,hp,name){
  at(x,y)
  const k=amount/total
  poly([-19,-3,w+6,-3,w-h*.44+4,h+3,-19,h+3],dark,'#080611',6)
  poly([-19,-3,w+6,-3,w-h*.44+4,h+3,-19,h+3],dark,gilt(-3,h+3),2.6)
  poly([-16,0,w,0,w-h*.44,h,-16,h],hp?'#471226':'#182649')
  ui.clip()
  ui.fillStyle=hp?glaze(0,h,'#ff8862','#fa2336','#c3092e','#90001e','#ff4640'):
    glaze(0,h,'#cfffff','#2bbaff','#096eda','#1c42b3','#34ddff')
  ui.fillRect(-16,0,16+k*w,h)
  line(k*w,0,k*w,h,cream,2)
  for(let i=1;i<6;i++)line(w*i/6,0,w*i/6,4,'#fff3b89a',1.6)
  if(name)label(name,46,h*.47,13,cream,false,1.35,3)
  label(amount+' / '+total,name?w*.65:w*.465,h*.47,hp?15:14,'#fff6e5',false,.5,3)
  done()
}
function skullMark(){
  disc(0,-1,9,cream,dark,2)
  plate(-5,2,10,8,1,cream)
  for(let s of [-1,1]){
    disc(s*3.86,-1,2.75,dark)
    line(s*2,6,s*2,10,dark,1.4)
  }
  jewel(0,3,1.4,2,dark)
}
function vitals(){
  const p=player
  at(67,66)
  meter(34,-28,227,23,ceil(p.hp),p.max,true,'LIFE')
  meter(34,4,208,19,floor(p.mana),80,false,'MANA')
  portrait()
  at(62,45)
  disc(0,0,11,'#a05012',dark,2);disc(0,-1,9,'#ffc02e','#ffec82',1.8)
  jewel(0,-1,4,6,'#d27513',cream)
  label(money,36,0,18,honey,false,.6,4)
  jewel(75,0,2.4,3.3,honey)
  at(99,0);skullMark();done()
  label(kills,129,0,18,cream,false,.3,4)
  done();done()
  if(p.hits>1){
    at(103,166)
    label(p.hits+'×',-30,0,36,honey,true,0,5)
    label('COMBO',38,1,15,cream,false,1,4)
    line(-62,23,76,23,dark,5)
    line(-62,23,-62+138*p.comboTime/1.7,23,honey,2)
    done()
  }
}
function ornament(x,y,extent){
  for(let s of [-1,1]){
    at(x+s*extent,y);ui.scale(s,1)
    poly([0,0,12,-3,76,0,12,3],gilt(-4,4),dark)
    jewel(8,0,6,4,dark,honey)
    done()
  }
}
function heading(){
  const battle=here?.exit&&depth===3&&boss?.hp>0
  at(W/2,0)
  ui.fillStyle=glaze(0,122,'#08070ff0','#09081b9c','transparent')
  poly([-224,0,224,0,173,75,0,121,-173,75],ui.fillStyle)
  ornament(0,27,76)
  label(battle?'PHASE  '+(boss.hp<boss.max*.5?'II':'I'):'FLOOR  '+roman[depth],0,27,16,honey,true,3,4)
  label(battle?'The Last Cantor':theme.name,0,57,29,cream,true,.7,5)
  if(battle){
    at(-185,87);meter(0,-8,384,17,ceil(boss.hp),boss.max,true)
    jewel(-10,1,13,13,dark,honey,2);skullMark()
    done()
    if(boss.wind>0)label(boss.pattern%2?'BELL SLAM':'BOLT FAN',0,120,17,'#ff9b78',false,2,5)
  }else{
    const objective=depth===3?'Slay the Last Cantor':opened()?(onStairs()?'Portal reached':'Find the stair portal'):'Bells rung   '+cleared+' / '+need()
    label(objective,0,86,15,'#ffdc94',false,.67,4)
  }
  done()
}
function stairsMark(){
  for(let i=0;i<3;i++)line(-6+3*i,4-i*4,6,4-i*4,honey,2)
}
function mapKey(x,y,type,text){
  at(x,y)
  if(type===0)plate(-7,-7,14,14,2,'#51392a','#6fffff',2)
  if(type===1)disc(0,0,3.3,'#f5c58c')
  if(type===2)jewel(0,0,4.5,6,'#61fff4')
  if(type===3)stairsMark()
  if(type===4){at(0,0,.68);skullMark();done()}
  ui.font='bold 13px "Segoe UI",Arial,sans-serif';ui.letterSpacing='.1px'
  label(text,12+ui.measureText(text).width/2,0,13,cream,false,.1,2)
  done()
}
function compass(){
  const rooms=dungeon.rooms
  at(W-111,110)
  const gold=gilt(-90,90)
  disc(0,0,89,'#0d0c18e8',dark,4)
  disc(0,0,88,null,gold,2.5)
  for(let i=0;i<64;i++){
    at(0,0,1,i*TAU/64)
    line(0,-86,0,i%4?-83:-78,i%4?'#856039':honey,i%4?1:2)
    done()
  }
  ui.save()
  disc(0,0,79,'#0c101fd9','#99612e');ui.clip()
  for(let j=-6;j<=6;j++){
    line(-80,j*13,80,j*13,'#47546b3c')
    line(j*13,-80,j*13,80,'#47546b3c')
  }
  const xs=rooms.map(r=>r.x),zs=rooms.map(r=>r.z)
  const cx=(min(...xs)+max(...xs))/2,cz=(min(...zs)+max(...zs))/2
  let radius=0
  for(const r of rooms)radius=max(radius,hypot(r.x-cx,r.z-cz))
  const k=min(1.82,67/radius),rect=spacing*k*.69
  const X=x=>(x-cx)*k,Z=z=>(z-cz)*k
  for(const h of dungeon.halls){
    const a=h.a,b=h.b
    if(!a.seen&&!b.seen)continue
    line(X(a.x),Z(a.z),X(b.x),Z(b.z),'#c3a66c',7)
    line(X(a.x),Z(a.z),X(b.x),Z(b.z),'#564938',4)
  }
  for(const r of rooms){
    const x=X(r.x),z=Z(r.z),visible=r.seen||r.exit||r.doors.some(a=>a?.seen)
    if(!visible)continue
    at(x,z)
    plate(-rect/2,-rect/2,rect,rect,3,r===here?'#51392a':r.seen?'#574b45':'#232136',r===here?'#6fffff':r.seen?honey:'#a0886c',r===here?2.3:1.3)
    if(r.exit){
      if(depth===3){at(0,0,.68);skullMark();done()}
      else stairsMark()
    }else if(r.cleared)jewel(0,0,4,5,'#61fff4')
    else if(!r.seen)disc(0,0,2.7,'#f5c58c')
    if(r===here)for(const e of r.enemies)if(e.hp>0)disc((e.x-r.x)*k,(e.z-r.z)*k,2.5,'#ff4b3f',dark,1)
    done()
  }
  at(X(player.x),Z(player.z),1,-player.a)
  poly([0,10,-6,-6,0,-3,6,-6],'#45fffd',dark,1.9)
  done();ui.restore()
  for(let i=0;i<4;i++){
    at(0,0,1,PI*i/2)
    const room=here?.doors[i]
    if(room){
      const guide=(depth===3||opened())&&room===here.towardsExit
      poly([-9,-83,0,-98,9,-83,0,-86],guide?'#ffb331':room.cleared?'#61fff4':cream,dark,2)
      if(guide)jewel(0,-78,5,6,honey,dark,1.5)
    }else jewel(0,-88,5,7,dark,gold,2)
    done()
  }
  label('N',0,-73,13,cream,true,0,3)
  plate(-124,101,223,52,9,'#0b0c1ae8','#926237',1.2)
  mapKey(-109,116,0,'Current room');mapKey(-3,116,1,'Unexplored')
  mapKey(-109,138,2,'Cleared')
  if(depth===3)mapKey(-3,138,4,'Boss')
  else mapKey(-3,138,3,'Stairs')
  done()
}
function bladeIcon(){
  at(0,0,1,.76)
  line(0,0,0,26,honey,5)
  poly([0,-29,-6,-17,-4,8,4,8,6,-17],'#55defc',cream,1.8)
  poly([0,-27,-4,-16,-3,6,0,6],'#f0ffff')
  poly([-13,3,-4,5,0,2,4,5,13,3,10,10,-10,10],gilt(3,10),dark,1.4)
  jewel(0,8,4,5,'#43edff',dark);disc(0,24,3.4,honey,dark)
  done()
}
function pulseIcon(){
  for(let i=0;i<8;i++){
    at(0,0,1,i*PI/4)
    jewel(0,-13,3,i%2?9:13,'#6dfdff')
    done()
  }
  disc(0,0,15,null,cream,1.6)
  jewel(0,0,8,14,'#fff','#4be7ff',1.5)
}
function featherIcon(){
  for(let i=0;i<4;i++){
    at(i*2,-13+i*8,.95-i*.11)
    poly([-27,-6,8,-5,25,-14,14,2,4,5],'#6df9d4',dark,1.6)
    poly([-25,-5,9,-4,23,-12,9,-1],'#fff')
    done()
  }
}
function tonicIcon(){
  poly([-6,-17,-6,-7,-13,0,-14,11,-8,17,8,17,14,11,13,0,6,-7,6,-17],
    glaze(-17,18,'#ffb3bf','#ff536c','#cb0027','#83011e'),cream,1.8)
  poly([-11,1,0,0,11,-2,12,9,7,15,-6,15,-12,9],'#ec0032')
  disc(-6,4,3,'white')
  plate(-6,-22,12,8,1,'#975129',honey)
  plate(-9,-17,18,6,2,gilt(-17,-10),dark)
}
function wardIcon(){
  poly([0,-23,18,-14,16,5,9,16,0,22,-9,16,-16,5,-18,-14],gilt(-23,22),dark,2)
  poly([0,-18,13,-11,11,5,0,17,-11,5,-13,-11],glaze(-18,16,'#ca56fb','#4a1387'),cream)
  jewel(0,-2,6,13,'#fbf2ff','#f19dff',1.6)
}
function socket(x,icon,key,action,tint,wait=0,count=''){
  at(x,0)
  plate(-34,-34,68,68,11,dark,'#080713',4)
  plate(-33,-33,66,66,10,dark,gilt(-34,34),2.5)
  plate(-29,-29,58,58,8,'#131324','#97663b',1)
  aura(0,0,35,tint);icon()
  if(wait>0){
    plate(-29,-29,58,58,8,'#070919c7')
    label((ceil(wait*10)/10).toFixed(1)+'s',0,0,18)
  }
  if(count!=='')label(count,18,17,16,cream,false,0,4)
  plate(-27,26,54,20,4,dark,honey)
  label(key,0,36,12,cream,false,.4,1)
  label(action,0,60,14,wait>0?'#ddd5cd':cream,false,.35,4)
  done()
}
function belt(){
  const p=player
  at(W/2,H-84)
  for(let s of [-1,1]){
    at(0,0);ui.scale(s,1)
    for(let i=0;i<3;i++)poly([170,-21+i*13,263-i*19,-16+i*13,186,3+i*11],gilt(-22+i*13,4+i*11),dark,2)
    done()
  }
  plate(-199,-19,398,38,12,dark,honey,2)
  socket(-150,bladeIcon,'LMB','Combo','#0874a8',0,p.chainTime>0?p.chain+'/3':'')
  socket(-50,pulseIcon,'Q','Bell pulse','#126ffe',p.spell,p.spell<=0&&p.mana<30?'30 MP':'')
  socket(50,featherIcon,'SPACE','Dodge','#168c76',p.evade)
  socket(150,tonicIcon,'F','Potion','#ad092f',0,'×'+p.flasks)
  done()
  at(28,H-105)
  plate(-10,-13,188,107,12,'#0b0b1bdb','#ac7641',1.4)
  for(let i=0;i<3;i++){
    const y=i*32+9
    at(14,y,.55);[bladeIcon,wardIcon,tonicIcon][i]();done()
    label(['Sword','Amulet','Potions'][i],75,y,17,cream,true,.4)
    label(['+'+p.steel,'+'+p.ward,p.flasks+' / 5'][i],146,y,17,[honey,'#e2acff','#ffbdb3'][i])
  }
  done()
}
function feedback(){
  const p=player
  if(p.elapsed<10){
    at(W-134,H-70)
    ui.globalAlpha=clamp(10-p.elapsed)
    label('WASD   Move    •    Aim with mouse',0,0,14,cream,false,0,4)
    label(p.elapsed<5?'Hold LMB to chain three cuts':'Dodge through a hit to refresh Q',0,25,14,honey,false,0,4)
    done()
  }
  if(p.echoTime>0||p.dispelTime>0){
    const echo=p.echoTime>0
    label(echo?'PERFECT DODGE':'BELL PULSE',W-141,H-189,19,'#95ffff',true,1.1,5)
    label(echo?((p.restored?'+'+p.restored+' mana':'Mana full')+'   •   Q refreshed'):
      p.blocked+(p.blocked===1?' bolt dispelled':' bolts dispelled'),W-141,H-164,16,cream,false,0,4)
  }
  if(onStairs())label(opened()?'[E]  Descend':'Ring more bells to descend',W/2,H-156,20,honey,true,.3,4)
  else if(p.upgrade){
    const u=p.upgrade
    at(W/2,H-182,1.23)
    ui.globalAlpha=clamp((u.until-time)*4)
    plate(-178,-35,356,70,16,glaze(-35,35,'#242038f5','#080914f5'),gilt(-35,35),2)
    at(-133,0,1.1);aura(0,0,34,u.kind==='steel'?'#11778c':'#8a34cf')
    if(u.kind==='steel')bladeIcon();else wardIcon()
    done()
    label(u.title,22,-11,25,honey,true,.45)
    label(u.effect,22,16,16,cream)
    done()
  }else if(tipTime>0)label(tip,W/2,H-156,19,honey,true,.3,4)
}
function floatingLabels(){
  if(here)for(const e of here.enemies){
    if(e.hp<=0||e.kind===3)continue
    const a=project(e.x,[3.02,3.04,2.16][e.kind],e.z)
    if(a.d<=0||a.y<103&&abs(a.x-W/2)<206)continue
    if(boss&&here===boss.room){
      const head=project(boss.x,3.3,boss.z)
      if(a.d>head.d&&abs(a.x-head.x)<142&&abs(a.y-head.y)<121)continue
    }
    at(a.x,a.y,clamp(13/a.d,.86,1.1))
    plate(-35,-5,70,10,4,dark,dark,2)
    plate(-32,-3,64*e.hp/e.max,6,2,glaze(-3,3,'#ff9981','#f32832','#870323'))
    jewel(-34,0,4,5,e.wind>0?'#ff8821':honey,dark,1.5)
    done()
  }
  const hero=project(player.x,1.38,player.z)
  for(const f of texts){
    const a=project(f.x,f.y+1.27*(1-f.life),f.z)
    let y=a.y-27-f.offset
    if(y<124&&abs(a.x-W/2)<222)continue
    if(f.y===1.56&&abs(a.x-hero.x)<101&&abs(y-hero.y)<113)y=hero.y-124-f.offset
    ui.globalAlpha=clamp(f.life*3.41)
    label(f.text,a.x,y,f.heavy?32:21,'#'+f.c.toString(16).padStart(6,'0'),true,.1,4)
    ui.globalAlpha=1
  }
}
function victorySummary(){
  const p=player,t=floor(p.elapsed),duration=floor(t/60)+'m '+String(t%60).padStart(2,'0')+'s'
  const shade=ui.createLinearGradient(W*.3,0,W,0)
  shade.addColorStop(0,'transparent');shade.addColorStop(.42,'#0807189c');shade.addColorStop(1,'#080718ed')
  ui.fillStyle=shade;ui.fillRect(0,0,W,H)
  at(W*.715,H/2,min(1.08,W/1230))
  plate(-303,-220,606,491,38,glaze(-220,271,'#28162cf2','#0c0d20f5','#140d1ff5'),gilt(-220,271),3)
  plate(-294,-211,588,473,33,null,'#955e35',1.3)
  for(const s of [-1,1]){
    at(0,-221);ui.scale(s,1)
    for(let i=0;i<4;i++){
      at(22,i*12,1-i*.13)
      poly([0,0,174,-55,149,-23,67,5,22,19],gilt(-45,18),dark,2)
      poly([30,2,161,-47,144,-31,56,3],'#fff0b3')
      done()
    }
    done()
    jewel(s*298,13,9,19,gilt(-6,32),dark,2)
    jewel(s*298,13,4,10,'#db2152')
  }
  at(0,-213,1.29);portrait();done()
  ornament(0,-130,119)
  label('THRONE OF CINDERS',0,-130,16,honey,true,2)
  label('VICTORY',0,-73,72,glaze(-109,-42,'#fffada','#ffdc86','#df8727'),true,4,6)
  label('The Last Cantor has fallen',0,-15,23,cream,true,.45)
  for(const y of [20,126]){
    line(-248,y,248,y,'#916137',1.4)
    for(const x of [-248,0,248])jewel(x,y,7,4,honey,dark)
  }
  for(let i=0;i<3;i++){
    const x=(i-1)*171
    label([kills,p.bells,p.echoes][i],x,63,43,i===2?'#89f5ff':honey,true)
    label(['Slain','Bells rung','Perfect dodges'][i],x,99,16,cream,false,.45)
  }
  label('Best combo  '+p.best+'×     •     Chests  '+p.chests+'     •     Time  '+duration,0,155,17,cream)
  label('Sword +'+p.steel+'      Amulet +'+p.ward+'      Gold '+money+'      Seed '+seed,0,191,15,honey)
  plate(-166,232,332,56,14,gilt(232,288),dark,2)
  plate(-162,236,324,48,12,glaze(236,284,'#b23141','#570d26'),honey,1.5)
  label('NEW DESCENT',0,260,22,cream,true,2)
  label('Click or Enter to play again',0,316,15,cream,false,.4,4)
  done()
}
function overlay(){
  const title=state==='title',lost=state==='defeat',mid=H/2
  at(W/2,mid)
  ui.fillStyle='#07071383';ui.fillRect(-W/2,-mid,W,H)
  plate(-324,-243,648,486,36,'#0b0e1cf2',gilt(-245,245),2.5)
  plate(-315,-234,630,468,32,null,'#926237')
  at(0,-221,1.14);portrait();done()
  ornament(0,-143,152)
  label(title?'KNIGHT OF LAST LIGHT':theme.name.toUpperCase(),0,-143,16,honey,true,3)
  label(title?'SUNDERBELL':lost?'Bellfallen':'Paused',0,-87,title?57:50,cream,true,2.1,5)
  label(lost?'Floor '+roman[depth]+'    •    '+kills+' slain    •    '+money+' gold':
    'Clear rooms to ring the bells. Hunt the Last Cantor.',0,-32,18,honey,true,.2)
  if(title||state==='paused'){
    label('WASD   Move      •      Mouse   Aim      •      Hold LMB   Cut',0,18,16)
    label('Space   Dash      •      Q   Bell pulse      •      F   Drink',0,52,16)
    label('E   Descend      •      B   Fortify (60 gold)      •      Esc   Pause',0,86,16)
  }else{
    label('Dash through a hit to recharge your bell.',0,36,20,cream,true)
    label('Seed  '+seed,0,83,14,honey)
  }
  plate(-164,125,328,54,13,gilt(125,179),dark,2)
  plate(-160,129,320,46,11,glaze(129,175,'#aa2e32','#500d25'),honey,1.5)
  label(title?'BEGIN DESCENT':lost?'NEW DESCENT':'RESUME',0,152,21,cream,true,1.6)
  label('Click or Enter     •     M   Sound '+(muted?'off':'on'),0,207,14,honey)
  done()
}
function renderInterface(){
  ui.setTransform(hud.width/W,0,0,hud.height/H,0,0)
  ui.clearRect(0,0,W,H);ui.lineJoin='round'
  const v=ui.createRadialGradient(W/2,H*.496,H*.251,W/2,H*.51,W*.654)
  v.addColorStop(0,'transparent');v.addColorStop(.6,'#06071835');v.addColorStop(1,player.hit>0?'#b2091cc7':'#030313df')
  ui.fillStyle=v;ui.fillRect(0,0,W,H)
  ui.fillStyle=glaze(0,143,'#050411be','transparent');ui.fillRect(0,0,W,143)
  ui.fillStyle=glaze(H-115,H,'transparent','#040417b3');ui.fillRect(0,H-115,W,115)
  if(state==='title'){overlay();return}
  if(state==='victory'){victorySummary();return}
  floatingLabels();vitals();compass();heading();belt();feedback()
  if(muted)label('M  •  Muted',93,H-135,14,honey)
  if(state!=='play')overlay()
}
