import {useState,useEffect} from 'react'
export async function call(action,fields={}){
 try{
  const r=await fetch('/api/store',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...fields,action})})
  return await r.json()
 }catch{return {error:'The store server is unavailable.'}}
}
export default function Account({section,wish,cart}){
 const [profile,P]=useState(),[msg,M]=useState(''),[busy,H]=useState(false)
 useEffect(()=>{call('me').then(r=>{P(r.user||null);M(r.error)})},[])
 async function submit(e){
  e.preventDefault()
  const data=Object.fromEntries(new FormData(e.target))
  H(true)
  const r=await call('profile',data)
  if(!r.error)P({...profile,...data})
  H(false)
  M(r.error||'Profile saved.')
 }

 if(!profile)return <main className="club"><div className="welcome"><b>My Luma</b><h2>Your wardrobe</h2><p>{msg||(profile===null?'Sign in for your orders, saved fit and delivery details.':'Loading profile…')}</p>{profile===null&&<div className="entry"><a href="/login">Sign in ↗</a><a href="/register">Create account ↗</a></div>}</div></main>
 const initials=profile.name.trim().split(/\s+/).slice(0,2).map(s=>s[0]).join('')
 return <main className="club">
 <div className="welcome"><span className="monogram">{initials}</span><b>My Luma</b><h2>Welcome, <em>{profile.name.split(' ')[0]}</em></h2><p>{profile.email}</p></div>
 <div className="shortcuts">{[['My orders','orders','Order history'],['Saved styles','wishlist',wish.length+' saved'],['Shopping bag','cart',cart.reduce((n,x)=>n+x.qty,0)+' items'],['My measurements','account/measurements','Review my fit']].map(([title,path,desc])=><a key={path} href={'/'+path}><span>↗</span>{title}<p>{desc}</p></a>)}</div>
 <div className="clubBody"><form onSubmit={submit}><h3>{section==='Address book'?'Address book':'Personal details'}</h3>
 <label>Full name<input name="name" required minLength={2} maxLength={120} defaultValue={profile.name}/></label>
 <label>Default delivery address<input name="address" autoFocus={section==='Address book'} autoComplete="street-address" defaultValue={profile.address} maxLength={300}/></label>
 <details><summary>Account ID</summary>{profile.id}</details>
 <div className="line"><button disabled={busy} className="primary">{busy?'Saving…':'Save changes'}</button>
 <button type="button" onClick={async()=>{const r=await call('logout');if(r.error)M(r.error);else location.assign('/')}}>Sign out</button></div>
 <p role="status">{msg}</p></form>
 <a className="studioCard" href="/try-on"><b>Virtual fitting room</b><h3>Try a new look ↗</h3></a></div></main>
}
