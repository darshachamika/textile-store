import {useEffect,useState} from 'react'
import {call} from './customer'
import {quote} from '../lib/quote.mjs'
import {money} from '../lib/merchandise.mjs'
export default function Checkout({cart,items}){
 const [address,A]=useState(''),[zone,Z]=useState('Colombo'),[error,E]=useState(''),[key,K]=useState(''),[busy,B]=useState(false)
 const bill=quote(items,cart,zone)
 useEffect(()=>{call('prepare').then(r=>{
  if(r.error)return E(r.error)
  A(r.address)
  K(crypto.randomUUID())
 })},[])
 async function submit(e){
  e.preventDefault()
  B(true)
  const result=await call('checkout',{requestId:key,cart,zone,total:bill.total})
  if(result.error){E(result.error);B(false);return}
  localStorage.luma2=JSON.stringify([JSON.parse(localStorage.luma2)[0],[]])
  location.assign('/order-confirmation?ref='+result.reference)
 }
 return <main className="box"><h2>Checkout</h2>
 <p>Demo order only. Use example contact details. This form saves the district group and order items, and does not charge or ship.</p>
 {bill?<form onSubmit={submit}>
 <label>Delivery address<input required value={address} onChange={e=>A(e.target.value)}/></label>
 <label>Sri Lankan mobile number<input required type="tel" pattern="07[0-9]{8}" placeholder="07XXXXXXXX"/></label>
 <label>Delivery area<select value={zone} onChange={e=>Z(e.target.value)}><option>Colombo</option><option>Other districts</option></select></label>
 {bill.lines.map(l=><p key={l.sku+l.size}>{l.name} · {l.size} × {l.qty} · {money(l.qty*l.unitPrice)}</p>)}
 <p>Standard delivery · {money(bill.shipping)} · {zone==='Colombo'?'1–2':'2–4'} working days</p>
 <p>Cash on delivery simulation</p><h3>Total · {money(bill.total)}</h3>
 <button className="primary" disabled={!key||busy}>Place demo order</button></form>:<a href="/cart">Check your shopping bag</a>}
 <p role="alert">{error}</p></main>
}
