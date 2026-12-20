import {useState,useEffect} from 'react'
export async function call(action,fields={}){
 try{
  const r=await fetch('/api/store',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...fields,action})})
  return await r.json()
 }catch{return {error:'The store server is unavailable.'}}
}
export default function Account({section}){
 const [profile,P]=useState(),[msg,M]=useState(''),[busy,H]=useState(false)
 useEffect(()=>{call('me').then(r=>{P(r.user||null);M(r.error)})},[])
 async function submit(e){
  e.preventDefault()
  H(true)
  const r=await call('profile',Object.fromEntries(new FormData(e.target)))
  H(false)
  M(r.error||'Profile saved.')
 }
 return <main className="box"><h2>{section}</h2>
 {profile?<><p><a href="/account/measurements">My measurements</a> · <a href="/orders">My orders</a> · <a href="/wishlist">Wishlist</a> · <a href="/account/addresses">Address book</a></p>
 <form onSubmit={submit}>
 <label>Full name<input name="name" required maxLength={120} defaultValue={profile.name}/></label>
 <p>{profile.email}</p><details><summary>Account ID</summary>{profile.id}</details>
 <label>Default delivery address<input name="address" autoComplete="street-address" defaultValue={profile.address} maxLength={300}/></label>
 <button disabled={busy} className="primary">Save profile</button>
 <button type="button" onClick={async()=>{const r=await call('logout');if(r.error)M(r.error);else location.assign('/')}}>Sign out</button>
 </form></>:profile===null?<><a className="primary" href="/login">Sign in</a><a className="secondary" href="/register">Create account</a></>:<p>Loading profile…</p>}
 <p role="status">{msg}</p></main>
}
