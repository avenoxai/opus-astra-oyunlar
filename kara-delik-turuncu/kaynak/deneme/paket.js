// Kırma ve paketleme denemesi. Kare 0-1 sn: üç satır (bütün, renkli kırıklar, patlatılmış); sonra her saniye bir eşya yakından.
import { glKur } from '../cekirdek/gl.js'; import { kareKur } from '../cekirdek/kare.js'; import * as M from '../cekirdek/mat.js'; import { paketAc, paketVao, paketCiz } from '../cekirdek/paketAc.js'; import veri from '../veri/deneme_kir.bin';
(async () => { try {
  const c = document.getElementById('tuval'), W = c.width = innerWidth * devicePixelRatio, H = c.height = innerHeight * devicePixelRatio, G = glKur(c, { antialias: true, depth: true }), gl = G.gl, K = kareKur(G); if (G.tersZ) G.ek.EXT_clip_control.clipControlEXT(G.ek.EXT_clip_control.LOWER_LEFT_EXT, G.ek.EXT_clip_control.ZERO_TO_ONE_EXT);
  const t0 = performance.now(), P = await paketAc(veri), sure = performance.now() - t0, V = paketVao(G, P), adlar = Object.keys(P.esyalar); console.log('paket açma ms', sure.toFixed(1), 'köşe', P.kose.byteLength / P.adim);
  const S = G.program({ ad: 'paket', vs: `#include <Kare>
#include <ortak>
#include <paketKose>
uniform vec3 uMin,uBoy,uYer; uniform float uOlcek,uPatla; uniform int uKip; out vec3 vP,vN; out vec3 vR; out vec2 vUv; out float vAo; flat out ivec2 vM; flat out float vIc;
void main(){ vec3 y=koseKonum(uMin,uBoy),m=koseMerkez(uMin,uBoy),n=normalNesne(aNormal),o=uMin+uBoy*.5; vIc=aKonum.w;
  if(uPatla>0.){ vec3 d=m-o; mat3 R=eksenDon(koseEksen(),(aMerkez.w-.5)*uPatla*1.1); y=o+d*(1.+uPatla)+R*(y-m); n=R*n; }
  vP=(y-vec3(o.x,uMin.y,o.z))*uOlcek+uYer; vN=n; vR=aRenk.rgb*aRenk.rgb; vAo=aRenk.a; vUv=aUv; vM=ivec2(aMalz.x+.5,aMalz.w+.5);
  if(uKip==1) vR=.15+.8*pow(h33(vec3(aMerkez.w,aEksen.w,3.)),vec3(1.5)); gl_Position=uGI*vec4(vP,1.); }`,
    fs: `#include <Kare>
#include <ortak>
in vec3 vP,vN; in vec3 vR; in vec2 vUv; in float vAo; flat in ivec2 vM; flat in float vIc; uniform int uKip; out vec4 o;
void main(){ vec3 N=normalize(vN),Vv=normalize(uKam.xyz-vP); float ters=gl_FrontFacing?0.:1.; if(uKip==3){o=vec4(vec3(vAo),1);return;}
  vec3 r=vR; if(vM.y==1){float d=fbm(vec2(vUv.x*14.,vUv.y*260.),4);r*=.65+.7*d;} else if(vM.y==2) r*=.75+.5*fbm(vUv*40.,5); if(vIc>.5&&vM.y==2) N=normalize(N+.5*(vec3(gur(vUv*90.),gur(vUv*90.+7.),gur(vUv*90.+17.))-.5));
  vec3 L=normalize(vec3(-.6,.65,.55)); float p=vM.y==0||vM.y==4?.15:vM.y==3?.28:.5; vec3 f0=vM.y==3?r:vec3(.04),y=vM.y==3?vec3(0):r;
  vec3 R=reflect(-Vv,N); vec3 gk=mix(vec3(.25,.22,.2),vec3(.75,.85,1.),smoothstep(-.2,.7,R.y))+vec3(2.5)*smoothstep(.93,.97,dot(R,L));
  vec3 k=isikla(N,Vv,L,y,f0,p)*vec3(3.4,3.1,2.7)*mix(.4,1.,vAo)+y*mix(vec3(.3,.27,.25),vec3(.55,.62,.75),N.y*.5+.5)*vAo+gk*ortamBRDF(f0,p,abs(dot(N,Vv)))*vAo;
  if(ters>.5) k=vec3(1.,0.,1.); o=vec4(pow(k/(k+.8)*1.35,vec3(1./2.2)),1.); }` });
  const ciz = (ad, yer, olcek, kip, patla, kirik, lod = 0) => { const E = P.esyalar[ad], b = E.kutu; G.ata(S, { uMin: b.min, uBoy: b.max.map((x, i) => x - b.min[i]), uYer: yer, uOlcek: olcek, uPatla: patla, uKip: kip }); for (const g of ['kati', 'cam']) paketCiz(G, V, E, { grup: g, kirik, lod }); };
  const buyuk = (ad) => Math.max(...P.esyalar[ad].kutu.max.map((x, i) => x - P.esyalar[ad].kutu.min[i])), b0 = performance.now(); window.hazir = true;
  const kare = () => {
    const t = Math.floor((performance.now() - b0) / 1000), yakin = t >= 1, goz = yakin ? [0, 1.6, 3.7] : [0, 2.2, 14], uG = M.mBak(goz, yakin ? [0, .3, 0] : [0, 0, 0], [0, 1, 0]), uI = M.mBakis((yakin ? 34 : 30) * Math.PI / 180, W / H, .01, G.tersZ), uGI = M.mCarp(uI, uG); K.ata('uG', uG).ata('uI', uI).ata('uGI', uGI).ata('uGIt', M.mTers(uGI)).ata('uGI0', uGI).ata('uKam', [...goz, .01]).ata('uEkran', [W, H, 1 / W, 1 / H]).ata('uZaman', [0, 0, 0, 0]).yukle();
    G.bagla(null); gl.clearColor(.2, .22, .25, 1); gl.clearDepth(G.tersZ ? 0 : 1); gl.enable(gl.DEPTH_TEST); gl.depthFunc(G.tersZ ? gl.GREATER : gl.LESS); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (!yakin) adlar.forEach((ad, i) => { const s = 1.35 / buyuk(ad), x = (i - (adlar.length - 1) / 2) * 1.85; ciz(ad, [x, 1.9, 0], s, 0, 0, false); ciz(ad, [x, .35, 0], s, 1, 0, false); ciz(ad, [x, -1.3, 0], s * .75, 0, .55, true); ciz(ad, [x, -2.9, 0], s * .75, 3, 0, false, 1); });
    else { const ad = adlar[(t - 1) % adlar.length], s = 1.05 / buyuk(ad); ciz(ad, [-1.3, 0, 0], s, 0, 0, false); ciz(ad, [0, -.1, 0], s, 1, .1, true); ciz(ad, [1.3, 0, 0], s * .72, 0, .7, true); }
    window.durum = { cap_m: 0, yutulan: 0 }; requestAnimationFrame(kare);
  }; requestAnimationFrame(kare);
} catch (e) { console.error(e.stack || e); window.hazir = true; } })();
