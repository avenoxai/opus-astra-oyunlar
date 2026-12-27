// Kararsız ekran aralıkları ve seyrek hareketlerde aynı girdi dosyasını
// parçacık motoruyla sınar. Görüntü ve hız denetimi için ayrıca robot gerekir.
import fs from 'node:fs'
import {duzen} from '../oyna/duzen.js'
import {Akis} from '../oyna/akis.js'
import {yakala,kavra,buk,bekleme,birak} from '../oyna/buk.js'
import {rast} from '../oyna/matematik.js'
import assert from 'node:assert/strict'
const dosya=process.argv.slice(2).find(q=>q.endsWith('.json'))||'oyun/gosteri.json'
const {sure,girdi}=JSON.parse(fs.readFileSync(dosya))
const dik=girdi.some(e=>e.dokun)
const ilkSilme=girdi.find(e=>e.t>64&&(e.basili===true||e.dokun))?.t
const W=dik?780/1688*1000:16000/9
assert.equal(sure,75)
assert.ok(girdi.every((e,i)=>i===0||e.t>=girdi[i-1].t))
function oyna(hz) {
  const R=rast(hz*987)
  const akis=j=>new Akis(duzen(W,j))
  const aralik=[3.85,3.7,4.72,3.46,4.38,3.25,4.87]
  let s=0,t=0,z=0,i=0,a=akis(0),yeni,sonra=0,alan=null,p=0,bekle=10,gecis=false
  let x=0,y=0,vurus=0,k=null,bukme=0
  while(t<sure&&i<7){
    const dt=Math.min(.12,(.78+.44*R())/hz)
    t+=dt
    while(p<girdi.length&&girdi[p].t<=t){
      const e=girdi[p++]
      const n=e.dokun||e.fare
      if(n){ x=n[0]*W;y=n[1]*1000 }
      if(e.basili===true||e.dokun&&!alan){
        if(e.dokun&&vurus===-1)continue
        vurus++
        if(sonra-t>.65)continue
        if(x>.71*W&&y<106&&a.izler.length&&i===2){
          a.geri();vurus=-1;continue
        }
        alan=yeni||a
        if(alan.izler.length===0)bekle=Math.min(bekle,t-sonra)
        k=yakala(alan,x,y,t,dik)
        if(!k)alan.basla(x,y)
      }else if(alan&&n&&t-z>=.8/hz){
        if(k&&!k.aktif&&t-k.t>=bekleme)kavra(k)
        if(k?.aktif)buk(k,x,y)
        else {
          if(k&&Math.hypot(x-k.x,y-k.y)<(dik?18:9)*alan.d.olcek)continue
          if(k){alan.basla(k.x,k.y);k=null}
          alan.uzat(x,y)
        }
        z=t
      }
      if(e.basili===false||e.kaldir) {
        if(k){birak(k);if(k.oynadi)bukme++;k=null}
        alan=null;vurus=0
      }
    }
    if(gecis&&t>=sonra) {
      if(++i===7)break
      a=yeni;yeni=null;gecis=false
    }else if(yeni&&sonra-t<=.91)yeni.ilerle(dt)
    const v=a.doldu
    a.ilerle(dt)
    a.haber.length=0
    if(!v&&a.doldu){
      s+=a.puan
      alan=null
      sonra=t+aralik[i]
      gecis=true
      if(i<6)yeni=akis(i+1)
    }
  }
  console.log(hz+' Hz',i+' bölüm',s+' yıldız',t.toFixed(2)+' sn','en erken çizgi',bekle.toFixed(2),'bükme',bukme)
  assert.equal(i,7)
  assert.equal(s,18)
  assert.ok(ilkSilme>t,'Son yazı bitmeden silme hareketi başladı')
  if(dosya.includes('dugum')||dosya.includes('gosteri'))assert.equal(bukme,1)
}
const hizlar=[60,30,75,120,24]
if(process.argv.includes('--genis'))hizlar.push(25,27,33,40,45,48,50,55,59.94,64,72,90,100,119.88,144,165)
for(const hz of hizlar)oyna(hz)
