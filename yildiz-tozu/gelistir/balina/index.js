import * as T from 'three';
import { heykel,SOLUK } from './anatomi.js';
import { tenVS, derinFS, tenFS, hatVS, hatFS } from './hareket.js';
import { taneVS, taneFS } from './tane.js';
import { benekKur } from './benek.js';

const kis=x=>Math.min(1,Math.max(0,x));
function un(){
  let k=8167933;
  const a=new Uint8Array(256*256*4);
  for(let i=0;i<a.length;i++){ k=Math.imul(k,1664525)+1013904223|0; a[i]=k>>>24; }
  const d=new T.DataTexture(a,256,256);
  d.wrapS=d.wrapT=T.RepeatWrapping;
  d.generateMipmaps=true;
  d.magFilter=T.LinearFilter; d.minFilter=T.LinearMipmapLinearFilter;
  d.needsUpdate=true;
  return d;
}

function izlek(){
  const a=new Float32Array(512*4);
  const doku=new T.DataTexture(a,512,1,T.RGBAFormat,T.FloatType);
  doku.minFilter=doku.magFilter=T.NearestFilter;
  doku.needsUpdate=true;
  let s=new Float32Array(2048), once=null, n=0,sonX=0,sonY=0;
  function guncelle(p,oran){
    if(!p?.length)return 0;
    const l=p.length;
    if(p===once&&n===l&&p[l-1][0]===sonX&&p[l-1][1]===sonY)return 1;
    if(s.length<l)s=new Float32Array(l*2);
    let b=0;
    for(let i=1;i<l;i++){
      b+=Math.hypot((p[i][0]-p[i-1][0])*oran,p[i][1]-p[i-1][1]);
      s[i]=b;
    }
    let q=1;
    for(let i=0;i<512;i++){
      const f=b*i/511;
      while(q<l-1&&s[q]<f)q++;
      const u=(f-s[q-1])/Math.max(1e-8,s[q]-s[q-1]);
      const v=p[q-1],w=p[q]||v;
      a[i*4]=v[0]+(w[0]-v[0])*u;
      a[i*4+1]=1-v[1]-(w[1]-v[1])*u;
    }
    n=l; once=p;sonX=p[l-1][0];sonY=p[l-1][1];
    doku.needsUpdate=true;
    return 1;
  }
  return {doku,guncelle};
}

export function balinaKur(r){
  const s=new T.Scene(), kam=new T.Camera(), yol=izlek();
  const benek=benekKur()
  const u={
    saat:{value:0},boy:{value:1},yon:{value:1},alfa:{value:1},dagil:{value:0},dolu:{value:0},
    merkez:{value:new T.Vector2()},ekran:{value:new T.Vector2()},bakis:{value:new T.Vector2()},
    yolVar:{value:0}, yol:{value:yol.doku}, un:{value:un()},
    benek:{value:benek.iz},isaret:{value:0}
  };
  const {ten,cizgi,taneler,parilti}=heykel();
  function ekle(g,v,f,opt={},tur=T.Mesh){
    const m=new T.ShaderMaterial({
      uniforms:u,glslVersion:T.GLSL3,vertexShader:v,fragmentShader:f,side:T.DoubleSide,
      transparent:true,forceSinglePass:true, depthWrite:false,depthTest:true,...opt
    });
    const o=new tur(g,m);
    o.renderOrder=1+s.children.length;
    o.frustumCulled=false;
    o.matrixAutoUpdate=false;
    s.add(o);
    return o;
  }
  const maske=ekle(ten,tenVS,derinFS,{depthWrite:true,colorWrite:false});
  const govde=ekle(ten,tenVS,tenFS,{polygonOffset:true,polygonOffsetUnits:-2,polygonOffsetFactor:-1});
  const iskelet=ekle(cizgi,hatVS,hatFS);
  ekle(taneler,taneVS,taneFS,{},T.Points);
  ekle(parilti,taneVS,taneFS,{blending:T.AdditiveBlending,defines:{PARLAMA:1}},T.Points);
  // Yalnız tozun göründüğü ilk karede de bütün yüzey malzemeleri hazır olsun.
  const hazir=r.compileAsync?.(s,kam)??Promise.resolve();
  const ekran=new T.Vector2();
  function nefes({t=0,hedef=null,x=.5,y=.44,boy=.62,don=0,yon=1,doluluk=0}={}){
    // Baş kuyruk dalgasının önündedir. Omurga salınımı ve mercekle aynı dönüşü uygula.
    if(hedef)ekran.set(hedef.width,hedef.height);
    else r.getDrawingBufferSize(ekran);
    const {cos,sin}=Math,k=kis(doluluk);
    const u=1.66*t+.36*sin(.55*t)+.17*k;
    const v=u+.138*sin(t*.39);
    const d=.69*((.068+.031*k)*sin(.64*t)+.071*cos(u-.73));
    const a=.162+.10*sin(.536*t+.53)+.052*k+.052*sin(v);
    const e=.352+.138*sin(.478*t+1.35)+.037*k;
    const qx=SOLUK[0]*cos(d)-SOLUK[1]*sin(d);
    const qy=SOLUK[0]*sin(d)+SOLUK[1]*cos(d);
    const qz=SOLUK[2]*cos(a)-qy*sin(a);
    const px=qx*cos(e)-qz*sin(e);
    const py=qy*cos(a)+SOLUK[2]*sin(a)+.009+.008*sin(v+.19);
    const pz=qx*sin(e)+qz*cos(e);
    const olcek=boy*2.37/(2.37-pz);
    return {
      x:x+(yon<0?-1:1)*olcek*(px*cos(don)+py*sin(don)),
      y:y-olcek*ekran.x/ekran.y*(py*cos(don)-px*sin(don))
    };
  }
  function ciz({ t=0,hedef=null,x=.5,y=.44,boy=.62,don=0,yon=1,alfa=1,dagil=0,doluluk=0,iz=null,imzali=true }={}){
    if(alfa<=.0005||boy<=0||dagil>=1&&!iz?.length)return;
    const e=u.ekran.value;
    if(hedef)e.set(hedef.width,hedef.height);else r.getDrawingBufferSize(e);
    u.saat.value=t;
    u.isaret.value=imzali?benek.acik.value:0
    u.merkez.value.set(e.x*x,e.y*(1-y));
    u.boy.value=e.x*boy;
    u.alfa.value=kis(alfa);u.yon.value=yon<0?-1:1;
    u.bakis.value.set(Math.cos(don),Math.sin(don));
    u.dagil.value=kis(dagil);u.dolu.value=kis(doluluk);
    u.yolVar.value=dagil>0?yol.guncelle(iz,e.x/e.y):0;
    maske.visible=govde.visible=iskelet.visible=dagil<.614;
    const eski=r.autoClear;
    r.autoClear=false;
    r.setRenderTarget(hedef);
    r.clearDepth();
    r.render(s,kam);
    r.autoClear=eski;
  }
  function kapat(){
    yol.doku.dispose();u.un.value.dispose();benek.iz.dispose();
    for(const o of s.children)o.material.dispose();
    for(const g of [ten,cizgi,taneler,parilti])g.dispose();
  }
  return {ciz,nefes,hazir,kapat,imzala:benek.boya};
}
