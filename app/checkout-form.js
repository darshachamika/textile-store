import {useEffect,useState} from 'react'
import {call} from './customer'
import {quote} from '../lib/quote.mjs'
import {money} from '../lib/merchandise.mjs'
export default function Checkout({cart,items,offer,live,ready}){
 const [address,A]=useState(''),[name,N]=useState(''),[zone,Z]=useState('Colombo'),[error,E]=useState(''),[key,K]=useState(''),[busy,B]=useState(false),[code,C]=useState('')
 const bill=quote(items,cart,zone,code,offer)
 useEffect(()=>{
  if(!live)return
  let active=true
  call('prepare').then(r=>{
   if(!active)return
   if(r.error)return E(r.error)
   A(r.address);N(r.name||'')
   K(crypto.randomUUID())
   try{if(offer&&localStorage.lumaOffer===offer.code)C(offer.code)}catch{}
  })
  return ()=>{active=false}
 },[live,offer])
 async function submit(e){
  e.preventDefault()
  if(busy)return
  B(true)
  const phone=e.target.elements.phone.value
  const result=await call('checkout',{requestId:key,cart,zone,total:bill.total,name,address,phone,code})
  if(result.error||!result.reference){E(result.error||'Check My orders before retrying.');B(false);return}
  try{
   localStorage.luma2=JSON.stringify([JSON.parse(localStorage.luma2)[0],[]])
   localStorage.removeItem('lumaOffer')
  }catch{}
  location.assign('/order-confirmation?ref='+result.reference)
 }
 return <main className="box"><h2>Checkout</h2>
 {!live&&<p role="status">Ordering is currently closed. You can still review your bag and save favourites.</p>}
 {ready&&bill?<form onSubmit={submit}>
 {live&&<fieldset className="shippingFields" disabled={busy}><legend>Delivery details</legend>
 <label>Full name<input autoComplete="name" minLength={2} maxLength={120} required value={name} onChange={e=>N(e.target.value)}/></label>
 <label>Full postal address<input autoComplete="street-address" minLength={8} maxLength={350} required value={address} onChange={e=>A(e.target.value)}/></label>
 <label>Sri Lankan mobile number<input name="phone" autoComplete="tel" required type="tel" pattern="07[0-9]{8}" placeholder="07XXXXXXXX"/></label>
 <label>Delivery area<select value={zone} onChange={e=>Z(e.target.value)}><option>Colombo</option><option>Other districts</option></select></label></fieldset>}
 {bill.lines.map(l=><p key={l.sku+l.size}>{l.name} · {l.size} × {l.qty} · {money(l.qty*l.unitPrice)}</p>)}
 {offer&&<button type="button" className="secondary" disabled={busy} onClick={()=>C(code?'':offer.code)}>{code?'Remove':'Apply'} {offer.code} · {offer.percent}% off</button>}
 {bill.discount>0&&<p>Discount · −{money(bill.discount)}</p>}
 {live&&<p>Standard delivery · {money(bill.shipping)}</p>}
 <h3>{live?'Total':'Subtotal'} · {money(bill.total-(live?0:bill.shipping))}</h3>
 {live&&<button className="primary" disabled={!key||busy}>{busy?'Placing order…':'Place order · Pay on delivery'}</button>}
 </form>:<a href="/cart">Check your shopping bag</a>}
 <p role="alert">{error}</p></main>
}
