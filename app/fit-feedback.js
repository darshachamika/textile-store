import {useState} from 'react'
import {call} from './customer'
import {ratings} from '../lib/size-feedback.mjs'

export default function Feedback({line,order}){
 const [rating,setRating]=useState(line.fitRating||'')
 const [busy,setBusy]=useState(false)
 const [message,setMessage]=useState('')
 async function save(next){
  setBusy(true)
  const response=await call('rateFit',{reference:order.reference,sku:line.sku,size:line.size,rating:next})
  setBusy(false)
  if(response.error)return setMessage(response.error)
  setRating(next)
  setMessage(next?'Saved for this dress.':'Feedback removed.')
 }
 return <fieldset className="rating" disabled={busy}>
  <legend>How did {line.name} fit in {line.size}?</legend>
  <p>Only your suggestions for this style will change.</p>
  <div>{ratings.map(option=><button type="button" aria-pressed={rating===option} key={option} onClick={()=>save(option)}>{option}</button>)}</div>
  {rating&&<button className="textAction" onClick={()=>save('')}>Remove feedback</button>}
  <p role="status">{message}</p>
  <a href={'/products/'+line.sku}>Check my updated fit</a>
 </fieldset>
}
