'use strict'
let audioContext,master,muted=false,previous=0,accumulator=0
function awaken(){
  if(!window.AudioContext)return
  if(!audioContext){
    audioContext=new AudioContext()
    master=audioContext.createGain()
    master.gain.value=muted?0:.34
    master.connect(audioContext.destination)
  }
  audioContext.resume()
}
function partial(f,end,length,type,level,delay=0){
  const t=audioContext.currentTime+delay,voice=audioContext.createOscillator(),gain=audioContext.createGain()
  voice.type=type;voice.frequency.setValueAtTime(f,t);voice.frequency.exponentialRampToValueAtTime(end,t+length)
  gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(level,t+.007)
  gain.gain.exponentialRampToValueAtTime(.0001,t+length)
  voice.connect(gain);gain.connect(master);voice.start(t);voice.stop(t+length)
}
const cues={
  swish:[472,48,.164,'sawtooth',.081],hew:[203,31,.34,'sawtooth',.18],
  clash:[1634,167,.143,'square',.074],shatter:[71,26,.36,'triangle',.48],
  coin:[920,1812,.167,'sine',.34],cast:[617,104,.34,'triangle',.22],
  rush:[211,1462,.19,'triangle',.13],growl:[91,36,.88,'sawtooth',.146],
  flask:[354,895,.374,'sine',.31],wound:[165,47,.21,'square',.16],
  perfect:[728,2294,.42,'sine',.34],chest:[109,523,.36,'triangle',.47],
  pickup:[535,812,.136,'sine',.22],equip:[1628,704,.63,'triangle',.34],
  fortify:[134,426,.52,'triangle',.34],descend:[936,53,.84,'sine',.31],
  slam:[124,24,.61,'sawtooth',.15],charge:[245,64,.29,'square',.09],
  fall:[295,29,1.46,'sawtooth',.15]
}
function sound(key){
  if(muted||!audioContext)return
  if(key==='bell'||key==='toll'){
    const h=key==='bell'?492:172
    for(const n of [1,2.02,2.71,4.15,5.91])partial(h*n,h*n*.986,1.94/sqrt(n),'sine',.38/n)
    partial(144,33,.44,'triangle',.55)
  }else{
    partial(...cues[key])
    if(key==='clash'||key==='hew')partial(164,44,.24,'triangle',.42)
    if(key==='chest')partial(1760,847,.22,'square',.067,.1)
    if(key==='perfect'||key==='equip')partial(2735,1782,.59,'sine',.11,.064)
  }
}
function release(){
  for(const k in keys)keys[k]=false
  mouse.down=false
}
function pause(){
  release();state='paused'
  audioContext?.suspend()
}
function proceed(){
  awaken();release()
  if(state==='victory'||state==='defeat')restart()
  if(state!=='paused'){accumulator=0;sound('bell')}
  state='play'
}
window.addEventListener('blur',()=>{if(state==='play')pause()})
window.addEventListener('keydown',event=>{
  const code=event.code
  if(code==='Space'||code==='Enter')event.preventDefault()
  if(event.repeat)return
  keys[code]=true
  if(code==='KeyM'){
    muted=!muted
    if(master)master.gain.value=muted?0:.34
    return
  }
  if(state!=='play'){
    if(code==='Enter'||code==='Escape'&&state==='paused'||code==='KeyR'&&(state==='defeat'||state==='victory'))proceed()
    return
  }
  if(code==='Escape')pause()
  if(code==='Space')dodge()
  if(code==='KeyQ')toll()
  if(code==='KeyF')drinkFlask()
  if(code==='KeyE')usePortal()
  if(code==='KeyB')improve()
})
window.addEventListener('keyup',event=>{keys[event.code]=false})
function aim(e){
  mouse.x=e.clientX/innerWidth;mouse.y=e.clientY/innerHeight
  mouse.active=state==='play'
}
window.addEventListener('pointermove',aim)
window.addEventListener('pointerdown',e=>{
  aim(e)
  if(state!=='play'){if(!e.button)proceed();return}
  if(e.button===0){mouse.down=true;player.buffer=.189}
  if(e.button===2)toll()
})
window.addEventListener('pointerup',e=>{if(e.button===0)mouse.down=false})
window.addEventListener('pointercancel',release)
window.addEventListener('contextmenu',e=>e.preventDefault())
window.addEventListener('wheel',e=>{if(state==='play')zoom=clamp(zoom+Math.sign(e.deltaY)*.8,-4,4)})
function paint(){
  renderDungeon();renderInterface()
}
function fit(){
  const scale=min(1.5,devicePixelRatio,2048/innerWidth,1440/innerHeight)
  canvas.width=hud.width=round(innerWidth*scale)
  canvas.height=hud.height=round(innerHeight*scale)
  H=max(800,1000*innerHeight/innerWidth);W=H*innerWidth/innerHeight
  paint()
}
function run(ms){
  let delta=previous?min(.1,(ms-previous)/1000):0
  previous=ms
  if(state==='play'){
    accumulator+=delta
    while(accumulator>=1/90&&state==='play'){
      tick(1/90);accumulator-=1/90
    }
  }else if(state==='title')time+=delta*.52
  paint()
  requestAnimationFrame(run)
}
window.addEventListener('resize',fit)
restart();fit()
requestAnimationFrame(run)
