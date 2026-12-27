// Toprağın altında ne varsa: su borusu, gaz borusu, kablo, künk, ray; bahçede çınar kökleri. Taşlar kalkınca görünür, biraz direnir, sonra deliğe sarılır.
import '../cekirdek/kati.js'; import '../yutma/yutma.js'; import { MALZEME_NO as MN } from '../doku/liste.js'; import { GEC } from './glsl.js'; import * as Y from '../sehir/yer.js'; import { zar } from '../cekirdek/mat.js';
const VS = /* glsl */`
#include <Kare>
#include <ortak>
#include <zeminIz>
#include <yutma>
layout(location=0) in vec4 aA; layout(location=1) in vec4 aB; layout(location=2) in vec4 aT; // uçlar + yarıçaplar; tür, tohum, boyca yer, derinlik
#ifdef CIZM
uniform mat4 uCizM;
#endif
out vec3 vP; out vec3 vN; out vec2 vUv; flat out vec3 vT; out float vIsi; out vec4 vSimdi; out vec4 vOnce;
void durus(vec3 p0,vec3 n0,vec3 m,vec3 e,float t0,float R0,vec4 dl,float T,out vec3 p,out vec3 n,out float isi,out float yok){
  p=p0;n=n0;isi=yok=0.;float u=length(m-dl.xyz)/dl.w,k=smoothstep(4.,1.2,u)*smoothstep(0.,.3,T-t0+.5);p+=normalize(dl.xyz-m)*min(.10*dl.w,.12)*k*(1.+.3*sin(T*31.+aT.y*40.)); // gerilip titrer
  if(T<t0||R0*1.25<aT.w)return;vec4 dk=yolOku(t0-${GEC});Nesne o;o.konum=m;o.olcek=1.;o.donme=vec4(0,0,0,1);o.tYut=t0;o.sure=1.5*pow(max(R0,.1)/.1,.15);o.hasar=0.;o.tohum=aT.y*.2+.3;o.delikK=dk.xyz;o.delikR=abs(dk.w);o.hiz=vec3(0);o.bayrak=0.;o.renk=vec4(1,1,1,0);
  yut(p,n,m,e,vec4(aT.y,fract(aT.y*37.),fract(aT.y*91.),fract(aT.y*13.)),aT.x<.5?1:3,o,T,dl,uDisk.xyz,isi,yok);}
void main(){gl_Position=vec4(0,0,-2,1);vP=vN=vec3(0);vUv=vec2(0);vT=aT.xyw;vIsi=0.;vSimdi=vOnce=vec4(1);vec3 m=.5*(aA.xyz+aB.xyz),d=m-uDelik.xyz;if(max(abs(d.x),abs(d.z))>min(uZemA.y,14.*uDelik.w)||aA.w<.0035*uDelik.w)return;
  float uc=float(gl_VertexID&1),f=float(gl_VertexID>>1)*.78539816;vec3 e=normalize(aB.xyz-aA.xyz),s=normalize(cross(vec3(0,1,0),e)),u=cross(e,s),n0=s*cos(f)+u*sin(f);float r=mix(aA.w,aB.w,uc);
  vec3 p0=mix(aA.xyz,aB.xyz,uc)+n0*r;vec2 z=izOku(m.xz);float t0=z.y+.30+.55*aT.y,yok,R0=z.y<1e8?yolR(z.y-${GEC}):0.;durus(p0,n0,m,e,t0,R0,uDelik,uZaman.x,vP,vN,vIsi,yok);if(yok>.5)return;vUv=vec2(aT.z+uc*length(aB.xyz-aA.xyz),f*r);
#ifdef CIZM
  gl_Position=uCizM*vec4(vP,1.);
#else
  vec3 p2,n2;float i2;durus(p0,n0,m,e,t0,R0,uDelikE,uZaman.y,p2,n2,i2,yok);gl_Position=uGI*vec4(vP,1.);vSimdi=uGI0*vec4(vP,1.);vOnce=uGIe*vec4(p2,1.);
#endif
}`;
const FS = /* glsl */`
#include <Kare>
#include <ortak>
#include <gpaket>
#include <yuzey>
#include <onuAc>
#include <diskKis>
in vec3 vP; in vec3 vN; in vec2 vUv; flat in vec3 vT; in float vIsi; in vec4 vSimdi; in vec4 vOnce;
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec3 o2; layout(location=3) out vec2 o3;
void main(){ if(onuAc(vP)) discard; int t=int(vT.x+.5);vec3 N=normalize(vN);bool ic=dot(N,uKam.xyz-vP)<0.;if(ic)N=-N;
  int m=t==0?${MN.kabuk}:t==1?${MN.pas}:t==4?${MN.beton}:t==6?${MN.celik_firca}:${MN.lastik};vec3 rk=t==0?vec3(.62,.46,.32):t==1?vec3(.75,.62,.52):t==2?vec3(1.8,1.25,.24):t==3?vec3(.7):t==4?vec3(.6,.58,.54):t==5?vec3(1.6,.5,.15):vec3(.7,.66,.62);
  Yuzey s=yuzeyOku(vP,N,vUv,vec4(rk,1.),vec4(float(m),127.,127.,1.),vIsi*(t==1||t==6?.45:.0),vec4(vT.yyy,.5));
  if(t==1){float bl=smoothstep(.06,.03,abs(fract(vUv.x/3.9)-.5)*3.9);s.renk*=mix(1.,.55,bl);} float cam=smoothstep(.35,.75,gur(vUv*vec2(6.,30.)+vT.y*50.)*.6+gur(vP*19.)*.4);s.renk=mix(s.renk,vec3(.17,.115,.07),cam*(t==6?.35:.7));s.metal*=1.-cam;s.puruz=mix(s.puruz,.95,cam);
  if(ic){s.renk*=.12;s.ao=.3;}s.renk*=diskKis(vP,s.n);o0=vec4(sqrt(clamp(s.renk,0.,1.)),s.ao*.85);o1=gPaketB(s.n,s.puruz,s.metal,0.);o2=s.isima;o3=(vSimdi.xy/vSimdi.w-vOnce.xy/vOnce.w)*.5; }`;
export function boruKur(G, V) {
  const gl = G.gl, L = [], rs = zar(4711), ek = (a, b, ra, rb, tur, u, der) => L.push(...a, ra, ...b, rb, tur, rs(), u, der), y = (x, z) => Math.max(0, V.zemin(x, z));
  const hat = (yol, yan, der, r, tur, ad = 1.3, dal = 0) => { let u = 0; const P = []; for (let i = 0; i + 1 < yol.length; i++) { const a = yol[i], b = yol[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / ad)), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; for (let k = 0; k < n + (i + 2 === yol.length ? 1 : 0); k++) { const t = k / n, d = yan + dal * (rs() - 0.5), x = a[0] + (b[0] - a[0]) * t + nx * d, z = a[1] + (b[1] - a[1]) * t + nz * d; P.push([x, y(x, z) - der + dal * 0.5 * (rs() - 0.5), z]); } } for (let i = 0; i + 1 < P.length; i++) { const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][2] - P[i][2]); ek(P[i], P[i + 1], r, r, tur, u, der); u += l; } };
  hat(Y.SOKAK, -0.95, 0.40, 0.085, 1); hat(Y.SOKAK, 1.25, 0.30, 0.036, 2); hat(Y.SOKAK, 0.1, 1.35, 0.27, 4, 1.6); for (const [q, r, t] of [[1.72, 0.022, 3], [1.78, 0.017, 5], [1.88, 0.024, 3]]) hat(Y.SOKAK, q, 0.24, r, t, 0.7, 0.07); for (const s of [-0.565, 0.565]) hat(Y.SOKAK, s, -0.024, 0.024, 6);
  hat(Y.YOKUS, 0.7, 0.40, 0.07, 1); hat(Y.YOKUS, -0.8, 0.26, 0.022, 3, 0.7, 0.07);
  for (let s = -86; s < 14; s += 8.5) hat([Y.sn(s + rs() * 3, -15.2), Y.sn(s + rs() * 3, -18.9)], 0, 0.33, 0.026, rs() < 0.5 ? 1 : 2, 0.9); // bina bağlantıları
  hat([Y.sn(-13, -8.2), Y.sn(-2, -7.4), Y.sn(9, -7.9), Y.sn(13, -7.2)], 0, 0.15, 0.02, 1, 0.8, 0.05); hat([Y.sn(-12, 7.4), Y.sn(0, 6.4), Y.sn(6, 1), Y.sn(7.5, -8)], 0, 0.12, 0.013, 5, 0.45, 0.06); hat([Y.sn(-12, 7.2), Y.sn(0, 6.1), Y.sn(5.7, 1), Y.sn(7.2, -8)], 0, 0.13, 0.012, 3, 0.45, 0.06);
  // çınar kökleri: gövdeden yayılır, incelir, çatallanır
  const kok = (x, z, a, r, der, n, kat) => { let u = 0, px = x, py = -der, pz = z; for (let i = 0; i < n; i++) { a += (rs() - 0.5) * 0.7; const l = 0.26 + rs() * 0.2, r2 = Math.max(0.006, r * (1 - 0.9 / n)), qx = px + Math.cos(a) * l, qz = pz + Math.sin(a) * l, qy = Math.max(-0.42, Math.min(-0.07 - r2, py + (rs() - 0.52) * 0.07)); const [s, m] = Y.snTers(qx, qz); if (Math.abs(s) > 12.8 || m < -10 || m > 9) break; ek([px, py, pz], [qx, qy, qz], r, r2, 0, u, 0.1); u += l; px = qx; py = qy; pz = qz; if (kat && i > 1 && rs() < 0.36) kok(px, pz, a + (rs() < 0.5 ? -1 : 1) * (0.5 + rs() * 0.7), r2 * 0.6, -py, 5 + (rs() * 8 | 0), kat - 1); r = r2; } };
  for (let i = 0; i < 15; i++) { const a = i / 15 * 6.2832 + rs() * 0.3; kok(-4.6 + Math.cos(a) * 0.5, 4.2 + Math.sin(a) * 0.5, a, 0.05 + rs() * 0.05, 0.12 + rs() * 0.05, 14 + (rs() * 13 | 0), 2); }
  const n = L.length / 12, vao = gl.createVertexArray(); G.vao(vao); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(L), gl.STATIC_DRAW); for (let k = 0; k < 3; k++) { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, 4, gl.FLOAT, false, 48, k * 16); gl.vertexAttribDivisor(k, 1); } G.vao(null);
  const P = { boru: G.program({ ad: 'yeraltı G', vs: VS, fs: FS }), boruG: G.program({ ad: 'yeraltı gölge', vs: VS, fs: 'void main(){}', tanim: { CIZM: true } }) };
  return { P, n, ciz(gol, u) { G.ata(gol ? P.boruG : P.boru, u); G.vao(vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 18, n); return n * 16; } };
}
