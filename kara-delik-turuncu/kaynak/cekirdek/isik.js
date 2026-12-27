// Gölge okuma, ortam kapanması (GTAO + renk sekmesi) ve ertelenmiş ışıklandırma.
import { parca, parcaVar } from './gl.js';

// P noktasından d yönüne bakınca görülen delik. rgb: disk + foton halkası, a: arkadaki çevrenin kalan payı. pu: yüzey pürüzü
if (!parcaVar('delikGor')) parca('delikGor', /* glsl */`
vec4 delikGor(vec3 P,vec3 d,float pu){
  vec3 k=uDelik.xyz-P; float R=uDelik.w,t=dot(k,d); if(t<=0.||R<=0.) return vec4(0.,0.,0.,1.);
  float L=length(k),y=max(.04,1.2*pu*pu*L/R),b=length(k-d*t)/R; if(b>4.+3.*y) return vec4(0.,0.,0.,1.);
  float go=smoothstep(1.+y,max(0.,1.-y),b);
  float c=dot(d,uDisk.xyz); c=abs(c)<.06?(c<0.?-.06:.06):c; vec3 q=P+d*(dot(k,uDisk.xyz)/c)-uDelik.xyz; float r=length(q)/R;
  float on=step(dot(q,d),0.),di=smoothstep(.86-y,1.10+y,r)*(1.-smoothstep(1.3,2.8+y,r))*mix(1.-go,1.,on);
  float us=exp(-kare1((b-1.38)/(.17+y))),ha=exp(-kare1((b-1.04)/(.05+y)))*.05/(.05+y);
  return vec4(uDiskI.rgb*(1.5*di+.9*us*(1.-di)+1.6*ha),(1.-go)*(1.-.7*di));
}`);

parca('golge', /* glsl */`
uniform sampler2DArrayShadow uGolgeK; uniform sampler2DArray uGolgeH;
uniform sampler2D uKurabiye; uniform mat4 uKurabiyeM; uniform vec4 uKurabiyeB,uKurabiyeK; // ağacın ışık benekleri: x güç, w: bu yarıçaptan büyük kaskadda kullanma; K: iki katmanın kayması
int kaskad(vec3 p,out vec3 q){ for(int i=0;i<4;i++){ if(uGolgeB[i].w<.5) continue; q=(uGolgeM[i]*vec4(p,1.)).xyz; vec2 a=abs(q.xy-.5); if(max(a.x,a.y)<.485&&q.z<1.&&q.z>0.) return i; } return -1; }
float kurabiye(vec3 p){ if(uKurabiyeB.x<=0.) return 1.; vec3 q; int k=kaskad(p,q); if(k<0||uGolgeB[k].x>uKurabiyeB.w) return 1.; q=(uKurabiyeM*vec4(p,1.)).xyz; if(q.z>1.||abs(q.x-.5)>.5||abs(q.y-.5)>.5) return 1.; return mix(1.,texture(uKurabiye,q.xy+uKurabiyeK.xy).g*texture(uKurabiye,q.xy+uKurabiyeK.zw).b,uKurabiyeB.x); }
float golgeUcuz(vec3 p,vec3 n){ vec3 q; int k=kaskad(p,q); if(k<0) return 1.; vec3 q2=(uGolgeM[k]*vec4(p+n*uGolgeB[k].y*2.5,1.)).xyz; return texture(uGolgeK,vec4(q2.xy,float(k),q2.z-.0004))*kurabiye(p); }
vec2 vogel(int i,int n,float f){ float r=sqrt((float(i)+.5)/float(n)),a=float(i)*2.39996323+f; return r*vec2(cos(a),sin(a)); }
// Yumuşak gölge: önce engel arama, sonra uzaklıkla genişleyen yarı gölge. gurultu 0..1
float golgeOku(vec3 p,vec3 n,float gurultu,int ornek){
  vec3 q; int k=kaskad(p,q); if(k<0) return 1.;
  vec4 B=uGolgeB[k]; float nl=clamp(dot(n,uGunes.xyz),0.,1.); vec3 kay=n*B.y*(1.2+2.5*(1.-nl)); q=(uGolgeM[k]*vec4(p+kay,1.)).xyz;
  float dm=1./(2.*B.x); // metre -> uv
  float f=gurultu*6.2831853,ara=min(uGunes.w*B.z*.25,B.x*.06),top=0.,say=0.; int eA=max(6,ornek/2);
  for(int i=0;i<eA;i++){ vec2 o=vogel(i,eA,f)*max(ara*dm,B.y*2.*dm); float d=textureLod(uGolgeH,vec3(q.xy+o,float(k)),0.).r; if(d<q.z-.00005){top+=d;say+=1.;} }
  if(say<.5) return 1.;
  float uz=(q.z-top/say)*B.z; // m
  float yr=clamp(uz*uGunes.w,B.y*.9,B.x*.08)*dm, s=0.;
  for(int i=0;i<ornek;i++){ vec2 o=vogel(i,ornek,f+1.7)*yr; s+=texture(uGolgeK,vec4(q.xy+o,float(k),q.z-.00003-yr*.02)); }
  return s/float(ornek);
}
`);

export const AO_FS = /* glsl */`
#include <Kare>
#include <ortak>
#include <derinlik>
#include <gpaket>
in vec2 vUv; layout(location=0) out vec4 o; uniform sampler2D uDer,uG1,uOnceki; uniform vec4 uAo; // x: dünya yarıçapı, y: güç, z: sekme gücü, w: kamera uzaklığı ölçeği
int bitSay(uint v){v=v-((v>>1)&0x55555555u);v=(v&0x33333333u)+((v>>2)&0x33333333u);return int((((v+(v>>4))&0x0F0F0F0Fu)*0x01010101u)>>24);}
// Yarı çözünürlük: görünürlük bit maskesi ile AO + ekran uzayı renk sekmesi
void main(){
  float d=textureLod(uDer,vUv,0.).r; float z=dogrusal(d); if(z>1e8){o=vec4(0,0,0,1);return;}
  vec3 P=dunyaKonum(vUv,d),N=sekizAc(textureLod(uG1,vUv,0.).xy),V=normalize(uKam.xyz-P); P+=N*z*.0015;
  float r=min(uAo.x,z*.35),px=r/(z*uKamE.w*2.)*uEkran.y; if(px<2.){o=vec4(0,0,0,1);return;} px=min(px,uEkran.y*.22);
  vec3 sagK=vec3(uG[0][0],uG[1][0],uG[2][0]),ustK=vec3(uG[0][1],uG[1][1],uG[2][1]);
  float g1=ign(gl_FragCoord.xy,uZaman.w),g2=ign(gl_FragCoord.yx+31.7,uZaman.w*1.7+3.); float gor=0.; vec3 sek=vec3(0); const int DIL=AO_DILIM,AD=AO_ADIM;
  for(int i=0;i<DIL;i++){
    float a=(float(i)+g1)/float(DIL)*PI; vec2 y=vec2(cos(a),sin(a)); vec3 yd=normalize(sagK*y.x+ustK*y.y); vec3 T=yd-V*dot(yd,V); T=normalize(T); vec3 eks=cross(T,V); vec3 nP=N-eks*dot(N,eks); float nl=length(nP); if(nl<1e-3) continue; nP/=nl; float gam=sign(dot(nP,T))*acos(clamp(dot(nP,V),-1.,1.));
    uint mask=0u;
    for(int s=-1;s<=1;s+=2) for(int j=0;j<AD;j++){
      float t=(float(j)+g2)/float(AD); t=t*t*px+1.; vec2 uv=vUv+y*float(s)*t*uEkran.zw; if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.) break;
      float ds=textureLod(uDer,uv,0.).r; if(ds<=0.) continue; vec3 Q=dunyaKonum(uv,ds)-P; float l=length(Q); if(l>r*1.6) { continue; } vec3 w=Q/l; vec3 Q2=Q-V*r*.35; // kalınlık
      float h1=acos(clamp(dot(w,V),-1.,1.))*sign(dot(w,T)),h2=acos(clamp(dot(normalize(Q2),V),-1.,1.))*sign(dot(w,T));
      vec2 h=clamp((vec2(min(h1,h2),max(h1,h2))-gam+PI*.5)/PI,0.,1.); uint a0=uint(h.x*32.),an=uint(ceil((h.y-h.x)*32.)); uint bit=an>=32u?0xFFFFFFFFu:((1u<<an)-1u)<<min(a0,31u);
      uint yeni=bit&~mask; mask|=bit; float ny=float(bitSay(yeni))/32.;
      if(ny>0.&&uAo.z>0.){ vec3 nQ=sekizAc(textureLod(uG1,uv,0.).xy); float c=clamp(dot(N,w),0.,1.)*clamp(dot(nQ,-w)*1.5+.2,0.,1.); sek+=min(textureLod(uOnceki,uv,0.).rgb,vec3(12.))*ny*c; }
    }
    gor+=(1.-float(bitSay(mask))/32.)*mix(1.,nl,.5)+(1.-mix(1.,nl,.5))*.5;
  }
  gor/=float(DIL); sek/=float(DIL); o=vec4(sek*uAo.z*2.,mix(1.,pow(clamp(gor*1.08,0.,1.),1.15),uAo.y));
}`;

export const AO_BULANIK_FS = /* glsl */`
#include <Kare>
#include <ortak>
#include <derinlik>
#include <gpaket>
in vec2 vUv; out vec4 o; uniform sampler2D uAO,uDer,uG1,uGecmis,uHiz; uniform vec2 uYon; uniform float uKaris;
void main(){ float d0=dogrusal(textureLod(uDer,vUv,0.).r); vec3 n0=sekizAc(textureLod(uG1,vUv,0.).xy); vec2 e=1./vec2(textureSize(uAO,0)); vec4 s=vec4(0); float w=0.;
  for(int j=-2;j<=2;j++) for(int i=-2;i<=2;i++){ vec2 uv=vUv+vec2(i,j)*e*uYon.x; float d=dogrusal(textureLod(uDer,uv,0.).r); vec3 n=sekizAc(textureLod(uG1,uv,0.).xy); float a=exp(-float(i*i+j*j)*.22-abs(d-d0)/(d0*.02)-(1.-max(0.,dot(n,n0)))*8.); s+=textureLod(uAO,uv,0.)*a; w+=a; }
  s/=max(w,1e-4);
  if(uKaris>0.){ vec2 h=textureLod(uHiz,vUv,0.).xy,u2=vUv-h; if(u2.x>0.&&u2.y>0.&&u2.x<1.&&u2.y<1.) s=mix(s,textureLod(uGecmis,u2,0.),uKaris*(1.-clamp(length(h*uEkran.xy)*.02,0.,.7))); }
  o=s; }`;

export const ISIK_FS = /* glsl */`
#include <Kare>
#include <ortak>
#include <derinlik>
#include <gpaket>
#include <golge>
#include <gok>
#include <kostikOku>
#include <delikGor>
in vec2 vUv; out vec4 o; uniform sampler2D uG0,uG1,uG2,uDer,uAO; uniform samplerCube uKup; uniform vec4 uKupMerkez; // xyz, w: altındaki düzlem y
uniform vec4 uBardak[4]; // ince belli: taban merkezi xyz, w canlılık
uniform vec4 uLamba[16]; uniform vec4 uLambaR[16]; uniform int uLambaN;
// Küp yansıma: yakındaki düzleme göre paralaks düzeltmeli
vec3 yansima(vec3 P,vec3 R,float puruz){ float sv=puruz*(1.7-.7*puruz)*KUP_SEVIYE; vec3 y=R; float h=uKupMerkez.w; if(R.y<-.02&&P.y>h-.01*uDelik.w){ float t=(h-P.y)/R.y; vec3 q=P+R*max(t,0.)-uKupMerkez.xyz; y=q; } return textureLod(uKup,y,sv).rgb; }
void main(){
  float d=texelFetch(uDer,ivec2(gl_FragCoord.xy),0).r; vec3 yon=pikselYon(vUv);
#ifdef TERS_Z
  bool gokyuzu=d<=0.;
#else
  bool gokyuzu=d>=1.;
#endif
  if(gokyuzu){ o=vec4(gokRengi(yon),0.); return; }
  ivec2 px=ivec2(gl_FragCoord.xy); GVeri g=gAc(texelFetch(uG0,px,0),texelFetch(uG1,px,0),texelFetch(uG2,px,0).rgb);
  vec3 P=dunyaKonum(vUv,d),V=-yon,N=g.n; float nv=clamp(dot(N,V),0.,1.),uz=length(P-uKam.xyz); vec4 ao=textureLod(uAO,vUv,0.); float kap=min(ao.a,1.)*g.ao;
  vec3 f0=mix(vec3(.04),g.renk,g.metal),yay=g.renk*(1.-g.metal);
  // güneş
  float nz=ign(gl_FragCoord.xy,uZaman.w); vec3 L=uGunes.xyz; float nl=dot(N,L); float gg=0.; vec3 kos=vec3(1);
  if((nl>0.||g.gecir>0.)&&uGunesI.r+uGunesI.g>0.) gg=golgeOku(P,nl>0.?N:-N,nz,GOLGE_ORNEK)*kurabiye(P);
  // bardak kostiği: gölge yerine geçen renkli ışık deseni
  for(int i=0;i<4;i++){ if(uBardak[i].w<=0.) continue; vec3 q=P-uBardak[i].xyz; if(abs(q.y)<.05&&dot(q.xz,q.xz)<.5) kos*=mix(vec3(1),kostikOku(P,uBardak[i].xyz,L),uBardak[i].w); }
  vec3 Lg=isikla(N,V,L,yay,f0,g.puruz)*gg*kos;
  Lg+=g.gecir*g.renk*max(0.,dot(-N,L))*.9*gg/PI; // yarı saydam: arkadan ışık
  vec3 r=Lg*uGunesI.rgb;
  // ortam
  vec3 ort=shIsik(uSH,N); r+=yay*(ort*kap+ao.rgb*g.ao); r+=g.gecir*g.renk*shIsik(uSH,-N)*.4*kap;
  vec3 R=reflect(-V,N); float sAo=clamp(pow(nv+kap,exp2(-16.*g.puruz-1.))-1.+kap,0.,1.); vec3 Rk=mix(R,N,g.puruz*g.puruz*.6); float yer=clamp(1.+R.y*0.,0.,1.);
  vec4 dg=g.puruz<.45?mix(delikGor(P,Rk,g.puruz),vec4(0.,0.,0.,1.),smoothstep(.28,.45,g.puruz)):vec4(0.,0.,0.,1.); r+=(yansima(P,Rk,g.puruz)*dg.a+dg.rgb)*ortamBRDF(f0,g.puruz,nv)*sAo*yer; /* parlak yüzler deliği ve diskini yansıtır */
  // disk ışığı: delik çevresini aydınlatır
  { vec3 dl=uDelik.xyz-P; float u2=dot(dl,dl)/(uDelik.w*uDelik.w); vec3 l=dl/sqrt(dot(dl,dl)); float zay=1./(u2+4.); { float Ld=parlaklik(uDiskI.rgb)*zay,Lc=parlaklik(ort)+parlaklik(uGunesI.rgb)*max(uGunes.y,0.)*.32,Lm=.9*Lc+.05; zay*=Lm/(Ld+Lm)*mix(4.5,1.,smoothstep(.10,.45,uDelik.w)); } r+=isikla(N,V,l,yay,f0,max(g.puruz,.25))*uDiskI.rgb*zay*PI; r+=g.gecir*g.renk*max(0.,dot(-N,l))*uDiskI.rgb*zay; }
  if(uDelik2.w>0.&&uDisk2I.r+uDisk2I.b>0.){ vec3 dl=uDelik2.xyz-P; float q2=dot(dl,dl),u2=q2/(uDelik2.w*uDelik2.w); if(u2<9000.){ vec3 l=dl/sqrt(q2); float zay=1./(u2+4.); { float Ld=parlaklik(uDisk2I.rgb)*zay,Lc=parlaklik(ort)+parlaklik(uGunesI.rgb)*max(uGunes.y,0.)*.32,Lm=.9*Lc+.05; zay*=Lm/(Ld+Lm); } r+=isikla(N,V,l,yay,f0,max(g.puruz,.25))*uDisk2I.rgb*zay*PI; r+=g.gecir*g.renk*max(0.,dot(-N,l))*uDisk2I.rgb*zay; } } // ikinci deliğin diski
  for(int i=0;i<uLambaN;i++){ vec3 dl=uLamba[i].xyz-P; float u2=dot(dl,dl); vec3 l=dl/sqrt(u2); float a=clamp(1.-u2/(uLamba[i].w*uLamba[i].w),0.,1.); if(a>0.) r+=isikla(N,V,l,yay,f0,max(g.puruz,.2))*uLambaR[i].rgb*a*a/(u2+.02)*PI; }
  r+=g.isima; r=hava(r,uKam.xyz,P);
  o=vec4(r,uz);
}`;
