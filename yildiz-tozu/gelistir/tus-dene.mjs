import fs from 'node:fs'
const girdi=JSON.parse(fs.readFileSync('deneme/goge.json')).girdi.filter(e=>e.t<17)
const yaz=(t,p)=>girdi.push({t:+t.toFixed(4),...p})
const bas=(t,k)=>{yaz(t,{bas:k});yaz(t+.093,{birak:k})}
const nokta=(t,x,y)=>{yaz(t-.15,{fare:[x,y]});yaz(t,{basili:true});yaz(t+.115,{basili:false})}
nokta(17.11,.963,.063)
nokta(18.135,.5,.894)
bas(19.62,'Space')
bas(20.34,'Space')
for(let j=0;j<50;j++){
  const v=j/49
  yaz(21+.93*v,{fare:[.28+.49*v,.44+.09*Math.sin(v*6.28)]})
  if(!j)yaz(21.001,{basili:true})
}
yaz(21.95,{basili:false})
bas(22.55,'KeyZ')
nokta(23.48,.31,.57)
bas(24.44,'KeyR')
bas(25.36,'Escape')
bas(26.23,'KeyM')
nokta(27.35,.743,.782)
bas(29.27,'Escape')
yaz(30.22,{fare:[.172,.52]})
fs.writeFileSync('deneme/tus.json',JSON.stringify({sure:31.4,girdi}))
