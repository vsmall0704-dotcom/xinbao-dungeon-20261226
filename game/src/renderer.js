'use strict'
// Sunderbell. All distances are in metres, +Y up, local +Z forward.
const canvas=document.getElementById('sanctum'), hud=document.getElementById('interface')
const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'})
if(!gl){
  document.getElementById('warning').textContent='Sunderbell needs WebGL 2. Enable hardware acceleration to play.'
  throw Error('WebGL2 unavailable')
}
const {sin,cos,atan2,abs,sqrt,hypot,min,max,pow,PI,floor,ceil,round}=Math, TAU=2*PI
const clamp=(v,l=0,h=1)=>min(h,max(l,v)), mix=(a,b,t)=>a+(b-a)*t
function stream(seed){
  let s=seed>>>0
  return function(){
    s=(Math.imul(s,1664525)+1013904223)>>>0
    return s/4294967296
  }
}
function shade(rgb,s){
  return (min(255,(rgb>>16)*s)<<16)|(min(255,((rgb>>8)&255)*s)<<8)|min(255,(rgb&255)*s)
}
let W=1280,H=800
const cam={eye:new Float32Array(3),right:new Float32Array(3),up:new Float32Array(3),forward:new Float32Array(3)}
function follow(x,z,yaw,pitch,range,framing){
  const a=cos(yaw),b=sin(yaw),c=cos(pitch),d=sin(pitch)
  cam.right.set([a,0,-b]);cam.up.set([-d*b,c,-d*a]);cam.forward.set([-c*b,-d,-c*a])
  cam.focal=min(1.16,W/H*.87)
  cam.eye.set([x+range*(b*c-framing*b*d),range*(d+framing*c),z+range*(a*c-framing*a*d)])
  cam.yaw=yaw;cam.pitch=pitch;cam.range=range
}
function project(x,y,z){
  x-=cam.eye[0]; y-=cam.eye[1]; z-=cam.eye[2]
  const d=x*cam.forward[0]+y*cam.forward[1]+z*cam.forward[2], k=H*cam.focal/d
  return {x:W/2+k*(x*cam.right[0]+z*cam.right[2]),y:H/2-k*(x*cam.up[0]+y*cam.up[1]+z*cam.up[2]),d}
}
function floorPoint(u,v,h){
  const rx=(u-.5)*W/H/cam.focal,ry=(.5-v)/cam.focal
  const t=(cam.eye[1]-h)/max(.05,-cam.forward[1]-ry*cam.up[1])
  return {x:cam.eye[0]+t*(cam.forward[0]+rx*cam.right[0]+ry*cam.up[0]),
    z:cam.eye[2]+t*(cam.forward[2]+rx*cam.right[2]+ry*cam.up[2])}
}
const STONE=1, METAL=2, SILK=3, LIT=4, JEWEL=5, SLATE=6, SHADE=7, HALO=8, LIGHT=9, MAGMA=10
const inputs=`#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 iX;
layout(location=3) in vec3 iY;
layout(location=4) in vec3 iZ;
layout(location=5) in vec3 origin;
layout(location=6) in vec4 paint;
layout(location=7) in vec2 state;
uniform vec3 anchor;
vec3 sunProject(vec3 p){
  vec3 q=p-anchor;
  return vec3(dot(q,vec3(.80,0.,-.60))/14., dot(q,vec3(.48,.60,.64))/14.,
              dot(q,vec3(.36,-.80,.48))/25.);
}
vec3 world(){return origin+mat3(iX,iY,iZ)*position;}
`
const mainVertex=inputs+`
uniform vec3 eye,rightAxis,upAxis,forwardAxis;
uniform vec2 lens;
out vec3 point,N,base;
out vec2 coord;
flat out int mat;
out float opacity,flash;
void main(){
  point=world();
  vec3 p=point-eye;
  float depth=dot(forwardAxis,p);
  gl_Position=vec4(dot(p,rightAxis)*lens.x,dot(p,upAxis)*lens.y,depth*1.008-.321,depth);
  N=normalize(mat3(cross(iY,iZ),cross(iZ,iX),cross(iX,iY))*normal);
  coord=position.xy;
  base=paint.rgb;
  mat=int(paint.a+.1);
  opacity=state.x;flash=state.y;
}`
const mainFragment=`#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 point,N,base;
in vec2 coord;
in float opacity,flash;
flat in int mat;
uniform vec3 eye,anchor,haze,sky;
uniform vec4 candles[28];
uniform int count;
uniform float distanceToHero,clock;
uniform sampler2D rock;
uniform sampler2DShadow shadow;
out vec4 pixel;
`+inputs.slice(inputs.indexOf('vec3 sunProject'),inputs.indexOf('vec3 world'))+`
float visibility(vec3 n){
  vec3 p=sunProject(point+n*.019)*.5+.5;
  if(max(abs(p.x-.5),abs(p.y-.5))>.497)return 1.;
  p.z-=.00057;
  vec2 o=vec2(.00056,.00024);
  vec2 k=vec2(-o.y,o.x);
  return .25*(texture(shadow,p+vec3(o,0.))+texture(shadow,p-vec3(o,0.))
             +texture(shadow,p+vec3(k,0.))+texture(shadow,p-vec3(k,0.)));
}
void main(){
  float dist=length(eye-point);
  float fog=1.-exp(-max(0.,dist-distanceToHero-1.3)*.063);
  if(mat==7||mat==8){
    float r=dot(coord,coord);
    float fade=max(0.,1.-r);
    float a=opacity*fade*fade;
    if(mat==8)pixel=vec4(base*min(1.,a*.22/(r+.22)*(1.-fog)),1.);
    else pixel=vec4(base,a);
    return;
  }
  if(mat==9){pixel=vec4(base*opacity*(1.-fog),1.);return;}
  if(mat==10){
    vec2 uv=point.xz*.116;
    vec2 v=texture(rock,uv+clock*.017).rg;
    float a=texture(rock,uv+v*.061-vec2(0.,clock*.032)).r;
    float cracks=smoothstep(.345,.603,a);
    vec3 lava=mix(vec3(.28,.015,.04),vec3(.91,.21,.013),cracks);
    lava+=vec3(.09,.61,.065)*smoothstep(.56,.86,a);
    pixel=vec4(mix(lava,haze,fog),1.);return;
  }
  vec3 n=normalize(N),v=(eye-point)/dist;
  if(dot(n,v)<0.)n=-n;
  if(mat==4){pixel=vec4(mix(base,haze,fog*.75),opacity);return;}
  bool stone=mat==1||mat==6;
  bool metal=mat==2;
  vec3 b=base;
  float gloss=metal?.75:(mat==5?.56:.078);
  if(stone||mat==3){
    vec2 uv=abs(n.y)>.65?point.xz:(abs(n.x)>.68?point.zy:point.xy);
    vec4 grit=texture(rock,uv*.31);
    float tide=texture(rock,uv*.083).r;
    b*=1.+(grit.r-.5)*(stone?.64:.23)+(tide-.5)*(stone?.47:.09);
    if(stone){
      n=normalize(n+(grit.gba-.5)*.27);
      gloss=(mat==6?.32:.14)*smoothstep(.18,.78,1.-tide);
    }
  }
  float shade=visibility(n);
  vec3 sun=vec3(-.36,.8,-.48);
  float key=max(0.,dot(n,sun))*shade;
  vec3 lit=vec3(.34,.36,.51)+vec3(.10,.15,.19)*n.y+sky*key;
  vec3 reflected=reflect(-v,n);
  float fres=pow(1.-clamp(dot(n,v),0.,1.),3.);
  vec3 shine=sky*pow(max(0.,dot(reflected,sun)),25.)*shade;
  if(metal){
    lit*=.86+.25*smoothstep(.07,.33,reflected.y);
    shine+=vec3(.65,.84,1.)*(.22*smoothstep(.52,.95,reflected.y)+.52*pow(max(0.,1.-abs(reflected.y-.38)),18.));
  }
  for(int i=0;i<14;i++){
    if(i>=count)break;
    vec4 light=candles[2*i];
    vec3 q=light.xyz-point;
    float r2=dot(q,q);
    float fall=max(0.,1.-r2*light.w);
    vec3 l=q*inversesqrt(.001+r2);
    vec3 energy=candles[2*i+1].rgb*fall*fall/(1.+.27*r2);
    lit+=energy*(.14+max(0.,dot(n,l)));
    shine+=energy*pow(max(0.,dot(reflected,l)),metal?21.:10.);
  }
  vec3 rgb=b*lit+gloss*shine*(metal?mix(b,vec3(1.),.28):vec3(1.));
  if(mat==5)rgb+=b*(.37+fres)+vec3(.16,.21,.26)*fres;
  rgb+=sky*fres*(stone?.08:.47)*(.65+.35*n.y);
  rgb=mix(rgb,vec3(1.5,1.07,.76),flash);
  vec3 extra=max(rgb-.72,vec3(0.));
  rgb=rgb-extra+.28*extra/(extra+.28);
  pixel=vec4(mix(rgb,haze,fog),opacity);
}`
function compileProgram(v,f){
  const p=gl.createProgram()
  for(const [type,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
    const s=gl.createShader(type)
    gl.shaderSource(s,src);gl.compileShader(s)
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
    gl.attachShader(p,s)
  }
  gl.linkProgram(p)
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
  const uniforms={}
  for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
    const name=gl.getActiveUniform(p,i).name
    uniforms[name.split('[')[0]]=gl.getUniformLocation(p,name)
  }
  return {p,u:uniforms}
}
const surface=compileProgram(mainVertex,mainFragment)
const depthPass=compileProgram(inputs+'void main(){gl_Position=vec4(sunProject(world()),1.);}',
  '#version 300 es\nprecision highp float;void main(){}')
const shadowSize=2048,shadowMap=gl.createTexture(),target=gl.createFramebuffer()
gl.bindTexture(gl.TEXTURE_2D,shadowMap)
gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,shadowSize,shadowSize)
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE)
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
gl.bindFramebuffer(gl.FRAMEBUFFER,target)
gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shadowMap,0)
gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)
if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Shadow target unavailable')
gl.bindFramebuffer(gl.FRAMEBUFFER,null)
function weatheredBasalt(){
  const rand=stream(418),n=512,field=new Float32Array(n*n),data=new Uint8Array(n*n*4)
  for(let step=64;step>=1;step/=2){
    const m=n/step,lattice=Float32Array.from({length:m*m},()=>rand()-.5)
    for(let i=0;i<n*n;i++){
      let x=(i%n)/step,y=floor(i/n)/step,u=floor(x),v=floor(y),w=(u+1)%m,j=(v+1)%m
      field[i]+=mix(mix(lattice[u+v*m],lattice[w+v*m],x-u),
        mix(lattice[u+j*m],lattice[w+j*m],x-u),y-v)*(step===1?.32:.24)
    }
  }
  for(let i=0;i<n*n;i++){
    data[i*4]=255*clamp(.5+field[i])
    data[i*4+1]=255*clamp(.5+field[i]-field[(i+1)%field.length])
    data[i*4+2]=rand()*255
    data[i*4+3]=255*clamp(.5+field[i]-field[(i+n)%field.length])
  }
  gl.activeTexture(gl.TEXTURE0)
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,data)
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
}
weatheredBasalt()
// Reusable affine frames. Keep scale uniform here so child joints rotate rigidly.
const poses=Array.from({length:40},()=>new Float32Array(12))
let frame=poses[0],poseIndex=0,hitTint=0,alpha=1
frame[0]=frame[4]=frame[8]=1
function joint(x=0,y=0,z=0,yaw=0,pitch=0,roll=0,s=1){
  const p=frame,a=cos(yaw),b=sin(yaw),c=cos(pitch),d=sin(pitch),e=cos(roll),f=sin(roll)
  frame=poses[++poseIndex]
  for(let i=0;i<3;i++){
    const X=p[i]*a-p[i+6]*b,Z=p[i]*b+p[i+6]*a,Y=p[i+3]*c+Z*d
    frame[i]=(X*e+Y*f)*s
    frame[i+3]=(Y*e-X*f)*s
    frame[i+6]=(Z*c-p[i+3]*d)*s
    frame[i+9]=p[i+9]+p[i]*x+p[i+3]*y+p[i+6]*z
  }
}
function back(){frame=poses[--poseIndex]}
const px=(x,y,z)=>frame[9]+frame[0]*x+frame[3]*y+frame[6]*z
const py=(x,y,z)=>frame[10]+frame[1]*x+frame[4]*y+frame[7]*z
const pz=(x,y,z)=>frame[11]+frame[2]*x+frame[5]*y+frame[8]*z
const stats={calls:0,triangles:0,instances:0},groups=[],stride=18
class Instances {
  constructor(triangles,layer=0){
    groups.push(this);this.layer=layer;this.n=triangles.length/6
    this.count=0;this.data=new Float32Array(256*stride)
    this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao)
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(triangles),gl.STATIC_DRAW)
    this.buffer=gl.createBuffer()
    for(let i=0;i<8;i++){
      if(i===2)gl.bindBuffer(gl.ARRAY_BUFFER,this.buffer)
      gl.enableVertexAttribArray(i)
      gl.vertexAttribPointer(i,i===6?4:i===7?2:3,gl.FLOAT,false,(i<2?6:stride)*4,(i===7?16:(i<2?i:i-2)*3)*4)
      if(i>=2)gl.vertexAttribDivisor(i,1)
    }
  }
  put(x,y,z,w,h,d,c,m){
    const k=this.count++*stride
    if(k===this.data.length){
      const prev=this.data
      this.data=new Float32Array(k*2);this.data.set(prev)
    }
    const b=this.data
    for(let i=0;i<3;i++){
      b[k+i]=frame[i]*w;b[k+i+3]=frame[i+3]*h;b[k+i+6]=frame[i+6]*d
    }
    b[k+9]=px(x,y,z);b[k+10]=py(x,y,z);b[k+11]=pz(x,y,z)
    b[k+12]=(c>>16)/255;b[k+13]=((c>>8)&255)/255;b[k+14]=(c&255)/255;b[k+15]=m
    b[k+16]=alpha;b[k+17]=hitTint
    return k
  }
  upload(){
    if(!this.count)return
    stats.instances+=this.count
    gl.bindBuffer(gl.ARRAY_BUFFER,this.buffer)
    if(this.allocated!==this.data.length){
      gl.bufferData(gl.ARRAY_BUFFER,this.data.byteLength,gl.DYNAMIC_DRAW);this.allocated=this.data.length
    }
    gl.bufferSubData(gl.ARRAY_BUFFER,0,this.data,0,this.count*stride)
  }
  draw(){
    if(!this.count)return
    gl.bindVertexArray(this.vao)
    gl.drawArraysInstanced(gl.TRIANGLES,0,this.n,this.count)
    stats.calls++;stats.triangles+=this.count*this.n/3
  }
}
function profileMesh(rows,n=10,smooth=0,square=false){
  const verts=[]
  function vertex(row,i,normal){
    let a=(i+.5)*TAU/n
    verts.push(cos(a)*row[1],row[0],sin(a)*row[1],...normal)
  }
  for(let j=1;j<rows.length;j++){
    const lo=rows[j-1],hi=rows[j],dx=hi[1]-lo[1],dy=hi[0]-lo[0],size=hypot(dx,dy)
    for(let i=0;i<n;i++){
      function normal(sign){
        const a=(i+1+sign*.5*smooth)*TAU/n
        return [cos(a)*dy/size,-dx/size,sin(a)*dy/size]
      }
      const l=normal(-1),r=normal(1)
      if(lo[1]){vertex(lo,i,l);vertex(hi,i,l);vertex(lo,i+1,r)}
      if(hi[1]){vertex(hi,i,l);vertex(hi,i+1,r);vertex(lo,i+1,r)}
    }
  }
  return new Instances(verts)
}
const cube=profileMesh([[-.5,0],[-.5,.7071],[.5,.7071],[.5,0]],4)
const bevel=profileMesh([[-.5,0],[-.5,.65],[-.41,.7071],[.41,.7071],[.5,.65],[.5,0]],4)
const roundBody=profileMesh([[-1,0],[-.85,.55],[-.5,.88],[0,1],[.5,.88],[.85,.55],[1,0]],12,.52)
const shortBody=profileMesh([[-1,0],[-.68,.8],[.1,1],[.8,.65],[1,0]],8)
const prism=profileMesh([[-1,0],[-.52,1],[.48,.94],[1,0]],6)
const octagon=profileMesh([[-.5,0],[-.5,1],[.5,1],[.5,0]],10,.18)
const taper=profileMesh([[-.5,0],[-.5,1],[.5,.58],[.5,0]],8)
const pointMesh=profileMesh([[-.5,0],[-.5,1],[.5,0]],8)
const spikeMesh=profileMesh([[-.5,0],[-.5,1],[.5,0]],4)
const coneBand=profileMesh([[-.5,0],[-.5,.89],[-.39,1],[.25,.93],[.5,.72],[.5,0]],12,.34)
const pane=[-1,-1,0,0,0,1,1,-1,0,0,0,1,1,1,0,0,0,1,-1,-1,0,0,0,1,1,1,0,0,0,1,-1,1,0,0,0,1]
const triangle=[0,0,0,0,0,1,1,0,0,0,0,1,0,1,0,0,0,1]
const panels=new Instances(triangle),ribbons=new Instances(triangle,2)
const softSpots=new Instances(pane,1),auras=new Instances(pane,2)
function box(x,y,z,w,h,d,c,m=0,b=false){(b?bevel:cube).put(x,y,z,w,h,d,c,m)}
function orb(x,y,z,w,h,d,c,m=0){roundBody.put(x,y,z,w,h,d,c,m)}
function gem(x,y,z,w,h,d,c,m=JEWEL){prism.put(x,y,z,w,h,d,c,m)}
function drum(x,y,z,r,h,c,m=0,mesh=octagon){mesh.put(x,y,z,r,h,r,c,m)}
function cone(x,y,z,r,h,c,m=0){drum(x,y,z,r,h,c,m,pointMesh)}
function beam(x,y,z,X,Y,Z,r,c,m=0,shape=octagon){
  const a=X-x,b=Y-y,d=Z-z,l=hypot(a,b,d)
  if(l<.0001)return
  joint((x+X)*.5,(y+Y)*.5,(z+Z)*.5,atan2(a,d),atan2(hypot(a,d),b))
  shape.put(0,0,0,r,l,r,c,m)
  back()
}
function facet(a,b,c,col,m=0){
  const sheet=m===LIGHT?ribbons:panels,k=sheet.put(a[0],a[1],a[2],1,1,1,col,m)
  const f=sheet.data
  for(let i=0;i<3;i++){
    f[k+i]=frame[i]*(b[0]-a[0])+frame[3+i]*(b[1]-a[1])+frame[6+i]*(b[2]-a[2])
    f[k+i+3]=frame[i]*(c[0]-a[0])+frame[3+i]*(c[1]-a[1])+frame[6+i]*(c[2]-a[2])
  }
}
function sail(a,b,c,d,col,m=0){facet(a,b,c,col,m);facet(c,d,a,col,m)}
function circle(x,y,z,r,w,c,m=METAL,segments=48,a=0,length=TAU){
  let X=r*cos(a),Z=r*sin(a)
  for(let i=1;i<=segments;i++){
    const u=a+i*length/segments,A=r*cos(u),B=r*sin(u)
    beam(x+X,y,z+Z,x+A,y,z+B,w,c,m,cube)
    X=A;Z=B
  }
}
function grounding(x,z,w,d,p=.84,h=.034){
  joint(x,h,z,0,PI/2);alpha=p;softSpots.put(0,0,0,w,d,1,0x030414,SHADE);alpha=1;back()
}
function glow(x,y,z,w,c,p=.72,h=w,bias=0){
  const k=auras.put(x,y,z,w,h,1,c,HALO),arr=auras.data
  for(let j=0;j<3;j++){
    arr[k+j]=cam.right[j]*w;arr[k+j+3]=cam.up[j]*h;arr[k+j+6]=-cam.forward[j]
    arr[k+j+9]-=cam.forward[j]*bias
  }
  arr[k+16]=p
}
const lights=new Float32Array(14*8)
let lampCount=0
function candle(x,y,z,c,r,p){
  if(lampCount>=14)return
  const i=lampCount++*8
  lights[i]=px(x,y,z);lights[i+1]=py(x,y,z);lights[i+2]=pz(x,y,z);lights[i+3]=1/(r*r)
  lights[i+4]=(c>>16)*p/255;lights[i+5]=((c>>8)&255)*p/255;lights[i+6]=(c&255)*p/255
}
function resetGeometry(){
  stats.calls=stats.triangles=stats.instances=lampCount=0
  for(const batch of groups)batch.count=0
}
function illuminate(x,z,sky,haze){
  if(poseIndex!==0)throw Error('Unbalanced skeleton')
  for(const g of groups)g.upload()
  gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND)
  gl.bindFramebuffer(gl.FRAMEBUFFER,target)
  gl.viewport(0,0,shadowSize,shadowSize)
  gl.clear(gl.DEPTH_BUFFER_BIT)
  gl.useProgram(depthPass.p);gl.uniform3f(depthPass.u.anchor,x,0,z)
  for(const g of groups)if(!g.layer)g.draw()
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,canvas.width,canvas.height)
  gl.clearColor(haze[0],haze[1],haze[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,shadowMap)
  gl.useProgram(surface.p)
  const u=surface.u
  gl.uniform3f(u.anchor,x,0,z)
  gl.uniform1i(u.shadow,1);gl.uniform1i(u.rock,0);gl.uniform1i(u.count,lampCount)
  gl.uniform4fv(u.candles,lights);gl.uniform3fv(u.eye,cam.eye)
  gl.uniform3fv(u.sky,sky);gl.uniform3fv(u.haze,haze)
  gl.uniform1f(u.distanceToHero,cam.range)
  gl.uniform1f(u.clock,time)
  gl.uniform3fv(u.rightAxis,cam.right);gl.uniform3fv(u.upAxis,cam.up);gl.uniform3fv(u.forwardAxis,cam.forward)
  gl.uniform2f(u.lens,2*cam.focal*H/W,2*cam.focal)
  for(const g of groups)if(!g.layer)g.draw()
  gl.depthMask(false);gl.enable(gl.BLEND)
  gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);softSpots.draw()
  // Scale emissive light by the remaining channel headroom at each pixel.
  gl.blendFunc(gl.ONE_MINUS_DST_COLOR,gl.ONE);ribbons.draw();auras.draw()
}
