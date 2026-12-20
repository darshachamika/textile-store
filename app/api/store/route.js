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
 if(action==='profile'&&user){
   if(!field('name'))return fail('Enter your name.')
   await users.updateOne({_id:user._id},{$set:{name:field('name'),address:field('address',300)}})
   return ok({saved:true})
 }
 if(action==='me')return ok({user:user?{name:user.name,email:user._id,address:user.address||'',id:user.id}:null})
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
   if(!result||result.total!==b.total)return fail('Check items and current prices. Refresh your shopping bag.')
   const reference='LU-'+randomBytes(6).toString('hex').toUpperCase()
   await orders.insertOne({_id:hash(buyer+requestId),owner:buyer,requestId,reference,demo:true,status:'Received',createdAt:new Date(),...result})
   return ok({reference})
 }
 return fail('Action unavailable',403)
 }catch(e){return fail(e.code===11000?'Already submitted. Check your account.':'Service unavailable. Please retry.',503)}
}
