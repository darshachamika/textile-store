import {useState} from 'react'
import {select,money} from '../lib/merchandise.mjs'
import {Picture} from './picture'
export default function Listing({section,items,wish,heart}){
 const [q,Q]=useState(''),[type,T]=useState(''),[size,S]=useState(''),[sort,O]=useState('')
 const home=section==='Home'
 const all=home?items.slice(0,8):select(items,section).filter(d=>section!=='Wishlist'||wish.includes(d.sku))
 const list=all.filter(d=>(!type||type===d.type)&&(!size||d.sizes.includes(size))&&[d.name,d.type,d.dept,d.color,d.sku].join(' ').toLowerCase().includes(q.trim().toLowerCase()))
 if(sort)list.sort((a,b)=>(a.priceMinor-b.priceMinor)*Number(sort))
 return <>
 {home&&<section className="hero"><div><strong>THE COASTAL COLLECTION</strong><h1>Days in<br/><em>the sun</em></h1><a className="primary" href="/dresses">Shop dresses</a></div></section>}
 <main><div className="line"><h2>{home?'The dress edit':section}</h2>{home?<a href="/shop">Shop all</a>:<span>{list.length} styles</span>}</div>
 {!home&&<section className="filters">
 <input aria-label="Search" placeholder="Search by name, colour or code" value={q} onChange={e=>Q(e.target.value)}/>
 <select aria-label="Category" value={type} onChange={e=>T(e.target.value)}><option value="">All categories</option>{[...new Set(all.map(d=>d.type))].map(x=><option key={x}>{x}</option>)}</select>
 <select aria-label="Size" value={size} onChange={e=>S(e.target.value)}><option value="">All sizes</option>{[...new Set(all.flatMap(d=>d.sizes))].map(x=><option key={x}>{x}</option>)}</select>
 <select aria-label="Sort" value={sort} onChange={e=>O(e.target.value)}><option value="">Featured</option><option value="1">Price low to high</option><option value="-1">Price high to low</option></select></section>}
 <section className="grid">{list.map(d=><article key={d.sku}><a className="card" href={'/products/'+d.sku}><Picture d={d}/><span>{d.name}</span>{money(d.priceMinor)}</a>{heart(d)}</article>)}</section>
 {!list.length&&<p>No items here yet. <a href="/shop">Browse all styles</a></p>}
 {home&&<><h2>Shop by department</h2><section className="grid">{['Women','Men','Kids','Girls','Sarees','Accessories','Beauty'].map(k=>{const d=select(items,k).find(x=>['mens','sarees','junior'].includes(x.sheet))||select(items,k)[0];return d&&<a className="card" key={k} href={'/'+k.toLowerCase()}><Picture d={d}/><span>{k}</span></a>})}</section></>}
 </main></>
}
