import {config} from '../lib/payhere.mjs'
import {connection} from 'next/server'
import {notFound} from 'next/navigation'
import {database} from '../lib/db.mjs'
import {catalog} from '../lib/merchandise.mjs'
import {offerFrom} from '../lib/quote.mjs'
import Store from './store'
export default async function Screen({section,sku}){
 const preview=process.env.LUMA_PREVIEW==='1'
 if(!preview)await connection()
 const live=!preview&&Boolean(process.env.MONGODB_URI)&&process.env.LUMA_COD==='enabled'
 let items=catalog
 if(!preview && process.env.MONGODB_URI){
   const db=await database()
   const rows=await db.collection('products').find({sku:{$in:catalog.map(d=>d.sku)}},{projection:{_id:0,sku:1,name:1,priceMinor:1,sizeChart:1,sizes:1,active:1}}).toArray()
   const stock=await db.collection('inventory').find({sku:{$in:catalog.map(d=>d.sku)}},{projection:{_id:0,sku:1,size:1,available:1}}).toArray()
   items=items.map(d=>{
    const record=rows.find(r=>r.sku===d.sku)
    const product={...d,...record}
    const unavailable=product.sizes.filter(size=>{
     const entry=stock.find(s=>s.sku===d.sku&&s.size===size)
     return live?(!record||!entry||entry.available<1):entry?.available===0
    })
    return {...product,unavailable}
   }).filter(d=>d.active)
 }
 if(sku&&!items.some(d=>d.sku===sku))notFound()
 return <Store sandbox={!preview&&Boolean(process.env.MONGODB_URI&&config())} live={live} offer={offerFrom(process.env)} items={items} section={section} sku={sku}/>
}
