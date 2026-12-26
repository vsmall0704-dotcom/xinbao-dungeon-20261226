'use strict'
const params=new URLSearchParams(location.search)
let shot=[1,2,3,4].includes(+params.get('shot'))?+params.get('shot'):0
const fixedSeed=params.has('seed')?Number(params.get('seed'))|0:shot?6179:null
const key={}, pointer={x:.5,y:.35,down:false,active:false}
let mode='title',hero,enemies,items,bolts,motes,numbers,current,runSeed,gameRand,fxRand
let depth,clockTime,cleared,exitRoom,kills,gold,trauma,hitStop,notice,noticeTime,boss,elapsed,opening,gateHint
let cameraAngle=0,cameraPitch=.54,cameraDistance=9.67,cameraLead=1.63
const monsterStats=[
  [46,1.63,.47,11,1.68,.56,2.54],
  [32,2.14,.43,9,5.9,.71,2.34],
  [69,1.26,.60,15,1.93,.67,1.63],
  [685,1.35,1.26,24,3.32,.92,5.8]
]
function newExpedition(){
  runSeed=fixedSeed??floor(Math.random()*2147483647)
  gameRand=randomStream(runSeed);fxRand=randomStream(runSeed^1864411)
  hero={hp:120,max:120,mp:80,maxMp:80,flasks:3,weapon:1,guard:1,combo:0,step:0,moving:0}
  clockTime=elapsed=gold=kills=0
  enterDepth(shot==2?2:shot>=3?3:1)
  if(shot)stageEncounter(shot)
}
function spawnFoe(r,type,x,z){
  let [hp,speed,radius,power,reach,tell,height]=monsterStats[type]
  if(type!=3)hp=Math.round(hp*(.73+depth*.27))
  let e={r,id:enemies.length,type,x:r.x+x,z:r.z+z,yaw:atan2(-x,2-z),hp,max:hp,radius,height,
    reach,speed:speed*(.92+.08*depth),power:power+depth*2-2,tell,zone:type==1?.84:reach+.25,
    step:0,moving:0,alert:false,wind:0,strike:0,rest:0,flash:0,kx:0,kz:0,cycle:0}
  enemies.push(e)
  if(type==3)boss=e
  return e
}
function drop(x,z,kind,rank=depth+1,amount=6){
  items.push({x,z,kind,rank,amount})
}
function enterDepth(n){
  depth=n;buildLabyrinth(runSeed,n)
  enemies=[];items=[];bolts=[];motes=[];numbers=[]
  trauma=hitStop=cleared=noticeTime=0;notice=gateHint='';opening=1.36;boss=null
  Object.assign(hero,{x:0,z:2.5,yaw:PI-.18,vx:0,vz:0,kx:0,kz:0,radius:.36,invuln:0,
    flash:0,swing:0,attackCD:0,dash:0,dashCD:0,wave:0,waveCD:0,moving:0,combo:0})
  hero.hp=min(hero.max,hero.hp+36);hero.mp=hero.maxMp
  current=rooms[0];current.seen=true;exitRoom=rooms.find(r=>r.exit)
  for(let r of rooms){
    if(!r.id){
      spawnFoe(r,0,-2.25,-.58);spawnFoe(r,2,2.65,-.8)
      spawnFoe(r,1,.68,-3.1);spawnFoe(r,0,-3.89,-3.85)
      if(depth>1)spawnFoe(r,1,4.16,-3.43)
      drop(2.12,3.92,0);drop(-2.58,2.76,1);drop(3.82,1.23,2);drop(-3.65,.64,0)
    }else if(r.exit&&n==3){
      spawnFoe(r,3,0,-2.45);spawnFoe(r,1,-4.24,-1);spawnFoe(r,1,4.24,-1)
      drop(r.x+3.6,r.z+2.7,1);drop(r.x-3.82,r.z+2.34,0)
    }else{
      let count=3+depth+floor(gameRand()*2)
      for(let j=0;j<count;j++){
        let a=TAU*j/count+.42
        spawnFoe(r,(j+r.id)%3,cos(a)*(2.66+gameRand()),sin(a)*2.86-1.15)
      }
      drop(r.x-3.4,r.z+1.9,0);drop(r.x+2.68,r.z+2.76,gameRand()<.5?1:3)
    }
  }
  if(n>1)announce('Descent   ·   '+theme.name)
}
function stageEncounter(i){
  clockTime=[0,3.31,8.45,10.22,6.31][i]
  mode='play';opening=noticeTime=0
  let r=i==4?exitRoom:i==2?rooms[2]:i==3?rooms[1]:rooms[0],p=hero
  current=r
  for(let a of rooms){
    a.seen=a.id<=max(2,r.id+1);a.clear=a.seen&&a.id<r.id
    if(a.clear)cleared++
  }
  enemies=[];items=[];boss=null
  let enemy=(k,x,z,hp=1)=>{
    let a=spawnFoe(r,k,x,z)
    a.yaw=atan2(p.x-a.x,p.z-a.z);a.hp=Math.round(hp*a.max);a.step=1.35;a.moving=.58
    return a
  }
  let treasure=(x,z,k)=>drop(x+r.x,z+r.z,k)
  Object.assign(p,{x:r.x,z:r.z+2.36,yaw:PI-.23,hp:[0,103,87,94,81][i],mp:[0,64,73,43,56][i],weapon:depth+1,guard:depth,flasks:i+1})
  gold=[0,128,294,367,518][i];kills=[0,9,23,37,46][i]
  if(i==1){
    cameraPitch=.505;cameraDistance=9.22
    p.swing=.10;p.combo=2;p.moving=.83;p.step=1.5
    enemy(0,-2.09,.31,.62);enemy(0,1.96,.05,.37)
    enemy(1,-4.53,-2.46);enemy(2,4.56,-2.16);enemy(1,.33,-3.32,.84)
    treasure(-2.86,3.52,1);treasure(2.53,3.78,0);treasure(3.61,2.86,1)
    treasure(-3.97,1.39,0);treasure(-3.39,1.82,0);treasure(4.48,.6,3)
    burst(1.55,1.12,.81,0xffb22b,24,4)
    floating(2.64,2.21,-.15,'42',0xffe262,1)
  }else if(i==2){
    cameraAngle=-.28;cameraPitch=.596;cameraDistance=9.72;cameraLead=.54
    p.yaw=-.96;p.z=r.z+1.25
    let b=r.chests[0];b.x=r.x-2.05;b.z=r.z+.95;b.open=true
    enemy(2,2.39,-.17);enemy(1,3.41,-3.62,.6);enemy(0,.02,-3.61);enemy(1,-3.69,-3.84)
    for(let j=0;j<4;j++)treasure(-1.27+sin(j*3.64)*.94,1.81+j*.225,0)
    treasure(-3.63,1.74,2);treasure(.74,2.83,1);treasure(2.46,2.31,3)
    burst(b.x,.98,b.z,0xffc339,21,3.6)
    floating(b.x,2.08,b.z,'+24 GOLD',gilt,0)
  }else if(i==3){
    cameraPitch=.835;cameraAngle=.32;cameraDistance=11.47;cameraLead=.05
    p.z=r.z+.77;p.yaw=2.23;p.wave=.343;p.waveCD=4.36
    p.ox=p.x;p.oz=p.z
    enemy(1,-3.57,1.16);enemy(0,-2.12,-2.3,.39);enemy(2,.96,-2.6,.51)
    enemy(0,3.4,.13,.7);enemy(1,1.81,3.62,.66)
    treasure(-1.91,3.76,0);treasure(-3.28,3.23,1);treasure(3.58,1.59,0);treasure(-4.17,-.91,2)
    for(let e of enemies)burst(e.x,.94,e.z,ice,14,3.1)
    floating(r.x-2.18,2.12,r.z-2.35,'58',ice,1)
  }else{
    cameraPitch=.34;cameraLead=1.48;cameraDistance=12.5
    p.z=r.z+3.04;p.yaw=PI-.36
    enemy(3,.09,-2.05,.69);enemy(1,-3.88,.08);enemy(1,3.93,-.28,.58)
    treasure(2.76,3.96,1);treasure(-2.71,3.57,0);treasure(-3.94,2.65,3);treasure(3.85,2.29,0)
  }
  for(let b of motes)moveSpark(b,fxRand()*.235)
}
function unlocked(){return depth==3?boss&&boss.hp<=0:cleared>=3}
function announce(s){notice=s;noticeTime=2.26}
function floating(x,y,z,label,c,large=0){numbers.push({x,y,z,label,c,large,life:.87})}
function burst(x,y,z,c,n,speed){
  for(let i=0;i<n;i++){
    let a=fxRand()*TAU,v=(.14+fxRand())*speed
    motes.push({x,y,z,vx:v*sin(a),vz:v*cos(a),vy:fxRand()*speed+.44,c,life:.32+fxRand()*.42})
  }
}
function moveSpark(b,dt){
  b.x+=b.vx*dt;b.z+=b.vz*dt;b.y+=b.vy*dt;b.vy-=dt*8;b.life-=dt
}
function traversable(x,z,r){
  for(let a of rooms){
    if(abs(x-a.x)>a.w-r||abs(z-a.z)>a.h-r)continue
    for(let b of a.spires)if((x-b.x)**2+(z-b.z)**2<(b.r+r)**2)return false
    for(let b of a.chests)if(abs(x-b.x)<.73+r&&abs(z-b.z)<.43+r)return false
    for(let b of a.torches)if((x-b.x)**2+(z-b.z)**2<(.39+r)**2)return false
    return true
  }
  for(let a of passages)if(abs(x-a.x)<a.w-r&&abs(z-a.z)<a.h-r)return true
  return false
}
function advance(a,dx,dz){
  if(traversable(a.x+dx,a.z,a.radius))a.x+=dx
  if(traversable(a.x,a.z+dz,a.radius))a.z+=dz
}
function crossedBlades(e,damage,force,magic=false){
  const p=hero,x=e.x-p.x,z=e.z-p.z,d=hypot(x,z)||1
  e.hp=max(0,e.hp-damage);e.flash=.084
  e.kx=x/d*force;e.kz=z/d*force
  e.alert=true
  if(e.type!=3&&(magic||p.combo==3)){e.wind=0;e.rest=.39}
  floating(e.x,e.height-.12,e.z,damage,magic?ice:p.combo==3?gilt:0xffffff,magic||p.combo==3)
  burst(e.x,e.type==3?2:1,e.z,magic?ice:0xffbd33,13,3.52)
  p.mp=min(p.mp+4,p.maxMp);trauma=max(trauma,.22);hitStop=.038
  effect('clang')
  if(e.hp)return
  kills++;burst(e.x,1,e.z,theme.gem,23,3);effect('break')
  drop(e.x,e.z,0,1,5+floor(gameRand()*8))
  if(gameRand()<.16)drop(e.x+.21,e.z,1)
  if(!enemies.some(a=>a.r===e.r&&a.hp>0)){
    cleared++;e.r.clear=true
    announce(depth==3?'Ash ward broken':unlocked()?'The descent is open':'Chamber sealed   ·   '+cleared+' / 3')
    effect('seal')
  }
  if(e.type==3){mode='won';effect('victory')}
}
function receiveBlow(power,x,z){
  let p=hero
  if(p.invuln>0||mode!='play')return
  let damage=max(3,power-2*(p.guard-1))
  p.hp=max(0,p.hp-damage);p.invuln=.64;p.flash=.21
  let a=atan2(p.x-x,p.z-z);p.kx=sin(a)*4;p.kz=cos(a)*4
  trauma=.66;hitStop=.061
  burst(p.x,1.13,p.z,0xff2520,15,3)
  floating(p.x,2.19,p.z,'−'+damage,0xff5040,1)
  effect('hurt')
  if(!p.hp){mode='lost';effect('death')}
}
function cut(){
  const p=hero
  if(p.attackCD>0||p.dash>0)return
  p.combo=p.combo%3+1
  p.swing=.31;p.attackCD=p.combo==3?.53:.345
  const heavy=p.combo==3
  effect(heavy?'heavy':'sword')
  for(let e of enemies){
    if(!e.hp)continue
    let x=e.x-p.x,z=e.z-p.z,d=hypot(x,z)
    if(d<e.radius+(heavy?3:2.53)&&((x*sin(p.yaw)+z*cos(p.yaw))>d*(heavy?-.48:.02)||d<1.14)){
      crossedBlades(e,17+5*p.weapon+(heavy?20:0),e.type==3?1:heavy?6.1:2.33)
    }
  }
}
function sunburst(){
  let p=hero
  if(p.waveCD>0)return
  if(p.mp<30){announce('Need 30 mana');return}
  p.wave=.72;p.waveCD=4.8;p.mp-=30;p.ox=p.x;p.oz=p.z
  effect('wave');burst(p.x,.29,p.z,ice,40,5.8)
  for(let e of enemies)if(e.hp&&hypot(e.x-p.x,e.z-p.z)<4.97+e.radius)crossedBlades(e,43+5*p.weapon,e.type==3?2:10,true)
  bolts.length=0;trauma=.39
}
function sidestep(){
  let p=hero
  if(p.dashCD>0)return
  p.dash=.178;p.dashCD=1.55;p.invuln=.32
  let a=p.moving>.1?atan2(p.vx,p.vz):p.yaw
  p.dx=sin(a);p.dz=cos(a);p.swing=0
  effect('dash')
}
function drink(){
  let p=hero
  if(!p.flasks||p.hp==p.max){announce(p.flasks?'Already at full health':'No flasks left');return}
  let n=min(48,p.max-p.hp)
  p.flasks--;p.hp+=n;floating(p.x,2.3,p.z,'+'+n,0x54ff94,1)
  effect('drink');burst(p.x,1,p.z,0x54ff94,19,2)
}
function takeLoot(){
  let p=hero
  for(let i=items.length-1;i>=0;i--){
    let b=items[i],d=hypot(p.x-b.x,p.z-b.z)
    if(d>1.04)continue
    let label='',c=gilt
    if(b.kind==1){
      p.flasks++;label='+1 FLASK';c=0xff706f
    }else if(b.kind==2&&b.rank>p.weapon){
      p.weapon=b.rank;label='BLADE  +'+(b.rank-1);c=ice
    }else if(b.kind==3&&b.rank>p.guard){
      p.guard=b.rank;label='AEGIS  +'+(b.rank-1);c=0xe29cff
    }else{
      gold+=b.amount;label='+'+b.amount+' GOLD'
    }
    effect(b.kind?'relic':'coin')
    floating(p.x,1.98,p.z,label,c)
    burst(b.x,.41,b.z,c,13,2.08);items.splice(i,1)
  }
  for(let b of current.chests){
    if(b.open||hypot(p.x-b.x,p.z-b.z)>1.83)continue
    b.open=true;effect('seal')
    burst(b.x,.91,b.z,gilt,29,3.2)
    drop(b.x,b.z,0,1,24);drop(b.x+1,b.z+.6,1);drop(b.x+.36,b.z+1.33,(current.id%2)?3:2)
  }
}
function throwBolt(e,angle,speed){
  bolts.push({x:e.x,z:e.z,vx:sin(angle)*speed,vz:cos(angle)*speed,power:e.power,life:2.68,king:e.type==3})
}
function hunt(e,dt){
  let p=hero,x=p.x-e.x,z=p.z-e.z,d=hypot(x,z)||.001
  if(d>16)return
  let king=e.type==3,rage=king&&e.hp<e.max*.5,fly=e.type==1
  e.flash-=dt;e.strike=max(0,e.strike-dt);e.rest-=dt
  advance(e,e.kx*dt,e.kz*dt);e.kx*=1-9*dt;e.kz*=1-9*dt
  if(!e.alert&&(current!=e.r||opening>0))return
  e.alert=true;e.moving=0
  if(e.wind>0){
    e.wind-=dt
    if(e.wind<=0){
      e.strike=.22;e.rest=(fly?1.84:king?1.37:.96)*(rage?.66:1)
      if(fly||king&&e.cycle%2==0){
        if(king){
          let num=rage?16:10
          for(let i=0;i<num;i++)throwBolt(e,atan2(x,z)+i*TAU/num,4.8)
        }else throwBolt(e,e.yaw,4.72)
        effect('bolt')
      }else{
        if(d<e.zone+.13)receiveBlow(e.power,e.x,e.z)
        burst(e.x,.29,e.z,fire,king?34:9,king?6.5:2)
      }
    }
    return
  }
  e.yaw=atan2(x,z)
  if(e.rest<=0&&(d<e.reach||king&&e.cycle%2&&d<8.5)){
    e.cycle++;e.wind=e.tell*(rage?.78:1);if(king)effect('roar')
  }else if(d>e.reach*.76&&e.strike<=0){
    const a=dt*e.speed*(rage?1.46:1)*(e.rest>0?.54:1)
    let X=e.x,Z=e.z
    advance(e,a*x/d,a*z/d)
    if(hypot(X-e.x,Z-e.z)<a*.28)advance(e,-a*z/d,a*x/d)
    e.step+=a*4;e.moving=1
  }
  if(d<e.radius+p.radius&&p.dash<=0){
    let overlap=e.radius+p.radius-d
    advance(p,x/d*overlap*.61,z/d*overlap*.61)
    advance(e,-x/d*overlap*.39,-z/d*overlap*.39)
  }
  for(let o of enemies){
    if(!o.hp||e==o)continue
    let a=e.x-o.x,b=e.z-o.z,s=a*a+b*b,r=e.radius+o.radius+.08
    if(s<r*r&&s>.00001){
      let f=(r/sqrt(s)-1)*.34
      advance(e,f*a,f*b)
    }
  }
}
function updateRun(dt){
  const p=hero
  clockTime+=dt;elapsed+=dt;opening-=dt;noticeTime-=dt
  trauma=max(0,trauma-dt*2.3)
  if(hitStop>0){hitStop-=dt;return}
  p.swing=max(0,p.swing-dt);p.attackCD-=dt;p.wave-=dt;p.dash-=dt;p.flash-=dt;p.invuln-=dt
  p.dashCD-=dt;p.waveCD-=dt;p.mp=min(p.maxMp,p.mp+dt*3.2)
  if(p.attackCD<-.52)p.combo=0
  let x=(key.KeyD?1:0)-(key.KeyA?1:0),z=(key.KeyS?1:0)-(key.KeyW?1:0),u=hypot(x,z)||1
  p.vx+=(x*4.68/u-p.vx)*min(1,dt*17);p.vz+=(z*4.68/u-p.vz)*min(1,dt*17)
  p.moving=hypot(p.vx,p.vz)/4.68;p.step+=dt*12*p.moving
  if(pointer.active){
    let q=aimOnPlane(pointer.x,pointer.y,1.03)
    p.yaw=atan2(q[0]-p.x,q[1]-p.z)
  }else if(p.moving>.2)p.yaw=atan2(p.vx,p.vz)
  if(p.dash>0){
    advance(p,p.dx*dt*18,p.dz*dt*18)
    burst(p.x,.52,p.z,ice,2,1.7)
  }else advance(p,(p.vx+p.kx)*dt,(p.vz+p.kz)*dt)
  p.kx*=1-9*dt;p.kz*=1-9*dt
  if(pointer.down)cut()
  for(let r of rooms)if(abs(p.x-r.x)<r.w&&abs(p.z-r.z)<r.h){
    current=r;r.seen=true
  }
  gateHint=''
  if(current.exit&&hypot(p.x-current.x,p.z-current.z+current.h-1.57)<2.43&&depth<3){
    gateHint=unlocked()?'E    DESCEND':'Seal three chambers'
  }
  takeLoot()
  for(let e of enemies)if(e.hp)hunt(e,dt)
  for(let i=bolts.length-1;i>=0;i--){
    let b=bolts[i];b.life-=dt;b.x+=b.vx*dt;b.z+=b.vz*dt
    if(hypot(p.x-b.x,p.z-b.z)<.59){receiveBlow(b.power,b.x,b.z);b.life=0}
    if(b.life<.001||!traversable(b.x,b.z,.07)){
      burst(b.x,1,b.z,0xff3163,9,1.89);bolts.splice(i,1)
    }
  }
  for(let i=motes.length-1;i>=0;i--){
    let b=motes[i];moveSpark(b,dt)
    if(b.life<=0||b.y<0)motes.splice(i,1)
  }
  for(let i=numbers.length-1;i>=0;i--){
    let b=numbers[i];b.y+=dt*1.14;b.life-=dt
    if(b.life<=0)numbers.splice(i,1)
  }
}
function renderSpellwork(t){
  for(let b of bolts){
    let c=b.king?fire:0xff1c83
    oval(b.x,1,b.z,.169,.169,.169,0xffc374,6)
    glow(b.x,1,b.z,1.24,c,1.46);lamp(b.x,1,b.z,c,1.25)
    rod(b.x,1,b.z,b.x-b.vx*.18,1,b.z-b.vz*.18,.168,c,5,.008)
  }
  let p=hero
  if(p.wave>0){
    let r=(1-p.wave/.72)*5.63,old=mesh
    mesh=radiance
    for(let j=0;j<4;j++)ring(p.ox,.128+j*.043,p.oz,r-j*.134,j?.042:.139,ice,-3,80,t,TAU,min(1,p.wave*4))
    for(let i=0;i<36;i++){
      let a=i*TAU/36,x=p.ox+r*sin(a),z=p.oz+r*cos(a)
      face([x-.068,.138,z],[x+.068,.138,z],[x,.34+sin(i*21)*.44+.54,z],null,ice,-3,.76)
      glow(x,.18,z,.944,ice,.72)
      if(!(i%6))lamp(x,.64,z,ice,1.46)
    }
    mesh=old
  }
  for(let b of motes){
    let s=min(1,b.life*4)*.029
    rod(b.x,b.y,b.z,b.x-b.vx*.057,b.y-b.vy*.057,b.z-b.vz*.057,s,b.c,6,.003,4)
    glow(b.x,b.y,b.z,.264,b.c,1.36)
  }
  for(let i=0;i<110;i++){
    let x=current.x+7.81*sin(i*61.3+t*.044),y=(i*9.42+t*.35)%4.6,z=current.z+7.45*cos(i*13.33)
    let s=.011+.008*sin(i+t*2.19)
    spike(x,y,z,s,s*2.4,0xffca60,6,4)
    if(!(i%3))glow(x,y,z,.138,gilt,.84)
  }
}
function drawDungeon(){
  let p=hero,t=clockTime
  beginFrame()
  const a=trauma**2*.23
  const duel=boss&&boss.hp>0&&hypot(p.x-boss.x,p.z-boss.z)<10
  const extension=duel&&!shot?2.8:0
  setFollowCamera(p.x+a*sin(t*140),p.z+a*cos(t*133),cameraAngle,cameraPitch,cameraDistance+extension+(p.dash>0?.42:0),cameraLead,duel?1.05:0)
  renderChambers(p,t)
  for(let b of items)if(hypot(p.x-b.x,p.z-b.z)<14)drawRelic(b,t)
  for(let e of enemies)if(e.hp&&hypot(p.x-e.x,p.z-e.z)<14)drawDenizen(e,t)
  drawOathkeeper(p,t)
  renderSpellwork(t)
  renderVault(p.x,p.z)
}
