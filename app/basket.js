import {money} from '../lib/merchandise.mjs'
import {Picture} from './picture'
export default function Basket({cart,B,items}){
 const find=l=>items.find(x=>x.sku===l.sku)
 function change(i,n){B(cart.map((l,j)=>i===j?{...l,qty:l.qty+n}:l).filter(l=>l.qty>0))}
 return <main className="box"><h2>Shopping bag</h2>{cart.map((l,i)=><div className="mini" key={i}><Picture d={find(l)}/><div><a href={'/products/'+l.sku}>{find(l).name}</a> · {l.size}<p>{money(find(l).priceMinor*l.qty)}</p><div className="qty"><button aria-label="Decrease quantity" onClick={()=>change(i,-1)}>−</button>{l.qty}<button aria-label="Increase quantity" onClick={()=>change(i,1)}>+</button><button className="remove" onClick={()=>change(i,-l.qty)}>Remove</button></div></div></div>)}
 {cart.length?<><h3>Subtotal · {money(cart.reduce((a,l)=>a+find(l).priceMinor*l.qty,0))}</h3><button className="primary" onClick={()=>{if(confirm('Finish demo? No order will be sent.'))B([])}}>Demo checkout</button></>:<p>Your bag is empty.</p>}<a className="secondary" href="/shop">Continue shopping</a></main>
}
