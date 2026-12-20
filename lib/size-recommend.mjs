import {areas} from './size-chart.mjs'
import {parseProfile} from './size-profile.mjs'

// Starting allowances in cm, not fit guarantees. Calibrate per garment family.
const targets={Close:[3,3,4],Regular:[6,6,8],Relaxed:[10,10,12]}
const relief={None:0,Light:1,Moderate:2}
export function recommend(profile,chart,unavailable=[]){
 const body=parseProfile(profile)
 if(!body||!chart)return null
 const stretch=relief[chart.stretch]
 const rows=chart.rows.map(row=>{
  const tight=[],loose=[],room={}
  let score=0
  areas.forEach((k,i)=>{
   const target=targets[body.fit][i]-stretch
   const gap=Number((row[k]-body[k]).toFixed(1))
   room[k]=gap
   // Leave at least some room for movement in non-stretch garments.
   if(gap<Math.max(2-stretch,target-4))tight.push(k)
   if(gap>target+7)loose.push(k)
   score+=(gap-target)**2
  })
  return {size:row.size,room,tight,loose,score,available:!unavailable.includes(row.size)}
 })
 const ranked=rows.filter(r=>!r.tight.length&&!r.loose.length).sort((a,b)=>a.score-b.score)
 return {rows,best:ranked[0]??null,available:ranked.find(r=>r.available)??null}
}
