import {areas} from './size-chart.mjs'
import {cm,parseProfile} from './size-profile.mjs'

const invalid='Show one adult from head to feet against a plain background. Keep arms clear of the torso.'
export function silhouette(points,mask,width,height,side=false){
 if(!points||points.length!==33||mask.length!==width*height)throw Error(invalid)
 const mid=(a,b,key)=>(points[a][key]+points[b][key])/2
 const shoulder=mid(11,12,'y'),hip=mid(23,24,'y')
 const span=(a,b)=>Math.abs(points[a].x-points[b].x)*width
 if([0,11,12,23,24].some(i=>points[i].visibility<.35)||Math.max(points[27].visibility,points[28].visibility)<.5)throw Error(invalid)
 let top=height,bottom=-1
 for(let y=0;y<height;y++){
  let count=0
  for(let x=0;x<width;x++)if(mask[y*width+x]>.55)count++
  if(count>=Math.max(3,width*.012)){top=Math.min(top,y);bottom=y}
 }
 const stature=bottom-top+1
 if(top<2||bottom>=height-2||stature<height*.5||stature<240||
   (hip-shoulder)*height<stature*.18||points[0].y>=shoulder||
   Math.max(points[27].y,points[28].y)*height<top+stature*.78)throw Error(invalid)
 const breadth=span(11,12)/stature
 if(side?breadth>.105:breadth<.12)throw Error(side?'Use a true side view with shoulders aligned.':'Face the camera directly for the front view.')
 const result={shoulder:breadth}
 for(const [i,area] of areas.entries()){
  const fraction=[.31,.68,1.05][i]
  const cy=Math.round((shoulder+(hip-shoulder)*fraction)*height)
  const cx=Math.round((mid(11,12,'x')*(1-fraction)+mid(23,24,'x')*fraction)*width)
  const widths=[]
  for(let y=cy-3;y<=cy+3;y++){
   if(y<0||y>=height||cx<0||cx>=width||mask[y*width+cx]<.55)continue
   let left=cx,right=cx
   while(left>0&&mask[y*width+left-1]>.55)left--
   while(right<width-1&&mask[y*width+right+1]>.55)right++
   if(left>0&&right<width-1)widths.push((right-left+1)/stature)
  }
  if(widths.length<5)throw Error(invalid)
  widths.sort((a,b)=>a-b)
  const ratio=widths[Math.floor(widths.length/2)]
  if(ratio<.065||ratio>.45||widths.at(-1)-widths[0]>.05)throw Error(invalid)
  result[area]=ratio
 }
 return result
}
export function estimate(front,side,height){
 const h=cm(height,50,260)
 if(!h)throw Error('Enter your height in centimetres.')
 const values={height:h,shoulder:Math.round(h*front.shoulder)}
 for(const area of areas){
  const a=h*front[area]/2,b=h*side[area]/2
  if(b>a*1.25||b<a*.32)throw Error('Check that the two photos show the same person from the front and side.')
  // Ramanujan approximation for an elliptical cross-section.
  values[area]=Math.round(Math.PI*(3*(a+b)-Math.sqrt((3*a+b)*(a+3*b))))
 }
 if(!parseProfile({...values,fit:'Regular'}))throw Error(invalid)
 return values
}
