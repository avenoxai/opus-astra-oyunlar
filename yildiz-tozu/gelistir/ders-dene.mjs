import fs from 'node:fs'
const cizim=JSON.parse(fs.readFileSync('deneme/masa-donus.json')).girdi
const halka=JSON.parse(fs.readFileSync('deneme/tukendi.json')).girdi
const girdi=cizim.filter(e=>e.t<11.1)
function tik(t,x,y){
  girdi.push({t:t-.154,fare:[x,y]},{t,basili:true},{t:t+.059,basili:false})
}
tik(15.9,.743,.782)
for(const e of halka)if(e.t<5)girdi.push({...e,t:e.t+16.08})
tik(22.51,.037,.127)
tik(26.04,.743,.782)
for(const e of halka)if(e.t>=5)girdi.push({...e,t:e.t+21.74})
fs.writeFileSync('deneme/iki-ders.json',JSON.stringify({sure:39,girdi}))
