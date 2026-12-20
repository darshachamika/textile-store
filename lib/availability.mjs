export function failureKind(error){
 const codes=[error?.code,error?.cause?.code]
 if(codes.includes(18)||/authentication failed|bad auth/i.test(error?.message||''))return 'authentication'
 if(error?.name==='MongoParseError'||error?.name==='MongoInvalidArgumentError')return 'configuration'
 if(codes.some(code=>['ENOTFOUND','EAI_AGAIN','ESERVFAIL'].includes(code)))return 'dns'
 if(error?.name==='MongoServerSelectionError'||error?.name==='MongoNetworkTimeoutError')return 'connection'
 return 'unavailable'
}
export async function readInventory(database,catalog,live){
 try{
  const db=await database()
  const query={sku:{$in:catalog.map(d=>d.sku)}}
  const [rows,stock]=await Promise.all([
   db.collection('products').find(query,{projection:{_id:0,sku:1,name:1,priceMinor:1,sizeChart:1,sizes:1,active:1}}).toArray(),
   db.collection('inventory').find(query,{projection:{_id:0,sku:1,size:1,available:1}}).toArray()
  ])
  const items=catalog.map(d=>{
   const record=rows.find(r=>r.sku===d.sku)
   const product={...d,...record}
   const unavailable=product.sizes.filter(size=>{
    const entry=stock.find(s=>s.sku===d.sku&&s.size===size)
    return live?(!record||!entry||entry.available<1):entry?.available===0
   })
   return {...product,unavailable}
  }).filter(d=>d.active)
  return {items,offline:false}
 }catch(e){
  console.error('Store inventory unavailable',failureKind(e))
  return {items:catalog.filter(d=>d.active).map(d=>({...d,unavailable:d.sizes})),offline:true}
 }
}
