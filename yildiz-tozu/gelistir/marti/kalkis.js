import * as T from 'three'
import {kanatKur} from './kanat.js'
import {kis,kar,yum,sin,cos,tam,rast} from '../oyna/matematik.js'

// Kıyıdan yükselen kamera, uçuşu denizden köprüye kadar takip eder.
// Martılar eldeki çizginin farklı yay uzunluklarından kalkar.
const yer=[
  // En yakın andaki x, y, derinlik, varış zamanı, yatış, kanat sıklığı
  [.083,.326,8.73,1.13,-.61,2.26],
  [.211,.551,6.37,1.67,.58,2.46],
  [.364,.195,9.22,1.39,-.39,2.38],
  [.508,.402,2.79,1.71,1.,2.17],
  [.682,.292,7.39,1.23,.66,2.34],
  [.799,.561,10.6,1.49,-.56,2.62],
  [.975,.355,5.98,1.92,.64,2.43]
]
const N=yer.length
const tepe=(x,y)=>Math.exp(-x*x/(y*y))
const S=/* glsl */`
attribute vec4 tane;
uniform vec3 sure;
varying vec4 renk;
void main() {
  float a=sure.x-position.z;
  float b=a/tane.w;
  if(b<0. || b>=1.){
    gl_Position=vec4(2.,2.,0.,1.);
    gl_PointSize=1.;
    return;
  }
  float n=tane.z, t=sure.x;
  float dalga=sin(n*154.+3.7*t+8.*position.x);
  vec2 p=position.xy;
  p+=vec2((tane.x+.012*dalga)*a/sure.y,a*(tane.y+.14*a));
  gl_Position=vec4(2.*p.x-1.,1.-2.*p.y,0.,1.);
  float h=sin(13.*t+n*293.);
  float k=pow(n,6.);
  gl_PointSize=clamp((1.68+3.*n+7.*k)*sure.z,.8,19.);
  float al=(.37+.4*k)*(.84+.16*h)*(1.-smoothstep(.04,.99,b));
  renk=vec4(mix(vec3(1.,.57,.17),vec3(1.,.976,.78),n),al);
}`
const F=/* glsl */`
varying vec4 renk;
void main(){
  vec2 p=gl_PointCoord*2.-1.;
  float r=dot(p,p);
  gl_FragColor=vec4(renk.rgb,renk.a*(.87*exp(-13.*r)+.32*max(0.,exp(-3.*r)-.05)));
}`

// Her tebeşir zerresi
// düştüğü andaki kanat ucunun üç boyutlu konumundan ayrılır.
function tozKur() {
  const g=new T.BufferGeometry(),n=19600
  const p=new T.BufferAttribute(new Float32Array(n*3),3)
  const q=new T.BufferAttribute(new Float32Array(n*4),4)
  const u=new T.Vector3()
  g.setAttribute('position',p)
  g.setAttribute('tane',q)
  const m=new T.ShaderMaterial({vertexShader:S,fragmentShader:F,uniforms:{sure:{value:u}},
    depthWrite:false,transparent:true,depthTest:false,blending:T.AdditiveBlending})
  const toz=new T.Points(g,m)
  toz.frustumCulled=false
  toz.renderOrder=-1
  let say=0
  return {toz,u,
    ekle(x,y,t,vx,vy,c,d) {
      p.setXYZ(say,x,y,t);q.setXYZW(say,vx,vy,c,d);say++
    },
    guncelle() {
      g.setDrawRange(0,say)
      p.needsUpdate=q.needsUpdate=true
      say=0
    }
  }
}

function dagit(iz,oran) {
  let s=0
  const u=iz.map(([x,y],i)=>{
    if(i)s+=Math.hypot((x-iz[i-1][0])*oran,y-iz[i-1][1])
    return {x,y,s}
  })
  if(s<.017)return null
  const ters=u[0].x>u.at(-1).x
  return j=>{
    const v=(ters?1-j:j)*s
    let k=0,l=u.length-1
    while(k+1<l) {const h=(k+l)>>1;if(u[h].s<v)k=h;else l=h}
    const a=u[k],b=u[l],w=kis((v-a.s)/(b.s-a.s||1))
    return {x:kar(a.x,b.x,w),y:kar(a.y,b.y,w)}
  }
}
function konum(k,t,p){
  const {bas,i,x0,y0,dar,oran,lens}=k
  const [x,y,z,j,yat]=yer[i]
  const d=t-j,r=kis((t-bas)/(j-bas)),a=yum(bas,j,t),uc=yum(j-.25,3.42,t)
  const dx=yat*.159*sin(d*3.2)*tepe(d,.682)
  const q=kar(x0,x,a)+dx*r
  const h=kar(y0,y,a)-(.042+.148*dar)*sin(r*Math.PI)+.041*sin(5.78*d+i*1.97)*r
  // En yakındaki kuş sabit bir noktada dönmez. Yaklaşık iki kanat açıklığı
  // yarıçaplı bir yay boyunca kameranın önünden geçer.
  if(i===3){
    const f=d*(3.43+.35*dar)
    const u=yum(j+.12,3.42,t)
    const don=2.25-1.25*dar
    p.d=z+1.2*dar+don*(Math.sqrt(1+f*f)-1)+12*(1-r)**2+u*26
    p.x=kar(kar(x0,x,a)+don*Math.tanh(f)*lens/(oran*p.d)*yum(.0,.68,r),.51,u)
    p.y=kar(kar(y0,y,a)-(.068+.045*dar)*sin(r*Math.PI)+.026*r*sin(6*d),.59,u)
    return
  }
  p.x=kar(q,.51+.028*(i-3),uc)
  p.y=kar(h,.586-.007*Math.abs(i-3),uc)+(.063+.036*sin(3*i))*sin(uc*Math.PI)
  p.d=(z+Math.sqrt(9.+d*d*(d<0?135.:198.))-3.+13.*uc)*(1.+.31*dar)
}

// Gövde hız vektörüne döner. Yana yatış, ani dönüşün hemen öncesinde başlar.
function can(k,t,lens,oran,alfa) {
  const {i,kus,u,p,b,a,bas}=k
  const [,,,j,yat,hz]=yer[i]
  const b0=t-bas,dev=t-j
  konum(k,t,p)
  konum(k,t+.087,a);konum(k,t-.087,b)
  const dx=((a.x-.5)*a.d-(b.x-.5)*b.d)*oran/lens
  const dy=((.5-a.y)*a.d-(.5-b.y)*b.d)/lens
  const dz=b.d-a.d
  const yay=Math.sign(yat)
  const don=Math.atan2(-dz,i===3?dx:dx+yay*1.06*tepe(dev,.425))
  const yuk=kis(Math.atan2(dy,Math.max(Math.hypot(dx,dz),.96)),-.315,.35)
  const egim=yat*(.81*tepe(dev,.406)+.091*sin(t*3.6+i))
  const vurus=.86-.78*tepe(dev,.6)
  const faz=tam*(hz*b0+.044*cos(4.*t+i))+.62*i
  const sal=.035*vurus*sin(faz-1.76)
  kus.position.set((p.x-.5)*oran*p.d/lens,(.5-p.y)*p.d/lens+sal,-p.d)
  kus.rotation.set(egim,don,.042+yuk+.027*vurus*sin(faz-.8),'YZX')
  const aydinlik=1-yum(.17,1.04,b0)
  u.uKanat.value.set(faz,vurus,egim,.07)
  u.uDenge.value.set(1.674*i,yuk,.14*egim,.124+.86*aydinlik)
  u.uAlfa.value=yum(0,.154,b0)*alfa
  u.uGecis.value=yum(.34,3.2,t)
  u.uT.value=t
}

function savur(suru,toz,al,oran,dar,lens) {
  const R=rast(59163),uc=new T.Vector3()
  for(const k of suru){
    const i=k.i,p=al((i+.5)/N)
    k.x0=p.x;k.y0=p.y;k.dar=dar;k.lens=lens;k.oran=oran
    // Ay tarafından başlayan titreşim, çizgiyi parça parça havalandırır.
    k.bas=.154+i*.063
    for(let j=0;j<746;j++) {
      const v=al((i+R())/N)
      const guc=R()**2
      toz.ekle(v.x,v.y+(R()-.5)*.007,k.bas-.064+.197*R(),
        (p.x-v.x)*oran*2+(R()-.5)*.161,-.04-.266*guc,R(),.28+.66*guc)
    }
    // Saniyede 120 örnek. Geriye açılan iki kanattaki tozun doğum yeri,
    // kamera ve gövde döndükten sonra belirlenir.
    for(let j=0;j<284;j++) {
      const t=k.bas+j/120
      can(k,t,lens,oran,1)
      const {position,rotation}=k.kus
      const {x:f,y:g}=k.u.uKanat.value
      const ac=.084+.69*g*sin(f)
      for(let m=0;m<6;m++){
        const r=.7-.51*(R()**4)
        uc.set(-.099-.133*R(),.052+r*sin(ac),r*cos(ac)*(m%2?1:-1))
        uc.applyEuler(rotation).add(position)
        const x=.5-uc.x*lens/(uc.z*oran),y=.5+uc.y*lens/uc.z
        const z=.62-.21*R()
        toz.ekle(x,y,t,(R()-.5)*.081,.146*(R()-.51),R()*(1-.37*yum(.39,1.34,t)),z)
      }
    }
  }
  toz.guncelle()
}

export function kalkisKur(r,govde,uzak) {
  const s=new T.Scene(),kam=new T.PerspectiveCamera(48,1,.18,246)
  const yaprak=tozKur()
  s.add(yaprak.toz)
  const suru=yer.map((_,i)=>{
    const m=kanatKur(i*1.674)
    const kus=new T.Mesh(i===3?govde:uzak,m)
    kus.frustumCulled=false
    s.add(kus)
    return {i,kus,u:m.uniforms,p:{},a:{},b:{}}
  })
  let once=null,gorunur=false
  function ciz(t,iz,w,h){
    if(!iz?.length||t>3.492)return
    const oran=w/h,dar=1-yum(.5,1.58,oran),lens=1.143-.316*dar
    if(once!==iz||kam.aspect!==oran){
      once=iz
      kam.aspect=oran
      kam.fov=360/Math.PI*Math.atan(.5/lens)
      kam.updateProjectionMatrix()
      const al=dagit(iz,oran)
      gorunur=!!al
      if(!al)return
      savur(suru,yaprak,al,oran,dar,lens)
    }
    if(!gorunur)return
    const alfa=1-yum(2.79,3.45,t)
    for(const k of suru){
      can(k,t,lens,oran,alfa)
      k.u.uPiksel.value.set(1/w,1/h)
      k.kus.visible=k.u.uAlfa.value>.01
    }
    yaprak.u.set(t,oran,kis(h/1080,.45,1.12)*(1.-.28*dar))
    r.clearDepth();r.render(s,kam)
  }
  function kapat(){
    for(const k of suru)k.kus.material.dispose()
    yaprak.toz.geometry.dispose()
    yaprak.toz.material.dispose()
  }
  return {ciz,kapat}
}
