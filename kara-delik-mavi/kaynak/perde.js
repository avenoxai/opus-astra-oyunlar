import {kaydir,yumusak} from './bicim.js'
import {ayPuani} from './skor.js'

const incelik=[0,1,2].map(n=>new Intl.NumberFormat('tr-TR',{maximumFractionDigits:n}))
const tam=incelik[0]
const anahtar='dem.enIyi.v1'

// Çaplar çok yakınsa iki tarafı da aynı duyarlıkla göster.
// Eşit yuvarlanan sayılar kaybın nedenini gizlemesin.
export function caplar(a,b){
  for(const bicim of incelik){
    const x=bicim.format(a),y=bicim.format(b)
    if(x!==y||a===b)return [x+' m',y+' m']
  }
  // Bir santimetreden az farkta rakamları sıkıştırmadan öndekini işaretle.
  const m=incelik[1].format(a)+' m'
  return a<b?[m,m+' ↑']:[m+' ↑',m]
}

// Deliği kadrajda istenen noktaya getirmek için göz ile bakış
// noktasını birlikte taşı. Son planda kamera kendi ekseninde de dönük.
function yerlestir(s,oran,x,y,pay){
  const m=s.kamera
  const boy=2*s.cap*m.uzak*Math.tan(m.fov*Math.PI/360)
  const yan=(.5-x)*boy*oran,dik=(y-.5)*boy
  const a=m.yat||0,c=Math.cos(a),b=Math.sin(a)
  const yatay=c*yan-b*dik,dusey=b*yan+c*dik
  const co=Math.cos(m.don),si=Math.sin(m.don),u=Math.sin(m.egim)
  m.x=kaydir(m.x,s.x+co*yatay-si*u*dusey,pay)
  m.y=kaydir(m.y,s.y+Math.cos(m.egim)*dusey,pay)
  m.z=kaydir(m.z,s.z-si*yatay-co*u*dusey,pay)
}
function bak(s,oran,giris){
  const m=s.kamera,dik=oran<=1
  if(giris>0){
    const t=s.t
    const dolan=Math.sin(t*.35-.61)
    const aci=dik?.057:.095
    m.acilis=giris
    m.don=kaydir(m.don,(dik?.033:.14)+dolan*aci,giris)
    m.egim=kaydir(m.egim,(dik?.383:.333)+.018*Math.cos(t*.39),giris)
    const mes=dik?Math.max(6.1,4.88/oran):Math.max(5.68,8.46/oran)
    m.uzak=kaydir(m.uzak,mes*(1+.021*Math.sin(t*.51)),giris)
    // Masanın kenarında tekir, onun üstünde de karşı kıyı için pay bırak.
    yerlestir(s,oran,dik?.342:.65,dik?.458:.665,giris)
  }else if(s.kayip||s.ayYasi>4.64){
    const u=s.kayip?yumusak(.56,1.65,s.dalgaYasi):yumusak(4.64,5.9,s.ayYasi)
    if(s.kayip)m.uzak+=u*(dik?1.18+Math.max(0,.47/oran-1)*5:.53)
    // Deliğin çevresi açıkta, köprü de altındaki koyda kalsın.
    yerlestir(s,oran,dik?.5:.711,dik?.235:.37,u)
  }
}

export function perdeKur(document,window){
  const el=id=>document.getElementById(id)
  const govde=document.body
  const sonuc=el('sonuc')
  let evre='giris',giris=1
  let rekor=0,kayit=0,basta=0,bekle=0
  const oku=()=>{
    try{
      const n=Number(window.localStorage.getItem(anahtar))
      if(Number.isSafeInteger(n)&&n>0){
        kayit=Math.max(n,kayit)
        rekor=Math.max(kayit,rekor)
      }
    }catch{}
  }
  oku()
  function sakla(){
    if(rekor<=kayit)return
    try{
      const n=Number(window.localStorage.getItem(anahtar))
      if(Number.isSafeInteger(n)&&n>rekor)rekor=n
      else window.localStorage.setItem(anahtar,String(rekor))
      kayit=rekor
    }catch{
      // Özel gezinme ve depolama engelinde rekor en azından bu
      // oturumda korunur. Oyun, geri sarma ve tekrar kullanılabilir.
    }
  }
  function degistir(ad){
    evre=govde.dataset.evre=ad
    document.activeElement?.blur?.()
  }
  function basla(){
    giris=evre==='giris'?1:0
    sonuc.classList.toggle('yeniden',!giris)
    oku()
    basta=rekor
    degistir('oyun')
  }
  function devam(){
    degistir('oyun')
  }
  function guncelle(s,dt,oran){
    if(evre!=='giris'){
      giris=Math.max(0,giris-dt/.65)
      if(s.skor>rekor)rekor=s.skor
      bekle-=dt
      if(bekle<=0&&rekor>kayit){sakla();bekle=1}
    }
    bak(s,oran,yumusak(0,1,giris))
  }
  function bitir(s){
    const kayip=!!s.kayip
    // Aynı tarayıcıdaki başka bir sekme de turu tamamlamış olabilir.
    oku()
    sakla()
    // Kapanışın son karesine kadar aynı başlık, ölçüler ve düğmeler
    // kalsın. Oyuna dönüş, diğer sonucun içeriğini açmamalı.
    sonuc.dataset.bitis=kayip?'kayip':'zafer'
    sonuc.classList.toggle('yeniden',false)
    el('hukum').textContent=kayip?'Kaybettin':'Kazandın'
    el('baslik').textContent=kayip?'Yutuldun':'Ay’ı yuttun'
    el('sonSkor').textContent=tam.format(s.skor)
    el('enIyi').textContent=tam.format(rekor)
    el('rekor').hidden=rekor<=basta||s.skor<rekor
    if(kayip){
      const [a,b]=caplar(s.sonCap,s.sonEsCap)
      el('sonSen').textContent=a
      el('sonRakip').textContent=b
    }else{
      el('toplam').textContent=tam.format(s.puan)+' nesne'
      el('ayPuani').textContent='Ay +'+tam.format(ayPuani)
    }
    degistir(sonuc.dataset.bitis)
  }
  return {basla,devam,guncelle,bitir,sakla,get evre(){return evre},get rekor(){return rekor}}
}
