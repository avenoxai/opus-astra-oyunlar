import * as T from 'three';
import {cizim} from './bicim.js';
import {iskelet} from './eklem.js';
import * as boya from './boya.js';

const kis=x=>Math.max(0,Math.min(1,x));
function un(){
  let tohum=13657;
  const a=new Uint8Array(256*256*4);
  for(let i=0;i<a.length;i++){
    tohum=Math.imul(tohum,1664525)+1013904223|0;
    a[i]=tohum>>>24;
  }
  const d=new T.DataTexture(a,256,256);
  d.wrapS=d.wrapT=T.RepeatWrapping;
  d.generateMipmaps=true;
  d.magFilter=T.LinearFilter;
  d.minFilter=T.LinearMipmapLinearFilter;
  d.needsUpdate=true;
  return d;
}

export function yavruKur(r){
  const kam=new T.Camera(),s=new T.Scene(),on=new T.Scene();
  const {ten,hat,toz,sinir}=cizim();
  const el=iskelet(sinir);
  const {EN,YUK}=boya;
  const hedefim=new T.WebGLRenderTarget(EN,YUK,{
    depthBuffer:true,depthTexture:new T.DepthTexture(EN,YUK,T.UnsignedIntType),
    generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter
  });
  const ek=new T.Vector2(),eskiRenk=new T.Color();
  const u={
    uT:{value:0},uBoy:{value:1},uIsik:{value:0},uAlfa:{value:1},
    uUn:{value:un()},uYuz:{value:hedefim.texture},uZ:{value:hedefim.depthTexture},
    uEkran:{value:ek},uMerkez:{value:new T.Vector2()},uDon:{value:new T.Vector2()},uTaraf:{value:-1},
    uKemik:{value:el.kemik},uMercek:{value:el.mercek},uGoz:{value:el.goz},
    uYon:{value:el.yon},uSoluk:{value:el.soluk}
  };
  function kat(sahne,g,vs,fs,ek={},tur=T.Mesh){
    const m=new T.ShaderMaterial({
      glslVersion:T.GLSL3,uniforms:u,vertexShader:vs,fragmentShader:fs,
      side:T.DoubleSide,transparent:true,forceSinglePass:true,depthWrite:false,depthTest:true,...ek
    });
    const o=new tur(g,m);
    o.frustumCulled=false;o.matrixAutoUpdate=false;
    o.renderOrder=sahne.children.length;
    sahne.add(o);return o;
  }
  const nokta=new T.BufferGeometry();nokta.setDrawRange(0,1);
  kat(s,ten,boya.tenVS,boya.tenFS,{transparent:false,depthWrite:true});
  kat(s,hat,boya.hatVS,boya.hatFS);
  kat(s,toz,boya.tozVS,boya.tozFS,{},T.Points);
  kat(s,nokta,boya.gozVS,boya.gozFS,{depthTest:false},T.Points);
  kat(on,new T.PlaneGeometry(2,2),boya.perdeVS,boya.perdeFS,{depthTest:false,premultipliedAlpha:true});
  const hazir=Promise.all([r.compileAsync?.(s,kam),r.compileAsync?.(on,kam)]);
  function ciz({t=0,hedef=null,x=.82,y=.26,boy=.14,don=0,yon=-1,alfa=1,isik=0,nefes=0}={}){
    if(alfa<.0001||boy<=0)return;
    if(hedef)ek.set(hedef.width,hedef.height);else r.getDrawingBufferSize(ek);
    if(ek.x*boy<1||ek.y<1)return;
    el.guncelle(t,kis(isik),kis(nefes));
    u.uT.value=t;u.uBoy.value=boy*ek.x;
    u.uAlfa.value=kis(alfa);u.uIsik.value=kis(isik);
    u.uMerkez.value.set(x*ek.x,(1-y)*ek.y);
    u.uDon.value.set(Math.cos(don),Math.sin(don));
    u.uTaraf.value=yon<0?-1:1;

    const temizle=r.autoClear,eskiAlfa=r.getClearAlpha();
    r.getClearColor(eskiRenk);
    r.autoClear=false;
    r.setRenderTarget(hedefim);
    r.setClearColor(0,0);r.clear(true,true,false);
    r.setClearColor(eskiRenk,eskiAlfa);
    r.render(s,kam);

    // Ana görüntünün derinlik tamponu ve saydamlığı korunur.
    r.setRenderTarget(hedef);r.render(on,kam);
    r.autoClear=temizle;
  }
  function kapat(){
    hedefim.dispose();u.uUn.value.dispose();el.kemik.dispose();
    for(const sahne of [s,on])for(const o of sahne.children){
      o.geometry.dispose();o.material.dispose();
    }
  }
  return {hazir,ciz,kapat};
}
