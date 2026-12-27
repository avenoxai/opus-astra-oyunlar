import fs from 'node:fs'
const g=JSON.parse(fs.readFileSync('deneme/ilk.json')).girdi
function ciz(t0,d,fn) {
  for(let i=0;i<=Math.ceil(d*46);i++){
    const f=i/Math.ceil(d*46)
    g.push({t:t0+d*f,fare:fn(f)})
    if(!i)g.push({t:t0+.001,basili:true})
  }
  g.push({t:t0+d+.016,basili:false})
}
const N=Math.sin,P=Math.PI
ciz(11.5,1.9,t=>[.164+.595*t,.38+.32*t+.04*N(t*P*2)])
ciz(13.9,2.2,t=>[.5+.075*N(t*P*2),.44-.09*Math.cos(t*P*2)])
ciz(21,1.2,t=>[.175+.228*t,.41+.176*t])
ciz(23.1,1.6,t=>[.424+.3*t,.657-.025*N(3*t)])
ciz(31.7,2.4,t=>[.37-.19*t,.52+.106*N(t*P)])
ciz(36,1.4,t=>[.718-.527*t,.655-.235*t-.03*N(4*t*P)])
ciz(45.5,1.4,t=>[.163+.21*t,.46+.145*N(t*P)])
ciz(48.4,1.7,t=>[.18+.573*t,.393+.23*t])
ciz(57,1.7,t=>[.18+.27*t,.47+.184*t])
ciz(59.1,1.85,t=>[.447+.3*t,.735-.09*t])
ciz(66.7,1.63,t=>[.17+.538*t,.42+.19*t-.032*N(4*t)])
fs.writeFileSync('oyun/gosteri.json',JSON.stringify({sure:75,girdi:g}))
