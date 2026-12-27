'use strict'
const mail=0x293249,silver=0xbacfe9,velvet=0xc0092b,scarlet=0xfc2437,amethyst=0xbc4dff
const bellMesh=profileMesh([[-.5,0],[-.5,1],[-.38,1],[-.26,.8],[.27,.59],[.45,.42],[.5,0]],16,.46)
function bell(x,y,z,s,radiant){
  joint(x,y,z,0,0,0,s)
  drum(0,0,0,.53,.93,goldLeaf,METAL,bellMesh)
  drum(0,-.339,0,.5,.053,bronze,METAL)
  drum(0,-.424,0,.534,.053,radiant?ice:0xffde71,LIT)
  orb(0,-.52,0,.136,.166,.136,brass,METAL)
  joint(0,.49,0,0,PI/2)
  circle(0,0,0,.131,.082,brass,METAL,10)
  back()
  gem(0,0,.394,.106,.186,.054,radiant?ice:ruby)
  if(radiant)glow(0,0,0,1.84,goldLeaf,.8)
  back()
}
function pennon(s,t,run){
  // Double silk tails. The gold border follows each fold of the cloth.
  function edge(i,side){
    let u=i/11,wind=sin(t*4-u*6+s)*.12,extension=run*.32
    return [s*.132+(1.36+extension)*u+wind*u+side*(.167-.082*u),
      1.606-u*(.69-extension+s*.18)+.15*sin(u*6-t*4)*u+(i===11?side*.106:0),
      -.477-u*(.76+extension)+.094*sin(u*9+t*5)+side*.04]
  }
  let a=edge(0,-1),b=edge(0,1)
  for(let i=1;i<=11;i++){
    const c=edge(i,-1),d=edge(i,1)
    sail(a,b,d,c,s>0?scarlet:velvet,SILK)
    if(s>0)beam(...b,...d,.014,goldLeaf,METAL,cube)
    if(i===10)beam(...c,...d,.023,goldLeaf,METAL,cube)
    a=c;b=d
  }
}
function wingHelm(){
  orb(0,1.945,0,.466,.458,.447,0x9ab2d7,METAL)
  drum(0,1.901,0,.466,.176,mail,METAL)
  drum(0,2.014,0,.47,.047,goldLeaf,METAL)
  for(let s of [-1,1]){
    joint(.403*s,1.951,.002,0,0,-s*.46)
    for(let i=0;i<3;i++){
      const h=.832-i*.149
      joint(s*i*.073,.065-i*.044,-i*.083,0,-.29-i*.17,-s*i*.18)
      spikeMesh.put(0,h*.5,0,.139,h,.128,i===0?goldLeaf:pearl,METAL)
      back()
    }
    back()
    joint(.45*s,1.945,0,0,0,PI/2)
    drum(0,0,0,.182,.099,goldLeaf,METAL,coneBand)
    drum(0,-s*.062,0,.094,.056,ice,JEWEL)
    back()
    joint(s*.167,1.92,.435,s*.28,0,s*.19)
    box(0,0,0,.242,.049,.043,ice,LIT)
    back()
  }
  joint(0,1.947,0,0,0,PI/2)
  circle(0,0,0,.465,.078,goldLeaf,METAL,18,-PI/2,PI)
  back()
  gem(0,2.055,-.442,.102,.191,.054,goldLeaf,METAL)
  gem(0,2.062,-.484,.052,.113,.04,ice,LIT)
  glow(0,2.062,-.531,.272,ice,.57)
  gem(0,1.93,.458,.063,.201,.061,goldLeaf,METAL)
}
function sunBlade(){
  drum(0,0,0,.07,.65,0x401927,SILK)
  gem(0,-.32,0,.132,.158,.12,goldLeaf,METAL)
  for(let s of [-1,1]){
    beam(0,.266,0,s*.359,.286,0,.098,goldLeaf,METAL,taper)
    beam(s*.306,.296,0,s*.39,.492,0,.083,goldLeaf,METAL,pointMesh)
    let a=[0,.32,.081],b=[0,1.917,.065],c=[s*.179,.59,0],d=[s*.107,1.742,0]
    sail(a,b,d,c,s===1?0x17cfff:0x92fcff,LIT)
    facet(b,d,[0,2.109,0],0xf2ffff,LIT)
    beam(...c,...d,.027,0xd9ffff,LIT,cube)
    beam(...d,0,2.109,0,.023,pearl,LIT,cube)
    facet([0,.32,.1],c,[0,.724,.108],goldLeaf,METAL)
  }
  gem(0,.337,.106,.126,.212,.103,brass,METAL)
  gem(0,.337,.162,.079,.138,.091,ice,LIT)
  for(let i=0;i<3;i++)gem(0,.821+i*.19,.086,.042-i*.006,.077,.017,pearl,LIT)
  glow(0,1.39,0,.48,0x00bdff,.48,.81)
}
function sweepAngle(p,q){
  return (p.chain===2?-1:1)*(1.28-2.93*q)
}
function lightCut(p,q){
  const side=p.chain===2?-1:1
  const tip=sweepAngle(p,q),length=min(2.67,q*4.91)
  for(let j=0;j<32;j++){
    const t=j/32,t2=(j+1)/32
    function pt(u,r){
      const a=tip+u*length*side
      return [sin(a)*r,1.21+.11*sin(a)*side-.54*u+.19*cos(a),cos(a)*r]
    }
    let r=3.09-.28*t
    alpha=sqrt(1-t)
    sail(pt(t,r),pt(t2,r),pt(t2,r-.15),pt(t,r-.15),0xa0ffff,LIGHT)
    alpha=sqrt(1-t)*.91
    sail(pt(t,r-.15),pt(t2,r-.15),pt(t2,r-.92+.57*t2),pt(t,r-.92+.57*t),0x00baff,LIGHT)
    alpha=1
    if(j%3===0)glow(...pt(t,r-.19),.85,0x059fff,.56*(1-t))
    beam(...pt(t,r+.118),...pt(t2,r+.118),.023*(1-t),ice,LIT,cube)
  }
}
function lanternKnight(p){
  const moving=clamp(p.speed/5),walk=sin(p.step)*moving
  const q=clamp((.33-p.slash)/.33),swing=p.slash>0?sin(q*PI):0
  const hand=p.chain===2?-1:1
  grounding(p.x,p.z,1.06,.77,.95)
  hitTint=p.hit>.23?.61:0
  joint(p.x,.044+abs(walk)*.083,p.z,p.a,p.dash>0?.37:.064*moving)
  if(p.slash>0)lightCut(p,q)
  for(let s of [-1,1]){
    joint(s*.223,.77,0,0,walk*.65*s,-s*(.13+.17*swing))
    drum(0,-.193,0,.16,.412,mail,SILK)
    joint(0,-.368,0,0,.25*max(0,-walk*s))
    drum(0,-.116,0,.166,.363,silver,METAL,coneBand)
    drum(0,-.027,0,.187,.074,goldLeaf,METAL)
    box(0,-.319,.065,.321,.215,.522,ink,METAL,true)
    box(0,-.302,.224,.321,.18,.23,brass,METAL,true)
    back();back()
  }
  joint(0,.017*sin(time*3),0,swing*-.27*hand)
  drum(0,.873,0,.471,.52,mail,SILK,taper)
  drum(0,.632,0,.478,.055,goldLeaf,METAL)
  drum(0,1.205,0,.39,.586,silver,METAL,coneBand)
  drum(0,.974,0,.427,.147,0x562325,SILK)
  gem(0,.96,-.402,.145,.145,.076,goldLeaf,METAL)
  gem(0,.967,.426,.154,.146,.055,goldLeaf,METAL)
  gem(0,.967,.477,.068,.079,.033,ruby)
  for(let s of [-1,1]){
    beam(s*.287,1.347,.255,0,1.124,.391,.038,goldLeaf,METAL,cube)
    beam(s*.21,1.406,.256,0,1.241,.4,.034,goldLeaf,METAL,cube)
    facet([0,.964,.44],[s*.163,.88,.391],[0,.512,.53],scarlet,SILK)
  }
  for(let s of [-1,1]){
    joint(.477*s,1.38,0,0,s*walk*.31,-s*(.23+.21*swing))
    orb(0,-.294,0,.161,.37,.171,mail)
    for(let i=0;i<2;i++){
      drum(0,-.055+i*.157,0,.263+i*.05,.195,silver,METAL,coneBand)
      drum(0,-.121+i*.157,0,.266+i*.05,.057,goldLeaf,METAL)
    }
    back()
  }
  joint(.635,1.033,.266,-.81,.14,.08)
  for(let i=0;i<3;i++){
    joint(0,0,i*.04,0,PI/2)
    drum(0,0,0,[.432,.373,.22][i],.076,[goldLeaf,ink,brass][i],METAL,coneBand)
    back()
  }
  gem(0,0,.17,.148,.274,.086,ice,JEWEL)
  back()
  // Turn the wrist through the same horizontal angle as the cutting edge.
  const engage=clamp(min(q*5.5,(1-q)*6.5))
  const wrist=mix(-1.17,sweepAngle(p,q)+swing*.27*hand,engage)
  const reach=mix(-.728,.914*sin(wrist)-.089,engage)
  const forward=mix(.33,.887*cos(wrist)+.18,engage)
  const lift=1.034+.177*engage
  beam(-.574,1.21,0,reach,lift,forward,.168,mail,METAL)
  orb(reach,lift,forward,.177,.184,.185,brass,METAL)
  joint(reach,lift,forward,wrist,mix(1.046,1.52,engage))
  joint(0,0,0,.31)
  sunBlade()
  back();back()
  wingHelm()
  drum(0,1.587,0,.476,.213,scarlet,SILK,coneBand)
  drum(0,1.529,0,.476,.065,velvet,SILK)
  // Short split cloak, fastening and lantern.
  for(let s of [-1,1]){
    let hem=[s*.562,.369+walk*s*.11,-.61]
    sail([0,1.5,-.415],[s*.33,1.48,-.29],hem,[0,.511,-.764],s>0?velvet:0xef1125,SILK)
    beam(...hem,0,.511,-.764,.039,goldLeaf,METAL,cube)
    beam(...hem,s*.33,1.48,-.29,.026,goldLeaf,METAL,cube)
    facet([s*.299,1.054,-.641],[0,.846,-.714],[0,.664,-.75],goldLeaf,METAL)
    pennon(s,time,moving)
  }
  bell(-.071,1.294,-.637,.41,false)
  back();back();hitTint=0
  candle(p.x-.89,2.83,p.z+.94,0xffd5a2,4.24,.68)
  candle(p.x+sin(p.a-1.15)*1.68,1.39,p.z+cos(p.a-1.15)*1.68,0x25aeff,3.87,1.61)
}
function skullMask(x,y,z,scale,eyes){
  joint(x,y,z,0,0,0,scale)
  orb(0,0,0,.479,.466,.428,bone)
  box(0,-.305,.148,.568,.281,.442,0xdec29a,0,true)
  for(let s of [-1,1]){
    joint(.206*s,.001,.362,0,0,s*.23)
    orb(0,0,0,.196,.172,.104,0x211222)
    if(eyes){
      orb(-s*.014,-.022,.074,.118,.081,.067,eyes,LIT)
      orb(-s*.014,-.021,.133,.042,.06,.019,0xffef92,LIT)
      glow(0,0,.19,.38,eyes,.92)
    }
    box(0,.144,.066,.389,.09,.161,bone,0,true)
    back()
    orb(.293*s,-.214,.26,.141,.112,.113,bone)
    for(let j=0;j<2;j++)box(s*(.058+.116*j),-.374,.398,.099,.154-j*.057,.081,bone,0,true)
  }
  cone(0,-.171,.434,.071,.159,0x251323)
  back()
}
function ramHorn(x,y,z,s,color){
  joint(x,y,z)
  beam(0,0,0,s*.37,.144,0,.172,color,METAL,taper)
  beam(s*.36,.14,0,s*.56,.45,-.035,.115,color,METAL,taper)
  beam(s*.54,.434,-.035,s*.524,.737,.03,.078,0xffebc1,METAL,pointMesh)
  back()
}
function reaperBlade(royal){
  const edge=royal?0xffb442:0x8be9ff
  drum(0,0,0,.055,2.36,0x794433,STONE)
  for(const y of [-1,.08,.76,.96])drum(0,y,0,.081,.101,goldLeaf,METAL)
  gem(0,1.201,0,.119,.244,.123,edge)
  for(let i=0;i<9;i++){
    const a=i/9,b=(i+1)/9
    function hook(u,top){return [u*1.14,1.036+.21*sin(u*PI)-.66*u*u-(top?0:.32*(1-u)),0]}
    sail(hook(a,true),hook(b,true),hook(b,false),hook(a,false),royal?bronze:iron,METAL)
    beam(...hook(a,false),...hook(b,false),.042,edge,LIT,cube)
    beam(...hook(a,true),...hook(b,true),.05,goldLeaf,METAL,cube)
  }
}
function vesperReaper(e,walk,attack){
  for(let s of [-1,1]){
    joint(s*.202,.841,0,0,.54*walk*s)
    beam(0,0,0,0,-.71,0,.087,bone)
    orb(0,-.45,0,.124,.137,.13,bone)
    box(0,-.707,.09,.245,.23,.44,iron,METAL,true)
    back()
  }
  joint(0,.04*abs(walk),0,-attack*.46,attack*.22)
  drum(0,.815,0,.492,.495,0x541735,SILK,taper)
  drum(0,1.04,0,.38,.106,brass,METAL)
  orb(0,1.281,0,.348,.34,.261,ink)
  for(let s of [-1,1]){
    for(let j=0;j<3;j++)beam(s*.017,1.117+j*.123,.245,s*.321,1.22+j*.121,.136,.047,bone)
    beam(s*.42,1.427,0,s*.616,1.033,.084,.088,bone)
    drum(s*.421,1.434,0,.25,.306,iron,METAL,coneBand)
    drum(s*.421,1.336,0,.264,.055,brass,METAL)
    cone(s*.462,1.66,0,.093,.328,bone)
    beam(s*.62,1.032,.087,s*.636,1.241,.445,.091,bone)
    orb(s*.636,1.241,.45,.142,.147,.131,bone)
  }
  joint(-.636,1.242,.461,0,-.29+attack*1.42,.253)
  joint(0,0,0,PI);reaperBlade(false);back();back()
  drum(0,1.531,0,.411,.151,0xb51a36,SILK)
  skullMask(0,1.925,.114,1.02,0xff2408)
  drum(0,2.223,.008,.534,.37,0x40456a,METAL,coneBand)
  drum(0,2.115,.008,.55,.083,brass,METAL)
  for(let s of [-1,1]){
    joint(s*.402,2.209,0,0,0,-s*.305,.888)
    ramHorn(0,0,0,s,bone);back()
  }
  gem(0,2.194,.531,.149,.241,.064,goldLeaf,METAL)
  gem(0,2.194,.584,.067,.128,.046,ruby)
  for(let i=0;i<12;i++){
    joint(0,2.132,0,i*TAU/12)
    orb(0,0,.545,.025,.027,.023,goldLeaf,METAL)
    back()
  }
  back()
}
function evilEye(e,attack){
  const t=time*8+e.phase,h=sin(t)*.18
  joint(0,1.635+h+.224*attack,0,0,.08*cos(t))
  for(let s of [-1,1]){
    joint(s*.273,.089,0,0,0,s*(h*1.93+.13))
    const a=[0,0,0],b=[s*.49,.526,.026],c=[s*1.225,.232,-.254]
    for(let j=0;j<3;j++){
      const d=[s*(j*.354+.15),-.49+.121*j,-.17],f=[s*(j*.354+.355),-.194+.126*j,-.24]
      facet(b,d,f,0x9139d9,SILK)
      facet(b,f,j===2?c:[s*(j*.354+.504),-.37+.121*j,-.17],0x5d1f9f,SILK)
      beam(...b,...d,.041,ink,METAL,taper)
    }
    facet(a,b,[s*.15,-.49,-.17],0x7334a6,SILK)
    beam(...a,...b,.082,ink,METAL)
    beam(...b,...c,.076,ink,METAL,taper)
    beam(...b,b[0]+s*.081,.762,0,.078,bone,0,pointMesh)
    back()
    beam(.286*s,.27,0,.441*s,.79,-.14,.137,0x8624b2,METAL,pointMesh)
    cone(.18*s,-.402,.183,.086,-.357,bone)
  }
  orb(0,0,0,.531,.55,.456,0x542288,METAL)
  orb(0,0,.314,.418,.424,.234,ink)
  orb(0,.014,.429,.31,.316,.173,0xff27a3,JEWEL)
  orb(0,0,.528,.11,.244,.115,0x230524)
  orb(-.095,.127,.61,.077,.079,.072,0xfff6fa,LIT)
  glow(0,0,.632,.82,0xff0d89,.46)
  back()
}
function ironTusk(e,walk,attack){
  for(let s of [-1,1])for(let j of [-1,1]){
    joint(s*.353,.633,j*.49,0,s*j*walk*.53)
    drum(0,-.222,0,.168,.49,0x822632)
    drum(0,-.491,.05,.198,.264,ink,METAL,coneBand)
    back()
  }
  joint(0,.031*abs(walk),0,0,attack*.37)
  orb(0,.88,-.19,.617,.612,1.025,0x842232,SILK)
  for(let j=0;j<4;j++){
    orb(0,1.131-j*.06,.08-j*.249,.651-j*.048,.438,.292,iron,METAL)
    beam(0,1.244-j*.04,.097-j*.246,0,2-j*.123,-.33-j*.246,.202,ember,JEWEL,pointMesh)
  }
  orb(0,.871,.566,.662,.605,.61,0xbe3024)
  box(0,.681,1.06,.74,.483,.468,0x5c1523,0,true)
  for(let s of [-1,1]){
    orb(s*.168,.71,1.287,.087,.122,.04,ink)
    joint(s*.327,.989,1.01,s*.51,0,s*.41)
    orb(0,0,0,.19,.104,.108,0xffc002,LIT)
    box(0,.139,-.032,.467,.153,.271,ink,METAL,true)
    back()
    beam(s*.328,.518,1.104,s*.571,.748,1.305,.136,bone,0,taper)
    beam(s*.571,.74,1.301,s*.67,1.17,1.211,.083,bone,0,pointMesh)
  }
  gem(0,1.286,.876,.169,.32,.227,brass,METAL)
  back()
}
function lastCantor(e,walk,attack){
  const rage=e.hp<e.max*.5
  const flame=rage?0xff3c08:0xff9816
  joint(0,.081*sin(time*2),0,0,.12*attack)
  joint(0,1.565,-.463,0,PI/2)
  for(let i=0;i<20;i++){
    joint(0,0,0,i*PI/10+time*.18)
    beam(0,0,1.178,0,0,i%2?1.49:1.792,.086,goldLeaf,METAL,spikeMesh)
    gem(0,.051,1.246,.048,.041,.098,flame,LIT)
    back()
  }
  circle(0,0,0,1.22,.103,brass,METAL,40)
  circle(0,0,0,1.114,.026,flame,LIT,40)
  back()
  drum(0,.614,0,.79,1.166,0x50153a,SILK,taper)
  drum(0,.186,0,.746,.075,brass,METAL)
  for(let j=0;j<12;j++){
    joint(0,0,0,j*PI/6)
    facet([-.106,.17,.766],[.106,.17,.766],[0,.561,.657],goldLeaf,METAL)
    gem(0,.257,.771,.048,.092,.031,ruby)
    back()
  }
  orb(0,1.163,0,.622,.709,.448,ink,METAL)
  for(let s of [-1,1]){
    for(let i=0;i<4;i++){
      beam(.047*s,.819+.16*i,.474,(.491+.049*i)*s,.994+.148*i,.194,.083,i%2?brass:bone,METAL,taper)
      facet([.4*s,1.5,-.29],[s*(1.42+i*.19),1.49-i*.19,-.435],[s*(.99+i*.25),.036+i*.09,-.72],i%2?velvet:0x811535,SILK)
    }
    joint(s*.77,1.51,0,0,attack*-.87,-s*(.31+.12*sin(time*3)))
    drum(0,-.426,0,.204,.744,iron,METAL)
    for(let j=0;j<3;j++){
      drum(0,j*.138,0,.417-j*.041,.169,ink,METAL,coneBand)
      drum(0,j*.138-.041,0,.427-j*.041,.041,goldLeaf,METAL)
      cone((j-1)*.196,.397,.044,.113,.642-.084*abs(j-1),bone)
    }
    beam(0,-.7,0,0,-.524,.4,.214,brass,METAL)
    orb(0,-.57,.513,.228,.227,.246,iron,METAL)
    joint(0,-.57,.5,0,attack*1.51,s*.17)
    if(s===-1){joint(0,0,0,PI,0,0,1.3);reaperBlade(true);back()}
    else bell(0,-.43,0,1.02,false)
    back();back()
  }
  gem(0,1.236,.471,.194,.312,.098,flame,LIT)
  glow(0,1.27,.563,.72,ember,.719)
  skullMask(0,1.986,.275,1.21,0xff2604)
  for(let s of [-1,1])ramHorn(.446*s,2.185,.13,s,brass)
  for(let i=0;i<10;i++){
    joint(0,2.348,.181,i*TAU/10)
    spikeMesh.put(0,.21,.491,.158,i%2?.685:1.019,.158,goldLeaf,METAL)
    gem(0,.079,.596,.079,.157,.069,ruby)
    gem(0,.113,.649,.032,.066,.024,0xff8134,LIT)
    back()
  }
  drum(0,2.304,.181,.56,.18,brass,METAL)
  drum(0,2.242,.181,.586,.061,goldLeaf,METAL)
  back()
}
function monster(e){
  const boss=e.kind===3,scale=boss?1.71:e.kind===0?1:e.kind===1?1.04:.972
  let strike=e.wind>0?-sin(PI*e.wind/e.delay)*.366:e.swing>0?sin(PI*e.swing/.34):0
  grounding(e.x,e.z,scale*1.14,scale*.89,e.kind===1?.56:.94)
  joint(e.x,.014,e.z,e.a,0,0,scale)
  hitTint=clamp(e.flash*(boss?2.1:4.2))
  let walk=sin(e.step)*e.speed
  if(e.kind===0)vesperReaper(e,walk,strike)
  if(e.kind===1)evilEye(e,strike)
  if(e.kind===2)ironTusk(e,walk,strike)
  if(boss)lastCantor(e,walk,strike)
  hitTint=0;back()
  if(boss){
    candle(e.x,3.16,e.z+1.97,ember,5,2.6)
    for(let j=0;j<18;j++){
      const u=(time*.46+j*.387)%1,a=time*.516+j*2.156
      gem(e.x+cos(a)*2.07,.14+u*4.43,e.z+sin(a)*1.312,.026,.088,.027,0xffda61,LIT)
      glow(e.x+cos(a)*2.07,.14+u*4.43,e.z+sin(a)*1.312,.39,0xff5a0f,.76)
    }
  }
}
function stampedCoin(x,y,z,tilt){
  joint(x,y,z,0,tilt)
  drum(0,0,0,.166,.063,0xd1750c,JEWEL)
  drum(0,.031,0,.147,.017,0xffdf4b,LIT)
  drum(0,.043,0,.105,.014,0xff9c0e,LIT)
  gem(0,.053,0,.044,.014,.076,0xffec75,LIT)
  back()
}
function glint(x,y,z,k){
  const shine=.73+.27*sin(time*5+x*7)
  gem(x,y,z,.024,.156*k*shine,.017,0xfffbcd,LIT)
  gem(x,y,z,.105*k*shine,.019,.023,0xfffbcd,LIT)
  glow(x,y,z,.48*k,goldLeaf,1.08,.48*k,.04)
}
function coffer(open){
  box(0,.435,0,1.53,.827,1.02,0x763b21,STONE,true)
  for(let s of [-1,1]){
    box(s*.671,.436,0,.149,.87,1.094,goldLeaf,METAL,true)
    box(0,.419+s*.354,0,1.639,.144,1.121,brass,METAL,true)
    for(let i=0;i<3;i++)orb(s*.682,.205+i*.198,.561,.045,.043,.041,goldLeaf,METAL)
  }
  joint(0,.801,-.491,0,open?-1.29:0)
  joint(0,0,.49,0,0,PI/2)
  drum(0,0,0,.501,1.56,0x793923,STONE)
  for(const i of [-1,0,1])drum(0,i*.657,0,.532,.168,goldLeaf,METAL)
  back();back()
  if(open){
    for(let j=0;j<17;j++)stampedCoin(.481*cos(j*4),.932+.166*sin(j*6),.24*sin(j*4),.43*sin(j))
    glow(0,1.12,.13,1.78,goldLeaf,.847,1.73,.21)
    glint(.32,1.264,.24,1.33)
  }else{
    glint(.48,1.18,.36,1.14)
  }
  box(0,.679,.606,.298,.35,.113,goldLeaf,METAL,true)
  gem(0,.722,.682,.074,.12,.043,ink,METAL)
}
const relicColors={coins:0xffb21d,flask:0xff0e3e,steel:0x24deff,ward:0xb33bff,chest:0xffb32c}
function revealRelic(item){
  const age=time-item.openedAt
  if(age>1.9)return
  const rise=1-(1-clamp(age/.37))**3,fade=clamp((1.9-age)/.45)
  const y=1.03+rise*1.66+.09*sin(7*age),color=relicColors[item.relic]
  for(let i=0;i<14;i++){
    const a=i*TAU/14+age*.47,x=cos(a),z=sin(a),h=y+.71*sin(i*3.13+age*5)+.32
    alpha=(.11+.06*cos(i*7))*fade
    facet([x*.25-.18,.91,z*.22],[x*.25+.18,.91,z*.22],[x*1.56,h*1.31,z*.62],goldLeaf,LIGHT)
    alpha=1
    glint(x*.83,1.27+(age*1.34+i*.731)%2,z*.38,.75*fade)
  }
  glow(0,y,0,1.19,color,.78*fade)
  joint(0,y,0,age*2.3,0,0,fade)
  if(item.relic==='ward'){
    gem(0,0,0,.41,.73,.36,amethyst)
    gem(0,.03,.32,.119,.34,.094,0xffc1ff,LIT)
    for(let i=0;i<4;i++){
      joint(0,0,0,i*PI/2)
      beam(0,-.74,0,.41,0,0,.052,goldLeaf,METAL,taper)
      back()
    }
  }else{
    joint(0,-.63,0,0,0,-.39,.72);sunBlade();back()
  }
  back()
}
function treasure(item){
  let kind=item.kind,c=relicColors[kind],t=time+item.phase
  grounding(item.x,item.z,.95,.72,.8)
  joint(item.x,.049,item.z,kind==='chest'?.37:0)
  if(kind==='chest'){
    coffer(item.open)
    if(item.open)revealRelic(item)
    back();return
  }
  if(kind==='coins'){
    for(let j=0;j<9;j++)stampedCoin(.42*cos(j*7),.035+.016*j,.31*sin(j*7),.26*sin(j))
    for(let j=0;j<5;j++)stampedCoin(-.081,.096+j*.068,0,.018*j)
    stampedCoin(.14,.222,.188,1.03)
    glint(-.144,.529,.063,.99)
    glow(0,.189,0,1.071,c,.63)
  }else{
    circle(0,0,0,.496,.023,c,LIT,28)
    glow(0,.082,0,1.134,c,.66,.49)
    joint(0,.317+.061*sin(t*3),0,t*1.41)
    if(kind==='flask'){
      orb(0,.043,0,.277,.301,.277,0xc30023,JEWEL)
      drum(0,.066,0,.278,.024,0xff3455,LIT)
      drum(0,.354,0,.123,.207,ruby,JEWEL)
      drum(0,.442,0,.165,.107,goldLeaf,METAL)
      drum(0,.539,0,.114,.099,0x95522e,STONE)
      for(let i=0;i<3;i++){
        joint(0,0,0,TAU*i/3);orb(.081,.189,.197,.043,.074,.047,0xffe1eb,LIT);back()
      }
    }else if(kind==='steel'){
      joint(0,.016,0,0,0,-.54,.57);sunBlade();back()
    }else{
      gem(0,.316,0,.349,.541,.276,amethyst)
      gem(0,.392,.239,.104,.262,.073,0xffabff,LIT)
      glint(.073,.77,.089,.74)
      for(let i=0;i<4;i++){
        joint(0,0,0,i*PI/2)
        beam(0,-.125,0,.314,.25,0,.059,goldLeaf,METAL,taper)
        back()
      }
    }
    back()
    for(let i=0;i<6;i++){
      let a=t+3*i
      gem(.32*sin(a),(.81+i*.287+t*.48)%1.44,.32*cos(a),.019,.055,.019,c,LIT)
    }
    if(hypot(player.x-item.x,player.z-item.z)<5)candle(0,.487,0,c,1.984,1.59)
  }
  back()
}
