import {Taneler} from './taneler.js'
import {gokte} from './otuzalti.js'
import {kagit,yazi,yol,isilti} from '../oyna/kalem.js'
import {textura} from '../oyna/tabaka.js'
import {kis,kar,yak,yum,sin,cos} from '../oyna/matematik.js'
import {tuslar} from '../oyna/resim.js'

// Silginin altında kalan gökte özgürce çiz. Bir yıldız kümesini silmek
// diğer vuruşları bozmaz. Yavru en son sağlam kalan izi takip eder.
function etiket(m,kalem=false) {
  const c=kagit(510,128,1.4)
  yazi(c,m,296,60,{boy:42,en:355,don:-.043,kalin:.139})
  c.save();c.translate(85,61);c.rotate(kalem?-.61:-.2)
  if(kalem) {
    yol(c,'M-44 -10 Q-60 0 -44 10 L42 9 Q53 -1 43 -9 Z M-35 -1 L39 -2',7)
    isilti(c,-69,-5,16)
  } else {
    yol(c,'M-43 -20 L42 -21 L45 22 L-44 21 Z M-40 9 L41 6 M-42 16 L42 14',4.5)
    yol(c,'M-25 -9 Q-15 -1 4 -8 M18 -1 L34 -6',2.5,.61)
  }
  c.restore()
  return textura(c)
}

export function imzaTusu(){return etiket('Göğe çiz',true)}

const takipSuresi=(boy,s)=>kis(boy/(266*s),1.62,12)

export class Defter {
  constructor(r,sema,balina,yavru,resim){
    Object.assign(this,{r,sema,balina,yavru,resim})
    this.toz=new Taneler(r)
    this.hazir=this.toz.hazir
    const c=kagit(830,155,1.3)
    yazi(c,'Bir iz bırak',415,74,{boy:55,en:769,kalin:.125,don:-.033})
    this.ad=textura(c)
    this.tuslar=[etiket('Silgi'),etiket('Tebeşir',true)]
    this.acik=false
    this.t=0
    this.yollar=[]
  }
  ac(W,t) {
    this.boyut(W)
    this.acik=true;this.silgi=false
    this.basladi=false
    this.aktif=null;this.anne=0;this.sonSes=-2
    this.isiklar=null;this.annePoz=null;this.yavruPoz=null
    this.yon=1;this.x=.325;this.y=.611;this.aci=.15
    this.t0=this.t=t
    if(!this.yollar.length)this.sifirla()
    else this.izle()
  }
  kapat(){
    this.acik=false
    this.imzala()
  }
  imzala(){
    // Çizimin kalan kısmını, en boy oranını koruyarak, açılan pencereye sığdır.
    let x=1,y=1,u=0,v=0
    for(const iz of this.yollar)for(const p of iz.n){
      if(p.sil)continue
      x=Math.min(x,p.x);u=Math.max(u,p.x)
      y=Math.min(y,p.y);v=Math.max(v,p.y)
    }
    this.eser=u>=x?{x:(x+u)/2,y:(y+v)/2,w:u-x,h:v-y}:null
    this.balina?.imzala(this.yollar,this.eser,this.W)
  }
  imza(t,W,el,hedef,g,yer){
    const e=this.eser
    if(!e)return
    const dik=W<1080
    const k=yer?.k??Math.min((dik?.46:.422)/Math.max(.01,e.w),(dik?.104:.166)/Math.max(.01,e.h),1)
    const s=kis(W/1030,.48,1.1)
    const u=(.5-e.x)*k+(yer?.x??.5)-.5,v=(.5-e.y)*k+(yer?.y??(dik?.441:.466))-.5
    this.toz.ciz(t,W,s,el,el,0,hedef,kar(k,1,g),u*(1-g),v*(1-g),.88+.12*g)
  }
  // Çizim silginin açtığı yere dönerken balinaları son yüzdükleri
  // konumdan yavaşça uğurla. Gökteki çizgi aynı taneciklerden oluşur.
  ugurla(t,hedef,g){
    const k=yum(.43,.997,g)
    if(!k||this.acik||!this.annePoz)return
    const a=this.annePoz,b=this.yavruPoz
    this.balina.ciz({...a,t,hedef,alfa:a.alfa*k,y:a.y+.097*(1-k)})
    this.yavru.ciz({...b,t,hedef,alfa:b.alfa*k,x:b.x+.064*b.yon*(1-k)})
  }
  tahtada(t,W,el,hedef,zoom,x,y,gece) {
    const e=this.eser
    if(!e)return
    const dik=W<1080,s=kis(W/1030,.48,1.1)
    const k=Math.min((dik?.242:.205)/Math.max(.01,e.w),(dik?.09:.108)/Math.max(.01,e.h),.78)
    const X=(gece?.66:dik?.445:.411)+(.5-e.x)*k
    const Y=(gece?.779:dik?.748:.691)+(.5-e.y)*k
    const yaklas=1-yum(31,201,Math.hypot(el.x*W-X*W,el.y*1000-Y*1000)/s)
    this.toz.ciz(t,W,s,el,el,0,hedef,k*zoom,(X-.5)*zoom+x-.5,(Y-.5)*zoom+y-.5,.43+.43*yaklas)
  }
  sifirla() {
    this.toz.temizle()
    this.ilk=null;this.son=null;this.takip=null
    this.yollar=[]
    this.silgi=false
    this.eser=null;this.aktif=null;this.alan=null
    this.balina?.imzala([],null,this.W)
  }
  sigdir(W,s) {
    this.kisaTut(true)
    // Dönüşte eklenen boş kenarları ancak üzerlerine çizilmişse hesaba kat.
    // Böylece eski yöne dönünce çizim de eski büyüklüğüne kavuşur.
    let {w,h}=this.alan||{w:this.W,h:1000}
    for(const iz of this.yollar)for(const p of iz.n)if(!p.sil){
      w=Math.max(w,Math.abs(p.x-.5)*2*this.W)
      h=Math.max(h,Math.abs(p.y-.5)*2000)
    }
    const k=Math.min(W/w,1000/h),kx=k*this.W/W
    this.alan={w:w*k,h:h*k}
    const tasi=p=>{
      p.x=.5+(p.x-.5)*kx
      p.y=.5+(p.y-.5)*k
    }
    for(const iz of this.yollar){
      iz.boy*=k;iz.parla*=k
      for(const p of iz.n){tasi(p);p.s*=k}
    }
    this.toz.boyut(kx,k)
    if(this.son)tasi(this.son)
    if(this.eser){
      tasi(this.eser)
      this.eser.w*=kx;this.eser.h*=k
    }
    if(this.takip){
      const y=this.takip,boy=y.b-y.a
      const evre=(this.t-y.t)/takipSuresi(boy,this.s)
      y.a*=k;y.b*=k
      y.t=this.t-evre*takipSuresi(boy*k,s)
      tasi(this)
      this.x=kis(this.x,.064,.936);this.y=kis(this.y,.072,.895)
    }
  }
  boyut(W) {
    if(this.W===W)return
    const dik=W<1080,s=kis(W/1030,.48,1.1)
    if(this.yollar.length)this.sigdir(W,s)
    this.W=W;this.s=s
    this.dugmeler=tuslar({tek:true,i:1,W,olcek:this.s,dik})
    this.arac={ad:'arac',x:.5*W,y:914,boy:Math.min(W*.403,258)}
  }
  tusa(x,y) {
    const p=this.arac,X=x*this.W,Y=y*1000
    if(Math.abs(X-p.x)<p.boy*.53&&Math.abs(Y-p.y)<49*this.s+19)return p
    return this.dugmeler.find(p=>(p.ad!=='geri'||this.yollar.length)&&Math.hypot(X-p.x,Y-p.y)<p.boy*.61)
  }
  aracDegistir() {this.birak();this.silgi=!this.silgi}
  basla(x,y,basinc,t) {
    this.basladi=true
    this.t=t;this.ilk??=t
    this.son={x,y}
    this.takip=null
    if(this.silgi){this.sil(x,y,x,y);return}
    if(!this.yollar.length)this.alan=null
    const iz={ilk:this.toz.n,son:this.toz.n,n:[],boy:0,parla:0}
    this.yollar.push(iz)
    this.aktif=iz
    this.nokta(x,y,basinc,0)
  }
  nokta(x,y,basinc,l) {
    const iz=this.aktif
    iz.boy+=l
    const a=iz.boy>=iz.parla
    if(a)iz.parla=iz.boy+(52+40*this.toz.R())*this.s
    const i=this.toz.ekle(x,y,this.t,a,basinc)
    iz.son=this.toz.n
    iz.n.push({x,y,i,j:iz.son,s:iz.boy})
  }
  uzat(x,y,basinc,t){
    if(!this.son)return
    this.t=t
    const {x:u,y:v}=this.son
    const l=Math.hypot(this.W*(x-u),1000*(y-v))
    if(l<.83*this.s)return
    if(this.silgi)this.sil(u,v,x,y)
    else if(this.aktif){
      const n=Math.min(2048,Math.ceil(l/(2.57*this.s)))
      for(let j=1;j<=n;j++)this.nokta(kar(u,x,j/n),kar(v,y,j/n),basinc,l/n)
    }
    this.son={x,y}
    this.kisaTut()
  }
  kisaTut(kesin=false) {
    const ilk=this.toz.n-this.toz.say
    while(this.yollar.length&&this.yollar[0].son<=ilk)this.yollar.shift()
    const iz=this.yollar[0]
    if(iz&&iz.n.length>0&&iz.n[0].i<ilk-(kesin?0:1500)) {
      iz.n=iz.n.filter(p=>p.j>ilk)
      iz.ilk=ilk
    }
  }
  sil(x0,y0,x1,y1) {
    const W=this.W,dx=(x1-x0)*W,dy=(y1-y0)*1000,l=dx*dx+dy*dy||1
    const k=Math.min(1,W/645)
    for(const iz of this.yollar)for(const p of iz.n){
      if(p.sil)continue
      const x=(p.x-x0)*W,y=(p.y-y0)*1000,u=kis((x*dx+y*dy)/l)
      const ax=x-u*dx,ay=y-u*dy
      if(Math.abs(ax)<75*k&&Math.abs(ay+.133*ax)<36*k) {
        p.sil=true
        this.toz.sil(p.i,p.j,this.t)
      }
    }
    this.yollar=this.yollar.filter(iz=>iz.n.some(p=>!p.sil))
  }
  geri() {
    this.aktif=null
    const iz=this.yollar.pop()
    if(iz)this.toz.sil(iz.ilk,iz.son,this.t)
    this.izle()
    this.imzala()
    return iz
  }
  birak(){
    const iz=this.aktif
    if(iz&&iz.boy>38*this.s&&this.son&&iz.n.length){
      this.toz.parla(this.son.x,this.son.y,this.t)
      iz.son=iz.n.at(-1).j=this.toz.n
    }
    this.aktif=null;this.son=null
    this.kisaTut(true)
    this.izle()
    this.imzala()
    this.birakti=this.t
  }
  izle() {
    this.takip=null
    // Silgi bir yolu böldüyse araya görünmez bir köprü kurma.
    for(let i=this.yollar.length-1;i>=0;i--){
      const iz=this.yollar[i]
      let en=0,a=null,p=null,son=null
      for(const b of iz.n){
        if(b.sil){p=null;continue}
        p??=b
        if(b.s-p.s>en){en=b.s-p.s;a=p;son=b}
      }
      if(en<39*this.s)continue
      this.takip={iz,a:a.s,b:son.s,t:this.t}
      break
    }
  }
  konum(u) {
    const {iz,a,b}=this.takip
    const q=iz.n,s=kar(a,b,kis(u))
    let l=0,h=q.length-1
    while(l+1<h){const i=(l+h)>>1;if(q[i].s>s)h=i;else l=i}
    const k=kis((s-q[l].s)/(q[h].s-q[l].s||1))
    return {x:kar(q[l].x,q[h].x,k),y:kar(q[l].y,q[h].y,k)}
  }
  ciz(t,dt,el,sus) {
    this.t=t
    const W=this.W,s=this.s
    const sure=t-this.t0,alfa=yum(.06,.88,sure)
    const y=this.takip
    const yavas=.45+.55*yum(.2,1.4,sure)
    const bakx=.5+.32*sin(t*.63),baky=.633+.091*cos(t*.81)
    let x=el.basili?el.x:bakx,v=el.basili?el.y:baky,izle=0
    if(y) {
      const boy=y.b-y.a
      const j=(t-y.t)/takipSuresi(boy,s)
      const u=.5-.5*cos(j*Math.PI)
      izle=yum(0,.45,t-y.t)
      const q=this.konum(u)
      x=q.x;v=q.y
    }
    const dx=x-this.x
    if(dx*this.yon<-.019)this.yon=-this.yon
    const once=this.y
    this.x=yak(this.x,kis(x,.064,.936),y?12:3.32,dt)
    this.y=yak(this.y,kis(v,.072,.895),y?10:3.32,dt)
    this.aci=yak(this.aci,kis(.78*(this.y-once)*this.yon/(dt+.0001),-.88,.88),6.32,dt)
    const yukari=el.basili?.086:.036
    const p={x:this.x,y:this.y-yukari*s-.008*sin(t*1.6)}
    this.sema.ciz({t,x:(el.x-.5)*.86,y:(el.y-.5)*.87,gecis:.136,donus:.35+.086*sin(.16*t),soluk:.32})
    const gorunsun=this.eser&&!el.basili?yum(.05,1.1,t-(this.birakti??this.t0)):0
    const goster=this.anne=yak(this.anne,gorunsun,el.basili?5.8:4.4,dt)
    this.annePoz={t,x:.526+(.27-.166*goster)*sin(.25*t),y:.844-.044*goster+.04*cos(.31*t),boy:Math.min(.547,674/W)*(1+.514*goster),don:-.051+.086*sin(.56*t),alfa:(this.ilk?.19+.63*goster:.32)*alfa}
    this.yavruPoz={t,...p,boy:Math.min(.208,191/W)*(.75+.25*yavas),yon:this.yon,don:this.aci+.052*sin(t*2.1),alfa:.96*alfa,isik:.82,nefes:(.5+.5*cos(t*1.64))**14}
    this.balina.ciz(this.annePoz)
    this.toz.ciz(t,W,s,el,p,izle)
    this.yavru.ciz(this.yavruPoz)
    const b=this.resim.b
    b.basla();b.konum()
    if(this.iki)gokte(b,this,t,dt,alfa)
    const vurgulu=!el.basili&&!el.dokun?this.tusa(el.x,el.y):null
    for(const q of this.dugmeler){
      if(q.ad==='geri'&&!this.yollar.length)continue
      b.kart(this.resim.e[q.ad==='ses'&&sus?'sus':q.ad],q.x,q.y,q.boy,q.boy,0xfff7df,(q===vurgulu?1:.84)*alfa,-.032,.42)
    }
    const q=this.arac
    const gen=Math.min(W*.748,710),op=this.ilk===null?1:1-yum(0,.66,t-this.ilk)
    b.kart(this.ad,.5*W,213,gen,gen*.187,0xfff8de,op*alfa,-.012,.53)
    b.isik(q.x,q.y,q.boy*.51,0x30bcea,(vurgulu===q?.36:.15)*alfa,0,1.43)
    b.kart(this.tuslar[+this.silgi],q.x,q.y+q.boy*.012,q.boy,q.boy*.251,0x0a1322,alfa*.81,0,.08)
    b.kart(this.tuslar[+this.silgi],q.x,q.y,q.boy,q.boy*.251,0xeefaff,(q===vurgulu?1:.96)*alfa,0,.36,false,-1,0xeefaff,5)
    b.bitir()
  }
}
