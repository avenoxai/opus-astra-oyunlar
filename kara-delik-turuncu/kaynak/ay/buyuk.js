// Büyük ölçek: yer eğriliği eğrisi, altımızdaki bulut örtüsü, ufukta hava çizgisi.
import { yumusak } from '../cekirdek/mat.js';
export const RY = 6360; // km
// Kamera yüksekliğine (m) göre ufkun alçalması (rad): 1 km'den sonra gerçeğinden abartılı
export function ufukDus(h) { const g = Math.acos(RY / (RY + Math.max(h, 0) / 1000)), l = Math.log2(Math.max(h, 1) / 900) / Math.log2(9); const t = Math.min(1, Math.max(0, l)); return g + 0.275 * t * t * (3 - 2 * t); }
export const ufukEk = (h) => ufukDus(h) - Math.acos(RY / (RY + Math.max(h, 0) / 1000)); // gerçeğe eklenen alçalma: güneş de o kadar iner
export const egrilikW = (h) => { const t = Math.tan(ufukDus(h)), g = Math.tan(Math.acos(RY / (RY + Math.max(h, 1) / 1000))); return h < 900 ? 0 : (t * t - g * g) / (4 * h); };
export const sahteYukseklik = (h) => h < 900 ? h : 1000 * RY * (1 / Math.cos(ufukDus(h)) - 1); // gök aynı ufku görsün diye

const BULUT_FS = /* glsl */`
#include <Kare>
#include <ortak>
#include <derinlik>
in vec2 vUv; layout(location=0) out vec4 o; uniform vec4 uBul; uniform vec4 uBulI; // y, miktar, ay ışığı, T ; ay yönü
float yog(vec2 p,float lod){ vec2 d=p-uDelik.xz; float r=length(d)/uDelik.w; p=uDelik.xz+don(2.6*exp(-r*.16))*d+vec2(6.,-3.5)*uBul.w; p/=uBulI.w; float a=fbm(p/5200.+3.,4),b=lod<.5?fbm(p/1150.+9.,5):fbm(p/1150.+9.,3); float k=a*.62+b*.38; return smoothstep(.535,.70,k)*smoothstep(1.7,4.6,r); }
void main(){
  vec3 V=pikselYon(vUv); float w=uAyar.w,H=uKam.y-uBul.x; // y = uBul.x - w d²
  float a=w*dot(V.xz,V.xz),b=V.y,c=H,t=-1.; if(a<1e-12) t=b<0.?-c/b:-1.; else { float d=b*b-4.*a*c; if(d>=0.){ d=sqrt(d); float t0=(-b-d)/(2.*a),t1=(-b+d)/(2.*a); t=t0>0.?t0:t1; } }
  if(t<=0.) discard; vec3 P=uKam.xyz+V*t; vec4 q=uGI0*vec4(P,1.); gl_FragDepth=clamp(q.z/q.w,0.,1.);
#ifndef TERS_Z
  gl_FragDepth=q.z/q.w*.5+.5;
#endif
  float s=yog(P.xz,0.); if(s<=.004) discard; vec2 lg=normalize(uBulI.xz); float g=yog(P.xz+lg*420.,1.)*.6+yog(P.xz+lg*1100.,1.)*.4; float ince=exp(-g*1.6);
  float uz=t*w*2.*length(V.xz); vec3 L=shIsik(uSH,vec3(0,1,0))*.55+vec3(.72,.86,1.12)*uBul.z*(.10+.62*ince)*(.5+.5*s); vec3 dl=uDelik.xyz-P; L+=uDiskI.rgb*.35/(dot(dl,dl)/(uDelik.w*uDelik.w)+5.)*(.4+.6*s);
  L+=vec3(1.,.52,.22)*.020*uGunesI.w*(1.-s*.6)*exp(-dot(P.xz-vec2(-600.,-900.),P.xz-vec2(-600.,-900.))/(6500.*6500.)); // şehrin alttan vuran sarısı
  float al=s*uBul.y*.90*smoothstep(1.,.86,uz/(2.*sqrt(max(H*w,1e-9)))+.0); o=vec4(L*al,al); }`;
// Ufukta ince mavi hava çizgisi ve üstünde soluk yeşil ışıma; ufuktan yakın olan her şeyin arkasında kalır
const HAVA_FS = /* glsl */`
#include <Kare>
#include <ortak>
#include <derinlik>
in vec2 vUv; layout(location=0) out vec4 o; uniform vec4 uHv; // ufuk alçalması (rad), miktar, ufuk uzaklığı, -
void main(){ vec3 V=pikselYon(vUv); float d=(asin(clamp(V.y,-1.,1.))+uHv.x)*57.2958; if(d<-1.2||d>9.) discard; float f=max(dot(V,-vec3(uG[0].z,uG[1].z,uG[2].z)),.05); vec4 q=uI*vec4(0.,0.,-uHv.z*f,1.); gl_FragDepth=clamp(q.z/q.w,0.,1.);
#ifndef TERS_Z
  gl_FragDepth=q.z/q.w*.5+.5;
#endif
  float e=max(d,0.); vec3 c=vec3(.13,.30,.74)*exp(-e/.26)*.20+vec3(.05,.12,.36)*exp(-e/1.10)*.15+vec3(.16,.30,.17)*exp(-pow((d-1.60)/.22,2.))*.030+vec3(.62,.78,1.)*exp(-e/.09)*.10; vec2 g=normalize(vec2(-.94,.34)); float gb=pow(max(0.,dot(normalize(V.xz),g)),6.); c+=vec3(1.,.42,.13)*exp(-e/.8)*gb*.30; o=vec4(c*uHv.y*smoothstep(-1.0,.10,d),0.); }`;
export function buyukKur(Mo) {
  const { G } = Mo, gl = G.gl, PB = G.program({ ad: 'bulut örtüsü', fs: BULUT_FS }), PV = G.program({ ad: 'hava çizgisi', fs: HAVA_FS }), S = { programlar: [PB, PV], ay: [0, 1, 0], ayI: 0 };
  S.su = (k) => {
    const cap = k.capS || 2 * k.delik.R, gece = k.gunes.gece || 0, bul = yumusak(1100, 2600, cap); if (bul < 0.01) return;
    G.bagla(Mo.H_.ileri); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.NONE]); gl.enable(gl.DEPTH_TEST); gl.depthMask(false); gl.depthFunc(G.tersZ ? gl.GREATER : gl.LESS); gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); G.gecis(PB, { uBul: [Math.min(1050, k.delik.R * 0.8), bul, S.ayI, k.T], uBulI: [...S.ay, Math.min(1, Math.max(0.35, k.delik.R / 1300))] });
    { const h = Math.max(k.kam.goz[1] + 1.6, 1), hv = yumusak(900, 2400, cap) * gece * (1 - (S.son || 0)); if (hv > 0.01 && k.egrilik > 0) { gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE); G.gecis(PV, { uHv: [Math.atan(2 * Math.sqrt(h * k.egrilik)), 0.20 * hv, 0.8 * Math.sqrt(h / k.egrilik), 0] }); } }
    gl.disable(gl.BLEND); gl.depthMask(true); gl.disable(gl.DEPTH_TEST); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
  };
  return S;
}
