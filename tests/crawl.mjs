// Drives the fixed-step game with DOM inputs. Reads world state for navigation.
export function crawl(){
  const floors=[]
  let steps=0,pulses=0,dashes=0,drinks=0
  const p=player
  function press(code,down){
    if(!!keys[code]!==down)dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}))
  }
  function tap(code){press(code,true);press(code,false)}
  function steer(dx,dz){
    const limit=Math.max(.081,.38*hypot(dx,dz))
    press('KeyA',dx< -limit);press('KeyD',dx>limit)
    press('KeyW',dz< -limit);press('KeyS',dz>limit)
  }
  function button(x,z,down){
    follow(p.x,p.z,0,.513+.28*cameraLift,10.22+2.32*cameraLift,.194-.159*cameraLift)
    const aim=project(x,1.04,z)
    dispatchEvent(new PointerEvent(mouse.down===down?'pointermove':down?'pointerdown':'pointerup',
      {clientX:innerWidth*aim.x/W,clientY:innerHeight*aim.y/H,button:0}))
  }
  function step(){
    for(let i=0;i<5&&state==='play';i++)tick(1/90)
    steps++
    if(p.hp<p.max-40&&p.flasks&&state==='play'){tap('KeyF');drinks++}
    if(money>=60&&state==='play')tap('KeyB')
  }
  function walk(x,z){
    let timeout=280
    while(state==='play'&&hypot(p.x-x,p.z-z)>.29&&--timeout){
      steer(x-p.x,z-p.z);step()
    }
    steer(0,0)
    if(!timeout)throw Error('Blocked at '+[depth,p.x,p.z]+' towards '+[x,z])
  }
  function clear(room){
    let timeout=730
    while(state==='play'&&!room.cleared&&--timeout){
      const foes=room.enemies.filter(e=>e.hp>0).sort((a,b)=>distance(p,a)-distance(p,b))
      const e=foes[0],d=distance(p,e)
      button(e.x,e.z,true)
      if(d>1.84)steer(e.x-p.x,e.z-p.z)
      else steer(0,0)
      if(d<4.34&&p.spell<=0&&p.mana>=30){tap('KeyQ');pulses++}
      if(foes.some(a=>a.wind>0&&a.wind<.14&&distance(a,p)<3)&&p.evade<=0){
        tap('Space');dashes++
      }
      step()
    }
    if(!timeout)throw Error('Fight stuck '+[depth,room.id,p.x,p.z])
    steer(0,0)
    if(state!=='play')return
    button(room.x,room.z,false)
    walk(room.x,room.z+1)
    walk(room.x-3.6,room.z+2.51)
    walk(room.x,room.z)
  }
  function route(){
    const q=[[dungeon.rooms[0]]],seen=new Set()
    while(q.length){
      let path=q.shift(),r=path.at(-1)
      if(r.exit)return path
      seen.add(r)
      for(const next of r.doors)if(next&&!seen.has(next))q.push([...path,next])
    }
  }
  tap('KeyM')
  for(let floor=1;floor<=3&&state==='play';floor++){
    let path=route()
    while(path.length<need()&&depth!==3){
      const branch=dungeon.rooms[0].doors.find(r=>r&&!path.includes(r))
      if(!branch)break
      path.splice(1,0,branch,dungeon.rooms[0])
    }
    for(const room of path){
      if(state!=='play')break
      if(here!==room){
        const prev=here
        walk(room.x+(prev.x-room.x)*.242,room.z+(prev.z-room.z)*.242)
      }
      if(!room.cleared)clear(room)
      else walk(room.x,room.z)
    }
    floors.push({depth,cleared,hp:p.hp,max:p.max,kills,steel:p.steel,ward:p.ward,steps})
    if(state!=='play')break
    walk(dungeon.exit.x,dungeon.exit.z-2)
    tap('KeyE')
    if(depth!==floor+1)throw Error('Portal failed '+[depth,cleared])
  }
  return {state,floors,pulses,drinks,dashes,perfectDodges:p.echoes}
}
