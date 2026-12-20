import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createOrder,delivery} from './orders.mjs'
import {quote,offerFrom} from './quote.mjs'
import {catalog} from './merchandise.mjs'
const item=catalog[0],cart=[{sku:item.sku,size:'S',qty:2}]
const offer=offerFrom({})
test('LUMA10 discounts merchandise only and can be disabled',()=>{
 const bill=quote(catalog,cart,'Colombo','LUMA10',offer)
 assert.equal(bill.discount,139000)
 assert.equal(bill.total,1286000)
 assert.equal(quote(catalog,cart,'Colombo','WRONG',offer),null)
 assert.equal(quote(catalog,cart,'Colombo','LUMA10',offerFrom({LUMA_OFFERS:'off'})),null)
})
test('rejects malformed contact fields',()=>{
 assert.equal(delivery({address:'x',phone:'0123'}),null)
})
function fixture(){
 const state={orders:[],stock:2}
 const api={
  orders:{findOne:async q=>state.orders.find(o=>o._id===q._id),insertOne:async doc=>state.orders.push(doc)},
  products:{find:()=>({toArray:async()=>catalog})},
  inventory:{updateOne:async q=>{
   if(q.sku!==item.sku||state.stock<q.available.$gte)return {matchedCount:0}
   state.stock-=q.available.$gte
   return {matchedCount:1}
  }}
 }
 const client={startSession:()=>({endSession:async()=>{},withTransaction:async fn=>{
  const old=structuredClone(state)
  try{return await fn()}catch(e){Object.assign(state,old);throw e}
 }})}
 return {client,state,collection:k=>api[k]}
}
const order={cart,zone:'Colombo',requestId:'8dfde5e7-32cc-4c9d-a030-c1cfde748207',name:'Test Buyer',address:'Delivery test street',phone:'0700000000',code:'',total:1425000}
test('valid cash order is idempotent and changed payload fails',async()=>{
 const db=fixture()
 const first=await createOrder(db,'owner',order)
 assert.ok(first.reference)
 assert.deepEqual(await createOrder(db,'owner',order),first)
 assert.ok((await createOrder(db,'owner',{...order,name:'Changed'})).error)
 assert.equal(db.state.stock,0)
 assert.equal(db.state.orders.length,1)
 assert.equal(db.state.orders[0].demo,false)
})
test('unavailable second line rolls back previous stock, stale price fails',async()=>{
 const db=fixture()
 const bag=[...cart,{sku:catalog[1].sku,size:'S',qty:1}]
 const r=await createOrder(db,'owner',{...order,cart:bag,total:quote(catalog,bag,'Colombo').total})
 assert.match(r.error,/stock/)
 assert.ok((await createOrder(db,'owner',{...order,total:1})).error)
 assert.equal(db.state.stock,2)
 assert.equal(db.state.orders.length,0)
})
