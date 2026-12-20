import test from 'node:test'
import assert from 'node:assert/strict'
import {catalog} from './merchandise.mjs'
import {getChart,parseChart} from './size-chart.mjs'
const d=catalog[0],chart=getChart(d)
test('all dresses have reference charts until measurements are supplied',()=>{
 const dresses=catalog.filter(item=>item.type==='Dresses')
 assert.equal(dresses.length,13)
 assert.deepEqual(catalog.filter(getChart),dresses)
 for(const item of dresses)assert.deepEqual(getChart(item).rows.map(r=>r.size),item.sizes)
 assert.ok(chart.sample)
 assert.deepEqual(getChart({...d,sizeChart:null}),chart)
 assert.equal(getChart({...d,sizeChart:chart}).sample,undefined)
})
test('rejects missing, duplicate and invalid garment rows',()=>{
 for(const rows of [[],chart.rows.slice(1),chart.rows.map(()=>chart.rows[0]),chart.rows.map(r=>({...r,hips:0}))]){
  assert.equal(parseChart({...chart,rows},d.sizes),null)
 }
 assert.equal(parseChart({...chart,stretch:'anything'},d.sizes),null)
})
