import {category} from '../lib/collections.mjs'
import FitAdvice from './fit-advice'
import {getChart,supportsChart} from '../lib/size-chart.mjs'
import {SizeTable} from './size-chart'
import {useState} from 'react'
import {money} from '../lib/merchandise.mjs'
import {Picture} from './picture'
export default function Product({d,items,cart,B,heart}){
 const chart=getChart(d)
 const [size,S]=useState(''),[added,A]=useState(false)
 function add(){
  const same=l=>l.sku===d.sku&&l.size===size
  B(cart.some(same)?cart.map(l=>same(l)?{...l,qty:l.qty+1}:l):[...cart,{sku:d.sku,size,qty:1}])
  A(true)
 }
 return <main><p><a href="/">Home</a> / <a href={'/'+d.dept.toLowerCase()}>{d.dept}</a> / {d.type}</p>
 <section className="split"><Picture d={d}/><div><strong>{d.sku}</strong><div className="line"><h2>{d.name}</h2>{heart(d)}</div>
 <h3>{money(d.priceMinor)}</h3><p>Colour · {d.color}</p>
 <div className="sizes">{d.sizes.map(s=><button disabled={d.unavailable?.includes(s)} key={s} aria-pressed={size===s} onClick={()=>{S(s);A(false)}}>{s}</button>)}</div>
 {chart&&<FitAdvice selected={size} d={d} chart={chart} onSelect={s=>{S(s);A(false)}}/>}
 {chart&&<details><summary>{chart.sample?'Sample dress size chart':'Dress size chart'}</summary><SizeTable chart={chart}/></details>}
 {supportsChart(d)&&!chart&&<p>Measurements unavailable for this dress.</p>}
 {!supportsChart(d)&&d.sizes.includes('XS')&&<details><summary>Sample size guide</summary>{d.sizes.map((s,i)=><p key={s}>{s} · Chest {84+i*5} cm · Waist {66+i*5} cm</p>)}</details>}
 <button className="primary" disabled={!size} onClick={add}>{size?'Add to bag':'Select a size'}</button>
 {category(d)&&<a className="secondary" href={'/try-on?sku='+d.sku}>Try on with my photo</a>}
 {added&&<a className="secondary" href="/cart">Added · View bag</a>}
 <p><a href="/shipping">Delivery</a> · <a href="/returns">Exchanges</a></p></div></section><h2>You may also like</h2><div className="grid">{items.filter(x=>x.sku!==d.sku).sort((a,b)=>Number(b.dept===d.dept)-Number(a.dept===d.dept)).slice(0,4).map(x=><a href={'/products/'+x.sku} key={x.sku} className="card"><Picture d={x}/><span>{x.name}</span>{money(x.priceMinor)}</a>)}</div></main>
}
