import {cm} from './size-profile.mjs'
export const areas=['bust','waist','hips']
export const stretchTypes=['None','Light','Moderate']
export function supportsChart(d){
 return d?.dept==='Women'&&d.type==='Dresses'
}
export function parseChart(value,sizes){
 if(!stretchTypes.includes(value?.stretch)||!Array.isArray(value.rows)||value.rows.length!==sizes.length)return null
 const rows=[]
 for(const size of sizes){
  const entry=value.rows.find(r=>r?.size===size)
  if(!entry)return null
  const row={size}
  for(const field of areas){
   const n=cm(entry[field],25,400)
   if(n===null)return null
   row[field]=n
  }
  rows.push(row)
 }
 return {stretch:value.stretch,rows}
}

// Synthetic finished garment dimensions for the eight original demo styles.
const examples={
 'COAST-001':[94,78,104,'None'],
 'COAST-002':[96,80,106,'None'],
 'COAST-003':[92,78,102,'Light'],
 'COAST-004':[94,76,106,'Light'],
 'LUMA-104':[96,78,108,'None'],
 'LUMA-105':[90,74,98,'Moderate'],
 'LUMA-106':[98,82,108,'None'],
 'LUMA-107':[92,76,102,'Light']
}
export function getChart(d){
 if(!supportsChart(d))return null
 if(d.sizeChart!==undefined)return parseChart(d.sizeChart,d.sizes)
 const example=examples[d.sku]
 if(!example)return null
 const [b,w,h,stretch]=example
 const rows=d.sizes.map(size=>{
  const step=({XS:-10,S:-5,M:0,L:5,XL:10})[size]
  return {size,bust:b+step,waist:w+step,hips:h+step}
 })
 const chart=parseChart({stretch,rows},d.sizes)
 return chart?{...chart,sample:true}:null
}
