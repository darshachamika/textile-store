import {category} from '../../../lib/collections.mjs'
import {klein,installed} from '../../../lib/klein.mjs'
import {catalog} from '../../../lib/merchandise.mjs'
import {cleanPhoto,generate,failure} from '../../../lib/fitting.mjs'
export const runtime='nodejs'
export const maxDuration=920
let running=0,localRunning=false
export async function GET(){
 return Response.json({local:await installed()},{headers:{'Cache-Control':'no-store'}})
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
 if(local)localRunning=true
 running++
 try{
  let person
  try{person=await cleanPhoto(Buffer.from(await req.arrayBuffer()))}
  catch{return error('Use a clear JPEG, PNG or WebP image, at least 256 pixels on each side and under 20 megapixels.',400)}
  const image=local?await klein(person,dress,req.signal):await generate(person,dress,AbortSignal.any([req.signal,AbortSignal.timeout(165000)]))
  return new Response(image,{headers:{'Content-Type':'image/jpeg','Cache-Control':'private, no-store'}})
  }catch(e){
  if(local)return error('Local generation failed. Check the installed model files and available memory. No cloud service was used.',503)
  const [status,message]=failure(e,Boolean(process.env.HF_TOKEN?.trim()))
  return error(message,status)
 }
 finally{running--;if(local)localRunning=false}
}
