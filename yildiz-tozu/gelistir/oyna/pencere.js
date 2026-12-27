import {kar,kis,sin,cos,rast,yak,yum,tam} from './matematik.js'

// Silginin her yeni parçası küçük bir gök parçasına karşılık gelir.
// Aynı noktayı tekrar ovalamak pencereyi büyütmez.
const N=114,M=77
export class Pencere {
  constructor(yavru,resim) {
    this.yavru=yavru;this.resim=resim
    this.alan=new Uint8Array(N*M)
    this.d={i:6}
    this.taneler=Array.from({length:2350},()=>({}))
    this.r=rast(391)
    this.sifirla()
  }
  sifirla(){
    this.alan.fill(0)
    this.acik=0;this.say=0;this.ileri=0
    this.silinen=0;this.yuva=null
    this.bas=null;this.t=0;this.son=null
    this.x=.547;this.y=.461;this.yon=-1;this.don=0
    this.yeni=null
  }
  // Silgi kenardan da bir pencere açabilir. El aynı yerde kaldığında
  // yeni alan kazanılmaz. Balinalar ise cümlenin arkasında bekler.
  get gecit(){return this.acik>.18||this.silinen>=.0175*N*M}
  // Görünür hücrelerden oluşan dikdörtgenleri satır satır tara.
  // Birbirinden ayrı iki deliğin arasına veya yazının altına iz düşmesin.
  yer(W,eser=null) {
    const once=this.yuva
    if(once&&once.W===W&&once.sayi===this.silinen&&once.eser===eser)return once
    const dik=W<1080,x0=.5,y0=dik?.441:.466
    const w=Math.max(.01,eser?.w??.49),h=Math.max(.01,eser?.h??.24)
    const ust=Math.min((dik?.46:.422)/w,(dik?.104:.166)/h,1)
    let en=-1,x=x0,y=y0,k=ust
    const boy=new Uint8Array(N+1),yigin=new Int16Array(N+1)
    for(let i=0;i<M;i++){
      let n=0
      for(let j=0;j<=N;j++){
        boy[j]=j<N&&this.alan[i*N+j]?boy[j]+1:0
        while(n&&boy[yigin[n-1]]>boy[j]) {
          const l=boy[yigin[--n]],ilk=n?yigin[n-1]+1:0
          const gen=(j-ilk)/N,yuk=l/M
          const z=Math.min(ust,gen*.94/w,yuk*.91/h)
          const dx=w*z*.5+gen*.026,dy=h*z*.5+yuk*.043
          const u=kis(x0,ilk/N+dx,j/N-dx)
          const v=kis(y0,(i+1-l)/M+dy,(i+1)/M-dy)
          const deger=z/ust-.14*Math.hypot(u-x0,v-y0)
          if(deger>en){en=deger;x=u;y=v;k=z}
        }
        yigin[n++]=j
      }
    }
    return this.yuva={W,eser,sayi:this.silinen,x,y,k}
  }
  toz(x,y,vx,vy,boy,tur,son) {
    if(this.say>=this.taneler.length)return
    const p=this.taneler[this.say++]
    p.x=x;p.y=y;p.vx=vx;p.vy=vy;p.boy=boy;p.yas=0;p.tur=tur
    p.son=son;p.faz=this.r()*tam;p.k=this.r()
  }
  sil(px,py,r,W,p) {
    // Tahtadaki hareketi ekrana geri taşı. Üç boyutlu sahnede
    // görünen silginin açısı ve genişliği aynı kalır.
    const x=(p.x+(px/W-.5)*p.k)*W,y=(p.y+(py*.001-.5)*p.k)*1000
    const w=r*.458*p.k,h=r*.19*p.k
    const s=kis(W/1030,.49,1.12)
    const j0=Math.max(0,Math.floor((x-w)*N/W)),j1=Math.min(N-1,Math.ceil((x+w)*N/W))
    const i0=Math.max(0,Math.floor((y-1.27*h)*M*.001)),i1=Math.min(M-1,Math.ceil((y+1.27*h)*M*.001))
    let maruz=0
    const rx=Math.min(492,W*.357),ry=Math.min(153,W*.191)
    const sol=(p.x-.5*p.k)*W,sag=(p.x+.5*p.k)*W
    const ust=(p.y-.434*p.k)*1000,alt=(p.y+.431*p.k)*1000
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
      const id=i*N+j
      if(this.alan[id])continue
      const u=(j+.5)*W/N,v=(i+.5)*1000/M
      if(Math.abs(v-y+.11*(u-x))>h||Math.abs(u-x)>w||v<ust||v>alt||u<sol||u>sag)continue
      this.alan[id]=1
      this.silinen++
      const agirlik=1-((u-W*.5)/rx)**2-((v-471)/ry)**2
      if(agirlik>0) {
        this.acik+=agirlik*W*1000/(N*M*rx*ry*1.570796)
        this.yeni={x:u/W,y:v/1000}
      }
      if(this.r()<.46) {
        maruz++
        const f=this.r()
        this.toz(u,v,(u-x)*1.3,(v-y)*1.76-(16+117*f)*s,(.72+1.76*f)*s,this.r()<.8?4:2,.58+f*.91)
      }
    }
    // Birikmiş toz, silinen yerin kenarından kalkar.
    if(maruz>1) {
      for(let j=0;j<3;j++) {
        const a=tam*this.r(),f=this.r()
        this.toz(x+cos(a)*w,y+sin(a)*h,cos(a)*97*s,sin(a)*78*s,(.9+1.5*f)*s,4,.31+f*.61)
      }
    }
  }
  kare(t,W,el) {
    const dt=kis(t-this.t,0,.09)
    this.t=t
    if(this.acik>.29&&this.bas===null){
      this.bas=t
      const p=this.yeni
      this.x=p.x;this.y=p.y
      this.yon=this.x>.48?-1:1
      for(let j=0;j<221;j++){
        const a=tam*this.r(),v=(18+this.r()**2*336)*kis(W/1080,.55,1)
        this.toz(this.x*W,this.y*1000,cos(a)*v,sin(a)*v-19,1+this.r()*1.75,j%3?4:2,.5+this.r()*1.52)
      }
    }
    const k=this.bas===null?0:t-this.bas
    const u=yum(.04,1.02,k)*(1-yum(7.21,9.5,k))
    const v=yum(.25,2.16,k)*(1-yum(7.12,9.14,k))
    const s=kis(W/1030,.48,1.1)
    for(let j=this.say-1;j>=0;j--){
      const p=this.taneler[j]
      p.yas+=dt
      if(p.yas>p.son) {
        this.taneler[j]=this.taneler[--this.say]
        this.taneler[this.say]=p
        continue
      }
      const a=Math.exp(-1.7*dt)
      p.vx*=a;p.vy=p.vy*a-17*dt*s
      p.x+=dt*p.vx;p.y+=dt*p.vy
    }
    const yatay=.5+.035*sin(t*.51+.22)+v*(el.x-.5)*.094
    const dikey=.471+.008*sin(t)-.012*v+.018*v*sin(k*1.17)
    const boy=Math.min(.754,922/W)*(1+.046*v)
    const poz={t,x:yatay,y:dikey,boy,don:-.041+.032*cos(t*.73)-.055*v,doluluk:.22*v}
    const takip=yum(3.57,5.63,k)
    const bak=el.basili?1:.63
    const x=kar(yatay+boy*(.187+.092*sin(k*1.39)),kis(.5+bak*(el.x-.5)+.079*sin(1.21*t),.13,.87),takip)
    const y=kar(dikey-.167*s-.011*sin(k*3.1),kis(el.y-.134*s+.038*cos(t*1.06),.138,.68),takip)
    const once=this.y,dx=x-this.x
    if(dx*this.yon<-.061)this.yon*=-1
    this.x=yak(this.x,x,2.61,dt);this.y=yak(this.y,y,2.46,dt)
    this.don=yak(this.don,kis((this.y-once)*this.yon/(dt+.0001)*.94,-.69,.69),5,dt)
    this.kucuk={t,x:this.x,y:this.y,yon:this.yon,don:this.don+.063*cos(t*2.3),
      boy:Math.min(.213,229/W)*(.68+.32*u),alfa:yum(.21,.86,k),isik:.77+.22*sin(t*2.53),
      nefes:.96*(.5+.5*cos(1.82*(k-1.66)))**12}
    return {u,v,k,poz}
  }
  ust(W,p) {
    if(p.u>.001) {
      const b=this.resim.b
      b.basla();b.konum()
      b.isik(p.poz.x*W,p.poz.y*1000,Math.min(346,W*.255),0x459bda,p.u*.69,0,2.36)
      b.bitir()
    }
    if(this.say)this.resim.isik.ciz(this,W)
    if(this.kucuk.alfa>.001)this.yavru.ciz(this.kucuk)
  }
}
