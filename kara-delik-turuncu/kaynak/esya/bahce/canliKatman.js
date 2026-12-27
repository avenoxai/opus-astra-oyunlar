// Canlıları motora bağlayan hazır katman (kaynak/cekirdek/motor.js kancaları: golge, gtampon).
// Kullanım: const C = canliKatmanKur(Mo.G, yerlesim.canlilar); Mo.katmanlar.push(C);  kaçış: C.kacir(i, T, yon)  (kayda yazar, geri sarınca kendiliğinden geri döner)
import { CANLI_AG, CANLI_GLSL, canliDurum, canliMatris } from './canlilar.mjs';
const yari = (f) => { const o = new Uint16Array(f.length), a = new Float32Array(1), u = new Uint32Array(a.buffer); for (let i = 0; i < f.length; i++) { a[0] = f[i]; const x = u[0], s = x >>> 16 & 0x8000, e = (x >>> 23 & 255) - 112; o[i] = e <= 0 ? s : e >= 31 ? s | 0x7bff : s | e << 10 | x >>> 13 & 1023; } return o; };
const VS = `
#include <Kare>
#include <ortak>
layout(location=0) in vec3 aK;layout(location=1) in vec3 aN;layout(location=2) in vec3 aP;layout(location=3) in vec3 aNo;layout(location=4) in uvec4 aB;layout(location=5) in vec4 aW;layout(location=6) in vec3 aR;layout(location=7) in float aBo;
uniform sampler2D uTablo;uniform mat4 uM,uMe,uCizM;uniform vec4 uPz,uPze;uniform vec2 uKar;uniform float uKat;
#ifndef GOLGE
out vec3 vK,vN,vP,vNo,vR,vF;flat out int vB;out vec4 vSimdi,vOnce;
#endif
${CANLI_GLSL.kose}
void main(){mat4x3 B=canliKemik(uTablo,aB,aW,uPz,uKar.x);vec3 p=aK;
#ifdef GOLGE
 gl_Position=uCizM*uM*vec4(B*vec4(p,1.),1.);
#else
 int b=int(aBo+.5);vec3 f=tuyYon(aP);f=normalize(f-aNo*dot(f,aNo)+1e-4);if(uKat>0.&&b==0){vec3 t1,t2,s1,s2;taban(normalize(aNo),t1,t2);taban(normalize(aN),s1,s2);p+=(aN*(1.-.35*uKat)+(s1*dot(f,t1)+s2*dot(f,t2))*.75*uKat)*tuyBoy(aP)*uKat;}
 vec4 w=uM*vec4(B*vec4(p,1.),1.);vK=w.xyz;vN=mat3(uM)*(mat3(B)*aN);vP=aP;vNo=aNo;vF=f;vR=aR;vB=b;gl_Position=uGI*w;vSimdi=uGI0*w;vOnce=uGIe*uMe*vec4(canliKemik(uTablo,aB,aW,uPze,uKar.y)*vec4(p,1.),1.);
#endif
}`;
const FS = `
#include <Kare>
#include <ortak>
#include <gpaket>
in vec3 vK,vN,vP,vNo,vR,vF;flat in int vB;in vec4 vSimdi,vOnce;uniform float uKat;uniform vec2 uCins; // cins, tür (0 kedi 1 güvercin 2 martı)
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;layout(location=2) out vec3 o2;layout(location=3) out vec2 o3;
${CANLI_GLSL.parca}
void main(){vec3 N=normalize(vN),al=vR;if(!gl_FrontFacing)N=-N;float pu=.62,ao=1.,ge=0.;if(uKat>0.&&vB!=0)discard;
 if(uCins.y<.5){if(uKat>0.&&tuyBos(vP,normalize(vF),uKat))discard;al=kediRenk(vP,normalize(vNo),uCins.x,vB,vR,pu);if(vB==0||vB==7){float t=gur(vP*vec3(900.,420.,900.)),t2=gur(vP*vec3(260.,140.,260.));al*=.62+.5*t+.25*t2;ao=mix(.55,1.,uKat);N=normalize(N+.3*(vec3(t,t2,gur(vP*700.))-.5));ge=.25;}}
 else{if(vB==6||vB==0){vec2 pl=kusPul(vP,uCins.y>1.5?.019:.0125);al*=(.82+.3*gur(vP*vec3(150.,900.,900.)))*mix(1.,.72+.36*pl.y,vB==0?.18:.6);if(vB==6)ge=.25;}else pu=.35;}
 vec3 dx=dFdx(N),dy=dFdy(N);pu=sqrt(clamp(pu*pu+min(dot(dx,dx)+dot(dy,dy),.5)*.35,0.,1.));o0=vec4(sqrt(clamp(al,0.,1.)),ao);o1=gPaketB(N,pu,0.,ge);o2=vec3(0);o3=(vSimdi.xy/vSimdi.w-vOnce.xy/vOnce.w)*.5;}`;
export function canliKatmanKur(G, kayitlar, { enCokKat = 12 } = {}) {
  const { gl } = G, P = G.program({ ad: 'canlı', vs: VS, fs: FS }), PG = G.program({ ad: 'canlı gölge', vs: VS, fs: 'void main(){}', tanim: { GOLGE: true } }), O = {};
  const ag = (ad) => { if (O[ad]) return O[ad]; const g = CANLI_AG[ad](), a = gl.createVertexArray(); G.vao(a); const at = (q, d, s, tam, norm) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(q); if (tam) gl.vertexAttribIPointer(q, s, gl.UNSIGNED_BYTE, 0, 0); else gl.vertexAttribPointer(q, s, d instanceof Uint8Array ? gl.UNSIGNED_BYTE : gl.FLOAT, !!norm, 0, 0); };
    at(0, g.konum, 3); at(1, g.normal, 3); at(2, g.p0, 3); at(3, g.n0, 3); at(4, g.kemik, 4, true); at(5, g.agirlik, 4, false, true); at(6, g.renk, 3); at(7, g.bolge, 1); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.dizin, gl.STATIC_DRAW); G.vao(null);
    return O[ad] = { a, n: g.dizin.length, t: G.doku({ w: g.tablo.w, h: g.tablo.h, bicim: 'rgba16f', veri: yari(g.tablo.veri) }), kedi: g.tur === 'kedi', no: { kedi: 0, guvercin: 1, marti: 2 }[g.tur], r: g.tur === 'marti' ? .85 : .5 }; };
  let L = [], Tn = null, Tk = null; // kare başına durumlar
  const durum = (k) => { if (Tn === k.T && Tk === k.Te) return; Tn = k.T; Tk = k.Te; L = kayitlar.map((y) => { const S = canliDurum(y, k.T), E = canliDurum(y, k.Te ?? k.T), o = ag(S.ag); return { y, S, o, m: canliMatris(S), me: canliMatris(E), pz: [S.pozA, S.fazA, S.pozB, S.fazB], pe: [E.pozA, E.fazA, E.pozB, E.fazB], kr: [S.karis, E.karis] }; }); };
  return { kayitlar, ag, hazirla: () => Object.keys(CANLI_AG).forEach(ag), // yükleme sırasında çağır (~3 sn CPU)
    kacir: (i, t, yon, ek = {}) => { const y = kayitlar[i]; if (!y.kac || y.kac.t > t) y.kac = { t, yon, ...ek }; },
    golge(Mo, k, i, c) { durum(k); if (i > 2) return; G.ata(PG, { uCizM: c.cm }); for (const q of L) { const s = q.S.konum, m = c.gm, x = m[0] * s[0] + m[4] * s[1] + m[8] * s[2] + m[12], y = m[1] * s[0] + m[5] * s[1] + m[9] * s[2] + m[13]; if (Math.abs(x) > c.r + q.o.r || Math.abs(y) > c.r + q.o.r) continue; G.ata(PG, { uTablo: q.o.t, uM: q.m, uPz: q.pz, uKar: q.kr }); G.vao(q.o.a); gl.drawElements(gl.TRIANGLES, q.o.n, gl.UNSIGNED_INT, 0); } },
    gtampon(Mo, k) { durum(k); const g = k.kam.goz, pk = Mo.H / (2 * Math.tan(k.kam.fov / 2)); for (const q of L) { const s = q.S.konum, r = q.o.r; if (Mo.duzlem?.some(p => p[0] * s[0] + p[1] * s[1] + p[2] * s[2] + p[3] < -r)) continue; const px = r / Math.max(.1, Math.hypot(s[0] - g[0], s[1] - g[1], s[2] - g[2])) * pk; if (px < 1.2) continue; const n = q.o.kedi ? Math.min(enCokKat, Math.round(px / 22)) : 0;
      G.ata(P, { uTablo: q.o.t, uM: q.m, uMe: q.me, uPz: q.pz, uPze: q.pe, uKar: q.kr, uCins: [q.y.cins || 0, q.o.no], uKat: 0 }); G.vao(q.o.a); for (let i = 0; i <= n; i++) { if (i) G.ata(P, { uKat: i / n }); gl.drawElements(gl.TRIANGLES, q.o.n, gl.UNSIGNED_INT, 0); } } } };
}
