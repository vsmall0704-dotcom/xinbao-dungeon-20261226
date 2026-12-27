'use strict'
const query=new URLSearchParams(location.search)
const keys=Object.create(null),mouse={x:.5,y:.35,down:false,active:false}
const sparks=[],loot=[],shots=[],texts=[],rings=[]
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const need=()=>depth===1?2:3
const opened=()=>cleared>=need()
let player,dungeon,here,boss,time,depth,kills,money,cleared,random,seed,quake,freeze,tip,tipTime
let state='title',cameraLift=0,zoom=0
function restart(){
  seed=query.has('seed')?Number(query.get('seed'))>>>0:Date.now()>>>0
  random=stream(seed)
  time=0;kills=money=0
  player={x:0,z:0,max:120,hp:120,mana:80,flasks:2,steel:1,ward:0,speed:0,step:0,hit:0,echoes:0,
    elapsed:0,bells:0,chests:0,best:0,dispelled:0}
  enterFloor(1)
}
function enemy(room,kind,x,z){
  const maxHp=[56,41,83,960][kind]*(kind===3?1:1+(depth-1)*.34)
  const e={x:x+room.x,z:z+room.z,a:atan2(-x,2-z),phase:random()*6,kind,room,hp:maxHp,max:maxHp,
    flash:0,wind:0,charge:0,delay:1,swing:0,wait:.42+random()*.43,speed:0,step:0,stun:0,pattern:0,dx:0,dz:0}
  room.enemies.push(e)
  if(kind===3)boss=e
  return e
}
function prize(x,z,kind,amount=8,rank=depth+1){
  let item={x,z,kind,amount,rank,phase:random()*6,open:false}
  loot.push(item)
  return item
}
function opening(room){
  enemy(room,0,-2.36,-.49)
  enemy(room,0,2.52,-.22)
  enemy(room,1,.33,-3.94)
  enemy(room,2,5.18,-3.44)
  if(depth>1)enemy(room,1,-4.23,-3.82)
  if(depth===1){
    prize(-4.72,2.36,'coins',14)
    prize(4.36,2.49,'flask')
  }else if(depth===2){
    prize(-4.64,-.42,'chest')
    prize(4.22,2.11,'ward',1,depth)
  }else{
    enemy(room,2,-4.71,1.69)
    prize(4.46,2.38,'flask')
  }
}
function enterFloor(next){
  depth=next;theme=realms[depth]
  boss=null;tip='';tipTime=freeze=quake=cleared=zoom=cameraLift=0
  loot.length=shots.length=sparks.length=texts.length=rings.length=0
  dungeon=excavate(seed+depth*773,depth)
  here=dungeon.rooms[0];here.seen=true
  Object.assign(player,{x:0,z:2.31,a:PI,hit:0,iframes:0,dash:0,evade:0,spell:0,slash:0,
    chain:0,nextCut:0,buffer:0,chainTime:0,speed:0,mana:80,hp:min(player.max,player.hp+30),
    hits:0,comboTime:0,upgrade:null,echoTime:0,dispelTime:0})
  mouse.active=false
  opening(here)
  for(const room of dungeon.rooms.slice(1)){
    const throne=room.exit&&depth===3
    if(throne)enemy(room,3,0,-2.49)
    const n=throne?2:3+depth+floor(random()*2)
    for(let i=0;i<n;i++){
      const a=(i+.3)*TAU/n,r=3+random()*1.54
      enemy(room,throne?1:(i+room.id)%3,cos(a)*r,sin(a)*r)
    }
    if(!throne){
      if(depth===2||room.id%2)prize(room.x-3.6,room.z+2.51,'chest')
      if(room.id%3===1)prize(room.x+2.86,room.z+1.94,'coins',11)
      if(room.id%2===0)prize(room.x+4,room.z-3,'flask')
    }
  }
}
function traversable(x,z,r){
  for(const b of dungeon.rooms){
    const dx=abs(x-b.x),dz=abs(z-b.z),w=b.radius-r
    if(dx<=w&&dz<=w){
      if(dx>w-1.72&&dz>w-2.08)return false
      if(abs(dx-3.04)<.32+r&&abs(dz-(b.radius-1.16))<r+.31)return false
      if(abs(dz-3.04)<.32+r&&abs(dx-(b.radius-1.16))<r+.31)return false
      return true
    }
  }
  for(const h of dungeon.halls){
    let dx=abs(h.x-x),dz=abs(h.z-z)
    if(h.x===h.a.x?dx<1.91-r&&dz<5:dz<1.91-r&&dx<5)return true
  }
  return false
}
function slide(actor,dx,dz){
  const r=actor.kind===3?.96:.426
  if(traversable(actor.x+dx,actor.z,r))actor.x+=dx
  if(traversable(actor.x,actor.z+dz,r))actor.z+=dz
}
function roomAt(p){
  for(const b of dungeon.rooms)if(abs(b.x-p.x)<=b.radius&&abs(b.z-p.z)<=b.radius)return b
  return null
}
function inform(s){tip=s;tipTime=2.1}
function floating(x,y,z,text,c,heavy=0){
  let offset=0
  for(const f of texts){
    if(f.life>.57&&abs(f.x-x)<1.22&&abs(f.z-z)<.96&&abs(f.y-y)<.61)
      offset=max(offset,f.offset+26)
  }
  texts.push({x,y,z,text,c,heavy,life:1,offset})
}
function impact(x,y,z,c,n,speed){
  for(let i=0;i<n;i++){
    const a=TAU*random(),v=(.17+random()*.83)*speed
    sparks.push({x,y,z,vx:cos(a)*v,vz:sin(a)*v,vy:(random()-.16)*speed,c,life:.24+.46*random()})
  }
}
function moveSparks(dt){
  for(let i=sparks.length-1;i>=0;i--){
    const p=sparks[i];p.life-=dt
    p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=p.vy*dt;p.vy-=14*dt
    if(p.y<.058){p.y=.058;p.vy=abs(p.vy)*.42}
    if(p.life<=0)sparks.splice(i,1)
  }
}
function shockwave(x,z,r,c,duration){rings.push({x,z,r,c,duration,age:0})}
function strike(e,power,push,spell=false){
  const p=player,heavy=p.chain===3||spell
  p.hits++;p.comboTime=1.7;p.best=max(p.hits,p.best)
  const angle=atan2(e.x-p.x,e.z-p.z),knock=e.kind===3?.06:push
  e.hp-=power;e.flash=.112
  if(e.kind!==3&&heavy){e.stun=.35;e.wind=0;e.wait=.47;e.charge=0}
  slide(e,knock*sin(angle),knock*cos(angle))
  const c=spell?ice:0xffd65a
  floating(e.x,[3.12,3.14,2.32,4.27][e.kind],e.z,power+(heavy?'!':''),c,heavy)
  impact(e.x,1,e.z,c,heavy?24:11,5)
  sound('clash')
  quake=max(quake,heavy?.147:.056)
  if(heavy)freeze=.052
  if(e.hp>0)return
  kills++
  sound('shatter')
  impact(e.x,1.6,e.z,theme.jewel,24,6)
  prize(e.x,e.z,'coins',5+floor(random()*9))
  if(random()<.22)prize(e.x+.36,e.z,'flask')
  if(e.kind===3){state='victory';sound('bell');return}
  if(e.room.enemies.every(o=>o.hp<=0)){
    cleared++;p.bells++;e.room.cleared=true
    sound('bell')
    shockwave(e.room.x,e.room.z,6,goldLeaf,.95)
    prize(e.room.x,e.room.z+1.02,cleared%2?'steel':'ward',1,depth+1)
    const restored=min(p.max-p.hp,12)
    p.hp+=restored
    inform(opened()&&depth<3?'The stair portal is open':'Bell rung'+(restored?'  •  +'+restored+' life':''))
  }
}
function hurt(power){
  const p=player
  if(p.dash>0&&p.echoReady&&state==='play'){
    p.echoReady=false;p.echoes++
    p.echoTime=1.65;p.restored=min(30,80-floor(p.mana))
    p.spell=0;p.mana=min(80,p.mana+30)
    shockwave(p.x,p.z,2.56,goldLeaf,.53)
    impact(p.x,1.32,p.z,goldLeaf,16,4)
    sound('perfect')
  }
  if(p.iframes>0||state!=='play')return
  const amount=max(3,power+depth*3-p.ward)
  p.hp=max(0,p.hp-amount);p.iframes=.66;p.hit=.34;quake=.182
  floating(p.x,2.39,p.z,'−'+amount,0xff3742)
  impact(p.x,1.11,p.z,ruby,11,4);sound('wound')
  if(!p.hp){state='defeat';sound('fall')}
}
function swingSword(){
  const p=player
  p.chain=p.chainTime>0?p.chain%3+1:1
  p.chainTime=.88;p.nextCut=p.chain===3?.552:.358;p.slash=.33;p.buffer=0
  sound(p.chain===3?'hew':'swish')
}
function resolveCut(){
  const p=player,heavy=p.chain===3
  if(!here)return
  for(const e of here.enemies){
    const d=distance(e,p)
    if(e.hp<=0||d>3.23+(e.kind===3?.96:0))continue
    if(!heavy&&d>1.24&&sin(p.a)*(e.x-p.x)+cos(p.a)*(e.z-p.z)<.036*d)continue
    strike(e,(heavy?41:21)+p.steel*5,heavy?.91:.22)
    p.mana=min(80,p.mana+4)
  }
}
function toll(){
  const p=player
  if(p.spell>0||p.mana<30)return
  p.spell=3.9;p.mana-=30;p.iframes=max(.48,p.iframes)
  sound('toll');shockwave(p.x,p.z,4.67,ice,.63);impact(p.x,.36,p.z,ice,47,7)
  if(here)for(const e of here.enemies)if(e.hp>0&&distance(e,p)<=4.67)strike(e,46+4*p.steel,1.14,true)
  const before=shots.length
  for(let i=shots.length-1;i>=0;i--)if(distance(shots[i],p)<5){
    impact(shots[i].x,1,shots[i].z,ice,9,3)
    shots.splice(i,1)
  }
  if(before!==shots.length){
    p.dispelTime=1.25;p.blocked=before-shots.length;p.dispelled+=p.blocked
  }
}
function dodge(){
  const p=player
  if(p.evade>0)return
  const dx=+!!keys.KeyD-!!keys.KeyA,dz=+!!keys.KeyS-!!keys.KeyW
  p.dashAngle=dx||dz?atan2(dx,dz):p.a
  p.fromX=p.x;p.fromZ=p.z
  p.evade=1.56;p.dash=.173;p.echoReady=true;p.iframes=max(.33,p.iframes);sound('rush')
}
function drinkFlask(){
  if(!player.flasks||player.hp>=player.max)return
  const hp=min(52,player.max-player.hp)
  player.flasks--;player.hp+=hp
  floating(player.x,2.71,player.z,'+'+hp+' life',0x83ffc0)
  shockwave(player.x,player.z,1.33,0xff4056,.5);sound('flask')
}
function improve(){
  if(player.max>=180){inform('Already at full strength');return}
  if(money<60){inform('Fortify costs 60 gold');return}
  money-=60;player.max+=10;player.hp=min(player.max,player.hp+28)
  inform('Fortified  •  +10 max life');sound('fortify')
}
function onStairs(){return depth<3&&here===dungeon.exit&&hypot(player.x-here.x,player.z-here.z+2)<2.14}
function usePortal(){
  if(onStairs()&&opened()){enterFloor(depth+1);sound('descend')}
}
function collect(){
  const p=player
  for(let i=loot.length-1;i>=0;i--){
    const item=loot[i],{kind,x,z,rank,amount}=item
    if(item.open||distance(item,p)>(kind==='chest'?1.54:1.09))continue
    if(kind==='chest'){
      item.open=true;item.openedAt=time;p.chests++
      item.relic=p.ward<p.steel?'ward':p.steel<p.ward?'steel':random()>.5?'ward':'steel'
      prize(x,z,'coins',32);prize(x+.74,z+.46,item.relic)
      prize(x-.47,z+.14,'flask')
      impact(x,.94,z,goldLeaf,35,5);sound('chest')
      continue
    }
    let label
    if(kind==='flask'){
      if(p.flasks>=5)continue
      p.flasks++;label='+1 potion'
    }
    else if(kind==='coins'){money+=amount;label='+'+amount+' gold'}
    else if(rank>p[kind]){
      const old=p[kind],sword=kind==='steel'
      p[kind]=rank
      p.upgrade={kind,until:time+2.45,title:(sword?'Sword':'Amulet')+' +'+old+'  →  +'+rank,
        effect:sword?'+'+5*(rank-old)+' damage per cut':'−'+(rank-old)+' damage taken per hit'}
      sound('equip')
    }else {money+=14;label='Spare  +14 gold'}
    if(label)sound(kind==='flask'?'pickup':'coin')
    impact(x,.33,z,relicColors[kind],11,2.73)
    if(label)floating(x,1.56,z,label,kind==='flask'?0xffc5d8:0xffda52)
    loot.splice(i,1)
  }
}
function bolt(e,a,v){
  shots.push({x:e.x,z:e.z,dx:sin(a)*v,dz:cos(a)*v,age:0,royal:e.kind===3})
  sound('cast')
}
function stalk(e,dt){
  const p=player,dx=p.x-e.x,dz=p.z-e.z,d=hypot(dx,dz)||.001
  const k=e.kind,royal=k===3,enraged=royal&&e.hp<e.max*.5
  e.flash-=dt;e.swing-=dt;e.wait-=dt;e.stun-=dt;e.speed=0
  if(e.stun>0)return
  if(e.charge>0){
    e.charge-=dt;slide(e,e.dx*dt*12,e.dz*dt*12)
    const r=e.room,m=r.radius-.81
    e.x=clamp(e.x,r.x-m,r.x+m);e.z=clamp(e.z,r.z-m,r.z+m)
    if(d<1.44)hurt(16)
    e.speed=1;e.step+=dt*14
    return
  }
  if(e.wind>0){
    e.wind-=dt
    if(e.wind<=0){
      e.swing=.34;e.wait=(royal?(enraged?.77:1.19):k===1?1.94:1.32)-.053*depth
      if(k===1)bolt(e,e.a,5.53+depth*.41)
      if(k===0&&d<2.06)hurt(11)
      if(k===2){e.charge=.45;e.dx=sin(e.a);e.dz=cos(e.a);sound('charge')}
      if(royal){
        if(e.pattern%2===1){
          const r=enraged?5.47:4.62
          shockwave(e.x,e.z,r,ember,.61)
          if(d<r)hurt(24)
          quake=.24;sound('slam')
        }else for(let j=-3;j<=3;j++)bolt(e,e.a+.333*j,6.28)
      }
    }
    return
  }
  if(e.swing>.11)return
  e.a=atan2(dx,dz)
  const reach=[1.68,7.42,5.41,4.13][k]
  if(e.wait<=0&&(d<reach||royal&&e.pattern%2===1)){
    e.delay=[.49,.71,.69,.96][k]*(enraged?.73:1)
    e.wind=e.delay;e.pattern++
    if(royal)sound('growl')
    return
  }
  let advance=d>[1.22,3.86,1.55,2.39][k]?1:0
  if(k===1&&d<2.12)advance=-.45
  let vx=dx/d*advance,vz=dz/d*advance
  if(k===1){vx+=cos(time+e.phase)*.47;vz+=sin(time+e.phase)*.31}
  for(const other of here.enemies){
    if(other===e||other.hp<=0)continue
    const gap=distance(e,other),r=other.kind===3?2.21:1.44
    if(gap<r&&gap>.001){
      vx+=(e.x-other.x)*(r-gap)/gap;vz+=(e.z-other.z)*(r-gap)/gap
    }
  }
  const v=[1.84,1.47,1.52,1.81][k]+.19*depth
  e.speed=clamp(hypot(vx,vz));e.step+=dt*7.8*e.speed
  const m=e.room.radius-1.17
  slide(e,vx*dt*v,vz*dt*v)
  e.x=clamp(e.x,e.room.x-m,e.room.x+m);e.z=clamp(e.z,e.room.z-m,e.room.z+m)
}
function tick(dt){
  if(freeze>0){freeze-=dt;return}
  time+=dt;tipTime-=dt;quake=max(0,quake-dt*.82)
  const p=player
  p.elapsed+=dt;p.comboTime-=dt;p.echoTime-=dt;p.dispelTime-=dt
  if(p.comboTime<=0)p.hits=0
  if(p.upgrade&&p.upgrade.until<=time)p.upgrade=null
  p.hit-=dt;p.iframes-=dt;p.spell-=dt;p.dash-=dt;p.evade-=dt
  p.nextCut-=dt;p.chainTime-=dt;p.buffer-=dt
  p.mana=min(80,p.mana+dt*3.3)
  const dx=+!!keys.KeyD-!!keys.KeyA,dz=+!!keys.KeyS-!!keys.KeyW,d=hypot(dx,dz)
  if(mouse.active&&p.slash<.18){
    const point=floorPoint(mouse.x,mouse.y,1.04)
    p.a=atan2(point.x-p.x,point.z-p.z)
  }else if(!mouse.active&&d)p.a=atan2(dx,dz)
  p.speed=mix(p.speed,d?5.86:0,.26)
  if(p.dash>0){
    slide(p,sin(p.dashAngle)*dt*18,cos(p.dashAngle)*dt*18)
    impact(p.x,.62,p.z,ice,1,2)
  }else if(d){
    p.step+=p.speed*dt*2.17
    slide(p,dx/d*p.speed*dt,dz/d*p.speed*dt)
  }
  here=roomAt(p)
  if(here)here.seen=true
  if((mouse.down||p.buffer>0)&&p.nextCut<=0)swingSword()
  if(p.slash>.204&&p.slash-dt<=.204)resolveCut()
  p.slash-=dt
  if(state!=='play')return
  collect()
  if(here)for(const e of here.enemies)if(e.hp>0){
    stalk(e,dt)
    if(p.dash>0||e.charge>0||e.kind===1)continue
    const d=distance(p,e),gap=(e.kind===3?1.86:.864)-d
    if(gap>0){
      const a=atan2(p.x-e.x,p.z-e.z)
      slide(p,sin(a)*gap*.19,cos(a)*gap*.19)
    }
  }
  for(let i=shots.length-1;i>=0;i--){
    const b=shots[i]
    b.x+=b.dx*dt;b.z+=b.dz*dt;b.age+=dt
    const hit=distance(b,p)<.63
    if(hit)hurt(b.royal?14:9)
    if(hit||b.age>3.22||!traversable(b.x,b.z,.14))shots.splice(i,1)
  }
  moveSparks(dt)
  for(let i=texts.length-1;i>=0;i--)if((texts[i].life-=dt*1.17)<=0)texts.splice(i,1)
  for(let i=rings.length-1;i>=0;i--)if((rings[i].age+=dt)>rings[i].duration)rings.splice(i,1)
  const behind=here&&here.enemies.some(e=>e.hp>0&&e.z>p.z+1.32&&distance(e,p)<7)
  cameraLift=mix(cameraLift,behind||!here||keys.KeyS?1:0,dt*4.6)
}
function dangerZone(e){
  const k=e.kind,q=1-e.wind/e.delay
  if(k===2){
    joint(e.x,.071,e.z,e.a)
    for(const s of [-1,1])box(s*.84,0,2.68,.036,.024,5.36,0xff573d,LIT)
    alpha=.19+q*.25
    sail([-.84,0,0],[.84,0,0],[.84,0,5.39],[-.84,0,5.39],0xff2201,LIGHT)
    alpha=1;back()
  }else if(k===1||k===3&&e.pattern%2===0){
    glow(e.x,e.kind===1?1.71:2.4,e.z+.52,.39+q*1.18,k===1?0xfe1889:ember,.83)
    if(k===3)for(let i=-3;i<=3;i++){
      joint(e.x,.09,e.z,e.a+.333*i)
      alpha=.29+.43*q
      sail([-.042,0,1],[.042,0,1],[.123,0,7],[-.123,0,7],0xff1431,LIGHT)
      alpha=1;back()
    }
  }else{
    let r=k===0?2.06:e.hp<e.max*.5?5.47:4.62
    if(k===3){
      joint(e.x,.072,e.z)
      for(let i=0;i<48;i++){
        joint(0,0,0,i*TAU/48)
        const w=r*.06555
        alpha=.16+.32*q
        facet([0,0,0],[-w,0,r],[w,0,r],0xff0014,LIGHT)
        alpha=.42+.32*q
        sail([-w,0,r],[w,0,r],[w*.9,.014,r*.9],[-w*.9,.014,r*.9],0xff0014,LIGHT)
        alpha=1
        if(i%2===0){
          facet([-.21,.04,r],[.21,.04,r],[0,.04,r-.56],0xff4938,LIT)
          glow(0,.08,r,.78,0xff0014,.66)
        }
        back()
      }
      back()
    }
    circle(e.x,.096,e.z,r,k===3?.109:.062,0xff172a,LIT,56)
    circle(e.x,.092,e.z,r*q,.082,k===3?0xff4635:ember,LIT,56)
    for(let i=0;i<20;i++){
      joint(e.x,.067,e.z,i*PI/10)
      gem(0,0,r,.066,.03,.263,0xff8653,LIT)
      back()
    }
  }
}
function magic(){
  const p=player
  if(p.evade>1.24){
    const len=hypot(p.x-p.fromX,p.z-p.fromZ)
    const life=clamp((p.evade-1.24)/.15)
    joint(p.x,0,p.z,p.dashAngle)
    for(let i=0;i<6;i++){
      const s=i%2?1:-1,x=s*(.35+i*.056),y=.34+.21*i
      alpha=life*.87
      facet([x,y,0],[x,y+.18,0],[x*1.47,y+.04,-len],ice,LIGHT)
      alpha=1
      if(len>.1)beam(x,y,0,x*1.47,y+.04,-len,.033*life,0xafffff,LIT,pointMesh)
      glow(x,y,-len*.54,.68,0x18acff,.55*life)
    }
    back()
  }
  for(const b of shots){
    let c=b.royal?ember:0xfd1383
    orb(b.x,1,b.z,.21,.21,.21,c,LIT);glow(b.x,1,b.z,.82,c,1.3)
    beam(b.x,1,b.z,b.x-b.dx*.107,1,b.z-b.dz*.107,.17,c,LIT,pointMesh)
  }
  for(const s of sparks){
    beam(s.x,s.y,s.z,s.x-.041*s.vx,s.y-.041*s.vy,s.z-.041*s.vz,.036,s.c,LIT,pointMesh)
    glow(s.x,s.y,s.z,.223,s.c,.86)
  }
  for(const a of rings){
    const q=a.age/a.duration,r=a.r*(1-(1-q)**2)
    joint(a.x,.1,a.z)
    for(let i=0;i<48;i++){
      joint(0,0,0,i*TAU/48)
      alpha=(1-q)*.81
      sail([-.066*r,0,r],[.066*r,0,r],[.057*r,.42+.26*sin(i*7),r*.89],[-.057*r,.44,r*.89],a.c,LIGHT)
      alpha=1
      gem(0,.154,r,.032,.392*(1-q),.063,a.c,LIT)
      if(i%2)glow(0,.16,r,.83,a.c,.98*(1-q))
      back()
    }
    circle(0,.055,0,r,.071*(1-q),a.c,LIT,56)
    circle(0,.026,0,r*.866,.029*(1-q),a.c,LIT,56)
    back()
  }
}
function renderDungeon(){
  const p=player,k=cameraLift
  const battle=here===dungeon.exit&&depth===3
  if(state==='victory'){
    // Orbit to face the survivor in the room where the killing blow landed.
    const yaw=p.a-.41,offset=min(1.73,W/H*1.08)
    follow(p.x+offset*cos(yaw),p.z-offset*sin(yaw),yaw,.24,5.62,.283)
  }else{
    const lead=battle?clamp((boss.x-p.x)*.31,-1.46,1.46):0
    follow(p.x+lead+quake*sin(time*122)*.52,p.z+quake*cos(time*83)*.52,0,
      (battle?.65:.652)+.19*k+min(zoom,0)*.029,(battle?14.8:13.65)+1.55*k+zoom,(battle?.119:.177)-.144*k)
  }
  resetGeometry()
  lanternKnight(p)
  if(here&&state!=='victory')for(const e of here.enemies)if(e.hp>0){
    monster(e)
    if(e.wind>0)dangerZone(e)
  }
  // Let the patrol be seen through the doorway before pursuit starts.
  for(const hall of dungeon.halls){
    if(here&&here!==hall.a&&here!==hall.b)continue
    if(abs(hall.x-p.x)>6||abs(hall.z-p.z)>10)continue
    for(const room of [hall.a,hall.b]){
      if(room===here||room.z>p.z+10||abs(room.x-p.x)>14)continue
      for(const e of room.enemies)if(e.hp>0&&distance(e,p)<15)monster(e)
    }
  }
  cathedral()
  if(state==='victory'){
    candle(p.x+sin(p.a)*2,3,p.z+cos(p.a)*2,0xffcc80,6,.85)
    shockLight(p)
    illuminate(p.x,p.z,theme.sky,theme.fog)
    return
  }
  for(const item of loot)if(abs(item.x-p.x)<13&&abs(item.z-p.z)<14)treasure(item)
  magic()
  illuminate(p.x,p.z,theme.sky,theme.fog)
}
function shockLight(p){
  // Rays behind the knight as the final bell rings.
  joint(p.x,1.42,p.z,cam.yaw)
  for(let i=0;i<36;i++){
    joint(0,0,-1.67,0,0,TAU*i/36)
    alpha=i%3?.12:.34
    facet([0,0,0],[-.21,3.7,0],[.21,3.7,0],goldLeaf,LIGHT)
    alpha=1
    gem(0,1.98+.7*sin(i*7),0,.04,.115,.042,goldLeaf,LIT)
    back()
  }
  glow(0,0,-1.4,4.24,0xff8614,1.12)
  back()
}
