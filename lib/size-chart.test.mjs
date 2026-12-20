import test from 'node:test'
import assert from 'node:assert/strict'
import {catalog} from './merchandise.mjs'
import {getChart,parseChart} from './size-chart.mjs'
const d=catalog[0],chart=getChart(d)
test('only eight adult dresses have demo charts',()=>{
 assert.equal(catalog.filter(getChart).length,8)
 assert.ok(chart.sample)
 assert.equal(getChart({...d,sizeChart:null}),null)
 assert.equal(getChart({...d,sizeChart:chart}).sample,undefined)
})
test('rejects missing, duplicate and invalid garment rows',()=>{
 for(const rows of [[],chart.rows.slice(1),chart.rows.map(()=>chart.rows[0]),chart.rows.map(r=>({...r,hips:0}))]){
  assert.equal(parseChart({...chart,rows},d.sizes),null)
 }
 assert.equal(parseChart({...chart,stretch:'anything'},d.sizes),null)
})
