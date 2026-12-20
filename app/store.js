"use client"
import {useState,useEffect} from 'react'
import {Icon} from './glyph'
import FittingRoom from './fitting-room'
import Service from './service'
import Measurements from './measurements'
import AuthPanel from './auth-panel'
import Offer from './offer'
import Account from './customer'
import Checkout from './checkout-form'
import History from './history'
import Listing from './listing'
import Product from './product'
import Basket from './basket'
import {Header,Footer} from './chrome'
export default function Store({section,items,sku,offer,live,sandbox}){
 const [wish,W]=useState([]),[cart,B]=useState([]),[ready,R]=useState(false)
 useEffect(()=>{
  try{
   const [saved,bag]=JSON.parse(localStorage.luma2||'[[],[]]')
   W(saved.filter(s=>items.some(d=>d.sku===s)))
   B(bag.filter(l=>Number.isInteger(l.qty)&&l.qty>0&&items.some(d=>d.sku===l.sku&&d.sizes.includes(l.size))))
  }catch{}R(true)
 },[])
 useEffect(()=>{if(ready)try{localStorage.luma2=JSON.stringify([wish,cart])}catch{}},[wish,cart,ready])
 function heart(d){
  const active=wish.includes(d.sku)
  return <button aria-label={(active?'Unsave ':'Save ')+d.name} aria-pressed={active} onClick={()=>W(active?wish.filter(s=>s!==d.sku):[...wish,d.sku])}><Icon name="heart" on={active}/></button>
 }
 const props={section,cart,B,items,heart,wish,ready,offer,live,sandbox}
 return <>
 <Header {...props}/><Offer offer={offer} section={section}/>
 {section==='My measurements'?<Measurements/>:section==='Virtual try-on'?<FittingRoom items={items}/>:["About Luma","Shipping","Returns & exchanges","Privacy","Terms","Size guide","Frequently asked questions","Contact","Admin","Admin inventory","Admin orders","Admin support"].includes(section)?<Service {...props}/>:['Login','Register'].includes(section)?<AuthPanel register={section==='Register'}/>:['My account','Address book'].includes(section)?<Account {...props}/>:section==='Checkout'?<Checkout {...props}/>:['Orders','Track order','Order confirmation'].includes(section)?<History {...props}/>:section==='Product'?<Product {...props} d={items.find(d=>d.sku===sku)}/>:section==='Shopping bag'?<Basket {...props}/>:<Listing {...props}/>}
 <Footer/>
 </>
}
