// The game's logical world has no DOM dependencies during a simulation step.
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import assert from 'node:assert/strict'
const read=name=>readFileSync(new URL('../game/src/'+name+'.js',import.meta.url),'utf8')
const renderer=read('renderer')
const source=renderer.slice(renderer.indexOf('const {sin'),renderer.indexOf('let W='))
const browser={URLSearchParams,location:{search:''},assert,sound(){}}
const check=runInNewContext([source,read('belfry'),read('descent'),`(function testPlans(){
  let routes=0
  for(let level=1;level<=3;level++)for(let i=0;i<150;i++){
    depth=level;dungeon=excavate(17+i*40313,level)
    const {rooms,halls,exit}=dungeon
    const seen=new Set([rooms[0]])
    for(const room of seen)for(const n of room.doors)if(n)seen.add(n)
    assert.equal(seen.size,6+level)
    assert.equal(rooms[0].doors[0],rooms[1])
    if(level===1)assert.equal(rooms[0].doors.filter(Boolean).length,3)
    assert(seen.has(exit)&&exit!==rooms[0])
    for(const start of rooms){
      let r=start
      for(let n=0;n<rooms.length&&r!==exit;n++){
        assert(r.doors.includes(r.towardsExit))
        r=r.towardsExit
      }
      assert.equal(r,exit)
    }
    assert(traversable(exit.x,exit.z-2,.426))
    for(const {a,b} of halls){
      for(let n=0;n<=100;n++){
        assert(traversable(mix(a.x,b.x,n/100),mix(a.z,b.z,n/100),.426))
      }
      routes++
    }
  }
  return {plans:450,routes}
})`].join('\n'),browser)
console.log('Reachable',check())
if(process.argv.includes('routes')){
  const paths=runInNewContext(`(seed=>[1,2,3].map(level=>{
    const {rooms,exit}=excavate(seed+773*level,level)
    const queue=[[rooms[0]]],seen=new Set()
    for(const path of queue){
      const room=path.at(-1)
      if(room===exit)return path.slice(1).map((r,i)=>'NESW'[path[i].doors.indexOf(r)]).join('')
      if(seen.has(room))continue
      seen.add(room)
      for(const r of room.doors)if(r&&!seen.has(r))queue.push([...path,r])
    }
  }))`,browser)
  for(let seed=6179;seed<=6240;seed++){
    const route=paths(seed)
    if(seed===6179||route[1].length>=2&&route[2].endsWith('N'))console.log(seed,...route)
  }
}
