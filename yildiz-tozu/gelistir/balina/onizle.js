// Gece ve çizgi burada yalnız hareketi farklı uzaklıklardan incelemek için.
import * as T from 'three';
import {balinaKur} from './index.js';
const canvas=document.querySelector('canvas');
const r=new T.WebGLRenderer({canvas,powerPreference:'high-performance',alpha:false});
r.autoClear=false;
const s=new T.Scene(),k=new T.Camera();
const u={t:{value:0},boy:{value:new T.Vector2()}};
const m=new T.ShaderMaterial({
  uniforms:u,depthTest:false,depthWrite:false,
  vertexShader:'varying vec2 gun; void main(){gun=uv; gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`
    uniform float t; uniform vec2 boy; varying vec2 gun;
    float rs(vec2 p){vec3 q=fract(p.xyx*vec3(.142,.125,.863));q+=dot(q,q.yxz+13.);return fract((q.x+q.y)*q.z);}
    void main(){
      vec2 q=gun;
      vec3 c=mix(vec3(.04,.173,.205),vec3(.006,.028,.083),q.y*.86);
      vec2 d=q-vec2(.48,.536);
      c+=vec3(.009,.092,.086)*exp(-5.*dot(d,d));
      vec2 y=q*boy/16.;
      float a=rs(floor(y));
      if(a>.965)c+=vec3(.592,.879,.896)*smoothstep(.89,1.,a)*(.5+.32*sin(162.*a+t))*exp(-dot(fract(y)-.5,fract(y)-.5)*164.);
      gl_FragColor=vec4(c+.016*(rs(gl_FragCoord.xy)-.5),1.);
    }`
});
const o=new T.Mesh(new T.PlaneGeometry(2,2),m);
o.frustumCulled=false;s.add(o);
const balina=balinaKur(r);
function yeniden(){
  const v=Math.min(devicePixelRatio||1,1920/Math.max(innerWidth,innerHeight));
  const w=Math.round(v*innerWidth),h=Math.round(v*innerHeight);
  r.setSize(w,h,false);
  u.boy.value.set(w,h);
}
yeniden();
addEventListener('resize',yeniden);
const iz=Array.from({length:200},(_,i)=>{
  const a=i/199;
  return [.165+.69*a,.810-.112*a-.073*Math.sin(a*5.92)];
});
const kis=x=>Math.min(1,Math.max(0,x));
const yum=(a,b,t)=>{const u=kis((t-a)/(b-a)); return u*u*(3.-2.*u);};
const durum=window.durum={sahne:'Balina'};
function ciz(t){
  t=t%11.;
  const dagil=1.-yum(.32,2.48,t)+yum(8.29,10.73,t);
  const doluluk=yum(2.2,7.,t);
  const boy=.62+.143*yum(2.,6.15,t)-.115*yum(6.45,9.88,t);
  const x=.434+.138*yum(.71,9.8,t), y=.504-.092*Math.sin((t-1.3)*.43);
  const don=-.194+.232*yum(1.7,6.,t)+.139*Math.sin(t*.72+1.);
  u.t.value=t;
  r.setRenderTarget(null);r.clear();r.render(s,k);
  balina.ciz({t,iz,dagil,doluluk,x,y,boy,don});
  Object.assign(durum,{t,dagil,boy});
}
balina.hazir.then(()=>{
  ciz(0);
  const bas=performance.now();
  window.hazir=true;
  function kare(now){ciz((now-bas)*.001);requestAnimationFrame(kare);}
  requestAnimationFrame(kare);
});
