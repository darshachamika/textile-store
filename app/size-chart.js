import {useState} from 'react'
import {areas,getChart,parseChart,stretchTypes} from '../lib/size-chart.mjs'
import {call} from './customer'

export function SizeTable({chart}){
 return <div className="chartWrap">
  <table><caption>{chart.sample?'Example chart':'Garment measurements'} · cm</caption>
   <thead><tr><th>Size</th>{areas.map(k=><th key={k}>{k}</th>)}</tr></thead>
   <tbody>{chart.rows.map(row=><tr key={row.size}><th>{row.size}</th>{areas.map(k=><td key={k}>{row[k]}</td>)}</tr>)}</tbody>
  </table>
  <p>Fabric stretch · {chart.stretch}. Full garment circumferences measured without stretching.</p>
 </div>
}

export function ChartEditor({item}){
 const [chart,setChart]=useState(()=>getChart(item))
 const [busy,setBusy]=useState(false)
 const [status,setStatus]=useState('')
 async function save(e){
  e.preventDefault()
  const form=new FormData(e.currentTarget)
  const rows=item.sizes.map(size=>({size,...Object.fromEntries(areas.map(k=>[k,form.get(size+'-'+k)]))}))
  const value=parseChart({stretch:form.get('stretch'),rows},item.sizes)
  if(!value)return setStatus('Check all three measurements for every size.')
  await update(value)
 }
 async function update(value){
  setBusy(true)
  const result=await call('saveSizeChart',{sku:item.sku,chart:value})
  setBusy(false)
  if(result.error)return setStatus(result.error)
  setChart(result.chart)
  setStatus(result.chart?'Size chart published.':'Size chart removed. Recommendations are off.')
 }
 return <details className="chartEditor"><summary>Dress size chart · {chart?.sample?'Example':chart?'Published':'Missing'}</summary>
  <form key={JSON.stringify(chart)} onSubmit={save} onChange={()=>setStatus('')}>
   <p>Measure the finished dress in centimetres. Double flat widths to get full circumferences. Use the stretch of the least flexible fitted area, including the lining.</p>
   <label>Fabric stretch<select name="stretch" defaultValue={chart?.stretch}>{stretchTypes.map(s=><option key={s}>{s}</option>)}</select></label>
   <div className="chartWrap"><table><thead><tr><th>Size</th>{areas.map(k=><th key={k}>{k}</th>)}</tr></thead>
   <tbody>{item.sizes.map(size=><tr key={size}><th>{size}</th>{areas.map(k=><td key={k}><input aria-label={size+' '+k+' cm'} required type="number" name={size+'-'+k} min="25" max="400" step="0.1" defaultValue={chart?.rows.find(r=>r.size===size)?.[k]??''}/></td>)}</tr>)}</tbody></table></div>
   <label className="verify"><input type="checkbox" required/> I checked these values against the actual dresses.</label>
   <button className="primary" disabled={busy}>Publish size chart</button>
   {chart&&<button type="button" disabled={busy} onClick={()=>{if(confirm('Remove the chart and disable size recommendations for this dress?'))update(null)}}>Remove chart</button>}
  </form>
  <p role="status">{status}</p>
 </details>
}
