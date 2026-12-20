import Screen from '../../screen'
import {catalog} from '../../../lib/merchandise.mjs'
export function generateStaticParams(){return catalog.map(({sku})=>({sku}))}
export default async function Product({params}){return <Screen section="Product" sku={(await params).sku}/>}
