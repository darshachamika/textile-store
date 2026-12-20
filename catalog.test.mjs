import test from "node:test"
import assert from "node:assert/strict"
import { samples } from "./lib/catalog.mjs"

test("sample products have distinct SKUs and valid prices, sizes and images",()=>{
  assert.equal(new Set(samples.map(d=>d.sku)).size,4)
  assert.deepEqual(samples.map(d=>d.tile),[0,1,2,3])
  for(const d of samples){
    assert.equal(d.category,"one-pieces")
    assert.equal(d.currency,"LKR")
    assert.ok(Number.isSafeInteger(d.priceMinor) && d.priceMinor>0)
    assert.ok(d.sizes.length && d.active)
  }
})
