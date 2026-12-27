// Deneme çizicisi: basit ileri gölgelendirme (güneş, gölge haritası, gök ortamı), 4x MSAA HDR, siyah küre + halka.
import { glKur, parca } from '../cekirdek/gl.js'; import { kareKur } from '../cekirdek/kare.js'; import * as M from '../cekirdek/mat.js'; import './yutma.js';
import { menzil, yutmaSuresi } from './yutma.js';
const GUN = M.birim([-0.912, 0.342, 0.532]);
parca('dn_gok', /* glsl */`
vec3 gok(vec3 d,float pz){ float y=d.y+pz*.05; vec3 r=mix(vec3(.95,.60,.36)*.95,vec3(.20,.36,.66)*.8,smoothstep(-.05-pz*.4,.55+pz*.5,y)); float g=max(dot(d,uGunes.xyz),0.); r+=vec3(1.,.62,.32)*(pow(g,6.)*.55+pow(g,60.)*1.2*(1.-pz)); 
 float bul=fbm(d.xz/(abs(d.y)+.25)*1.6+3.,4); r=mix(r,vec3(1.05,.82,.66),smoothstep(.5,.8,bul)*.5*smoothstep(0.,.25,d.y)*(1.-pz));
 r*=.62; float az=atan(d.x,-d.z), tp=.035+.075*fbm(vec2(az*2.2+9.,1.),4)+.012*fbm(vec2(az*22.,3.),3); vec3 dag=mix(vec3(.20,.17,.19),vec3(.42,.30,.22),g*g); r=mix(dag,r,smoothstep(-.002-pz*.3,.002+pz*.3,d.y-tp)); vec3 yer=vec3(.17,.13,.10)+vec3(.10,.07,.045)*max(0.,.6-g); float k=.012+pz*.55; r=mix(yer,r,smoothstep(-k,k,d.y)); return r; }
`);
parca('dn_nesne', /* glsl */`uniform vec4 uN[6]; uniform int uTur; uniform vec4 uDelikN; Nesne nes(){return Nesne(uN[0].xyz,uN[0].w,uN[1],uN[2].x,uN[2].y,uN[2].z,uN[2].w,uN[3].xyz,uN[3].w,uN[4].xyz,uN[4].w,uN[5]);}
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aC; layout(location=3) in vec3 aE; layout(location=4) in vec4 aZ; layout(location=5) in vec4 aR;
vec3 yer(vec3 v){return uN[0].xyz+qdon(uN[1],v)*uN[0].w;}`);
parca('dn_isik', /* glsl */`uniform sampler2DShadow uGolge; uniform mat4 uGM; uniform float uOlcek;
float golge(vec3 p,vec3 n){ vec3 q=(uGM*vec4(p+n*.006*uOlcek,1.)).xyz; float s=0.,a=ign(gl_FragCoord.xy,0.)*6.283; for(int i=0;i<12;i++){float r=sqrt((float(i)+.5)/12.),f=a+float(i)*2.4;s+=texture(uGolge,vec3(q.xy+vec2(cos(f),sin(f))*r*.0016,q.z-.0006));} return s/12.; }
vec3 diskIsik(vec3 p,vec3 n,vec3 V,vec3 alb,vec3 f0,float pz){ vec3 L=uDelik.xyz-p; float d2=dot(L,L),R2=uDelik.w*uDelik.w; L/=sqrt(d2); return isikla(n,V,L,alb,f0,max(pz,.35))*vec3(1.,.50,.18)*22.*R2/(d2+R2*2.)*uDisk.w; }
vec3 kor(float t){ t=max(t,0.); return vec3(1.,.27,.045)*pow(t,2.2)*5.+vec3(1.,.62,.26)*pow(t,6.)*14.; } // kızarma rengi`);
const NVS = `#include <Kare>
#include <ortak>
#include <yutma>
#include <dn_nesne>
out vec3 vP; out vec3 vN; out vec3 vR; out vec3 vRn; out vec3 vE; flat out vec4 vZ; out vec4 vK; out vec3 vI;
void main(){ vec3 p=yer(aP),n=qdon(uN[1],aN),c=yer(aC),e=qdon(uN[1],aE); float isi,yok; vP=p;
#ifdef GOLGE
 p=yutK(p,c,e,aZ,uTur,nes(),uZaman.x,uDelikN,uDisk.xyz); yok=0.; isi=0.; { vec3 a=yer(aP),b=n; yut(a,b,c,e,aZ,uTur,nes(),uZaman.x,uDelikN,uDisk.xyz,isi,yok); }
#else
 yut(p,n,c,e,aZ,uTur,nes(),uZaman.x,uDelikN,uDisk.xyz,isi,yok);
#endif
 vP=p;vN=n;vR=aP;vRn=aN;vE=aE;vZ=aZ;vK=aR;vI=vec3(isi,length(p-uDelikN.xyz)/uDelikN.w,smoothstep(.001,.02,length(p-yer(aP))/uN[3].w)); gl_Position=yok>.5?vec4(2,2,2,1):
#ifdef GOLGE
 uGMc*vec4(p,1.);
#else
 uGI*vec4(p,1.);
#endif
}`;
const FS_BAS = `#include <Kare>
#include <ortak>
#include <dn_gok>
#include <dn_isik>
in vec3 vP; in vec3 vN; in vec3 vR; in vec3 vRn; in vec3 vE; flat in vec4 vZ; in vec4 vK; in vec3 vI; layout(location=0) out vec4 o;
uniform float uBoy;`;
export function denemeKur({ olcum = false, sahne, delikYolu, suT, kam, disk, tamT, olcek = 1, zemin = 'tas' }) {
  const cv = document.getElementById('tuval'), W = cv.width = Math.round(innerWidth * devicePixelRatio), H = cv.height = Math.round(innerHeight * devicePixelRatio);
  const G = glKur(cv), gl = G.gl, K = kareKur(G), cc = G.ek.EXT_clip_control; if (cc) cc.clipControlEXT(cc.LOWER_LEFT_EXT, cc.ZERO_TO_ONE_EXT);
  const P = {};
  P.golge = G.program({ ad: 'golge', vs: 'uniform mat4 uGMc;\n' + NVS, fs: 'void main(){}', tanim: { GOLGE: 1 } });
  P.kati = G.program({ ad: 'kati', vs: NVS, fs: FS_BAS + `
void main(){ vec3 V=normalize(uKam.xyz-vP),n=normalize(vN); int m=int(vK.w+.5); if((m==6||m==8||m==10)&&dot(n,V)<0.) n=-n; vec3 q=vR/uBoy, alb=vK.rgb,f0=vec3(.04); float pz=.6;
 if(m==2||m==3){ vec3 e=normalize(vE); float bo=dot(q,e); vec3 yan=q-e*bo; float hz=vZ.x*0.; float g=fbm(vec3(yan*90.+bo*4.),3), dm=fbm(yan*26.+e*bo*2.2+vec3(floor(dot(q,vec3(11.,7.,5.))))*0.,4); float hal=.5+.5*sin((dm*9.+g*1.5)*6.283); alb*=mix(.62,1.18,hal)*mix(.8,1.15,g); pz=.34+.2*g; if(m==3){ alb=mix(vec3(.62,.40,.21),vec3(.80,.60,.37),fbm(yan*220.+e*bo*9.,3))*mix(.72,1.,vZ.y); pz=.85; vec3 t=cross(e,n); n=normalize(n+t*(gur(yan*400.+e*bo*12.)-.5)*.9);} else n=normalize(n+cross(e,n)*(g-.5)*.12); }
 else if(m==4||m==5){ float a=fbm(q*9.,5), v=abs(fbm(q*5.+a*1.4,5)-.5); alb*=mix(.72,1.12,a); alb=mix(alb*.7,alb,smoothstep(.0,.05,v)); alb*=1.-.25*smoothstep(.12,0.,q.y); pz=.55; float e=.35*(m==5?2.2:.5); vec3 b=vec3(gur(q*150.),gur(q*150.+31.),gur(q*150.+67.))-.5; b+=(vec3(gur(q*48.),gur(q*48.+31.),gur(q*48.+67.))-.5)*1.4; n=normalize(n+b*e); if(m==5){alb*=mix(.92,1.35,gur(q*60.));pz=.92;} }
 else if(m==6){ f0=alb; alb=vec3(0.); pz=.17+.12*fbm(q*vec3(160.,20.,160.),2); }

 else if(m==7){ pz=.13; alb*=.8; f0=vec3(.05); }
 else if(m==8){ vec2 k=fract(q.xz*9.); float kr=step(.5,k.x)*.5+step(.5,k.y)*.5; alb=mix(vec3(.72,.68,.60),vec3(.52,.035,.03),kr)*(.8+.3*gur(q*900.)); pz=.9; }
 else if(m==9){ alb=vec3(.30,.055,.006); pz=.05; }
 else if(m==10){ alb*=.7+.6*fbm(q*60.+vZ.xyz*9.,4); pz=.6; }
 float isi=vI.x; vec3 R=reflect(-V,n); float nv=max(dot(n,V),.02), g=golge(vP,normalize(vN)); 
 vec3 amb=mix(vec3(.13,.10,.08),vec3(.22,.26,.36),n.y*.5+.5); float ao=mix(.55,1.,smoothstep(0.,.35*uOlcek,vP.y));
 vec3 r=alb*amb*ao+gok(R,pz)*ortamBRDF(f0,pz,nv)*mix(ao,1.,.3)+isikla(n,V,uGunes.xyz,alb,f0,pz)*uGunesI.rgb*g+diskIsik(vP,n,V,alb,f0,pz);
 float t=isi; if(m==2||m==3){ float ko=gur(q*70.)*.6+gur(q*190.)*.4; r*=mix(1.,.10,smoothstep(.12,.6,isi)); t=isi*smoothstep(.35,.85,ko+isi*.3)*.80; } else if(m==4||m==5){ float ct=gur(q*45.); t=isi*mix(.35,1.,ct); r*=1.-.5*isi; } else r*=1.-.75*isi;
 if(m==9||m==10) r+=alb*uGunesI.rgb*g*.35*(m==9?1.2:1.)*pow(1.-abs(dot(n,uGunes.xyz))*.5,2.); // arkadan süzülen ışık
 r+=kor(t)*(.6+.4*nv); o=vec4(r,1.); }` });
  P.cam = G.program({ ad: 'cam', vs: NVS, fs: FS_BAS + `
void main(){ vec3 V=normalize(uKam.xyz-vP),n=normalize(vN); if(dot(n,V)<0.) n=-n; float nv=max(dot(n,V),.03); bool ken=vK.w>.5; float F=.04+.96*pow(1.-nv,5.); vec3 R=reflect(-V,n); float g=golge(vP,n);
 vec3 r=gok(R,.03)*F; float nh=max(dot(n,normalize(V+uGunes.xyz)),0.); r+=uGunesI.rgb*g*(pow(nh,900.)*14.+pow(nh,60.)*.12); r+=diskIsik(vP,n,V,vec3(0),vec3(.06),.2)*1.4;
 vec3 tr=refract(-V,n,1./1.5); float a=F+.05; r+=vec3(.55,.75,.68)*.016; r+=uGunesI.rgb*g*.010; 
 if(ken&&vI.z<.01) discard;
 if(ken){ r+=mix(vec3(.30,.62,.52),vec3(.9,.95,.9),vZ.x*.4)*vI.z*(.13+.9*g*pow(max(dot(-V,uGunes.xyz)*.5+.5,0.),2.))+gok(tr,.2)*.25*vec3(.6,.95,.85); a=.5; }
 r+=kor(vI.x)*.55*(ken?1.6:.5); o=vec4(r,clamp(a,0.,1.)); }` });
  P.zemin = G.program({ ad: 'zemin', fs: `#include <Kare>
#include <ortak>
#include <derinlik>
#include <dn_gok>
#include <dn_isik>
in vec2 vUv; layout(location=0) out vec4 o; uniform mat4 uGIz;
void main(){ vec3 d=pikselYon(vUv); vec3 r=gok(d,0.); gl_FragDepth=0.; if(d.y<-.0005){ float t=-uKam.y/d.y; vec3 p=uKam.xyz+d*t; vec2 q=p.xz/uOlcek; vec3 n=vec3(0,1,0),alb; float pz; float uz=smoothstep(4.,30.,t/uOlcek);
#ifdef MERMER
  float a=fbm(q*7.,6), v=abs(fbm(q*3.4+a*1.7,6)-.5); alb=mix(vec3(.40,.385,.37),vec3(.58,.555,.52),smoothstep(0.,.16,v))*mix(.88,1.05,a); pz=.16+.1*gur(q*40.);
#else
  vec2 k=q*vec2(1.55,2.5); k.x+=mod(floor(k.y),2.)*.5+h11(floor(k.y)+.5)*.2; vec2 id=floor(k),f=fract(k); vec2 kn=min(f,1.-f)/vec2(1.55,2.5); float dz=min(kn.x,kn.y)+(gur(q*38.)-.5)*.008, der=smoothstep(.002,.011,dz); float h=h12(id+.5),a=fbm(q*6.+h*30.,5);
  alb=mix(vec3(.30,.27,.235),vec3(.43,.39,.335),h)*mix(.70,1.2,a); alb*=mix(.32,1.,der); pz=.72; float e=.25*(1.-uz); n=normalize(vec3((gur(q*70.)-.5)*e+(h-.5)*.02,1.,(gur(q*70.+9.)-.5)*e));
#endif
  vec3 V=-d; float g=golge(p,vec3(0,1,0)); float dk=length(p-uDelik.xyz)/uDelik.w; vec3 L=alb*vec3(.20,.235,.33)+isikla(n,V,uGunes.xyz,alb,vec3(.04),pz)*uGunesI.rgb*g+diskIsik(p,n,V,alb,vec3(.04),pz)+gok(reflect(d,n),pz)*ortamBRDF(vec3(.04),pz,max(dot(n,V),.02))*.8;
  L*=1.-.45*exp(-dk*dk*.35); r=mix(L,vec3(.24,.19,.17),smoothstep(5.,60.,t/uOlcek)*.9); vec4 c=uGI*vec4(p,1.); gl_FragDepth=clamp(c.z/c.w,0.,1.); }
 o=vec4(r,1.); }`, tanim: { MERMER: zemin === 'mermer' } });
  P.delik = G.program({ ad: 'delik', fs: `#include <Kare>
#include <ortak>
#include <derinlik>
in vec2 vUv; layout(location=0) out vec4 o; uniform sampler2D uRenk,uDer;
vec3 oku(vec2 u){return texture(uRenk,clamp(u,vec2(.001),vec2(.999))).rgb;}
void main(){ vec3 d=pikselYon(vUv),k=uKam.xyz; float R=uDelik.w,z=dogrusal(texture(uDer,vUv).r); vec3 ile=normalize(-vec3(uG[0].z,uG[1].z,uG[2].z)); float tz=z/dot(d,ile);
 vec3 m=uDelik.xyz-k; float b=dot(m,d); vec3 en=m-d*b; float a=length(en)/R; vec3 r=oku(vUv);
 if(b>0.&&tz>b&&a<9.){ // arkadaki görüntü bükülür
  vec4 mc=uGI*vec4(uDelik.xyz,1.); vec2 mu=mc.xy/mc.w*.5+.5; float sap=1.35/(a*a)*(1.-smoothstep(3.,9.,a))*smoothstep(0.,4.,(tz-b)/R); vec2 uv=mu+(vUv-mu)*(1.-sap); if(a>1.) r=oku(uv); }
 float c2=a*a; float ts=a<1.?b-R*sqrt(1.-c2):1e9; bool on=ts<tz; if(a<1.&&on) r=vec3(0); r+=vec3(1.,.72,.42)*exp(-abs(a-1.035)*46.)*2.2*step(b,tz+R*.0)*uDisk.w; r+=vec3(1.,.5,.2)*.10*exp(-max(a-1.,0.)*1.5)*step(1.,a);
 float td=dot(uDelik.xyz-k,uDisk.xyz)/dot(d,uDisk.xyz); if(td>0.&&td<tz&&(td<ts||a>1.)){ vec3 p=k+d*td-uDelik.xyz; float q=length(p)/R; if(q>1.25&&q<3.4){ vec3 t,s;taban(uDisk.xyz,t,s); float f=atan(dot(p,s),dot(p,t)); float w=uZaman.x*7.*pow(q,-1.5); float l=f-w; float n=fbm(vec3(cos(l)*1.6,sin(l)*1.6,q*7.+l*0.),4)*.6+fbm(vec3(cos(l)*.8+3.,sin(l)*.8,q*19.),3)*.4; float yg=smoothstep(1.25,1.5,q)*smoothstep(3.4,1.9,q)*smoothstep(.32,.72,n); vec3 hr=cross(uDisk.xyz,normalize(p)); float dop=pow(1.+.45*dot(hr,-d),3.); r=r*(1.-yg*.55)+mix(vec3(1.,.36,.10),vec3(1.,.78,.5),smoothstep(2.6,1.3,q))*yg*2.6*dop*uDisk.w; } }
 o=vec4(r,1.); }` });
  P.kucult = G.program({ ad: 'kucult', fs: `in vec2 vUv; out vec4 o; uniform sampler2D uA; uniform vec2 uD; uniform float uE; void main(){ vec3 s=vec3(0); float t=0.; for(int i=-6;i<=6;i++){ float w=exp(-float(i*i)*.09); vec3 c=min(textureLod(uA,vUv+uD*float(i),0.).rgb,vec3(24.)); if(uE>0.) c=max(c-uE,0.); s+=c*w;t+=w;} o=vec4(s/t,1.); }` });
  P.son = G.program({ ad: 'son', fs: `#include <Kare>
#include <ortak>
in vec2 vUv; out vec4 o; uniform sampler2D uA,uB1,uB2; vec3 ton(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){ vec3 c=texture(uA,vUv).rgb+texture(uB1,vUv).rgb*.16+texture(uB2,vUv).rgb*.10; c*=.80; c=ton(c); vec2 v=vUv-.5; c*=1.-.45*dot(v,v); c=pow(c,vec3(1./2.2)); o=vec4(c+(ign(gl_FragCoord.xy,uZaman.w)-.5)/255.,1.); }` });
  // hedefler
  const rb = (bic) => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, 4, bic, W, H); return r; };
  const ms = { f: gl.createFramebuffer(), w: W, h: H }; const rr = rb(gl.RGBA16F), rd = rb(gl.DEPTH_COMPONENT32F); gl.bindFramebuffer(gl.FRAMEBUFFER, ms.f); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, rr); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rd);
  const renk = G.doku({ w: W, h: H, bicim: 'rgba16f' }), der = G.doku({ w: W, h: H, bicim: 'd32f', filtre: 'yakin' }), coz = G.hedef({ renkler: [renk], derinlik: der }), renk2 = G.doku({ w: W, h: H, bicim: 'rgba16f' }), h2 = G.hedef({ renkler: [renk2] });
  const kh = (b) => { const d = [0, 1].map(() => G.doku({ w: W >> b, h: H >> b, bicim: 'rgba16f' })); return d.map(x => G.hedef({ renkler: [x] })); }; const B1 = kh(2), B2 = kh(4);
  const GB = 2048, gd = G.doku({ w: GB, h: GB, bicim: 'd24', kiyas: true }), gh = G.hedef({ renkler: [], derinlik: gd });
  // nesneler
  const N = sahne.map((s) => {
    const v = new Float32Array(s.yapi.v), vao = gl.createVertexArray(), b = gl.createBuffer(); G.vao(vao); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); [[3, 0], [3, 3], [3, 6], [3, 9], [4, 12], [4, 16]].forEach(([n, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 80, o * 4); });
    const q = M.qEksen([0, 1, 0], s.don || 0), kose = []; for (let i = 0; i < 8; i++) kose.push(M.topla(s.konum, M.carp(M.qDondur(q, [0, 1, 2].map(k => (i >> k) & 1 ? s.yapi.max[k] : s.yapi.min[k])), s.olcek || 1)));
    const mn = [0, 1, 2].map(k => Math.min(...kose.map(p => p[k]))), mx = [0, 1, 2].map(k => Math.max(...kose.map(p => p[k]))), dl = delikYolu(s.tYut), by = Math.max(...mx.map((x, i) => x - mn[i])); s.sure = s.sure || yutmaSuresi(s.yapi.tur, by, dl[3]);
    return { ...s, vao, n: v.length / 20, q, dl, w: menzil(mn, mx, dl), tur: s.yapi.tur };
  });
  const nes = (n, T) => { const h = M.yumusak(n.tYut - 0.75, n.tYut, T) * (n.direnc ?? 0.8); return [...n.konum, n.olcek || 1, ...n.q, n.tYut, n.sure, h, n.tohum ?? 1.7, ...n.dl, 0, 0, 0, 0, 1, 1, 1, n.w]; };
  const gG = M.mBak(M.carp(GUN, 6 * olcek), [0, 0.5 * olcek, 0], [0, 1, 0]), gb = 2.9 * olcek, gI = M.mDik(-gb, gb, -gb, gb, 0.1 * olcek, 13 * olcek, !!cc), gM = M.mCarp(gI, gG);
  const gU = M.mCarp([0.5, 0, 0, 0, 0, 0.5, 0, 0, 0, 0, cc ? 1 : 0.5, 0, 0.5, 0.5, cc ? 0 : 0.5, 1], gM); // yakın=0
  const cizN = (Pr, T, fl, u) => { for (const n of N) { if (!fl(n) || T >= n.tYut + n.sure) continue; G.ata(Pr, { uN: nes(n, T), uTur: n.tur, uBoy: (n.dokuBoy || 1), ...u }); G.vao(n.vao); gl.drawArrays(gl.TRIANGLES, 0, n.n); } };
  let kn = 0, bas = null;
  const ciz = (T, ts) => {
    const dl = delikYolu(T), [goz, hedef, fov] = kam(T), uG = M.mBak(goz, hedef, [0, 1, 0]), uI = M.mBakis(fov * Math.PI / 180, W / H, 0.02 * olcek, G.tersZ), uGI = M.mCarp(uI, uG);
    K.ata('uG', uG).ata('uI', uI).ata('uGI', uGI).ata('uGIt', M.mTers(uGI)).ata('uGI0', uGI).ata('uKam', [...goz, 0.02 * olcek]).ata('uEkran', [W, H, 1 / W, 1 / H]).ata('uZaman', [T, T, ts, kn++]).ata('uGunes', [...GUN, 0.005]).ata('uGunesI', [8, 5.9, 3.9, 0]).ata('uDelik', dl).ata('uDisk', [...disk, 1]).yukle();
    const or = { uGolge: gd, uGM: gU, uOlcek: olcek, uDelikN: dl };
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true); gl.depthFunc(gl.LESS); G.bagla(gh); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); cizN(P.golge, T, n => n.tur !== 0, { uGMc: gM, uDelikN: dl }); gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, ms.f); gl.viewport(0, 0, W, H); gl.clearDepth(G.tersZ ? 0 : 1); gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT); gl.depthFunc(gl.ALWAYS); G.gecis(P.zemin, or); gl.depthFunc(G.tersZ ? gl.GREATER : gl.LESS);
    G.olc('kati', () => cizN(P.kati, T, n => n.tur !== 0, or));
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); G.olc('cam', () => cizN(P.cam, T, n => n.tur === 0, or)); gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, ms.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, coz.f); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST);
    G.gecis(P.delik, { uRenk: renk, uDer: der }, h2);
    G.gecis(P.kucult, { uA: renk2, uD: [2 / W, 0], uE: 1.2 }, B1[0]); G.gecis(P.kucult, { uA: B1[0].doku, uD: [0, 4 / H], uE: 0 }, B1[1]); G.gecis(P.kucult, { uA: B1[1].doku, uD: [8 / W, 0], uE: 0 }, B2[0]); G.gecis(P.kucult, { uA: B2[0].doku, uD: [0, 16 / H], uE: 0 }, B2[1]);
    G.gecis(P.son, { uA: renk2, uB1: B1[1].doku, uB2: B2[1].doku }, null); G.olcTopla();
  };
  if (olcum) return denetle({ G, gl, N, nes, delikYolu, K, disk });
  G.olcAcik = true; let rap = 0;
  const kare = (t) => { bas ??= t; const s = (t - bas) / 1000, T = suT(s); ciz(T, s); if (s > 2) rap = JSON.stringify(Object.fromEntries(Object.entries(G.sureler).map(([k, v]) => [k, +v.en_az.toFixed(3)]))); window.durum = { gpu: rap, cap_m: delikYolu(T)[3] * 2, yutulan: N.filter(n => T > n.tYut + n.sure).length, T: +T.toFixed(3) }; window.hazir = true; requestAnimationFrame(kare); };
  requestAnimationFrame(kare); return { G, N, K, P, ciz };
}

// Süreklilik denetimi: köşeleri sık T adımlarında hesaplatıp ikinci farka (hız sıçraması) bakar. Sonuç window.durum içinde.
function denetle({ G, gl, N, nes, delikYolu, K, disk }) {
  const P = G.program({ ad: 'denet', vs: NVS.replace('uGI*vec4(p,1.)', 'vec4(0)'), fs: 'out vec4 o; void main(){o=vec4(1);}', cikti: ['vP', 'vN', 'vI'] }), adet = 700, h = 1 / 240, sonuc = {};
  K.ata('uDisk', [...disk, 1]); const tf = gl.createTransformFeedback(), b = gl.createBuffer(); gl.bindBuffer(gl.TRANSFORM_FEEDBACK_BUFFER, b); gl.bufferData(gl.TRANSFORM_FEEDBACK_BUFFER, adet * 36, gl.STREAM_READ);
  for (const n of N) {
    const v = gl.createVertexArray(), kat = Math.floor(n.n / adet); alt = new Float32Array(adet * 20); for (let i = 0; i < adet; i++) for (let k = 0; k < 20; k++) alt[i * 20 + k] = n.yapi.v[i * kat * 20 + k]; G.vao(v); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, alt, gl.STATIC_DRAW); [[3, 0], [3, 3], [3, 6], [3, 9], [4, 12], [4, 16]].forEach(([c, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, c, gl.FLOAT, false, 80, o * 4); });
    const al = (T) => { K.ata('uZaman', [T, T, 0, 0]).yukle(); G.ata(P, { uN: nes(n, T), uTur: n.tur, uDelikN: delikYolu(T) }); G.vao(v); gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, tf); gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, b); gl.enable(gl.RASTERIZER_DISCARD); gl.beginTransformFeedback(gl.POINTS); gl.drawArrays(gl.POINTS, 0, adet); gl.endTransformFeedback(); gl.disable(gl.RASTERIZER_DISCARD); gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, null); const r = new Float32Array(adet * 9); gl.bindBuffer(gl.TRANSFORM_FEEDBACK_BUFFER, b); gl.getBufferSubData(gl.TRANSFORM_FEEDBACK_BUFFER, 0, r); gl.bindBuffer(gl.TRANSFORM_FEEDBACK_BUFFER, null); return r; };
    n.yokMu = (d, k) => { const q = delikYolu(simT); return Math.hypot(d[k] - q[0], d[k + 1] - q[1], d[k + 2] - q[2]) < 0.05 * q[3]; }; let simT = 0, a = null, c = null, adim = [0], bozuk = 0, buyuk = [], nk = 0; const R = n.dl[3];
    for (let T = n.tYut - 0.8; T < n.tYut + n.sure; T += h) { simT = T; const d = al(T); if (a) for (let i = 0; i < adet; i++) { const k = i * 9; if (!(Math.abs(d[k]) < 1e4) || !(Math.abs(d[k + 3]) < 1e4)) bozuk++; if (n.yokMu(d, k)) continue; const x = Math.hypot(d[k] - c[k], d[k + 1] - c[k + 1], d[k + 2] - c[k + 2]) / R, y = Math.hypot(d[k] - 2 * c[k] + a[k], d[k + 1] - 2 * c[k + 1] + a[k + 1], d[k + 2] - 2 * c[k + 2] + a[k + 2]) / R; adim[0] = Math.max(adim[0], x); if (y > 0.05) buyuk.push([+((T - n.tYut) / n.sure).toFixed(3), i, +y.toFixed(3)]); const nl = Math.hypot(d[k + 3], d[k + 4], d[k + 5]); if (Math.abs(nl - 1) > 0.05) nk++; } a = c; c = d; }
    buyuk.sort((p, q) => q[2] - p[2]); sonuc[n.ad] = { enBuyukAdim_R: +adim[0].toFixed(3), nan: bozuk, normalBozuk: nk, sicrama: buyuk.length, ilk: JSON.stringify(buyuk.slice(0, 5)) };
  }
  window.durum = { cap_m: 0, yutulan: 0, ...sonuc }; window.hazir = true;
}
