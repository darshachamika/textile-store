import {mkdir,copyFile,readdir} from 'node:fs/promises'
const root='node_modules/@mediapipe/tasks-vision/wasm'
await mkdir('public/mp-runtime',{recursive:true})
for(const name of await readdir(root)){
 if(name.startsWith('vision_'))await copyFile(root+'/'+name,'public/mp-runtime/'+name)
}
