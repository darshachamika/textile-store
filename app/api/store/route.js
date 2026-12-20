import {ratings} from '../../../lib/size-feedback.mjs'
import {parseChart,supportsChart} from '../../../lib/size-chart.mjs'
import {parseProfile} from '../../../lib/size-profile.mjs'
import {cookies} from 'next/headers'
import {database} from '../../../lib/db.mjs'
import {randomBytes,randomUUID,createHash,scrypt,timingSafeEqual} from 'node:crypto'
import {promisify} from 'node:util'
import {catalog} from '../../../lib/merchandise.mjs'
import {quote} from '../../../lib/quote.mjs'
const derive=promisify(scrypt)
const hash=s=>createHash('sha256').update(s).digest('hex')
const ok=data=>Response.json(data)
const fail=(error,status=400)=>Response.json({error},{status})
export async function POST(req){
 if(req.headers.get('content-type')!=='application/json'||!req.headers.get('origin')||new URL(req.headers.get('origin')).host!==req.headers.get('host'))return fail('Invalid request',403)
 if(!process.env.MONGODB_URI)return fail('Connect MongoDB to use this feature.',503)
 try{
 const text=await req.text()
 if(text.length>16000)return fail('Request too large')
 const b=JSON.parse(text)
 const field=(k,max=120)=>typeof b[k]==='string'?b[k].trim().slice(0,max):''
 const action=field('action')
 const db=await database(),users=db.collection('customers'),sessions=db.collection('sessions'),orders=db.collection('orders')
 const jar=await cookies(),key=hash(jar.get('luma_session')?.value||'')
 const session=await sessions.findOne({_id:key,expiresAt:{$gt:new Date()}})
 const user=session?.customer?await users.findOne({_id:session.customer}):null
 async function issue(customer,guest){
   const token=randomBytes(32).toString('hex')
   await sessions.insertOne({_id:hash(token),customer,guest,expiresAt:new Date(Date.now()+604800000)})
   jar.set('luma_session',token,{path:'/',httpOnly:true,sameSite:'lax',secure:req.nextUrl.protocol==='https:',maxAge:604800})
   if(session)await sessions.deleteOne({_id:key})
 }
 if(action==='logout'){await sessions.deleteOne({_id:key});jar.delete('luma_session');return ok({})}
 if(action==='login'||action==='register'){
   const email=field('email').toLowerCase(),password=b.password
   if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)||typeof password!=='string'||password.length<12||password.length>128)return fail('Enter an email and a password of 12–128 characters.')
   const limit=await db.collection('loginLimits').findOneAndUpdate({_id:hash(email+Math.floor(Date.now()/600000))},{$inc:{attempts:1},$set:{expiresAt:new Date(Date.now()+1200000)}},{upsert:true,returnDocument:'after'})
   if(limit.attempts>10)return fail('Please try again in ten minutes.',429)
   const existing=await users.findOne({_id:email})
   const salt=existing?.salt||randomBytes(16).toString('hex')
   const pass=await derive(password,salt,64)
   if(action==='register'){
    if(existing||!field('name'))return fail('Cannot create account. Check your name or sign in.')
    await users.insertOne({_id:email,id:randomUUID(),name:field('name'),salt,pass:pass.toString('hex')})
   }else if(!existing||!timingSafeEqual(pass,Buffer.from(existing.pass,'hex')))return fail('Check email and password.',401)
   await issue(email,session?.guest)
   return ok({signedIn:true})
 }
 if(action==='prepare'){
   if(!session)await issue(null,randomUUID())
   return ok({address:user?.address||''})
 }
 const owner=user?.id||session?.guest
 if(action==='measurements'){
  return Response.json({signedIn:Boolean(user),profile:user?.measurements??null},{headers:{'Cache-Control':'no-store'}})
 }
 if(action==='saveMeasurements'||action==='deleteMeasurements'){
  if(!user)return fail('Please sign in to manage measurements.',401)
  const remove=action==='deleteMeasurements'
  const profile=remove?null:parseProfile(b.profile)
  if(!remove&&!profile)return fail('Check the centimetre values and fit preference.')
  await users.updateOne({_id:user._id},remove?{$unset:{measurements:''}}:{$set:{measurements:profile}})
  return Response.json({signedIn:true,profile},{headers:{'Cache-Control':'no-store'}})
 }
 if(action==='profile'&&user){
   if(!field('name'))return fail('Enter your name.')
   await users.updateOne({_id:user._id},{$set:{name:field('name'),address:field('address',300)}})
   return ok({saved:true})
 }
 if(action==='me')return ok({user:user?{name:user.name,email:user._id,address:user.address||'',id:user.id}:null})
 if(action==='rateFit'){
  if(!owner)return fail('Return to the original order session.',401)
  const sku=field('sku'),size=field('size'),reference=field('reference')
  if(!supportsChart(catalog.find(d=>d.sku===sku))||!['',...ratings].includes(b.rating))return fail('Choose a dress and valid rating.')
  const change=b.rating?{$set:{'lines.$.fitRating':b.rating,'lines.$.ratedAt':new Date()}}:
   {$unset:{'lines.$.fitRating':'','lines.$.ratedAt':''}}
  const saved=await orders.updateOne({owner,demo:true,reference,status:'Delivered',lines:{$elemMatch:{sku,size}}},change)
  if(!saved.matchedCount)return fail('No matching delivered dress in this session.',404)
  return ok({saved:true})
 }
 if(action==='fitHistory'){
  if(!owner)return ok({feedback:null})
  const sku=field('sku')
  const [feedback]=await orders.aggregate([
   {$match:{owner,demo:true,status:'Delivered','lines.sku':sku}},
   {$unwind:'$lines'},
   {$match:{'lines.sku':sku,'lines.fitRating':{$in:ratings}}},
   {$sort:{'lines.ratedAt':-1}},{$limit:1},
   {$project:{_id:0,size:'$lines.size',rating:'$lines.fitRating'}}
  ]).toArray()
  return Response.json({feedback:feedback??null},{headers:{'Cache-Control':'no-store'}})
 }
 if(action==='orders')return ok({orders:owner?await orders.find({owner,demo:true},{projection:{_id:0,owner:0}}).sort({createdAt:-1}).limit(50).toArray():[]})
 if(action==='checkout'){
   const requestId=field('requestId')
   if(!/^[a-f0-9-]{36}$/.test(requestId))return fail('Invalid order reference')
   if(!owner)return fail('Refresh checkout to start your session.')
   const buyer=owner
   const existing=await orders.findOne({_id:hash(buyer+requestId)})
   if(existing)return ok({reference:existing.reference})
   const rows=await db.collection('products').find({sku:{$in:catalog.map(d=>d.sku)}}).toArray()
   const products=catalog.map(d=>({...d,...rows.find(p=>p.sku===d.sku)}))
   const result=quote(products,b.cart,b.zone)
   if(result){
    const stock=await db.collection('inventory').find({sku:{$in:result.lines.map(l=>l.sku)}}).toArray()
    if(result.lines.some(l=>stock.some(s=>s.sku===l.sku&&s.size===l.size&&s.available<l.qty)))return fail('Requested quantity exceeds available stock.')
   }
   if(!result||result.total!==b.total)return fail('Check items and current prices. Refresh your shopping bag.')
   const reference='LU-'+randomBytes(6).toString('hex').toUpperCase()
   await orders.insertOne({_id:hash(buyer+requestId),owner:buyer,requestId,reference,demo:true,status:'Received',createdAt:new Date(),...result})
   return ok({reference})
 }
 const tickets=db.collection('supportTickets'),inventory=db.collection('inventory')
 if(action==='support'||action==='exchange'){
   const reference='TK-'+randomBytes(6).toString('hex')
   let email=field('email'),topic=field('topic'),message=field('message',1000)
   if(action==='exchange'){
     if(!owner)return fail('Sign in or return to your order session.',403)
     const order=await orders.findOne({owner,demo:true,reference:field('reference'),status:'Delivered'})
     const line=order?.lines.find(l=>l.sku===field('sku')&&l.size===field('from'))
     const size=field('size')
     if(!line||line.size===size||!catalog.find(d=>d.sku===line.sku)?.sizes.includes(size))return fail('Choose a different available size.')
     topic='Size exchange'
     email=user?._id||'Guest'
     message=[order.reference,line.sku,line.size,'to',size].join(' ')
   }else if(!message||!/^\S+@\S+\.\S+$/.test(email))return fail('Enter a valid email and message.')
   await tickets.insertOne({_id:action==='exchange'?hash(owner+field('reference')+field('sku')+field('from')):reference,reference,topic,email,message,createdAt:new Date(),closed:false})
   return ok({reference})
 }
 if(!user||!process.env.LUMA_ADMIN_ID||user.id!==process.env.LUMA_ADMIN_ID)return fail('Staff access required.',403)
 if(action==='dashboard'){
  return ok({orders:await orders.find({demo:true},{projection:{_id:0,reference:1,status:1,lines:1}}).sort({createdAt:-1}).limit(100).toArray(),
    tickets:await tickets.find({},{projection:{_id:0}}).sort({createdAt:-1}).limit(100).toArray(),
    inventory:await inventory.find({},{projection:{_id:0,sku:1,size:1,version:1,available:1}}).limit(500).toArray()})
 }
 if(action==='saveSizeChart'){
  const sku=field('sku')
  const original=catalog.find(p=>p.sku===sku)
  if(!supportsChart(original))return fail('Choose an adult dress.')
  const products=db.collection('products')
  const product=await products.findOne({sku},{projection:{sizes:1}})
  const chart=parseChart(b.chart,product?.sizes??original.sizes)
  if(!chart&&b.chart!==null)return fail('Complete all measurements for each available size.')
  await products.updateOne({sku},{
   $set:{sizeChart:chart,updatedAt:new Date(),updatedBy:user.id},
   $setOnInsert:original
  },{upsert:true})
  return ok({chart})
 }
 if(action==='editProduct'){
  const sku=field('sku'),name=field('name'),priceMinor=Math.round(Number(field('price'))*100)
  const original=catalog.find(p=>p.sku===sku)
  if(!original||!name||!Number.isSafeInteger(priceMinor)||priceMinor<1)return fail('Enter a name and a positive price.')
  const {name:oldName,priceMinor:oldPrice,...defaults}=original
  await db.collection('products').updateOne({sku},{$set:{name,priceMinor,updatedBy:user.id,updatedAt:new Date()},$setOnInsert:defaults},{upsert:true})
  return ok({})
 }
 if(action==='stock'){
  const sku=field('sku'),size=field('size'),available=Number(field('available')),version=Number(field('version'))
  if(!catalog.find(d=>d.sku===sku)?.sizes.includes(size)||!Number.isInteger(available)||available<0||available>9999||!Number.isInteger(version)||version<0)return fail('Check stock and size.')
  const updated=await inventory.updateOne({sku,size,version:version||{$exists:false}},{$set:{available,updatedAt:new Date(),updatedBy:user.id},$inc:{version:1},$setOnInsert:{reserved:0}},{upsert:version===0})
  if(!updated.matchedCount&&!updated.upsertedCount)return fail('Stock changed. Reload before editing.',409)
  return ok({})
 }
 if(action==='advance'){
  const status=field('status'),next=new Map([['Received','Packing'],['Packing','Dispatched'],['Dispatched','Delivered']]).get(status)
  if(!next)return fail('Invalid transition')
  const update=await orders.updateOne({demo:true,reference:field('reference'),status},{$set:{status:next}})
  if(!update.matchedCount)return fail('Refresh orders to see the current status.')
  return ok({})
 }
 if(action==='resolve'){
  await tickets.updateOne({reference:field('reference')},{$set:{closed:true}})
  return ok({})
 }
 return fail('Action unavailable',403)
 }catch(e){return fail(e.code===11000?'Already submitted. Check your account.':'Service unavailable. Please retry.',503)}
}
