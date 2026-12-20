import {useState,useRef,useEffect} from 'react'
import {Picture} from './picture'
import {Icon} from './glyph'
export default function FittingRoom({items}){
 const dresses=items.filter(d=>d.dept==='Women'&&d.type==='Dresses')
 const [dress,D]=useState(dresses[0]),[file,F]=useState(null),[url,U]=useState(''),[result,R]=useState(''),[busy,B]=useState(false),[message,M]=useState(''),[consent,C]=useState(false)
 const [engine,choose]=useState('fashn'),[available,availability]=useState(null)
 const local=engine==='klein'
 useEffect(()=>{
  fetch('/api/try-on',{cache:'no-store'}).then(r=>r.json()).then(r=>availability(Boolean(r.local))).catch(()=>availability(false))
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
  F(null);U('');R('');C(false);M('');B(false)
 }
 async function run(){
  const job=new AbortController()
  controller.current=job
  B(true);R('');M('')
  try{
   const r=await fetch('/api/try-on?engine='+engine+'&sku='+encodeURIComponent(dress.sku),{method:'POST',headers:{'x-luma-consent':'yes'},body:file,signal:job.signal})
   if(!r.ok){const data=await r.json();if(!job.signal.aborted)M(data.error);return}
   const blob=await r.blob()
   if(!job.signal.aborted)R(URL.createObjectURL(blob))
  }catch{if(!job.signal.aborted)M('Could not connect. Check your connection and try again.')}
  finally{if(controller.current===job)B(false)}
 }
 if(!dress)return <main>No dresses available.</main>
 return <main className="studio"><h2>Virtual fitting room</h2>
 <section className="fitgrid"><div className="portrait">
 {url?<img src={result||url} alt={result?'Generated dress preview':'Your original photo'}/>:<Picture d={dress}/>}
 {busy&&<div role="status"><Icon name="star"/>Creating your look… {local?'Local CPU generation can take several minutes.':'Shared GPU queues can take a couple of minutes.'}</div>}
 </div><div>
 <strong>SELECT A DRESS</strong><h3>{dress.name}</h3>
 <div className="swatches">{dresses.map(d=><button key={d.sku} aria-label={d.name} aria-pressed={dress.sku===d.sku} disabled={busy} onClick={()=>{D(d);R('');M('')}}><Picture d={d}/></button>)}</div>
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
 <label className="agree"><input type="checkbox" disabled={busy} checked={consent} onChange={e=>C(e.target.checked)}/>{local?'I agree to process my photo on the store server. Temporary images are removed after processing.':'I agree to send my photo to the public FASHN VTON 1.5 demo on Hugging Face. The provider may retain files. Use a non-sensitive photo.'}</label>
 <button className="primary" disabled={!file||busy||!consent||(local&&!available)} onClick={run}><Icon name="star"/>{busy?'Generating…':'Generate my look'}</button>
 {message&&<div role="alert" className="fitError">{message}{message.includes("HF_TOKEN")&&<p><a href="https://huggingface.co/settings/tokens" target="_blank" rel="noreferrer">Hugging Face token settings</a> · Add a read token to .env.local and restart the server. Never enter it on this page.</p>}</div>}
 {file&&<button className="secondary" onClick={clear}>{busy?'Cancel and clear local photo':'Clear local images'}</button>}
 {result&&<a download="luma-look.jpg" className="secondary" href={result}>Download preview</a>}
 <p>AI may change details. Use the size chart to check fit. Clearing removes local previews only.</p>
 <a href={'/products/'+dress.sku}>View dress and sizes</a>
 </div></section></main>
}
