// Tebeşir ve tozun suya değdiği noktalar bir kez dünyaya taşınır.
// Sonraki karelerde aynı dalga, o anki gözün ve yansımanın yönünü alır.
import * as THREE from 'three';
import { IZ, kiyi, yerH, kis, yum, rast } from './arazi.js';
import { KOPRU } from './kent.js';
import { DENIZ_Y } from './olcu.js';

const SINIR=18, DAMLA=13;
const KONUM=`
  uniform int uTemasSay;
  uniform vec4 uTemas[${SINIR}],uDalga[${SINIR}];
`;

// Birbirinin içinden geçebilen üç dalga tepesi. Eğimin radyal bileşeni
// suyun normalini değiştirir. Örtüşen köpüğün ışığı ise sınırlandırılır.
// Yayılma, kıyı ve tekneye ait aynı derinlik denetiminden geçer.
export const TEMAS_GLSL=`
  ${KONUM}
  uniform vec4 uTemasAlan;
  vec4 suHalkasi(vec2 p,vec2 tx,vec2 ty,inout vec2 egim){
    if(uTemasSay==0 || any(lessThan(p,uTemasAlan.xy)) ||
                       any(greaterThan(p,uTemasAlan.zw))) return vec4(0.);
    vec2 fark=vec2(0.);
    vec4 iz=vec4(0.);
    for(int i=0;i<${SINIR};i++) {
      if(i>=uTemasSay)break;
      vec4 k=uTemas[i];
      vec2 q=p-k.xy;
      if(dot(q,q)>1.81*k.z*k.z)continue;
      vec4 a=uDalga[i];
      float r=length(q);
      vec2 n=q/max(.002,r);
      float y=r/k.z;
      if(y>a.z+.32)continue;
      // Tepe kadrajın perspektifi ile bir pikselden daha ince olabilir.
      float ayak=length(vec2(dot(tx,n),dot(ty,n)))/k.z;
      float en=.020+.014*a.y;
      float sis=sqrt(en*en+.16*min(.31,ayak)*min(.31,ayak));
      float parca=y+clamp(dot(n,egim),-.121,.121)*(.095+.141*a.y);
      vec3 dal=(parca-a.z*vec3(1.,.681,.422))/sis;
      vec3 tepe=exp(-dal*dal);
      vec3 agirlik=vec3(1.,.57,.27)*smoothstep(vec3(0.,.079,.231),vec3(.094,.29,.41),vec3(a.y+.081));
      float ince=sqrt(en/sis)*(1.-smoothstep(.56,1.2,ayak));
      float basinc=dot(tepe*dal,agirlik);
      float etki=ince*a.w;
      fark-=n*basinc*.376*etki;
      float dis=dot(tepe,agirlik);
      float ic=exp(-y*y/(.0037+.021*a.y))*exp(-8.*a.y);
      float kabuk=exp(-.216*dal.x*dal.x);
      // Kırılan ilk tepenin arkasındaki çukur, ayın parlak yansıması
      // üzerinden geçerken bile halkanın koyu bir kenarı olmasını sağlar.
      float dip=exp(-.58*(dal.x+2.17)*(dal.x+2.17));
      float topuk=exp(-y*y/(.009+.19*a.y))*exp(-4.3*a.y);
      iz+=vec4(dis*etki, (.62*kabuk+topuk)*etki,ic*a.w,dip*etki);
    }
    egim+=clamp(fark,vec2(-.164),vec2(.164));
    return min(iz,vec4(1.27,1.,1.,1.));
  }
`;

// Gövde ve kamaralara değen ışın için suyun arkasında bir kaynak
// bırakmayız. İnce ayrıntılarda son kararı gerçek derinlik tamponu verir.
const kutu=(x0,x1,y0,y1,z)=>new THREE.Box3(new THREE.Vector3(x0,y0,-z),new THREE.Vector3(x1,y1,z));
const VAPUR=[
  kutu(-29.9,30.9,-1.,3.58,5.84),
  kutu(-26.6,22.,2.4,5.4,5.52),
  kutu(-23.,14.3,5.3,8.21,4.55),
  kutu(6.55,12.8,8.01,10.64,3.12),
  kutu(-5.1,-1.7,8.,14.46,1.69)
];
const TEKNE=[kutu(-4.64,4.66,-.6,1.67,1.55),kutu(-.41,2.2,1.6,2.6,1.)];
const KOPRULER=KOPRU.filter(o=>o.z0>0).map(o=>{
  const a=o.x1-o.x0,b=o.z1-o.z0,L=Math.hypot(a,b);
  return {...o,L,ax:a/L,az:b/L};
});

function perdeKur(){
  const r=new THREE.Ray(),yerel=new THREE.Ray();
  const don=new THREE.Quaternion(),q=new THREE.Vector3();
  function tekneOnunde(d,tekneler,kutular,yaricap){
    for(const {g} of tekneler){
      if(r.distanceSqToPoint(g.position)>yaricap*yaricap)continue;
      don.copy(g.quaternion).invert();
      yerel.origin.copy(r.origin).sub(g.position).applyQuaternion(don);
      yerel.direction.copy(r.direction).applyQuaternion(don);
      for(const kutu of kutular){
        if(yerel.intersectBox(kutu,q) && q.distanceToSquared(yerel.origin)<d*d)return true;
      }
    }
    return false;
  }
  return function gorunur(kam,p,tekne){
    if(p.x<IZ.x0||p.x>IZ.x1||p.z<IZ.z0||p.z>IZ.z1||kiyi(p.x,p.z)>-1.06)return false;
    const c=kam.position,d=p.distanceTo(c);
    r.origin.copy(c);
    const v=r.direction.subVectors(p,c).normalize();
    if(tekneOnunde(d,tekne.V,VAPUR,32)||tekneOnunde(d,tekne.B,TEKNE,6))return false;
    for(const o of KOPRULER){
      const b=o.ax*v.z-o.az*v.x;
      if(Math.abs(b)<.0001)continue;
      const m=((o.z0-c.z)*o.ax-(o.x0-c.x)*o.az)/b;
      if(m<0||m>d+18)continue;
      const s=(c.x+m*v.x-o.x0)*o.ax+(c.z+m*v.z-o.z0)*o.az;
      if(s< -100||s>o.L+100)continue;
      const h=c.y+m*v.y-DENIZ_Y;
      const tab=o.y+5.5*(1.-(s*2/o.L-1.)**2);
      if(Math.abs(h-tab)<3.5+Math.abs(v.y/b)*17.)return false;
      for(const kule of o.tz){
        if(Math.abs(s-kule*o.L)<9.5 && h<o.kule+1.6)return false;
      }
    }
    // Kıyı çizgisi uzak bir burnun ardında tekrar suya dönebilir.
    if(d>240.){
      for(let l=110.;l<d-12.;l+=Math.max(64.,d/28.)){
        const x=c.x+l*v.x,z=c.z+l*v.z;
        if(kiyi(x,z)>0. && yerH(x,z)>c.y+l*v.y-.25)return false;
      }
    }
    return true;
  };
}

function serpintiKur(b,U,suY){
  const g=new THREE.BufferGeometry(),R=rast(7123);
  const a=new Float32Array(SINIR*DAMLA*3);
  // Eski dalga sönünce başka bir dalga dizide onun yerini alır.
  // Damlaların yönü dizi sırasına değil, doğdukları konuma bağlı kalsın.
  for(let i=0;i<DAMLA*3;i++)a[i]=R();
  for(let i=1;i<SINIR;i++)a.copyWithin(i*DAMLA*3,0,DAMLA*3);
  g.setAttribute('position',new THREE.BufferAttribute(a,3));
  const m=new THREE.ShaderMaterial({
    glslVersion:THREE.GLSL3,uniforms:{...U,uEkran:b.U.uEkran,uAy:b.gok.uAy},
    transparent:true,depthWrite:false,depthTest:true,blending:THREE.AdditiveBlending,
    vertexShader:`
      ${KONUM}
      uniform vec2 uEkran;
      uniform float uAy;
      flat out vec3 renk;
      flat out float sivri;
      void main(){
        int i=gl_VertexID/${DAMLA};
        vec4 k=uTemas[i],a=uDalga[i];
        vec3 ras=fract(position+k.xyx*vec3(.651,.731,.473));
        float t=(a.x-.041*ras.z)/(.206+ras.y*.207+.078*k.w);
        if(i>=uTemasSay||t<0.||t>=1.||ras.x>.32+.68*k.w){
          gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;
        }
        float ac=6.283185*ras.y+k.x*.276+k.y*.634;
        float omur=4.*t*(1.-t);
        vec2 xz=k.xy+vec2(cos(ac),sin(ac))*k.z*t*(.12+.287*ras.z);
        float h=omur*k.z*(.044+.195*ras.z)*(.52+.48*k.w);
        vec3 p=vec3(xz.x,${suY.toFixed(4)}+.014+h,xz.y);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
        float boyut=clamp((k.z/gl_Position.w)*projectionMatrix[1][1]*12.,.58,1.29);
        float ekran=clamp(uEkran.y/1080.,.65,1.37);
        sivri=smoothstep(.72,.97,ras.z)*k.w;
        gl_PointSize=ekran*boyut*(2.8+3.3*omur+7.6*sivri);
        vec3 ton=mix(vec3(1.,.66,.236),vec3(.089,.784,1.),uAy);
        renk=mix(ton,vec3(1.,.964,.887),ras.x*.73)*omur*omur*(.29+2.4*k.w);
      }`,
    fragmentShader:`
      precision highp float;
      flat in vec3 renk;
      flat in float sivri;
      out vec4 o;
      void main(){
        vec2 p=gl_PointCoord*2.-1.;
        float d=dot(p,p);
        float a=exp(-(10.+17.*sivri)*d)+.07*exp(-4.*d);
        a+=sivri*.39*exp(-21.*min(abs(p.x),abs(p.y))-3.9*d);
        o=vec4(renk,a);
      }`
  });
  const o=new THREE.Points(g,m);
  o.frustumCulled=false;
  o.renderOrder=4;
  o.visible=false;
  b.sahne.add(o);
  return o;
}

export function temasKur(b,suY){
  const konum=Array.from({length:SINIR},()=>new THREE.Vector4());
  const faz=Array.from({length:SINIR},()=>new THREE.Vector4());
  const alan=new THREE.Vector4();
  const U={
    uTemasSay:{value:0},uTemasAlan:{value:alan},
    uTemas:{value:konum},uDalga:{value:faz}
  };
  const gorunur=perdeKur(), nokta=new THREE.Vector3();
  const damla=serpintiKur(b,U,suY);
  const havuz=Array.from({length:SINIR},()=>({x:0,z:0,t:0,r:0,g:0,omur:0}));
  let sayi=0,kalem=2,toz=2,sonKalem=-1,sonGecis=0;
  function sifirla(){
    sayi=0;kalem=2;toz=2;sonKalem=-1;
    U.uTemasSay.value=0;
    damla.visible=false;
  }

  function ekle(t,olay,kam,tekne){
    if(!olay||sayi>=SINIR)return;
    const {x,y,guc=.65}=olay;
    if(!Number.isFinite(x+y+guc)||x<0||x>1||y<0||y>1||guc<=0)return;
    const c=kam.position;
    nokta.set(2*x-1,1-2*y,.5).unproject(kam).sub(c);
    if(nokta.y>=-.00001)return;
    nokta.multiplyScalar((suY-c.y)/nokta.y).add(c);
    const d=c.distanceTo(nokta);
    if(d>3950||d<1.||d>94.*(c.y-suY))return;
    const g=kis(guc)*yum(.0106,.037,(c.y-suY)/d);
    if(g<.012)return;
    const gorus=kam.matrixWorld.elements;
    const derin=(c.x-nokta.x)*gorus[8]+(c.z-nokta.z)*gorus[10];
    const boy=2.*derin/kam.projectionMatrix.elements[5];
    // Uzaktaki küçük bir dokunuşun alt piksele düşmesini önle.
    // Sıyıran bakışta tebeşirin örttüğü ilk tepeler daha uzağa yayılır.
    // Yarıçapın ölçeği yalnız doğuşta seçilir, sonradan sabittir.
    const yatay=1.-yum(.119,.23,(c.y-suY)/d);
    const katsayi=1.09+.49*yatay*yum(.53,1.36,kam.aspect)*g;
    const r=Math.min(35.,4.6*katsayi*(boy/69.)**.768)*(.59+.41*g)*kis(kam.aspect/.94,.69,1.);
    for(let i=0;i<sayi;i++){
      const a=havuz[i];
      if(t-a.t>.23)continue;
      const dx=nokta.x-a.x,dz=nokta.z-a.z;
      const esik=(r+a.r)*.22;
      if(dx*dx+dz*dz<esik*esik){
        a.g=Math.max(a.g,g);
        return;
      }
    }
    if(!gorunur(kam,nokta,tekne))return;
    const a=havuz[sayi++];
    a.x=nokta.x;a.z=nokta.z;a.t=t;
    a.g=g;a.r=r;a.omur=.799+.878*g;
    if(guc>=.62){kalem--;sonKalem=t;}
    else toz--;
  }

  function guncelle(t,dt,s,temas,kam,tekne){
    if(!Number.isFinite(dt)||dt<0||dt>.45||Math.abs(sonGecis-s)>.17)sifirla();
    else {
      // Uç sürüklenirken karşı taraftaki toz da suya değmeye devam eder.
      kalem=Math.min(2,kalem+dt*7.3);
      toz=Math.min(2,toz+dt*(t-sonKalem<.48?4.2:8.65));
    }
    sonGecis=s;
    for(let i=sayi-1;i>=0;i--){
      const a=havuz[i];
      if(t-a.t>=a.omur){
        havuz[i]=havuz[--sayi];
        havuz[sayi]=a;
      }
    }
    // Bir karede ne kadar toz düşerse düşsün sınırlı sayıda örnek al.
    // Tebeşir ve güçlü çarpmalara önce yer ayır.
    const adet=temas?.length||0;
    if(adet && (kalem>=1||toz>=1) && sayi<SINIR){
      const n=Math.min(32,adet);
      for(let tur=0;tur<2;tur++){
        for(let i=0;i<n&&(tur===0?kalem:toz)>=1;i++){
          const o=temas[n===adet?i:Math.round(i*(adet-1)/(n-1))];
          if(!o||((o.guc??.65)>=.62)!==(tur===0))continue;
          ekle(t,o,kam,tekne);
        }
      }
    }
    U.uTemasSay.value=sayi;
    let damlaVar=false;
    alan.set(1e6,1e6,-1e6,-1e6);
    for(let i=0;i<sayi;i++){
      const a=havuz[i],yas=t-a.t,u=yas/a.omur;
      const rad=.081+u*(1.85-.85*u)+.064*(1.-Math.exp(-11.*u))*(1.-u);
      const sol=(1.-yum(.34,1.,u))*(.224+.776*a.g)/(1.+.37*u);
      konum[i].set(a.x,a.z,a.r,a.g);
      faz[i].set(yas,u,rad,sol);
      const kenar=a.r*(rad+.35);
      alan.x=Math.min(alan.x,a.x-kenar);alan.y=Math.min(alan.y,a.z-kenar);
      alan.z=Math.max(alan.z,a.x+kenar);alan.w=Math.max(alan.w,a.z+kenar);
      damlaVar ||= yas<.55;
    }
    damla.geometry.setDrawRange(0,sayi*DAMLA);
    damla.visible=damlaVar;
  }
  return {U,guncelle,sifirla};
}
