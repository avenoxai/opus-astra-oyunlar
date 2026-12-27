uniform vec4 vapurIz;
uniform vec4 yukIz[5];
uniform sampler2D yansiyan;
uniform float suGecis;
vec3 salinim(vec2 p,mat2 yon,float boy,vec2 hiz){
  vec2 uv=yon*p/boy+hiz*zaman/boy;
  vec3 e=texture(gurultu,uv,-.28).gba-.5;
  return vec3(e.xy*yon,e.z);
}
vec3 diskYansima(vec3 p,vec3 R,float l,float dal){
  if(l>7.||hava.z<.025)return vec3(0);
  vec3 yol=(delik.xyz-p)/delik.w;
  float mes=length(yol),ac=dot(yol,R);
  float yon=smoothstep(.26,.92,ac/max(.001,mes));
  vec3 ara=yol-ac*R;
  float yar=length(ara);
  float iz=.52*exp(-kare((yar-.66)*6.9))+.12*exp(-kare((yar-.72)*2.2));
  float ust=ara.y+.325*dot(ara,normalize(vec3(-R.z,.001,R.x)));
  float genis=exp(-kare(ust*6.6))*(1.-smoothstep(.71,1.38,yar));
  vec3 renk=mix(vec3(.19,.58,1.),vec3(1.,.496,.184),smoothstep(-.57,.17,ust));
  renk=mix(renk,vec3(1.,.94,.76),smoothstep(.29,.61,iz+.61*genis));
  float etki=(1.-smoothstep(2.,7.,l))*hava.z*yon;
  float gece=smoothstep(.56,.94,hava.x);
  float izlek=exp(-kare((yar-.53)*1.52))*(.16+.38*genis);
  float pr=gur(p.xz*vec2(.032,.057)+vec2(zaman*.41,-.36*zaman));
  float sicak=smoothstep(.28,.8,pr+.15*dal);
  vec3 akis=mix(vec3(.136,.475,.846),vec3(1.,.476,.146),sicak);
  float par=pow(max(.0,.33+dal),3.63);
  return renk*(iz+genis*.55)*etki*(.39+.7*dal)*(.51+1.11*hava.x)
    +akis*(.37+1.11*par)*izlek*etki*gece;
}
vec3 esYansima(vec3 p,vec3 R,float dal){
  // Soğuk disk, dalganın eğimine göre parçalanarak suda uzar.
  vec3 kol=(diger.xyz-p)/max(diger.w,1.);
  float l=dot(kol,kol);
  if(l>64.)return vec3(0.);
  float y=dot(kol,R);
  if(y<=0.)return vec3(0.);
  vec3 hata=kol-y*R;
  float r=length(hata);
  float disk=exp(-6.7*abs(r-.63))+.203*exp(-.7*r*r);
  float yorunge=hata.y-.25*dot(hata.xz,vec2(R.z,-R.x));
  float a=exp(-kare(5.17*yorunge))*(1.-smoothstep(.62,1.31,r));
  vec3 iz=mix(vec3(.017,.27,1.03),vec3(.271,.83,1.34),dal);
  float h=pow(dal,4.)*3.52+.23;
  return (disk+.798*a)*iz*(1.-smoothstep(13.,64.,l))*h;
}
vec3 dalgalar(vec3 p,vec3 v,float golge,vec3 sirt){
  golge=mix(golge,1.,smoothstep(.42,.84,hava.x));
  float d=delik.w;
  vec2 uzak=p.xz-delik.xz;
  float l=length(uzak)/d;
  float dere=exp(-1.03*l*l);
  float serit=atan(uzak.y,uzak.x);
  vec2 akinti=p.xz+vec2(-uzak.y,uzak.x)*dere*.94;
  vec3 a1=salinim(akinti,mat2(.96,.28,-.28,.96),459.,vec2(-.6,4.34));
  vec3 a2=salinim(akinti,mat2(.68,-.733,.733,.68),112.,vec2(-.73,2.67));
  vec3 a3=salinim(akinti+1.25*a2.xy,mat2(1.,0.,0.,1.),24.64,vec2(.29,1.43));
  vec3 a4=salinim(akinti+.236*a3.xy,mat2(.888,.46,-.46,.888),5.31,vec2(-.084,.637));
  vec3 dalga=a1*.174+.244*a2+.313*a3+.367*a4;
  float dal=doy(.5+.96*a1.z+.31*a2.z+.16*a3.z);
  vec2 st=akinti*.92;
  float a=gur(st*vec2(.51,2.7)+vec2(zaman*.23,zaman*1.13));
  float b=gur(st*vec2(1.5,6.4)+a*1.61-zaman*1.24);
  float c=gur(st*.23+zaman*.39);
  float e=gur(st*vec2(2.74,12.8)+2.*c+zaman*vec2(.28,.72));
  vec3 N=normalize(vec3(.82*dalga.x+.031*(c-.5),1.,1.18*dalga.y+.039*(a-.53))+
    vec3(uzak.x,0.,uzak.y)/d*dere*1.35+vec3(sirt.x,0.,sirt.y));
  vec3 R=reflect(-v,N);
  float f=pow(1.-doy(dot(v,N)),4.);
  vec3 govde=mix(vec3(.004,.078,.138),vec3(.017,.31,.34),.19*c+.14*a+.34*dal);
  govde=mix(govde,vec3(.002,.011,.029),smoothstep(.29,.99,hava.x)*.947);
  vec3 ufuk=ortam(R);
  float dogu=dot(R,gunes);
  vec3 sun=mix(vec3(1.,.63,.18),vec3(1.,.27,.073),hava.x);
  vec3 sonuc=govde*(.43+.57*golge)*(.67+.28*dal)+ufuk*(.088+.43*f);
  if(suGecis>.0){
    vec2 uv=gl_FragCoord.xy/ekran;
    float yakin=1.-smoothstep(3.,22.,length(kamera-p)/d);
    float guc=.3+.7*yakin;
    vec2 yatay=normalize(vec2(v.z,-v.x)+vec2(.0001));
    vec2 iz=vec2(.047*dot(dalga.xy,yatay)+.026*dere*cos(serit),
      .20*dot(dalga.xy,v.xz)+.008*dalga.z+.041*dere*sin(serit));
    vec2 o=vec2(.012*dalga.x,.005+.024*dalga.z)*guc;
    vec2 nokta=uv+iz*guc;
    vec4 renk=texture(yansiyan,nokta)*.36;
    renk+=.19*(texture(yansiyan,nokta+o)+texture(yansiyan,nokta-o));
    renk+=.13*(texture(yansiyan,nokta+2.8*o)+texture(yansiyan,nokta-2.8*o));
    float pay=suGecis*(.17+.51*f+.23*hava.x);
    sonuc=sonuc*(1.-pay*renk.a)+renk.rgb*pay*vec3(.93,.96,.99);
    sonuc+=min(vec3(3.21),renk.rgb*renk.rgb)*suGecis*vec3(.37,.38,.41)*(.34+1.51*dal);
    if(hava.x>.46){
      // Dalgaların eğimi gece ışıklarını düşeyde birer kırık sütuna yayar.
      float gece=smoothstep(.46,.94,hava.x);
      float omuz=(.79+.98*abs(dalga.y))*yakin+.26;
      vec2 kol=vec2(.0023*(a-.5),.015*omuz);
      vec2 yon=vec2(.006*dalga.x,-.019*dalga.y);
      vec2 q=nokta+yon;
      vec3 huzme=(texture(yansiyan,q-kol).rgb+texture(yansiyan,q+kol).rgb)*.228;
      huzme+=(texture(yansiyan,q-2.43*kol).rgb+texture(yansiyan,q+2.43*kol).rgb)*.142;
      huzme+=(texture(yansiyan,q-4.81*kol).rgb+texture(yansiyan,q+4.81*kol).rgb)*.086;
      huzme+=(texture(yansiyan,q-7.67*kol).rgb+texture(yansiyan,q+7.67*kol).rgb)*.044;
      float vurgu=.44+.37*b+.68*dal+.73*e;
      sonuc+=max(vec3(0.),huzme-.026)*gece*suGecis*vurgu*vec3(1.03,.93,.83);
    }
  }
  sonuc+=sun*golge*(38.*pow(doy(dogu),843.)+2.7*pow(doy(dogu),92.))*(1.-smoothstep(.26,.9,hava.x));
  sonuc+=diskYansima(p,R,l,dal);
  if(diger.w>4.){
    sonuc+=esYansima(p,R,dal);
    vec2 q=(p.xz-diger.xz)/diger.w;
    float y=length(q);
    if(y<1.92){
      float omuz=sin(3.*atan(q.y,q.x)-log(.13+y)*6.75+1.48*zaman);
      float curl=gur(q*89.+omuz*3.14+vec2(1.5*a,zaman));
      float s=smoothstep(.48,.977,curl*.43+.24*e+.33*dal+.17*omuz);
      sonuc+=vec3(.116,.664,1.17)*(1.-smoothstep(.34,1.83,y))*(.16+s);
    }
  }
  float tur=sin(serit*3.+log(max(.07,l))*8.1-zaman*1.77+1.45*a+1.65*a3.y);
  float kopuk=dere*smoothstep(.55,1.36,b*c+e*.39+tur*.31);
  if(l<1.87&&hava.z>.002){
    vec2 q=uzak/d;
    float sur=log(.1+l)*2.43-zaman*.38;
    vec2 p1=mat2(cos(sur),sin(sur),-sin(sur),cos(sur))*q;
    float par=gur(p1*31.);
    float kir=gur(p1*91.+par*2.);
    float pul=gur(p1*213.+vec2(par+kir*1.9,zaman));
    float buz=.34*par+.28*kir+.39*pul+.094*dal;
    float ic=1.-smoothstep(.31,1.38,l);
    float gece=smoothstep(.57,.98,hava.x);
    float damar=sin(11.*log(.11+l)+3.*serit-2.8*zaman+kir+pul);
    float duman=smoothstep(.69,1.18,buz+.17*tur+ic*(.4-.145*gece)+.104*damar);
    kopuk+=hava.z*(1.-smoothstep(1.,1.8,l))*duman*(.62+kir+pul*.64);
    sonuc+=vec3(.14,.44,.62)*ic*(.38+.77*buz)*hava.z*(1.-.71*gece);
    sonuc+=vec3(.074,.38,.56)*gece*ic*max(.0,.074+damar*buz)*hava.z;
  }
  if(vapurIz.w>0.){
    vec2 u=p.xz-vapurIz.xy;
    float cosA=cos(vapurIz.z),sinA=sin(vapurIz.z);
    vec2 q=mat2(cosA,sinA,-sinA,cosA)*u;
    float kuyruk=min(1.,max(0.,(-q.y+31.)/20.))*(1.-smoothstep(48.,127.,-q.y));
    float dalga=abs(abs(q.x)-(.23*(31.-q.y)+.8+b*1.2));
    float pus=exp(-abs(q.x)*.11)*smoothstep(21.,34.,-q.y);
    kopuk+=vapurIz.w*max(.0,(exp(-.52*dalga)+pus))*kuyruk*(.17+.72*a+.71*e);
  }
  if(d>14.&&d<3720.){
    for(int i=0;i<5;i++){
      vec4 u=yukIz[i];
      vec2 k=p.xz-u.xy;
      if(u.w<.04||dot(k,k)>197000.)continue;
      float cosA=cos(u.z),sinA=sin(u.z);
      vec2 q=mat2(cosA,sinA,-sinA,cosA)*k/u.w;
      float al=min(1.,max(0.,(74.-q.y)/46.))*(1.-smoothstep(90.,380.,-q.y));
      float dalga=abs(abs(q.x)-(.233*(73.-q.y)+.9+a*4.));
      float iz=exp(-abs(q.x)*.063)*smoothstep(61.,91.,-q.y);
      float pul=gur(q*.164+dal+zaman*.57)+.41*gur(q*.37);
      kopuk+=(exp(-.231*dalga)+.77*iz)*al*(.27+.47*e+.28*a)*(.34+.87*smoothstep(.35,.97,pul));
    }
  }
  if(sirt.z>.08){
    vec2 h=uzak/d;
    float k=gur0(h*114.+sirt.xy*2.05+vec2(zaman*.51,.87*zaman));
    float bilesim=.33*k+.33*e+.21*a+.18*dal;
    float gurleyen=smoothstep(151.,319.,d)*(1.-smoothstep(540.,936.,d));
    float yum=smoothstep(.124,.51,gur0(h*16.+zaman*.51)+.72*k-1.04+.44*a);
    float zirve=smoothstep(.141+.08*gurleyen,.47+.48*gurleyen,sirt.z+(.197+.39*gurleyen)*(bilesim-.45));
    zirve*=mix(1.,.688+.4*yum,gurleyen);
    float dis=smoothstep(.31,.82,bilesim)*smoothstep(.131,.32,sirt.z);
    float gunesli=(.24+.69*golge)*(1.-.66*hava.x);
    sonuc+=vec3(.026,.484,.503)*gunesli*(.34+.66*k)*zirve;
    kopuk+=.34*dis+.71*zirve*(.172+1.248*bilesim);
    // İnce kırıntılarla arkadan aydınlanan dalga sırtı.
    float par=gurleyen*zirve;
    float tepe=smoothstep(.452,.73,bilesim);
    sonuc+=par*mix(vec3(.012,.144,.22),vec3(.19,.621,.779),tepe)*(.19+.73*e);
    kopuk+=par*tepe*(.11+.51*k);
  }
  sonuc+=vec3(.43,.79,.86)*kopuk*(1.1-.65*hava.x);
  sonuc+=vec3(.59,.41,.24)*(.17*exp(-kare(l-.6)*8.))*(.32+b);
  return sonuc;
}
uniform highp sampler2D semtDoku;
vec2 semtUv(vec2 u){
  return .5+(u-vec2(2220.,-1370.))/12800.;
}
vec3 karaRengi(vec3 p){
  vec2 t=p.xz;
  float c=gur(t*.0015);
  float a=gur(t*.0084);
  float b=gur(t*.042);
  vec4 harita=texture(semtDoku,semtUv(t));
  float e=smoothstep(.44,.75,c*.51+.49*a-.126*harita.g);
  vec3 yesil=mix(vec3(.061,.115,.049),vec3(.194,.224,.102),c);
  vec3 sur=mix(vec3(.229,.184,.124),vec3(.514,.31,.192),harita.a);
  vec3 sehir=mix(vec3(.19,.182,.18),sur,harita.g*1.08)*(1.-.73*harita.r);
  vec3 renk=mix(sehir,yesil,e);
  float eski=1.-smoothstep(1140.,1410.,length(t-vec2(0,-433)));
  renk=mix(renk,vec3(.256,.239,.23),eski*.66);
  return renk*(.65+.32*a+.39*b);
}
// Sokak lambaları ayrı noktalar halinde, bir pikselden küçük hale
// geldiklerinde de iz düşümlerine göre dağılan ışıkla görünür.
vec3 kentNoktalari(vec2 x,float boy,float piksel,float yakin){
  vec2 v=x/boy;
  vec2 id=floor(v);
  float a=gur0(id);
  float b=gur0(id+64.5);
  vec2 of=.52*(vec2(a,b)-.5);
  vec2 merkez=id+.5+of;
  vec4 semt=textureLod(semtDoku,semtUv(merkez*boy),yakin);
  float sicak=gur0(id-46.);
  float isik=clamp(.38*semt.g+semt.b*1.12+semt.r*1.37,0.,1.);
  float olcu=.0039+.236*kare(piksel/boy);
  vec2 h=v-merkez;
  float d=dot(h,h);
  float guc=exp(-d/olcu)*(.013/olcu)+.072*exp(-d*28.);
  float pay=smoothstep(.44,.77,isik+a*.29);
  vec3 ton=mix(vec3(1.,.51,.17),vec3(1.,.83,.53),b);
  ton=mix(ton,vec3(.34,.68,1.),smoothstep(.788,.93,sicak)*(.96-semt.r*.91));
  return ton*guc*pay*(.74+1.68*isik);
}
vec3 kentIsik(vec3 p){
  float t=smoothstep(.25,.97,hava.x);
  if(t<.001)return vec3(0);
  vec2 x=p.xz;
  vec2 uv=semtUv(x);
  vec4 kent=texture(semtDoku,uv,-.43);
  vec4 yay=texture(semtDoku,uv,2.15);
  float a=gur(x*.0027);
  float b=gur(x*.0091);
  float k=gur(x*.0276);
  float l=gur(x*.158);
  float s=gur(x*.00046);
  float dist=length(x-delik.xz);
  float golge=1.-.8*smoothstep(.58,.88,.64*s+.36*a);
  float yuk=1.-.8*smoothstep(109.,251.,p.y);
  float dense=golge*yuk;
  float tarla=.532+.468*smoothstep(.16,.68,kent.a);
  float cadde=kent.r*(.093+1.04*kent.r)*(.334+.66*k)*(.25+.91*l);
  float projektor=pow(max(.0,kent.b*.68+kent.a*.28+.38*l-.14),5.);
  float sokak=.86*kent.b*(.16+.76*k)*(.36+.84*b)+.046*yay.b;
  float parlaklik=1.72*cadde+.39*sokak+.066*yay.r;
  vec3 yol=mix(vec3(1.,.428,.121),vec3(1.,.831,.527),.71*smoothstep(.58,.94,kent.r));
  vec3 renk=parlaklik*yol;
  renk+=mix(vec3(.157,.51,1.),vec3(1.,.738,.341),smoothstep(.23,.64,a))*(projektor*2.37+sokak*.31);
  renk+=vec3(.14,.173,.274)*kent.g*(.049+.124*kent.a);
  renk+=vec3(.033,.023,.029)*yay.r;
  renk*=dense*(.31+.82*tarla);
  float piksel=max(length(dFdx(x)),length(dFdy(x)));
  float uzaktan=smoothstep(2.2,9.7,piksel);
  vec3 lamba=vec3(0.);
  if(uzaktan<1.)lamba+=(1.-uzaktan)*kentNoktalari(x,12.5,piksel,0.);
  if(uzaktan>0.)lamba+=uzaktan*kentNoktalari(x,42.7,piksel,1.04);
  renk+=dense*lamba*smoothstep(24.,156.,delik.w);
  float kiyida=1.-smoothstep(2.,18.,p.y);
  float izbant=(.044+.19*b)*(.14+1.73*l)*(.61+.51*kent.a);
  renk+=kiyida*(1.-smoothstep(-1.59,1.8,p.y))*vec3(1.,.647,.276)*izbant;
  renk+=vec3(.009,.013,.026)*(.42+.62*a);
  float maske=smoothstep(.53,1.81,dist/delik.w);
  if(diger.w>.5)maske*=smoothstep(.44,1.59,length(x-diger.xz)/diger.w);
  return renk*t*(.052+.948*maske);
}

// Her yakadan çekilen evlerin eski yerlerinde devreler sönüyor.
// Haritanın iki kanalı hangi deliğin geride iz bıraktığını söyler.
uniform highp sampler2D sebeke;
vec3 sonenSokak(vec3 p,vec3 renk,int tip){
  vec2 x=p.xz;
  vec2 iz=textureLod(sebeke,semtUv(x),0.).rg;
  float isi=iz.x+iz.y;
  if(isi<.018)return renk;
  float iri=gur0(x*.043);
  float ince=gur0(x*.163);
  float yol=gur0(x*.0112);
  float guc=isi+.17*(iri-.5)+.07*(ince-.5);
  float sil=smoothstep(.027,.588,guc);
  if(tip!=16)return renk*(1.-.995*sil);
  vec3 tas=vec3(.0079,.0089,.014)*(.36+.62*iri+.88*ince);
  vec3 kor=mix(vec3(1.,.214,.027),vec3(.038,.396,1.),iz.y/isi);
  float kivilcim=smoothstep(.69,.83,.53*ince+.32*iri+.15*yol);
  float tel=exp(-abs(guc-.279-.225*(yol-.5))*17.);
  float atim=.75+.23*sin(6.72*zaman+43.*iri);
  float d=length(x-delik.xz)/delik.w;
  if(diger.w>2.)d=min(d,length(x-diger.xz)/diger.w);
  float sicak=.32+.73*(1.-smoothstep(1.15,3.92,d));
  vec3 eriyik=kor*atim*sicak*(tel*(.066+.189*iri+.34*kivilcim)+sil*kivilcim*.526);
  return mix(renk,tas,sil*.968)+eriyik*smoothstep(.022,.147,isi);
}
