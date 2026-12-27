// İki gök haritasını aynı sayfada tamamla, sil ve ilk derse geri dön.
import fs from 'node:fs'
const dik=process.argv.includes('--dik')
const imza=process.argv.includes('--imza')
const al=ad=>JSON.parse(fs.readFileSync('deneme/'+ad+'.json')).girdi
const gun=al(imza?(dik?'dugum-dik':'dugum'):(dik?'mobil':'masa')),gece=al(dik?'karanlik-dik':'karanlik')
const girdi=gun.slice()
function dokun(t,x,y=.782){
  if(dik)girdi.push({t,dokun:[x,y]},{t:t+.13,kaldir:true})
  else girdi.push({t:t-.22,fare:[x,y]},{t,basili:true},{t:t+.09,basili:false})
}
function ekle(iz,b){for(const e of iz)girdi.push({...e,t:+(e.t+b).toFixed(4)})}
dokun(75.29,dik?.766:.743)
ekle(gece,75.64)
if(imza)ekle(gun.filter(p=>p.t>64),85.55)
else ekle(gun.filter(p=>p.t>69.1),84.85)
dokun(160.31,dik?.766:.743)
dokun(164.44,dik?.461:.49)
ekle(gun.filter(p=>p.t<4),164.72)
if(girdi.some((e,j)=>j&&e.t<girdi[j-1].t))throw Error('Zaman sırası')
fs.writeFileSync('deneme/'+(imza?'cifte':'iki-tur')+(dik?'-dik':'')+'.json',JSON.stringify({sure:171,girdi}))
