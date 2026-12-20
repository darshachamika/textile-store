import {catalog} from '../../../lib/merchandise.mjs'
import {cleanPhoto,generate,failure} from '../../../lib/fitting.mjs'
export const runtime='nodejs'
export const maxDuration=180
let running=0
const error=(message,status)=>Response.json({error:message},{status})
export async function POST(req){
 if(!req.headers.get('origin')||URL.parse(req.headers.get('origin'))?.host!==req.headers.get('host')||req.headers.get('x-luma-consent')!=='yes')return error('Confirm photo sharing before continuing.',403)
 const size=Number(req.headers.get('content-length'))
 if(!size||size>10*1024*1024)return error('Choose a photo under 10 MB.',413)
 const dress=catalog.find(d=>d.sku===req.nextUrl.searchParams.get('sku')&&d.dept==='Women'&&d.type==='Dresses')
 if(!dress)return error('Choose a supported dress.',400)
 if(running>=2)return error('The fitting room is busy. Try again shortly.',429)
 running++
 try{
  let person
  try{person=await cleanPhoto(Buffer.from(await req.arrayBuffer()))}
  catch{return error('Use a clear JPEG, PNG or WebP image, at least 256 pixels on each side and under 20 megapixels.',400)}
  const image=await generate(person,dress,AbortSignal.any([req.signal,AbortSignal.timeout(165000)]))
  return new Response(image,{headers:{'Content-Type':'image/jpeg','Cache-Control':'private, no-store'}})
  }catch(e){
  const [status,message]=failure(e,Boolean(process.env.HF_TOKEN?.trim()))
  return error(message,status)
 }
 finally{running--}
}
