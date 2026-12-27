import {fareYonu} from './fare.js'
import {motorOlustur} from './motor.js'
import {goster} from './gosterge.js'
import {sesKur} from './ses.js'
import {oyunKur} from './oyna.js'
import {perdeKur} from './perde.js'

import {haritaAc} from './harita.js'
haritaAc().then(baslat).catch(e=>console.error(e.message,e.stack))
function baslat(){
const el=id=>document.getElementById(id)
const canvas=el('oyun'),sesTus=el('ses'),geriTus=el('geri')
const telefon=matchMedia('(pointer:coarse)').matches||innerWidth<740
const ses=sesKur()
const motor=motorOlustur(canvas,telefon)
const oyun=oyunKur(motor,ses)
const perde=perdeKur(document,window)
let W,H,dp,once=0,sus=false,parmak=null,tik=null
let donus=-1,karar=false
let ilkBoyut=true,degisim=0
// İki çizim arasında tamamlanan basışı ilk fizik adımı okuyana dek koru.
// İşletim sistemi teması iptal ettiğinde bekleyen yönü de serbest bırak.
const keys=new Set(),kisaTus=new Set()
let kisaYon=null
const geriParmak=new Set(),kisaGeri=new Set()
const yonTuslari=[['KeyA','ArrowLeft'],['KeyD','ArrowRight'],['KeyW','ArrowUp'],['KeyS','ArrowDown']]
const geriTuslari=['KeyR','Space','Enter','NumpadEnter']
const basili=tus=>keys.has(tus)||kisaTus.has(tus)
const geriBasili=()=>geriParmak.size>0||kisaGeri.size>0||geriTuslari.some(basili)
function sarmaBasladi(){
  tik=kisaYon=null
  if(parmak)parmak.geri=true
}
function temizle(){
  keys.clear();kisaTus.clear();parmak=kisaYon=null
  kisaGeri.clear();geriParmak.clear();tik=null
}
function turBaslat(){
  if(perde.evre==='oyun')return
  ses.ac()
  temizle()
  if(perde.evre!=='giris')oyun.sifirla()
  donus=-1;karar=false
  perde.basla()
}
function kurtar(){
  if(perde.evre!=='kayip')return
  ses.ac()
  temizle()
  // Karşı yakadaki delik doğmadan hemen önce, köprüye hangi
  // yoldan gideceğini değiştirebileceğin ana dön.
  donus=Math.max(0,oyun.s.esBas-1.5)
  ses.sonuc(false)
  perde.devam()
}
el('oyna').addEventListener('click',turBaslat)
el('tekrar').addEventListener('click',turBaslat)
el('kurtar').addEventListener('click',kurtar)
addEventListener('pagehide',perde.sakla)
function boyut(){
  // Döndürme ve simge durumuna alma sırasında geçici bir sıfır
  // gelebilir. En küçük ışık tamponu ekranın 1/16'sı kadar.
  if(!ilkBoyut&&(innerWidth<16||innerHeight<16))return
  W=Math.max(16,innerWidth);H=Math.max(16,innerHeight)
  dp=Math.min(devicePixelRatio||1,2,Math.sqrt((telefon?1368000:2400000)/(W*H)))
  const w=Math.max(16,2*Math.round(W*dp/2)),h=Math.max(16,2*Math.round(H*dp/2))
  if(!ilkBoyut&&canvas.width===w&&canvas.height===h)return
  if(!ilkBoyut)degisim++
  ilkBoyut=false
  motor.boyut(w,h)
}
boyut()
addEventListener('resize',boyut)
function sessiz(){
  ses.ac()
  ses.sessiz(sus=!sus)
  sesTus.classList.toggle('kapali',sus)
  sesTus.setAttribute('aria-label',sus?'Sesi aç':'Sesi kapat')
}
sesTus.addEventListener('click',sessiz)
geriTus.addEventListener('pointerdown',e=>{
  if(perde.evre==='giris'||perde.evre==='kayip')return
  e.preventDefault();ses.ac();geriTus.setPointerCapture(e.pointerId)
  geriParmak.add(e.pointerId)
  kisaGeri.add(e.pointerId)
  sarmaBasladi()
})
function geriBirak(e,iptal=false){
  if(geriParmak.delete(e.pointerId)&&iptal)kisaGeri.delete(e.pointerId)
}
geriTus.addEventListener('pointerup',geriBirak)
geriTus.addEventListener('pointercancel',e=>geriBirak(e,true))
geriTus.addEventListener('lostpointercapture',e=>geriBirak(e,true))
addEventListener('keydown',e=>{
  const enter=e.code==='Enter'||e.code==='NumpadEnter'
  if((enter||e.code==='Space')&&e.target===sesTus)return
  if(e.code.startsWith('Arrow')||e.code==='Space'||enter)e.preventDefault()
  if(e.repeat)return
  if(perde.evre==='giris'){
    if(enter||e.code==='Space')turBaslat()
    return
  }
  if((enter&&e.target!==geriTus)||(e.code==='Space'&&e.target===el('tekrar'))){
    if(e.target===el('kurtar'))kurtar()
    else turBaslat()
    return
  }
  if(perde.evre==='kayip'){
    if(e.code==='KeyR'||e.code==='Space')kurtar()
    else return
  }
  ses.ac()
  if(e.code==='KeyM')sessiz()
  if(geriTuslari.includes(e.code))sarmaBasladi()
  // Karşı yön bırakılmışsa en son basış kazanır. İkisi gerçekten
  // basılı tutuluyorsa birbirini dengelemeyi sürdürür.
  const i=yonTuslari.findIndex(y=>y.includes(e.code))
  if(i>=0)for(const tus of yonTuslari[i^1])if(!keys.has(tus))kisaTus.delete(tus)
  keys.add(e.code);kisaTus.add(e.code)
})
addEventListener('keyup',e=>keys.delete(e.code))
addEventListener('blur',()=>{temizle();perde.sakla()})
canvas.addEventListener('pointerdown',e=>{
  if(perde.evre!=='oyun'||donus>=0)return
  ses.ac()
  if(parmak||e.button>0)return
  canvas.setPointerCapture(e.pointerId)
  tik=kisaYon=null
  parmak={geri:geriBasili(),t:e.timeStamp,id:e.pointerId,uz:0,x:e.clientX,y:e.clientY,a:e.clientX,b:e.clientY,d:e.pointerType==='touch'}
})
function izle(e){
  const p=parmak
  if(p?.id!==e.pointerId)return
  p.x=e.clientX;p.y=e.clientY
  p.uz=Math.max(p.uz,Math.hypot(p.x-p.a,p.y-p.b))
}
canvas.addEventListener('pointermove',izle)
canvas.addEventListener('pointerup',e=>{
  if(parmak?.id!==e.pointerId)return
  izle(e)
  const p=parmak
  if(p.geri||geriBasili()){parmak=null;return}
  if(e.timeStamp-p.t<340&&p.uz<(p.d?6.2:11)){
    const s=oyun.s
    const hedef=oyun.dokun(p.x/W,p.y/H)
    tik={...hedef,bitis:s.t+3.16}
  }else if(!p.okundu&&p.uz>=(p.d?6.2:11)){
    kisaYon=p
  }
  parmak=null
})
function kaldir(e){
  if(parmak?.id===e.pointerId)parmak=null
}
canvas.addEventListener('pointercancel',kaldir)
canvas.addEventListener('lostpointercapture',kaldir)
function kare(t){
  const dt=once?Math.min((t-once)*.001,.25):0
  once=t
  const bas=(a,b)=>basili(a)||basili(b)?1:0
  const geri=geriBasili()||donus>=0
  if(geri&&perde.evre==='zafer'){
    ses.sonuc(false)
    perde.devam()
  }
  let ix=bas('KeyD','ArrowRight')-bas('KeyA','ArrowLeft'),iz=bas('KeyS','ArrowDown')-bas('KeyW','ArrowUp')
  if(geri||ix||iz||parmak)tik=null
  if(tik){
    const s=oyun.s
    const x=(tik.x-s.x)/s.cap,z=(tik.z-s.z)/s.cap
    if(s.t>=tik.bitis||Math.hypot(x,z)<.21)tik=null
    else{
      const c=Math.cos(s.rota),b=Math.sin(s.rota)
      ix=2*(c*x-b*z);iz=2*(b*x+c*z)
    }
  }
  if(parmak||kisaYon){
    const p=parmak||kisaYon
    if(p.d){
      const x=(p.x-p.a)/44,z=(p.y-p.b)/44
      const h=Math.hypot(x,z)
      // Sürükleme yönü kameranın geçici dönüşünden bağımsızdır.
      const oran=Math.max(0,h-.106)/(.894*h||1)
      ix=oran*x;iz=oran*z
    }else{
      const hareket=fareYonu(oyun.s,p.x/W,p.y/H,W/H)
      ix=hareket[0];iz=hareket[1]
    }
  }
  geriTus.classList.toggle('acik',geri)
  const eski=oyun.s.t
  if(geri||ix||iz)karar=false
  const s=oyun.adim(karar?0:dt,ix,iz,geri,W/H)
  if(donus>=0&&s.t<=donus){
    donus=-1
    karar=!geriBasili()
  }
  s.bekliyor=karar
  if(karar)s.ters=0
  if(s.t!==eski||(!geri&&s.son>=.999)||(geri&&s.t<=0)){
    kisaTus.clear();kisaYon=null;kisaGeri.clear()
    if(parmak&&(ix||iz))parmak.okundu=true
  }
  perde.guncelle(s,dt,W/H)
  if(s.sonuc&&!geri&&perde.evre==='oyun'){
    temizle()
    perde.bitir(s)
    ses.sonuc(true)
  }
  geriTus.classList.toggle('cagri',s.son>.84&&!geri)
  const say=motor.goster(s,oyun.scene)
  goster(s,parmak,geri,W,H)
  window.durum={cap_m:s.cap,yutulan:s.puan,zaman:s.t,x:s.x,z:s.z,geri,
    evre:perde.evre,skor:s.skor,en_iyi:perde.rekor,bekliyor:karar,
    buyuk:s.esCap>0?(s.esCap>s.cap?'rakip':'sen'):null,
    carpismada:s.dalga>=0?{sen:s.sonCap,rakip:s.sonEsCap}:null,
    ikinci:s.esCap>0?{cap_m:s.esCap,yutulan:s.esPuan,x:s.esX,z:s.esZ}:null,
    yorunge:s.tutus<0?0:s.yorunge,birlesme:s.dalga,dalga_sn:s.dalgaYasi,...say,
    ekran:[canvas.width,canvas.height,W,H],degisim}
  window.hazir=true
  requestAnimationFrame(kare)
}
requestAnimationFrame(kare)
}
