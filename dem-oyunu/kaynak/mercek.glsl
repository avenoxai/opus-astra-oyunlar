in vec2 uv;
out vec4 cikti;
uniform highp sampler2D sahne;
uniform highp sampler2D derin;
uniform highp sampler2D pus;
uniform highp sampler2D temas;
uniform highp sampler2D isin;
uniform highp sampler2D onDuzlem;
uniform highp sampler2D isikYolu;
uniform vec3 merkez;
uniform vec4 odak;
uniform vec4 akim, devinim, madde;
vec4 disk(float u,vec2 a,float yanki,float bolge){
  if(u<.34||u>1.05)return vec4(0.);
  float r=1./u;
  float darbe=devinim.y;
  if(r>=2.48+.41*darbe||r<=.958)return vec4(0.);
  float ic=smoothstep(.958,1.104,r);
  float dis=1.-smoothstep(1.25,2.48+.41*darbe,r);
  float l=log(r);
  float v=inversesqrt(r*r*r);
  // Birbirine dolanan iki akım. Yarıçap büyüdükçe açısal hız düşer.
  // Katmanların arasındaki küçük kıvrımlar yay boyunca taşınır.
  float aci=devinim.x*1.32+4.32*l+.38*sin(devinim.x*1.41+4.73*v)+.223*cos(devinim.x*.737-5.2*l);
  vec2 yon=mat2(cos(aci),sin(aci),-sin(aci),cos(aci))*a;
  float tur=gur0(yon*1.97+vec2(l*4.52,.124*devinim.x));
  float dal=gur0(yon*3.87+vec2(13.*l+tur*2.64,2.*l+tur));
  float s=l+.069*(tur-.5)+.023*(dal-.5);
  float ip=gur0(yon*6.31+vec2(69.*s+dal,3.*s+tur));
  float fitil=gur0(yon*13.7+vec2(147.*s+1.31*ip,8.*l+dal));
  float izlek=sin(132.*s+1.6*dal+4.53*ip);
  float ince=.5+.5*izlek;
  float kopuk=gur0(yon*27.5+vec2(271.*s+ip,18.*l+fitil));
  float burgu=.5+.5*sin(s*37.+dal*3.21+1.7*yon.x);
  float lif=.25*dal+.32*ip+.164*burgu+.142*ince+.21*fitil+.104*kopuk;
  float tut=gur0(yon*2.7+vec2(2.02,l*3.37));
  float yog=pow(.047+lif,3.31)*(.41+1.51*tut);
  float sicim=sin(23.*s-2.19*devinim.x+yon.x*5.24+yon.y*2.6+dal*2.4);
  vec4 iz=madde*vec4(smoothstep(.61,.989,sicim),smoothstep(.64,.93,-sicim),
    smoothstep(.49,.9,tur+.24*ip),smoothstep(.52,.84,fitil));
  float gen=dis*ic;
  float guc=gen*(.024+3.46*yog+.38*dot(iz,vec4(.53,.66,.74,.76))*fitil);
  // İç kenarda kızgın, dar bir yığılma ve kesintili koyu bir oluk.
  float dalga=exp(-abs(.146+.037*dal-l)*41.);
  float oluk=exp(-kare((s-.32)*16.9));
  guc*=1.-.69*oluk;
  guc+=gen*dalga*(.78+1.47*lif+.69*tut);
  float beta=.498*inversesqrt(r);
  float doppler=sqrt(1.-beta*beta)/(1.-beta*a.x);
  float enerji=doy(.69-.51*s+.26*lif-.451/doppler-.12+.14*log(1.+guc)+.055*darbe+.19*dalga);
  vec3 sari=mix(vec3(1.41,.231,.018),vec3(1.27,.639,.189),smoothstep(.0,.49,enerji));
  sari=mix(sari,vec3(1.16,.983,.761),smoothstep(.49,.91,enerji));
  vec3 mavi=mix(vec3(.038,.39,.77),vec3(.7,1.,1.19),smoothstep(.0,.76,enerji));
  float soguk=.642*yanki+1.04*bolge*smoothstep(.14,.89,tur+.34*ip);
  soguk+=.896*iz.z+.38*iz.w;
  vec3 renk=mix(sari,mavi,doy(soguk));
  renk=mix(renk,vec3(1.25,.34,.041),.42*iz.x+.22*iz.y);
  float kalinlik=1.-exp(-gen*(.73+.79*dal+.58*lif+.68*darbe));
  return vec4(renk*guc*pow(doppler,2.26)*(.884+.21*darbe),kalinlik);
}
vec3 dokuBak(vec2 t){
  // Kadrajın dışına bükülen ışık kenarda sündürülmez, aynadan döner.
  t=1.-abs(1.-mod(t,2.));
  vec3 c=temiz(texture(sahne,t).rgb);
  if(odak.w>0.){
    float z=texture(derin,t).x;
    float d=odak.x/(1.-z*odak.y);
    float hata=1.-odak.z/max(d,.0001);
    float coc=bulanma(hata)*ekran.y*odak.w;
    if(coc>.74){
      vec4 daginik=texture(pus,t);
      c=mix(c,daginik.rgb,smoothstep(.74,2.23,coc)*daginik.a);
    }
  }
  if(akim.w>0.)return c;
  vec2 adim=1.3/ekran;
  float ao=texture(temas,t-adim).a+texture(temas,t+adim).a;
  ao+=texture(temas,t+vec2(adim.x,-adim.y)).a+texture(temas,t+vec2(-adim.x,adim.y)).a;
  c*=mix(vec3(.13,.067,.025),vec3(1.),vec3(ao*.25));
  if(delik.w>.33&&delik.w<11.76){
    vec4 h=texture(isikYolu,t);
    c=c*(1.-h.a)+h.rgb;
  }
  return c;
}
// İki alanın sapmasını aynı arka plan örneğinde topla. Birbirlerinin
// ışıklı yarısını çekerken en yakın foton halkasını keskin bırak.
uniform vec4 esMerkez;
uniform vec4 birlik;
uniform float maviKalir,esTon,aclik;
struct Halka{
  vec2 sapma;
  vec3 kor;
  float gecis;
  float r;
  vec2 yon;
};
Halka egil(vec3 m,vec2 yer,bool es,float gecis,float egri){
  vec2 q=(yer-m.xy)*ekran/m.z;
  float r=max(.00001,length(q));
  float s=max(1.,r);
  vec2 yon=q/r;
  Halka h;
  h.yon=yon;
  h.gecis=1.;
  h.r=r;
  h.kor=vec3(0.);
  float etki=1.-.48*smoothstep(.12,.96,delik.w)-.52*smoothstep(4820.,1.32e5,delik.w);
  float lens=mix(1.39,4.03,etki)/s*exp(-.128*(s-1.)-.46*etki*smoothstep(3.22,6.54,s));
  float buk=(.081+.153*etki)*exp(1.-s)*(es?-.87:1.);
  if(r<3.4){
    float aci=es?.362-.12*cos(zaman*.84):-.192-.033*sin(zaman*.66)-.071*smoothstep(.21,2.,delik.w)+.346*devinim.z;
    aci+=.085*devinim.y*cos(devinim.x*1.12)+egri;
    vec2 e=mat2(cos(aci),sin(aci),-sin(aci),cos(aci))*yon;
    if(es)e.x=-e.x;
    float egim=.166+.041*cos(zaman*.49)+.032*smoothstep(.12,3.,delik.w);
    egim+=.184*devinim.y+.372*(devinim.w-.41)+.087*hava.z;
    egim+=.155*hava.z*(1.-smoothstep(-.07,.21,devinim.w));
    egim=clamp(egim+(es?.14:0.),.062,.74);
    float x=sign(r-1.)*sqrt(abs(r-1.)/(r<1.?1.:2.4));
    float phi=atan(egim,-e.y);
    vec2 boy=vec2(textureSize(isin,0));
    vec2 kisi=vec2(.5+x*.5,phi/PI);
    vec4 yol=textureLod(isin,(kisi*(boy-1.)+.5)/boy,0.);
    vec2 a=normalize(vec2(e.x*egim,-e.y*sqrt(1.+egim*egim)));
    float uz=1.-smoothstep(2.48,3.4,r);
    float gr=mix(1.21,3.53,etki)*sin(yol.w)+mix(1.16,1.57,etki)*(1.-cos(yol.w));
    lens=mix(lens,gr,uz);
    float bolge=.047+.49*hava.z+.135*hava.x;
    vec4 dis=disk(yol.x,a,0.,bolge);
    // Mercek çizelgesinde ikinci ve üçüncü kesişim dar bir kuşakta.
    // Doku süzmesi ve yarım duyarlık için her iki yanda da pay var.
    vec4 ic=vec4(0.);
    if(r>1.&&r<1.85)ic=disk(yol.y,-a,.96,bolge);
    vec3 kor=dis.rgb+.69*ic.rgb;
    if(r>1.&&r<1.03)kor+=.59*disk(yol.z,a,.27,bolge).rgb;
    h.gecis=1.-max(dis.a,ic.a)*.85;
    float halka=abs(1.-r);
    float g=gur0(e*4.6+vec2(1.33,zaman*.46));
    vec3 sicak=mix(vec3(.33,.74,1.),vec3(1.,.78,.49),.55+.41*e.y);
    vec3 foton=sicak*((2.52+1.78*g)*exp(-halka*147.)+.37*exp(-halka*34.));
    h.kor=kor+foton+vec3(1.,.48,.18)*exp(-halka*7.)*.15*smoothstep(.97,1.18,r);
    if(es){
      vec3 l=h.kor;
      // Geçmişin buz mavisi. Senden büyüyünce mora, yabancı bir delikse kızıla döner.
      vec3 buz=(vec3(.57,.81,1.73)*l.bgr+vec3(.028,.231,.41)*l.r)*(.96+.61*esMerkez.w)+vec3(.12,.83,1.83)*exp(-halka*18.)*.47;
      vec3 kan=(vec3(1.62,.30,.62)*l.rgr+vec3(.30,.02,.16)*l.r)*(.96+.61*esMerkez.w)+vec3(1.8,.16,.42)*exp(-halka*18.)*.47;
      h.kor=mix(buz,kan,esTon);
    }else if(aclik>.001){
      // Açlık: disk incelir, kora döner, sönmeye yüz tutmuş gibi kesik kesik yanar.
      float ruzgar=gur0(e*2.6+vec2(devinim.x*1.1,-zaman*1.7));
      float koz=gur0(e*8.5+vec2(zaman*3.7,devinim.x*2.1));
      float titrek=.5+.5*sin(zaman*(9.+14.*aclik)+6.*ruzgar);
      float sonuk=smoothstep(.06,.92,aclik);
      float alev=smoothstep(.10+.62*sonuk,.42+.62*sonuk,.62*ruzgar+.46*koz+.16*titrek*sonuk);
      float is=dot(h.kor,vec3(.36,.42,.22));
      vec3 kora=vec3(1.38,.17,.028)*is+vec3(.30,.02,.0)*is*is;
      h.kor=mix(h.kor,kora,smoothstep(.10,.66,aclik));
      h.kor*=mix(1.,.10+.90*alev,sonuk)*(1.-.34*sonuk);
      h.kor+=vec3(1.7,.13,.03)*exp(-halka*30.)*(.20+.55*titrek)*smoothstep(.45,1.,aclik);
      h.gecis=mix(h.gecis,1.,.5*sonuk);
    }else if(gecis>0.){
      h.kor=mix(h.kor,(vec3(1.05,.72,.359)*h.kor.rgb+vec3(.38,.096,.011)*h.kor.b),gecis*.84);
    }
    h.gecis*=1.-.78*exp(-2.52*abs(1.12-r));
    h.gecis*=smoothstep(.995,1.042,r);
  }
  h.sapma=(-yon*lens+vec2(-yon.y,yon.x)*buk)*m.z/ekran;
  return h;
}
// Son kütle akışı iki kutuptan karşılıklı plazma atımları çıkarır.
// Disk düzlemiyle dönen sütunların dar boğazında alan çizgileri sıklaşır.
uniform float ayYasi;
vec3 kutup(vec2 p,float r){
  float u=ayYasi-3.68;
  float can=smoothstep(.018,.573,u)*(1.-smoothstep(1.286,2.327,u));
  float aci=-.263-.033*sin(zaman*.66)+.346*devinim.z+.085*devinim.y*cos(devinim.x*1.12);
  vec2 q=mat2(cos(aci),sin(aci),-sin(aci),cos(aci))*p;
  float taraf=sign(q.y);
  float z=abs(q.y)-.994;
  if(z<-.13||abs(q.x)>2.04+.719*z)return vec3(0.);
  float y=max(0.,z);
  float itki=u*(4.45+.54*taraf);
  float kol=itki-y;
  float bas=smoothstep(-.079,.184,z);
  float uc=smoothstep(-.145,.21+y*.085,kol);
  float son=smoothstep(4.43,9.27,kol);
  float dur=uc*(1.-son);
  float firla=u*5.83;
  float buk=sin(1.74*y-firla*.48)*y*.041+sin(3.03*y-firla*.59)*.019-.183*y*smoothstep(.44,2.76,y);
  float x=q.x*taraf-buk;
  float genis= .067+.053*y+.192*exp(-y*3.02)+.143*smoothstep(1.42,5.1,y);
  float f=x/genis;
  if(abs(f)>=7.24)return vec3(0.);
  float yuzey=exp(-abs(f)*.713);
  float duman=exp(-abs(f)*.279);
  float dus=can*bas*(1.+.268*taraf)*(1.-smoothstep(4.37,7.16,abs(f)));
  vec3 mavi=mix(vec3(.203,.291,1.36),vec3(.046,.61,1.5),.5+.5*taraf);
  vec3 ton=vec3(.52,.866,1.422);
  vec3 renk=mavi*duman*.027*dur;
  // Jet başı çevredeki tozu dışa sürükler. Dar ağızdan çıkan
  // ince teller genişleyen yayda kıvrılırken aralarda gök görünür.
  float dalgaYol=kol-.54*x*x/(.15+.19*y);
  float hat=exp(-abs(dalgaYol)*8.68)*exp(-.27*f*f);
  renk+=vec3(.65,.824,1.3)*hat*2.1;
  float at=kol-2.21-.22*sin(y*3.2);
  float siper=1.-exp(-1.83*abs(f));
  if(abs(f)<6.2&&z>.0){
    float a=gur0(vec2(6.41*f,kol*1.78));
    float b=gur0(vec2(14.41*f+.8*a,kol*4.82));
    float burgu=1.084*sin(2.62*y-4.86*u+.53*a);
    float tel=exp(-8.1*abs(abs(f-burgu)-1.82-.6*b));
    float kabuk=exp(-.89*kare(abs(f)-1.89+.71*burgu));
    vec3 yan=mix(mavi,vec3(.41,.166,.97),smoothstep(1.18,3.94,abs(f)));
    float iz=gur0(vec2(f*28.8+1.13*a+4.16*burgu,at*4.7+1.3*b));
    float ag=sin(26.*f+.17*kol+1.52*b+3.3*burgu);
    renk+=yan*dur*siper*(.11+.89*kare(a))*((.34*ag+.46)*iz*kabuk+tel*.82);
  }
  if(abs(f)<7.){
    float k=gur0(vec2(f*1.32+.9*taraf,kol*4.28));
    float a=gur0(vec2(f*3.+k,kol*13.3+k));
    float b=gur0(vec2(f*7.17+k,kol*38.+2.67*a));
    float sarmal=sin(8.32*y-firla+1.61*k+.27*b);
    float hiz=abs(f+.91*sarmal);
    float oluk=.52+.34*k+.43*a+.21*b;
    float dalga=pow(max(.0,.5+.5*cos(6.91*sqrt(.51+y)-firla*.72+.47*k)),5.);
    float boncuk=exp(-abs(kol)*2.14)*smoothstep(.019,1.13,y);
    float sivi=exp(-.78*f*f)*oluk;
    float iz=exp(-3.93*hiz)+.21*exp(-2.54*abs(f-1.47*sarmal));
    float ince=exp(-6.1*abs(f+.179*sarmal))*(.7+1.5*a);
    float akis=.576+2.98*dalga+1.53*boncuk;
    vec3 cerceve=mavi*(.223*yuzey+.144*sivi+1.27*iz)*oluk;
    vec3 oz=ton*(.48*sivi+.861*ince)*akis;
    renk+=dur*(cerceve+oz)*(1.+.83*exp(-3.1*y));
    renk+=boncuk*mavi*oluk*(.61*exp(-.31*f*f)+.07*duman);
  }
  float agir=exp(-.459*y);
  float basinc=exp(-kare((u-.69)*5.73));
  vec3 sok=vec3(.74,.937,1.4)*basinc*exp(-abs(z-.131)*19.1-2.47*abs(x));
  return (sok+renk*agir)*dus*smoothstep(.981,1.03,r);
}
void main(){
#ifdef CIFT
  bool mavi=maviKalir>.5;
  float t=birlik.y;
  float birlesme=t<0.?0.:exp(-4.17*t);
  bool cift=esMerkez.z>1.1&&birlik.x<1.;
  float don=birlik.x;
  float karisma=smoothstep(.928,1.,don);
  float cozul=(cift?1.-karisma:0.)*smoothstep(1.1,9.,esMerkez.z);
  float an=birlesme+.48*karisma*karisma*float(cift);
#else
  const bool mavi=false;
  const float t=-1.,an=0.,don=0.,cozul=0.,karisma=0.;
  const bool cift=false;
#endif
  vec2 yer=uv;
  vec2 p=(uv-merkez.xy)*ekran/merkez.z;
  float mes=length(p);
  if(an>0.){
    float atis=t>=0.?t:-.04;
    float sarsinti=.057*an*sin(37.*atis);
    float sinir=1.-smoothstep(.34,.499,max(abs(uv.x-.5),abs(uv.y-.5)));
    yer+=sinir*merkez.z/ekran*(p*vec2(1.,-1.)*sarsinti+vec2(-p.y,p.x)*(.23*an)*exp(-mes*.47));
  }
  vec2 p1=yer,p2=yer;
  if(cift){
    vec2 ayr=(esMerkez.xy-merkez.xy)*ekran;
    float d=length(ayr);
    vec2 y=ayr/max(1.,d);
    vec2 yan=vec2(-y.y,y.x);
    float s=merkez.z+esMerkez.z;
    float f=cozul*smoothstep(.012,.27,don)*(1.-smoothstep(1.09,3.15,d/s));
    if(f>0.){
      vec2 k=(yer-merkez.xy)*ekran/merkez.z;
      vec2 l=(yer-esMerkez.xy)*ekran/esMerkez.z;
      float pay=.43*f;
      vec2 deforme=(y+.43*yan)*pay;
      p1-=deforme*(.26+.74*smoothstep(-.41,.93,dot(k,y)))*exp(-.29*dot(k-y,k-y))*merkez.z/ekran;
      p2+=deforme*(.26+.74*smoothstep(-.41,.93,-dot(l,y)))*exp(-.29*dot(l+y,l+y))*esMerkez.z/ekran;
    }
  }
  Halka h=egil(merkez,p1,mavi,cozul,.81*an);
  vec2 sapma=h.sapma;
  vec3 parlak=h.kor;
  float gecis=h.gecis;
  if(cift){
    Halka g=egil(esMerkez.xyz,p2,!mavi,cozul,-.43*an);
    sapma+=g.sapma*cozul;
    float yakin=smoothstep(.06,.69,don);
    float sert=1.-smoothstep(.89,.997,don);
    float kes=smoothstep(.74,1.11,g.r);
    float kes2=smoothstep(.62,1.15,h.r);
    parlak=parlak*mix(1.,kes,cozul*sert)+g.kor*(cozul*kes2);
    gecis*=mix(1.,g.gecis,cozul);
    if(birlik.w<3.73&&g.r<21.){
      // Uzak diskin ilk enerji atımı. Havada saçılan ışık ve ince
      // parlama aynı tayfta, yutulan yapıların akışına göre güçlenir.
      float yas=birlik.w;
      float dalga=exp(-49.*kare(yas-2.152));
      float kenar=smoothstep(.68,1.28,g.r)*(1.-smoothstep(13.,21.,g.r));
      float sis=exp(-.291*g.r)*(.245+.274*esMerkez.w+.42*dalga);
      vec2 sap=(p2-esMerkez.xy)*ekran/esMerkez.z;
      float cizik=exp(-.316*abs(sap.x)-6.9*abs(sap.y-.032*sap.x));
      vec2 elips=sap*vec2(1.29,.71);
      float ic=gur0(elips*.413-vec2(.0,yas*.736));
      float ip=gur0(elips*1.49+2.37*ic+vec2(.0,yas));
      float sisli=(.16+ic*.79+ip*.31)*sis;
      float guc=smoothstep(.39,.998,yas)*(1.-smoothstep(2.03,3.68,yas));
      vec3 ton=mix(vec3(.063,.324,1.21),vec3(.062,.793,1.41),ip);
      parlak+=guc*kenar*kes2*cozul*(ton*sisli+vec3(.267,1.26,2.41)*cizik*(.21+4.16*dalga));
    }
    if(yakin>0.){
      vec2 cizgi=esMerkez.xy-merkez.xy;
      vec2 dir=normalize(cizgi*ekran+vec2(.0001));
      vec2 v=(yer-.5*(merkez.xy+esMerkez.xy))*ekran/merkez.z;
      float u=dot(v,dir),k=dot(v,vec2(-dir.y,dir.x));
      float kivrim=.22*sin(4.*u+zaman*3.82)+.22*k;
      float uzak=abs(k+kivrim);
      float gecit=exp(-1.3*abs(u)-4.78*uzak);
      parlak+=mix(vec3(1.,.29,.047),vec3(.023,.67,1.42),smoothstep(-.32,.32,mavi?-u:u))*gecit*(.93*yakin)*kes*kes2*cozul;
    }
  }
  vec2 u=yer+sapma;
  vec3 c=vec3(.001,.00055,.0017);
  float r=h.r;
  vec2 yon=h.yon;
  if(gecis>.0001){
    vec3 arka=dokuBak(u);
    if(r<2.1){
      float pr=.018*exp(-2.35*(max(1.,r)-1.))*merkez.z;
      arka.r=mix(arka.r,texture(sahne,u+yon*pr/ekran).r,.55);
      arka.b=mix(arka.b,texture(sahne,u-yon*pr/ekran).b,.55);
    }
    c=arka*gecis;
  }
  c+=parlak;
  if(akim.w<.5&&r>.58&&r<2.81){
    float f=smoothstep(.58,.913,r)*(1.-smoothstep(2.,2.81,r));
    vec2 on=uv-.056*yon*merkez.z/ekran;
    float pay=texture(onDuzlem,on).r*f;
    if(pay>.008){
      vec3 parca=texture(sahne,on).rgb;
      float kenar=texture(onDuzlem,on+1.5/ekran).r;
      parca+=vec3(1.26,.687,.27)*max(.0,pay-kenar)*.49;
      c=mix(c,parca+.059*c,pay);
    }
  }
  if(an>.003){
    float a=atan(p.y,p.x);
    float akis=gur0(vec2(13.*cos(a),13.*sin(a))+3.*mes-zaman);
    float l=abs(mes-1.14);
    float f=exp(-l*2.1);
    vec3 ton=mix(vec3(.138,.549,1.61),vec3(1.51,.398,.06),.5+.5*cos(2.*a-.4*mes+birlik.z));
    vec2 yat=vec2(.99,.14);
    float yatay=exp(-abs(dot(p,yat.yx*vec2(-1.,1.)))*17.)*exp(-abs(dot(p,yat))*.441);
    c+=an*ton*f*(2.6+.7*akis);
    c+=vec3(1.44,1.16,1.)*(an*an)*(2.17*f+6.6*yatay+.25*exp(-l*.23));
  }
  if(ayYasi>3.69&&ayYasi<6.25)c+=kutup(p,mes);
  cikti=vec4(c,1.);
}
