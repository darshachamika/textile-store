import {test} from 'node:test'
import assert from 'node:assert/strict'
import {catalog} from './merchandise.mjs'
import {quote} from './quote.mjs'
const line={sku:catalog[0].sku,size:'S',qty:2,priceMinor:1}
test('quote uses server prices and shipping',()=>{
 assert.equal(quote(catalog,[line],'Colombo').total,2*catalog[0].priceMinor+35000)
})
test('invalid variants and duplicates fail',()=>{
 for(const rows of [[],[line,line],[{...line,size:'wrong'}],[{...line,qty:-1}]])assert.equal(quote(catalog,rows,'Colombo'),null)
})
