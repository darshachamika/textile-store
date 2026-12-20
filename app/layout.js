import './style.css'
import './shop.css'
import './sizing.css'
import './fitting.css'
import './chrome.css'
import Intro from './intro'
export const metadata={title:"LUMA | Sri Lanka",description:"Explore dresses, menswear, kidswear and accessories at Luma."}
export default function Layout({children}){
 return <html lang="en"><body><Intro/>{children}</body></html>
}
