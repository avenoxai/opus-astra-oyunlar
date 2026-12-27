// Ay yüzeyi: yükseklik, normal ve albedo küp haritaları. Bir kez, dilim dilim çizilir (oyun takılmasın).
import { parca } from '../cekirdek/gl.js';
const YON = `vec3 kupYon(vec2 u,int f){u=u*2.-1.;return normalize(f==0?vec3(1,-u.y,-u.x):f==1?vec3(-1,-u.y,u.x):f==2?vec3(u.x,1,u.y):f==3?vec3(u.x,-1,-u.y):f==4?vec3(u.x,-u.y,1):vec3(-u.x,-u.y,-1));}`;
parca('ayKod', /* glsl */`
// normal farkı 8 bite karekökle sığar: sıfıra yakın yerde basamak görünmez
vec3 ayPak(vec3 d){return sign(d)*sqrt(min(abs(d),1.))*.5+.5;}
vec3 ayAc(vec3 e){e=e*2.-1.;return sign(e)*e*e;}
`);
const HAM_FS = /* glsl */`
#include <ortak>
${YON}
in vec2 vUv; out vec4 o; uniform int uYuz; uniform vec2 uBoy; // kenar payı dahil boy, yüz boyu
float leke(vec2 p,vec3 k){return 1.-smoothstep(k.z*.60,k.z*1.10,length(p-k.xy));}
// ön yüz denizleri (bakana göre sağ, yukarı)
float deniz(vec3 n){
  vec3 w=vec3(fbm(n*2.6+3.,4),fbm(n*2.6+31.,4),fbm(n*2.6+57.,4))-.5; vec3 w2=vec3(fbm(n*8.+3.,4),fbm(n*8.+31.,4),fbm(n*8.+57.,4))-.5; n=normalize(n+w*.62+w2*.20); vec2 p=don(.42)*n.xy; float m=0.;
  if(n.z>0.){ m=max(m,leke(p,vec3(-.27,.52,.33)));m=max(m,leke(p,vec3(.27,.46,.21)));m=max(m,leke(p,vec3(.44,.14,.24)));m=max(m,leke(p,vec3(.80,.28,.105)));m=max(m,leke(p,vec3(.72,-.1,.17)));m=max(m,leke(p,vec3(.52,-.27,.12)));
    m=max(m,leke(p,vec3(-.2,-.34,.22))*.9);m=max(m,leke(p,vec3(-.58,-.4,.14)));m=max(m,leke(p,vec3(-.62,.2,.36))*.95);m=max(m,leke(p,vec3(-.3,-.1,.22))*.85);m=max(m,leke(p,vec3(.02,.8,.10))*.6); m*=smoothstep(.02,.25,n.z); }
  return m;
}
// bir boy krater: 2x2x2 komşu; x: yükseklik, y: tazelik (parlak)
vec2 krater(vec3 n,float f,float dol,float tohum){
  vec3 p=n*f+tohum*7.31,g=floor(p-.5); vec2 s=vec2(0);
  for(int i=0;i<8;i++){ vec3 c=g+vec3(i&1,(i>>1)&1,i>>2),r=h33(c+tohum+.5); if(r.x>dol) continue; vec3 r2=h33(c.zxy+tohum*3.+.25); vec3 m=c+.27+.46*r2;
    float u=(r.x/dol); float rr=mix(.10,.37,pow(1.-u,2.2)*.75+.25*r.y); float d=length(p-m)/rr; if(d>2.) continue; float eg=mix(.30,.16,smoothstep(12.,3.,f))*rr/f, ya=mix(.35,1.,r.z);
    float tb=d*d-1.; float ku=d<1.?max(tb,-.72):0.; // düz tabanlı çanak
    float dud=exp(-pow((d-1.02)/(d<1.?.13:.30),2.)); float tep=f<14.?exp(-d*d*60.)*.42:0.;
    s.x+=eg*ya*(ku*.95+dud*.42+tep); float taze=step(.90,r.z); s.y+=taze*(exp(-d*d*1.7)*.75+.25*smoothstep(2.,1.,d)); }
  return s;
}
// ışınlı genç kraterler: merkez, boy, uzanım
float isin(vec3 n,vec3 m,float boy,float uz,float tohum){
  float c=dot(n,m),d=acos(clamp(c,-1.,1.)); if(d>uz*1.6) return 0.; vec3 t,b; taban(m,t,b); vec2 y=vec2(dot(n,t),dot(n,b)); float a=atan(y.y,y.x);
  vec2 q=vec2(cos(a),sin(a)); float s=pow(gur(q*6.+tohum),2.5)*1.9+pow(gur(q*17.+tohum*3.),4.)*2.2; float kes=.35+.95*smoothstep(.30,.72,gur(n*13.+tohum));
  return smoothstep(uz*1.6,0.,d)*s*kes*exp(-d/uz*1.3)*smoothstep(boy*.7,boy*1.6,d)+.85*exp(-pow(d/(boy*1.7),2.));
}
float cukur(vec3 n,vec3 m,float boy){ float d=acos(clamp(dot(n,m),-1.,1.))/boy; if(d>2.) return 0.; return boy*.22*((d<1.?max(d*d-1.,-.62):0.)+.36*exp(-pow((d-1.02)/(d<1.?.10:.28),2.))+(d<.4?.35*exp(-d*d*90.)*(0.6+gur(n*90.)):0.)+(d<1.?-.05*sin(d*24.)*smoothstep(.62,.95,d):0.)); }
void main(){
  vec2 u=(gl_FragCoord.xy-vec2(uBoy.x-uBoy.y)*.5)/uBoy.y; vec3 n=kupYon(u,uYuz);
  float m=deniz(n), kara=1.-m; vec2 k=vec2(0);
  k+=krater(n,2.6,.55,1.)*mix(.8,.25,m); k+=krater(n,5.,.62,2.)*mix(1.,.16,m); k+=krater(n,9.5,.66,3.)*mix(1.,.16,m); k+=krater(n,18.,.70,4.)*mix(1.,.22,m); k+=krater(n,34.,.80,5.)*mix(1.2,.30,m); k+=krater(n,64.,.84,6.)*mix(1.3,.42,m); k+=krater(n,122.,.84,7.)*mix(1.3,.55,m); k+=krater(n,235.,.80,8.)*mix(1.2,.7,m);
  vec3 w=n*3.; float dag=fbm(w+9.,7)-.5, ince=fbm(n*46.+3.,5)-.5; float kenar=smoothstep(.05,.45,m)*smoothstep(.95,.5,m); // deniz kıyısında dağ yayı
  float h=dag*.020*kara+ince*.0032*mix(1.,.35,m)-m*.0055+k.x+kenar*(fbm(n*17.,5)-.42)*.010; h+=m*.0009*sin(fbm(n*4.,3)*60.)*smoothstep(.6,1.,m)*.5;
  const mat2 dn=mat2(.9131,-.4078,.4078,.9131); // don(-.42)
  vec2 a=dn*vec2(-.12,-.68),b=dn*vec2(-.33,.16),c=dn*vec2(-.63,.14),d=dn*vec2(-.66,.40),e=dn*vec2(.10,.28),e2=dn*vec2(.86,.05);
  vec3 A=vec3(a,sqrt(1.-dot(a,a))),B=vec3(b,sqrt(1.-dot(b,b))),C=vec3(c,sqrt(1.-dot(c,c))),D=vec3(d,sqrt(1.-dot(d,d))),E=vec3(e,sqrt(1.-dot(e,e))),F=vec3(e2,sqrt(1.-dot(e2,e2)));
  h+=cukur(n,A,.050)+cukur(n,B,.054)+cukur(n,C,.024)+cukur(n,D,.026)+cukur(n,E,.020)+cukur(n,F,.034);
  float r=isin(n,A,.050,.95,3.)*1.15+isin(n,B,.054,.40,11.)*.85+isin(n,C,.024,.30,17.)*.8+isin(n,D,.026,.22,23.)*.9+isin(n,E,.020,.14,5.)*.6+isin(n,F,.034,.25,31.)*.7+isin(n,normalize(vec3(.35,.72,-.6)),.04,.5,41.)+isin(n,normalize(vec3(-.5,-.3,-.8)),.05,.6,47.);
  // albedo: açık yayla, koyu bazalt, içinde ton farkları; taze kraterler ve ışınlar ağartır
  float ton=fbm(n*7.+40.,6)-.5, ton2=fbm(n*31.+7.,4)-.5; float al=mix(.60+ton*.26+ton2*.14,.235+ton*.13+ton2*.05,m); al+=k.y*.22*mix(1.,.6,m)+r*.30*mix(1.,.62,m); al-=clamp(-k.x*9.,0.,.05);
  o=vec4(h,clamp(al,.10,1.),m,1.);
}`;
const NOR_FS = /* glsl */`
#include <ortak>
#include <ayKod>
${YON}
in vec2 vUv; out vec4 o; uniform sampler2D uHam; uniform int uYuz; uniform vec2 uBoy;
void main(){ ivec2 p=ivec2(gl_FragCoord.xy)+ivec2((uBoy.x-uBoy.y)*.5); vec2 u=gl_FragCoord.xy/uBoy.y; float e=1./uBoy.y; vec4 c=texelFetch(uHam,p,0);
  vec3 x0=kupYon(u-vec2(e,0),uYuz)*(1.+texelFetch(uHam,p-ivec2(1,0),0).r),x1=kupYon(u+vec2(e,0),uYuz)*(1.+texelFetch(uHam,p+ivec2(1,0),0).r),y0=kupYon(u-vec2(0,e),uYuz)*(1.+texelFetch(uHam,p-ivec2(0,1),0).r),y1=kupYon(u+vec2(0,e),uYuz)*(1.+texelFetch(uHam,p+ivec2(0,1),0).r);
  vec3 N=kupYon(u,uYuz),n=normalize(cross(x1-x0,y1-y0)); if(dot(n,N)<0.) n=-n; o=vec4(ayPak(n-N),c.g); }`;
const YUK_FS = `in vec2 vUv; out vec4 o; uniform sampler2D uHam; uniform vec2 uBoy; void main(){ vec2 p=(vUv*uBoy.y+(uBoy.x-uBoy.y)*.5)/uBoy.x; vec4 c=textureLod(uHam,p,0.); o=vec4(c.r*16.,c.b,0.,1.); }`;

export function ayDokuKur(G, { boy = 1536 } = {}) {
  const gl = G.gl, PAY = 8, B = boy + PAY, yb = boy >> 1; const S = { bitti: false };
  const pH = G.program({ ad: 'ay-ham', fs: HAM_FS }), pN = G.program({ ad: 'ay-normal', fs: NOR_FS }), pY = G.program({ ad: 'ay-yukseklik', fs: YUK_FS }); S.programlar = [pH, pN, pY];
  let ham = null, hH = null, adim = 0; const DIL = 4, SON = 6 * (DIL + 1);
  S.kur = () => { S.renk = G.doku({ tur: 'kup', w: boy, bicim: 'rgba8', mip: true, aniso: 8 }); S.yuk = G.doku({ tur: 'kup', w: yb, bicim: 'rg16f', mip: true }); };
  S.ilerle = () => { // bir dilim; bitince true
    if (S.bitti) return true; if (!ham) { S.renk || S.kur(); ham = G.doku({ w: B, h: B, bicim: 'rgba32f', filtre: 'dogrusal' }); hH = G.hedef({ renkler: [ham] }); }
    const y = Math.floor(adim / (DIL + 1)), s = adim % (DIL + 1), u = { uYuz: y, uBoy: [B, boy] };
    if (s < DIL) { gl.enable(gl.SCISSOR_TEST); const a = Math.floor(B * s / DIL), b = Math.floor(B * (s + 1) / DIL); gl.scissor(0, a, B, b - a); G.gecis(pH, u, hH); gl.disable(gl.SCISSOR_TEST); }
    else { for (const [P, d] of [[pN, S.renk], [pY, S.yuk]]) { const h = G.hedef({ renkler: [{ doku: d, yuz: y }] }); G.gecis(P, { ...u, uHam: ham }, h); gl.deleteFramebuffer(h.f); } }
    if (++adim === SON) { G.mipYap(S.renk); G.mipYap(S.yuk); gl.deleteFramebuffer(hH.f); G.sil(ham); ham = null; S.bitti = true; } return S.bitti;
  };
  return S;
}
