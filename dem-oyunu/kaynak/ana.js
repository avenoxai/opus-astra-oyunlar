import {motorOlustur} from './motor.js'
import {sesBagla} from './sesbag.js'
import {oyunKur} from './oyun.js'
import {sahneKur} from './sahne.js'
import {gostergeKur} from './gosterge.js'
import {girdiKur} from './girdi.js'
import {ustcizimKur} from './ustcizim.js'
import {haritaAc} from './harita.js'
haritaAc().then(baslat).catch(e=>{
  console.error(e.message,e.stack);window.hazir=true
  if(!document.createElement('canvas').getContext('webgl2'))document.querySelector('#ad .nasil').textContent='Bu tarayıcı oyunu çizemiyor, güncel bir tarayıcı dene.'
})
function baslat(){
  const canvas=document.getElementById('oyun')
  const telefon=matchMedia('(pointer:coarse)').matches||innerWidth<740
  const ses=sesBagla()
  const motor=motorOlustur(canvas,telefon)
  const oyun=oyunKur(motor,ses.dunya)
  const s=oyun.s
  const scene=sahneKur(oyun,motor)
  const girdi=girdiKur(canvas,s,ses)
  const gosterge=gostergeKur(oyun,girdi)
  addEventListener('sessiz',e=>ses.sessiz(e.detail))
  const ust=ustcizimKur(oyun,motor,girdi)
  const D=typeof DENE==='undefined'?null:DENE
  D?.kur?.(s,oyun)
  // Dönen oyuncu kaldığı yerden sürdürür: başka bir masa, daha çok yıldız.
  const hatira=k=>{try{return +localStorage.getItem(k)||0}catch{return 0}}
  // Ekran kartı yetişemezse çözünürlük basamak basamak düşer. Düşmek işe yaramıyorsa
  // sorun kartta değildir (30 karelik ekran gibi): eski haline döner, bir daha denemez.
  let kalite=1,olcum=[],denenen=0
  function yetis(delta){
    if(denenen<0||document.hidden||delta<=0||delta>=.1)return
    olcum.push(delta)
    if(olcum.length<100)return
    const ort=olcum.sort((a,b)=>a-b).slice(10,90).reduce((a,b)=>a+b)/80
    olcum=[]
    if(denenen&&ort>denenen*.9){kalite=Math.min(1,kalite/.8);denenen=-1;boyut();return}
    denenen=0
    if(ort>.0215&&kalite>.5){denenen=ort;kalite*=.8;boyut()}
  }
  let W,H,ilkBoyut=true,once=0,turNo=1+hatira('dem.tur')
  // Geri sarmayı öğrenmemiş olana ders, dönene her tur başka bir yıldız.
  const hazirla=()=>{
    oyun.gucAc(6+hatira('dem.guc'));oyun.ogret(!hatira('dem.gordu'))
    let ad=null;try{ad=localStorage.getItem('dem.bas')}catch{}
    oyun.ilkGuc(turNo>1?ad:null)
  }
  hazirla()
  if(turNo>1)oyun.ilk(turNo)
  function boyut(){
    if(!ilkBoyut&&(innerWidth<16||innerHeight<16))return
    W=Math.max(16,innerWidth);H=Math.max(16,innerHeight)
    const dp=Math.min(devicePixelRatio||1,2,Math.sqrt((telefon?1368000:2400000)/(W*H)))*kalite
    const w=Math.max(16,2*Math.round(W*dp/2)),h=Math.max(16,2*Math.round(H*dp/2))
    if(!ilkBoyut&&canvas.width===w&&canvas.height===h)return
    ilkBoyut=false
    motor.boyut(w,h)
  }
  boyut()
  addEventListener('resize',boyut)
  // Sekme arkada kalınca uğultu da susar. Ekran kartı görüntüyü düşürürse sayfa baştan kurulur.
  document.addEventListener('visibilitychange',()=>{
    const c=ses.dunya.baglam
    if(c&&c.state!=='closed')(document.hidden?c.suspend():c.resume()).catch(()=>{})
  })
  canvas.addEventListener('webglcontextlost',e=>e.preventDefault())
  canvas.addEventListener('webglcontextrestored',()=>location.reload())
  function yeniTur(){
    turNo++
    try{localStorage.setItem('dem.tur',turNo-1)}catch{}
    hazirla()
    ses.yeniTur()
    oyun.ilk(turNo)
    girdi.temizle()
    gosterge.yeniTur();ust.yeniTur()
  }
  // Oyun saniyede 60 sabit adımla yürür. Adımların anı turu başlatan
  // basışa hizalıdır, çizim arada kalan zamanı beklemez.
  const TIK=1000/60
  let tikT=0,bitisT=0
  function tikla(oran){
    let g=girdi.oku(oran,tikT,W,H)
    if(D?.girdi)g=D.girdi(s,oyun,g)||g
    if(s.bitti){
      if(!bitisT)bitisT=tikT
      if(s.buyukSar)bitisT=tikT
      else if((g.yeni||g.geri)&&s.dondu&&!gosterge.hazirMi)gosterge.gec()
      else if((g.yeni||g.geri)&&tikT-bitisT>900){
        // Kazanan önce bütün yolculuğu geri sarar, sonra yeni tura başlar.
        if(s.bitti.sonuc==='kazandi'&&!s.dondu)oyun.buyukSar()
        else{bitisT=0;yeniTur();oyun.basla();g={...g,geri:false,yeni:false}}
        // Adım listeyi boşaltmadan önce bu olaylar da duyulsun.
        for(const o of s.olaylar.splice(0))isle(o)
      }
    }else bitisT=0
    oyun.adim(1/60,g,oran)
    for(const o of s.olaylar)isle(o)
  }
  function kare(t){
    const delta=once?Math.min((t-once)*.001,.1):0
    once=t
    if(s.basladi&&!s.bitti)yetis(delta)
    const oran=W/H
    // Uzun bir duraksamadan sonra geçmişi kovalamaya kalkma.
    if(!tikT||t-tikT>400)tikT=t-TIK
    if(!s.basladi&&girdi.ilkAn<t&&girdi.ilkAn>tikT-40)tikT=girdi.ilkAn
    while(tikT+TIK<=t+.5){tikT+=TIK;tikla(oran)}
    ses.kare(delta,s)
    const say=motor.goster(s,scene)
    ust.ciz(delta,W,H)
    gosterge.goster(delta,W,H)
    window.durum={evre:s.bitti?s.bitti.sonuc:s.basladi?'oyun':'giris',neden:s.bitti?.neden||null,sure:+s.sure.toFixed(2),olcek:s.olcek,cap_m:s.cap,
      x:s.x,z:s.z,skor:s.skor,yutulan:s.yutulan,zincir:s.zincir,birlesme:s.birlesme,geri:!!s.sarma,yanki:s.esVar?{cap_m:s.esCap,x:s.esX,z:s.esZ}:null,
      rakip:s.rakip?s.rakip.tip:null,gucler:s.gucler.slice(),tur:turNo,...say,ekran:[canvas.width,canvas.height,W,H]}
    window.hazir=true
    requestAnimationFrame(kare)
  }
  // Telefonda büyük vuruşlar elde de hissedilir.
  const TITRE={catlat:12,kir:24,ikiEl:[20,30,50],birles:[18,26,44],kopar:[16,20,30],buyume:[26,34,60],ezil:40,nefes:[20,70,20,70],kilpayi:10,ol:[60,40,110],kazandi:[40,60,40,60,120]}
  function titret(o){
    if(!telefon||!navigator.vibrate||!s.basladi)return
    const t=o.ad==='yut'?(o.boy>.55?9:0):o.es?0:TITRE[o.ad]
    if(t)try{navigator.vibrate(t)}catch{}
  }
  function isle(o){
    titret(o)
    gosterge.olay(o);ust.olay(o)
    ses.olay(o,s)
  }
  window.OYUN={s,oyun}
  requestAnimationFrame(kare)
}
