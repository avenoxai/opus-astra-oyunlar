// Yalnız merceğin, yörüngelerin ve ekrandaki darbelerin birlikte denemesi.
import * as T from 'three';
import yol from '../varlik/samanyolu.webp';
import {delikKur} from './index.js';
import {tamVS} from './yuzey.js';

const r=new T.WebGLRenderer({canvas:document.querySelector('canvas'),powerPreference:'high-performance',alpha:false});
r.autoClear=false;
const durum=window.durum={sahne:'Girdap'};
const delik=delikKur(r);
const gok=new T.WebGLRenderTarget(2,2,{depthBuffer:false});
const u={boyut:{value:new T.Vector2()},fon:{value:null},uT:{value:0}};
const g=new T.BufferGeometry();
g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
const k=new T.Camera(),s=new T.Scene();
const m=new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,glslVersion:T.GLSL3,
  vertexShader:tamVS,
  fragmentShader:/* glsl */`
in vec2 vUv;
uniform vec2 boyut;
uniform highp sampler2D fon;
uniform float uT;
out vec4 yaz;
vec3 rast(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yxz+33.33); return fract((q.xxy+q.yxx)*q.zyx);
}
vec3 yildiz(vec2 uv,float k,float olcek){
  vec2 p=uv/k;
  vec3 h=rast(floor(p));
  vec2 q=(fract(p)-mix(vec2(.156),vec2(.844),h.xy))*k;
  float boy=(.45+pow(h.z,9.)*.43)*olcek;
  float d=dot(q,q)/(boy*boy);
  float guc=(.024+.72*pow(h.z,4.))*(.84+.15*sin(28.*h.z+uT*1.33));
  vec3 renk=mix(vec3(1.,.78,.52),vec3(.67,.887,1.),h.x);
  return renk*guc*(exp(-.78*d)+.068*exp(-.06*d));
}
void main(){
  float oran=boyut.x/boyut.y;
  vec2 ol=vec2(min(1.,oran*9./16.),min(1.,16./9./oran));
  vec2 uv=(vUv-.5)*ol*.91+.5+.032*vec2(cos(.227*uT),sin(.22*uT));
  vec2 p=uv*vec2(1920.,1080.);
  vec3 c=texture(fon,uv).rgb*.68;
  c+=yildiz(p,11.,.86)+yildiz(p+54.72,26.,1.61)+yildiz(p-125.,75.,2.28);
  yaz=vec4(c,1.);
}`});
const o=new T.Mesh(g,m);o.frustumCulled=false;s.add(o);
function ekran(){
  const v=Math.min(devicePixelRatio||1,1920/Math.max(innerWidth,innerHeight));
  const w=Math.round(innerWidth*v),h=Math.round(innerHeight*v);
  r.setSize(w,h,false);gok.setSize(w,h);u.boyut.value.set(w,h);
}
ekran();addEventListener('resize',ekran);
const kis=x=>Math.min(1,Math.max(0,x));
const yum=(a,b,t)=>{const q=kis((t-a)/(b-a));return q*q*(3.-2.*q);};
function ciz(t){
  const n=t%12,egim=yum(3,5.2,n),yut=yum(5.45,6,n)*(1.-yum(9,9.95,n));
  const don=-.177+.337*yum(.4,6.5,n)-.283*yum(7,11,n);
  const yaricap=.12*10**(kis((n-9)/3)**1.43);
  const x=.505+.023*Math.sin(n*.68),y=.5+.015*Math.sin(n*.51);
  u.uT.value=t;r.setRenderTarget(gok);r.render(s,k);
  if(n>=7.1&&n<8.93){
    const a=3.23+1.12*(n-7.1);
    delik.carp({t,x:x+Math.cos(a)*yaricap*gok.height/gok.width,y:y-Math.sin(a)*yaricap});
  }
  delik.ciz({t,arka:gok.texture,x,y,don,egim,yaricap,yut});
  Object.assign(durum,{t,n,egim,yaricap,yut});
}
Promise.all([new T.TextureLoader().loadAsync(yol),delik.hazir]).then(([fon])=>{
  u.fon.value=fon;
  ciz(0);const bas=performance.now();window.hazir=true;
  function kare(ani){ciz((ani-bas)*.001);requestAnimationFrame(kare);}
  requestAnimationFrame(kare);
});
