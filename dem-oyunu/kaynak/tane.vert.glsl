uniform mat4 vp;
uniform vec3 kamera;
uniform vec4 anaDelik,diger;
vec4 delik;
uniform float zaman;
uniform vec2 ekran;
uniform float atim;
layout(location=0) in vec4 odak;
layout(location=1) in vec4 kuvvet;
layout(location=2) in vec4 ton;
out vec2 uv;
out vec4 renk;
flat out int mal;
out float tohum;
const float TAU=6.2831853;
vec3 hash(vec3 p){
  p=fract(p*vec3(.1031,.103,.0973));
  p+=dot(p,p.yxz+33.33);
  return fract((p.xxy+p.yxx)*p.zyx);
}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec3 iz(vec3 p,float k,float h,float d,float t,float y,float boy){
  float u=t*t*(3.-2.*t);
  float fis=sin(3.14159*u);
  float r=min(boy,d);
  vec3 of=p-delik.xyz;
  float aci=(1.75+3.7*h)*u*(.4+.6*u);
  of.xz=rot(aci)*of.xz;
  of.y+=r*(.89+y*.8)*fis;
  of.xz+=r*(vec2(cos(k*TAU+aci),sin(k*TAU+aci)))*(.48+h*.24)*fis;
  return delik.xyz+(1.-u)*of;
}
// Fren talaşı rayın üstüne düştüğünde düşey hızının bir kısmını
// geri kazanır. Temas anını çözünce geri sararken de aynı noktaya değer.
void talas(inout vec3 p,inout vec3 v,float dt,float sek){
  float darbe=sqrt(max(.0,v.y*v.y+19.62*(p.y-.026)));
  float gec=dt-(v.y+darbe)/9.81;
  p+=v*dt;
  p.y-=4.905*dt*dt;
  v.y-=9.81*dt;
  if(gec>0.){
    p.y=.026+max(.0,gec*(sek*darbe-4.905*gec));
    v.y=p.y>.026?sek*darbe-9.81*gec:.0;
  }
}
// Demirin koptuğu yer ve ayrılma süresi, aynı caddedeki donatıya bağlı.
// Başlangıçta düz uçuş. Sonra alanın teğet hızı ağırlık kazanır.
void sacKoru(vec3 w,vec3 v,inout vec3 pos,inout vec3 c,inout float alfa,
             out float size,out vec3 hiz,out float poz){
  float boy=odak.w;
  float yan=w.y<.5?-1.:1.;
  float iki=v.x<.5?-1.:1.;
  float sure=.9563;
  bool ray=boy==3.75;
  bool direk=abs(boy-4.8)<.01;
  bool tram=abs(boy-6.7)<.01;
  bool hat=boy>9.;
  bool tel=boy>8.&&!hat;
  bool elektrik=false;
  if(ray){
    pos+=vec3(.55*yan,.037,.5*floor(8.*v.y)-1.82);
  }else if(tram){
    // Dingilin üstündeki braketler ve kaporta perçinleri.
    bool sac=w.x>.62;
    pos+=vec3(yan*(sac?1.084:.563),sac?1.68:.375,
              .273+(sac?6.89*(v.y-.5):1.593*iki));
    sure=1.5857;
  }else if(direk){
    elektrik=v.y>.67;
    pos+=elektrik?vec3(-3.84,4.86,0.):vec3(.077*yan,.488,.054*iki);
    sure=.6225;
  }else if(tel){
    pos.z+=10.8*(v.y-.5);
    elektrik=w.y>.563;
    sure=.75;
  }else if(hat){
    float i=floor(18.*v.y);
    pos+=vec3((i-9.)*.72,6.2-1.16*sin(i*.174533),0.);
    sure=.9009;
  }else if(boy>2.5){
    pos+=vec3(.093*yan,v.y>.48?2.62:.53,.08*iki);
    sure=.6525;
  }else{
    pos+=vec3(.414*iki,.302,.298*yan);
    sure=pos.z< -15. ? .9638 : .9758;
  }
  bool sek=ray&&w.x<.303;
  float bas=.012+(ray?.158:.251)*v.z;
  float omur=(1.-bas)*(.563+.411*w.x);
  float yas=clamp((kuvvet.z-bas)/omur,.0,1.);
  float dt=yas*omur*sure;
  vec3 vel=vec3(yan*(.88+3.89*w.z),.72+3.11*w.x,5.48*(w.y-.5));
  if(sek){
    // Deliğe kalkmayan ince taneler önce raya çarpıp yerde söner.
    vel.y=.554+1.37*v.x;
    talas(pos,vel,dt,.386);
    hiz=vel;
  }else{
    pos+=vel*dt;
    pos.y-=4.905*dt*dt;
    vel.y-=9.81*dt;
    float u=yas*yas*(3.-2.*yas);
    float du=6.*yas*(1.-yas)/(omur*sure);
    float tur=1.76+2.61*w.z;
    float a=tur*u*(.382+.618*u);
    float da=tur*du*(.382+1.236*u);
    vec3 kol=pos-delik.xyz;
    mat2 don=rot(a);
    kol.xz=don*kol.xz;
    float yay=min(boy,delik.w)*(.68+.99*v.y);
    kol.y+=4.*yay*u*(1.-u);
    vel.xz=don*vel.xz+da*vec2(-kol.z,kol.x);
    vel.y+=4.*yay*du*(1.-2.*u);
    pos=delik.xyz+kol*(1.-u);
    hiz=vel*(1.-u)-kol*du;
  }
  float isi=1.-smoothstep(.029,.911+.083*v.x,yas);
  float kor=isi*isi;
  c=mix(vec3(3.26,.236,.025),vec3(11.51,4.52,1.04),isi);
  c+=vec3(1.44,2.42,2.64)*kor*kor;
  if(elektrik)c=mix(c,vec3(5.19,8.53,15.1),kor);
  c*=(.55+.74*v.x)*(ray?1.19:tram?1.74:1.48);
  size=(.0079+.0128*v.x*v.x)*(.81+.19*isi);
  poz=(.015+.027*w.y*w.y)*(sek?.75:.82+.57*yas);
  alfa*=smoothstep(.0,.146,yas)*(1.-smoothstep(.354+.276*w.z,.981,yas));
}
/*DAMLA*/
void main(){
  delik=kuvvet.y<0.&&diger.w>0.?diger:anaDelik;
  float k=float(gl_VertexID/6)+kuvvet.y*323.52;
  vec3 w=hash(vec3(k,k+.57,k+1.7));
  vec3 v=hash(w.zxy*119.21);
  int i=gl_VertexID%6;
  uv=vec2(i==0||i==3||i==5?-1.:1.,i==0||i==1||i==3?-1.:1.);
  mal=int(kuvvet.x+.5);
  tohum=w.x;
  float t=kuvvet.z;
  float d=delik.w;
  float boy=odak.w;
  vec3 pos=odak.xyz;
  vec3 c=ton.rgb;
  float alfa=ton.a;
  float size=0.;
  float aci=w.z*TAU;
  float en=1.;
  float uz=1.;
  vec3 izHizi=vec3(.0);
  float poz=.0;
  vec2 ileri=vec2(cos(aci),sin(aci));
  if(mal==26){
    // Her kanadın gövdeye bakan mafsalında bir elektrik atlaması.
    // Konum ve dönüş, gunesKanadi ile aynı anda ölçülür.
    float sag=step(.5,w.x);
    float an=.191+.069*sag+.094*w.y;
    float u=clamp((t-an)/(.141+.274*v.z),0.,1.);
    float yan=sag*2.-1.;
    vec3 k=vec3(2.273*yan,-.093,-.271);
    k.yz=rot(ton.r)*k.yz;
    k.xy=rot(ton.g)*k.xy;
    k.xz=rot(-ton.b)*k.xz;
    float f=smoothstep(.18,.868,t);
    vec3 eks=normalize(vec3(.116,.894,.712));
    float a=3.82*pow(f,1.41);
    vec3 b=pos-delik.xyz+k*boy;
    vec3 s=b*cos(a)+sin(a)*cross(eks,b)+(1.-cos(a))*dot(eks,b)*eks;
    s.y+=sin(3.14159*f)*.256*min(d,20.*boy);
    vec3 mil=normalize(vec3(v.x-.5,w.z-.443,v.y-.5)+vec3(.0001));
    vec3 yon=mil*boy*(1.23+4.13*v.y);
    vec3 dir=yon-2.6*u*s;
    pos=delik.xyz+(s+1.24*u*yon)*(1.-f)*(1.-u*u*.44);
    vec4 e=vp*vec4(pos,1.),j=vp*vec4(dir,0.);
    vec2 hiz=(j.xy-e.xy*j.w/e.w)*ekran;
    aci=atan(hiz.y+.00001,hiz.x);
    size=boy*(.023+.075*pow(v.z,2.));
    en=2.11+9.*w.z;
    c=mix(vec3(1.02,5.62,11.4),vec3(7.34,2.47,.48),smoothstep(.65,.74,v.y));
    alfa=sin(3.14159*pow(u,.59))*(1.-smoothstep(.12,.54,u));
    if(w.y<.041){
      size=boy*(.13+.66*exp(-146.*u*u));
      en=1.;
      c=vec3(.86,3.87,11.64);
      alfa=sin(3.14159*sqrt(u))*(1.-smoothstep(.034,.515,u));
    }
    mal=4;
  }else if(mal==25){
    // Damlalar teknenin geride bıraktığı yaydan çıkar.
    // Kıç izinin dışı dönüşte açılır.
    float an=fract(v.x+t*(.376+.046*w.z));
    float zamanOnce=an*2.37;
    float sur=ton.r;
    float mes=sur*zamanOnce;
    float egri=ton.g*mes;
    float yan=w.x>.5?1.:-1.;
    bool bas=v.y<.29;
    bool duz=v.y>.83;
    if(bas){
      an=fract(v.x+t*1.46);
      zamanOnce=an*.51;
      mes=sur*zamanOnce;
      egri=ton.g*mes;
    }
    float ser=duz?0.:yan*(bas?1.28+.115*mes:2.12+.281*mes);
    float x=ser*boy+(w.z-.5)*(bas?1.21:1.49+an*4.43);
    float z=boy*(bas?4.33-1.63*w.y:-4.16)-mes;
    vec2 u=rot(-kuvvet.w+.5*egri)*vec2(x,z);
    float h=bas?ton.b+an*(1.-an)*(1.25+4.75*w.z):.257+.273*v.z;
    pos+=vec3(u.x,h,u.y);
    vec4 vel=vp*vec4(sin(kuvvet.w-egri),.04,cos(kuvvet.w-egri),0.);
    vec4 e=vp*vec4(pos,1.);
    vec2 hv=(vel.xy-e.xy*vel.w/e.w)*ekran;
    aci=atan(hv.y+.0001,hv.x)+.26*yan;
    alfa*=smoothstep(0.,.25,t-zamanOnce)*(1.-smoothstep(.39,1.,an));
    size=(bas?.089+.171*w.x:.344+.657*w.y*an+.35*v.z)*boy;
    c=vec3(.71,1.21,1.38)*(.53+.67*v.z+.47*an);
    en=bas?1.38:1.95;
    alfa*=bas?.96:.42;
    mal=14;
  }else if(mal==24){
    // Far ve motrisin zemine yakın ışığı. Makas gerilirken kopan
    // küçük arkla tekerlerin fren talaşı farklı yerlerden sıçrar.
    int sira=gl_VertexID/6;
    if(sira>=32&&t<.015){
      gl_Position=vec4(2.,2.,0.,1.);
      renk=vec4(0.);
      return;
    }
    float fren=clamp(t/.4343,0.,1.);
    float pay=1.-fren;
    float kay=.273*(1.-pay*pay*pay*pay);
    pos.z+=kay;
    if(sira<32){
      float q=1.-smoothstep(.414,.578,t);
      pos+=vec3(0.,1.225,4.268);
      size=.565;en=1.;aci=0.;
      c=vec3(1.31,.674,.182);
      if(sira==0)alfa*=.466*q;
      else if(sira==1){
        size=.021;en=44.;aci=.027;
        alfa*=.456*q;
      }else{
        float r=.21+3.6*w.y;
        pos+=vec3((v.x-.5)*r*.41,-.39*r+w.x*.44,r);
        size=.004+.007*w.x;
        alfa*=.51*q*abs(sin(4.7*zaman+w.z*21.));
        c*=2.;
      }
    }else{
      bool tel=sira>=274;
      bool sag=sira%2==0;
      float yon=sag?1.:-1.;
      float an=tel?.336+.154*v.y:.015+.572*w.z;
      float yas=t-an;
      float sure=tel?.137+.269*v.x:.22+.384*w.y;
      float g=clamp(yas/sure,0.,1.);
      float dt=sure*g;
      // Araç ilerlese de parçacığın doğum yeri frenin o anındaki yeridir.
      float kal=1.-clamp(an/.4343,0.,1.);
      pos.z+=.273*(1.-kal*kal*kal*kal)-kay;
      vec3 vel;
      if(tel){
        pos+=vec3(.04,4.879,.218);
        vel=vec3(yon*(.776+2.76*w.y),-.27-1.97*w.x,4.88*(v.z-.5));
        pos+=dt*vel;
        pos.y-=4.905*dt*dt;
        vel.y-=9.81*dt;
        c=mix(vec3(3.73,6.4,13.4),vec3(.161,1.31,7.2),g);
      }else{
        pos+=vec3(.551*yon,.033,sira%4>1?1.593:-1.593);
        vel=vec3(yon*(.33+1.47*v.y),.69+2.53*w.x,-.72-3.41*w.y);
        talas(pos,vel,dt,.29+.197*v.z);
        c=mix(vec3(13.2,6.45,1.31),vec3(6.33,.532,.016),g);
      }
      vec3 cek=delik.xyz-pos;
      float cekim=tel?.083:.046*v.y;
      pos+=cekim*g*g*cek;
      izHizi=vel*(1.-cekim*g*g)+2.*cekim*g*cek/sure;
      poz=.019+.018*v.z;
      size=.0063+.0089*w.z;
      alfa*=smoothstep(.0,.133,g)*(1.-smoothstep(.327,.947,g))*(.51+.74*v.x);
      mal=27;
      if(sira==274||sira==275){
        mal=24;
        pos=odak.xyz+vec3(.04,4.897,kay+.218);
        alfa=ton.a*(1.-smoothstep(.012,.123,abs(t-.431)));
        size=sira==274?.62:.078;
        aci=.04;en=sira==274?1.:13.;
        c=vec3(1.97,4.76,9.51);
      }
    }
  }else if(mal==23){
    atki(w,v,pos,c,alfa,size,aci,en);
  }else if(mal==21||mal==22){
    bool toz=mal==22;
    float q=2.*v.y-1.;
    float phi=TAU*w.x;
    vec3 a=vec3(sqrt(max(0.,1.-q*q))*vec2(sin(phi),cos(phi)),q).xzy;
    a.xz=rot(-kuvvet.w)*a.xz;
    vec3 ger=normalize(vec3(delik.x-odak.x,-438000.,delik.z-odak.z));
    float u,yas;
    vec3 ras=vec3(v.z,v.x,w.y);
    pos=savrul(a,odak.xyz,boy,ger,w.z,w.y,ras,t,u,yas);
    float par=smoothstep(.0,.137,yas)*(1.-smoothstep(.58,1.,yas));
    float gun=max(.0,dot(a,normalize(vec3(-.88,.672,-.334))));
    float sic=max(.0,1.-length(pos-delik.xyz)/(d*1.66));
    vec3 renk=mix(vec3(.19,.29,.52),vec3(1.32,1.15,.98),.19+.81*gun);
    if(toz){
      // İnce toz, gölgedeki taşın ardından soğuk bir perde gibi açılır.
      size=boy*(.047+.18*v.x)*par*(.64+yas);
      en=1.14+1.37*w.x;
      alfa*=par*(.11+.22*v.z);
      c*=renk+vec3(1.77,.54,.13)*(.13+.83*sic);
      c+=vec3(.039,.073,.163)*par;
      aci+=yas*1.84;
      mal=18;
    }else{
      size=boy*(.0016+.0089*v.x*v.x*v.x)*par;
      en=1.+1.19*v.z;
      aci+=yas*(w.z-.5)*12.;
      alfa*=par*(.49+.48*w.x);
      c*=renk*(.59+.95*w.z);
      c+=vec3(4.37,1.15,.12)*(.22+sic*.78)*smoothstep(.63,.96,v.z);
      mal=w.y>.8?15:3;
    }
  }else if(mal==20){
    // Askılarla aynı aralıkta eşit sayıda kıvılcım öbeği. Her biri
    // serbest kalan alt mafsaldan, o andaki tabliye eğimiyle çıkar.
    int sira=(gl_VertexID/6)%120;
    float x=(float(sira%60)-29.5)*17.9;
    float z=sira>=60?14.:-14.;
    float ayir=askiAni(x,z);
    float yas=clamp((t-ayir-.013*w.z)/(.08+.169*v.z),0.,1.);
    float yuk=askiYolu(x);
    vec4 an=asmaYuku(x,yuk,ayir,1.);
    float b=min(d,416.);
    vec3 eks=normalize(donmeEksen);
    vec3 p=vec3(x,yuk+b*an.x,z-b*an.y);
    p.xz=rot(.45)*p.xz;
    vec3 q=savur(pos+p-delik.xyz,eks,an.z)*(1.-an.w);
    float g=.38+.62*v.x;
    vec3 hiz=vec3(91.*(w.x-.49),67.*v.y-15.,123.*(w.y-.5))*g;
    float cek=pow(yas,2.)*(.04+.08*v.z);
    pos=delik.xyz+q*(1.-cek)+hiz*yas;
    pos.y-=yas*yas*52.;
    hiz-=2.*cek*q;
    hiz.y-=104.*yas;
    vec4 a=vp*vec4(pos,1.),e=vp*vec4(hiz,0.);
    vec2 dv=(e.xy-a.xy*e.w/a.w)*ekran;
    aci=atan(dv.y+.0001,dv.x);
    en=1.37+min(5.38,length(dv)*.000086);
    size=(.41+.97*w.z)*(1.-.58*yas);
    c=mix(vec3(7.9,2.54,.38),vec3(16.2,9.7,3.8),1.-smoothstep(.0,.28,yas));
    alfa=(.36+.64*v.z)*smoothstep(.0,.021,yas)*(1.-smoothstep(.08,.98,yas));
    mal=4;
  }else if(mal==19){
    // Gövdenin iki tarafından ayrılan su önce havalanıyor, sonra
    // kesik ipler halinde geri dökülüyor. Alçak katmanda kırılan köpük.
    float yan=v.x>.5?-1.:1.;
    bool damla=w.y>.39;
    float l=(v.y-.5)*59.;
    float ayir=damla?.227+.241*v.z: .033+.36*v.z;
    float yas=clamp((t-ayir)/(damla?.213+.266*w.z:.18+.216*w.z),.0,1.);
    float faz=sin(yas*3.14159);
    float an=clamp((ayir-.22)/.78,0.,1.);
    float enine=yan*(4.63+1.49*w.x)*(1.-.86*pow(abs(l/31.),3.));
    vec3 q=vec3(enine,damla?-.72-w.y:.0,l);
    vec4 dip=omurga(an,min(ayir/.22,1.),l/32.5);
    if(damla){
      q.xy=rot(dip.x)*q.xy;
      q.yz=rot(dip.y)*q.yz;
      q.y+=dip.w;
      q.y=max(.0,q.y);
    }
    vec3 vel=vec3(yan*(1.33+4.69*w.x),0.,.96*(w.z-.55));
    float hizi=damla?1.44:3.9+7.13*w.y;
    float ivme=damla?10.41+11.14*w.z:hizi;
    q+=vel*yas;
    q.y+=yas*(hizi-yas*ivme);
    vel.y=hizi-2.*yas*ivme;
    mat2 cev=rot(-kuvvet.w-dip.z);
    q.xz=cev*q.xz;
    vel.xz=cev*vel.xz;
    vec3 cek=delik.xyz-pos;
    q.xz+=.13*cek.xz*yas*yas;
    vel.xz+=.26*cek.xz*yas;
    pos+=q;
    vec4 e=vp*vec4(pos,1.),f=vp*vec4(vel,0.);
    vec2 hz=(f.xy-e.xy*f.w/e.w)*ekran;
    aci=atan(hz.y+.00001,hz.x);
    bool sis=w.x<.195;
    size=sis?.442+1.34*yas:.043+.111*w.x*w.x;
    en=sis?1.23:1.26+min(5.6,length(hz)*.00072);
    c*=.69+2.04*w.z*w.z;
    alfa*=smoothstep(-.1,.24,q.y)*faz;
    if(sis){
      mal=18;
      alfa*=.49;
    }else mal=14;
  }else if(mal==17){
    float bas=.012+.38*(1.-v.y)+.087*w.x;
    float u=smoothstep(bas,.654+.22*w.y,t);
    vec3 ilk=pos;
    pos=damla(ilk,v,w,d,boy,u);
    vec3 sonra=damla(ilk,v,w,d,boy,min(1.,u+.021));
    vec4 bir=vp*vec4(pos,1.),iki=vp*vec4(sonra,1.);
    vec2 vel=(iki.xy/iki.w-bir.xy/bir.w)*ekran;
    aci=atan(vel.y+.00001,vel.x);
    float gor=sin(u*3.1415);
    size=min(d,boy)*(.0087+.0376*v.z*v.z*v.z)*(.636+.364*gor);
    en=1.+min(1.63,length(vel)*.067)*(.07+v.x*.89);
    alfa*=smoothstep(.03,.28,gor);
    c*=.38+.84*w.y;
  }else if(mal==15){
    float s=smoothstep(.033+v.y*.227,.643+w.y*.35,t);
    float egri=sin(3.14159*s);
    float l=boy*(.03+sqrt(w.x)*.961);
    vec3 yer=pos+vec3(ileri.x*l,kuvvet.w*(v.y-.5)*l*.34,ileri.y*l);
    vec3 ar=yer-delik.xyz;
    float tur=s*(.34+.66*s)*(3.34+2.12*v.x);
    ar.xz=rot(tur)*ar.xz;
    ar.y+=egri*d*(.71+1.32*w.y);
    ar.xz+=egri*d*.39*vec2(w.y-.5,v.z-.5);
    pos=delik.xyz+ar*(1.-s);
    vec3 teget=vec3(-ar.z,.068*d,ar.x);
    vec4 p=vp*vec4(pos,1.),q=vp*vec4(pos+.016*teget,1.);
    vec2 dv=(q.xy/q.w-p.xy/p.w)*ekran;
    aci=atan(dv.y+.00001,dv.x);
    size=min(d,boy)*(.0017+.004*v.y*w.z);
    en=1.24+9.8*w.y*s;
    c*=.43+1.26*v.z;
    alfa*=egri*(.51+.64*v.x);
  }else if(mal==16){
    float s=smoothstep(.23*v.y,.76+.22*w.x,t);
    float radio=.076+.976*w.z;
    float a=floor(v.z*4.)*1.570796-2.86*radio+1.21*(w.x-.5)-zaman*.061;
    vec3 ar=vec3(cos(a)*radio,(v.y-.52)*.24+.094*sin(a*2.),sin(a)*radio);
    ar*=boy;
    ar+=pos-delik.xyz;
    ar.xz=rot(4.1*s*s)*ar.xz;
    ar.y+=d*(1.63+.74*v.x)*sin(3.14159*s);
    pos=delik.xyz+ar*(1.-s);
    float alt=.31+.72*v.y+.14*w.z;
    size=boy*(.078+.138*w.x)*(.61+.62*w.z)*(1.-.31*s);
    en=1.27+.36*w.z;
    aci=sin(.27*zaman+w.z*4.);
    c*=vec3(.476,.612,.934)*alt*(.43+1.04*s);
    c+=vec3(1.48,.47,.055)*s*s;
    alfa*=(.24+.21*v.y)*(1.-smoothstep(.57,.93,s));
  }else if(mal==10){
    // İki ince buhar teli. Taşınan sıcak hava önce yükselir,
    // masanın üzerindeki akıma girince bardağa yakın tel erken kıvrılır.
    float u=fract(zaman*(.596+.098*v.x)+w.z);
    vec3 al=pos;
    vec3 kol=delik.xyz-al;
    float l=length(kol);
    float ayri=w.x<.473?1.:-1.;
    float akim=kuvvet.w*(1.-smoothstep(.176,.315,l))*(1.-smoothstep(.174,.422,d));
    float cek=smoothstep(.187+.082*ayri,.99,u);
    float faz=17.*u+ayri*1.527-zaman*3.17;
    vec2 yan=normalize(vec2(-kol.z,kol.x)+.00001);
    float tirman=.142+.037*ayri;
    vec3 yol=mix(al,delik.xyz,cek*akim);
    yol.y+=tirman*u*(1.-cek*akim);
    yol.xz+=(vec2(w.y,v.y)-.5)*(.007+.009*u);
    yol.xz+=yan*(.0067*ayri+.0099*u*sin(faz)+.008*ayri*sin(u*3.14));
    yol.x-=.041*u*u*(1.-.81*akim);
    yol.y+=sin(faz+2.51)*.0052*u;
    pos=yol;
    vec3 teget=vec3(0.,tirman,0.)*(1.-akim*cek)
      +akim*(kol-vec3(0.,u*tirman,0.))*sin(3.14159*cek)*2.09;
    teget.xz+=yan*(.102*u*cos(faz));
    vec4 e=vp*vec4(pos,1.),f=vp*vec4(teget,0.);
    vec2 vel=(f.xy-e.xy*f.w/e.w)*ekran;
    aci=atan(vel.y+.000001,vel.x);
    size=(.00248+.00426*u)*(.675+v.z*.757);
    en=1.86+1.11*v.x;
    alfa*=sin(3.14159*u)*(.104+.048*w.y);
    c=mix(vec3(1.14,1.26,1.42),vec3(1.98,1.46,.92),.17+.647*cek*akim);
  }else if(mal==13&&boy==7.){
    // Egzoz süzülürken baca ilerler. Her parçanın çıktığı anda
    // yalpa ve baca ağzı ayrı hesaplanır, basınç düşünce akış kesilir.
    float u=fract(zaman*.581+(float(gl_VertexID/6)+w.z)/53.);
    float dt=u/.581;
    float an=t-dt;
    float tut=clamp(an/.5324,0.,1.);
    float e=clamp((an-.5324)/1.8876,0.,1.);
    vec4 dip=omurga(e,tut,-2.75/32.5);
    float surt=smoothstep(.029,.377,e);
    vec3 ust=vec3(0.,16.95,-2.75);
    float yalpa=.009*cos(1.94*(zaman-dt)+ton.r);
    ust.xy=rot(dip.x+yalpa-.14*smoothstep(.0,.358,e))*ust.xy;
    ust.yz=rot(dip.y+.49*yalpa+.456*surt)*ust.yz;
    ust.xz=rot(-kuvvet.w-dip.z)*ust.xz;
    ust+=vec3(-5.3*surt,dip.w+17.*surt,-6.47*surt);
    pos+=ust;
    float r=.64+2.17*u;
    float kol=2.61*dt+4.96*u*u;
    float b=1.51*sin(7.*u+5.1*zaman)+TAU*v.x;
    pos.y+=dt*(10.6-3.47*u)+(.39+.48*u)*r*sin(b);
    pos.x-=kol+2.17*min(dt,max(.0,-an));
    pos.z-=1.67*dt;
    pos.xz+=r*vec2(.86*cos(b),.49*sin(b*.81)+1.14*(v.z-.5));
    vec3 cek=delik.xyz-pos;
    float guc=smoothstep(19.,27.,d)*(.13+.62*smoothstep(.0,1.,t));
    pos.xz+=cek.xz*min(1.,56./max(1.,length(cek.xz)))*guc*u*u;
    pos.y+=guc*u*(8.+11.*sin(u*2.72));
    size=(1.26+4.21*u)*(.92+.48*v.y);
    aci+=zaman*(.48+v.x);
    en=1.24;
    alfa*=smoothstep(.0,.059,u)*(1.-smoothstep(.09,1.,u));
    alfa*=(1.-smoothstep(.41,.63,an))*(.28+.25*w.x);
    c=mix(vec3(.053,.061,.08),vec3(.59,.44,.33),u);
    mal=28;
  }else if(mal==13){
    float u=fract(zaman*.285+w.y);
    pos.y+=u*13.+sin(u*5.7+w.x)*.51;
    pos.x+=-u*(11.+u*9.)+(v.y-.5)*(1.21+7.8*u);
    pos.z+=-3.*u+(w.z-.5)*(7.21*u+1.71);
    size=(1.01+u*3.46)*(.82+v.z*.62);
    aci+=.55*zaman;
    alfa*=sin(3.14159*u)*.182;
    c=mix(vec3(.052,.063,.073),vec3(.63,.43,.39),u);
  }else if(mal==14||mal==18){
    bool sis=mal==18;
    float u=fract(zaman*((sis?.279:.563)+.36*w.y)+v.z);
    float theta=TAU*floor(3.*v.x)/3.+.57*zaman+1.34*w.z;
    float yon=sign(kuvvet.y);
    float a=yon*(theta+3.54*u+2.78*u*u+sin(u*16.+w.z*6.)*.116);
    float l=(.72+.536*w.x)*(1.-u)*(1.-.63*u)+.065;
    float yuk=u*kuvvet.w*(.68+.37*v.y)+(.24*w.z+.097*w.x)*sin(u*3.14);
    if(sis)yuk-=.141*smoothstep(.13,.6,u);
    if(d>131.){
      // Büyük anaforda köpük zerreleri rüzgarın hızını daha yavaş alır.
      float guc=smoothstep(131.,292.,d);
      a+=guc*(.187*sin(w.y*3.96+zaman+u*17.)+.1*sin(21.4*u-zaman));
      l*=1.-.57*guc*u;
      if(sis)yuk+=.037*guc*sin(13.*u+9.*w.z);
    }
    vec3 rumbo=vec3(cos(a),0.,sin(a));
    pos+=d*(l*rumbo+vec3(0.,yuk-.054,0.));
    vec3 teget=-rumbo+yon*vec3(-rumbo.z,0.,rumbo.x)*l*(3.54+5.56*u)+vec3(0.,1.,0.);
    vec4 e=vp*vec4(pos,1.),j=vp*vec4(d*teget,0.);
    vec2 hiz=(j.xy-e.xy*j.w/e.w)*ekran;
    aci=atan(hiz.y+.00001,hiz.x);
    if(sis){
      size=d*(.029+.098*w.z*v.x);
      en=1.14+v.y*1.48;
      c*=mix(vec3(.38+.46*w.y),vec3(.162,.267,.412)*(.644+.59*w.y),smoothstep(131.,292.,d));
      alfa*=sin(3.14159*u)*(.15+.34*v.x);
    }else{
      size=d*(.0019+.0051*w.z*v.x);
      en=1.2+v.y*4.6;
      c*=.76+3.3*pow(w.x,3.);
      alfa*=sin(3.14159*u)*(.47+v.x*.57);
    }
  }else if(mal==11){
    float u=fract(.087*zaman*(.75+w.z)+w.y);
    float a=aci-u*6.-3.4*u*u;
    float r=(.59+1.24*(1.-u)*(1.-u))*d;
    pos+=vec3(cos(a)*r,sin(a)*r*.22+.21*(w.x-.5)*d,sin(a)*r*.79);
    size=d*(.00079+.0024*v.y);
    en=1.7+u*u*10.;
    aci=atan(-cos(a)*.47,-sin(a));
    c=mix(vec3(2.,3.35,5.),vec3(5.,2.6,.71),w.z);
    alfa*=(.16+.72*sin(u*3.14159))*(.23+.67*atim+.53*v.z);
  }else if(mal==29){
    // Girdap: kopan yaprak, köpük ya da pencere ışığı deliğin çevresinde
    // birkaç tur döner, sonra içine süzülür. Yalnız zamana bağlı: geri sarınca geri döner.
    float gec=.20*w.x,u=clamp((t-gec)/(1.-gec),0.,1.);
    vec3 p0=pos+boy*vec3(.8*(w.y-.5),.12+.8*v.y,.8*(w.z-.5))-delik.xyz;
    float a0=atan(p0.z,p0.x),r0=length(p0.xz);
    float giris=smoothstep(0.,.26,u),son=smoothstep(.60+.22*v.z,1.,u);
    float R=d*(.86+1.25*v.x*v.x+.25*w.y);
    float r=mix(r0,R,giris)*(1.-son);
    float a=a0+(1.5+1.7*w.z)*TAU*(.5*u+.5*u*u)+2.6*son;
    float dalga=.10*d*sin(a*1.7+v.y*TAU);
    float y=mix(p0.y,d*(.55*v.y-.16)+dalga,giris)*(1.-son);
    pos=delik.xyz+vec3(cos(a)*r,y,sin(a)*r);
    float bicim=kuvvet.w;
    size=min(d,2.2*boy)*(.012+.026*v.z*v.z)*(bicim<.5?1.25:bicim<1.5?.9:.62);
    en=bicim<.5?1.8+v.y:1.;
    aci=bicim<.5?-a+w.x*TAU+9.*u*(v.y-.5):0.;
    c*=.62+.76*w.y;
    if(bicim<.5)c=mix(c,c*vec3(1.75,1.12,.42),v.x*.8);
    c+=vec3(1.9,.62,.13)*smoothstep(.0,.8,son)*(bicim>1.5?.4:1.);
    alfa*=smoothstep(0.,.05,u)*(1.-smoothstep(.93,1.,u))*(bicim>.5&&bicim<1.5?.62:.96);
    mal=29+int(bicim+.5);
  }else if(mal==12){
    pos+=boy*(vec3((w.x-.5)*7.,(w.z-.25)*3.,(v.z-.5)*4.)+
      vec3(sin(zaman*.46+w.z*TAU)*.22,.32*cos(.63*zaman+w.x*5.),.12*sin(zaman*.87+v.x*5.)));
    size=boy*(.0014+.008*v.y*v.y);
    alfa*=.18+.28*sin(zaman*.92+v.x*70.);
    c=vec3(2.7,1.8,.92);
  }else if(mal==4&&abs(odak.x)<5.&&odak.z< -7.9&&odak.z> -69.&&boy<=11.){
    sacKoru(w,v,pos,c,alfa,size,izHizi,poz);
    mal=27;
  }else{
    float at=clamp((t-.32*v.z)/(.41+.29*w.x),.0,1.);
    float r=min(d,boy);
    vec3 once=pos+vec3(w.x-.5,v.y*.8,w.y-.5)*boy*vec3(.78,kuvvet.w,.78);
    pos=iz(once,v.x,w.z,d,at,v.z,boy);
    vec3 hedef=iz(once,v.x,w.z,d,min(1.,at+.018),v.z,boy);
    vec4 a=vp*vec4(pos,1.),b=vp*vec4(hedef,1.);
    vec2 vel=(b.xy/b.w-a.xy/a.w)*ekran;
    aci=atan(vel.y+.0001,vel.x);
    float gor=sin(3.14159*at);
    alfa*=smoothstep(.0,.24,gor);
    float kor=smoothstep(.32,.86,at);
    size=r*(.004+.023*w.z*w.z);
    if(mal==1){
      en=1.16+v.y*1.66;aci+=w.y*8.*(1.-at);
      c=mix(vec3(.64,1.12,1.57),vec3(2.75,1.42,.4),v.y)*(.38+2.6*pow(abs(sin(8.2*at+w.z*7.)),7.));
      if(w.x>.58){mal=5;size*=.71;c=vec3(.91,.169,.023);}
    }else if(mal==2){
      en=1.8+v.x*3.;aci+=v.y*11.*(1.-at);
      c*=.46+w.y;
    }else if(mal==3){
      size*=1.52;
      aci+=w.x*8.*(1.-at);
      c*=.42+w.z;
    }else if(mal==4){
      size*=.30;
      en=3.+w.x*14.;c=vec3(8.,2.58,.54)*(.25+1.48*v.x);
      if(boy==1160.){size*=.61;en*=.66;alfa*=.76;}
    }else{
      c*=.76+v.z*.66;
    }
    c+=vec3(2.,.53,.12)*kor;
    uz=1.+4.*at*at;
    size*=.66+.34*gor;
  }
  vec4 p=vp*vec4(pos,1.);
  float pix=size*length(vec2(vp[1].y,vp[2].y))*ekran.y*.5;
  // Uzaktaki gökdelenin kıvılcımı bir pikselden daha küçükse
  // kapladığı alanla birlikte parlaklığı ve çizginin boyu da küçülsün.
  if(kuvvet.y<0.&&mal==4){
    float kapla=clamp(pix/max(.001,.81*p.w),0.,1.);
    alfa*=.082+.86*kapla;
    en*=.21+.67*kapla;
  }
  if(mal==27){
    // İzdüşümde gerçek teğet hızı ve poz süresi, tek tek izlerin
    // boyunu belirler. En uzaktaki nokta piksel içinde kaybolmaz.
    vec4 b=vp*vec4(izHizi,0.);
    float w0=max(.02,p.w);
    vec2 dv=(b.xy-p.xy*b.w/w0)*ekran;
    float hiz=length(dv);
    vec2 yon=dv/max(.0001,hiz);
    float fizik=pix/w0;
    float yar=clamp(fizik,1.47,3.03);
    float sinir=2.3+(.022+.021*w.x)*min(ekran.y,1.38*ekran.x);
    float l=clamp(hiz*poz*.25/w0,1.27*yar,sinir);
    vec2 q=yon*((uv.x-.51)*l)+vec2(-yon.y,yon.x)*(yar*uv.y);
    p.xy+=q*w0*2./ekran;
    tohum=clamp(l/yar*.081,.0,1.)*(1.69*w.x-.818);
    alfa*=smoothstep(.0,.75,p.w)*(.427+.573*clamp(fizik*.736,.0,1.));
  }else{
    vec2 q=rot(aci)*(uv*vec2(en*uz,1.));
    p.xy+=q*max(.72*p.w,pix)*2./ekran;
  }
  if(alfa<.006)p=vec4(2.,2.,0.,1.);
  gl_Position=p;
  if(kuvvet.y<0.&&diger.w>0.)c=mix(c,c.bgr*vec3(.66,1.23,1.17),.83);
  renk=vec4(c,alfa);
}
