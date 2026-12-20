import test from 'node:test'
import assert from 'node:assert/strict'
import {silhouette,estimate} from './size-estimate.mjs'
function view(side){
 const mask=new Float32Array(200*420)
 const w=side?60:80
 for(let y=10;y<410;y++)mask.fill(1,200*y+100-w/2,200*y+100+w/2)
 const points=Array.from({length:33},()=>({x:.5,y:.5,visibility:1}))
 points[0].y=.1
 for(const i of [11,12]){points[i].y=.22;points[i].x=side?.5:i===11?.3:.7}
 points[27].y=.93
 return [points,mask,200,420]
}
test('two-view ellipse scales with height and rejects front photos in side slot',()=>{
 const front=silhouette(...view(false)),side=silhouette(...view(true),true)
 assert.equal(estimate(front,side,160).waist,88)
 assert.equal(estimate(front,side,180).shoulder,36)
 assert.throws(()=>silhouette(...view(false),true))
 assert.throws(()=>estimate(front,side,''))
 assert.throws(()=>silhouette([],[],0,0))
})
test('cropped silhouette cannot produce a measurement',()=>{
 const input=view(false)
 input[1].fill(1)
 assert.throws(()=>silhouette(...input))
})
