import test from 'node:test'
import assert from 'node:assert/strict'
import {fitZones,displayRow} from './size-zones.mjs'
const row={size:'S',tight:['bust'],loose:['hips'],room:{bust:-2,waist:4,hips:18},score:8}
test('indicates mixed fit, selected size and comparison without a match',()=>{
 assert.deepEqual(fitZones(row).map(z=>[z.label,z.gap]),[['Tight',-2],['In range',4],['Loose',18]])
 const other={...row,size:'M',score:6}
 const match={rows:[row,other],best:null}
 assert.equal(displayRow(match,'S'),row)
 assert.equal(displayRow(match,''),other)
})
