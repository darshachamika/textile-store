import test from 'node:test'
import assert from 'node:assert/strict'
import {recommend} from './size-recommend.mjs'
import {getChart} from './size-chart.mjs'
import {catalog} from './merchandise.mjs'
const chart=getChart(catalog[0])
const body={fit:'Regular',bust:88,waist:72,hips:96}
test('matches all three areas, ignores optional fields and responds to fit preference',()=>{
 const regular=recommend({...body,height:165,shoulder:39},chart)
 assert.equal(regular.best.size,'M')
 assert.deepEqual(regular.best.room,{bust:6,waist:6,hips:8})
 assert.equal(recommend({...body,fit:'Relaxed'},chart).best.size,'L')
 assert.equal(recommend({...body,waist:78},chart).best.size,'L')
 assert.deepEqual(recommend({...body,waist:78},chart).rows[2].tight,['waist'])
})
test('returns no match for extreme sizes or missing data',()=>{
 for(const waist of [120,35])assert.equal(recommend({...body,waist},chart).best,null)
 assert.equal(recommend(body,null),null)
 assert.equal(recommend({},chart),null)
})
test('stretch changes allowable ease but cannot compensate for a smaller dress',()=>{
 const smaller={...chart,rows:[{size:'M',bust:89,waist:73,hips:98}]}
 assert.equal(recommend(body,smaller).best,null)
 assert.equal(recommend(body,{...smaller,stretch:'Moderate'}).best.size,'M')
 assert.equal(recommend({...body,bust:90},{...smaller,stretch:'Moderate'}).best,null)
})
test('distinguishes best size from available alternatives',()=>{
 const r=recommend(body,chart,['M'])
 assert.equal(r.best.size,'M')
 assert.equal(r.available.size,'L')
 assert.equal(recommend(body,chart,['M','L']).available,null)
})
