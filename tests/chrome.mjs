// Exercise the local build in an isolated, headless Chrome over loopback.
import { spawn } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { setTimeout as delay } from 'node:timers/promises'
import assert from 'node:assert/strict'

const browser=spawn(process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',[
  '--headless=new','--window-size=1280,800','--disable-extensions','--disable-background-networking',
  '--no-first-run','--no-default-browser-check','--force-device-scale-factor=1',
  '--remote-debugging-port=0','--user-data-dir='+join(tmpdir(),'cindervow-test-session'),'about:blank'
],{windowsHide:true,stdio:['ignore','ignore','pipe']})
const waitForAddress=new Promise(resolve=>browser.stderr.on('data',bytes=>{
  let match=String(bytes).match(/DevTools listening on ws:\/\/127.0.0.1:(\d+)/)
  if(match)resolve('http://127.0.0.1:'+match[1])
}))
const timeout=setTimeout(()=>{browser.kill();process.exit(1)},55000)
let socket,serial=0
const replies=new Map(),requests=[],errors=[]
function send(method,params={}){
  const id=++serial
  return new Promise((resolve,reject)=>{
    replies.set(id,v=>v.error?reject(Error(JSON.stringify(v.error))):resolve(v.result))
    socket.send(JSON.stringify({id,method,params}))
  })
}
function observe(message){
  let {id,method,params}=message
  if(id){replies.get(id)?.(message);replies.delete(id)}
  if(method==='Runtime.exceptionThrown')errors.push(params.exceptionDetails.exception?.description)
  if(method==='Log.entryAdded'&&params.entry.level==='error')errors.push(params.entry.text)
  if(method==='Network.requestWillBeSent')requests.push(params.request.url)
}
async function read(expression){
  let v=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true})
  if(v.exceptionDetails)throw Error(v.exceptionDetails.exception?.description)
  return v.result.value
}
async function tap(code){
  for(let type of ['keyDown','keyUp'])await send('Input.dispatchKeyEvent',{type,code})
}
const state='({mode, hp:hero.hp, mp:hero.mp,x:hero.x,z:hero.z,kills,depth,gold,clockTime,stats,muted,audio:audioContext?.state,err:gl.getError()})'
async function click(type,x,y){
  return send('Input.dispatchMouseEvent',{type,x,y,button:'left',clickCount:1})
}
async function show(){
  const image=await send('Page.captureScreenshot',{format:'jpeg',quality:76})
  console.log('CAPTURE '+image.data)
}
async function exercise(){
  socket=new WebSocket((await (await fetch(await waitForAddress+'/json/list')).json()).find(x=>x.type=='page').webSocketDebuggerUrl)
  await new Promise(resolve=>socket.onopen=resolve)
  socket.onmessage=e=>observe(JSON.parse(e.data))
  for(let name of ['Page','Runtime','Network','Log'])await send(name+'.enable')
  await send('Emulation.setDeviceMetricsOverride',{width:1280,height:800,deviceScaleFactor:1,mobile:false})
  const local=pathToFileURL(join(process.cwd(),'game','index.html')).href
  const test=process.argv[2]||'play'
  let url=test==='http'?'http://127.0.0.1:8786/game/':local
  await send('Page.navigate',{url:url+'?seed=6179'+(test.startsWith('shot')?'&shot='+test.slice(4):'')})
  await delay(1250)
  if(errors.length)throw Error(errors.join('\n'))
  console.log(await read('({viewport:[world.width,world.height],renderer:gl.getParameter(gl.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL),...'+state+'})'))
  if(test.startsWith('shot'))return
  assert.equal(await read('mode'),'title')
  if(test==='title'){await show();return}
  await click('mousePressed',640,547);await click('mouseReleased',640,547)
  await delay(135)
  assert.equal(await read('mode'),'play')
  if(test==='entry'){await show();return}
  if(test==='walk'){
    await send('Input.dispatchKeyEvent',{type:'keyDown',code:'KeyW'})
    for(let i=0;i<4;i++){
      await delay(i?390:1630);console.log(await read(state));await show()
    }
    return
  }
  if(test==='bench'){
    console.log(await read(`new Promise(resolve=>{
      let prev=0,dt=[],times=[],start=performance.now()
      function frame(t){
        if(prev)dt.push(t-prev)
        prev=t
        if(dt.length<180&&t-start<7000)requestAnimationFrame(frame)
        else resolve({fps:dt.length*1000/dt.reduce((a,b)=>a+b),n:dt.length,median:dt.sort((a,b)=>a-b)[dt.length>>1],p95:dt[Math.floor(dt.length*.95)],...stats})
      }
      requestAnimationFrame(frame)
    })`))
    return
  }
  await tap('KeyM');assert.equal(await read('muted'),true);await tap('KeyM')
  await tap('Escape');await delay(130)
  const paused=await read(state);assert.equal(paused.mode,'pause')
  await delay(150);assert.equal(await read('clockTime'),paused.clockTime)
  await tap('Escape')
  await click('mousePressed',400,344);await delay(417)
  await click('mouseReleased',400,344);await tap('KeyQ')
  await send('Input.dispatchKeyEvent',{type:'keyDown',code:'KeyD'})
  await delay(153);await tap('Space');await delay(231)
  await send('Input.dispatchKeyEvent',{type:'keyUp',code:'KeyD'})
  let v=await read(state);console.log('After attacks and dash',v)
  assert.ok(v.x>1&&v.mp<80&&v.err===0)
  await read('(()=>{for(let i=0;i<9000&&mode==="play";i++)updateRun(1/90)})()')
  console.log('After standing still',await read(state))
  assert.equal(await read('mode'),'lost')
  await tap('KeyR')
  assert.equal(await read('hero.hp'),120)
  console.log('Restart',await read(state))
  if(test==='run'){
    const {fightThroughDungeon}=await import('./expedition.mjs')
    const finish=await read('('+fightThroughDungeon.toString()+')()')
    console.log(finish)
    assert.equal(finish.mode,'won')
    await tap('Enter')
    assert.equal(await read('depth'),1)
  }
}
try{
  await exercise()
  console.log('Requests',requests,'Errors',errors)
  assert.equal(errors.length,0)
  assert.equal(requests.filter(x=>!x.startsWith('file:')&&!x.startsWith('http://127.0.0.1:8786/')&&!x.startsWith('data:')).length,0)
}finally{
  if(socket?.readyState===1)await send('Browser.close').catch(()=>{})
  else browser.kill()
  clearTimeout(timeout)
}
