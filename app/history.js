import {useState,useEffect} from 'react'
import {call} from './customer'
import {money} from '../lib/merchandise.mjs'
export default function History({section}){
 const [rows,R]=useState([]),[query,Q]=useState(''),[msg,M]=useState('Loading…')
 useEffect(()=>{Q(new URLSearchParams(location.search).get('ref')||'');call('orders').then(r=>{R(r.orders||[]);M(r.error||'')})},[])
 const list=rows.filter(o=>o.reference.includes(query.toUpperCase().trim()))
 return <main className="box"><h2>{section}</h2>
 <p>Demo orders only. Guest orders are available in the original browser session.</p>
 <input aria-label="Order reference" placeholder="Filter by LU reference" value={query} onChange={e=>Q(e.target.value)}/>
 {msg||(!list.length&&'No matching orders in this session.')}
 {list.map(o=><section className="receipt" key={o.reference}><strong>{o.reference}</strong><h3>{o.status} · {money(o.total)}</h3>
 <p>{new Date(o.createdAt).toLocaleDateString('en-GB')} · {o.zone}</p>
 {o.lines.map(l=><p key={l.sku+l.size}>{l.name} · {l.size} × {l.qty}</p>)}
 <a href={'/tracking?ref='+o.reference}>Track order</a></section>)}
 <a className="secondary" href="/shop">Continue shopping</a></main>
}
