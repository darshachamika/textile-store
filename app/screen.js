import {readInventory} from '../lib/availability.mjs'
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
 const connected=!preview&&Boolean(process.env.MONGODB_URI)
 const {items,offline}=connected?await readInventory(database,catalog,live):{items:catalog,offline:false}
 if(sku&&!items.some(d=>d.sku===sku))notFound()
 return <>
  {offline&&<div className="testNote" role="status">Browsing saved styles. Live prices, stock, accounts and checkout are temporarily unavailable. <a href="/">Retry</a></div>}
  <Store sandbox={connected&&!offline&&Boolean(config())} live={live&&!offline} offer={offline?null:offerFrom(process.env)} items={items} section={section} sku={sku}/>
 </>
}
