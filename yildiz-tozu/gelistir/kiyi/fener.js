// Köprüde sabit armatürler, vapurda sancak halatına asılan ampuller.
// HDR sahne ve su aynası aynı noktalara, aynı ışık dalgasına bakar.
import * as THREE from 'three';
import { KOPRU } from './kent.js';
import { gokGLSL } from './gok.js';
import { AYNA_VS } from './kentag.js';
import { DENIZ_Y } from './olcu.js';

const k=KOPRU.find(o=>o.ad==='ana');
const dx=k.x1-k.x0,dz=k.z1-k.z0;
const ondalik=x=>Number(x).toFixed(6);

// s tabliyenin sol ucundan uzaklığın bütün açıklığa oranıdır.
// Kuleleri aydınlatan dalga ayağa önce, tepe lambalarına sonra ulaşır.
export const KOPRU_GLSL=/* glsl */`
float kapi(){ return smoothstep(.867,.987,uGecis); }
float kopruS(vec3 p){
  vec2 v=vec2(${ondalik(dx)},${ondalik(dz)});
  return dot(p.xz-vec2(${ondalik(k.x0)},${ondalik(k.z0)}),v)/dot(v,v);
}
vec3 isikDalgasi(vec3 p){
  float s=clamp(kopruS(p),-.027,1.027);
  float yuk=clamp((p.y-${ondalik(DENIZ_Y+k.y)})/${ondalik(k.kule-k.y)},-.43,1.);
  float d=1.124*uDoluluk-.062-s-.018*yuk;
  float ac=smoothstep(-.006,.007,d);
  float par=smoothstep(-.011,.002,d)*(1.-smoothstep(.005,.061,d));
  float bol=exp(-109.*d*d)*smoothstep(0.,.095,uDoluluk)*(1.-smoothstep(.904,1.,uDoluluk));
  return vec3(ac,par,bol);
}`;

export const VAPUR_GLSL=/* glsl */`
float vapurEtki(){
  return (1.-smoothstep(.04,.34,uGecis))*smoothstep(0.,.056,uDoluluk);
}
vec2 guverte(float x){
  float pay=clamp((x+26.)/56.,0.,1.);
  float d=1.103*uDoluluk-.045-pay;
  float ac=smoothstep(-.034,.024,d);
  float par=smoothstep(-.037,.009,d)*(1.-smoothstep(.01,.130,d));
  return vec2(ac,par)*vapurEtki();
}`;

const ekle={
  glslVersion:THREE.GLSL3,
  transparent:true,depthWrite:false,blending:THREE.CustomBlending,
  blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,
  blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor
};

// Bir lambanın camı, köz noktası, ince halesi ve mercek çizgisi.
// Her geçişte piksel başına enerji uzaklığa ve ayna ölçeğine uyar.
const noktaVS=/* glsl */`
in vec3 bilgi;
uniform vec3 uGoz;
uniform float uPikselB,uTa,uKat,uOlc;
${AYNA_VS}
${gokGLSL}
${KOPRU_GLSL}
${VAPUR_GLSL}
out vec3 tum, yay;
out float cap, par;
void main(){
  vec3 w=(modelMatrix*vec4(position,1.)).xyz;
  vec3 g=uGoz-w;
  float L=length(g);
  vec3 y=g/L;
  float i=bilgi.x, a=bilgi.y, tohum=bilgi.z;
  float px=L*uPikselB;
  float kir=1.+.135*sin(uTa*(4.+4.*fract(tohum*7.))+tohum*90.)*sin(uTa*(2.+3.*fract(tohum*3.))+tohum*50.);
  float yaricap, guc, kat;
  vec3 ton;
  float an=pow(max(.0,sin(tohum*31.+uTa*(2.82+tohum*1.41))),12.);
  #ifdef VAPUR
    vec2 ac=guverte(position.x);
    if(ac.x+ac.y<.0001||L>520.){
      gl_Position=vec4(3.,3.,3.,1.); gl_PointSize=1.;return;
    }
    yaricap=max(.137,px*.78);
    ton=mix(vec3(1.,.485,.106),vec3(1.,.781,.407),tohum);
    guc=(.95*ac.x+1.04*ac.y)*.060*(.78+.45*a);
    kat=.009+.006*ac.y;
    par=.132*ac.y+.024*an;
    cap=7.5;
  #else
    bool kablo=i<.58,kule=i>.74&&i<.96;
    float uzak=kapi();
    vec3 etki=isikDalgasi(w);
    float ac=etki.x, bas=etki.y;
    float orta=exp(-44.*pow(abs(kopruS(w)-.5),2.));
    float yon=1.+.36*orta;
    float giden=bas*yon;
    vec3 sari=vec3(1.,.66,.33);
    vec3 eski=a<.5?mix(vec3(1.,.47,.13),sari,2.*a):mix(sari,vec3(1.,.83,.60),2.*a-1.);
    vec3 soguk=kablo||kule?vec3(1.,.095,.049):vec3(1.,.401,.162);
    vec3 altin=mix(vec3(1.,.553,.168),vec3(1.,.77,.41),tohum);
    ton=mix(eski,mix(soguk,altin,ac),uzak);
    ton=mix(ton,vec3(1.,.838,.578),uzak*bas*.61);
    float carpan=kablo?1.29+ac*4.54+giden*9.4:kule?.89+ac*2.83+bas*4.2:.29+ac*.68+bas*.63;
    guc=4.6*i*mix(1.,carpan,uzak);
    float cam=kule?1.41:1.;
    yaricap=max(.30,px*1.05*max(uOlc,.62))*mix(1.,cam+.18*bas,uzak);
    kat=uzak*(kablo?.016:kule?.013:.006);
    par=uzak*(giden*.39+ac*an*.047)*(kablo?1.:kule?.56:.23);
    cap=mix(1.85,kule?17.:kablo?10.6:6.5,uzak);
  #endif
  float gor=1.-sisPayi(uGoz,w);
  float enerji=guc*kir*uKat*gor/(yaricap*yaricap);
  tum=ton*enerji;
  yay=ton*kat*min(enerji,11.);
  par*=min(1.,enerji);
  w+=y*(.94+L*.00164);
  gl_Position=perde(w);
  gl_PointSize=2.*cap*yaricap/px;
}`;

const noktaFS=/* glsl */`
precision highp float;
in vec3 tum,yay;
in float cap,par;
out vec4 o;
void main(){
  vec2 q=(gl_PointCoord*2.-1.)*cap;
  float d=dot(q,q);
  vec3 c=tum*max(exp(-d*1.25)-.0138,0.);
  if(cap>2.){
    vec2 z=abs(q);
    float mercek=exp(-z.x*.351-z.y*3.81)+exp(-z.y*.49-z.x*4.15);
    float son=1.-smoothstep(.54,1.,d/(cap*cap));
    c+=son*(yay*(exp(-d*.047)+.48*exp(-d*.23))+vec3(1.,.714,.338)*par*mercek);
  }
  o=vec4(c,1.);
}`;

// Mercek parlamasından ayrı olarak, kablolardan yükselen ışığın
// deniz sisi içinde saçılan kısmı. Alt uçları doğrudan lambalara bağlı.
const sisVS=/* glsl */`
in vec3 merkez;
in float tohum;
uniform float uTa;
uniform vec3 uGoz;
${AYNA_VS}
${gokGLSL}
${KOPRU_GLSL}
out vec2 yz;
out vec3 isik;
void main(){
  vec3 f=isikDalgasi(merkez);
  float y=position.y;
  float orta=exp(-43.*pow(abs(kopruS(merkez)-.5),2.));
  float sicak=(.28*f.x+.59*f.y+(.36+.59*orta)*f.z)*kapi();
  if(sicak<.001){gl_Position=vec4(3.,3.,3.,1.);return;}
  float h=sin(tohum*41.+uTa*1.83)*.5+.5;
  float kenar=1.-smoothstep(47.,109.,merkez.y);
  float boy=(.85+.23*h)*mix(.57,1.,kenar)*(25.+35.*f.z+30.*f.y+14.*orta);
  vec3 w=merkez;
  w.y+=y*boy;
  w.x-=position.x*(12.+12.*y+6.*f.z)+y*(2.5+1.1*h);
  yz=position.xy;
  float guc=sicak*(.68+.47*tohum)*(.74+.26*h);
  isik=vec3(1.,.484,.132)*guc*(1.-sisPayi(uGoz,w))*(.068+.041*uAyna);
  gl_Position=perde(w);
}`;

const sisFS=/* glsl */`
precision highp float;
in vec2 yz;
in vec3 isik;
out vec4 o;
void main(){
  float y=yz.y;
  float genis=exp(-yz.x*yz.x*4.3);
  float ince=exp(-abs(yz.x)*10.);
  float s=(genis+1.72*ince)*pow(max(0.,1.-y),2.8);
  o=vec4(isik*s,1.);
}`;

export function fenerKur(liste,ortak,vapur=false){
  const merkez=[],bilgi=[],kaynak=[],tohum=[];
  for(const [p,g,a,r] of liste){
    merkez.push(...p);bilgi.push(g,a,r);
    if(!vapur&&g<.58&&(p[2]-k.z0)*dx-(p[0]-k.x0)*dz>0){
      kaynak.push(...p);tohum.push(r);
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(merkez,3));
  geo.setAttribute('bilgi',new THREE.Float32BufferAttribute(bilgi,3));
  const m=new THREE.ShaderMaterial({...ekle,uniforms:ortak,defines:vapur?{VAPUR:1}:{},
    vertexShader:noktaVS,fragmentShader:noktaFS});
  const o=new THREE.Points(geo,m);
  o.frustumCulled=false;
  o.renderOrder=3;
  if(kaynak.length){
    const g=new THREE.InstancedBufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(
      [-1,0,0,1,0,0,1,1,0,-1,0,0,1,1,0,-1,1,0],3));
    g.setAttribute('merkez',new THREE.InstancedBufferAttribute(new Float32Array(kaynak),3));
    g.setAttribute('tohum',new THREE.InstancedBufferAttribute(new Float32Array(tohum),1));
    g.instanceCount=tohum.length;
    const mal=new THREE.ShaderMaterial({...ekle,side:THREE.DoubleSide,forceSinglePass:true,
      uniforms:ortak,vertexShader:sisVS,fragmentShader:sisFS});
    const sis=new THREE.Mesh(g,mal);
    sis.frustumCulled=false;
    sis.renderOrder=2;
    o.add(sis);
  }
  return o;
}
