// Martı: deliğin hiç yakalayamadığı tek şey. Masada durur, delik yaklaşınca simidi kapıp kaçar; sonra her büyük durakta, simit gagasında, bir an görünür. Geri sarınca döner, simidi masaya bırakır.
// Görünen her şey T'nin ve kayıtlı olayların (S.olay) kapalı fonksiyonu; büyük ölçekte yolu kameranın uzayında yazılıdır, böylece her oyuncuda kadraja girer.
import * as M from '../cekirdek/mat.js'; import veri from '../veri/marti.bin'; import { KB } from '../esya/bahce/marti.mjs'; import * as P from '../esya/bahce/martiPoz.mjs'; import { KULE, KOPRU } from '../sehir/yer.js';
const YOK = 1e9, OLC = .83, W = KB.say * 3, RH = .0545, UCUS = 1.05, qy = a => M.qEksen([0, 1, 0], a), qz = a => M.qEksen([0, 0, 1], a), qx = a => M.qEksen([1, 0, 0], a);
const VS = `#include <Kare>
#include <ortak>
layout(location=0) in vec3 aK;layout(location=1) in vec3 aN;layout(location=2) in vec2 aU;layout(location=3) in uvec4 aB;layout(location=4) in vec4 aW;layout(location=5) in vec3 aR;layout(location=6) in float aBo;
uniform sampler2D uKem;uniform mat4 uM,uMe,uCizM;out vec3 vN,vP,vR;out vec2 vU;flat out int vB;out vec4 vSimdi,vOnce;
mat4x3 kemik(int y){vec4 a=vec4(0),b=vec4(0),c=vec4(0);for(int i=0;i<4;i++){float w=aW[i];if(w<=0.)continue;int x=int(aB[i])*3;a+=w*texelFetch(uKem,ivec2(x,y),0);b+=w*texelFetch(uKem,ivec2(x+1,y),0);c+=w*texelFetch(uKem,ivec2(x+2,y),0);}return transpose(mat3x4(a,b,c));}
void main(){vec3 k=aK*.51199;mat4x3 B=kemik(0);vec4 w=uM*vec4(B*vec4(k,1.),1.);vN=mat3(uM)*(mat3(B)*aN);vP=k;vU=aU*1.02400;vR=aR*aR;vB=int(aBo+.5);
#ifdef CIZM
 gl_Position=uCizM*w;vSimdi=vOnce=vec4(1);
#else
 gl_Position=uGI*w;vSimdi=uGI0*w;vOnce=uGIe*(uMe*vec4(kemik(1)*vec4(k,1.),1.));
#endif
}`;
const FS = `#include <Kare>
#include <ortak>
#include <gpaket>
in vec3 vN,vP,vR;in vec2 vU;flat in int vB;in vec4 vSimdi,vOnce;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;layout(location=2) out vec3 o2;layout(location=3) out vec2 o3;
vec2 pul(vec2 u){float h=0.,g=1.;for(int i=0;i<3;i++){float r=floor(u.x*1.6)+float(1-i),m=mod(r,2.);vec2 c=vec2((r+.5)/1.6,floor(u.y+.5*m)+.5-.5*m),d=(u-c)*vec2(1.15,1.75);float l=length(d);if(l<1.){h=1.-l*l*.5;g=smoothstep(1.,.74,l);break;}}return vec2(h,g);}
void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 al=vR;float pu=.7,ge=0.,ao=1.;
 if(vB==0){float a=gur(vP*vec3(420.,1500.,1500.)),b=gur(vP*vec3(150.,210.,210.));vec2 q=pul(vec2(-vP.x,vP.y+abs(vP.z)*.4)/.0105);al*=.90+.13*a+.05*b;float c=gur(vP*vec3(95.,150.,150.));al*=mix(1.,.72+.28*q.y,.62*smoothstep(.10,.05,vP.x))*(.86+.2*c);N=normalize(N+.30*(vec3(a,b,c)-.5));ao=mix(.55,1.,smoothstep(.066,.125,vP.y+.12*abs(vP.z)))*mix(.72,1.,smoothstep(.150,.176,vP.y+.35*(vP.x-.09))+smoothstep(.150,.120,vP.y));ge=.25;pu=.78;}
 else if(vB==1){pu=.06;}
 else if(vB==6){pu=.42;}
 else if(vB==3){al*=.88+.2*gur(vP*vec3(260.,900.,900.));pu=.30;}
 else if(vB==4){float a=sin(vP.y*2100.+gur(vP*300.)*2.);al*=.82+.12*a+.16*gur(vP*500.);pu=.46;}
 else if(vB==5){float x=vU.x,y=vU.y,s=smoothstep(.13,.04,abs(x)),b=gur(vec2(y*170.-abs(x)*20.,x*2.5+vP.z*90.)),c=gur(vec2(y*46.-abs(x)*7.,x*1.5+vP.z*60.));al*=.84+.20*b+.10*c;al=mix(al,al*.72+.05,s*.55);al*=1.-.24*smoothstep(.70,1.,abs(x));N=normalize(N+vec3(.10*(b-.5)));ge=.5;pu=.6;}
 else if(vB>=8){if(vB==8){al*=.72+.55*gur(vP*vec3(60.))*(.7+.6*gur(vP*vec3(420.)));N=normalize(N+.12*(vec3(gur(vP*900.))-.5));}pu=.42;}
 else{vec2 q=pul(vec2(vU.y,vU.x)/.0135);float b=gur(vec2(vU.y*900.,vU.x*2600.));al*=(.90+.14*b)*mix(1.,.76+.24*q.y,.7);ge=.4;pu=.66;}
 o0=vec4(sqrt(clamp(al,0.,1.)),ao);o1=gPaketB(N,pu,0.,ge);o2=vec3(0);o3=(vSimdi.xy/vSimdi.w-vOnce.xy/vOnce.w)*.5;}`;
const bez = (A, t) => { const s = 1 - t, a = s * s * s, b = 3 * s * s * t, c = 3 * s * t * t, d = t * t * t; return [0, 1, 2].map(i => A[0][i] * a + A[1][i] * b + A[2][i] * c + A[3][i] * d); };
const yonel = (v, yat = 0, eg = .8) => { const u = Math.hypot(v[0], v[2]); return [qy(Math.atan2(-v[2], v[0])), qz(Math.atan2(v[1], u) * eg), qx(yat)].reduce(M.qCarp); };
// durak geçişleri: kameranın uzayında (sağ, yukarı, ileri) martı metresi; [süre, yol, kanat]
const GECIS = {
  sokak: { sure: 2.3, yol: [[-5.8, 1.7, 6.4], [-1.7, .55, 4.2], [.35, .30, 2.3], [2.2, .85, .95]], kanat: (u) => 1 - M.yumusak(.30, .45, u) + M.yumusak(.72, .82, u), hz: 3.7, us: 1.1, yat: .25 },
  vapur: { sure: 2.5, yol: [null, [.9, .9, 4.2], [-.10, .42, 2.3], [-2.0, .95, .95]], kanat: (u) => 1 - M.yumusak(.55, .8, u), hz: 3.6, us: 1.25, yat: -.22 },
  kule: { sure: 3.0, yol: [[1.80, .52, 1.55], [1.55, .44, 2.3], [1.22, .60, 3.0], [.95, 2.3, 3.9]], kanat: (u) => 1 - M.yumusak(.10, .20, u) + M.yumusak(.66, .78, u), hz: 3.2, us: 1.2, yat: -.24 },
  kopru: { sure: 2.9, yol: [[1.85, .04, 1.5], [1.45, .26, 2.2], [1.15, .66, 2.9], [.9, 2.4, 3.9]], kanat: (u) => 1 - M.yumusak(.2, .34, u) + M.yumusak(.74, .84, u), hz: 3.1, us: 1, yat: -.26 },
};
export async function martiEk({ Mo, G, D, telefon }) {
  const gl = G.gl, ham = new Uint8Array(await new Response(new Blob([veri]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()), n0 = new DataView(ham.buffer).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(ham.subarray(4, 4 + n0))), bas = 4 + n0, TI = { Int16Array, Uint8Array, Uint16Array, Uint32Array };
  const al = (k) => { const [t, o, l] = J.d[k]; return new TI[t](ham.buffer, bas + o, l); }, vao = gl.createVertexArray(); G.vao(vao); const at = (q, k, s, tip, norm, tam) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, al(k), gl.STATIC_DRAW); gl.enableVertexAttribArray(q); tam ? gl.vertexAttribIPointer(q, s, tip, 0, 0) : gl.vertexAttribPointer(q, s, tip, norm, 0, 0); };
  at(0, 'konum', 3, gl.SHORT, true); at(1, 'normal', 3, gl.SHORT, true); at(2, 'uv', 2, gl.SHORT, true); at(3, 'kemik', 4, gl.UNSIGNED_BYTE, false, true); at(4, 'agirlik', 4, gl.UNSIGNED_BYTE, true); at(5, 'renk', 3, gl.UNSIGNED_BYTE, true); at(6, 'bolge', 1, gl.UNSIGNED_BYTE, false); const d = al('dizin'), nd = d.length, tip = d instanceof Uint16Array ? gl.UNSIGNED_SHORT : gl.UNSIGNED_INT; gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, d, gl.STATIC_DRAW); G.vao(null);
  const pG = G.program({ ad: 'martı G', vs: VS, fs: FS }), pS = G.program({ ad: 'martı gölge', vs: VS, fs: 'void main(){}', tanim: { CIZM: true } }), TX = [0, 1, 2].map(() => G.doku({ w: W, h: 2, bicim: 'rgba32f', filtre: 'yakin' })), V = new Float32Array(W * 4 * 2);
  const S = { olay: [], yer: null, sN: null, sNo: -1, tasi: null, yb: 0 }; let sim = null, h = null, once = null, tx = 0, kare = 0, ofs = 0, durT = 0, gorundu = false;
  // yer: simidin arkası, masanın sol kenarı. Simit masa düzeninden okunur; yeri değişirse martı da onunla gelir
  const kur = () => { let e = 1e9; for (const N of D.nesneler) if (N.E && N.E.ad === 'simit') { const u = Math.hypot(N.konum[0], N.konum[2]); if (u < e) { e = u; S.sN = N; } } const k = S.sN && e < .4 ? S.sN.konum : [.028, .735, .222]; if (e >= .4) S.sN = null; let x = k[0] - .132, z = k[2] + .074; const u = Math.hypot(x, z), m = Math.min(1, .315 / u); S.yer = { k: [x * m, .7352, z * m], yon: .82, s: [...k], sq: S.sN ? [...S.sN.donme] : [0, 0, 0, 1] }; S.tasi = D.nesne('simit', { konum: [0, -90, 0] }); S.tasi.gizli = true; S.tasi.golgesiz = true; };
  const yerel = (r, q, s, p) => M.cikar(M.carp(M.qDondur(M.qTers(q), M.cikar(p, r)), 1 / s), [.09, .2, 0]); // dünya noktası -> martının başından bakış yönü
  const hedefler = (r, q, s, dl, kam) => ({ delik: yerel(r, q, s, dl.k), kamera: yerel(r, q, s, kam.goz), simit: yerel(r, q, s, M.topla(S.yer.s, [-.04, .012, .02])) });
  const taban = (kam) => { const f = M.birim(M.cikar(kam.hedef, kam.goz)), s = M.birim(M.capraz(f, [0, 1, 0])), u = M.capraz(s, f); return { f, s, u, dun: (p, k) => M.topla(kam.goz, M.topla(M.topla(M.carp(s, p[0] * k), M.carp(u, p[1] * k)), M.carp(f, p[2] * k))), ic: (p, k) => { const d = M.cikar(p, kam.goz); return [M.nokta(d, s) / k, M.nokta(d, u) / k, M.nokta(d, f) / k]; } }; };
  const gov = (c, q, s) => M.cikar(c, M.qDondur(q, [0, .115 * s, 0])); // gövde ortasından ayak kökü
  const simitte = (p, r, q, s, sal) => { const c = P.coz(p), Q = [M.qCarp(q, c.q), qz(-(1.18 + sal)), qy(.6)].reduce(M.qCarp), g = M.topla(r, M.qDondur(q, M.carp(c.yer(P.GAGA), s))), so = s / OLC, m = M.topla(g, M.qDondur(M.qCarp(q, M.qCarp(c.q, qz(-(1.18 + sal)))), [RH * so, 0, 0])); return { konum: M.cikar(m, M.qDondur(Q, [0, .0115 * so, 0])), donme: Q, olcek: so }; };
  // T anındaki hâl: { p poz, r kök, q dönme, s ölçek, sm simit, uzay (kameranın uzayında mı) } ya da null
  const hal = (T, kam, dl) => {
    let o = null; for (const x of S.olay) if (x.T <= T) o = x; const Y = S.yer, q0 = qy(Y.yon);
    if (!o) return { p: P.dur(T + ofs, hedefler(Y.k, q0, OLC, dl, kam)), r: Y.k, q: q0, s: OLC, masa: true }; const t = T - o.T;
    if (o.tip === 'kac') { if (t > P.SICRA + UCUS) return null; const B = hedefler(Y.k, q0, OLC, dl, kam), p = P.karis(P.dur(o.T + ofs, B), P.kalk(t, B, o.al), M.yumusak(0, .07, t)); let r = Y.k, q = q0, s = OLC;
      if (t > P.SICRA) { const u = (t - P.SICRA) / UCUS, v = Math.pow(u, 1.5), c0 = M.topla(Y.k, [0, .115 * s, 0]), yo = [c0, M.topla(c0, [.17, .13, -.09]), o.g[0], o.g[1]], c = bez(yo, v), w = M.yumusak(0, .30, u), y = M.cikar(bez(yo, v + .02), bez(yo, v - .01)); q = M.qAra(q0, yonel(y, .42 * Math.sin(Math.min(1, u * 1.6) * Math.PI), .55), w); r = M.karis(M.topla(Y.k, M.cikar(c, c0)), gov(c, q, s), w); }
      let sm = null; if (o.al && t >= P.KAP) { const a = simitte(p, r, q, s, .16 * Math.sin((t - P.KAP) * 13) * Math.exp(-(t - P.KAP) * .8) + (t > P.SICRA ? .12 : 0)), w = M.yumusak(P.KAP, P.KAP + .15, t); sm = w >= 1 ? a : { konum: M.karis(o.sk, a.konum, w), donme: M.qAra(o.sq, a.donme, w), olcek: 1 }; } return { p, r, q, s, sm, masa: t < P.SICRA + .3 }; }
    const sim_ = (p, r, q, s, k) => S.simitVar(o.T) ? simitte(p, r, q, s, .10 * Math.sin(t * k) + .10) : null;
    const E = GECIS[o.tip], u = t / E.sure; if (u > 1) return null; const K = taban(kam), k = Math.max(kam.yakin * 1.7, .5), yo = [...E.yol]; if (o.tip === 'sokak' && o.bas) { const b = M.karis(K.ic(o.bas, k), o.bc, M.yumusak(.02, .30, u)); yo[0] = b; yo[1] = [b[0] * .5 - .5, b[2] * .06, b[2] * .72]; } else if (!yo[0]) yo[0] = o.bc ? M.karis(K.ic(o.bas, k), o.bc, M.yumusak(.04, .40, u)) : [3, .4, 6]; // başlangıç dünyada sabit, sonra kameranın uzayına geçer
    const v = 1 - Math.pow(1 - u, E.us), c = bez(yo, v), a = bez(yo, v + .015), b = bez(yo, v - .015), s = k, q = yonel(M.cikar(K.dun(a, k), K.dun(b, k)), E.yat * (1 + .3 * Math.sin(t * 1.9)), .8), p = P.karis(P.suzul(t + 1), P.cirp(t * E.hz), E.kanat(u)), r = gov(K.dun(c, k), q, s); return { p, r, q, s, sm: sim_(p, r, q, s, 5), uzay: true };
  };
  S.simitVar = (T) => S.olay.some(o => o.tip === 'kac' && o.al && o.T + P.KAP <= T);
  // --- oyun adımı: olaylar
  const ses = (konum, guc) => { try { sim.olay('marti', -1, { konum, guc }); } catch { } }, oldu = (tip) => S.olay.some(o => o.tip === tip);
  const adim = (Sm, etkin, C) => {
    sim = Sm; if (!S.yer) return; const T = Sm.T, dl = Sm.delik, R = dl.R, k = dl.k; if (S.sNo < 0 && S.sN) { let e = 1e9; Sm.nesneler.forEach((n, i) => { if (n.ad !== 'simit') return; const u = Math.hypot(Sm.K[i * 3] - S.yer.s[0], Sm.K[i * 3 + 2] - S.yer.s[2]); if (u < e) { e = u; S.sNo = i; } }); S.yb = Sm.yutBoy[S.sNo]; }
    if (!etkin || !C) return; const i = S.sNo, kac = S.olay[0], K = () => { const kam = C.goz(C.simdi); return { kam, ...taban(kam) }; };
    if (!kac) { const u = Math.hypot(k[0] - S.yer.s[0], k[2] - S.yer.s[2]); if (S.u0 === undefined) S.u0 = u; if (T < .9) return; const { dun } = K(), al = i >= 0 && Sm.nesneler[i].tYut > 1e8 && Math.hypot(Sm.K[i * 3] - S.yer.s[0], Sm.K[i * 3 + 1] - S.yer.s[1], Sm.K[i * 3 + 2] - S.yer.s[2]) < .05; S.olay.push({ tip: 'kac', T, al, sk: i >= 0 ? [...Sm.K.subarray(i * 3, i * 3 + 3)] : null, sq: i >= 0 ? [...Sm.Q.subarray(i * 4, i * 4 + 4)] : null, g: [dun([-.50, .30, 1.10], 1), dun([-1.50, .95, 3.20], 1)] }); ses(S.yer.k, 1); return; }
    if (kac.al && T >= kac.T + P.KAP && Sm.yutBoy[i] < 1e5) { if (Sm.nesneler[i].tYut > 1e8) Sm.yutBoy[i] = 1e6; else kac.al = false; } // simit artık martının
    if (T < kac.T + 3) return; const son = S.olay[S.olay.length - 1];
    // çap ~1 m: şemsiyenin tepesinden kalkar (tepe kadrajın üst kıyısındayken), yoksa sokağın içinden gelir
    if (!oldu('sokak') && R > .40 && R < 1.6) { const { ic, kam } = K(), tn = Math.tan(kam.fov / 2); let b = null, e = 1e9; for (const N of D.nesneler) { if (!N.E || !/^(semsiye|simit_arabasi|kestane_arabasi)$/.test(N.E.ad) || N.tYut < 1e8) continue; const t = [N.konum[0], N.konum[1] + N.E.kutuMin[1] + N.E.kutuBoy[1] + .05, N.konum[2]], c = ic(t, 1), y = c[1] / c[2]; if (c[2] < 2.5 || c[2] > 22 * R + 6 || Math.abs(c[0] / c[2]) > tn * 1.35 || y < tn * .72 || y > tn * 1.5) continue; if (c[2] < e) { e = c[2]; b = t; } }
      if (!b && R < .62) return; S.olay.push({ tip: 'sokak', T, bas: b, bc: b && ic(b, Math.max(kam.yakin * 1.7, .5)) }); ses(b || [k[0], k[1] + R, k[2]], .8); return; }
    if (R < 1.6) return;
    if (son.tip !== 'kac' && T < son.T + 3.2) return;
    if (!oldu('vapur') && R > 3.6 && R < 14) { for (const N of D.nesneler) { if (!N.E || N.E.ad !== 'vapur' || N.gizli || N.tYut < 1e8) continue; const u = Math.hypot(N.konum[0] - k[0], N.konum[2] - k[2]); if (u > 5.5 * R + 22) continue; const { ic, kam } = K(), bas = M.topla(N.konum, [0, N.E.kutuMin[1] + N.E.kutuBoy[1] * .8, 0]), bc = ic(bas, kam.yakin * 1.7), tn = Math.tan(kam.fov / 2); S.olay.push({ tip: 'vapur', T, bas, bc: bc[2] > 4 && Math.abs(bc[0] / bc[2]) < tn * 2.4 ? bc : null }); ses(N.konum, 1); return; } }
    if (!oldu('kule') && R >= 14.5 && R < 60) { const u = Math.hypot(k[0] - KULE.x, k[2] - KULE.z) - 8.2; if (u < R * (4.8 - 2.6 * M.yumusak(30, 80, R))) { S.olay.push({ tip: 'kule', T }); ses([k[0], k[1] + R, k[2]], 1); return; } }
    if (!oldu('kopru') && R >= 55 && !Mo.oteki?.hal(T).faz) { const a = (KOPRU.az || 0) * Math.PI / 180, e = [Math.sin(a), -Math.cos(a)], x = k[0] - KOPRU.x, z = k[2] - KOPRU.z, q = M.sinir(x * e[0] + z * e[1], -540, 540); if (Math.hypot(x - e[0] * q, z - e[1] * q) < 2.9 * R) { S.olay.push({ tip: 'kopru', T }); ses([k[0], k[1] + R, k[2]], 1); } }
  };
  const buda = (T) => { while (S.olay.length && S.olay[S.olay.length - 1].T > T) S.olay.pop(); if (sim && S.sNo >= 0 && !(S.olay[0] && S.olay[0].al && T >= S.olay[0].T + P.KAP)) sim.yutBoy[S.sNo] = S.yb; };
  const guncelle = ({ T, Te, kam, delik }) => {
    if (!S.yer) kur(); kare++; if (T <= 0) { const a = performance.now() / 1000; if (durT) ofs += Math.min(.05, a - durT); durT = a; } else durT = 0; // zaman başta dururken de soluk alır
    const y = hal(T, kam, delik); if (S.sN) S.sN.gizli = S.simitVar(T); const N = S.tasi; if (y && y.sm && !y.uzay) { Object.assign(N, { konum: y.sm.konum, donme: y.sm.donme, olcek: y.sm.olcek, gizli: false }); D.yaz(N); if (!gorundu) D.yaz(N); gorundu = true; } else { N.gizli = true; gorundu = false; }
    if (!y) { h = null; once = null; return; } V.copyWithin(W * 4, 0, W * 4); P.coz(y.p, V, 0); { const o = KB.simit * 12; if (y.sm && y.uzay) { const qi = M.qTers(y.q), Q = M.qCarp(qi, y.sm.donme), k = M.carp(M.qDondur(qi, M.cikar(y.sm.konum, y.r)), 1 / y.s), b = y.sm.olcek / y.s, e = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(a => M.carp(M.qDondur(Q, a), b)); for (let r = 0; r < 3; r++) V.set([e[0][r], e[1][r], e[2][r], k[r]], o + r * 4); } else for (let r = 0; r < 3; r++) V.set([0, 0, 0, P.GAGA[r]], o + r * 4); } // uzak geçişte simit de bu ağdan: deliği örten yakın eşyayı silen kural martıya işlemesin
    const X = M.carp(M.qDondur(y.q, [1, 0, 0]), y.s), Yy = M.carp(M.qDondur(y.q, [0, 1, 0]), y.s), Z = M.carp(M.qDondur(y.q, [0, 0, 1]), y.s), m = [...X, 0, ...Yy, 0, ...Z, 0, ...y.r, 1]; if (!once) V.copyWithin(W * 4, 0, W * 4); y.m = m; y.me = once || m; once = m; h = y; tx = (tx + 1) % 3; G.dokuYaz(TX[tx], V);
  };
  const ciz = (Pr, u) => { gl.disable(gl.CULL_FACE); G.ata(Pr, { ...u, uKem: TX[tx], uM: h.m, uMe: h.me }); G.vao(vao); gl.drawElements(gl.TRIANGLES, nd, tip, 0); D.ucgen += nd / 3; D.cizim++; };
  const katman = {
    golge(_, k, i, c) { if (!h || h.uzay || .5 * h.s < c.tx * 5) return; const p = h.r, x = c.gm[0] * p[0] + c.gm[4] * p[1] + c.gm[8] * p[2] + c.gm[12], y = c.gm[1] * p[0] + c.gm[5] * p[1] + c.gm[9] * p[2] + c.gm[13]; if (Math.abs(x) < c.r + .6 * h.s && Math.abs(y) < c.r + .6 * h.s) ciz(pS, { uCizM: c.cm }); },
    gtampon() { if (!h) return; for (const d of Mo.duzlem) if (d[0] * h.r[0] + d[1] * h.r[1] + d[2] * h.r[2] + d[3] < -.65 * h.s) return; ciz(pG, {}); },
  };
  if (window.KURU) window.MARTI = { S, hal, get h() { return h; } };
  return { katman, programlar: [pG, pS], adim, buda, guncelle };
}
