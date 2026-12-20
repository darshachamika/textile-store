export const fitChoices=['Close','Regular','Relaxed']
export const measurements=[
 ['bust','Bust / chest','Around the fullest part of your chest.',30,300],
 ['waist','Waist','Around your natural waist, without pulling tight.',25,300],
 ['hips','Hips','Around the widest part of your hips.',30,320],
 ['height','Height','Stand barefoot against a wall.',50,260,true],
 ['shoulder','Shoulder width','Across your back from shoulder tip to tip.',10,100,true]
]
export function cm(value,min,max){
 if(typeof value!=='number'&&typeof value!=='string')return null
 if(!/^\d+(\.\d)?$/.test(String(value)))return null
 const n=Number(value)
 return n>=min&&n<=max?n:null
}
export function parseProfile(input){
 if(!fitChoices.includes(input?.fit))return null
 const profile={fit:input.fit}
 for(const [key,,,min,max,optional] of measurements){
  const value=input[key]
  if(optional&&(value==null||value===''))continue
  const n=cm(value,min,max)
  if(n===null)return null
  profile[key]=n
 }
 return profile
}
