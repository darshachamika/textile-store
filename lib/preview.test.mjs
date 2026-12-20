import test from 'node:test'
import assert from 'node:assert/strict'
import {allowance,cloud,direct,dayKey} from './preview.mjs'
import {catalog} from './merchandise.mjs'
import {garment} from './fitting.mjs'

test('Sri Lankan midnight starts the next day',()=>{
 assert.equal(dayKey(Date.parse('2026-01-01T18:29:59Z')),'2026-01-01')
 assert.equal(dayKey(Date.parse('2026-01-01T18:30:00Z')),'2026-01-02')
})
test('reservations share an account cap and failures release capacity',async()=>{
 let preview
 const db={collection:name=>({
  findOne:async()=>name==='sessions'?{customer:'a'}:{preview},
  updateOne:async(q,u)=>{
   assert.equal(q._id,'a')
   if(u.$set){if(!preview)preview=u.$set.preview;return}
   const cond=q['preview.used']
   if(q['preview.day']!==preview.day||preview.used>=cond.$lt||preview.used<=cond.$gt)return {modifiedCount:0}
   preview.used+=u.$inc['preview.used']
   return {modifiedCount:1}
  }
 })}
 assert.equal(await allowance(db,''),null)
 const a=await allowance(db,'session','3')
 const results=await Promise.all(Array.from({length:8},()=>a.reserve()))
 assert.equal(results.filter(Boolean).length,3)
 await a.refund()
 assert.equal((await allowance(db,'another','3')).remaining,1)
 assert.equal(await a.reserve(),true)
})
test('only quota triggers an enabled backup',async()=>{
 let calls=0
 const fail=m=>async()=>{throw Error(m)}
 const backup=async()=>++calls
 await assert.rejects(cloud(fail('quota'),null),/quota/)
 await assert.rejects(cloud(fail('busy'),backup),/busy/)
 assert.equal((await cloud(async()=>1,backup)).provider,'Hugging Face')
 assert.equal(calls,0)
 assert.equal((await cloud(fail('quota'),backup)).image,1)
 await assert.rejects(cloud(fail('quota'),fail('secret')),/backup/)
})
test('direct API sends inline images and polls for a cleaned image',async()=>{
 const d=catalog[0],img=await garment(d)
 const send=async(url,opt)=>{
  assert.equal(opt.headers.Authorization,'Bearer test')
  if(url==='https://api.fashn.ai/v1/run'){
   assert.equal(JSON.parse(opt.body).inputs.return_base64,true)
   return Response.json({id:'job'})
  }
  assert.equal(url,'https://api.fashn.ai/v1/status/job')
  return Response.json({status:'completed',output:['data:image/jpeg;base64,'+img.toString('base64')]})
 }
 assert.ok((await direct(img,d,undefined,'test',send,async()=>{})).length>1000)
})
