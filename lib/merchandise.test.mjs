import test from 'node:test'
import assert from 'node:assert/strict'
import {catalog,select} from './merchandise.mjs'
import {category} from './collections.mjs'
test('all garments are selectable without exposing accessories',()=>{
 assert.equal(new Set(catalog.map(d=>d.sku)).size,49)
 assert.equal(catalog.filter(category).length,46)
 for(const k of ['Women','Men','Kids','Girls','Sarees','Accessories','Beauty'])assert.ok(select(catalog,k).length)
 assert.equal(select(catalog,'Dresses').length,13)
 assert.equal(select(catalog,'Sarees').length,12)
 for(const d of catalog)assert.ok(d.priceMinor>0&&d.sizes.length)
 assert.equal(category(catalog.find(x=>x.type==='Jeans')),'bottoms')
 assert.equal(category(catalog.find(x=>x.type==='Polos')),'tops')
 assert.ok(select(catalog,'Girls').every(d=>d.dept==='Kids'))
})
