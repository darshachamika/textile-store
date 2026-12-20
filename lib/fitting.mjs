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
export async function generate(person,d,signal,send=fetch){
 async function request(url,opts={}){
  const res=await send(url,{...opts,redirect:'error',cache:'no-store',signal})
  if(!res.ok)throw Error('provider '+res.status)
  return res
 }
 const files=new FormData()
 files.append('files',new Blob([person],{type:'image/jpeg'}),'person.jpg')
 files.append('files',new Blob([await garment(d)],{type:'image/jpeg'}),'dress.jpg')
 const paths=await (await request(api+'/upload',{body:files,method:'POST'})).json()
 if(paths.length!==2)throw Error('upload')
 const data=paths.map(path=>({path,meta:{_type:'gradio.FileData'}}))
 const call=api+'/call/try_on'
 const {event_id}=await (await request(call,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({data:[...data,'one-pieces','model',30,1.5,42,true]})})).json()
 if(!event_id)throw Error('queue')
 const events=await (await request(call+'/'+encodeURIComponent(event_id))).text()
 const complete=events.match(/event: complete\r?\ndata: (.+)/)
 if(!complete)throw Error('generation')
 const [result]=JSON.parse(complete[1])
 const url=new URL(result.url||api+'/file='+result.path,origin)
 if(url.origin!==origin||!url.pathname.startsWith('/gradio_api/file='))throw Error('unexpected result')
 const output=await request(url.href)
 return cleanPhoto(Buffer.from(await output.arrayBuffer()))
}
