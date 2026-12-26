'use strict'
// A small immediate mesh builder. Static masonry is baked once per room.
const world=document.getElementById('world'), hud=document.getElementById('hud')
const gl=world.getContext('webgl2',{alpha:false,antialias:true,depth:true})
if(!gl){
  document.getElementById('message').textContent='Cindervow requires WebGL 2. Enable graphics acceleration and reload.'
  throw Error('WebGL 2 unavailable')
}
const {sin,cos,atan2,hypot,min,max,abs,sqrt,floor,PI,pow}=Math, TAU=2*PI
const clamp=(a,l=0,h=1)=>min(h,max(l,a))
function randomStream(seed){
  let s=seed|0
  return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}
}
const iron=0x354058, brass=0xe19a42, gilt=0xffdb79, shadow=0x171629, ice=0x52f4ff, fire=0xff7723
const METAL=1, ROCK=2, WOOD=3, CLOTH=4, LIT=5, FLARE=6, SKIN=7, JEWEL=8
function tint(c,v){
  return (min(255,(c>>16)*v)<<16)+(min(255,(c>>8&255)*v)<<8)+floor(min(255,(c&255)*v))
}
const view={x:0,y:0,z:0,angle:0,pitch:0,f:1,aspect:1}, pointLights=new Float32Array(16*6)
let lights=[], wallTint, haze, focusZ
function lamp(x,y,z,c,r,power=1){
  lights.push({x,y,z,c,r,power,rank:0})
}
function setFollowCamera(x,z,a,p,d,lead,lift=0){
  let f=1/Math.tan(.401), aspect=world.width/world.height
  if(aspect<1.35) f*=aspect/1.35
  view.x=x+sin(a)*(cos(p)*d-lead)
  view.z=z+cos(a)*(cos(p)*d-lead)
  view.y=1+sin(p)*d+lift
  view.f=f;view.aspect=aspect;view.angle=a;view.pitch=p
  focusZ=z
}
function project(x,y,z){
  x-=view.x;y-=view.y;z-=view.z
  let q=x*sin(view.angle)+z*cos(view.angle), d=-q*cos(view.pitch)-y*sin(view.pitch)
  return [(1+(x*cos(view.angle)-z*sin(view.angle))*view.f/d/view.aspect)*W*.5,
    (1-(y*cos(view.pitch)-q*sin(view.pitch))*view.f/d)*H*.5,d]
}
function aimOnPlane(u,v,height){
  let tx=(2*u-1)*view.aspect/view.f,ty=(1-2*v)/view.f
  let d=(view.y-height)/max(.05,sin(view.pitch)-ty*cos(view.pitch)),q=-cos(view.pitch)-ty*sin(view.pitch)
  return [view.x+d*(q*sin(view.angle)+tx*cos(view.angle)),view.z+d*(q*cos(view.angle)-tx*sin(view.angle))]
}
function shaderProgram(vs,fs){
  const p=gl.createProgram()
  for(let [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
    let s=gl.createShader(type)
    gl.shaderSource(s,'#version 300 es\nprecision highp float;\n'+src)
    gl.compileShader(s)
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
    gl.attachShader(p,s)
  }
  gl.linkProgram(p)
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
  const loc={}
  for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
    const n=gl.getActiveUniform(p,i).name.replace('[0]','')
    loc[n]=gl.getUniformLocation(p,n)
  }
  return {p,loc}
}
const shadowTransform=`
layout(location=0) in vec3 position;
uniform vec2 center;
vec3 sunSpace(vec3 p){
  return vec3((p.xz-center+vec2(.49,.36)*p.y)/14.,.72-p.y*.17);
}`
const depthProgram=shaderProgram(shadowTransform+`
void main(){gl_Position=vec4(sunSpace(position),1.);}
`,`void main(){}`)
const litProgram=shaderProgram(shadowTransform+`
layout(location=1) in vec3 normal;
layout(location=2) in vec3 albedo;
layout(location=3) in vec2 surface;
uniform vec3 eye;
uniform vec4 axes;
uniform vec2 lens;
out vec3 pos,N,base;
out vec2 material;
out float dist;
void main(){
  pos=position;N=normal;base=albedo;material=surface;
  vec3 v=pos-eye;
  float q=dot(v.xz,axes.xy);
  dist=-v.y*axes.z-q*axes.w;
  gl_Position=vec4(dot(v.xz,vec2(axes.y,-axes.x))*lens.x,(v.y*axes.w-q*axes.z)*lens.y,dist*1.004-.16032,dist);
}
`,`
in vec3 pos,N,base;
in vec2 material;
in float dist;
uniform highp sampler2DShadow shade;
uniform sampler2D rock;
uniform vec3 eye,haze,sky;
uniform vec2 center,screen;
uniform bool masonry;
uniform vec3 lights[32];
out vec4 pixel;
vec3 sunSpace(vec3 p){
  return vec3((p.xz-center+vec2(.49,.36)*p.y)/14.,.72-p.y*.17);
}
void main(){
  if(masonry && pos.z>center.y+.24 && pos.y>.44+max(0.,abs(pos.x-center.x)-1.65)*1.75)discard;
  int m=int(round(material.x));
  float a=material.y;
  float fog=smoothstep(9.,27.,dist);
  if(m<0){
    float r=dot(N.xy,N.xy);
    if(m==-1) a*=pow(max(0.,1.-r),2.);
    if(m==-2) a*=max(0.,1.-r)*(.14*exp(-3.*r)+.47*exp(-12.*r)+.39*exp(-72.*r));
    pixel=vec4(base,a*(1.-fog));return;
  }
  vec3 n=normalize(N);
  vec3 V=normalize(eye-pos);
  if(dot(n,V)<0.)n=-n;
  vec3 L=normalize(vec3(-.49,1.,-.36));
  vec3 uvw=sunSpace(pos+n*.015)*.5+.5;
  float sun=0.;
  for(int i=0;i<4;i++){
    vec2 o=vec2(i%2,i/2)-.5;
    sun+=.25*texture(shade,uvw+vec3(o*.0013,-.0009));
  }
  vec3 alb=base;
  float rough=1.;
  if(m==2||m==3||m==4){
    vec3 w=abs(n);
    vec2 uv=w.y>max(w.x,w.z)?pos.xz:(w.x>w.z?pos.zy:pos.xy);
    if(m==3) uv*=vec2(4.,.5);
    vec3 grain=texture(rock,uv*.21).rgb;
    float noise=grain.r*.7+grain.g*.3;
    alb*=.62+noise*.74;
    rough=.4+grain.b;
    if(m==2){
      n=normalize(n+(grain.xyz-.5)*.14);
      alb*=.89+.11*smoothstep(.04,.65,pos.y)+.10*n.y;
    }
  }
  float rim=pow(1.-max(0.,dot(n,V)),3.);
  float metal=m==1||m==8?1.:0.;
  float body=m==0||m==1||m==4||m==7?1.:0.;
  vec3 irradiance=sky*(.24+.11*n.y+.23*body)+vec3(.058,.029,.064);
  irradiance+=sky*(.13+.57*sun)*max(0.,dot(L,n));
  irradiance+=vec3(.22,.20,.17)*body*max(0.,dot(V,n));
  vec3 spec=sky*(.13+.53*metal)*sun*pow(max(0.,dot(normalize(L+V),n)),24.);
  for(int i=0;i<16;i++){
    vec3 d=lights[i*2]-pos;
    float r2=dot(d,d)+.08;
    vec3 light=lights[i*2+1]/(1.53+r2+.093*r2*r2);
    vec3 l=d*inversesqrt(r2);
    irradiance+=light*(.075+max(0.,dot(n,l)));
    spec+=light*(.055+.42*metal)*pow(max(0.,dot(n,normalize(l+V))),metal>.5?26.:14.);
  }
  vec3 col=alb*irradiance+spec*rough*(.36+alb*.82);
  col+=rim*(sky*.26+alb*.45)*(.14+body*.83+metal*.8);
  col+=metal*alb*max(0.,n.y)*.15;
  if(m==1){
    vec3 mirror=reflect(-V,n);
    col+=alb*(.27*smoothstep(.73,.95,mirror.y)+.26*pow(max(0.,1.-abs(mirror.y-.04)),10.));
    col*=.84+.16*smoothstep(-.28,.04,mirror.y);
  }
  if(m==8)col=alb*(.55+.5*max(0.,dot(n,L))+.27*rim)+spec*.32;
  if(m==5)col=col*.21+alb*.94;
  if(m==6)col=alb*1.41;
  col=mix(col,vec3(1.,.84,.59),1.-a);
  col=col/(.88+col*.36);
  col=smoothstep(vec3(-.055),vec3(1.12),col)*.87+col*.18;
  col=mix(col,haze,fog*.95);
  vec2 xy=gl_FragCoord.xy/screen-.5;
  col*=1.04-dot(xy,xy)*.72;
  pixel=vec4(col,1.);
}
`)
function createStoneGrain(){
  let tex=gl.createTexture(), rand=randomStream(345),size=256
  gl.bindTexture(gl.TEXTURE_2D,tex)
  const buf=new Uint8Array(size*size*3), heights=new Float32Array(size*size)
  for(let grid=8;grid<=size;grid*=2){
    let points=Float32Array.from({length:grid*grid},rand)
    let at=(x,y)=>points[(x%grid)+(y%grid)*grid]
    for(let j=0;j<size;j++)for(let i=0;i<size;i++){
      let x=i*grid/size,y=j*grid/size,u=floor(x),v=floor(y)
      x-=u;y-=v
      heights[i+j*size]+=((at(u,v)*(1-x)+at(u+1,v)*x)*(1-y)+(at(u,v+1)*(1-x)+at(u+1,v+1)*x)*y-.5)*.48
    }
  }
  for(let i=0;i<heights.length;i++){
    buf[3*i]=255*clamp(.5+heights[i])
    buf[3*i+1]=255*rand();buf[3*i+2]=255*rand()
  }
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,size,size,0,gl.RGB,gl.UNSIGNED_BYTE,buf)
  gl.generateMipmap(gl.TEXTURE_2D)
  return tex
}
const grain=createStoneGrain(), sunMap=gl.createTexture(), sunFrame=gl.createFramebuffer(), sunSize=1536
gl.bindTexture(gl.TEXTURE_2D,sunMap)
gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,sunSize,sunSize,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null)
for(let p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR)
for(let p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE)
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE)
gl.bindFramebuffer(gl.FRAMEBUFFER,sunFrame)
gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,sunMap,0)
gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)
gl.bindFramebuffer(gl.FRAMEBUFFER,null)
class MeshBatch{
  constructor(floats=4096){
    this.data=new Float32Array(floats);this.n=0
    this.vao=gl.createVertexArray()
    this.buffer=gl.createBuffer()
    gl.bindVertexArray(this.vao);gl.bindBuffer(gl.ARRAY_BUFFER,this.buffer)
    for(let k=0;k<4;k++){
      gl.enableVertexAttribArray(k)
      gl.vertexAttribPointer(k,k==3?2:3,gl.FLOAT,false,44,12*k)
    }
  }
  grow(){
    const buf=new Float32Array(this.data.length*2)
    buf.set(this.data);this.data=buf
  }
  upload(bake=false){
    gl.bindBuffer(gl.ARRAY_BUFFER,this.buffer)
    if(this.n)gl.bufferData(gl.ARRAY_BUFFER,this.data,bake?gl.STATIC_DRAW:gl.STREAM_DRAW,0,this.n)
    if(bake)this.data=null
  }
  draw(){
    if(!this.n)return
    gl.bindVertexArray(this.vao)
    gl.drawArrays(gl.TRIANGLES,0,this.n/11)
    stats.calls++;stats.triangles+=this.n/33
  }
  free(){gl.deleteBuffer(this.buffer);gl.deleteVertexArray(this.vao)}
}
const stats={calls:0,triangles:0}, actors=new MeshBatch(524288),contacts=new MeshBatch(),radiance=new MeshBatch()
const sceneMeshes=[], poses=Array.from({length:32},()=>new Float64Array(12))
let mesh=actors,level=0,T=poses[0],opacity=1
T[0]=T[4]=T[8]=1
// Local frame columns X,Y,Z and origin. Yaw, pitch, then roll.
function push(x=0,y=0,z=0,yaw=0,pitch=0,roll=0,s=1){
  const b=T,a=poses[++level],u=cos(yaw),v=sin(yaw),c=cos(pitch),t=sin(pitch),f=cos(roll),g=sin(roll)
  for(let i=0;i<3;i++){
    let X=b[i]*u-b[6+i]*v,Z=b[i]*v+b[6+i]*u,Y=b[3+i]*c+Z*t
    a[i]=s*(X*f+Y*g);a[3+i]=s*(Y*f-X*g);a[6+i]=s*(Z*c-b[3+i]*t)
    a[9+i]=b[9+i]+x*b[i]+y*b[3+i]+z*b[6+i]
  }
  T=a
}
function pop(){T=poses[--level]}
function vertex(x,y,z,nx,ny,nz,c,m,a){
  let k=mesh.n
  if(k+11>mesh.data.length)mesh.grow()
  const b=mesh.data
  for(let j=0;j<3;j++){
    b[k+j]=T[9+j]+x*T[j]+y*T[3+j]+z*T[6+j]
    b[k+3+j]=m<0?(j==0?nx:j==1?ny:nz):nx*T[j]+ny*T[3+j]+nz*T[6+j]
  }
  b[k+6]=(c>>16)/255;b[k+7]=(c>>8&255)/255;b[k+8]=(c&255)/255
  b[k+9]=m;b[k+10]=a;mesh.n=k+11
}
function face(A,B,C,D,col,m=0,a=opacity){
  let x=B[0]-A[0],y=B[1]-A[1],z=B[2]-A[2],u=C[0]-A[0],v=C[1]-A[1],w=C[2]-A[2]
  let nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u
  vertex(A[0],A[1],A[2],nx,ny,nz,col,m,a)
  vertex(B[0],B[1],B[2],nx,ny,nz,col,m,a)
  vertex(C[0],C[1],C[2],nx,ny,nz,col,m,a)
  if(D){
    vertex(A[0],A[1],A[2],nx,ny,nz,col,m,a)
    vertex(C[0],C[1],C[2],nx,ny,nz,col,m,a)
    vertex(D[0],D[1],D[2],nx,ny,nz,col,m,a)
  }
}
function box(x,y,z,w,h,d,c,m=0,bevel=0){
  w/=2;h/=2;d/=2
  let b=min(bevel,w*.45,h*.95,d*.45)
  let ring=(l,r)=>[[x-w+r,l,z-d+r],[x-w+r,l,z+d-r],[x+w-r,l,z+d-r],[x+w-r,l,z-d+r]]
  let low=ring(y-h,0),mid=ring(y+h-b,0),top=b?ring(y+h,b):mid
  for(let j=0;j<4;j++){
    let k=(j+1)%4
    face(low[j],low[k],mid[k],mid[j],c,m)
    if(b)face(mid[j],mid[k],top[k],top[j],tint(c,1.12),m)
  }
  face(top[0],top[1],top[2],top[3],c,m)
  face(low[3],low[2],low[1],low[0],c,m)
}
const circles={}
function wheel(n){
  return circles[n]||(circles[n]=Array.from({length:n+1},(_,i)=>[sin(TAU*(i+.5)/n),cos(TAU*(i+.5)/n)]))
}
const spindleRows=Array.from({length:2},()=>Array.from({length:32},()=>[0,0,0]))
function lathe(x,y,z,w,h,d,profile,col,m=0,n=8){
  let q=wheel(n),prev=spindleRows[1]
  for(let j=0;j<profile.length;j+=2){
    let a=profile[j],r=profile[j+1],row=spindleRows[(j>>1)&1]
    for(let i=0;i<=n;i++){
      row[i][0]=x+q[i][0]*r*w;row[i][1]=y+a*h;row[i][2]=z+q[i][1]*r*d
      if(i&&j){
        if(profile[j-1]==0)face(prev[i],row[i],row[i-1],null,col,m)
        else face(prev[i-1],prev[i],row[i],r?row[i-1]:null,col,m)
      }
    }
    prev=row
  }
}
const ballShape=[-1,0,-.78,.68,-.30,1,.32,1,.78,.68,1,0],tubeShape=[-.5,0,-.5,1,.5,1,.5,0],spikeShape=[0,0,0,1,1,0]
function oval(x,y,z,w,h,d,c,m=0,n=8){lathe(x,y,z,w,h,d,ballShape,c,m,n)}
function tube(x,y,z,r,h,c,m=0,n=10){lathe(x,y,z,r,h,r,tubeShape,c,m,n)}
function spike(x,y,z,r,h,c,m=0,n=7){lathe(x,y,z,r,h,r,spikeShape,c,m,n)}
function rod(x,y,z,u,v,w,r,c,m=0,r2=r,n=6){
  let a=u-x,b=v-y,d=w-z,h=hypot(a,b,d)
  if(h<.0001)return
  push(x,y,z,atan2(a,d),atan2(hypot(a,d),b))
  lathe(0,0,0,1,h,1,[0,0,0,r,1,r2,1,0],c,m,n)
  pop()
}
function ring(x,y,z,r,b,c,m=1,n=48,start=0,len=TAU,alpha=opacity){
  const p=(u,d)=>[x+sin(u)*d,y,z+cos(u)*d]
  for(let i=0;i<n;i++){
    let a=start+len*i/n,t=a+len/n
    face(p(a,r),p(t,r),p(t,r-b),p(a,r-b),c,m,alpha)
  }
}
function decal(target,x,y,z,w,h,c,m,a){
  const prev=mesh;mesh=target
  for(let i of [0,1,2,0,2,3]){
    let u=i==1||i==2?1:-1,v=i<2?-1:1
    vertex(x+w*u,y+(m==-2?h*v:0),z+(m==-1?h*v:0),u,v,0,c,m,a)
  }
  mesh=prev
}
function contact(x,z,w,d,a=.78,y=.026){decal(contacts,x,y,z,w,d,0x060318,-1,a)}
function glow(x,y,z,size,c,power=1,stretch=1){
  const b=T
  let u=b[9]+b[0]*x+b[3]*y+b[6]*z,v=b[10]+b[1]*x+b[4]*y+b[7]*z,w=b[11]+b[2]*x+b[5]*y+b[8]*z
  const idx=level
  level=29;T=poses[0]
  push(u+sin(view.angle)*.14,v+.1,w+cos(view.angle)*.14,view.angle,-view.pitch)
  decal(radiance,0,0,0,size,size*stretch,c,-2,power)
  pop();level=idx;T=b
}
function beginFrame(){
  stats.calls=stats.triangles=sceneMeshes.length=lights.length=0
  actors.n=contacts.n=radiance.n=0;mesh=actors
}
function renderVault(x,z){
  actors.upload();contacts.upload();radiance.upload()
  gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND)
  gl.bindFramebuffer(gl.FRAMEBUFFER,sunFrame)
  gl.viewport(0,0,sunSize,sunSize);gl.clear(gl.DEPTH_BUFFER_BIT)
  gl.useProgram(depthProgram.p);gl.uniform2f(depthProgram.loc.center,x,z)
  for(let i of sceneMeshes)i.draw()
  actors.draw()
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,world.width,world.height)
  gl.clearColor(...haze,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.useProgram(litProgram.p)
  const u=litProgram.loc
  gl.uniform2f(u.center,x,z);gl.uniform3f(u.eye,view.x,view.y,view.z)
  gl.uniform4f(u.axes,sin(view.angle),cos(view.angle),sin(view.pitch),cos(view.pitch))
  gl.uniform2f(u.lens,view.f/view.aspect,view.f);gl.uniform2f(u.screen,world.width,world.height)
  gl.uniform3fv(u.haze,haze);gl.uniform3fv(u.sky,wallTint)
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,grain);gl.uniform1i(u.rock,0)
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,sunMap);gl.uniform1i(u.shade,1)
  for(let l of lights)l.rank=((x-l.x)**2+(z-l.z)**2+6)/l.r
  lights.sort((a,b)=>a.rank-b.rank);pointLights.fill(0)
  for(let j=0;j<min(16,lights.length);j++){
    let l=lights[j],i=j*6,p=l.power*l.r/255
    pointLights[i]=l.x;pointLights[i+1]=l.y;pointLights[i+2]=l.z
    pointLights[i+3]=(l.c>>16)*p;pointLights[i+4]=(l.c>>8&255)*p;pointLights[i+5]=(l.c&255)*p
  }
  gl.uniform3fv(u.lights,pointLights)
  actors.draw()
  gl.uniform1i(u.masonry,1)
  for(let i of sceneMeshes)i.draw()
  gl.uniform1i(u.masonry,0)
  gl.depthMask(false);gl.enable(gl.BLEND)
  gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);contacts.draw()
  gl.blendFunc(gl.SRC_ALPHA,gl.ONE);radiance.draw()
}
