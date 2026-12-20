import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,writeFile,stat,rm,copyFile} from 'node:fs/promises'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {catalog} from './merchandise.mjs'
import {garment} from './fitting.mjs'
import {installed,modelFiles,klein} from './klein.mjs'
test('missing local installation stays disabled',async()=>{
 assert.equal(await installed(modelFiles({})),false)
 assert.equal(modelFiles({LUMA_KLEIN_DIR:'relative'}),null)
})
test('two references, no token forwarding and cleanup on success and failure',async t=>{
 const root=await mkdtemp(join(tmpdir(),'luma-test-'))
 t.after(()=>rm(root,{recursive:true,force:true}))
 const files=modelFiles({LUMA_KLEIN_DIR:root})
 for(const f of Object.values(files))await writeFile(f,'fixture')
 const image=await garment(catalog[0])
 let dir
 const fake=async(exe,args,{cwd,env})=>{
  dir=cwd
  assert.equal(exe,files.cli)
  assert.deepEqual(args.flatMap((v,i)=>v==='-r'?[args[i+1]]:[]),['person.png','dress.png'])
  assert.equal(env.HF_TOKEN,undefined)
  assert.equal(env.MONGODB_URI,undefined)
  assert.ok((await stat(join(cwd,'dress.png'))).size>0)
  await copyFile(join(cwd,'person.png'),join(cwd,'result.png'))
 }
 const signal=new AbortController().signal
 assert.ok((await klein(image,catalog[1],signal,files,fake)).length>1000)
 await assert.rejects(stat(dir),{code:'ENOENT'})
 await assert.rejects(klein(image,catalog[1],signal,files,async(_,__,opts)=>{dir=opts.cwd;throw Error('fail')}),/fail/)
 await assert.rejects(stat(dir),{code:'ENOENT'})
})
