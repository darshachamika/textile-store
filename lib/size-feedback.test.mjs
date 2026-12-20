import test from 'node:test'
import assert from 'node:assert/strict'
import {personalize} from './size-feedback.mjs'
import {recommend} from './size-recommend.mjs'
import {getChart} from './size-chart.mjs'
import {catalog} from './merchandise.mjs'
const match=recommend({bust:88,waist:72,hips:96,fit:'Regular'},getChart(catalog[0]))
test('personal evidence can rank qualifying sizes, never force a poor fit',()=>{
 assert.equal(personalize(match,{size:'M',rating:'Too tight'}).best.size,'L')
 assert.equal(personalize(match,{size:'L',rating:'Fits well'}).best.size,'L')
 assert.equal(personalize(match,{size:'L',rating:'Too loose'}).best.size,'M')
 assert.equal(personalize(match,{size:'M',rating:'Too loose'}).best,null)
 assert.equal(personalize(match,{size:'XS',rating:'Fits well'}).best.size,'M')
 assert.equal(personalize(match,null),match)
 assert.equal(personalize(match,{size:'unknown',rating:'Too tight'}),match)
})
test('stock restrictions survive feedback',()=>{
 const unavailable={...match,rows:match.rows.map(r=>({...r,available:false})),available:null}
 assert.equal(personalize(unavailable,{size:'M',rating:'Too tight'}).available,null)
})
