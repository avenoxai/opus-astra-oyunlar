// Dikişsiz (periyodik) gürültü takımı. p: 0..1 döşeme koordinatı, f: tam sayı sıklık, s: tohum.
import { parca } from '../cekirdek/gl.js';
parca('dokuGurultu', /* glsl */`
#define PI 3.14159265359
#define UF 2.3283064365387e-10
#define ss smoothstep
uint kr(uint x){x^=x>>16;x*=0x7feb352dU;x^=x>>15;x*=0x846ca68bU;x^=x>>16;return x;}
uint krs(ivec2 i,int s){return kr(uint(i.x)^kr((uint(i.y)+0x9E37U)^kr(uint(s)*0x1F1FU+7U)));}
float hf(ivec2 i,int s){return float(krs(i,s))*UF;}
vec2 h2(ivec2 i,int s){uint a=krs(i,s);return vec2(float(a),float(kr(a+1U)))*UF;}
vec4 h4(ivec2 i,int s){uint a=krs(i,s);return vec4(float(a),float(kr(a+1U)),float(kr(a+2U)),float(kr(a+3U)))*UF;}
ivec2 md(ivec2 i,ivec2 f){return((i%f)+f)%f;}
int md1(int i,int f){return((i%f)+f)%f;}
float doy(float x){return clamp(x,0.,1.);}
vec2 sar(vec2 d){return fract(d+.5)-.5;} // döşemede en kısa fark
// değer gürültüsü 0..1
float dg(vec2 p,ivec2 f,int s){p*=vec2(f);ivec2 i=ivec2(floor(p));vec2 w=fract(p);w=w*w*(3.-2.*w);
  return mix(mix(hf(md(i,f),s),hf(md(i+ivec2(1,0),f),s),w.x),mix(hf(md(i+ivec2(0,1),f),s),hf(md(i+ivec2(1,1),f),s),w.x),w.y);}
vec2 gy(ivec2 i,int s){float a=hf(i,s)*6.2831853;return vec2(cos(a),sin(a));}
// gradyan gürültüsü ~ -1..1
float gg(vec2 p,ivec2 f,int s){p=p*vec2(f)+vec2(.37,.71)*float(s&7);ivec2 i=ivec2(floor(p));vec2 w=fract(p),u=w*w*w*(w*(w*6.-15.)+10.),e=vec2(1,0);
  return 1.5*mix(mix(dot(gy(md(i,f),s),w),dot(gy(md(i+ivec2(1,0),f),s),w-e.xy),u.x),mix(dot(gy(md(i+ivec2(0,1),f),s),w-e.yx),dot(gy(md(i+ivec2(1,1),f),s),w-e.xx),u.x),u.y);}
float fb(vec2 p,ivec2 f,int n,int s){float a=1.,t=0.,r=0.;for(int i=0;i<n;i++){r+=a*gg(p,f,s+i*13);t+=a;a*=.5;f*=2;}return r/t*1.35;}
float sirt(vec2 p,ivec2 f,int n,int s){float a=1.,t=0.,r=0.;for(int i=0;i<n;i++){float g=1.-abs(gg(p,f,s+i*13));r+=a*g*g;t+=a;a*=.5;f*=2;}return r/t;} // sırtlı 0..1
vec2 bük(vec2 p){return p;}
// Voronoi. d1,d2: uzaklıklar, k: kenara uzaklık (hücre birimi), r: hücre noktasından fark, h: hücre rastgelesi
struct Vr{float d1,d2,k;vec2 r;vec4 h;};
Vr vor(vec2 p,ivec2 f,float j,int s){p*=vec2(f);ivec2 n=ivec2(floor(p));vec2 w=fract(p);Vr v;v.d1=v.d2=9.;v.k=9.;ivec2 mg=ivec2(0);vec2 mr=vec2(0);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 g=ivec2(x,y);vec2 r=vec2(g)+.5+j*(h2(md(n+g,f),s)-.5)-w;float d=dot(r,r);if(d<v.d1){v.d2=v.d1;v.d1=d;mg=g;mr=r;}else if(d<v.d2)v.d2=d;}
  for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){ivec2 g=mg+ivec2(x,y);vec2 r=vec2(g)+.5+j*(h2(md(n+g,f),s)-.5)-w;vec2 e=r-mr;if(dot(e,e)>1e-5)v.k=min(v.k,dot(.5*(mr+r),normalize(e)));}
  v.d1=sqrt(v.d1);v.d2=sqrt(v.d2);v.r=-mr;v.h=h4(md(n+mg,f),s+101);return v;}
// yalnız en yakın nokta (ucuz)
Vr nok(vec2 p,ivec2 f,float j,int s){p*=vec2(f);ivec2 n=ivec2(floor(p));vec2 w=fract(p);Vr v;v.d1=v.d2=9.;v.k=0.;ivec2 mg=ivec2(0);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 g=ivec2(x,y);vec2 r=vec2(g)+.5+j*(h2(md(n+g,f),s)-.5)-w;float d=dot(r,r);if(d<v.d1){v.d2=v.d1;v.d1=d;mg=g;v.r=-r;}else if(d<v.d2)v.d2=d;}
  v.d1=sqrt(v.d1);v.d2=sqrt(v.d2);v.h=h4(md(n+mg,f),s+101);return v;}
// tek tek çizikler: en: çizgi yarı eni (hücre), L: yarı boy (hücre<1), yon<0: rastgele yön, yoksa o açı +- .25
float cizik(vec2 p,int f,float en,float L,float yon,int s){p*=float(f);ivec2 n=ivec2(floor(p));vec2 w=fract(p);float o=0.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 g=ivec2(x,y);vec4 h=h4(md(n+g,ivec2(f)),s);vec2 r=w-vec2(g)-h.xy;float a=yon<0.?h.z*PI:yon+(h.z-.5)*.5;vec2 e=vec2(cos(a),sin(a));
    float t=dot(r,e),b=abs(dot(r,vec2(-e.y,e.x))+(h.w-.5)*.35*t*t),l=L*(.35+.65*fract(h.w*7.3));o=max(o,(1.-ss(en*.4,en,b))*(1.-ss(l*.4,l,abs(t)))*(.25+.75*fract(h.z*13.7)));}
  return o;}
// lif/gözenek: U boyunca uzun kısa çizgiler
float gozenek(vec2 p,ivec2 f,float yog,int s){p*=vec2(f);ivec2 n=ivec2(floor(p));vec2 w=fract(p);float o=0.;
  for(int x=-1;x<=1;x++){vec4 h=h4(md(n+ivec2(x,0),f),s);if(h.w>yog)continue;float t=abs(w.x-float(x)-h.x),b=abs(w.y-.3-.4*h.y);o=max(o,(1.-ss(.1,.75,t/(.3+.6*h.z)))*(1.-ss(.12,.38,b))*(.4+.6*fract(h.w*31.)));}
  return o;}
float kutu(vec2 l,vec2 b,float r){vec2 q=abs(l)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
struct Y{vec3 c;float h,r,ao;};
`.replace('vec2 bük(vec2 p){return p;}\n', ''));
