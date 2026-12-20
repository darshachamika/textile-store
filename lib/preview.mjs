import {createHash} from 'node:crypto'
import {setTimeout as delay} from 'node:timers/promises'
import {category} from './collections.mjs'
import {cleanPhoto,garment} from './fitting.mjs'

export function dayKey(now=Date.now()){
 return new Date(now+330*60000).toISOString().slice(0,10)
}
export async function allowance(db,token,configured=process.env.LUMA_DAILY_PREVIEWS){
 if(!token)return null
 const session=await db.collection('sessions').findOne({_id:createHash('sha256').update(token).digest('hex'),expiresAt:{$gt:new Date()}})
 if(!session?.customer)return null
 const limit=/^[1-9]\d{0,2}$/.test(configured)?Number(configured):3
 const users=db.collection('customers'),_id=session.customer,day=dayKey()
 const user=await users.findOne({_id},{projection:{preview:1}})
 if(!user)return null
 const used=user.preview?.day===day?user.preview.used:0
 return {
  limit,remaining:Math.max(0,limit-used),
  async reserve(){
   await users.updateOne({_id,$or:[{'preview.day':{$exists:false}},{'preview.day':{$lt:day}}]},{$set:{preview:{day,used:0}}})
   const result=await users.updateOne({_id,'preview.day':day,'preview.used':{$lt:limit}},{$inc:{'preview.used':1}})
   return result.modifiedCount===1
  },
  refund:()=>users.updateOne({_id,'preview.day':day,'preview.used':{$gt:0}},{$inc:{'preview.used':-1}})
 }
}
export async function cloud(primary,backup){
 try{return {image:await primary(),provider:'Hugging Face'}}
 catch(e){
  if(e.message!=='quota'||!backup)throw e
  try{return {image:await backup(),provider:'FASHN Direct'}}
  catch{throw Error('backup')}
 }
}
export async function direct(person,d,signal,key,send=fetch,pause=delay){
 const data=b=>'data:image/jpeg;base64,'+b.toString('base64')
 async function request(path,options={}){
  const response=await send('https://api.fashn.ai/v1/'+path,{...options,signal,redirect:'error',cache:'no-store',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'}})
  if(!response.ok)throw Error('direct')
  return response.json()
 }
 const inputs={model_image:data(person),garment_image:data(await garment(d)),category:category(d),return_base64:true,output_format:'jpeg'}
 const {id}=await request('run',{method:'POST',body:JSON.stringify({model_name:'tryon-v1.6',inputs})})
 if(!id)throw Error('direct')
 for(let i=0;i<75;i++){
  await pause(2000,undefined,{signal})
  const job=await request('status/'+encodeURIComponent(id))
  if(job.status==='completed'){
   const value=job.output?.[0]
   if(typeof value!=='string'||value.length>16000000)throw Error('direct')
   return cleanPhoto(Buffer.from(value.replace(/^data:image\/[^,]+;base64,/,''),'base64'))
  }
  if(job.error||['failed','canceled','cancelled'].includes(job.status))break
 }
 throw Error('direct')
}
