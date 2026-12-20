import {randomBytes,createHash} from 'node:crypto'
import {quote,offerFrom} from './quote.mjs'

export function delivery(body){
 const clean=(s,max)=>typeof s==='string'&&s.trim().length<=max?s.trim():''
 const name=clean(body.name,120),address=clean(body.address,350),phone=clean(body.phone,10)
 if(name.length<2||address.length<8||!/^07\d{8}$/.test(phone))return null
 return {name,address,phone}
}
const digest=data=>createHash('sha256').update(JSON.stringify(data)).digest('hex')
export async function createOrder(db,owner,b){
 const recipient=delivery(b)
 if(!recipient||!Number.isSafeInteger(b.total)||!Array.isArray(b.cart)||!b.cart.length||b.cart.length>100||
   !b.cart.every(l=>typeof l?.sku==='string'&&typeof l.size==='string')||
   typeof b.requestId!=='string'||!(/^[a-f0-9-]{36}$/.test(b.requestId)))return {error:'Check your contact details and shopping bag.'}
 const requestId=b.requestId
 const fingerprint=digest([b.cart,b.zone,b.total,recipient,b.code])
 const _id=digest([owner,requestId])
 const orders=db.collection('orders')
 const reference='LU-'+randomBytes(8).toString('hex').toUpperCase()
 const session=db.client.startSession()
 try{
  return await session.withTransaction(async()=>{
   const prior=await orders.findOne({_id},{session})
   if(prior)return prior.fingerprint===fingerprint?{reference:prior.reference}:{error:'Your order changed. Refresh checkout.'}
   const products=await db.collection('products').find({sku:{$in:b.cart.map(l=>l.sku)},active:true},{session}).toArray()
   const bill=quote(products,b.cart,b.zone,b.code,offerFrom(process.env))
   if(!bill||bill.total!==b.total)return {error:'Prices or availability changed. Please refresh your bag.'}
   for(const line of bill.lines){
    const result=await db.collection('inventory').updateOne({sku:line.sku,size:line.size,available:{$gte:line.qty}},
     {$inc:{available:-line.qty,version:1},$set:{updatedAt:new Date()}},{session})
    if(!result.matchedCount)throw Error('stock')
   }
   await orders.insertOne({_id,owner,reference,requestId,fingerprint,recipient,...bill,
    payment:'COD',paymentStatus:'Unpaid',status:'Received',demo:false,createdAt:new Date()},{session})
   return {reference}
  },{writeConcern:{w:'majority'}})
 }catch(e){
  if(e.message==='stock')return {error:'That quantity is no longer in stock. Please update your bag.'}
  if(e.code===11000){
   const previous=await orders.findOne({_id})
   if(previous?.fingerprint===fingerprint)return {reference:previous.reference}
  }
  throw e
 }finally{await session.endSession()}
}
