import { database } from "../lib/db.mjs"
import { samples } from "../lib/catalog.mjs"

try {
  const db=await database()
  await db.collection("products").createIndex({sku:1},{unique:true})
  await db.collection("inventory").createIndex({sku:1,size:1},{unique:true})
  await db.collection("carts").createIndex({owner:1},{unique:true})
  await db.collection("orders").createIndex({owner:1,requestId:1},{unique:true})
  await db.collection("orders").createIndex({owner:1,createdAt:-1})
  await db.collection("tryOns").createIndex({owner:1,createdAt:-1})
  await db.collection("tryOns").createIndex({expiresAt:1},{expireAfterSeconds:0})
  for(const item of samples){
    await db.collection("products").updateOne({sku:item.sku},{$setOnInsert:item},{upsert:true})
  }
  console.log("Indexes and sample dresses ready")
} finally {
  await globalThis.storeClient?.close()
}
