import {useEffect,useState} from 'react'
import {call} from './customer'
import {quote} from '../lib/quote.mjs'
import {money} from '../lib/merchandise.mjs'
export default function Checkout({cart,items,offer,live:cod,ready,sandbox}){
 const live=cod||sandbox
 const [test,show]=useState('')
 const [address,A]=useState(''),[name,N]=useState(''),[zone,Z]=useState('Colombo'),[error,E]=useState(''),[key,K]=useState(''),[busy,B]=useState(false),[code,C]=useState('')
 const bill=quote(items,cart,zone,code,offer)
 useEffect(()=>{
  if(!live)return
  let active=true
  call('prepare').then(async r=>{
   if(!active)return
   if(r.error)return E(r.error)
   A(r.address);N(r.name||'')
   K(crypto.randomUUID())
   const query=new URLSearchParams(location.search)
   if(sandbox&&query.has('test')){
    const check=await call('testStatus',{reference:query.get('test')})
    if(active)show(check.status||check.error)
   }
   try{if(offer&&localStorage.lumaOffer===offer.code)C(offer.code)}catch{}
  })
  return ()=>{active=false}
 },[live,offer])
 async function submit(e){
  e.preventDefault()
  if(busy)return
  B(true)
  const phone=e.target.elements.phone.value
  if(sandbox){
   const {city,email}=e.target.elements
   const payment=await call('sandbox',{cart,zone,total:bill.total,name,address,phone,code,city:city.value,email:email.value})
   if(!payment.fields){E(payment.error||'Sandbox unavailable.');B(false);return}
   const form=document.createElement('form')
   form.method='post'
   form.action='https://sandbox.payhere.lk/pay/checkout'
   for(const [name,value] of Object.entries(payment.fields)){
    const input=document.createElement('input')
    input.type='hidden';input.name=name;input.value=value;form.append(input)
   }
   document.body.append(form)
   form.submit()
   return
  }
  const result=await call('checkout',{requestId:key,cart,zone,total:bill.total,name,address,phone,code})
  if(result.error||!result.reference){E(result.error||'Check My orders before retrying.');B(false);return}
  try{
   localStorage.luma2=JSON.stringify([JSON.parse(localStorage.luma2)[0],[]])
   localStorage.removeItem('lumaOffer')
  }catch{}
  location.assign('/order-confirmation?ref='+result.reference)
 }
 return <main className="box"><h2>Checkout</h2>
 {sandbox&&<aside className="testNote">PayHere Sandbox · Use test details only. No real charge or order will be created.
 {test&&<p role="status">Payment status · {test} <button type="button" onClick={()=>location.reload()}>Refresh status</button></p>}</aside>}
 {!live&&<p role="status">Ordering is currently closed. You can still review your bag and save favourites.</p>}
 {ready&&bill?<form onSubmit={submit}>
 {live&&<fieldset className="shippingFields" disabled={busy}><legend>Delivery details</legend>
 <label>Full name<input autoComplete="name" minLength={2} maxLength={120} required value={name} onChange={e=>N(e.target.value)}/></label>
 {sandbox&&<><label>Test email<input required type="email" name="email" maxLength={150}/></label><label>City<input required name="city" maxLength={100}/></label></>}
 <label>Full postal address<input autoComplete="street-address" minLength={8} maxLength={350} required value={address} onChange={e=>A(e.target.value)}/></label>
 <label>Sri Lankan mobile number<input name="phone" autoComplete="tel" required type="tel" pattern="07[0-9]{8}" placeholder="07XXXXXXXX"/></label>
 <label>Delivery area<select value={zone} onChange={e=>Z(e.target.value)}><option>Colombo</option><option>Other districts</option></select></label></fieldset>}
 {bill.lines.map(l=><p key={l.sku+l.size}>{l.name} · {l.size} × {l.qty} · {money(l.qty*l.unitPrice)}</p>)}
 {offer&&<button type="button" className="secondary" disabled={busy} onClick={()=>C(code?'':offer.code)}>{code?'Remove':'Apply'} {offer.code} · {offer.percent}% off</button>}
 {bill.discount>0&&<p>Discount · −{money(bill.discount)}</p>}
 {live&&<p>Standard delivery · {money(bill.shipping)}</p>}
 <h3>{live?'Total':'Subtotal'} · {money(bill.total-(live?0:bill.shipping))}</h3>
 {live&&<button className="primary" disabled={!key||busy}>{busy?'Processing…':sandbox?'Continue to PayHere Sandbox':'Place order · Pay on delivery'}</button>}
 </form>:<a href="/cart">Check your shopping bag</a>}
 <p role="alert">{error}</p></main>
}
