// Tüm katmanlar aynı kemikleri izler. Çizgi ve tozla yüzey arasına
// farklı hızda bir animasyon girmemesi için duruşu tek yerde hesapla.
export const ortak = /* glsl */`
uniform float saat, boy, yon, alfa, dagil, dolu, yolVar;
uniform vec2 merkez, ekran, bakis;
uniform highp sampler2D yol;
uniform highp sampler2D un;
float sat(float a){return clamp(a,0.,1.);}
float kare(float a){return a*a;}
float belli(float a,float b,float x){return 1.-smoothstep(a,b,x);}
vec2 rot(vec2 a,float r){
  float s=sin(r),c=cos(r);
  return vec2(c*a.x-s*a.y,s*a.x+c*a.y);
}
vec2 donus(vec2 a){
  return vec2(yon*dot(a,bakis),a.y*bakis.x-a.x*bakis.y);
}
float tus(vec3 x){
  vec3 p=fract(x*vec3(.1041,.0892,.0973));
  p+=dot(p,p.yzx+31.711);
  return fract((p.x+p.y)*p.z);
}
// Yutulan ışık, sırttan kuyruğa uzanan bir dalga bırakır.
vec2 dalga(vec3 p){
  float y=.009+.021*cos(9.94*p.x+.71)+.009*cos(23.*p.x-.45);
  float s=sat(.61-p.x*.95);
  float ac=exp(-kare((p.y-y)/.047))*exp(-kare((p.x-.023)/.382));
  float merkez=mix(.44,-.501,dolu);
  float a=exp(-kare((p.x-merkez)/.093));
  float dol=smoothstep(.008,.25,dolu)*(.44+.56*sin(3.14159*dolu));
  return vec2(ac*(.36+.68*a)*dol,a*dol);
}
float ayrilma(vec3 p){
  // En son kuyruk kopar, en önce kuyruğun taneleri toplanır.
  float k=.52+p.x;
  float n=textureLod(un,p.xy*vec2(.153,.229)+p.zz*.101,0.).g;
  return smoothstep(.021+.18*(1.-k)+.047*n,.39+.126*(1.-k)+.043*n,dagil);
}`;

export const hareket = /* glsl */`
in vec2 eklem;
const float MERCEK=2.37;
vec3 yuz(vec3 p,vec2 kol,float t){
  float id=abs(kol.x), j=sign(kol.x), ac=kol.y;
  float u=1.66*t+.36*sin(.55*t)+.17*dolu;
  float v=u+.138*sin(t*.39);
  float can=1.+.166*dolu;
  // Göğüs yüzgeci omuzdan açılır. Parmak uçları suya direnerek takip eder.
  if(id>.5 && id<1.5){
    float h=-p.y-.022,d=j*p.z-.078;
    float a=j>0. ? .474+.267*sin(v+.91-.69*ac)
                  : 1.013+.283*sin(v+1.6-.83*ac);
    a+=.071*sin(.47*t+.41)*j+.04*dolu;
    float s=sin(a),c=cos(a);
    p.y=-.022-c*h+s*d+.031*ac*ac*sin(v+2.71)+.013*ac;
    p.z=j*(.078+s*h+c*d+.008*sin(4.*ac));
    p.x+=.019*ac*ac*cos(v-.27)+.008*ac*j;
  }
  bool bicak=id>1.5&&id<2.5;
  // Dikey vuruşun genliği başta sıfıra yakındır.
  // Pedinkülün sonuna doğru büyür, yatay kuyrukta açıya dönüşür.
  float x=bicak?-.407:max(-.43,p.x);
  float d=max(0.,.032-x);
  float faz=u-4.21*d-.36;
  float kuvvet=.478*can;
  float y=kuvvet*d*d*sin(faz);
  float egim=atan(kuvvet*d*(4.21*d*cos(faz)-2.*sin(faz)));
  float donma=(.068+.031*dolu)*sin(.64*t)+.071*cos(u-.73);
  float bel=.064*sin(.74*t+1.41)+.093*sin(v-2.88*d);
  if(bicak){
    egim=.83*egim+.208*cos(faz-.21)-.079*ac;
    // Yükselişte iki palayı, eklemden gelen burulmayla hafifçe yatır.
    p.yz=rot(p.yz,-.498-.074*sin(v-1.18)+.38*egim);
  }
  vec2 q=rot(vec2(p.x-x,p.y),egim);
  p.xy=q+vec2(x+.34*kuvvet*kuvvet*d*d*d*(.64+.63*kare(sin(faz))),y);
  p.z+=bel*d*d;
  p.xy=rot(p.xy,donma*.69);
  // Kamera hafif karın tarafında. Dönüşte omuz ve yanak öne gelir.
  float yatis=.162+.100*sin(.536*t+.53)+.052*dolu+.052*sin(v-2.3*d);
  p.yz=rot(p.yz,-yatis);
  p.xz=rot(p.xz,.352+.138*sin(.478*t+1.35)+.037*dolu);
  p.y+=.009+.008*sin(v+.19);
  return p;
}
vec3 izdusen(vec3 p){
  return vec3(merkez+donus(p.xy)*(boy*MERCEK/(MERCEK-p.z)),p.z);
}
vec4 perde(vec3 p){return vec4(p.xy*2./ekran-1.,-p.z*1.3,1.);}
`;

export const tenVS=ortak+hareket+/* glsl */`
out vec3 konum, normal1, nerede;
out vec2 ek, tuv;
out float kop;
void main(){
  vec3 p=yuz(position,eklem,saat);
  nerede=position;
  konum=p;
  normal1=normalize(yuz(position+normal*.001,eklem,saat)-p+1e-8);
  ek=eklem;tuv=uv;
  kop=ayrilma(position);
  gl_Position=perde(izdusen(p));
}`;
export const derinFS=/* glsl */`
out vec4 renk;
void main(){renk=vec4(0.);}`;
export const tenFS=ortak+/* glsl */`
uniform sampler2D benek;
uniform float isaret;
in vec3 konum,normal1,nerede;
in vec2 ek,tuv;
in float kop;
out vec4 renk;
void main(){
  vec3 yonum=normalize(vec3(-konum.xy,2.37-konum.z));
  vec3 n=normalize(normal1);
  if(dot(n,yonum)<0.) n=-n;
  vec3 gun=normalize(vec3(-.46,.73,.53));
  float giris=dot(n,gun);
  float govde=belli(.38,.63,abs(ek.x));
  float NV=sat(dot(n,yonum));
  // Ekranda görünen dış hat. Kabarık yüzeyler kendi kıvrımını çiziyor.
  float r=NV*NV/max(.00001,fwidth(NV*NV));
  float bag=sqrt(sat(boy/1100.));
  float cizgi=(1.-smoothstep(.24,1.2+bag*.84,r))*belli(.32,.84,NV);
  vec2 p=nerede.xy+nerede.zz*vec2(.35,.59);
  vec4 n0=texture(un,p*vec2(.111,.228)+vec2(.26,.39));
  vec4 n1=texture(un,p*vec2(.22,.61)+.083*n0.rg);
  vec4 n2=texture(un,p*vec2(.72,1.63)+.027*n1.ba);
  vec4 n3=texture(un,p*vec2(2.98,4.61));
  float unlu=.48*n0.x+.35*n1.a+.17*n2.g;
  float damla=tus(vec3(floor(gl_FragCoord.xy),3.));
  float tane=n3.y*.35+damla*.65;
  float yarim=smoothstep(-.38,.93,giris);
  float tepe=.19+.81*yarim;
  // Yüzgecin uçları açık renk, sırtında seyrek pütür, göbeğinde tutam tutam un.
  float beyaz=sat((1.-govde)*smoothstep(.19,.79,ek.y+.56*(unlu-.5))+
                  govde*belli(-.73,-.25,n.y)*(.69+.31*belli(.05,.36,nerede.x)));
  float kas=pow(sat(1.-NV),2.1);
  float kabuk=(.31+.66*tepe)*(.31+.56*kas+.46*beyaz);
  float leke=smoothstep(.47,.83,unlu+.24*n2.r-.11)*(.55+.45*tane);
  float a=sat(.246+(.158+.39*leke)*kabuk+.43*kas+.039*n3.r+.10*beyaz);
  float toz=pow(tane,2.85);
  float isi=sat(.084+.58*kas+.21*tepe+.4*beyaz+.28*leke);
  vec3 koyu=mix(vec3(.011,.047,.082),vec3(.104,.296,.343),tepe);
  vec3 beyazlik=mix(vec3(.55,.795,.83),vec3(1.,.971,.874),sat(tepe+.29*beyaz));
  vec3 c=mix(koyu,beyazlik,isi*(.34+.82*toz+.29*beyaz));
  a*=.74+.59*tane;
  // Kısa, canlı ve yer yer kesilen beyaz kontur.
  float ken=cizgi*(.76+.36*tepe)*(.625+.39*n2.r+.26*damla);
  a=mix(a,1.,sat(ken));
  c=mix(c,vec3(.94,.979,.937),sat(ken*1.49));
  c+=vec3(.164,.091,.016)*dolu*kas;
  vec2 isik=dalga(nerede);
  c+=vec3(.87,.47,.054)*isik.x*(.77+leke*.68);
  c+=vec3(.315,.164,.046)*isik.y*kas;
  if(isaret>.5){
    vec2 uv=(nerede.xy-vec2(.023,.025))/vec2(.234,.09945)+.5;
    float disi=step(0.,nerede.z)*govde;
    float nokta=texture(benek,uv,-.63).r*disi;
    float pus=texture(benek,uv,1.68).r*disi;
    float nabiz=.81+.19*cos(.5+3.43*saat-4.86*uv.x);
    float f=sat((nokta*1.64+.28*pus)*nabiz);
    c=mix(c,vec3(1.,.945,.748),f);
    c+=vec3(.85,.45,.093)*pus*nabiz;
    a=mix(a,1.,sat(f+pus*.69));
  }
  a*=alfa*(1.-kop);
  renk=vec4(c,sat(a));
}`;

export const hatVS=ortak+hareket+/* glsl */`
in vec4 ileri,basinc;
out vec4 v;
out float guc;
void main(){
  vec3 s=yuz(position,eklem,saat);
  vec3 p=izdusen(s);
  vec2 ileri2=izdusen(yuz(position+ileri.xyz,eklem+vec2(0.,ileri.w),saat)).xy-p.xy;
  vec2 kenar=normalize(vec2(-ileri2.y,ileri2.x)+.000001);
  float katsayi=sqrt(max(.04,boy/1190.));
  float yaricap=.5*abs(basinc.x)*katsayi+.32;
  float t=basinc.y;
  float kay=(.166*sin(.17*t)+.123*cos(.79*t)+.102*sin(2.98*t))*katsayi;
  p.xy+=kenar*(sign(basinc.x)*(yaricap+.43)+kay);
  // Vuruşları yüzeyin bir kıl üstünde taşı.
  p.z+=.0018+.18/max(120.,boy);
  gl_Position=perde(p);
  v=vec4(sign(basinc.x),basinc.y,basinc.z,yaricap);
  guc=basinc.w*alfa*(1.-ayrilma(position));
}`;
export const hatFS=ortak+/* glsl */`
in vec4 v;
in float guc;
out vec4 renk;
void main(){
  float d=abs(v.x);
  float n=tus(vec3(floor(gl_FragCoord.xy),17.));
  float n1=tus(vec3(floor(v.y*1.4),floor(v.x*3.),4.));
  float k=tus(vec3(floor(v.y*.23),41.,.25));
  float ken=(1.-d)*(v.w+.43)-.38+.29*(n-.5)+.19*(n1-.5);
  float op=smoothstep(-.57,.58,ken);
  float parca=1.-.67*belli(.09,.29,n1+.07*k);
  op*=guc*(.73+.38*n+.21*k)*parca;
  vec3 c=vec3(.864,.962,.927);
  if(v.z>.5 && v.z<1.5){ c=vec3(.013,.061,.088);op=guc*smoothstep(-.58,.73,ken); }
  if(v.z>1.5&&v.z<2.5)c=vec3(1.,.795,.41);
  if(v.z>2.5&&v.z<3.5)c=vec3(.834,.911,.859);
  if(v.z>3.5)c=vec3(1.,.993,.902);
  renk=vec4(c,min(1.,op));
}`;
