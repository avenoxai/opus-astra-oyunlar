// Girdap. Ekrandaki bütün konumlar soldan ve yukarıdan, yarıçap ekran
// yüksekliğine göre. t ve carp olayındaki t aynı saatten, saniye cinsinden.
import * as T from 'three';
import {isinTablosu,TersTablo} from '../../referans/tebesir/src/sahne/galaksi/isin.js';
import {satirDokusu} from '../../referans/tebesir/src/sahne/galaksi/doku.js';
import {tamVS,perdeFS,diskFS} from './yuzey.js';
import {taneVS,taneFS} from './tane.js';
import {mercekFS} from './mercek.js';

const kis=x=>Math.max(0,Math.min(1,x));
const rastgele=s=>()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
function sahne(g,vs,fs,u,tane=false){
  const m=new T.ShaderMaterial({
    uniforms:u,vertexShader:vs,fragmentShader:fs,glslVersion:T.GLSL3,
    depthWrite:false,depthTest:false,transparent:tane,
    ...(tane?{blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,
      blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor}:{})
  });
  const o=tane?new T.Points(g,m):new T.Mesh(g,m);
  o.frustumCulled=false;
  return o;
}

export function delikKur(r){
  const cam=new T.Camera(),boyut=new T.Vector2();
  const kat=new T.Scene(),son=new T.Scene(),ilk=new T.Scene();
  const duz=new T.BufferGeometry();
  duz.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
  const anaHedef=r.getRenderTarget();
  const tablo=isinTablosu(),ters=new TersTablo(tablo);
  ters.guncelle(r,48,1);
  const satir=satirDokusu(rastgele,768);
  const sec={depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter};
  const pano=new T.WebGLRenderTarget(1536,768,sec);
  pano.texture.wrapS=T.RepeatWrapping;
  const isik=new T.WebGLRenderTarget(2,2,{...sec,type:T.HalfFloatType});
  const perde=sahne(duz,tamVS,perdeFS,{});
  ilk.add(perde);
  r.setRenderTarget(pano);r.render(ilk,cam);
  r.setRenderTarget(anaHedef);perde.material.dispose();

  const olaylar=Array.from({length:32},()=>new T.Vector4(0.,0.,-1e6,0.));
  const u={
    uOrt:{value:new T.Vector2()},uDon:{value:new T.Vector2()},uBak:{value:new T.Vector2()},
    uR:{value:.1},uEn:{value:1},uPx:{value:1080},uT:{value:0},uYut:{value:0},uAlfa:{value:1},
    jTab:{value:tablo},uTers:{value:ters.rt.texture},uPerde:{value:pano.texture},
    uSatir:{value:satir},uIsik:{value:isik.texture},uArka:{value:null},uOda:{value:null},uCikis:{value:0},
    uDarbe:{value:olaylar},uSerbest:{value:1},uSon:{value:new T.Vector3()}
  };
  const disk=sahne(duz,tamVS,diskFS,u);
  const camSon=sahne(duz,tamVS,mercekFS,u);
  kat.add(disk);son.add(camSon);
  const toz=[461000,112000,5170,3072].map((adet,i)=>{
    const g=new T.BufferGeometry();g.setDrawRange(0,adet);
    const o=sahne(g,taneVS,taneFS,{...u,uTur:{value:i}},true);
    o.renderOrder=i+1;kat.add(o);return o;
  });
  const hazir=Promise.all([r.compileAsync?.(kat,cam),r.compileAsync?.(son,cam)]);
  let say=0,darbe=-1e6,sonAn=-1e6;
  // Yeniden oynarken önceki turun darbeleri aynı saniyede tekrarlanmasın.
  function saat(t){
    if(t<sonAn-.09){
      for(const olay of olaylar)olay.set(0,0,-1e6,0);
      say=0;darbe=-1e6;
    }
    sonAn=t;
  }
  function carp({t,x,y}){
    if(!Number.isFinite(t+x+y))return;
    saat(t);
    olaylar[say++%32].set(x,1-y,t,1);
    darbe=t;
  }
  function ciz({t,arka,oda=null,cikis=0,hedef=null,x=.5,y=.5,yaricap=.135,don=0,egim=0,alfa=1,yut=0}){
    saat(t);
    if(hedef)boyut.set(hedef.width,hedef.height);
    else r.getDrawingBufferSize(boyut);
    const w=boyut.x,h=boyut.y,v=Math.min(1,Math.sqrt(2160000/(w*h)));
    if(w<1||h<1)return;
    const a=.143+1.42779632679*kis(egim);
    u.uBak.value.set(Math.sin(a),Math.cos(a));u.uDon.value.set(Math.cos(don),Math.sin(don));
    u.uOrt.value.set(x,1-y);u.uT.value=t;
    u.uEn.value=w/h;u.uR.value=Math.max(.0001,yaricap);
    u.uAlfa.value=kis(alfa)*kis(yaricap*h*.2);
    u.uYut.value=kis(yut);u.uArka.value=arka;
    u.uCikis.value=cikis;u.uOda.value=oda||arka;
    const gorunen=Math.hypot(Math.max(x,1-x)*w/h,Math.max(y,1-y))
    const sinifDolu=cikis>=.474&&u.uAlfa.value>=1&&gorunen<.407*u.uR.value
    if(!sinifDolu&&u.uAlfa.value>.00001){
      isik.setSize(Math.max(2,Math.round(w*v)),Math.max(2,Math.round(h*v)));
      u.uPx.value=isik.height;
      const sonDarbe=t-darbe;
      toz[2].visible=u.uYut.value>.0001;
      toz[3].visible=sonDarbe>=0&&sonDarbe<.56;
      u.uSerbest.value=sonDarbe>=0 ? .21+.79*kis(sonDarbe*2.1) : 1;
      if(toz[3].visible){
        const olay=olaylar[(say-1)%32];
        const aci=Math.atan2(olay.y+y-1,(olay.x-x)*w/h)+don+sonDarbe*1.66;
        u.uSon.value.set(Math.cos(aci),Math.sin(aci),Math.exp(-sonDarbe*6.1));
      }else u.uSon.value.z=0;
      r.setRenderTarget(isik);r.render(kat,cam);
    }
    r.setRenderTarget(hedef);r.render(son,cam);
  }
  function kapat(){
    u.uArka.value=null;
    duz.dispose();disk.material.dispose();camSon.material.dispose();
    for(const o of toz){o.material.dispose();o.geometry.dispose();}
    pano.dispose();isik.dispose();ters.rt.dispose();ters.g.m.dispose();satir.dispose();tablo.dispose();
  }
  return {ciz,carp,kapat,hazir};
}
