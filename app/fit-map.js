import {displayRow,fitZones} from '../lib/size-zones.mjs'

export default function FitMap({match,selected}){
 const row=displayRow(match,selected)
 const zones=fitZones(row)
 const paths=[
  'M18 12L32 6Q40 22 48 6L62 12 59 39H21Z',
  'M21 41H59L56 61H24Z',
  'M24 63H56Q68 79 68 97H12Q12 79 24 63Z'
 ]
 return <div className="fitMap">
  <b>{selected?'Selected size':match.best?'Best match':'Closest for comparison'} · {row.size}{!row.available?' · Sold out':''}</b>
  <div className="zoneGrid">
   <svg viewBox="0 0 80 104" aria-hidden="true">{zones.map((z,i)=><path key={z.area} d={paths[i]} data-fit={z.label}/>)}</svg>
   <div>{zones.map(z=><div key={z.area} className="zoneLine">
    <span>{z.area}</span><b data-fit={z.label}>{z.label}</b>
    <span>{z.gap>0?'+':''}{z.gap} cm</span>
   </div>)}</div>
  </div>
  <p>Centimetres show dress minus body measurements. Choose another size above to compare.</p>
 </div>
}
