import {kar,kis,yum,sin,cos,tam} from './matematik.js'

export function anaIz(izler){
  return izler.reduce((a,b)=>!a||b.giden>a.giden||b.giden===a.giden&&b.uzunluk>a.uzunluk?b:a,null)
}

// Tozun küçük bir alt kümesinin gerçekten geçtiği noktaları kısa süre tut.
// Sadece bir çizgiye değip aya varmış tanecik rehber olabilir.
export class Izle {
  constructor(kapi=false) {
    this.aralik=kapi?560:288
    this.havuz=new Float32Array((kapi?896:512)*this.aralik)
    this.bas=0
    this.iyi=Infinity
    this.yol=null
  }
  ata(p,d) {
    const i=this.bas
    p.yeru=i
    this.bas=(i+this.aralik)%this.havuz.length
    p.uz=0;p.an=0;p.kagit=0;p.fren=0;p.ayrac=0
    this.nokta(p,d.kaynak.x/d.W,d.kaynak.y*.001)
  }
  nokta(p,x,y) {
    if(p.uz>=this.aralik-1)return
    const i=p.yeru+p.uz
    this.havuz[i]=x;this.havuz[i+1]=y
    p.uz+=2
  }
  kapi(p,u,v,d){
    this.nokta(p,u.x/d.W,u.y*.001)
    p.ayrac=p.uz;p.fren=0
    this.nokta(p,v.x/d.W,v.y*.001)
  }
  yeni(p,d) {
    if(p.fren)return
    if(p.iz>0)p.kagit++
    if(++p.an%4)return
    this.nokta(p,p.x/d.W,p.y*.001)
    const q=d.es&&p.x>d.W*.5?d.es:d.ay
    const x=p.x-q.x,y=p.y-q.y
    if(x*x+y*y<q.r*q.r*1.97)p.fren=1
  }
  varis(p,d) {
    if(!p.bag||p.kagit<4||p.uz<10)return
    // Hızlı veya ince çizgiler de hesaba katılır. Serbest uçuşu az olanı seç.
    const hedef=d.es&&p.x>d.W*.5?1:0
    if(this.hedef!==undefined&&hedef!==this.hedef)return
    const bedel=p.yas-.008*p.kagit+.85*p.k
    if(this.iyi<bedel)return
    this.iyi=bedel
    this.hedef=hedef
    const ay=d.aylar[hedef]
    this.nokta(p,ay.x/d.W,ay.y*.001)
    const iz=this.havuz.subarray(p.yeru,p.yeru+p.uz)
    // Kapılar arasındaki sıçrayışı düzleştirip bir yay gibi birleştirme.
    if(p.ayrac>=4&&p.uz-p.ayrac>=4){
      this.ilk=egri(iz.subarray(0,p.ayrac),d.W*.001)
      this.yol=egri(iz.subarray(p.ayrac),d.W*.001)
    }else{
      this.ilk=null
      this.yol=egri(iz,d.W*.001)
    }
  }
}
function egri(p,oran) {
  const n=p.length/2
  const a=[]
  let s=0
  for(let i=0;i<n;i++){
    let x=0,y=0,w=0
    const q=Math.min(i,2,n-1-i)
    for(let j=-q;j<=q;j++){
      const u=3-Math.abs(j)
      x+=u*p[2*(j+i)];y+=u*p[2*(j+i)+1];w+=u
    }
    x/=w;y/=w
    if(i>0)s+=Math.hypot((x-a[i-1].x)*oran,y-a[i-1].y)
    a.push({x,y,s})
  }
  return t=>{
    const v=kis(t)*s
    let i=1
    while(i<n-1&&a[i].s<v)i++
    const b=a[i-1],c=a[i],f=kis((v-b.s)/(c.s-b.s||1))
    return {x:kar(b.x,c.x,f),y:kar(b.y,c.y,f)}
  }
}

// Yavru akıntının kaynağını arıyor. Hangi yolu izleyeceğine
// oyuncunun çizdiği yolların üstünde kayan ilk başarılı akış karar verir.
export function yuzucu(m,t,el) {
  const d=m.d,{i,W,dik}=d
  const a=d.aylar[m.gozlem?.hedef??0],yon=d.kaynak.x>a.x?1:-1
  const p=m.doluluk
  const yas=m.doldu?m.t-m.doldu:0
  const x0=i===0?.834:d.es?.5:yon>0?.159:.84
  const y0=i===0?(dik?.264:.252):i===1?.697:.721
  const o=m.gozlem?.yol
  const k=yum(.025,.303,p)
  const ilerle=yum(.239,1,p)
  const t0=kis(.96-.86*ilerle)
  const v=o?o(t0):{x:a.x/W,y:a.y*.001}
  const yKay=(!i?-1:1)*(dik?.038:.067)
  const dikey=el.y-y0,yatay=el.x-x0
  const mesafe=Math.hypot(yatay*W*.001,dikey)
  const etki=1-yum(.01,.216,mesafe)
  const x=kar(x0+.014*sin(t*.93)+yatay*.068*etki,v.x,k)
  const y=kar(y0+(dik?.009:.016)*sin(t*1.44)+dikey*etki*.071,v.y+yKay,k)
  const dal=sin(tam*.5*k)
  let egim=0
  if(o){
    const q=o(t0+.061),r=o(t0-.061)
    egim=kis(Math.atan2((r.y-q.y)*yon,Math.abs(q.x-r.x)*W*.001),-.77,.77)
  }
  const son=yum(.12,1.16,yas)
  const alfa=(i?yum(.26,1.2,m.t):1)*(1-yum(.37,1.17,yas))
  const buyuk=i?(dik?.206:.102):(dik?.231:.144)
  const boy=buyuk*(1-.29*k)*(.983+.031*cos(t*1.2))*(1+son*.47)
  return {
    x:x+dal*yon*.043+yon*son*.112,y:y-.021*dal-.16*son,
    boy,yon,don:egim*k+.064*sin(t*1.64)+.54*dal*yon*(i?-1:1)-.44*son*yon,
    isik:kis(p*1.83+etki*.56),alfa,nefes:Math.max(etki*.64,1-yum(.012,.063,Math.abs(p-.79)))*.86,
  }
}
