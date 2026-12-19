import app from './backend/dist/server/index.js'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const db=new DatabaseSync(':memory:')
db.exec(readFileSync('backend/drizzle/0000_counts.sql','utf8'))
const DB={prepare:q=>({bind:(...args)=>()=>db.prepare(q).run(...args)}),batch:items=>items.map(item=>item())}
const origin='https://localhost'
assert.equal(await (await app.fetch(new Request(origin))).text(),readFileSync('index.html','utf8'))
async function count(n){
 const body=JSON.stringify([['home','enter',n]])
 return (await app.fetch(new Request(origin+'/counts',{method:'POST',body,headers:{origin,'content-type':'application/json','content-length':String(body.length)}}),{DB})).status
}
assert.equal(await count(1),204)
assert.equal(await count(2),204)
assert.equal(await count(-1),400)
assert.equal(db.prepare('SELECT total FROM daily').get().total,3)
db.close()
console.log('Homepage, migration, count and rejection passed')
