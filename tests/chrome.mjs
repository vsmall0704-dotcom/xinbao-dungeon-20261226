// Local-file QA. All gameplay actions use the browser's input domain.
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join,resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { pathToFileURL } from 'node:url'
import { setTimeout as sleep } from 'node:timers/promises'
import assert from 'node:assert/strict'
import { crawl } from './crawl.mjs'

const task=process.argv[2]||'run'
const files=['01-ashen-cloister.jpg','02-sapphire-reliquary.jpg','03-last-cantor.jpg','04-throne-of-cinders.jpg']
const limit=262144
const captures=[]
const destination=process.argv.find(arg=>arg.startsWith('--download='))?.slice(11)
if(destination){
  assert.equal(task,'shots')
  assert(!existsSync(destination)||readdirSync(destination).length===0,'Choose an empty capture directory')
}
const chrome=spawn(process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',[
  '--use-angle='+(process.env.ANGLE||'d3d11'),'--enable-gpu','--disable-gpu-compositing',
  '--headless=new','--remote-debugging-port=0','--no-first-run','--disable-extensions','--disable-background-networking',
  '--no-default-browser-check','--window-size=1280,800','--user-data-dir='+join(tmpdir(),'SunderbellBrowserQA3'),'about:blank'
],{stdio:['ignore','ignore','pipe'],windowsHide:true})
const exitTimer=setTimeout(()=>{chrome.kill();process.exit(1)},240000)
let browser,serial=0,errors=[],urls=[]
const responses=new Map()
function call(method,params={}){
  return new Promise((accept,reject)=>{
    const id=++serial
    responses.set(id,data=>{
      if(data.error)reject(Error(JSON.stringify(data.error)))
      else accept(data.result)
    })
    browser.send(JSON.stringify({id,method,params}))
  })
}
async function inspect(expression){
  const res=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})
  if(res.exceptionDetails)throw Error(res.exceptionDetails.exception?.description||res.exceptionDetails.text)
  return res.result.value
}
async function connect(){
  const port=await new Promise(ready=>chrome.stderr.on('data',bytes=>{
    const match=/DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)/.exec(String(bytes))
    if(match)ready(match[1])
  }))
  const targets=await fetch('http://127.0.0.1:'+port+'/json/list')
  browser=new WebSocket((await targets.json()).find(t=>t.type==='page').webSocketDebuggerUrl)
  await once(browser,'open')
  browser.onmessage=event=>{
    const data=JSON.parse(event.data),{id,method,params:p}=data
    if(id){responses.get(id)(data);responses.delete(id)}
    if(method==='Network.requestWillBeSent'&&!p.request.url.startsWith('data:'))urls.push(p.request.url)
    if(method==='Runtime.exceptionThrown')errors.push(p.exceptionDetails.exception?.description)
    if(method==='Log.entryAdded'&&p.entry.level==='error')errors.push(p.entry.text)
    if(method==='Runtime.consoleAPICalled'&&p.type==='error')errors.push(p.args.map(a=>a.value).join(' '))
  }
  for(const c of ['Page','Network','Log','Runtime'])await call(c+'.enable')
  await call('Network.setCacheDisabled',{cacheDisabled:true})
  await call('Emulation.setDeviceMetricsOverride',{width:1280,height:800,deviceScaleFactor:1,mobile:false})
}
const status='({state,depth,kills,money,hp:player.hp,x:player.x,z:player.z,mp:player.mana,flasks:player.flasks,muted,audio:audioContext?.state,stats,err:gl.getError()})'
async function navigate(query=''){
  const local=pathToFileURL(resolve('game/index.html')).href
  await call('Page.navigate',{url:local+query})
  await sleep(690)
  if(errors.length)throw Error(errors.join('\n'))
  console.log('Page',query,await inspect(status))
  assert.equal(await inspect('gl.isContextLost()'),false)
  assert.equal(await inspect('state'),'title')
}
const key=(code,down)=>call('Input.dispatchKeyEvent',{type:down?'keyDown':'keyUp',code})
async function tap(code){await key(code,true);await key(code,false)}
const mouse=(x,y,down)=>call('Input.dispatchMouseEvent',{x,y,button:'left',clickCount:1,type:down?'mousePressed':'mouseReleased'})
async function capture(){
  const bytes=await call('Page.captureScreenshot',{format:'jpeg',quality:80,clip:{x:0,y:0,width:1280,height:800,scale:.5}})
  console.log('IMAGE '+bytes.data)
}
// Decode the actual JPEG and make a disposable 25% review copy in memory.
// The canvas here is detached and never used as a source for a game capture.
async function checkImage(filename,data){
  const bytes=Buffer.from(data,'base64')
  assert(bytes.length<=limit&&bytes[0]===255&&bytes[1]===216)
  const {w,h,thumb,clipped}=await inspect(`(async()=>{
    const image=new Image()
    image.src='data:image/jpeg;base64,${data}'
    await image.decode()
    const w=image.naturalWidth,h=image.naturalHeight
    const copy=document.createElement('canvas')
    copy.width=w/4;copy.height=h/4
    const ctx=copy.getContext('2d')
    ctx.imageSmoothingQuality='high'
    ctx.drawImage(image,0,0,copy.width,copy.height)
    const pixels=ctx.getImageData(0,0,copy.width,copy.height).data
    let clipped=0
    for(let i=0;i<pixels.length;i+=4)if(Math.min(pixels[i],pixels[i+1],pixels[i+2])>=250)clipped++
    return {w,h,thumb:copy.toDataURL('image/jpeg',.95).split(',')[1],clipped}
  })()`)
  assert.deepEqual([w,h],[1280,800])
  assert(clipped<640)
  console.log(filename,w,h,bytes.length,'bytes, near-white preview pixels',clipped,'SHA256',createHash('sha256').update(bytes).digest('hex'))
  console.log('IMAGE '+thumb)
}
async function jpeg(index){
  for(let quality=93;quality>=65;quality-=2){
    const {data}=await call('Page.captureScreenshot',{format:'jpeg',quality,fromSurface:true})
    if(Buffer.byteLength(data,'base64')>limit)continue
    console.log('JPEG quality',quality)
    await checkImage(files[index-1],data)
    if(process.argv.includes('--full'))console.log('IMAGE '+data)
    return data
  }
  throw Error('No JPEG under the byte limit')
}
// Optional native Chrome downloads. The game is already closed when these
// begin. The original CDP JPEG is the only payload and is verified bytewise.
async function downloadCaptures(){
  assert.equal(captures.length,files.length)
  await call('Page.navigate',{url:'about:blank'})
  await call('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:resolve(destination)})
  for(const [index,data] of captures.entries()){
    const file=files[index],path=join(destination,file)
    assert(!existsSync(path))
    await inspect(`(()=>{
      const link=document.createElement('a')
      link.download='${file}'
      link.href='data:image/jpeg;base64,${data}'
      link.click()
    })()`)
    for(let n=0;n<100&&!existsSync(path);n++)await sleep(100)
    assert(existsSync(path),'Chrome did not finish '+file)
    assert(readFileSync(path,'base64')===data,'JPEG bytes changed for '+file)
    console.log('Verified Chrome download',path)
  }
}
async function controls(){
  assert.equal(await inspect('state'),'title')
  if(task==='motion')await capture()
  await mouse(643,548,true);await mouse(643,548,false)
  await sleep(147)
  assert.equal(await inspect('state'),'play')
  if(task==='motion')await capture()
  if(task==='bench'){
    console.log(await inspect(`new Promise(finish=>{
      let last=0,deltas=[],start=performance.now()
      function record(t){
        if(last)deltas.push(t-last)
        last=t
        if(deltas.length<360&&t-start<9000)return requestAnimationFrame(record)
        const n=deltas.length,elapsed=deltas.reduce((a,b)=>a+b)
        deltas.sort((a,b)=>a-b)
        finish({fps:n*1000/elapsed,n,median:deltas[n>>1],p95:deltas[Math.floor(n*.95)],stats})
      }
      requestAnimationFrame(record)
    })`))
    return
  }
  await tap('KeyM');assert.equal(await inspect('muted'),true);await tap('KeyM')
  await tap('Escape');const paused=await inspect('[time,state]')
  await sleep(190);assert.deepEqual(await inspect('[time,state]'),paused);assert.equal(paused[1],'paused')
  await tap('Escape');await key('KeyW',true)
  await mouse(437,376,true)
  for(let i=0;i<3;i++){await sleep(162);if(task==='motion')await capture()}
  await mouse(437,376,false);await key('KeyW',false);await tap('KeyQ')
  await key('KeyD',true);await sleep(156);await tap('Space');await sleep(278);await key('KeyD',false)
  const result=await inspect(status)
  console.log('Played',result)
  assert(result.x>1.1&&result.z<2&&result.mp<80&&result.err===0)
  for(let n=0;n<70&&await inspect('player.hp===player.max');n++)await sleep(120)
  const before=await inspect(status)
  assert(before.hp>0&&before.hp<120)
  await tap('KeyF')
  const healed=await inspect(status)
  assert(healed.hp>before.hp&&healed.flasks===before.flasks-1)
  console.log('Potion',before.hp,healed.hp,healed.flasks)
  for(let n=0;n<140&&await inspect('state')==='play';n++)await sleep(200)
  console.log('Idle',await inspect(status))
  assert.equal(await inspect('state'),'defeat')
  if(task==='motion'){await sleep(104);await capture()}
  await tap('KeyR');assert.equal(await inspect('player.hp'),120)
  console.log('Retry',await inspect(status))
}
async function milestone(index,info){
  const scene=await inspect('({stats,err:gl.getError(),lost:gl.isContextLost(),h:project(player.x,0,player.z).y-project(player.x,2.76,player.z).y})')
  assert(!scene.lost&&scene.err===0)
  console.log('Milestone',index,info,scene)
  if(task==='shots')captures.push(await jpeg(index))
  if(task==='survey')await capture()
}
async function expedition(){
  // Deliver deterministic frame timestamps only. Each frame runs the complete
  // production animation callback, including simulation, camera, WebGL and HUD.
  await call('Page.addScriptToEvaluateOnNewDocument',{source:`(()=>{
    let queue=[],ticks=0
    window.requestAnimationFrame=fn=>queue.push(fn)
    window.nextFrame=n=>{
      ticks+=n
      for(const fn of queue.splice(0))fn(1000+ticks*1000/90+(ticks?.01:0))
    }
  })()`})
  await navigate('?seed=6198')
  await inspect('nextFrame(0)')
  await tap('Enter')
  const result=await crawl({inspect,call,key,tap,milestone,survey:task==='survey'})
  console.log('Expedition',result)
  assert.equal(result.state,'victory')
  assert.deepEqual(result.milestones,[1,2,3,4])
  await tap('Enter')
  assert.deepEqual(await inspect('[state,depth,player.hp,kills,player.chests,player.hits,player.elapsed]'),['play',1,120,0,0,0,0])
}
try{
  await connect()
  if(task==='verify'){
    await import('./entry.mjs')
    for(const file of files)await checkImage(file,readFileSync(resolve('screenshots',file),'base64'))
  }else if(task!=='shots'&&task!=='survey'){await navigate();await controls()}
  if(['run','shots','survey'].includes(task))await expedition()
  if(task!=='verify')console.log('GPU',await inspect('gl.getParameter(gl.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL)'))
  console.log('Requests',[...new Set(urls)],'Errors',errors)
  assert(urls.every(s=>s.startsWith('file:')))
  assert.deepEqual(errors,[])
  if(destination)await downloadCaptures()
}finally{
  if(browser?.readyState===1)await call('Browser.close').catch(()=>{})
  else chrome.kill()
  clearTimeout(exitTimer)
}
