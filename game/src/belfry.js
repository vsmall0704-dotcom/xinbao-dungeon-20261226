'use strict'
const goldLeaf=0xffba44,brass=0xb78036,bronze=0x815131,ink=0x182035,iron=0x3f5066,
  pearl=0xe2ebff,ice=0x42faff,ember=0xff6621,ruby=0xe11334,bone=0xe9cba2
const realms=[null,
  {name:'Ashen Cloister',dye:0xa91832,jewel:0x18cdee,stone:0x46506a,slab:0x57617b,
    fire:0xff6817,sky:[.42,.57,.85],fog:[.075,.147,.26]},
  {name:'Sapphire Reliquary',dye:0x046b83,jewel:0xb553ff,stone:0x384968,slab:0x496278,
    fire:0x0ddfff,sky:[.50,.72,.84],fog:[.061,.168,.24]},
  {name:'Throne of Cinders',dye:0x9e102b,jewel:0xff360e,stone:0x4e4056,slab:0x524860,
    fire:0xff4609,sky:[.74,.44,.57],fog:[.27,.041,.061]}]
let theme=realms[1]
const spacing=22, sides=[[0,-1],[1,0],[0,1],[-1,0]]
function excavate(seed,level){
  const rand=stream(seed),rooms=[],halls=[]
  function link(a,b,i){
    a.doors[i]=b;b.doors[(i+2)%4]=a
    halls.push({x:(a.x+b.x)/2,z:(a.z+b.z)/2,angle:i*PI/2,a,b})
  }
  function dig(a,i){
    const x=a?a.x+sides[i][0]*spacing:0,z=a?a.z+sides[i][1]*spacing:0
    let r={x,z,id:rooms.length,doors:[null,null,null,null],seed:floor(rand()*1e9),
      seen:false,cleared:false,enemies:[],radius:rooms.length?7+floor(rand()*3):8,steps:a?a.steps+1:0}
    rooms.push(r)
    if(a)link(a,r,i)
    return r
  }
  const entrance=dig(null,0)
  dig(entrance,0)
  if(level===1){
    dig(entrance,1)
    dig(entrance,3)
  }
  while(rooms.length<6+level){
    const options=[]
    for(const a of rooms)for(let i=0;i<4;i++){
      const x=a.x+spacing*sides[i][0],z=a.z+spacing*sides[i][1]
      if(level===1&&x===0&&z===spacing)continue
      if(abs(x)>2*spacing||z>spacing||z< -3*spacing||rooms.some(b=>b.x===x&&b.z===z))continue
      options.push([a,i])
    }
    dig(...options[floor(rand()*options.length)])
  }
  for(const a of rooms)for(let i=0;i<2;i++){
    let b=rooms.find(b=>b.x===a.x+spacing*sides[i][0]&&b.z===a.z+spacing*sides[i][1])
    if(b&&!a.doors[i]&&rand()<.48)link(a,b,i)
  }
  let exit=rooms.reduce((a,b)=>a.steps>b.steps?a:b)
  exit.exit=true;exit.radius=9
  // Flood from the destination once. Loops and shortcuts count as real doors.
  const frontier=new Set([exit])
  for(const r of frontier)for(const next of r.doors)if(next&&!frontier.has(next)){
    next.towardsExit=r;frontier.add(next)
  }
  return {rooms,halls,exit}
}
function furnaceGrate(x,z,side){
  joint(x,0,z,side?PI/2:0)
  box(0,-.122,0,1,.07,1,ember,MAGMA)
  for(let i=-2;i<=2;i++){
    box(i*.202,-.026,0,.057,.048,1,0x341827,METAL)
  }
  for(let s of [-1,1])box(0,-.009,s*.444,1,.058,.086,bronze,METAL)
  const spark=(time*.59+x*7+z*3+200)%1
  gem(.23*sin(x+time),.07+spark*.91,0,.015,.076,.013,0xffb42d,LIT)
  glow(0,.21,0,1.22,0xff3300,.42,.83)
  back()
}
function paving(w,rand,foundry){
  box(0,-.23,0,w*2,.26,w*2,ink,STONE)
  for(let j=-w;j<w;j++)for(let i=-w;i<w;i++){
    const x=i+.5,z=j+.5,edge=max(abs(x),abs(z))
    const color=shade(theme.slab,(.78+.30*rand())*(edge>w-1?.53:edge>w-2?.72:1))
    if(foundry&&edge===5.5){
      furnaceGrate(x,z,abs(x)>abs(z))
      continue
    }
    box(x,-.097,z,.992,.19,.992,color,SLATE,true)
    if(rand()<.14){
      let s=rand()*.7
      facet([i+.02,.002,j+.21],[i+.025,.002,j+.25],[x,.002,j+s],0x252135,STONE)
      facet([x,.002,j+s],[x-.03,.002,j+s+.01],[x+.17,.002,j+s+.19],0x252135,STONE)
    }
  }
  for(let j=0;j<4;j++){
    joint(0,0,0,j*PI/2)
    for(const k of [0,.19])box(0,.006,-w+2+k,2*w-4,.014,.036,brass,METAL)
    for(let i=2-w;i<=w-2;i+=2){
      joint(i,.01,-w+2.1,PI/4)
      box(0,0,0,.28,.021,.28,bronze,METAL)
      box(0,.012,0,.15,.024,.15,goldLeaf,METAL)
      back()
    }
    back()
  }
}
function chimeSeal(r,awake){
  const metal=awake?goldLeaf:brass
  for(let i=0;i<4;i++)circle(0,.011,0,r-[0,.12,.43,1.08][i],i===1?.072:.029,metal,METAL,64)
  for(let j=0;j<32;j++){
    joint(0,0,0,j*TAU/32)
    if(j%4===0){
      const l=j%8===0?.66:.21
      facet([-.21,.022,r-.36],[0,.022,r+l],[0,.022,r-1.07],goldLeaf,METAL)
      facet([.21,.022,r-.36],[0,.022,r+l],[0,.022,r-1.07],bronze,METAL)
      gem(0,.041,r-.35,.108,.038,.216,awake?ice:theme.jewel)
    }else{
      box(0,.024,r-.27,.037,.015,.175,metal,METAL)
      box(.054,.024,r-.24,.091,.015,.023,metal,METAL)
      if(j%2===0)facet([-.17,.016,r-.5],[.17,.016,r-.5],[0,.016,r-.8],brass,METAL)
    }
    back()
  }
}
// The nave's runners and the reliquary's inlaid paths end at actual open arches.
function wayfinding(room){
  const w=room.radius
  if(depth===1){
    box(0,.012,0,3.1,.014,3.1,theme.dye,SILK)
  }else if(depth===2){
    joint(0,.018,0,PI/4)
    for(let j=0;j<4;j++){
      joint(0,0,0,j*PI/2)
      for(const r of [2.87,3.05,3.22])box(0,0,r,2*r,.023,.055,r===3.05?theme.jewel:brass,METAL)
      back()
    }
    back()
  }
  for(let i=0;i<4;i++){
    const target=room.doors[i]
    if(!target)continue
    joint(0,0,0,-i*PI/2)
    const far=depth===1?1.54:4.3,len=w-far
    if(depth===1)box(0,.012,-w+len/2,3.1,.014,len,theme.dye,SILK)
    for(const s of [-1,1]){
      for(const x of [1.33,1.49])box(x*s,.024,-w+len/2,.04,.01,len,brass,METAL)
      for(let j=0;j<2;j++){
        const z=-w+1.19+j*.51
        const c=target.cleared?0x55e0c3:target.exit?goldLeaf:ice
        sail([0,.044,z],[s*.69,.044,z+.44],[s*.69,.044,z+.61],[0,.044,z+.21],c,LIT)
      }
    }
    back()
  }
}
function column(x,z,h,r){
  grounding(x,z,1.42*r,1.45*r)
  joint(x,0,z,PI/10)
  drum(0,h/2,0,r*.79,h,theme.stone,STONE)
  for(const y of [.22,.57,.75,h-.77,h-.5,h-.2]){
    const rim=y===.75||y===h-.77
    drum(0,y,0,r*(rim?.96:y===.57||y===h-.5?1.12:1.23),rim?.115:.41,rim?brass:theme.stone,rim?METAL:STONE,coneBand)
  }
  for(let j=0;j<8;j++){
    joint(0,0,0,j*PI/4)
    box(0,h/2,r*.745,r*.17,h-1.5,r*.12,shade(theme.stone,1.24),STONE,true)
    back()
  }
  back()
}
function hangingSilk(x,z,width){
  joint(x,0,z,0,0,0,width)
  beam(-.99,4.62,0,.99,4.62,0,.066,brass,METAL)
  for(let s of [-1,1]){
    gem(s,4.62,0,.13,.13,.13,goldLeaf,METAL)
    sail([0,1,0],[s*.8,1.62,0],[s*.8,4.61,0],[0,4.61,.072],theme.dye,SILK)
    beam(s*.73,4.6,.042,s*.73,1.63,.042,.029,goldLeaf,METAL)
    beam(s*.73,1.63,.042,0,1.11,.042,.029,goldLeaf,METAL)
    facet([s*.51,3.42,.09],[s*.18,2.8,.09],[s*.21,2.45,.09],goldLeaf,METAL)
    facet([s*.48,2.58,.09],[0,2.17,.09],[0,1.91,.09],goldLeaf,METAL)
  }
  gem(0,2.95,.09,.19,.57,.054,goldLeaf,METAL)
  gem(0,2.95,.155,.09,.23,.055,theme.jewel)
  back()
}
function voussoirs(radius,y,z,width,c){
  for(let i=0;i<15;i++){
    const a=PI*(i+.5)/15
    joint(radius*cos(a),y+radius*sin(a),z,0,0,a)
    box(0,0,0,width*(i===7?1.32:1),radius*.203,.64,i===7?brass:shade(c,i%2?.84:1),i===7?METAL:STONE,true)
    back()
  }
}
function archway(open){
  for(let s of [-1,1])column(2.47*s,.21,3.52,.514)
  voussoirs(2.46,3.08,.15,.68,theme.stone)
  joint(0,3.08,.48,0,-PI/2)
  circle(0,0,0,2.15,.064,brass,METAL,28,0,PI)
  back()
  if(open)return
  // Backlit rose window and stone tracery.
  joint(0,2.71,.11,0,PI/2)
  for(let i=0;i<16;i++){
    joint(0,0,0,i*TAU/16)
    facet([0,0,0],[-.32,0,1.62],[.32,0,1.62],shade(theme.jewel,i%2?.38:.65),JEWEL)
    facet([0,.01,.24],[-.27,.01,1.13],[.27,.01,1.13],theme.jewel,JEWEL)
    box(0,.032,.91,.058,.06,1.38,ink,METAL)
    gem(0,.052,1.4,.108,.06,.16,pearl,LIT)
    back()
  }
  for(let r of [.42,1.18,1.64,1.78])circle(0,.06,0,r,.095,r===1.64?ink:brass,METAL,32)
  gem(0,.035,0,.34,.19,.4,ice,LIT)
  back()
  glow(0,2.7,.36,3.4,theme.jewel,.45)
}
function torch(x,y,z,size,t,fire,lit){
  joint(x,y,z,0,0,0,size)
  const beat=sin(10*t+x*31)*.09+.93
  drum(0,.16,0,.45,.31,iron,METAL,coneBand)
  drum(0,.8,0,.19,1.2,ink,METAL)
  for(let y of [.43,1.21,1.39])drum(0,y,0,.255,.1,goldLeaf,METAL)
  joint(0,1.63,0,0,PI)
  drum(0,0,0,.52,.43,bronze,METAL,taper)
  back()
  drum(0,1.84,0,.54,.095,goldLeaf,METAL)
  for(let j=0;j<7;j++){
    const a=TAU*j/7,X=cos(a),Z=sin(a)
    cone(.49*X,1.99,.49*Z,.076,.41,brass,METAL)
    joint(.26*X,1.94,.26*Z,0,.24*Z,.28*X)
    gem(0,.17,0,.17,beat*(.43+.16*sin(j*7+t*8)),.17,fire,LIT)
    back()
    const u=(t*.64+j*.173)%1
    gem(.32*X+.14*sin(u*6),2+u*1.96,.39*Z,.023,.065,.023,0xffc454,LIT)
  }
  const core=fire===0x0ddfff?0xcffeff:0xffea76
  gem(.062*sin(t*8),2.14,0,.287,.83*beat,.287,core,LIT)
  glow(0,2.21,0,2.18*size,fire,.9,2.27*size,.67*size)
  glow(0,2.21,0,.674*size,core,.68,1.23*size,.7*size)
  if(lit)candle(0,2.28,.33,fire,5.92*size,4.72*size*beat)
  back()
}
function quartz(x,z,size,rand,lit){
  grounding(x,z,size*1.49,size)
  joint(x,0,z,0,0,0,size)
  for(let i=0;i<7;i++){
    const a=TAU*i/6,h=i===6?1.35:.32+rand()*.52,r=.24+h*.09
    joint(i===6?0:.39*cos(a),.025,i===6?0:.39*sin(a),-a,0,i===6?.07:-.22-rand()*.69)
    gem(0,h*.73,0,r,h,r,shade(theme.jewel,.71+rand()*.44))
    facet([0,h*1.73,0],[r*.34,h*1.21,r*.81],[0,h*.74,r*.94],0xe3ffff,LIT)
    back()
  }
  glow(0,.93,.25,2.49,theme.jewel,.51,2.31,.831)
  if(depth===2){
    for(let i=0;i<6;i++){
      const a=time*.638+i*TAU/6
      gem(cos(a)*.87,1.44+sin(a*3)*.35,sin(a)*.874,.11,.253,.11,0x95d6ff)
      glow(cos(a)*.87,1.44+sin(a*3)*.35,sin(a)*.874,.39,ice,.55)
    }
  }
  if(lit)candle(0,.78,.64,theme.jewel,4.4,2.7)
  back()
}
function woodenCache(x,z,barrel,rot){
  grounding(x,z,1.2,1.07)
  joint(x,0,z,rot)
  if(barrel){
    drum(0,.66,0,.523,1.32,0x9c5731,STONE,coneBand)
    for(let y of [.18,.37,1.04])drum(0,y,0,.53,.103,iron,METAL)
    drum(0,1.32,0,.39,.03,0x5e3423,STONE)
  }else{
    box(0,.57,0,1.13,1.13,1.13,0x66371e,STONE,true)
    for(let i=0;i<4;i++){
      joint(0,0,0,i*PI/2)
      for(let s of [-1,1]){
        box(.488*s,.57,.56,.124,1.14,.096,0xa06236,STONE)
        box(0,.57+.474*s,.56,.91,.109,.096,0xb16d3c,STONE)
      }
      beam(-.414,.147,.564,.414,.993,.564,.142,0x975329,STONE,cube)
      back()
    }
  }
  back()
}
function carveWall(w,door,rand,t,full){
  for(let j=0;j<8;j++){
    const count=w-2
    for(let i=-count;i<count;i++){
      const l=w/count,x=(i+.5)*l
      if(door&&abs(x)<2.07&&j<6)continue
      box(x,j*.78+.38,-.39,l-.024,.769,.77,shade(theme.stone,.63+rand()*.29),STONE,true)
    }
  }
  archway(door)
  if(door){
    // A fan of light spills from each doorway into the nave.
    for(let j=0;j<7;j++){
      let x=(j-3)*.51
      alpha=.029+.01*sin(time+j*7)
      sail([x-.21,4.62,.08],[x+.121,4.62,.08],[x+.99,.016,4.75],[x-.63,.016,4.75],
        depth===3?0xff630e:0x4bafff,LIGHT)
    }
    alpha=1
    glow(0,1.17,-.42,3.24,depth===3?0xe63a0b:0x2389ef,.35,4.13)
    if(!full)candle(0,1.86,-.69,depth===3?ember:0x28caff,5,3.84)
  }
  for(const s of [-1,1]){
    const x=s*(w+2.3)/2
    box(x,.25,.013,w-2.31,.5,.38,theme.stone,STONE,true)
    box(x,.52,.13,w-2.31,.08,.256,brass,METAL)
    column(s*(w-.44),.41,6.1,.72)
    column(s*(w-1.74),.23,6.16,.49)
    hangingSilk(s*(w*.5+.32),.31,1.16)
    torch(3.04*s,0,1.16,1.1,t,theme.fire,full)
    if(s===1||theme===realms[2])quartz((w-1.7)*s,1.37,depth===2?1.59:1.05+rand()*.32,rand,full)
    else{
      woodenCache(s*(w-1.64),1.44,false,.19)
      woodenCache(s*(w-2.75),1.83,true,.1)
    }
    // Links of suspended iron chain, dipping between the columns.
    for(let j=0;j<17;j++){
      const u=j/16
      beam(s*(2.64+(w-3)*u),4.64-4.7*u*(1-u),.71,s*(2.64+(w-3)*(u+.055)),
        4.64-4.7*(u+.055)*(.945-u),.71,.048,j%2?brass:ink,METAL,cube)
    }
  }
}
function scatteredRelics(w,rand){
  for(let i=0;i<79;i++){
    let s=rand()>.5?1:-1,x=s*(w-rand()*2.8),z=(rand()*2-1)*w
    if(i%2){let a=x;x=z;z=a}
    if(abs(x)<2.2||abs(z)<2.2)continue
    const r=.052+rand()*.223
    joint(x,0,z,rand()*6)
    shortBody.put(0,.046,0,r,r*.58,r*.82,shade(theme.stone,.55+rand()),STONE)
    if(i%14===0){
      for(let j=0;j<3;j++){
        beam(0,.111,.097*j,.54,.1,.08*j,.048,bone)
        orb(.54,.11,.08*j,.082,.07,.064,bone)
      }
      skullMask(-.19,.18,.08,.39,0)
    }
    back()
  }
}
function corridor(h){
  joint(h.x,0,h.z,-h.angle)
  const a=11-h.a.radius,b=11-h.b.radius
  for(let i=-b;i<a;i++){
    for(let j=-2;j<2;j++)box(j+.5,-.129,i+.5,.99,.25,.993,theme.slab,SLATE,true)
    for(let s of [-1,1]){
      box(s*1.77,.006,i+.5,.05,.024,1,brass,METAL)
      box(s*2.33,1.61,i+.5,.654,3.24,.987,theme.stone,STONE,true)
    }
  }
  torch(-1.64,0,.3,.68,time,theme.jewel,true)
  torch(1.64,0,.3,.68,time,theme.jewel,false)
  back()
}
function descentPortal(x,z,open){
  joint(x,0,z)
  const c=open?ice:0xf7552b
  for(let i=0;i<4;i++)box(0,.08*i,0,3.4-i*.26,.136,2.6-i*.26,theme.stone,STONE,true)
  joint(0,1.69,0,0,PI/2)
  circle(0,0,0,1.44,.28,brass,METAL,24)
  circle(0,.16,0,1.27,.097,c,LIT)
  for(let j=0;j<28;j++){
    joint(0,0,0,j*TAU/28+time*.65)
    gem(0,.17,1.51,.052,.043,.135,c)
    if(open){
      alpha=.47+.18*sin(time*2+j)
      facet([0,0,0],[-.15,0,1.3],[.15,0,1.3],c,LIGHT)
      alpha=1
    }
    back()
  }
  back()
  glow(0,1.52,.25,3.14,c,open?1:.38)
  candle(0,1.42,.71,c,5,2)
  back()
}
function cathedral(){
  for(const r of dungeon.rooms){
    const dx=player.x-r.x,dz=player.z-r.z,w=r.radius
    if(abs(dx)>w+8||dz>w+16||dz< -w-5)continue
    const rand=stream(r.seed)
    joint(r.x,0,r.z)
    paving(w,rand,depth===3&&!r.exit)
    if(r.exit||depth===3)chimeSeal(r.exit?4.62:3.76,r.cleared)
    else if(depth===1)chimeSeal(1.32,r.cleared)
    wayfinding(r)
    scatteredRelics(w,rand)
    for(let i=0;i<4;i++){
      const vx=sides[i][0],vz=sides[i][1],dist=w-dx*vx-dz*vz
      const facing=vx*cam.forward[0]+vz*cam.forward[2]
      if(facing<-.53||dist<.12||dist<3.28&&facing<.47)continue
      if(dist>17||facing<.44&&dist>10)continue
      joint(vx*w,0,vz*w,-i*PI/2)
      carveWall(w,!!r.doors[i],stream(r.seed+43*i),time,facing>.46)
      back()
    }
    if(r.exit&&depth<3)descentPortal(0,-2,opened())
    if(r.cleared&&!r.exit)bell(0,1.48+.08*sin(time*2),0,.69,true)
    for(let i=0;i<85;i++){
      const x=rand()*w*2-w,z=rand()*w*2-w,h=(rand()*5+time*.31)%5,u=.011+rand()*.021
      gem(x+.3*sin(time+i),h,z,u,u*1.55,u,i%4?0xffb448:ice,LIT)
      if(i%3===0)glow(x,h,z,.168,0xffb03d,.41)
    }
    back()
  }
  for(const h of dungeon.halls)if(abs(h.x-player.x)<12&&abs(h.z-player.z)<16) corridor(h)
}
