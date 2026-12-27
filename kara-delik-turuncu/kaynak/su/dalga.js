// Dalga: 3 kaskad, 256x256 ters FFT (Stockham, 4'lü taban, parça gölgelendirici). Spektrum T ile çözümlemeli döner.
import { zar } from '../cekirdek/mat.js';
export const N = 256, KAT = 3;
// kaskad: karo boyu (m), dönme (rad), dalga sayısı bandı (rad/m). Boylar ve açılar ortak kat vermez: tekrar görünmez.
export const KASKAD = [
  { L: 89.3, aci: 0.37, k0: 0.0, k1: 5.4 },
  { L: 21.7, aci: -0.81, k0: 5.4, k1: 24 },
  { L: 4.61, aci: 1.23, k0: 24, k1: 165 },
];
const g = 9.81;
export const omega = (k) => Math.sqrt(g * k + 7.4e-5 * k * k * k); // yerçekimi + kılcal

// Kıyı içi kısa dalga: doygunluk eğrisi (B/k^3) + tepe kesimi; üstüne vapurlardan kalan alçak, yayvan bir salınım
function spektrum(kx, kz, ruz, yon) {
  const k = Math.hypot(kx, kz); if (k < 1e-4) return 0;
  const kp = 2 * Math.PI / (3.1 * (ruz / 4.5) ** 1.3), B = 0.0062 * Math.pow(ruz / 4.5, 0.8), c = (kx * yon[0] + kz * yon[1]) / k;
  const tepe = Math.exp(-1.25 * (kp / k) ** 2) * (1 + 1.6 * Math.exp(-((Math.sqrt(k / kp) - 1) ** 2) / 0.02));
  const s = 1.9 + 4.6 * Math.exp(-Math.abs(Math.log(k / kp)) * 0.9); // yön yayılımı tepede dar, kısa dalgada geniş
  const yayil = (Math.pow(Math.max(0, 0.5 + 0.5 * c), s) + 0.05) / (2.6 / Math.sqrt(s) + 0.3);
  let S = B * Math.exp(-((k / 125) ** 2)) * tepe / (k * k * k) / k * yayil;
  const ks = 2 * Math.PI / 12, d = Math.log(k / ks) / 0.38, c2 = (kx * -yon[1] * 0.8 + kz * yon[0] * 0.8 + kx * yon[0] * 0.6 + kz * yon[1] * 0.6) / k;
  S += 0.00042 * Math.exp(-0.5 * d * d) / (0.38 * 2.5066 * k * k) * (0.3 + 0.7 * c2 * c2) / 6.28 * 1.6;
  return S;
}

export function dalgaKur(G, { ruzgar = 4.6, yon = [0.86, -0.51], tohum = 7, yari = false } = {}) {
  const { gl } = G, W = N * KAT, veri = new Float32Array(W * N * 4), buyuk = [], z = zar(tohum);
  const gauss = () => { const r = Math.sqrt(-2 * Math.log(Math.max(1e-9, z()))), a = 6.2831853 * z(); return [r * Math.cos(a), r * Math.sin(a)]; };
  KASKAD.forEach((K, c) => {
    const dk = 2 * Math.PI / K.L, h = new Float32Array(N * N * 2), ca = Math.cos(K.aci), sa = Math.sin(K.aci), y2 = [ca * yon[0] + sa * yon[1], -sa * yon[0] + ca * yon[1]];
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const m = i < N / 2 ? i : i - N, n = j < N / 2 ? j : j - N, kx = m * dk, kz = n * dk, k = Math.hypot(kx, kz), [a, b] = gauss();
      if (k <= K.k0 || k > K.k1 || i === N / 2 || j === N / 2 || k < 1e-6) continue;
      const g0 = Math.sqrt(spektrum(kx, kz, ruzgar, y2) * dk * dk / 4); // iki gauss bileşeni, iki yönlü dalga
      h[(j * N + i) * 2] = a * g0; h[(j * N + i) * 2 + 1] = b * g0;
      if (c === 0) buyuk.push([Math.hypot(a, b) * g0, kx * ca - kz * sa, kx * sa + kz * ca, omega(k), Math.atan2(b, a)]);
    }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const o = (j * W + c * N + i) * 4, e = (((N - j) % N) * N + (N - i) % N) * 2;
      veri[o] = h[(j * N + i) * 2]; veri[o + 1] = h[(j * N + i) * 2 + 1]; veri[o + 2] = h[e]; veri[o + 3] = -h[e + 1];
    }
  });
  buyuk.sort((a, b) => b[0] - a[0]); buyuk.length = 72; // yüzdürme için en iri bileşenler

  const f = yari ? 'rgba16f' : 'rgba32f', tex = () => G.doku({ w: W, h: N, bicim: f, filtre: 'yakin' });
  const uH0 = G.doku({ w: W, h: N, bicim: 'rgba32f', filtre: 'yakin', veri });
  const A = [tex(), tex()], B = [tex(), tex()], hA = G.hedef({ renkler: A }), hB = G.hedef({ renkler: B });
  const dizi = (aniso) => G.doku({ tur: 'dizi', w: N, h: N, k: KAT, bicim: 'rgba16f', mip: true, sarma: 'tekrar', aniso });
  const uDalga = dizi(1), uEgim = dizi(yari ? 4 : 12);
  const hC = KASKAD.map((_, i) => G.hedef({ renkler: [{ doku: uDalga, katman: i }, { doku: uEgim, katman: i }] }));
  const PS = G.program({ ad: 'su-spektrum', fs: /* glsl */`
uniform sampler2D uH0; uniform float uT; uniform float uDk[3];
layout(location=0) out vec4 a; layout(location=1) out vec4 b;
vec2 ic(vec2 z){return vec2(-z.y,z.x);} // i ile çarp
void main(){ ivec2 q=ivec2(gl_FragCoord.xy); int c=q.x>>8; ivec2 m=ivec2(q.x&255,q.y); m-=ivec2(greaterThanEqual(m,ivec2(128)))*256;
  vec2 k=vec2(m)*uDk[c]; float K=max(length(k),1e-5),w=sqrt(9.81*K+7.4e-5*K*K*K)*uT; vec4 h0=texelFetch(uH0,q,0);
  float s=-sin(w),cs=cos(w); vec2 h=vec2(h0.x*cs-h0.y*s,h0.x*s+h0.y*cs)+vec2(h0.z*cs+h0.w*s,-h0.z*s+h0.w*cs);
  vec2 u=k/K, ih=ic(h);
  vec2 dx=ih*u.x, dz=ih*u.y, hx=ih*k.x, hz=ih*k.y, dxx=-h*k.x*u.x, dzz=-h*k.y*u.y, dxz=-h*k.x*u.y;
  a=vec4(h+ic(dx),dz+ic(hx)); b=vec4(hz+ic(dxx),dzz+ic(dxz)); }` });
  const PF = G.program({ ad: 'su-fft', fs: /* glsl */`
uniform sampler2D uA,uB; uniform int uNs; uniform int uDik;
layout(location=0) out vec4 a; layout(location=1) out vec4 b;
vec4 cx(vec4 z,vec2 w){return vec4(z.x*w.x-z.y*w.y,z.x*w.y+z.y*w.x,z.z*w.x-z.w*w.y,z.z*w.y+z.w*w.x);}
void main(){ ivec2 q=ivec2(gl_FragCoord.xy); int kay=q.x&~255, j=uDik==1?q.y:q.x&255, m=j&(4*uNs-1), i=(j/(4*uNs))*uNs+(j&(uNs-1));
  float t=6.28318530718*float(m)/float(4*uNs); a=vec4(0);b=vec4(0);
  for(int r=0;r<4;r++){ int n=i+r*64; ivec2 p=uDik==1?ivec2(q.x,n):ivec2(kay+n,q.y); vec2 w=vec2(cos(t*float(r)),sin(t*float(r))); a+=cx(texelFetch(uA,p,0),w); b+=cx(texelFetch(uB,p,0),w); } }` });
  const PC = G.program({ ad: 'su-topla', fs: /* glsl */`
uniform sampler2D uA,uB; uniform int uKay; uniform float uKes;
layout(location=0) out vec4 d; layout(location=1) out vec4 e;
void main(){ ivec2 q=ivec2(gl_FragCoord.xy)+ivec2(uKay,0); vec4 a=texelFetch(uA,q,0),b=texelFetch(uB,q,0); // h,Dx | Dz,hx | hz,Dxx | Dzz,Dxz
  float jx=1.+uKes*b.y,jz=1.+uKes*b.z,jj=jx*jz-uKes*uKes*b.w*b.w; vec2 s=vec2(a.w,b.x)/max(vec2(jx,jz),.35);
  d=vec4(uKes*a.y,a.x,uKes*a.z,jj); e=vec4(s,s*s); }` });
  const KES = [0.95, 0.8, 0.45], dk = KASKAD.map(k => 2 * Math.PI / k.L);
  return {
    uDalga, uEgim, KASKAD,
    guncelle(T) {
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      G.gecis(PS, { uH0, uT: T, uDk: dk }, hA); let x = A, y = B, hy = hB;
      for (let e = 0; e < 2; e++) for (let Ns = 1; Ns < N; Ns *= 4) { G.gecis(PF, { uA: x[0], uB: x[1], uNs: Ns, uDik: e }, hy);[x, y] = [y, x]; hy = hy === hB ? hA : hB; }
      for (let i = 0; i < KAT; i++) G.gecis(PC, { uA: x[0], uB: x[1], uKay: i * N, uKes: KES[i] }, hC[i]);
      G.mipYap(uDalga); G.mipYap(uEgim);
    },
    yukseklik(x, z, T) { let h = 0; for (const [a, kx, kz, w, f] of buyuk) h += 2 * a * Math.cos(kx * x + kz * z - w * T + f); return h; },
  };
}
