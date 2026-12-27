// Cam denemesi: ince belli bardak, porselen tabak, mermer masa, gün batımı fonu. ?kip=yakin|kirik|esya|buhar
import { glKur } from '../cekirdek/gl.js'; import { kareKur } from '../cekirdek/kare.js'; import * as M from '../cekirdek/mat.js'; import { camKur, kirikUret } from '../cam/cam.js';
const MANZARA = `
float bina(float x,float s,float yog){float i=floor(x*s),h=h11(i+s);return h*h*yog;}
float siluet(float a){ // ufuk üstü yükseklik (rad), a: güneşten azimut farkı
  float t=.010+.022*exp(-pow((a-.17)/.16,2.))+.014*exp(-pow((a+.42)/.2,2.))+.012*exp(-pow((a-.75)/.2,2.));
  t+=bina(a,90.,.0065)+bina(a+3.,170.,.004)+bina(a+9.,37.,.004);
  for(int k=0;k<3;k++){float c=k==0?.165:k==1?-.40:.70,b=k==0?1.:.72,x=(a-c)/b;float kub=x*x<.00026?sqrt(.00026-x*x)*1.05+.034:0.;t=max(t,kub*b);
    float y=abs(abs(x)-.0085);y=x*x<.0009&&abs(x)>.013?sqrt(max(0.,.00005-pow(abs(x)-.020,2.)))+.029:0.;t=max(t,y*b);
    for(int j=0;j<4;j++){float mx=x-(j==0?-.034:j==1?-.027:j==2?.027:.034);float kal=.0009;float my=.058+(j==0||j==3?-.007:0.);if(abs(mx)<kal*1.0)t=max(t,(my-abs(mx)*8.)*b);}}
  return t;}
vec3 gokR(vec3 d){float g=max(dot(d,uGunes.xyz),0.),y=max(d.y,0.);
  vec3 r=mix(vec3(1.05,.46,.19),vec3(.30,.38,.52),smoothstep(0.,.42,y));r=mix(r,vec3(.13,.20,.36),smoothstep(.3,1.,y));
  r+=vec3(2.2,1.05,.36)*pow(g,7.)*.8+vec3(5.,2.9,1.2)*pow(g,60.)+vec3(9.,6.,3.)*pow(g,900.);
  vec2 p=d.xz/(y+.16);float b=smoothstep(.52,.78,fbm(vec2(dot(p,vec2(.9,.3))*.7,dot(p,vec2(-.3,.9))*2.6)+4.,5));
  r=mix(r,r*vec3(.62,.55,.60)+vec3(1.5,.66,.30)*pow(g,5.)*1.3+vec3(.10,.07,.08),b*.7*smoothstep(.02,.12,y));return r;}
vec3 manzara(vec3 d,float T,float dty){
  float az=atan(d.x*uGunes.z-d.z*uGunes.x,dot(d.xz,uGunes.xz)),y=d.y/max(length(d.xz),1e-4);
  if(y>0.){vec3 g=gokR(d);float s=siluet(az);float k=smoothstep(s+.0009,s-.0009,y);
    vec3 bn=mix(vec3(.17,.105,.085),vec3(.62,.33,.17),exp(-y*28.)*.75*pow(max(cos(az),0.),2.))+.02;
    vec2 c=vec2(az*700.,y*900.);float w=step(.965,h12(floor(c)))*step(.25,fract(c.x))*step(.3,fract(c.y));bn+=w*vec3(2.6,1.35,.45)*step(y,s*.8);
    return mix(g,bn,k);}
  float D=3.0/max(-y,1e-3);vec2 p=vec2(az*D,D);vec2 q=d.xz/length(d.xz)*D;float uz=smoothstep(40.,900.,D);
  vec2 n=vec2(0);float a=.13;mat2 m=mat2(.8,.6,-.6,.8);vec2 r=q*1.3+T*.3;for(int i=0;i<5;i++){n+=a*(vec2(gur(r),gur(r+37.7))-.5)*2.;r=m*r*2.03+T*(.2+.15*float(i));a*=.74;}
  vec3 N=normalize(vec3(n.x*1.1,1.,n.y*1.1));vec3 R=reflect(d,N);R.y=abs(R.y);R=normalize(R);float F=.02+.98*pow(1.-clamp(dot(-d,N),0.,1.),5.);
  vec3 su=gokR(normalize(R+vec3(0,.05,0)))*F+vec3(.035,.065,.070);
  float pr=max(dot(R,uGunes.xyz),0.);su+=uGunesI.rgb*(pow(pr,1400.)*16.+pow(pr,120.)*.28)*(.2+F)*dty;
  vec2 hc=vec2(az*260.,log(-y+.002)*46.);float hz=h12(floor(hc)+floor(T*3.+h12(floor(hc))*9.)*.37);su+=dty*uGunesI.rgb*6.*step(.962,hz)*exp(-az*az*30.)*(1.-smoothstep(.1,.45,length(fract(hc)-.5)))*smoothstep(-.32,-.02,y);
  float kiy=smoothstep(-.012,0.,y);su=mix(su,vec3(.62,.33,.17),kiy*.55*pow(max(cos(az),0.),2.));return su;}
`;
const SAHNE = `
uniform vec4 uTaban;uniform float uKostikVar;
const vec3 TB=vec3(0.);
// tabak kesiti: yükseklik y(r)
float tabakH(float r){float h=.0032;h+=.0022*smoothstep(.0225,.027,r);h+=.0085*pow(clamp((r-.028)/.030,0.,1.),1.7);return h;}
const float TR=.0575;
float tabakD(vec3 p){vec3 q=p-TB;float r=length(q.xz);float u=tabakH(min(r,TR)),a=max(0.,u-.0036-.0014*smoothstep(.03,.05,r));if(r<.026)a=0.;float o=(u+a)*.5,k=(u-a)*.5;vec2 e=vec2(max(r-TR,0.),max(abs(q.y-o)-k+.0011,0.));return(length(e)-.0011)*.72;}
float kasikD(vec3 p){return 1.;}
float sahneD(vec3 p){return tabakD(p);}
vec3 mermer(vec2 p){float w=fbm(p*5.+3.,5),v=abs(fbm(p*7.+w*2.6,6)-.5),v2=abs(fbm(p*17.+w*4.+9.,5)-.5);vec3 c=mix(vec3(.50,.485,.465),vec3(.66,.65,.63),fbm(p*3.+20.,4));c=mix(c,vec3(.27,.27,.285),smoothstep(.06,.0,v)*.62);c=mix(c,vec3(.42,.41,.40),smoothstep(.035,.0,v2)*.35);return c*(.94+.12*fbm(p*140.,3));}
float golge(vec3 p){float t=.002,k=1.;for(int i=0;i<34;i++){float h=sahneD(p+uGunes.xyz*t);if(h<2e-5)return 0.;k=min(k,h/(t*.012));t+=max(h,.0006);if(t>.3)break;}return clamp(k,0.,1.);}
vec3 yuzeyIsik(vec3 p,vec3 N,vec3 V,vec3 al,float pz,float ao,float golgeK){
  vec3 g=uGunesI.rgb*golgeK*(uKostikVar>.5?kostikOku(p,uTaban.xyz,uGunes.xyz):vec3(1));
  vec3 F=ortamBRDF(vec3(.04),pz,max(dot(N,V),0.));vec3 R=reflect(-V,N);
  return g*isikla(N,V,uGunes.xyz,al,vec3(.04),pz)+al*shIsik(uSH,N)*ao+F*textureLod(uKup,R,pz*7.).rgb*ao;}
vec3 sahne(vec3 o,vec3 d,out float uz,float T){
  uz=1e9;vec3 r;float t=0.;bool v=false;float tm=-(o.y)/d.y;
  float b=dot(o-TB,d),c=dot(o-TB,o-TB)-.0045,k=b*b-c;
  if(k>0.){t=max(-b-sqrt(k),0.);float s=-b+sqrt(k);for(int i=0;i<110;i++){float h=sahneD(o+d*t);if(h<1.5e-5){v=true;break;}t+=h;if(t>s)break;}}
  if(v&&(tm<0.||t<tm)){vec3 p=o+d*t;vec2 e=vec2(2e-4,0);vec3 N=normalize(vec3(sahneD(p+e.xyy)-sahneD(p-e.xyy),sahneD(p+e.yxy)-sahneD(p-e.yxy),sahneD(p+e.yyx)-sahneD(p-e.yyx)));
    float q=length(p.xz);vec3 al=vec3(.80,.78,.735);float ci=smoothstep(.0006,.0003,abs(q-.0535))+smoothstep(.0011,.0008,abs(q-.0508));al=mix(al,vec3(.42,.028,.022),clamp(ci,0.,1.)*step(p.y,1.)*step(.3,N.y));
    float ao=.55+.45*smoothstep(.020,.040,q);if(N.y<0.)ao*=.4;uz=t;return yuzeyIsik(p+N*2e-4,N,-d,al,.12,ao,golge(p+N*4e-4));}
  if(tm>0.){vec3 p=o+d*tm;vec2 q=p.xz-vec2(.02,.05);float R=length(q);if(R<.36){
    float ken=smoothstep(.352,.36,R);vec3 N=normalize(vec3(q.x/R*ken*1.2+(gur(p.xz*90.)-.5)*.006,1.,q.y/R*ken*1.2+(gur(p.xz*90.+9.)-.5)*.006));
    float l=length(p.xz-TB.xz),ao=mix(.28,1.,smoothstep(.030,.085,l));uz=tm;float cz=fbm(p.xz*vec2(260.,30.),3);
    return yuzeyIsik(p,N,-d,mermer(p.xz),.13+.10*cz,ao,golge(p+vec3(0,2e-4,0)));}}
  return manzara(d,T,1.);}
`;
const BAS = `#include <Kare>
#include <ortak>
#include <derinlik>
uniform samplerCube uKup;
`;
try {
  const c = document.getElementById('tuval'), W = c.width = innerWidth * devicePixelRatio, H = c.height = innerHeight * devicePixelRatio, KIPLER = (location.hash.slice(1) || 'genel').split(','); let kip = KIPLER[0], sira = 0; addEventListener('keydown', e => { if (e.code === 'KeyD') sira++; });
  const G = glKur(c), gl = G.gl, K = kareKur(G), telefon = innerWidth < innerHeight; if (G.tersZ) G.ek.EXT_clip_control.clipControlEXT(G.ek.EXT_clip_control.LOWER_LEFT_EXT, G.ek.EXT_clip_control.ZERO_TO_ONE_EXT);
  const C = camKur(G, { telefon }); G.olcAcik = true;
  const kupT = G.doku({ tur: 'kup', w: 256, bicim: 'rgba16f', mip: true }), kupH = [0, 1, 2, 3, 4, 5].map(yuz => G.hedef({ renkler: [{ doku: kupT, yuz }] }));
  const renkA = G.doku({ w: W, h: H, bicim: 'rgba16f', mip: true, seviye: 6 }), derA = G.doku({ w: W, h: H, bicim: 'd32f', filtre: 'yakin' }), A = G.hedef({ renkler: [renkA], derinlik: derA });
  const renkB = G.doku({ w: W, h: H, bicim: 'rgba16f' }), hizB = G.doku({ w: W, h: H, bicim: 'rg16f' }), derB = G.doku({ w: W, h: H, bicim: 'd32f', filtre: 'yakin' }), B = G.hedef({ renkler: [renkB, hizB], derinlik: derB }), B1 = G.hedef({ renkler: [renkB] });
  const bir = [0, 1].map(() => { const d = G.doku({ w: W, h: H, bicim: 'rgba16f' }); return G.hedef({ renkler: [d] }); });
  const par = [1, 2, 3, 4, 5, 6].map(i => G.hedef({ renkler: [G.doku({ w: W >> i, h: H >> i, bicim: 'rgba16f' })] })), par2 = par.map((p, i) => G.hedef({ renkler: [G.doku({ w: p.w, h: p.h, bicim: 'rgba16f' })] }));
  const pKup = G.program({ ad: 'kup', fs: BAS + MANZARA + `uniform mat3 uY;in vec2 vUv;out vec4 o;void main(){vec3 d=normalize(uY*vec3(vUv*2.-1.,1.));vec3 r=manzara(d,0.,.35);if(d.y<-.12){r=mix(r,vec3(.62,.50,.40)*(.8+.5*max(dot(d.xz,uGunes.xz),0.)),smoothstep(-.12,-.2,d.y));}o=vec4(min(r,vec3(40.)),1.);}` });
  const pSahne = G.program({ ad: 'sahne', fs: BAS + '#include <kostikOku>\n' + MANZARA + SAHNE + `in vec2 vUv;out vec4 o;void main(){vec3 d=pikselYon(vUv);float uz;vec3 r=sahne(uKam.xyz,d,uz,uZaman.x);o=vec4(min(r,vec3(150.)),1.);float w=uz*dot(d,-vec3(uG[0].z,uG[1].z,uG[2].z));gl_FragDepth=uz>1e8?0.:uKam.w/w;}` });
  const pBir = G.program({ ad: 'birik', fs: `#include <Kare>
#include <ortak>
#include <derinlik>
uniform sampler2D uA,uE;uniform float uK;in vec2 vUv;out vec4 o;void main(){vec3 a=min(texelFetch(uA,ivec2(gl_FragCoord.xy),0).rgb,vec3(60.));if(any(isnan(a)))a=vec3(9,0,9);a/=1.+max(a.r,max(a.g,a.b));o=mix(texelFetch(uE,ivec2(gl_FragCoord.xy),0),vec4(a,1.),uK);}` });
  const pAc = G.program({ ad: 'ac', fs: `uniform sampler2D uA;out vec4 o;void main(){vec3 a=texelFetch(uA,ivec2(gl_FragCoord.xy),0).rgb;o=vec4(a/max(1e-3,1.-max(a.r,max(a.g,a.b))),1.);}` });
  const pDof = G.program({ ad: 'dof', fs: `#include <Kare>
#include <ortak>
#include <derinlik>
uniform sampler2D uA,uD;uniform float uOdak,uAcik;in vec2 vUv;layout(location=0) out vec4 o;layout(location=1) out vec2 h;
float coc(float z){return clamp(uAcik*(z-uOdak)/z,-34.,34.);}
void main(){float d0=texelFetch(uD,ivec2(gl_FragCoord.xy),0).r,c0=coc(dogrusal(d0));vec3 t=min(textureLod(uA,vUv,0.).rgb,vec3(60.));float w=1.,j=ign(gl_FragCoord.xy,uZaman.w)*6.2832;h=vec2(0);gl_FragDepth=d0;
  if(abs(c0)>.6)for(int i=1;i<110;i++){float r=sqrt(float(i)/110.)*34.,a=float(i)*2.39996+j;vec2 u=vUv+vec2(cos(a),sin(a))*r*uEkran.zw;float c=coc(dogrusal(textureLod(uD,u,0.).r));if(c>c0)c=min(c,max(c0,0.));float k=smoothstep(r-1.2,r+.8,abs(c));t+=min(textureLod(uA,u,0.).rgb,vec3(60.))*k;w+=k;}
  o=vec4(t/w,1.);}` });
  const pAlt = G.program({ ad: 'alt', fs: `uniform sampler2D uA;uniform float uIlk;in vec2 vUv;out vec4 o;void main(){vec2 e=1./vec2(textureSize(uA,0));vec3 s=vec3(0);float w=0.;for(int y=-1;y<=2;y++)for(int x=-1;x<=2;x++){vec3 c=texture(uA,vUv+(vec2(x,y)-.5)*e).rgb;float k=uIlk>.5?1./(1.+max(c.r,max(c.g,c.b))*.15):1.;s+=c*k;w+=k;}o=vec4(s/w,1.);}` });
  const pUst = G.program({ ad: 'ust', fs: `uniform sampler2D uA,uU;uniform float uK;in vec2 vUv;out vec4 o;void main(){vec2 e=1.2/vec2(textureSize(uU,0));vec3 s=vec3(0);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)s+=texture(uU,vUv+vec2(x,y)*e).rgb*float((2-abs(x))*(2-abs(y)))/16.;o=vec4(texture(uA,vUv).rgb+s*uK,1.);}` });
  const pSon = G.program({ ad: 'son', fs: `#include <ortak>
uniform sampler2D uA,uP;uniform float uPoz;in vec2 vUv;out vec4 o;
vec3 agx(vec3 v){v=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104)*v;v=clamp((log2(max(v,1e-10))+12.47393)/(4.026069+12.47393),0.,1.);vec3 a=v*v,b=a*a;v=15.5*b*a-40.14*b*v+31.96*b-6.868*a*v+.4298*a+.1191*v-.00232;
  float l=dot(v,vec3(.2126,.7152,.0722));v=pow(max(v,0.),vec3(1.22));l=dot(v,vec3(.2126,.7152,.0722));v=l+1.32*(v-l);
  v=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116)*v;return clamp(v,0.,1.);}
void main(){vec3 h=texture(uA,vUv).rgb+texture(uP,vUv).rgb*.013;h*=uPoz*(1.-.32*dot(vUv-.5,vUv-.5)*1.6);vec3 r=agx(h);o=vec4(r+(h12(gl_FragCoord.xy)-.5)/255.,1.);}` });

  const pDok = G.program({ ad: 'dok', fs: `uniform sampler2D uA;in vec2 vUv;out vec4 o;void main(){o=vec4(pow(texture(uA,vUv).rgb*.35,vec3(1./2.2)),1.);}` });
  const L = M.birim([-.912, .242, .332]), masa = [0, .0032, 0];
  const KAM = { genel: { goz: [.306, .118, -.140], hedef: [.010, .038, -.004], fov: 37.8 }, yakin: { goz: [.150, .092, -.060], hedef: [0, .052, 0], fov: 37.8 }, ust: { goz: [.21, .25, -.12], hedef: [-.0, .02, 0], fov: 37.8 }, kostik: { goz: [.38, .30, -.12], hedef: [.10, 0, -.04], fov: 40 }, esya: { goz: [.62, .19, -.20], hedef: [0, .07, 0], fov: 40 } };
  const sh = new Float32Array(36); // basit ortam: gökten soğuk, ufuktan sıcak
  sh.set([.92, .86, .92, 0], 0); sh.set([.24, .29, .42, 0], 4); sh.set([.07, .035, .01, 0], 8); sh.set([-.26, -.14, -.04, 0], 12);
  const yuzler = [[[0, 0, -1], [0, -1, 0], [1, 0, 0]], [[0, 0, 1], [0, -1, 0], [-1, 0, 0]], [[1, 0, 0], [0, 0, 1], [0, 1, 0]], [[1, 0, 0], [0, 0, -1], [0, -1, 0]], [[1, 0, 0], [0, -1, 0], [0, 0, 1]], [[-1, 0, 0], [0, -1, 0], [0, 0, -1]]];
  let no = 0, ilk = true, kos;
  const nesneler = [{ profil: 'bardak', konum: masa, bugu: .6, masaY: 0 }], digerleri = [{ profil: 'su_bardagi', konum: [-.02, 0, .115], cay: null }, { profil: 'sise', konum: [-.15, 0, .02], cay: { seviye: .15, dem: .0 } }, { profil: 'kase', konum: [.07, 0, .125], cay: null }, { profil: 'fanus', konum: [-.03, 0, -.13], cay: null }];
  let kr = null; const pKirik = G.program({ ad: 'kirik', vs: `#include <Kare>
#include <ortak>
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in float aK;layout(location=3) in vec3 aM;layout(location=4) in float aI;uniform vec3 uYer;uniform float uAc;out vec3 vP,vN;out float vK;
void main(){vec3 e=normalize(h33(vec3(aI,3.,7.))-.5);float a=uAc*(1.+3.*h11(aI+.5));vec3 q=eksenDon(e,a)*(aP-aM),n=eksenDon(e,a)*aN;vec3 y=normalize(vec3(aM.x,.012+.02*h11(aI),aM.z)+1e-5);vec3 m=aM+y*uAc*(.018+.05*h11(aI+9.));vP=uYer+m+q;vN=n;vK=aK;gl_Position=uGI*vec4(vP,1.);}`, fs: `#include <Kare>
#include <ortak>
#include <derinlik>
#include <kirikCam>
in vec3 vP,vN;in float vK;layout(location=0) out vec4 o;layout(location=1) out vec2 h;void main(){vec3 V=normalize(uKam.xyz-vP);o=vec4(kirikCam(vP,normalize(vN),V,gl_FragCoord.xy*uEkran.zw,.0016,vK,.35),1.);h=vec2(0);}` });
  const kirikCiz = () => { if (!kr) { const k = kirikUret(C.profil('bardak'), { adet: 70 }); kr = { v: gl.createVertexArray(), n: k.dizin.length }; G.vao(kr.v); [[k.konum, 3], [k.normal, 3], [k.kenar, 1], [k.merkez, 3], [k.no, 1]].forEach(([d, b], i) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, b, gl.FLOAT, false, 0, 0); }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, k.dizin, gl.STATIC_DRAW); }
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.GREATER); G.ata(pKirik, { uYer: masa, uAc: .55, uSahneKopya: renkA, uDerinlik: derA, uKup: kupT, uSahneB: [5, 256, 8, 1] }); G.vao(kr.v); gl.drawElements(gl.TRIANGLES, kr.n, gl.UNSIGNED_INT, 0); G.vao(null); };
  const kare = (t) => {
    const yk = KIPLER[Math.min(KIPLER.length - 1, sira)]; if (yk !== kip) { kip = yk; no = 0; } const kam = KAM[kip] || KAM.genel, liste = kip === 'esya' ? [...nesneler, ...digerleri] : nesneler;
    const T = t / 1000 + 4, h = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; }, jx = (h(no % 32 + 1, 2) - .5) * 2 / W, jy = (h(no % 32 + 1, 3) - .5) * 2 / H;
    const goz = kam.goz, uG = M.mBak(goz, kam.hedef, [0, 1, 0]), I0 = M.mBakis(kam.fov * Math.PI / 180 * (telefon ? 1.35 : 1), W / H, .01, G.tersZ), uI = [...I0]; uI[8] += jx; uI[9] += jy;
    const uGI = M.mCarp(uI, uG), uGI0 = M.mCarp(I0, uG), tanF = Math.tan(kam.fov * Math.PI / 360 * (telefon ? 1.35 : 1));
    K.ata('uG', uG).ata('uI', uI).ata('uGI', uGI).ata('uGIt', M.mTers(uGI)).ata('uGI0', uGI0).ata('uGIe', uGI0).ata('uKam', [...goz, .01]).ata('uKamE', [...goz, tanF]).ata('uEkran', [W, H, 1 / W, 1 / H]).ata('uZaman', [T, T - 1 / 60, T, no]).ata('uGunes', [...L, .0047]).ata('uGunesI', [8, 6.24, 4.16, 0]).ata('uSH', sh).yukle();
    if (ilk) {
      gl.disable(gl.DEPTH_TEST); yuzler.forEach((y, i) => G.gecis(pKup, { uY: y.flat() }, kupH[i])); G.mipYap(kupT);
      const t0 = performance.now(); for (const p of ['bardak', ...digerleri.map(n => n.profil)]) C.profil(p); const t1 = performance.now(); kos = G.olc('kostik', () => C.kostik(L)); console.log('profil ms', (t1 - t0).toFixed(0), 'kostik cpu ms', (performance.now() - t1).toFixed(1)); ilk = false;
    }
    G.bagla(A); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.ALWAYS); gl.depthMask(true);
    G.gecis(pSahne, { uKup: kupT, uTaban: [...masa, 0], uKostikVar: 1, ...C.kostikUniform(kos) }, A); G.mipYap(renkA);
    const od = M.boy(M.cikar(goz, [0, .05, 0])); G.gecis(pDof, { uA: renkA, uD: derA, uOdak: od, uAcik: H * .024 }, B);
    if (kip === 'kirik') kirikCiz(); else G.olc('cam', () => C.ciz({ nesneler: liste, sahneKopya: renkA, derinlik: derA, kup: kupT }));
    gl.disable(gl.DEPTH_TEST);
    const y = no & 1; G.gecis(pBir, { uA: renkB, uE: bir[1 - y].doku, uK: no < 1 ? 1 : Math.max(1 / (no + 1), .03) }, bir[y]); G.gecis(pAc, { uA: bir[y].doku }, B1); const son = B1;
    if (kip !== 'kirik') G.olc('buhar', () => C.buharCiz({ taban: [masa[0], masa[1] + .0745, masa[2]], derinlik: derB, cekim: kip === 'buhar' ? { yon: M.birim([.4, .3, -.8]), guc: .55 } : null }));
    gl.disable(gl.DEPTH_TEST);
    par.forEach((p, i) => G.gecis(pAlt, { uA: i ? par[i - 1].doku : son.doku, uIlk: i ? 0 : 1 }, p));
    for (let i = par.length - 2; i >= 0; i--) G.gecis(pUst, { uA: par[i].doku, uU: (i === par.length - 2 ? par[i + 1] : par2[i + 1]).doku, uK: 1.1 }, par2[i]);
    if (kip === 'doku') G.gecis(pDok, { uA: kos.doku }, null); else G.gecis(pSon, { uA: son.doku, uP: par2[0].doku, uPoz: .60 }, null);
    G.olcTopla(); no++; if (false) console.log('gpu ms', JSON.stringify(G.sureler)); window.durum = { cap_m: 0, yutulan: 0, kare: no, gpu: G.sureler, kip }; if (no > 8 && !window.hazir) { window.hazir = true; } requestAnimationFrame(sar);
  };
  const sar = (t) => { try { kare(t); } catch (e) { console.error(e.stack || e); window.hazir = true; } };
  requestAnimationFrame(sar);
} catch (e) { console.error(e.stack || e); window.hazir = true; }
