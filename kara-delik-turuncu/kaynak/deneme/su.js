// Deniz deneme sayfası: basit opak sahne (rıhtım, kule, vapur, karşı kıyı) + su. Saniye başına bir sahne; robot --kareler 0.6,1.6,... ile alır.
import { glKur } from '../cekirdek/gl.js'; import { kareKur } from '../cekirdek/kare.js'; import * as M from '../cekirdek/mat.js'; import { suKur, kiyiYap } from '../su/su.js';
const GOK = `
uniform float uBul;
vec3 gokRenk(vec3 r,bool ay){ vec3 L=uGunes.xyz; float gece=uGunesI.w,y=max(r.y,0.),c=max(dot(r,L),0.); vec3 u=mix(vec3(1.05,.62,.34),vec3(.62,.66,.74),smoothstep(1.,-.6,dot(normalize(r.xz+1e-5),normalize(L.xz)))); 
  vec3 g=mix(u*.95,vec3(.15,.27,.52),1.-exp(-y*5.)); g=mix(g,vec3(.09,.17,.38),smoothstep(.3,1.,y)); g+=vec3(1.4,.75,.32)*(pow(c,12.)*.55+pow(c,120.)*1.6);
  float b=0.; if(uBul>0.&&r.y>.0){ vec2 p=r.xz/(r.y+.12); float f=fbm(p*vec2(.9,1.6)+3.,6); b=smoothstep(.50,.78,f)*smoothstep(.0,.10,r.y); g=mix(g,vec3(1.25,.80,.55)*(.55+1.2*pow(c,4.))+vec3(.1,.12,.2),b*.8); }
  vec3 n=mix(vec3(.030,.022,.026),vec3(.004,.007,.018),1.-exp(-y*6.))+b*vec3(.006,.006,.009); return mix(g,n,gece); }
`;
const SAHNE_FS = `#include <Kare>
#include <ortak>
#include <derinlik>
#include <suIslak>
${GOK}
in vec2 vUv; out vec4 o; float tH; vec3 nH; int mH;
void kutu(vec3 p,vec3 y,vec3 c,vec3 b,float a,int m){ vec3 q=p-c; q.xz=don(a)*q.xz; vec3 d=y; d.xz=don(a)*d.xz; vec3 iv=1./d,t1=(-b-q)*iv,t2=(b-q)*iv,mn=min(t1,t2),mx=max(t1,t2); float n=max(max(mn.x,mn.y),mn.z),f=min(min(mx.x,mx.y),mx.z); if(n<f&&n>0.&&n<tH){ tH=n; vec3 s=step(vec3(n-1e-4),mn)*-sign(d); s.xz=don(-a)*s.xz; nH=normalize(s); mH=m; } }
void main(){ vec3 y=pikselYon(vUv),p=uKam.xyz; tH=1e9; mH=0; nH=vec3(0,1,0);
  kutu(p,y,vec3(30.,-5.,-20.),vec3(30.,5.,38.),0.,1); // rıhtım
  { float t=(-1.6-p.y+.25*p.x)/(y.y-.25*y.x); vec3 q=p+y*t; if(t>0.&&t<tH&&q.z>21.&&q.x>-30.){ tH=t; mH=2; nH=normalize(vec3(-.25,1.,0)); } t=(-1.6-p.y+.25*p.x-1.5*(21.-p.z))/(y.y-.25*y.x-1.5*y.z); q=p+y*t; if(t>0.&&t<tH&&q.z>17.&&q.z<=21.&&q.x>-30.){ tH=t; mH=2; nH=normalize(vec3(-.25,1.,-1.5)); } } // çakıl plaj
  vec3 K=vec3(-190.,0.,-40.); kutu(p,y,K+vec3(0,2,0),vec3(16.,5.,12.),.3,3); // kule kaidesi
  { vec3 q=p-K; float a=dot(y.xz,y.xz),b=dot(q.xz,y.xz),c=dot(q.xz,q.xz)-49.,h=b*b-a*c; if(h>0.){ float t=(-b-sqrt(h))/a; float yy=q.y+y.y*t; if(t>0.&&t<tH&&yy>5.&&yy<34.){ tH=t; mH=4; nH=vec3(normalize((q+y*t).xz),0.).xzy; } }
    for(int i=0;i<6;i++){ float r=7.6-float(i)*1.3; kutu(p,y,K+vec3(0,35.+float(i)*2.,0),vec3(r*.8,1.,r*.8),float(i)*.5,4); } }
  vec3 V=vec3(-120.,-1.2,48.); float va=.5; kutu(p,y,V+vec3(0,1.,0),vec3(24.,1.6,4.8),va,5); kutu(p,y,V+vec3(0,3.6,0),vec3(19.,1.2,4.3),va,6); kutu(p,y,V+vec3(0,6.,0),vec3(15.,1.1,3.9),va,6); kutu(p,y,V+vec3(-3,8.6,0),vec3(1.5,2.1,1.5),va,7);
  for(int i=0;i<4;i++)kutu(p,y,vec3(-3.-float(i)*3.,-1.2,-9.-float(i)*2.),vec3(.16,1.5,.16),.2*float(i),8); // kazıklar
  if(tH>1e8){ vec3 C=vec3(0); float a=dot(y.xz,y.xz),b=dot(p.xz,y.xz),c=dot(p.xz,p.xz)-1500.*1500.; float t=(-b+sqrt(b*b-a*c))/a; vec3 q=p+y*t; float az=atan(q.z,q.x)*1500.; float h=12.+70.*smoothstep(.35,.8,fbm(vec2(az*.0014,2.),5)); float bn=floor(az/14.); h+=h12(vec2(bn,1.))*14.; if(q.y<h&&q.y>-3.){ tH=t; mH=9; nH=vec3(-normalize(q.xz),0.).xzy; } }
  if(mH==0){ vec3 g=gokRenk(y,true); float c=dot(y,uGunes.xyz); g+=uGunesI.rgb*400.*smoothstep(cos(.0052),cos(.0044),c)*(1.-uGunesI.w); if(uGunesI.w>.5)g+=step(.9985,h12(floor(vec2(atan(y.z,y.x),y.y)*420.)))*.12*max(0.,y.y*3.); o=vec4(g,1.); 
#ifdef TERS_Z
    gl_FragDepth=0.;
#else
    gl_FragDepth=1.;
#endif
    return; }
  vec3 q=p+y*tH,a=vec3(.35),e=vec3(0); float g=uGunesI.w;
  if(mH==1){ vec2 u=nH.y>.5?q.xz:vec2(q.x+q.z,q.y); vec2 b=vec2(1.2,.55); float s=mod(floor(u.y/b.y),2.); vec2 f=fract(u/b+vec2(s*.5,0.)); a=vec3(.30,.27,.23)*(.6+.7*fbm(u*3.,5))*(.35+.65*smoothstep(0.,.04,min(min(f.x,1.-f.x)*2.,min(f.y,1.-f.y)))); vec2 w=suIslak(q,uZaman.x); a=mix(a,a*.35,w.x); a=mix(a,vec3(.03,.05,.015),w.y*.8); }
  if(mH==2){ a=mix(vec3(.30,.25,.18),vec3(.12,.11,.10),h12(floor(q.xz*14.)))*(.6+.6*fbm(q.xz*9.,3)); vec2 w=suIslak(q,uZaman.x); a*=mix(1.,.4,w.x); if(q.y<-1.7)a=mix(a,vec3(.05,.08,.03),smoothstep(.4,.6,fbm(q.xz*2.,4))); }
  if(mH==3||mH==4){ a=vec3(.55,.48,.38)*(.7+.5*fbm(vec2(q.x+q.z,q.y)*.8,4)); vec2 f=fract(vec2(atan(q.z+40.,q.x+190.)*3.,q.y*.2)); float pn=step(.4,f.x)*step(f.x,.6)*step(.3,f.y)*step(f.y,.7); a*=1.-.7*pn; e=g*(vec3(1.,.62,.28)*1.1*exp(-abs(q.y-6.)*.05)+pn*vec3(4.,2.4,1.)); }
  if(mH==5){ a=q.y<-.9?vec3(.25,.03,.02):vec3(.75); } if(mH==6){ a=vec3(.82,.80,.74); vec2 f=fract(vec2(dot(q.xz,vec2(cos(-.5),-sin(-.5)))*.55,q.y*.42+.3)); float pn=step(.2,f.x)*step(f.x,.8)*step(.3,f.y)*step(f.y,.8); a=mix(a,vec3(.03),pn); e=g*pn*vec3(7.,4.6,2.2)+g*vec3(.16,.12,.08); } if(mH==7)a=vec3(.8,.25,.05); if(mH==8)a=vec3(.12,.08,.05)*(q.y<-1.2?.4:1.);
  if(mH==9){ float az=atan(q.z,q.x)*1500.; vec2 f=vec2(az/5.,q.y/3.6); a=vec3(.20,.17,.15)*(.6+.8*h12(vec2(floor(az/14.),floor(q.y/16.)))); vec2 id=floor(f),c=fract(f)-.5; e=g*step(.80,h12(id))*smoothstep(.45,.1,length(c))*mix(vec3(9.,4.6,1.6),vec3(6.,6.4,7.),step(.8,h12(id+9.)))*(.3+2.*pow(h12(id+3.),4.)); if(q.y<3.)e+=g*step(.86,h12(vec2(id.x,1.)))*vec3(26.,13.,4.)*smoothstep(.5,.2,abs(c.x)); }
  float nl=max(dot(nH,uGunes.xyz),0.); vec3 r=a*(shIsik(uSH,nH)+uGunesI.rgb*nl/PI)+e; vec3 yh=normalize(vec3(y.x,.02,y.z)); r=mix(r,gokRenk(yh,false),1.-exp(-tH/9000.*2.)); o=vec4(r,1.);
  vec4 c=uGI*vec4(q,1.); 
#ifdef TERS_Z
  gl_FragDepth=c.z/c.w;
#else
  gl_FragDepth=c.z/c.w*.5+.5;
#endif
}`;
const KUP_FS = `#include <Kare>
#include <ortak>
${GOK}
in vec2 vUv; out vec4 o; uniform int uYuz; void main(){ vec2 u=vUv*2.-1.; vec3 r=uYuz==0?vec3(1.,-u.y,-u.x):uYuz==1?vec3(-1.,-u.y,u.x):uYuz==2?vec3(u.x,1.,u.y):uYuz==3?vec3(u.x,-1.,-u.y):uYuz==4?vec3(u.x,-u.y,1.):vec3(-u.x,-u.y,-1.); r=normalize(r); r.y=abs(r.y); o=vec4(gokRenk(r,false),1.); }`;
const SON_FS = `#include <Kare>
#include <ortak>
#include <derinlik>
in vec2 vUv; out vec4 o; uniform sampler2D uR,uP; uniform float uPoz;
vec3 ton(vec3 x){ x=mat3(.842,.0423,.0423,.0784,.8784,.0784,.0792,.0792,.8791)*x; x=clamp((log2(max(x,1e-6))+12.47393)/16.5,0.,1.); vec3 a=x*x,b=a*a; x=15.5*b*a-40.14*b*x+31.96*b-6.868*a*x+.4298*a+.1191*x-.00232; x=mat3(1.1969,-.0529,-.0530,-.0980,1.1519,-.0980,-.0990,-.0989,1.1511)*x; float l=dot(x,vec3(.2126,.7152,.0722)); x=l+(x-l)*1.25; return pow(max(x,0.),vec3(1.12)); }
void main(){ vec3 c=min(textureLod(uR,vUv,0.).rgb,vec3(300.)),b=vec3(0); for(int i=2;i<7;i++){ vec2 e=exp2(float(i))*uEkran.zw*.75; vec3 s=vec3(0); for(int k=0;k<8;k++){ float a=float(k)*.785+float(i); s+=textureLod(uP,vUv+vec2(cos(a),sin(a))*e,float(i)-1.).rgb; } b+=s/8.*.2; }
  vec3 y=pikselYon(vUv); if(uDelik.w>0.){ vec3 m=uDelik.xyz-uKam.xyz; float bb=dot(m,y),d=length(m-bb*y)/uDelik.w,pz=fwidth(d); float zs=1e9; if(bb>0.){ c*=smoothstep(1.-pz,1.+pz,d); } }
  c=mix(c,b,.05)*uPoz; o=vec4(ton(c),1.); }`;
// Sahneler: kamera, bakış, güneş yüksekliği, delik
const AZ = [-0.912, 0.332], S = [
  { ad: 'kiyi 1.5m', goz: [-0.4, -0.1, 4], yon: [-0.94, -0.10, 0.342], gy: 13, fov: 44 },
  { ad: '30 m', goz: [-20, 28.4, -40], yon: [-0.72, -0.30, 0.62], gy: 9, fov: 44 },
  { ad: 'gece', goz: [-0.4, 1.4, 6], yon: [-0.985, -0.03, 0.02], gy: -12, fov: 42, gece: 1 },
  { ad: 'delik 6', goz: [-0.5, 1.6, 6], yon: [-0.96, 0.10, 0.20], gy: 11, fov: 50, delik: [-62, 25, 18, 6] },
  { ad: 'delik 60', goz: [10, 42, 10], yon: [-0.95, 0.10, 0.27], gy: 5, fov: 55, delik: [-640, 270, 180, 60] },
  { ad: 'rihtim', goz: [-0.1, 0.6, 14], yon: [-0.55, -0.50, 0.60], gy: 22, fov: 50 },
  { ad: 'girdap tepeden', goz: [-300, 150, 120], yon: [-0.92, -0.28, 0.12], gy: 14, fov: 55, delik: [-640, 230, 180, 60] },
  { ad: 'gece delik', goz: [10, 42, 10], yon: [-0.95, 0.08, 0.27], gy: -12, fov: 55, gece: 1, delik: [-640, 270, 180, 60], disk: 1 },
];
try {
  const c = document.getElementById('tuval'), W = c.width = Math.round(innerWidth * devicePixelRatio), H = c.height = Math.round(innerHeight * devicePixelRatio);
  const G = glKur(c), { gl } = G, K = kareKur(G); if (G.tersZ) G.ek.EXT_clip_control.clipControlEXT(G.ek.EXT_clip_control.LOWER_LEFT_EXT, G.ek.EXT_clip_control.ZERO_TO_ONE_EXT);
  const tel = W < H, su = suKur(G, { kalite: tel ? 0.5 : 1, hiz: tel });
  su.kiyiAta(kiyiYap(G, (x, z) => x > 0 && z < 18 ? -1 : Math.min(6, -x * 0.25 + 6 * (1 - Math.min(1, Math.max(0, (z - 17) / 4)))), [-60, -60, 60, 60], 512));
  const PS = G.program({ ad: 'sahne', fs: SAHNE_FS }), PK = G.program({ ad: 'kup', fs: KUP_FS }), PO = G.program({ ad: 'son', fs: SON_FS });
  const renk = G.doku({ w: W, h: H, bicim: 'rgba16f', mip: true }), der = G.doku({ w: W, h: H, bicim: 'd32f', filtre: 'yakin' }), kop = G.doku({ w: W, h: H, bicim: 'rgba16f' }), kopD = G.doku({ w: W, h: H, bicim: 'd32f', filtre: 'yakin' });
  const hS = G.hedef({ renkler: [renk], derinlik: der }), hSu = tel ? G.hedef({ renkler: [renk, G.doku({ w: W, h: H, bicim: 'rg16f' })], derinlik: der }) : hS, hK = G.hedef({ renkler: [kop], derinlik: kopD }), kup = G.doku({ tur: 'kup', w: 256, h: 256, bicim: 'rgba16f', mip: true }), hY = [0, 1, 2, 3, 4, 5].map(y => G.hedef({ renkler: [{ doku: kup, yuz: y }] }));
  G.olcAcik = true; let bas = 0, sonS = -1, no = 0, kup0 = -1; const q = new URLSearchParams(location.search), sabit = q.has('s') ? +q.get('s') : null;
  const kare = (ms) => { try {
    if (!bas) bas = ms; const t = (ms - bas) / 1000, si = sabit ?? Math.floor(Math.max(0, t - 0.9)) % S.length, s = S[si], T = 40 + t, g = s.gece || 0, gy = s.gy * Math.PI / 180, L = [AZ[0] / 0.9705 * Math.cos(gy), Math.sin(gy), AZ[1] / 0.9705 * Math.cos(gy)];
    const uG = M.mBak(s.goz, M.topla(s.goz, s.yon), [0, 1, 0]), fov = (tel ? 1.35 : 1) * s.fov * Math.PI / 180, uI = M.mBakis(fov, W / H, 0.05, G.tersZ), uGI = M.mCarp(uI, uG), sh = new Float32Array(36), d = s.delik || [0, 500, 0, 0];
    const or = g ? [0.013, 0.012, 0.018] : [0.42, 0.46, 0.56]; sh.set(or.map(x => x / 0.282 * 0.8), 0); sh.set(or.map(x => x * 0.35), 4); const gk = Math.max(0, Math.min(1, s.gy / 12)), gun = g ? [0.02, 0.025, 0.035] : [8.5, 6.4 * (0.6 + 0.4 * gk), 4.2 * (0.35 + 0.65 * gk)];
    K.ata('uG', uG).ata('uI', uI).ata('uGI', uGI).ata('uGIt', M.mTers(uGI)).ata('uGI0', uGI).ata('uGIe', uGI).ata('uKam', [...s.goz, 0.05]).ata('uKamE', [...s.goz, Math.tan(fov / 2)]).ata('uEkran', [W, H, 1 / W, 1 / H]).ata('uZaman', [T, T - 1 / 60, t, no++]).ata('uGunes', [...L, 0.0047]).ata('uGunesI', [...gun, g]).ata('uDelik', d).ata('uDelikE', d).ata('uDisk', [0.3, 0.93, 0.2, s.disk || 0]).ata('uDiskI', s.disk ? [9, 4.6, 1.8, 0] : [0, 0, 0, 0]).ata('uSH', sh).ata('uRuzgar', [0.86, -0.51, 4.6, 0.3]).ata('uAyar', [1, 1, 0, 0]).yukle();
    gl.disable(gl.DEPTH_TEST); if (kup0 !== si) { kup0 = si; hY.forEach((h, y) => G.gecis(PK, { uYuz: y, uBul: 1 }, h)); G.mipYap(kup); }
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.ALWAYS); gl.depthMask(true); G.gecis(PS, { uBul: 1 }, hS);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, hS.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, hK.f); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST);
    G.olc('dalga', () => su.guncelle(T)); G.olc('iz', () => su.izYap([{ x: -120, z: 48, yon: Math.atan2(0.479, -0.878), hiz: 5.5, boy: 46, en: 9.6 }], [-420, -150, 80, 350], T)); G.olc('ciz' + si, () => su.ciz({ kare: K, sahneKopya: kop, derinlik: kopD, gokKup: kup, hedef: hSu, pus: [1, 1, 1, 1 / 6000] }));
    G.mipYap(renk); G.gecis(PO, { uR: renk, uP: renk, uPoz: g ? 2.2 : 0.75 }, null); G.olcTopla();
    if (no === 3) { const e = gl.getError(); if (e) console.error('GL hata', e); }
    if (si !== sonS && sonS >= 0) console.error('süre ms ' + JSON.stringify(Object.fromEntries(Object.entries(G.sureler).map(([k, v]) => [k, [+v.en_az.toFixed(2), +v.ort.toFixed(2)]])))); sonS = si;
    window.durum = { cap_m: 2 * d[3], yutulan: 0 }; window.hazir = true; requestAnimationFrame(kare);
  } catch (e) { console.error(e.stack || e); window.hazir = true; } }; requestAnimationFrame(kare);
} catch (e) { console.error(e.stack || e); window.hazir = true; }
