import test from 'node:test'
import assert from 'node:assert/strict'
import {cleanPhoto,garment,generate} from './fitting.mjs'
import {catalog} from './merchandise.mjs'
test('reject invalid uploads and isolate a single dress',async()=>{
 await assert.rejects(cleanPhoto(Buffer.from('invalid')))
 for(const d of catalog.slice(0,8))assert.ok((await cleanPhoto(await garment(d))).length>5000)
})
test('send the dress category and accept only same-provider results',async()=>{
 const image=await garment(catalog[0])
 const fake=async(url,opts)=>{
  if(url.endsWith('/upload'))return Response.json(['a','b'])
  if(url.endsWith('/try_on')){
   assert.equal(JSON.parse(opts.body).data[2],'one-pieces')
   return Response.json({event_id:'abc'})
  }
  if(url.endsWith('/abc'))return new Response('event: complete\ndata: [{"path":"/tmp/out.jpg"}]\n\n')
  return new Response(image)
 }
 assert.ok((await generate(image,catalog[1],undefined,fake)).length>5000)
})
