import {useState,useEffect} from 'react'
import {Picture} from './picture'
const edits=[
 ['Dresses','The coastal collection','Days in','the sun','#733821','looks',0,1],
 ['Sarees','Occasion wear','Silk in','motion','#552637','sarees',0,4],
 ['Men','The menswear edit','Off the','clock','#133e36','mens',0,4],
 ['Kids','Little favourites','Ready to','play','#653d28','junior',0,2]
]
export default function Campaign({items}){
 const [index,set]=useState(0),[paused,pause]=useState(false)
 const slides=edits.map(([title,label,line,accent,color,sheet,...tiles])=>({
  title,label,line,accent,color,photos:tiles.map(tile=>items.find(d=>d.sheet===sheet&&d.tile===tile)).filter(Boolean)
 })).filter(s=>s.photos.length)
 const count=slides.length
 useEffect(()=>{
  const media=matchMedia('(prefers-reduced-motion: reduce)')
  if(paused||count<2)return
  const timer=setInterval(()=>{
   if(!media.matches&&!document.hidden&&!document.querySelector('dialog[open]'))set(i=>(i+1)%count)
  },6000)
  return ()=>clearInterval(timer)
 },[count,paused])
 if(!count)return null
 const s=slides[index%count]
 return <section className="campaign" aria-label="Featured collections" aria-roledescription="carousel" style={{background:s.color}}>
 <div className="story" key={s.title}>
 <div className="caption"><b>{s.label}</b><h1>{s.line}<br/><em>{s.accent}</em></h1>
 <a href={'/'+s.title.toLowerCase()}>Shop {s.title.toLowerCase()} <span>↗</span></a></div>
 <div className="spread">{s.photos.map(d=><a key={d.sku} href={'/products/'+d.sku}><Picture d={d}/></a>)}</div>
 </div>
 <div className="reel">{slides.map((slide,i)=><button key={slide.title} aria-label={'Show '+slide.title} aria-pressed={i===index} onClick={()=>{set(i);pause(true)}}>0{i+1}</button>)}
 <button onClick={()=>pause(!paused)} aria-label={paused?'Play slideshow':'Pause slideshow'}>{paused?'▶':'Ⅱ'}</button></div>
 </section>
}
