"use client"
import {useState,useEffect,useRef} from "react"

const paths={
 search:"M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6",
 heart:"M12 21 3 12C-3 4 7-1 12 6 17-1 27 4 21 12Z",
 bag:"M4 7h16l1 15H3L4 7ZM8 9V6a4 4 0 0 1 8 0v3",
 star:"M9 4Q10 12 18 13Q10 14 9 22Q8 14 1 13Q8 12 9 4ZM19 1v7m-3.5-3.5h7",
 close:"M4 4l16 16M20 4 4 20",
 filter:"M2 7h5m4 0h11M2 17h11m4 0h5M7 5h4v4H7zM13 15h4v4h-4z"
}
function Icon({name,on=false}){return <svg aria-hidden="true" viewBox="0 0 24 24" fill={on?"currentColor":"none"} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round"><path d={paths[name]}/></svg>}
const price=n=>"Rs. "+(n/100).toLocaleString("en-US")
const hues=["Poppy red","Sage green","Midnight black","Butter yellow"]
function Picture({d}){return <div className="picture" style={{backgroundPosition:(d.tile%2)*100+"% "+Math.floor(d.tile/2)*100+"%"}}/>}
export default function Store({items}){
 const [view,V]=useState(""),[chosen,C]=useState(items[0]),[wish,W]=useState([]),[cart,B]=useState([]),[query,Q]=useState(""),[size,S]=useState(""),[sort,T]=useState("Featured"),[saved,F]=useState(false),[filter,H]=useState(""),[ready,R]=useState(false)
 const dialog=useRef(null)
 useEffect(()=>{try{let data=JSON.parse(localStorage.luma2||"[[],[]]");W(data[0]);B(data[1].filter(l=>items.some(d=>d.sku===l.sku)))}catch{}R(true)},[])
 useEffect(()=>{if(ready)try{localStorage.luma2=JSON.stringify([wish,cart])}catch{}},[wish,cart,ready])
 useEffect(()=>{if(view){dialog.current.showModal();dialog.current.scrollTop=0}else dialog.current.close()},[view])
 const bySku=sku=>items.find(d=>d.sku===sku)
 const list=items.filter(d=>(!saved||wish.includes(d.sku))&&(!filter||d.sizes.includes(filter))&&(d.name+" "+hues[d.tile]).toLowerCase().includes(query.trim().toLowerCase()))
 if(sort!=="Featured")list.sort((a,b)=>(a.priceMinor-b.priceMinor)*(sort==="Lowest first"?1:-1))
 function browse(f=false,q=""){V("");F(f);H("");Q(q);requestAnimationFrame(()=>document.querySelector("#shop").scrollIntoView())}
 function pick(d){C(d);S("");V("Dress details")}
 function heart(d){let active=wish.includes(d.sku);return <button aria-label={(active?"Unsave ":"Save ")+d.name} aria-pressed={active} onClick={()=>W(active?wish.filter(s=>s!==d.sku):[...wish,d.sku])}><Icon name="heart" on={active}/></button>}
 const total=cart.reduce((n,l)=>n+bySku(l.sku).priceMinor*l.qty,0)
 return <>
 <header><a href="#" className="logo">LUMA</a><nav><button onClick={()=>browse()}>New arrivals</button><button onClick={()=>V("Shop dresses")}>Dresses</button><button onClick={()=>V("Fitting room")}><Icon name="star"/>Virtual try-on</button></nav>
 <div className="tools"><button aria-label="Search" onClick={()=>V("Search")}><Icon name="search"/></button><button aria-label="Wishlist" onClick={()=>browse(true)}><Icon name="heart" on={wish.length>0}/></button><button aria-label="Shopping bag" onClick={()=>V("Shopping bag")}><Icon name="bag"/><small>{cart.reduce((a,l)=>a+l.qty,0)}</small></button></div></header>
 <section className="hero"><div><strong>THE COASTAL COLLECTION</strong><h1>Days in<br/><em>the sun</em></h1><button className="primary" onClick={()=>browse()}>Shop the collection</button></div></section>
 <main id="shop"><div className="line"><h2>{saved?"Wishlist":query?"Search results":"New arrivals"}</h2><button className="outline" onClick={()=>V("Filter & sort")}><Icon name="filter"/>Filter & sort</button></div>
 {(query||filter||saved)&&<button className="clear" onClick={()=>browse()}>Clear selection · {query} {filter} <Icon name="close"/></button>}
 <section className="grid">{list.map(d=><article key={d.sku}><button className="card" onClick={()=>pick(d)}><Picture d={d}/><span>{d.name}</span>{price(d.priceMinor)}</button>{heart(d)}</article>)}</section>
 {!list.length&&<p>{saved?"Save your favourite dresses with the heart button.":"No matching dresses. Try another colour or size."}</p>}
 <footer><button onClick={()=>V("Fitting room")}>Virtual try-on</button><button onClick={()=>V("Shopping information")}>Delivery & exchanges</button><span>Demo store · Sri Lanka</span></footer></main>
 <dialog ref={dialog} onCancel={()=>V("")} aria-label={view}><div className="line"><h3>{view}</h3><button aria-label="Close" onClick={()=>V("")}><Icon name="close"/></button></div>
 {view==="Search"&&<form onSubmit={e=>{e.preventDefault();browse(false,e.target.elements.term.value)}}><input name="term" aria-label="Search dresses" placeholder="Search by dress name or colour" defaultValue={query}/><button className="primary">Search</button></form>}
 {view==="Filter & sort"&&<><label>Size<select value={filter} onChange={e=>H(e.target.value)}>{["","XS","S","M","L","XL"].map(s=><option key={s} value={s}>{s||"All sizes"}</option>)}</select></label><label>Price<select value={sort} onChange={e=>T(e.target.value)}>{["Featured","Lowest first","Highest first"].map(t=><option key={t}>{t}</option>)}</select></label><button className="primary" onClick={()=>V("")}>Show {list.length} styles</button></>}
 {view==="Shop dresses"&&items.map(d=><button className="mini" key={d.sku} onClick={()=>pick(d)}><Picture d={d}/>{d.name}</button>)}
 {view==="Dress details"&&chosen&&<><Picture d={chosen}/><div className="line"><h3>{chosen.name}</h3>{heart(chosen)}</div>{price(chosen.priceMinor)} · {hues[chosen.tile]}
 <div className="sizes">{chosen.sizes.map(s=><button aria-pressed={s===size} key={s} onClick={()=>S(s)}>{s}</button>)}</div>
 <details><summary>Size guide</summary><p>Sample bust / waist in cm</p>{chosen.sizes.map((s,i)=><div key={s}>{s} — {84+5*i} / {66+5*i}</div>)}</details>
 <button className="primary" disabled={!size} onClick={()=>{let same=l=>l.sku===chosen.sku&&l.size===size;B(cart.some(same)?cart.map(l=>same(l)?{...l,qty:l.qty+1}:l):[...cart,{sku:chosen.sku,size,qty:1}]);V("Shopping bag")}}>{size?"Add to bag":"Select a size"}</button><button className="secondary" onClick={()=>V("Fitting room")}><Icon name="star"/>Virtual try-on · Coming soon</button></>}
 {view==="Fitting room"&&<><h3>See it on you</h3><p>Coming soon. Choose a dress and share a full-length photo to generate a preview of yourself wearing it. Use the size guide separately to check measurements.</p><p>This demo does not collect photos. Explore the model looks below.</p>{items.map(d=><button key={d.sku} className="mini" onClick={()=>pick(d)}><Picture d={d}/>{d.name}</button>)}</>}
 {view==="Shopping information"&&<p>This preview uses sample prices and sizes. Orders, shipping and exchanges are not active. No payment or delivery details are collected.</p>}
 {["Shopping bag","Review demo order"].includes(view)&&<>{cart.map((l,i)=><div className="mini" key={i}><Picture d={bySku(l.sku)}/><div>{bySku(l.sku).name} · {l.size}<p>{price(bySku(l.sku).priceMinor*l.qty)}</p><div className="qty"><button aria-label="Decrease or remove" onClick={()=>B(cart.map((a,j)=>i===j?{...a,qty:a.qty-1}:a).filter(a=>a.qty))}>−</button>{l.qty}<button aria-label="Increase" onClick={()=>B(cart.map((a,j)=>i===j?{...a,qty:a.qty+1}:a))}>+</button></div></div></div>)}
 {cart.length?<><h3>Subtotal · {price(total)}</h3>{view==="Shopping bag"?<button className="primary" onClick={()=>V("Review demo order")}>Demo checkout</button>:<><p>No payment will be taken or order submitted.</p><button className="primary" onClick={()=>{B([]);V("Demo complete")}}>Finish demo</button></>}</>:<p>Your bag is empty.</p>}<button className="secondary" onClick={()=>browse()}>Continue shopping</button></>}
 {view==="Demo complete"&&<p>No order was placed.</p>}
 </dialog></>
}
