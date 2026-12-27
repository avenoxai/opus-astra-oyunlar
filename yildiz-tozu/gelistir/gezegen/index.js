import * as THREE from 'three';
import { dokuKur } from './doku.js';
import { profilKur, halkaKur } from './halka.js';
import { devKur } from './dev.js';
import { kayaKur } from './kaya.js';
import { fosilKur } from './fosil.js';

const kis=x=>Math.max(0,Math.min(1,x));
function yum(a,b,x){let k=kis((x-a)/(b-a));return k*k*(3.-2.*k);}
const yay=liste=>new THREE.CatmullRomCurve3(liste.map(p=>new THREE.Vector3(...p)),false,'catmullrom',.5);
const X=new THREE.Vector3(1,0,0);
const basUzakligi=Math.hypot(3.96,10.61);

function yolKur(kam) {
  const gercekBas=Math.asin(3.96/basUzakligi);
  // Dünya birimi gezegenin yarıçapı. En yakın geçiş bulut örtüsünün
  // üstünde. Yörünge düzlemi iki defa kesilir, sonra dış uzaya açılır.
  const yol=yay([
    [0,3.96,10.61],[-.15,2.27,5.65],[-.40,1.54,3.17],[-.62,1.22,1.82],
    [-.80,.922,.81],[-.87,.686,.03],[-.93,.296,-.693],[-1.062,.018,-1.184],
    [-1.205,-.035,-1.552],[-1.327,.024,-1.932],[-1.47,.42,-2.73]
  ]);
  const bak=yay([
    [0,-3.96/10.61,-1],[.013,-.354,-1],[.079,-.336,-1],[.197,-.351,-1],
    [.26,-.356,-1],[.12,-.396,-1],[-.21,-.39,-1],[-.255,-.123,-1],
    [-.315,.082,-1],[-.144,.154,-1],[-.05,.28,-1]
  ]);
  const z=new THREE.Vector3(),up=new THREE.Vector3();
  return function yolAl(s,t,x,y,r,don,egim,w,h) {
    const ilk=1.-yum(0,.55,s), u=1.-yum(0,.35,s);
    const aci=(Math.asin(Math.min(.99997,Math.max(.006,egim)))-gercekBas)*u;
    const p=kam.position;
    yol.getPoint(s,p);
    p.applyAxisAngle(X,-aci);
    const d=Math.hypot(1,.5/Math.tan(Math.PI*.05)/r);
    p.setLength(Math.max(1.049,p.length()*Math.pow(d/basUzakligi,ilk)));
    bak.getPoint(s,z);
    z.normalize().applyAxisAngle(X,-aci);
    up.set(0,1,0).applyAxisAngle(X,-aci);
    kam.up.copy(up);
    kam.lookAt(z.add(p));
    const yat=.3*Math.sin(2.*Math.PI*s)*yum(.05,.4,s)+.028*Math.sin(t*1.2)*yum(.60,.74,s);
    kam.rotateZ(don*ilk+yat);
    kam.fov=18.+54.*yum(.0,.565,s)+8.*yum(.50,.84,s)-3.*yum(.86,1.,s);
    kam.aspect=w/h;
    kam.far=Math.max(60,d+6.);
    kam.updateProjectionMatrix();
    kam.projectionMatrix.elements[8]=(1.-2.*x)*u;
    kam.projectionMatrix.elements[9]=(2.*y-1.)*u;
    kam.projectionMatrixInverse.copy(kam.projectionMatrix).invert();
    kam.updateMatrixWorld(true);
  };
}

export function gezegenKur(r) {
  const sahne=new THREE.Scene();
  const kam=new THREE.PerspectiveCamera(18,1,.00052,96);
  const geo=dokuKur(r);
  const kesit=profilKur(Math.min(8192,r.capabilities.maxTextureSize||4096));
  const ekran=new THREE.Vector2();
  const u={
    uT:{value:0},uAlfa:{value:1},uUcus:{value:0},uOlcek:{value:1080},uGece:{value:0},
    uN:{value:geo.bulut},uTas:{value:geo.tas},uDev:{value:geo.dev},uHalka:{value:kesit},
    uGun:{value:new THREE.Vector3(-.869,.425,.223).normalize()}
  };
  const kamera=yolKur(kam);
  sahne.add(devKur(u),halkaKur(u));
  kayaKur(sahne,u);
  const fosiller=fosilKur(sahne,u);
  function ciz({t=0,hedef=null,x=.46,y=.61,yaricap=.18,don=-.27,egim=.35,alfa=1,ucus=0,gece=false,izler=null}={}){
    const ilerleme=kis(ucus), a=kis(alfa)*(1.-yum(.91,1.,ilerleme));
    const s=ilerleme-.061*yum(.52,.84,ilerleme)*(1.-yum(.86,1.,ilerleme));
    r.setRenderTarget(hedef);
    if(a<.0001||yaricap<.0001)return;
    if(hedef)ekran.set(hedef.width,hedef.height);
    else r.getDrawingBufferSize(ekran);
    const w=ekran.x,h=ekran.y;
    kamera(s,t,x,y,yaricap,don,egim,w,h);
    u.uT.value=t;
    u.uGece.value=gece?1:0;
    u.uGun.value.set(gece?.752:-.869,gece?.534:.425,gece?.046:.223).normalize();
    u.uAlfa.value=a;
    u.uUcus.value=s;
    u.uOlcek.value=.5*h*kam.projectionMatrix.elements[5];
    fosiller(s,t,w/h,kam,izler);
    for(const o of sahne.children)if(o.userData.yakin)o.visible=s>.40;
    const onceki=r.autoClear;
    r.autoClear=false;
    r.clearDepth();
    r.render(sahne,kam);
    r.autoClear=onceki;
  }
  function kapat() {
    sahne.traverse(o=>{
      o.geometry?.dispose();
      o.material?.dispose();
    });
    geo.kapat();
    kesit.dispose();
  }
  return {ciz,kapat};
}
