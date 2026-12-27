// Exercise the entry assembly code in memory. No filesystem writes and no submission.
import { readFileSync, readdirSync } from 'node:fs'
import { resolve, relative, sep } from 'node:path'
import { createHash } from 'node:crypto'
import { runInNewContext } from 'node:vm'
import assert from 'node:assert/strict'

const root=resolve(import.meta.dirname,'..')
const source=readFileSync(resolve(root,'main.ts'),'utf8')
const assembly=source.slice(source.indexOf('const destination ='),source.indexOf('const entry = buildDossier'))
const destination=resolve(root,'dry-run'),outputs=new Map()
const expected=[
  ['01-ashen-cloister.jpg','be0c278a599be97055f52ab9ff8859a907aaf7cce4c2bd48672f076da6c77e3c'],
  ['02-sapphire-reliquary.jpg','0be7c38af9e24a934e0df136b82d62dba8236ca74747c1301fcedb4b5c91ddbe'],
  ['03-last-cantor.jpg','4a169c3486a9c35dcc78b3edca46554775dc0b26d754410530ab4e3e615436f6'],
  ['04-throne-of-cinders.jpg','f9620c8df9238c74ba1ece16a174eb010f01e73c5dfc2951a682da995b1596d3']
]
function record(path,bytes){
  const key=relative(destination,path).split(sep).join('/')
  assert(!outputs.has(key))
  outputs.set(key,bytes)
}
runInNewContext(assembly.replaceAll('import.meta.dirname','root'),{
  root,resolve,process:{env:{MAKEFUN_OUTPUT_DIR:destination}},
  mkdirSync(path,options){
    assert.equal(path,destination)
    assert(options.recursive)
  },
  cpSync(from,to,options){
    const folder=relative(root,from)
    assert(['game','screenshots'].includes(folder))
    assert.equal(to,resolve(destination,folder))
    assert(options.recursive)
    for(const file of readdirSync(from,{recursive:true,withFileTypes:true})){
      if(!file.isFile())continue
      const path=resolve(file.parentPath,file.name)
      record(resolve(to,relative(from,path)),readFileSync(path))
    }
  }
})
assert(outputs.has('game/index.html'))
assert.equal([...outputs.keys()].filter(path=>path.startsWith('game/')).length,7)
assert.equal(outputs.size,7+expected.length)
for(const [name,hash] of expected){
  const image=outputs.get('screenshots/'+name)
  assert(image,'Missing screenshot '+name)
  assert(image.length<=262144)
  assert.equal(createHash('sha256').update(image).digest('hex'),hash)
  console.log(name,image.length,'bytes, capture hash matches')
}
console.log('In-memory assembly verified 7 game files and 4 V3 captures.')
