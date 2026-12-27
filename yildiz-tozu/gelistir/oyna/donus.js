import {ilkCizgi,defterKur,izleKur} from './defter.js'
import {Pencere} from './pencere.js'
import {imzaTusu} from '../gok/defter.js'
import {tahtada} from '../gok/otuzalti.js'
import * as T from 'three'
import {kagit,yazi,yol,yay,isilti,noktala,tus} from './kalem.js'
import {rast,kis,yum,sin,cos,tam,kar} from './matematik.js'
import {textura,gren} from './tabaka.js'

// Altı takım, en son kullanılan çizgilerin küçültülmüş hali.
function takimyildizi(c,a,x,y,w,h,R) {
  const sx=w/a.d.W,sy=h/1000
  c.save();c.translate(x-w*.5,y-h*.5)
  for(const iz of a.izler) {
    c.beginPath()
    const n=iz.noktalar,ilk=n[0],son=n[n.length-1]
    c.moveTo(ilk.x*sx,ilk.y*sy)
    for(const p of n)c.lineTo(p.x*sx,p.y*sy)
    c.lineWidth=1.35+kis(w/360)
    c.globalAlpha=.76
    c.stroke()
    for(const p of [ilk,son]){
      noktala(c,p.x*sx,p.y*sy,2.4)
      isilti(c,p.x*sx,p.y*sy,6)
    }
  }
  const q=a.d.kaynak
  c.globalAlpha=.88
  isilti(c,q.x*sx,q.y*sy,8.6,.85,.12)
  for(const ay of a.d.aylar){
    const k=ay.x*sx,l=ay.y*sy
    yay(c,k,l,9,.1,tam,2.1)
    yay(c,k+4,l-3,9,.35*tam,.66*tam,2)
  }
  const r=Math.min(15,w*.058)
  for(let j=0;j<a.yildiz.length;j++){
    const p=a.d.yildizlar[j],z=a.yildiz[j]
    const m=p.x*sx,n=p.y*sy
    if(z.t) {
      c.globalAlpha=1
      isilti(c,m,n,r,.99,-.22+R()*.4)
      for(let u=0;u<11;u++) {
        const th=R()*tam,v=.8+R()
        noktala(c,m+r*cos(th)*v,n+r*sin(th)*v,.39+1.2*R(),.81)
      }
    } else {
      c.save();c.beginPath();c.translate(m,n)
      c.lineWidth=kis(r*.18,1.32,2.53);c.globalAlpha=.94
      for(let j=0;j<10;j++) {
        const aci=j*tam/10-tam*.25,l=r*(j%2?.48:1.12)
        c.lineTo(l*cos(aci),l*sin(aci))
      }
      c.closePath();c.stroke();c.restore()
    }
  }
  c.restore()
}

const frag=`
varying vec2 uv0;
uniform sampler2D tahta, gok, yazi, iz;
uniform vec4 bolge,hava;
uniform vec2 merkez;
uniform float kalem,aciklik;
${gren}
void main(){
  vec2 p=(uv0-bolge.xy)/bolge.z;
  vec2 ters=vec2(uv0.x,1.-uv0.y);
  vec3 oda=texture2D(tahta,ters).rgb;
  vec2 u=vec2(p.x,1.-p.y);
  float kapla=step(0.,p.x)*step(p.x,1.)*step(.066,p.y)*step(p.y,.931);
  float n=ras(floor(p*vec2(bolge.w,1.)*1320.));
  float m=ras(floor(p*vec2(bolge.w,1.)*413.));
  vec3 defter=texture2D(yazi,u).rgb;
  float boya=defter.r*kapla*(.69+.46*n+.08*m);
  float ortaya=smoothstep(-.09,.11,1.2*hava.y-p.x);
  // Mavi kanalda harfin hangi anda kağıda değdiği saklı.
  // Uç yukarı sıçradığında onu karşılayacak vuruş henüz görünmez.
  float oran=defter.b/max(.0001,defter.r);
  float an=(255.*oran-8.)/240.;
  if(kalem>=-.5&&defter.g<.43*defter.r){
    if(oran>.011)ortaya=smoothstep(-.008,.0035,kalem-an);
    else ortaya=smoothstep(-.04,.04,(kalem-.78)*4.1-p.x);
  }
  vec3 tebesir=mix(vec3(1.,.85,.56),vec3(1.,.966,.85),1.-smoothstep(.11,.20,abs(p.y-.455)));
  vec3 renk=mix(oda,tebesir,clamp(boya*1.13*ortaya,0.,1.));
  if(hava.z>0.){
    vec2 k=vec2(ras(floor(p*vec2(bolge.w,1.)*115.)),ras(floor(p*vec2(bolge.w,1.)*207.+1.625)));
    vec2 un=vec2(n,m)*.0016+k*.0058-.0037;
    un.x/=bolge.w;
    float e=texture2D(iz,u+un).r;
    float sili=smoothstep(.021,.91,e+(.4*n+.28*m-.35)*e)*kapla;
    if(aciklik>0.){
      vec2 ekran=vec2(bolge.w,1.);
      float d=length((uv0-merkez)*ekran)+.041*m;
      float s=aciklik*(length(max(merkez,1.-merkez)*ekran)+.302)-.126;
      sili=max(sili,1.-smoothstep(s-.11,s+.09,d));
    }
    vec3 gece=texture2D(gok,ters).rgb;
    gece+=vec3(.09,.13,.15)*vec3(n*.14);
    // Tahtadaki çizgiler silindiğinde, aynı yıldızlar gökte yanar.
    // Cümle ve altındaki ilk çizgi yalnız kırmızı kanalda.
    float parlak=texture2D(yazi,u,3.).g;
    gece+=parlak*vec3(.1,.39,.65)*(1.-aciklik);
    gece=mix(gece,vec3(.69,.95,1.),clamp(defter.g*1.23,0.,1.)*(1.-aciklik));
    renk=mix(renk,gece,sili);
    renk+=vec3(.53,.8,.97)*sili*(1.-sili)*(.35+n*n);
  }
  gl_FragColor=vec4(renk*hava.x,1.);
}
`
const kamera=new T.Camera()
function dersTusu(gece) {
  const c=kagit(582,151,1.55)
  yazi(c,gece?'Gece dersi':'Güne dön',326,75,{boy:46,en:419,kalin:.13})
  if(gece){
    yol(c,'M102 38 C49 28 39 100 86 104 Q120 105 127 74 Q93 98 82 68 Q77 49 102 38',3.8)
    isilti(c,113,52,12,.95,-.16)
    isilti(c,136,31,5,.95,.25)
  }else{
    yay(c,86,72,21,.01,tam,3.4)
    for(let i=0;i<10;i++) {
      c.save();c.translate(86,72);c.rotate(i*tam/10)
      yol(c,'M28 0 L42 -1',3.1)
      c.restore()
    }
  }
  yol(c,'M144 124 Q347 118 509 113',2.7,.79)
  return textura(c)
}
export class Donus{
  constructor(r,sema,tahta,resim,esik,balina,yavru){
    Object.assign(this,{r,sema,tahta,resim,esik,balina})
    this.pencere=new Pencere(yavru,resim)
    const a=this.u={tahta:{value:esik.sonra.texture},gok:{value:esik.once.texture},
      yazi:{value:null},iz:{value:null},bolge:{value:new T.Vector4()},hava:{value:new T.Vector4()},kalem:{value:-1},aciklik:{value:0},merkez:{value:new T.Vector2(.5,.5)}}
    this.s=new T.Scene()
    const m=new T.ShaderMaterial({depthWrite:false,depthTest:false,uniforms:a,vertexShader:'varying vec2 uv0;void main(){uv0=vec2(uv.x,1.-uv.y);gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:frag})
    const g=new T.Mesh(new T.PlaneGeometry(2,2),m)
    g.frustumCulled=false;this.s.add(g)
    const c=kagit(582,151,1.55)
    yazi(c,'Yeniden çiz',308,75,{boy:46,en:405,kalin:.12})
    tus(c,'yenile',83,70,63)
    yol(c,'M115 127 Q320 112 481 118',2.8,.86)
    this.tekrar=textura(c)
    this.dersler=[dersTusu(true),dersTusu(false)]
    this.imzaKarti=imzaTusu()
    this.defter=defterKur()
    this.cizgi=0
    this.hazir=r.compileAsync(this.s,kamera)
  }
  kur(W,bolumler,koru=false) {
    const once=koru&&this.cizgi?this.maske?.canvas:null
    this.u.yazi.value?.dispose()
    this.u.iz.value?.dispose()
    const d=W<1080,s=kis(W/990,.485,1.1)
    this.W=W;this.olcek=s
    this.gece=!!bolumler.find(Boolean)?.d.gece
    if(!koru){this.cizgi=0;this.aktif=null;this.alfa=0;this.imzaAcik=0;this.imzaAni=null;this.pencere.sifirla()}
    this.takimlar=[]
    const tahta=this.tahta.tahta({uzak:.124})
    const c=kagit(W,1000,kis(2140/W,1,2.6)), R=rast(431)
    const w=Math.min(W*.3,390)
    for(let i=1;i<7;i++){
      const a=bolumler[i]
      if(!a)continue
      const x=.5+((i-1)%3-1)*.303,y=i<=3?237:667
      const h=d?134:163
      takimyildizi(c,a,W*x,y,w,h,R)
      this.takimlar.push({i,...izleKur(a,w*tahta.k,h*tahta.k),x:tahta.x+(x-.5)*tahta.k,y:tahta.y+(y*.001-.5)*tahta.k,
        h:.001*h*tahta.k,w:Math.min(.282,w*1.018/W)*tahta.k,ad:'takim',eksik:a.puan<3})
    }
    c.globalAlpha=1
    c.save();c.fillStyle=c.strokeStyle='#f00'
    this.yaziUcu=yazi(c,'Silgi hala sende.',W*.5,420,{boy:d?65:78,en:W*(d?.91:.76),don:-.038,tohum:40,kalin:.13,zamanli:true})
    ilkCizgi(c,W,bolumler[0])
    c.restore()
    const puan=bolumler.reduce((z,a)=>z+(a?.puan||0),0)
    this.tam=puan===18&&this.gokDefteri.iki
    const x=W*(d?.146:.192),y=832,sk=Math.min(s,W/944),z=39*sk
    this.puanYeri={x:(tahta.x-.5*tahta.k)*W+tahta.k*x,y:(tahta.y-.5*tahta.k)*1000+tahta.k*y,s:sk*tahta.k}
    isilti(c,x-86*sk,y,z*.59,.98,.12)
    yazi(c,String(this.tam?36:puan),x-42*sk,y,{boy:z,en:62*sk,kalin:.124})
    yol(c,'M'+(x+18*sk)+' '+(y-z*.91)+' l'+(-22*sk)+' '+(z*1.8),3.4*sk,.87)
    yazi(c,this.tam?'36':'18',x+53*sk,y,{boy:z,en:62*sk,kalin:.124,alfa:.78})
    for(let j=0;j<71;j++){
      const x=W*(.045+.91*R()),y=139+595*R()
      if(y>320&&y<548)continue
      if(R()<.18)isilti(c,x,y,(4+5*R())*s,.55)
      else noktala(c,x,y,(.41+R()*1.6)*s,.73)
    }
    this.u.yazi.value=textura(c)
    this.maske=kagit(W,1000,.59)
    if(once)this.maske.drawImage(once,0,0,W,1000)
    this.u.iz.value=textura(this.maske)
    this.u.iz.value.generateMipmaps=false
    this.u.iz.value.minFilter=T.LinearFilter
    this.son=null
    this.dugme={x:d?.461:.49,y:.782,w:Math.min(d?.298:.267,375/W),h:.079,ad:'tekrar'}
    this.ders={...this.dugme,x:d?.766:.743,ad:'ders'}
    this.imza={x:.5,y:.894,w:Math.min(.42,273/W),h:.075,ad:'imza'}
    const l=(d?100:64)*kis(W/1030,.48,1.1)
    this.ses={x:1-l*.95/W,y:(l*.83+(d?18:6))*.001,l,ad:'ses'}
  }
  tusa(x,y){
    if(this.alfa>.15&&Math.hypot((x-this.ses.x)*this.W,(y-this.ses.y)*1000)<this.ses.l*.62)return this.ses
    if(this.imzaAcik>.18&&Math.abs(x-this.imza.x)<this.imza.w*.5&&Math.abs(y-this.imza.y)<this.imza.h*.5)return this.imza
    if(this.alfa>.15)for(const d of [this.dugme,this.ders]){
      if(Math.abs(d.x-x)<d.w*.5&&Math.abs(d.y-y)<d.h*.5)return d
    }
    return this.takimlar.find(q=>Math.abs(x-q.x)<q.w*.50&&Math.abs(y-q.y)<q.h*.49)
  }
  sil(x,y,yeni=false) {
    const W=this.W,{x:ox,y:oy,k}=this.tahta.tahta({uzak:.124})
    const px=(.5+(x-ox)/k)*W,py=(.5+(y-oy)/k)*1000
    const u=yeni||!this.son?px:this.son[0],v=yeni||!this.son?py:this.son[1]
    const c=this.maske
    const r=Math.min(155,W*.24)/k
    const n=1+Math.floor(Math.hypot(px-u,py-v)/(.085*r))
    for(let j=1;j<=n;j++){
      const a=kar(u,px,j/n),b=kar(v,py,j/n)
      this.pencere.sil(a,b,r,W,{x:ox,y:oy,k})
      c.save();c.translate(a,b);c.rotate(-.11)
      c.globalAlpha=.34
      c.fillRect(-r*.46,-r*.20,r*.91,r*.401)
      c.fillRect(-r*.478,-r*.216,r*.92,r*.423)
      c.globalAlpha=.92
      c.fillRect(-r*.43,-r*.172,r*.86,r*.34)
      c.restore()
    }
    this.u.iz.value.needsUpdate=true
    if(yeni)this.cizgi++
    this.son=[px,py]
  }
  ciz(t,el,ac=1,fare=true,esikten=false,goge=0){
    const uzak=.124+.734*(1-yum(.04,esikten?.768:.98,ac))
    const p=this.tahta.tahta({uzak})
    const W=this.W
    const b=this.resim.b
    this.u.bolge.value.set(p.x-.5*p.k,p.y-.5*p.k,p.k,W/1000)
    this.u.hava.value.set(esikten?1:yum(.01,.48,ac),yum(.06,.91,ac),this.cizgi,t)
    const ilerle=(ac-.055)/.84
    this.u.kalem.value=esikten?ilerle:-1
    this.u.aciklik.value=goge
    this.tahta.ciz({t,uzak,gece:.58*(1-ac),ayisigi:+this.gece,hedef:this.esik.sonra})
    const acilan=this.cizgi?this.pencere.kare(t,W,el):null
    if(acilan){
      const f=1-.14*goge
      this.sema.ciz({t,x:(el.x-.5)*f,y:(el.y-.5)*f,gecis:.055+.081*goge,donus:goge*(.35+.086*sin(.16*t)),soluk:1.-goge*.68,hedef:this.esik.once})
      const imza=this.gokDefteri.eser
      if(imza)acilan.u*=.145
      this.balina.ciz({...acilan.poz,alfa:(imza?.23:.96)*(1-acilan.u)*(1-goge),hedef:this.esik.once,imzali:false})
      if(goge>0)this.gokDefteri.ugurla(t,this.esik.once,goge)
      if(imza||goge>0) {
        const yer=el.basili&&this.pencere.yuva||this.pencere.yer(W,imza)
        this.u.merkez.value.set(yer.x,yer.y)
        if(imza)this.gokDefteri.imza(t,W,el,this.esik.once,goge,yer)
      }
    }
    this.r.setRenderTarget(null);this.r.render(this.s,kamera)
    this.uc=null
    if(esikten&&ac<.984) {
      const v=this.yaziUcu(ilerle)
      const al=yum(0,.056,ac)*(1-yum(.913,.984,ac))
      const x=p.x+(v.x/W-.5)*p.k,y=p.y+(v.y*.001-.5)*p.k
      const boy=(W<1080?.638:.835)*p.k
      const basili=v.basili&&ilerle>=0&&ilerle<1
      this.uc={x,y,boy,basili,hiz:v.hiz,gorunur:al,gece:this.gece?.8:0}
      b.basla();b.konum()
      const guc=al*(basili?1:.34)
      b.isik(x*W,y*1000,89*boy,0xffbe4c,.77*guc)
      b.isik(x*W,y*1000,57*boy,0xffedb9,guc*1.21,1,1,-.24)
      b.bitir()
    }
    if(acilan&&goge<1) {
      acilan.u*=1-goge
      this.balina.ciz({...acilan.poz,alfa:.97*acilan.u,imzali:false})
      if(this.pencere.kucuk)this.pencere.kucuk.alfa*=1-goge
      this.pencere.ust(W,acilan)
    }
    if(fare){
      this.aktif??=t
      this.alfa=this.cizgi?1:yum(2.1,2.86,t-this.aktif)
      const d=this.dugme, w=d.w*W*(W<1080?1.078:1),h=w*151/582*(W<1080?1.095:1)
      const vur=el.basili?el.bekle?.dugme:el.dokun?null:this.tusa(el.x,el.y)
      b.basla();b.konum()
      const s0=this.ses
      b.kart(this.resim.e[this.sus?'sus':'ses'],s0.x*W,s0.y*1000,s0.l,s0.l,0xfff4d5,this.alfa*(s0===vur?1:.74),-.032,.37)
      if(!this.cizgi){
        const g=yum(.07,.65,t-this.aktif)
        const x=el.x*W,y=el.y*1000
        const f=(.44+.23*sin(2.88*t))*g
        const s=Math.min(1.22,W/730)
        b.isik(x,y,103*s,0x46bfff,f*.84)
        b.isik(x-42*s,y+35*s,52*s,0x8ae4ff,f*1.33,1,.84,-.25)
      }
      this.defter(b,W,t,this.takimlar,vur,t-this.aktif,el,this.gece)
      if(this.tam)tahtada(b,this,t,t-this.aktif)
      b.kart(this.tekrar,W*d.x,d.y*1000,w,h,0xfff1c9,this.alfa*(vur===d?1:.88),-.019,.46)
      const e=this.ders
      b.kart(this.dersler[+this.gece],W*e.x,e.y*1000,w,h,this.gece?0xffdd91:0xb1edff,this.alfa*(vur===e?1:.91),-.029,.43)
      if(!el.basili&&this.pencere.gecit)this.imzaAni??=t
      if(this.imzaAni!==null) {
        this.imzaAcik=yum(.33,.95,t-this.imzaAni)
        const p=this.imza,l=p.w*W,sec=vur===p
        b.isik(W*p.x,p.y*1000,l*.39,0x54d6ff,this.imzaAcik*(sec?.49:.26),0,2.15)
        b.kart(this.imzaKarti,W*p.x,p.y*1000+l*.012,l,l*.251,0x261810,this.imzaAcik*.81,-.013,.07)
        b.kart(this.imzaKarti,W*p.x,p.y*1000,l,l*.251,sec?0xaaf4ff:0xfffce5,this.imzaAcik,-.013,.31,false,-1,0xfffce5,5)
      }
      b.bitir()
    }
  }
}

