export const ratings=['Too tight','Fits well','Too loose']

// Use personal feedback only to rank sizes already inside the measurement limits.
export function personalize(match,feedback){
 if(!match||!ratings.includes(feedback?.rating))return match
 const anchor=match.rows.findIndex(r=>r.size===feedback.size)
 if(anchor<0)return match
 const eligible=match.rows.filter(r=>!r.tight.length&&!r.loose.length)
 const preferred=eligible.filter(r=>{
  const delta=match.rows.indexOf(r)-anchor
  if(feedback.rating==='Too tight')return delta>0
  if(feedback.rating==='Too loose')return delta<0
  return delta===0
 }).sort((a,b)=>a.score-b.score)
 const best=preferred[0]??null
 const available=preferred.find(r=>r.available)??(feedback.rating==='Fits well'?match.available:null)
 if(feedback.rating==='Fits well'&&!best)return {...match,conflict:true}
 return {...match,best,available,personal:true,conflict:!best}
}
