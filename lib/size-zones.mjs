import {areas} from './size-chart.mjs'
export function fitZones(row){
 return areas.map(area=>({
  area,
  label:row.tight.includes(area)?'Tight':row.loose.includes(area)?'Loose':'In range',
  gap:row.room[area]
 }))
}
export function displayRow(match,selected){
 return match.rows.find(r=>r.size===selected)??match.best??
  match.rows.reduce((a,b)=>a.score<=b.score?a:b)
}
