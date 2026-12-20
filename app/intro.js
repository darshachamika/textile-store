"use client"
import {useEffect,useState} from 'react'
import {Sun} from './chrome'
export default function Intro(){
 const [visible,show]=useState(false)
 useEffect(()=>{
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
  try{if(sessionStorage.getItem('lumaIntro'))return}catch{}
  show(true)
  const timer=setTimeout(()=>show(false),2100)
  return ()=>clearTimeout(timer)
 },[])
 useEffect(()=>{if(visible)try{sessionStorage.setItem('lumaIntro','seen')}catch{}},[visible])
 if(!visible)return null
 return <button className="intro" aria-label="Skip Luma introduction" onClick={()=>show(false)}><Sun/><span>LUMA</span><i/></button>
}
