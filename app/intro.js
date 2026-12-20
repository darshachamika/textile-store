"use client"
import {useEffect,useState} from 'react'
import {Sun} from './chrome'
export default function Intro(){
 const [visible,show]=useState(false)
 useEffect(()=>{
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const navigation=performance.getEntriesByType('navigation')[0]
  if(location.pathname!=='/'&&navigation?.type!=='reload'&&document.referrer.startsWith(location.origin+'/'))return
  show(true)
  const timer=setTimeout(()=>show(false),3200)
  const skip=e=>{if(e.key==='Escape'||e.key==='Tab')show(false)}
  document.addEventListener('keydown',skip)
  return ()=>{clearTimeout(timer);document.removeEventListener('keydown',skip)}
 },[])
 if(!visible)return null
 return <button className="intro" aria-label="Skip Luma introduction" onClick={()=>show(false)}><Sun/><span>LUMA</span><i/><small>Skip intro</small></button>
}
