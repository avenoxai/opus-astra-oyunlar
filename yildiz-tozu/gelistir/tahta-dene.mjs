import fs from 'node:fs'
const dik=process.argv.includes('--dik')
const girdi=JSON.parse(fs.readFileSync('deneme/'+(dik?'mobil':'masa')+'-donus.json')).girdi.filter(e=>e.t<11.1)
function yol(t,n) {
  if(!dik) girdi.push({t:t-.31,fare:n[0]})
  const ekle=(t,x,y)=>girdi.push({t,...(dik?{dokun:[x,y]}:{fare:[x,y]})})
  ekle(t,...n[0])
  if(!dik)girdi.push({t:t+.004,basili:true})
  for(let j=1;j<n.length;j++) {
    const [x,y]=n[j-1],[u,v]=n[j]
    for(let i=1;i<=21;i++)ekle(t+=.021,x+(u-x)*i/21,y+(v-y)*i/21)
  }
  girdi.push({t:t+.092,...(dik?{kaldir:true}:{basili:false})})
}
yol(13.1,[[.755,.636],[.862,.6],[.648,.6],[.882,.65],[.66,.652],[.85,.701],[.592,.686],[.308,.776],[.12,.797]])
if(!dik)girdi.push({t:17.16,fare:[.525,.14]},{t:18.2,fare:[.748,.64]})
yol(19.95,[[.749,.642]])
yol(21.77,[dik?[.099,.058]:[.037,.064]])
fs.writeFileSync('deneme/tahta'+(dik?'-dik':'')+'.json',JSON.stringify({sure:24,girdi}))
