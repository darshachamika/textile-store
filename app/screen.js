import {connection} from 'next/server'
import {notFound} from 'next/navigation'
import {database} from '../lib/db.mjs'
import {catalog} from '../lib/merchandise.mjs'
import Store from './store'
export default async function Screen({section,sku}){
 const preview=process.env.LUMA_PREVIEW==='1'
 if(!preview)await connection()
 let items=catalog
 if(!preview && process.env.MONGODB_URI){
   const db=await database()
   const rows=await db.collection('products').find({sku:{$in:catalog.map(d=>d.sku)}},{projection:{_id:0,sku:1,name:1,priceMinor:1,sizeChart:1,sizes:1,active:1}}).toArray()
   const stock=await db.collection('inventory').find({sku:{$in:catalog.map(d=>d.sku)}},{projection:{_id:0,sku:1,size:1,available:1}}).toArray()
   items=catalog.map(d=>({...d,unavailable:stock.filter(s=>s.sku===d.sku&&s.available===0).map(s=>s.size),...rows.find(r=>r.sku===d.sku)})).filter(d=>d.active)
 }
 if(sku&&!items.some(d=>d.sku===sku))notFound()
 return <Store items={items} section={section} sku={sku}/>
}
