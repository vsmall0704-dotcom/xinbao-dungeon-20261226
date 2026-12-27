import assert from 'node:assert/strict'

// This driver runs in Node. World queries are read-only. The only controls
// it has are CDP keyboard, pointer and wheel events and the rAF clock.
const view=`({
  state,depth,kills,money,cleared,room:here?.id,p:player,down:mouse.down,
  foes:(here?.enemies||[]).filter(e=>e.hp>0).map(e=>({
    x:e.x,z:e.z,d:distance(player,e),hp:e.hp,kind:e.kind,wind:e.wind,
    pattern:e.pattern,screen:project(e.x,1.04,e.z)
  })).sort((a,b)=>a.d-b.d),
  bolts:shots.map(b=>distance(player,b)),open:opened(),
  nearby:loot.filter(i=>i.kind==='chest'&&distance(i,player)<10),
  lost:gl.isContextLost()
})`
function route(rooms){
  const queue=[[rooms[0]]],seen=new Set()
  for(const path of queue){
    const r=path.at(-1)
    if(r.exit)return path
    if(seen.has(r))continue
    seen.add(r)
    for(const id of r.doors)if(id!=null&&!seen.has(rooms[id]))queue.push([...path,rooms[id]])
  }
  throw Error('No path to exit')
}
export async function crawl({inspect,call,key,tap,milestone,survey}){
  const held=new Set(),milestones=[],floors=[]
  let frames=0,pulses=0,dashes=0,drinks=0,fortified=0,phaseTwo=false
  let s=await inspect(view)
  const playing=()=>s.state==='play'
  async function photo(index){
    const {hp,mana,steel,ward,elapsed,upgrade,echoes,dash}=s.p
    if(Number.isInteger(index))milestones.push(index)
    await milestone(index,{frames,elapsed,depth:s.depth,room:s.room,kills:s.kills,hp,mana,steel,ward,upgrade,echoes,dash,
      boss:s.foes.find(e=>e.kind===3)})
  }
  async function steer(dx=0,dz=0){
    const limit=Math.max(.08,.38*Math.hypot(dx,dz))
    for(const [code,v] of [['KeyA',-dx],['KeyD',dx],['KeyW',-dz],['KeyS',dz]]){
      if((v>limit)===held.has(code))continue
      if(v>limit)held.add(code)
      else held.delete(code)
      await key(code,v>limit)
    }
  }
  async function aim({x,y},down){
    const type=s.down===down?'mouseMoved':down?'mousePressed':'mouseReleased'
    await call('Input.dispatchMouseEvent',{type,x:Math.round(x),y:Math.round(y),
      button:type==='mouseMoved'?'none':'left',buttons:down?1:0,clickCount:type==='mouseMoved'?0:1})
  }
  async function zoom(direction){
    for(let i=0;i<5;i++)await call('Input.dispatchMouseEvent',{type:'mouseWheel',x:640,y:400,deltaX:0,deltaY:direction*120})
  }
  async function step(n=6){
    assert(n>0&&n<=9)
    s=await inspect('nextFrame('+n+'),'+view)
    assert(!s.lost)
    frames++
    if(!playing())return
    if(s.foes.some(e=>e.kind===3&&e.hp<480&&e.wind>0))phaseTwo=true
    if(s.p.hp<=s.p.max-44&&s.p.flasks){await tap('KeyF');drinks++}
    if(s.money>=60&&s.p.max<180){await tap('KeyB');fortified++}
  }
  async function walk(x,z,tolerance=.31){
    let timeout=200
    while(playing()&&Math.hypot(s.p.x-x,s.p.z-z)>tolerance){
      if(!--timeout)throw Error('Blocked at '+[s.depth,s.p.x,s.p.z]+' towards '+[x,z])
      await steer(x-s.p.x,z-s.p.z)
      await step()
    }
    await steer()
  }
  async function fight(room){
    let timeout=470
    while(playing()&&s.foes.length){
      if(!--timeout)throw Error('Fight stuck '+[s.depth,room.id,s.p.x,s.p.z])
      const target=s.foes[0],boss=s.foes.find(e=>e.kind===3)
      const p=s.p
      await aim(target.screen,true)
      if(target.d>1.93)await steer(target.x-p.x,target.z-p.z)
      else await steer()
      const slam=boss?.wind>0&&boss.pattern%2===1
      if(slam&&boss.wind<.19&&p.evade<=0){
        await steer(boss.x>=p.x?-1:1,0)
        await tap('Space');dashes++
        await step(7);await step(6)
        if(s.foes.some(e=>e.kind===3&&e.wind>0)&&s.p.dash>0){
          if(!milestones.includes(3)&&boss.hp<960)await photo(3)
          else if(survey)await photo('slam')
        }
        continue
      }
      if(target.d<4.35&&p.spell<=0&&p.mana>=30&&!slam){
        await tap('KeyQ');pulses++
      }
      if(!boss&&p.evade<=0&&s.foes.some(e=>e.wind>0&&e.wind<.14&&e.d<3)){
        await tap('Space');dashes++
      }
      await step(boss?3:6)
    }
    await steer()
    if(!playing())return
    await aim({x:640,y:270},false)
    await step()
    assert.equal(s.room,room.id)
  }
  async function reward(room){
    const chest=s.nearby.find(c=>!c.open)
    if(s.depth===2&&room.id===0&&chest){
      await zoom(-1)
      await walk(chest.x+1.22,chest.z+.48)
      await steer(1,0);await step(7);await steer()
      await aim({x:379,y:515},false)
      for(let i=0;i<7;i++)await step(8)
      assert(s.p.upgrade&&s.nearby.some(c=>c.open),'No chest upgrade')
      await photo(2)
      await zoom(1)
    }
    await walk(room.x,room.z+1)
    if(chest&&s.depth===1)await walk(chest.x+.62,chest.z+.44)
    await walk(room.x,room.z)
  }
  // Move into range before the first cut. The right reaper takes the hit.
  await steer(0,-1);await step(8);await steer()
  await aim(s.foes[0].screen,true)
  await step(8);await step(8)
  assert(s.p.hits>0&&s.p.slash>0,JSON.stringify(s))
  await photo(1)
  for(let level=1;level<=3&&playing();level++){
    const rooms=await inspect('dungeon.rooms.map(r=>({id:r.id,x:r.x,z:r.z,exit:r.exit,doors:r.doors.map(n=>n?.id)}))')
    const path=route(rooms)
    console.log('Route',level,path.map(r=>[r.id,r.x,r.z]))
    for(const [i,room] of path.entries()){
      if(!playing())break
      if(i){
        const prev=path[i-1]
        if(i===1&&level===1){
          await walk((prev.x+room.x)/2,(prev.z+room.z)/2)
          if(survey)await photo('corridor')
        }
        await walk(room.x+(prev.x-room.x)*.242,room.z+(prev.z-room.z)*.242)
      }
      assert.equal(s.room,room.id)
      await fight(room)
      if(playing())await reward(room)
    }
    floors.push({level,cleared:s.cleared,hp:s.p.hp,kills:s.kills,steel:s.p.steel,ward:s.p.ward,frames})
    if(!playing())break
    assert(s.open)
    await walk(path.at(-1).x,path.at(-1).z-2)
    if(survey)await photo('portal')
    await tap('KeyE');await step()
    assert.equal(s.depth,level+1)
  }
  if(s.state==='victory')await photo(4)
  assert(phaseTwo&&s.p.echoes>0&&s.p.dispelled>0&&s.p.bells>=5)
  return {state:s.state,floors,frames,pulses,dashes,drinks,fortified,milestones,phaseTwo,
    perfectDodges:s.p.echoes,dispelled:s.p.dispelled,best:s.p.best,chests:s.p.chests}
}
