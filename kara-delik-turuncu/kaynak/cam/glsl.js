// Cam modülünün GLSL parçaları. Önce `#include <ortak>`.
import { parca } from '../cekirdek/gl.js';

// --- profil dokusunda ışın yürütme (eşya uzayı, metre) ---------------------------
parca('camIz', /* glsl */`
uniform sampler2D uProfil;  // r: cama uzaklık (içi eksi), gb: normal (r,y), a: boşluğa uzaklık (içi eksi)
uniform vec4 uPB;           // rMax, yAlt, yÜst, azami normal dalgası
uniform vec4 uPN;           // 1/w, 1/h, w, h
uniform vec4 uCay;          // seviye, menisk yüksekliği, menisk eni, var mı
uniform vec4 uCayN;         // eşya uzayında çay yüzeyi normali, w: çalkantı
uniform vec4 uCaySonum;     // çay soğurması (1/m), w: saçılma (1/m)
#ifndef ADIM
#define ADIM 22
#endif
const vec3 CAM_SONUM=vec3(7.5,2.6,5.2); // hafif yeşil cam (1/m)
const float N_CAM=1.52,N_CAY=1.334;
vec4 pOku(vec3 p){vec2 k=vec2(length(p.xz)/uPB.x,(p.y-uPB.y)/(uPB.z-uPB.y));return textureLod(uProfil,(k*(uPN.zw-1.)+.5)*uPN.xy,0.);}
float cayH(vec3 p,vec4 s){return uCay.w<.5?1.:dot(p,uCayN.xyz)-uCay.x-uCay.y*exp(-max(s.x,0.)/uCay.z);}
bool camDisi(vec3 q,vec3 d){return(q.y>uPB.z-.0012&&d.y>=0.)||(q.y<uPB.y+.0012&&d.y<=0.)||(length(q.xz)>uPB.x-.0012&&dot(q.xz,d.xz)>=0.);}
// ortam: 0 cam, 1 hava, 2 çay. Dönen: 0 cam yüzeyi, 1 çay yüzeyi, 2 dışarı çıktı, 3 adım bitti
int yuru(inout vec3 p,vec3 d,int ort,out float yol,out vec4 s){
  float t=1.2e-4,t0=0.,e0=2e-5,e,y=1.;vec3 q=p;s=vec4(0);
  for(int i=0;i<ADIM;i++){
    q=p+d*t;s=pOku(q);float g=(q.x*d.x+q.z*d.z)/max(length(q.xz),1e-6)*s.g+d.y*s.b; // uzaklığın ışın boyunca türevi
    if(ort==0){e=-s.x;g=-g;}else{y=cayH(q,s);float c=ort==1?max(y,s.a):-y;e=s.x;if(c<e){e=c;g=dot(d,uCayN.xyz)*(ort==1?1.:-1.);}}
    if(e<0.){
      float a=t0,b=t,ea=e0,eb=e; // kiriş, bir kez daha kiriş
      t=mix(a,b,clamp(ea/(ea-eb),0.,1.));q=p+d*t;s=pOku(q);int tip=0;
      float e2;if(ort==0)e2=-s.x;else{y=cayH(q,s);e2=ort==1?min(s.x,max(y,s.a)):min(s.x,-y);}
      if(e2>0.){a=t;ea=e2;}else{b=t;eb=e2;}t=mix(a,b,clamp(ea/(ea-eb+1e-12),0.,1.));q=p+d*t;s=pOku(q);
      if(ort!=0){y=cayH(q,s);tip=abs(s.x)<=abs(y)?0:1;}
      p=q;yol=t;return tip;}
    if(ort==1&&camDisi(q,d)){p=q;yol=t;return 2;}
    t0=t;e0=e;t+=g<-.04?max(e+min(e*(-1./g-1.),1.35e-3),5e-5):e+min(e*2.+1.4e-4,1.35e-3); // düzlem varsayımıyla ilerle, taşma cidardan ince
  }
  p=q;yol=t;return 3;
}
// Kutuya giriş: uzaktan gelen ışını profil silindirine taşır.
bool camGiris(inout vec3 p,vec3 d){
  float R=uPB.x-.0008,a=dot(d.xz,d.xz),b=dot(p.xz,d.xz),c=dot(p.xz,p.xz)-R*R,k=b*b-a*c;if(k<=0.)return false;k=sqrt(k);
  float t0=(-b-k)/a,t1=(-b+k)/a,ya=(uPB.y+.0008-p.y)/d.y,yb=(uPB.z-.0008-p.y)/d.y;t0=max(t0,min(ya,yb));t1=min(t1,max(ya,yb));
  if(t1<=max(t0,0.))return false;p+=d*max(t0,0.);return true;
}
// Dökme camın gözle zor seçilen dalgası
vec3 camDalga(vec3 p){vec3 q=p*vec3(170.,95.,170.);return vec3(sin(q.x+1.7*sin(q.y*.7)+q.z*.6),.55*sin(q.y*1.3+2.*sin(q.x*.5+1.)),sin(q.z*1.1+1.4*sin(q.y*.9+2.)-q.x*.4))+.5*vec3(sin(q.z*2.3+q.y),0.,sin(q.x*2.1-q.y*1.4));}
vec3 camNormal(vec3 p,vec4 s){float r=max(length(p.xz),1e-6);return normalize(vec3(p.x/r*s.g,s.b,p.z/r*s.g)+uPB.w*camDalga(p));}
// Çay yüzeyi: menisk + kenarda kabarcık halkası + ince titreşim. kab: kabarcık zarı oranı
vec3 cayNormal(vec3 p,vec4 s,float T,out float kab){
  float r=max(length(p.xz),1e-6),e=uCay.y/uCay.z*exp(-max(s.x,0.)/uCay.z);vec3 ic=vec3(p.x/r*s.g,s.b,p.z/r*s.g);
  vec3 n=uCayN.xyz+e*ic;kab=0.;
#ifndef SADE
  n.xz+=uCayN.w*vec2(sin(p.x*420.+T*7.+sin(p.z*230.))+sin(p.z*330.-T*5.),sin(p.z*390.-T*6.+sin(p.x*260.))+sin(p.x*310.+T*4.));
  float hucre=.0017,a=atan(p.z,p.x)*(r+max(s.x,0.)),i=floor(a/hucre),z=h11(i*7.13+3.);
  float kr=mix(.00022,.00072,z*z),var_=step(.30,h11(i*3.7+9.));vec2 m=vec2((i+.5+(h11(i*1.9)-.5)*.5)*hucre,kr*1.05),q=vec2(a,max(s.x,0.))-m;
  // yüzeyde seyrek küme
  vec2 g=p.xz/.0024,gi=floor(g+.5);float gz=h12(gi+31.),kume=(1.-smoothstep(0.,.007,length(p.xz-vec2(-.006,.009))));
  float kr2=mix(.0003,.0010,h12(gi+77.));vec2 q2=(g-gi-(h22(gi+5.)-.5)*.35)*.0024;
  bool b2=gz<kume*.75;if(b2&&length(q2)<kr2){q=q2;kr=kr2;var_=1.;}
  float l=length(q);if(var_>.5&&l<kr){
    vec2 yon=l>1e-7?q/l:vec2(0);vec3 dis=b2&&kr==kr2?vec3(yon.x,0.,yon.y):normalize(vec3(-p.z,0.,p.x))*yon.x+vec3(ic.x,0.,ic.z)*yon.y;
    float x=l/kr;n=normalize(uCayN.xyz*sqrt(max(0.,1.-x*x))+dis*x);kab=smoothstep(.45,1.,x)*.8+.12;}
#endif
  return normalize(n);
}
// Fresnel (yalıtkan). eta=n1/n2. 1 dönerse tam iç yansıma.
float fresnelTam(float c,float eta){float s2=eta*eta*(1.-c*c);if(s2>=1.)return 1.;float ct=sqrt(1.-s2),a=(eta*c-ct)/(eta*c+ct),b=(c-eta*ct)/(c+eta*ct);return .5*(a*a+b*b);}
float kirIn(int o){return o==0?N_CAM:o==1?1.:N_CAY;}
int sonrakiOrtam(int ort,int tip,vec3 p,vec4 s){ // sınır geçilince girilen ortam
  if(tip==1)return ort==1?2:1;if(ort!=0)return 0;
  return(uCay.w>.5&&s.a<4e-4&&cayH(p,s)<0.)?2:1;
}
`);

// --- kostik dokusunu okuma (motorun masa/tabak/kaşık ışıklandırması için) ---------
parca('kostikOku', /* glsl */`
uniform sampler2D uKostik;   // rgb: güneş çarpanı (1 = engelsiz güneş)
uniform vec4 uKostikB;       // başlangıç (boylam), uzunluk, en, en büyük mip
// P: aydınlanan nokta, taban: bardağın tabanının orta noktası (dünya), L: güneşe doğru birim yön
vec3 kostikOku(vec3 P,vec3 taban,vec3 L){
  vec2 u=normalize(-L.xz);vec2 k=P.xz-taban.xz;float s=dot(k,u);
  if(s<-.045||abs(dot(k,vec2(-u.y,u.x)))>uKostikB.z*.5)return vec3(1);
  k-=L.xz/max(L.y,.05)*(P.y-taban.y);                       // tabaktaki noktayı güneş boyunca taban düzlemine taşı
  vec2 c=vec2(dot(k,u),dot(k,vec2(-u.y,u.x))),uv=vec2((c.x-uKostikB.x)/uKostikB.y,c.y/uKostikB.z+.5);
  vec2 e=min(uv,1.-uv);if(e.x<=0.||e.y<=0.)return vec3(1);
  return mix(vec3(1),texture(uKostik,uv).rgb,smoothstep(0.,.04,min(e.x,e.y))*smoothstep(-.028,-.016,s));
}
`);

// --- çıkış ışını: ekran kopyası, olmazsa küp ---------------------------------------
parca('camSahne', /* glsl */`
uniform sampler2D uSahneKopya; // opak sahnenin HDR kopyası (mip'li olursa daha iyi)
uniform sampler2D uDerinlik;   // onun derinliği (çizim hedefinden AYRI kopya)
uniform samplerCube uKup;      // çevre (doğrusal HDR, mip'li)
uniform float uMasaY;          // camın bastığı düzlemin yüksekliği (yedek kestirim için)
uniform vec4 uSahneB;          // kopyanın en büyük mip'i, küpün yüz boyu, küpün en büyük mip'i, küp şiddeti
#ifndef SAHNE_ADIM
#define SAHNE_ADIM 20
#endif
vec3 kupOku(vec3 d,float iz){return textureLod(uKup,d,clamp(log2(max(iz,1e-5)*uSahneB.y*.64),0.,uSahneB.z)).rgb*uSahneB.w;}
// P'den d yönüne giden ışının ekrandaki yeri. ag: 0..1 güven (0 ise küp)
vec2 sahneBul(vec3 P,vec3 d,out float ag){
  float oran=SAHNE_ADIM>12?1.5:2.3,t=.0025*(1.+.5*ign(gl_FragCoord.xy+17.,uZaman.w)),t0=0.;ag=0.;vec2 uv=vec2(.5);bool vur=false;
  for(int i=0;i<SAHNE_ADIM;i++){
    vec4 c=uGI0*vec4(P+d*t,1.);if(c.w<.004)break;vec2 u=c.xy/c.w*.5+.5;if(any(lessThan(u,vec2(0)))||any(greaterThan(u,vec2(1))))break;
    float z=dogrusal(textureLod(uDerinlik,u,0.).r);
    if(z<c.w&&c.w-z<.006+5.*(t-t0)){ // ikiye bölerek yaklaş; gerçekten yüzeye değdiyse kabul et (önden geçen kenarı eler)
      float a=t0,b=t,fark=1.;vec2 v=u;for(int j=0;j<7;j++){float m=.5*(a+b);vec4 k=uGI0*vec4(P+d*m,1.);vec2 w=k.xy/k.w*.5+.5;float y=dogrusal(textureLod(uDerinlik,w,0.).r);if(y<k.w){b=m;v=w;fark=k.w-y;}else a=m;}
      if(fark<.0012+6.*(b-a)+.004*b){uv=v;vur=true;break;}
    }
    t0=t;t*=oran;
  }
  if(vur)ag=1.;
  else{
    vec4 c=uGI0*vec4(d,0.);if(c.w>1e-3){uv=c.xy/c.w*.5+.5;float z=dogrusal(textureLod(uDerinlik,clamp(uv,0.,1.),0.).r);ag=z>1.2?1.:0.;}
    // masanın tabak kenarı arkasında kalan (ekranda görünmeyen) yeri: düzlemde kameradan uzağa kayıp görünen ilk noktayı kullan
    if(ag<.5&&d.y<-.01&&P.y>uMasaY){vec3 Q=P+d*((uMasaY-P.y)/d.y);vec2 y=normalize(Q.xz-uKam.xz)*.011;for(int i=0;i<7;i++){c=uGI0*vec4(Q,1.);if(c.w<.004)break;vec2 u=c.xy/c.w*.5+.5;float z=dogrusal(textureLod(uDerinlik,clamp(u,0.,1.),0.).r);if(z>c.w-.007-.02*c.w){uv=u;ag=1.;break;}Q.xz+=y;}}
  }
  vec2 e=min(uv,1.-uv);ag*=smoothstep(0.,.035,min(e.x,e.y));return uv;
}
`);

// --- kırık cam (parçalar) ------------------------------------------------------------
parca('kirikCam', /* glsl */`
#include <camSahne>
// P,N,V dünya; uv: gl_FragCoord.xy*uEkran.zw; kalinlik metre; kenar 0..1 (kırılma yüzü); leke 0..1 (üstünde kalan çay)
vec3 kirikCam(vec3 P,vec3 N,vec3 V,vec2 uv,float kalinlik,float kenar,float leke){
  if(kenar>.001){vec3 w=P*vec3(1100.,1500.,900.);N=normalize(N+kenar*.38*vec3(sin(w.y+1.3*sin(w.x*.6)),sin(w.z+1.7*sin(w.y*.5)),sin(w.x+1.5*sin(w.z*.7))));} // midye kabuğu kırık dalgası
  float on=dot(N,V)<0.?-1.:1.;N*=on;float nv=clamp(dot(N,V),.02,1.);
  float F=.04+.96*pow(1.-nv,5.);F=clamp(2.*F/(1.+F),0.,1.);                    // iki yüz
  vec3 T=refract(-V,N,1./1.52);vec2 kay=(mat3(uG)*N).xy;float iv=1./max(sqrt(1.-(1.-nv*nv)/2.31),.2);
  // ince cam: kayma kalınlıkla, kırılma yüzünde mercek gibi güçlü
  float uz=max(-(uG*vec4(P,1.)).z,.01);vec2 g=-kay*(kalinlik*.8*(1.-nv*.6)+kenar*.010)/(uz*uKamE.w*2.)*vec2(uEkran.y*uEkran.z,1.);
  float lod=min(kenar*2.5,uSahneB.x);vec3 A;
  A.r=textureLod(uSahneKopya,clamp(uv+g*.97,0.,1.),lod).r;A.g=textureLod(uSahneKopya,clamp(uv+g,0.,1.),lod).g;A.b=textureLod(uSahneKopya,clamp(uv+g*1.04,0.,1.),lod).b;
  float yol=kalinlik*iv;A*=exp(-vec3(34.,9.,20.)*yol);
  vec3 R=reflect(-V,N),Y=kupOku(R,.02+kenar*.05);
  if(kenar>.001){ // kırılma yüzü: ışık camın içinde bir-iki kez döner; yeşilimsi, yüzden yüze sert değişir
    vec3 e1=normalize(cross(N,abs(N.y)<.9?vec3(0,1,0):vec3(1,0,0))),I1=reflect(T,e1),I2=reflect(I1,cross(N,e1));
    vec3 ic=kupOku(I1,.05)*.55+kupOku(I2,.08)*.30;ic*=exp(-vec3(52.,13.,30.)*(.004+.010*(1.-nv)));
    ic+=uGunesI.rgb*vec3(.75,.95,.80)*(pow(max(dot(I1,uGunes.xyz),0.),40.)*1.6+pow(max(dot(I2,uGunes.xyz),0.),90.)*2.2);
    A=mix(A,A*vec3(.62,.80,.70)*.45+ic*.70,kenar);}
  A=mix(A,A*vec3(.86,.38,.10),leke);
  A*=mix(1.,.55+.45*smoothstep(.0,.35,nv),1.-kenar);                             // yan duran cam kenara doğru koyulur
  vec3 H=normalize(V+uGunes.xyz);float a=mix(.0016,.012,kenar),nh=clamp(dot(N,H),0.,1.),nl=max(dot(N,uGunes.xyz),0.);
  vec3 gp=uGunesI.rgb*D_ggx(nh,a)*F*.25/max(nv,.12)*step(1e-4,nl);
  vec3 arka=uGunesI.rgb*pow(max(dot(-V,normalize(uGunes.xyz+N*.35)),0.),60.)*(.18+kenar*.8);  // arkadan gelen güneşin kırıkta parlaması
  return A*(1.-F)+Y*F+min(gp,vec3(90.))+arka;
}
`);

// --- buhar: T'nin kapalı fonksiyonu --------------------------------------------------
parca('buhar', /* glsl */`
uniform sampler3D uGur3;
float bg(vec3 p){vec3 q=p*32.-.5,i=floor(q),f=q-i;f=f*f*(3.-2.*f);return textureLod(uGur3,(i+f+.5)/32.,0.).r;}
// q: çay yüzeyinin ortasına göre konum, y yukarı. b: (yarıçap, boy, yükselme hızı, tohum)
float buharYog(vec3 q,float T,vec4 b,vec4 cek){
  float h=q.y/b.y;if(h<0.||h>1.)return 0.;
  q-=cek.xyz*cek.w*h*h*b.y;                                                 // deliğe doğru eğilme
  float yas=q.y/b.z,t=T-yas*.82;                                            // yükselen paketin doğduğu an
  // sütunun ağır salınımı: hepsi (T,h) fonksiyonu
  vec2 sal=vec2(sin(t*.9+b.w)+.6*sin(t*1.7+2.+h*3.),cos(t*.75+b.w*1.3)+.6*sin(t*1.5+4.-h*2.5))*b.x*.75*h*(.35+h);
  vec2 k=q.xz-sal;float R=b.x*mix(.82,1.55,h*h)*(1.-.35*smoothstep(.0,.25,h)*(1.-h));float r=length(k)/R;if(r>1.3)return 0.;
  vec3 p=vec3(k.x,q.y-T*b.z,k.y);
  vec3 w=vec3(bg(p*vec3(.9,.42,.9)+b.w),bg(p*vec3(.9,.42,.9)+b.w+.37),bg(p*vec3(.9,.42,.9)+b.w+.71))-.5;
  p+=w*vec3(.050,.028,.050)*(.35+1.5*h);
  vec3 w2=vec3(bg(p*vec3(2.6,1.3,2.6)+.13),0.,bg(p*vec3(2.6,1.3,2.6)+.61))-.5;p+=w2*.020*(.3+h);
  // ince tül: gürültünün orta seviyesi boyunca ince yapraklar
  float n1=bg(p*vec3(1.35,.50,1.35)+T*.004),n2=bg(p*vec3(3.1,1.15,3.1)+.5+T*.007),n3=bg(p*vec3(7.5,2.6,7.5)+.2);
  float tul=pow(max(0.,1.-abs(n1-.5+(n3-.5)*.07)*mix(10.,6.,h)),3.)*smoothstep(.25,.68,n2+.08),ince=pow(max(0.,1.-abs(n2-.5+(n3-.5)*.10)*8.),3.)*.55;
  float d=(tul+ince*smoothstep(.3,.6,n1))*(1.-smoothstep(.25,1.25,r));
  return d*smoothstep(0.,.06,h)*pow(1.-h,1.4);
}
`);

export const CAM_VS = /* glsl */`
#include <Kare>
layout(location=0) in vec3 aP;
uniform mat4 uM,uMe;
out vec3 vP;out vec4 vS,vE;
void main(){vP=aP;vec4 w=uM*vec4(aP,1.);gl_Position=uGI*w;vS=uGI0*w;vE=uGIe*(uMe*vec4(aP,1.));}`;

export const CAM_FS = /* glsl */`
#include <Kare>
#include <ortak>
#include <derinlik>
#include <camIz>
#include <camSahne>
#include <delikGor>
in vec3 vP;in vec4 vS,vE;
uniform mat4 uM;uniform mat4 uMt;
uniform vec4 uCatlak; // x: ne kadarı çatladı 0..1.1, y: darbe açısı
uniform sampler2D uCatlakD;
uniform vec4 uCamR; // rgb: cam rengi çarpanı, w: buğu (çayın üstündeki iç yüzde) 0..1
layout(location=0) out vec4 oRenk;
#ifdef HIZ
layout(location=1) out vec2 oHiz;
#endif
#ifndef YUZEY
#define YUZEY 8
#endif
vec3 L_;mat3 M3;float pik; // eşya uzayında güneş, dünya dönüşümü, 1 metredeki piksel boyu
vec3 dunya(vec3 d){return normalize(M3*d);}
// Güneş parıltısı: yüzey eğriliğine göre piksel içinde yayılmış, enerjisi korunan iki eksenli lob
vec3 gunesLob(vec3 r,vec3 a,vec3 b,vec2 s){vec3 k=r-L_;if(dot(r,L_)<.6)return vec3(0);float x=dot(k,a)/s.x,y=dot(k,b)/s.y;return uGunesI.rgb*(exp(-.5*(x*x+y*y))/(6.2832*s.x*s.y)+.55*exp(-dot(k,k)*70.));}
vec2 egrilik(vec3 p,vec3 n,float px){ // kesit ve çember yönünde yansıma sapması (rad/piksel)
  float r=max(length(p.xz),1e-4);vec2 k=vec2(length(n.xz),n.y),t=vec2(-k.y,k.x);vec3 q=vec3(r+t.x*2.5e-4,p.y+t.y*2.5e-4,0.);vec4 s=pOku(q);
  return vec2(length(normalize(s.gb)-k)/2.5e-4,max(k.x/r,2.))*px*1.1+.009;}
// çatlak ağı: kıl gibi ışıklı çizgi; darbe yerinden dışa yayılır. x: çizgi, y: çakma, z: buzlanma
vec3 catlakAg(vec3 p,float px){
  vec4 c=textureLod(uCatlakD,vec2((atan(p.z,p.x)+uCatlak.y)/6.2831853,p.y/(uPB.z-.0045)),0.);float g=c.g*1.02,on=uCatlak.x*1.12-g;if(on<=0.)return vec3(0);
  float en=.00019+.00030*c.b,d=c.r*.004,w=max(en,px*.62),z=(1.-smoothstep(w*.35,w*1.5,d))*min(1.,en/w*2.2+.25)*smoothstep(0.,.10,on);
  float isil=pow(.5+.5*sin(c.b*81.+p.y*260.+uZaman.x*(3.+c.b*9.)),5.),uc=exp(-on*on*900.);
  float buz=(1.-smoothstep(.0,.075,c.g))*smoothstep(.35,.7,gur(p*vec3(1500.,1100.,1500.)))*smoothstep(0.,.12,on);
  return vec3(z,isil+uc*1.6,buz*.55);}
void main(){
  M3=mat3(uM);vec3 goz=(uMt*vec4(uKam.xyz,1.)).xyz,d=normalize(vP-goz),p=vP;L_=normalize(mat3(uMt)*uGunes.xyz);
  float yol;vec4 s;vec3 T=vec3(1),I=vec3(0);int ort=1,tip=yuru(p,d,1,yol,s);
  bool yok=tip>1;vec3 ilk=p;pik=2.*uKamE.w*uEkran.w;float px=pik*distance(goz,p);
  float titre=ign(gl_FragCoord.xy,uZaman.w);bool bitti=yok;
#ifndef SADE
  if(!yok&&tip==0){float g=max(dot(d,L_),0.),toz=smoothstep(.56,.86,gur(p*115.)*.55+gur(p*vec3(420.,190.,420.)+9.)*.45),nokta_=smoothstep(.93,.995,gur(p*2900.));I+=(toz*.008+nokta_*.020)*uGunesI.rgb*(g*g*g*.55+.03);}
#endif
  for(int k=0;k<YUZEY&&!bitti;k++){
    // --- yüzeyde: normal, Fresnel, kollar ---
    float kab=0.;vec3 n=tip==1?cayNormal(p,s,uZaman.x,kab):camNormal(p,s);if(dot(n,d)>0.)n=-n;
    int yeni=sonrakiOrtam(ort,tip,p,s);float eta=kirIn(ort)/kirIn(yeni),c=clamp(-dot(n,d),0.,1.),F=fresnelTam(c,eta);
    vec3 r=reflect(d,n);
    if(uCatlak.x>0.&&tip==0&&k<7&&ort+yeni==1){ // çatlak yüzü ışığı içeride çevirir: çevreyi başka yönden gösterir, güneşi yakalayınca çakar
      vec3 ca=catlakAg(p,px);float ka=max(ca.x*.85,ca.z);if(ka>.004){vec3 e1=dunya(normalize(cross(n,d)+vec3(.3,.8,.1)));vec3 is=kupOku(reflect(dunya(d),e1),.12)*.55+shIsik(uSH,vec3(0,1,0))*.30;is+=uGunesI.rgb*(.05+.42*ca.y*ca.x+.10*ca.z)*(.35+.65*pow(max(dot(d,L_),0.),2.));I+=T*ka*is*vec3(.88,1.,.92);T*=1.-ka;}}
    if(F<1.){
      F=mix(F,1.,kab*.30);
      if(k<KOL){ // izlenmeyen yansıma kolu: çevre + güneş
        vec3 rd=r;if(ort==0){vec3 q=refract(r,-n,N_CAM);rd=dot(q,q)>.1?q:r;}
        vec2 e=egrilik(p,n,px);vec3 tb=normalize(vec3(-p.z,0.,p.x)+1e-6),ta=normalize(cross(tb,n));
        if(tip==1)e=vec2(.03,.022);
        vec3 Y;vec3 rw=dunya(rd);
        #ifndef SADE
        if(tip==1&&ort==1){float ag;vec2 u=sahneBul((uM*vec4(p,1.)).xyz,rw,ag);Y=mix(kupOku(rw,.05),textureLod(uSahneKopya,u,min(2.,uSahneB.x)).rgb,ag);}else
        #endif
        Y=kupOku(rw,max(e.x,e.y)*.8);if(k==0){vec4 dg=delikGor((uM*vec4(p,1.)).xyz,rw,.06);Y=Y*dg.a+dg.rgb;}
        I+=T*F*(Y+min(gunesLob(rd,ta,tb,e),vec3(140.)));
      }
      // buğu: çayın hemen üstünde iç yüze yapışan ince damla tabakası
      #ifndef SADE
      if(tip==0&&ort+yeni==1&&s.a<6e-4&&uCamR.w>0.&&uCay.w>.5){float y=(p.y-uCay.x)*90.,bu=uCamR.w*(1.-smoothstep(.1,1.05,y+.5*gur(p*260.)))*smoothstep(.25,.75,gur(p*vec3(900.,700.,900.))*.6+gur(p*2100.)*.5);
        vec3 a=.55*kupOku(dunya(d),.9)+uGunesI.rgb*.10*pow(max(dot(d,L_),0.),5.);I+=T*bu*.30*a;T*=1.-bu*.30;}
      #endif
      T*=1.-F;vec3 q=refract(d,n,eta);d=dot(q,q)>.1?normalize(q):r;ort=yeni;
    }else d=r;
    // --- sonraki yüzeye yürü ---
    vec3 p0=p;tip=yuru(p,d,ort,yol,s);
    #ifndef SADE
    if(tip==3){float y2;tip=yuru(p,d,ort,y2,s);yol+=y2;} // yüzeye teğet uzun yol: bir tur daha
    #endif
    if(ort==2){
      #ifndef SADE
      // çayın içinde tek saçılma: güneş suyun içinden süzülür
      float g=dot(d,L_),faz=.0796*(1.-.49)/pow(1.49-1.4*g,1.5)*.8+.016;vec3 top=vec3(0);
      vec3 Li=refract(-L_,vec3(0,1,0),1./N_CAY);Li=normalize(mix(L_,-Li,.35));
      for(int j=0;j<3;j++){float u=(float(j)+titre)/3.*yol;vec3 q=p0+d*u;float R=length(q.xz)-pOku(q).a,a=dot(Li.xz,Li.xz),b=dot(q.xz,Li.xz),ls=(-b+sqrt(max(b*b+a*(R*R-dot(q.xz,q.xz)),0.)))/a;ls=min(ls,max(uCay.x-q.y,0.)/max(Li.y,.02));top+=exp(-uCaySonum.rgb*(ls+u));}
      I+=T*top/3.*yol*uCaySonum.w*(uGunesI.rgb*faz+.05*shIsik(uSH,vec3(0,1,0)));
      #endif
      T*=exp(-uCaySonum.rgb*yol);
    }else if(ort==0)T*=exp(-CAM_SONUM*yol*uCamR.rgb);
    if(tip==2)p=p0; // çıkış noktası camın yüzeyi; kutu sınırı tabağın altına düşebilir
    if(tip>=2||max(T.r,T.g)<.004)bitti=true;
  }
  // --- çıkış ışını ---
  vec3 dw=dunya(d),pw=(uM*vec4(p,1.)).xyz;float ag;vec2 u=sahneBul(pw,dw,ag);
  // ayak izi: komşu pikselle yön/konum farkı -> mip ve güneş lobu
  vec3 fx=dFdx(dw),fy=dFdy(dw);float iz=clamp(sqrt(max(dot(fx,fx),dot(fy,fy))),0.,.6);vec2 ux=dFdx(u)*uEkran.xy,uy=dFdy(u)*uEkran.xy;
  float lod=clamp(.5*log2(max(max(dot(ux,ux),dot(uy,uy)),1e-6))-.4,0.,min(uSahneB.x,4.));
  if(yok)discard;
  vec3 Z=mix(kupOku(dw,iz*.7),min(textureLod(uSahneKopya,u,lod).rgb,vec3(120.)),ag);
  float sg=sqrt(1.4e-4+iz*iz*.35);vec3 dk=dw-uGunes.xyz;Z+=min(uGunesI.rgb*exp(-.5*dot(dk,dk)/(sg*sg))/(6.2832*sg*sg),vec3(160.));
  { vec4 dg=delikGor(pw,dw,.05+iz*.3); Z=Z*dg.a+dg.rgb; } /* camın ve çayın içinden kırılmış kara delik */
  if(ort!=1)Z=kupOku(dw,.7)*.6; // yüzey bütçesi içeride bitti: yumuşak çevre
  I+=T*Z;
  oRenk=vec4(min(max(I,0.),vec3(180.)),distance((uM*vec4(ilk,1.)).xyz,uKam.xyz));
#ifdef HIZ
  oHiz=(vS.xy/vS.w-vE.xy/vE.w)*.5;
#endif
  vec4 cl=uGI*(uM*vec4(ilk,1.));
#ifdef TERS_Z
  gl_FragDepth=cl.z/cl.w;
#else
  gl_FragDepth=cl.z/cl.w*.5+.5;
#endif
}`;

// --- kostik: güneşten gelen fotonlar köşe gölgelendiricide camdan geçirilir ----------------
export const KOSTIK_VS = /* glsl */`
#include <ortak>
#include <camIz>
uniform vec4 uL;      // güneşe doğru (cam uzayı: x boylam ekseni ters yönü), w: açısal yarıçap
uniform vec4 uKB;     // kostik alanı: başlangıç, uzunluk, en, nokta boyu
uniform vec4 uKI;     // ızgara en, boy, tohum, foton ağırlığı
flat out vec3 vR;
vec3 zar3(uint i){uint a=kar(i*3u+uint(uKI.z)*7919u);return vec3(a,kar(a+1u),kar(a+2u))*2.3283064365387e-10;}
void main(){
  gl_PointSize=1.;gl_Position=vec4(2,2,2,1);vR=vec3(0);
  uint i=uint(gl_VertexID);vec3 z=zar3(i),z2=zar3(i+0x5000000u);vec2 g=vec2(i%uint(uKI.x),i/uint(uKI.x))+z.xy;g/=uKI.xy;
  float H=uPB.z,ce=length(uL.xz),se=uL.y;vec3 U=vec3(0,0,1),W=normalize(cross(U,uL.xyz));if(W.y<0.)W=-W;
  float en=uPB.x*.96,yu=H*.5*ce+en*se;
  vec3 p=vec3(0,H*.5,0)+U*(g.x*2.-1.)*en+W*(g.y*2.-1.)*yu+uL.xyz*.5;
  float a=6.2832*z2.x,rr=sqrt(z2.y)*uL.w;vec3 d=normalize(-uL.xyz+(U*cos(a)+W*sin(a))*rr);
  if(!camGiris(p,d))return;
  int ort=1;float yol;vec4 s;int tip=yuru(p,d,1,yol,s);if(tip>1)return;
  vec3 T=vec3(1);
  for(int k=0;k<9;k++){
    float kab;vec3 n=tip==1?cayNormal(p,s,0.,kab):camNormal(p,s);if(dot(n,d)>0.)n=-n;
    int yeni=sonrakiOrtam(ort,tip,p,s);float eta=kirIn(ort)/kirIn(yeni),F=fresnelTam(clamp(-dot(n,d),0.,1.),eta);
    if(h13(p*917.+float(k)+z)<F)d=reflect(d,n);else{vec3 q=refract(d,n,eta);d=dot(q,q)>.1?normalize(q):reflect(d,n);ort=yeni;}
    tip=yuru(p,d,ort,yol,s);
    if(ort==2)T*=exp(-uCaySonum.rgb*yol);else if(ort==0)T*=exp(-CAM_SONUM*yol);
    if(tip>=2)break;
  }
  if(tip!=2||d.y>-.02)return;
  vec3 q=p-d*(p.y/d.y);vec2 uv=vec2((-q.x-uKB.x)/uKB.y,q.z/uKB.z+.5);
  vR=T*uKI.w;gl_PointSize=uKB.w;gl_Position=vec4(uv*2.-1.,0.,1.);
}`;
export const KOSTIK_FS = /* glsl */`flat in vec3 vR;out vec4 o;void main(){vec2 k=gl_PointCoord*2.-1.;float a=max(0.,1.-dot(k,k));o=vec4(vR*a*a,1.);}`;
// Cam gölgesi: zeminden güneşe ışın; camı kesiyorsa doğrudan güneş yok (geçen ışık fotonlarla eklenir)
export const KGOLGE_FS = /* glsl */`
#include <ortak>
#include <camIz>
uniform vec4 uL,uKB;in vec2 vUv;out vec4 o;
void main(){
  float top=0.;
  for(int j=0;j<12;j++){vec2 z=vec2(float(j)+.5,float(j)*7.+3.);float a=2.39996*float(j),r=sqrt(z.x/12.)*uL.w;
    vec3 p=vec3(-(vUv.x*uKB.y+uKB.x),1e-4,(vUv.y-.5)*uKB.z);vec3 d=normalize(uL.xyz+vec3(-uL.y*sin(a)*.0,sin(a),cos(a))*r);
    bool g=false;if(camGiris(p,d)){vec4 s=pOku(p);if(s.x<=0.)g=true;else{float yol;int t=yuru(p,d,1,yol,s);g=t<2;}}
    top+=g?0.:1.;}
  o=vec4(vec3(top/12.),1.);
}`;

export const BUHAR_VS = /* glsl */`
#include <Kare>
uniform vec4 uB,uBk,uCek;out vec3 vW; // uB: taban merkezi (dünya) + tohum; uBk: yarıçap, boy, hız, şiddet
void main(){
  vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1);vec3 ileri=normalize(vec3(uB.x-uKam.x,0.,uB.z-uKam.z)),sag=normalize(cross(ileri,vec3(0,1,0)));
  float g=uBk.x*3.2+length(uCek.xyz)*uCek.w*uBk.y;vW=uB.xyz+sag*(k.x*2.-1.)*g+vec3(0,k.y*uBk.y,0);gl_Position=uGI*vec4(vW,1.);
}`;
export const BUHAR_FS = /* glsl */`
#include <Kare>
#include <ortak>
#include <derinlik>
#include <buhar>
uniform sampler2D uDerinlik;uniform vec4 uB,uBk,uCek;in vec3 vW;out vec4 o;
#ifndef BADIM
#define BADIM 20
#endif
void main(){
  vec3 d=normalize(vW-uKam.xyz);float t=distance(vW,uKam.xyz),en=uBk.x*2.6,sonZ=dogrusal(texelFetch(uDerinlik,ivec2(gl_FragCoord.xy),0).r),ile=dot(d,-vec3(uG[0].z,uG[1].z,uG[2].z));
  float top=0.,j=ign(gl_FragCoord.xy,uZaman.w);
  for(int i=0;i<BADIM;i++){float u=t+((float(i)+j)/float(BADIM)*2.-1.)*en;if(u*ile>sonZ)break;top+=buharYog(uKam.xyz+d*u-uB.xyz,uZaman.x,vec4(uBk.xyz,uB.w),uCek);}
  float tau=top*2.*en/float(BADIM)*uBk.w,a=1.-exp(-tau);
  float g=dot(d,uGunes.xyz),faz=.0796*(1.-.5625)/pow(1.5625-1.5*g,1.5)+.02;                 // ileri saçılma: arkadan güneşte parlar
  o=vec4(a*(uGunesI.rgb*faz*1.6+shIsik(uSH,vec3(0,1,0))*.55),a*.8);
}`;
