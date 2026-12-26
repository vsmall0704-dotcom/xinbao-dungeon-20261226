'use strict'
const silver=0xaccce1, plate=0x526582, wine=0xa90926, scarlet=0xff1b27, leather=0x612e20, bone=0xecd4a1
function kite(x,y,z,w,h,c,m=1){
  face([x,y+h,z],[x+w,y,z],[x,y-h,z],[x-w,y,z],c,m)
}
function sword(length=1.54){
  rod(0,-.33,0,0,.25,0,.066,leather)
  oval(0,-.32,0,.092,.12,.092,gilt,1)
  for(let s of [-1,1]){
    rod(0,.18,0,.32*s,.26,0,.086,brass,1,.05)
    rod(.27*s,.24,0,.4*s,.4,0,.077,gilt,1,.008)
    face([0,.21,-.066],[.135*s,.36,0],[.092*s,length-.24,0],[0,length,0],s==1?0xeaffff:ice,5)
    face([0,.21,.066],[.135*s,.36,0],[.092*s,length-.24,0],[0,length,0],s==1?0x40cfff:0xd9ffff,5)
    rod(.133*s,.34,0,.087*s,length-.23,0,.018,0xccffff,6,.012)
  }
  oval(0,.23,0,.145,.18,.104,brass,1)
  oval(0,.23,-.09,.073,.1,.055,ice,6)
  for(let s of [-1,1])for(let i=0;i<3;i++)kite(0,.432+i*.126,s*.073,.033,.051,0x147fa7,5)
  glow(0,length*.71,0,1.12,0x14cfff,.77)
}
function sunMantle(step,t,moving){
  // Pleated cloth follows the shoulder line and flares backward on a dash.
  function hem(k,v){
    let wave=sin(t*5+k*4)*.04+cos(k*9)*.055
    return [k*(.38+.20*v)+sin(v*2)*step*.12,
      1.57-1.25*v+v*v*(abs(k)*.19+wave+.21*moving),
      -.26-v*(.39+moving*.47)+k*k*.14+wave*(.4+.6*v)]
  }
  for(let i=-6;i<6;i++){
    let k=i/6,l=k+1/6
    for(let j=0;j<4;j++){
      let a=j/4,b=(j+1)/4
      face(hem(k,a),hem(l,a),hem(l,b),hem(k,b),tint(0xe00b25,.88+cos(i*2)*.12-j*.06),4)
    }
    let a=hem(k,.94),b=hem(l,.94)
    rod(...a,...b,.021,gilt,1)
  }
  let p=(k,v)=>{let a=hem(k,v);a[2]-=.092;return a}
  for(let s of [-1,1]){
    rod(...p(s*.95,0),...p(s*.95,.95),.019,gilt,1)
    rod(...p(0,.77),...p(s*.47,.40),.034,gilt,1,.018)
    rod(...p(s*.47,.40),...p(s*.28,.44),.021,brass,1)
    rod(...p(0,.56),...p(s*.28,.26),.042,gilt,1,.01)
  }
  face(p(0,.17),p(.147,.38),p(0,.66),p(-.147,.38),gilt,1)
}
function wingedHelm(t){
  lathe(0,0,0,.345,1,.335,[-.29,.76,-.2,1,.08,1,.22,.8,.315,.34,.34,0],silver,1,12)
  lathe(0,-.126,.057,.341,1,.32,[-.13,.89,.08,1,.125,.95],iron,1,12)
  tube(0,.052,0,.356,.066,brass,1,12)
  for(let s of [-1,1]){
    rod(0,.067,.341,s*.298,.114,.19,.046,gilt,1)
    rod(0,-.043,.367,s*.237,-.016,.292,.032,ice,6)
    rod(0,-.117,.37,s*.25,-.078,.26,.056,plate,1)
    rod(.25*s,-.09,.23,.225*s,-.237,.22,.09,silver,1,.044)
    oval(s*.337,0,0,.089,.153,.132,brass,1)
    for(let k=0;k<3;k++){
      let x=s*(.46+.042*k)
      rod(s*.34,-.058+k*.059,0,x,.09+k*.115,-.14,.082,gilt,1,.006,5)
    }
  }
  rod(0,-.22,.381,0,.102,.37,.034,gilt,1,.057)
  rod(0,.08,-.327,0,.259,-.229,.054,brass,1)
  rod(0,.259,-.229,0,.34,0,.054,brass,1)
  tube(0,.32,0,.11,.13,gilt,1)
  let flutter=.043*sin(t*6)
  rod(0,.36,0,0,.55,-.11,.087,scarlet,4,.144)
  rod(0,.55,-.11,flutter,.493,-.415,.15,scarlet,4,.106)
  rod(flutter,.493,-.415,.05,.27,-.691,.106,wine,4,.009)
}
function drawOathkeeper(p,t){
  const walk=sin(p.step)*p.moving,swing=clamp(p.swing/.31),dash=p.dash>0
  let bob=.048*abs(walk)+.017*sin(t*4),lean=dash?.32:swing*.11
  contact(p.x,p.z,1.06,.78,.92)
  push(p.x,bob,p.z,p.yaw,lean)
  opacity=p.flash>0?.27:1
  for(let s of [-1,1]){
    push(.205*s,.83,0,0,-s*walk*.65,s*.09)
    rod(0,0,0,0,-.47,.04,.16,iron,1,.123)
    oval(0,-.386,.076,.169,.169,.158,brass,1)
    rod(0,-.39,.026,0,-.69,-.02,.163,plate,1,.12)
    box(0,-.713,.055,.32,.22,.474,iron,1,.074)
    box(0,-.702,.195,.34,.19,.245,silver,1,.06)
    pop()
  }
  lathe(0,1,0,.38,1,.274,[-.36,1.2,-.1,.86,.05,.9,.37,1.28,.54,1.03,.58,0],plate,1,10)
  lathe(0,.87,0,.4,1,.293,[-.075,1,.06,.98,.071,0],leather,0,10)
  box(0,.87,.303,.246,.156,.077,brass,1,.024)
  kite(0,1.29,.351,.198,.24,gilt)
  sunMantle(walk,t,dash?1.46:p.moving*.58)
  for(let s of [-1,1]){
    push(.49*s,1.42,0,0,-.24-s*walk*.21-(s<0?swing*.81:0),s*.24)
    rod(0,0,0,0,-.49,.127,.153,iron,1,.109)
    lathe(0,0,0,.285,1,.304,[-.147,.98,.066,1,.195,.66,.23,0],silver,1,8)
    lathe(0,-.12,0,.31,1,.323,[-.052,1,.025,1,.048,.94],brass,1,8)
    oval(0,.172,0,.16,.087,.154,gilt,1)
    rod(0,-.245,0,0,-.47,.144,.168,plate,1,.129)
    oval(0,-.48,.142,.157,.128,.143,leather)
    pop()
  }
  oval(0,1.56,-.04,.472,.161,.376,wine,4)
  push(0,1.854,.031,0,.07)
  wingedHelm(t);pop()
  let yaw=1.14-2.36*swing
  push(0,0,0,swing>0?yaw-.69:0)
  push(-.673,1.009+swing*.25,.291+swing*.239,0,swing>0?1.16:.47,swing>0?.76:.64)
  sword(1.79);pop();pop()
  opacity=1
  pop()
  let x=p.x-.94*cos(p.yaw)+.62*sin(p.yaw),z=p.z+.94*sin(p.yaw)+.62*cos(p.yaw)
  lamp(x,1.51,z,0x16bbff,1.65)
  lamp(p.x,p.y||2.8,p.z+.68,0xffdfab,1.37)
  if(p.swing>0)bladeCrescent(p,swing)
  if(dash)glow(p.x,1,p.z,2,ice,.74)
}
function bladeCrescent(p,u){
  let old=mesh;mesh=radiance
  push(p.x,1,p.z,p.yaw)
  const end=-1.52+3.44*(1-u),range=p.combo==3?3.08:2.64
  const point=(k,r)=>[sin(k)*r,.25-.41*sin(k),cos(k)*r]
  for(let j=0;j<44;j++){
    let f=j/44,b=end-f*2.51,a=b-.06,s=sin(PI*f)**.66*min(1,u*5)
    for(let i=0;i<3;i++){
      let w=i==0?.71:i==1?.31:.092
      face(point(a,range),point(b,range),point(b,range-w*s),point(a,range-w*s),i==2?0xaeffff:0x09caff,-3,s*(i==0?.34:1.17))
    }
    face(point(a,range+.08),point(b,range+.08),point(b,range+.096),point(a,range+.096),ice,-3,s)
  }
  pop();mesh=old
}
function skull(x,y,z,size,eyes=true){
  push(x,y,z,0,0,0,size)
  oval(0,.038,0,.361,.33,.304,bone,7,9)
  box(0,-.181,.146,.41,.177,.266,bone,7,.046)
  for(let i=-2;i<=2;i++)box(i*.076,-.277,.244,.061,.108,.105,bone,7,.012)
  for(let s of [-1,1]){
    push(.148*s,.006,.264,0,0,s*.237)
    oval(0,0,0,.132,.12,.077,0x160c17,0,7)
    if(eyes){
      oval(0,-.002,.068,.071,.046,.02,0xff1b04,6)
      glow(0,0,.048,.43,0xff2004,1.12)
    }
    box(0,.121,.044,.31,.065,.114,bone,7,.024)
    pop()
  }
  kite(0,-.137,.304,.059,.067,0x221527,0)
  pop()
}
function hookedHorn(s,x,y,z,size,c){
  push(x,y,z,0,0,0,size)
  rod(0,0,0,.24*s,.108,-.046,.156,c,1,.123)
  rod(.24*s,.108,-.046,.352*s,.34,-.13,.126,c,1,.068)
  rod(.352*s,.34,-.13,.29*s,.59,-.09,.071,c,1,.003)
  pop()
}
function cleaver(t,royal=false){
  push(0,0,0,0,.24+t, .29)
  rod(0,-.35,0,0,.86,0,.055,leather)
  for(let i=0;i<2;i++)tube(0,.44+i*.29,0,.095,.073,brass,1,7)
  for(let d of [-.04,.04]){
    face([0,.7,d],[-.404,.92,d],[-.41,.284,d],[0,.475,d],plate,1)
    face([-.404,.92,d],[-.537,.84,0],[-.554,.38,0],[-.41,.284,d],silver,1)
    face([0,.69,d],[.28,.66,0],[.28,.566,0],[0,.48,d],silver,1)
    if(royal){
      let z=Math.sign(d)*.054
      face([-.404,.92,d],[-.46,.885,d],[-.482,.328,d],[-.41,.284,d],0xff430a,6)
      face([-.382,.883,z],[-.197,.617,z],[-.38,.328,z],[-.338,.617,z],gilt,1)
      kite(-.18,.596,z,.077,.116,brass,1)
      kite(-.18,.596,z*1.16,.033,.062,0xff5213,6)
    }
  }
  if(royal)spike(0,.74,0,.105,.32,brass,1)
  pop()
}
function boneWarden(walk,attack){
  for(let s of [-1,1]){
    push(.168*s,.774,0,0,.56*walk*s,s*.14)
    rod(0,0,0,0,-.36,.045,.073,bone,7)
    rod(0,-.36,.045,0,-.68,0,.091,bone,7,.063)
    oval(0,-.36,.05,.104,.12,.11,iron,1)
    box(0,-.68,.071,.22,.177,.328,iron,1,.039)
    pop()
    rod(.31*s,1.32,0,.506*s,1.015,0,.075,bone,7)
    rod(.506*s,1.015,0,.572*s,1.085,.341,.083,bone,7)
    oval(.391*s,1.31,.032,.211,.147,.184,iron,1)
    spike(.45*s,1.41,0,.096,.19,brass,1)
    oval(.566*s,1.06,.34,.138,.109,.112,bone,7)
  }
  rod(0,.662,0,0,1.456,0,.112,bone,7)
  oval(0,.763,0,.319,.145,.188,leather)
  for(let i=0;i<4;i++)oval(0,1.306-i*.102,0,.343-i*.025,.046,.182,bone,7)
  oval(0,1.393,0,.349,.107,.236,wine,4)
  skull(0,1.728,.073,1.13)
  lathe(0,1.923,.02,.425,1,.371,[-.045,1,.078,.965,.204,.55,.238,0],iron,1,10)
  tube(0,1.903,.02,.407,.068,brass,1,10)
  for(let s of [-1,1])hookedHorn(s,.316*s,1.959,.03,.74,bone)
  push(-.596,1.05+attack*.34,.33+attack*.28)
  cleaver(-attack*.82);pop()
  push(.521,1.06,.45,.13,PI*.5)
  tube(0,0,0,.394,.116,iron,1,8)
  ring(0,.062,0,.39,.052,brass,1,8)
  for(let i=0;i<8;i++){
    let a=(i+.5)*PI/4
    tube(.281*sin(a),.06,.281*cos(a),.024,.042,gilt,1,5)
  }
  ring(0,.063,0,.204,.025,brass,1,8)
  spike(0,.061,0,.157,.176,brass,1)
  pop()
}
function webbedWings(s,t,c){
  push(s*.18,.054,-.066,0,0,s*(.18+sin(t)*.37))
  let a=[s*.84,.612,-.138],b=[s*1.34,.444,-.27],o=[0,0,0]
  let ends=[[s*.28,-.44,0],[s*.49,-.193,-.08],[s*.81,-.4,-.123],[s*.913,-.079,-.18],[s*1.42,-.182,-.268],b]
  face(o,a,ends[0],null,c,4)
  for(let i=1;i<6;i++){
    face(a,ends[i-1],ends[i],null,tint(c,.74+.19*(i%2)),4)
    if(i%2==0)rod(...a,...ends[i],.046,shadow,0,.014)
  }
  rod(...o,...a,.084,shadow,0,.058)
  rod(...a,...b,.058,shadow,0,.016)
  spike(...a,.062,.17,bone)
  pop()
}
function duskImp(t,attack){
  push(0,1.28+.168*sin(t*4),0)
  for(let s of [-1,1]){
    webbedWings(s,t*9,0xb041d2)
    hookedHorn(s,s*.225,.269,0,.68,0x6032a1)
    rod(s*.141,-.217,.03,s*.218,-.537,.165,.098,0x7647c1,0,.006)
  }
  oval(0,0,0,.464,.468,.371,0x523199,7,9)
  kite(0,.277,.302,.092,.137,0xe081ff,8)
  for(let s of [-1,1]){
    push(s*.171,.057,.308,0,0,.358*s)
    oval(0,0,0,.179,.126,.07,0x201427)
    oval(0,0,.061,.128,.064,.023,0xff3c81,6)
    glow(0,0,.076,.49,0xff0789,.93)
    pop()
    spike(s*.129,-.114,.318,.067,-.19,bone)
  }
  if(attack)glow(0,-.13,.52,1,0xff18ac,1.25)
  pop()
}
function mireMaw(t,attack){
  push(0,.64+sin(t)*.073,0)
  lathe(0,0,0,.821,1,.691,[-.62,.75,-.49,1,-.068,.93,.343,.756,.569,.42,.638,0],0x13b38a,8,11)
  for(let s of [-1,1]){
    push(s*.238,.013,.573,0,0,s*.38)
    oval(0,0,0,.204,.135,.071,shadow)
    oval(0,0,.069,.133,.048,.019,0xeeff7b,6)
    pop()
    spike(.21*s,-.202,.634,.069,-.17,bone)
    oval(.42*s,.271,.281,.091,.064,.051,0x9dffcf,5)
    oval(.6*s,-.438,.284,.243,.185,.225,0x18dda7,8,7)
  }
  oval(0,-.306,.603,.297,.109+attack*.11,.041,0x16233c)
  spike(0,.52,0,.161,.361,ice,8,5)
  for(let j=0;j<7;j++){
    let a=j*1.98
    oval(.521*sin(a),.433+.04*sin(4*a),.453*cos(a),.074,.043,.063,0x57ffc4,8,6)
  }
  pop()
}
function coronationWheel(t,rage){
  const c=rage?0xffff8d:0xff7b19
  push(0,2.11,-.73,0,PI/2)
  ring(0,0,0,1.105,.055,brass,METAL,64)
  ring(0,.031,0,1.094,.018,c,6,64)
  ring(0,.031,0,.949,.012,c,6,64)
  for(let i=0;i<32;i++){
    push(0,0,0,t*.14+i*PI/16)
    if(i%4==0){
      face([0,.045,.89],[.069,.045,1.07],[0,.045,1.335],[-.069,.045,1.07],c,5)
      if(i%8==0)glow(0,0,1.1,.61,c,.84)
    }else box(0,0,1.014,.02,.055,.068,c,5)
    pop()
  }
  pop()
}
function hollowKing(t,walk,attack,rage){
  let lava=rage?0xffb212:0xff340a,armor=0x3a253d
  push(0,0,0,0,0,0,1.65)
  coronationWheel(t,rage)
  for(let s of [-1,1]){
    push(s*.358,.953,.022,0,walk*s*.38,s*.117)
    rod(0,0,0,0,-.81,0,.274,armor,1,.168)
    oval(0,-.476,.112,.244,.199,.24,brass,1)
    box(0,-.786,.072,.481,.31,.611,armor,1,.089)
    pop()
    push(0,1.57,-.26,0,0,0,1.47)
    webbedWings(s,t*3,0xee1128);pop()
    rod(.614*s,1.666,0,.908*s,1.246,.13,.236,0xa32c25,7)
    rod(.908*s,1.246,.13,1.018*s,.994+attack*.59,.344,.216,iron,1,.193)
    oval(s*.993,1.093+attack*.56,.333,.251,.248,.243,armor,1)
    for(let k=-1;k<=1;k++)rod(.998*s+k*.131,1+attack*.56,.492,1.031*s+k*.146,.71+attack*.56,.63,.083,brass,1,.012)
  }
  lathe(0,0,0,1,1,.656,[.52,.701,.947,.481,1.44,.734,1.77,.846,1.95,.317],armor,1,10)
  lathe(0,0,0,1,1,.656,[.81,.60,.939,.58,.96,.51],leather,0,10)
  for(let i=0;i<7;i++){
    let a=(i-3)*.435
    push(.552*sin(a),.893,.38*cos(a),a)
    box(0,0,0,.182,.149,.062,brass,1,.031)
    if(i==3)kite(0,-.079,.068,.129,.187,lava,8)
    if(i%2==0)face([-.107,-.073,.033],[.107,-.073,.033],[0,-.47,.178],null,wine,4)
    pop()
  }
  for(let s of [-1,1]){
    oval(s*.738,1.743,.06,.514,.339,.429,armor,1)
    rod(.61*s,1.611,.444,1.047*s,1.518,.357,.044,brass,1)
    rod(1.047*s,1.518,.357,1.203*s,1.764,.213,.042,brass,1)
    kite(.882*s,1.78,.499,.133,.163,brass,1)
    kite(.882*s,1.78,.508,.068,.107,lava,6)
    for(let k=0;k<3;k++)rod((.652+.177*k)*s,1.879,.076,(.795+.264*k)*s,2.342-k*.132,.104,.146,brass,1,.005)
    for(let i=0;i<3;i++)rod(0,1.167+i*.172,.442,.736*s,1.53+i*.172,.279,.074,i==2?gilt:brass,1)
    hookedHorn(s,.279*s,2.293,0,1.52,brass)
  }
  oval(0,1.481,.479,.182,.236,.115,lava,6)
  glow(0,1.481,.59,1.86,lava,1.1)
  skull(0,2.13,.142,1.39)
  for(let i=-2;i<=2;i++)spike(i*.177,2.365,.272,.119,i? .46:.748,brass,1,5)
  kite(0,2.587,.385,.082,.179,lava,6)
  push(-1.05,1.022+attack*.602,.489,0,0,0,1.73)
  cleaver(-attack*.77,true);pop()
  pop()
}
function drawDenizen(e,t){
  const boss=e.type==3,f=t+e.id*13,attack=e.wind>0?1-e.wind/e.tell:0
  contact(e.x,e.z,e.radius*2.24,e.radius*1.71,e.type==1?.48:.83)
  push(e.x,.008+.024*abs(sin(e.step)),e.z,e.yaw,e.strike*.66-attack*.14)
  opacity=e.flash>0?.27:1
  let walk=sin(e.step)*e.moving
  if(!e.type)boneWarden(walk,attack)
  if(e.type==1)duskImp(f,attack)
  if(e.type==2)mireMaw(f*5,attack)
  if(boss)hollowKing(f,walk,attack,e.hp<e.max*.5)
  opacity=1;pop()
  if(boss){
    lamp(e.x,3,e.z+1.1,0xff3809,3.9)
    lamp(e.x,3.5,e.z-1.44,0xff6406,5.2)
  }
  if(e.wind>0){
    let old=mesh;mesh=radiance
    ring(e.x,.053,e.z,e.zone,.048,0xff3614,-3,48,0,TAU,.98)
    ring(e.x,.054,e.z,e.zone*attack,.12,0xff410b,-3,48,0,TAU,.74)
    ring(e.x,.05,e.z,e.zone,e.zone,0xff2100,-3,48,0,TAU,.086+.15*attack)
    mesh=old
  }
}
function treasureCoffer(b,t){
  contact(b.x,b.z,1.57,.933)
  push(b.x,0,b.z,.32)
  box(0,.35,0,1.46,.7,.84,0x8e4017,3,.07)
  for(let x of [-.618,.618])box(x,.366,0,.126,.732,.89,brass,1,.028)
  for(let y of [.096,.671])box(0,y,0,1.531,.11,.928,brass,1,.03)
  box(0,.516,.468,.22,.268,.091,gilt,1,.031)
  if(b.open){
    for(let i=0;i<19;i++)tube(sin(i*18)*.51,.72+(i%4)*.047,cos(i*17)*.22,.111,.051,gilt,8,8)
    oval(.24,.947,.081,.115,.15,.126,0x18f8ff,8,5)
    oval(-.39,.91,.03,.139,.148,.114,scarlet,8,6)
    glow(0,.861,0,1.73,0xffab09,.61)
    lamp(b.x,1.03,b.z,0xffab08,.72)
  }else glow(0,.713,.419,1.23,0xffbb0b,.71)
  push(0,.712,-.43,0,b.open?-1.88:0)
  box(0,.21,.43,1.51,.422,.889,0xa6521c,3,.184)
  for(let i of [-.621,0,.621])box(i,.232,.43,.139,.468,.939,brass,1,.05)
  box(0,.027,.43,1.55,.104,.95,brass,1,.018)
  if(b.open){
    box(0,-.066,.431,1.28,.043,.708,0x672319,3,.012)
    for(let x of [-.584,.584])box(x,-.091,.431,.044,.035,.656,brass,1)
    push(0,-.11,.441,0,PI/2)
    kite(0,0,0,.21,.277,brass);kite(0,0,.01,.096,.163,0xff4332,8)
    pop()
  }
  pop();pop()
}
function drawRelic(b,t){
  let x=b.x,z=b.z,u=t+b.z*5,y=.051+.061*(1+sin(u*2.92))
  let c=[0xffb408,0xff1d28,ice,0xba5bff][b.kind]
  contact(x,z,.762,.563,.74)
  push(x,0,z)
  if(!b.kind){
    for(let j=0;j<13;j++){
      let a=sin(j*29+z)*.34,k=cos(j*7+x)*.25
      tube(a,.033+.055*floor(j/5),k,.142,.061,0xe68c08,8,10)
      tube(a,.066+.055*floor(j/5),k,.104,.013,0xffcd2a,5,10)
    }
    push(.02,.247,-.074,.48,1.24)
    tube(0,0,0,.193,.062,gilt,5);ring(0,.033,0,.152,.035,brass,1,12);pop()
  }else{
    ring(0,.037,0,.429,.02,c,5,24)
    push(0,y+.08,0,u*.62)
    if(b.kind==1){
      oval(0,.245,0,.246,.274,.246,0xfa0524,8,10)
      tube(0,.487,0,.106,.174,0xd0eaff,1)
      tube(0,.548,0,.153,.081,gilt,1)
      tube(0,.622,0,.094,.114,leather,3)
      oval(.101,.347,.173,.061,.077,.042,0xffd9ca,6)
      tube(0,.133,0,.24,.043,brass,1)
    }else if(b.kind==2){
      push(0,.369,0,0,0,-.62,.71);sword();pop()
    }else{
      oval(0,.48,0,.319,.414,.197,0x8125e6,8,6)
      kite(0,.48,.19,.163,.287,gilt);kite(0,.48,-.19,.163,.287,gilt)
    }
    pop()
    for(let k=0;k<3;k++){
      let v=.6+.42*sin(t*4+x+k)
      glow(sin(k*3+u)*.237,v,cos(k+u)*.24,.127,c,1.813)
    }
  }
  glow(0,.242,0,1.45,c,b.kind?.63:.38)
  glow(0,.123,0,.86,c,b.kind?.73:.29,.44)
  lamp(x,.42,z,c,b.kind?.75:.36)
  pop()
}
