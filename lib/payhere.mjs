import {createHash,timingSafeEqual,randomUUID} from 'node:crypto'
import {delivery} from './orders.mjs'
import {quote,offerFrom} from './quote.mjs'
import {catalog} from './merchandise.mjs'
const md5=s=>createHash('md5').update(s).digest('hex').toUpperCase()
export function config(env=process.env){
 const {PAYHERE_MERCHANT_ID:id,PAYHERE_MERCHANT_SECRET:secret,LUMA_PUBLIC_URL:url}=env
 if(env.LUMA_PAYHERE!=='sandbox'||!id||!secret||!url||env.LUMA_COD==='enabled')return null
 const parsed=URL.parse(url)
 if(parsed?.protocol!=='https:'||parsed.origin!==url.replace(/\/$/,''))return null
 return {id,secret,origin:parsed.origin}
}
export function validNotice(data,c){
 const {merchant_id,order_id,payhere_amount,payhere_currency,status_code,md5sig}=data
 if(!c||merchant_id!==c.id||payhere_currency!=='LKR'||!order_id||!/^\d+\.\d{2}$/.test(payhere_amount)||!['2','0','-1','-2','-3'].includes(status_code)||!/^[A-F0-9]{32}$/.test(md5sig))return false
 const expected=md5(c.id+order_id+payhere_amount+'LKR'+status_code+md5(c.secret))
 return timingSafeEqual(Buffer.from(expected),Buffer.from(md5sig))
}
export async function startTest(db,owner,b,c){
 const contact=delivery(b)
 if(!contact||!contact.name.includes(' ')||typeof b.city!=='string'||!b.city.trim()||b.city.length>100||typeof b.email!=='string'||!/^\S+@\S+\.\S+$/.test(b.email)||b.email.length>150)return {error:'Enter first and last names, city, email and delivery details.'}
 const rows=await db.collection('products').find({sku:{$in:catalog.map(d=>d.sku)}},{projection:{sku:1,priceMinor:1,active:1,sizes:1}}).toArray()
 const items=catalog.map(d=>({...d,...rows.find(r=>r.sku===d.sku)}))
 const bill=quote(items,b.cart,b.zone,b.code,offerFrom(process.env))
 if(!bill||bill.total!==b.total)return {error:'Refresh your bag and check prices.'}
 const order_id='TEST-'+randomUUID(),amount=(bill.total/100).toFixed(2)
 await db.collection('sandboxPayments').insertOne({_id:order_id,owner,amount,status:'Pending',createdAt:new Date()})
 const [first_name,...rest]=contact.name.split(/\s+/)
 const dest=c.origin+'/checkout?test='+order_id
 return {fields:{merchant_id:c.id,order_id,amount,currency:'LKR',items:'LUMA sandbox checkout',first_name,last_name:rest.join(' '),email:b.email,phone:contact.phone,address:contact.address,city:b.city,country:'Sri Lanka',return_url:dest,cancel_url:dest+'&cancel=1',notify_url:c.origin+'/api/payhere',hash:md5(c.id+order_id+amount+'LKR'+md5(c.secret))}}
}
