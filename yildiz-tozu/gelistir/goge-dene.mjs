import fs from 'node:fs'
const dik=process.argv.includes('--dik')
const girdi=JSON.parse(fs.readFileSync('deneme/'+(dik?'mobil':'masa')+'-donus.json')).girdi.filter(p=>p.t<17)
const yaz=(t,o)=>girdi.push({t:+t.toFixed(5),...o})
function ciz(t,s,f){
  const n=Math.max(1,Math.ceil(56*s))
  for(let j=0;j<=n;j++){
    const v=j/n,p=f(v*v*(3.-2*v))
    if(!dik&&!j)yaz(t-.248,{fare:p})
    yaz(t+v*s,{[dik?'dokun':'fare']:p})
    if(!dik&&!j)yaz(t+.001,{basili:true})
  }
  yaz(t+s+.012,dik?{kaldir:true}:{basili:false})
}
const tik=(t,x,y)=>ciz(t,.065,()=>[x,y])
tik(18.1,.5,.894)
ciz(20.02,3.15,u=>{
  const a=u*2*Math.PI
  return [.5+(dik?.387:.325)*Math.sin(a),.438+(dik?.109:.18)*Math.sin(2*a)]
})
if(!dik)yaz(23.47,{fare:[.096,.679]})
tik(27.08,.5,.914)
ciz(27.89,.94,u=>[.5,.196+.46*u])
if(!dik)yaz(29.06,{fare:[.116,.725]})
tik(30.32,.5,.914)
ciz(31.07,1.32,u=>[.18+u*.653,.722+.045*Math.sin(9*u)])
tik(33.72,dik?.781:.915,dik?.058:.065)
tik(34.94,dik?.099:.038,dik?.058:.065)
tik(36.63,.5,.894)
ciz(38.3,1.22,u=>[.28+u*.39,.222+.044*Math.sin(6.28*u)])
tik(40.67,dik?.099:.038,dik?.058:.065)
fs.writeFileSync('deneme/goge'+(dik?'-dik':'')+'.json',JSON.stringify({sure:42.5,girdi}))
