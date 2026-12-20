export function Picture({d}){
 const n=d.sheet==='looks'?2:3
 return <div role="img" aria-label={d.name} className="picture" style={{backgroundImage:'url(/'+d.sheet+'.png)',backgroundSize:n*100+'% '+n*100+'%',backgroundPosition:(d.tile%n)*100/(n-1)+'% '+Math.floor(d.tile/n)*100/(n-1)+'%'}}/>
}
