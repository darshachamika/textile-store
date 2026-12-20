import {personalize} from '../lib/size-feedback.mjs'
import FitMap from './fit-map'
import {useEffect,useState} from 'react'
import {call} from './customer'
import {BodyFields} from './measurements'
import {parseProfile} from '../lib/size-profile.mjs'
import {recommend} from '../lib/size-recommend.mjs'

function describe(row){
 const notes=[]
 if(row.tight.length)notes.push('Less room than preferred at '+row.tight.join(', '))
 if(row.loose.length)notes.push('Extra room at '+row.loose.join(', '))
 return notes.join('. ')||'Within your preferred range'
}

export default function FitAdvice({chart,d,onSelect,selected}){
 const [body,setBody]=useState(null)
 const kids=d.dept==='Kids'
 const [manual,setManual]=useState(kids)
 const [editing,edit]=useState(false)
 const [error,setError]=useState('')
 useEffect(()=>{
  if(manual)return
  let active=true
  call('measurements').then(r=>{
   if(active&&!manual)setBody(parseProfile(r.profile))
  })
  return ()=>{active=false}
 },[manual])
 const [feedback,setFeedback]=useState(null)
 const [useRating,toggle]=useState(true)
 useEffect(()=>{
  let active=true
  if(kids)return
  call('fitHistory',{sku:d.sku}).then(r=>{if(active)setFeedback(r.feedback)})
  return ()=>{active=false}
 },[d.sku,kids])
 const base=recommend(body,chart,d.unavailable)
 const match=useRating?personalize(base,feedback):base
 const best=match?.best
 const available=match?.available
 return <section className="fitAdvice">
  <strong>{chart.sample?'Estimated fit · reference chart':'Fit estimate'}</strong>
  {match&&!editing?<div aria-live="polite">
   <h3>{best?'Best match · '+best.size:'No close match'}</h3>
   <p>{manual?'One-time measurements':'Saved measurements'} · {body.fit} fit · {chart.stretch.toLowerCase()} stretch</p>
   {feedback&&<div className="pastFit">
    <p>Your last rating for this dress · {feedback.size} · {feedback.rating}</p>
    {match.conflict&&<p>Your previous fit and current measurements disagree. Check the chart before ordering.</p>}
    {match.personal&&best&&<p>Personalised using your feedback.</p>}
    <button className="textAction" onClick={()=>toggle(!useRating)}>{useRating?'Use measurements only':'Include my rating'}</button>
   </div>}
   {best?<p>Extra room at the bust {best.room.bust} cm, waist {best.room.waist} cm and hips {best.room.hips} cm.</p>:
    <p>No size meets all the current fit criteria. Check the chart before choosing.</p>}
   <FitMap match={match} selected={selected}/>
   {best&&!best.available&&<p>{best.size} is sold out. {available?'The nearest available match is '+available.size+'.':'No other available size meets your preference.'}</p>}
   {available&&<button className="secondary" onClick={()=>onSelect(available.size)}>Select size {available.size}</button>}
   <details><summary>Compare sizes</summary>
    {match.rows.map(row=><p key={row.size}><b>{row.size}{!row.available?' · Sold out':''}</b> — {describe(row)}.</p>)}
   </details>
   <button className="textAction" onClick={()=>edit(true)}>Try other measurements</button>
  </div>:<><p>Compare your bust, waist and hip measurements with this dress.</p>
   {!editing?<button className="secondary" onClick={()=>edit(true)}>Find my size</button>:
    <form autoComplete="off" onSubmit={e=>{
     e.preventDefault()
     const profile=parseProfile(Object.fromEntries(new FormData(e.currentTarget)))
     if(!profile)return setError('Check the three measurements in centimetres.')
     setError('');setManual(true);setBody(profile);edit(false)
    }}>
     <p>One-time check. These entries stay on this page.</p>
     <BodyFields compact profile={body||{}}/>
     <button className="primary">Check my size</button>
     <button type="button" className="textAction" onClick={()=>{edit(false);setError('')}}>Cancel</button>
     <p role="alert">{error}</p>
    </form>}
  </>}
  {!kids&&<a href="/account/measurements">Manage my measurements</a>}
  <p>{chart.sample?'Based on reference measurements. This dress has not been measured. ':''}This estimate cannot guarantee fit or predict dress length.</p>
 </section>
}
