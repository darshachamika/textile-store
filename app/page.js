import { database } from "../lib/db.mjs"
import { samples } from "../lib/catalog.mjs"
import "./style.css"

export const dynamic="force-dynamic"

export default async function Catalog(){
  const demo=!process.env.MONGODB_URI
  const dresses=demo?samples:await (await database()).collection("products")
    .find({active:true}).sort({sku:1}).limit(48).toArray()
  return <main>
    <header>LUMA <span>{demo?"Sample catalog":"Dress collection"} · Sri Lanka</span></header>
    <h1>The dress edit</h1>
    <section>{dresses.map(d=><article key={d.sku}>
      <div role="img" aria-label={d.name} style={{backgroundPosition:(d.tile%2)*100+"% "+Math.floor(d.tile/2)*100+"%"}}/>
      <h2>{d.name}</h2>
      {new Intl.NumberFormat("en-LK",{style:"currency",currency:d.currency}).format(d.priceMinor/100)}
      <p>{d.sizes.join(" · ")}</p>
    </article>)}</section>
    {!dresses.length && <p>No dresses available yet.</p>}
  </main>
}
