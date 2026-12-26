// Node + Chrome, no test framework. Capture data stays on stdout.
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { join,resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { pathToFileURL } from 'node:url'
import { setTimeout as sleep } from 'node:timers/promises'
import assert from 'node:assert/strict'

const task=process.argv[2]||'controls'
const chrome=spawn(process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',[
  '--headless=new','--remote-debugging-port=0','--no-first-run','--disable-extensions','--disable-background-networking',
  '--no-default-browser-check','--window-size=1280,800','--user-data-dir='+join(tmpdir(),'SunderbellBrowserQA'),'about:blank'
],{stdio:['ignore','ignore','pipe'],windowsHide:true})
const exitTimer=setTimeout(()=>{chrome.kill();process.exit(1)},100000)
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
    if(method==='Network.requestWillBeSent')urls.push(p.request.url)
    if(method==='Runtime.exceptionThrown')errors.push(p.exceptionDetails.exception?.description)
    if(method==='Log.entryAdded'&&p.entry.level==='error')errors.push(p.entry.text)
  }
  for(const c of ['Page','Network','Log','Runtime'])await call(c+'.enable')
  await call('Network.setCacheDisabled',{cacheDisabled:true})
  await call('Emulation.setDeviceMetricsOverride',{width:1280,height:800,deviceScaleFactor:1,mobile:false})
}
const status='({state,depth,kills,money,hp:player.hp,x:player.x,z:player.z,mp:player.mana,flasks:player.flasks,muted,audio:audioContext?.state,stats,err:gl.getError()})'
async function navigate(query='?seed=6179'){
  const local=pathToFileURL(resolve('game/index.html')).href
  await call('Page.navigate',{url:(task==='http'?'http://127.0.0.1:8786/game/':local)+query})
  await sleep(875)
  if(errors.length)throw Error(errors.join('\n'))
  console.log('Page',query,await inspect(status))
}
const key=(code,down)=>call('Input.dispatchKeyEvent',{type:down?'keyDown':'keyUp',code})
async function tap(code){await key(code,true);await key(code,false)}
const mouse=(x,y,down)=>call('Input.dispatchMouseEvent',{x,y,button:'left',clickCount:1,type:down?'mousePressed':'mouseReleased'})
async function capture(){
  const bytes=await call('Page.captureScreenshot',{format:'jpeg',quality:75,clip:{x:0,y:0,width:1280,height:800,scale:task==='motion'||task==='survey'?.5:1}})
  console.log('IMAGE '+bytes.data)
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
  await inspect('for(let i=0;i<15000&&state==="play";i++)tick(1/90)')
  console.log('Idle',await inspect(status))
  assert.equal(await inspect('state'),'defeat')
  if(task==='motion'){await sleep(104);await capture()}
  await tap('KeyR');assert.equal(await inspect('player.hp'),120)
  console.log('Retry',await inspect(status))
  if(task==='run'){
    const {crawl}=await import('./crawl.mjs')
    const result=await inspect('('+crawl.toString()+')()')
    console.log(result)
    assert.equal(result.state,'victory')
    await sleep(120);await capture()
    await tap('Enter');assert.equal(await inspect('depth'),1)
  }
}
try{
  await connect()
  if(task==='shots'){
    for(let n=1;n<=4;n++)await navigate('?shot='+n)
  }else{
    await navigate(task==='bounds'?'?shot=3':'?seed=6179')
    if(task==='survey'){
      for(let scene of ['here=dungeon.rooms[0];player.z=-7.7','here=null;player.z=-11;cameraLift=1',
          'here=dungeon.rooms[1];player.z=-15','here=dungeon.rooms[0];player.z=6;cameraLift=0',
          'here=dungeon.exit;player.x=here.x;player.z=here.z+3;cleared=3',
          'enterFloor(3);here=dungeon.exit;player.x=here.x;player.z=here.z+.51']){
        await inspect(scene+';state="photo";paint()')
        await sleep(75);await capture()
      }
    }else if(task==='bounds'){
      console.log(await inspect(`(()=>{
        let near=[]
        for(let g of groups)for(let i=0;i<g.count*stride;i+=stride){
          const [x,y,z]=g.data.slice(i+9,i+12),p=project(x,y,z)
          if(p.d<4&&y>1.7)near.push([groups.indexOf(g),x,y,z,p.d])
        }
        let large=[]
        for(let g of groups)for(let i=0;i<g.count*stride;i+=stride){
          if(g.data.slice(i,i+9).some(x=>Math.abs(x)>9))large.push([groups.indexOf(g),...g.data.slice(i,i+12)])
        }
        return {eye:[...cam.eye],p:[player.x,player.z],near:near.length,large:large.slice(0,10)}
      })()`))
      for(const part of ['cathedral()','monster(boss)','lanternKnight(player);magic();dangerZone(boss)','for(const item of loot)treasure(item)']){
        await inspect('resetGeometry();'+part+';illuminate(player.x,player.z,theme.sky,theme.fog);ui.clearRect(0,0,W,H)')
        await sleep(74);await capture()
      }
    }else await controls()
  }
  console.log('GPU',await inspect('gl.getParameter(gl.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL)'))
  console.log('Requests',[...new Set(urls)],'Errors',errors)
  assert(!urls.some(s=>!/^(file:|data:|http:\/\/127\.0\.0\.1:8786\/game\/)/.test(s)))
  assert.deepEqual(errors,[])
}finally{
  if(browser?.readyState===1)await call('Browser.close').catch(()=>{})
  else chrome.kill()
  clearTimeout(exitTimer)
}
