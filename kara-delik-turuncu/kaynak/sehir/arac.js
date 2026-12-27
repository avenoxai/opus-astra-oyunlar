// Sokaktaki küçük araçlar: park hâlinde (durağan, karo karo) ve caddede giden (T'nin kapalı fonksiyonu). Zemin sökülünce araç da sarılıp yutulur.
import '../zemin/glsl.js';
const VS = /* glsl */`
#include <Kare>
#include <ortak>
#include <zeminIz>
layout(location=0) in vec3 aK;layout(location=1) in vec4 aN;layout(location=2) in vec4 aA;layout(location=3) in vec2 aB; // aN.w: parça (0 gövde 1 cam 2 alt 3 far 4 stop); aA: yer + yön; aB: tohum, eğim
#ifdef CIZM
uniform mat4 uCizM;
#endif
flat out vec3 vR;flat out float vPr;out vec3 vN;out vec4 vS;out vec4 vO;out vec3 vP;
void main(){float h=aB.x;bool mb=h>.93,tk=h<.24;vec3 b=mb?vec3(1.22,1.5,1.12):vec3(.92+.16*fract(h*17.),.96+.12*fract(h*31.),1.);vec3 q=aK*b,n=aN.xyz;float ce=cos(aB.y),se=sin(aB.y);q=vec3(q.x*ce-q.y*se,q.x*se+q.y*ce,q.z);float c=cos(aA.w),s=sin(aA.w);q=vec3(c*q.x-s*q.z,q.y,s*q.x+c*q.z);n=vec3(c*n.x-s*n.z,n.y,s*n.x+c*n.z);vec3 p=aA.xyz+q;
 float t=uZemA.x>.5?izOku(aA.xz).y:1e9,T=uZaman.x;if(T>=t){float k=(T-t)/(.9+.6*h);if(k>=1.){gl_Position=vec4(0,0,2,1);return;}vec4 dk=yolOku(t);vec3 e=normalize(vec3(h-.5,.3,fract(h*7.)-.5));mat3 M=eksenDon(e,k*k*9.);vec3 m=aA.xyz-dk.xyz;m.xz=don(k*k*(2.5+2.*h))*m.xz;p=mix(dk.xyz,uDelik.xyz,k)+m*(1.-k*k)+vec3(0,dk.w*.5*sin(k*3.1),0)+M*q*(1.-.75*k*k);n=M*n;}
 float r=fract(h*53.7);vR=tk?vec3(.82,.46,.02):mb?vec3(.72,.72,.70):r<.28?vec3(.66,.66,.65):r<.48?vec3(.035,.037,.042):r<.62?vec3(.25,.26,.28):r<.74?vec3(.42,.03,.025):r<.85?vec3(.03,.10,.26):r<.93?vec3(.10,.17,.12):vec3(.46,.38,.26);vPr=aN.w;vN=n;vP=p;
#ifdef CIZM
 gl_Position=uCizM*vec4(p,1.);
#else
 gl_Position=uGI*vec4(p,1.);vS=uGI0*vec4(p,1.);vO=uGIe*vec4(p,1.);
#endif
}`;
const FS = /* glsl */`
#include <Kare>
#include <ortak>
#include <gpaket>
#include <sehirHarita>
flat in vec3 vR;flat in float vPr;in vec3 vN;in vec4 vS;in vec4 vO;in vec3 vP;uniform float uHar;
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;layout(location=2) out vec3 o2;layout(location=3) out vec2 o3;
void main(){vec3 N=normalize(vN),a=vR,i=vec3(0);float p=.22,ak=aksamI();if(vPr>.5&&vPr<1.5){a=vec3(.015,.018,.022);p=.06;}else if(vPr<2.5&&vPr>1.5){a=vec3(.02);p=.8;}else if(vPr>3.5){a=vec3(.35,.02,.015);i=vec3(1.,.05,.02)*2.2*ak*uHar;}else if(vPr>2.5){a=vec3(.6);i=vec3(1.,.9,.7)*4.*ak*uHar;}
 i+=a*harIsik(vP.xz,dFdx(vP.xz),dFdy(vP.xz))*ak*isikGuc()*(.35+.5*max(N.y,0.));o0=vec4(sqrt(a),vPr>1.5&&vPr<2.5?.35:.95);o1=gPaketB(N,p,0.,0.);o2=i;o3=(vS.xy/vS.w-vO.xy/vO.w)*.5;}`;
export function aracKur(G, park) { // park: [x,y,z,yön,tohum,eğim]...
  const gl = G.gl, K = [], q = (P, pr) => { const a = P[0], b = P[1], c = P[2], u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]); let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const l = Math.hypot(...n); n = n.map(v => v / l); for (const i of [0, 1, 2, 0, 2, 3]) K.push(...P[i], ...n, pr); };
  // kesit: x boyunca (ileri +x), gövde ve kabin
  const L = 2.15, W = .86, y0 = .18, y1 = .50, y2 = .92, yt = 1.42, kb = [[-1.75, y2], [-1.15, yt], [.35, yt], [1.0, y2]]; const kesit = (xa, ya, xb, yb, wa, wb, pr) => q([[xa, ya, -wa], [xa, ya, wa], [xb, yb, wb], [xb, yb, -wb]], pr);
  for (const s of [-1, 1]) { const Y = (P, pr) => q(s > 0 ? P : [...P].reverse(), pr); Y([[-L, y0, s * W], [L, y0, s * W], [L, y1, s * W], [-L, y1, s * W]], 2); Y([[-L, y1, s * W], [L, y1, s * W], [L * .97, y2, s * W * .96], [-L * .98, y2, s * W * .96]], 0); Y([[kb[0][0], y2, s * W * .95], [kb[3][0], y2, s * W * .95], [kb[2][0], yt, s * W * .78], [kb[1][0], yt, s * W * .78]], 1); }
  kesit(kb[1][0], yt, kb[2][0], yt, W * .78, W * .78, 0); kesit(kb[0][0], y2, kb[1][0], yt, W * .95, W * .78, 1); kesit(kb[2][0], yt, kb[3][0], y2, W * .78, W * .95, 1); kesit(-L * .98, y2, kb[0][0], y2, W * .96, W * .95, 0); kesit(kb[3][0], y2, L * .97, y2 - .08, W * .95, W * .94, 0); kesit(L * .97, y2 - .08, L, y0, W * .94, W, 0); kesit(-L, y0, -L * .98, y2, W, W * .96, 0);
  for (const s of [-1, 1]) { q([[L + .01, .56, s * .60 - .16], [L + .01, .74, s * .60 - .16], [L + .01, .74, s * .60 + .16], [L + .01, .56, s * .60 + .16]], 3); q([[-L - .01, .56, s * .62 + .15], [-L - .01, .76, s * .62 + .15], [-L - .01, .76, s * .62 - .15], [-L - .01, .56, s * .62 - .15]], 4); }
  const kv = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, kv); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(K), gl.STATIC_DRAW); const NK = K.length / 7;
  // park edenler: 160 m karolara dizili
  const G2 = new Map(), n = park.length / 6; for (let i = 0; i < n; i++) { const k = Math.floor(park[i * 6] / 160) + '_' + Math.floor(park[i * 6 + 2] / 160); (G2.get(k) || G2.set(k, []).get(k)).push(i); } const v = new Float32Array(n * 6), karo = []; let o = 0; for (const L2 of G2.values()) { const b = o; let y = 0; for (const i of L2) { for (let e = 0; e < 6; e++) v[o * 6 + e] = park[i * 6 + e]; y += park[i * 6 + 1] / L2.length; o++; } karo.push({ bas: b, say: L2.length, x: (Math.floor(v[b * 6] / 160) + .5) * 160, y, z: (Math.floor(v[b * 6 + 2] / 160) + .5) * 160, r: 118 }); }
  const pv = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, pv); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); const HM = 700, hv = gl.createBuffer(), hd = new Float32Array(HM * 6); gl.bindBuffer(gl.ARRAY_BUFFER, hv); gl.bufferData(gl.ARRAY_BUFFER, hd.byteLength, gl.DYNAMIC_DRAW);
  const vao = gl.createVertexArray(); G.vao(vao); gl.bindBuffer(gl.ARRAY_BUFFER, kv); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 28, 12); for (const k of [2, 3]) { gl.enableVertexAttribArray(k); gl.vertexAttribDivisor(k, 1); } G.vao(null);
  const S = { P: { g: G.program({ ad: 'araç G', vs: VS, fs: FS }), golge: G.program({ ad: 'araç gölge', vs: VS, fs: 'void main(){}', tanim: { CIZM: true } }) }, say: n, hSay: 0 }; S.programlar = Object.values(S.P);
  const cek = (b, of, say) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 24, of * 24); gl.vertexAttribPointer(3, 2, gl.FLOAT, false, 24, of * 24 + 16); gl.drawArraysInstanced(gl.TRIANGLES, 0, NK, say); return NK / 3 * say; };
  S.gidenYaz = (f) => { S.hSay = Math.min(HM, f(hd, HM)); if (S.hSay) { gl.bindBuffer(gl.ARRAY_BUFFER, hv); gl.bufferSubData(gl.ARRAY_BUFFER, 0, hd, 0, S.hSay * 6); } };
  S.ciz = (P, u, gor) => { let t = 0; const L2 = karo.filter(gor); if (!L2.length && !S.hSay) return 0; G.ata(P, { ...u, uHar: 0 }); G.vao(vao); let b = -1, s = 0; for (const k of L2) { if (k.bas === b + s) s += k.say; else { if (s) t += cek(pv, b, s); b = k.bas; s = k.say; } } if (s) t += cek(pv, b, s); if (S.hSay) { G.ata(P, { uHar: 1 }); t += cek(hv, 0, S.hSay); } G.vao(null); return t; };
  return S;
}
