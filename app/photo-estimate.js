import {useRef,useState} from 'react'
import {estimate,silhouette} from '../lib/size-estimate.mjs'

async function measure(detector,file,side){
 if(!file||file.size>10485760)throw Error('Choose two photos up to 10 MB each.')
 const image=await createImageBitmap(file)
 try{
  const canvas=document.createElement('canvas')
  const scale=Math.min(1,1024/Math.max(image.width,image.height))
  canvas.width=Math.round(image.width*scale)
  canvas.height=Math.round(image.height*scale)
  canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height)
  const result=detector.detect(canvas)
  try{
   const mask=result.segmentationMasks?.[0]
   if(result.landmarks.length!==1||!mask)throw Error('Use a clear photo of just one person, with head and feet visible.')
   return silhouette(result.landmarks[0],mask.getAsFloat32Array(),mask.width,mask.height,side)
  }finally{result.close()}
 }finally{image.close()}
}
export default function PhotoEstimate({apply}){
 const [busy,B]=useState(false),[values,V]=useState(null),[error,E]=useState('')
 const form=useRef(null)
 async function run(e){
  e.preventDefault()
  const {front,side,height}=form.current.elements
  B(true);V(null);E('')
  let detector
  try{
   const {FilesetResolver,PoseLandmarker}=await import('@mediapipe/tasks-vision')
   detector=await PoseLandmarker.createFromOptions(await FilesetResolver.forVisionTasks('/mp-runtime'),{
    baseOptions:{modelAssetPath:'/pose-lite.task'},runningMode:'IMAGE',numPoses:2,outputSegmentationMasks:true
   })
   const first=await measure(detector,front.files[0],false)
   const second=await measure(detector,side.files[0],true)
   V(estimate(first,second,height.value))
  }catch(err){
   E(detector&&err.name==='Error'?err.message:'Photo analysis could not run in this browser. Try a smaller image or enter measurements manually.')
  }finally{detector?.close();B(false)}
 }
 function clear(){form.current.reset();V(null);E('')}
 return <details className="photoEstimate">
  <summary>Estimate from two photos · Beta</summary>
  <p>Photos stay in this browser. Wear fitted clothing and stand upright against a plain background. For both views keep your entire head and feet visible. Use a level camera at waist height. Hold arms away from your sides in front view and forward in side view.</p>
  <form ref={form} onSubmit={run} onChange={()=>{V(null);E('')}}>
   <fieldset disabled={busy}>
    <label>Height (cm)<input name="height" type="number" min="50" max="260" step="0.1" required/></label>
    <label>Front view<input name="front" type="file" accept="image/jpeg,image/png,image/webp" required/></label>
    <label>Side view<input name="side" type="file" accept="image/jpeg,image/png,image/webp" required/></label>
    <button className="primary">{busy?'Analysing on this device…':'Estimate measurements'}</button>
    {error&&<p role="alert">{error}</p>}
    {values&&<div role="status"><p>Estimated centimetres · Bust {values.bust}, waist {values.waist}, hips {values.hips}, shoulders {values.shoulder}.</p>
     <p>Clothing, pose and perspective can distort estimates. Check with a tape before saving.</p>
     <button type="button" className="secondary" onClick={()=>{apply(values);clear()}}>Use estimates in the form</button></div>}
    <button type="button" onClick={clear}>Clear photos and estimates</button>
   </fieldset>
  </form>
 </details>
}
