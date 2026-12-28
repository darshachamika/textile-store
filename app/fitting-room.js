import {useState,useRef,useEffect} from 'react'
import {category} from '../lib/collections.mjs'
import {Picture} from './picture'
import {Icon} from './glyph'
export default function FittingRoom({items}){
 const frame=useRef(null)
 const dresses=items.filter(category)
 const [filter,filterBy]=useState('All')
 const choices=dresses.filter(d=>filter==='All'||d.dept===filter||d.type===filter)
 const [dress,D]=useState(dresses[0]),[file,F]=useState(null),[url,U]=useState(''),[result,R]=useState(''),[busy,B]=useState(false),[message,M]=useState(''),[consent,C]=useState(false)
 const [engine,choose]=useState('fashn'),[available,availability]=useState(null)
 const [status,setStatus]=useState(null),[backup,allowBackup]=useState(false),[provider,showProvider]=useState('')
 function refresh(){
  fetch('/api/try-on',{cache:'no-store'}).then(r=>r.json()).then(r=>{setStatus(r);availability(Boolean(r.local))}).catch(()=>setStatus({error:'Unable to check preview allowance.'}))
 }
 const local=engine==='klein'
 useEffect(()=>{
  refresh()
 },[])
 const controller=useRef(null),input=useRef(null)
 useEffect(()=>{
  const sku=new URLSearchParams(location.search).get('sku')
  D(dresses.find(d=>d.sku===sku)||dresses[0])
  return ()=>controller.current?.abort()
 },[])
 useEffect(()=>()=>{if(url)URL.revokeObjectURL(url)},[url])
 useEffect(()=>()=>{if(result)URL.revokeObjectURL(result)},[result])
 function clear(){
  controller.current?.abort()
  controller.current=null
  input.current.value=''
  allowBackup(false);F(null);U('');R('');C(false);M('');B(false)
 }
 async function run(){
  const job=new AbortController()
  controller.current=job
  B(true);R('');M('')
  frame.current?.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  try{
   const r=await fetch('/api/try-on?engine='+engine+'&sku='+encodeURIComponent(dress.sku),{method:'POST',headers:{'x-luma-consent':'yes','x-luma-backup':!local&&backup?'yes':'no'},body:file,signal:job.signal})
   if(!r.ok){const data=await r.json();if(!job.signal.aborted)M(data.error);return}
   const blob=await r.blob()
   const next=URL.createObjectURL(blob)
   const preview=new Image()
   preview.src=next
   try{await preview.decode()}catch{URL.revokeObjectURL(next);throw new Error('decode')}
   if(job.signal.aborted)URL.revokeObjectURL(next)
   if(!job.signal.aborted){showProvider(r.headers.get('X-Luma-Provider'));R(next)}
  }catch{if(!job.signal.aborted)M('Could not connect. Check your connection and try again.')}
  finally{if(controller.current===job)allowBackup(false);refresh();if(controller.current===job)B(false)}
 }
 if(!dress)return <main>No clothing available.</main>
 return <main className="studio"><h2>Virtual fitting room</h2>
 <section className="fitgrid"><div className="portrait" ref={frame}>
 {url?<img key={result||url} className={result?'lookReady':''} src={result||url} alt={result?'Generated outfit preview':'Your original photo'}/>:<Picture d={dress}/>}
 {result&&<div key={'silk'+result} className="silkExit" aria-hidden="true"/>}
 {busy&&<LookProgress dress={dress}/>}
 </div><div>
 <label>Browse clothing<select disabled={busy} value={filter} onChange={e=>{const k=e.target.value;filterBy(k);D(dresses.find(d=>k==='All'||d.dept===k||d.type===k));R('');M('')}}>{['All','Women','Men','Kids','Dresses','Sarees'].map(k=><option key={k}>{k}</option>)}</select></label><h3>{dress.name}</h3>
 <div className="swatches">{choices.map(d=><button key={d.sku} aria-label={d.name} aria-pressed={dress.sku===d.sku} disabled={busy} onClick={()=>{D(d);R('');M('')}}><Picture d={d}/></button>)}</div>
 {dress.dept==='Kids'&&<p>Preview the style on an adult photo only. This cannot predict a child’s fit.</p>}
 <div role="status">{!status?'Checking daily allowance…':status.error||(!status.usage?<p><a href="/login">Sign in</a> to generate a preview.</p>:<p><strong>{status.usage.remaining} of {status.usage.limit} previews left today</strong> · Resets at midnight in Sri Lanka</p>)}</div>
 {result&&provider&&<p>Generated with {provider}</p>}
 <label>Try-on model
 <select disabled={busy} value={engine} onChange={e=>{clear();choose(e.target.value)}}>
 <option value="fashn">FASHN VTON 1.5 · Hugging Face</option>
 <option value="klein">FLUX.2 Klein 4B · Local server</option>
 </select></label>
 {local&&<p role="status">{available===null?'Checking installation…':available?'Local files detected. No cloud token required.':'Local engine not installed. See the setup guide in docs/KLEIN.md. No cloud fallback.'}</p>}
 <p>Use your own front-facing, full-length adult photo in good light. Choose a JPEG, PNG or WebP under 10 MB.</p>
 <label className="secondary">Choose photo<input ref={input} type="file" disabled={busy||(local&&!available)} accept="image/png,image/jpeg,image/webp" onChange={e=>{
   const f=e.target.files[0];if(!f)return
   clear()
   if(f.size>10485760)return M('Choose a smaller photo.')
   F(f);U(URL.createObjectURL(f))
 }}/></label>
 <label className="agree"><input type="checkbox" disabled={busy} checked={consent} onChange={e=>C(e.target.checked)}/>{local?'I agree to process my photo on the store server. Temporary images are removed after processing.':'I agree to send my photo to the public FASHN VTON 1.5 service on Hugging Face. The provider may retain files. Use a non-sensitive photo.'}</label>
 {!local&&status?.backup&&<label className="agree"><input type="checkbox" checked={backup} disabled={busy} onChange={e=>allowBackup(e.target.checked)}/>If Hugging Face runs out of quota, I agree to send my photo to FASHN Direct for this preview.</label>}
 <button className="primary" disabled={!status?.usage?.remaining||!file||busy||!consent||(local&&!available)} onClick={run}><Icon name="star"/>{busy?'Creating your look…':message&&file?'Try again':'Generate my look'}</button>
 {message&&<div role="alert" className="fitError">{message}{message.includes("HF_TOKEN")&&<p><a href="https://huggingface.co/settings/tokens" target="_blank" rel="noreferrer">Hugging Face token settings</a> · Add a read token to .env.local and restart the server. Never enter it on this page.</p>}</div>}
 {file&&<button className="secondary" onClick={clear}>{busy?'Cancel and clear local photo':'Clear local images'}</button>}
 {result&&<a download="luma-look.jpg" className="secondary" href={result}>Download preview</a>}
 <p>AI may change details. Use the size chart to check fit. Clearing removes local previews only.</p>
 <a href={'/products/'+dress.sku}>View item and sizes</a>
 </div></section></main>
}

const outlines={
 tops:'M38 22L21 29 10 47 24 54 30 44V79H70V44L76 54 90 47 79 29 62 22Q50 43 38 22Z',
 bottoms:'M29 34H71L77 91H56L50 52 44 91H23Z M29 40H71',
 skirt:'M33 34H67L83 84Q50 93 17 84Z M32 40H68',
 dress:'M38 17L27 22 36 48 16 86Q50 95 84 86L64 48 73 22 62 17 50 34Z M36 48H64L41 24 M62 48Q52 62 51 79'
}
function LookProgress({dress}){
 const shape=dress.type==='Skirts'?'skirt':category(dress)
 return <div className="lookStage">
  <div aria-hidden="true" className="lookArt">
   <div className="lookMini"><Picture d={dress}/></div>
   <div className="lookScan"/>
   <svg className="lookThread" viewBox="0 0 100 100" fill="none">
    <path d={outlines[shape]||outlines.dress} pathLength="1" strokeLinecap="round" strokeLinejoin="round"/>
   </svg>
   <div className="lookSilk"><i/><i/><i/></div>
  </div>
  <div role="status" className="lookStatus">Creating your look<span aria-hidden="true"><i/><i/><i/></span></div>
 </div>
}
