import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
const calls=[]
const ctx=vm.createContext({URL,alias:'uno',u:{xp:17,roles:{admin:true}},fetch:async (url,init)=>{
 calls.push({url,init})
 return {ok:true,status:204}
}})
vm.runInContext(fs.readFileSync('docs/cloud.js','utf8'),ctx)
const run=s=>vm.runInContext(s,ctx)
await assert.rejects(run("cloud.url='http://example.org';remote('/x')"))
assert.equal(calls.length,0)
await run("cloud.url='https://example.org';connection={local:alias,id:'a',token:'test'};syncProgress()")
assert.equal(calls.length,1)
assert.deepEqual(JSON.parse(calls[0].init.body),{id:'a',state:{xp:17}})
assert.equal(calls[0].init.redirect,'error')
assert.equal(calls[0].init.credentials,'omit')
await run("alias='otro';syncProgress()")
assert.equal(calls.length,1)
console.log('OK transporte y separación de perfiles con servidor simulado')
