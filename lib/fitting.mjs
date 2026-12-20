import {category} from './collections.mjs'
import sharp from 'sharp'
import {join} from 'node:path'
const origin='https://fashn-ai-fashn-vton-1-5.hf.space'
const api=origin+'/gradio_api'
export async function cleanPhoto(bytes){
 const image=sharp(bytes,{limitInputPixels:20000000})
 const info=await image.metadata()
 if(!['jpeg','png','webp'].includes(info.format)||info.pages>1||Math.min(info.width,info.height)<256)throw Error('photo')
 return image.rotate().resize({width:1200,height:1600,fit:'inside',withoutEnlargement:true}).jpeg({quality:91}).toBuffer()
}
export async function garment(d){
 const sheet=sharp(join(process.cwd(),'public',d.sheet+'.png'))
 const {width,height}=await sheet.metadata()
 const n=d.sheet==='looks'?2:3,w=Math.floor(width/n),h=Math.floor(height/n)
 return sheet.extract({left:w*(d.tile%n)+1,top:h*Math.floor(d.tile/n)+1,width:w-2,height:h-2}).jpeg({quality:95}).toBuffer()
}
function providerError(detail,status){
 if(status===401||status===403)return Error('auth')
 if(/quota|runs limit/i.test(detail))return Error('quota')
 if(status===429)return Error('busy')
 return Error('provider')
}

async function readResult(response,id){
 let buffer=''
 for await(const chunk of response.body.pipeThrough(new TextDecoderStream())){
  buffer+=chunk
  const lines=buffer.split('\n')
  buffer=lines.pop()
  for(const line of lines){
   if(!line.startsWith('data:'))continue
   const text=line.slice(5).trim()
   if(!text.startsWith('{'))continue
   const msg=JSON.parse(text)
   if(msg.event_id!==id)continue
   if(msg.msg==='process_completed'||msg.msg==='unexpected_error'){
    if(!msg.success)throw providerError([msg.title,msg.output?.error,msg.message].join(' '))
    const result=msg.output?.data?.[0]
    if(!result?.path&&!result?.url)throw Error('result')
    return result
   }
  }
 }
 throw Error('interrupted')
}

export async function generate(person,d,signal,send=fetch,token=process.env.HF_TOKEN?.trim()){
 async function request(url,opts={}){
  const headers=new Headers(opts.headers)
  if(token)headers.set('Authorization','Bearer '+token)
  const res=await send(url,{...opts,headers,redirect:'error',cache:'no-store',signal})
  if(!res.ok)throw providerError(await res.text(),res.status)
  return res
 }
 const config=await (await request(origin+'/config')).json()
 const fn=config.dependencies?.find(dep=>dep.api_name==='try_on')
 if(!Number.isInteger(fn?.id))throw Error('config')
 const files=new FormData()
 files.append('files',new Blob([person],{type:'image/jpeg'}),'person.jpg')
 files.append('files',new Blob([await garment(d)],{type:'image/jpeg'}),'dress.jpg')
 const paths=await (await request(api+'/upload',{body:files,method:'POST'})).json()
 if(paths.length!==2)throw Error('upload')
 const data=paths.map(path=>({path,meta:{_type:'gradio.FileData'}}))
 const session_hash=crypto.randomUUID()
 const job={session_hash,fn_index:fn.id,data:[...data,category(d),d.dept==='Kids'?'flat-lay':'model',30,1.5,42,true]}
 const joined=await request(api+'/queue/join',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(job)})
 const {event_id}=await joined.json()
 if(!event_id)throw Error('queue')
 const result=await readResult(await request(api+'/queue/data?session_hash='+session_hash),event_id)
 const url=new URL(result.url||api+'/file='+result.path,origin)
 if(url.origin!==origin||!url.pathname.startsWith('/gradio_api/file='))throw Error('unexpected result')
 const output=await request(url.href)
 return cleanPhoto(Buffer.from(await output.arrayBuffer()))
}

export function failure(e,authenticated){
 if(e.message==='quota')return [429,authenticated?
  'The store’s Hugging Face GPU quota is exhausted. Please wait for it to reset.':
  'The free Hugging Face GPU quota is exhausted. Wait for a reset or ask the store owner to configure HF_TOKEN.']
 if(e.message==='busy')return [429,'Hugging Face is limiting requests. Try again later.']
 if(e.message==='auth')return [503,'Hugging Face rejected the connection. The store owner should check the server token and permissions.']
 if(e.name==='TimeoutError'||e.cause?.code==='UND_ERR_CONNECT_TIMEOUT')return [504,'The connection to Hugging Face timed out. Please retry.']
 return [503,'Hugging Face could not complete the preview. Please try again later.']
}
