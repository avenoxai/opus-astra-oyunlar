// Kıyıda kısa uçuş denemesi. Oyunda el ve çizgi kendi katmanlarından gelir.
import * as THREE from 'three';
import { kiyiKur } from '../kiyi/index.js';
import { martiKur } from './index.js';

const kis=v=>Math.max(0,Math.min(1,v));
function yum(x){const n=kis(x);return n*n*(3-2*n);}
function elYolu(s){
  return [.065+.696*s,.692-.084*Math.sin(s*3.52)-.038*Math.cos(13.1*s)];
}

function elDenemesi(r){
  const kutu=new THREE.Scene(),kam=new THREE.Camera();
  const p=new Float32Array(260*3);
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(p,3));
  const u={alfa:{value:0}};
  const m=new THREE.ShaderMaterial({
    glslVersion:THREE.GLSL3,uniforms:u,depthWrite:false,depthTest:false,transparent:true,
    vertexShader:`out float nokta;
      void main(){gl_Position=vec4(position.xy*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
        gl_PointSize=position.z;nokta=position.z;}`,
    fragmentShader:`precision highp float;in float nokta;out vec4 o;uniform float alfa;
      void main(){float d=length(gl_PointCoord-.5);
        o=vec4(1.,.92,.72,(1.-smoothstep(.19,.5,d))*alfa);}`
  });
  const o=new THREE.Points(g,m);
  o.frustumCulled=false;
  kutu.add(o);
  const iz=[];
  function oku(t){
    if(t<4.3||t>9.8)return {el:null,iz:null};
    const s=kis((t-4.3)/4.15);
    const [x,y]=elYolu(s);
    iz.length=0;
    for(let j=0;j<Math.floor(s*254);j++){
      const q=elYolu(j/254);
      iz.push(q);p.set([...q,5.7],3*j);
    }
    p.set([x,y,18],3*iz.length);
    g.setDrawRange(0,iz.length+1);
    g.attributes.position.needsUpdate=true;
    u.alfa.value=1.-yum((t-8.48)/1.32);
    return {el:{x,y,basili:s<1},iz};
  }
  return {oku,ciz(){r.render(kutu,kam);}};
}

async function onizle(){
  const canvas=document.querySelector('canvas')||document.body.appendChild(document.createElement('canvas'));
  canvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;display:block;z-index:2000';
  const r=new THREE.WebGLRenderer({canvas,powerPreference:'high-performance',antialias:false});
  r.autoClear=false;
  let w,h,kiyi;
  function boyut(){
    const f=Math.min(devicePixelRatio,1920/Math.max(innerWidth,innerHeight));
    w=Math.round(innerWidth*f);h=Math.round(innerHeight*f);
    r.setSize(w,h,false);kiyi?.boyut(w,h);
  }
  boyut();
  kiyi=await kiyiKur(r,{w,h});
  const marti=martiKur(r),yol=elDenemesi(r);
  addEventListener('resize',boyut);
  const durum=window.durum={sahne:'Martılar',t:0,gecis:0};
  function ciz(t){
    const gecis=yum((t-9.9)/3.65);
    const doluluk=kis((t-4.3)/4.15);
    const giris=yol.oku(t);
    kiyi.ciz({t,gecis,doluluk});
    marti.ciz({t,gecis,doluluk,...giris});
    if(giris.el)yol.ciz();
    Object.assign(durum,{t,gecis,doluluk,iz:giris.iz?.length||0});
  }
  ciz(0);
  const gl=r.getContext();
  const tamam=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
  if(tamam){
    gl.flush();
    while(gl.clientWaitSync(tamam,0,0)===gl.TIMEOUT_EXPIRED&&!gl.isContextLost()){
      await new Promise(ok=>setTimeout(ok,5));
    }
    gl.deleteSync(tamam);
  }
  const bas=performance.now();
  window.hazir=true;
  function kare(now){
    ciz(Math.max(0,(now-bas)*.001)%15.);
    requestAnimationFrame(kare);
  }
  requestAnimationFrame(kare);
}
onizle().catch(e=>console.error(e));
