import {useEffect,useRef,useState} from 'react'
import {Icon} from './glyph'
export default function Offer({offer,section}){
 const ref=useRef(null)
 const [claimed,setClaimed]=useState(false)
 useEffect(()=>{
  if(!offer||section!=='Home')return
  try{if(sessionStorage.getItem(offer.code)||localStorage.lumaOffer===offer.code)return}catch{}
  const timer=setTimeout(()=>{
   if(!ref.current||document.querySelector('dialog[open]'))return
   ref.current.showModal()
   try{sessionStorage.setItem(offer.code,'seen')}catch{}
  },21000)
  return ()=>clearTimeout(timer)
 },[offer,section])
 if(!offer)return null
 function claim(){
  try{localStorage.lumaOffer=offer.code;setClaimed(true)}catch{ref.current.close()}
 }
 return <dialog className="perk" aria-labelledby="offer-heading" ref={ref}>
  <button className="dismiss" aria-label="Close offer" onClick={()=>ref.current.close()}><Icon name="close"/></button>
  <div className="perkArt"/>
  <section><strong>LUMA EXCLUSIVE</strong><h2 id="offer-heading">{offer.percent}% off</h2>
  <p>{claimed?'Your offer is saved for checkout.':'Use '+offer.code+' on every item in your bag.'}</p>
  <p>Applies to merchandise only. Delivery is excluded.</p>
  <button className="primary" onClick={claimed?()=>ref.current.close():claim}>{claimed?'Continue shopping':'Apply '+offer.code}</button>
  {!claimed&&<button className="later" onClick={()=>ref.current.close()}>Maybe later</button>}</section>
 </dialog>
}
