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
    assert(seen.has(exit)&&exit!==rooms[0])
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
