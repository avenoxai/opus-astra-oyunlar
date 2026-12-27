// Döşenebilir bulut gürültüsü, MIT, referans/tebesir/src/sahne/gok.js
import * as THREE from 'three';
import { Gecis } from '../../referans/tebesir/src/cekirdek/motor.js';

const GURULTU = /* glsl */`precision highp float; precision highp int; in vec2 vUv; out vec4 o;
uvec3 pcg(uvec3 v){ v = v*1664525u + 1013904223u; v.x += v.y*v.z; v.y += v.z*v.x; v.z += v.x*v.y; v ^= v >> 16u; v.x += v.y*v.z; v.y += v.z*v.x; v.z += v.x*v.y; return v; }
vec2 h2(ivec2 p, ivec2 T, int t){ p = ((p % T) + T) % T; return vec2(pcg(uvec3(p, t)).xy)*(1.0/4294967295.0); }
float pg(vec2 p, ivec2 T, int t){ vec2 i = floor(p), f = p - i, u = f*f*f*(f*(f*6.0-15.0)+10.0); ivec2 k = ivec2(i);
  #define G(a,b) dot(normalize(h2(k+ivec2(a,b),T,t)*2.0-1.0001), f - vec2(a,b))
  return 1.4*mix(mix(G(0,0),G(1,0),u.x), mix(G(0,1),G(1,1),u.x), u.y); }
float wo(vec2 p, ivec2 T, int t){ ivec2 k = ivec2(floor(p)); vec2 f = fract(p); float d = 9.0; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g = vec2(x,y), q = g + h2(k+ivec2(x,y),T,t) - f; d = min(d, dot(q,q)); } return sqrt(d); }
float fb(vec2 p, ivec2 T, int n, int t){ float a = 0.5, s = 0.0, w = 0.0; for(int i=0;i<n;i++){ s += a*pg(p,T,t+i); w += a; p *= 2.0; T *= 2; a *= 0.52; } return s/w; }
void main(){ vec2 u = vUv; vec2 e = vec2(fb(u*3.0, ivec2(3), 4, 50), fb(u*3.0, ivec2(3), 4, 60));
  float a = 0.5, s = 0.0, w = 0.0; vec2 p = u*5.0 + e*0.55; ivec2 T = ivec2(5); for(int i=0;i<6;i++){ s += a*(1.0 - 1.15*wo(p, T, 10+i)); w += a; p *= 2.0; T *= 2; a *= 0.5; } float kab = clamp(s/w*0.95 + 0.30*fb(u*5.0, ivec2(5), 5, 90) + 0.20, 0.0, 1.0);
  vec2 q = u + e*vec2(0.10, 0.045); float lif = 0.0, z = 0.0, b = 0.5; vec2 f = vec2(2.0, 11.0); for(int i=0;i<6;i++){ lif += b*(1.0 - abs(pg(q*f, ivec2(f), 30+i))*1.9); z += b; f *= 2.0; b *= 0.56; } lif = clamp(lif/z*0.75 + 0.35*fb(u*4.0, ivec2(4), 4, 70), 0.0, 1.0);
  o = vec4(kab, lif, 0.5 + 0.62*fb(u*4.0, ivec2(4), 7, 5), 0.5 + 0.62*fb(u*24.0, ivec2(24), 5, 20)); }`;

// Bütün yüzeylerin ve suyun yansıttığı aynı gökyüzü.
// Doluluk ilerledikçe ufukta kızıl kalır, zenit ve gölgeler soğur.
export const gokGLSL = /* glsl */`
uniform float uGece, uGecis, uDoluluk, uAy;
uniform vec3 uGunes,uSolYon,uSagYon;
uniform vec4 uSolAy,uSagAy;
vec3 gunesIsigi() {
  vec3 gun=mix(vec3(.088,.046,.033), vec3(.036,.032,.055), uGecis);
  return mix(gun,vec3(.022,.061,.125)*(.78+.29*uSolAy.w),uAy);
}
float turuncu(vec3 d) {
  return pow(clamp(dot(normalize(d.xz+vec2(0.,.0001)),normalize(uGunes.xz)),0.,1.),6.);
}
vec3 hale(vec3 d,vec3 yon,float guc) {
  float ac=max(0.,1.-dot(d,yon));
  vec3 dis=vec3(.0021,.016,.034)*exp(-38.*ac);
  vec3 ic=vec3(.007,.036,.062)*exp(-176.*ac);
  vec3 tel=vec3(.063,.05,.028)*exp(-843.*ac);
  return (dis+ic+tel)*guc;
}
vec3 gokRengi(vec3 d) {
  float h = max(0.,d.y);
  float f = mix(.40,1.,turuncu(d));
  float r = h*(1.-.24*uGecis);
  vec3 gece = vec3(.0023,.0043,.012)+vec3(.005,.018,.056)*exp(-6.8*r);
  vec3 sirt = mix(vec3(.017,.034,.082),vec3(.037,.021,.079),uGecis);
  gece += sirt*exp(-14.*abs(r-.068));
  vec3 kizil = mix(vec3(.66,.203,.048),vec3(.62,.066,.05),uGecis);
  gece += kizil*f*exp(-28.*r);
  gece += vec3(.081,.014,.009)*exp(-18.*abs(r-.06))*f;
  if(uAy>0.){
    float f2=max(0.,dot(d,uSagYon));
    float yan=.55+.38*f+.21*uSagAy.w*f2*f2*f2;
    vec3 ay=vec3(.00121,.00156,.00613)+vec3(.0016,.0038,.0126)*exp(-4.7*r);
    ay+=vec3(.0009,.022,.063)*exp(-8.6*r)*yan;
    ay+=vec3(.0042,.117,.143)*exp(-23.*r)*yan;
    ay+=vec3(.0034,.0026,.012)*exp(-15.*abs(r-.134));
    ay+=hale(d,uSolYon,.39+.73*uSolAy.w)+hale(d,uSagYon,.68*uSagAy.w);
    gece=mix(gece,ay,uAy);
  }
  return gece;
}
vec3 gokOrtami(vec3 n) {
  vec3 gun=vec3(.006,.009,.021)+vec3(.014,.019,.049)*(.5+.5*n.y)
       + vec3(.021,.012,.009)*max(0.,dot(n,uGunes));
  vec3 ay=vec3(.0018,.005,.011)+vec3(.005,.011,.034)*(.5+.5*n.y)
       + vec3(.0025,.008,.014)*max(0.,dot(n,uGunes))
       + vec3(.003,.009,.019)*max(0.,dot(n,uSagYon))*uSagAy.w;
  return mix(gun,ay,uAy);
}
float sisPayi(vec3 kam,vec3 p){
  float d = length(kam-p);
  float n = max(kam.y+p.y+48.,0.);
  return 1.-exp(-d*(.00009+.000054*exp(-n*.0036))-.000000014*d*d);
}
vec3 sis(vec3 c,vec3 kam,vec3 p) {
  vec3 d=normalize(p-kam);
  vec3 ufuk=vec3(.016,.026,.059)+vec3(.036,.013,.009)*turuncu(d);
  ufuk=mix(ufuk,vec3(.0039,.012,.026)+vec3(.0031,.009,.012)*turuncu(d),uAy);
  return mix(c,ufuk,sisPayi(kam,p));
}
`;

const GOK = /* glsl */`
precision highp float;
in vec3 d;
out vec4 o;
uniform float uTa;
uniform highp sampler2D uBulut;
${gokGLSL}

vec2 kat(vec3 d, float h) {
  // Yeryüzünün eğriliği ile ufuktaki bulut tabakaları sıklaşır.
  const float r=520.;
  float b=r*d.y;
  return d.xz*(sqrt(b*b+2.*r*h+h*h)-b);
}
float yogunluk(vec2 p) {
  vec4 a=texture(uBulut,p/21.+.13);
  vec4 b=texture(uBulut,p.yx/6.1+.4);
  return a.r*.63+b.r*.24+(a.a-.5)*.22;
}
void main() {
  vec3 y=normalize(d);
  float h=y.y;
  vec3 c=gokRengi(y);
  float gun=turuncu(y);
  if(h>0.){
    vec2 p=kat(y,7.6)+cameraPosition.xz*.001+vec2(.023,.007)*uTa;
    vec2 l=vec2(.897*p.x+.44*p.y,-.44*p.x+.897*p.y);
    vec4 lif=texture(uBulut,l/vec2(95.,54.)+.82);
    float etek=texture(uBulut,p/173.+vec2(.62,.17)).b;
    float ince=texture(uBulut,p/25.+.24).a;
    float cirrus=smoothstep(.32,.9,lif.g*.81+(ince-.5)*.21+(etek-.5)*.99);
    vec3 isik=vec3(.013,.019,.039)+vec3(.165,.04,.013)*exp(-12.*h)*(.1+gun);
    float hilal=0.;
    if(uAy>0.){
      hilal=pow(max(dot(y,uSolYon),0.),23.)+.67*uSagAy.w*pow(max(dot(y,uSagYon),0.),34.);
      isik=mix(isik,vec3(.0027,.006,.015)+vec3(.023,.042,.074)*hilal,uAy);
    }
    c+=cirrus*isik*mix(.48,.88,uGecis)*smoothstep(.012,.095,h);
    // Üstte oyuncu için temiz koyu lacivert tutulur.
    if(h<.34){
      vec2 k=kat(y,2.14)+cameraPosition.xz*.001+vec2(.016,.0035)*uTa;
      float yer=texture(uBulut,k/123.+vec2(.43,.55)).b;
      float z=yogunluk(k)+(yer-.5)*.89-smoothstep(.04,.28,h)*.12;
      float k1=smoothstep(.47,.73,z);
      float k2=smoothstep(.31,.68,yogunluk(k-normalize(uGunes.xz)*.68));
      float is1=exp(-9.*h)*(.33+.67*gun);
      vec3 kenar=mix(vec3(.32,.11,.044),vec3(.27,.048,.033),uGecis);
      vec3 golge=vec3(.010,.016,.038)+vec3(.036,.011,.012)*is1;
      vec3 bulut=golge+kenar*is1*(1.-.62*k1)*(1.-.82*k2);
      if(uAy>0.){
        vec3 ken=vec3(.012,.034,.058)*(1.-.61*k1)*(1.-.81*k2);
        vec3 ic=vec3(.0012,.0029,.0086)+vec3(.0018,.006,.008)*is1;
        bulut=mix(bulut,ic+ken*(.12+.56*is1+hilal*1.93),uAy);
      }
      float maske=smoothstep(.008,.054,h)*(1.-smoothstep(.17,.34,h));
      c=mix(c,bulut,k1*maske*.70);
    }
    // Sönük gök tozu. Oyun yıldızları ayrı katmanda işlenir.
    vec2 q=vec2(atan(y.x,y.z),h);
    float b=texture(uBulut,q*vec2(.81,1.26)+.15).b;
    float m=texture(uBulut,q*.47-.21).a;
    float s=abs(dot(y,normalize(vec3(.51,-.75,.43)))+.15+(b-.5)*.09);
    float iz=exp(-s*8.)*max(0.,.38+1.7*(b-.5)+.96*(m-.5))*smoothstep(.15,.43,h);
    c+=vec3(.0045,.006,.016)*iz;
    if(uAy>0.){
      // Yıldızların daha sıklaştığı doğrultudaki ince gök tozu.
      vec4 gaz=texture(uBulut,q*vec2(.52,.85)+vec2(.19,.73));
      vec4 toz=texture(uBulut,q.yx*vec2(2.81,1.81)-.25);
      vec2 k=vec2(.52*gaz.a+.36*gaz.r+.12*toz.a,.65*gaz.b+.35*toz.a)-.5;
      float yay=dot(y,vec3(.57717,-.73481,.35627))+.038*(m-.5)+.068*k.y;
      float en=exp(-8.6*abs(yay))*(.62+.77*k.x);
      float dar=exp(-29.*abs(yay))*(.78+1.9*k.x);
      float sis=smoothstep(.23,.78,b)*smoothstep(.12,.35,h);
      float iplik=1.-smoothstep(-.082,.059,k.y+1.8*abs(yay+.012+.051*k.x));
      vec3 serit=vec3(.0045,.0087,.024)*en+vec3(.0085,.013,.02)*dar;
      c+=serit*(1.-.78*iplik)*sis*uAy;
    }
  }
  // Oyun alanında ayın çevresini karart, ince sıcak ufku koru.
  float gece=smoothstep(.005,.079,h);
  c*=mix(1.,1.-.20*gece-.051,uGecis);
  o=vec4(c,1.);
}`;

export function gokKur(b) {
  const rt=new THREE.WebGLRenderTarget(512,512,{
    depthBuffer:false,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,
    magFilter:THREE.LinearFilter,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping
  });
  const pass=new Gecis(GURULTU);
  pass.ciz(b.r,rt);
  pass.m.dispose();
  b.r.setRenderTarget(null);
  b.gok={
    uGece:{value:.83},
    uAy:{value:0},
    uSolYon:{value:new THREE.Vector3(0,0,1)},
    uSagYon:{value:new THREE.Vector3(0,0,1)},
    uSolAy:{value:new THREE.Vector4(0,0,0,0)},
    uSagAy:{value:new THREE.Vector4(0,0,0,0)},
    uDoluluk:{value:0},
    uGecis:{value:0},
    uGunes:{value:new THREE.Vector3(-.21,-.071,.97).normalize()},
    uBulut:{value:rt.texture},
    uIsikSay:{value:0},
    uYansima:{value:Array.from({length:12},()=>new THREE.Vector4())}
  };
  const kubbe=new THREE.Mesh(new THREE.SphereGeometry(100,24,16),new THREE.ShaderMaterial({
    glslVersion:THREE.GLSL3,side:THREE.BackSide,depthWrite:false,uniforms:{...b.gok,uTa:b.U.uTa},
    vertexShader:`out vec3 d;
      void main(){ d=position; gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);
      gl_Position.z=gl_Position.w; }`,
    fragmentShader:GOK
  }));
  kubbe.frustumCulled=false;
  kubbe.renderOrder=90;
  b.sahne.add(kubbe);
  return rt;
}
