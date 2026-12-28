import {allowance} from '../../../lib/preview.mjs'
import {database} from '../../../lib/db.mjs'
import {category} from '../../../lib/collections.mjs'
import {catalog} from '../../../lib/merchandise.mjs'
import {cleanPhoto,generate,failure} from '../../../lib/fitting.mjs'
export const runtime='nodejs'
export const maxDuration=300
let running=0
async function account(req){
 const token=req.cookies.get('luma_session')?.value
 return token?allowance(await database(),token):null
}
export async function GET(req){
 let usage
 try{usage=await account(req)}catch{return error('Cannot check your daily allowance.',503)}
 return Response.json({usage:usage&&{remaining:usage.remaining,limit:usage.limit}},{headers:{'Cache-Control':'no-store'}})
}
const error=(message,status)=>Response.json({error:message},{status})
export async function POST(req){
 if(!req.headers.get('origin')||URL.parse(req.headers.get('origin'))?.host!==req.headers.get('host')||req.headers.get('x-luma-consent')!=='yes')return error('Confirm photo sharing before continuing.',403)
 const engine=req.nextUrl.searchParams.get('engine')
 if(engine!==null&&engine!=='fashn')return error('Refresh the fitting room and try again.',400)
 const size=Number(req.headers.get('content-length'))
 if(!size||size>10*1024*1024)return error('Choose a photo under 10 MB.',413)
 const dress=catalog.find(d=>d.sku===req.nextUrl.searchParams.get('sku')&&category(d))
 if(!dress)return error('Choose a supported garment.',400)
 if(running>=2)return error('The fitting room is busy. Try again shortly.',429)
 let usage
 try{usage=await account(req)}catch{return error('Cannot check your daily allowance.',503)}
 if(!usage)return error('Sign in to generate a preview.',401)
 if(running>=2)return error('The fitting room is busy.',429)
 running++
 try{
  let person
  try{person=await cleanPhoto(Buffer.from(await req.arrayBuffer()))}
  catch{return error('Use a clear JPEG, PNG or WebP image, at least 256 pixels on each side and under 20 megapixels.',400)}
  let reserved
  try{reserved=await usage.reserve()}catch{return error('Cannot check your daily allowance.',503)}
  if(!reserved)return error('Daily preview limit reached. Try again at midnight Sri Lanka time.',429)
  try{
   const signal=AbortSignal.any([req.signal,AbortSignal.timeout(165000)])
   const image=await generate(person,dress,signal)
   return new Response(image,{headers:{'Content-Type':'image/jpeg','Cache-Control':'private, no-store'}})
  }catch(e){
   await usage.refund().catch(()=>console.error('Preview refund failed'))
   const [status]=failure(e,Boolean(process.env.HF_TOKEN?.trim()))
   if(status===429)return error('The fitting room is busy. Please try again later.',429)
   if(status===504)return error('Your preview took too long. Please try again.',504)
   return error('We couldn’t create your preview. Please try again in a few minutes.',503)
  }
 }finally{running--}
}
