// Sokak eşyaları vitrini: biriktirmeli basit PBR (güneş + gök görünürlüğü, her kare ayrı gölge yönü).
// Sayfa: deneme/sokak.html#gorunum1,gorunum2  (her görünüm SURE saniye kalır)
import { glKur } from '../cekirdek/gl.js'; import { kareKur } from '../cekirdek/kare.js'; import * as M from '../cekirdek/mat.js'; import { MALZEME_NO } from '../doku/liste.js';
import { ureten, uretHepsi } from '../esya/sokak/index.mjs'; import { yerlesim } from '../esya/sokak/yerlesim.mjs';
import { lodHazir, hafiflet } from '../esya/sokak/lod.mjs'; import { GORUNUM } from './sokak-gorunum.js';
(async () => { try {
  await lodHazir();
  const c = document.getElementById('tuval'), W = c.width = innerWidth * devicePixelRatio, H = c.height = innerHeight * devicePixelRatio;
  const G = glKur(c), gl = G.gl, K = kareKur(G), cc = G.ek.EXT_clip_control; if (G.tersZ) cc.clipControlEXT(cc.LOWER_LEFT_EXT, cc.ZERO_TO_ONE_EXT);
  const vsO = `layout(location=0) in vec3 aK;layout(location=1) in vec3 aN;layout(location=2) in vec2 aU;layout(location=3) in vec3 aR;layout(location=4) in vec4 aM;layout(location=5) in vec3 aI;`;
  const PG = G.program({ ad: 'golge', vs: vsO + 'uniform mat4 uM,uL;void main(){gl_Position=uL*uM*vec4(aK,1.);}', fs: 'void main(){}' });
  const GOK = `
vec3 gok(vec3 d,float pz){ vec3 S=normalize(vec3(-.912,.27,.332)); float h=max(d.y,0.); vec3 u=mix(vec3(.95,.72,.50),vec3(.20,.36,.70),pow(h,.42)); float s=max(dot(d,S),0.); u+=vec3(1.,.55,.22)*(.55*pow(s,6.)+.9*pow(s,40.)); u=mix(u,vec3(.9,.82,.78),.45*smoothstep(.45,.75,fbm(d.xz/(d.y+.25)*1.3,4))*smoothstep(.02,.2,d.y));
 float a=atan(d.z,d.x)*7.; float bh=.10+.16*h11(floor(a)+.5)+.10*smoothstep(.3,.7,gur(vec2(a*.3,2.))); float bl=.02+pz*.35; vec3 bn=mix(vec3(.16,.13,.11),vec3(.42,.33,.25),h11(floor(a)+9.5))*(.45+.55*max(0.,-dot(normalize(d.xz+1e-4),S.xz))); vec2 w=vec2(a*4.,d.y*26.); bn*=mix(1.,.45,step(.35,fract(w.x))*step(.3,fract(w.y))*(1.-min(1.,pz*4.))); u=mix(bn,u,smoothstep(bh-bl,bh+bl,d.y));
 vec3 y=vec3(.17,.145,.125); return mix(y,u,smoothstep(-.02-pz*.4,.02+pz*.4,d.y)); }`;
  const P = G.program({ ad: 'kati', vs: vsO + `
#include <Kare>
uniform mat4 uM;out vec3 vK,vN,vR,vI,vL;out vec2 vU;out vec4 vM;void main(){vec4 p=uM*vec4(aK,1.);vK=p.xyz;vL=aK;vN=mat3(uM)*aN;vU=aU;vR=aR;vM=aM;vI=aI;gl_Position=uGI*p;}`, fs: `
#include <Kare>
#include <ortak>
in vec3 vK,vN,vR,vI,vL;in vec2 vU;in vec4 vM;layout(location=0) out vec4 o;uniform sampler2DShadow uGo,uGg;uniform mat4 uLo,uLg;uniform vec4 uGd;uniform float uZemin,uGor;` + GOK + `
float gz(vec2 p){return fbm(p,4);}
void main(){ vec3 N=normalize(vN),V=normalize(uKam.xyz-vK),R=vR; float pz=vM.x,mt=vM.y,op=vM.w; int id=int(vM.z+.5); vec3 gN=N; if(!gl_FrontFacing){N=-N;if(op>.999&&int(vM.z+.5)==${MALZEME_NO.boya_metal})R=min(R,vec3(.045));}
 float b=0.; vec3 T,B; taban(N,T,B); vec2 u=vU;
 if(uZemin>.5){ u=vK.xz; float kal=step(5.2,abs(u.y)); float a=gur(u*160.),bb=fbm(u*1.2,5),ag=gur(u*420.); R=mix(vec3(.075,.072,.068),vec3(.16,.15,.14),a*a)*(.65+.6*bb); pz=.82-.2*bb; b=.0016*(a+ag*.6); }
 #define ID(x) (id==x)
 if(ID(${MALZEME_NO.ahsap_cilali})||ID(${MALZEME_NO.ahsap_ham})||ID(${MALZEME_NO.ahsap_boyali})){ float l=fbm(vec2(u.x*1.6,u.y*42.),4),k=gur(vec2(u.x*5.,u.y*320.)); float g=ID(${MALZEME_NO.ahsap_boyali})?.18:1.; R*=mix(1.,.45+.8*l,g)*mix(1.,.72+.4*k,g*.8); b=.0006*l+.0002*k; pz+=.15*(l-.5); }
 else if(ID(${MALZEME_NO.arnavut})||ID(${MALZEME_NO.tas_kesme})||ID(${MALZEME_NO.beton})||ID(${MALZEME_NO.mermer})){ float l=fbm(u*9.+vL.y*7.,5),k=gur(u*380.),q=gur(u*900.); R*=(.55+.75*l)*(.65+.6*k); b=.0024*l+.0007*k; pz+=.25*(k-.5)*(.6); }
 else if(ID(${MALZEME_NO.demir_dokum})){ float l=fbm(u*6.,5),k=gur(u*260.); float ps=smoothstep(.60,.72,l)*.55; R=mix(R*(.8+.4*l),vec3(.12,.045,.018),ps); b=.0004*k; pz=mix(pz-.08,.85,ps); mt*=1.-ps; }
 else if(ID(${MALZEME_NO.kumas})){ vec2 w=u*900.; b=.00012*(sin(w.x)*sin(w.y)); float l=fbm(u*3.,4); R*=.82+.36*l; }
 else if(ID(${MALZEME_NO.lastik})){ float l=fbm(u*8.,4); R*=.7+.8*l; pz=.62+.3*l; }
 else if(ID(${MALZEME_NO.boya_metal})||ID(${MALZEME_NO.duz})){ float l=fbm(vL.xz*2.+vL.y*3.,5); float toz=smoothstep(.5,.9,l)*.10+.16*smoothstep(.55,.15,vL.y)*(.4+.6*l)*float(ID(${MALZEME_NO.boya_metal})); R=mix(R,vec3(.21,.18,.15),toz); pz=mix(pz,.6,toz*1.4)+.05*(l-.5); }
 else if(ID(${MALZEME_NO.pas})){ float l=fbm(u*5.,5),k=gur(u*200.); R*=(.4+1.2*l)*(.7+.6*k); b=.001*l; }
 else if(ID(${MALZEME_NO.gazete})){ vec2 q=fract(u*vec2(6.,60.)); float s=step(.3,q.y)*step(.06,q.x)*step(.15,h12(floor(u*vec2(220.,60.)))); float f=step(.72,h12(floor(u*vec2(6.,9.)))); R*=mix(1.-.55*s,.25+.4*gur(u*70.),f); }
 else if(ID(${MALZEME_NO.toprak})){ float l=fbm(u*20.,5); R*=.4+1.1*l; b=.004*l; }
 else if(mt>.5){ float l=fbm(u*vec2(4.,40.),4); pz+=.18*(l-.4); }
 if(b!=0.){ vec3 dx=dFdx(vK),dy=dFdy(vK); float hx=dFdx(b),hy=dFdy(b); vec3 r1=cross(dy,N),r2=cross(N,dx); float dt=dot(dx,r1); vec3 g=sign(dt)*(hx*r1+hy*r2); N=normalize(abs(dt)*N-g); }
 pz=clamp(pz,.02,1.); vec3 L=uGunes.xyz,f0=mix(vec3(id==${MALZEME_NO.boya_metal}?.05:.04),R,mt),d=R*(1.-mt);
 vec3 q=vK+gN*.012; vec4 a=uLo*vec4(q+L*.01,1.); float sg=texture(uGo,a.xyz); vec4 e=uLg*vec4(q+uGd.xyz*.01,1.); float gg=texture(uGg,e.xyz);
 vec3 r=isikla(N,V,L,d,f0,max(pz,.045))*vec3(1.,.72,.44)*11.*sg;
 float ng=max(dot(N,uGd.xyz),0.); r+=d/PI*gok(uGd.xyz,.5)*ng*gg*2.*PI*.95; r+=d*vec3(.16,.13,.11)*(.55-.45*N.y)*.55; // gök örneği + yer sekmesi
 vec3 rf=reflect(-V,N); float so=mix(1.,gg,.35+.4*pz); r+=gok(normalize(rf),pz)*ortamBRDF(f0,pz,abs(dot(N,V)))*so;
 r+=vI; if(op<.999){ float F=.04+.96*pow(1.-abs(dot(N,V)),5.); vec3 s=isikla(N,V,L,vec3(0),vec3(.05),max(pz,.045))*vec3(1.,.72,.44)*11.*sg; o=vec4(gok(rf,pz)*F+s+op*(r-gok(rf,pz)*F-s)*step(0.,1.),op+F*(1.-op)); return; }
 float z=length(uKam.xyz-vK); if(uZemin>.5) r=mix(r,gok(-V,.6),1.-exp(-z*z*.00006)); o=vec4(r,1.); }` });
  const PA = G.program({ ad: 'arka', fs: `
#include <Kare>
#include <ortak>
#include <derinlik>
in vec2 vUv;out vec4 o;` + GOK + `void main(){o=vec4(gok(pikselYon(vUv),.08),1.);}` });
  const PS = G.program({ ad: 'son', fs: `in vec2 vUv;out vec4 o;uniform sampler2D uB;vec3 ton(vec3 x){x*=.62;x=x*(2.51*x+.03)/(x*(2.43*x+.59)+.14);return clamp(x,0.,1.);}void main(){vec4 t=texture(uB,vUv);o=vec4(pow(ton(t.rgb/t.a),vec3(1./2.2)),1.);}` });
  const dG = [0, 1].map(() => { const d = G.doku({ w: 2048, bicim: 'd32f', kiyas: true, filtre: 'dogrusal' }); return { d, h: G.hedef({ derinlik: d }) }; });
  const rs = G.doku({ w: W, h: H, bicim: 'rgba16f' }), rd = G.doku({ w: W, h: H, bicim: 'd32f', filtre: 'yakin' }), hs = G.hedef({ renkler: [rs], derinlik: rd }), bd = G.doku({ w: W, h: H, bicim: 'rgba32f', filtre: 'yakin' }), hb = G.hedef({ renkler: [bd] });
  const PK = G.program({ ad: 'kopya', fs: 'in vec2 vUv;out vec4 o;uniform sampler2D uB;void main(){o=vec4(min(texture(uB,vUv).rgb,vec3(40.)),1.);}' });
  const ON = {}; const hazirla = (ad) => { if (ON[ad]) return ON[ad]; const t0 = performance.now(), e = typeof ad === 'string' ? hafiflet(ureten[ad](), { hata: +(new URLSearchParams(location.search).get('hata') || 0.0008) }) : ad; const yap = (L) => { let n = 0, d = 0; for (const p of L) { n += p.konum.length / 3; d += p.dizin.length; } const V = new Float32Array(n * 18), I = new Uint32Array(d); let v = 0, i = 0; for (const p of L) { const b = v, id = MALZEME_NO[p.malzeme]; if (id === undefined) console.error('malzeme yok', p.malzeme); const met = p.metal ?? ({ celik_parlak: 1, celik_firca: 1, demir_dokum: .4, pirinc: 1, bakir: 1, boya_metal: 0, pas: .2 })[p.malzeme] ?? 0; for (let k = 0; k < p.konum.length / 3; k++, v++) V.set([p.konum[k * 3], p.konum[k * 3 + 1], p.konum[k * 3 + 2], p.normal[k * 3], p.normal[k * 3 + 1], p.normal[k * 3 + 2], p.uv[k * 2], p.uv[k * 2 + 1], ...p.renk, p.puruz ?? .6, met, id, p.cam ? p.cam.opaklik : 1, ...(p.isik || [0, 0, 0])], v * 18); for (const x of p.dizin) I[i++] = x + b; }
      const a = gl.createVertexArray(); G.vao(a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, V, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW); [[3, 0], [3, 3], [2, 6], [3, 8], [4, 11], [3, 15]].forEach(([s, o], q) => { gl.enableVertexAttribArray(q); gl.vertexAttribPointer(q, s, gl.FLOAT, false, 72, o * 4); }); G.vao(null); return { a, n: I.length }; };
    const r = { kati: yap(e.parcalar.filter(p => !p.cam)), cam: yap(e.parcalar.filter(p => p.cam)) }; ON[ad] = r; console.log(e.ad, (performance.now() - t0).toFixed(0) + 'ms', (r.kati.n + r.cam.n) / 3); return r; };
  const zem = hazirla({ ad: 'zemin', toString: () => 'zemin', parcalar: [{ konum: new Float32Array([-200, 0, -200, 200, 0, -200, 200, 0, 200, -200, 0, 200]), normal: new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0]), uv: new Float32Array(8), dizin: new Uint32Array([0, 2, 1, 0, 3, 2]), malzeme: 'asfalt', renk: [.1, .1, .1] }] });
  const adlar = (decodeURIComponent(location.hash.slice(1)) || 'taksi_on').split(','), SURE = 1.2; const sahneler = adlar.map(a => { const g = GORUNUM[a] || { liste: [{ ad: a }], goz: [4, 1.6, 5], bak: [0, .6, 0], fov: 32 }; const L = (g.yerlesim ? yerlesim({ yerel: true }).map(o => ({ ...o, aci: o.donus, konum: [o.konum[0], 0, o.konum[2]] })) : g.liste).map(o => { const n = hazirla(o.ad), t = o.aci || 0, s = o.olcek || 1, cs = Math.cos(t) * s, sn = Math.sin(t) * s, k = o.konum || [0, 0, 0]; return { n, m: [cs, 0, -sn, 0, 0, s, 0, 0, sn, 0, cs, 0, k[0], k[1], k[2], 1] }; }); return { ...g, L }; });
  let bas = 0, no = -1, say = 0; const S0 = M.birim([-0.80, 0.42, 0.52]), hal = (i, b) => { let f = 1, r = 0; while (i) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  const isikM = (d, m, r) => { const g = M.mBak(M.ekle(m, d, 40), m, Math.abs(d[1]) > .95 ? [1, 0, 0] : [0, 1, 0]); return g; };
  let isin_ = 0; const kare = (t) => { const isinma = isin_ < sahneler.length + 3; if (isinma) isin_++; else if (!bas) { bas = t; no = -1; } const sn = isinma ? 0 : (t - bas) / 1000, y = isinma ? isin_ % sahneler.length : Math.min(sahneler.length - 1, Math.floor(sn / SURE)); if (y !== no) { no = y; say = 0; G.bagla(hb); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
    const s = sahneler[no], T = sn, bk = s.golge || 5, gunes = s.gunes ? M.birim(s.gunes) : S0;
    for (let q = 0; q < (s.tekrar || 3) && say < 220; q++) { say++; const u = hal(say, 2), v = hal(say, 3), w = hal(say, 5), x = hal(say, 7);
      const uG = M.mBak(s.goz, s.bak, [0, 1, 0]), uI = M.mBakis((s.fov || 32) * Math.PI / 180, W / H, .1, G.tersZ); uI[8] = (u - .5) * 2 / W * 1.4; uI[9] = (v - .5) * 2 / H * 1.4; const uGI = M.mCarp(uI, uG);
      const z = Math.sqrt(1 - w) * .97 + .03, a = x * 6.28318, rr = Math.sqrt(1 - z * z), gd = [rr * Math.cos(a), z, rr * Math.sin(a)], g2 = M.birim(M.topla(gunes, [(u - .5) * .02, (v - .5) * .02, (w - .5) * .02]));
      K.ata('uG', uG).ata('uI', uI).ata('uGI', uGI).ata('uGIt', M.mTers(uGI)).ata('uKam', [...s.goz, .1]).ata('uGunes', [...g2, .01]).ata('uEkran', [W, H, 1 / W, 1 / H]).ata('uZaman', [T, T, T, say]).yukle();
      gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); const LM = []; [g2, gd].forEach((d, i) => { const uL = M.mCarp(M.mDik(-bk, bk, -bk, bk, 0, 90, G.tersZ), isikM(d, s.merkez || s.bak)); G.bagla(dG[i].h); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT); gl.depthFunc(gl.LESS); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2); for (const n of s.L) { G.ata(PG, { uL, uM: n.m }); G.vao(n.n.kati.a); gl.drawElements(gl.TRIANGLES, n.n.kati.n, gl.UNSIGNED_INT, 0); } gl.disable(gl.POLYGON_OFFSET_FILL); const kay = G.tersZ ? [.5, 0, 0, 0, 0, .5, 0, 0, 0, 0, 1, 0, .5, .5, 0, 1] : [.5, 0, 0, 0, 0, .5, 0, 0, 0, 0, .5, 0, .5, .5, .5, 1]; LM.push(M.mCarp(kay, uL)); });
      G.bagla(hs); gl.disable(gl.DEPTH_TEST); G.gecis(PA, {}); gl.enable(gl.DEPTH_TEST); gl.clearDepth(G.tersZ ? 0 : 1); gl.clear(gl.DEPTH_BUFFER_BIT); gl.depthFunc(G.tersZ ? gl.GREATER : gl.LESS);
      const ort = { uGo: dG[0].d, uGg: dG[1].d, uLo: LM[0], uLg: LM[1], uGd: [...gd, 0], uZemin: 0 }; G.ata(P, { ...ort, uZemin: 1, uM: M.mBirim() }); G.vao(zem.kati.a); gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_INT, 0);
      G.ata(P, { uZemin: 0 }); for (const n of s.L) { G.ata(P, { uM: n.m }); G.vao(n.n.kati.a); gl.drawElements(gl.TRIANGLES, n.n.kati.n, gl.UNSIGNED_INT, 0); }
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.enable(gl.CULL_FACE); for (const n of s.L) if (n.n.cam.n) { G.ata(P, { uM: n.m }); G.vao(n.n.cam.a); gl.drawElements(gl.TRIANGLES, n.n.cam.n, gl.UNSIGNED_INT, 0); } gl.disable(gl.CULL_FACE); gl.depthMask(true);
      gl.disable(gl.DEPTH_TEST); gl.blendFunc(gl.ONE, gl.ONE); G.gecis(PK, { uB: rs }, hb); gl.disable(gl.BLEND); }
    G.gecis(PS, { uB: bd }, null); window.durum = { cap_m: 0, yutulan: 0, say }; if (!isinma) window.hazir = true; else gl.finish(); requestAnimationFrame(kare); }; requestAnimationFrame(kare);
} catch (e) { console.error(e.stack || e); window.hazir = true; } })();
