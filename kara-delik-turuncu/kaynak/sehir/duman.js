// Bacalardan ince duman: nokta kümeleri. Her öbek T'nin kapalı fonksiyonu; binası yutulunca sönüp kesilir.
const PF = 9, VS = /* glsl */`
#include <Kare>
#include <ortak>
#include <yerEgri>
#include <sehirHarita>
layout(location=0) in vec4 aB;layout(location=1) in vec2 aC;uniform highp sampler2D uBina;uniform float uAc;out vec4 vR;flat out float vD; // aB: baca ağzı + tohum; aC: bina no, boy
void main(){gl_Position=vec4(0,0,2,1);gl_PointSize=1.;vR=vec4(0);vD=aB.w;int no=int(aC.x+.5);float tY=texelFetch(uBina,ivec2((no&127)*4+1,no>>7),0).x,T=uZaman.x;float i=float(gl_VertexID%${PF}),y=fract(T*.075*(.8+.4*aB.w)+(i+aB.w*7.)/${PF}.),so=1.-smoothstep(0.,.5,T-tY);if(so<=0.)return;
 vec3 p=aB.xyz;vec2 yo=length(uRuzgar.xy)>.01?normalize(uRuzgar.xy):vec2(.8,.6);float sv=sin(T*.35+aB.w*40.+y*5.)*.35;p.xz+=(yo+vec2(-yo.y,yo.x)*sv)*(y*y*26.+y*7.)*aC.y;p.y+=aC.y*(17.*(1.-exp(-y*2.2))+3.*y);
 vec3 e=p-uDelik.xyz;float u=length(e);p-=e*smoothstep(4.*uDelik.w,uDelik.w,u)*.8;if(uDelik2.w>0.){e=p-uDelik2.xyz;u=length(e);p-=e*smoothstep(4.*uDelik2.w,uDelik2.w,u)*.8;}p=yerEgri(p);vec4 c=uGI*vec4(p,1.);if(c.w<=0.)return;float d=length(uKam.xyz-p),pk=uEkran.y/(2.*uKamE.w),r=aC.y*(.55+5.2*y)*pk/d;if(r<.7)return;gl_Position=c;gl_PointSize=min(r*2.,150.);
 float a=(1.-y)*(1.-y)*smoothstep(0.,.05,y)*.72*so*uAc*smoothstep(.7,1.6,r)*smoothstep(uKam.w*2.,uKam.w*12.,d);vec3 V=normalize(uKam.xyz-p);float ile=pow(max(0.,dot(-V,uGunes.xyz)),5.);
 vec3 L=shIsik(uSH,vec3(0,1,0))*.62+uGunesI.rgb*(.10+.55*ile)*smoothstep(-.02,.05,uGunes.y)+vec3(1.,.60,.28)*.018*aksamI();vR=vec4(L*.95,a);}`;
const FS = `in vec4 vR;flat in float vD;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float a=atan(p.y,p.x),r=length(p)*(1.+.13*sin(a*3.+vD*40.)+.09*sin(a*5.+vD*90.));if(r>=1.)discard;float k=(1.-r*r);k*=k*vR.a;o=vec4(vR.rgb*k,k);}`;
export function dumanKur(G, uzak, { telefon = false } = {}) {
  const gl = G.gl, B = uzak.nesne, v = [], en = telefon ? 160 : 1500; const ad = []; for (let i = 0; i < uzak.nesneSay; i++) { const b = i * 8; if (B[b + 5] > 1 || B[b + 4] > 32) continue; const h = Math.imul(i + 17, 2654435761) >>> 0, u = Math.hypot(B[b], B[b + 2]); if (u < 130 || u > 5200 || h % 1000 > (u < 900 ? 60 : 38)) continue; ad.push([u, i, h]); }
  ad.sort((a, b) => a[0] - b[0]); ad.length = Math.min(ad.length, en); for (const [, i, h] of ad) { const b = i * 8, r = B[b + 3] * .4, a = (h % 628) / 100, boy = .8 + (h >> 9) % 100 / 110; for (let k = 0; k < PF; k++) v.push(B[b] + Math.cos(a) * r, B[b + 1] + B[b + 4] / 2 + 1.2, B[b + 2] + Math.sin(a) * r, (h >> 4) % 997 / 997, i, boy); }
  const vao = gl.createVertexArray(), t = gl.createBuffer(); G.vao(vao); gl.bindBuffer(gl.ARRAY_BUFFER, t); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 24, 16); G.vao(null);
  const P = G.program({ ad: 'baca dumanı', vs: VS, fs: FS }), S = { programlar: [P], say: ad.length };
  // ışık tamponuna, sudan önce; R 5-190 m arasında
  S.ciz = (Mo, k, bina, har) => { const R = k.delik.R, ac = Math.min(1, Math.max(0, (R - 3) / 4)) * (1 - Math.min(1, Math.max(0, (R - 110) / 80))); if (ac <= 0) return false; G.bagla(Mo.H_.ileriT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(G.tersZ ? gl.GREATER : gl.LESS); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); G.ata(P, { uBina: bina, uAc: ac, ...har }); G.vao(vao); gl.drawArrays(gl.POINTS, 0, ad.length * PF); G.vao(null); gl.disable(gl.BLEND); gl.depthMask(true); Mo.D.cizim++; return true; };
  return S;
}
