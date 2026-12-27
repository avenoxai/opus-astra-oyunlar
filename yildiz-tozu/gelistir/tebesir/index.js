// Ekrandaki uçla 3B gövdeyi bir arada tut. Duruş, silgi ve toz aynı teması kullanır.
import * as T from 'three';
import { nesneVS, nesneFS } from './nesne.js';
import { tozKur } from './toz.js';

const kis=(x,min=0,max=1)=>Math.min(max,Math.max(min,x));
const yum=(a,b,x)=>{const z=kis((x-a)/(b-a)); return z*z*(3-2*z);};
const yumusak=(x,x0,x1)=>yum(x0-.050,x0+.050,x)*(1-yum(x1-.050,x1+.050,x));
function gunIsigi(x,y,oran){
  // Sınıfın pencere kasasının tahtaya izdüşümü.
  const duvar=4.18+(x-.5)*1.62*oran;
  let e=.04+.7002*duvar-1.6;
  e-=Math.floor(e/2.6)*2.6;
  const h=1.56-(y-.5)*1.62+.2263*duvar;
  const a=yumusak(e,.091,.908)+yumusak(e,1.122,1.875);
  const b=yumusak(h,1.,2.107)+yumusak(h,2.264,2.649);
  return .18+.81*a*b;
}
function hacim(){
  const dizi=new Uint8Array(32*32*32*4);
  let sayi=6345641;
  for(let i=0;i<dizi.length;i++){
    sayi=Math.imul(1664525,sayi)+1013904223|0;
    dizi[i]=sayi>>>24;
  }
  const d=new T.Data3DTexture(dizi,32,32,32);
  d.format=T.RGBAFormat;
  d.minFilter=d.magFilter=T.LinearFilter;
  d.wrapS=d.wrapT=d.wrapR=T.RepeatWrapping;
  d.needsUpdate=true;
  return d;
}

export function tebesirKur(r){
  const kok=new T.Scene(), kamera=new T.Camera();
  const u={
    boyut:{value:new T.Vector2()}, uc:{value:new T.Vector2()},
    yon:{value:new T.Vector2()}, egim:{value:new T.Vector2()},
    gun:{value:new T.Vector2(.54,-.258)}, hacim:{value:hacim()},
    isik1:{value:new T.Vector4()}, isik2:{value:new T.Vector4()},
    olcek:{value:1}, kaldir:{value:0}, bas:{value:0}, uzunluk:{value:68},
    gece:{value:0}, donus:{value:0}, aydinlik:{value:1},
    sabit:{value:1}, zaman:{value:0}, taban:{value:0}, silgi:{value:false}
  };
  const mat=new T.ShaderMaterial({
    glslVersion:T.GLSL3, uniforms:u, transparent:true, depthTest:false, depthWrite:false,
    vertexShader:nesneVS, fragmentShader:nesneFS
  });
  const el=new T.Mesh(new T.PlaneGeometry(1,1),mat);
  el.frustumCulled=false;
  el.renderOrder=2;
  const toz=tozKur(u);
  kok.add(el,toz.ag);
  let w=0,h=0,px=0,py=0,son=-1,once=false,kayip=true,arac=false;
  let vx=0,vy=0,baski=0,tut=0,vurus=0,kalkis=0,don=0,yon=0;
  function temizle(){
    son=-1; once=false; kayip=true;
    vx=vy=baski=tut=vurus=kalkis=don=yon=0;
    toz.temizle();
  }
  function isik(yakit,x,y){
    let ilk=null,iki=null;
    for(const m of yakit||[]){
      if(!m||!Number.isFinite(m.x+m.y+m.r+m.guc)||m.r<=0||m.guc<=0)continue;
      if(!ilk||m.guc>ilk.guc){iki=ilk;ilk=m;}
      else if(!iki||m.guc>iki.guc)iki=m;
    }
    const yaz=(v,m)=>m?v.set((m.x-x)*w,(y-m.y)*h,m.r*h,kis(m.guc)):v.set(0,0,1,0);
    yaz(u.isik1.value,ilk);yaz(u.isik2.value,iki);
  }
  function ciz({
    t=0,dt=1/60,x=.5,y=.5,basili=false,gorunur=1,boy=1,silgi=false,
    gece=0,basinc=.5,dokun=false,taban=.932,uzunluk=1,hedef=null,isiklar=null,sol=false
  }={}){
    if(gorunur<=.001 || boy<=.001 || !Number.isFinite(x+y+t)){
      if(!kayip)temizle();
      return;
    }
    const b=u.boyut.value;
    if(hedef)b.set(hedef.width,hedef.height);
    else r.getDrawingBufferSize(b);
    if(w!==b.x||h!==b.y||t<son||t-son>.25||silgi!==arac){
      temizle();
      w=b.x; h=b.y;
    }
    if(w<1||h<1)return;
    const sure=kis(dt||t-son||.016,.001,.075);
    const cx=x*w,cy=(1-y)*h;
    const dx=kayip?0:cx-px,dy=kayip?0:cy-py;
    const temel=Math.min(h,w*1.55)/1080;
    const hareket=Math.hypot(dx,dy);
    const p=kis(basinc);
    const vur=basili&&!once, kaldi=!basili&&once;
    const sur=once&&basili&&hareket>.01;
    if(kayip){
      baski=basili?1:0; tut=baski;
    }
    if(vur){vurus=1; kalkis=0;}
    if(kaldi){kalkis=1; vurus=0;}
    // Yalnız kuyruğun ataleti var, uç hiçbir zaman girdinin gerisinde kalmaz.
    const hiz=(hareket<.34*h && !vur)?1/(sure*h):0;
    const esne=1-Math.exp(-13*sure);
    vx+=(kis(dx*hiz,-1.2,1.2)-vx)*esne;
    vy+=(kis(dy*hiz,-1.2,1.2)-vy)*esne;
    const gen=kis(Math.hypot(vx,vy));
    baski+=((basili?1:0)-baski)*(1-Math.exp(-(basili?96:25)*sure));
    tut+=((basili?.68+.46*p:0)-tut)*(1-Math.exp(-21*sure));
    const dalga=Math.sin(2.8*t+.4)+.56*Math.sin(1.76*t+.13);
    const surtme=baski*gen*(.68*Math.sin(64*t)+.29*Math.sin(85*t)+.48*Math.sin(109*t));
    const sars=.08*vurus-.065*kalkis;
    const soluma=.024*dalga*(1.-.83*baski);
    let ac=silgi?.235+.046*dalga-.14*vx+.071*vy-.11*tut
                :.474+(dokun?.103:0)+.04*tut+.092*vx-.14*vy+sars+soluma+.009*surtme;
    // Sağ kenarda kuyruk hafif dikleşir, tavana dayandığında yataya yaklaşır.
    if(!silgi){
      ac+=.51*yum(.905,.996,x)*yum(.07,.2,y);
      ac-=.45*(1-yum(0.,dokun?.07:.091,y));
      if(sol)ac=Math.PI-ac-.14;
    }
    yon=kayip?ac:yon+(ac-yon)*(1-Math.exp(-27*sure));
    const yuk=.682-.116*tut+.048*vx+.033*vy+.011*dalga-.038*vurus+.006*surtme;
    don+=kis(dx/Math.max(w,h),-.1,.1)*.53;
    const kaldir=(1.-baski)*(6.7+1.12*dalga+2.1*gen+4.5*kalkis);
    const genis=temel*boy*(silgi?1.116:2.065)*(1.+.043*(1.-baski));
    u.olcek.value=genis;
    u.uc.value.set(cx,cy);
    u.yon.value.set(Math.cos(yon),Math.sin(yon));
    u.egim.value.set(Math.cos(yuk),Math.sin(yuk));
    u.kaldir.value=kaldir;
    u.bas.value=baski;
    u.gece.value=kis(gece);
    u.sabit.value=kis(gorunur);
    u.aydinlik.value=gunIsigi(x,y,w/h);
    isik(isiklar,x,y);
    u.silgi.value=silgi;
    u.uzunluk.value=68*kis(uzunluk,.22,1.25);
    u.donus.value=don+.04*tut+.005*surtme;
    u.zaman.value=t;
    u.taban.value=gece<.42&&taban<1?(1.-taban)*h:-.5*h;
    toz.adim({t,dt:sure,x:cx,y:cy,dx,dy,olcek:temel*boy,vur,kaldi,sur,sil:silgi,basinc:p,ac:yon});
    vurus*=Math.exp(-28*sure);
    kalkis*=Math.exp(-14*sure);
    px=cx;py=cy;son=t;once=basili;kayip=false;arac=silgi;
    const eski=r.autoClear;
    r.autoClear=false;
    r.setRenderTarget(hedef);
    r.render(kok,kamera);
    r.autoClear=eski;
  }
  function kapat(){
    for(const o of kok.children){o.material.dispose();o.geometry.dispose();}
    u.hacim.value.dispose();
  }
  return {ciz,temizle,kapat};
}
