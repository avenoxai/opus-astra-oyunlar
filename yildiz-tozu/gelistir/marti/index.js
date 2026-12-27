import * as THREE from 'three';
import { govdeKur } from './govde.js';
import { kanatKur } from './kanat.js';
import { kalkisKur } from './kalkis.js';

const TAU=2*Math.PI;
const kis=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const kar=(a,b,t)=>a+(b-a)*t;
const yum=(a,b,v)=>{const q=kis((v-a)/(b-a));return q*q*(3.-2.*q);};
const tepe=(v,a,b)=>Math.exp(-(((v-a)/b)**2));
const yumusat=(a,b,k,dt)=>kar(a,b,1.-Math.exp(-k*dt));

// İlk kuşun dünyadaki yayı. 0,4 saniyelik aralıklar. Önce bacanın gerisinden
// yükselir, yana yatarak kamerayı döner ve karşı kıyıya doğru süzülür.
const yol=new THREE.CatmullRomCurve3([
  [13.86,-1.20,-30],[10.95,-.72,-25],[8.22,-.145,-20.5],[5.66,.34,-15.7],
  [3.53,.55,-11.35],[2.14,.55,-7.46],[1.17,.395,-4.68],[-.088,.332,-3.43],
  [-1.87,.835,-3.95],[-3.73,1.14,-5.75],[-4.81,1.42,-8.41],[-5.42,1.65,-11.25],
  [-5.95,1.88,-14.37],[-6.4,2.23,-17.58],[-6.76,2.47,-20.66],[-6.78,2.68,-23.83],
  [-6.66,2.91,-26.85],[-6.44,3.14,-29.93],[-6.11,3.45,-33.02],[-5.71,3.67,-36.3]
].map(p=>new THREE.Vector3(...p)),false,'catmullrom',.5);

const yerler=[
  [0,0,33],[-.089,-.009,44],[-.051,.032,51],[.047,.017,57],[.085,-.026,46],[.132,.003,72]
];
const V=new THREE.Vector3();

function konum(i,t,g,doluluk,dar,sonuc){
  const j=i*1.719;
  const [a,b,z]=yerler[i];
  const kalkis=i*.276;
  const can=yum(kalkis,kalkis+3.62,t);
  const x=.498+.227*Math.cos(.371*t+.035)+.013*Math.sin(t*1.08);
  const y=.634+.029*Math.sin(.43*t+.55)-.025*doluluk;
  const u=kar(.719+.018*(i-1)-.012*t,x+a+.022*Math.sin(.69*t+j),can);
  const v=kar(.810+.008*Math.sin(2.29*i),y+b+.017*Math.cos(.85*t+j),can)
    -.043*tepe(t,kalkis+1.38,.85);
  let d=kar(87+7*i,z+7*Math.sin(.62*t+j),can);
  let px=u,py=v;
  if(i===0&&t<7.6) {
    const p=yol.getPoint(kis(t/7.6),V);
    const f=yum(5.97,7.57,t);
    const k=1.227;
    d=kar(-p.z,d,f);
    px=kar(.5+k*p.x/(-p.z*1.7778),u,f);
    py=kar(.757-.018*dar+k*p.y/p.z,v,f);
  }
  // Hızlanan kamera alçakta kalan kuşları geride bırakır.
  const yuksek=i===1||i===4||i===5;
  const dalis=Math.sin(Math.PI*g);
  sonuc.x=px+.039*Math.sin(j+.6)*dalis;
  sonuc.y=py+(yuksek?.103*dalis-.064*g:.58*yum(.012,.43,g));
  sonuc.d=d*(1.+.55*g)+g*13;
}

// Örneklerin ekran mesafesi, parmağın bir noktada oyalanma süresinden
// bağımsız bir eğri verir. En baştaki ve sondaki noktalar hep korunur.
function yaklasma(iz,oran,rota){
  if(!iz?.length)return null;
  const adim=Math.max(1,Math.ceil((iz.length-1)/156)),p=rota.p;
  let uzunluk=0,ilk=0;
  for(let i=0;i<iz.length+adim-1;i+=adim){
    const a=iz[Math.min(i,iz.length-1)];
    if(!a||!Number.isFinite(a[0]+a[1]))continue;
    if(ilk){
      const dx=a[0]-p[ilk-3],dy=a[1]-p[ilk-2];
      const d=Math.hypot(dx*oran,dy);
      if(d<1.e-6)continue;
      uzunluk+=d;
    }
    p[ilk++]=a[0];p[ilk++]=a[1];p[ilk++]=uzunluk;
  }
  if(!ilk)return null;
  rota.son=ilk;
  // Yeni çizilen uca daha fazla ağırlık ver.
  let x=0,y=0,n=0;
  for(let j=3;j<ilk;j+=3){
    const agirlik=(p[j+2]-p[j-1])*(uzunluk+p[j+2]+p[j-1]);
    x+=(p[j]+p[j-3])*.5*agirlik;
    y+=(p[j+1]+p[j-2])*.5*agirlik;
    n+=agirlik;
  }
  rota.x=n?x/n:p[0];rota.y=n?y/n:p[1];
  rota.guc=yum(.016,.197,uzunluk);
  rota.uzunluk=uzunluk;
  return rota;
}

// Bir yandan çizginin en yakın doğru parçasından kaçarken bir yandan
// sürüdeki her kuş çizginin başka bir kıvrımına doğru süzülür.
function enYakin(rota,pay,u,v,oran,sonuc) {
  const p=rota.p;
  const hedef=pay*rota.uzunluk;
  let px=(u-p[0])*oran,py=v-p[1],min=px*px+py*py;
  sonuc.u=p[0];sonuc.v=p[1];
  for(let j=3;j<rota.son;j+=3){
    const dx=p[j]-p[j-3],dy=p[j+1]-p[j-2];
    if(p[j-1]<=hedef&&hedef<=p[j+2]){
      const t=(hedef-p[j-1])/Math.max(.000001,p[j+2]-p[j-1]);
      sonuc.u=p[j-3]+dx*t;sonuc.v=p[j-2]+dy*t;
    }
    const ex=oran*dx,x=(u-p[j-3])*oran,y=v-p[j-2];
    const k=kis((x*ex+y*dy)/(ex*ex+dy*dy+1e-8));
    const gx=x-k*ex,gy=y-k*dy,z=gx*gx+gy*gy;
    if(z<min){min=z;px=gx;py=gy;}
  }
  sonuc.x=px;sonuc.y=py;
}

function hazirla(k){
  k.x=k.y=k.vx=k.vy=k.telas=k.yat=k.bak=k.cekX=k.cekY=0;
  k.yon=NaN;k.faz=0;
}
function ayir(k,x,y,r,oran,miktar) {
  const d=Math.hypot(x,y);
  if(d>=r)return;
  const q=1.-yum(.0,r,d),f=q*miktar;
  const nx=d<.001?Math.sin(k.i*3.2):x/d;
  const ny=d<.001?-1:y/d;
  k.iy+=f*(ny-.23);
  k.ix+=f*nx/oran;
  k.tehlike=Math.max(q,k.tehlike);
}

function kacin(k,suru,orta,el,hiz,oran,t,g,dt) {
  const i=k.i;
  const yakin=(i===0?1.-yum(3.1,5.4,t):0.);
  const u=k.an.x+k.x,v=k.an.y+k.y;
  const basili=!!el?.basili;
  k.tehlike=k.iy=k.ix=0;
  let cekX=0,cekY=0,bak=0;
  if(orta){
    // Biriken iz sürünün vardığı yeri kaydırır. Yeni çizginin
    // tam üstüne konmak yerine iki yanındaki boşluğa ayrılırlar.
    const guc=orta.guc*yum(.1,1.18,t)*(1.-.82*yakin)*(basili?.38:.57);
    const pay=.53+2.12*yerler[i][0]+.073*Math.sin(.68*t+.31*i)-(basili?.08:0);
    enYakin(orta,pay,u,v,oran,k.yakin);
    cekX=kis((kar(orta.x,k.yakin.u,.55)-k.an.x)*guc,-.142,.142);
    cekY=kis((kar(orta.y,k.yakin.v,.65)-.589)*guc,-.068,.048);
    ayir(k,k.yakin.x,k.yakin.y,.071+.034*yakin,oran,.098);
  }
  // İz silinince kuşlar yönlerini aynı anda tersine çevirmez.
  const toparla=(orta?4.1:2.8)+.94*Math.sin(i*1.77);
  k.cekX=yumusat(k.cekX,cekX,toparla,dt);
  k.cekY=yumusat(k.cekY,cekY,toparla,dt);
  k.ix+=k.cekX;k.iy+=k.cekY;
  if(el&&Number.isFinite(el.x+el.y)){
    const x=(u-el.x)*oran,y=v-el.y;
    const q=basili?.224:.126;
    ayir(k,x,y,q+.043*hiz,oran,(basili?.21:.052)+.075*hiz);
    bak=.25*k.tehlike*Math.sign(x);
  }
  k.bak=yumusat(k.bak,bak,6,dt);
  for(const j of suru) {
    if(k===j)continue;
    const x=(u-j.an.x-j.x)*oran,y=v-j.an.y-j.y;
    const d=Math.hypot(x,y);
    if(d>.063||d<.001)continue;
    const f=(1.-yum(0,.063,d))*.038/d;
    k.ix+=f*x/oran;
    k.iy+=f*y;
  }
  const f=(1.-.71*yakin)*(1.-.5*g);
  const hedefX=kis(k.ix*f,-.183,.183);
  const hedefY=kis(k.iy*f,-.156,.102);
  k.telas=yumusat(k.telas,k.tehlike,k.tehlike>k.telas?13:2.96,dt);
  // Sönümlü takiple elin titremesi kanatlara doğrudan geçmez.
  let zaman=dt;
  const hizlan=4.7+4.6*k.telas;
  while(zaman>0){
    const h=Math.min(.016,zaman);
    k.vx+=h*((hedefX-k.x)*hizlan*hizlan-1.64*hizlan*k.vx);
    k.vy+=h*((hedefY-k.y)*hizlan*hizlan-1.64*hizlan*k.vy);
    k.x+=k.vx*h;k.y+=k.vy*h;
    zaman-=h;
  }
}

export function martiKur(r){
  const sahne=new THREE.Scene();
  const kam=new THREE.PerspectiveCamera(44,1,.24,320);
  const ekran=new THREE.Vector2();
  const rota={p:new Float64Array(157*3)};
  const govde=govdeKur(true),uzak=govdeKur(false);
  const kalkis=kalkisKur(r,govde,uzak);
  const suru=yerler.map((_,i)=>{
    const m=kanatKur(i*1.619);
    const kus=new THREE.Mesh(i===0?govde:uzak,m);
    kus.frustumCulled=false;
    kus.renderOrder=i===0?2:1;
    kus.rotation.order='YZX';
    sahne.add(kus);
    const k={i,kus,u:m.uniforms,an:{},ileri:{},geri:{},yakin:{}};
    hazirla(k);
    return k;
  });
  let saat=NaN,x0=NaN,y0=NaN,oncekiG=0;
  function ciz({t=0,hedef=null,gecis=0,doluluk=0,el=null,iz=null,alfa=1}={}) {
    r.setRenderTarget(hedef);
    if(alfa<=.001)return;
    if(hedef)ekran.set(hedef.width,hedef.height);else r.getDrawingBufferSize(ekran);
    const oran=ekran.x/ekran.y,dar=1.-yum(.43,1.62,oran);
    const g=kis(gecis),dt=kis(t-saat,0,.1)||0;
    if(!Number.isFinite(saat)||t<saat||t-saat>.68||g<oncekiG-.47){
      for(const k of suru)hazirla(k);
      x0=y0=NaN;
    }
    const lens=1.227-.429*dar;
    const ufuk=.757-.018*dar;
    kam.aspect=oran;
    kam.fov=360/Math.PI*Math.atan(.5/lens);
    kam.updateProjectionMatrix();
    kam.projectionMatrix.elements[9]=2*ufuk-1.;
    kam.projectionMatrixInverse.copy(kam.projectionMatrix).invert();
    const orta=yaklasma(iz,oran,rota);
    const hiz=el&&dt>0&&Number.isFinite(x0+y0)?kis(Math.hypot((el.x-x0)*oran,el.y-y0)/(2.1*dt)):0;
    for(const k of suru){
      konum(k.i,t,g,doluluk,dar,k.an);
      konum(k.i,t+.057,g,doluluk,dar,k.ileri);
      konum(k.i,t-.057,g,doluluk,dar,k.geri);
    }
    for(const k of suru){
      const {i,kus,u,an,geri,ileri}=k;
      kacin(k,suru,orta,el,hiz,oran,t,g,dt);
      const d=an.d;
      const yakin=i===0&&t<5.64;
      const gorunur=(1.-yum(.82,1.13,an.y+k.y))*(i===0?1.:.97-.36*g);
      kus.visible=gorunur>.01;
      if(!kus.visible)continue;
      const dx=((ileri.x-.5)*ileri.d-(geri.x-.5)*geri.d)/.114;
      const dy=((ufuk-ileri.y)*ileri.d-(ufuk-geri.y)*geri.d)/.114;
      const vx=(dx+k.vx*d)*(yakin?1.7778:oran)/lens;
      const vy=(dy-k.vy*d)/lens, vz=(geri.d-ileri.d)/.114;
      const hiz2=Math.hypot(vx,vz);
      const aci=Math.atan2(-vz,vx);
      if(!Number.isFinite(k.yon))k.yon=aci;
      const don=Math.atan2(Math.sin(aci-k.yon),Math.cos(aci-k.yon));
      const hizSiniri=(yakin?6.:3.65+k.telas*1.46)*dt;
      k.yon+=kis(don*(1.-Math.exp(-(yakin?18:5.76)*dt)),-hizSiniri,hizSiniri);
      const tirman=kis(Math.atan2(vy,Math.max(1.7,hiz2)),-.21,.28);
      const sapma=yakin?.89*tepe(t,2.90,.52)+.26*tepe(t,3.63,.74)-.071*tepe(t,1.2,.48):0;
      const yat=kis(sapma-.38*don+.104*Math.sin(1.56*t+i)+k.telas*.22*Math.sin(3.1*i+t),-1.,1.05);
      k.yat=yumusat(k.yat,yat,yakin?19:7.6,dt);
      k.faz+=dt*k.telas*2.91;
      const faz=TAU*((2.38+i*.074)*t+.048*Math.sin(2.28*t+i))+i*1.573+k.faz;
      let vur=yakin?.067+.76*(1.-yum(2.07,2.53,t))+.71*tepe(t,4.42,.57):
        .08+.73*yum(.12,.88,Math.sin(t*(1.51+.047*i)+i*1.89));
      if(i>0)vur=kar(.91,vur,yum(.37,2.68,t-i*.276));
      vur=kis(vur+k.telas*(yakin?.17:.43),.014,.99);
      const salin=.034*vur*Math.sin(faz-1.76)+.009*Math.cos(t*3.02+i);
      kus.position.set((an.x+k.x-.5)*oran*d/lens,(ufuk-an.y-k.y)*d/lens+salin,-d);
      kus.rotation.set(k.yat,k.yon,.036+tirman+.031*vur*Math.sin(faz-.74),'YZX');
      u.uKanat.value.set(faz,vur,k.yat,k.telas);
      u.uDenge.value.set(i*1.619,tirman,k.bak,0);
      u.uPiksel.value.set(1./ekran.x,1./ekran.y);
      u.uT.value=t;
      u.uAlfa.value=kis(alfa)*gorunur;
      u.uGecis.value=g;
    }
    saat=t;oncekiG=g;
    x0=el?.x??NaN;y0=el?.y??NaN;
    const onceki=r.autoClear;
    r.autoClear=false;
    r.clearDepth();
    r.render(sahne,kam);
    r.autoClear=onceki;
  }
  function kapat(){
    kalkis.kapat()
    for(const k of suru)k.kus.material.dispose();
    govde.dispose();uzak.dispose();
  }
  return {ciz,kapat,kalkis:kalkis.ciz};
}
