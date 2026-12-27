// Oyun kamerası ve ışık verileri, dünya birimi metre, zaman saniye.
import * as THREE from 'three';
import { DENIZ_Y } from './olcu.js';
import { gokKur } from './gok.js';
import { kur } from './bogaz.js';
import { renkKur } from './renk.js';
import { geceKur } from './gece.js';
import { temasKur } from './temas.js';
import { SU_Y } from './su.js';

const kis=x=>Math.max(0,Math.min(1,x));
const kar=(a,b,s)=>a+(b-a)*s;
const yum=x=>{const q=kis(x);return q*q*(3-2*q)};

function kamera(kam,b,s,t,x,y) {
  const dar=yum((1.46-kam.aspect)/1.02);
  const ara=Math.sin(Math.PI*s);
  const a=kar(.414+.054*dar,.071-.064*dar,s)+x*.009+Math.sin(.23*t)*.005;
  // Yakında kamera vapurla aynı yönde kayar. Dikey kadrajda
  // yükselişi biraz geride tamamlayarak iki kuleyi birden tutar.
  const iz=82*Math.tanh(t/82);
  const dz=kar(-530-40*dar-.55*iz,455-432*dar,s*(.42+.58*s));
  const dx=kar(-900+dar*4+iz*(.62+1.16*dar),-1175,s)+x*1.85+Math.sin(.27*t)*1.4;
  const yuk=kar(11.25+dar*.65,221,s*s*(2.-s))+
        (.125*Math.sin(.68*t)+.085*Math.sin(.98*t)+.16*y)*(1.-s)+.79*s*Math.sin(.17*t);
  kam.position.set(dx,DENIZ_Y+yuk,dz);
  kam.lookAt(dx-Math.sin(a),kam.position.y,dz+Math.cos(a));
  kam.fov=kar(38.+23.*dar,54.+28.*dar,s)+ara*6.5;
  kam.updateProjectionMatrix();
  // Ufuk kaydırması. Eğimli aynadaki kırılmayı önleyip gökte oyun alanı açar.
  const ufuk=kar(.757-.021*dar,.622+.018*dar,s)-ara*.226+.003*y+.0018*Math.sin(.71*t);
  kam.projectionMatrix.elements[9]=2*ufuk-1;
  kam.projectionMatrixInverse.copy(kam.projectionMatrix).invert();
  kam.updateMatrixWorld(true);
  b.U.uPiksel.value=2*Math.tan(kam.fov*Math.PI/360)/b.motor.h;
  b.U.uKam.value.copy(kam.position);
  b.gok.uGunes.value.set(-.19-.43*s,-.045-.071*s,.96).normalize();
}

// Merkezler soldan ve yukarıdan ekran oranında, yarıçap ekran boyuna oranlı.
function suIsiklari(u,isiklar,s) {
  const dizi=u.uYansima.value;
  if(!isiklar) {
    dizi[0].set(kar(.225,.79,s),kar(.562,.58,s),.044,1);
    dizi[1].set(kar(.795,.18,s),kar(.188,.172,s),.015,.92);
    u.uIsikSay.value=2;
    return;
  }
  let n=0;
  for(const isik of isiklar) {
    const {x,y,r=.015,guc=1}=isik;
    if(!(guc>0 && r>0 && Number.isFinite(x+y))) continue;
    let i=n;
    const alan=r*guc;
    while(i>0&&dizi[i-1].z*dizi[i-1].w<alan){
      if(i<dizi.length) dizi[i].copy(dizi[i-1]);
      i--;
    }
    if(i<dizi.length)dizi[i].set(x,y,r,kis(guc));
    n=Math.min(n+1,dizi.length);
  }
  u.uIsikSay.value=n;
}

// Oyun ayları ekran konumuyla iletir. Geri izdüşüm sayesinde ışığı
// asıl gök yönünden alıp hem bulutlara hem geminin gövdesine düşürürüz.
function ayYonleri(kam,u,isiklar,s,ay){
  const sol=u.uSolAy.value,sag=u.uSagAy.value;
  const p=isiklar?.[1], q=isiklar?.[2];
  const gec=yum((s-.024)/.74), yakin=1.-yum((s-.056)/.22);
  const x=kar(.14,.16,gec),y=kar(.58,.20,gec);
  if(p && p.r>.027 && Number.isFinite(p.x+p.y)){
    sol.set(p.x,p.y,p.r,kis(p.guc??1));
  }else{
    sol.set(x,y,.067,isiklar?0:1);
  }
  if(q && q.r>.027 && Number.isFinite(q.x+q.y)){
    sag.set(q.x,q.y,q.r,kis(q.guc??1)*yakin);
  }else{
    sag.set(.86,.65,.060,isiklar?0:yakin);
  }
  if(!isiklar&&ay>0){
    // Yalnız kıyı sahnesinin ayrı kullanıldığı durumdaki ışıklar.
    const dizi=u.uYansima.value;
    dizi[0].lerp(sol,ay);
    dizi[2].copy(sag);
    dizi[2].w*=ay;
    u.uIsikSay.value=3;
  }
  const bak=(v,a,b)=>v.set(a*2-1,1-b*2,.5).unproject(kam).sub(kam.position).normalize();
  const arc=yum((s-.03)/.14)*(1.-yum((s-.58)/.37));
  const yon=bak(u.uSolYon.value,kar(sol.x,x,arc),kar(sol.y,y,arc));
  bak(u.uSagYon.value,sag.x,sag.y);
  u.uGunes.value.lerp(yon,ay).normalize();
}

export async function kiyiKur(r,{w,h}) {
  const b={
    r,
    sahne:new THREE.Scene(),
    motor:{w,h,bak:{acik:0,odak:100}},
    U:{uKam:{value:new THREE.Vector3()},uTa:{value:0},uPiksel:{value:0},uEkran:{value:new THREE.Vector2(w,h)}}
  };
  const kam=new THREE.PerspectiveCamera(38,w/h,.55,17900);
  const renk0=new THREE.Color();
  const bulut=gokKur(b);
  const duduk=new THREE.Vector2(-100,-100);
  b.gok.uDuduk={value:duduk};
  const yuzey=b.temas=temasKur(b,SU_Y);
  const kent=await kur(b);
  const gece=geceKur(b,kent);
  const rt=new THREE.WebGLRenderTarget(w,h,{
    type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,
    magFilter:THREE.LinearFilter,depthBuffer:true
  });
  const son=renkKur(rt,b);
  let bas,oncekiT,oncekiDol;
  function boyut(en,boy){
    kam.aspect=en/boy;
    b.U.uEkran.value.set(en,boy);
    b.motor.w=en; b.motor.h=boy;
    rt.setSize(en,boy);
  }

  function ciz({t=0,gecis=0,doluluk=0,ayisigi=0,x=0,y=0,hedef=null,isiklar,temas=null}={}) {
    if(bas==null||t<bas){bas=t;oncekiT=undefined;}
    t-=bas;
    const s=kis(gecis), d=kis(doluluk), ay=kis(ayisigi);
    const onceki=r.autoClear;
    const alfa=r.getClearAlpha();
    r.getClearColor(renk0);
    r.autoClear=false;
    b.U.uTa.value=t;
    b.gok.uGece.value=kar(.817+.105*s+.075*d,1.,ay);
    b.gok.uAy.value=ay;
    b.gok.uGecis.value=s;
    // Tek tek toz tanelerinin bıraktığı enerjiyi armatürlere yedir.
    // Tekrar oynanırken son geçişten kalma bir buhar çıkmasın.
    const dt=t-oncekiT;
    if(!Number.isFinite(dt)||dt<0||dt>.51){
      b.gok.uDoluluk.value=d;
      duduk.set(-100,-100);
    }else{
      if(s<.18){
        if(oncekiDol<.24&&d>=.24&&t-duduk.x>2.8)duduk.x=t;
        if(oncekiDol<.81&&d>=.81&&t-duduk.y>2.8)duduk.y=t;
      }
      const once=b.gok.uDoluluk.value;
      b.gok.uDoluluk.value=d<once-.24?d:kar(once,d,1.-Math.exp(-20.*dt));
    }
    oncekiT=t;oncekiDol=d;
    kamera(kam,b,s,t,x,y);
    suIsiklari(b.gok,isiklar,s);
    if(ay>0.)ayYonleri(kam,b.gok,isiklar,s,ay);
    gece.guncelle(ay,s);
    kent.guncelle(t,t,kam);
    yuzey.guncelle(t,dt,s,temas,kam,kent.tekne);
    kent.once(r,kam,t,t);
    r.setRenderTarget(rt);
    r.clear(true,true,false);
    r.render(b.sahne,kam);
    son.ciz(r,hedef);
    r.setClearColor(renk0,alfa);
    r.autoClear=onceki;
  }
  function kapat(){
    const kullanilan=new Set();
    b.sahne.traverse(o=>{
      if(o.geometry)kullanilan.add(o.geometry);
      if(o.material)kullanilan.add(o.material);
    });
    for(const o of kullanilan) o.dispose();
    kent.ortak.uH1.value.dispose();
    kent.ortak.uH2.value.dispose();
    kent.sd.dispose();
    kent.dalga.k.forEach(c=>c.g.m.dispose());
    kent.dalga.rt.forEach(q=>q.dispose());
    kent.ayna.rt?.dispose();
    kent.ayna.sev.forEach(q=>q.dispose());
    kent.ayna.g.m.dispose();
    bulut.dispose();
    son.m.dispose();
    rt.dispose();
  }
  const tmp=new THREE.WebGLRenderTarget(16,16,{depthBuffer:false});
  // İlk derlemede geceye özgü malzemeler ve sıçrayan damlalar hazır olsun.
  ciz({hedef:tmp,ayisigi:1,temas:[{x:.38,y:.96,guc:.8}]});
  yuzey.sifirla();
  bas=undefined;
  r.setRenderTarget(null);
  tmp.dispose();
  const gl=r.getContext();
  const sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
  if(sync){
    gl.flush();
    while(gl.clientWaitSync(sync,0,0)===gl.TIMEOUT_EXPIRED&&!gl.isContextLost()){
      await new Promise(ok=>setTimeout(ok,5));
    }
    gl.deleteSync(sync);
  }
  return {ciz,boyut,kapat,sifirla(){bas=undefined;yuzey.sifirla();}};
}
