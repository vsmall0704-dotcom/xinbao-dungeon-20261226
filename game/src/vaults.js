'use strict'
const depths=[
  {name:'Ember Catacombs',sky:[.44,.64,.94],fog:[.07,.18,.29],floor:0x77798b,stone:0x56566d,cloth:0xb01324,gem:0x1aceff,flame:0xff6916},
  {name:'The Drowned Choir',sky:[.40,.87,.95],fog:[.035,.29,.35],floor:0x526f80,stone:0x405974,cloth:0x214791,gem:0x32ffcd,flame:0x39ffd2},
  {name:'Throne of Ash',sky:[.70,.46,.86],fog:[.37,.068,.14],floor:0x6e5369,stone:0x503c50,cloth:0x77122a,gem:0xff2754,flame:0xff5011}
]
const spacing=22, directions=[[0,-1],[1,0],[0,1],[-1,0]]
let rooms=[],passages=[],theme,carving,detailRandom
function buildLabyrinth(seed,depth){
  for(let room of rooms)if(room.blocks)room.blocks.free()
  rooms=[];passages=[]
  theme=depths[depth-1];wallTint=theme.sky;haze=theme.fog
  const rng=randomStream(seed+depth*89513)
  function chamber(i,j,parent,side){
    const id=rooms.length,x=spacing*i,z=spacing*j
    const room={id,x,z,w:id?7+floor(3*rng()):8,h:id?7+floor(2*rng()):7,
      doors:[null,null,null,null],seed:floor(rng()*1e8),seen:false,clear:false,
      torches:[],crystals:[],shade:[],chests:[],spires:[],distance:parent?parent.distance+1:0}
    rooms.push(room)
    if(parent){
      parent.doors[side]=room;room.doors[(side+2)%4]=parent
      passages.push({a:parent,b:room,x:(parent.x+x)/2,z:(parent.z+z)/2,w:side%2?11:1.82,h:side%2?1.82:11})
    }
    return room
  }
  const start=chamber(0,0)
  let at=chamber(0,-1,start,0),sign=rng()<.5?1:-1
  for(let i=0;i<2+(depth==3?1:0);i++){
    let side=i%2?0:(sign>0?1:3)
    at=chamber(at.x/spacing+directions[side][0],at.z/spacing+directions[side][1],at,side)
  }
  at.exit=true;at.w=9;at.h=8
  for(let i=0;i<2+depth;i++){
    let options=[]
    for(let r of rooms){
      if(r.exit)continue
      for(let s of [0,1,3]){
        const x=r.x/spacing+directions[s][0],z=r.z/spacing+directions[s][1]
        if(!rooms.some(a=>a.x==x*spacing&&a.z==z*spacing)&&abs(x)<=3&&z>=-4)options.push([x,z,r,s])
      }
    }
    if(options.length)chamber(...options[floor(options.length*rng())])
  }
  for(let r of rooms){
    r.chests.push({x:r.x-r.w+2.2,z:r.z-1.3,open:false})
    if(r.exit||r.id%3==2)r.chests.push({x:r.x+r.w-2.4,z:r.z-3.6,open:false})
    if(r.id&&!r.exit)for(let s of [-1,1])r.spires.push({x:r.x+s*(r.w-2.6),z:r.z+2.55,r:.72})
  }
}
function localPoint(x,y,z){
  return {x:T[9]+T[0]*x+T[3]*y+T[6]*z,y:T[10]+T[1]*x+T[4]*y+T[7]*z,z:T[11]+T[2]*x+T[5]*y+T[8]*z}
}
function layFlagstones(w,h){
  box(0,-.28,0,w*2,.3,h*2,0x272437,ROCK)
  for(let z=-h;z<h;z++){
    let x=-w
    while(x<w-.01){
      let len=min(w-x,((z%2)&&x==-w)?.68:1.42)
      if(w-x-len<.5)len=w-x
      let a=detailRandom(),c=tint(theme.floor,.77+a*.26)
      let y=detailRandom()*.016-.018
      box(x+len/2,y-.105,z+.5,len-.012,.21,.985,c,ROCK,.035+a*.026)
      if(detailRandom()<.19){
        let k=x+len*detailRandom()
        face([k,y+.002,z+.07],[k+.025,y+.002,z+.07],[k+.12,y+.002,z+.28],null,0x383645,ROCK)
        face([k+.12,y+.002,z+.28],[k+.095,y+.002,z+.25],[k+.04,y+.002,z+.39],null,0x413a44,ROCK)
      }
      x+=len
    }
  }
}
function sunInlay(r){
  const trim=0xb48148, dark=0x373043
  for(let i of [r,r-.42,1.46]){
    ring(0,.005,0,i,.087,dark,ROCK,72)
    ring(0,.012,0,i-.018,.038,trim,METAL,72)
  }
  for(let i=0;i<32;i++){
    push(0,.016,0,i*TAU/32)
    let z=r-.23
    if(!(i%4)){
      face([0,0,z+.36],[.22,0,z],[0,0,z-.42],[-.22,0,z],trim,METAL)
      face([0,.004,z+.20],[.115,.004,z],[0,.004,z-.26],[-.115,.004,z],dark,ROCK)
      face([0,0,z-.49],[.19,0,1.65],[0,0,1.84],[-.19,0,1.65],trim,METAL)
    }else{
      box(0,0,z,.032,.009,.2,i%2?trim:theme.gem,i%2?1:5)
      push(0,0,z,PI*.29)
      box(.03,.001,.04,.14,.009,.022,trim,METAL);pop()
    }
    pop()
  }
  for(let s of [-1,1])for(let k of [0,.15]){
    box(s*(r+.9+k),.006,0,.045,.009,13,trim,METAL)
    box(0,.006,s*(r+.9+k),14,.009,.045,trim,METAL)
  }
}
function buttress(x,z,h=5.6,r=.55){
  let c=theme.stone
  push(x,0,z)
  box(0,.19,0,r*2.64,.38,r*2.64,tint(c,.75),ROCK,.095)
  box(0,.47,0,r*2.34,.22,r*2.34,c,ROCK,.06)
  for(let i=.58;i<h;i+=.77)box(0,i+.38,0,r*2,.76,r*2,tint(c,.93+detailRandom()*.24),ROCK,.038)
  for(let y of [.67,3.5,h]){
    if(y>h)continue
    box(0,y,0,r*2.2,.18,r*2.2,iron,METAL,.035)
    box(0,y+.065,0,r*2.24,.045,r*2.24,brass,METAL)
  }
  box(0,h+.22,0,r*2.55,.32,r*2.55,c,ROCK,.06)
  carving.shade.push({...localPoint(0,0,0),r:r*2.9})
  pop()
}
function pennant(x,z){
  push(x,0,z)
  rod(-1,4.6,0,1,4.6,0,.074,brass,1)
  for(let i=-4;i<4;i++){
    let k=i/4,j=k+.25,edge=t=>[t*.83,1.02+abs(t)*.8,.078*cos(t*9)+.04]
    let a=edge(k),b=edge(j)
    face(a,b,[b[0],4.6,b[2]],[a[0],4.6,a[2]],tint(theme.cloth,.92+.1*cos(i*3)),CLOTH)
    rod(a[0],a[1],a[2]+.02,b[0],b[1],b[2]+.02,.043,brass,METAL)
  }
  for(let s of [-1,1]){
    rod(s*.76,1.78,.06,s*.76,4.57,.06,.024,gilt,1)
    rod(0,1.71,.16,s*.45,2.6,.16,.049,brass,1)
    rod(s*.45,2.6,.16,s*.31,2.92,.16,.048,gilt,1)
    rod(0,2.53,.16,s*.43,3.49,.16,.058,gilt,1)
  }
  face([0,3.95,.15],[.17,3.15,.15],[0,2.23,.15],[-.17,3.15,.15],gilt,METAL)
  oval(0,3.13,.18,.1,.19,.06,theme.gem,5)
  pop()
}
function processionalArch(open){
  const c=theme.stone
  for(let s of [-1,1]){
    buttress(s*2.18,0,5.2,.41)
    for(let i of [0,.19])box(s*(1.79+i),1.16,.46,.092,2.32,.12,i?brass:iron,1,.02)
  }
  for(let n=0;n<13;n++){
    const a=n*PI/13+.007,b=(n+1)*PI/13-.007
    let r=n==6?1.58:1.78,w=n==6?2.65:2.41
    const p=(t,r,z)=>[cos(t)*r,2.27+sin(t)*r,z]
    let A=p(a,r,.5),B=p(a,w,.5),C=p(b,w,.5),D=p(b,r,.5)
    face(A,B,C,D,tint(c,1.2+detailRandom()*.4),ROCK)
    face(A,D,p(b,r,-.47),p(a,r,-.47),c,ROCK)
    face(A,B,p(a,w,-.47),p(a,r,-.47),iron,ROCK)
    for(let rad of [r+.055,w-.12])face(p(a,rad,.526),p(a,rad+.052,.526),p(b,rad+.052,.526),p(b,rad,.526),brass,METAL)
    if(n%2){
      let e=(a+b)/2
      face(p(e,1.91,.54),p(e+.04,2.1,.54),p(e,2.26,.54),p(e-.04,2.1,.54),theme.gem,LIT)
    }
  }
  for(let i=-4;i<=4;i++){
    let h=2.25+sqrt(3.24-(i*.38)**2)-.32,low=open?h-.29:.12
    box(i*.38,(low+h)*.5,0,.094,h-low,.13,iron,1)
    spike(i*.38,low,0,.14,-.29,brass,1,5)
  }
  if(!open)box(0,2.25,-.37,3.6,4.5,.22,0x121530,ROCK)
  box(0,6.58,-.29,4.1,5.16,1,c,ROCK)
}
function brazier(x,z,h,blue=false){
  push(x,0,z)
  let c=blue?theme.gem:theme.flame
  tube(0,.13,0,.52,.26,iron,1,8)
  tube(0,h*.46,0,.27,h*.86,iron,1,8)
  for(let y of [.28,h-.38])tube(0,y,0,.34,.092,brass,1,8)
  lathe(0,h,0,1,1,1,[-.38,.24,-.12,.5,0,.55,.04,.53],iron,1,10)
  tube(0,h-.045,0,.56,.09,brass,1)
  tube(0,h,0,.42,.045,c,6)
  for(let i=0;i<8;i++){
    push(0,0,0,i*PI/4)
    rod(0,h-.37,.24,0,h+.12,.52,.048,brass,1)
    spike(0,h+.12,.52,.079,.22,iron,1)
    pop()
  }
  carving.torches.push({...localPoint(0,h,0),c})
  carving.shade.push({...localPoint(0,0,0),r:1.08})
  pop()
}
function crystals(x,z,scale){
  push(x,0,z,detailRandom()*TAU,0,0,scale)
  for(let i=0;i<7;i++){
    push(0,0,0,i*2.4)
    let h=i?detailRandom()*.85+.58:2.12
    push(0,-.08,i?.36:0,0,i?.25+detailRandom()*.5:.09)
    lathe(0,0,0,.24,h,.24,[0,.83,.72,1,1,0],tint(theme.gem,.58+detailRandom()*.46),8,5)
    rod(0,.81*h,.16,0,h,0,.025,0xdbffff,6,.002)
    pop();pop()
  }
  carving.crystals.push({...localPoint(0,1,0),scale})
  pop()
}
function barrel(x,z){
  push(x,0,z)
  lathe(0,0,0,1,1,1,[0,.4,.52,.48,1.1,.41,1.1,0],0x975331,WOOD,12)
  for(let i of [.13,.58,.97])tube(0,i,0,i==.58?.49:.444,.106,iron,1,12)
  pop()
}
function crate(x,z){
  push(x,.56,z,.13)
  box(0,0,0,1.12,1.12,1.12,0x794126,WOOD,.055)
  for(let i of [-.49,.49]){
    box(i,0,.56,.14,1.1,.11,0xbb7946,3)
    box(0,i,.56,1.12,.14,.11,0xbb7946,3)
    box(i,.56,0,.14,.1,1.1,0xae6b39,3)
  }
  rod(-.43,-.43,.59,.43,.43,.59,.072,0xcd864c,3)
  pop()
}
function scatterRubble(w,h){
  for(let i=0;i<135;i++){
    let x=(w-.3-detailRandom()**2*3)*(i%2?1:-1),z=(detailRandom()-.5)*h*2
    if(i%3==1){x=(detailRandom()-.5)*w*2;z=-h+detailRandom()*2.6}
    let s=detailRandom()**2*.22+.04
    push(x,.006,z,i,0,detailRandom()*.22)
    box(0,s*.22,0,s*1.6,s*.64,s,tint(theme.stone,1.2*detailRandom()+.42),ROCK,s*.15)
    if(i%23==2){
      rod(-.28,.062,0,.28,.062,0,.039,0xd4bb98)
      for(let d of [-1,1])for(let j of [-1,1])oval(d*.28,.067,j*.04,.07,.055,.058,0xcfb58c,0,5)
    }
    pop()
  }
}
function wallCourse(w,open,cut){
  const height=cut?1:12,c=theme.stone
  for(let j=0;j<height;j++){
    for(let s of [-1,1]){
      let x=(open&&j<6)?1.8:0
      while(x<w+.1){
        let len=min(w+.31-x,(j%2&&x<.1)?.8:1.15+detailRandom()*.78)
        if(w+.31-x-len<.38)len=w+.31-x
        box(s*(x+len/2),j*.74+.35,-.34,len-.019,.723,.69+detailRandom()*.09,tint(c,.72+detailRandom()*.45),ROCK,.049)
        x+=len
      }
    }
  }
  if(!cut)for(let s of [-1,1]){
    box(s*(w+1.9)/2,.24,.1,w-1.9,.46,.32,c,ROCK,.07)
    box(s*(w+1.9)/2,4.57,.09,w-1.9,.26,.32,c,ROCK,.05)
  }
}
function carveRoom(r){
  carving=r;detailRandom=randomStream(r.seed)
  mesh=r.blocks=new MeshBatch(524288)
  let {w,h}=r
  push(r.x,0,r.z)
  layFlagstones(w,h)
  sunInlay(r.exit?4.66:3.68)
  for(let j=0;j<4;j++){
    let width=j%2?h:w,length=j%2?w:h,door=r.doors[j],cut=j==2
    push(0,0,0,-j*PI/2);push(0,0,-length)
    wallCourse(width,!!door||j==0,cut)
    if(!cut){
      if(!j||door)processionalArch(door)
      for(let s of [-1,1]){
        buttress(s*(width-2.42),.22)
        if(!j||!door)pennant(s*(width-4.12),.29)
        if(j==0)brazier(s*2.42,.96,1.62)
        else if(s==1)brazier(width-2.36,1.26,1.68)
      }
    }
    if(door&&(j==0||j==1)){
      let gap=spacing-length-(j?door.w:door.h)
      push(0,0,-gap/2);layFlagstones(2,gap/2)
      for(let s of [-1,1]){
        push(s*1.89,0,0,-s*PI/2)
        wallCourse(gap/2,false,j==1&&s==1)
        if(j==0||s==-1)brazier(0,.25,1.35,true)
        pop()
      }
      pop()
    }
    pop();pop()
  }
  for(let s of [-1,1]){
    crystals(s*(w-2.14),-h+1.73,theme==depths[1]?1.68:1)
    crystals(s*(w-1.3),1.85,1.12)
    if(!r.id||r.exit)brazier(s*4.74,4.58,1.47)
    for(let i=0;i<2;i++)barrel(s*(w-1.86-i*1.03),h-1.45)
    crate(s*(w-1.15),-h+3.2)
  }
  for(let p of r.spires){
    buttress(p.x-r.x,p.z-r.z,2.4,.58)
    brazier(p.x-r.x,p.z-r.z,3.06)
  }
  scatterRubble(w,h)
  if(r.exit){
    for(let i=0;i<4;i++)box(0,.12*i,-h+.85,4.4-.22*i,.19,3.4-.56*i,theme.stone,ROCK,.067)
  }
  pop();mesh.upload(true);mesh=actors
}
function torchFlame(p,t){
  let {x,y,z,c}=p
  t+=x*21+z*7
  let f=sin(t*8)*.12+sin(t*19)*.09,core=c>>16>200?0xffec58:0xccffff
  push(x,y,z)
  for(let i=0;i<8;i++){
    let u=i*2.4+t*.9,r=i?.23:0,h=(i?.57:1.04)+sin(i*14+t*8)*.21
    push(r*cos(u),0,r*sin(u),u,.19*cos(t*6+i),.19*sin(t*7+i))
    lathe(0,0,0,.17,h,.17,[0,1,.34,.93,.68,.54,1,0],i%3?c:core,6,5)
    pop()
  }
  for(let i=0;i<15;i++){
    let u=(t*.77+i*.213)%1
    if(u<0)u++
    let s=.029*(1-u)
    spike(sin(i*33+t*2)*(.33+u*.23),u*1.85,cos(i+t)*.38,s,s*3,core,6,4)
  }
  pop()
  glow(x,y+.34,z+.25,2.53+f,c,1.7)
  glow(x,y+.24,z+.35,.82,core,.94,1.6)
  lamp(x,y+.45,z,c,5.7,1+f*.52)
}
function portal(r,t){
  const ready=unlocked(),c=ready?ice:theme.gem
  push(r.x,2,r.z-r.h+1.29,0,PI/2)
  for(let i=0;i<3;i++)ring(0,0,0,1.63-i*.12,i?.024:.105,i==1?gilt:c,5,60)
  for(let i=0;i<12;i++){
    push(0,0,0,i*PI/6+t*.32)
    box(0,0,1.22,.09,.1,.24,gilt,5);pop()
  }
  if(ready){
    let old=mesh;mesh=radiance
    for(let i=1;i<=18;i++)ring(0,0,0,i*.078,.092,c,-3,48,t+i*.3,4.8,.026*i)
    mesh=old
  }
  pop()
  glow(r.x,2,r.z-r.h+1.49,3.6,c,ready?1.2:.46)
  lamp(r.x,1.65,r.z-r.h+1.57,c,4)
}
function renderChambers(hero,t){
  for(let r of rooms){
    if(abs(hero.x-r.x)>23||hero.z-r.z>29||hero.z-r.z< -14)continue
    if(!r.blocks)carveRoom(r)
    sceneMeshes.push(r.blocks)
    for(let b of r.shade)contact(b.x,b.z,b.r,b.r)
    for(let b of r.torches)if(hypot(b.x-hero.x,b.z-hero.z)<16)torchFlame(b,t)
    for(let b of r.crystals){
      glow(b.x,b.y,b.z+.33,b.scale*2.75,theme.gem,.85)
      lamp(b.x,b.y,b.z,theme.gem,2.82*b.scale)
    }
    if(r.exit)portal(r,t)
    for(let chest of r.chests)treasureCoffer(chest,t)
  }
}
