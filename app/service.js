import {ChartEditor} from './size-chart'
import {supportsChart} from '../lib/size-chart.mjs'
import {useEffect,useState} from 'react'
import {call} from './customer'
const help={
 'About Luma':['Luma brings together coastal dresses, everyday menswear, sarees and children’s clothing in Sri Lanka.'],
 'Shipping':['Colombo · Rs. 350','Other districts · Rs. 500','Review your delivery area and the final charge before ordering.'],
 'Returns & exchanges':['Open your orders, select a delivered purchase and choose a replacement size. A staff member can review the request in the dashboard. Contact us before sending an item back.'],
 'Privacy':['The wishlist and bag stay in this browser. Fit ratings are saved on your delivered order and can be removed from My orders. They only affect suggestions for that style in your account or guest session. The two-photo estimator processes images in your browser. Only the numbers you choose to save go to your profile. Optional body measurements are saved to your account and can be removed under My measurements. Accounts, saved addresses, orders and support requests use MongoDB. Order records include recipient and delivery details.','Guest order access depends on a seven-day session cookie. Signing out clears that session. With your consent the fitting room uses the selected service. Cloud try-on sends images to Hugging Face. If its quota runs out, a separate opt-in allows FASHN Direct to process the same images. We store the daily preview count on your account. Local Klein processes them on the store server and removes temporary files after the request. Our app does not save the photo in MongoDB. Clearing your local preview does not erase provider copies.'],
 'Terms':['Review sizes, quantities, delivery charges and contact details before placing an order. Pay the stated total on delivery. Online card payments are unavailable.'],
 'Size guide':['For adult dresses use Find my size or save bust, waist and hips under My measurements. Check each product chart. The general examples below show chest and waist in cm.','XS · 84 / 66 cm','S · 89 / 71 cm','M · 94 / 76 cm','L · 99 / 81 cm','XL · 104 / 86 cm','These are illustrative adult measurements. Children’s sizing uses ages. Shoe sizes use EU numbers.'],
 'Frequently asked questions':['Can I shop without an account? Yes. Keep the same browser session to view guest orders.','Can I pay online? Online payment is not available yet.','Can I try on a dress with a photo? Yes. Open any clothing item and choose Try on with my photo.','How do I find an order? Open Track order in the same session or sign in to the original account.']
}
export default function Service({section,items}){
 const [msg,M]=useState(''),[data,D]=useState(null),[busy,B]=useState(false)
 const staff=section.startsWith('Admin')
 useEffect(()=>{if(staff)call('dashboard').then(r=>r.error?M(r.error):D(r))},[staff])
 async function send(e){
  e.preventDefault()
  const form=e.target
  B(true)
  const r=await call(form.dataset.operation,Object.fromEntries(new FormData(form)))
  B(false)
  if(r.error)return M(r.error)
  if(staff)return location.reload()
  form.reset()
  M('Request saved for review. Reference '+r.reference)
 }
 return <main className="box"><h2>{section}</h2>
 {help[section]?.map(t=><p key={t}>{t}</p>)}
 {section==='Returns & exchanges'&&<a className="primary" href="/orders">View orders</a>}
 {section==='Contact'&&<form data-operation="support" onSubmit={send}><p>Send a request to our customer care team. Keep your reference number for follow-up.</p><label>Email<input name="email" type="email" required/></label><label>Topic<select name="topic"><option>Product</option><option>Order</option><option>Exchange</option></select></label><label>Message<textarea name="message" required maxLength={1000}/></label><button className="primary" disabled={busy}>Save request</button></form>}
 {staff&&<><p><a href="/admin">Overview</a> · <a href="/admin/inventory">Inventory</a> · <a href="/admin/orders">Orders</a> · <a href="/admin/support">Support</a></p>
 {!data&&!msg&&'Loading…'}
 {data&&section==='Admin'&&<><h3>{items.length} active products</h3><p>{data.orders.length} recent orders · {data.tickets.length} recent requests</p></>}
 {data&&section==='Admin inventory'&&items.map(d=><details key={d.sku}><summary>{d.name} · {d.sku}</summary>{supportsChart(d)&&<ChartEditor item={d}/>}<form data-operation="editProduct" onSubmit={send}><input name="sku" type="hidden" value={d.sku}/><label>Product name<input name="name" required defaultValue={d.name}/></label><label>Price in LKR<input name="price" required type="number" min="0.01" step="0.01" defaultValue={d.priceMinor/100}/></label><button className="secondary" disabled={busy}>Save product</button></form>{d.sizes.map(s=>{const row=data.inventory.find(i=>i.sku===d.sku&&i.size===s);return <form key={s} className="line" data-operation="stock" onSubmit={send}><input type="hidden" name="sku" value={d.sku}/><input type="hidden" name="size" value={s}/><input type="hidden" name="version" value={row?.version||0}/>{s}<input aria-label={'Stock '+s} name="available" required type="number" min="0" max="9999" defaultValue={row?.available}/><button disabled={busy}>Update</button></form>})}</details>)}
 {data&&section==='Admin orders'&&data.orders.map(o=><form key={o.reference} className="receipt" data-operation="advance" onSubmit={send}><input name="reference" type="hidden" value={o.reference}/><input name="status" type="hidden" value={o.status}/>{o.reference} · {o.status}<p>{o.recipient?.name} · {o.recipient?.phone}<br/>{o.recipient?.address}</p><p>Collect Rs. {(o.total/100).toLocaleString('en-US')} on delivery</p>{o.lines.map(l=><p key={l.sku+l.size}>{l.name} · {l.size} × {l.qty}</p>)}{o.status!=='Delivered'&&<button disabled={busy}>Advance order status</button>}</form>)}
 {data&&section==='Admin support'&&data.tickets.map(t=><form className="receipt" key={t.reference} data-operation="resolve" onSubmit={send}><input name="reference" type="hidden" value={t.reference}/>{t.reference} · {t.topic} · {t.email}<p>{t.message}</p>{t.closed?'Closed':<button disabled={busy}>Close request</button>}</form>)}
 </>}
 <p role="status">{msg}</p><a href="/shop">Browse the collection</a>
 </main>
}
