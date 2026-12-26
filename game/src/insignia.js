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
function meter(x,y,w,h,amount,total,hp){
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
  label(amount+' / '+total,w*.465,h*.47,hp?15:13,'#fff6e5',false,.5,3)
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
  meter(34,-27,227,22,ceil(p.hp),p.max,true)
  meter(34,4,191,17,floor(p.mana),80,false)
  portrait()
  at(62,45)
  disc(0,0,11,'#a05012',dark,2);disc(0,-1,9,'#ffc02e','#ffec82',1.8)
  jewel(0,-1,4,6,'#d27513',cream)
  label(money,36,0,18,honey,false,.6,4)
  jewel(75,0,2.4,3.3,honey)
  at(99,0);skullMark();done()
  label(kills,129,0,18,cream,false,.3,4)
  done();done()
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
  label('FLOOR  '+roman[depth],0,27,16,honey,true,3,4)
  label(battle?'The Last Cantor':theme.name,0,57,29,cream,true,.7,5)
  if(battle){
    at(-167,83);meter(0,-6,350,14,ceil(boss.hp),boss.max,true)
    jewel(-10,1,13,13,dark,honey,2);skullMark()
    done()
  }else{
    const objective=depth===3?(state==='victory'?'The bells are free':'Slay the Last Cantor'):opened()?'Find the stair portal':'Bells rung   '+cleared+' / '+need()
    label(objective,0,86,15,'#ffdc94',false,.67,4)
  }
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
    plate(-rect/2,-rect/2,rect,rect,3,r===here?'#6a5240':r.seen?'#574b45':'#232136',r.seen?honey:'#836f54',1.3)
    if(r.exit){
      if(depth===3){at(0,0,.68);skullMark();done()}
      else for(let i=0;i<3;i++)line(-6+3*i,4-i*4,6,4-i*4,honey,2)
    }else if(r.cleared)jewel(0,0,3,4,'#61fff4')
    else if(!r.seen)disc(0,0,1.8,'#d2a875')
    if(r===here)for(const e of r.enemies)if(e.hp>0)disc((e.x-r.x)*k,(e.z-r.z)*k,2.5,'#ff4b3f',dark,1)
    done()
  }
  at(X(player.x),Z(player.z),1,-player.a)
  poly([0,10,-6,-6,0,-3,6,-6],'#45fffd',dark,1.9)
  done();ui.restore()
  for(let i=0;i<4;i++){at(0,0,1,PI*i/2);jewel(0,-88,5,7,dark,gold,2);done()}
  label('N',0,-88,15,cream,true,0,3)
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
function socket(x,icon,key,tint,count='',wait=0){
  at(x,0)
  plate(-34,-34,68,68,11,dark,'#080713',4)
  plate(-33,-33,66,66,10,dark,gilt(-34,34),2.5)
  plate(-29,-29,58,58,8,'#131324','#97663b',1)
  aura(0,0,35,tint);icon()
  if(wait>0){plate(-29,-29,58,58,8,'#070919b8');label(wait.toFixed(1),0,0,21)}
  if(count!=='')label(count,18,17,16,cream,false,0,4)
  plate(-23,27,46,19,4,dark,honey)
  label(key,0,36,11.5,cream,false,.4,1)
  done()
}
function belt(){
  const p=player
  at(W/2,H-69)
  for(let s of [-1,1]){
    at(0,0);ui.scale(s,1)
    for(let i=0;i<3;i++)poly([170,-21+i*13,263-i*19,-16+i*13,186,3+i*11],gilt(-22+i*13,4+i*11),dark,2)
    done()
  }
  plate(-199,-19,398,38,12,dark,honey,2)
  socket(-154,bladeIcon,'LMB','#0874a8','+'+p.steel)
  socket(-76,pulseIcon,'Q','#126ffe','',p.spell)
  socket(0,featherIcon,'SPACE','#168c76','',p.evade)
  socket(76,tonicIcon,'F','#ad092f',p.flasks)
  socket(154,wardIcon,'WARD','#722eaa','+'+p.ward)
  done()
}
function floatingLabels(){
  if(here)for(const e of here.enemies){
    if(e.hp<=0||e.kind===3)continue
    const a=project(e.x,[3.02,3.04,2.16][e.kind],e.z)
    if(a.d<=0||a.y<103&&abs(a.x-W/2)<206)continue
    at(a.x,a.y,clamp(13/a.d,.86,1.1))
    plate(-35,-5,70,10,4,dark,dark,2)
    plate(-32,-3,64*e.hp/e.max,6,2,glaze(-3,3,'#ff9981','#f32832','#870323'))
    jewel(-34,0,4,5,e.wind>0?'#ff8821':honey,dark,1.5)
    done()
  }
  for(const f of texts){
    const a=project(f.x,f.y+1.27*(1-f.life),f.z)
    ui.globalAlpha=clamp(f.life*3.41)
    label(f.text,a.x,a.y-27-f.offset,f.heavy?32:21,'#'+f.c.toString(16).padStart(6,'0'),true,.1,4)
    ui.globalAlpha=1
  }
  if(onStairs()||tipTime>0)label(onStairs()?(opened()?'[E]  Descend':'Ring more bells to descend'):tip,W/2,H-134,19,honey,true,.3,4)
}
function overlay(){
  const title=state==='title',lost=state==='defeat',won=state==='victory',mid=H/2
  at(W/2,mid)
  ui.fillStyle='#07071383';ui.fillRect(-W/2,-mid,W,H)
  plate(-324,-243,648,486,36,'#0b0e1cf2',gilt(-245,245),2.5)
  plate(-315,-234,630,468,32,null,'#926237')
  at(0,-221,1.14);portrait();done()
  ornament(0,-143,152)
  label(title?'KNIGHT OF LAST LIGHT':theme.name.toUpperCase(),0,-143,16,honey,true,3)
  label(title?'SUNDERBELL':lost?'Bellfallen':won?'Dawn Restored':'Paused',0,-87,title?57:50,cream,true,2.1,5)
  label(lost||won?'Floor '+roman[depth]+'    •    '+kills+' slain    •    '+money+' gold':
    'Clear rooms to ring the bells. Hunt the Last Cantor.',0,-32,18,honey,true,.2)
  if(title||state==='paused'){
    label('WASD   Move      •      Mouse   Aim      •      Hold LMB   Cut',0,18,16)
    label('Space   Dash      •      Q   Bell pulse      •      F   Drink',0,52,16)
    label('E   Descend      •      B   Fortify (60 gold)      •      Esc   Pause',0,86,16)
  }else{
    label(won?'The bells call the sun back to the abbey.':'Dash through a hit to recharge your bell.',0,36,20,cream,true)
    label('Seed  '+seed,0,83,14,honey)
  }
  plate(-164,125,328,54,13,gilt(125,179),dark,2)
  plate(-160,129,320,46,11,glaze(129,175,'#aa2e32','#500d25'),honey,1.5)
  label(title?'BEGIN DESCENT':lost||won?'NEW DESCENT':'RESUME',0,152,21,cream,true,1.6)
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
  floatingLabels();vitals();compass();heading();belt()
  if(muted)label('M  •  Muted',78,H-31,14,honey)
  if(state!=='play'&&state!=='photo')overlay()
}
