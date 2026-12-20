import {database} from '../../../lib/db.mjs'
import {config,validNotice} from '../../../lib/payhere.mjs'
export async function POST(req){
 if(!req.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded'))return new Response(null,{status:415})
 const data=Object.fromEntries(new URLSearchParams(await req.text()))
 if(!validNotice(data,config()))return new Response(null,{status:403})
 const status={'2':'Paid','0':'Pending','-1':'Cancelled','-2':'Failed','-3':'Charged back'}[data.status_code]
 const allowed=status==='Charged back'?{}:status==='Paid'?{status:{$ne:'Charged back'}}:{status:'Pending'}
 const db=await database()
 await db.collection('sandboxPayments').updateOne({_id:data.order_id,amount:data.payhere_amount,...allowed},{$set:{status,updatedAt:new Date()}})
 return new Response('OK')
}
