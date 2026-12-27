uniform highp sampler2D relief;
uniform highp sampler2D kiyilar;
uniform vec4 yeryuzu;
uniform vec4 hava;
uniform float karsiSu,vapurYas;
uniform vec4 vapurIz;
float yukseklik(vec2 pos){
  vec2 p=yeryuzu.xy+mat2(yeryuzu.z,-yeryuzu.w,-yeryuzu.w,-yeryuzu.z)*pos;
  float mes=max(abs(p.x),abs(p.y));
  p.y=-p.y;
  float ham=mes<10230.?textureLod(relief,.5+p/(1025.*20.),0.).r:textureLod(kiyilar,.5+p/(257.*320.),0.).r;
  float h=(ham*255.-4.)*1.35;
  float a=smoothstep(134.,205.,abs(pos.x));
  float b=smoothstep(96.,155.,pos.y);
  float u=smoothstep(-125.,-119.,pos.y);
  h=mix(mix(-5.4,-.08,u),h,max(max(a,b),1.-smoothstep(-262.,-191.,pos.y)));
  return mix(-5.4,h,smoothstep(22.,55.,length(pos-vec2(2423.234,-253.455))));
}
// Denizden yükselen tepeyi yay boyunca içe taşı. Yüzeyin eğimini
// aynı fazdan çıkar, yansıma dalga sırtına ulaştığı anda parlasın.
vec3 kabariklik=vec3(0.);
void sirt(inout vec3 p, vec2 yon, float k,float faz,float genlik){
  float u=sin(faz),c=cos(faz),e=k*genlik;
  p.xz+=yon*(genlik*.65*c);
  p.y+=genlik*u;
  kabariklik.xy-=e*c*yon;
  kabariklik.z+=e*max(0.,u);
}
void kabar(inout vec3 p,vec2 yer,float d,float l,float aci){
  if(l>6.7||d>1600.)return;
  vec2 d1=vec2(.317,.948),d2=vec2(-.534,.846);
  vec2 k=yer-delik.xz;
  vec2 dis=k/max(.001,length(k));
  float havaEtkisi=smoothstep(7.,19.,d)*(1.-smoothstep(76.,165.,d));
  if(havaEtkisi>.01){
    float ic=havaEtkisi*(1.-smoothstep(2.1,5.74,l));
    sirt(p,d1,.134, dot(d1,yer)*.134+1.147*zaman,.291*ic);
    sirt(p,d2,.248, dot(d2,yer)*.248+1.56*zaman,.139*ic*(1.-smoothstep(1.47,3.77,l)));
  }
  if(vapurYas>.0&&vapurYas<2.54&&d<92.){
    // Suyun gövdeden açıldığı çizgiden iki dalga çıkar. İlk
    // kabarmanın ardından boşalan tekne yatağına su geri dolar.
    mat2 yel=dondur(vapurIz.z);
    vec2 merkez=yel*(yer-vapurIz.xy);
    float bas=clamp(merkez.y,-23.5,24.5);
    vec2 fark=merkez-vec2(0.,bas);
    float mes=length(fark);
    float yan=sign(merkez.x);
    float t=vapurYas-.24*bas/26.;
    float bozuk=sin(merkez.y*.48+yan*2.1+t*2.6);
    float s=mes-5.8-8.3*(t-.27)+.67*bozuk+.0029*bas*bas;
    if(abs(s)<18.){
      float kabar=smoothstep(.0,.44,vapurYas)*smoothstep(.046,.761,t)*(1.-smoothstep(1.08,2.54,vapurYas));
      float etki=kabar*(1.-smoothstep(54.,92.,d))*(1.-smoothstep(8.,17.,abs(s)));
      vec2 normal=transpose(yel)*fark/max(.01,mes);
      float tepe=exp(-.108*s*s);
      float etek=exp(-.04*(s+6.1)*(s+6.1));
      float yuk=etki*(1.82+.53*bozuk+.21*sin(yer.x*2.1+yer.y*.43));
      p.y+=yuk*(tepe-.516*etek);
      p.xz+=yuk*(.44*tepe-.14*etek)*normal;
      kabariklik.xy+=yuk*(.216*s*tepe-.0413*(s+6.1)*etek)*normal;
      kabariklik.z+=yuk*(.339*tepe+.029*etek);
    }
  }
  float guc=(1.-smoothstep(.93,2.87,l))*smoothstep(.34,.67,l)*hava.z;
  // Karşılıklı üç kırılan dalga. Medcezir yükselişi yaklaşan
  // gövdeleri iter, kırılan tepe kavis çizerek merkeze çekilir.
  float faz=10.94*l+2.22*zaman+1.41*sin(aci*3.-zaman*.731)+.517*sin(aci*8.+zaman*1.33);
  float bukulme=.64+.31*sin(4.*aci+1.83*zaman+.87*l);
  float gel=smoothstep(151.,319.,d)*(1.-smoothstep(540.,936.,d));
  if(gel>0.&&guc>.0){
    // İki dalga kolunu sadece suyun derin olduğu kesimde kaldır.
    // Sığ kesimlerde yüksek frekanslı kabarmayı da söndür.
    float derin=smoothstep(1.32,4.71,-yukseklik(yer));
    float zav=gel*derin*(1.-smoothstep(1.16,2.56,l));
    float b=3.*aci-zaman*.71;
    float a=7.77*l-2.*aci+3.03*zaman+.77*sin(b)+.394*sin(5.*aci+.77*zaman);
    float yanal=(2.-2.31*cos(b)-1.97*cos(5.*aci+.77*zaman))/(7.77*l);
    vec2 omuz=normalize(dis-vec2(-dis.y,dis.x)*yanal);
    float sur=.714+.241*sin(4.*aci+1.91*zaman+.92*l)+.21*sin(7.*aci-.36*zaman-.7*l);
    float cek=d*guc*zav*sur;
    sirt(p,omuz,7.77/d,a,.117*cek);
    sirt(p,omuz,15.54/d,2.*a-1.571,.024*cek*(1.-smoothstep(1.06,1.99,l)));
    guc*=1.-.72*gel;
  }
  sirt(p,dis,10.94/d,faz,.038*d*guc*bukulme);
  sirt(p,dis,21.88/d,2.*faz-1.571,.0081*d*guc*bukulme);
  float geri=sin(faz-2.15);
  kabariklik.z+=guc*.084*geri;
}
vec3 bolge(vec3 pos,vec3 merkez,float m,float d){
  vec2 s=(pos.xz-merkez.xz);
  float r=length(s)/d;
  float karis=m==7.?.414+(.064+.071*smoothstep(3.57,7.64,r))*r*r:1.;
  pos.xz=merkez.xz+s*karis;
  float l=length(pos.xz-delik.xz)/d;
  if(m==16.){
    pos.y=yukseklik(pos.xz);
    // Mahallenin düz zemini araziyle aynı kottaydı, ikisi çakışıp tahta damarı gibi dalgalanıyordu.
    pos.y-=.6*smoothstep(0.,7.,min(150.-abs(pos.x),min(pos.z+120.,140.-pos.z)));
    // Kıyı sabit kalır. Dip, dalga çukurlarının erişemeyeceği kadar
    // derinde kalmalı. Yoksa gece ışıkları köpükte kara parçası gibi çıkar.
    if(pos.y< -1.78&&l<8.&&hava.z>0.){
      float taban=smoothstep(1.78,4.64,-pos.y);
      float yuk=.023*exp(-.61*l)+.051*(1.-smoothstep(1.24,3.25,l));
      // En alçak dalga çukuru iki harmonik, rüzgar ve çapraz
      // dalganın aynı anda toplandığı yerde de tabana değmemeli.
      yuk+=.189*smoothstep(151.,319.,d)*(1.-smoothstep(540.,936.,d))*(1.-smoothstep(1.47,3.46,l));
      pos.y-=min(162.,d*yuk*hava.z)*taban;
    }
  }else{
    float aci=atan(pos.z-delik.z,pos.x-delik.x);
    float k=sin(14.*l+zaman*3.13)*.0083+sin(6.4*l+zaman*2.63)*.012;
    float kol=sin(aci*3.+log(.082+l)*8.1-zaman*1.77);
    float burgu=sin(aci*7.+l*16.+sin(zaman+l*17.)*1.6-zaman*2.32);
    float yuksel=(.43+.144*kol+.082*burgu)*exp(-5.36*l*l)+.33*exp(-23.*l*l);
    pos.y=-1.78+d*hava.z*(yuksel+k*exp(-l*.65)+.07*exp(-4.4*l*l));
    kabar(pos,pos.xz,d,l,aci);
    float u=.72*exp(-l*l*1.41)*hava.z;
    pos.xz=delik.xz+dondur(u)*(pos.xz-delik.xz);
    if(diger.w>4.&&karsiSu>.001){
      vec2 yan=pos.xz-diger.xz;
      float x=dot(yan,yan)/(diger.w*diger.w);
      float cek=exp(-2.1*x)*karsiSu;
      float dal=sin(sqrt(x)*16.-zaman*4.8);
      pos.y+=diger.w*cek*(.46+.076*dal);
      pos.xz=diger.xz+dondur(-.77*cek)*yan;
    }
  }
  return pos;
}

// Damar başına değişken kesitli, üç boyutlu kıvrım.
vec3 suKolu(float u, vec2 dis, float kalinlik, float esas, float id, float yuk, float d){
  float q=u*u;
  float b=sin(35.41*u+id*3.9-zaman*3.7);
  float e=sin(id*17.17+zaman*.914);
  float aci=esas+sign(id)*(2.62*u+2.67*q+.124*sin(9.*u-zaman*2.5+id)+.13*e);
  float r=(.831+.216*sin(id*61.36+zaman*.83))*(1.-u)*(1.-u)+.097+b*.041;
  float h=yuk*(u*(.991+.156*e)+.04*q)-d*.116*(1.-u);
  float a=aci+u*2.2;
  vec2 dir=vec2(cos(aci),sin(aci));
  vec2 yan=vec2(-dir.y,dir.x);
  float eksik=sin(dis.x*2.2+dis.y*3.2+u*55.-zaman*6.3+id*1.17);
  float kesit=(.112-.075*u)*(.96+.31*b+.35*sin(u*25.-zaman*4.23+id*1.7)+.239*eksik)*kalinlik;
  // Akışın hızı artarken kenarda dönen küçük anaforlar.
  float yuksek=smoothstep(131.,292.,d);
  float t=3.83*u-zaman*.747;
  float kopma=sin(16.8*t-7.17*id+.531*b);
  float ikinci=sin(9.12*t+4.71*id+3.18*dis.x+.771*kopma);
  r+=yuksek*(.021*kopma+.011*ikinci);
  h+=yuksek*d*(.016*sin(14.2*t+2.7*id)+.007*ikinci);
  kesit*=1.+yuksek*(.72+.51*ikinci+.22*kopma);
  vec2 eksen=dondur(a)*dis;
  vec2 of=dir*r+(yan*eksen.x*1.23+dir*eksen.y*.86)*kesit;
  return vec3(of.x*d,h+eksen.y*kesit*d*1.13,of.y*d);
}
