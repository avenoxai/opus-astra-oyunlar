// Bu dosya yalnız önizleme içindir. Oyunda uzayı ana çizim katmanı sağlar.
import * as THREE from 'three';
import { gezegenKur } from './index.js';
import kaynak from '../varlik/samanyolu.webp';

async function onizle() {
  const canvas=document.querySelector('canvas')||document.body.appendChild(document.createElement('canvas'));
  canvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;display:block;z-index:2000';
  const r=new THREE.WebGLRenderer({canvas,powerPreference:'high-performance',antialias:false});
  r.autoClear=false;
  const alan=new THREE.Vector2();
  const ham=typeof kaynak==='string'?kaynak:URL.createObjectURL(new Blob([kaynak],{type:'image/webp'}));
  const doku=await new THREE.TextureLoader().loadAsync(ham);
  if(typeof kaynak!=='string')URL.revokeObjectURL(ham);
  function boyut(){
    const f=Math.min(devicePixelRatio,1920/Math.max(innerWidth,innerHeight));
    const w=Math.round(innerWidth*f), h=Math.round(innerHeight*f);
    r.setSize(w,h,false);
    const oran=(w/h)/(doku.image.width/doku.image.height);
    alan.set(Math.min(oran,1.),Math.min(1./oran,1.));
  }
  boyut();
  addEventListener('resize',boyut);
  const zemin=new THREE.Scene(),kam=new THREE.Camera();
  const ak={value:0};
  const arka=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({
    glslVersion:THREE.GLSL3,depthTest:false,depthWrite:false,
    uniforms:{uD:{value:doku},uAlan:{value:alan},uAk:ak},
    vertexShader:'out vec2 v; void main(){v=uv;gl_Position=vec4(position,1.);}',
    fragmentShader:`precision highp float;in vec2 v;out vec4 o;
      uniform highp sampler2D uD;uniform vec2 uAlan;uniform float uAk;
      void main(){o=texture(uD,(v-.5)*uAlan*(.94+.042*uAk)+.5);}`
  }));
  arka.frustumCulled=false;
  zemin.add(arka);
  const gz=gezegenKur(r);
  const durum=window.durum={sahne:'Gaz devi',t:0,ucus:0};
  const yum=v=>{const q=Math.min(1,Math.max(0,v));return q*q*(3.-2.*q);};
  function ciz(t) {
    const a=yum(t/3.5),b=yum((t-3.5)/4.5);
    const ucus=Math.max(0,Math.min(1,(t-8.5)/4));
    const x=.30+.20*a,y=.71-.21*a;
    const yaricap=.15+.13*b;
    ak.value=ucus;
    r.setRenderTarget(null);
    r.render(zemin,kam);
    gz.ciz({t,x,y,yaricap,ucus});
    Object.assign(durum,{t,ucus,yaricap});
  }
  ciz(0);
  const gl=r.getContext();
  const sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
  if(sync){
    gl.flush();
    while(gl.clientWaitSync(sync,0,0)===gl.TIMEOUT_EXPIRED&&!gl.isContextLost()){
      await new Promise(ok=>setTimeout(ok,4));
    }
    gl.deleteSync(sync);
  }
  const bas=performance.now();
  window.hazir=true;
  function kare(now){
    ciz(Math.max(0,(now-bas)*.001)%13.);
    requestAnimationFrame(kare);
  }
  requestAnimationFrame(kare);
}
onizle().catch(e=>console.error(e));
