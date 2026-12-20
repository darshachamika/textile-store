import {additions} from './collections.mjs'
import {samples} from './catalog.mjs'
const details=[
 ['Amara Linen Dress','Red','Women','Dresses',6950],['Sage Button Midi','Sage','Women','Dresses',6250],['Noir Satin Slip','Black','Women','Dresses',7490],['Lemon Wrap Dress','Yellow','Women','Dresses',5890],
 ['Indigo Floral Maxi','Navy','Women','Dresses',6800],['Rose Cocktail Mini','Pink','Women','Dresses',5300],['Oxford Shirt Dress','Blue','Women','Dresses',4950],['Pearl Lace Gown','Ivory','Women','Dresses',15900],
 ['Clay Drape Saree','Terracotta','Women','Sarees',7850,['One size']],['Ella Cotton Blouse','White','Women','Tops',3150],['Cocoa Wide Leg','Brown','Women','Trousers',4900],['Weekend Denim Skirt','Blue','Women','Skirts',3500],['Studio Set','Lavender','Women','Activewear',5200],
 ['Galle Oxford Shirt','Blue','Men','Shirts',4250],['Essential Polo','Black','Men','Polos',2990],['Classic Chinos','Khaki','Men','Trousers',5100,['30','32','34','36']],
 ['Dino Tee','Blue','Kids','T-shirts',1490,['2Y','4Y','6Y']],['Blossom Dress','Pink','Kids','Dresses',2590,['2Y','4Y','6Y']],['Cloud Sleepsuit','Cream','Kids','Baby',1890,['0–3M','3–6M','6–9M']],
 ['Cinnamon Tote','Tan','Accessories','Bags',5950,['One size']],['Dune Slingbacks','Beige','Accessories','Shoes',6250,['36','37','38','39','40']],['Amber Coast','Amber','Beauty','Fragrance',4550,['50 ml']]
]
export const catalog=details.map(([name,color,dept,type,p,sizes],i)=>({
 sku:samples[i]?.sku??'LUMA-'+(100+i), name,color,dept,type,priceMinor:p*100,currency:'LKR',active:true,
 sizes:sizes??['XS','S','M','L','XL'],sheet:i<4?'looks':i<13?'women':'edit',tile:i<4?i:(i-4)%9
})).concat(additions)
export function select(items,section){
 if(section==='Girls')return items.filter(d=>d.dept==='Kids'&&['Dresses','Sarees'].includes(d.type))
 if(section==='Sarees')return items.filter(d=>d.type==='Sarees')
 if(section==='New arrivals')return items.filter(d=>additions.some(a=>a.sku===d.sku))
 return items.filter(d=>section==='Dresses'?d.type==='Dresses':section==='New arrivals'?d.tile<4:section==='Shop all'||section==='Search'||section==='Wishlist'||d.dept===section)
}
export const money=n=>'Rs. '+(n/100).toLocaleString('en-US')
