import test from 'node:test'
import assert from 'node:assert/strict'
import {parseProfile} from './size-profile.mjs'
const body={bust:88,waist:72,hips:96,fit:'Regular'}
test('normalizes cm and ignores unrelated account fields',()=>{
 assert.deepEqual(parseProfile({...body,bust:'88.0',height:'',owner:'other'}),body)
 assert.equal(parseProfile({...body,shoulder:'39.5'}).shoulder,39.5)
})
test('rejects missing, invalid and out-of-range measurements',()=>{
 for(const waist of [NaN,Infinity,null,'',undefined,-1,400,70.55,{},[72]])assert.equal(parseProfile({...body,waist}),null)
 assert.equal(parseProfile({...body,fit:'unknown'}),null)
})
