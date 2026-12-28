"use client"
import {useRef} from 'react'
import {Icon} from './glyph'
const groups=[
 ['Shop',[['All products','shop'],['New arrivals','new-arrivals'],['Dresses','dresses'],['Women','women'],['Men','men'],['Kids','kids'],['Girls','girls'],['Sarees','sarees'],['Accessories','accessories'],['Beauty','beauty']]],
 ['My Luma',[['Virtual try-on','try-on'],['My account','account'],['My measurements','account/measurements'],['Saved styles','wishlist'],['Shopping bag','cart'],['My orders','orders']]],
 ['Customer care',[['Track an order','tracking'],['Size guide','size-guide'],['Delivery','shipping'],['Returns & exchanges','returns'],['FAQs','faq'],['Contact us','contact']]]
]
export function Sun(){
 return <svg className="sun" aria-hidden="true" viewBox="0 0 64 40" fill="none" stroke="currentColor" strokeWidth="1.5">
 {Array.from({length:17},(_,i)=><path key={i} d={'M32 20V'+(i%2?8:3)} transform={'rotate('+(i*11.25-90)+' 32 33)'}/>)}
 <path d="M23 33a9 9 0 0 1 18 0M2 33h60M15 38h34"/>
 </svg>
}
export function Header({section,cart,wish}){
 const menu=useRef(null)
 const links=groups[0][1].map(([title,path])=><a key={path} href={'/'+path} aria-current={(title===section||path==='shop'&&section==='Shop all')?'page':undefined}>{title}</a>)
 return <>
 <header className="mast">
 <button className="menuKey" aria-label="Open shop menu" onClick={()=>menu.current.showModal()}><svg viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.6"><path d="M2 6H22M2 12H22M2 18H17"/></svg></button>
 <a href="/" className="logo"><Sun/>LUMA</a>
 <nav aria-label="Departments">
 {['new-arrivals','women','men','kids','try-on'].map((path,i)=>
 <a key={path} href={'/'+path} aria-current={section===['New arrivals','Women','Men','Kids','Virtual try-on'][i]?'page':undefined}>{['New In','Women','Men','Kids','AI Try-On'][i]}</a>)}
 </nav>
 <div className="tools"><a href="/search" aria-label="Search"><Icon name="search"/></a><a href="/account" aria-label="My account" className="profileLink"><Icon name="user"/></a><a aria-label="Wishlist" href="/wishlist"><Icon name="heart" on={wish.length>0}/></a><a aria-label="Shopping bag" href="/cart"><Icon name="bag"/><small>{cart.reduce((n,l)=>n+l.qty,0)}</small></a></div>
 </header>
 <dialog ref={menu} className="mobileMenu" aria-label="Shop menu"><div className="line"><span className="logo">LUMA</span><button aria-label="Close menu" onClick={()=>menu.current.close()}><Icon name="close"/></button></div>
 <a href="/try-on"><Icon name="star"/>Virtual try-on</a>{links}<a href="/account">My account</a><a href="/tracking">Track order</a><a href="/contact">Contact us</a></dialog>
 </>
}
export function Footer(){
 return <footer className="coastal">
 <section><div className="signature"><Sun/><a href="/" className="logo">LUMA</a><p>Colombo · Sri Lanka</p><a href="/try-on" className="studioLink"><Icon name="star"/>Virtual fitting room</a></div>
 {groups.map(([title,links])=><div key={title}><strong>{title}</strong>{links.map(([label,path])=><a key={path} href={'/'+path}>{label}</a>)}</div>)}</section>
 <div className="legal"><span>© {new Date().getFullYear()} Luma · Sri Lanka</span><a href="/about">About</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a><button onClick={()=>window.scrollTo(0,0)}>Back to top</button></div>
 </footer>
}
