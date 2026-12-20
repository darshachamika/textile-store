import {useState} from 'react'
import {call} from './customer'
export default function AuthPanel({register}){
 const [visible,toggle]=useState(false),[error,E]=useState(''),[busy,B]=useState(false)
 async function submit(e){
  e.preventDefault()
  if(busy)return
  const form=new FormData(e.currentTarget)
  if(register&&form.get('password')!==form.get('confirm'))return E('Those passwords do not match.')
  E('');B(true)
  const data=await call(register?'register':'login',{name:form.get('name'),email:form.get('email'),password:form.get('password')})
  if(data.signedIn){location.replace('/account');return}
  E(data.error||'Could not sign in. Please try again.');B(false)
 }
 return <main className="authPage"><div className="authArt" aria-hidden="true"/>
 <section><strong>MY LUMA</strong><h2>{register?'Create an account':'Welcome back'}</h2>
 <p>{register?'Keep your measurements and orders together.':'Sign in to see your orders and saved measurements.'}</p>
 <form onSubmit={submit}>
 {register&&<label>Full name<input name="name" autoComplete="name" maxLength={120} required/></label>}
 <label>Email address<input type="email" name="email" autoComplete="email" maxLength={120} required/></label>
 <label>Password<span className="passField"><input type={visible?'text':'password'} name="password" autoComplete={register?'new-password':'current-password'} minLength={12} maxLength={128} required/><button type="button" onClick={()=>toggle(!visible)}>{visible?'Hide':'Show'}</button></span></label>
 {register&&<><p>Choose 12–128 characters.</p><label>Confirm password<input type={visible?'text':'password'} name="confirm" autoComplete="new-password" required/></label><p>Review our <a href="/privacy">privacy policy</a> and <a href="/terms">terms</a>.</p></>}
 {error&&<p role="alert">{error}</p>}
 <button disabled={busy} className="primary">{busy?'Please wait…':register?'Create account':'Sign in'}</button>
 </form>
 <p>{register?'Already a member? ':'New to Luma? '}<a href={register?'/login':'/register'}>{register?'Sign in':'Create an account'}</a></p>
 </section></main>
}
