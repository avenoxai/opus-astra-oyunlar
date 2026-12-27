// Ekran ortası, yarıçap ve bakış bu sahnenin bütün katlarında ortaktır.
// Yarıçap birimi, gözlemcinin gördüğü kritik ışın çemberi.
import {isinGLSL} from '../../referans/tebesir/src/sahne/galaksi/isin.js';
import {gurultu} from '../../referans/tebesir/src/cekirdek/glsl.js';

export const tamVS = /* glsl */`
out vec2 vUv;
void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }
`;

// Logaritmik yarıçap ve yönle sarılacak düzensiz toz perdeleri.
// Çok ince damarlar kolun içinden ışığı keser, rüzgar yüksek yerleri süpürür.
export const perdeFS = /* glsl */`
in vec2 vUv;
out vec4 yaz;
${gurultu}
vec3 dugum(ivec2 i,int n){return rast3(ivec3(i.x%n,i.y,456));}
vec3 duman(vec2 p,int n){
  p.x=fract(p.x/float(n))*float(n);
  ivec2 i=ivec2(floor(p));
  vec2 a=fract(p); a*=a*(3.-2.*a);
  return mix(mix(dugum(i,n),dugum(i+ivec2(1,0),n),a.x),
             mix(dugum(i+ivec2(0,1),n),dugum(i+ivec2(1),n),a.x),a.y);
}
vec3 perde(vec2 p,int n){
  vec3 c=vec3(0.); float agirlik=.419;
  for(int i=0;i<6;i++){
    c+=agirlik*duman(p,n);
    n*=2; p=p*2.+vec2(.156,3.24); agirlik*=.606;
  }
  return c-.5;
}
float kare(float a){return a*a;}
void main(){
  float l=(vUv.y-.06)/.39;
  float s=vUv.x+.632*l+.053*sin(l*4.5+.77);
  vec2 p=vec2(s*14.,l*4.75);
  vec3 a=perde(p,14);
  vec3 b=perde(p*vec2(2.,1.)+a.xy*1.65+vec2(5.72,17.),28);
  vec3 c=perde(vec2((s-.24*l)*38.,l*8.2)+b.xz*.83+a.yz*1.8,38);
  float onde=6.2831853*s+.55*a.x+.25*b.z+.15*c.y;
  float u=cos(2.*onde+.67*sin(onde+1.3)+.3*sin(9.*l));
  float dal=cos(3.*onde-1.72*l+.55+2.*a.y);
  float kol=exp(-3.3*(1.-u))+.33*exp(-5.5*(1.-dal));
  float oyuk=exp(-65.*kare(a.z+.76*b.x+.52*c.y));
  float yarik=exp(-18.*kare(sin(onde+.44+.75*b.z)));
  float ince=exp(-165.*kare(c.z+.3*b.z));
  float golge=clamp(.37*oyuk+.6*yarik+.32*ince,0.,1.);
  float dokuntu=exp(a.y*2.4+b.y*2.05+c.x*1.98);
  float isik=(.025+.965*kol+.165*max(u,0.))*dokuntu*(1.-.71*golge);
  vec2 t=vec2(s*154.,l*99.)+a.xy*4.+b.yz*2.;
  float yumru=smoothstep(.66,.92,duman(t,154).r+.39*c.x)*smoothstep(.3,.72,kol);
  yaz=vec4(sqrt(clamp(.338*isik,0.,1.)),clamp(.5+.44*a.z+.55*b.y+.86*c.x,0.,1.),golge,yumru);
}
`;

export const ortak = /* glsl */`
uniform vec2 uOrt,uDon,uBak;
uniform float uR,uEn,uPx,uT,uYut;
uniform highp sampler2D uPerde;
const float D=48., BC=2.59807621135, TUR=6.28318530718;
const vec3 SUT=vec3(1.,.968,.899), AY=vec3(.907,.985,1.);
const vec3 ALTIN=vec3(1.,.534,.143);
vec2 cevir(vec2 p,vec2 cs){return vec2(dot(p,cs*vec2(1.,-1.)),dot(p,cs.yx));}
float kare(float a){return a*a;}
float kritik(){float b=BC*sqrt(1.-1./D)/D;return b*inversesqrt(1.-b*b);}
float hiz(float l){return 1.12*exp(-1.5*l);}
float yukari(){return smoothstep(.122,1.,uBak.x);}
float sicak(float l){return 1.-smoothstep(.05,.9,l);}
vec2 desen(float l,float a){return vec2((a-uT*.194)/TUR-.02,.06+.39*l);}
float yogunluk(vec4 d,float l){
  float g=smoothstep(.04,.98,l*(.65+.58*yukari())+.23*yukari());
  float doku=.76+d.g*.82-.63*d.b;
  return mix(doku,.038+3.*d.r*d.r,g);
}
float dopler(float r,vec3 h,vec3 f,float b){
  float u=min(1./r,.36),v=sqrt(.5*u/(1.-u));
  float s=min(1.,b*sqrt(1.-u)/r);
  return sqrt(1.-1.5*u)/(1.+v*s*dot(vec3(-h.y,h.x,0.),f));
}
vec3 akkiz(float l,float g){
  vec3 oz=mix(AY,SUT,sicak(l)*.82+.14);
  return oz*mix(vec3(1.07,.988,.874),vec3(.965,.993,1.),smoothstep(.64,1.25,g));
}
`;

export const diskFS=/* glsl */`
in vec2 vUv;
out vec4 yaz;
uniform highp sampler2D uSatir;
uniform vec3 uSon;
${isinGLSL}
${ortak}
// Tebeşir çizikleri kendi yörüngelerine kilitli. Görüntü büyüdüğünde
// pürüzler uzayıp kaybolmasın diye satırlar birbirinden bağımsız döner.
vec4 serit(float s,float dl,float a,float tur){
  float l=(s+.5)*dl, y=s+57.*tur;
  return textureLod(uSatir,vec2((a-hiz(l)*uT)/TUR+fract(y*.61803398),(y+.5)/768.),0.);
}
vec4 cizgi(float l,float a,float dl,float tur){
  float p=l/dl-.5, s=floor(p);
  return mix(serit(s,dl,a,tur),serit(s+1.,dl,a,tur),smoothstep(.08,.92,fract(p)));
}
// Radyal ayak izine göre bir çizik boyu seç, uzaklığı değişirken
// iki komşu boyda kalmış tozu birbirine yedir.
vec3 toz(float l,float a,float ay,float katman){
  float s=clamp(log2(max(ay*365.,.002)),0.,5.5);
  float i=floor(s),dl=.0028*exp2(i);
  vec4 c=mix(cizgi(l,a,dl,katman+i),cizgi(l,a,dl*2.,katman+i+1.),smoothstep(.18,.82,fract(s)));
  vec4 b=cizgi(l,a,.058,katman+25.);
  float v=mix(c.b,c.g,.6);
  float t=.09+.74*v+.17*b.b;
  float d=.5*c.r+.29*c.a+.21*b.g;
  return vec3(t,d,b.b);
}

void main(){
  vec2 q=cevir((vUv-uOrt)*vec2(uEn,1.)/uR,uDon);
  float rho=length(q);
  yaz=vec4(0.,0.,0.,step(1.,rho));
  if(rho>16.||rho<.002) return;
  vec2 n=q/rho;
  vec3 e1=vec3(0.,-uBak.y,uBak.x);
  vec3 e2=vec3(n.x,n.y*uBak.x,n.y*uBak.y);
  float tg=rho*kritik(), ca=inversesqrt(1.+tg*tg),sa=tg*ca;
  float b=D*sa/sqrt(1.-1./D), e=1./b;
  float fc=jFi(atan(tg),sa,ca,e),X=jKolon(e*e),son=jOku(X,0.).y;
  float f0=atan(-e1.z,e2.z)+J_PI;
  float px=1./max(uR*uPx,1.);
  vec3 c=vec3(0.);float tr=1.,onde=0.;
  // İki ayrı ışın yolu, önden görünen yüz ve alt kenara kıvrılan ters görüntü.
  for(int k=0;k<2;k++){
    float df=f0+float(k)*J_PI,fi=fc+df;
    float F=sin(fi)+jOku(X,fi).x;
    float r=b/max(F,1.e-5);
    float l=log(max(r,1.e-4)/3.);
    float ay=max(length(vec2(dFdx(l),dFdy(l))),.00024);
    if(fi>=son||r<2.58||r>27.||tr<.004) continue;
    vec3 h=cos(df)*e1+sin(df)*e2;
    vec3 ft=-sin(df)*e1+cos(df)*e2;
    float F2=sin(fi+.02)+jOku(X,fi+.02).x;
    vec3 y=ft-h*((F2-F)/(.02*F));
    float L=min(9.,length(y)/max(abs(y.z),1.e-6));
    vec2 omuz=y.xy/max(abs(y.z),1.e-6);
    omuz*=min(1.,9./max(length(omuz),.0001));
    float g=dopler(r,h,ft,b), parlak=pow(g,2.55);
    if(k==0)onde=smoothstep(2.805,3.285,r)*(1.-smoothstep(.37,1.43,f0));
    int adet=k==0?3:2;
    for(int i=0;i<3;i++){
      if(i>=adet)break;
      float u=(float(i)+.5)/float(adet)-.5;
      vec2 p=r*(h.xy+omuz*(u*.021));
      float d=length(p),a=atan(p.y,p.x),ll=log(d/3.);
      float kenar=smoothstep(2.835,3.103,d)*(1.-smoothstep(12.,24.,d));
      if(kenar<.001)continue;
      float kat=float(i+5*k);
      float lod=clamp(log2(ay*336.),0.,7.);
      // Kıvrımlı duman kol boyunca tek kütle gibi dönmez. Tozun yüzü
      // arkadaki perdeden hızlı geçer, ince lifler ayrı yörünge izler.
      vec4 ruzgar=textureLod(uPerde,vec2(2.*a/TUR-.081*uT+.33*ll,.21+.51*ll),lod+.7);
      vec2 uv=desen(ll,a)+vec2(.004,.007)*(ruzgar.gb-.45);
      vec4 pano=textureLod(uPerde,uv,lod);
      float ham=yogunluk(pano,ll);
      float ic=sicak(ll);
      vec3 damar=toz(ll,a,ay,kat);
      float kav=ham*(.51+damar.z)*(.36+damar.x*1.31);
      float tut=smoothstep(.14,.78,damar.y+(.55*kav-.34));
      float yog=kenar*kav*(.21+.97*tut);
      float kes=(.56+.52*ic)*pow(L,.275);
      float tuk=1.-exp(-kes*yog*1.15/float(adet));
      float arka=.485+.79*pano.g+.64*pano.a-.36*pano.b+.17*ruzgar.g;
      float sm=.32+.78*smoothstep(-.03,.25,ll);
      float guc=4.47*exp(-1.72*ll)*parlak*sm*(.59+damar.x*.78)*arka;
      float s=exp(-kare((ll-.052)/max(.007,ay*.68)))+.58*exp(-kare((ll-.128)/max(.005,.65*ay)));
      vec3 bez=akkiz(ll,g)+ALTIN*s*(1.15+2.13*uYut);
      c+=tr*tuk*guc*bez*(1.+.28*uYut*ic);
      tr*=(1.-tuk)*exp(-kenar*pano.b*ham*.25*L/float(adet));
    }
  }
  // Daha ileri turların toplamı bir pikselden dar bir foton halkasıdır.
  float w=max(.0031,px*.67);
  float yuz=exp(-kare((rho-1.002)/w))*min(1.,.0055/w);
  float igne=exp(-kare((rho-1.018)/(.85*w)))*min(1.,.0038/w);
  float cevre=exp(-abs(rho-1.003)*63.);
  float degis=.84-.21*n.x*uBak.y+.09*cos(7.*atan(n.y,n.x)-uT*3.38);
  c+=tr*(1.-.997*onde)*degis*((SUT+.73*ALTIN)*yuz*2.6+ALTIN*(1.5*igne+.148*cevre)*(1.+1.6*uYut));
  if(uSon.z>0.){
    float cap=exp(-max(0.,1.-dot(n,uSon.xy))*37.)*uSon.z;
    c+=vec3(1.,.435,.076)*cap*(exp(-abs(rho-1.014)*24.)*.83+cevre*3.);
  }
  tr*=smoothstep(1.-.56*px,1.+.56*px,rho);
  yaz=vec4(min(c,vec3(48.)),tr);
}
`;
