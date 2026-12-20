import PhotoEstimate from './photo-estimate'
import {useEffect,useState,useRef} from 'react'
import {call} from './customer'
import {measurements,fitChoices} from '../lib/size-profile.mjs'

export function BodyFields({profile={},compact=false}){
 return <div className="bodyFields">
  {measurements.map(([key,label,hint,min,max,optional])=>compact&&optional?null:
   <label key={key}>{label} (cm){optional?' · Optional':''}
    <input name={key} type="number" inputMode="decimal" min={min} max={max} step="0.1" required={!optional} defaultValue={profile[key]??''}/>
    <span>{hint}</span>
   </label>)}
  <label>Preferred fit
   <select name="fit" defaultValue={profile.fit||'Regular'}>{fitChoices.map(f=><option key={f}>{f}</option>)}</select>
  </label>
 </div>
}

export default function Measurements(){
 const fields=useRef(null)
 function apply(values){
  for(const [key,value] of Object.entries(values))fields.current.elements.namedItem(key).value=String(value)
  setNotice('Estimates applied. Review the values and save to update your profile.')
  fields.current.scrollIntoView({block:'center'})
 }
 const [state,setState]=useState(null)
 const [busy,setBusy]=useState(false)
 const [notice,setNotice]=useState('')
 useEffect(()=>{call('measurements').then(setState)},[])
 async function update(profile){
  setBusy(true)
  const data=await call(profile?'saveMeasurements':'deleteMeasurements',{profile})
  setBusy(false)
  if(data.error)return setNotice(data.error)
  setState(data)
  setNotice(profile?'Measurements saved.':'Measurements deleted.')
 }
 return <main className="box measurePage">
  <a href="/account">My account</a><h2>My measurements</h2>
  {!state?<p>Loading…</p>:state.error?<p>{state.error}</p>:!state.signedIn?<a className="primary" href="/login">Sign in to save measurements</a>:
  <><PhotoEstimate apply={apply}/>
  <form ref={fields} autoComplete="off" key={JSON.stringify(state.profile)} onChange={()=>setNotice('')} onSubmit={e=>{
   e.preventDefault()
   update(Object.fromEntries(new FormData(e.currentTarget)))
  }}>
   <p>Use a soft tape over light clothing. Keep it level and breathe normally. Enter full measurements in centimetres.</p>
   <BodyFields profile={state.profile||{}}/>
   <p>Your account stores these measurements until you delete them. They are never sent to the photo try-on service.</p>
   <button className="primary" disabled={busy}>Save measurements</button>
   {state.profile&&<button type="button" className="secondary" disabled={busy} onClick={()=>{if(confirm('Delete your saved measurements?'))update(null)}}>Delete measurements</button>}
   <p role="status">{notice}</p>
   <a href="/dresses">Shop dresses</a>
  </form></> }
 </main>
}
