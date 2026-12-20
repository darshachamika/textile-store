import {connection} from "next/server"
import {database} from "../lib/db.mjs"
import {samples} from "../lib/catalog.mjs"
import Store from "./store"
import "./style.css"

export default async function Catalog(){
  const preview=process.env.LUMA_PREVIEW==="1"
  if(!preview) await connection()
  const dresses=preview || !process.env.MONGODB_URI ? samples :
    await (await database()).collection("products").find({active:true},{projection:{_id:0,name:1,sku:1,priceMinor:1,sizes:1,tile:1}}).sort({sku:1}).limit(48).toArray()
  return <Store items={dresses}/>
}
