import test from 'node:test'
import assert from 'node:assert/strict'
import {catalog,select} from './merchandise.mjs'
test('department links and product IDs',()=>{
 assert.equal(new Set(catalog.map(d=>d.sku)).size,22)
 for(const k of ['Women','Men','Kids','Accessories','Beauty'])assert.ok(select(catalog,k).length)
 assert.equal(select(catalog,'Dresses').length,9)
 for(const d of catalog)assert.ok(d.priceMinor>0&&d.sizes.length)
})
