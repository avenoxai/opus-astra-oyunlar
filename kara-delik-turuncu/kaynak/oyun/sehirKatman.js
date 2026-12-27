// Şehir katmanı: arazi, uzak binalar, rıhtım (uzak düzen) + bahçenin arkasındaki sokak ve zemin (katı düzen).
import { parca } from '../cekirdek/gl.js'; import * as M from '../cekirdek/mat.js'; import { katiSehirKur } from '../cekirdek/kati.js';
import { sehirAc, araziYap, uzakYap, rihtimYap, meydanYap, yakinSadeYap, UZAK_DUZEN } from '../sehir/uzak.js'; import { yakinYap } from '../sehir/yakin.js'; import { KATI_DUZEN } from '../sehir/kati.js'; import '../sehir/golge.js'; import { haritaKur } from '../sehir/harita.js'; import { dumanKur } from '../sehir/duman.js'; import '../sehir/dalgaIsik.js'; import { MALZEME_NO as MN } from '../doku/liste.js'; import veri from '../veri/sehir.bin'; import { sehirYutKur, PARCA_DUZEN, BINA_GLSL } from './sehirYut.js';
const giris = (D) => D.alan.map(([ad, n], i) => `layout(location=${i}) in ${n > 1 ? 'vec' + n : 'float'} ${ad};`).join('\n');
const VS_UZAK = `#include <Kare>
#include <ortak>
#include <yerEgri>
#include <dalgaIsik>
#ifdef PARCA
${giris(PARCA_DUZEN)}
#else
${giris(UZAK_DUZEN)}
#endif
#ifdef YUTULUR
${BINA_GLSL}
#endif
#ifdef CIZM
uniform mat4 uCizM;
#endif
out vec3 vP;out vec3 vY;out vec2 vUv;flat out vec2 vBoy;out vec3 vN;out vec4 vR;flat out int vT;flat out vec2 vO;out vec4 vSimdi;out vec4 vOnce;out float vIsi;flat out vec4 vYk;flat out float vMavi;out vec2 vKs; // vYk: yutulma yaşı 0..1 (yoksa -1), kopup gittiği yol / R (ağaçta -1), levha rastgelesi, yüz (0 ön 1 arka 2 kırık kenar); vKs: levha içi konum
void main(){vec3 p=aKonum,n=aNormal.xyz/127.,pE=p;vIsi=0.;vYk=vec4(-1,0,0,0);vMavi=0.;vKs=vec2(.5);
#ifdef YUTULUR
int no=int(aNesne+.5);if(no!=65535){int tur;Nesne o=binaOku(no,tur);if(uZaman.x>=o.tYut){vec4 dl=uDelik,dE=uDelikE;vec3 dk=uDisk.xyz;if(ikinciMi){dl=uDelik2;dE=uDelik2E;dk=uDisk2.xyz;}
#ifdef PARCA
vec3 cc=aMerkez,ee=normalize(aEksen.xyz+vec3(0,1e-3,0));float r0=aEksen.w/256.+.5;
#else
if(o.bayrak>.5){gl_Position=vec4(0,0,-2,1);return;} vec3 cc=o.konum,ee=vec3(0,1,0);float r0=o.tohum;
#endif
vec4 z=vec4(r0,fract(r0*37.31+cc.x*.137),fract(r0*91.7+cc.y*.731),fract(r0*53.1+cc.z*.413));float yok=0.,i2,y2;vec3 nE=n;yut(p,n,cc,ee,z,tur,o,uZaman.x,dl,dk,vIsi,yok);if(yok>.5){gl_Position=vec4(0,0,-2,1);return;}
#ifdef PARCA
{int id=gl_VertexID%24,ks=id&3;vKs=id<8?vec2(ks==1||ks==2?1.:0.,ks>1?1.:0.):vec2(.5,ks>1?1.:0.);float yl=length(yutK(cc,cc,ee,z,tur,o,uZaman.x,dl,dk)-cc)/max(o.delikR,1.);vYk=vec4((uZaman.x-o.tYut)/o.sure,tur==7?-1.:yl,z.x,id<4?0.:id<8?1.:2.);vMavi=ikinciMi?1.:0.;}
#endif
#ifndef CIZM
if(uZaman.y>=o.tYut)yut(pE,nE,cc,ee,z,tur,o,uZaman.y,dE,dk,i2,y2);
#endif
}
#ifdef PARCA
else{gl_Position=vec4(0,0,-2,1);return;}
#endif
}
#endif
vP=p;vY=aKonum;vUv=aUv/100.;vBoy=aBoy/100.;vN=n;vT=int(aNormal.w);vR=aRenk;vO=aOzel;
#ifdef CIZM
gl_Position=uCizM*vec4(p,1.);vSimdi=vOnce=vec4(1);
#else
if(dalgaVar()){p=dalgaEgri(p,dalgaHal(p.xz).x);pE=dalgaEgri(pE,dalgaOnce(pE.xz));}else{p=yerEgri(p);pE=yerEgri(pE);}vP=p;gl_Position=uGI*vec4(p,1.);vSimdi=uGI0*vec4(p,1.);vOnce=uGIe*vec4(pE,1.);
#endif
}`;
const FS_UZAK_BAS = `#include <Kare>
#include <ortak>
#include <sehirCephe>
#include <dalgaIsik>
#ifdef ZEMIN
#include <zeminKes>
#endif
in vec3 vP;in vec3 vY;in vec2 vUv;flat in vec2 vBoy;in vec3 vN;in vec4 vR;flat in int vT;flat in vec2 vO;in vec4 vSimdi;in vec4 vOnce;in float vIsi;flat in vec4 vYk;flat in float vMavi;in vec2 vKs;
void yuz(out vec3 N,out vec3 alb,out float p,out float m,out vec3 isik,out float ao){N=normalize(vN);vec3 V=normalize(uKam.xyz-vP);sehirYuzey(vT,vUv,vBoy,vO,vR.rgb*vR.rgb,vR.a,vY,V,uGunesI.w,N,alb,p,m,isik);if(vT<3)alb=mix(alb,vec3(dot(alb,vec3(.30,.55,.15)))*vec3(.94,1.,1.10),.42*aksamI());ao=vT==0?mix(.55,1.,smoothstep(0.,9.,vUv.y-3.)):vT==7?.88:1.;if(vT==10){alb=vec3(.215,.205,.19)*(.75+.5*fbm(vP.xz*.11,3));isik=alb*harIsik(vP.xz,dFdx(vP.xz),dFdy(vP.xz))*aksamI()*isikGuc();}
if(dalgaVar())dalgaYuz(vP,vY.xz,vT==0||vT==9||vT==3?vUv.y-3.:vT==1||vT==2||vT==4?11.:vT==5?5.:0.,vT==7?.5:fract(vO.x*.0173+.2),parlaklik(shIsik(uSH,vec3(0,1,0))),N,alb,isik);
#ifdef YUTULUR
if(vYk.x>=0.){float T=uZaman.x,tt=floor(T*19.);if(vT==0||vT==9)isik*=step(vYk.x,.05+.10*vYk.z)*step(.45,h12(vec2(tt,vYk.z*91.)));vec2 kw=max(fwidth(vKs),1e-4)*1.5,ku=min(vKs,1.-vKs)/kw;float bu=vYk.w>1.5?.6:1.-smoothstep(.10,.42,max(kw.x,kw.y)),ke=(vYk.w>1.5?1.:1.-smoothstep(.35,1.,min(ku.x,ku.y)))*mix(.22,1.,bu);float kop=vYk.y<0.?0.:smoothstep(.03,.22,vYk.y)*(1.-smoothstep(.5,1.7,vYk.y)),kv=kop*(.35+.65*vYk.z),gc=uGunesI.w;
{vec3 kk=mix(vec3(1.,.14,.015),vec3(1.,.36,.08),kv*ke);isik+=mix(kk,mix(vec3(.05,.17,.38),vec3(.24,.42,.58),kv*ke),vMavi)*kv*(ke*1.7+.03*step(.5,vYk.w))*mix(.8,1.,gc);}float kvl=step(.955,h12(vec2(floor(T*23.),vYk.z*57.+.3)))*kop;isik+=vec3(.55,.80,1.5)*kvl*(ke*9.+.05);alb*=mix(1.,.26,smoothstep(.10,1.1,vYk.y))*(vT==5?mix(1.,.4,vYk.x):1.);p=max(p,.8);
// kızgın levha: gövde koyu kor, çatlaklar ve kenar parlak (düz sarı kâğıt gibi yanmaz)
float q2=vIsi*vIsi,ct=(1.-smoothstep(.0,.055,abs(gur(vKs*vec2(5.,4.)+vYk.z*61.)-.5)))*bu;vec3 kz=mix(vec3(1.,.24,.035),vec3(1.,.50,.17),smoothstep(.35,1.,vIsi));kz=mix(kz,mix(vec3(.10,.34,.80),vec3(.42,.70,.92),smoothstep(.35,1.,vIsi)),vMavi);isik+=kz*q2*(.055+1.2*ct+(vYk.w>.5?.45:2.4)*ke);}
else if((vT==0||vT==9)&&uGunes.y<.06){float dy=length(vY.xz-uDelik.xz)/uDelik.w;if(dy<3.2&&uDelik.w>8.){float h=fract(vO.x*.31831+floor(vUv.y/3.)*.37);isik*=max(smoothstep(1.5+h,1.9+h,dy),step(.80,h12(vec2(floor(uZaman.x*15.),h))));}
if(uDelik2.w>0.){float d2=length(vY.xz-uDelik2.xz)/max(uDelik2.w,12.);if(d2<3.2){float h=fract(vO.x*.31831+floor(vUv.y/3.)*.37);isik*=max(smoothstep(1.5+h,1.9+h,d2),step(.80,h12(vec2(floor(uZaman.x*15.),h+3.))));}}}
#endif
if(vYk.x<0.)isik+=mix(vec3(0),mix(vec3(1.,.30,.045),vec3(1.,.70,.36),smoothstep(.35,1.,vIsi)),smoothstep(0.,.25,vIsi))*vIsi*vIsi*14.;}`;
// Kıyı meydanı: yakında gerçek taş dokusu, uzakta ortalama renk; üstünde kuşak, yama, leke, su birikintisi, rögar, ızgara
const MEYDAN = `
#ifdef ZEMIN
#include <doku>
void meydan(vec3 P,out vec3 N,out vec3 a,out float pu,out float ao,out vec3 isik){
 vec2 x=P.xz,dx=dFdx(x),dy=dFdy(x),q=vec2(dot(x,vec2(.93969,.34202)),dot(x,vec2(-.34202,.93969)));float pb=max(length(dx),length(dy)),px=sqrt(length(dx)*length(dy))+1e-4,yk;vec3 nt;const int A=${MN.arnavut};
 dokuOkuT(A,x,dx,dy,a,nt,pu,ao,yk);float u=smoothstep(.014,.060,pb);vec3 or=textureLod(uDokuA,vec3(.5,.5,float(A)),14.).rgb;or*=or;a=mix(a,or,u);nt=normalize(mix(nt,vec3(0,0,1),u));ao=mix(ao,.92,u);pu=mix(pu,.74,u);a*=vec3(.62,.60,.57);
 float l1=fbm(x*.075,4),l2=fbm(x*.42+9.,3),l3=gur(x*2.3);a*=mix(.62,1.28,l1)*mix(.80,1.16,l2)*mix(1.,.86+.26*l3,1.-smoothstep(.1,.6,pb)); // büyük lekeler
 vec2 k=fract(q/vec2(11.5,8.4))*vec2(11.5,8.4);float ks=max(kapl(k.x,.0,.55,px),kapl(k.y,.0,.55,px));vec3 ksr=vec3(.40,.375,.33)*(.8+.35*l3);a=mix(a,ksr,ks*.62);nt=normalize(mix(nt,vec3(0,0,1),ks*.8));
 vec2 yh=floor(q/vec2(3.7,2.6)+3.);float ya=step(.90,h12(yh));a=mix(a,vec3(.085,.085,.088)*(.8+.5*l3),ya*.85);nt=normalize(mix(nt,vec3(0,0,1),ya*.9)); // asfalt yama
 float iz=kapl(abs(q.y+22.+1.6*sin(q.x*.05))-.8,-.14,.14,px)*(.4+.6*l2);a*=1.-.35*iz;
 vec2 rh=floor(q/15.),rc=(rh+.25+.5*h22(rh+4.))*15.;float rr=length(q-rc),rk=1.-smoothstep(.36-px,.36+px,rr);vec3 ro=vec3(.085,.08,.075)*(.7+.6*step(.5,fract(rr*13.))*(1.-smoothstep(.01,.04,pb)));a=mix(a,ro,rk);a=mix(a,vec3(.30,.29,.27),(1.-smoothstep(.07,.07+px,abs(rr-.45)))*.8);
 float iz2=kapl(q.y+4.2,-.13,.13,px);a=mix(a,vec3(.05)*mix(step(.4,fract(q.x*9.)),.5,smoothstep(.02,.07,pb)),iz2*.8); // yağmur ızgarası
 vec2 yp=floor(x*3.1);vec4 yr=vec4(h22(yp),h22(yp+7.));float yy=step(.955,yr.x)*(1.-smoothstep(.10,.16,length((fract(x*3.1)-.5-(yr.yz-.5)*.5)*vec2(1.,1.5))))*(1.-smoothstep(.05,.25,pb));a=mix(a,mix(vec3(.42,.17,.03),vec3(.40,.30,.05),yr.w),yy*.85);
 float su=smoothstep(.605,.665,fbm(x*.13+41.,4)+.10*(yk-.5)*(1.-u)),is=smoothstep(.50,.63,fbm(x*.13+41.,4));a*=1.-.42*is;pu=mix(pu,.42,is*.7);a*=1.-.35*su;pu=mix(pu,.055,su);nt=normalize(mix(nt,vec3(0,0,1),su)); // ıslak alan ve birikinti
 N=normalize(vec3(nt.x,nt.z,nt.y));isik=a*harIsik(x,dx,dy)*aksamI()*isikGuc();}
#endif
`;
const FS_UZAK_G = `${FS_UZAK_BAS}
#include <gpaket>
${MEYDAN}
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;layout(location=2) out vec3 o2;layout(location=3) out vec2 o3;
void main(){
#ifdef ZEMIN
bool my=vT==10;vec3 zN;float zK=1.,zI=0.;int zH=zeminKes(vP,my?vP.xz:vUv,my?vec4(dFdx(vP.xz),dFdy(vP.xz)):vec4(1),my?vec4(dFdx(vP.xz),dFdy(vP.xz)):vec4(0),my?2:0,zN,zK,zI);if(zH<0)discard;
#endif
vec3 N,a,i;float p,m,ao;
#ifdef ZEMIN
if(my){m=0.;meydan(vP,N,a,p,ao,i);if(uDalga.z>=0.)dalgaYuz(vP,vP.xz,0.,.5,parlaklik(shIsik(uSH,vec3(0,1,0))),N,a,i);}else
#endif
yuz(N,a,p,m,i,ao);
#ifdef ZEMIN
if(zH==1){N=zN;a=mix(my?vec3(.20,.19,.18):a*.9,vec3(.15,.10,.065),smoothstep(.0,.5,zI))*zK;ao=mix(.9,.45,zI);p=.92;i=vec3(0);}else if(zH==2){a=vec3(.15,.10,.065)*(.7+.6*gur(vP.xz*(my?2.:.2)));ao*=.7;p=.95;i=vec3(0);}
#endif
vec3 dN=dFdx(N),dM=dFdy(N);float v=min(dot(dN,dN)+dot(dM,dM),.5);p=sqrt(clamp(p*p+v*.35,0.,1.));
o0=vec4(sqrt(clamp(a,0.,1.)),ao);o1=gPaketB(N,p,m,vT==5?.25:0.);o2=i;o3=(vSimdi.xy/vSimdi.w-vOnce.xy/vOnce.w)*.5;}`;
const FS_UZAK_KUP = `${FS_UZAK_BAS}
#include <golge>
#include <gok>
out vec4 o;uniform vec4 uKupMerkez;
void main(){vec3 N,a,i;float p,m,ao;yuz(N,a,p,m,i,ao);vec3 V=normalize(uKupMerkez.xyz-vP);if(vT==5)N=normalize(N+V*.2);vec3 r=isikla(N,V,uGunes.xyz,a,vec3(.04),max(p,.4))*uGunesI.rgb*golgeUcuz(vP,N)+a*shIsik(uSH,N)*ao+i;o=vec4(hava(r,uKupMerkez.xyz,vP),1./max(distance(vP,uKupMerkez.xyz),1e-4));}`;

export async function sehirKatmanKur(Mo, { telefon }) {
  const { G, D } = Mo, gl = G.gl, V = await sehirAc(veri), S = { V, gece: true };
  const orgu = (o, Dz) => { const vao = gl.createVertexArray(); G.vao(vao); const v = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, v); gl.bufferData(gl.ARRAY_BUFFER, o.kose, gl.STATIC_DRAW); Dz.alan.forEach(([ad, n, tip, nor, of], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl[tip], nor, Dz.bayt, of); }); const e = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, o.dizin, gl.STATIC_DRAW); G.vao(null); return { vao, n: o.dizin.length, o }; };
  const arazi = orgu(araziYap(V), UZAK_DUZEN), uzak = orgu(uzakYap(V, 0, telefon), UZAK_DUZEN), rihtim = orgu(rihtimYap(V), UZAK_DUZEN), meydan = orgu(meydanYap(V), UZAK_DUZEN), ayr = orgu(uzak.o.ayrinti, UZAK_DUZEN); const ilk = D.n, yk = yakinYap(V, ilk), yakin = orgu(yk, KATI_DUZEN), sade = orgu(yakinSadeYap(yk), UZAK_DUZEN), har = S.harita = haritaKur(G, V, { telefon }), dum = S.duman = dumanKur(G, uzak.o, { telefon }); S.yakin = yk; S.uzak = uzak.o; S.nesneler = [];
  for (const n of yk.nesneler) S.nesneler.push(D.hamNesne([n.x, n.y - n.h / 2, n.z])); while (D.n < ilk + yk.nesneler.length + 4) S.nesneler.push(D.hamNesne([0, 0, 0]));
  const PY = katiSehirKur(G), PU = { g: G.program({ ad: 'uzak G', vs: VS_UZAK, fs: FS_UZAK_G, tanim: { ZEMIN: true } }), sg: G.program({ ad: 'sade G', vs: VS_UZAK, fs: FS_UZAK_G }), sgolge: G.program({ ad: 'sade gölge', vs: VS_UZAK, fs: 'void main(){}', tanim: { CIZM: true } }), kup: G.program({ ad: 'uzak küp', vs: VS_UZAK, fs: FS_UZAK_KUP, tanim: { CIZM: true } }),
    bg: G.program({ ad: 'bina G', vs: VS_UZAK, fs: FS_UZAK_G, tanim: { YUTULUR: true } }), bkup: G.program({ ad: 'bina küp', vs: VS_UZAK, fs: FS_UZAK_KUP, tanim: { CIZM: true, YUTULUR: true } }), bgolge: G.program({ ad: 'bina gölge', vs: VS_UZAK, fs: 'void main(){}', tanim: { CIZM: true, YUTULUR: true } }),
    pg: G.program({ ad: 'panel G', vs: VS_UZAK, fs: FS_UZAK_G, tanim: { YUTULUR: true, PARCA: true } }), pgolge: G.program({ ad: 'panel gölge', vs: VS_UZAK, fs: 'void main(){}', tanim: { CIZM: true, YUTULUR: true, PARCA: true } }) };
  const Yu = S.yut = sehirYutKur(G, uzak.o, { telefon }); S.kare = (T) => { har.pisir(); Yu.hazirla(T); };
  S.programlar = [...Object.values(PY), ...Object.values(PU), ...har.programlar, ...dum.programlar];
  const tum = (P, m, u) => { G.ata(P, u); G.vao(m.vao); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_INT, 0); D.ucgen += m.n / 3; D.cizim++; };
  // [bas,son) aralıkları: bitişikler tek çizimde birleşir
  const aralik = (P, m, u, liste) => { if (!liste.length) return; G.ata(P, u); G.vao(m.vao); let bas = -1, son = -1; const at = () => { if (son > bas) { gl.drawElements(gl.TRIANGLES, son - bas, gl.UNSIGNED_INT, bas * 4); D.ucgen += (son - bas) / 3; S.ucgen[S.gecis] += (son - bas) / 3; D.cizim++; } }; for (const p of liste) { if (p[0] === son) son = p[1]; else { at(); bas = p[0]; son = p[1]; } } at(); };
  S.ucgen = { golge: 0, G: 0, kup: 0 }; S.gecis = 'G'; const say = (n) => { D.ucgen += n; S.ucgen[S.gecis] += n; };
  const seri = (p) => [p.bas, p.son], bk = (p, g) => Math.hypot(p.x - g[0], p.y - g[1], p.z - g[2]); let kareSon = -1; const sifirla = (Mo) => { if (kareSon !== Mo.kareNo) { kareSon = Mo.kareNo; S.sonUcgen = { ...S.ucgen }; S.ucgen.golge = S.ucgen.G = S.ucgen.kup = 0; } };
  // yakın sokak binaları: uzakta sade kutu, yakında gerçek cephe; yutulurken hep gerçek
  const yb = yk.nesneler.map((n, i) => ({ ...n, sade: sade.o.parca[i], N: S.nesneler[i] })), ek = [{ x: 0, y: 1, z: -20, r: 125, bas: yk.araliklar.zemin[0], son: yk.araliklar.zemin[1] }, { x: 0, y: 4, z: -20, r: 125, tel: true, bas: yk.araliklar.tel[0], son: yk.araliklar.tel[1] }];
  const yakinSec = (T, sec) => { const A = [], B = []; for (const n of yb) { if (T >= n.N.tYut + n.N.sure) continue; const s = T >= n.N.tYut ? 2 : sec(n); if (s === 2) A.push(seri(n)); else if (s === 1) B.push(seri(n.sade)); } for (const n of ek) { const s = sec(n); if (s === 2 || (s === 1 && !n.tel)) A.push(seri(n)); } return [A, B]; };
  S.katman = {
    golge(Mo, k, i, c) { if (!i) har.kare(k); sifirla(Mo); S.gecis = 'golge'; if (k.gunes.yon[1] < -0.03 || c.r > 1900) return; const T = k.T, ic = (p) => { const x = c.gm[0] * p.x + c.gm[4] * p.y + c.gm[8] * p.z + c.gm[12], y = c.gm[1] * p.x + c.gm[5] * p.y + c.gm[9] * p.z + c.gm[13]; return Math.abs(x) < c.r + p.r && Math.abs(y) < c.r + p.r; };
      if (i >= 1 || c.r > 9) { const [A, B] = yakinSec(T, (n) => !ic(n) ? 0 : c.tx > 0.05 ? 1 : 2); aralik(PY.golge, yakin, { ...Mo.ortak, uCizM: c.cm }, A); aralik(PU.sgolge, sade, { uCizM: c.cm }, B); }
      if (c.tx < 0.14 && c.r > 6) say(har.araclar.ciz(har.araclar.P.golge, { ...(Mo.uZemin || {}), uCizM: c.cm }, ic)); if (Yu.cizim.length) say(Yu.ciz(PU.pgolge, { uCizM: c.cm, uBina: Yu.doku })); if (c.r > 45) { const L = uzak.o.parca.filter(ic), u = { uCizM: c.cm, uBina: Yu.doku }; aralik(PU.bgolge, uzak, u, L.map(seri)); if (c.tx < 0.35) aralik(PU.bgolge, ayr, u, L.filter(p => p.sonA > p.basA && bk(p, k.kam.goz) < 420 + p.r).map(p => [p.basA, p.sonA])); } },
    gtampon(Mo, k) { S.gecis = 'G'; const pl = Mo.duzlem, g = k.kam.goz, T = k.T, hu = har.uniform, gor = (p) => { for (const d of pl) if (d[0] * p.x + d[1] * p.y + d[2] * p.z + d[3] < -p.r) return false; return true; }, zu = { ...Mo.ortak, ...(Mo.uZemin || {}), ...hu }, bu = { uBina: Yu.doku, ...hu }, pk = Mo.H / (2 * Math.tan(k.kam.fov / 2));
      const [A, B] = yakinSec(T, (n) => !gor(n) ? 0 : pk / Math.max(1, bk(n, g) - n.r) < 6.5 ? 1 : 2); aralik(PY.g, yakin, { ...Mo.ortak, uSil: Mo.uSil }, A); aralik(PU.sg, sade, hu, B);
      say(Yu.ciz(PU.pg, bu)); const L = uzak.o.parca.filter(gor); aralik(PU.bg, uzak, bu, L.map(seri)); aralik(PU.bg, ayr, bu, L.filter(p => p.sonA > p.basA && bk(p, g) - p.r < 230 * pk / 1100).map(p => [p.basA, p.sonA]));
      say(har.araclar.ciz(har.araclar.P.g, zu, (p) => bk(p, g) - p.r < 330 * pk / 1100 && gor(p)));
      aralik(PU.g, meydan, zu, [[0, meydan.n]]); aralik(PU.g, rihtim, zu, [[0, rihtim.n]]); aralik(PU.g, arazi, zu, arazi.o.parca.filter(gor).map(seri)); },
    kup(Mo, k, cm, mk, H, eksen) { S.gecis = 'kup'; const R = k.delik.R, en = Math.min(1800, Math.max(1300, R * 9)), u = { ...Mo.golgeU, ...Mo.uGok, ...(Mo.uZemin || {}), ...har.uniform, uBina: Yu.doku, uCizM: cm, uKupMerkez: mk }, yon = (p) => { const x = [p.x - mk[0], p.y - mk[1], p.z - mk[2]], z = M.nokta(x, eksen); if (z < -p.r) return false; return Math.sqrt(Math.max(0, x[0] * x[0] + x[1] * x[1] + x[2] * x[2] - z * z)) < z * 1.42 + p.r * 1.8; };
      const [A, B] = yakinSec(k.T, (n) => !yon(n) ? 0 : R > 6 || bk(n, mk) > n.r * 2.2 + 6 ? 1 : 2); aralik(PY.kup, yakin, { ...Mo.ortak, ...u }, A); aralik(PU.kup, sade, u, B); aralik(PU.kup, arazi, u, arazi.o.parca.filter(yon).map(seri)); aralik(PU.kup, meydan, u, [[0, meydan.n]]); aralik(PU.kup, rihtim, u, [[0, rihtim.n]]); aralik(PU.bkup, uzak, u, uzak.o.parca.filter(p => bk(p, mk) - p.r < en && yon(p)).map(seri)); },
    // gece ışıkları sudan önce ışık tamponuna eklenir; kopya yenilenir ki deniz de yansıtsın
    su(Mo, k) { const d = dum.ciz(Mo, k, Yu.doku, har.uniform), i = har.ciz(Mo, k); if (i) Mo.kopyala(); if (i || d) { Mo.zAcik(); G.bagla(Mo.H_.ileri); } },
  };
  return S;
}
