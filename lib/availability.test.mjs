import test from 'node:test'
import assert from 'node:assert/strict'
import {readInventory,failureKind} from './availability.mjs'
import {catalog} from './merchandise.mjs'
test('inventory outage permits browsing but disables every size',async()=>{
 const {items,offline}=await readInventory(async()=>{throw Error('offline')},catalog,true)
 assert.equal(offline,true)
 assert.ok(items.length>0)
 assert.ok(items.every(d=>d.sizes.every(s=>d.unavailable.includes(s))))
 assert.equal(failureKind({name:'MongoServerSelectionError'}),'connection')
})
test('healthy store respects product overrides and stock',async()=>{
 const d=catalog[0]
 const rows={products:[{sku:d.sku,priceMinor:123}],inventory:[{sku:d.sku,size:d.sizes[0],available:1}]}
 const result=await readInventory(async()=>({collection:key=>({find:()=>({toArray:async()=>rows[key]})})}),catalog,true)
 assert.equal(result.offline,false)
 assert.equal(result.items[0].priceMinor,123)
 assert.deepEqual(result.items[0].unavailable,d.sizes.slice(1))
})
