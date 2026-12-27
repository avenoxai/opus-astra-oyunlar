// Çınar deneme sayfası: ileri ışık, gölge haritası, yarı saydam yaprak, kurabiye. T'ye göre bakış değişir (0-1 masa, 1-2 altı, 2-3 uzak, 3-4 zemin, 4-5 gövde, 5-6 saksı).
import { glKur } from '../cekirdek/gl.js'; import { kareKur } from '../cekirdek/kare.js'; import * as M from '../cekirdek/mat.js';
import { SON_G, agacKur, yerYapragi, masaYapragi } from '../agac/agac.js'; import '../cekirdek/kati.js'; import * as Y from '../esya/yapi.mjs'; import { sardunya, feslegen, servi } from '../agac/saksi.js';
const ILERI = /* glsl */`
uniform sampler2DShadow uGol; uniform mat4 uGolM; uniform sampler2D uKurabiye; uniform mat4 uKurabiyeM;
#include <agacKurabiye>
vec2 vog(int i,int n,float f){ float r=sqrt((float(i)+.5)/float(n)),a=float(i)*2.39996323+f; return r*vec2(cos(a),sin(a)); }
float golge(vec3 P,vec3 N){ vec3 q=(uGolM*vec4(P+N*.03,1.)).xyz; if(abs(q.x-.5)>.5||abs(q.y-.5)>.5) return 1.; float s=0.,f=ign(gl_FragCoord.xy,0.)*6.28; for(int i=0;i<8;i++) s+=texture(uGol,vec3(q.xy+vog(i,8,f)*.0011,q.z-.0009)); return s/8.; }
vec3 gokyuzu(vec3 y){ float g=max(0.,dot(y,uGunes.xyz)),h=clamp(y.y,-.02,1.); vec3 r=mix(vec3(1.15,.70,.38),vec3(.20,.36,.68),pow(h,.42)); r+=vec3(1.6,.85,.35)*pow(g,8.)*.35+vec3(3.,1.9,.9)*pow(g,120.); return r; }
vec3 ortam(vec3 n){ return mix(vec3(.36,.27,.19),mix(vec3(1.05,.80,.58),vec3(.55,.68,.95),clamp(n.y,0.,1.)*.75),clamp(n.y*.5+.5,0.,1.))*.62*(1.+.5*max(0.,dot(n,uGunes.xyz))); }
vec3 isikIleri(vec3 P,vec3 N,vec3 al,vec3 ge,float gecir,float pu,float gok,float gol){ vec3 V=normalize(uKam.xyz-P),L=uGunes.xyz; vec3 r=isikla(N,V,L,al,vec3(.04),pu)*gol*uGunesI.rgb; float ar=max(0.,dot(-N,L)); r+=ge*gecir*(ar*.85+.15*ar*pow(max(0.,dot(-V,L)),4.)*4.)*gol*uGunesI.rgb/PI*1.5; r+=al*ortam(N)*gok+ge*gecir*ortam(-N)*.45*gok; vec3 R=reflect(-V,N); r+=ortamBRDF(vec3(.04),pu,abs(dot(N,V)))*mix(ortam(R),gokyuzu(vec3(R.x,max(R.y,.0),R.z)),.5)*gok*gok; return r; }
vec3 pus(vec3 r,vec3 P){ float d=length(P-uKam.xyz); vec3 y=normalize(P-uKam.xyz); return mix(r,vec3(.95,.62,.38)*(1.+.8*pow(max(0.,dot(y,uGunes.xyz)),6.)),1.-exp(-d*.0022)); }
layout(location=0) out vec4 oR;`;
const SON = ILERI + `void agacSon(AYuz s){ float g=golge(s.P,dot(s.N,uGunes.xyz)>0.?s.N:-s.N); if(s.P.y<2.4) g*=agacBenek(uKurabiye,uKurabiyeM,s.P); oR=vec4(pus(isikIleri(s.P,s.N,s.renk,s.gecRenk,s.gecir,s.puruz,mix(.25,1.,s.gok),g),s.P),1.); }`;
try {
  const c = document.getElementById('tuval'), W = c.width = Math.round(innerWidth * devicePixelRatio), H = c.height = Math.round(innerHeight * devicePixelRatio), tel = innerWidth < 600;
  const G = glKur(c), K = kareKur(G), gl = G.gl; const CC = G.ek.EXT_clip_control; if (G.tersZ) CC.clipControlEXT(CC.LOWER_LEFT_EXT, CC.ZERO_TO_ONE_EXT); G.olcAcik = true;
  const gunes = M.birim([-0.912, 0.242, 0.332]); const t0 = performance.now(); const A = agacKur(G, { telefon: tel, gunes }); const t1 = performance.now();
  const genc = agacKur(G, { genc: true, telefon: tel, konum: [9, 0, -9] }); const t2 = performance.now(); const bilgi = { cinar_ms: Math.round(t1 - t0), genc_ms: Math.round(t2 - t1), ucgen: A.ucgen, yaprak: A.veri.yaprakSay };
  const masalar = [[0, 0], [2.6, -1.9], [-2.4, -2.3], [1.4, 3.1]];
  const yerL = yerYapragi({ alan: [-14, -10, 12, 12], govde: [A.konum[0], A.konum[2], 8.2], adet: tel ? 1200 : 3400, yigin: [[-4.0, 4.9, 1.1, 260], [6.6, -3, 1.1, 300], [6.7, -1.2, .8, 200], [6.6, 2, 1.2, 260]] }); const yerO = A.yaprakObegi(yerL, 'yakin'); const masaO = A.yaprakObegi(masaYapragi([[.21, .755, .13], [-2.55, .755, -2.2], [-2.2, .755, -2.42], [2.75, .755, -1.7], [1.25, .755, 3.2]]), 'kahraman');
  const PY = tel ? null : A.programlar(SON, {}, true), PGt = A.programlar(SON_G, {}, true); Object.values(PGt).forEach(x => x.kur()); const P = A.programlar(SON), PG = A.golgeProgram(), kur = A.kurabiyeKur({ coz: tel ? 1024 : 2048 });
  // basit katı nesneler
  const PK = G.program({ ad: 'basit', vs: `#include <Kare>
layout(location=0) in vec3 a; layout(location=1) in vec3 n; layout(location=2) in vec4 r; out vec3 vP; out vec3 vN; out vec4 vR; uniform mat4 uCizM; uniform float uCiz; void main(){ vP=a; vN=n; vR=r; gl_Position=(uCiz>.5?uCizM:uGI)*vec4(a,1.); }`, fs: `#include <Kare>
#include <ortak>
${ILERI}
in vec3 vP; in vec3 vN; in vec4 vR; uniform float uCiz; void main(){ if(uCiz>.5){ oR=vec4(0); return; } vec3 N=normalize(vN); if(!gl_FrontFacing) N=-N; vec3 al=vR.rgb; float pu=.55; int m=int(vR.a+.5);
 if(m==1){ vec2 p=vP.xz; vec2 h=vec2(.42,.42); vec2 q=p/h; q.x+=.5*mod(floor(q.y),2.); vec2 i=floor(q),f=fract(q); float d=min(min(f.x,1.-f.x),min(f.y,1.-f.y)); float kr=h12(i+.5); al=mix(vec3(.21,.185,.155),vec3(.31,.275,.23),kr)*(.75+.5*fbm(p*6.,4)); float drz=smoothstep(.045,.015,d+.03*(gur(p*14.)-.5)); al=mix(al,vec3(.085,.07,.052),drz); al*=.8+.4*gur(p*.8); pu=.8; N=normalize(N+vec3(gur(p*30.)-.5,0.,gur(p*30.+9.)-.5)*.16); }
 if(m==2){ float v=abs(fbm(vP*vec3(5.,5.,9.)+fbm(vP*3.,3)*2.,4)-.5); al=mix(vec3(.40,.38,.36),vec3(.74,.72,.68),smoothstep(.0,.09,v)); pu=.22; }
 if(m==3){ vec2 p=vec2(vP.x+vP.z,vP.y); al*=.75+.5*fbm(p*vec2(1.,3.),4); pu=.85; }
 float g=golge(vP,N); g*=agacBenek(uKurabiye,uKurabiyeM,vP); oR=vec4(pus(isikIleri(vP,N,al,al*vec3(1.7,1.9,.7),m==4?.6:0.,pu,m==1?.55:.8,g),vP),1.); }` });
  const KL = [], DL = []; const ekle = (p, kay, m) => { const b = KL.length / 10; for (let i = 0; i < p.konum.length / 3; i++) KL.push(p.konum[i * 3] + kay[0], p.konum[i * 3 + 1] + kay[1], p.konum[i * 3 + 2] + kay[2], p.normal[i * 3], p.normal[i * 3 + 1], p.normal[i * 3 + 2], ...(p.malzeme === 'toprak' ? [.06, .042, .03] : p.malzeme === 'kabuk' ? [.1, .08, .06] : p.renk), m); for (const d of p.dizin) DL.push(d + b); };
  ekle({ konum: [-20000, 0, -20000, 20000, 0, -20000, 20000, 0, 20000, -20000, 0, 20000], normal: [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], renk: [.3, .3, .3], dizin: [0, 2, 1, 0, 3, 2] }, [0, 0, 0], 1);
  for (const [x, z] of masalar) { ekle(Y.silindir(.36, .36, .03, { renk: [.7, .7, .7], pah: .006 }), [x, .725, z], 2); ekle(Y.silindir(.035, .03, .7, { renk: [.03, .035, .035] }), [x, .02, z], 0); ekle(Y.silindir(.22, .2, .03, { renk: [.03, .035, .035] }), [x, 0, z], 0); }
  ekle(Y.torna([[0, 0], [.02, 0], [.022, .004], [.018, .03], [.02, .055], [.0265, .085], [.0265, .087], [0, .08]], { renk: [.35, .07, .01] }), [0, .757, 0], 0); ekle(Y.kutu(.35, .9, 14, { renk: [.42, .37, .30] }), [7.4, .45, 0], 3);
  const say = (L) => L.reduce((s, p) => s + p.dizin.length / 3, 0); const sar = sardunya({ kap: 'teneke' }), sar2 = sardunya({ kap: 'toprak', tohum: 4, renk: [.75, .12, .2] }), fes = feslegen({}), srv = servi({}); bilgi.saksi = [say(sar.parcalar), say(fes.parcalar), say(srv.parcalar)];
  for (const [e, k] of [[sar, [3.4, 0, -.2]], [sar2, [3.9, 0, .15]], [fes, [3.0, 0, .35]], [srv, [-34, 0, -30]], [srv, [-38, 0, -27]], [srv, [-31, 0, -33]]]) for (const p of e.parcalar) ekle(p, k, p.tur === 'yaprak' ? 4 : 0);
  const kv = gl.createVertexArray(); G.vao(kv); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(KL), gl.STATIC_DRAW);[[0, 3, 0], [1, 3, 12], [2, 4, 24]].forEach(([k, n, o]) => { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, n, gl.FLOAT, false, 40, o); }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(DL), gl.STATIC_DRAW);
  const gokP = G.program({ ad: 'gök', fs: `#include <Kare>
#include <ortak>
#include <derinlik>
${ILERI}
in vec2 vUv; void main(){ vec3 y=pikselYon(vUv); vec3 r=gokyuzu(y); r+=vec3(300.,220.,140.)*smoothstep(.99992,.99997,dot(y,uGunes.xyz)); if(y.y<.03){ float a=atan(y.z,y.x); float tepe=.012+.012*fbm(vec2(a*14.,1.),4); if(y.y<tepe) r=mix(vec3(.42,.38,.40),r,.45); } oR=vec4(r,1.); }` });
  const tonP = G.program({ ad: 'ton', fs: `in vec2 vUv; out vec4 o; uniform sampler2D uS; uniform float uPoz; vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); } void main(){ vec3 r=texture(uS,vUv).rgb,b=vec3(0); for(int l=3;l<8;l++) b+=max(vec3(0),textureLod(uS,vUv,float(l)).rgb); r=mix(r,b/5.,.10); o=vec4(pow(aces(r*uPoz),vec3(1./2.2)),1.); }` });
  // çok örnekli hedef
  const msF = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, msF); const rb = (ic, n) => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, 4, ic, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, n, gl.RENDERBUFFER, r); }; rb(gl.RGBA16F, gl.COLOR_ATTACHMENT0); rb(gl.DEPTH_COMPONENT32F, gl.DEPTH_ATTACHMENT);
  const cozD = G.doku({ w: W, h: H, bicim: 'rgba16f', mip: true }), cozH = G.hedef({ renkler: [cozD] });
  const gB = 4096, gD = G.doku({ w: gB, bicim: 'd32f', kiyas: true }), gH = G.hedef({ derinlik: gD }); const mer = [-1, 5, 1], gR = 14, uG2 = M.mBak(M.ekle(mer, gunes, 40), mer, [0, 1, 0]), uI2 = M.mDik(-gR, gR, -gR, gR, 1, 80, G.tersZ), uCizM = M.mCarp(uI2, uG2); const yanli = [.5, 0, 0, 0, 0, .5, 0, 0, 0, 0, G.tersZ ? 1 : .5, 0, .5, .5, G.tersZ ? 0 : .5, 1], uGolM = M.mCarp(yanli, uCizM);
  const BAK = [ // [göz, hedef, fov, poz]
    [[.78, 1.14, -.34], [-1.2, .82, .42], 48, .62], [[-1.6, 1.55, 1.2], [-5.2, 6.2, 5.0], 72, .62], [[7.5, 1.9, -11.5], [-3.2, 5.6, 2.6], 58, .66], [[3.6, 1.7, 1.2], [-1.5, .1, 1.0], 56, .72], [[-2.0, 1.6, 1.0], [-4.9, 2.3, 4.6], 60, .8], [[2.7, .75, -.75], [3.4, .28, .05], 42, .8], [[2.2, 1.6, -4.4], [-2.2, 4.6, 3.2], 62, .7], [[7, 2.2, 15], [-2, 6.6, 0], 66, .66], [[7, 2.2, 15], [-2, 6.6, 0], 66, .66], [[.42, .90, .36], [.19, .755, .10], 34, .62]];
  let bakNo = 0; addEventListener('keydown', (e) => { if (e.code.startsWith('Digit')) bakNo = Math.min(BAK.length, +e.code[5] || 10) - 1; }); const kare = (t) => {
    const T = t / 1000 + 20; window.basT = window.basT || t; const no = bakNo, [goz, hed, fov, poz] = BAK[no]; const yk = no === 7 || no === 8; if (yk) A.yutul({ tYut: T - (no === 7 ? 2.2 : 4.3), sure: 8, delikK: [4.5, 8.5, -4], delikR: 1.6 }); else A.yutul(null); const delik = yk ? [4.5, 8.5, -4, 1.6] : no === 6 ? [1.5, 4.4, 2.5, .55] : [0, -50, 0, .02];
    const uG = M.mBak(goz, hed, [0, 1, 0]), uI = M.mBakis(fov * Math.PI / 180, W / H, .03, G.tersZ), uGI = M.mCarp(uI, uG), ruz = [.8, -.6, 2.2, .7];
    K.ata('uG', uG).ata('uI', uI).ata('uGI', uGI).ata('uGIt', M.mTers(uGI)).ata('uGI0', uGI).ata('uGIe', uGI).ata('uKam', [...goz, .03]).ata('uEkran', [W, H, 1 / W, 1 / H]).ata('uZaman', [T, T - 1 / 60, T, 0]).ata('uGunes', [...gunes, .00465]).ata('uGunesI', [8, 6.2, 4.1, 0]).ata('uDelik', delik).ata('uDelikE', delik).ata('uDisk', [0, 1, 0, 1]).ata('uRuzgar', ruz).yukle();
    G.olc('kurabiye', () => kur.guncelle(gunes, .0053)); const kk = kur.ruzgar(T, ruz);
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); G.bagla(gH); gl.depthFunc(gl.LESS); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2);
    G.olc('gölge', () => { if (!yk) A.ciz(PG, { u: { uCizM } }); genc.ciz(PG, { u: { uCizM } }); }); gl.colorMask(false, false, false, false); gl.disable(gl.POLYGON_OFFSET_FILL); gl.colorMask(true, true, true, true);
    gl.bindFramebuffer(gl.FRAMEBUFFER, msF); gl.viewport(0, 0, W, H); gl.disable(gl.DEPTH_TEST); G.gecis(gokP, {}); gl.enable(gl.DEPTH_TEST); gl.clearDepth(G.tersZ ? 0 : 1); gl.clear(gl.DEPTH_BUFFER_BIT); gl.depthFunc(G.tersZ ? gl.GREATER : gl.LESS);
    const u = { uGol: gD, uGolM, uKurabiye: kur.doku, uKurabiyeM: kur.m, uKurabiyeK: kk };
    G.olc('ağaç', () => { A.ciz(yk && PY ? PY : P, { u }); }); G.olc('genç+yer', () => { genc.ciz(P, { u, hepsi: !tel }); A.cizObek(P.yaprak, yerO, u); A.cizObek(P.yaprak, masaO, u); });
    G.ata(PK, { ...u, uCiz: 0 }); G.vao(kv); gl.drawElements(gl.TRIANGLES, DL.length, gl.UNSIGNED_INT, 0);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, msF); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, cozH.f); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST); G.mipYap(cozD); gl.disable(gl.DEPTH_TEST); G.gecis(tonP, { uS: cozD, uPoz: poz }, null); G.olcTopla();
    if (!bilgi.ms && t - window.basT > 300 && no === 1) { // kaba süre: kuyruğu boşalt, 6 kez çiz, yine boşalt (en iyi üçte bir)
      const pf = new Float32Array(4), bos = () => { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, msF); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, cozH.f); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, cozH.f); gl.readPixels(W >> 1, H >> 1, 1, 1, gl.RGBA, gl.FLOAT, pf); }, sur = (f) => { let en = 1e9; for (let q = 0; q < 3; q++) { bos(); const a = performance.now(); for (let i = 0; i < 6; i++) f(); bos(); en = Math.min(en, (performance.now() - a) / 6); } return +en.toFixed(2); };
      gl.enable(gl.DEPTH_TEST); const ana = () => { gl.bindFramebuffer(gl.FRAMEBUFFER, msF); gl.viewport(0, 0, W, H); gl.clear(gl.DEPTH_BUFFER_BIT); }; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); bilgi.ms = { agac_4xMSAA: sur(() => { ana(); A.ciz(P, { u }); }), dal: sur(() => { ana(); A.ciz(P, { u, yaprak: false, ucan: false }); }), oran03: sur(() => { ana(); A.ciz(P, { u, oran: .3 }); }) };
      gl.disable(gl.BLEND); gl.depthFunc(gl.LESS); gl.clearDepth(1); bilgi.ms.golge4096 = sur(() => { G.bagla(gH); gl.clear(gl.DEPTH_BUFFER_BIT); A.ciz(PG, { u: { uCizM } }); }); bilgi.ms.kurabiye = sur(() => kur.guncelle(gunes, .0053, true)); gl.disable(gl.DEPTH_TEST); }
    if (!window.yazdi) { window.yazdi = 1; const e = gl.getError(); if (e) console.error('gl hata', e); }
    window.durum = { cap_m: 0, yutulan: 0, ...bilgi, gpu: Object.fromEntries(Object.entries(G.sureler).map(([k, v]) => [k, +v.en_az.toFixed(2)])) }; window.hazir = true; requestAnimationFrame(kare);
  }; requestAnimationFrame(kare);
} catch (e) { console.error(e.stack || e); window.hazir = true; }
