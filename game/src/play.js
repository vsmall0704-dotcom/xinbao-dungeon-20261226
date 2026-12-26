'use strict'
let W=1280,H=800,lastTime=0,accumulator=0,audioContext,volume,muted=false
function sizeCanvases(){
  const scale=min(1.5,devicePixelRatio,2048/innerWidth,1440/innerHeight)
  world.width=hud.width=Math.round(innerWidth*scale)
  world.height=hud.height=Math.round(innerHeight*scale)
  H=max(800,960*innerHeight/innerWidth);W=H*innerWidth/innerHeight
  if(shot){drawDungeon();drawInterface()}
}
const soundBank={
  sword:[470,54,.126,'triangle',.27],heavy:[220,37,.21,'sawtooth',.079],dash:[183,953,.16,'sine',.138],
  clang:[1870,312,.133,'square',.081],break:[180,31,.23,'sawtooth',.146],wave:[124,784,.56,'triangle',.25],
  hurt:[152,37,.27,'square',.151],bolt:[842,119,.33,'triangle',.161],roar:[89,43,.61,'sawtooth',.116],
  coin:[1254,2010,.173,'sine',.22],relic:[640,1272,.37,'triangle',.22],drink:[312,732,.38,'sine',.236],
  seal:[440,890,.65,'triangle',.24],death:[219,30,1.45,'triangle',.3],victory:[262,1048,1.63,'sine',.3]
}
function unlockAudio(){
  if(!window.AudioContext)return
  if(!audioContext){
    audioContext=new AudioContext()
    volume=audioContext.createGain()
    volume.gain.value=muted?0:.46;volume.connect(audioContext.destination)
  }
  if(audioContext.state=='suspended')audioContext.resume()
}
function effect(name){
  if(!audioContext||muted)return
  const [from,to,duration,kind,loudness]=soundBank[name],now=audioContext.currentTime
  let osc=audioContext.createOscillator(),g=audioContext.createGain()
  osc.type=kind;osc.frequency.setValueAtTime(from,now);osc.frequency.exponentialRampToValueAtTime(to,now+duration)
  g.gain.setValueAtTime(.0001,now);g.gain.linearRampToValueAtTime(loudness,now+.012)
  g.gain.exponentialRampToValueAtTime(.0001,now+duration)
  osc.connect(g);g.connect(volume);osc.start();osc.stop(now+duration)
}
function releaseInputs(){
  for(let k in key)key[k]=false
  pointer.down=false
}
function startOrResume(){
  unlockAudio()
  if(mode=='won'||mode=='lost')newExpedition()
  mode='play';effect('seal');releaseInputs()
}
function pauseRun(){
  releaseInputs();mode='pause'
  if(audioContext)audioContext.suspend()
}
addEventListener('blur',()=>{if(!shot&&mode=='play')pauseRun()})
addEventListener('keydown',e=>{
  if(shot)return
  const k=e.code
  if(['Space','Tab','Enter'].includes(k))e.preventDefault()
  key[k]=true
  if(e.repeat)return
  if(k=='KeyM'){
    muted=!muted
    if(volume)volume.gain.value=muted?0:.46
    return
  }
  if(mode!='play'){
    if(k=='Enter'||(mode=='pause'&&k=='Escape')||((mode=='lost'||mode=='won')&&k=='KeyR'))startOrResume()
    return
  }
  if(k=='Escape')pauseRun()
  if(k=='Space')sidestep()
  if(k=='KeyQ')sunburst()
  if(k=='KeyF')drink()
  if(k=='KeyE'&&gateHint&&unlocked()&&depth<3){enterDepth(depth+1);effect('seal')}
  if(k=='KeyB'){
    if(gold>=50){
      gold-=50;hero.max+=10;hero.hp=min(hero.max,hero.hp+30);effect('relic');announce('Fortified   ·   +10 max health')
    }else announce('Fortify requires 50 gold')
  }
})
addEventListener('keyup',e=>key[e.code]=false)
function trackPointer(e){
  pointer.x=e.clientX/innerWidth;pointer.y=e.clientY/innerHeight
  pointer.active=mode=='play'
}
addEventListener('pointermove',trackPointer)
addEventListener('pointerdown',e=>{
  if(shot)return
  trackPointer(e)
  if(mode!='play'){if(e.button==0)startOrResume();return}
  if(e.button==0){pointer.down=true;updateRun(0)}
  if(e.button==2)sunburst()
})
addEventListener('pointerup',e=>{if(e.button==0)pointer.down=false})
addEventListener('contextmenu',e=>e.preventDefault())
addEventListener('resize',sizeCanvases)
function animate(ms){
  let delta=min(.1,(ms-lastTime)*.001)
  lastTime=ms
  if(mode=='play'){
    accumulator+=delta
    while(accumulator>=1/90&&mode=='play'){
      updateRun(1/90);accumulator-=1/90
    }
  }else if(mode=='title')clockTime+=delta*.48
  drawDungeon();drawInterface()
  requestAnimationFrame(animate)
}
newExpedition()
sizeCanvases()
if(!shot)requestAnimationFrame(animate)
