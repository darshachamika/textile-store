import test from 'node:test'
import assert from 'node:assert/strict'
import {catalog,select} from './merchandise.mjs'
import {category} from './collections.mjs'
test('all garments are selectable without exposing accessories',()=>{
 assert.equal(new Set(catalog.map(d=>d.sku)).size,69)
 assert.equal(catalog.filter(category).length,66)
 for(const k of ['Women','Men','Kids','Girls','Sarees','Accessories','Beauty'])assert.ok(select(catalog,k).length)
 assert.equal(select(catalog,'Dresses').length,33)
 assert.equal(select(catalog,'Sarees').length,12)
 for(const d of catalog)assert.ok(d.priceMinor>0&&d.sizes.length)
 assert.equal(category(catalog.find(x=>x.type==='Jeans')),'bottoms')
 assert.equal(category(catalog.find(x=>x.type==='Polos')),'tops')
 assert.ok(select(catalog,'Girls').every(d=>d.dept==='Kids'))
})

test('all twenty new girls dresses use distinct photos and youth sizes',()=>{
 const girls=select(catalog,'Girls')
 const styles=girls.filter(d=>['garden','festival','jewel'].includes(d.sheet))
 assert.equal(styles.length,20)
 assert.equal(new Set(styles.map(d=>d.sheet+'-'+d.tile)).size,20)
 for(const d of styles){
  assert.equal(d.type,'Dresses')
  assert.equal(category(d),'one-pieces')
  assert.ok(d.tile>=0&&d.tile<9)
  assert.deepEqual(d.sizes,['4Y','6Y','8Y','10Y','12Y'])
  assert.ok(select(catalog,'New arrivals').includes(d))
 }
})
