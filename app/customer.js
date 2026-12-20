import {useState,useEffect} from 'react'
export async function call(action,fields={}){
 try{
  const r=await fetch('/api/store',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...fields,action})})
  return await r.json()
 }catch{return {error:'The store server is unavailable.'}}
}
export default function Account({section}){
 const register=section==='Register',auth=register||section==='Login'
 const [profile,P]=useState(),[msg,M]=useState(''),[busy,H]=useState(false)
 useEffect(()=>{if(!auth)call('me').then(r=>{P(r.user||null);M(r.error)})},[])
 async function submit(e){
  e.preventDefault()
  H(true)
  const r=await call(auth?section.toLowerCase():'profile',Object.fromEntries(new FormData(e.target)))
  H(false)
  if(r.signedIn)location.assign('/account')
  M(r.error||'Saved')
 }
 return <main className="box"><h2>{section}</h2>
 {!auth&&<p><a href="/account/measurements">My measurements</a> · <a href="/orders">My orders</a> · <a href="/wishlist">Wishlist</a> · <a href="/account/addresses">Address book</a></p>}
 {auth||profile?<form onSubmit={submit}>
 {(!auth||register)&&<label>Full name<input name="name" required maxLength={120} defaultValue={profile?.name}/></label>}
 {auth?<><label>Email<input type="email" name="email" required autoComplete="email"/></label><label>Password · 12 characters minimum<input type="password" required name="password" minLength={12} maxLength={128} autoComplete={register?'new-password':'current-password'}/></label></>:<><p>{profile.email}</p><details><summary>Account ID</summary>{profile.id}</details><label>Default delivery address<input name="address" defaultValue={profile.address} maxLength={300}/></label></>}
 <button disabled={busy} className="primary">{auth?section:'Save profile'}</button>
 {auth?<a href={register?'/login':'/register'}>{register?'Already registered? Sign in':'Create an account'}</a>:<button type="button" onClick={async()=>{const r=await call('logout');if(r.error)M(r.error);else location.assign('/')}}>Sign out</button>}
 </form>:profile===null?<a className="primary" href="/login">Sign in or register</a>:<p>Loading profile…</p>}
 <p role="status">{msg}</p></main>
}
