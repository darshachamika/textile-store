import Feedback from './fit-feedback'
import {supportsChart} from '../lib/size-chart.mjs'
import {useState,useEffect} from 'react'
import {call} from './customer'
import {money} from '../lib/merchandise.mjs'
function Exchange({order,line,items}){
 const [msg,M]=useState('')
 const sizes=items.find(d=>d.sku===line.sku)?.sizes.filter(s=>s!==line.size)||[]
 if(!sizes.length)return null
 return <form onSubmit={async e=>{
 e.preventDefault()
 const r=await call('exchange',{reference:order.reference,sku:line.sku,from:line.size,size:e.target.elements.size.value})
 M(r.error||'Requested · '+r.reference)
 }}><label>Exchange {line.name} · {line.size} for<select name="size">{sizes.map(s=><option key={s}>{s}</option>)}</select></label><button>Request size exchange</button><p role="status">{msg}</p></form>
}
export default function History({section,items}){
 const [rows,R]=useState([]),[query,Q]=useState(''),[msg,M]=useState('Loading…')
 useEffect(()=>{Q(new URLSearchParams(location.search).get('ref')||'');call('orders').then(r=>{R(r.orders||[]);M(r.error||'')})},[])
 const list=rows.filter(o=>o.reference.includes(query.toUpperCase().trim()))
 return <main className="box"><h2>{section}</h2>
 <p>Guest orders are available in the original browser session.</p>
 <input aria-label="Order reference" placeholder="Filter by LU reference" value={query} onChange={e=>Q(e.target.value)}/>
 {msg||(!list.length&&'No matching orders in this session.')}
 {list.map(o=><section className="receipt" key={o.reference}><strong>{o.reference}</strong><h3>{o.status} · {money(o.total)}</h3>
 <p>Pay on delivery · {o.paymentStatus}</p>{o.discount>0&&<p>{o.code} saved {money(o.discount)}</p>}
 <p>{new Date(o.createdAt).toLocaleDateString('en-GB')} · {o.zone}</p>
 {o.lines.map(l=><p key={l.sku+l.size}>{l.name} · {l.size} × {l.qty}</p>)}
 {o.status==='Delivered'&&o.lines.map(l=>supportsChart(items.find(d=>d.sku===l.sku))&&<Feedback key={l.sku+l.size} line={l} order={o}/>)}
 {o.status==='Delivered'&&o.lines.map(l=><Exchange key={l.sku+l.size} line={l} order={o} items={items}/>)}
 <a href={'/tracking?ref='+o.reference}>Track order</a></section>)}
 <a className="secondary" href="/shop">Continue shopping</a></main>
}
