// Canlılar: kedi, güvercin, martı. Kaçış anı kayıtlı (kac.t); görünen her şey canliDurum(k, T). Delik yaklaşınca ürkerler, yutulmazlar.
import * as M from '../cekirdek/mat.js'; import veri from '../veri/canli.bin'; import { canliDurum, canliMatris, CANLI_GLSL } from '../esya/bahce/canlilar.mjs';
const VS = `#include <Kare>
#include <ortak>
layout(location=0) in vec3 aK;layout(location=1) in vec3 aN;layout(location=2) in vec3 aP;layout(location=3) in vec3 aNo;layout(location=4) in uvec4 aB;layout(location=5) in vec4 aW;layout(location=6) in vec3 aR;layout(location=7) in float aBo;
uniform sampler2D uTablo;uniform mat4 uM,uMe,uCizM;uniform vec4 uPz,uPe,uCk,uCe;uniform float uKat;out vec3 vK,vN,vP,vNo,vR,vF;flat out int vB;out vec4 vSimdi,vOnce;
${CANLI_GLSL.kose}
void main(){mat4x3 B=canliKemik(uTablo,aB,aW,uPz,uCk.x);int b=int(aBo+.5);vec3 k=aK*1.02400,p0=aP*1.02400;vec3 f=tuyYon(p0);f=normalize(f-aNo*dot(f,aNo)+1e-4);vec3 p=k,n=aN;
 if(uKat>0.&&b==0){vec3 y=f-aNo*dot(f,aNo);vec3 t1,t2,s1,s2;taban(normalize(aNo),t1,t2);taban(normalize(aN),s1,s2);vec3 yy=s1*dot(y,t1)+s2*dot(y,t2);p+=(aN*(1.-.35*uKat)+yy*.75*uKat)*tuyBoy(p0)*uKat;}
 vec4 w=uM*vec4(B*vec4(p,1.),1.);vK=w.xyz;vN=mat3(uM)*(mat3(B)*n);vP=p0;vNo=aNo;vF=f;vR=aR*aR;vB=b;
#ifdef CIZM
 gl_Position=uCizM*w;vSimdi=vOnce=vec4(1);
#else
 vec4 e=uMe*vec4(canliKemik(uTablo,aB,aW,uPe,uCe.x)*vec4(p,1.),1.);gl_Position=uGI*w;vSimdi=uGI0*w;vOnce=uGIe*e;
#endif
}`;
const FS = `#include <Kare>
#include <ortak>
#include <gpaket>
in vec3 vK,vN,vP,vNo,vR,vF;flat in int vB;in vec4 vSimdi,vOnce;uniform vec4 uCk;uniform float uKat;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;layout(location=2) out vec3 o2;layout(location=3) out vec2 o3;
${CANLI_GLSL.parca}
void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;float pu=.6,ge=0.;vec3 al=vR;bool kedi=uCk.w<.5;if(uKat>0.&&vB!=0)discard;
 if(kedi){if(uKat>0.&&tuyBos(vP,normalize(vF),uKat))discard;al=kediRenk(vP,normalize(vNo),uCk.z,vB,vR,pu);if(vB==0||vB==7){float t=gur(vP*vec3(900.,420.,900.)),t2=gur(vP*vec3(260.,140.,260.));al*=(.62+.5*t+.25*t2)*mix(.55,1.12,uKat);N=normalize(N+.3*(vec3(t,t2,gur(vP*700.))-.5));ge=.3;}}
 else{if(vB==6||vB==0){float t=gur(vP*vec3(150.,900.,900.));al*=.82+.3*t;float bs=uCk.w>1.5?.019:.0125;vec2 pl=kusPul(vP,bs);al*=mix(1.,.72+.36*pl.y,vB==0?.18:.6);}pu=vB==5?.35:.62;ge=vB==6?.5:0.;}
 o0=vec4(sqrt(clamp(al,0.,1.)),mix(.55,1.,uKat));o1=gPaketB(N,pu,0.,ge);o2=vec3(0);o3=(vSimdi.xy/vSimdi.w-vOnce.xy/vOnce.w)*.5;}`;
export async function canliKatmanKur(Mo, { canlilar, telefon, sesle = null }) {
  const { G } = Mo, gl = G.gl, ham = new Uint8Array(await new Response(new Blob([veri]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()), n = new DataView(ham.buffer).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(ham.subarray(4, 4 + n))), bas = 4 + n, AG = {}, TI = { Int16Array, Uint8Array, Uint16Array, Uint32Array, Float32Array };
  for (const [ad, g] of Object.entries(J)) { const al = (k) => { const [t, o, l] = g.d[k]; return new TI[t](ham.slice(bas + o, bas + o + l * TI[t].BYTES_PER_ELEMENT).buffer); }, vao = gl.createVertexArray(); G.vao(vao); const at = (q, k, s, tip, norm, tam) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, al(k), gl.STATIC_DRAW); gl.enableVertexAttribArray(q); tam ? gl.vertexAttribIPointer(q, s, tip, 0, 0) : gl.vertexAttribPointer(q, s, tip, norm, 0, 0); };
    at(0, 'konum', 3, gl.SHORT, true); at(1, 'normal', 3, gl.SHORT, true); at(2, 'p0', 3, gl.SHORT, true); at(3, 'n0', 3, gl.SHORT, true); at(4, 'kemik', 4, gl.UNSIGNED_BYTE, false, true); at(5, 'agirlik', 4, gl.UNSIGNED_BYTE, true); at(6, 'renk', 3, gl.UNSIGNED_BYTE, true); at(7, 'bolge', 1, gl.UNSIGNED_BYTE, false);
    const d = al('dizin'); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, d, gl.STATIC_DRAW); G.vao(null); const t = G.doku({ w: g.tablo[0], h: g.tablo[1], bicim: 'rgba32f', veri: al('tablo') }); AG[ad] = { vao, n: d.length, tip: d instanceof Uint16Array ? gl.UNSIGNED_SHORT : gl.UNSIGNED_INT, t, kedi: g.tur === 'kedi' }; }
  const P = { g: G.program({ ad: 'canlı G', vs: VS, fs: FS }), golge: G.program({ ad: 'canlı gölge', vs: VS, fs: 'void main(){}', tanim: { CIZM: true } }) }, L = canlilar.map(k => ({ k: { ...k }, r: k.tur === 'kedi' ? 0.35 : k.tur === 'marti' ? 0.7 : 0.4 })), S = { L, programlar: Object.values(P) };
  // Oyun adımında: ürkme (sabit adım, kayıtlı)
  S.adim = (T, d) => { for (const o of L) { const k = o.k; if (k.kac || k.poz === 'suzul') continue; const x = k.konum[0] - d.k[0], z = k.konum[2] - d.k[2], u = Math.hypot(x, z), es = k.tur === 'kedi' ? Math.max(0.75, d.R * 7) : Math.max(1.0, d.R * 9); if (u < es && d.k[1] - d.R < k.konum[1] + 0.8 + d.R * 3) { k.kac = { t: T, yon: Math.atan2(-z, x) + ((k.tohum * 0.37) % 1 - 0.5) * 0.9, hiz: k.tur === 'kedi' ? 5.5 + d.R * 3 : 7 + d.R * 4, zemin: 0 }; if (sesle) sesle(k, T); } } };
  S.buda = (T) => { for (const o of L) if (o.k.kac && o.k.kac.t > T) delete o.k.kac; };
  const hz = (o, T) => { const s = canliDurum(o.k, T); return { s, m: canliMatris(s) }; };
  S.guncelle = (T, Te, kam, R) => { for (const o of L) { const a = hz(o, T), b = hz(o, Te); o.a = a; o.b = Math.hypot(a.s.konum[0] - b.s.konum[0], a.s.konum[2] - b.s.konum[2]) > 1 ? a : b; if (AG[b.s.ag] !== AG[a.s.ag]) o.b = a; o.u = Math.hypot(a.s.konum[0] - kam.goz[0], a.s.konum[1] - kam.goz[1], a.s.konum[2] - kam.goz[2]); o.gor = o.u < Math.max(60, R * 200) && o.r / o.u > 0.0012; } };
  const ciz = (Pr, u, kabuk, sec) => { for (const o of L) { if (!o.a || !o.gor || (sec && !sec(o))) continue; const g = AG[o.a.s.ag], s = o.a.s, e = o.b.s; G.ata(Pr, { ...u, uTablo: g.t, uM: o.a.m, uMe: o.b.m, uPz: [s.pozA, s.fazA, s.pozB, s.fazB], uPe: [e.pozA, e.fazA, e.pozB, e.fazB], uCk: [s.karis, 1, o.k.cins, g.kedi ? 0 : o.k.tur === 'marti' ? 2 : 1], uCe: [e.karis, 0, 0, 0], uKat: 0 }); G.vao(g.vao); const kt = g.kedi && kabuk ? (o.u < 2.5 ? 14 : o.u < 7 ? 8 : 0) : 0; for (let i = 0; i <= kt; i++) { if (i) G.ata(Pr, { uKat: i / kt }); gl.drawElements(gl.TRIANGLES, g.n, g.tip, 0); } } };
  S.katman = { golge(Mo, k, i, c) { ciz(P.golge, { uCizM: c.cm }, false, (o) => { const p = o.a.s.konum, x = c.gm[0] * p[0] + c.gm[4] * p[1] + c.gm[8] * p[2] + c.gm[12], y = c.gm[1] * p[0] + c.gm[5] * p[1] + c.gm[9] * p[2] + c.gm[13]; return o.r > c.tx * 3 && Math.abs(x) < c.r + o.r && Math.abs(y) < c.r + o.r; }); }, gtampon() { ciz(P.g, {}, !telefon); } };
  return S;
}
