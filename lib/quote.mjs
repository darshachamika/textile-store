export function offerFrom(env){
 return env.LUMA_OFFERS==='off'?null:{code:'LUMA10',percent:10}
}
export function quote(items,cart,zone,code='',offer=null){
 if(code&&(!offer||code!==offer.code))return null
 if(!['Colombo','Other districts'].includes(zone)||!Array.isArray(cart)||!cart.length||cart.length>100)return null
 const lines=[]
 for(const line of cart){
  const item=items.find(d=>d.sku===line?.sku&&d.active)
  if(!item||!Number.isSafeInteger(item.priceMinor)||item.priceMinor<=0||!item.sizes.includes(line.size)||!Number.isInteger(line.qty)||line.qty<1||line.qty>50)return null
  if(lines.some(l=>l.sku===line.sku&&l.size===line.size))return null
  lines.push({name:item.name,sku:item.sku,size:line.size,qty:line.qty,unitPrice:item.priceMinor})
 }
 const shipping=zone==='Colombo'?35000:50000
 const subtotal=lines.reduce((n,l)=>n+l.qty*l.unitPrice,0)
 const discount=code?Math.round(subtotal*offer.percent/100):0
 if(!Number.isSafeInteger(subtotal+shipping))return null
 return {zone,shipping,lines,subtotal,discount,code,total:subtotal-discount+shipping}
}
