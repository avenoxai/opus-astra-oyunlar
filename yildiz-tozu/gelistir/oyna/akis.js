import {Izle} from './izle.js'
import {geriBuk} from './buk.js'
import { kis, rast, kar, yum, sin, cos, tam } from './matematik.js'
const HUCRE=32, ADIM=1/120, KAP=5400

// Birikimi ve eğimi aynı kırık çizgi belirler. Hücreler yalnız kesişme adayı bulur.
class Izgara {
  constructor(W,H) {
    this.nx=Math.ceil(W/HUCRE)+4
    this.ny=Math.ceil(H/HUCRE)+4
    this.hucre=Array.from({length:this.nx*this.ny},()=>[])
  }
  temizle() { for(const a of this.hucre) a.length=0 }
  ekle(a,b,vurus) {
    const dx=b.x-a.x, dy=b.y-a.y, l=Math.hypot(dx,dy)
    if(l<.05) return
    const s={a,b,x:dx/l,y:dy/l,l,vurus}
    const x0=Math.floor((Math.min(a.x,b.x)-15)/HUCRE)+2
    const y0=Math.floor((Math.min(a.y,b.y)-15)/HUCRE)+2
    const x1=Math.floor((Math.max(a.x,b.x)+15)/HUCRE)+2
    const y1=Math.floor((Math.max(a.y,b.y)+15)/HUCRE)+2
    for(let x=x0;x<=x1;x++) for(let y=y0;y<=y1;y++) this.hucre[y*this.nx+x]?.push(s)
  }
  bul(x,y) { return this.hucre[(Math.floor(y/HUCRE)+2)*this.nx+Math.floor(x/HUCRE)+2] }
}
export class Akis {
  constructor(duzen) {
    this.d=duzen
    this.zemin=new Izgara(duzen.W,duzen.H)
    this.izler=[];this.parca=0
    this.kullanilan=0;this.bitisAni=-9;this.uyari=-9
    this.r=rast(45271)
    this.t=0; this.birik=0; this.say=0; this.ver=0
    this.taneler=Array.from({length:KAP},()=>({x:0,y:0,vx:0,vy:0,yas:0,tur:0,iz:0,son:0,boy:1,k:1,faz:0,don:0}))
    this.akim=765
    this.gerek=duzen.hedef||1890
    this.yildiz=duzen.yildizlar.map(()=>({t:0,n:0}))
    this.haber=[]
    this.yutulan=0;this.sicrayan=0; this.nefes=0;this.sonNefes=-2
    this.sesYut=0;this.kapidan=0;this.gecti=0;this.sonKapi=-2;this.pay=[0,0];this.yuttu=null
    this.gecitAnlari=new Float64Array(12).fill(-2)
    this.ilkAy=-1;this.sonOlcum=0;this.onceki=0
    this.sonSu=-1;this.damla=null;this.varisX=0
    this.vazgec=0
    this.sonuc=0
    this.toplam=0; this.yeni=0; this.hedef=0
    this.ilk=null; this.doldu=null; this.sonBasari=0; this.sonCizgi=0;this.sonSil=-10
    this.carpan=0; this.hiz=0; this.cx=0
    this.dokulen=0; this.yakala=0
    this.kare=0;this.agiz=null;this.cikis=null;this.sol=null;this.sag=null
    this.gozlem=new Izle(!!duzen.kapi)
  }
  boyut(d) {
    const k=d.W/this.d.W
    // Ekran döndüğünde geri alınabilecek her biçimi de tahtayla ölçekle.
    const tasi=n=>{
      let once,l=0
      for(const p of n){
        p.x*=k
        if(once)l+=Math.hypot(once.x-p.x,once.y-p.y)
        once=p
      }
      return l
    }
    if(k!==1){
      for(const iz of this.izler)iz.uzunluk=tasi(iz.noktalar)
      if(this.degisiklikler)for(const q of this.degisiklikler)q.boy=tasi(q.eski)
    }
    for(let i=0;i<this.say;i++){this.taneler[i].x*=k;this.taneler[i].vx*=k}
    this.d=d
    this.zemin=new Izgara(d.W,d.H)
    this.yenile()
  }
  get puan(){return this.yildiz.reduce((s,a)=>s+(a.t?1:0),0)}
  oran(i) {return kis(this.pay[i]*this.d.aylar.length/this.gerek)}
  get doluluk() { return kis(this.toplam/this.gerek) }
  get tebesir() {return this.d.sinir?kis(1-this.kullanilan/this.d.sinir):1}
  get eksik() {return this.d.gece&&this.puan<this.yildiz.length}
  // Birkaç tane kapıyı parlatır. İkinci vuruşu önermek için
  // son yarım saniyede düzenli bir akış görmek gerekir.
  get kapiAkiyor() {return this.t-this.gecitAnlari[this.kapidan%12]<.52}
  basla(x,y,basinc=0.5) {
    if(!this.tebesir){this.uyari=this.t;return false}
    if(this.izler.length>=40||this.parca>22990) {this.izler.shift();this.yenile()}
    this.izler.push({noktalar:[{x,y,basinc}], t:this.t, uzunluk:0, giden:0})
    this.kullanilan+=this.d.kalin
    this.parca++
    this.kare++
    this.ilk ??= this.t;this.sonCizgi=this.t
    return true
  }
  uzat(x,y,basinc=.5) {
    const iz=this.izler.at(-1)
    if(!iz||iz.noktalar.length>3600) return
    const n=iz.noktalar, a=n.at(-1)
    let dx=x-a.x,dy=y-a.y,l=Math.hypot(dx,dy)
    if(l<.65) return
    if(this.d.sinir){
      const kalan=this.d.sinir-this.kullanilan
      if(kalan<=0)return
      if(l>=kalan){
        this.bitisAni=this.t
        dx*=kalan/l;dy*=kalan/l;l=kalan
        const q=a.x+dx,h=a.y+dy
        this.serp(q,h,.92,5)
        this.haber.push({tip:'tukendi',x:q/this.d.W})
      }
    }
    const m=Math.ceil(l/18)
    if(this.parca+m>23500&&this.izler.length>1) {
      while(this.parca+m>22400&&this.izler.length>1)this.parca-=this.izler.shift().noktalar.length
      this.yenile()
    }
    this.parca+=m
    for(let i=1;i<=m;i++) {
      const b={x:a.x+dx*i/m, y:a.y+dy*i/m, basinc:kar(a.basinc,basinc,i/m)}
      this.kaynakYonu(n.at(-1),b)
      this.zemin.ekle(n.at(-1),b,iz)
      n.push(b)
    }
    iz.uzunluk+=l;this.kullanilan+=l;this.sonCizgi=this.t
    this.kare++
  }
  kaynakYonu(a,b) {
    // Toz, yıldızın içine kadar giren vuruşun üst yüzünde doğar.
    // Yıldızın dışındaki çizgiler akışa ancak çarpışmayla etki eder.
    const {kaynak,es,kapi}=this.d
    this.yuzey(a,b,kaynak,es&&!kapi?'bol':'agiz')
    if(kapi)this.yuzey(a,b,kapi[1],es?'bol':'cikis')
  }
  yuzey(a,b,q,ad) {
    const yon=this.d.yon
    const dx=b.x-a.x,dy=b.y-a.y
    const x=(a.x+b.x)*.5,y=(a.y+b.y)*.5
    const X=x-q.x,Y=y-q.y,d2=X*X+Y*Y
    const bol=ad==='bol'
    if(d2>q.r*q.r*(bol?1.51:.92)||Y*yon<-q.r*(bol?.58:.25))return
    const d=Math.sqrt(d2),uzun=Math.hypot(dx,dy)||1
    let k=X*dx+Y*dy>0?1:-1
    if(bol) {
      if(Math.abs(dy/uzun)>.053)k=Math.sign(yon*dy)
      if(Math.abs(dx/uzun)<.094)return
      ad=k*dx<0?'sol':'sag'
    }
    const kalite=Math.abs(d-q.r*(bol?.89:.57))-.65*Y*yon
    if(this[ad]&&kalite>this[ad].kalite)return
    this[ad]={x,y,vx:k*dx/uzun,vy:k*dy/uzun,kalite}
  }
  yenile() {
    this.zemin.temizle();this.agiz=null;this.cikis=null;this.sol=null;this.sag=null;this.parca=0;this.kullanilan=0
    for(const iz of this.izler) {
      const n=iz.noktalar
      this.parca+=n.length
      this.kullanilan+=iz.uzunluk+this.d.kalin
      for(let j=1;j<n.length;j++) { this.kaynakYonu(n[j-1],n[j]);this.zemin.ekle(n[j-1],n[j],iz) }
    }
    this.kare++
  }
  geri() {
    const eski=geriBuk(this)
    if(eski)return eski
    const iz=this.izler.pop()
    if(!iz)return
    this.sonSil=this.t
    this.yenile()
    const n=iz.noktalar
    const say=Math.ceil(kis(iz.uzunluk*.36,14,386))
    for(let j=0;j<say;j++){
      const v=this.r()*(n.length-1),p=n[Math.floor(v)],q=n[Math.ceil(v)]
      const k=this.r(),r=k*k
      this.tane(kar(p.x,q.x,v%1),kar(p.y,q.y,v%1)+this.r()*5,(this.r()-.5)*124,-18-r*137,
        (.68+this.r()**2*2.1)*this.d.olcek,5,.24+.52*this.r())
    }
    return iz
  }
  sil() { this.izler.length=0; this.yenile() }
  tane(x,y,vx,vy,boy,tur,son=4.5) {
    if(this.say>=KAP) return
    const p=this.taneler[this.say++]
    p.x=x;p.y=y;p.vx=vx;p.vy=vy;p.yas=0;p.boy=boy;p.tur=tur
    p.ilkIz=p.sonIz=null
    p.yeru=-1;p.faz=this.r()*tam;p.iz=0;p.k=this.r();p.son=son;p.don=0;p.bag=false;p.isin=false;p.nefes=0;p.zip=0;p.zipSure=.055+.38*p.k
    return p
  }
  serp(x,y,k=1,tur=2) {
    for(let j=0;j<k*40;j++) {
      const a=this.r()*tam, v=55+this.r()**2*336
      this.tane(x,y,cos(a)*v,sin(a)*v,1+this.r()**3*4,tur,.32+this.r()*.94)
    }
  }
  dogur() {
    const {kaynak:q,olcek:s}=this.d, r=this.r
    const oyun=sin(this.t*4.75)*.58+sin(this.t*10.3)*.27
    const dagilim=(r()+r()+r()-1.5), cok=r()<.09
    const x=q.x+(8*dagilim+oyun*4)*s
    const bol=this.d.es&&!this.d.kapi
    const aci=bol?(sin(this.t*6.4)*.096+.048*dagilim)*this.d.W:0
    const p=this.tane(x,q.y+(r()-.2)*8*s,(dagilim*(cok?157:32)+oyun*27)*s+aci,(42+91*r())*this.d.yon,(.72+r()**2.7*2.55)*(cok?.78:1)*s,0)
    const b=bol?(this.dokulen%2?this.sag:this.sol):this.agiz
    if(b&&p&&!cok) {
      p.x=b.x+dagilim*6*s
      p.y=b.y-(11+4*p.k)*s*this.d.yon
      if(bol){
        const h=(10+3*p.k)*s*this.d.yon
        p.x+=b.vy*Math.sign(b.vx)*h
        p.y=b.y-h*Math.abs(b.vx)
        p.vx-=aci
      }
      p.vx+=b.vx*215
      p.vy+=b.vy*184
    }
    if(p&&this.gozlem&&this.dokulen%8===1&&this.doluluk<.23)this.gozlem.ata(p,this.d)
    this.dokulen++
  }
  // Eni değişen kapsül ile çözüm. Teğet boyunca enerjinin bir kısmı korunur.
  carp(p,dx,dy) {
    const h=this.zemin.bul(p.x,p.y)
    if(!h || !h.length) return
    const r=this.d.kalin*.44 + p.boy*.8 + (.36+Math.pow(p.k,1.9)*8)*this.d.olcek
    let dmin=r*r,s=null, mx=0,my=0, t0=0
    for(let j=0;j<h.length;j++) {
      const b=h[j],x=p.x-b.a.x,y=p.y-b.a.y
      const t=kis(x*b.x+y*b.y,0,b.l)
      const nx=x-b.x*t,ny=y-b.y*t,dd=nx*nx+ny*ny
      if(dd>=dmin) continue
      dmin=dd;s=b;mx=nx;my=ny;t0=t
    }
    if(!s) return
    let d=Math.sqrt(dmin)
    const ters=mx*(mx-dx)+my*(my-dy)<0 && t0>0 && t0<s.l
    if(d<.001) { mx=-s.y;my=s.x;if(mx*dx+my*dy>0){mx=-mx;my=-my} }
    else {mx/=d; my/=d}
    if(ters) {mx=-mx;my=-my;d=-d}
    p.x+=mx*(r-d)
    p.y+=my*(r-d)
    let vn=mx*p.vx+my*p.vy
    if(vn<0) {
      const ilk=p.iz<=0
      const sek=ilk?(.033+.53*p.k**3):.004
      p.vx-=mx*vn*(1+sek)
      p.vy-=my*vn*(1+sek)
      if(ilk && vn<-110) {
        let kayma=p.vx*s.x+p.vy*s.y
        const dogru=Math.abs(s.y)>.047?Math.sign(s.y)*this.d.yon:Math.sign((this.d.ay.x-p.x)*s.x)
        const itme=dogru*Math.max(0,Math.abs(vn)*(.56+.24*p.k)-Math.abs(kayma)*.35)
        p.vx+=s.x*itme
        p.vy+=s.y*itme
        if(p.k<.14) this.tane(p.x,p.y,p.vx*.17+(this.r()-.5)*190,-60-this.r()*130,.8+this.r()*1.3,1,.25+this.r()*.3)
      }
    }
    p.zip+=ADIM
    if(p.zip>p.zipSure && my*this.d.yon<-.25 && p.k>.28 && Math.abs(p.vx)>95){
      const it=(35+165*this.r()**2)*this.d.olcek
      p.vx+=mx*it;p.vy+=my*it
      p.zip=0;p.zipSure=.05+.26*this.r()
    }
    p.ilkIz??=s.vurus
    p.sonIz=s.vurus
    p.bag=true;p.iz=.064
  }
  etkilesim(p) {
    const d=this.d,k=d.olcek
    if(p.bag)for(let j=0;j<d.yildizlar.length;j++){
      const y=d.yildizlar[j], z=this.yildiz[j]
      if(z.t||y.tur==='kapi'&&!p.isin||y.tur==='nefes'&&!p.nefes)continue
      const dx=p.x-y.x,dy=p.y-y.y
      if(dx*dx+dy*dy < (y.r+7*k)**2) {
        z.n++
        if(z.n>=5) {
          z.t=this.t
          this.serp(y.x,y.y,1.65,2)
          this.haber.push({tip:'yildiz',x:y.x/d.W,n:this.puan-1})
        }
      }
    }
    if(d.kapi&&!p.isin&&p.bag) {
      const [u,v]=d.kapi, x=p.x-u.x,y=p.y-u.y
      const r2=x*x+y*y
      if(r2<(u.r*1.64)**2) {
        const kuvvet=ADIM*21*(1-yum(u.r,u.r*1.64,Math.sqrt(r2)))
        p.vx-=x*kuvvet;p.vy-=y*kuvvet
      }
      if(r2<u.r*u.r) {
        if(p.yeru>=0)this.gozlem.kapi(p,u,v,d)
        p.x=v.x+x*.17; p.y=v.y+y*.13
        p.vx=k*(this.r()-.5)*86+.021*p.vx; p.vy=d.yon*79+.063*p.vy
        // Çıkışın içinden bir çizgi geçiyorsa tanecik o çizginin üstüne düşer.
        // Tebeşiri iki uçtan hangisinden tutarsak tutalım eğim aynı kalır.
        const e=d.es?(p.k<.5?this.sol:this.sag):this.cikis
        if(d.es&&!e)p.vx+=(p.k-.5)*d.W*.23
        if(e){
          const yuk=(11+4*p.k)*k*d.yon
          p.x=e.x+(p.k-.5)*k*4+yuk*e.vy*Math.sign(e.vx)
          p.y=e.y-yuk*Math.abs(e.vx)
          p.vx+=e.vx*218
          p.vy+=e.vy*182
        }
        p.yas=0;p.iz=0;p.isin=true
        this.gecitAnlari[this.kapidan%12]=this.t
        this.sonKapi=this.t;this.kapidan++;this.gecti++
        if(p.k>.93) {
          this.tane(u.x+x,u.y+y,-x*1.32,-y*1.32,1+this.r(),4,.21)
          this.tane(v.x,v.y,p.vx*3,p.vy*.32,1+this.r(),4,.49)
        }
      }
    }
    if(d.kara) {
      const q=d.kara, x=q.x-p.x,y=q.y-p.y,rr=x*x+y*y
      if(rr<q.r*q.r) {
        this.yutulan++;this.sesYut++
        this.yuttu={x:p.x/d.W,y:p.y*.001}
        p.son=0;return
      }
      const f=5.42*q.r*q.r/rr
      p.vx+=ADIM*(x-.52*y)*f
      p.vy+=ADIM*(y+.52*x)*f
    }
    if(d.akis&&p.bag&&!p.nefes){
      const q=d.akis
      const u=Math.abs(q.x-p.x),f=q.y-p.y
      if(u<q.r*.78 && f>-q.r*.07 && f<185){
        // Dikey nefes su sütununu kırar. Çarpma anındaki hız ve yer
        // balistik yayın tepesini, düşüş yönünü ve saçılmayı belirler.
        const dus= Math.sqrt(2180*Math.max(235,p.y-174))
        p.vy=-dus*(1.043+.048*(p.k-.43))+.028*p.vy
        p.vx=d.W*(.274+.046*(p.k-.49))+.086*kis(p.vx-.35*d.W,-.182*d.W,.22*d.W)
        p.iz=0;p.nefes=this.t
        this.sonNefes=this.t
        this.nefes++
        this.sicrayan++
        if(p.k>.924) this.tane(p.x,p.y,76*(this.r()-.3),p.vy*.3,1+this.r(),4,.32+this.r()*.41)
      }
    }
    for(let j=0;j<d.engeller.length;j++) {
      const q=d.engeller[j]
      const x=(p.x-q.x)/q.oran, y=p.y-q.y
      if(x*x+y*y<q.r*q.r) {
        this.yutulan++; this.sesYut++
        this.yuttu={x:p.x/d.W,y:p.y*.001}
        if(p.k>.84) {
          this.tane(p.x,p.y,(this.r()-.5)*112,-80-this.r()*60,1+this.r()*1.5,3,.18+this.r()*.49)
        }
        p.son=0
        return
      }
    }
  }
  adim() {
    const dt=ADIM, {W,olcek:sc}=this.d
    this.t+=dt
    if(this.d.orbite)this.d.orbite(this.t)
    if(!this.doldu) {
      this.ver+=this.akim*dt
      while(this.ver>=1) { this.dogur(); this.ver-=1 }
    }
    let n=0,cx=0,hiz=0
    const g=1090*this.d.yon
    for(let i=this.say-1;i>=0;i--) {
      const p=this.taneler[i]
      p.yas+=dt
      p.iz-=dt
      if(p.tur) {
        const fren=p.tur===1?.99:p.tur===5?.988:.975
        p.vx*=fren; p.vy=p.vy*fren+dt*(p.tur===1?535:p.tur===5?347:74)
        p.x+=p.vx*dt; p.y+=p.vy*dt
      } else {
        if(p.yeru>=0)this.gozlem.yeni(p,this.d)
        if((this.d.i>0||this.d.gece)&&!this.doldu)this.etkilesim(p)
        const hedef=this.d.es&&p.x>W*.5?1:0,q=this.d.aylar[hedef]
        const ax=q.x-p.x,ay=q.y-p.y,d2=ax*ax+ay*ay
        const rad=q.r*1.96
        if(d2<rad*rad || this.doldu) {
          const d=Math.sqrt(d2), k=this.doldu?4900:3500*(1-yum(q.r*.72,rad,d))
          p.vx+=ax*k*dt/Math.max(1,d);p.vy+=ay*k*dt/Math.max(1,d)
          if(d<q.r*1.32) {
            p.don+=dt
            // Küçük ayın çevresini daha kısa sürede dolaşan tozun
            // sönümü de aynı oranda hızlı olmalı.
            const boy=kis(q.r/77,.44,1),fren=1-.053/boy
            const don=(p.k*1.24+.1)*(1-yum(.14*boy,.6*boy,p.don))
            p.vx=p.vx*fren+ay*k*dt*don/Math.max(1,d)
            p.vy=p.vy*fren-ax*k*dt*don/Math.max(1,d)
          }
          if(d<q.r*.55 || p.don && d<q.r*.97 && p.yas>3.7) {
            if(!this.doldu&&p.bag&&this.oran(hedef)<1) {
              // Köprüyü ve göğe taşınan çizgiyi, bir tanenin baştan
              // sona katettiği yoldaki gerçek temaslardan seç.
              if(p.sonIz)p.sonIz.giden++
              if(p.ilkIz&&p.ilkIz!==p.sonIz)p.ilkIz.giden++
              if(p.yeru>=0&&this.doluluk<.242)this.gozlem.varis(p,this.d)
              if(this.ilkAy<0)this.ilkAy=this.t
              this.pay[hedef]++;this.toplam++
              this.varisX+=q.x
              this.yeni++
            }
            if(p.k>.9) this.serp(p.x,p.y,.017)
            p.son=0
          }
        }
        p.vy+=dt*g*(p.don?.07:1)
        p.vx+=sin(5.4*this.t+p.faz)*dt*36*sc
        const vv=p.vx*p.vx+p.vy*p.vy, v=Math.sqrt(vv)
        const amorti=(v>1190?1190/v:1)*(p.iz>0?.9994:.9989)
        p.vx*=amorti;p.vy*=amorti
        const dx=p.vx*dt,dy=p.vy*dt
        p.x+=dx;p.y+=dy
        if(this.izler.length && !p.don && !this.doldu && (!p.nefes||this.t-p.nefes>.084)) this.carp(p,dx,dy)
        // Yalnız gerçekten denize ulaşan iri taneler halka bırakır.
        // Çarpışma hesabının rastgele sayı sırasını değiştirme.
        if((this.d.i===1||this.d.i===2)&&p.k>.74&&p.vy>220&&p.son&&!this.doldu&&this.t-this.sonSu>.122){
          const z=(this.d.i===1?831:859)+92*(p.faz/tam)
          if(p.y>=z&&p.y-dy<z) {
            this.sonSu=this.t
            this.damla={x:p.x/W,y:z*.001,guc:.178+.222*kis(p.vy/1050)*p.k}
          }
        }
        if(p.iz>0) { n++;cx+=p.x;hiz+=v }
      }
      if(p.yas>=p.son || p.x>W+42 || p.x<-42 || p.y>1018 || p.y<-80) {
        p.ilkIz=p.sonIz=null
        this.taneler[i]=this.taneler[--this.say];this.taneler[this.say]=p
      }
    }
    this.carpan=n
    if(!this.doldu&&this.toplam>=this.gerek&&!this.eksik) {
      this.doldu=this.t
      for(const ay of this.d.aylar)this.serp(ay.x,ay.y,5)
    }
    // Birkaç serseri tanenin düşmesi yardımı sonsuza dek ertelemesin.
    if(this.t-this.sonOlcum>.38) {
      if(this.toplam-this.onceki>=this.gerek*.016)this.sonBasari=this.t
      this.sonOlcum=this.t;this.onceki=this.toplam
    }
    this.cx=n?cx/n:W*.5
    this.hiz=n?hiz/n:0
  }
  ilerle(dt) {
    this.yeni=0;this.sesYut=0;this.nefes=0;this.gecti=0;this.yuttu=null
    this.varisX=0;this.damla=null
    this.birik+=dt
    while(this.birik>=ADIM) {this.adim();this.birik-=ADIM}
  }
}
