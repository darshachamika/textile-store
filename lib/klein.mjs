import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {mkdtemp,readFile,rm,stat,writeFile} from 'node:fs/promises'
import {join,isAbsolute} from 'node:path'
import {tmpdir} from 'node:os'
import sharp from 'sharp'
import {cleanPhoto,garment} from './fitting.mjs'

const run=promisify(execFile)
const prompt=d=>'Edit the first photograph. Replace the clothing of the adult in image one with the exact '+d.type+' garment shown in image two. Preserve the first person’s identity, face, hairstyle, body proportions, pose, hands, lighting and background. Match the reference garment pattern, colour and cut while preserving unrelated clothing. Realistic fabric folds. Return one photo of only the first person.'
export function modelFiles(env=process.env){
 const root=env.LUMA_KLEIN_DIR
 if(!root||!isAbsolute(root))return null
 return {
  cli:join(root,process.platform==='win32'?'sd-cli.exe':'sd-cli'),
  model:join(root,'flux-2-klein-4b-Q4_K_M.gguf'),
  llm:join(root,'Qwen3-4B-Q4_K_M.gguf'),
  vae:join(root,'flux2-vae.safetensors')
 }
}
export async function installed(files=modelFiles()){
 if(!files)return false
 try{
  return (await Promise.all(Object.values(files).map(async path=>{
   const s=await stat(path)
   return s.isFile()&&s.size>0
  }))).every(Boolean)
 }catch{return false}
}

export async function klein(person,dress,signal,files=modelFiles(),execute=run){
 if(!await installed(files))throw Error('not installed')
 const cwd=await mkdtemp(join(tmpdir(),'luma-fit-'))
 try{
  const image=sharp(person)
  const {width,height}=await image.metadata()
  const scale=640/Math.max(width,height)
  const dim=n=>Math.max(256,Math.round(n*scale/32)*32)
  const w=dim(width),h=dim(height)
  const png=await image.resize(w,h,{fit:'contain',background:'#f5f2ef'}).png().toBuffer()
  await writeFile(join(cwd,'person.png'),png)
  await writeFile(join(cwd,'dress.png'),await sharp(await garment(dress)).png().toBuffer())
  signal.throwIfAborted()
  const args=['--diffusion-model',files.model,'--llm',files.llm,'--vae',files.vae,
   '-r','person.png','-r','dress.png','-p',prompt(dress),'--steps','4','--cfg-scale','1',
   '--sampling-method','euler','-W',String(w),'-H',String(h),'-o','result.png']
  const env={}
  for(const k of ['SystemRoot','WINDIR','PATH','TEMP','TMP','HOME','USERPROFILE','LD_LIBRARY_PATH']){
   if(process.env[k])env[k]=process.env[k]
  }
  await execute(files.cli,args,{cwd,env,windowsHide:true,signal,timeout:900000,maxBuffer:4194304})
  return await cleanPhoto(await readFile(join(cwd,'result.png')))
 }finally{
  await rm(cwd,{recursive:true,force:true,maxRetries:4})
 }
}
