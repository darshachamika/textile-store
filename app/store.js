"use client"
import {useState,useEffect} from 'react'
import {Icon} from './glyph'
import Account from './customer'
import Checkout from './checkout-form'
import History from './history'
import Listing from './listing'
import Product from './product'
import Basket from './basket'
const departments=['Shop all','New arrivals','Dresses','Women','Men','Kids','Accessories','Beauty']
export default function Store({section,items,sku}){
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
 const props={section,cart,B,items,heart,wish,ready}
 return <>
 <header><a className="logo" href="/">LUMA</a>
 <nav>{departments.map(t=><a aria-current={t===section?'page':undefined} key={t} href={'/'+(t==='Shop all'?'shop':t.toLowerCase().replace(' ','-'))}>{t}</a>)}</nav>
 <div className="tools"><a href="/account">Account</a><a aria-label="Search" href="/search"><Icon name="search"/></a><a aria-label="Wishlist" href="/wishlist"><Icon name="heart" on={wish.length>0}/></a><a aria-label="Bag" href="/cart"><Icon name="bag"/><small>{cart.reduce((n,l)=>n+l.qty,0)}</small></a></div></header>
 {['My account','Register','Login','Address book'].includes(section)?<Account section={section}/>:section==='Checkout'?<Checkout {...props}/>:['Orders','Track order','Order confirmation'].includes(section)?<History section={section}/>:section==='Product'?<Product {...props} d={items.find(d=>d.sku===sku)}/>:section==='Shopping bag'?<Basket {...props}/>:<Listing {...props}/>}
 <footer><a href="/shop">All products</a><a href="/wishlist">Wishlist</a><span>Luma · Sri Lanka · Demo store</span></footer>
 </>
}
