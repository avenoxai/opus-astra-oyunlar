// Masa eşyaları denemesi: vitrinler ve ilk kare. Kareler birikerek yumuşak gölge, gök kapanması ve alan derinliği kazanır (yalnız bu sayfada).
import { glKur } from '../cekirdek/gl.js'; import { kareKur } from '../cekirdek/kare.js'; import * as M from '../cekirdek/mat.js'; import { dokuKur, MALZEME_NO } from '../doku/doku.js';
import { uretBir, yerlesim, KAMERA_ILK } from '../esya/masa/index.mjs'; import SECIM from './masa-secim.json';
try {
  const c = document.getElementById('tuval'), W = c.width = Math.round(innerWidth * devicePixelRatio), H = c.height = Math.round(innerHeight * devicePixelRatio), G = glKur(c), gl = G.gl, K = kareKur(G);
  if (G.tersZ) G.ek.EXT_clip_control.clipControlEXT(G.ek.EXT_clip_control.LOWER_LEFT_EXT, G.ek.EXT_clip_control.ZERO_TO_ONE_EXT); const D = dokuKur(G, { boyut: 1024 });
  // --- görünümler ---
  const V = (y, L) => L.map(([esya, x, z, r = 0, h = 0]) => ({ esya, konum: [x, y + h, z], donmeY: r })), tavla = (x, z, r) => { const S = yerlesim({ masalar: 1 }), t = S.find(e => e.esya === 'tavla'); return S.filter(e => e === t || e.ust === t.kimlik).map(e => ({ ...e, konum: [e.konum[0] - t.konum[0] + x, e.konum[1] - t.konum[1], e.konum[2] - t.konum[2] + z] })); void r; };
  const G_ = {
    ilk: () => ({ ...KAMERA_ILK, S: yerlesim(), odak: 'bardak', f: 0.0028, R: 0.62, orta: [0, 0.76, 0] }),
    ust: () => ({ goz: [0.62, 1.42, 0.02], hedef: [0.0, 0.735, 0], fov: 42, S: yerlesim(), f: 0.001, R: 0.62, orta: [0, 0.76, 0] }),
    yakin: () => ({ goz: [0.40, 0.845, 0.075], hedef: [0.12, 0.760, 0.004], fov: 32, S: yerlesim(), f: 0.003, R: 0.5, orta: [0.05, 0.76, 0] }),
    kucuk: () => ({ goz: [0.30, 0.17, 0.10], hedef: [0, 0.012, 0], fov: 34, f: 0.0012, R: 0.22, zemin: 'mermer', S: V(0, [['cay_tabagi', -0.04, 0.03, 0.4], ['bardak', -0.04, 0.03, 0, 0.0048], ['kasik', 0.075, 0.045, 1.35], ['kup_seker', 0.075, 0.0, 0.4], ['kup_seker_2', 0.10, 0.018, 1], ['para_0', 0.06, -0.045, 0], ['para_1', 0.085, -0.055, 2], ['para_2', 0.062, -0.075, 1], ['anahtar', -0.02, -0.09, 2.2], ['tesbih', 0.03, 0.125, 0.4], ['zar', 0.112, -0.022, 0.4], ['zar', 0.105, -0.036, 1.1]]) }),
    yemek: () => ({ goz: [0.36, 0.26, 0.05], hedef: [0, 0.01, 0], fov: 36, f: 0.0014, R: 0.28, zemin: 'ahsap_cilali', S: V(0, [['kahvalti_tabagi', -0.03, 0.10, 1.2], ['simit', -0.03, -0.11, 0.3], ['simit_isirik', 0.12, -0.035, 1.7]]) }),
    kaplar: () => ({ goz: [0.72, 0.26, 0.10], hedef: [0, 0.10, 0], fov: 36, f: 0.0016, R: 0.42, zemin: 'mermer', S: V(0, [['caydanlik', 0.0, 0.13, 2.0], ['caydanlik_emaye', -0.20, 0.36, 2.2], ['semaver', -0.06, -0.12, 0.5], ['sekerlik', 0.17, 0.0, 0], ['kolonya', 0.08, -0.26, 1.3], ['pecetelik', 0.20, -0.17, 1.2], ['tuzluk', 0.24, 0.12, 0], ['biberlik', 0.25, 0.17, 0], ['saksi', -0.16, -0.32, 0]]) }),
    tavla: () => ({ goz: [0.42, 0.30, 0.04], hedef: [0.02, 0, 0.0], fov: 40, f: 0.0012, R: 0.36, zemin: 'mermer', S: [...tavla(0, 0.12), ...V(0, [['gazete', 0.0, -0.20, 1.45], ['gozluk', 0.05, -0.19, -0.3, 0.0125]])] }),
    masalar: () => ({ goz: [2.5, 1.45, 0.4], hedef: [0, 0.38, 0], fov: 40, f: 0.002, R: 1.7, zemin: 'tas_kesme', S: V(0, [['masa_mermer', -0.1, 0.62, 0.6], ['masa_ahsap', 0.35, -0.35, 0.3], ['masa_ahsap', -0.7, -1.2, 0.5], ['ortu', -0.7, -1.2, 0.5]]) }),
    ortu: () => ({ goz: [1.1, 1.25, 0.5], hedef: [0, 0.62, 0], fov: 40, f: 0.002, R: 0.8, zemin: 'tas_kesme', S: V(0, [['masa_ahsap', 0, 0, 0.3], ['ortu', 0, 0, 0.3]]) }),
  };
  const ag = {}; const agAl = (ad) => { if (ag[ad]) return ag[ad]; const e = uretBir(ad), g = {}; for (const p of e.parcalar) { const t = p.saydam || 'opak'; (g[t] = g[t] || []).push(p); }
    const o = {}; for (const t in g) { let n = 0, d = 0; for (const p of g[t]) { n += p.konum.length / 3; d += p.dizin.length; } const A = new Float32Array(n * 14), I = new Uint32Array(d); let k = 0, q = 0; for (const p of g[t]) { const b = k, no = MALZEME_NO[p.malzeme] ?? 0; for (let i = 0; i < p.konum.length / 3; i++, k++) { const rk = (j) => p.renk[j] * (p.renkK ? p.renkK[i * 3 + j] : 1); A.set([p.konum[i * 3], p.konum[i * 3 + 1], p.konum[i * 3 + 2], p.normal[i * 3], p.normal[i * 3 + 1], p.normal[i * 3 + 2], p.uv[i * 2], p.uv[i * 2 + 1], rk(0), rk(1), rk(2), no, p.puruz ?? 1, p.metal ?? 1], k * 14); } for (const i of p.dizin) I[q++] = i + b; }
      const vao = gl.createVertexArray(); G.vao(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, A, gl.STATIC_DRAW); [[3, 0], [3, 12], [2, 24], [3, 32], [3, 44]].forEach(([s, of], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, s, gl.FLOAT, false, 56, of); }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW); G.vao(null); o[t] = { vao, n: d }; } return ag[ad] = o; };
  const VS = `#include <Kare>
layout(location=0) in vec3 aK;layout(location=1) in vec3 aN;layout(location=2) in vec2 aUv;layout(location=3) in vec3 aR;layout(location=4) in vec3 aM;uniform vec4 uYer,uQ;uniform mat4 uCiz;out vec3 vP,vN,vR,vM,vY;out vec2 vUv;
vec3 dn(vec4 q,vec3 v){vec3 t=2.*cross(q.xyz,v);return v+q.w*t+cross(q.xyz,t);}
void main(){vP=dn(uQ,aK)+uYer.xyz;vY=aK;vN=dn(uQ,aN);vR=aR;vM=aM;vUv=aUv;gl_Position=uCiz*vec4(vP,1.);}`;
  const ORTAK = `#include <Kare>
#include <ortak>
uniform vec3 uGok,uGokI,uJL;uniform mat4 uGM,uSM;uniform sampler2DShadow uGG,uSG;
vec3 ortam(vec3 d,float r){ // ikindi: alçak güneş, deniz parıltısı, karşı kıyı, çınar yaprakları
  float w=.02+r*.7,y=d.y,g=max(dot(d,uGunes.xyz),0.);vec3 c=mix(vec3(1.25,.92,.62),vec3(.34,.50,.82),smoothstep(-.02-w*.5,.55+w*.5,y));c+=vec3(1.,.62,.30)*(1.5*pow(g,mix(60.,4.,r))+.7*pow(g,5.));
  float bati=smoothstep(-.2,.5,-d.x);vec3 su=mix(vec3(.30,.33,.34),vec3(1.5,1.0,.6),pow(max(0.,1.-abs(d.z+d.x*.364)*2.2),2.)*bati)*(.75+.5*gur(vec2(d.z*30.,d.y*260.))*(1.-r));vec3 yer=mix(vec3(.17,.14,.11),su,bati*smoothstep(-.32-w,-.10,y));
  float k=smoothstep(w,-w,y);c=mix(c,yer,k);float kiyi=.045+.03*gur(vec2(atan(d.z,d.x)*9.,1.));float s=smoothstep(kiyi+w*.6,kiyi-w*.6,y)*smoothstep(-.02-w,.0,y);c=mix(c,vec3(.33,.28,.27),s*(1.-r)*.8);
  float yap=smoothstep(.42,.60,fbm(d*5.5+3.,3)+.38*smoothstep(.1,.9,y)+.25*smoothstep(.2,-.8,-d.x)-.32);c=mix(c,vec3(.13,.14,.05)+vec3(.35,.26,.05)*pow(g,3.),yap*smoothstep(-.05,.18+w,y)*(1.-.45*r));return c;}
float golge(sampler2DShadow s,mat4 m,vec3 p){vec3 q=(m*vec4(p,1.)).xyz;if(any(greaterThan(abs(q.xy-.5),vec2(.499))))return 1.;return texture(s,vec3(q.xy,q.z-.0004));}
`;
  const P = G.program({ ad: 'masa', vs: VS, fs: `${ORTAK}
#include <doku>
in vec3 vP,vN,vR,vM,vY;in vec2 vUv;out vec4 o;
void main(){vec3 N0=normalize(vN);if(!gl_FrontFacing)N0=-N0;vec3 v=normalize(uKam.xyz-vP);int m=int(vM.x+.5);vec3 al,nt;float pu,ao,yk;vec2 dx=dFdx(vUv),dy=dFdy(vUv);dokuOkuR(m,vUv,al,nt,pu,ao,yk);dokuAyrinti(m,vUv,dx,dy,al,nt,pu);
  vec3 p1=dFdx(vP),p2=dFdy(vP),a=cross(p2,N0),b=cross(N0,p1),T=a*dx.x+b*dy.x,B=a*dx.y+b*dy.y;float s=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20));vec3 N=normalize(mat3(T*s,B*s,N0)*nt);vec3 r=dokuBoya(m,al,vR);
  pu=clamp(pu*vM.y,.035,1.);float me=clamp(uMalzeme[m].w*vM.z,0.,1.);vec3 f0=mix(vec3(.04),r,me),yd=r*(1.-me);float g=golge(uGG,uGM,vP+N0*.0006),k=golge(uSG,uSM,vP+N0*.0008);
  vec3 c=isikla(N,v,uJL,yd,f0,max(pu,.06))*uGunesI.rgb*g*step(0.,dot(N0,uJL));c+=2.*yd*uGokI*max(dot(N,uGok),0.)*k;c+=yd*vec3(.17,.13,.09)*(.55-.45*N.y)*ao;
  vec3 R=reflect(-v,N);float oc=mix(.55,1.,k)*ao;c+=ortam(R,pu)*ortamBRDF(f0,pu,abs(dot(N,v))+1e-3)*oc*smoothstep(-.35,.05,dot(R,N0)+.2);o=vec4(min(c,vec3(60)),1);}` });
  const PC = G.program({ ad: 'cam', vs: VS, tanim: {}, fs: `${ORTAK}
uniform sampler2D uSahne;uniform int uSivi;in vec3 vP,vN,vR,vM,vY;in vec2 vUv;out vec4 o;
void main(){vec3 N=normalize(vN),v=normalize(uKam.xyz-vP);if(!gl_FrontFacing)N=-N;float nv=clamp(abs(dot(N,v)),.002,1.),F=.04+.96*pow(1.-nv,5.);vec3 Ng=(uG*vec4(N,0.)).xyz;vec2 uv=gl_FragCoord.xy*uEkran.zw;vec3 R=reflect(-v,N);
  float g=golge(uGG,uGM,vP+N*.004);vec3 sp=(ortam(R,.03)*F*.9+min(vec3(30.),isikla(N,v,uJL,vec3(0),vec3(.04),.07)*uGunesI.rgb*g));
  if(uSivi==1){vec3 T=refract(-v,N,1./1.34);vec3 A=-log(clamp(vR,vec3(.004),vec3(.99)));float L=nv*1.25+.12;vec3 e=mix(ortam(normalize(vec3(T.x,-T.y*.25+.06,T.z)),.12),texture(uSahne,uv-Ng.xy*.05).rgb,.35);float h=smoothstep(0.,.02,vY.y);e+=vec3(2.6,2.1,1.5)*pow(max(dot(-v,uGunes.xyz),0.),2.)*(.4+.6*g);o=vec4(e*exp(-A*L)*mix(.75,1.,h)*(1.-F)+sp,1);return;}
  float ka=pow(1.-nv,3.);vec3 ar=texture(uSahne,clamp(uv-Ng.xy*vec2(uEkran.w/uEkran.z,1.)*.028*(.3+ka*2.),vec2(.002),vec2(.998))).rgb;vec3 T=refract(-v,N,.66);ar=mix(ar,ortam(T,.05)*.55,ka*.45);o=vec4(ar*pow(vR,vec3(1.+2.*ka))*(1.-F)*mix(.97,.72,ka)+sp,1);}` });
  const PG = G.program({ ad: 'golge', vs: VS, fs: 'void main(){}' }), PZ = G.program({ ad: 'zemin', vs: 'void main(){}', fs: 'void main(){}' }); void PZ;
  const PA = G.program({ ad: 'arka', fs: `${ORTAK}
in vec2 vUv;uniform mat4 uTers;out vec4 o;void main(){vec4 a=uTers*vec4(vUv*2.-1.,1.,1.);o=vec4(ortam(normalize(a.xyz/a.w-uKam.xyz),.16),1);}` });
  const PK = G.program({ ad: 'kopya', fs: 'uniform sampler2D uD;in vec2 vUv;out vec4 o;void main(){o=texelFetch(uD,ivec2(gl_FragCoord.xy),0);}' });
  const PS = G.program({ ad: 'son', fs: `#include <ortak>
uniform sampler2D uD;uniform float uN,uPoz;in vec2 vUv;out vec4 o;void main(){vec3 x=texelFetch(uD,ivec2(gl_FragCoord.xy),0).rgb/uN*uPoz;vec2 q=vUv-.5;x*=1.-.35*dot(q,q);x=mat3(.842,.0423,.0424,.0784,.878,.0784,.0792,.0792,.879)*x;x=clamp((log2(max(x,1e-6))+10.)/16.5,0.,1.);vec3 a=x*x,b=a*a;x=15.5*b*a-40.14*b*x+31.96*b-6.868*a*x+.4298*a+.1191*x-.00232;x=pow(max(x,0.),vec3(1.12));x=mix(vec3(dot(x,vec3(.2126,.7152,.0722))),x,1.18);x=mat3(1.1969,-.0529,-.0530,-.0980,1.1519,-.0980,-.0990,-.0990,1.1511)*x;o=vec4(clamp(x,0.,1.)+(h12(gl_FragCoord.xy)-.5)/255.,1);}` });
  const renk = () => G.doku({ w: W, h: H, bicim: 'rgba16f' }), R1 = renk(), R2 = renk(), T = G.doku({ w: W, h: H, bicim: 'rgba32f', filtre: 'yakin' }), HA = G.hedef({ renkler: [R1], derinlik: G.doku({ w: W, h: H, bicim: 'd32f', filtre: 'yakin' }) }), HC = G.hedef({ renkler: [R2] }), HT = G.hedef({ renkler: [T] });
  const gd = () => G.doku({ w: 2048, h: 2048, bicim: 'd32f', kiyas: true }), g1 = gd(), g2 = gd(), HG = G.hedef({ derinlik: g1 }), HS = G.hedef({ derinlik: g2 });
  const gunes = M.birim([-0.912, 0.242, 0.332]), z = M.zar(3); let gor = null, no = -1, n = 0, t0 = 0;
  const hazirla = (ad) => { const g = G_[ad](); if (g.zemin) { const s = 6, p = { konum: [-s, 0, -s, -s, 0, s, s, 0, s, s, 0, -s], uv: [-s, -s, -s, s, s, s, s, -s] }; const A = new Float32Array(4 * 14); for (let i = 0; i < 4; i++) A.set([p.konum[i * 3], 0, p.konum[i * 3 + 2], 0, 1, 0, p.uv[i * 2], p.uv[i * 2 + 1], 1, 1, 1, MALZEME_NO[g.zemin], 1, 1], i * 14); const vao = gl.createVertexArray(); G.vao(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, A, gl.STATIC_DRAW); [[3, 0], [3, 12], [2, 24], [3, 32], [3, 44]].forEach(([s2, of], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, s2, gl.FLOAT, false, 56, of); }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW); G.vao(null); ag['zemin' + ad] = { opak: { vao, n: 6 } }; g.S = [...g.S, { esya: 'zemin' + ad, konum: [0, 0, 0], donmeY: 0, zemin: true }]; }
    g.S.forEach(e => agAl(e.esya)); if (!g.zemin && !ag.yer) { hazirlaYer(); } if (!g.zemin) g.S = [...g.S, { esya: 'yer', konum: [0, 0, 0], donmeY: 0, zemin: true }]; g.odakU = g.odak ? M.boy(M.cikar(g.S.find(e => e.esya === g.odak).konum, g.goz)) : M.boy(M.cikar(g.hedef, g.goz)); g.orta = g.orta || [0, 0.05, 0]; return g; };
  const hazirlaYer = () => { G_._y = () => ({ goz: [0, 1, 0], hedef: [0, 0, 1], S: [], zemin: 'tas_kesme' }); hazirla('_y'); ag.yer = ag.zemin_y; };
  const ciz = (Pr, u, tur, suz) => { G.ata(Pr, u); for (const e of gor.S) { if (suz && !suz(e)) continue; const a = ag[e.esya][tur]; if (!a) continue; G.ata(Pr, { uYer: [...e.konum, 0], uQ: e.q || [0, Math.sin(e.donmeY / 2), 0, Math.cos(e.donmeY / 2)] }); G.vao(a.vao); gl.drawElements(gl.TRIANGLES, a.n, gl.UNSIGNED_INT, 0); } };
  const isikM = (yon, R, o) => { const uz = 8, gz = M.ekle(o, yon, uz), u = Math.abs(yon[1]) > 0.98 ? [1, 0, 0] : [0, 1, 0], g = M.mBak(gz, o, u), R2_ = R; return G.tersZ ? M.mCarp([1 / R2_, 0, 0, 0, 0, 1 / R2_, 0, 0, 0, 0, -1 / (2 * uz), 0, 0, 0, 0, 1], g) : M.mCarp([1 / R2_, 0, 0, 0, 0, 1 / R2_, 0, 0, 0, 0, -1 / uz, 0, 0, 0, -1, 1], g); };
  const KUR = G.tersZ ? [0.5, 0, 0, 0, 0, 0.5, 0, 0, 0, 0, 1, 0, 0.5, 0.5, 0, 1] : [0.5, 0, 0, 0, 0, 0.5, 0, 0, 0, 0, 0.5, 0, 0.5, 0.5, 0.5, 1];
  const ortamJS = (d) => { const y = d[1], g = Math.max(0, M.nokta(d, gunes)), k = M.yumusak(-0.05, 0.6, y), yap = 0.55 + 0.35 * Math.sin(d[0] * 9 + 1) * Math.sin(d[2] * 8 + 2); return [0, 1, 2].map(i => ([1.15, .85, .6][i] * (1 - k) + [.36, .52, .84][i] * k) * (y > 0.35 ? 0.55 + 0.5 * (1 - yap) : 1) + [1, .62, .3][i] * .7 * g ** 5); };
  const cubuk = document.createElement('div'); void cubuk;
  const ornek = () => {
    const a = z() * 6.283, r = Math.sqrt(z()) * 0.011, [t1, t2] = (() => { const x = M.birim(M.capraz([0, 1, 0], gunes)); return [x, M.capraz(gunes, x)]; })(), JL = M.birim(M.ekle(M.ekle(gunes, t1, Math.cos(a) * r), t2, Math.sin(a) * r));
    const yy = (n % 64 + z()) / 64, ph = n * 2.39996 + z() * 0.3, s = Math.sqrt(1 - yy * yy), GY = M.birim([Math.cos(ph) * s, Math.max(yy, 0.03), Math.sin(ph) * s]);
    const mG = isikM(JL, gor.R * 1.25, gor.orta), mS = isikM(GY, gor.R * 1.25, gor.orta); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.depthFunc(gl.LEQUAL); gl.depthMask(true);
    const ters = gl.LEQUAL; for (const [Hd, m] of [[HG, mG], [HS, mS]]) { G.bagla(Hd); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2); const f = (e) => !e.zemin; ciz(PG, { uCiz: m }, 'opak', f); if (n % 4 === 0) ciz(PG, { uCiz: m }, 'cam', f); if (n % 2 === 0) ciz(PG, { uCiz: m }, 'sivi', f); gl.disable(gl.POLYGON_OFFSET_FILL); } void ters;
    // mercek açıklığı ve piksel titreşimi
    const l = Math.sqrt(z()) * gor.f, b = z() * 6.283, ile = M.birim(M.cikar(gor.hedef, gor.goz)), sag = M.birim(M.capraz(ile, [0, 1, 0])), yuk = M.capraz(sag, ile), goz = M.ekle(M.ekle(gor.goz, sag, Math.cos(b) * l), yuk, Math.sin(b) * l), od = M.ekle(gor.goz, ile, gor.odakU);
    const uG = M.mBak(goz, od, [0, 1, 0]), uI = M.mBakis(gor.fov * Math.PI / 180, W / H, .02, G.tersZ); uI[8] += (z() - .5) * 2 / W; uI[9] += (z() - .5) * 2 / H; const uGI = M.mCarp(uI, uG), uGIt = M.mTers(uGI);
    K.ata('uG', uG).ata('uI', uI).ata('uGI', uGI).ata('uGIt', uGIt).ata('uGI0', uGI).ata('uKam', [...goz, .02]).ata('uEkran', [W, H, 1 / W, 1 / H]).ata('uZaman', [0, 0, 0, n]).ata('uGunes', [...gunes, 0.01]).ata('uGunesI', [8 * 1.0, 8 * .74, 8 * .46, 0]).yukle();
    const u = { uGok: GY, uGokI: ortamJS(GY), uJL: JL, uGM: M.mCarp(KUR, mG), uSM: M.mCarp(KUR, mS), uGG: g1, uSG: g2, uCiz: uGI };
    gl.depthMask(false); gl.disable(gl.DEPTH_TEST); G.gecis(PA, { ...u, uTers: uGIt }, HA); gl.depthMask(true); gl.enable(gl.DEPTH_TEST); gl.clearDepth(G.tersZ ? 0 : 1); gl.clear(gl.DEPTH_BUFFER_BIT); gl.depthFunc(G.tersZ ? gl.GEQUAL : gl.LEQUAL);
    ciz(P, { ...u, ...D.uniform }, 'opak'); const kopya = () => { gl.disable(gl.DEPTH_TEST); G.gecis(PK, { uD: R1 }, HC); G.bagla(HA); gl.enable(gl.DEPTH_TEST); };
    kopya(); gl.enable(gl.CULL_FACE); ciz(PC, { ...u, uSahne: R2, uSivi: 1 }, 'sivi'); kopya(); gl.cullFace(gl.FRONT); ciz(PC, { ...u, uSahne: R2, uSivi: 0 }, 'cam'); kopya(); gl.cullFace(gl.BACK); ciz(PC, { ...u, uSahne: R2, uSivi: 0 }, 'cam'); gl.disable(gl.CULL_FACE);
    gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); G.gecis(PK, { uD: R1 }, HT); gl.disable(gl.BLEND); n++;
  };
  const adlar = SECIM.liste, on = adlar.map(hazirla); let kareNo = 0;
  const kare = () => { const t = performance.now() / 1000; if (!t0) t0 = t; const i = Math.min(adlar.length - 1, Math.floor((t - t0) / SECIM.sn)); if (i !== no) { no = i; gor = on[i]; n = 0; G.bagla(HT); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
    for (let k = 0; k < 6 && n < 512; k++) ornek(); gl.disable(gl.DEPTH_TEST); G.gecis(PS, { uD: T, uN: n, uPoz: SECIM.poz || 0.8 }, null); window.durum = { cap_m: 0, yutulan: 0, ornek: n, gorunum: adlar[no] }; if (++kareNo % 20 === 0) console.log(adlar[no], n); window.hazir = true; requestAnimationFrame(kare); };
  requestAnimationFrame(kare);
} catch (e) { console.error(e.stack || e); window.hazir = true; }
