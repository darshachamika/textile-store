export function quote(items,cart,zone){
 if(!['Colombo','Other districts'].includes(zone)||!Array.isArray(cart)||!cart.length||cart.length>100)return null
 const lines=[]
 for(const line of cart){
  const item=items.find(d=>d.sku===line?.sku&&d.active)
  if(!item||!item.sizes.includes(line.size)||!Number.isInteger(line.qty)||line.qty<1||line.qty>50)return null
  if(lines.some(l=>l.sku===line.sku&&l.size===line.size))return null
  lines.push({name:item.name,sku:item.sku,size:line.size,qty:line.qty,unitPrice:item.priceMinor})
 }
 const shipping=zone==='Colombo'?35000:50000
 return {zone,shipping,lines,total:lines.reduce((n,l)=>n+l.qty*l.unitPrice,shipping)}
}
