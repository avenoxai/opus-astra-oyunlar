import {ac} from './oyun.js'
import {Ses} from './ses/index.js'
import {Donus} from './oyna/donus.js'
import {Pencere} from './oyna/pencere.js'
import {Resim} from './oyna/resim.js'
import {Kopru} from './oyna/kopru.js'
import {Esik} from './oyna/esik.js'
function sureOlc(sinif,ad,isim){
  const f=sinif.prototype[ad]
  sinif.prototype[ad]=function(...p){
    const a=performance.now(),v=f.apply(this,p),ms=performance.now()-a
    if(window.hazir){
      const olcum=window.durum.islem??={}
      olcum[isim]=Math.max(olcum[isim]||0,+ms.toFixed(2))
    }
    return v
  }
}
sureOlc(Donus,'kur','tahta')
sureOlc(Donus,'ciz','son')
sureOlc(Donus,'sil','silgi')
sureOlc(Pencere,'kare','pencere')
sureOlc(Resim,'boyut','boyut')
sureOlc(Resim,'ciz','resim')
sureOlc(Kopru,'ciz','kopru')
sureOlc(Esik,'ciz','esik')
const sesAc=Ses.prototype.ac
Ses.prototype.ac=function(...p){
  const t=performance.now()
  sesAc.apply(this,p)
  window.durum.sesAc??=+(performance.now()-t).toFixed(2)
}
let bas=0
window.addEventListener('pointerdown',e=>{
  bas=performance.now()
  window.durum.giris??=+(bas-e.timeStamp).toFixed(2)
},true)
window.addEventListener('pointerdown',()=>{
  window.durum.dokunma??=+(performance.now()-bas).toFixed(2)
})
// Çizim dışı ölçüm. Kare akışına müdahale etmeden en uzun aralığı bildirir.
let once
function olc(t) {
  if(window.hazir) {
    if(once!==undefined) {
      const d=window.durum
      const ms=+(t-once).toFixed(1)
      if(!d.enUzun||ms>d.enUzun.ms)d.enUzun={ms,bolum:d.bolum,sure:d.sure,gecis:d.gecis,cizgi:d.cizgi}
      if(ms>36) {
        const s=d['uzunKare']??={}
        const ad=(d.gece?'gece':'gun')+d.bolum+(d.gecis?'yol':'')
        const q=s[ad]??={n:0,ms:0}
        q.n++
        if(ms>q.ms){q.ms=ms;q.t=d.sure}
      }
    }
    once=t
  }
  requestAnimationFrame(olc)
}
requestAnimationFrame(olc)
ac()
