import {textura} from './tabaka.js'
import {kagit,yazi,yol,yay} from './kalem.js'
import {yum,kis,sin,tam} from './matematik.js'
import {bekleme,ortada} from './buk.js'

function metin(k){
  const c=kagit(488,104,1.4)
  yazi(c,k,244,53,{boy:38,en:421,kalin:.138,tohum:41,don:-.03})
  return textura(c)
}

// İpucunun boşluğunu çizgi ve gökteki cisimler belirler.
function bosluk(a,v) {
  const {W,olcek:s,aylar,kaynak,kapi,engeller,yildizlar,kara}=a.d
  const esya=[kaynak,...aylar,...(kapi||[]),...engeller,...yildizlar]
  if(kara)esya.push(kara)
  const p=a.izler.at(-1).noktalar
  const adim=Math.max(1,Math.floor(p.length/100))
  let en=Infinity,yer
  for(const [h,u] of [[0,-92],[0,95],[-129,84],[129,84],[-123,-82],[123,-82],[-158,29],[158,29],[0,158],[0,-158]]){
    const x=kis(v.x+h*s,133*s,W-133*s),y=kis(v.y+u*s,126,891)
    let tutar=.002*Math.hypot(x-v.x,y-v.y)/s
    for(const q of esya) {
      const dx=Math.max(0,Math.abs(q.x-x)-101*s)/(q.oran||1),dy=Math.max(0,Math.abs(q.y-y)-30*s)
      tutar+=kis(1.47-Math.hypot(dx,dy)/q.r)*11
    }
    for(let i=0;i<p.length;i+=adim){
      if(Math.abs(p[i].x-x)<116*s&&Math.abs(p[i].y-y)<41*s){tutar+=30;break}
    }
    if(tutar<en){en=tutar;yer={x,y}}
  }
  return yer
}

// Açık kapı tek başına yeterli olmayabilir. Gece, girişe giden
// tanecikler ilk yıldızı ıskaladıysa önce o çizgiyi düzeltmek gerekir.
export function ipucu(a) {
  const d=a.d
  const kapiAcik=!!(d.kapi&&a.izler.length&&a.kapiAkiyor)
  const ilkEksik=kapiAcik&&d.gece&&!a.yildiz[0].t
  const ikinci=kapiAcik&&!ilkEksik
  const izin=!d.kapi||ikinci
  let f=ikinci?d.ikinci:d.kilavuz
  let tekAy=false
  if(d.es&&izin) {
    const eksikSol=d.gece&&!a.yildiz[d.kapi?1:0].t
    const eksikSag=d.gece&&!a.yildiz[2].t
    const sol=a.oran(0)<1||eksikSol,sag=a.oran(1)<1||eksikSag
    if(sol!==sag){
      const kol=f
      f=sol?u=>kol(.51-.51*u):u=>kol(.49+.51*u)
      tekAy=true
    }
  }
  let geri=ilkEksik
  if(!geri&&d.sinir&&a.izler.length){
    // İlk vuruşu tamamlayıp ikinciye tebeşir kalmadan tekrar tekrar
    // geri dönmemek için henüz açılmamış kapının iki tarafını da say.
    const yollar=d.ikinci&&!ikinci?[f,d.ikinci]:[f]
    let gereken=0
    for(const yol of yollar){
      let p=yol(0)
      gereken+=d.kalin
      for(let j=1;j<=20;j++){
        const q=yol(j/20)
        gereken+=Math.hypot(q.x-p.x,q.y-p.y)
        p=q
      }
    }
    geri=gereken>a.tebesir*d.sinir+1
  }
  return {f,ikinci,tekAy,geri}
}

export class Yardim{
  constructor(){
    this.geri=metin('Geri al')
    this.surukle=metin('Basılı tut, çiz')
    this.buk=metin('Tut ve bük')
    const c=kagit(68,68,1.4)
    yay(c,34,34,25,-.54,tam-.85,3.8)
    yay(c,35,32,27,-.88,2.52,1.5,.76)
    this.halka=textura(c)
    const k=kagit(63,42,2)
    yol(k,'M8 21 L52 21 M38 11 Q45 17 53 21 Q45 25 38 32',3.8)
    this.ok=textura(k)
  }
  ciz(b,a,el,t,tuslar) {
    const d=a.d, p=tuslar[1], {W,dik,olcek:s}=d
    const son=a.izler.at(-1)
    const etki=a.t-Math.max(a.sonCizgi,a.sonBasari,a.sonSil)
    const k=el.tut
    if(k&&k.a===a){
      const y=k.aktif?1:kis((t-k.t)/bekleme)
      const x=k.u??k.X,v=k.v??k.Y
      const boy=(k.aktif?65+4*sin(8*t):99-40*y)*s
      const renk=k.pay<.99?0xff9c5b:k.aktif?0x8ef6ff:0xffdf8d
      b.kart(this.halka,x,v,boy,boy,renk,.96*y,t*2,.45)
      b.isik(x,v,boy*1.43,renk,.72*y,0)
      if(k.aktif){
        const m=k.iz.noktalar,z=m.length
        for(let i=0;i<z;i+=Math.max(1,Math.floor(z/68))){
          const n=m[i],u=k.agirlik[i]
          if(u<.03)continue
          b.isik(n.x,n.y,s*(13+32*u),renk,(.32+.16*sin(14*t+i*.22))*u,0)
        }
      }
      return
    }
    if(son&&a.tebesir>.024&&!a.doldu&&!el.basili&&!a.bukme&&!a.kapiAkiyor&&a.doluluk<.05&&son.uzunluk>139*s&&etki>1.22&&etki<3.9){
      const v=ortada(son,.5),w=242*s
      const sol=yum(1.22,1.68,etki)*(1-yum(3.07,3.9,etki))
      const g=65*s*(1+.134*sin(4.44*t))
      const {x,y}=bosluk(a,v)
      b.kart(this.buk,x,y,w,w*.213,0xc6fcff,1.13*sol,-.023,.46)
      b.kart(this.halka,v.x,v.y,g,g,0x96f7ff,sol,.9*t,.52)
      b.isik(v.x,v.y,g*1.6,0x73ecff,.47*sol)
    }
    const odak=son&&Math.hypot(p.x-el.x*W,p.y-el.y*1000)<p.boy*.61
    const silik=el.basili||a.doldu?0:yum(3.4,4.8,etki)
    const kisa=son&&son.uzunluk<21*s
    const {ikinci,tekAy,f,geri}=silik?ipucu(a):{}
    const yolVar=ikinci||tekAy
    const cikisDenendi=silik&&ikinci&&a.izler.length>1&&son.noktalar.some(p=>
      Math.hypot(p.x-d.kapi[1].x,p.y-d.kapi[1].y)<d.kapi[1].r*3.4)
    if(son&&!el.basili&&(odak||(!yolVar||cikisDenendi||geri||!a.tebesir)&&(silik>0||kisa))) {
      const alfa=odak?.98:kisa?yum(.21,.71,etki):silik*((geri?.82:.67)+.18*sin(t*3.1))
      const boy=(dik?251:238)*s
      b.kart(kisa&&!odak&&!geri?this.surukle:this.geri,p.x-p.boy*.55-boy*.388,p.y,boy,boy*.213,0xfff4d3,alfa,-.04,.32)
      b.kart(this.halka,p.x,p.y,p.boy*1.47,p.boy*1.47,0xffca65,.52*alfa,t*.61,.36)
    }
    if(!d.i&&!d.gece||!silik||el.basili||a.doldu||!a.tebesir||geri)return
    const duzeltiyor=a.sonSil>=a.sonCizgi
    const basla=duzeltiyor?3.41:(yolVar?3.61:5.44)+(d.gece?3:0)
    const tahmin=yum(basla,basla+1.1,etki)
    if(!tahmin)return
    const yavas=(etki-basla)%3.67
    const u=kis((yavas-.12)/2.81)
    const sol=yum(0,.62,yavas)*(1-yum(2.87,3.41,yavas))
    const sev=tahmin*sol
    const renk=d.yon<0?0xaff3ff:0xffe3a2
    const bas=f(0)
    const gen=s*(77+6*sin(4*t))
    b.kart(this.halka,bas.x,bas.y,gen,gen,renk,sev*.8,t*.34,.4)
    for(let j=0;j<=12;j++){
      const p=f(kis(u-j*.013))
      if(j>0)b.isik(p.x,p.y,s*(15-.52*j),renk,sev*.43*(1-j/13),0)
      else{
        const q=f(kis(u+.028)),v=f(kis(u-.012))
        const aci=Math.atan2(q.y-v.y,q.x-v.x)
        b.kart(this.ok,p.x,p.y,74*s,49*s,0xfff5d2,sev*.91,aci,.4)
        b.isik(p.x,p.y,s*46,renk,sev*.72)
      }
    }
  }
}
