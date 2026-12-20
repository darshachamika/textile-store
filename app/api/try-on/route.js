import {allowance,cloud,direct} from '../../../lib/preview.mjs'
import {database} from '../../../lib/db.mjs'
import {category} from '../../../lib/collections.mjs'
import {klein,installed} from '../../../lib/klein.mjs'
import {catalog} from '../../../lib/merchandise.mjs'
import {cleanPhoto,generate,failure} from '../../../lib/fitting.mjs'
export const runtime='nodejs'
export const maxDuration=300
let running=0,localRunning=false
const backupKey=()=>process.env.FASHN_API_KEY?.trim()
async function account(req){
 const token=req.cookies.get('luma_session')?.value
 return token?allowance(await database(),token):null
}
export async function GET(req){
 let usage
 try{usage=await account(req)}catch{return error('Cannot check your daily allowance.',503)}
 return Response.json({local:await installed(),backup:Boolean(backupKey()),usage:usage&&{remaining:usage.remaining,limit:usage.limit}},{headers:{'Cache-Control':'no-store'}})
}
const error=(message,status)=>Response.json({error:message},{status})
export async function POST(req){
 if(!req.headers.get('origin')||URL.parse(req.headers.get('origin'))?.host!==req.headers.get('host')||req.headers.get('x-luma-consent')!=='yes')return error('Confirm photo sharing before continuing.',403)
 const engine=req.nextUrl.searchParams.get('engine')||'fashn'
 if(!['klein','fashn'].includes(engine))return error('Select a supported model.',400)
 const local=engine==='klein'
 if(local&&!await installed())return error('FLUX.2 Klein is not installed on this server. No photo was sent to Hugging Face.',503)
 if(local&&localRunning)return error('The local model is processing another request.',429)
 const size=Number(req.headers.get('content-length'))
 if(!size||size>10*1024*1024)return error('Choose a photo under 10 MB.',413)
 const dress=catalog.find(d=>d.sku===req.nextUrl.searchParams.get('sku')&&category(d))
 if(!dress)return error('Choose a supported garment.',400)
 if(running>=2)return error('The fitting room is busy. Try again shortly.',429)
 let usage
 try{usage=await account(req)}catch{return error('Cannot check your daily allowance.',503)}
 if(!usage)return error('Sign in to generate a preview.',401)
 if(running>=2||(local&&localRunning))return error('The fitting room is busy.',429)
 if(local)localRunning=true
 running++
 try{
  let person
  try{person=await cleanPhoto(Buffer.from(await req.arrayBuffer()))}
  catch{return error('Use a clear JPEG, PNG or WebP image, at least 256 pixels on each side and under 20 megapixels.',400)}
  let reserved
  try{reserved=await usage.reserve()}catch{return error('Cannot check your daily allowance.',503)}
  if(!reserved)return error('Daily preview limit reached. Try again at midnight Sri Lanka time.',429)
  let image,provider
  try{
   // Share the request budget across both providers, leaving time for refunds.
   const deadline=AbortSignal.timeout(270000)
   const signal=()=>AbortSignal.any([req.signal,deadline,AbortSignal.timeout(165000)])
   const key=backupKey()
   const backup=key&&req.headers.get('x-luma-backup')==='yes'?()=>direct(person,dress,signal(),key):null
   const result=local?{image:await klein(person,dress,req.signal),provider:'Local'}:
    await cloud(()=>generate(person,dress,signal()),backup)
   image=result.image
   provider=result.provider
  }catch(e){
   await usage.refund().catch(()=>console.error('Preview refund failed'))
   if(e.message==='backup')return error('Hugging Face is out of quota and FASHN Direct could not finish. Try again later.',503)
   throw e
  }
  return new Response(image,{headers:{'X-Luma-Provider':provider,'Content-Type':'image/jpeg','Cache-Control':'private, no-store'}})
  }catch(e){
  if(local)return error('Local generation failed. Check the installed model files and available memory. No cloud service was used.',503)
  const [status,message]=failure(e,Boolean(process.env.HF_TOKEN?.trim()))
  return error(message,status)
 }
 finally{running--;if(local)localRunning=false}
}
