// Uzunluklar mm. (0, 0) oyuncunun bastığı noktadır.
// Silindir ile silginin kendi hacmi ve tahta üzerindeki gölgeleri aynı duruştan hesaplanır.
const ortak = /* glsl */`
uniform highp sampler3D hacim;
uniform vec2 boyut, uc, yon, egim, gun;
uniform vec4 isik1, isik2;
uniform float olcek, kaldir, bas, sabit, gece, uzunluk, donus, aydinlik;
uniform bool silgi;

vec2 yukari(vec2 a) { return vec2(-a.y,a.x); }
vec2 yerel(vec2 q) { return vec2(dot(q,yon),dot(q,yukari(yon))); }
vec2 aci(vec2 q, float a) {
  float c=cos(a), s=sin(a);
  return vec2(c*q.x-s*q.y, s*q.x+c*q.y);
}
`;
export const nesneVS = /* glsl */`
${ortak}
out vec2 yer;
void main(){
  vec2 l, h;
  if(!silgi){
    vec2 a = yon*egim.x*uzunluk;
    vec2 b = gun*kaldir;
    vec2 c = b+a+gun*(egim.y*uzunluk);
    l = min(min(vec2(0.),a),min(b,c))-23.;
    h = max(max(vec2(0.),a),max(b,c))+23.;
  } else {
    vec2 kenar = abs(yon)*76. + abs(yukari(yon))*48.;
    vec2 d = gun*(kaldir+31.);
    l = -kenar+min(vec2(0.),d)-22.;
    h = kenar+max(vec2(0.),d)+22.;
  }
  yer=mix(l,h,position.xy+.5);
  gl_Position=vec4(2.*(uc+yer*olcek)/boyut-1.,0.,1.);
}`;
export const nesneFS = /* glsl */`
${ortak}
in vec2 yer;
out vec4 renk;

const vec3 GUN = vec3(1.,.891,.697);
const vec3 AY  = vec3(.68,.835,1.);
float sa(float x){ return clamp(x,0.,1.); }
float ka(float x){ return x*x; }
float kub(float x){ return x*x*x; }
float smax(float a, float b, float r){
  return max(a,b) + ka(max(r-abs(a-b),0.))*.25/r;
}
vec4 toz(vec3 p){ return textureLod(hacim, p*(1./32.),0.0)-.5; }
float hat(vec2 q, vec2 a, vec2 b, out float aralik){
  vec2 d=b-a;
  aralik=sa(dot(q-a,d)/max(dot(d,d),.0001));
  return length(q-a-aralik*d);
}
float dikdortgen(vec2 q, vec2 b, float r){
  vec2 d=abs(q)-b+r;
  return length(max(d,0.))+min(max(d.x,d.y),0.)-r;
}
vec4 resim(vec3 c,float a,float golge){
  // Yüzey ve gölgeyi tek bir örtüde birleştir.
  float top=a+(1.-a)*golge;
  return vec4((a*c+vec3(.041,.052,.044)*(1.-a)*golge)/max(top,.00001),top*sabit);
}
float aydinlat(vec4 l, float z, out vec3 aciL){
  vec3 d=vec3(l.xy-yer*olcek,.18*l.z-z*olcek*.61);
  float m=dot(d,d)+.0001;
  aciL=d*inversesqrt(m);
  float f=sa(1.-m/(2.05*l.z*l.z));
  return l.w*f*f;
}
float parilti(vec4 l, vec3 n, float z) {
  vec3 aciL;
  float p=aydinlat(l,z,aciL);
  float rim=ka(1.-sa(n.z));
  return p*(.22+.53*sa(dot(n,aciL)+.085)+.32*rim);
}
float tebesirGolgesi(vec2 q){
  vec2 m = yon*egim.x*uzunluk;
  vec2 a = gun*kaldir;
  vec2 b = m + gun*(kaldir+uzunluk*egim.y);
  float f;
  float d=hat(q,a,b,f);
  float yuk = kaldir+f*uzunluk*egim.y;
  float yum=1.0/olcek+.3+.167*yuk;
  float r=mix(3.35,5.3,smoothstep(0.,.16,f))*(1.+.12*abs(dot(gun,yukari(yon))));
  float keskin=1.-smoothstep(-yum,yum,d-r);
  float dif=exp(-ka(d/(r+yum*1.3)))*.061;
  float ilik=((.094+.22*aydinlik)*keskin+dif)*exp(-.022*yuk);

  // Gökten gelen ışığın ucun altında kesilmesi.
  float alt=hat(q,vec2(.0),m,f);
  float h=kaldir+f*uzunluk*egim.y;
  float yumusak=.39*exp(-h*.115)*exp(-ka(alt/(5.7+h*.38)));
  vec3 s;
  float dolgu=max(aydinlat(isik1,0.,s),aydinlat(isik2,0.,s));
  return sa((ilik*(1.-.8*gece)*(1.-.86*dolgu)+yumusak)*(1.-.28*gece));
}

// x ve z kesiti tanımlar. y, ucun tahtayla kesişiminden arka yüze ilerler.
float alci(vec3 p){
  float s=uzunluk-p.y;
  vec3 v=vec3(aci(p.xz, donus),s);
  vec4 kaba=toz(v*.32+vec3(2.,.7,-8.));
  float cap=4.90+.22*smoothstep(7.,70.,p.y)-.86*(1.-smoothstep(.2,6.5,p.y));
  float kenar=length(p.xz)-cap;
  float d=smax(kenar,p.y-uzunluk,.63);

  // İlk kesit tahtaya sıfır, yan yüzlerse daha eski tutuşların bıraktığı pahlar.
  float dip=-dot(p.yz,egim.yx);
  float egik=max(dot(p,vec3(.78,-.52,-.35))-2.15,dot(p,vec3(-.71,-.63,-.305))-2.56);
  d=smax(d,smax(dip,egik,.37),.34);
  if(d>1.6) return d-.17;

  vec4 un=toz(v*1.29+vec3(7.,.0,2.));
  float kirik=.18*kaba.y+.36*un.z;
  float arka=length((v-vec3(-3.85,3.7,.19))*vec3(1.,1.,.7))-2.07;
  float on=length((vec3(v.xy,p.y)-vec3(3.56,2.18,1.75))*vec3(1.,1.,.69))-1.2;
  d=smax(d,-min(arka,on)+kirik,.13);
  float kose=1.-smoothstep(.2,2.6,min(s,-dip));
  d+=.125*kaba.x+.05*un.x+.074*toz(v*2.7).w+kose*kirik*.66;
  d+=.23*smoothstep(.285,.426,un.g+kaba.a*.14);
  return d;
}
vec3 kabuk(vec3 p, float e){
  vec2 q=vec2(e,-e);
  return normalize(q.xyy*alci(p+q.xyy)+q.yyx*alci(p+q.yyx)+
                   q.yxy*alci(p+q.yxy)+q.xxx*alci(p+q.xxx)+1e-6);
}
vec4 tebesir(vec2 q){
  float golge=tebesirGolgesi(yer);
  float px=1./olcek;
  if(abs(q.y)>6.+px || q.x< -7.-px || q.x>egim.x*uzunluk+7.+px)
    return resim(vec3(0.),0.,golge);

  // Kamera tahtaya dik. Önce ışının kesebileceği kısa aralığı bul.
  vec3 yonZ=vec3(0.,egim.y,egim.x);
  vec3 ro=vec3(-q.y,q.x*egim.x,-q.x*egim.y);
  float a=sqrt(max(0.,ka(6.15)-ka(q.y)));
  float z=min((a-ro.z)/egim.x,(uzunluk+1.-ro.y)/egim.y);
  float son=max(-1.,(-a-ro.z)/egim.x);
  float en=100., sec=z, yuz=z;
  bool vardi=false;
  for(int i=0;i<23;i++){
    if(z<son) break;
    float h=alci(ro+yonZ*z);
    if(h<en){ en=h; sec=z; }
    if(!vardi && h<.10*px){ vardi=true; yuz=z+h*-1.; }
    if(h<-.52*px) break;
    z-=max(.76*h,.33*px);
  }
  float kapla=1.-smoothstep(-px*.56,px*.56,en);
  if(kapla<.001) return resim(vec3(0.),0.,golge);
  vec3 p=ro+yonZ*(vardi?yuz:sec);
  vec3 n=kabuk(p,max(.16,px*.67));
  vec3 N=vec3(-n.x*yukari(yon)+(n.y*egim.x-n.z*egim.y)*yon,dot(n.yz,egim.yx));
  vec3 L=normalize(vec3(-1.27,.52,1.));
  float nl=dot(N,L);
  float nv=sa(N.z);
  float pn=sa(.5+.5*N.y);
  float ao=.78+.22*sa(alci(p+n*.74)/.74);
  float alt=.79+.21*sa((dot(p.yz,egim.yx)+kaldir)*.19);
  vec3 v=vec3(aci(p.xz,donus),uzunluk-p.y);
  vec4 dane=toz(v*2.7+2.), un=toz(v*1.22), leke=toz(v*.177+14.);
  float cizik=toz(vec3(v.xy*1.43,v.z*.036)).r;
  float isli=smoothstep(.09,.42,leke.y+.45*un.g);
  float tutuldu=smoothstep(.08,.39,leke.a+.23*un.a)*smoothstep(4.,21.,p.y);
  float l=1.+.105*dane.b+.062*un.r+.064*leke.b-.072*isli
          -.114*smoothstep(.245,.42,cizik+.1*un.a)-.057*tutuldu;
  // Unlu yüzeyle tozdan arınmış bölgenin parlaklığı farklı.
  float s=sa(dot(N,normalize(L+vec3(0.,0.,1.))));
  float parlama=.021*kub(s)+pow(s,18.)*tutuldu*.043;
  vec3 daginik=vec3(.433,.442,.428)+.134*pn+.064*nv;
  vec3 gunes=GUN*(.371*sa(nl+.093)+.032*pn+parlama);
  vec3 sicak=daginik+gunes*(.744+.339*aydinlik);
  vec3 soguk=vec3(.43,.54,.655)*(.66+.38*nv)+AY*(.24*sa(nl)+.23*pn)
             +vec3(.30,.343,.32)*ka(1.-nv);
  vec3 c=mix(sicak,soguk,gece)*l*ao*alt;
  float zIsik=dot(p.yz,egim.yx)+kaldir;
  float vurgu=sa(parilti(isik1,N,zIsik)+parilti(isik2,N,zIsik));
  c+=vurgu*vec3(.57,.318,.054)*(1.-.59*c);
  // Tozun ışığı yalnızca yazan ağızdan gövdeye doğru sızar.
  float parlak=bas*exp(-max(p.y,0.)*.235);
  c+=parlak*mix(vec3(.096,.074,.049),vec3(.28,.34,.38),gece);
  return resim(min(c,vec3(1.)),kapla,golge);
}
float silgiGolgesi(vec2 q){
  float f;
  vec2 c = gun*kaldir;
  vec2 g=q-c;
  vec2 d=yerel(g), l=yerel(gun);
  float r=1000.;
  for(int i=0;i<6;i++){
    float z=float(i)*6.;
    r=min(r,dikdortgen(d-l*z,vec2(75.,28.),3.));
  }
  float kes=1.-smoothstep(-1.,2.7+kaldir*.19,r);
  float ao=dikdortgen(yerel(q),vec2(72.,26.),3.);
  return (.19*kes*(1.-.75*gece)+.35*exp(-max(ao,0.)/5.-kaldir*.12));
}
vec4 tahtaSilgisi(vec2 q){
  float sh=silgiGolgesi(yer);
  float px=1./olcek;
  if(abs(q.x)>81. || abs(q.y)>46.)return resim(vec3(0.),0.,sh);
  // Tutuşta biraz yukarı kalkmış silginin altındaki keçeyi de görürüz.
  float kalk=1.-bas;
  float li=5.+2.*kalk;
  vec4 kume=toz(vec3(q*.31,14.));
  vec4 yay=toz(vec3(q*.054,9.));
  vec4 un=toz(vec3(q*1.26,1.));
  vec2 a=q-vec2(1.,li);
  float yuz=dikdortgen(a,vec2(74.5,26.4),4.);
  float ahsap=dikdortgen(a+vec2(.86,3.4),vec2(74.5,29.8),3.8);
  vec2 e=q+vec2(1.35,li-.77);
  float kece=dikdortgen(e,vec2(73.,26.),2.65)+kume.z*.8+un.g*.9;
  float m=min(ahsap,kece);
  float kapla=1.-smoothstep(-.52*px,.52*px,m);
  if(kapla<.001)return resim(vec3(0.),0.,sh);

  float iplik=smoothstep(.41,.50,abs(fract(e.x*.11+.024*kume.r)-.5));
  float ak=sa(.27+.63*un.g+.36*kume.r+.24*yay.g+.44*smoothstep(-6.,.0,kece));
  vec3 yunix=mix(vec3(.135,.14,.144),vec3(.86,.825,.715),ak);
  yunix*=.54+.32*sa(ahsap*.31)-.17*iplik;

  float t=a.y+yay.g*1.7+sin(a.x*.043)*1.9;
  float dal=.35*toz(vec3(a.x*.036,t*.33,2.)).g+.21*toz(vec3(a.x*.084,t*1.3,4.)).r;
  float damar=sin(2.*t+.42*sin(a.x*.084)+dal*6.);
  float pus=sa(.19+.68*yay.z+.49*un.z+.33*kume.r+.34*smoothstep(-4.,-.5,yuz));
  vec3 bal=mix(vec3(.524,.275,.121),vec3(.855,.62,.354),sa(.51+1.49*dal+.12*damar+un.r*.24));
  vec3 tahta=mix(bal,vec3(.88,.85,.72),pus*.66);
  float kivrim=smoothstep(-3.5,-.4,yuz);
  vec2 norm=normalize(sign(a)*max(abs(a)-vec2(70.5,22.4),vec2(.0001)));
  float kenar=dot(norm,normalize(yerel(-gun)));
  tahta*=1.+.62*kenar*kivrim-.15*kivrim+.08*un.x;
  float omurga=.37+.19*sa((yuz-3.)*.8)+.15*sin(yuz*1.5);
  tahta*=mix(1.,omurga,smoothstep(-.43*px,.43*px,yuz));
  vec3 c=mix(tahta,yunix,smoothstep(-.53*px,.53*px,ahsap));
  c*=mix(vec3(.88+.20*aydinlik),vec3(.76,.86,1.07),gece);
  return resim(c,kapla,sh);
}
void main(){
  vec2 q=yerel(yer);
  if(silgi) renk=tahtaSilgisi(q);
  else renk=tebesir(q);
  if(renk.a<.001) discard;
}`;
