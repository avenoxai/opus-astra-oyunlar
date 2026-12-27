uniform highp sampler2D yerDoku;
uniform highp sampler2D bulutDoku;
uniform float odakBulut;
uniform highp sampler2D kiyilar;
uniform vec4 yeryuzu;
const mat2 sap=mat2(.827,.562,-.562,.827);
float pusBulutu(vec2 u){
  float k=gur0(u);u=sap*u*2.14;
  k+=.496*gur0(u);u=sap*u*2.06;
  k+=.251*gur0(u);u=sap*u*2.18;
  k+=.122*gur0(u);u=sap*u*2.04;
  k+=.06*gur0(u);u=sap*u*2.24;
  k+=.03*gur0(u);
  return k*.517;
}
vec3 uzayFon(vec3 v){
  // Geniş şerit içinde toz ekvatoru ve sıcak yıldızlar.
  vec2 p=v.xz/(1.032+v.y);
  float en=dot(v,normalize(vec3(.33,.92,.46)));
  vec2 mil=vec2(dot(v,vec3(.81,-.37,.42)),en);
  float dal=pusBulutu(p*9.5);
  float dal2=pusBulutu(mil*vec2(19.,41.)+vec2(dal*2.,dal*5.86));
  float bulut=pusBulutu(5.7*p+dal2*1.94+23.);
  float kir=dal2*.68+bulut*.32;
  float q=en+.168*(dal-.47)-.049;
  float gen=exp(-abs(q)*5.7);
  float gecit=exp(-abs(q+.06*(bulut-.5))*28.);
  float toz=gen*(1.-smoothstep(.39,.65,kir));
  float acik=max(.0,.29*dal+.43*dal2+.28*bulut-.29);
  vec3 mavi=vec3(.031,.083,.192);
  vec3 sicak=vec3(.246,.133,.072);
  vec3 c=vec3(.0034,.0046,.0109);
  c+=mavi*(.115*bulut+.13*dal+.28*gen)*(.26+dal2);
  c+=mix(mavi,sicak,smoothstep(.4,.71,dal))*acik*acik*(1.1+8.*gen+12.*gecit);
  c*=1.-.72*toz;
  vec3 y=yildiz(p,44.,.944)*1.83+yildiz(p-41.,97.,.814)*1.16;
  y+=yildiz(p+62.17,163.,.654)*(.31+.96*gen);
  c+=y*(1.-toz*.72)*(.66+gen);
  return c;
}
vec2 cevirYer(vec3 n){
  float dogu=dot(n.xz,vec2(yeryuzu.z,-yeryuzu.w));
  float kuzey=dot(n.xz,vec2(-yeryuzu.w,-yeryuzu.z));
  float en=asin(clamp(.65653*n.y+.7543*kuzey,-1.,1.));
  float boy=.50644+atan(dogu,.7543*n.y-.65653*kuzey);
  return .5+vec2(boy/(2.*PI),en/PI);
}
vec3 yerKure(vec3 kameraN,vec3 v,float b,float fark,vec3 gun){
  float at=gokDurum.x;
  float ufuk=sqrt(max(.0,fark));
  vec3 n=normalize(kameraN-v*(b+ufuk));
  vec2 st=cevirYer(n);
  float seviye=max(.0,log2(max(.4,(-b-ufuk)*.64)/max(.1,ufuk)));
  vec4 yer=textureLod(yerDoku,st,seviye);
  float yakin=1.-smoothstep(.08,.52,at);
  vec2 k=n.xz*6371000.;
  vec2 p=yeryuzu.xy+mat2(yeryuzu.z,-yeryuzu.w,-yeryuzu.w,-yeryuzu.z)*k;
  float an=length(p);
  float kent=0.;
  if(yakin>.0){
    // Kıta ölçeğinde tek örneğe sığan yerleşimler yerde yüzlerce
    // sokağa ayrışır. Rıhtımın hemen çevresinde gerçek Boğaz kesitleri.
    vec2 u=p*.00014;
    vec2 q=p+vec2(gur0(u*3.16),gur0(u*2.67+73.))*1378.;
    float tarla=pusBulutu(u*.82);
    float k=gur0(.00062*q);
    float a=gur0(.00143*q),r=gur0(.00532*q);
    float isik=gur0(p*.0141);
    float iz=gur0(6.1*u+2.67*tarla);
    float yol=exp(-abs(.489-iz+.103*(a-.47))*66.);
    float sokak=exp(-abs(a-.5)*45.);
    float golge=smoothstep(.14,.77,tarla*.48+.28*k+.23*a);
    float kara=smoothstep(.014,.077,yer.g+.23*(tarla-.5)+.054*(k-.47)-.189);
    if(an<39400.){
      float dem=textureLod(kiyilar,.5+vec2(p.x,-p.y)/(257.*320.),0.).r;
      float gec=1.-smoothstep(34400.,39200.,an);
      kara=mix(kara,smoothstep(.011,.022,dem),gec);
    }
    float mahalle=(.28+.48*isik+.24*r)*smoothstep(.27,.68,iz*.36+tarla*.64);
    kent=kara*yakin*mahalle*(.029+1.14*yol+1.15*sokak+1.21*pow(r,6.)*a);
    kent*=.53+1.73*yer.a;
    vec3 kentYuz=mix(vec3(.067,.142,.247),vec3(.201,.254,.242)*(.362+.876*golge),kara);
    yer=mix(yer,vec4(kentYuz,.004*kara),yakin);
  }
  vec3 yuz=yer.rgb*yer.rgb;
  float g=dot(n,gun);
  float gece=1.-smoothstep(-.147,.114,g);
  float geceIsik=pow(max(.0,(yer.a*255.-1.)/254.),.7);
  vec3 sehir=vec3(1.19,.55,.142)*gece*(geceIsik*1.52+.96*kent);
  float alacakaranlik=exp(-abs(g)*11.);
  vec3 geceYuz=yuz*vec3(.039,.099,.237)+vec3(.001,.004,.011);
  vec3 gunduz=yuz*(.42+1.61*doy(g));
  float deniz=1.-smoothstep(.0,.004,yer.a);
  float par=pow(doy(dot(reflect(v,n),gun)),69.);
  gunduz+=vec3(1.,.876,.565)*deniz*par;
  vec3 zemin=mix(gunduz,geceYuz,gece)+sehir;
  zemin+=vec3(.036,.067,.158)*(.09+.62*doy(g))*deniz;
  // Hemen üstteki farklı yüksekliklerde ince bulut gölgesi ve akıntı.
  float ust=sqrt(max(0.,fark+.00332));
  vec3 q=normalize(kameraN-v*(b+ust));
  vec2 c=q.xz/(1.21+q.y)*71.+q.y*11.;
  float yon=gur0(c*1.9);
  float al=pusBulutu(c*.85+39.);
  vec2 akim=c+vec2(al*.95,yon*.37+al*1.7);
  float f=pusBulutu(akim*3.7);
  float zirve=gur0(akim*44.+vec2(yon,f)*4.);
  float nem=smoothstep(.42,.65,f*.69+.25*al+.06*zirve);
  float bulut=nem*(.46+.54*nem);
  float ic=1.-smoothstep(.019,.086,length(q.xz));
  float yuk=1.-smoothstep(.13,.37,at);
  bulut*=1.-ic*yuk*.63;
  if(yakin>.015){
    vec2 yerel=q.xz*576.;
    float h=pusBulutu(yerel*.86+67.);
    float a=pusBulutu(yerel*6.+h*3.2);
    float b=pusBulutu(yerel*16.+a*3.);
    float kap=smoothstep(.439,.637,.49*h+.328*a+.182*b);
    bulut=max(bulut,yakin*.68*kap);
    zirve=mix(zirve,b,yakin);
  }
  float kaplama=smoothstep(.41,.758,at);
  if(kaplama>.0){
    // Yükseldikçe bir pikselin gördüğü yüzey büyür. En yakın
    // iki ayrıntı katını beraber örnekle, rüzgâr Dünya ile dönsün.
    vec2 qc=cevirYer(q);
    float genislik=max(.001,(-b-ust)*odakBulut/max(.168,ust));
    float seviye=max(.0,log2(genislik));
    vec4 gok=textureLod(bulutDoku,qc,seviye);
    float gunesKot=max(.13,g);
    vec3 alti=normalize(n+gun*.00167/gunesKot);
    vec4 iz=textureLod(bulutDoku,cevirYer(alti),seviye+.51);
    // Yükselen hava kulelerinin arkasındaki soğuk gölgeler.
    vec3 yukari=normalize(q+(gun-dot(q,gun)*q)*.0038);
    float yan=textureLod(bulutDoku,cevirYer(yukari),seviye+.08).a;
    float golge=smoothstep(.037,.28,g)*kaplama*iz.r;
    zemin*=1.-.53*golge;
    float topak=doy(gok.r*1.083+gok.b);
    bulut=mix(bulut,topak,kaplama);
    float isik=.31+.491*gok.g+.38*gok.r+.21*(gok.a-yan);
    zirve=mix(zirve,isik,kaplama);
  }
  vec3 gaz=mix(vec3(.82,.84,.847)*(.28+.8*doy(g)),vec3(.024,.04,.098),gece);
  gaz+=vec3(.13,.048,.026)*alacakaranlik;
  gaz*=.66+.82*zirve;
  zemin=mix(zemin*(1.-.29*bulut),gaz,bulut);
  float kenar=pow(1.-doy(ufuk),4.1);
  vec3 atmosfer=mix(vec3(.018,.096,.32),vec3(.182,.527,1.15),1.-gece);
  atmosfer+=vec3(.47,.132,.037)*alacakaranlik;
  float z=exp(-ufuk*18.);
  zemin+=atmosfer*(.041+.48*kenar+1.07*z);
  float buyu=.59*(1.-at)*smoothstep(.0,2.8,(-b-ufuk)*22.);
  zemin=mix(zemin,vec3(.021,.063,.139)+atmosfer*.31,buyu);
  return zemin;
}
// Son plazma atımıyla kutup halkası ekvatora doğru genişler.
// Farklı yükseklikleri aynı görüş ışını üzerinde örnekle ki ışık
// gezegenin kenarında incelmesin, ince bir perde gibi yandan görülsün.
vec3 kutupIsigi(vec3 p,vec3 v,float b,float fark,vec3 gun){
  float t=gokDurum.w;
  float bas=smoothstep(.083,.507,t);
  if(t<.083||b>=0.||fark<-.126)return vec3(0.);
  vec3 k=vec3(-.7543*yeryuzu.w,.65653,-.7543*yeryuzu.z);
  vec3 dogu=vec3(yeryuzu.z,.0,-yeryuzu.w);
  vec3 digerYon=cross(k,dogu);
  vec3 ilk=normalize(p-v*(b+sqrt(max(.0,fark+.054))));
  float yuk=abs(dot(k,ilk));
  if(yuk<.41)return vec3(0.);
  float etki=(.13+.87*smoothstep(-.266,.21,-dot(gun,ilk)))*bas*(1.-.676*smoothstep(.741,1.,t));
  float l=.931-.138*smoothstep(.18,.98,t);
  float aci=zaman*.518;
  vec3 toplam=vec3(.0);
  float kesi=0.;
  for(int j=0;j<6;j++){
    float h=(float(j)+.5)/6.;
    float e=fark+(.028+.091*h);
    if(e<=0.)continue;
    float ufuk=sqrt(e);
    vec3 n=normalize(p-v*(b+ufuk));
    vec2 yatay=vec2(dot(n,dogu),dot(n,digerYon));
    float en=abs(dot(k,n));
    vec2 uzak=yatay*6.7;
    float b1=gur0(uzak+vec2(aci,0.));
    float b2=gur0(uzak*3.11+1.14*b1-aci);
    float b3=gur0(uzak*10.8+.54*b2+aci*1.6);
    float u=en-l+.15*(b1-.5)+.076*(b2-.5)+.019*(b3-.5);
    float bant=exp(-abs(u)*46.)+.43*exp(-abs(u-.068)*71.);
    float isik=(.34+1.41*b3*b3)*bant*min(3.3,.59/max(.001,ufuk));
    vec3 ton=mix(vec3(.035,.86,.52),vec3(.134,.356,.974),smoothstep(.0,.57,h));
    ton=mix(ton,vec3(.673,.108,.431),smoothstep(.406,.92,h));
    toplam+=ton*isik*(1.-h*h)*.263;
    kesi+=.067*exp(-abs(u)*13.);
  }
  return etki*(toplam+vec3(.02,.175,.236)*kesi);
}
vec3 evren(vec3 v){
  vec3 p=kamera/6371000.+vec3(0.,1.,0.);
  float b=dot(p,v);
  float fark=b*b-dot(p,p)+1.;
  vec3 gun=normalize(vec3(-.702,-.18+.48*gokDurum.x,.704));
  vec3 isilti=kutupIsigi(p,v,b,fark,gun);
  if(b<.0&&fark>=.0)return yerKure(p,v,b,fark,gun)+isilti;
  vec3 c=uzayFon(v)+isilti;
  vec3 n=normalize(p-v*min(.0,b));
  float l=dot(n,gun);
  float isik=smoothstep(-.24,.12,l);
  vec3 atmosfer=mix(vec3(.026,.124,.36),vec3(.27,.639,1.42),isik);
  atmosfer+=vec3(.68,.18,.059)*exp(-abs(l)*11.);
  float r=length(p-v*min(.0,b))-1.;
  c+=atmosfer*(.13*exp(-r*36.)+1.1*exp(-r*251.));
  float par=max(.0,dot(v,gun));
  c+=vec3(1.,.693,.38)*(.057*pow(par,12.)+.42*pow(par,218.)+4.31*pow(par,3207.)+15.*smoothstep(.99984,.99991,par));
  return c;
}
