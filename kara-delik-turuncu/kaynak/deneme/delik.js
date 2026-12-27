// Kara delik deneme sayfası: ışın izlemeli yapay sahne hem ekrana (derinlikle) hem küpe çizilir, üstüne delik geçişi.
import { glKur } from '../cekirdek/gl.js'; import { kareKur } from '../cekirdek/kare.js'; import * as M from '../cekirdek/mat.js';
import { delikKur, DELIK_KALITE } from '../delik/delik.js';

const SAHNE_FS = `#include <Kare>
#include <ortak>
in vec2 vUv; layout(location=0) out vec4 o;
uniform mat4 uTers; uniform vec4 uGoz; uniform float uKupMu, uOrnek;
#define N 11
vec4 KM(int i){ // xyz merkez, w>0 küre yarıçapı, w<0 kutu
  if(i==0)return vec4(0,.73,0,-1); if(i==1)return vec4(.27,.80,-.12,.05); if(i==2)return vec4(-.24,.785,-.20,-1); if(i==3)return vec4(.10,.79,-.33,-1);
  if(i==4)return vec4(-.36,.79,.10,.04); if(i==5)return vec4(.36,.775,.16,-1); if(i==6)return vec4(-.08,.772,-.24,.022); if(i==7)return vec4(-.52,.80,-.32,-1); if(i==8)return vec4(.52,.81,-.30,.06); if(i==9)return vec4(1.5,.45,-1.2,-1); return vec4(-1.7,.45,-1.6,-1); }
vec3 KB(int i){ if(i==0)return vec3(.75,.02,.5); if(i==2)return vec3(.03,.035,.03); if(i==3)return vec3(.05,.04,.02); if(i==5)return vec3(.05,.025,.03); if(i==7)return vec3(.03,.05,.03); return vec3(.25,.45,.25); }
vec3 KR(int i){ if(i==1)return vec3(.75,.06,.04); if(i==2)return vec3(.03,.22,.55); if(i==3)return vec3(.85,.62,.08); if(i==4)return vec3(.05,.42,.20); if(i==5)return vec3(.8,.78,.72); if(i==6)return vec3(.8,.3,.05); if(i==7)return vec3(.5,.08,.3); if(i==8)return vec3(.7,.7,.75); return vec3(.35,.2,.1); }
float kes(int i,vec3 ro,vec3 rd,out vec3 n){ vec4 k=KM(i); vec3 p=ro-k.xyz; if(k.w>0.){ float b=dot(p,rd),c=dot(p,p)-k.w*k.w,d=b*b-c; if(d<0.)return -1.; float t=-b-sqrt(d); n=(p+rd*t)/k.w; return t; }
  vec3 h=KB(i),m=1./rd,q=m*p,e=abs(m)*h,a=-q-e,c=-q+e; float t=max(max(a.x,a.y),a.z),f=min(min(c.x,c.y),c.z); if(t>f||f<0.)return -1.; n=-sign(rd)*step(a.yzx,a.xyz)*step(a.zxy,a.xyz); return t; }
vec3 gok(vec3 d,float yildiz){ float g=uGunesI.w; vec3 s=uGunes.xyz; float m=max(dot(d,s),0.),y=max(d.y,0.);
  vec3 c=mix(vec3(1.15,.80,.52),vec3(.16,.30,.62),pow(smoothstep(-.02,.65,y),.55)); c+=vec3(1.4,.75,.30)*pow(m,7.)*.8+vec3(8,5,2.6)*pow(m,300.);
  vec2 q=d.xz/(y+.16); float b=smoothstep(.48,.80,fbm(q*1.3+3.,5)); c=mix(c,vec3(1.35,1.02,.80)*(.7+.6*pow(m,2.)),b*.75*smoothstep(0.,.12,y));
  vec3 n=mix(vec3(.030,.022,.030),vec3(.006,.010,.028),smoothstep(0.,.5,y))+b*vec3(.016,.013,.018); vec3 p=d*170.; vec3 ip=floor(p); float h=h13(ip+.5); if(h>.9972&&d.y>0.&&yildiz>0.)n+=vec3(1.,.9,.8)*exp(-dot(p-ip-.5,p-ip-.5)*14.)*(h-.9972)*900.;
  c=mix(c,n,g);
  // uzak kent şeritleri
  float az=atan(d.x,-d.z); for(int k=0;k<3;k++){ float fk=float(k),sc=40.+fk*26.,i=floor(az*sc),hh=.018+.055*h11(i+fk*77.)*smoothstep(-.2,.6,sin(az*2.+fk*2.))+.012*(2.-fk); if(h11(i*3.1+fk)>.965)hh+=.06;
    if(d.y<hh&&d.y>-.05){ vec3 kc=mix(vec3(.62,.46,.36),vec3(.30,.22,.20),fk*.5); vec2 w=vec2(az*sc*6.,d.y*420.); float is=step(.72,h12(floor(w)+fk*31.))*step(.25,fract(w.x))*step(.3,fract(w.y)); c=mix(kc,vec3(.006,.006,.010)+is*vec3(1.3,.75,.32)*(.5+h12(floor(w)+7.)),g); } }
  return c; }
vec3 renkle(vec3 ro,vec3 rd,out float t){ t=1e9; vec3 n=vec3(0,1,0),nn; int id=-1;
  if(rd.y<0.){ t=-ro.y/rd.y; id=100; } for(int i=0;i<N;i++){ float a=kes(i,ro,rd,nn); if(a>.0005&&a<t){t=a;n=nn;id=i;} }
  if(id<0||t>400.){ if(id<0)t=1e9; return gok(rd,1.); } vec3 p=ro+rd*t, alb; float pz=.5;
  if(id==100){ vec2 q=p.xz*2.2; q.x+=.5*mod(floor(q.y),2.); vec2 f=abs(fract(q)-.5); float w=fwidth(q.y)+.02; float d=smoothstep(.5,.5-min(w,.4)-.02,max(f.x,f.y)); alb=mix(vec3(.10,.09,.08),vec3(.34,.30,.26)*(.7+.6*h12(floor(q))),mix(.8,d,exp(-t*.05)))*(.8+.4*fbm(p.xz*6.,3)); }
  else if(id==0){ float s=p.z*11.,i=floor(s); float l=fbm(vec2(p.x*5.+i*7.3,p.z*95.+i),4); alb=mix(vec3(.30,.125,.045),vec3(.62,.33,.14),l)*(.75+.5*h11(i)); float f=abs(fract(s)-.5); alb*=mix(.25,1.,smoothstep(.5,.455,f)); alb*=.85+.3*fbm(p.xz*9.,3); pz=.28; }
  else { alb=KR(id); if(id==5||id==3){ vec3 q=floor(p*70.); alb*=mix(.35,1.,mod(q.x+q.y+q.z,2.)); } pz=.3; }
  vec3 L=uGunes.xyz,c=vec3(0),gr; float g=0.; bool gol=false; for(int i=0;i<N;i++){ float a=kes(i,p+n*.0008,L,gr); if(a>0.){gol=true;break;} }
  if(!gol)c+=isikla(n,-rd,L,alb,vec3(.04),pz)*uGunesI.rgb;
  float ao=1.; if(n.y>.5)for(int i=1;i<9;i++){ vec4 k=KM(i); float r=k.w>0.?k.w:KB(i).x*1.1; if(id!=i&&abs(p.y-(k.y-(k.w>0.?k.w:KB(i).y)))<.02)ao*=mix(.35,1.,smoothstep(r*.6,r*2.2,length(p.xz-k.xz))); }
  vec3 ort=mix(mix(vec3(.30,.26,.24),vec3(.62,.66,.78),n.y*.5+.5),vec3(.010,.010,.018),uGunesI.w)*ao; c+=alb*ort;
  if(id==100){ float d=length(p.xz-vec2(1.,-6.)); c*=1.-.0*d; c+=alb*uGunesI.w*vec3(1.5,.75,.28)*.6/(1.+.12*d*d); }
  vec3 dl=uDelik.xyz-p; float d2=dot(dl,dl); dl/=sqrt(d2); c+=isikla(n,-rd,dl,alb,vec3(.04),max(pz,.35))*uDiskI.rgb*uDelik.w*uDelik.w/(d2+uDelik.w*uDelik.w)*uDisk.w; // diskin ışığı
  vec3 y=reflect(rd,n); float fr=.04+.5*pow(1.-max(dot(n,-rd),0.),5.); if(id<100)c+=gok(vec3(y.x,abs(y.y)+.09,y.z),0.)*fr*(uGunesI.w>.5?1.:.6)*ao;
  return mix(gok(normalize(vec3(rd.x,.01,rd.z)),0.),c,exp(-t*.006)); }
void main(){ vec3 c=vec3(0); float t=1e9,tt; int n=int(uOrnek); vec2 ip=uKupMu>.5?vec2(1./256.):uEkran.zw; vec3 r0;
  for(int i=0;i<n*n;i++){ vec2 k=(vec2(i%n,i/n)+.5)/float(n)-.5; vec4 a=uTers*vec4((vUv+k*ip)*2.-1.,1.,1.); vec3 r=normalize(a.xyz/a.w-uGoz.xyz); c+=min(renkle(uGoz.xyz,r,tt),vec3(40.)); if(tt<t){t=tt;r0=r;} }
  c/=float(n*n); vec4 h=uGI*vec4(uGoz.xyz+r0*t,1.);
  if(uKupMu>.5){ o=vec4(c,t>1e8?0.:1./t); } else o=vec4(c,1.);
#ifdef DERINLIK
  gl_FragDepth=t>1e8?0.:clamp(uKam.w/h.w,0.,1.);
#endif
}`;
const SON_FS = `#include <ortak>
in vec2 vUv; out vec4 o; uniform sampler2D uH; uniform float uPoz;
vec3 aces(vec3 v){ v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v; vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.4329510)+.238081; return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.); }
void main(){ vec3 c=textureLod(uH,vUv,0.).rgb,b=vec3(0); vec2 s=1./vec2(textureSize(uH,0)); for(int l=2;l<8;l++){ float p=exp2(float(l))*.75; vec3 q=vec3(0); for(int i=0;i<9;i++)q+=min(textureLod(uH,vUv+s*p*vec2(i%3-1,i/3-1),float(l)).rgb,vec3(60.))*((i==4)?4.:(i%2==1?2.:1.))/16.; b+=q/6.; }
  c=mix(c,b,.10)*uPoz; c=aces(c*1.35); c=mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)); o=vec4(c+(h12(gl_FragCoord.xy)-.5)/255.,1.); }`;

try {
  const c = document.getElementById('tuval'), W = c.width = Math.round(innerWidth * devicePixelRatio), H = c.height = Math.round(innerHeight * devicePixelRatio), tel = innerWidth < innerHeight;
  const G = glKur(c), { gl } = G, K = kareKur(G); if (G.tersZ) G.ek.EXT_clip_control.clipControlEXT(G.ek.EXT_clip_control.LOWER_LEFT_EXT, G.ek.EXT_clip_control.ZERO_TO_ONE_EXT);
  const Pe = G.program({ ad: 'yapay-ekran', fs: SAHNE_FS, tanim: { DERINLIK: 1 } }), Pk = G.program({ ad: 'yapay-kup', fs: SAHNE_FS }), Ps = G.program({ ad: 'son', fs: SON_FS });
  const renk = G.doku({ w: W, h: H, bicim: 'rgba16f' }), der = G.doku({ w: W, h: H, bicim: 'd32f', filtre: 'yakin' }), cikti = G.doku({ w: W, h: H, bicim: 'rgba16f', mip: true }), kup = G.doku({ tur: 'kup', w: 512, bicim: 'rgba16f', mip: true });
  const Hs = G.hedef({ renkler: [renk], derinlik: der }), Hc = G.hedef({ renkler: [cikti] }), Hk = [0, 1, 2, 3, 4, 5].map(yuz => G.hedef({ renkler: [{ doku: kup, yuz }] }));
  const D0 = delikKur(G, tel ? DELIK_KALITE.telefon : DELIK_KALITE.masaustu), D1 = delikKur(G, { ...DELIK_KALITE.masaustu, tanim: { AYIKLA: 1 } }); const D2 = delikKur(G, DELIK_KALITE.yuksek), D3 = delikKur(G, DELIK_KALITE.telefon); let D = D0, olcum = false;
  const YUZ = [[[1, 0, 0], [0, -1, 0]], [[-1, 0, 0], [0, -1, 0]], [[0, 1, 0], [0, 0, 1]], [[0, -1, 0], [0, 0, -1]], [[0, 0, 1], [0, -1, 0]], [[0, 0, -1], [0, -1, 0]]];
  const R = 0.04, C = [0, 0.75 + 0.082, 0], dg = Math.PI / 180;
  // duruş: az, eğim, uzaklık (R), disk gücü, gece, disk eğimi, bantlar
  const cay = { renk: [1, .42, .08], miktar: .8 }, cam = { renk: [.55, .85, .95], miktar: .9 }, celik = { renk: [.35, .55, 1], miktar: .8 };
  const DURUS = [
    { ad: 'gunduz', az: 25, eg: 25, uz: 9, d: 0, g: 0 }, { ad: 'gunduz-disk', az: 20, eg: 22, uz: 9, d: 1, g: 0, b: [cay] }, { ad: 'gece', az: 20, eg: 16, uz: 9, d: 1, g: 1, b: [null, cam] },
    { ad: 'yan', az: -30, eg: 3, uz: 8, d: 1, g: 1 }, { ad: 'ust', az: 40, eg: 62, uz: 8, d: 1, g: 1, b: [cay, cam, celik] }, { ad: 'yakin', az: 10, eg: 13, uz: 4.3, d: 1, g: 1, b: [null, cam] }, { ad: 'az-disk', az: 30, eg: 25, uz: 9, d: .35, g: 0, b: [cay] }, { ad: 'halka', az: 20, eg: 10, uz: 9, d: 0, g: 1 },
  ];
  const sec = [0, 1, 2, 3, 4, 5, 6, 7]; let k = 0, no0 = 0; addEventListener('keydown', (e) => { const m = /Digit(\d)/.exec(e.code); if (m) k = Math.min(sec.length - 1, +m[1]); if (e.code === 'KeyO') { olcum = !olcum; G.sureler = {}; no0 = no; } if (e.code === 'KeyD') D = D === D0 ? D1 : D0; if (e.code === 'KeyN') k = (k + 1) % sec.length; });
  G.olcAcik = true; let t0 = 0, no = 0, sonK = -1;
  const kare = (t) => { try {
    if (!t0) t0 = t; const s = (t - t0) / 1000, d = DURUS[sec[k]], T = 20 + s;
    const az = (d.az + s * 1.) * dg, eg = d.eg * dg, uz = d.uz * R, goz = [C[0] + Math.sin(az) * Math.cos(eg) * uz, C[1] + Math.sin(eg) * uz, C[2] + Math.cos(az) * Math.cos(eg) * uz];
    const fov = 40 * dg, yk = .004, uG = M.mBak(goz, C, [0, 1, 0]), uI = M.mBakis(fov, W / H, yk, G.tersZ), uGI = M.mCarp(uI, uG), uT = M.mTers(uGI), g = d.g;
    const ek = M.birim([Math.sin(.4) * .22, 1, .16]);
    K.ata('uG', uG).ata('uI', uI).ata('uGI', uGI).ata('uGIt', uT).ata('uGI0', uGI).ata('uKam', [...goz, yk]).ata('uKamE', [...goz, Math.tan(fov / 2)]).ata('uEkran', [W, H, 1 / W, 1 / H]).ata('uZaman', [T, T - 1 / 60, s, no++])
      .ata('uGunes', [...M.birim([-.912, .30, -.35]), .0047]).ata('uGunesI', g ? [.02, .025, .05, 1] : [8, 6.2, 4.1, 0]).ata('uDelik', [...C, R]).ata('uDisk', [...ek, d.d]).ata('uDiskI', g ? [4, 2, .8, 0] : [8, 4, 1.4, 0]).yukle();
    gl.disable(gl.BLEND);
    if (k !== sonK || no < 3) { gl.disable(gl.DEPTH_TEST); for (let y = 0; y < 6; y++) { const v = M.mCarp(M.mBakis(Math.PI / 2, 1, .01, true), M.mBak(C, M.topla(C, YUZ[y][0]), YUZ[y][1])); G.gecis(Pk, { uTers: M.mTers(v), uGoz: [...C, 0], uKupMu: 1, uOrnek: 2 }, Hk[y]); } G.mipYap(kup); sonK = k; }
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.ALWAYS); G.gecis(Pe, { uTers: uT, uGoz: [...goz, 0], uKupMu: 0, uOrnek: 2 }, Hs); gl.disable(gl.DEPTH_TEST);
    const o = { sahne: renk, derinlik: der, kup, kupUzak: true, zeminY: .75, bantlar: d.b, parlaklik: g ? 3.8 : 7.5, hedef: Hc };
    if (olcum) { const n = no - no0; k = [0, 1, 2, 5][Math.floor(n / 12) % 4]; if (n === 97) { olcum = false; console.error('GPU ms [en az, ortalama] ' + JSON.stringify(Object.fromEntries(Object.entries(G.sureler).map(([a, b]) => [a, [+b.en_az.toFixed(2), +b.ort.toFixed(2)]])))); } G.olc(d.ad + '-telefon', () => D3.ciz(o)); G.olc(d.ad + '-yuksek', () => D2.ciz(o)); } G.olc(d.ad, () => D.ciz(o));
    G.mipYap(cikti); G.gecis(Ps, { uH: cikti, uPoz: g ? 1.6 : .85 }, null); G.olcTopla();
    const h = gl.getError(); if (h) console.error('gl hata', h);
    window.durum = { cap_m: 2 * R, yutulan: 0 }; window.hazir = true; requestAnimationFrame(kare);
  } catch (e) { console.error(e.stack || e); window.hazir = true; } }; requestAnimationFrame(kare);
} catch (e) { console.error(e.stack || e); window.hazir = true; }
