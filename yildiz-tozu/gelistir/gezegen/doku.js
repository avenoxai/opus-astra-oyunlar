// Yerel, tekrarlanabilir rasgele diziler. Yüzey ve toz kararlı kalır.
import * as THREE from 'three';

export function rast(seed) {
  return () => {
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/4294967296;
  };
}

const GURULTU=/* glsl */`
precision highp float;
in vec2 v;
out vec4 o;
uniform highp sampler2D uHam;

vec4 n(vec2 x,float f){
  vec2 k=floor(x*f),t=fract(x*f);
  t=t*t*t*(10.+t*(-15.+6.*t));
  vec2 a=(mod(k,f)+.5)/256., b=(mod(k+1.,f)+.5)/256.;
  return mix(mix(texture(uHam,a),texture(uHam,vec2(b.x,a.y)),t.x),
             mix(texture(uHam,vec2(a.x,b.y)),texture(uHam,b),t.x),t.y);
}
void main(){
  vec4 a=n(v,6.);
  vec4 b=n(v+.724,12.);
  vec4 c=n(v+.383,27.);
  vec4 d=n(v+.115,53.);
  vec4 e=n(v+.137,113.);
  vec4 f=n(v+.731,249.);
  vec4 g=n(v+.421,487.);
  vec4 h=.422*a+.246*b+.15*c+.093*d+.052*e+.024*f+.013*g;
  h.b=.30*c.z+.26*d.z+.20*e.z+.14*f.z+.10*g.z;
  h.a=.21*e.w+.3*f.w+.49*g.w;
  o=clamp(.5+1.52*(h-.5),0.,1.);
}
`;

// Enlem jetleri, kesme akımları ve farklı ömürlerdeki oval fırtınalar.
// Bir kez hesaplanır, oyunda iki hız alanıyla yeniden advekte edilir.
const ATMOSFER=/* glsl */`
precision highp float;
in vec2 v;
out vec4 o;
uniform highp sampler2D uN;
const float TAU=6.2831853;
vec4 n(vec2 u){return textureLod(uN,u,0.);}
float bant(float v,float s,float t){return n(vec2(t,v*s)).r;}
float girdap(inout vec2 p,vec2 k,vec2 boy,float f){
  vec2 d=(p-k)/boy;
  float r=dot(d,d);
  if(r>10.)return 0.;
  float a=f*exp(-r*.52);
  float c=cos(a),s=sin(a);
  p=k+boy*mat2(c,s,-s,c)*d;
  return exp(-r*1.74);
}
float zon(float a,float b,float l,float x){
  return smoothstep(a-l,a+l,x)*(1.-smoothstep(b-l,b+l,x));
}
void main(){
  vec2 p=v;
  vec4 k=n(p*vec2(2.,.72)+.041);
  float kal=smoothstep(.018,.127, min(v.y,1.-v.y));
  p.y+=kal*((k.x-.5)*.019+(n(p*vec2(4.,1.61)).g-.5)*.006);
  // Büyük üst troposfer fırtınalarının her biri akımı büker.
  float goz=girdap(p,vec2(.472,.557),vec2(.032,.034),5.55);
  float dal=girdap(p,vec2(.583,.698),vec2(.016,.012),-4.16)
           +girdap(p,vec2(.318,.607),vec2(.022,.019),4.85)
           +girdap(p,vec2(.641,.503),vec2(.021,.019),-5.55)
           +girdap(p,vec2(.563,.418),vec2(.030,.024),-5.25)
           +girdap(p,vec2(.307,.488),vec2(.013,.018),-5.04)
           +girdap(p,vec2(.409,.760),vec2(.018,.016),4.46)
           +girdap(p,vec2(.722,.632),vec2(.026,.026),4.61)
           +girdap(p,vec2(.675,.344),vec2(.037,.034),-5.25)
           +girdap(p,vec2(.225,.732),vec2(.026,.031),4.11);
  // Girdap dizileri. Enlem şeritlerini önce geniş ölçekli,
  // sonra daha ince ve hızlı karşı akımlar boyunca geri izle.
  for(int i=0;i<3;i++){
    float a=float(i);
    float f=17.+7.*a;
    vec2 q=p*vec2(f,9.+a*3.)+vec2(.1,.33)*a;
    vec4 h=n((floor(q)+.5)/vec2(f,9.+a*3.));
    vec2 merkez=(floor(q)+.31+.38*h.gb-vec2(.1,.33)*a)/vec2(f,9.+a*3.);
    vec2 d=(p-merkez)*vec2(f,9.+a*3.);
    float e=1.-smoothstep(.07,.31,length(d));
    float r=e*(h.r-.5)*9.1;
    p=merkez+mat2(cos(r),sin(r),-sin(r),cos(r))*(p-merkez);
  }
  vec2 w=p;
  float cizgi=0.;
  for(int i=0;i<6;i++){
    float a=float(i);
    vec4 f=n(w*vec2(2.,1.45)+vec2(.38,.51));
    vec4 g=n(w*vec2(4.,3.3)+vec2(.08,.12));
    float jet=bant(w.y,3.3,.552)-.49;
    vec2 akim=(f.gr-.5)*vec2(.008,.0044)+(g.rg-.5)*vec2(.0038,.0028);
    w+=kal*(akim+vec2(.007*jet,0.));
    cizgi+=abs(g.b-.5)/6.;
  }
  w.x+=(bant(w.y,4.4,.364)-.5)*.018;
  vec4 f=n(w*vec2(2.,1.6)+.412);
  vec4 b=n(w*vec2(6.,4.3)+.361);
  w.y+=kal*(.0025*(f.b-.5)+.0011*(b.b-.5)+.00041*(b.a-.5));
  float l=w.y;
  float si=bant(l,2.8,.179);
  float mi=bant(l,8.,.421);
  float fi=bant(l,29.,.452);
  float ince=bant(l,84.,.712);
  float zonal=.36*si+.26*mi+.2*fi+.18*ince;
  // Bantların hepsi aynı hızda dönmez. Dikey renk değişimi
  // kırık şeritleri, tam girdabın gözünde ise daha duru bir alanı ayırır.
  float acik=zon(.577,.630,.009,l)*.34+zon(.459,.495,.006,l)*.25
            +zon(.708,.751,.010,l)*.21+zon(.382,.405,.006,l)*.22;
  float koyu=zon(.516,.549,.005,l)*.18+zon(.644,.668,.006,l)*.15
           + zon(.427,.441,.003,l)*.13+zon(.317,.366,.011,l)*.14;
  float y=.35+acik-koyu+1.14*(zonal-.5)+.27*(f.g-.5)+.18*(b.r-.5);
  y+=.15*(b.b-.5)+.16*(f.b-.5)+.11*(b.a-.5)+.17*(cizgi-.132);
  float altin=.08+.24*zon(.552,.602,.015,l)+.5*zon(.478,.485,.004,l)
           +.61*zon(.655,.669,.002,l)+.53*zon(.716,.723,.003,l)
           +.6*zon(.391,.406,.005,l)+.29*zon(.329,.351,.006,l);
  altin+=.45*(si-.5)+.14*(fi-.5)+.13*(b.r-.5)+.06*(ince-.5);
  float mod1=exp(-pow(abs(goz-.51)*9.,2.));
  y+=.31*mod1+.20*dal-.095*goz;
  altin+=.72*goz+.11*mod1;
  float t=.49+.41*(fi-.5)+.26*(ince-.5)+.42*(b.a-.5)
          +.36*(b.b-.5)+.14*(f.b-.5);
  float erime=smoothstep(.32,.47,abs(v.y-.5));
  o=clamp(vec4(mix(y,.28+.27*(f.b-.5),erime),altin*(1.-.8*erime),t,mi),0.,1.);
}
`;

// Kaya yüzeyinin çatlak ve çarpma izleri. İlk kanal kabartı, son ikisi
// oluklardaki gölgelenme ve buz kristallerinin ışık tutma miktarı.
const TAS=/* glsl */`
precision highp float;
in vec2 v;
out vec4 o;
uniform highp sampler2D uHam,uN;
vec3 oyuk(vec2 x,float f){
  vec2 p=x*f, k=floor(p),q=fract(p);
  float s=1.,ilk=1.,ikinci=1.;
  for(int y=-1;y<=1;y++)
  for(int x=-1;x<=1;x++){
    vec2 d=vec2(x,y);
    vec4 a=texture(uHam,(mod(k+d,f)+.5)/256.);
    float l=length(d+a.xy-q);
    ikinci=min(ikinci,max(ilk,l));
    ilk=min(l,ilk);
    s=min(s,l/(.052+.39*a.z*a.z));
  }
  float h=smoothstep(.03,.94,s)-1.;
  float dis=exp(-pow(abs(s-.82)*7.,2.));
  float yar=1.-smoothstep(.001,.045,ikinci-ilk);
  return vec3(h+.38*dis,dis,yar);
}
void main(){
  vec4 a=texture(uN,v),b=texture(uN,2.*v+.773),c=texture(uN,v*4.+.61);
  vec2 q=v+(a.ba-.5)*.0031;
  vec3 d=oyuk(q,6.),e=oyuk(q,17.),f=oyuk(q,45.);
  vec3 iz=d+.62*e+.29*f;
  float yar=.16*a.r+.23*a.b+.21*b.b+.19*b.a+.21*c.b;
  float ic=1.-smoothstep(.31,.63,.46*b.g+.54*a.r);
  float h=.34*(yar-.5)+.33*(a.r-.5)+.22*(b.g-.5)+.11*(c.r-.5);
  h+=.149*iz.x-.041*iz.z;
  float cizgi=1.-smoothstep(.007,.042,abs(.8*a.g+.2*b.r-.43));
  o=clamp(vec4(.5+h,.48+.85*h+.49*(yar-.5)+.22*iz.y,
      1.-.52*ic-.26*iz.z+.42*min(iz.x,0.),cizgi*(.18+.83*c.b)+.62*iz.y),0.,1.);
}
`;

function pass(r,w,h,source,uniforms) {
  const rt=new THREE.WebGLRenderTarget(w,h,{
    minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,
    depthBuffer:false,generateMipmaps:true,wrapS:THREE.RepeatWrapping,wrapT:source===ATMOSFER?THREE.ClampToEdgeWrapping:THREE.RepeatWrapping
  });
  const g=new THREE.PlaneGeometry(2,2);
  const m=new THREE.ShaderMaterial({
    glslVersion:THREE.GLSL3,uniforms,depthTest:false,depthWrite:false,
    vertexShader:'out vec2 v;void main(){v=uv;gl_Position=vec4(position,1.);}',
    fragmentShader:source
  });
  const s=new THREE.Scene();
  const q=new THREE.Mesh(g,m);
  q.frustumCulled=false;
  s.add(q);
  r.setRenderTarget(rt);
  r.render(s,new THREE.Camera());
  m.dispose();
  g.dispose();
  return rt;
}

export function dokuKur(r){
  const onceki=r.getRenderTarget();
  const R=rast(51072), ham=new Uint8Array(256*256*4);
  for(let i=0;i<ham.length;i++)ham[i]=R()*256;
  const t=new THREE.DataTexture(ham,256,256,THREE.RGBAFormat);
  t.needsUpdate=true;
  const bulut=pass(r,768,768,GURULTU,{uHam:{value:t}});
  const tas=pass(r,768,768,TAS,{uN:{value:bulut.texture},uHam:{value:t}});
  const boy=r.capabilities.maxTextureSize>=3072?3072:2048;
  const dev=pass(r,boy,boy/2,ATMOSFER,{uN:{value:bulut.texture}});

  const a=Math.min(4,r.capabilities.getMaxAnisotropy());
  dev.texture.anisotropy=a;
  r.setRenderTarget(onceki);
  t.dispose();
  return {
    bulut:bulut.texture,dev:dev.texture,tas:tas.texture,
    kapat(){bulut.dispose();dev.dispose();tas.dispose();}
  };
}
